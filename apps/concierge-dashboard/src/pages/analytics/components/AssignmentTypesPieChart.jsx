import { Container } from "@ui/components";
import { useGetLeaderboardAnalyticsQuery } from "@ui/api";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";
import { useMemo } from "react";

const COLORS = ["#003F5C", "#38BDF8", "#4CAF50", "#94A3B8", "#E2E8F0"];

const renderCustomizedLabel = (props) => {
    const { cx, cy, midAngle, innerRadius, outerRadius, percent, index, name, formattedValue, percentLabel } = props;
    const RADIAN = Math.PI / 180;
    // Radius for the label position
    const radius = outerRadius * 1.6;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    // Text anchor depends on side of chart
    const textAnchor = x > cx ? 'start' : 'end';

    return (
        <g>
            <text x={x} y={y - 12} textAnchor={textAnchor} fill="#001C34" fontSize={12} fontWeight="bold" fontFamily="sans-serif">
                {name === "others" ? "Others" : name}
            </text>
            <text x={x} y={y + 6} textAnchor={textAnchor} fill="#38BDF8" fontSize={12} fontFamily="sans-serif">
                {formattedValue} <tspan fill="#6B7280">({percentLabel})</tspan>
            </text>
            {/* Draw a connecting line */}
            <path d={`M${cx + outerRadius * Math.cos(-midAngle * RADIAN)},${cy + outerRadius * Math.sin(-midAngle * RADIAN)}L${x + (x > cx ? -10 : 10)},${y}`} stroke="#E5E7EB" fill="none" />
        </g>
    );
};

export function AssignmentTypesPieChart() {
    const { data: leaderboardRes } = useGetLeaderboardAnalyticsQuery();
    const data = useMemo(() => {
        const services = leaderboardRes?.data?.services || [];
        return services.map((service, index) => ({
            name: service?.name || "Others",
            value: Number(service?.bookings || 0),
            fill: COLORS[index % COLORS.length],
            formattedValue: `${Number(service?.bookings || 0)}`,
            percentLabel: `${Number(service?.percentage || 0)}%`,
        }));
    }, [leaderboardRes?.data?.services]);

    return (
        <Container heading="Assignment Types" className="w-full h-full">
            <div className="h-[300px] w-full mt-4 flex justify-center items-center">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart margin={{ top: 20, right: 80, bottom: 20, left: 80 }}>
                        <Pie
                            data={data}
                            cx="50%"
                            cy="50%"
                            innerRadius={0} // Filled pie as per screenshot
                            outerRadius={80} // Smaller radius to fit labels
                            dataKey="value"
                            label={renderCustomizedLabel}
                            labelLine={true}
                        >
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.fill} stroke="white" strokeWidth={2} />
                            ))}
                        </Pie>
                        <Tooltip
                            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                            formatter={(value, name, props) => [`${props.payload.formattedValue} Assignments`, name]}
                        />
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </Container>
    );
}
