import { BOOKING_STATUSES, SERVICE_TYPES_ENUM } from "@config";
import { useUpdateBookingMutation } from "@ui/api";
import { ControlledInput, Modal, Row, Select } from "@ui/components";
import { DateTimePicker } from "@ui/components/DateTimePicker";
import { useUpdateRTKCache } from "@ui/hooks";
import { extractModifiedFields, numberRule, requiredValidation, useFormValidation } from "@ui/rhf";
import { callApi } from "@ui/utils";
import { useEffect } from "react";
import { Controller } from "react-hook-form";

export const BookingEditModal = ({ isOpen, onOpenChange, editRequested, queryArgs }) => {
  const [updateBooking] = useUpdateBookingMutation();
  const { updateCache } = useUpdateRTKCache();
  const { control, reset, nativeIsDirty, isSubmitting, handleSubmit, dirtyFields } = useFormValidation({
    onSubmit: async values => {
      const modifiedFields = extractModifiedFields(values, dirtyFields);

      await callApi(
        updateBooking,
        { bookingId: editRequested._id, ...modifiedFields },
        {
          success: "Booking Update Successfully",
          error: "Failed to update booking, Try Again",
        },
        () => {
          updateCache("getBookings", queryArgs, { update: { _id: editRequested._id, ...modifiedFields } });
          onOpenChange();
        }
      );
    },
  });

  useEffect(() => {
    reset(editRequested);
  }, [editRequested]);

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      heading="Edit Dispatch Details"
      size="2xl"
      confirmButtonText="Save Changes"
      confirmButtonDisabled={!nativeIsDirty}
      confirmButtonLoading={isSubmitting}
      confirmButtonCallback={handleSubmit}
    >
      <div className="flex flex-col gap-4 py-2">
        <p className="text-xs text-gray-500 mb-2 italic">Note: Only specific dispatch fields are editable by Admin.</p>

        <Row className="gap-4">
          <Controller
            control={control}
            name="serviceType"
            render={({ field: { value, onChange } }) => (
              <Select
                label="Vehicle Type (Service Type)"
                value={value}
                onChange={onChange}
                selectItems={SERVICE_TYPES_ENUM.map(type => ({ label: type, value: type }))}
                placeholder="Select Vehicle Type"
              />
            )}
          />

          <Controller
            name="flight.dateTime"
            control={control}
            render={({ field: { value, onChange } }) => (
              <DateTimePicker value={value} onChange={onChange} label="PU Date & Time" />
            )}
          />
        </Row>

        <Row className="gap-4">
          <ControlledInput control={control} name="flight.airport.name" label="PU Location" placeholder="Enter PU Location" />
          <ControlledInput control={control} name="flight.airport.code" label="Do Location" placeholder="Enter Do Location" />
        </Row>

        <Row className="gap-4">
          <ControlledInput control={control} name="networkAffiliate" label="Network Affiliate" placeholder="Enter Affiliate" />
          <ControlledInput control={control} name="jobType" label="Job Type" placeholder="Enter Job Type" />
        </Row>

        <Row className="gap-4">
          <ControlledInput control={control} name="chauffeurNumber" label="Chauffeur Number" placeholder="Enter Number" />
          <ControlledInput control={control} name="ePax" label="#Pax" placeholder="Enter Pax count" />
        </Row>

        <Row className="gap-4">
          <ControlledInput control={control} name="puCity" label="PU City" placeholder="Enter PU City" />
          <ControlledInput control={control} name="puZip" label="PU Zip" placeholder="Enter PU Zip" />
        </Row>

        <Row className="gap-4">
          <ControlledInput control={control} name="dispatchNotes" label="Dispatch Notes" placeholder="Enter notes" />
          <ControlledInput control={control} name="vipStatus" label="VIP Status" placeholder="Enter status" />
        </Row>

        <Row className="gap-4">
          <ControlledInput control={control} name="manualAffiliate" label="Manual Affiliate" placeholder="Enter affiliate" />
          <ControlledInput control={control} name="aliasCompany" label="Alias Company" placeholder="Enter company" />
        </Row>

        <Row className="gap-4">
          <ControlledInput control={control} name="accountNo" label="Account No" placeholder="Enter account no" />
          <ControlledInput control={control} name="roomNo" label="Room No" placeholder="Enter room no" />
        </Row>

        <Row className="gap-4">
          <ControlledInput control={control} name="incident" label="Incident" placeholder="Enter incident" />
          <ControlledInput control={control} name="companyNotes" label="Company Notes" placeholder="Enter company notes" />
        </Row>
      </div>
    </Modal>
  );
};
