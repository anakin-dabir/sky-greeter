import { RootContainer, UserAvatar, Button } from "@ui/components";
import { useGetBookingByIdQuery, useAssignBookingToConciergeMutation, useGetConciergesToAssignQuery } from "@ui/api";
import { callApi } from "@ui/utils";
import { useMemo } from "react";
import { useParams, useNavigate, Link, useLocation } from "react-router";
import { Star, CheckCircle, Check, ChevronRight, Loader2 } from "lucide-react";

export default function AssignmentDetails() {
  const { bookingId, conciergeId } = useParams();
  const navigate = useNavigate();
  const { state } = useLocation();

  const { data: bookingResponse, isLoading: isBookingLoading, isFetching: isBookingFetching } = useGetBookingByIdQuery(
    { id: bookingId, populate: ["user:firstName,lastName,email,phoneNo", "concierge:firstName,lastName,email,phoneNo"] },
    { skip: !bookingId }
  );
  const booking = bookingResponse?.data;

  const { data: conciergeResponse, isLoading: isConciergeLoading, isFetching: isConciergeFetching } = useGetConciergesToAssignQuery(
    { page: 1, limit: 1000 },
    { skip: !conciergeId }
  );

  const conciergeFromState = state?.concierge;
  const concierge = useMemo(
    () => conciergeFromState || conciergeResponse?.data?.find(item => item?._id === conciergeId) || {},
    [conciergeFromState, conciergeResponse, conciergeId]
  );

  const [assignBookingToConcierge, { isLoading: assigning }] = useAssignBookingToConciergeMutation();
  const isLoading = isBookingLoading || isBookingFetching || isConciergeLoading || isConciergeFetching;

  async function handleConfirm() {
    await callApi(
      assignBookingToConcierge,
      { bookingId, userId: conciergeId },
      { serverSuccess: true, serverError: true },
      () => {
        navigate(`/assign-concierge/status/${bookingId}/${conciergeId}`, { state: { concierge } });
      }
    );
  }

  if (isLoading) {
    return (
      <RootContainer>
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
        </div>
      </RootContainer>
    );
  }

  const maskedPhone = booking?.passenger?.phoneNo
    ? `•••• •••• •••• ${booking.passenger.phoneNo.slice(-4)}`
    : "—";

  return (
    <RootContainer>
      <div className="flex items-center gap-4 mb-6">
        <Link to="/assign-concierge" className="flex items-center justify-center w-10 h-10 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 text-gray-600 font-bold">
          &lt;
        </Link>
        <div className="flex items-center gap-2 text-lg">
          <span className="text-gray-500 font-medium">Assign Concierge</span>
          <ChevronRight size={20} className="text-gray-400" />
          <span className="text-[#409EDB] font-bold">Assignment Details</span>
        </div>
      </div>

      {/* STEP PROGRESS BAR */}
      <div className="mb-8 w-full bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
        <div className="flex items-center justify-between text-sm font-medium text-gray-600">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-green-500 text-white flex items-center justify-center">✓</div>
            <span className="text-green-600 font-semibold">Pick Assignments</span>
          </div>

          <div className="flex-1 border-t border-dashed border-green-300 mx-4" />

          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-green-500 text-white flex items-center justify-center">✓</div>
            <span className="text-green-600 font-semibold">Choose Concierge</span>
          </div>

          <div className="flex-1 border-t border-dashed border-green-300 mx-4" />

          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-[#409EDB] text-white flex items-center justify-center shadow-lg shadow-blue-200">3</div>
            <span className="text-[#409EDB] font-bold">Assignment Details</span>
          </div>

          <div className="flex-1 border-t border-dashed border-gray-300 mx-4" />

          <div className="flex items-center gap-2 opacity-60">
            <div className="w-8 h-8 rounded-full bg-gray-200 text-gray-700 flex items-center justify-center">4</div>
            <span>Assignment Status</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 px-4">
        {/* LEFT: Concierge Card */}
        <div className="p-6 rounded-3xl shadow-sm bg-white border border-gray-100 flex flex-col">
          <h3 className="text-xl font-bold text-gray-900 mb-6">Selected Concierge</h3>

          <div className="flex justify-center mb-4">
            <UserAvatar user={concierge} className="h-16 w-16 text-lg rounded-full" />
          </div>

          <div className="text-center mb-6">
            <div className="text-xl font-bold text-gray-900">
              {concierge?.firstName} {concierge?.lastName}
            </div>
            <div className="text-gray-500 text-sm">{concierge?.address?.city || "—"}</div>
          </div>

          <div className="flex justify-between items-center mb-3 text-sm">
            <span className="text-gray-500">Rating</span>
            <div className="flex items-center gap-1 font-bold text-gray-900">
              <Star size={16} className="fill-yellow-400 text-yellow-400" />
              {concierge?.analytics?.rating || 0}
            </div>
          </div>

          <div className="flex justify-between items-center mb-6 text-sm">
            <span className="text-gray-500">Assignments</span>
            <span className="font-bold text-gray-900">{concierge?.analytics?.count || 0}</span>
          </div>

          <div className="mt-auto p-4 rounded-xl bg-green-50 text-green-700 text-sm flex items-start gap-3 border border-green-100">
            <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-green-700">Perfect Match</p>
              <p className="text-green-700">This concierge specializes in your requested service type</p>
            </div>
          </div>
        </div>

        {/* RIGHT: Booking Details */}
        <div className="p-6 rounded-3xl shadow-sm bg-white border border-gray-100">
          <h3 className="text-xl font-bold text-gray-900 mb-6">Booking Details</h3>

          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Booking ID</span>
              <span className="text-gray-900 font-bold">{booking?.bookingId}</span>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-500">Customer</span>
              <span className="text-gray-900 font-bold">
                {booking?.passenger?.firstName} {booking?.passenger?.lastName}
              </span>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-500">Email</span>
              <span className="text-gray-900 font-bold">{booking?.passenger?.email}</span>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-500">Phone</span>
              <span className="text-gray-900 font-bold">{maskedPhone}</span>
            </div>
          </div>

          <div className="my-6 border-t border-gray-200" />

          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Flight Number</span>
              <span className="text-gray-900 font-bold">{booking?.flight?.flightNo}</span>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-500">Arrival Time</span>
              <span className="text-gray-900 font-bold">{booking?.flight?.dateTime}</span>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-500">Airport</span>
              <span className="text-gray-900 font-bold">{booking?.flight?.airport?.code}</span>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-500">Service Type</span>
              <span className="text-gray-900 font-bold">{booking?.serviceType}</span>
            </div>
          </div>

          <div className="mt-6 p-4 rounded-xl bg-gray-50 text-sm border border-gray-100">
            <p className="text-gray-900 font-bold mb-1">Special Requests</p>
            <p className="text-gray-600">
              {booking?.passenger?.note || "No special requests"}
            </p>
          </div>
        </div>
      </div>

      {/* CONFIRMATION FOOTER */}
      <div className="mt-8 mx-4 p-6 bg-white rounded-2xl border border-gray-200 shadow-sm">
        <div className="flex items-center justify-between gap-6">
          <div>
            <h3 className="text-lg font-bold text-gray-900">Ready to Assign</h3>
            <p className="text-gray-600 text-sm mt-1">
              Confirm to assign {concierge?.firstName} {concierge?.lastName} to booking <span className="font-bold">{booking?.bookingId}</span>
            </p>
          </div>

          <Button
            onClick={handleConfirm}
            disabled={assigning}
            className="w-fit px-6 py-3 rounded-full bg-[#001C34] text-white font-semibold flex items-center gap-2 hover:bg-[#002545] transition whitespace-nowrap"
          >
            {assigning ? <Loader2 size={18} className="animate-spin" /> : <Check size={18} />}
            {assigning ? "Assigning..." : "Confirm Assignment"}
          </Button>
        </div>
      </div>
    </RootContainer>
  );
}
