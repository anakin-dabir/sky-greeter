import { AirportLeaderboard } from "./AirportLeaderboard";
import { ServicePopularity } from "./ServicePopularity";
import { useGetLeaderboardAnalyticsQuery } from "@ui/api";

export function Leaderboard() {
  const { data, isLoading, isFetching } = useGetLeaderboardAnalyticsQuery(undefined, {
    refetchOnMountOrArgChange: true,
    refetchOnFocus: true,
    refetchOnReconnect: true,
  });
  const leaderboardData = data?.data;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      <AirportLeaderboard data={leaderboardData?.airports} loading={isLoading || isFetching} />
      <ServicePopularity data={leaderboardData?.services} loading={isLoading || isFetching} />
    </div>
  );
}
