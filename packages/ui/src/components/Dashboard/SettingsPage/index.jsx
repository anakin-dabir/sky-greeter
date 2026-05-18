import { updateUserReducer } from "../../../store";
import { useUpdateProfileMutation } from "../../../api";
import { Button, Checkbox, Container, RootContainer, ControlledInput } from "../../../components";
import { extractModifiedFields, useFormValidation } from "../../../rhf";
import { callApi } from "../../../utils";
import { useDispatch, useSelector } from "../../../hooks";
import { Controller } from "react-hook-form";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { ChevronRight, Download, Trash2, Import, RotateCcw, Save, X as CloseIcon } from "lucide-react";


const ADMIN_NOTIFICATION_EVENTS = [
  { key: "newBooking", title: "New Bookings", description: "Alerts when a new booking is created in the system." },
  { key: "bookingIssues", title: "Booking Issues", description: "Get notified about payment failures or booking-related problems." },
  { key: "conciergeActivity", title: "Concierge Activity", description: "Monitor concierge assignment activity." },
  { key: "financeAlerts", title: "Finance Alerts", description: "Payment requests, payouts, and finance-related notifications." },
  { key: "systemLogs", title: "System Logs", description: "Notifications about system events, performance, and technical logs." },
  { key: "userReports", title: "User Reports", description: "Alerts when a customer or concierge submits a report or complaint." },
  { key: "systemAlerts", title: "System Alerts", description: "Important alerts about system outages, updates, or critical issues." },
  { key: "generalAnnouncements", title: "Announcements", description: "General updates, new features, and important platform announcements." },
];

const DELIVERY_METHODS = [
  { key: "realtime", title: "Real-time", description: "Receive notifications instantly in the app." },
  { key: "email", title: "Email", description: "Receive notification summaries via email." },
  { key: "push", title: "Push Notifications", description: "Receive push notifications on your device." },
];

function getBaseUrl() {
  switch (process.env.NODE_ENV) {
    case "staging":
      return "https://staging.worldwidegreeter.com";
    case "production":
      return "https://worldwidegreeter.com";
    default:
      return "http://localhost:5173";
  }
}

export function SettingsPage({ userDashboard = false }) {
  const { t } = useTranslation();
  const subPagesPath = userDashboard ? "/dashboard" : "";
  const dispatch = useDispatch();
  const [updateProfile] = useUpdateProfileMutation();

  const user = useSelector(state => state.auth.user);
  const { userPreferences = {}, privacyPreferences = {}, notificationPreferences = {} } = user || {};
  const { events: notifEvents = {}, deliveryMethods = {} } = notificationPreferences;

  const autoLogoutLabel = (min) => {
    if (min === 60) return "1 hour";
    if (min === 120) return "2 hours";
    return "30 minutes";
  };

  const autoLogoutMinutes = (label) => {
    if (label === "1 hour") return 60;
    if (label === "2 hours") return 120;
    return 30;
  };

  const { control, isDirty, handleSubmit, resetForm, dirtyFields, isSubmitting } = useFormValidation({
    defaultValues: {
      companyName: user?.companyName || "WorldwideGreeter",
      userPreferences: {
        timezone: userPreferences?.timezone || "Eastern Standard Time",
        language: userPreferences?.language || "English",
        currency: userPreferences?.currency || "USD",
      },
      security: {
        twoFactor: userPreferences?.enableTwoFactorAuth || false,
        autoLogout: autoLogoutLabel(userPreferences?.autoLogoutMinutes),
        loginAlerts: true
      },
      systemConfig: {
        automaticBackups: true,
        debugMode: true,
        maintenanceMode: true
      },
      privacy: {
        dataSharing: privacyPreferences?.dataSharing ?? true,
        marketingCommunications: privacyPreferences?.marketingCommunications ?? true
      },
      notifications: {
        newBooking: notifEvents.newBooking ?? true,
        bookingIssues: notifEvents.bookingIssues ?? true,
        conciergeActivity: notifEvents.conciergeActivity ?? true,
        financeAlerts: notifEvents.financeAlerts ?? true,
        systemLogs: notifEvents.systemLogs ?? false,
        userReports: notifEvents.userReports ?? false,
        systemAlerts: notifEvents.systemAlerts ?? true,
        generalAnnouncements: notifEvents.generalAnnouncements ?? true,
      },
      delivery: {
        realtime: deliveryMethods.realtime ?? true,
        email: deliveryMethods.email ?? false,
        push: deliveryMethods.push ?? false,
      }
    },
    onSubmit: async data => {
      const modified = extractModifiedFields(data, dirtyFields) || {};
      const payload = {};

      if (modified.userPreferences) {
        payload.userPreferences = {
          ...userPreferences,
          ...modified.userPreferences,
        };
      }

      if (modified.security) {
        payload.userPreferences = {
          ...userPreferences,
          ...payload.userPreferences,
          autoLogoutMinutes: autoLogoutMinutes(data.security.autoLogout),
        };
        if (modified?.security?.twoFactor !== undefined) {
          payload.userPreferences.enableTwoFactorAuth = Boolean(data?.security?.twoFactor);
        }
      }

      if (modified.privacy) {
        payload.privacyPreferences = {
          ...privacyPreferences,
          dataSharing: data.privacy.dataSharing,
          marketingCommunications: data.privacy.marketingCommunications,
        };
      }

      if (modified.notifications || modified.delivery) {
        payload.notificationPreferences = {
          events: { ...notifEvents, ...data.notifications },
          deliveryMethods: { ...deliveryMethods, ...data.delivery },
        };
      }

      if (!Object.keys(payload).length) return;

      await callApi(
        updateProfile,
        payload,
        {
          success: "Settings updated successfully",
          error: "Failed to update settings",
        },
        data => {
          dispatch(updateUserReducer(data));
          resetForm();
        }
      );
    },
  });

  if (userDashboard) {
    return (
      <RootContainer>
        <div className="mb-6">
          <h1 className="text-[20px] font-inter font-bold text-[#001C34]">{t("settings.title") || "Settings"}</h1>
          <p className="text-[#6B7280] text-[13px]">Manage your account preferences and privacy settings</p>
        </div>

        <div className="space-y-6 max-w-[850px]">
          {/* Appearance */}
          <div className="bg-white rounded-[16px] border border-gray-100 p-6 shadow-sm">
            <h2 className="text-[17px] font-bold text-[#001C34] mb-6">Appearance</h2>
            <div className="grid grid-cols-2 gap-x-8 gap-y-6">
              <SelectField label="Theme" name="userPreferences.theme" control={control} options={["System", "Light", "Dark"]} />
              <SelectField label="Language" name="userPreferences.language" control={control} options={["English", "Spanish", "French"]} />
              <SelectField label="Currency" name="userPreferences.currency" control={control} options={["USD", "EUR", "GBP"]} displayValue={(val) => `($) ${val}`} />
              <SelectField label="Time Zone" name="userPreferences.timezone" control={control} options={["Eastern Time Zone (EST)", "Pacific Standard Time", "Central Standard Time"]} />
            </div>
          </div>

          {/* Security */}
          <div className="bg-white rounded-[16px] border border-gray-100 p-6 shadow-sm space-y-6">
            <h2 className="text-[17px] font-bold text-[#001C34] mb-2">Security</h2>

            <ToggleItem
              heading="Two-Factor Authentication"
              description="Add an extra layer of security"
              name="security.twoFactor"
              control={control}
            />

            <div className="space-y-2">
              <div className="w-1/2">
                <SelectField label="Auto Logout" name="security.autoLogout" control={control} options={["30 minutes", "1 hour", "2 hours"]} />
              </div>
              <p className="text-[12px] text-gray-400 mt-1">Automatically log out after period of inactivity</p>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Link to={`${subPagesPath}/settings/change-password`}>
                <Button className="bg-[#001C34] text-white rounded-full px-6 text-[13px] font-bold h-[36px]">Change Password</Button>
              </Link>
              <Link to={`${subPagesPath}/settings/active-sessions`}>
                <Button className="bg-white border border-gray-200 text-[#001C34] rounded-full px-6 text-[13px] font-bold h-[36px] hover:bg-gray-50">Manage Active Sections</Button>
              </Link>
            </div>
          </div>

          {/* Privacy & Data */}
          <div className="bg-white rounded-[16px] border border-gray-100 p-6 shadow-sm space-y-6">
            <h2 className="text-[17px] font-bold text-[#001C34] mb-2">Privacy & Data</h2>

            <ToggleItem
              heading="Data Sharing"
              description="Share anonymized data for service improvement"
              name="privacy.dataSharing"
              control={control}
            />
            <ToggleItem
              heading="Marketing Communications"
              description="Receive promotional emails and offers"
              name="privacy.marketingCommunications"
              control={control}
            />

            <div className="flex justify-end pt-2">
              <Button className="w-fit bg-[#001C34] text-white rounded-full px-6 text-[13px] font-bold h-[36px] flex items-center gap-2">
                <Download size={14} /> Download Data
              </Button>
            </div>
          </div>

          {/* Notification Preferences */}
          <div className="bg-white rounded-[16px] border border-gray-100 p-6 shadow-sm space-y-7">
            <h2 className="text-[15px] font-bold text-[#6B7280] mb-2">Notification Preferences</h2>

            <ToggleItem heading="Email Notifications" description="Receive notifications via email" name="delivery.email" control={control} />
            <ToggleItem heading="Push Notifications" description="Receive browser push notifications" name="delivery.push" control={control} />
            <ToggleItem heading="SMS Notifications" description="Receive SMS for urgent updates" name="delivery.sms" control={control} />
            <ToggleItem heading="New Bookings" description="Get notified when new bookings are received" name="notifications.newBooking" control={control} />
            <ToggleItem heading="Payment Updates" description="Receive payment status notifications" name="notifications.financeAlerts" control={control} />
            <ToggleItem heading="System Alerts" description="Important system maintenance notifications" name="notifications.systemAlerts" control={control} />
          </div>

          {/* Support & About */}
          <div className="bg-white rounded-[16px] border border-gray-100 p-6 shadow-sm">
            <h2 className="text-[17px] font-bold text-[#001C34] mb-4">Support & About</h2>
            <div className="flex flex-col">
              {[
                { label: "Help Center", href: `${subPagesPath}/settings/help-center` },
                { label: "Contact Support", href: `${subPagesPath}/settings/contact-support` },
                { label: "Terms of Service", href: `${getBaseUrl()}/TermsAndConditions` },
                { label: "Privacy Policy", href: `${getBaseUrl()}/PrivacyPolicy` },
              ].map((item, idx) => (
                <Link
                  key={idx}
                  to={item.href}
                  className="flex items-center justify-between py-4 border-b border-gray-100 last:border-0 group -mx-4 px-4 hover:bg-gray-50/50 transition-colors"
                >
                  <span className="text-[14px] font-bold text-[#4B5563] group-hover:text-[#001C34]">{item.label}</span>
                  <ChevronRight size={20} className="text-gray-400 group-hover:text-gray-600" />
                </Link>
              ))}
            </div>
          </div>

          {/* Danger Zone */}
          <div className="bg-[#FFF5F5] rounded-[16px] p-6 mb-12 border border-[#FEE2E2]">
            <h2 className="text-[17px] font-bold text-[#001C34] mb-4">Danger Zone</h2>
            <Button className="w-fit bg-[#D31308] text-white rounded-full px-5 text-[13px] font-bold h-[36px] flex items-center gap-2 mb-4 hover:opacity-90 transition-opacity">
              <Trash2 size={14} /> Delete Account
            </Button>
            <p className="text-[11px] text-[#6B7280]">Once you delete your account, there is no going back. Please be certain.</p>
          </div>

          <div className="h-8"></div>
        </div>
      </RootContainer>
    );
  }

  return (
    <RootContainer>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#001C34]">{t("settings.title")}</h1>
        <p className="text-[#374758] text-[14px] font-normal mt-1">{t("settings.description")}</p>
      </div>

      <div className="space-y-6 max-w-5xl">
        {/* General Settings */}
        <div className="bg-white rounded-[24px] border border-gray-100 shadow-sm p-8 pb-10">
          <h2 className="text-xl font-bold text-[#001C34] mb-8">{t("settings.general")}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
            <div className="space-y-2">
              <label className="text-[13px] font-bold text-[#374758] ml-1">{t("settings.companyName")}</label>
              <ControlledInput
                control={control}
                name="companyName"
                placeholder="WorldwideGreeter"
                classNames={{
                  inputWrapper: "bg-[#F9FAFB] border-gray-100 h-12 rounded-xl shadow-none"
                }}
              />
            </div>
            <SelectField label={t("settings.timeZone")} name="userPreferences.timezone" control={control} options={["Eastern Standard Time", "Pacific Standard Time", "Central Standard Time"]} />
            <SelectField label={t("settings.language")} name="userPreferences.language" control={control} options={["English", "Spanish", "French"]} />
            <SelectField
              label={t("settings.currency")}
              name="userPreferences.currency"
              control={control}
              options={["USD", "EUR", "GBP"]}
              displayValue={(val) => `($) ${val}`}
            />
          </div>
        </div>

        {/* Security & Privacy */}
        <div className="bg-white rounded-[24px] border border-gray-100 shadow-sm p-8 pb-10">
          <h2 className="text-xl font-bold text-[#001C34] mb-8">{t("settings.security")}</h2>
          <div className="space-y-8">
            <ToggleItem
              heading={t("settings.twoFactor")}
              description={t("settings.twoFactorDesc")}
              name="security.twoFactor"
              control={control}
            />

            <div className="space-y-3">
              <div className="max-w-[300px]">
                <SelectField
                  label={t("settings.autoLogout")}
                  name="security.autoLogout"
                  control={control}
                  options={["30 minutes", "1 hour", "2 hours"]}
                />
              </div>
              <p className="text-[12px] text-gray-500 ml-1">{t("settings.autoLogoutDesc")}</p>
            </div>

            <ToggleItem
              heading={t("settings.loginAlerts")}
              description={t("settings.loginAlertsDesc")}
              name="security.loginAlerts"
              control={control}
            />
          </div>
        </div>

        {/* System Configuration */}
        <div className="bg-white rounded-[24px] border border-gray-100 shadow-sm p-8 pb-10">
          <h2 className="text-xl font-bold text-[#001C34] mb-8">{t("settings.systemConfig")}</h2>
          <div className="space-y-8">
            <ToggleItem
              heading={t("settings.automaticBackups")}
              description={t("settings.automaticBackupsDesc")}
              name="systemConfig.automaticBackups"
              control={control}
            />
            <ToggleItem
              heading={t("settings.debugMode")}
              description={t("settings.debugModeDesc")}
              name="systemConfig.debugMode"
              control={control}
            />
            <ToggleItem
              heading={t("settings.maintenanceMode")}
              description={t("settings.maintenanceModeDesc")}
              name="systemConfig.maintenanceMode"
              control={control}
            />
          </div>
        </div>

        {/* Notification Preferences */}
        <div id="notification-preferences" className="bg-white rounded-[24px] border border-gray-100 shadow-sm p-8 pb-10">
          <h2 className="text-xl font-bold text-[#001C34] mb-8">{t("settings.notifications")}</h2>
          <div className="space-y-8">
            {ADMIN_NOTIFICATION_EVENTS.map(({ key, title, description }) => (
              <ToggleItem key={key} heading={title} description={description} name={`notifications.${key}`} control={control} />
            ))}
          </div>
          <div className="border-t border-gray-100 mt-10 pt-8">
            <h3 className="text-[16px] font-bold text-[#001C34] mb-6">{t("settings.deliveryMethods")}</h3>
            <div className="space-y-8">
              {DELIVERY_METHODS.map(({ key, title, description }) => (
                <ToggleItem key={key} heading={title} description={description} name={`delivery.${key}`} control={control} />
              ))}
            </div>
          </div>
        </div>

        {/* Support & About */}
        <div className="bg-white rounded-[24px] border border-gray-100 shadow-sm p-8 pb-4">
          <h2 className="text-xl font-bold text-[#001C34] mb-6">{t("settings.support")}</h2>
          <div className="flex flex-col">
            {[
              { label: t("settings.helpCenter"), href: `${subPagesPath}/settings/help-center` },
              { label: t("settings.contactSupport"), href: `${subPagesPath}/settings/contact-support` },
              { label: t("settings.terms"), href: `${getBaseUrl()}/TermsAndConditions` },
              { label: t("settings.privacy"), href: `${getBaseUrl()}/PrivacyPolicy` },
            ].map((item, idx) => (
              <Link
                key={idx}
                to={item.href}
                className="flex items-center justify-between py-5 border-b border-gray-100 last:border-0 group hover:bg-gray-50/50 -mx-4 px-4 rounded-xl transition-colors"
              >
                <span className="text-[15px] font-bold text-[#374758] group-hover:text-[#001C34] transition-colors">{item.label}</span>
                <ChevronRight size={20} className="text-gray-300 group-hover:text-gray-500 transition-colors" />
              </Link>
            ))}
          </div>
        </div>

        {/* Privacy & Data Management */}
        <div className="bg-white rounded-[24px] border border-gray-100 shadow-sm p-8 pb-5">
          <h2 className="text-xl font-bold text-[#001C34] mb-8">{t("settings.privacyData")}</h2>
          <div className="space-y-8 mb-10 border-b border-[#E2E8F0] pb-5">
            <ToggleItem
              heading={t("settings.dataSharing")}
              description={t("settings.dataSharingDesc")}
              name="privacy.dataSharing"
              control={control}
            />
            <ToggleItem
              heading={t("settings.marketing")}
              description={t("settings.marketingDesc")}
              name="privacy.marketingCommunications"
              control={control}
            />
          </div>

          <div className="grid grid-cols-3 gap-6 pt-2 border-t border-gray-50 mt-2 pt-5">
            <Button
              className="bg-white border-2 border-[#E2E8F0] text-[#001C34] font-bold h-14 rounded-full hover:bg-gray-50 transition-all flex items-center justify-center gap-3 text-[15px]"
            >
              {t("settings.exportData")}
            </Button>
            <Button
              className="bg-white border-2 border-[#E2E8F0] text-[#001C34] font-bold h-14 rounded-full hover:bg-gray-50 transition-all flex items-center justify-center gap-3 text-[15px]"
            >
              {t("settings.importData")}
            </Button>
            <Button
              className="bg-[#D31308] text-white font-bold h-14 rounded-full hover:opacity-90 transition-all flex items-center justify-center gap-3 text-[15px]"
            >
              {t("settings.resetSystem")}
            </Button>
          </div>
          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-6 pt-10 pb-12">
            <Button
              onPress={handleSubmit}
              isLoading={isSubmitting}
              className="w-fit bg-[#001C34] text-white font-bold h-12 px-10 rounded-full min-w-[200px] text-[15px] shadow-lg shadow-[#001C34]/20"
            >
              {t("settings.saveAll")}
            </Button>
            <Button
              onPress={() => resetForm()}
              variant="light"
              className="w-fit text-[#374758] font-bold h-12 px-10 rounded-full text-[15px] hover:bg-gray-50 border-1 border-[#E2E8F0]"
            >
              {t("settings.cancelChanges")}
            </Button>
          </div>
        </div>


      </div>
    </RootContainer>
  );


}

function ToggleItem({ heading, description, name, control }) {
  return (
    <div className="flex items-center justify-between">
      <div className="space-y-1">
        <h3 className="text-[15px] font-bold text-[#001C34]">{heading}</h3>
        <p className="text-[13px] text-gray-500 font-medium">{description}</p>
      </div>
      <Checkbox name={name} control={control} />
    </div>
  );
}

function SelectField({ label, name, control, options, displayValue }) {
  return (
    <div className="space-y-2">
      <label className="text-[13px] font-bold text-[#374758] ml-1">{label}</label>
      <Controller
        name={name}
        control={control}
        render={({ field: { value, onChange } }) => (
          <div className="relative group">
            <select
              value={value}
              onChange={(e) => onChange(e.target.value)}
              className="w-full h-12 bg-[#F9FAFB] rounded-xl px-4 text-[#374758] border border-gray-100 appearance-none focus:outline-none transition-all font-bold text-sm cursor-pointer hover:border-gray-200"
            >
              {options.map((option, idx) => (
                <option key={idx} value={option}>{option}</option>
              ))}
            </select>
            <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none gap-2">
              {displayValue && <span className="text-[12px] font-bold text-gray-400 uppercase">{value}</span>}
              <ChevronDown size={18} className="text-gray-400" />
            </div>
            {displayValue && (
              <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
                <span className="text-sm font-bold text-[#374758]">{displayValue(value)}</span>
              </div>
            )}
            {/* Overlay for displayValue if needed to hide the actual select text */}
            {displayValue && (
              <div className="absolute inset-0 bg-[#F9FAFB] rounded-xl px-4 flex items-center pointer-events-none border border-gray-100 group-hover:border-gray-200">
                <span className="text-sm font-bold text-[#374758]">{displayValue(value)}</span>
                <div className="ml-auto flex items-center gap-3">
                  <span className="text-[12px] font-bold text-gray-400 border-l border-gray-200 pl-3 uppercase">{value}</span>
                  <ChevronDown size={18} className="text-gray-400" />
                </div>
              </div>
            )}
          </div>
        )}
      />
    </div>
  );
}

function ChevronDown(props) {
  return <svg {...props} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>;
}
