import { BOOKING_STATUS_OPTIONS, RESERVATION_TYPE_ENUM, SERVICE_TYPES_ENUM, getDefaultSubStatus } from "@config";
import {
  useAssignBookingToConciergeMutation,
  useGetConciergesToAssignQuery,
  useReassignBookingToConciergeMutation,
  useUpdateBookingMutation,
  useUpdateBookingStatusMutation,
} from "@ui/api";
import { ControlledInput, Modal, Select } from "@ui/components";
import { extractModifiedFields, useFormValidation } from "@ui/rhf";
import { callApi, getFullName } from "@ui/utils";
import { useEffect, useMemo } from "react";
import { Controller } from "react-hook-form";
import { Button } from "@heroui/react";

const toDateInput = (date) => {
  const parsed = date ? new Date(date) : null;
  if (!parsed || Number.isNaN(parsed.getTime())) return "";
  return `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, "0")}-${String(parsed.getDate()).padStart(2, "0")}`;
};

const toTimeInput = (date) => {
  const parsed = date ? new Date(date) : null;
  if (!parsed || Number.isNaN(parsed.getTime())) return "";
  return `${String(parsed.getHours()).padStart(2, "0")}:${String(parsed.getMinutes()).padStart(2, "0")}`;
};

export const BookingEditModal = ({ isOpen, onOpenChange, editRequested, onSave }) => {
  const [updateBooking] = useUpdateBookingMutation();
  const [updateStatus] = useUpdateBookingStatusMutation();
  const [assignBookingToConcierge] = useAssignBookingToConciergeMutation();
  const [reassignBookingToConcierge] = useReassignBookingToConciergeMutation();

  const { data: conciergeData } = useGetConciergesToAssignQuery(
    {
      page: 1,
      limit: 1000,
    },
    { skip: !isOpen }
  );

  const conciergeOptions = useMemo(
    () => (conciergeData?.data || []).map(user => ({ label: getFullName(user), value: user._id })),
    [conciergeData]
  );

  const airportOption = useMemo(() => {
    const code = editRequested?.flight?.airport?.code;
    const name = editRequested?.flight?.airport?.name;
    if (!code && !name) return [];
    return [{ label: `${code || ""}${name ? ` - ${name}` : ""}`, value: code || name }];
  }, [editRequested]);

  const { control, reset, isSubmitting, handleSubmit, dirtyFields } = useFormValidation({
    onSubmit: async values => {
      const modifiedFields = extractModifiedFields(values, dirtyFields) || {};
      const bookingId = editRequested?._id;
      if (!bookingId) return;

      const payload = {};
      if (modifiedFields?.serviceType !== undefined) payload.serviceType = values.serviceType;
      if (modifiedFields?.passenger?.email !== undefined) payload.passenger = { ...(payload.passenger || {}), email: values?.passenger?.email };
      if (modifiedFields?.price?.basePrice !== undefined) payload.price = { basePrice: Number(values?.price?.basePrice || 0) };

      if (modifiedFields?.date !== undefined || modifiedFields?.time !== undefined) {
        const combined = values?.date && values?.time ? new Date(`${values.date}T${values.time}`) : null;
        if (combined && !Number.isNaN(combined.getTime())) {
          payload.flight = { ...(payload.flight || {}), dateTime: combined.toISOString() };
        }
      }

      if (Object.keys(payload).length) {
        const ok = await callApi(updateBooking, { bookingId, ...payload }, { serverSuccess: true, serverError: true });
        if (ok === null) return;
      }

      if (modifiedFields?.status !== undefined && values.status && values.status !== editRequested?.status) {
        const ok = await callApi(
          updateStatus,
          {
            bookingId,
            status: values.status,
            subStatus: getDefaultSubStatus(values.status),
          },
          { serverSuccess: true, serverError: true }
        );
        if (ok === null) return;
      }

      if (modifiedFields?.conciergeId !== undefined && values.conciergeId && values.conciergeId !== editRequested?.concierge?._id) {
        if (editRequested?.status === "COMPLETED") return;
        const mutation = editRequested?.concierge?._id ? reassignBookingToConcierge : assignBookingToConcierge;
        const ok = await callApi(
          mutation,
          { bookingId, userId: values.conciergeId },
          { serverSuccess: true, serverError: true }
        );
        if (ok === null) return;
      }

      if (onSave) onSave(bookingId, values);
      onOpenChange(false);
    },
  });

  const isCompletedBooking = editRequested?.status === "COMPLETED";

  useEffect(() => {
    if (editRequested) {
      reset({
        ...editRequested,
        customerName: getFullName(editRequested?.passenger),
        date: toDateInput(editRequested?.flight?.dateTime),
        time: toTimeInput(editRequested?.flight?.dateTime),
        airportCode: editRequested?.flight?.airport?.code,
        conciergeId: editRequested?.concierge?._id || "",
      });
    }
  }, [editRequested, reset]);

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      heading={`Edit Booking – ${editRequested?.bookingId || ""}`}
      size="2xl"
      hideButtons
      classNames={{
        header: "border-b-0 pt-6 px-8 text-[20px] font-bold text-[#001C34]",
        body: "pb-8 px-8 pt-2",
      }}
    >
      <div className="flex flex-col gap-6 max-h-[70vh] overflow-y-auto pr-2 custom-scrollbar">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5">
          <div className="flex flex-col gap-1.5">
            <label className="text-[13px] font-bold text-[#374758] ml-1">Customer Name</label>
            <ControlledInput
              control={control}
              name="customerName"
              placeholder="Jane Doe"
              isDisabled
              classNames={{
                inputWrapper: "bg-[#F9FAFB] border-gray-100 h-11 rounded-xl shadow-none",
              }}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[13px] font-bold text-[#374758] ml-1">Email</label>
            <ControlledInput
              control={control}
              name="passenger.email"
              placeholder="belrahj3@gmail.com"
              classNames={{
                inputWrapper: "bg-[#F9FAFB] border-gray-100 h-11 rounded-xl shadow-none",
              }}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[13px] font-bold text-[#374758] ml-1">Reservation Type</label>
            <Controller
              control={control}
              name="reservationType"
              render={({ field: { value, onChange } }) => (
                <Select
                  value={value || "Arriving"}
                  onChange={onChange}
                  selectItems={RESERVATION_TYPE_ENUM.map(type => ({ label: type, value: type }))}
                  placeholder="Arriving"
                  disabled
                  classNames={{
                    trigger: "bg-[#F9FAFB] border-gray-100 h-11 rounded-xl shadow-none",
                  }}
                />
              )}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[13px] font-bold text-[#374758] ml-1">Service Type</label>
            <Controller
              control={control}
              name="serviceType"
              render={({ field: { value, onChange } }) => (
                <Select
                  value={value}
                  onChange={onChange}
                  selectItems={SERVICE_TYPES_ENUM.map(type => ({ label: type, value: type }))}
                  placeholder="VIP Lounge Access"
                  classNames={{
                    trigger: "bg-[#F9FAFB] border-gray-100 h-11 rounded-xl shadow-none",
                  }}
                />
              )}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[13px] font-bold text-[#374758] ml-1">Airport</label>
            <Controller
              control={control}
              name="airportCode"
              render={({ field: { value, onChange } }) => (
                <Select
                  value={value}
                  onChange={onChange}
                  selectItems={airportOption}
                  placeholder="JFK - John F. Kennedy"
                  disabled
                  classNames={{
                    trigger: "bg-[#F9FAFB] border-gray-100 h-11 rounded-xl shadow-none",
                  }}
                />
              )}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[13px] font-bold text-[#374758] ml-1">Date</label>
            <ControlledInput
              control={control}
              name="date"
              placeholder="2025-08-21"
              classNames={{
                inputWrapper: "bg-[#F9FAFB] border-gray-100 h-11 rounded-xl shadow-none",
              }}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[13px] font-bold text-[#374758] ml-1">Status</label>
            <Controller
              control={control}
              name="status"
              render={({ field: { value, onChange } }) => (
                <Select
                  value={value}
                  onChange={onChange}
                  selectItems={BOOKING_STATUS_OPTIONS.filter(o => o.value !== "").map(opt => ({ label: opt.label, value: opt.value }))}
                  placeholder="Completed"
                  classNames={{
                    trigger: "bg-[#F9FAFB] border-gray-100 h-11 rounded-xl shadow-none",
                  }}
                />
              )}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[13px] font-bold text-[#374758] ml-1">Time</label>
            <ControlledInput
              control={control}
              name="time"
              placeholder="15:30"
              classNames={{
                inputWrapper: "bg-[#F9FAFB] border-gray-100 h-11 rounded-xl shadow-none",
              }}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[13px] font-bold text-[#374758] ml-1">Amount</label>
            <ControlledInput
              name="price.basePrice"
              control={control}
              placeholder="$250"
              startContent={<span className="text-[#374758] font-bold scale-90">$</span>}
              classNames={{
                inputWrapper: "bg-[#F9FAFB] border-gray-100 h-11 rounded-xl shadow-none",
              }}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[13px] font-bold text-[#374758] ml-1">Assigned Concierge</label>
            <Controller
              control={control}
              name="conciergeId"
              render={({ field: { value, onChange } }) => (
                <Select
                  value={value}
                  onChange={onChange}
                  selectItems={conciergeOptions}
                  placeholder="Select concierge"
                  disabled={isCompletedBooking}
                  classNames={{
                    trigger: "bg-[#F9FAFB] border-gray-100 h-11 rounded-xl shadow-none",
                  }}
                />
              )}
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-5 mt-4">
          <Button onPress={handleSubmit} isLoading={isSubmitting} className="bg-[#001C34] text-white font-bold h-11 px-10 rounded-full min-w-[160px] text-[15px]">
            Save Changes
          </Button>
          <Button onPress={() => onOpenChange(false)} variant="bordered" className="bg-white border-gray-200 text-[#001C34] font-bold h-11 px-10 rounded-full min-w-[160px] text-[15px]">
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
};
