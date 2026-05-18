import { AnalyticsKPIs } from "@/components/AnalyticsKPIs";
import { Leaderboard } from "@/components/Leaderboard";
import { MainHeadingAndCTA } from "@ui/components";

export function AnalyticsPage() {
  return (
    <div className="flex flex-col gap-6">
      <MainHeadingAndCTA heading="Analytics" />
      
      <AnalyticsKPIs />

      <Leaderboard />
    </div>
  );
}
