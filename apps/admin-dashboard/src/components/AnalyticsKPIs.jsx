import { KPIs } from "@ui/components";
import { Calendar, DollarSign, TrendingUp, Percent } from "lucide-react";
import { useGetKpisQuery } from "@ui/api";
import { useCurrency } from "@ui/hooks";

const CARD_CONFIG = [
  { key: "volume", label: "Total Bookings", Icon: Calendar, financial: false },
  { key: "financial", label: "Net Revenue", Icon: DollarSign, financial: true },
  { key: "scale", label: "Total Sales Volume", Icon: TrendingUp, financial: true },
  { key: "efficiency", label: "Avg. Commission", Icon: Percent, financial: false },
];

export function AnalyticsKPIs({ showTrend = true }) {
  const { formatCurrency } = useCurrency();
  const { data, isLoading } = useGetKpisQuery(undefined, {
    refetchOnMountOrArgChange: true,
    refetchOnFocus: true,
    refetchOnReconnect: true,
  });
  const kpis = data?.data;

  const analytics = CARD_CONFIG.map(({ key, label, Icon, financial }) => {
    const card = kpis?.[key];
    const hasValue = card?.value !== undefined && card?.value !== null;
    const raw = hasValue ? card.value : null;
    const value = hasValue
      ? (financial ? formatCurrency(raw) : Number(raw).toLocaleString())
      : "-";
    return {
      label: card?.label || label,
      value,
      Icon,
      iconClassName: "text-gray-400",
      trend: hasValue ? (card?.trend?.percentage ?? 0) : null,
      trendDown: card?.trend?.direction === "down",
    };
  });

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
      {analytics.map((analytic, index) => (
        <KPIs key={index} {...analytic} loading={isLoading} showTrend={showTrend} />
      ))}
    </div>
  );
}
