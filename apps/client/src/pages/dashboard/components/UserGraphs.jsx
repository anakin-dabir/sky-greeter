import { LineChart } from "@ui/components";
import { useGetChartAnalyticsQuery } from "@ui/api";

export function UserGraph() {
  const { data, isLoading, isFetching } = useGetChartAnalyticsQuery();
  const chartData = data?.data;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
      <LineChart
        loading={isLoading || isFetching}
        data={chartData}
        heading="Monthly Spending"
        dataKeys={[
          {
            key: "spent",
            color: "#47b0f3",
            axisId: "left",
            label: "Total Spent",
            isMoney: true,
            type: "monotone",
            strokeWidth: 3
          },
        ]}
      />
      <LineChart
        loading={isLoading || isFetching}
        data={chartData}
        heading="Trip Analytics"
        dataKeys={[
          {
            key: "count",
            color: "#66BB6A", // Green color from design
            axisId: "left",
            label: "Trips",
            type: "monotone",
            strokeWidth: 3
          }
        ]}
      />
    </div>
  );
}
