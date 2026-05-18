import { RootContainer, Button } from "@ui/components";
import { Download, DollarSign, Briefcase, Clock } from "lucide-react";
import { KPIs } from "@ui/components";
import { MonthlyEarningsChart } from "./components/MonthlyEarningsChart";
import { AssignmentTypesPieChart } from "./components/AssignmentTypesPieChart";
import { DailyHoursBarChart } from "./components/DailyHoursBarChart";
import { RecentActivityList } from "./components/RecentActivityList";
import { useGetBookingsQuery, useGetKpisQuery } from "@ui/api";
import { useMemo } from "react";
import { useDayjs } from "@ui/lib";
import { BOOKING_STATUSES } from "@config";

export function AnalyticsPage() {
    const { dayjstz } = useDayjs();
    const { data: kpisRes, isLoading: kpisLoading, isFetching: kpisFetching } = useGetKpisQuery();
    const kpisData = kpisRes?.data || {};

    const weekStartIso = useMemo(() => dayjstz(new Date()).startOf("week").toISOString(), [dayjstz]);
    const weekEndIso = useMemo(() => dayjstz(new Date()).endOf("week").toISOString(), [dayjstz]);
    const { data: weeklyBookingsRes } = useGetBookingsQuery({
        page: 1,
        limit: 200,
        "createdAt[gte]": weekStartIso,
        "createdAt[lte]": weekEndIso,
    });

    const weeklyHours = useMemo(() => {
        const bookings = weeklyBookingsRes?.data || [];
        return bookings.reduce((sum, booking) => {
            const status = String(booking?.status || "").toUpperCase();
            if (![BOOKING_STATUSES.ACTIVE, BOOKING_STATUSES.COMPLETED].includes(status)) return sum;

            const startedAt = booking?.assignment?.startedAt || booking?.assignment?.acceptedAt || booking?.createdAt;
            const endedAt = status === BOOKING_STATUSES.COMPLETED ? booking?.updatedAt : new Date().toISOString();
            if (!startedAt || !endedAt) return sum;

            const durationHours = Math.max(0, dayjstz(endedAt).diff(dayjstz(startedAt), "minute") / 60);
            return sum + Math.min(durationHours, 24);
        }, 0);
    }, [weeklyBookingsRes?.data, dayjstz]);

    const toTrendPercent = trend => (trend && typeof trend === "object" ? trend.percentage : trend);

    const KPIS = useMemo(
        () => [
            {
                label: "Total Earnings (6M)",
                value: kpisData?.financial?.value || 0,
                Icon: DollarSign,
                iconClassName: "text-gray-400",
                trend: toTrendPercent(kpisData?.financial?.trend),
                showTrend: true,
                isMoney: true,
            },
            {
                label: "Avg. per Assignment",
                value: kpisData?.efficiency?.value || 0,
                Icon: DollarSign,
                iconClassName: "text-gray-400",
                trend: toTrendPercent(kpisData?.efficiency?.trend),
                showTrend: true,
                isMoney: true,
            },
            {
                label: "Assignments Completed",
                value: kpisData?.volume?.value || 0,
                Icon: Briefcase,
                iconClassName: "text-gray-400",
                trend: toTrendPercent(kpisData?.volume?.trend),
                showTrend: true,
            },
            {
                label: "Hours This Week",
                value: `${Math.round(weeklyHours)}h`,
                Icon: Clock,
                iconClassName: "text-gray-400",
                showTrend: false,
            },
        ],
        [kpisData, weeklyHours]
    );

    return (
        <RootContainer className="bg-gray-50/50 min-h-screen">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-[#001C34]">Analytics</h1>
                    <p className="text-gray-500 text-sm mt-1">Track your performance and earnings over time.</p>
                </div>
                <Button
                    className="w-fit bg-[#001C34] text-white font-semibold rounded-full px-6 h-11 shadow-lg shadow-blue-900/10"
                    startContent={<Download size={18} />}
                >
                    Export Report
                </Button>
            </div>

            {/* KPI Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {KPIS.map((kpi, index) => (
                    <KPIs
                        key={index}
                        {...kpi}
                        loading={kpisLoading || kpisFetching}
                        showTrend={kpi.showTrend}
                    />
                ))}
            </div>

            {/* Charts Middle Section */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mb-8">
                {/* Assignment Types Pie Chart (2 columns) */}
                <div className="lg:col-span-2">
                    <AssignmentTypesPieChart />
                </div>

                {/* Monthly Earnings Line Chart (3 columns) */}
                <div className="lg:col-span-3">
                    <MonthlyEarningsChart />
                </div>
            </div>

            {/* Bottom Section */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                {/* Recent Activity (3 columns) */}
                <div className="lg:col-span-3">
                    <RecentActivityList />
                </div>

                {/* Daily Hours Bar Chart (2 columns) */}
                <div className="lg:col-span-2">
                    <DailyHoursBarChart />
                </div>
            </div>

        </RootContainer>
    );
}
