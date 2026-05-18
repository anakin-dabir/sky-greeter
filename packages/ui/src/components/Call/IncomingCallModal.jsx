import { Phone, X } from "lucide-react";
import { getFullName } from "../../utils";
import { UserAvatar } from "../UserAvatar";

export function IncomingCallModal({ caller, onAccept, onReject }) {
  return (
    <div className="fixed flex flex-col gap-4 top-4 right-4 z-50 w-80 bg-white rounded-2xl shadow-2xl border border-gray-200 p-4 animate-slide-in-top">
      <div className="flex items-center gap-4">
        <UserAvatar user={caller} className="size-13" />
        <div>
          <h3 className="font-bold text-gray-700 text-base">{getFullName(caller)}</h3>
          <div className="text-gray-600 text-sm">{caller?.role}</div>
          <p className="text-xs text-green-600 font-medium flex items-center gap-1">
            <span className="w-2 h-2 bg-green-600 rounded-full animate-pulse"></span>
            Incoming Audio Call...
          </p>
        </div>
      </div>

      <div className="flex gap-3">
        <button
          onClick={onReject}
          className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-red-100 text-red-600 hover:bg-red-200 font-semibold transition-colors"
        >
          <X size={20} /> Decline
        </button>
        <button
          onClick={onAccept}
          className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-green-500 text-white hover:bg-green-600 font-semibold shadow-lg shadow-green-500/20 transition-colors"
        >
          <Phone size={20} fill="currentColor" /> Accept
        </button>
      </div>
    </div>
  );
}
