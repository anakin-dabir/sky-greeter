import { Modal, ModalContent, ModalHeader, ModalBody } from "@heroui/react";
import { UserAvatar } from "@ui/components";
import { X, Mail, Phone, Calendar, Clock, Copy, Check } from "lucide-react";
import { useGetPayoutByIdQuery, useSendPaymentReceiptMutation } from "@ui/api";
import { useCurrency } from "@ui/hooks";
import { callApi } from "@ui/utils";

const isFilled = (value) => value !== undefined && value !== null && String(value).trim() !== "";

const formatDate = (value) => {
  const date = value ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString("en-CA");
};

const formatTime = (value) => {
  const date = value ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) return "-";
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
};

const formatMethod = (method) => method?.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase()) || "N/A";
const formatStatus = (status) => {
  const normalized = String(status || "").trim().toUpperCase();
  if (normalized === "COMPLETED" || normalized === "SUCCESS") return "Completed";
  if (normalized === "PENDING") return "Pending";
  if (normalized === "APPROVED") return "Approved";
  if (normalized === "REJECTED") return "Rejected";
  if (normalized === "FAILED") return "Failed";
  return status || "N/A";
};
const formatPerson = (person) => {
  if (!person) return "-";
  if (typeof person === "string") return person;
  return `${person.firstName || ""} ${person.lastName || ""}`.trim() || person.email || "-";
};

const formatActor = (person, status) => {
  const label = formatPerson(person);
  if (label !== "-") return label;
  const normalized = String(status || "").toUpperCase();
  if (normalized === "PENDING") return "Pending";
  if (normalized === "APPROVED") return "Awaiting processing";
  return "-";
};

export function PaymentDetailsModal({ isOpen, onClose, payment, onApprove, onReject, onMarkAsPaid }) {
  const { formatCurrency } = useCurrency();
  const isPayout = payment?.kind === "payout";
  const payoutId = isPayout ? (payment?.id || payment?.paymentId) : null;
  const { data: payoutData } = useGetPayoutByIdQuery({ id: payoutId }, { skip: !isOpen || !payoutId });
  const [sendReceipt] = useSendPaymentReceiptMutation();
  const fresh = payoutData?.data;

  const handleSendReceipt = async () => {
    const bookingId = payment?.bookingDbId || payment?._id;
    
    if (!bookingId) {
      console.error("No booking ID found for receipt");
      return;
    }

    await callApi(
      sendReceipt,
      { bookingId },
      { 
        success: "Receipt sent successfully to customer's email",
        serverError: true 
      },
      () => {
        onClose();
      }
    );
  };

  if (!payment) return null;

  const p = fresh
    ? {
        ...payment,
        status: formatStatus(fresh.status ?? payment.status),
        amount: fresh.amount ?? payment.amount,
        description: fresh.notes || payment.description,
        method: fresh.payoutMethod ? formatMethod(fresh.payoutMethod) : payment.method,
        user: fresh.user
          ? {
              ...payment.user,
              name: `${fresh.user.firstName || ""} ${fresh.user.lastName || ""}`.trim() || payment.user?.name,
              email: fresh.user.email ?? payment.user?.email,
              phoneNo: fresh.user.phoneNo ?? payment.user?.phoneNo,
              img_url: fresh.user.img_url ?? payment.user?.img_url,
            }
          : payment.user,
        payoutMethodDetails: fresh.payoutMethodDetails,
        approvedBy: fresh.approvedBy,
        approvedAt: fresh.approvedAt,
        processedBy: fresh.processedBy,
        processedAt: fresh.processedAt,
        transactionId: fresh.serviceDetails || payment.transactionId || payment.bookingId,
      }
    : payment;

  const statusStyles = {
    Completed: "bg-[#E6F4EA] text-[#1E8E3E] border-[#C2E7CB]",
    Pending: "bg-[#FFF8E1] text-[#F9A825] border-[#FFF1C1]",
    Approved: "bg-[#E3F2FD] text-[#0288D1] border-[#B3E5FC]",
    Rejected: "bg-[#FCE4E4] text-[#C62828] border-[#FFCDD2]",
    Failed: "bg-[#FCE4E4] text-[#C62828] border-[#FFCDD2]",
  };

  const isPayPal = p.method === "PayPal";
  const bankDetails = p.payoutMethodDetails?.metadata || {};

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      hideCloseButton
      size="3xl"
      classNames={{
        base: "bg-white rounded-[32px] p-6 max-w-[850px]",
        header: "p-0 mb-5",
        body: "p-0",
      }}
    >
      <ModalContent>
        <ModalHeader className="flex justify-between items-center bg-white px-0 py-0">
          <h2 className="text-[24px] font-bold text-[#001C34]">
            {isPayout ? "Payment Request Details" : "Payment Details"}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X size={20} />
          </button>
        </ModalHeader>
        <ModalBody className="px-0 py-0">
          <div className="border border-[#E2E8F0] rounded-[24px] p-6 bg-white mb-6">
            {/* User Profile Header */}
            <div className="flex items-start justify-between mb-5 pb-5 border-b border-[#F1F5F9]">
              <div className="flex gap-4">
                <div className="size-16 rounded-full overflow-hidden shrink-0 border border-gray-100">
                  <UserAvatar user={p.user} className="w-full h-full object-cover" />
                </div>
                <div className="flex flex-col gap-1">
                  <h3 className="text-[20px] font-bold text-[#001C34] mb-0.5">{p.user?.name || "Rejoice James"}</h3>
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                    <div className="flex items-center gap-2 text-[#344256] text-[13px]">
                      <Mail size={16} className="text-[#64748B]" />
                      <span>{p.user?.email || "john.smith@email.com"}</span>
                    </div>
                    <div className="flex items-center gap-2 text-[#344256] text-[13px]">
                      <Phone size={16} className="text-[#64748B]" />
                      <span>{p.user?.phoneNo || "+1 (555) 123-4567"}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-6 mt-1">
                    <div className="flex items-center gap-2 text-[#344256] text-[13px]">
                      <Calendar size={16} className="text-[#64748B]" />
                      <span>{formatDate(p.createdAt || p.date)}</span>
                    </div>
                    <div className="flex items-center gap-2 text-[#344256] text-[13px]">
                      <Clock size={16} className="text-[#64748B]" />
                      <span>{formatTime(p.createdAt || p.date)}</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex flex-col gap-2 items-end">
                <div className={`px-4 py-1 rounded-full text-[12px] font-bold border h-fit ${statusStyles[p.status] || "bg-gray-50 text-gray-500 border-[#E2E8F0]"}`}>
                  {p.status}
                </div>
                {p.status !== "Completed" && (
                  <div className="px-4 py-1 rounded-full text-[12px] font-bold border h-fit bg-[#FFF8E1] text-[#F9A825] border-[#FFF1C1]">
                    Unpaid
                  </div>
                )}
              </div>
            </div>

            {/* Info Grid */}
            <div className={`grid grid-cols-3 gap-y-8 gap-x-6 ${isPayout ? "mb-6" : "mb-8"}`}>
              <div className="flex flex-col gap-1.5">
                <span className="text-[#64748B] text-[14px] font-medium tracking-tight">Payment ID</span>
                <span className="text-[#001C34] font-bold text-[16px]">{p.paymentId || p.id || "-"}</span>
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="text-[#64748B] text-[14px] font-medium tracking-tight">Transaction ID:</span>
                <span className="text-[#001C34] font-bold text-[16px]">{p.transactionId || p.bookingId || "-"}</span>
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="text-[#64748B] text-[14px] font-medium tracking-tight">Method</span>
                <span className="text-[#001C34] font-bold text-[16px]">{p.method || "Bank Transfer"}</span>
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="text-[#64748B] text-[14px] font-medium tracking-tight">Amount:</span>
                <span className="text-[#001C34] font-bold text-[16px]">
                  {formatCurrency(p.amount, p.currency)}
                </span>
              </div>

              {isPayout ? (
                <>
                  <div className="flex flex-col gap-1.5">
                    <span className="text-[#64748B] text-[14px] font-medium tracking-tight">
                      {p.status === "Rejected" ? "Reject By:" : "Approved By:"}
                    </span>
                    <span className="text-[#001C34] font-bold text-[16px]">{formatActor(p.approvedBy, p.status)}</span>
                    <div className="flex items-center gap-4 mt-0.5 text-[12px] text-[#64748B]">
                      <div className="flex items-center gap-1.5">
                        <Calendar size={14} className="opacity-60" />
                        <span>{formatDate(p.approvedAt) || "-"}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Clock size={14} className="opacity-60" />
                        <span>{formatTime(p.approvedAt) || "-"}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <span className="text-[#64748B] text-[14px] font-medium tracking-tight">Payment Process By:</span>
                    <span className="text-[#001C34] font-bold text-[16px]">{formatActor(p.processedBy, p.status)}</span>
                    <div className="flex items-center gap-4 mt-0.5 text-[12px] text-[#64748B]">
                      <div className="flex items-center gap-1.5">
                        <Calendar size={14} className="opacity-60" />
                        <span>{formatDate(p.processedAt) || "-"}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Clock size={14} className="opacity-60" />
                        <span>{formatTime(p.processedAt) || "-"}</span>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex flex-col gap-1.5">
                    <span className="text-[#64748B] text-[14px] font-medium tracking-tight">Service Type:</span>
                    <span className="text-[#001C34] font-bold text-[16px]">{p.serviceType || "Arrival Assistance"}</span>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <span className="text-[#64748B] text-[14px] font-medium tracking-tight">Flight Number:</span>
                    <span className="text-[#001C34] font-bold text-[16px]">{p.flightNumber || "AA1234"}</span>
                  </div>
                </>
              )}
            </div>

            <div className={isPayout ? "mb-6" : ""}>
              <span className="text-[#64748B] text-[14px] font-medium tracking-tight block mb-1.5">Description:</span>
              <span className="text-[#001C34] font-medium text-[14px] leading-relaxed">{p.description || "VIP Lounge Access + Departure Help"}</span>
            </div>

            {isPayout && (
              <div className="pt-6 border-t border-[#F1F5F9] mt-6">
                {isPayPal ? (
                  <div className="flex flex-col gap-2">
                    <span className="text-[#64748B] text-[14px] font-medium tracking-tight">PayPal Account ID:</span>
                    <div className="flex items-center gap-2">
                      <span className="text-[#001C34] font-bold text-[16px]">{p.user?.email || "john.smith@email.com"}</span>
                      <button className="text-gray-400 hover:text-gray-600">
                        <Copy size={16} />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-4 gap-6">
                    <div className="flex flex-col gap-1.5">
                      <span className="text-[#64748B] text-[14px] font-medium tracking-tight">Bank Type:</span>
                      <span className="text-[#001C34] font-bold text-[16px]">{bankDetails.bankName || "-"}</span>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <span className="text-[#64748B] text-[14px] font-medium tracking-tight">Account Type:</span>
                      <span className="text-[#001C34] font-bold text-[16px]">{bankDetails.accountType || "-"}</span>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <span className="text-[#64748B] text-[14px] font-medium tracking-tight">Routing Number:</span>
                      <div className="flex items-center gap-2">
                        <span className="text-[#001C34] font-bold text-[16px]">{bankDetails.routingNumber || "-"}</span>
                        <button className="text-gray-400 hover:text-gray-600">
                          <Copy size={16} />
                        </button>
                      </div>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <span className="text-[#64748B] text-[14px] font-medium tracking-tight">Account Number:</span>
                      <div className="flex items-center gap-2">
                        <span className="text-[#001C34] font-bold text-[16px]">{bankDetails.accountNumber || "-"}</span>
                        <button className="text-gray-400 hover:text-gray-600">
                          <Copy size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="flex justify-end gap-5 pt-2">
            {isPayout ? (
              <>
                {p.status === "Pending" ? (
                  <>
                    <button
                      onClick={() => { onReject(p); onClose(); }}
                      className="bg-[#D31308] text-white h-14 px-8 rounded-full font-bold text-[16px] flex items-center justify-center gap-3 hover:opacity-90 transition-all shadow-sm active:scale-95 min-w-[200px]"
                    >
                      <X size={20} strokeWidth={3} className="border-2 border-white rounded-full p-0.5" />
                      Reject Payment
                    </button>
                    <button
                      onClick={() => { onApprove(p); onClose(); }}
                      className="bg-[#4CAF50] text-white h-14 px-8 rounded-full font-bold text-[16px] flex items-center justify-center gap-3 hover:opacity-90 transition-all shadow-sm active:scale-95 min-w-[200px]"
                    >
                      <Check size={20} strokeWidth={3} className="border-2 border-white rounded-full p-0.5" />
                      Approve Payment
                    </button>
                  </>
                ) : p.status === "Approved" ? (
                  <button
                    onClick={() => { onMarkAsPaid(p); onClose(); }}
                    className="bg-[#001C34] text-white h-14 px-8 rounded-full font-bold text-[16px] flex items-center justify-center gap-3 hover:opacity-90 transition-all shadow-sm active:scale-95 min-w-[200px]"
                  >
                    <Check size={20} className="border-2 border-white rounded-full p-0.5" />
                    Mark as Paid
                  </button>
                ) : null}
              </>
            ) : (
              <>
                <button
                  onClick={onClose}
                  className="flex-1 h-12 rounded-full border border-[#E2E8F0] text-[#001C34] text-[15px] font-bold hover:bg-gray-50 transition-all"
                >
                  Cancel
                </button>
                {p.status === "Pending" ? (
                  <div className="flex gap-3 flex-1">
                    <button
                      onClick={() => { onReject(p); onClose(); }}
                      className="w-fit flex-1 h-12 rounded-full bg-[#D31308] text-white text-[15px] font-bold hover:opacity-90 transition-all"
                    >
                      Reject
                    </button>
                    <button
                      onClick={() => { onApprove(p); onClose(); }}
                      className="w-fit flex-1 h-12 rounded-full bg-[#4CAF50] text-white text-[15px] font-bold hover:opacity-90 transition-all"
                    >
                      Approve
                    </button>
                  </div>
                ) : p.status === "Approved" ? (
                  <button
                    onClick={() => { onMarkAsPaid(p); onClose(); }}
                    className="w-fit flex-1 h-12 rounded-full bg-[#001C34] text-white text-[15px] font-bold hover:opacity-90 transition-all"
                  >
                    Mark as Paid
                  </button>
                ) : (
                  <button
                    onClick={handleSendReceipt}
                    className="w-fit flex-1 h-12 rounded-full bg-[#001C34] text-white text-[18px] font-bold hover:opacity-90 transition-all"
                  >
                    Send
                  </button>
                )}
              </>
            )}
          </div>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
}
