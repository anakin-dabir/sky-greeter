import { Divider, IconText, Rating, ThemeButton, UserAvatar } from "@ui/components";
import { getFullName } from "@ui/utils";
import { Phone, Mail, MapPin } from "lucide-react";
import { useNavigate } from "react-router";

export function ConciergeAssignmentCard({ user, bookingId }) {
  const navigate = useNavigate();

  function goToDetails() {
    navigate(`/assign-concierge/details/${bookingId}/${user._id}`);
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 flex flex-col gap-4 px-4 max-sm:py-4 sm:py-6 h-fit">
      <div className="flex gap-3 items-center">
        <UserAvatar user={user} className="h-14 w-14 text-base" />

        <div className="flex flex-col">
          <div className="text-lg text-gray-700 font-bold">{getFullName(user)}</div>
          <IconText text={user?.email} Icon={Mail} textClassName="pb-0.5" />
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <IconText text={user?.phoneNo} Icon={Phone} />
        <IconText text={user?.address?.city} Icon={MapPin} />
      </div>

      <Divider />

      <div className="flex flex-col gap-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col -space-y-1">
            <div className="text-lg font-bold text-gray-700">{user?.analytics?.count || 0}</div>
            <div className="text-gray-500">Assignments Completed</div>
          </div>

          <div className="flex flex-col -space-y-1">
            <div className="text-lg font-bold text-gray-700">{user?.analytics?.rating || 0}</div>
            <Rating readOnly value={user?.analytics?.rating || 0} />
          </div>
        </div>
      </div>

      {/* New Step 3 button */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 mt-auto">
        <ThemeButton onClick={goToDetails} size="lg">
          Select For Assignment
        </ThemeButton>
      </div>
    </div>
  );
}
