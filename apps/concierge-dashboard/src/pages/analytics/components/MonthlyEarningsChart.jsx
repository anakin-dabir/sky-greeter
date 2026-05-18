import { Container } from "@ui/components";
import { useGetChartAnalyticsQuery } from "@ui/api";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import { useMemo } from "react";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function MonthlyEarningsChart() {
    const { data: chartRes } = useGetChartAnalyticsQuery();
    const data = useMemo(() => {
        const monthly = chartRes?.data || [];
        return monthly
            .map(item => ({
                name: item?.month,
                value: Number(item?.earnings || 0),
            }))
            .filter(item => MONTHS.includes(item.name))
            .sort((a, b) => MONTHS.indexOf(a.name) - MONTHS.indexOf(b.name));
    }, [chartRes?.data]);

    return (
        <Container heading="Monthly Earning" className="h-[350px]">
            <div className="h-full w-full mt-4">
                <ResponsiveContainer width="100%" height="80%">
                    <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                        <defs>
                            <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.1} />
                                <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12 }} dy={10} />
                        <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12 }} tickFormatter={(value) => `$${value}`} />
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                        <Tooltip
                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                            itemStyle={{ color: '#1F2937', fontWeight: 600 }}
                            formatter={(value) => [`$${value}`, "Earnings"]}
                        />
                        <Area
                            type="monotone"
                            dataKey="value"
                            stroke="#3B82F6"
                            strokeWidth={2}
                            fillOpacity={1}
                            fill="url(#colorValue)"
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </Container>
    );
}
