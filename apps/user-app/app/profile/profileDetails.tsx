import React from "react";
import { View, StyleSheet } from "react-native";
import { AppText, AppTextInput, ScrollViewContainer, ControlledTextInput, ConfirmAndCancelButton, toast, ProfileImagePicker } from "@/components";
import { useFormValidation, Controller, requiredValidation, extractModifiedFields } from "@ui/rhf/index";
import { useAppDispatch, useAppSelector, useBackHandler } from "@/hooks";
import { useUpdateProfileMutation } from "@/api";
import { appendFormData, callApi } from "@/utils";
import { updateUserReducer } from "@ui/store/slice";

const ProfileDetails = () => {
  useBackHandler({ route: "/dashboard/profile", type: "back" });
  const dispatch = useAppDispatch();

  const [updateProfile] = useUpdateProfileMutation();

  const user = useAppSelector(state => state.auth.user);
  const { firstName = "", lastName = "", phoneNo = "", profile, img_url = null, address } = user || {};
  const initials = `${firstName?.[0] || ""}${lastName?.[0] || ""}`.toUpperCase();

  const { control, isDirty, handleSubmit, resetForm, dirtyFields, isSubmitting } = useFormValidation({
    defaultValues: {
      firstName,
      lastName,
      phoneNo,
      profile: { specialRequest: profile?.specialRequest || "" },
      img_url,
      address: { city: address?.city || "", address: address?.address || "", country: address?.country || "" },
    },
    onSubmit: async (data: any) => {
      const dirtyData = extractModifiedFields(data, dirtyFields);
      if (!Object.keys(dirtyData).length) toast.error("No Changes Detected");

      const body = appendFormData(dirtyData);

      await callApi(updateProfile, body, { success: "Profile updated successfully", error: "Failed to update profile" }, data => {
        dispatch(updateUserReducer(data));
        resetForm(data);
      });
    },
  });

  return (
    <ScrollViewContainer keyboardAware contentContainerStyle={{ paddingVertical: 20, gap: 20 }}>
      {/* ===== PROFILE PICTURE ===== */}
      <ProfileImagePicker control={control} name="img_url" initials={initials} />

      {/* ===== PERSONAL INFO FORM ===== */}
      <View style={styles.profileCard}>
        <AppText style={styles.sectionTitle}>Personal Information</AppText>
        <ControlledTextInput
          rules={requiredValidation("First name")}
          name="firstName"
          control={control}
          label="First Name"
          placeholder="Enter your first name"
        />
        <ControlledTextInput name="lastName" control={control} label="Last Name" placeholder="Enter your last name" />

        <Controller
          control={control}
          name="phoneNo"
          rules={requiredValidation("Phone No.")}
          render={({ field: { value, onChange }, fieldState: { error } }) => {
            return (
              <View style={styles.formField}>
                <AppText style={styles.formLabel}>Phone Number</AppText>
                <View style={styles.phoneBox}>
                  <AppText style={styles.countryCode}>US+1</AppText>
                  <AppTextInput
                    value={value}
                    onChangeText={onChange}
                    style={[styles.input, styles.phoneInput, !!error && { borderColor: "red" }]}
                    keyboardType="phone-pad"
                    placeholder="Enter your phone"
                    placeholderTextColor="#94A3B8"
                  />
                </View>
                {error?.message && <AppText style={styles.errorText}>{error?.message}</AppText>}
              </View>
            );
          }}
        />
      </View>

      <View style={styles.profileCard}>
        <AppText style={styles.sectionTitle}>Address</AppText>

        <View style={{ flexDirection: "row", gap: 10, flex: 1 }}>
          <ControlledTextInput
            containerStyle={{ width: "50%" }}
            rules={requiredValidation("City")}
            name="address.city"
            control={control}
            label="City"
            placeholder="Enter city name"
          />
          <ControlledTextInput
            rules={requiredValidation("Country")}
            containerStyle={{ width: "50%" }}
            name="address.country"
            control={control}
            label="Country"
            placeholder="Enter country name"
          />
        </View>

        <ControlledTextInput
          multiline
          numberOfLines={4}
          textAlignVertical="top"
          name="address.address"
          control={control}
          label="Address"
          placeholder="Enter address"
          inputStyle={{
            minHeight: 120,
            maxHeight: 150,
          }}
        />
      </View>
      <ConfirmAndCancelButton onSaveCallback={handleSubmit} saveDisabled={!isDirty} loading={isSubmitting} />
    </ScrollViewContainer>
  );
};

export default ProfileDetails;

const styles = StyleSheet.create({
  profileSection: { alignItems: "center", gap: 10 },
  profileTitle: {
    fontSize: 16,
    color: "#0F172A",
    fontWeight: "700",
  },
  profilePicContainer: { alignItems: "center" },
  profileCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#E2E8F0",
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  profileImage: { width: 100, height: 100, borderRadius: 50 },
  initialsText: { color: "#0F172A", fontWeight: "700", fontSize: 28 },
  uploadIconContainer: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: "#0F172A",
    padding: 8,
    borderRadius: 20,
  },
  uploadIcon: { width: 18, height: 18, tintColor: "white" },

  profileCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 16,
    gap: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0F172A",
    textAlign: "left",
  },
  formField: {
    gap: 4,
  },
  formLabel: { color: "#0F172A", fontSize: 14 },
  input: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    paddingVertical: 12,
    paddingHorizontal: 14,
    fontSize: 14,
    color: "#0F172A",
  },
  dateRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  dateText: { fontSize: 14 },
  calendarIcon: { tintColor: "#475569", width: 18, height: 18 },
  phoneBox: { flexDirection: "row", alignItems: "center" },
  countryCode: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderTopLeftRadius: 10,
    borderBottomLeftRadius: 10,
    color: "#0F172A",
    fontSize: 14,
  },
  phoneInput: {
    flex: 1,
    borderTopLeftRadius: 0,
    borderBottomLeftRadius: 0,
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
  },
  cancelBtn: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
  cancelText: { color: "#0F172A", fontSize: 15, fontWeight: "600" },
  saveBtn: {
    flex: 1,
    backgroundColor: "#0F172A",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
  saveText: { color: "#FFFFFF", fontSize: 15, fontWeight: "600" },
  errorText: {
    color: "red",
    fontSize: 11,
  },
});
