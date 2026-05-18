import { RootContainer } from "@ui/components";
import { useSelector } from "@ui/hooks";
import { AnalyticsKPIs } from "@/components/AssignmentKPIs";
import { PendingAssignments } from "@/components/PendingAssignments";

export function OverviewPage() {
  const user = useSelector(state => state.auth.user);

  return (
    <RootContainer>
      <div className="mb-5">
        <h1 className="text-[24px] font-bold text-[#001C34]">Welcome back, {user?.firstName || "Sarah"}!</h1>
        <p className="text-[#6B7280] text-[15px] font-medium">Here's your concierge dashboard overview for today.</p>
      </div>
      <AnalyticsKPIs />
      <PendingAssignments />
    </RootContainer>
  );
}
