import { Modal, Rating } from "@ui/components";
import { useDispatch, useSelector, useUpdateRTKCache } from "@ui/hooks";
import { useState } from "react";
import { closeRatingModal } from "@ui/store";
import { ThemeButton } from "@ui/components";
import { useRateBookingMutation } from "@ui/api";
import { callApi } from "@ui/utils";

export function RatingsModal() {
  const dispatch = useDispatch();
  const { state, bookingId, queryArgs } = useSelector(state => state.option.ratingModal);
  const [rating, ratingSet] = useState(0);
  const [rateBooking, { isLoading }] = useRateBookingMutation();
  const { updateCache } = useUpdateRTKCache();

  const rate = async () => {
    await callApi(
      rateBooking,
      { id: bookingId, rating },
      {
        success: "Concierge rated successfully",
        error: "Failed to rate concierge, Try again",
      },
      data => {
        updateCache("getBookings", queryArgs, { update: { _id: bookingId, ...data } });
        dispatch(closeRatingModal());
      }
    );
  };

  return (
    <Modal
      size="md"
      isOpen={state}
      onOpenChange={() => dispatch(closeRatingModal())}
      hideCloseIcon
      stopDismissing={isLoading}
      customButtons={
        <ThemeButton onClick={rate} size="lg" loading={isLoading}>
          Rate Concierge
        </ThemeButton>
      }
    >
      <div className="flex flex-col items-center text-center gap-4">
        <div className="text-2xl font-bold text-gray-700">How would you rate this concierge?</div>
        <div className="text-gray-600">Your rating helps maintain a high-quality experience for everyone.</div>

        <Rating value={rating} onChange={ratingSet} maxWidth={250} />
      </div>
    </Modal>
  );
}
