import { useAcceptCancellationRequestMutation } from "@ui/api";
import { ControlledInput, Modal } from "@ui/components";
import { useUpdateRTKCache } from "@ui/hooks";
import { useFormValidation } from "@ui/rhf";
import { callApi } from "@ui/utils";

export function AcceptCancellationModal({ isOpen, onOpenChange, acceptBooking, queryArgs }) {
  const [acceptCancellationRequest] = useAcceptCancellationRequestMutation();
  const { updateCache } = useUpdateRTKCache();

  const { control, handleSubmit, isSubmitting } = useFormValidation({
    defaultValues: {
      refundAmount: acceptBooking.price?.basePrice || 0,
    },
    onSubmit: async values => {
      await callApi(
        acceptCancellationRequest,
        { bookingId: acceptBooking._id, ...values },
        {
          serverSuccess: true,
          serverError: true,
        },
        () => {
          updateCache("getCancellationRequests", queryArgs, { remove: acceptBooking._id });
          onOpenChange();
        }
      );
    },
  });

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      heading="Approve Request"
      confirmButtonText="Approve"
      confirmButtonLoading={isSubmitting}
      confirmButtonCallback={handleSubmit}
    >
      <div className="flex flex-col gap-4">
        <div className="text-gray-700">Would you like to refund amount?</div>

        <ControlledInput
          control={control}
          name="refundAmount"
          startContent="$"
          strictNumber
          label="Refund Amount"
          placeholder="Enter Amount you want to refund"
        />
      </div>
    </Modal>
  );
}
