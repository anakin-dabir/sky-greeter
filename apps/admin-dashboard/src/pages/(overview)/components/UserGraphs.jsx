import { LineChart } from "@ui/components";
import { useGetChartAnalyticsQuery } from "@ui/api";

export function AdminGraph() {
  const { data, isLoading, isFetching } = useGetChartAnalyticsQuery();
  const chartData = data?.data;

  return (
    <div className="flex flex-col md:flex-row justify-center items-center gap-8 w-full">
      <LineChart
        loading={isLoading || isFetching}
        data={chartData}
        heading="Booking Trends"
        dataKeys={[
          {
            key: "count",
            color: "#47b0f3",
            axisId: "left",
            label: "Total Bookings",
          },
        ]}
      />

      <LineChart
        loading={isLoading || isFetching}
        data={chartData}
        hideCartesianGrid
        heading="Financial Performance"
        dataKeys={[
          {
            key: "gmv",
            color: "#bfdbfe",
            axisId: "right",
            label: "Total Sales Volume",
            isMoney: true,
            type: "bar",
          },
          {
            key: "revenue",
            color: "#22c55e",
            axisId: "left",
            label: "Net Revenue",
            isMoney: true,
            type: "line",
          },
        ]}
      />
    </div>
  );
}
