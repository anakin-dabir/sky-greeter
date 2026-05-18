import { Button, Modal, UserAvatar } from "@ui/components";
import { Download, Mail, Star } from "lucide-react";
import { useSelector, useStartChat } from "@ui/hooks";
import { useRateBookingMutation } from "@ui/api";
import { callApi } from "@ui/utils";
import dayjs from "../../../../../lib/dayjs";
import { useState } from "react";
import { useNavigate } from "react-router";

export function BookingReceiptModal({ isOpen, onOpenChange, booking }) {
  const currentUser = useSelector(state => state.auth.user);
  const displayUser = currentUser;
  const navigate = useNavigate();
  const [rateBooking] = useRateBookingMutation();
  const { start: startChat } = useStartChat({ userDashboard: true });
  const [selectedRating, selectedRatingSet] = useState(booking?.reviews?.userReview || 0);
  const [isRatingSubmitted, isRatingSubmittedSet] = useState(!!booking?.reviews?.userReview);

  const serviceDate = booking?.flight?.dateTime ? dayjs(booking.flight.dateTime).format("YYYY-MM-DD") : "-";
  const location = booking?.flight?.airport?.name
    ? `${booking.flight.airport.name}${booking?.flight?.airport?.code ? ` (${booking.flight.airport.code})` : ""}`
    : "-";
  const amount = Number(booking?.price?.basePrice || 0);
  const total = Number(booking?.payment?.amountPaid?.amount || amount);
  const tax = Math.max(0, total - amount);

  const handleDownloadPDF = () => {
    const win = window.open("", "_blank", "width=520,height=720");
    if (!win) return;
    const doc = win.document;

    const style = doc.createElement("style");
    style.textContent = [
      "body{font-family:sans-serif;padding:32px;color:#001C34;max-width:480px;margin:0 auto}",
      "h2{margin:0 0 4px;font-size:20px}",
      ".sub{color:#6b7280;font-size:13px;margin-bottom:20px}",
      ".row{display:flex;justify-content:space-between;margin-bottom:10px;font-size:14px}",
      ".label{color:#6b7280}",
      ".divider{border:none;border-top:1px solid #e2e8f0;margin:14px 0}",
      ".total{font-weight:700;font-size:15px}",
      ".footer{color:#6b7280;font-size:12px;text-align:center;margin-top:24px;line-height:1.6}",
    ].join("");
    doc.head.appendChild(style);

    const addRow = (label, value, bold) => {
      const row = doc.createElement("div");
      row.className = "row" + (bold ? " total" : "");
      const l = doc.createElement("span");
      l.className = bold ? "" : "label";
      l.textContent = label;
      const v = doc.createElement("span");
      v.textContent = value;
      row.appendChild(l);
      row.appendChild(v);
      doc.body.appendChild(row);
    };

    const addDivider = () => {
      const hr = doc.createElement("hr");
      hr.className = "divider";
      doc.body.appendChild(hr);
    };

    const title = doc.createElement("h2");
    title.textContent = "Receipt";
    doc.body.appendChild(title);

    const sub = doc.createElement("p");
    sub.className = "sub";
    sub.textContent = `Booking ID: ${booking?.bookingId || booking?._id || "-"}`;
    doc.body.appendChild(sub);

    addDivider();
    addRow("Service Date:", serviceDate);
    addRow("Location:", location);
    addRow("Service Type:", booking?.serviceType || "-");
    addRow("Transaction ID:", booking?.payment?.id || "-");
    addDivider();
    addRow("Service Amount:", `$${amount.toFixed(2)}`);
    addRow("Tax & Fees:", `$${tax.toFixed(2)}`);
    addDivider();
    addRow("Total:", `$${total.toFixed(2)}`, true);

    const footer = doc.createElement("p");
    footer.className = "footer";
    footer.textContent = "Thank you for choosing Worldwide Greeter! Questions? support@worldwidegreeter.com";
    doc.body.appendChild(footer);

    win.print();
  };

  const handleSendMessage = async () => {
    if (!booking?.concierge?._id) return;
    await startChat({ targetUserId: booking.concierge._id });
    onOpenChange(false);
  };

  const handleRating = async (rating) => {
    if (isRatingSubmitted) return;
    selectedRatingSet(rating);
    await callApi(
      rateBooking,
      { bookingId: booking._id, rating },
      {},
      () => {
        isRatingSubmittedSet(true);
      }
    );
  };

  return (
    <Modal
      size="lg"
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      hideButtons
      headerSectionClassName="hidden"
      className="max-w-[420px] max-h-[75vh] overflow-hidden flex flex-col"
    >
      <div className="flex flex-col items-center gap-1.5 p-1 overflow-y-auto custom-scrollbar">

        {/* Header */}
        <div className="flex flex-col items-center gap-0.5 shrink-0">
          <h2 className="text-[20px] font-bold text-[#001C34]">Receipt</h2>
          <div className="text-gray-500 text-[12px]">
            Booking ID: {booking?.bookingId || booking?._id || "-"}
          </div>
        </div>

        {/* User Profile */}
        <div className="flex flex-col items-center gap-1.5 mt-1 shrink-0">
          <UserAvatar user={displayUser} className="size-12 text-lg shadow-sm" />
          <div className="text-center">
            <div className="text-[16px] font-bold text-[#001C34]">
              {displayUser.firstName} {displayUser.lastName}
            </div>
            <div className="text-[#374758] text-[11px]">
              {displayUser.role}
            </div>
          </div>
        </div>

        {/* Details Grid */}
        <div className="w-full flex flex-col gap-1.5 mt-1 px-1">
          <ReceiptRow label="Service Date:" value={serviceDate} />
          <ReceiptRow label="Location:" value={location} valueClass="font-semibold text-[#001C34]" />
          <ReceiptRow label="Service Type:" value={booking?.serviceType || "-"} valueClass="font-semibold text-[#001C34]" />
          <ReceiptRow label="Payment Method:" value={booking?.payment?.receiptId || "-"} valueClass="font-semibold text-[#001C34]" />
          <ReceiptRow label="Transaction ID:" value={booking?.payment?.id || "-"} valueClass="font-semibold text-[#001C34]" />
        </div>

        <div className="w-full border-t border-gray-100 my-1"></div>

        {/* Financials */}
        <div className="w-full flex flex-col gap-1.5 px-1">
          <ReceiptRow label="Service Amount:" value={`$${amount.toFixed(2)}`} valueClass="font-semibold text-[#001C34]" />
          <ReceiptRow label="Tax & Fees:" value={`$${tax.toFixed(2)}`} valueClass="font-semibold text-[#001C34]" />

          <div className="flex justify-between items-center mt-0.5">
            <span className="text-[14px] font-bold text-[#001C34]">Total:</span>
            <span className="text-[14px] font-bold text-[#001C34]">${total.toFixed(2)}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-2 w-full mt-1.5 shrink-0">
          <Button
            onClick={handleDownloadPDF}
            className="flex-1 bg-[#001C34] text-white font-bold h-8 rounded-lg shadow-lg shadow-blue-900/10 text-xs"
          >
            <Download size={13} className="mr-2" />
            Download PDF
          </Button>
          <Button
            onClick={handleSendMessage}
            variant="bordered"
            className="flex-1 border-gray-200 text-[#001C34] font-medium h-8 rounded-lg text-xs"
            isDisabled={!booking?.concierge?._id}
          >
            <Mail size={13} className="mr-2" />
            Send message
          </Button>
        </div>

        {/* Footer */}
        <div className="flex flex-col items-center gap-0.5 mt-1 text-center shrink-0 pb-1">
          <div className="text-gray-500 text-[11px]">
            {isRatingSubmitted ? "Thanks for your rating!" : "Rate your experience"}
          </div>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                size={16}
                className={`cursor-pointer transition-colors ${
                  star <= selectedRating
                    ? "text-orange-400 fill-orange-400"
                    : "text-gray-400 hover:text-orange-400"
                } ${isRatingSubmitted ? "cursor-not-allowed" : ""}`}
                onClick={() => handleRating(star)}
              />
            ))}
          </div>

          <div className="text-[10px] text-gray-400 mt-1 leading-tight">
            <div>Thank you for choosing Worldwide Greeter!</div>
            <div>Questions? support@worldwidegreeter.com</div>
          </div>
        </div>

      </div>
    </Modal>
  );
}

function ReceiptRow({ label, value, valueClass = "text-gray-800 font-medium" }) {
  return (
    <div className="flex justify-between items-center text-[15px]">
      <span className="text-gray-500">{label}</span>
      <span className={`text-right ${valueClass}`}>{value}</span>
    </div>
  )
}
