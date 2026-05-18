import React, { useState } from "react";
import { View, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { AppText, ConfirmAndCancelButton, ControlledTextInput, ScrollViewContainer } from "@/components";
import { useBackHandler } from "@/hooks";
import { passordRule, useFormValidation } from "@ui/rhf";
import { useChangePasswordMutation } from "@/api";
import { callApi } from "@/utils";

export default function Settings() {
  useBackHandler({ route: "/dashboard/profile", type: "back" });

  const [changePassword] = useChangePasswordMutation();

  const { control, handleSubmit, resetForm, isSubmitting, isDirty } = useFormValidation({
    defaultValues: {
      password: "",
      newPassword: "",
      confirmNewPassword: "",
    },
    onSubmit: async values => {
      await callApi(changePassword, values, { success: "Password Changes successfully", serverError: true }, () => resetForm());
    },
  });

  return (
    <ScrollViewContainer contentContainerStyle={{ paddingVertical: 20, gap: 20 }}>
      {/* CHANGE PASSWORD FORM */}
      <View style={styles.contentContainer}>
        <AppText style={styles.heading}>Change Password</AppText>

        <ControlledTextInput rules={passordRule} name="password" control={control} password label="Current Password" placeholder="Enter current password" />

        <ControlledTextInput
          rules={{
            ...passordRule,
            validate: (value, formValues) => value !== formValues.password || "New password must be different than old one",
          }}
          name="newPassword"
          control={control}
          password
          label="New Password"
          placeholder="Enter new password"
        />
        <ControlledTextInput
          rules={{
            required: "Please confirm your new password",
            validate: (value, formValues) => value === formValues.newPassword || "New Passwords do not match",
          }}
          name="confirmNewPassword"
          control={control}
          password
          label="Confirm New Password"
          placeholder="Enter new password"
        />
      </View>

      <ConfirmAndCancelButton onSaveCallback={handleSubmit} loading={isSubmitting} saveDisabled={!isDirty} />
    </ScrollViewContainer>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#F8FAFC" },
  container: { flex: 1 },
  contentContainer: {
    borderWidth: 1,
    padding: 12,
    borderColor: "#E2E8F0",
    borderRadius: 15,
    flex: 1,
    backgroundColor: "white",
    gap: 10,
  },

  heading: { fontSize: 22, fontWeight: "700", color: "#0F172A", marginBottom: 10 },

  inputLabel: { fontSize: 15, color: "#0F172A", marginTop: 12, marginBottom: 6 },

  passwordWrapper: {
    position: "relative",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    overflow: "hidden",
    justifyContent: "center",
  },

  passwordInput: {
    fontSize: 14,
    color: "#0F172A",
    paddingVertical: 14,
    paddingHorizontal: 12,
  },

  eyeIconContainer: {
    position: "absolute",
    right: 10,
    top: "50%",
    transform: [{ translateY: -12 }],
  },

  travelContainer: {
    backgroundColor: "white",
    borderRadius: 15,
    padding: 18,
    marginTop: 20,
    width: "88%",
    alignSelf: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },

  buttonRow: { flexDirection: "row", justifyContent: "space-between", gap: 10 },

  button: { flex: 1, paddingVertical: 12, borderRadius: 12, alignItems: "center" },
  cancelButton: { backgroundColor: "white", borderWidth: 1, borderColor: "#001C34" },
  cancelButtonText: { color: "#001C34", fontWeight: "600" },
  saveButton: { backgroundColor: "#001C34" },
  saveButtonText: { color: "white", fontWeight: "600" },
});
