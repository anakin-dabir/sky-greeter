import { DATE_FORMATS } from "@config";
import { StatusChip } from "@ui/components";
import { useDayjs } from "@ui/lib";
import { getFullName } from "@ui/utils";
import { MapPin, Check, Clock } from "lucide-react";

export function CustomRow({ isSelected, b, setSelectedBooking }) {
  const { dayjstz } = useDayjs();

  const PRIORITY_COLORS = {
    High: "text-red-600 bg-red-50 border-red-200",
    Medium: "text-orange-600 bg-orange-50 border-orange-200",
    Low: "text-green-600 bg-green-50 border-green-200"
  };

  const priorityColor = PRIORITY_COLORS[b.priority] || PRIORITY_COLORS.Low;

  return (
    <div
      key={b._id}
      onClick={() => setSelectedBooking(b._id)}
      className={`p-4 rounded-xl cursor-pointer transition bg-white border border-gray-100 hover:border-gray-200 flex items-center gap-6`}
    >
      {/* CHECKBOX */}
      <div
        className={`w-5 h-5 rounded flex items-center justify-center border transition-all
            ${isSelected ? "bg-primary border-primary text-white" : "border-gray-300 bg-white"}`}
      >
        {isSelected && <Check size={14} strokeWidth={3} />}
      </div>

      {/* ID & NAME */}
      <div className="flex flex-col min-w-32">
        <span className="font-bold text-gray-900 text-sm">{b.bookingId}</span>
        <span className="text-gray-500 text-xs">{getFullName(b.user || b.passenger)}</span>
      </div>

      {/* SERVICE TYPE */}
      <div className="flex-1 text-sm text-gray-700 font-medium">
        {b.serviceType}
      </div>

      {/* AIRPORT */}
      <div className="flex items-center gap-2 text-sm text-gray-600 w-24">
        <MapPin size={16} className="text-gray-400" />
        {b?.flight?.airport?.code || "-"}
      </div>

      {/* DATE & TIME */}
      <div className="flex flex-col gap-0.5 text-sm text-gray-700 w-32">
        <div className="flex items-center gap-1.5 font-bold">
          <Clock size={14} className="text-gray-400" />
          {b?.flight?.dateTime ? dayjstz(b.flight.dateTime).format(DATE_FORMATS.TIME) : "-"}
        </div>
        <div className="text-[11px] text-gray-400 ml-5">
          {b?.flight?.dateTime ? dayjstz(b.flight.dateTime).format(DATE_FORMATS.INFO) : "-"}
        </div>
      </div>

      {/* PRIORITY TAG */}
      <div className={`px-4 py-1 rounded-full text-xs font-semibold border ${priorityColor} w-20 text-center`}>
        {b.priority}
      </div>

    </div>
  );
}
