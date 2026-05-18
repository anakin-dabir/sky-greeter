import { Calendar, Clock, Landmark } from "lucide-react";
import { useCurrency } from "@ui/hooks";

export function CustomPayoutRow({ payout }) {
  const { formatCurrency } = useCurrency();
  const statusStyles = {
    Completed: "bg-[#F0FDF4] text-[#22C55E] border-[#BBF7D0]",
    Processing: "bg-[#F0F9FF] text-[#0EA5E9] border-[#B3E1FF]",
    Pending: "bg-[#FFFBEB] text-[#F59E0B] border-[#FEF3C7]",
    Failed: "bg-[#FEF2F2] text-[#EF4444] border-[#FECACA]",
    Rejected: "bg-[#FEF2F2] text-[#EF4444] border-[#FECACA]",
  };

  const isBank = payout.payoutMethod === "Bank Transfer";
  const hasFee = payout?.fee !== undefined && payout?.fee !== null;
  const hasNetAmount = payout?.netAmount !== undefined && payout?.netAmount !== null;

  return (
    <div className="bg-white border border-[#E2E8F0] rounded-[24px] p-6 hover:shadow-sm transition-shadow">
      <div className="flex items-center justify-between gap-6">
        <div className="flex items-center gap-6">
          <div className="w-14 h-14 rounded-full bg-gray-50 flex items-center justify-center border border-[#E2E8F0]">
            {isBank ? (
              <Landmark size={24} className="text-[#001C34]" />
            ) : (
              <PayPalIcon />
            )}
          </div>
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-3">
              <span className="text-xl font-bold text-[#111827]">{payout.payoutMethod}</span>
              <span className={`px-4 py-1 rounded-full text-[13px] font-bold border flex items-center gap-1.5 ${statusStyles[payout.status]}`}>
                {payout.status}
                {payout.status === "Completed" && <CheckTiny />}
                {payout.status === "Processing" && <CheckTiny />}
                {payout.status === "Pending" && <PendingTiny />}
                {payout.status === "Failed" && <XTiny />}
              </span>
            </div>
            <div className="text-[14px] font-medium text-[#6B7280]">
              Request ID: <span className="text-[#111827] font-semibold">{payout.paymentId || payout.id}</span>
            </div>
              <div className="flex items-center gap-4 text-[13px] text-[#6B7280] font-medium">
                <div className="flex items-center gap-1.5">
                  <Calendar size={14} className="text-gray-400" />
                  <span>{payout.date || "-"}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock size={14} className="text-gray-400" />
                  <span>{payout.time || "-"}</span>
                </div>
              </div>
          </div>
        </div>

        <div className="flex flex-col items-end text-right">
          <div className="text-[20px] font-bold text-[#111827]">{formatCurrency(payout.amount)}</div>
          <div className="text-[12px] font-medium text-[#6B7280] mt-1">
            Fee: {hasFee ? formatCurrency(payout.fee) : "-"} • Net: {hasNetAmount ? formatCurrency(payout.netAmount) : "-"}
          </div>
        </div>
      </div>
    </div>
  );
}

function PayPalIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M7 21L10 3H17.5C19 3 20 4 20 5.5C20 7 19 8 17.5 8H14L13 14H16.5C18 14 19 15 19 16.5C19 18 18 19 16.5 19H10L9 25" stroke="#003087" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const CheckTiny = () => (
  <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
    <path d="M1 4L3.5 6.5L9 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const PendingTiny = () => (
  <div className="flex gap-0.5">
    <div className="w-1 h-1 rounded-full bg-current" />
    <div className="w-1 h-1 rounded-full bg-current" />
  </div>
);

const XTiny = () => (
  <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
    <path d="M1 1L7 7M1 7L7 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
