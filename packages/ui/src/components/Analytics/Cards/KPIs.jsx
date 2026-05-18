import { cn } from "@heroui/react";
import { Skeleton } from "../../Skeleton";
import { ShowChildren } from "../../ShowChildren";
import { TrendingUp, TrendingDown } from "lucide-react";

/**
 * @param {object} props
 * @param {string} props.label
 * @param {Object} props.value
 * @param {import("react").ElementType} props.Icon
 * @param {string} props.iconClassName
 * @param {string} [props.skeletonClassName]
 * @param {boolean} [props.loading]
 * @param {boolean} [props.showTrend]
 * @param {boolean} [props.isMoney]
 * @param {boolean} [props.hide]
 * @param {boolean} [props.description]
 */
export function KPIs({
  label,
  value,
  Icon,
  iconClassName = "text-gray-400",
  skeletonClassName = "",
  loading,
  showTrend = false,
  isMoney = false,
  hide = false,
  trend,
  trendDown,
}) {
  const displayValue = isMoney
    ? `$${Number(typeof value === "object" ? value.value : value).toLocaleString()}`
    : typeof value === "object"
      ? value.value
      : value;

  const resolvedTrend = typeof value === "object" ? value.trend : null;
  const trendPercent = trend ?? (resolvedTrend && typeof resolvedTrend === "object" ? resolvedTrend.percentage : resolvedTrend);
  const isTrendDown = trendDown ?? (resolvedTrend && typeof resolvedTrend === "object" ? resolvedTrend.direction === "down" : false);

  const TrendIcon = isTrendDown ? TrendingDown : TrendingUp;

  // High-fidelity colors from screenshot
  let trendColorClass = isTrendDown ? "text-[#D31308]" : "text-[#4CAF50]";

  // Special case for Avg Response Time (Orange trend in screenshot)
  if (label?.toLowerCase().includes("avg. response time")) {
    trendColorClass = "text-[#FFA928]";
  }

  // Support for custom trend description from screenshot (e.g., "Based on 127 reviews")
  const trendDescription = typeof value === "object" && value.description ? value.description : null;

  return (
    <ShowChildren ef={!hide}>
      <div className={cn("bg-white rounded-[32px] border border-gray-100 p-6 shadow-sm flex flex-col gap-6 h-full min-h-[160px]")}>
        <div className="flex items-center justify-between">
          <div className="text-[#6B7280] font-medium text-[14px]">{label}</div>
          {Icon && <Icon size={20} className={cn(iconClassName)} strokeWidth={2.5} />}
        </div>
        <Skeleton className={cn("min-w-20 w-fit", skeletonClassName)} loading={loading}>
          <div className="text-[#001C34] font-bold text-[28px] leading-none">{displayValue}</div>
        </Skeleton>

        <ShowChildren ef={(showTrend && trendPercent !== null) || trendDescription}>
          <Skeleton className={cn("min-w-24 w-fit", skeletonClassName)} loading={loading}>
            <div className={cn("flex items-center gap-1.5", trendDescription ? "text-[#47B0F3]" : trendColorClass)}>
              {!trendDescription && <TrendIcon size={18} strokeWidth={2.5} />}
              <span className="text-[13px] font-bold">
                {trendDescription
                  ? trendDescription
                  : `${trendPercent > 0 ? `+${trendPercent}` : trendPercent}% from last month`}
              </span>
            </div>
          </Skeleton>
        </ShowChildren>
      </div>
    </ShowChildren>
  );
}
