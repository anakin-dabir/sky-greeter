import { useMemo } from "react";
import { DollarSign, Briefcase, Star, TrendingUp, TrendingDown } from "lucide-react";
import { cn } from "@ui/utils";
import { useGetConciergeStatsQuery } from "@ui/api";

function KpiCard({ label, value, Icon, trend, trendText, isMoney, isGreen, description }) {
  const TrendIcon = trend >= 0 ? TrendingUp : TrendingDown;
  const isTrendDown = trend < 0;

  return (
    <div className={cn(
      "rounded-[24px] p-6 shadow-sm border flex flex-col gap-4 h-full",
      isGreen ? "bg-[#E7F6EC] border-[#B2E3C0]" : "bg-white border-gray-100"
    )}>
      <div className="flex items-center justify-between">
        <span className="text-[#6B7280] text-[13px] font-medium">{label}</span>
        {Icon && <Icon size={18} className="text-gray-400" />}
      </div>
      
      <div className="flex flex-col gap-1">
        <div className="text-[28px] font-bold text-[#001C34]">
          {isMoney ? `${value?.toLocaleString()}` : value}
          {label === "Rating" && <span className="text-[18px] ml-1">min</span>}
        </div>
      </div>

      <div className={cn(
        "flex items-center gap-1.5 text-[12px] font-bold",
        isGreen ? "text-[#1E8E3E]" : (isTrendDown ? "text-red-500" : "text-[#4CAF50]"),
        label === "Rating" && "text-[#409EDB]"
      )}>
        {label !== "Rating" && <TrendIcon size={16} />}
        <span>
          {trendText || (trend ? `${trend > 0 ? "+" : ""}${trend}% from last month` : description)}
        </span>
      </div>
    </div>
  );
}

export function AnalyticsKPIs() {
  const { data, isLoading, isError } = useGetConciergeStatsQuery();
  const stats = data?.data;

  const analytics = useMemo(
    () => {
      if (!stats) {
        return [
          { label: "Total Earning", value: 0, Icon: DollarSign, isMoney: true, trend: 0 },
          { label: "Today's Earnings", value: 0, Icon: DollarSign, isMoney: true, trend: 0, trendText: "+0% from yesterday", isGreen: true },
          { label: "This Month", value: 0, Icon: DollarSign, isMoney: true, trend: 0 },
          { label: "Completed Jobs", value: 0, Icon: Briefcase, trend: 0, trendText: "+0 this week" },
          { label: "Rating", value: 0, Icon: Star, description: "Based on 0 reviews" },
        ];
      }

      return [
        {
          label: "Total Earning",
          value: stats.totalEarnings || 0,
          Icon: DollarSign,
          isMoney: true,
          trend: 12.5,
        },
        {
          label: "Today's Earnings",
          value: stats.todayEarnings || 0,
          Icon: DollarSign,
          isMoney: true,
          trend: 12.5,
          trendText: "+12.5% from yesterday",
          isGreen: true,
        },
        {
          label: "This Month",
          value: stats.monthEarnings || 0,
          Icon: DollarSign,
          isMoney: true,
          trend: 12.5,
        },
        {
          label: "Completed Jobs",
          value: stats.completedJobs || 0,
          Icon: Briefcase,
          trend: 3,
          trendText: "+3 this week",
        },
        {
          label: "Rating",
          value: stats.rating || 0,
          Icon: Star,
          description: `Based on ${stats.ratingCount || 0} reviews`,
        },
      ];
    },
    [stats]
  );

  if (isLoading) {
    return (
      <div className="flex overflow-x-auto gap-6 pb-6 scrollbar-none snap-x snap-mandatory">
        {[...Array(5)].map((_, index) => (
          <div key={index} className="flex-shrink-0 w-[280px] lg:w-[calc(20%-1.25rem)] lg:min-w-[240px] snap-start h-full">
            <div className="rounded-[24px] p-6 shadow-sm border bg-white border-gray-100 flex flex-col gap-4 h-full animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              <div className="h-8 bg-gray-200 rounded w-3/4"></div>
              <div className="h-3 bg-gray-200 rounded w-2/3"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-[24px] p-6 text-center">
        <p className="text-red-600 font-medium">Failed to load statistics. Please try again.</p>
      </div>
    );
  }

  return (
    <div className="flex overflow-x-auto gap-6 pb-6 scrollbar-none snap-x snap-mandatory">
      {analytics.map((analytic, index) => (
        <div key={index} className="flex-shrink-0 w-[280px] lg:w-[calc(20%-1.25rem)] lg:min-w-[240px] snap-start h-full">
          <KpiCard {...analytic} />
        </div>
      ))}
    </div>
  );
}
