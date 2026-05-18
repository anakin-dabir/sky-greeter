import { useState } from "react";
import {
  useGetPendingApprovalsQuery,
  useApproveBookingMutation,
  useRejectBookingMutation,
} from "@ui/api";
import { BookingDetailsModal } from "../booking/components/BookingDetailsModal";
import { Eye, Check, X, MapPin } from "lucide-react";
import { getFullName } from "@ui/utils";
import { useDayjs } from "@ui/lib";

export default function PendingApprovalsPage() {
  const { data, isLoading } = useGetPendingApprovalsQuery();

  // API returns: { status, message, data: [...] }
  const bookings = Array.isArray(data?.data) ? data.data : [];

  const [approveBooking] = useApproveBookingMutation();
  const [rejectBooking] = useRejectBookingMutation();

  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);

  const { dayjstz } = useDayjs();

  const handleApprove = async bookingId => {
    await approveBooking({ bookingId });
  };

  const handleReject = async bookingId => {
    await rejectBooking({ bookingId, reason: "Rejected by admin" });
  };

  return (
    <div className="flex flex-col gap-6">
      {/* PAGE HEADER */}
      <div>
        <h1 className="text-2xl font-semibold text-primary-dark">Booking Approvals</h1>
        <p className="text-gray-600">Review and approve customer bookings</p>
      </div>

      {/* TABLE */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm overflow-x-auto">
        <table className="min-w-full border-collapse">
          <thead>
            <tr className="bg-gray-100">
              <th className="text-left px-4 py-2 font-semibold text-gray-700">Customer</th>
              <th className="text-left px-4 py-2 font-semibold text-gray-700">Airport</th>
              <th className="text-left px-4 py-2 font-semibold text-gray-700">Date</th>
              <th className="text-left px-4 py-2 font-semibold text-gray-700">Time</th>
              <th className="text-left px-4 py-2 font-semibold text-gray-700">Service</th>
              <th className="text-left px-4 py-2 font-semibold text-gray-700">Amount</th>
              <th className="text-left px-4 py-2 font-semibold text-gray-700">Actions</th>
            </tr>
          </thead>

          <tbody>
            {/* LOADING STATE */}
            {isLoading &&
              [...Array(3)].map((_, i) => (
                <tr key={i} className="border-b">
                  <td className="px-4 py-3"><div className="h-4 w-40 bg-gray-200 rounded animate-pulse" /></td>
                  <td className="px-4 py-3"><div className="h-4 w-10 bg-gray-200 rounded animate-pulse" /></td>
                  <td className="px-4 py-3"><div className="h-4 w-16 bg-gray-200 rounded animate-pulse" /></td>
                  <td className="px-4 py-3"><div className="h-4 w-16 bg-gray-200 rounded animate-pulse" /></td>
                  <td className="px-4 py-3"><div className="h-4 w-20 bg-gray-200 rounded animate-pulse" /></td>
                  <td className="px-4 py-3"><div className="h-4 w-14 bg-gray-200 rounded animate-pulse" /></td>
                  <td className="px-4 py-3"><div className="h-4 w-20 bg-gray-200 rounded animate-pulse" /></td>
                </tr>
              ))}

            {/* EMPTY STATE */}
            {!isLoading && bookings.length === 0 && (
              <tr>
                <td colSpan={7} className="text-center py-6 text-gray-500">
                  No pending approvals.
                </td>
              </tr>
            )}

            {/* DATA ROWS */}
            {!isLoading &&
              bookings.map(booking => (
                <tr key={booking._id} className="border-b hover:bg-gray-50 transition">

                  {/* CUSTOMER */}
                  <td className="px-4 py-3">
                    <div className="flex flex-col">
                      <span className="font-medium text-gray-800">
                        {getFullName(booking.passenger)}
                      </span>
                      <span className="text-gray-600 text-sm">{booking.passenger?.email}</span>
                    </div>
                  </td>

                  {/* AIRPORT */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1 text-gray-700">
                      <MapPin size={16} />
                      {booking.flight?.airport?.code}
                    </div>
                  </td>

                  {/* DATE */}
                  <td className="px-4 py-3">
                    {dayjstz(booking.flight?.dateTime).format("YYYY-MM-DD")}
                  </td>

                  {/* TIME */}
                  <td className="px-4 py-3">
                    {dayjstz(booking.flight?.dateTime).format("hh:mm A")}
                  </td>

                  {/* SERVICE */}
                  <td className="px-4 py-3">
                    {booking.serviceType}
                  </td>

                  {/* AMOUNT */}
                  <td className="px-4 py-3">
                    ${booking.price?.basePrice}
                  </td>

                  {/* ACTIONS */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">

                      {/* VIEW */}
                      <Eye
                        className="cursor-pointer text-[#409EDB]"
                        onClick={() => {
                          setSelectedBooking(booking);
                          setViewModalOpen(true);
                        }}
                      />

                      {/* APPROVE */}
                      <button
                        onClick={() => handleApprove(booking._id)}
                        className="bg-green-500 hover:bg-green-600 text-white px-4 py-1.5 rounded-full flex items-center gap-1"
                      >
                        <Check size={16} /> Approve
                      </button>

                      {/* REJECT */}
                      <button
                        onClick={() => handleReject(booking._id)}
                        className="bg-red-500 hover:bg-red-600 text-white px-4 py-1.5 rounded-full flex items-center gap-1"
                      >
                        <X size={16} /> Reject
                      </button>

                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {/* MODAL */}
      <BookingDetailsModal
        isOpen={viewModalOpen}
        onOpenChange={setViewModalOpen}
        viewRequested={selectedBooking}
      />
    </div>
  );
}
