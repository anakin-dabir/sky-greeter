import { useRef, useState } from "react";
import { updateUserReducer } from "@ui/store";
import { useUpdateProfileMutation } from "@ui/api";
import { Button, Container, Input, MainHeadingAndCTA, ProfilePicturePicker, RootContainer, Row, Select, ShowChildren, ThemeButton, toast } from "@ui/components";
import { extractModifiedFields, requiredValidation, useFormValidation } from "@ui/rhf";
import { appendFormData, callApi } from "@ui/utils";
import { useDispatch, useSelector } from "@ui/hooks";
import { Controller } from "react-hook-form";
import { Pencil } from "lucide-react";

export function ProfilePage() {
  const dispatch = useDispatch();
  const [updateProfile] = useUpdateProfileMutation();
  const [isEditing, setIsEditing] = useState(false);

  const user = useSelector(state => state.auth.user);
  const {
    firstName = "",
    lastName = "",
    email = "",
    phoneNo = "",
    profile = {},
    address = {},
    img_url = null
  } = user || {};

  const { control, isDirty, handleSubmit, resetForm, dirtyFields, isSubmitting } = useFormValidation({
    defaultValues: {
      firstName,
      lastName,
      email,
      phoneNo,
      profile: { specialRequest: profile?.specialRequest || "" },
      address: {
        address: address?.address || "",
        city: address?.city || "",
        country: address?.country || "",
        zipCode: address?.zipCode || "",
        phoneNo: address?.phoneNo || ""
      },
      img_url,
    },
    onSubmit: async data => {
      const dirtyData = extractModifiedFields(data, dirtyFields);
      if (!Object.keys(dirtyData).length) {
        toast.error("No Changes Detected");
        setIsEditing(false); // Even if no changes, exit edit mode? Maybe yes. User can just click Edit again.
        return;
      }
      const body = appendFormData(dirtyData);
      await callApi(updateProfile, body, { success: "Profile updated successfully", error: "Failed to update profile" }, data => {
        dispatch(updateUserReducer(data));
        resetForm(data);
        setIsEditing(false);
      });
    },
  });

  return (
    <RootContainer>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <MainHeadingAndCTA heading="Profile > Edit Profile" description="Edit and set up your profile details" className="mb-0" />

        {!isEditing && (
          <Button
            className="w-fit bg-[#001C34] text-white rounded-full px-6 h-10 flex items-center justify-center gap-2 font-medium text-sm hover:opacity-90 transition-opacity whitespace-nowrap"
            onClick={() => setIsEditing(true)}
          >
            <Pencil size={18} strokeWidth={2} />
            Edit Profile
          </Button>
        )}
      </div>

      <div className="flex flex-col gap-6">

        {/* Personal Information */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <h3 className="text-xl font-bold text-[#001C34] mb-6">Personal Information</h3>
          <div className="flex flex-col gap-6">
            <Row>
              <Controller
                name="firstName"
                control={control}
                rules={requiredValidation("First Name")}
                render={({ field: { value, onChange }, fieldState: { error } }) => (
                  <Input
                    value={value}
                    onChange={onChange}
                    label="First Name"
                    placeholder="Jane"
                    error={!!error}
                    errorMessage={error?.message}
                    disabled={!isEditing}
                  />
                )}
              />
              <Controller
                name="lastName"
                control={control}
                render={({ field: { value, onChange } }) => (
                  <Input
                    value={value}
                    onChange={onChange}
                    label="Last Name"
                    placeholder="Doe"
                    disabled={!isEditing}
                  />
                )}
              />
            </Row>

            <Controller
              name="email"
              control={control}
              render={({ field: { value } }) => (
                <Input value={value} label="Email" placeholder="belrahj3@gmail.com" readOnly className="opacity-70" disabled={!isEditing} />
              )}
            />

            <Controller
              name="phoneNo"
              control={control}
              rules={requiredValidation("Phone No.")}
              render={({ field: { value, onChange }, fieldState: { error } }) => (
                <div className={`flex flex-col gap-1.5 ${!isEditing ? "opacity-60 pointer-events-none" : ""}`}>
                  <label className="text-sm font-medium text-gray-700">Phone Number</label>
                  <div className={`flex bg-white border border-gray-200 rounded-xl overflow-hidden h-[50px] transition-all ${isEditing ? "focus-within:ring-2 focus-within:ring-[#001C34] focus-within:border-transparent" : "bg-gray-50"}`}>
                    <div className="flex items-center gap-2 px-3 border-r border-gray-100 bg-gray-50 min-w-[100px]">
                      <span className="text-xl">🇺🇸</span>
                      <span className="text-gray-600 font-medium text-sm">US+1</span>
                      <svg width="10" height="6" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg" className="ml-auto text-gray-400">
                        <path d="M1 1L5 5L9 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                    <input
                      value={value}
                      onChange={onChange}
                      placeholder="(903)-326-7104"
                      className="flex-1 px-4 py-2 outline-none text-[#001C34] disabled:bg-transparent"
                      disabled={!isEditing}
                    />
                  </div>
                  {error && <span className="text-xs text-red-500">{error.message}</span>}
                </div>
              )}
            />
          </div>
        </div>

        {/* Travel Preferences */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <h3 className="text-xl font-bold text-[#001C34] mb-6">Travel Preferences</h3>
          <Controller
            name="profile.specialRequest"
            control={control}
            render={({ field: { value, onChange } }) => (
              <Input
                textArea
                value={value}
                onChange={onChange}
                label="Special Request"
                placeholder="Message"
                minRows={4}
                disabled={!isEditing}
              />
            )}
          />
        </div>

        {/* Address Information */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <h3 className="text-xl font-bold text-[#001C34] mb-6">Address Information</h3>
          <div className="flex flex-col gap-6">
            <Controller
              name="address.address"
              control={control}
              render={({ field: { value, onChange } }) => (
                <Input
                  value={value}
                  onChange={onChange}
                  label="Address"
                  placeholder="belrahj3@gmail.com"
                  disabled={!isEditing}
                />
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Controller
                name="address.city"
                control={control}
                render={({ field: { value, onChange } }) => (
                  <Select
                    label="City"
                    placeholder="Select month"
                    selectedKeys={value ? [value] : []}
                    onChange={(e) => onChange(e.target.value)}
                    items={[{ label: "MM", value: "MM" }, { label: "New York", value: "New York" }]}
                    disabled={!isEditing}
                  />
                )}
              />
              <Controller
                name="address.country"
                control={control}
                render={({ field: { value, onChange } }) => (
                  <Select
                    label="Country"
                    placeholder="Select country"
                    selectedKeys={value ? [value] : []}
                    onChange={(e) => onChange(e.target.value)}
                    items={[{ label: "YY", value: "YY" }, { label: "USA", value: "USA" }]}
                    disabled={!isEditing}
                  />
                )}
              />
              <Controller
                name="address.zipCode"
                control={control}
                render={({ field: { value, onChange } }) => (
                  <Input
                    value={value}
                    onChange={onChange}
                    label="Zip Code"
                    placeholder="123456"
                    disabled={!isEditing}
                  />
                )}
              />
            </div>

            <Controller
              name="address.phoneNo"
              control={control}
              render={({ field: { value, onChange } }) => (
                <Input
                  value={value}
                  onChange={onChange}
                  label="Phone Number"
                  placeholder="+1 903-326-7104"
                  disabled={!isEditing}
                />
              )}
            />
          </div>
        </div>

        {/* Actions - Only visible when editing */}
        {isEditing && (
          <div className="flex justify-end gap-3 w-full mt-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <ThemeButton
              loading={isSubmitting}
              size="lg"
              className="w-fit bg-[#001C34] text-white font-bold px-8 h-12 rounded-full shadow-lg shadow-blue-900/10 hover:shadow-xl transition-shadow"
              onClick={handleSubmit}
              disabled={!isDirty}
            >
              Save Changes
            </ThemeButton>
            <Button
              onClick={() => {
                resetForm();
                setIsEditing(false);
              }}
              variant="bordered"
              className="w-fit bg-white border-gray-200 text-[#001C34] font-bold px-8 h-12 rounded-full hover:bg-gray-50 transition-colors"
            >
              Cancel
            </Button>
          </div>
        )}

      </div>
    </RootContainer>
  );
}
