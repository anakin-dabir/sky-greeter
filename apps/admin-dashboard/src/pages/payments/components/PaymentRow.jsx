import { Check, X, Eye } from "lucide-react";
import { UserAvatar } from "@ui/components";
import { useCurrency } from "@ui/hooks";

export function PaymentRow({ payment, onView, onApprove, onReject, onMarkAsPaid, isConciergeTab }) {
  const { formatCurrency } = useCurrency();
  const { id, paymentId, status, user, amount, method, date, description } = payment;

  const displayId = isConciergeTab && paymentId ? paymentId : id;

  const statusStyles = {
    Completed: "bg-[#F0FDF4] text-[#16A34A] border-[#BBF7D0]",
    Pending: "bg-[#FFF7ED] text-[#EA580C] border-[#FED7AA]",
    Approved: "bg-[#EFF6FF] text-[#2563EB] border-[#BFDBFE]",
    Failed: "bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]",
    Rejected: "bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]",
  };

  return (
    <div className="bg-white border border-gray-200 rounded-[24px] p-8 hover:shadow-sm transition-shadow">
      <div className="flex items-center justify-between gap-6">
        {/* Left: Avatar and Info */}
        <div className="flex items-center gap-6">
          <div className="relative">
            <UserAvatar user={user} className="w-16 h-16 rounded-full object-cover border-2 border-white shadow-sm" />
          </div>
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-3">
              <span className="text-lg font-bold text-[#111827]">{displayId}</span>
              <span className={`px-4 py-1.5 rounded-full text-[13px] font-bold border ${statusStyles[status] || "bg-gray-50 text-gray-500 border-gray-100"}`}>
                {status}
              </span>
            </div>
            <div className="text-[15px] font-medium text-[#6B7280]">
              {user?.name} <span className="mx-1">•</span> {user?.reference}
            </div>
            <div className="text-[14px] font-semibold text-[#111827]">
              {description}
            </div>
          </div>
        </div>

        {/* Right: Amount, Method, Date, View, Actions */}
        <div className="flex items-center gap-8">
          <div className="flex flex-col items-end text-right min-w-[100px]">
            <div className="flex items-center gap-2">
              <span className="text-[20px] font-bold text-[#111827]">{formatCurrency(amount, payment.currency)}</span>
              <button onClick={() => onView(payment)} className="p-1.5 text-[#409EDB] hover:bg-[#409EDB]/10 rounded-lg transition-colors" title="View details">
                <Eye size={20} />
              </button>
            </div>
            <div className="text-[12px] font-bold text-[#6B7280] uppercase tracking-wider mt-1">{method}</div>
            <div className="text-[12px] font-medium text-[#6B7280] mt-0.5">{date}</div>
          </div>

          <div className="flex items-center gap-3">
            {status === "Pending" && (
              <>
                <button
                  onClick={onApprove}
                  className="flex items-center gap-2 bg-[#4CAF50] text-white px-6 h-11 rounded-full font-bold text-[14px] hover:bg-green-600 transition-all shadow-sm"
                >
                  <Check size={18} />
                  Approve
                </button>
                <button
                  onClick={onReject}
                  className="flex items-center gap-2 bg-[#D31308] text-white px-6 h-11 rounded-full font-bold text-[14px] hover:bg-red-700 transition-all shadow-sm"
                >
                  <X size={18} />
                  Reject
                </button>
              </>
            )}

            {status === "Approved" && onMarkAsPaid && (
              <button
                onClick={onMarkAsPaid}
                className="flex items-center gap-2 bg-[#001C34] text-white px-6 h-11 rounded-full font-bold text-[14px] hover:bg-[#002a4d] transition-all shadow-sm"
              >
                <Check size={18} />
                Mark as Paid
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
