import { useGetJobsKpisQuery } from "@ui/api";
import { KPIs } from "@ui/components";
import { LucideBriefcaseBusiness, Edit, FolderClock, SquareChartGantt } from "lucide-react";
import { useMemo } from "react";

export function Analytics() {
  const { data, isLoading, isFetching } = useGetJobsKpisQuery();
  const kpisData = data?.data || {};
  const analytics = useMemo(
    () => [
      { label: "All Jobs", value: kpisData?.approvedCount, Icon: LucideBriefcaseBusiness, iconClassName: "text-purple-600" },
      { label: "Active Jobs", value: kpisData?.pendingCount, Icon: SquareChartGantt, iconClassName: "text-green-600" },
      { label: "Paused Jobs", value: kpisData?.modificationCount, Icon: FolderClock, iconClassName: "text-red-600" },
      { label: "Draft Jobs", value: kpisData?.deniedCount, Icon: Edit, iconClassName: "text-gray-600" },
    ],
    [kpisData]
  );

  return (
    <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-8">
      {analytics.map((analytic, index) => (
        <KPIs key={index} {...analytic} value={{ value: analytic.value }} loading={isLoading || isFetching} />
      ))}
    </div>
  );
}
