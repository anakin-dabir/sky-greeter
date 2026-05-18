import { useNavigate } from "react-router";
import {
    Button,
    RootContainer,
    Container,
    ControlledInput,
    ThemeButton
} from "@ui/components";
import { useFormValidation, requiredValidation } from "@ui/rhf";
import { useChangePasswordMutation } from "@ui/api";
import { callApi } from "@ui/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function ChangePassword() {
    const navigate = useNavigate();
    const [changePassword] = useChangePasswordMutation();

    const { control, handleSubmit, isSubmitting } = useFormValidation({
        defaultValues: {
            currentPassword: "",
            newPassword: "",
            confirmPassword: ""
        },
        onSubmit: async data => {
            if (data.newPassword !== data.confirmPassword) {
                window.alert("New password and confirm password must match");
                return;
            }

            await callApi(
                changePassword,
                {
                    password: data.currentPassword,
                    newPassword: data.newPassword,
                },
                { serverSuccess: true, serverError: true },
                () => navigate("/settings")
            );
        }
    });

    return (
        <RootContainer>
            <div className="flex items-center gap-4 mb-10">
                <button
                    onClick={() => navigate("/settings")}
                    className="flex items-center gap-2 h-11 px-5 bg-white border border-gray-100 rounded-[12px] text-[15px] font-bold text-[#374151] hover:bg-gray-50 transition-all shadow-sm"
                >
                    <ChevronLeft size={20} /> Back
                </button>
                <div className="flex flex-col gap-1">
                    <h1 className="text-[24px] font-bold text-[#001C34] flex items-center gap-3">
                        Settings <ChevronRight size={18} className="text-gray-400" /> Change Password
                    </h1>
                    <p className="text-[#6B7280] text-[14px] font-medium">Manage your account preferences and privacy settings</p>
                </div>
            </div>

            <div className="max-w-4xl">
                <Container heading="Change Password" description="Update your account password" className="p-8 pb-10 rounded-[32px] border-none shadow-sm">
                    <div className="space-y-8 mt-4">
                        <ControlledInput
                            control={control}
                            name="currentPassword"
                            label="Current Password"
                            placeholder="Enter current password"
                            type="password"
                            rules={requiredValidation("Current Password")}
                            classNames={{
                                label: "text-[14px] font-bold text-[#374758] mb-2 ml-1",
                                inputWrapper: "bg-[#F9FAFB] border-gray-100 h-14 rounded-xl shadow-none"
                            }}
                        />

                        <ControlledInput
                            control={control}
                            name="newPassword"
                            label="New Password"
                            placeholder="Enter new password"
                            type="password"
                            rules={requiredValidation("New Password")}
                            classNames={{
                                label: "text-[14px] font-bold text-[#374758] mb-2 ml-1",
                                inputWrapper: "bg-[#F9FAFB] border-gray-100 h-14 rounded-xl shadow-none"
                            }}
                        />

                        <ControlledInput
                            control={control}
                            name="confirmPassword"
                            label="Confirm Password"
                            placeholder="Confirm new password"
                            type="password"
                            rules={requiredValidation("Confirm Password")}
                            classNames={{
                                label: "text-[14px] font-bold text-[#374758] mb-2 ml-1",
                                inputWrapper: "bg-[#F9FAFB] border-gray-100 h-14 rounded-xl shadow-none"
                            }}
                        />

                        <div className="flex items-center justify-end gap-6 pt-6">
                            <ThemeButton
                                onClick={handleSubmit}
                                loading={isSubmitting}
                                className="w-fit bg-[#001C34] text-white font-medium h-14 px-12 rounded-full min-w-[200px] text-[16px] shadow-lg shadow-[#001C34]/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
                            >
                                Change Password
                            </ThemeButton>
                            <Button
                                onClick={() => navigate("/settings")}
                                className="w-fit bg-white border-2 border-gray-100 text-[#374151] font-medium h-14 px-12 rounded-full text-[16px] hover:bg-gray-50 hover:border-gray-200 transition-all"
                            >
                                Cancel
                            </Button>
                        </div>
                    </div>
                </Container>
            </div>
        </RootContainer>
    );
}
