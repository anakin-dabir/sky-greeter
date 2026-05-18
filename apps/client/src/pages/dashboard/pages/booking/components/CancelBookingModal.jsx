import { useRequestCancellationMutation } from "@ui/api";
import { Modal } from "@ui/components";
import { useUpdateRTKCache } from "@ui/hooks";
import { callApi } from "@ui/utils";

export function CancelBookingModal({ isOpen, onOpenChange, cancellationRequestedId, queryArgs }) {
  const { updateCache } = useUpdateRTKCache();
  const [requestCancellation, { isLoading }] = useRequestCancellationMutation();
  async function request() {
    await callApi(
      requestCancellation,
      { id: cancellationRequestedId },
      {
        success: "Booking cancellation requested successfully!",
        error: "Failed to request cancellation",
      },
      data => {
        onOpenChange();
        updateCache("getBookings", queryArgs, { update: data });
      }
    );
  }
  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      heading="Request Cancellation?"
      confirmButtonText="Request"
      confirmButtonCallback={request}
      confirmButtonLoading={isLoading}
    >
      <div className="text-gray-500">
        Are you sure you want to cancel this booking with
        <br />
        <span className="font-semibold">Booking ID:</span> <span>{cancellationRequestedId}</span>
      </div>
    </Modal>
  );
}
