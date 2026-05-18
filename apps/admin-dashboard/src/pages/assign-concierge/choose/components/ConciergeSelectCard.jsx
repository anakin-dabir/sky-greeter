import { Avatar } from "@ui/components";
import { Star, CheckCheck } from "lucide-react";
import { Link } from "react-router";

export function ConciergeSelectCard({ user, bookingId, isSelected = false }) {
  const specialties = Array.isArray(user?.specialties) ? user.specialties : [];
  const capacity = user?.analytics?.capacity ?? user?.stats?.activeJobs ?? user?.capacity ?? "—";

  return (
    <div className="bg-white rounded-[24px] p-6 border border-gray-100 shadow-sm flex flex-col gap-5 hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start">
        <div className="flex flex-col gap-3">
          <Avatar
            src={user?.img_url || user?.avatar}
            name={`${user?.firstName} ${user?.lastName}`}
            className="w-[60px] h-[60px] rounded-full"
          />
          <div className="flex flex-col gap-0.5">
            <h3 className="text-[17px] font-bold text-[#111827]">{user?.firstName} {user?.lastName}</h3>
            <p className="text-[#6B7280] text-[13px] font-medium">{user?.address?.city || user?.airport || "—"}</p>
          </div>
        </div>
        <div className="bg-[#EBF9EB] text-[#4BB543] border border-[#D1F2D1] px-3.5 py-1 rounded-full text-[12px] font-bold uppercase">
          Available
        </div>
      </div>

      <div className="flex flex-col gap-3.5 pt-1">
        <div className="flex justify-between items-center text-[14px]">
          <span className="text-[#6B7280] font-medium">Rating</span>
          <div className="flex items-center gap-1.5 font-bold text-[#111827]">
            <Star size={18} className="fill-[#F97316] text-[#F97316]" />
            {user?.analytics?.rating || 0}
          </div>
        </div>
        <div className="flex justify-between items-center text-[14px]">
          <span className="text-[#6B7280] font-medium">Capacity</span>
          <span className="font-bold text-[#111827]">{capacity}</span>
        </div>
        <div className="flex flex-col gap-2.5">
          <span className="text-[#6B7280] text-[14px] font-medium">Specialties</span>
          <div className="flex gap-2">
            {(specialties.length ? specialties : ["—"]).map((spec) => (
              <span key={spec} className="px-3 py-1 bg-[#F3F4F6] text-[#4B5563] rounded-full text-[11px] font-bold border border-[#E5E7EB]">
                {spec}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-2">
        <Link to={`/assign-concierge/details/${bookingId}/${user._id}`} state={{ concierge: user }} className="block w-full">
          {isSelected ? (
            <button className="w-full py-3.5 rounded-full bg-[#001C34] text-white font-bold flex items-center justify-center gap-2 text-[14px]">
              <CheckCheck size={20} strokeWidth={2.5} />
              Selected for Assignment
            </button>
          ) : (
            <button className="w-full py-3.5 rounded-full bg-[#EDF2F7] text-[#4A5568] font-bold hover:bg-[#E2E8F0] transition text-[14px]">
              Select for Assignment
            </button>
          )}
        </Link>
      </div>
    </div>
  );
}
