import { KPIs } from "@ui/components";
import { Calendar, Users, DollarSign, Clock } from "lucide-react";

const CARD_CONFIG = [
  { key: "totalBookings", label: "Total Bookings", Icon: Calendar, iconClassName: "text-blue-500" },
  { key: "activeCustomers", label: "Active Customers", Icon: Users, iconClassName: "text-purple-500" },
  { key: "monthlyRevenue", label: "Monthly Revenue", Icon: DollarSign, iconClassName: "text-green-500", isMoney: true },
  { key: "avgResponseTime", label: "Avg. Response Time", Icon: Clock, iconClassName: "text-orange-500", suffix: " min" },
];

function formatStat(stat, config) {
  if (!stat) return { value: 0, trend: { percentage: 0, period: "vs last month", direction: "up" } };
  const display = config.suffix ? `${stat.value}${config.suffix}` : stat.value;
  return {
    value: config.isMoney ? stat.value : display,
    trend: {
      percentage: stat.trend?.percent || 0,
      period: "vs last month",
      direction: stat.trend?.direction || "up",
    },
  };
}

export function AnalyticsOverview({ stats, loading }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {CARD_CONFIG.map(config => (
        <KPIs
          key={config.key}
          label={config.label}
          Icon={config.Icon}
          iconClassName={config.iconClassName}
          isMoney={config.isMoney || false}
          showTrend
          loading={loading}
          value={formatStat(stats?.[config.key], config)}
        />
      ))}
    </div>
  );
}
