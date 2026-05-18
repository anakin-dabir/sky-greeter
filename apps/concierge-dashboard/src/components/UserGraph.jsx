import { LineChart } from "@ui/components";
import { useGetChartAnalyticsQuery } from "@ui/api";

export function UserGraph() {
  const { data, isLoading, isFetching } = useGetChartAnalyticsQuery();
  const chartData = data?.data;

  return (
    <div className="flex flex-col md:flex-row justify-center items-center gap-8">
      <LineChart
        loading={isLoading || isFetching}
        data={chartData}
        heading="Monthly Earnings"
        dataKeys={[
          {
            key: "earnings",
            color: "#47b0f3",
            axisId: "left",
            label: "Total Earnings",
            isMoney: true,
            type: "monotone",
          },
        ]}
      />
      <LineChart
        loading={isLoading || isFetching}
        data={chartData}
        hideCartesianGrid
        heading="Assignment Analytics"
        dataKeys={[
          {
            key: "count",
            color: "#bfdbfe",
            axisId: "right",
            label: "Total Assignments",
            type: "bar",
          },
          {
            key: "avgValue",
            color: "#22c55e",
            axisId: "left",
            label: "Avg. Assignment Cost",
            isMoney: true,
            type: "line",
          },
        ]}
      />
    </div>
  );
}
