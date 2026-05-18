import { useChangePasswordMutation } from "../../../../api";
import { Button, Container, ControlledInput, MainHeadingAndCTA, RootContainer, ShowChildren, ThemeButton } from "../../../../components";
import { passordRule, useFormValidation } from "../../../../rhf";
import { callApi } from "../../../../utils";

export function ChangePassword() {
  const [changePassword] = useChangePasswordMutation();

  const { control, handleSubmit, resetForm, isSubmitting, isDirty } = useFormValidation({
    defaultValues: {
      password: "",
      newPassword: "",
      confirmNewPassword: "",
    },
    onSubmit: async values => {
      await callApi(changePassword, values, { success: "Password Changes successfully", error: "Failed to change the password" }, () => resetForm());
    },
  });

  return (
    <RootContainer>
      <MainHeadingAndCTA heading="Change Password" description="Update your password regularly to keep your account secure" backButton backButtonHref={-1} />
      <Container heading="Change Password" description="Update your account password" className="gap-6">
        <ControlledInput control={control} rules={passordRule} name="password" label="Current Password" placeholder="Enter current password" password />
        <ControlledInput
          control={control}
          rules={{
            ...passordRule,
            validate: (value, formValues) => value !== formValues.password || "New password must be different than old one",
          }}
          name="newPassword"
          label="New Password"
          placeholder="Enter new password"
          password
        />
        <ControlledInput
          control={control}
          rules={{
            required: "Please confirm your new password",
            validate: (value, formValues) => value === formValues.newPassword || "New Passwords do not match",
          }}
          name="confirmNewPassword"
          label="Confirm New Password"
          placeholder="Confirm new password"
          password
        />

        <div className="flex justify-end gap-3 max-w-md ml-auto w-full">
          <ShowChildren ef={isDirty}>
            <Button onClick={resetForm} variant="bordered" color="default" className="border" fit>
              Cancel
            </Button>
          </ShowChildren>
          <ThemeButton disabled={!isDirty} loading={isSubmitting} onClick={handleSubmit} size="lg" fit>
            Change Password
          </ThemeButton>
        </div>
      </Container>
    </RootContainer>
  );
}
