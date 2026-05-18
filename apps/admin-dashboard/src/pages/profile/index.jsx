import { Button, Container, MainHeadingAndCTA, RootContainer, KPIs } from "@ui/components";
import { useDispatch, useSelector, useCurrency } from "@ui/hooks";
import { updateUserReducer } from "@ui/store";
import { Users, Calendar, Shield, Mail, Key, Clock, Pencil, ShieldCheck, X, Eye, EyeOff, Loader2, Monitor, Globe, CheckCircle } from "lucide-react";
import { Link } from "react-router";
import { useEffect, useMemo, useState } from "react";
import {
  useGetKpisQuery,
  useChangePasswordMutation,
  useGetAllSessionsQuery,
  useSetup2FAMutation,
  useVerify2FAMutation,
  useDisable2FAMutation,
  useUpdateProfileMutation,
  useLazyExportAdminDataQuery,
  useImportAdminDataMutation,
  useResetAdminSystemMutation
} from "@ui/api";
import dayjs from "@ui/lib/dayjs";
import { DATE_FORMATS } from "@config";
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter } from "@heroui/react";
import { useForm } from "react-hook-form";
import { callApi, getImageUrl } from "@ui/utils";

export function ProfilePage() {
  const dispatch = useDispatch();
  const user = useSelector(state => state.auth.user);
  const { data: kpiData } = useGetKpisQuery();
  const cards = kpiData?.data || {};
  const fullName = `${user?.firstName || ""} ${user?.lastName || ""}`.trim() || "Admin User";

  const [changePwOpen, changePwOpenSet] = useState(false);
  const [historyOpen, historyOpenSet] = useState(false);
  const [twoFAOpen, twoFAOpenSet] = useState(false);
  const [importing, importingSet] = useState(false);
  const [updatingPrefs, updatingPrefsSet] = useState(false);
  const [notificationPrefs, notificationPrefsSet] = useState({
    realtime: user?.notificationPreferences?.deliveryMethods?.realtime ?? true,
    email: user?.notificationPreferences?.deliveryMethods?.email ?? false,
    push: user?.notificationPreferences?.deliveryMethods?.push ?? false,
  });
  const [exportData] = useLazyExportAdminDataQuery();
  const [importData] = useImportAdminDataMutation();
  const [resetSystem, { isLoading: resetting }] = useResetAdminSystemMutation();
  const [updateProfile] = useUpdateProfileMutation();

  const is2FAEnabled = user?.userPreferences?.enableTwoFactorAuth;
  const { formatCurrency } = useCurrency();

  const kpis = useMemo(
    () => {
      const formatValue = (value, digits = 2) => {
        const n = Number(value);
        if (!Number.isFinite(n)) return "-";
        return n.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: digits });
      };

      return [
        { label: cards?.volume?.label || "Total Bookings", value: formatValue(cards?.volume?.value, 0), Icon: Users, iconClassName: "text-orange-400" },
        { label: cards?.financial?.label || "Net Revenue", value: cards?.financial?.value != null ? formatCurrency(cards.financial.value) : "-", Icon: Calendar, iconClassName: "text-green-500" },
        { label: cards?.efficiency?.label || "Avg. Commission", value: formatValue(cards?.efficiency?.value, 2), Icon: Shield, iconClassName: "text-red-500" },
        { label: cards?.scale?.label || "Total Sales Volume", value: cards?.scale?.value != null ? formatCurrency(cards.scale.value) : "-", Icon: Mail, iconClassName: "text-blue-400" },
      ];
    },
    [cards, formatCurrency]
  );

  useEffect(() => {
    notificationPrefsSet({
      realtime: user?.notificationPreferences?.deliveryMethods?.realtime ?? true,
      email: user?.notificationPreferences?.deliveryMethods?.email ?? false,
      push: user?.notificationPreferences?.deliveryMethods?.push ?? false,
    });
  }, [user?.notificationPreferences]);

  return (
    <RootContainer>
      <MainHeadingAndCTA heading="Admin Profile" description="Manage your admin account settings" />

      <ChangePasswordModal isOpen={changePwOpen} onClose={() => changePwOpenSet(false)} />
      <LoginHistoryModal isOpen={historyOpen} onClose={() => historyOpenSet(false)} />
      <TwoFAModal isOpen={twoFAOpen} onClose={() => twoFAOpenSet(false)} is2FAEnabled={is2FAEnabled} />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {kpis.map((kpi, idx) => (
          <KPIs key={idx} {...kpi} loading={false} />
        ))}
      </div>

      {/* Profile Info Card */}
      <Container className="bg-white rounded-[40px] border border-gray-100 shadow-sm p-10 mb-8">
        <div className="flex flex-col lg:flex-row gap-10">
          <div className="size-[180px] rounded-full overflow-hidden border-[6px] border-white shadow-xl bg-gray-50 flex-shrink-0">
            {user?.img_url ? (
              <img src={getImageUrl(user.img_url)} className="w-full h-full object-cover" alt={fullName} />
            ) : (
              <div className="w-full h-full bg-gray-100 flex items-center justify-center text-4xl font-bold text-gray-500">
                {(user?.firstName?.[0] || "") + (user?.lastName?.[0] || "") || "AD"}
              </div>
            )}
          </div>

          <div className="flex-1 flex flex-col justify-center">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-4">
              <div>
                <h2 className="text-[36px] font-bold text-[#001C34] leading-tight">{fullName}</h2>
                <p className="text-[20px] text-[#6B7280] font-medium">{user?.email || "-"}</p>
              </div>
              <div className="flex items-center gap-4">
                <Button
                  as={Link}
                  to="/profile/edit"
                  className="bg-[#F3F6F8] text-[#374758] font-bold h-12 px-8 rounded-full border border-gray-200"
                  startContent={<Pencil size={18} />}
                >
                  Edit Profile
                </Button>
                <Button
                  as={Link}
                  to="/manage-admins"
                  className="bg-[#001C34] text-white font-bold h-12 px-8 rounded-full shadow-lg"
                  startContent={<Users size={18} />}
                >
                  Manage Admins
                </Button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-8 text-[15px] text-[#6B7280] mb-6">
              <div className="flex items-center gap-2">
                <span className="font-bold text-[#001C34]">Last active:</span>
                <div className="flex items-center gap-1.5 bg-gray-50 px-3 py-1 rounded-lg">
                  <Calendar size={14} /> {user?.updatedAt ? dayjs(user.updatedAt).format(DATE_FORMATS.GLOBAL) : "-"} <Clock size={14} className="ml-1" />{" "}
                  {user?.updatedAt ? dayjs(user.updatedAt).format("hh:mm A") : "-"}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-[#001C34]">Phone:</span>
                <span className="font-medium">{user?.phoneNo || "-"}</span>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-100">
              <h4 className="text-[18px] font-bold text-[#001C34] mb-2">Bio:</h4>
              <p className="text-[15px] text-[#6B7280] leading-relaxed max-w-4xl font-medium">{user?.profile?.bio || "No bio available."}</p>
            </div>
          </div>
        </div>
      </Container>

      <Container className="bg-white rounded-[40px] border border-gray-100 shadow-sm p-10 mb-8">
        <h3 className="text-[22px] font-bold text-[#001C34] mb-4">Notification Preferences</h3>
        <p className="text-[14px] text-[#6B7280] mb-6">Choose how you want to receive notifications.</p>
        <div className="flex flex-col gap-4">
          {[
            { key: "realtime", label: "Real-time alerts" },
            { key: "email", label: "Email notifications" },
            { key: "push", label: "Push notifications" },
          ].map(item => (
            <label key={item.key} className="flex items-center justify-between border border-gray-100 rounded-2xl px-5 py-4">
              <span className="text-[14px] font-medium text-[#001C34]">{item.label}</span>
              <input
                type="checkbox"
                checked={notificationPrefs[item.key]}
                onChange={e => notificationPrefsSet(prev => ({ ...prev, [item.key]: e.target.checked }))}
              />
            </label>
          ))}
        </div>
        <div className="flex justify-end mt-6">
          <Button
            className="bg-[#001C34] text-white font-bold h-12 px-8 rounded-full"
            isLoading={updatingPrefs}
            onClick={async () => {
              updatingPrefsSet(true);
              await callApi(
                updateProfile,
                {
                  notificationPreferences: {
                    events: user?.notificationPreferences?.events || {},
                    deliveryMethods: notificationPrefs,
                  },
                },
                { serverError: true, serverSuccess: true },
                data => {
                  if (data) dispatch(updateUserReducer(data));
                }
              );
              updatingPrefsSet(false);
            }}
          >
            Save Notification Preferences
          </Button>
        </div>
      </Container>

      {/* Security Settings */}
      <Container
        heading="Customer Timeline"
        className="bg-white rounded-[40px] border border-gray-100 shadow-sm p-10"
      >
        <div className="space-y-4">
          <SecurityItem
            icon={<ShieldCheck className="text-[#374758]" size={24} />}
            title="Two-Factor Authentication"
            desc={is2FAEnabled ? "2FA is enabled on your account" : "Add an extra layer of security to your account"}
            btnText={is2FAEnabled ? "Manage 2FA" : "Setup 2FA"}
            onAction={() => twoFAOpenSet(true)}
          />
          <SecurityItem
            icon={<Key className="text-[#374758]" size={24} />}
            title="Change Password"
            desc="Update your account password"
            btnText="Change Password"
            onAction={() => changePwOpenSet(true)}
          />
          <SecurityItem
            icon={<Clock className="text-[#374758]" size={24} />}
            title="Login History"
            desc="View recent login attempts"
            btnText="View History"
            onAction={() => historyOpenSet(true)}
          />
        </div>
      </Container>

      <Container className="bg-white rounded-[40px] border border-gray-100 shadow-sm p-10">
        <h3 className="text-[22px] font-bold text-[#001C34] mb-6">Data Management</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Button
            className="bg-white border border-gray-200 text-[#001C34] h-12 rounded-full"
            onClick={async () => {
              const result = await exportData().unwrap();
              const url = URL.createObjectURL(result);
              const a = document.createElement("a");
              a.href = url;
              a.download = `admin-export-${Date.now()}.json`;
              a.click();
              URL.revokeObjectURL(url);
            }}
          >
            Export Data
          </Button>
          <Button
            className="bg-white border border-gray-200 text-[#001C34] h-12 rounded-full"
            isLoading={importing}
            onClick={() => {
              const input = document.createElement("input");
              input.type = "file";
              input.accept = "application/json,.json";
              input.onchange = async (e) => {
                const file = e.target?.files?.[0];
                if (!file) return;
                importingSet(true);
                await callApi(importData, { file }, { serverError: true, serverSuccess: true });
                importingSet(false);
              };
              input.click();
            }}
          >
            Import Data
          </Button>
          <Button
            className="bg-[#D31308] text-white h-12 rounded-full"
            isLoading={resetting}
            onClick={async () => {
              if (!confirm('Type RESET and provide password in prompt to continue.')) return;
              const confirmText = prompt('Type "RESET" to confirm');
              if (confirmText !== "RESET") return;
              const password = prompt("Enter your password");
              if (!password) return;
              await callApi(resetSystem, { password }, { serverError: true, serverSuccess: true });
            }}
          >
            Reset System
          </Button>
        </div>
      </Container>
    </RootContainer>
  );
}

function SecurityItem({ icon, title, desc, btnText, onAction }) {
  return (
    <div className="flex items-center justify-between p-6 rounded-[24px] border border-gray-100 bg-white hover:shadow-md transition-all group">
      <div className="flex items-center gap-5">
        <div className="size-14 bg-[#F3F6F8] rounded-xl flex items-center justify-center border border-gray-50">
          {icon}
        </div>
        <div>
          <h4 className="text-[16px] font-bold text-[#001C34] mb-0.5">{title}</h4>
          <p className="text-[13px] text-[#6B7280] font-medium">{desc}</p>
        </div>
      </div>
      <Button
        variant="bordered"
        onClick={onAction}
        className="w-fit border-gray-200 text-[#374758] font-bold px-8 h-12 rounded-full hover:bg-gray-50 bg-white"
      >
        {btnText}
      </Button>
    </div>
  );
}

function ChangePasswordModal({ isOpen, onClose }) {
  const [changePassword] = useChangePasswordMutation();
  const [showPw, showPwSet] = useState({});
  const { register, handleSubmit, watch, reset, formState: { isSubmitting, errors } } = useForm();

  const toggle = (field) => showPwSet(s => ({ ...s, [field]: !s[field] }));

  const onSubmit = async (values) => {
    if (values.newPassword !== values.confirmNewPassword) return;
    await callApi(changePassword, { password: values.password, newPassword: values.newPassword }, { serverError: true, serverSuccess: true }, () => {
      reset();
      onClose();
    });
  };

  const fields = [
    { name: "password", label: "Current Password" },
    { name: "newPassword", label: "New Password" },
    { name: "confirmNewPassword", label: "Confirm New Password" },
  ];

  return (
    <Modal isOpen={isOpen} onClose={onClose} hideCloseButton size="md" classNames={{ base: "rounded-[32px] p-4" }}>
      <ModalContent>
        <ModalHeader className="flex justify-between items-center px-5 pt-5 pb-0">
          <h2 className="text-[22px] font-bold text-[#1E1E23]">Change Password</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
        </ModalHeader>
        <ModalBody className="px-5 py-6">
          <form id="change-pw-form" onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
            {fields.map(({ name, label }) => (
              <div key={name} className="flex flex-col gap-1.5">
                <label className="text-[14px] font-bold text-[#374758]">{label}</label>
                <div className="relative">
                  <input
                    type={showPw[name] ? "text" : "password"}
                    placeholder="••••••••"
                    {...register(name, { required: true })}
                    className="w-full h-12 px-4 pr-12 border border-gray-200 rounded-2xl text-[14px] focus:outline-none focus:ring-2 focus:ring-[#001C34]/10"
                  />
                  <button type="button" onClick={() => toggle(name)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
                    {showPw[name] ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {name === "confirmNewPassword" && watch("newPassword") !== watch("confirmNewPassword") && watch("confirmNewPassword") && (
                  <p className="text-[12px] text-red-500">Passwords do not match</p>
                )}
              </div>
            ))}
          </form>
        </ModalBody>
        <ModalFooter className="flex justify-end gap-3 px-5 pb-5">
          <Button onClick={onClose} variant="bordered" className="h-12 px-8 rounded-full font-bold border-gray-200">Cancel</Button>
          <Button
            type="submit"
            form="change-pw-form"
            className="h-12 px-8 rounded-full font-bold bg-[#001C34] text-white"
            isLoading={isSubmitting}
          >
            Update Password
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

function TwoFAModal({ isOpen, onClose, is2FAEnabled }) {
  const [setup2FA] = useSetup2FAMutation();
  const [verify2FA] = useVerify2FAMutation();
  const [disable2FA] = useDisable2FAMutation();
  const [step, stepSet] = useState(0); // 0=start, 1=qr, 2=verify, 3=success
  const [qrCode, qrCodeSet] = useState(null);
  const [secret, secretSet] = useState("");
  const [code, codeSet] = useState("");
  const [loading, loadingSet] = useState(false);

  const handleSetup = async () => {
    loadingSet(true);
    await callApi(setup2FA, undefined, { serverError: true }, data => {
      qrCodeSet(data?.qrCode || null);
      secretSet(data?.secret || "");
      stepSet(1);
    });
    loadingSet(false);
  };

  const handleVerify = async () => {
    if (code.length !== 6) return;
    loadingSet(true);
    await callApi(verify2FA, { code }, { serverError: true, serverSuccess: true }, () => stepSet(3));
    loadingSet(false);
  };

  const handleDisable = async () => {
    if (!confirm("Disable 2FA? This will reduce account security.")) return;
    await callApi(disable2FA, undefined, { serverError: true, serverSuccess: true }, onClose);
  };

  const reset = () => { stepSet(0); qrCodeSet(null); secretSet(""); codeSet(""); onClose(); };

  useEffect(() => {
    if (isOpen) {
      stepSet(0);
      qrCodeSet(null);
      secretSet("");
      codeSet("");
    }
  }, [isOpen]);

  return (
    <Modal isOpen={isOpen} onClose={reset} hideCloseButton size="md" classNames={{ base: "rounded-[32px] p-4" }}>
      <ModalContent>
        <ModalHeader className="flex justify-between items-center px-5 pt-5 pb-0">
          <h2 className="text-[22px] font-bold text-[#1E1E23]">Two-Factor Authentication</h2>
          <button onClick={reset} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
        </ModalHeader>
        <ModalBody className="px-5 py-6">
          {step === 0 && !is2FAEnabled && (
            <div className="flex flex-col gap-4 text-center">
              <ShieldCheck size={48} className="mx-auto text-[#001C34]" />
              <p className="text-[14px] text-[#6B7280]">Scan a QR code with your authenticator app (e.g. Google Authenticator) to enable 2FA.</p>
              <Button onClick={handleSetup} isLoading={loading} className="w-full h-12 rounded-full font-bold bg-[#001C34] text-white">Get QR Code</Button>
            </div>
          )}
          {step === 0 && is2FAEnabled && (
            <div className="flex flex-col gap-4 text-center">
              <CheckCircle size={48} className="mx-auto text-green-500" />
              <p className="text-[14px] text-[#6B7280] font-medium">2FA is currently <strong>enabled</strong> on your account.</p>
              <Button onClick={handleDisable} className="w-full h-12 rounded-full font-bold bg-red-500 text-white">Disable 2FA</Button>
            </div>
          )}
          {step === 1 && (
            <div className="flex flex-col gap-4 items-center">
              <p className="text-[14px] text-[#6B7280] text-center">
                {qrCode ? "Scan this QR code with your authenticator app:" : "QR code unavailable. Use manual setup key below."}
              </p>
              {qrCode ? <img src={qrCode} alt="2FA QR Code" className="w-48 h-48 rounded-2xl border border-gray-100" /> : null}
              {secret ? (
                <div className="w-full border border-gray-200 rounded-xl px-3 py-2 bg-gray-50">
                  <p className="text-[12px] text-[#6B7280] mb-1">Manual setup key</p>
                  <p className="text-[13px] font-semibold text-[#001C34] break-all">{secret}</p>
                </div>
              ) : null}
              <Button onClick={() => stepSet(2)} className="w-full h-12 rounded-full font-bold bg-[#001C34] text-white">Next: Verify Code</Button>
            </div>
          )}
          {step === 2 && (
            <div className="flex flex-col gap-4">
              <p className="text-[14px] text-[#6B7280] text-center">Enter the 6-digit code from your authenticator app:</p>
              <input
                type="text"
                maxLength={6}
                value={code}
                onChange={e => codeSet(e.target.value.replace(/\D/g, ""))}
                placeholder="000000"
                className="w-full h-14 text-center text-[20px] font-bold tracking-[0.15em] tabular-nums border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#001C34]/10"
              />
              <Button onClick={handleVerify} isLoading={loading} disabled={code.length !== 6} className="w-full h-12 rounded-full font-bold bg-[#001C34] text-white disabled:opacity-50">Verify & Enable</Button>
            </div>
          )}
          {step === 3 && (
            <div className="flex flex-col gap-4 text-center">
              <CheckCircle size={48} className="mx-auto text-green-500" />
              <p className="text-[16px] font-bold text-[#001C34]">2FA Enabled!</p>
              <p className="text-[14px] text-[#6B7280]">Your account is now protected with two-factor authentication.</p>
              <Button onClick={reset} className="w-full h-12 rounded-full font-bold bg-[#001C34] text-white">Done</Button>
            </div>
          )}
        </ModalBody>
      </ModalContent>
    </Modal>
  );
}

function LoginHistoryModal({ isOpen, onClose }) {
  const { data, isLoading } = useGetAllSessionsQuery(undefined, { skip: !isOpen });
  const sessions = data?.data || [];

  return (
    <Modal isOpen={isOpen} onClose={onClose} hideCloseButton size="2xl" classNames={{ base: "rounded-[32px] p-4" }}>
      <ModalContent>
        <ModalHeader className="flex justify-between items-center px-5 pt-5 pb-0">
          <h2 className="text-[22px] font-bold text-[#1E1E23]">Login History</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
        </ModalHeader>
        <ModalBody className="px-5 py-6 max-h-[60vh] overflow-y-auto">
          {isLoading ? (
            <div className="flex justify-center py-8"><Loader2 className="animate-spin text-gray-400" size={24} /></div>
          ) : sessions.length ? (
            <div className="flex flex-col gap-3">
              {sessions.map((session, i) => (
                <div key={session._id || i} className="flex items-start gap-4 p-4 rounded-2xl border border-gray-100 bg-gray-50/50">
                  <div className="size-10 rounded-xl bg-white border border-gray-100 flex items-center justify-center shrink-0">
                    <Monitor size={18} className="text-gray-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-bold text-[#001C34] truncate">{session.userAgent || "Unknown device"}</p>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1">
                      <span className="flex items-center gap-1 text-[12px] text-[#6B7280]">
                        <Globe size={12} /> {session.ipAddress || "-"}
                      </span>
                      <span className="flex items-center gap-1 text-[12px] text-[#6B7280]">
                        <Clock size={12} /> {session.lastOnline ? dayjs(session.lastOnline).fromNow() : session.createdAt ? dayjs(session.createdAt).fromNow() : "-"}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-gray-400 py-8 text-[14px]">No sessions found</p>
          )}
        </ModalBody>
        <ModalFooter className="px-5 pb-5">
          <Button onClick={onClose} className="w-full h-12 rounded-full font-bold bg-[#001C34] text-white">Close</Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
