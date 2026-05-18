import { ResponsiveContainer, BarChart, Bar, XAxis, Tooltip, CartesianGrid } from "recharts";
import { Container } from "@ui/components";
import { useGetBookingsQuery } from "@ui/api";
import { useDayjs } from "@ui/lib";
import { useMemo } from "react";
import { BOOKING_STATUSES } from "@config";

export function DailyHoursBarChart() {
    const { dayjstz } = useDayjs();
    const weekStart = useMemo(() => dayjstz(new Date()).startOf("week").toISOString(), [dayjstz]);
    const weekEnd = useMemo(() => dayjstz(new Date()).endOf("week").toISOString(), [dayjstz]);

    const { data: bookingsRes } = useGetBookingsQuery({
        page: 1,
        limit: 200,
        "createdAt[gte]": weekStart,
        "createdAt[lte]": weekEnd,
    });

    const data = useMemo(() => {
        const buckets = [
            { name: "Mon", hours: 0 },
            { name: "Tue", hours: 0 },
            { name: "Wed", hours: 0 },
            { name: "Thur", hours: 0 },
            { name: "Fri", hours: 0 },
            { name: "Sat", hours: 0 },
            { name: "Sun", hours: 0 },
        ];
        const dayIndexMap = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 };
        const bookings = bookingsRes?.data || [];

        bookings.forEach(booking => {
            const status = String(booking?.status || "").toUpperCase();
            if (![BOOKING_STATUSES.ACTIVE, BOOKING_STATUSES.COMPLETED].includes(status)) return;

            const startedAt = booking?.assignment?.startedAt || booking?.assignment?.acceptedAt || booking?.createdAt;
            const endedAt = status === BOOKING_STATUSES.COMPLETED ? booking?.updatedAt : new Date().toISOString();
            if (!startedAt || !endedAt) return;

            const dayKey = dayjstz(startedAt).format("ddd");
            const bucketIndex = dayIndexMap[dayKey];
            if (bucketIndex === undefined) return;

            const hours = Math.max(0, dayjstz(endedAt).diff(dayjstz(startedAt), "minute") / 60);
            buckets[bucketIndex].hours += Math.min(hours, 24);
        });

        return buckets.map(item => ({ ...item, hours: Number(item.hours.toFixed(1)) }));
    }, [bookingsRes?.data, dayjstz]);

    return (
        <Container heading="Daily Hours Breakdown" className="h-full">
            <div className="h-[250px] w-full mt-4">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data} barSize={24}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                        <XAxis
                            dataKey="name"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#6B7280', fontSize: 12 }}
                            dy={10}
                        />
                        <Tooltip
                            cursor={{ fill: 'transparent' }}
                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                        />
                        <Bar dataKey="hours" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </Container>
    );
}
