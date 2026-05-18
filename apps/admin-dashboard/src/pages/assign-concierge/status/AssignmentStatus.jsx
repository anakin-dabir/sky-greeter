import { RootContainer, Button } from "@ui/components";
import { useGetBookingByIdQuery, useGetConciergesToAssignQuery } from "@ui/api";
import { useMemo } from "react";
import { useParams, useNavigate, Link, useLocation } from "react-router";
import { CheckCircle, Calendar, Mail, Home, ChevronRight, Loader2 } from "lucide-react";

export default function AssignmentStatus() {
  const { bookingId, conciergeId } = useParams();
  const navigate = useNavigate();
  const { state } = useLocation();

  const { data: bookingResponse, isLoading: isBookingLoading, isFetching: isBookingFetching } = useGetBookingByIdQuery(
    { id: bookingId, populate: ["concierge:firstName,lastName,email,phoneNo"] },
    { skip: !bookingId }
  );

  const { data: conciergeResponse, isLoading: isConciergeLoading, isFetching: isConciergeFetching } = useGetConciergesToAssignQuery(
    { page: 1, limit: 1000 },
    { skip: !conciergeId }
  );

  const booking = bookingResponse?.data || {};
  const concierge = useMemo(
    () => state?.concierge || conciergeResponse?.data?.find(item => item?._id === conciergeId) || {},
    [state, conciergeResponse, conciergeId]
  );
  const isLoading = isBookingLoading || isBookingFetching || isConciergeLoading || isConciergeFetching;

  if (isLoading) {
    return (
      <RootContainer>
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
        </div>
      </RootContainer>
    );
  }

  return (
    <RootContainer>
      <div className="flex items-center gap-4 mb-6">
        <Link to="/assign-concierge" className="flex items-center justify-center w-10 h-10 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 text-gray-600 font-bold">
          &lt;
        </Link>
        <div className="flex items-center gap-2 text-lg">
          <span className="text-gray-500 font-medium">Assign Concierge</span>
          <ChevronRight size={20} className="text-gray-400" />
          <span className="text-[#409EDB] font-bold">Assignment Status</span>
        </div>
      </div>

      {/* STEP PROGRESS BAR */}
      <div className="mb-10 w-full bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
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
            <div className="w-8 h-8 rounded-full bg-green-500 text-white flex items-center justify-center">✓</div>
            <span className="text-green-600 font-semibold">Assignment Details</span>
          </div>

          <div className="flex-1 border-t border-dashed border-green-300 mx-4" />

          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-green-500 text-white flex items-center justify-center shadow-lg shadow-green-200">✓</div>
            <span className="text-green-600 font-bold">Assignment Status</span>
          </div>
        </div>
      </div>

      {/* SUCCESS CONTENT */}
      <div className="px-4">
        <div className="max-w-xl mx-auto p-10 rounded-3xl bg-white shadow-sm border border-gray-100 text-center">
          <div className="flex justify-center mb-6">
            <div className="w-24 h-24 rounded-full bg-green-100 flex items-center justify-center border border-green-200">
              <CheckCircle className="text-green-600" size={48} strokeWidth={2} />
            </div>
          </div>

          <h2 className="text-2xl font-bold text-gray-900 mb-2">Assignment Successful!</h2>

          <p className="text-gray-600 mb-6">
            Booking has been successfully assigned to{" "}
            <strong className="text-gray-900">
              {concierge?.firstName} {concierge?.lastName}
            </strong>
          </p>

          <div className="text-sm text-gray-700 mb-8 flex justify-between px-8 py-3 bg-gray-50 rounded-xl border border-gray-100">
            <span className="font-medium text-gray-500">Booking ID</span>
            <span className="font-bold text-gray-900">{booking?.bookingId || bookingId}</span>
          </div>

          <div className="flex flex-col gap-3">
            <Button
              className="py-3 rounded-full flex items-center justify-center gap-2 bg-[#001C34] text-white font-semibold hover:bg-[#002545] transition"
              onClick={() => navigate("/bookings")}
            >
              <Calendar size={18} />
              View all Bookings
            </Button>

            <Button
              className="py-3 rounded-full border border-gray-300 flex items-center justify-center gap-2 text-gray-700 bg-gray-50 font-medium hover:bg-gray-100 transition"
              onClick={() => navigate("/customers")}
            >
              <Mail size={18} />
              Message Concierge
            </Button>

            <Button
              className="py-3 rounded-full border border-gray-300 flex items-center justify-center gap-2 text-gray-700 bg-gray-50 font-medium hover:bg-gray-100 transition"
              onClick={() => navigate("/")}
            >
              <Home size={18} />
              Back to Dashboard
            </Button>
          </div>
        </div>
      </div>
    </RootContainer>
  );
}
