import { LANGUAGES } from "../../../../config";
import { useUpdateProfileMutation } from "../../api";
import {
  Button,
  Container,
  ControlledInput,
  Input,
  MainHeadingAndCTA,
  ProfilePicturePicker,
  RootContainer,
  Row,
  Select,
  ShowChildren,
  ThemeButton,
} from "../../components";
import { useDispatch, useSelector } from "../../hooks";
import { extractModifiedFields, requiredValidation, useFormValidation } from "../../rhf";
import { updateUserReducer } from "../../store";
import { appendFormData, callApi } from "../../utils";
import { Controller } from "react-hook-form";

/**
 * @param {{
 *  admin: boolean
 * }} param0
 * @returns
 */
export function EditProfilePage({ admin = false }) {
  const dispatch = useDispatch();
  const [updateProfile] = useUpdateProfileMutation();
  const user = useSelector(state => state.auth.user);

  const { firstName = "", lastName = "", email = "", phoneNo = "", img_url = null, profile = {} } = user || {};
  const { control, isDirty, handleSubmit, resetForm, dirtyFields, isSubmitting } = useFormValidation({
    defaultValues: {
      firstName,
      lastName,
      email,
      phoneNo,
      img_url,
      profile: { languages: profile?.languages ?? "", bio: profile?.bio ?? "" },
    },
    onSubmit: async data => {
      const dirtyData = extractModifiedFields(data, dirtyFields);
      const body = appendFormData(dirtyData);
      await callApi(
        updateProfile,
        body,
        { serverSuccess: true, success: "Profile updated successfully!", error: "Failed to update profile, Try Again!" },
        data => {
          dispatch(updateUserReducer(data));
          resetForm(data);
        }
      );
    },
  });

  return (
    <RootContainer>
      <MainHeadingAndCTA backButton backButtonHref="/profile" heading="Edit Profile" description="Edit and set up your profile details" />

      <Container heading="Personal Information" className="gap-8">
        <ProfilePicturePicker control={control} user={user} name="img_url" />

        <Row>
          <ControlledInput
            control={control}
            rules={requiredValidation("First Name")}
            name="firstName"
            placeholder="Enter First Name"
            label="First Name"
            isRequired
          />
          <ControlledInput control={control} name="lastName" placeholder="Enter Last Name" label="Last Name" />
        </Row>
      </Container>
      <Container heading="Bio">
        <ControlledInput control={control} name="profile.bio" placeholder="Message" label="Bio Statement" textArea />
      </Container>
      <ShowChildren ef={!admin}>
        <Container heading="Address Information">
          <Controller
            name="profile.languages"
            control={control}
            render={({ field: { value, onChange } }) => {
              return (
                <Select
                  onChange={onChange}
                  value={value}
                  selectItems={LANGUAGES}
                  multiple
                  allowEmptySelect={false}
                  placeholder="Select Languages"
                  label="Languages Spoken"
                  valueKey="fullLabel"
                  labelKey="fullLabel"
                />
              );
            }}
          />
        </Container>
      </ShowChildren>

      <div className="flex items-center gap-4 justify-end">
        <Button hidden={!isDirty} onClick={resetForm} variant="bordered" color="default" fit className="border bg-white">
          Cancel
        </Button>
        <ThemeButton loading={isSubmitting} size="lg" fit className="self-end" onClick={handleSubmit} disabled={!isDirty}>
          Update Profile
        </ThemeButton>
      </div>
    </RootContainer>
  );
}
