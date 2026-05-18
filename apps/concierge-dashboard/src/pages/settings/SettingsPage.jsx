import { useNavigate, Link } from "react-router";
import {
    Button,
    RootContainer,
    Container,
    Checkbox,
    notify,
} from "@ui/components";
import { useFormValidation, extractModifiedFields } from "@ui/rhf";
import { useUpdateProfileMutation } from "@ui/api";
import { useSelector, useDispatch } from "@ui/hooks";
import { updateUserReducer } from "@ui/store";
import { callApi } from "@ui/utils";
import {
    ChevronRight,
    Download,
    Trash2,
    ChevronDown
} from "lucide-react";
import { Controller } from "react-hook-form";

const AUTO_LOGOUT_OPTIONS = [
    { label: "30 minutes", value: 30 },
    { label: "1 hour", value: 60 },
    { label: "2 hours", value: 120 },
];

const AVAILABILITY_STATUS_OPTIONS = ["AVAILABLE", "ON BREAK", "OFF-DUTY"];

function minutesToLabel(min) {
    return AUTO_LOGOUT_OPTIONS.find(o => o.value === min)?.label || "30 minutes";
}

function labelToMinutes(label) {
    return AUTO_LOGOUT_OPTIONS.find(o => o.label === label)?.value || 30;
}

export function SettingsPage() {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const [updateProfile] = useUpdateProfileMutation();

    const user = useSelector(state => state.auth.user);
    const { userPreferences = {}, privacyPreferences = {}, notificationPreferences = {} } = user || {};
    const events = notificationPreferences?.events || {};
    const delivery = notificationPreferences?.deliveryMethods || {};

    const { control, handleSubmit, isDirty, dirtyFields, resetForm, isSubmitting } = useFormValidation({
        defaultValues: {
            appearance: {
                theme: "System",
                language: userPreferences.language || "English",
                currency: userPreferences.currency || "USD",
                timezone: userPreferences.timezone || "Eastern Time Zone (EST)"
            },
            security: {
                twoFactor: userPreferences.enableTwoFactorAuth || false,
                autoLogout: minutesToLabel(userPreferences.autoLogoutMinutes),
                availabilityStatus: user?.profile?.status || "AVAILABLE",
            },
            privacy: {
                dataSharing: privacyPreferences.dataSharing ?? true,
                showRatings: privacyPreferences.showRatings ?? true,
                profileVisibility: privacyPreferences.profileVisibility ?? true,
                marketing: privacyPreferences.marketingCommunications ?? true
            },
            notifications: {
                newAssignments: events.newAssignment ?? true,
                updates: events.assignmentUpdates ?? true,
                payouts: events.financeAlerts ?? true,
                marketing: events.generalAnnouncements ?? false
            },
            delivery: {
                email: delivery.email ?? false,
                sms: false,
                push: delivery.push ?? false
            }
        },
        onSubmit: async data => {
            const payload = {
                userPreferences: {
                    language: data.appearance.language,
                    timezone: data.appearance.timezone,
                    currency: data.appearance.currency,
                    autoLogoutMinutes: labelToMinutes(data.security.autoLogout),
                },
                profile: {
                    status: data.security.availabilityStatus || "AVAILABLE",
                },
                privacyPreferences: {
                    dataSharing: data.privacy.dataSharing,
                    showRatings: data.privacy.showRatings,
                    profileVisibility: data.privacy.profileVisibility,
                    marketingCommunications: data.privacy.marketing,
                },
                notificationPreferences: {
                    events: {
                        ...events,
                        newAssignment: data.notifications.newAssignments,
                        assignmentUpdates: data.notifications.updates,
                        financeAlerts: data.notifications.payouts,
                        generalAnnouncements: data.notifications.marketing,
                    },
                    deliveryMethods: {
                        realtime: delivery.realtime ?? true,
                        email: data.delivery.email,
                        push: data.delivery.push,
                    },
                },
            };

            await callApi(
                updateProfile,
                payload,
                { success: "Settings updated", error: "Failed to update settings" },
                updatedUser => {
                    dispatch(updateUserReducer(updatedUser));
                    resetForm(data);
                }
            );
        }
    });

    const handleDownloadData = () => {
        try {
            if (!user || typeof window === "undefined") {
                notify.default("Download failed", "Unable to download data right now.");
                return;
            }

            const exportPayload = {
                exportedAt: new Date().toISOString(),
                account: {
                    id: user._id || null,
                    firstName: user.firstName || "",
                    lastName: user.lastName || "",
                    email: user.email || "",
                    phoneNo: user.phoneNo || "",
                    role: user.role || "",
                    createdAt: user.createdAt || null,
                },
                preferences: {
                    userPreferences: user.userPreferences || {},
                    privacyPreferences: user.privacyPreferences || {},
                    notificationPreferences: user.notificationPreferences || {},
                },
            };

            const blob = new Blob([JSON.stringify(exportPayload, null, 2)], { type: "application/json" });
            const url = URL.createObjectURL(blob);
            const anchor = document.createElement("a");
            anchor.href = url;
            anchor.download = `concierge-data-${new Date().toISOString().slice(0, 10)}.json`;
            document.body.appendChild(anchor);
            anchor.click();
            anchor.remove();
            URL.revokeObjectURL(url);

            notify.success("Download started", "Data downloaded successfully.");
        } catch (error) {
            notify.default("Download failed", "Failed to download data.");
        }
    };

    return (
        <RootContainer>
            <div className="mb-8">
                <h1 className="text-[28px] font-bold text-[#001C34]">Settings</h1>
                <p className="text-[#374758] text-[15px]">Manage your account preferences and privacy settings.</p>
            </div>

            <div className="space-y-8 max-w-5xl">
                {/* Appearance */}
                <Container heading="Appearance" className="p-8 rounded-[32px] border-none shadow-sm">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-2 col-span-2">
                            <label className="text-[13px] font-bold text-[#374758] ml-1">Theme</label>
                            <div className="relative group">
                                <select
                                    className="w-full h-12 bg-[#F9FAFB] border border-gray-100 rounded-xl px-4 text-sm font-bold text-[#374151] appearance-none focus:outline-none"
                                    {...control.register("appearance.theme")}
                                >
                                    <option value="System">System</option>
                                    <option value="Light">Light</option>
                                    <option value="Dark">Dark</option>
                                </select>
                                <ChevronDown size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                            </div>
                        </div>

                        <div className="space-y-2 col-span-2">
                            <label className="text-[13px] font-bold text-[#374758] ml-1">Language</label>
                            <div className="relative group">
                                <select
                                    className="w-full h-12 bg-[#F9FAFB] border border-gray-100 rounded-xl px-4 text-sm font-bold text-[#374151] appearance-none focus:outline-none"
                                    {...control.register("appearance.language")}
                                >
                                    <option value="English">English</option>
                                    <option value="Spanish">Spanish</option>
                                    <option value="French">French</option>
                                </select>
                                <ChevronDown size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[13px] font-bold text-[#374758] ml-1">Currency</label>
                            <div className="flex bg-[#F9FAFB] border border-gray-100 rounded-xl overflow-hidden">
                                <input
                                    type="text"
                                    value="($) USD"
                                    readOnly
                                    className="flex-1 bg-transparent h-12 px-4 text-sm font-bold text-[#374151] focus:outline-none"
                                />
                                <div className="relative border-l border-gray-200">
                                    <select
                                        className="h-12 bg-transparent pl-4 pr-10 text-xs font-bold text-gray-400 appearance-none focus:outline-none cursor-pointer uppercase"
                                        {...control.register("appearance.currency")}
                                    >
                                        <option value="USD">USD</option>
                                        <option value="EUR">EUR</option>
                                        <option value="GBP">GBP</option>
                                    </select>
                                    <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                                </div>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[13px] font-bold text-[#374758] ml-1">Time Zone</label>
                            <div className="relative group">
                                <select
                                    className="w-full h-12 bg-[#F9FAFB] border border-gray-100 rounded-xl px-4 text-sm font-bold text-[#374151] appearance-none focus:outline-none"
                                    {...control.register("appearance.timezone")}
                                >
                                    <option value="Eastern Time Zone (EST)">Eastern Time Zone (EST)</option>
                                    <option value="Pacific Time Zone (PST)">Pacific Time Zone (PST)</option>
                                </select>
                                <ChevronDown size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                            </div>
                        </div>
                    </div>
                </Container>

                {/* Security */}
                <Container heading="Security" className="p-8 rounded-[32px] border-none shadow-sm">
                    <div className="space-y-8">
                        <ToggleItem
                            name="security.twoFactor"
                            control={control}
                            label="Two-Factor Authentication"
                            description="Add an extra layer of security"
                        />

                        <div className="space-y-2">
                            <label className="text-[13px] font-bold text-[#374758] ml-1">Auto Logout</label>
                            <div className="relative group max-w-[400px]">
                                <select
                                    className="w-full h-12 bg-[#F9FAFB] border border-gray-100 rounded-xl px-4 text-sm font-bold text-[#374151] appearance-none focus:outline-none"
                                    {...control.register("security.autoLogout")}
                                >
                                    {AUTO_LOGOUT_OPTIONS.map(opt => (
                                        <option key={opt.value} value={opt.label}>{opt.label}</option>
                                    ))}
                                </select>
                                <ChevronDown size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                            </div>
                            <p className="text-[12px] text-gray-400 font-medium ml-1">Automatically log out after period of inactivity</p>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[13px] font-bold text-[#374758] ml-1">Availability Status</label>
                            <div className="relative group max-w-[400px]">
                                <select
                                    className="w-full h-12 bg-[#F9FAFB] border border-gray-100 rounded-xl px-4 text-sm font-bold text-[#374151] appearance-none focus:outline-none"
                                    {...control.register("security.availabilityStatus")}
                                >
                                    {AVAILABILITY_STATUS_OPTIONS.map(status => (
                                        <option key={status} value={status}>{status}</option>
                                    ))}
                                </select>
                                <ChevronDown size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                            </div>
                            <p className="text-[12px] text-gray-400 font-medium ml-1">This status is visible to dispatch and used for assignment readiness.</p>
                        </div>

                        <div className="flex items-center justify-end gap-3 pt-4">
                            <Button
                                as={Link}
                                to="/settings/change-password"
                                className="w-fit bg-[#001C34] text-white h-11 px-6 rounded-full text-[13px] font-medium"
                            >
                                Change Password
                            </Button>
                            <Button
                                as={Link}
                                to="/settings/active-sessions"
                                className="w-fit bg-white border border-gray-100 text-[#374151] h-11 px-6 rounded-full text-[13px] font-medium hover:bg-gray-50 transition-all"
                            >
                                Manage Active Sessions
                            </Button>
                        </div>
                    </div>
                </Container>

                {/* Privacy & Data */}
                <Container heading="Privacy & Data" className="p-8 rounded-[32px] border-none shadow-sm">
                    <div className="space-y-8">
                        <ToggleItem
                            name="privacy.dataSharing"
                            control={control}
                            label="Data Sharing"
                            description="Share anonymized data for service improvement"
                        />
                        <ToggleItem
                            name="privacy.showRatings"
                            control={control}
                            label="Show Ratings"
                            description="Allow others to view your profile"
                        />
                        <ToggleItem
                            name="privacy.profileVisibility"
                            control={control}
                            label="Profile Visibility"
                            description="Allow others to view your profile"
                        />
                        <ToggleItem
                            name="privacy.marketing"
                            control={control}
                            label="Marketing Communications"
                            description="Receive promotional emails and offers"
                        />

                        <div className="flex justify-end pt-4 border-t border-gray-50">
                            <Button
                                onPress={handleDownloadData}
                                className="w-fit bg-[#001C34] text-white h-11 px-6 rounded-full text-[13px] font-medium flex items-center gap-2"
                            >
                                <Download size={16} /> Download Data
                            </Button>
                        </div>
                    </div>
                </Container>

                {/* Notifications */}
                <Container heading="Notifications" className="p-8 rounded-[32px] border-none shadow-sm">
                    <div className="space-y-8">
                        <ToggleItem
                            name="notifications.newAssignments"
                            control={control}
                            label="New Assignments"
                            description="Get notified about new assignment offers"
                        />
                        <ToggleItem
                            name="notifications.updates"
                            control={control}
                            label="Assignment Updates"
                            description="Updates about your current assignments"
                        />
                        <ToggleItem
                            name="notifications.payouts"
                            control={control}
                            label="Payout Alerts"
                            description="Notifications about payments and payouts"
                        />
                        <ToggleItem
                            name="notifications.marketing"
                            control={control}
                            label="Marketing Communications"
                            description="Receive promotional emails and offers"
                        />

                        <div className="pt-6 mt-6 border-t border-gray-50 space-y-6">
                            <h3 className="text-[16px] font-bold text-[#001C34]">Delivery Methods</h3>
                            <ToggleItem
                                name="delivery.email"
                                control={control}
                                label="Email"
                            />
                            <ToggleItem
                                name="delivery.sms"
                                control={control}
                                label="SMS"
                            />
                            <ToggleItem
                                name="delivery.push"
                                control={control}
                                label="Push Notifications"
                            />
                        </div>
                    </div>
                </Container>

                {/* Support & About */}
                <Container heading="Support & About" className="p-8 rounded-[32px] border-none shadow-sm">
                    <div className="space-y-1">
                        <SupportLink label="Help Center" to="/settings/help-center" />
                        <SupportLink label="Contact Support" to="/settings/contact-support" />
                        <SupportLink label="Terms of Service" to="/terms" />
                        <SupportLink label="Privacy Policy" to="/privacy" />
                    </div>
                </Container>

                {/* Danger Zone */}
                <div className="bg-[#FFF1F1] rounded-[32px] p-8 border border-red-50">
                    <h2 className="text-[24px] font-bold text-[#001C34] mb-4">Danger Zone</h2>
                    <Button className="w-fit bg-[#D31308] text-white h-12 px-8 rounded-full text-[14px] font-medium flex items-center gap-2 mb-4 shadow-lg shadow-red-200">
                        <Trash2 size={18} /> Delete Account
                    </Button>
                    <p className="text-[12px] text-gray-500 font-medium">
                        Once you delete your account, there is no going back. Please be certain.
                    </p>
                </div>

                {/* Save / Cancel */}
                <div className="flex items-center justify-end gap-4 pb-8">
                    <Button
                        onPress={handleSubmit}
                        isLoading={isSubmitting}
                        className="w-fit bg-[#001C34] text-white font-bold h-12 px-10 rounded-full min-w-[200px] text-[15px] shadow-lg shadow-[#001C34]/20"
                    >
                        Save Settings
                    </Button>
                    <Button
                        onPress={() => resetForm()}
                        className="w-fit bg-white border border-gray-100 text-[#374151] font-bold h-12 px-10 rounded-full text-[15px] hover:bg-gray-50 transition-all"
                    >
                        Cancel
                    </Button>
                </div>
            </div>
        </RootContainer>
    );
}

function ToggleItem({ label, description, name, control }) {
    return (
        <div className="flex items-center justify-between">
            <div className="space-y-1">
                <h3 className="text-[15px] font-bold text-[#001C34]">{label}</h3>
                {description && <p className="text-[13px] text-gray-500 font-medium">{description}</p>}
            </div>
            <Checkbox name={name} control={control} />
        </div>
    );
}

function SupportLink({ label, to }) {
    return (
        <Link
            to={to}
            className="flex items-center justify-between py-4 border-b border-gray-50 last:border-0 hover:bg-gray-50/50 -mx-4 px-4 rounded-xl transition-all"
        >
            <span className="text-[15px] font-bold text-[#374758]">{label}</span>
            <ChevronRight size={18} className="text-gray-300" />
        </Link>
    );
}
