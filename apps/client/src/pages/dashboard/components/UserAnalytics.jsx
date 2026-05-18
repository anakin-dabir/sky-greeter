import { UserAnalyticsCard } from "@ui/components";
import { useGetKpisQuery } from "@ui/api";
import { Globe, Plane, Star, Timer } from "lucide-react";
import { useMemo } from "react";

export function UserAnalytics() {
  const { data, isLoading, isFetching } = useGetKpisQuery();
  const kpisData = data?.data;

  const analytics = useMemo(
    () => [
      {
        label: "Total Trips",
        value: kpisData?.volume,
        Icon: Globe,
        iconBackgroundClassName: "bg-blue-50 text-blue-500"
      },
      {
        label: "Total Spent",
        value: kpisData?.financial,
        Icon: Plane,
        iconBackgroundClassName: "bg-green-50 text-green-500",
        price: true,
      },
      {
        label: "Average Rating",
        value: kpisData?.quality,
        Icon: Star,
        iconBackgroundClassName: "bg-gray-800 text-white"
      },
      {
        label: "Time Saved",
        value: kpisData?.timeSaved,
        Icon: Timer,
        iconBackgroundClassName: "bg-red-50 text-red-500",
      },
    ],
    [kpisData]
  );

  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {analytics.map((analytic, index) => {
        return <UserAnalyticsCard key={index} {...analytic} loading={isLoading || isFetching} />;
      })}
    </div>
  );
}
