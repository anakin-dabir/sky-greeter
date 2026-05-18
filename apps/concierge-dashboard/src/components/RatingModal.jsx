import { useAssignmentAction } from "@/hooks/useAssignment";
import { Modal, Rating, ThemeButton } from "@ui/components";
import { useDispatch, useSelector } from "@ui/hooks";
import { closeRatingModal } from "@ui/store";
import { useEffect, useState } from "react";

export function RatingModal() {
  const dispatch = useDispatch();
  const { state, bookingId, queryArgs, localQueryArgs, existingRating = 0, actionMode = "complete" } = useSelector(state => state.option.ratingModal);
  const [rating, ratingSet] = useState(0);

  useEffect(() => {
    if (state) {
      ratingSet(Number(existingRating) || 0);
    }
  }, [state, existingRating]);

  const { assignmentAction, assignmentLoading, lock } = useAssignmentAction({
    bookingId,
    queryArgs,
    localQueryArgs,
    payload: {
      rating,
    },
    callbackFn: () => dispatch(closeRatingModal()),
  });

  return (
    <Modal
      size="md"
      isOpen={state}
      onOpenChange={() => dispatch(closeRatingModal())}
      hideCloseIcon
      stopDismissing={lock || assignmentLoading("complete")}
      customButtons={
        <ThemeButton
          onClick={() => assignmentAction("complete")}
          disabled={lock || (actionMode === "rate" && Number(rating) <= 0)}
          loading={assignmentLoading("complete")}
          size="lg"
        >
          {actionMode === "rate" ? "Save Rating" : "Complete Booking"}
        </ThemeButton>
      }
    >
      <div className="flex flex-col items-center text-center gap-4">
        <div className="text-2xl font-bold text-gray-700">How would you rate this customer?</div>
        <div className="text-gray-600">Your rating helps maintain a high-quality experience for everyone.</div>

        <Rating value={rating} onChange={ratingSet} maxWidth={250} />
      </div>
    </Modal>
  );
}
