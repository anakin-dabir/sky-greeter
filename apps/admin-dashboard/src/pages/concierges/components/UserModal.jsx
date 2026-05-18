import { ControlledInput, Modal, ShowChildren, Select } from "@ui/components";
import { Controller, useWatch } from "react-hook-form";
import { ChevronDown } from "lucide-react";
import { emailRule, extractModifiedFields, requiredValidation, useFormValidation } from "@ui/rhf";
import { useEffect, useMemo, useState } from "react";
import { useCreateUserMutation, useUpdateUserMutation, useDeleteUserMutation, useGetAirportLocationOptionsQuery } from "@ui/api";
import { callApi } from "@ui/utils";
import { useUpdateRTKCache } from "@ui/hooks";
import { COUNTRY_OPTIONS, normalizeCountryValue } from "@/utils/countries";

export function UserModal({ isOpen, onOpenChange, edit, queryArgs }) {
  const [tabKey, setTabKey] = useState("CONCIERGE");

  // --------------------------------------------------
  // API hooks
  // --------------------------------------------------
  const [createUser] = useCreateUserMutation();
  const [updateUser] = useUpdateUserMutation();
  const [deleteUser] = useDeleteUserMutation();

  const { updateCache } = useUpdateRTKCache();

  // --------------------------------------------------
  // FORM SETUP
  // --------------------------------------------------
  const { control, resetForm, handleSubmit, isSubmitting, dirtyFields, isDirty, setFieldValue } = useFormValidation({
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phoneNo: "",
      ssn: "",
      role: "",
      profile: { bio: "" },
      address: { city: "", state: "", country: "", address: "" },
    },

    onSubmit: async values => {
      const fn = edit ? updateUser : createUser;
      const modified = extractModifiedFields(values, dirtyFields);

      await callApi(fn, { role: tabKey, ...modified, ...(edit ? { userId: edit._id } : {}) }, { serverError: true, serverSuccess: true }, data => {
        updateCache("getConcierges", queryArgs, edit ? { update: { _id: edit._id, ...modified } } : { add: data });

        onOpenChange();
      });
    },
  });

  const { data: countriesResponse } = useGetAirportLocationOptionsQuery({}, { skip: !isOpen });
  const countries = countriesResponse?.data?.countries || [];
  const selectedCountry = useWatch({ control, name: "address.country" });
  const selectedState = useWatch({ control, name: "address.state" });

  const selectedCountryCode = useMemo(() => {
    const normalized = normalizeCountryValue(selectedCountry);
    const match = countries.find(item => item.country === normalized || item.countryCode === normalized || normalizeCountryValue(item.country) === normalized);
    return match?.countryCode || "";
  }, [countries, selectedCountry]);

  const { data: statesResponse } = useGetAirportLocationOptionsQuery(
    { country: selectedCountryCode },
    { skip: !isOpen || !selectedCountryCode }
  );
  const states = statesResponse?.data?.states || [];

  const selectedStateCode = useMemo(() => {
    const state = String(selectedState || "").trim();
    if (!state) return "";
    const lower = state.toLowerCase();
    const match = states.find(item => {
      const itemState = String(item?.state || "").trim();
      const itemCode = String(item?.stateCode || "").trim();
      return itemState === state || itemCode === state || itemState.toLowerCase() === lower || itemCode.toLowerCase() === lower;
    });
    return match?.stateCode || "";
  }, [states, selectedState]);

  const { data: citiesResponse } = useGetAirportLocationOptionsQuery(
    { country: selectedCountryCode, state: selectedStateCode },
    { skip: !isOpen || !selectedCountryCode || !selectedStateCode }
  );
  const cities = citiesResponse?.data?.cities || [];

  const stateOptions = useMemo(() => {
    return states.map(item => ({ value: item.state, label: item.state }));
  }, [states]);

  const cityOptions = useMemo(() => {
    return cities.map(item => ({ value: item.city, label: item.city }));
  }, [cities]);

  // --------------------------------------------------
  // EFFECT: Prefill form when editing
  // --------------------------------------------------
  useEffect(() => {
    if (edit) {
      resetForm({
        ...edit,
        address: {
          ...(edit.address || {}),
          country: normalizeCountryValue(edit?.address?.country),
        },
      });
    }
    setTabKey("CONCIERGE");
  }, [edit]);

  // --------------------------------------------------
  // DELETE HANDLER
  // --------------------------------------------------
  const handleDelete = async () => {
    if (!edit?._id) return;

    const confirmed = window.confirm(`Are you sure you want to delete user "${edit.firstName} ${edit.lastName}"?`);

    if (!confirmed) return;

    try {
      await deleteUser({ userId: edit._id }).unwrap();

      updateCache("getAllCustomers", queryArgs, {
        delete: edit._id,
      });

      onOpenChange();
    } catch (err) {
      console.error("Delete failed:", err);
    }
  };

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------
  return (
    <Modal
      key={edit}
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      heading={edit ? "Edit Concierge" : "Add New Concierge"}
      size="3xl"
      hideButtons
      className="rounded-[40px] max-h-[85vh]"
      contentContinerClassName="p-8 pt-0"
    >
      <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-6">
        <Concierge
          control={control}
          edit={edit}
          selectedCountryCode={selectedCountryCode}
          selectedStateCode={selectedStateCode}
          stateOptions={stateOptions}
          cityOptions={cityOptions}
          setFieldValue={setFieldValue}
        />

        <div className="flex items-center justify-center gap-4 mt-2">
          <button
            type="button"
            onClick={onOpenChange}
            className="w-full py-4 rounded-[32px] border border-gray-100 text-[#344054] font-bold text-sm bg-white hover:bg-gray-50 transition-all shadow-sm"
          >
            Close
          </button>
          <button
            type="submit"
            disabled={!isDirty || isSubmitting}
            className="w-full py-4 rounded-[32px] bg-[#001C34] text-white font-bold text-sm hover:bg-[#002a4d] transition-all disabled:opacity-50 shadow-xl shadow-blue-900/10"
          >
            {isSubmitting ? "Processing..." : edit ? "Update Concierge" : "Create Concierge"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

// --------------------------------------------------
// CONCIERGE TAB FORM
// --------------------------------------------------
function Concierge({ control, edit, selectedCountryCode, selectedStateCode, stateOptions, cityOptions, setFieldValue }) {
  const labelClass = "text-[14px] font-bold text-[#344256] mb-2";
  const inputClass = "bg-[#F9FAFB] border-gray-100 rounded-2xl h-14";

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-6">
        <ControlledInput
          rules={requiredValidation("First Name")}
          control={control}
          name="firstName"
          label={<div className={labelClass}>First Name</div>}
          placeholder="Enter first name"
          className={inputClass}
        />
        <ControlledInput
          control={control}
          name="lastName"
          label={<div className={labelClass}>Last Name</div>}
          placeholder="Enter last name"
          className={inputClass}
        />
      </div>

      <div className="grid grid-cols-2 gap-6">
        <ShowChildren ef={!edit}>
          <ControlledInput
            rules={emailRule}
            control={control}
            name="email"
            label={<div className={labelClass}>Email</div>}
            placeholder="Enter email address"
            className={inputClass}
          />
        </ShowChildren>
        <ControlledInput
          rules={requiredValidation("SSN")}
          control={control}
          name="ssn"
          label={<div className={labelClass}>SSN</div>}
          placeholder="Enter SSN"
          className={inputClass}
        />
      </div>

      <div className="grid grid-cols-2 gap-6 items-end">
        <ControlledInput
          rules={requiredValidation("Phone Number")}
          control={control}
          name="phoneNo"
          label={<div className={labelClass}>Phone Number</div>}
          placeholder="(000)-000-0000"
          className={inputClass}
          startContent={
            <div className="flex items-center gap-2 pr-2 border-r border-gray-100 mr-2 text-[12px] text-[#344256] font-bold">
              <img src="https://flagcdn.com/w20/us.png" className="w-5 h-3.5 object-cover rounded-sm" alt="US" />
              US+1
              <ChevronDown size={14} className="text-[#94A3B8]" />
            </div>
          }
        />
        <div className="flex-1">
          <Controller
            name="address.country"
            control={control}
            rules={requiredValidation("Country")}
            render={({ field, fieldState: { error } }) => (
                <Select
                  name={field.name}
                  value={field.value || ""}
                  onBlur={field.onBlur}
                  label={<div className={labelClass}>Country</div>}
                  placeholder="Select a country"
                  error={!!error}
                  errorMessage={error?.message}
                  triggerClassName={inputClass}
                  selectItems={COUNTRY_OPTIONS}
                  valueKey="value"
                  labelKey="label"
                  onChange={(value) => {
                    setFieldValue("address.country", value || "");
                    setFieldValue("address.state", "");
                    setFieldValue("address.city", "");
                  }}
                />
              )}
            />
          </div>
        </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="flex-1">
          <Controller
            name="address.state"
            control={control}
            rules={requiredValidation("State")}
            render={({ field, fieldState: { error } }) => (
              <Select
                name={field.name}
                value={field.value || ""}
                onBlur={field.onBlur}
                label={<div className={labelClass}>State</div>}
                placeholder="Select a state"
                error={!!error}
                errorMessage={error?.message}
                triggerClassName={inputClass}
                disabled={!selectedCountryCode}
                selectItems={stateOptions}
                valueKey="value"
                labelKey="label"
                onChange={(value) => {
                  setFieldValue("address.state", value || "");
                  setFieldValue("address.city", "");
                }}
              />
            )}
          />
        </div>
        <div className="flex-1">
          <Controller
            name="address.city"
            control={control}
            rules={requiredValidation("City")}
            render={({ field, fieldState: { error } }) => (
              <Select
                name={field.name}
                value={field.value || ""}
                onBlur={field.onBlur}
                onChange={value => setFieldValue("address.city", value || "")}
                label={<div className={labelClass}>City</div>}
                placeholder="Select a city"
                error={!!error}
                errorMessage={error?.message}
                triggerClassName={inputClass}
                disabled={!selectedCountryCode || !selectedStateCode}
                selectItems={cityOptions}
                valueKey="value"
                labelKey="label"
              />
            )}
          />
        </div>
      </div>

      <ControlledInput
        rules={requiredValidation("Address")}
        control={control}
        name="address.address"
        label={<div className={labelClass}>Address</div>}
        placeholder="Enter full address"
        textArea
        className="bg-[#F9FAFB] border-gray-100 rounded-2xl min-h-[120px]"
      />
    </div>
  );
}

// --------------------------------------------------
// CONSTANTS
// --------------------------------------------------
const ROLES = [{ value: "SUPER_ADMIN", label: "Super Admin" }];
