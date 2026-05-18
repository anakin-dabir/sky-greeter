import { useGetPartnerApplicationKpisQuery } from "@ui/api";
import { KPIs } from "@ui/components";
import { CheckCircle, Edit, CircleX, SquareChartGantt } from "lucide-react";
import { useMemo } from "react";

export function Analytics({ showTrend = false }) {
  const { data, isLoading, isFetching } = useGetPartnerApplicationKpisQuery();
  const kpisData = data?.data || {};

  const analytics = useMemo(
    () => [
      { label: "Approved", value: kpisData?.approvedCount, Icon: CheckCircle, iconClassName: "text-green-600" },
      { label: "Pending Review", value: kpisData?.pendingCount, Icon: SquareChartGantt, iconClassName: "text-yellow-600" },
      { label: "Modification Requested", value: kpisData?.modificationCount, Icon: Edit, iconClassName: "text-blue-600" },
      { label: "Denied", value: kpisData?.deniedCount, Icon: CircleX, iconClassName: "text-red-600" },
    ],
    [kpisData]
  );

  return (
    <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-8">
      {analytics.map((analytic, index) => (
        <KPIs key={index} {...analytic} value={{ value: analytic.value }} loading={isLoading || isFetching} showTrend={showTrend} />
      ))}
    </div>
  );
}
