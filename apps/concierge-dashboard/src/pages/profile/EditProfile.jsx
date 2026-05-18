import { useNavigate } from "react-router";
import {
    Button,
    RootContainer,
    Container,
    ControlledInput,
    ThemeButton
} from "@ui/components";
import { useDispatch, useSelector } from "@ui/hooks";
import { useFormValidation, extractModifiedFields } from "@ui/rhf";
import { useUpdateProfileMutation } from "@ui/api";
import { updateUserReducer } from "@ui/store";
import { callApi, appendFormData } from "@ui/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function EditProfilePage() {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const user = useSelector(state => state.auth.user);
    const [updateProfile] = useUpdateProfileMutation();

    const { control, handleSubmit, dirtyFields, isSubmitting } = useFormValidation({
        defaultValues: {
            firstName: user?.firstName || "",
            lastName: user?.lastName || "",
            email: user?.email || "",
            phoneNo: user?.phoneNo || "",
            profile: {
                bio: user?.profile?.bio || "",
                languages: user?.profile?.languages?.join(", ") || "",
                city: user?.profile?.city || "",
                country: user?.profile?.country || "",
                zipCode: user?.profile?.zipCode || "",
                skills: user?.profile?.skills?.join(", ") || ""
            }
        },
        onSubmit: async data => {
            const dirtyData = extractModifiedFields(data, dirtyFields);

            // Post-process skills and languages if they were modified
            if (dirtyData.profile) {
                if (dirtyFields.profile?.languages) {
                    dirtyData.profile.languages = data.profile.languages.split(",").map(s => s.trim()).filter(Boolean);
                }
                if (dirtyFields.profile?.skills) {
                    dirtyData.profile.skills = data.profile.skills.split(",").map(s => s.trim()).filter(Boolean);
                }
            }

            await callApi(
                updateProfile,
                appendFormData(dirtyData),
                { success: "Profile updated successfully!", serverError: true },
                updatedUser => {
                    dispatch(updateUserReducer(updatedUser));
                    navigate("/profile");
                }
            );
        }
    });

    return (
        <RootContainer>
            <div className="flex items-center gap-4 mb-10">
                <button
                    onClick={() => navigate("/profile")}
                    className="flex items-center gap-2 h-11 px-5 bg-white border border-gray-100 rounded-[12px] text-[15px] font-bold text-[#374151] hover:bg-gray-50 transition-all shadow-sm"
                >
                    <ChevronLeft size={20} /> Back
                </button>
                <div className="flex flex-col gap-1">
                    <h1 className="text-[24px] font-bold text-[#001C34] flex items-center gap-3">
                        Profile <ChevronRight size={18} className="text-gray-400" /> Edit Profile
                    </h1>
                    <p className="text-[#6B7280] text-[14px] font-medium">Edit and set up your profile details</p>
                </div>
            </div>

            <div className="space-y-10 max-w-5xl">
                <Container heading="Personal Information" className="p-8 rounded-[32px] border-none shadow-sm">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-8">
                        <ControlledInput
                            control={control}
                            name="firstName"
                            label="First Name"
                            placeholder="Enter first name"
                            classNames={{
                                label: "text-[14px] font-bold text-[#374758] mb-2 ml-1",
                                inputWrapper: "bg-[#F9FAFB] border-gray-100 h-14 rounded-xl shadow-none"
                            }}
                        />
                        <ControlledInput
                            control={control}
                            name="lastName"
                            label="Last Name"
                            placeholder="Enter last name"
                            classNames={{
                                label: "text-[14px] font-bold text-[#374758] mb-2 ml-1",
                                inputWrapper: "bg-[#F9FAFB] border-gray-100 h-14 rounded-xl shadow-none"
                            }}
                        />
                    </div>
                    <div className="mt-8">
                        <ControlledInput
                            control={control}
                            name="email"
                            label="Email"
                            placeholder="Enter email"
                            classNames={{
                                label: "text-[14px] font-bold text-[#374758] mb-2 ml-1",
                                inputWrapper: "bg-[#F9FAFB] border-gray-100 h-14 rounded-xl shadow-none"
                            }}
                        />
                    </div>
                    <div className="mt-8">
                        <ControlledInput
                            control={control}
                            name="phoneNo"
                            label="Phone Number"
                            placeholder="Enter phone number"
                            classNames={{
                                label: "text-[14px] font-bold text-[#374758] mb-2 ml-1",
                                inputWrapper: "bg-[#F9FAFB] border-gray-100 h-14 rounded-xl shadow-none"
                            }}
                        />
                    </div>
                </Container>

                <Container heading="Bio" className="p-8 rounded-[32px] border-none shadow-sm">
                    <ControlledInput
                        control={control}
                        name="profile.bio"
                        label="Bio Statement"
                        placeholder="Message"
                        textArea
                        classNames={{
                            label: "text-[14px] font-bold text-[#374758] mb-2 ml-1",
                            input: "min-h-[150px] pt-4",
                            inputWrapper: "bg-[#F9FAFB] border-gray-100 rounded-xl shadow-none"
                        }}
                    />
                </Container>

                <Container heading="Address Information" className="p-8 rounded-[32px] border-none shadow-sm">
                    <div className="mb-8">
                        <ControlledInput
                            control={control}
                            name="profile.languages"
                            label="Language Spoken"
                            placeholder="French, English, German"
                            classNames={{
                                label: "text-[14px] font-bold text-[#374758] mb-2 ml-1",
                                inputWrapper: "bg-[#F9FAFB] border-gray-100 h-14 rounded-xl shadow-none"
                            }}
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <ControlledInput
                            control={control}
                            name="profile.city"
                            label="City"
                            placeholder="Enter city"
                            classNames={{
                                label: "text-[14px] font-bold text-[#374758] mb-2 ml-1",
                                inputWrapper: "bg-[#F9FAFB] border-gray-100 h-14 rounded-xl shadow-none"
                            }}
                        />
                        <ControlledInput
                            control={control}
                            name="profile.country"
                            label="Country"
                            placeholder="Enter country"
                            classNames={{
                                label: "text-[14px] font-bold text-[#374758] mb-2 ml-1",
                                inputWrapper: "bg-[#F9FAFB] border-gray-100 h-14 rounded-xl shadow-none"
                            }}
                        />
                        <ControlledInput
                            control={control}
                            name="profile.zipCode"
                            label="Zip Code"
                            placeholder="Enter zip code"
                            classNames={{
                                label: "text-[14px] font-bold text-[#374758] mb-2 ml-1",
                                inputWrapper: "bg-[#F9FAFB] border-gray-100 h-14 rounded-xl shadow-none"
                            }}
                        />
                    </div>

                    <div className="mt-8">
                        <ControlledInput
                            control={control}
                            name="profile.skills"
                            label="Skill and Specialization"
                            placeholder="Seperate each skill with a comma"
                            classNames={{
                                label: "text-[14px] font-bold text-[#374758] mb-2 ml-1",
                                inputWrapper: "bg-[#F9FAFB] border-gray-100 h-14 rounded-xl shadow-none"
                            }}
                        />
                    </div>
                    <div className="flex items-center justify-end gap-6 pt-6">
                        <ThemeButton
                            onClick={handleSubmit}
                            loading={isSubmitting}
                            className="w-fit bg-[#001C34] text-white font-medium h-14 px-12 rounded-full min-w-[200px] text-[15px] shadow-lg shadow-[#001C34]/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
                        >
                            Save Changes
                        </ThemeButton>
                        <Button
                            onClick={() => navigate("/profile")}
                            className="w-fit bg-white border-2 border-gray-100 text-[#374151] font-bold h-14 px-12 rounded-full text-[16px] hover:bg-gray-50 hover:border-gray-200 transition-all"
                        >
                            Cancel
                        </Button>
                    </div>
                </Container>


            </div>
        </RootContainer>
    );
}
