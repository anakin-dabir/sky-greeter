import { useState } from "react";
import { UserAvatar, Modal } from "@ui/components";
import { cn } from "@ui/utils";
import { Calendar, Clock, Eye, Flag, MapPin, Plane, Check, X, AlertCircle, CheckCircle2, Timer } from "lucide-react";
import { useNavigate } from "react-router";
import { useAssignmentAction } from "../../../hooks/useAssignment";

function FlagAssignmentModal({ isOpen, onOpenChange }) {
  const [reason, setReason] = useState("");

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      size="2xl"
      hideButtons
      hideCloseIcon={false}
      className="rounded-[24px]"
    >
      {/* Info box */}
      <div className="border border-[#E4E4E7] rounded-[12px] p-4 text-center mb-2">
        <h3 className="text-[16px] font-bold text-[#001C34] mb-2">Are you flagging this assignment?</h3>
        <p className="font-[400] text-[14px] text-[#344256] leading-relaxed mx-auto">
          Could you please provide more details on your reasons for flagging this assignment?
        </p>
      </div>

      {/* Textarea */}
      <div className="space-y-2">
        <label className="text-[14px] font-medium text-[#344256]">
          What is the reason why you are flagging this assignment?
        </label>
        <textarea
          value={reason}
          onChange={e => setReason(e.target.value)}
          placeholder="Write your reason here..."
          rows={5}
          className="w-full border border-[#E2E8F0] rounded-[12px] px-4 py-3 text-[14px] text-[#374151] placeholder:text-[#6B7280] resize-none focus:outline-none focus:border-[#47b0f3] transition-colors"
        />
      </div>

      {/* Footer buttons */}
      <div className="flex items-center gap-3 pt-2">
        <button
          onClick={() => onOpenChange(false)}
          className="flex-1 h-12 rounded-full border border-[#E2E8F0] text-[#374151] text-[14px] font-medium hover:bg-gray-50 transition-all"
        >
          Cancel
        </button>
        <button
          onClick={() => {
            // TODO: wire to API
            onOpenChange(false);
            setReason("");
          }}
          disabled={!reason.trim()}
          className="flex-[1] h-12 rounded-full bg-[#001C34] text-white text-[14px] font-medium hover:bg-[#001C34]/90 transition-all disabled:opacity-40"
        >
          Flag Assignment
        </button>
      </div>
    </Modal>
  );
}

const STATUS_CONFIG = {
  Accepted: {
    badge: "bg-[#E6F4FF] text-[#0070F3] border-[#BAE0FF]",
    icon: CheckCircle2,
    label: "ACCEPTED",
  },
  Active: {
    badge: "bg-[#E6FFFB] text-[#13C2C2] border-[#87E8DE]",
    icon: Timer,
    label: "IN PROGRESS",
  },
  Pending: {
    badge: "bg-[#FFF9F0] text-[#D97706] border-[#FFE7CC]",
    icon: AlertCircle,
    label: "PENDING",
  },
  Completed: {
    badge: "bg-[#F0FFF4] text-[#22C55E] border-[#BBF7D0]",
    icon: CheckCircle2,
    label: "COMPLETED",
  },
  Rejected: {
    badge: "bg-[#FFF1F0] text-[#FF4D4F] border-[#FFA39E]",
    icon: AlertCircle,
    label: "Rejected",
  },
};

const PRIORITY_CONFIG = {
  "Very High": { badge: "bg-[#FFF1F0] text-[#FF4D4F] border-[#FFA39E]" },
  "High": { badge: "bg-[#FFF1F0] text-[#FF4D4F] border-[#FFA39E]" },
  "High Priority": { badge: "bg-[#FFF1F0] text-[#FF4D4F] border-[#FFA39E]" },
  "Medium": { badge: "bg-[#FFFBE6] text-[#D48806] border-[#FFE58F]" },
  "Medium Priority": { badge: "bg-[#FFFBE6] text-[#D48806] border-[#FFE58F]" },
  "Low": { badge: "bg-[#F6FFED] text-[#52C41A] border-[#B7EB8F]" },
  "Low Priority": { badge: "bg-[#F6FFED] text-[#52C41A] border-[#B7EB8F]" },
};

const TIER_COLORS = {
  Gold: "text-[#4CAF50]",
  Premium: "text-[#47B0F3]",
  Silver: "text-[#64748B]",
};

function getNextActionLabel(dispatchStatus) {
  switch (dispatchStatus) {
    case "ACCEPTED":
      return "Start Assignment";
    case "IN_PROGRESS":
      return "Mark En Route";
    case "EN_ROUTE":
      return "Mark On Site";
    case "ON_SITE":
      return "With Client";
    case "WITH_CLIENT":
      return "Mark Complete";
    default:
      return "Continue Assignment";
  }
}

export function AssignmentCard({ assignment, queryArgs, onActionComplete }) {
  const navigate = useNavigate();
  const [flagModalOpen, setFlagModalOpen] = useState(false);
  const { assignmentAction, assignmentLoading, lock } = useAssignmentAction({
    bookingId: assignment.id,
    queryArgs,
    callbackFn: onActionComplete,
  });

  const {
    bookingId,
    serviceType,
    status,
    priority,
    price,
    tier,
    duration,
    dispatchStatus,
    passenger,
    airport,
    flightNo,
    assigDateTime,
    request,
    specialServices,
    date,
    time,
    isFlagged,
  } = assignment;

  const statusCfg = STATUS_CONFIG[status] || STATUS_CONFIG.Pending;
  const StatusIcon = statusCfg.icon;
  const priorityCfg = priority ? PRIORITY_CONFIG[priority] : null;
  const tierColor = tier ? (TIER_COLORS[tier] || "text-[#374151]") : null;

  const isPending = status === "Pending";
  const isActive = status === "Active";
  const isCompleted = status === "Completed";
  const isRejected = status === "Rejected";

  const earningLabel = isRejected ? "You Lost" : (isCompleted ? "You Earned" : "You will earn");

  return (
    <div className="bg-white rounded-[20px] border border-[#E2E8F0] p-6 hover:border-gray-300 transition-all flex flex-col gap-5">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <h3 className="text-[18px] font-black text-[#001C34] tracking-tight">{bookingId}</h3>

          <div className={cn(
            "px-3 py-1 rounded-full text-[11px] font-bold flex items-center gap-1.5 border tracking-wide",
            statusCfg.badge
          )}>
            {statusCfg.label}
            <StatusIcon size={12} />
          </div>

          {priority && priorityCfg && (
            <div className={cn(
              "px-3 py-1 rounded-full text-[11px] font-bold border tracking-wide",
              priorityCfg.badge
            )}>
              {priority}
            </div>
          )}
        </div>

        <div className="text-[13px] font-medium text-[#94A3B8] shrink-0">
          Duration: {duration || "-"}
        </div>
      </div>

      {/* Service Type */}
      <div className="text-[13px] font-semibold text-[#334155] -mt-3">{serviceType}</div>

      {/* Info Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Passenger */}
        <div className="flex items-start gap-2.5">
          <UserAvatar
            user={{ firstName: passenger.name.split(" ")[0], lastName: passenger.name.split(" ")[1] }}
            className="size-9 rounded-full text-xs flex-shrink-0"
          />
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] uppercase tracking-widest text-[#94A3B8] font-bold">Passenger</span>
            <span className="text-[13px] font-bold text-[#001C34] truncate">{passenger.name}</span>
          </div>
        </div>

        {/* Airport */}
        <div className="flex items-start gap-2.5">
          <div className="size-9 rounded-full bg-[#F8FAFC] flex items-center justify-center flex-shrink-0">
            <MapPin size={16} className="text-[#94A3B8]" />
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] uppercase tracking-widest text-[#94A3B8] font-bold">Airport</span>
            <span className="text-[13px] font-bold text-[#001C34]">{airport}</span>
          </div>
        </div>

        {/* Flight */}
        <div className="flex items-start gap-2.5">
          <div className="size-9 rounded-full bg-[#F8FAFC] flex items-center justify-center flex-shrink-0">
            <Plane size={16} className="text-[#94A3B8] -rotate-45" />
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] uppercase tracking-widest text-[#94A3B8] font-bold">Flight</span>
            <span className="text-[13px] font-bold text-[#001C34]">{flightNo}</span>
          </div>
        </div>

        {/* Assig. Date & Time */}
        <div className="flex items-start gap-2.5">
          <div className="size-9 rounded-full bg-[#F8FAFC] flex items-center justify-center flex-shrink-0">
            <Clock size={16} className="text-[#94A3B8]" />
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] uppercase tracking-widest text-[#94A3B8] font-bold">Assig. Date & Time</span>
            <span className="text-[13px] font-bold text-[#001C34]">{assigDateTime}</span>
          </div>
        </div>
      </div>

      {/* Request */}
      <div className="space-y-1">
        <div className="text-[13px] font-bold text-[#001C34]">Request:</div>
        <p className="text-[13px] text-[#64748B] leading-relaxed max-w-4xl">{request}</p>
      </div>

      {/* Special Services */}
      <div className="space-y-2">
        <div className="text-[13px] font-bold text-[#001C34]">Special Services:</div>
        <div className="flex flex-wrap gap-2">
          {specialServices?.length ? (
            specialServices.map((svc, i) => (
              <span
                key={i}
                className="px-3 py-1 bg-[#F8FAFC] border border-[#E2E8F0] rounded-full text-[11px] font-semibold text-[#475569]"
              >
                {svc}
              </span>
            ))
          ) : (
            <span className="px-3 py-1 bg-[#F8FAFC] border border-[#E2E8F0] rounded-full text-[11px] font-semibold text-[#475569]">
              Not specified
            </span>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="pt-4 border-t border-[#F1F5F9] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Earning info */}
        <div className="flex flex-wrap items-center gap-2 text-[13px]">
          <span className="font-semibold text-[#001C34]">{earningLabel}</span>
          <span className="size-1.5 rounded-full bg-[#CBD5E1] inline-block" />
          <span className="text-[#6B7280] font-normal">
            ${price.toFixed(2)}
          </span>
          {tier && (
            <>
              <span className="size-1.5 rounded-full bg-[#CBD5E1] inline-block" />
              <span className={cn("font-bold", tierColor)}>{tier}</span>
            </>
          )}
          <span className="size-1.5 rounded-full bg-[#CBD5E1] inline-block" />
          <span className="flex items-center gap-1.5 text-[#64748B]">
            <Calendar size={13} /> {date}
          </span>
          <span className="size-1.5 rounded-full bg-[#CBD5E1] inline-block" />
          <span className="flex items-center gap-1.5 text-[#64748B]">
            <Clock size={13} /> {time}
          </span>

          {isFlagged && (
            <>
              <span className="size-1.5 rounded-full bg-[#CBD5E1] inline-block" />
              <button
                onClick={() => setFlagModalOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF1F0] text-[#FF4D4F] text-[11px] font-bold border border-[#FFA39E] hover:bg-[#FFA39E]/20 transition-all cursor-pointer"
              >
                Flagged <Flag size={11} className="fill-[#FF4D4F]" />
              </button>
            </>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Pending: Accept/Reject */}
          {isPending && (
            <>
              <button
                disabled={lock}
                onClick={() => assignmentAction("accept")}
                className="flex items-center gap-1.5 h-9 px-4 bg-[#E6F4FF] text-[#0070F3] border border-[#BAE0FF] rounded-full text-[12px] font-bold hover:bg-[#BAE0FF] transition-all disabled:opacity-50"
              >
                <Check size={13} strokeWidth={3} /> Accept
              </button>
              <button
                disabled={lock}
                onClick={() => assignmentAction("reject")}
                className="flex items-center gap-1.5 h-9 px-4 bg-[#FFF1F0] text-[#FF4D4F] border border-[#FFA39E] rounded-full text-[12px] font-bold hover:bg-[#FFA39E] hover:text-white transition-all disabled:opacity-50"
              >
                <X size={13} strokeWidth={3} /> Reject
              </button>
            </>
          )}

          {/* Active: Continue Flow */}
          {isActive && (
            <button
              onClick={() => navigate(`/assignments/${assignment.id}`)}
              className="flex items-center gap-1.5 h-9 px-5 bg-[#001C34] text-white rounded-full text-[12px] font-bold hover:bg-[#001C34]/90 transition-all disabled:opacity-50"
            >
              <Check size={13} strokeWidth={3} /> {getNextActionLabel(dispatchStatus)}
            </button>
          )}

          {/* View Details */}
          <button
            onClick={() => navigate(`/assignments/${assignment.id}`)}
            className="flex items-center gap-1.5 h-9 px-4 bg-white border border-[#E2E8F0] rounded-full text-[12px] font-bold text-[#409EDB] hover:bg-gray-50 transition-all shadow-sm"
          >
            View Assignment Details <Eye size={14} />
          </button>
        </div>
      </div>

      {/* Flag Assignment Modal */}
      <FlagAssignmentModal
        isOpen={flagModalOpen}
        onOpenChange={setFlagModalOpen}
      />
    </div>
  );
}
