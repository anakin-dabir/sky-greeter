import { MainHeadingAndCTA, RecentBookingActivity, RootContainer } from "@ui/components";
import { useSelector } from "@ui/hooks";
import { useGetDashboardBookingsQuery } from "@ui/api";
import { UserAnalytics } from "../../components/UserAnalytics";
import { UserGraph } from "../../components/UserGraphs";

export function DashboardOverviewPage() {
  const user = useSelector(state => state.auth.user);

  // Fetch the 3 most recent bookings from the live API
  const { data: bookingsResponse } = useGetDashboardBookingsQuery({
    page: 1,
    limit: 3,
    // No tab filter to get all recent bookings regardless of status
  });

  const recentBookings = bookingsResponse?.data || [];

  return (
    <RootContainer>
      <MainHeadingAndCTA heading={`Welcome Back ${user.firstName}!👋`} description="Here's a summary of your dashboard activities." />
      <UserAnalytics />
      <UserGraph />
      <RecentBookingActivity 
        heading="Recent Activity" 
        description="Your most recent activity carried out" 
        allowViewDetails 
        bookings={recentBookings}
      />
    </RootContainer>
  );
}
