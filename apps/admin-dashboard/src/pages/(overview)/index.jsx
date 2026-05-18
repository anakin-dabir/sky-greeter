import { MainHeadingAndCTA, RootContainer } from "@ui/components";
import { useGetDashboardOverviewQuery } from "@ui/api";
import { AnalyticsOverview } from "@/components/AnalyticsOverview";
import { RecentBookingsWidget } from "@/components/RecentBookingsWidget";
import { ConciergeStatusWidget } from "@/components/ConciergeStatusWidget";

export function OverviewPage() {
  const { data, isLoading, isFetching } = useGetDashboardOverviewQuery(undefined, {
    refetchOnMountOrArgChange: true,
    refetchOnFocus: true,
    refetchOnReconnect: true,
    pollingInterval: 30000,
  });
  const overview = data?.data;
  const loading = isLoading || isFetching;

  return (
    <RootContainer>
      <MainHeadingAndCTA heading={"Dashboard Overview"} description="Welcome back! Here's what's happening with Worldwide Greeter today." />

      <div className="flex flex-col gap-8">
        <AnalyticsOverview stats={overview?.stats} loading={loading} />

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
            <RecentBookingsWidget bookings={overview?.recentBookings} loading={loading} />
            <ConciergeStatusWidget concierges={overview?.conciergeTeam} loading={loading} />
        </div>
      </div>
    </RootContainer>
  );
}
