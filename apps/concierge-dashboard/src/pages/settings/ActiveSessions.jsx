import { useNavigate, Link } from "react-router";
import {
    Button,
    RootContainer,
    ShowChildren,
    PageLoader,
    EmptyContent
} from "@ui/components";
import { useGetAllSessionsQuery, useEndAllSessionsMutation } from "@ui/api";
import { useDisclosure, useUpdateRTKCache } from "@ui/hooks";
import { callApi } from "@ui/utils";
import { parseUserAgent } from "@ui/pages/active-sessions/utils/parseUseAgent";
import { useDayjs } from "@ui/lib";
import {
    ChevronLeft,
    ChevronRight,
    Monitor,
    Smartphone,
    Tablet,
    MapPin,
    Clock,
    Compass
} from "lucide-react";
import { useState } from "react";

const DEVICE_ICONS = {
    desktop: Monitor,
    mobile: Smartphone,
    tablet: Tablet,
};

function SessionCard({ current, userAgent, createdAt }) {
    const info = parseUserAgent(userAgent || "");
    const { smartFormat } = useDayjs();
    const DeviceIcon = DEVICE_ICONS[info.deviceType] || Monitor;

    return (
        <div className="flex items-start gap-5 p-6 bg-white border border-gray-100 rounded-[20px] hover:border-gray-200 transition-all group">
            <div className="flex-1 space-y-4">
                <div className="flex flex-row">
                    <div className="w-14 h-14 bg-gray-50 rounded-[14px] flex items-center justify-center shrink-0 group-hover:bg-gray-100 transition-colors">
                        <DeviceIcon size={24} className="text-[#374151]" />
                    </div>
                    <div className="flex items-center gap-3">
                        <h3 className="text-[18px] font-bold text-[#001C34]">
                            {info.deviceModel || info.os || "Unknown Device"}
                        </h3>
                        {current && (
                            <span className="px-3 py-1 bg-[#F0F9FF] text-[#0EA5E9] rounded-full text-[11px] font-bold border border-[#B3E1FF]">
                                Current Session
                            </span>
                        )}
                    </div>
                </div>
                <div className="grid grid-cols-1 gap-y-4">
                    <div className="flex items-center gap-2 text-[14px] text-gray-500 font-medium">
                        <Compass size={18} className="text-gray-400" />
                        <span>{info.browser}</span>
                    </div>
                    <div className="flex items-center gap-2 text-[14px] text-gray-500 font-medium">
                        <MapPin size={18} className="text-gray-400" />
                        <span>{info.os}</span>
                    </div>
                    <div className="flex items-center gap-2 text-[14px] text-gray-500 font-medium">
                        <Clock size={18} className="text-gray-400" />
                        <span>{current ? "Active Now" : smartFormat(createdAt)}</span>
                    </div>
                </div>
            </div>
        </div>
    );
}

export function ActiveSessions() {
    const navigate = useNavigate();
    const { data, isLoading, isFetching } = useGetAllSessionsQuery();
    const [endAll, { isLoading: endingAll }] = useEndAllSessionsMutation();
    const { updateCache } = useUpdateRTKCache();
    const sessions = data?.data || [];
    const loading = isLoading || isFetching;

    const endAllSessions = async () => {
        await callApi(endAll, null, { success: "All other sessions ended", error: "Failed to end sessions" }, () => {
            updateCache("getAllSessions", undefined, draft => {
                draft.data = draft.data.filter(s => s.current === true);
            });
        });
    };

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
                        Settings <ChevronRight size={18} className="text-gray-400" /> Active Sessions
                    </h1>
                    <p className="text-[#6B7280] text-[14px] font-medium">View and manage devices that are currently signed in to your account</p>
                </div>
            </div>

            <div className="space-y-8">
                <div className="bg-white rounded-[32px] p-10 border-none shadow-sm space-y-8 relative">
                    <div className="flex items-center justify-between">
                        <div className="space-y-1">
                            <h2 className="text-[22px] font-bold text-[#001C34]">Manage Active Sessions</h2>
                            <p className="text-[14px] text-gray-500 font-medium">
                                {loading ? "Loading..." : `You have ${sessions.length} active session${sessions.length !== 1 ? "s" : ""}`}
                            </p>
                        </div>
                        <ShowChildren ef={sessions.length > 1}>
                            <Button
                                onClick={endAllSessions}
                                isLoading={endingAll}
                                className="bg-white text-[#00010E] w-fit border border-[#E4E4E7] h-11 px-6 rounded-full text-[13px] font-bold transition-all"
                            >
                                End All Sessions
                            </Button>
                        </ShowChildren>
                    </div>

                    {loading ? (
                        <PageLoader />
                    ) : sessions.length ? (
                        <div className="space-y-4">
                            {sessions.map((session, idx) => (
                                <SessionCard key={idx} {...session} />
                            ))}
                        </div>
                    ) : (
                        <div className="min-h-[200px] flex items-center justify-center">
                            <EmptyContent heading="No Active Sessions" description="There are no active sessions" />
                        </div>
                    )}

                    <div className="flex items-center justify-end gap-6 pt-6 mb-6">
                        <Button
                            as={Link}
                            to="/settings/change-password"
                            className="w-fit bg-[#001C34] text-white font-medium h-14 px-10 rounded-full text-[15px] shadow-lg shadow-[#001C34]/20"
                        >
                            Change Password
                        </Button>
                        <Button
                            onClick={() => navigate("/settings")}
                            className="w-fit bg-white border-2 border-gray-100 text-[#374151] font-medium h-14 px-10 rounded-full text-[15px] hover:bg-gray-50 hover:border-gray-200 transition-all"
                        >
                            Cancel
                        </Button>
                    </div>

                    <div className="bg-[#F0F9FF]/30 p-4 rounded-[24px] border border-[#B3E1FF]/20 space-y-4">
                        <h3 className="text-[18px] font-bold text-[#001C34]">Security Tips</h3>
                        <ul className="space-y-2 text-[14px] text-[#374758] font-medium leading-[1.6]">
                            <li className="flex items-start gap-2">
                                <span className="text-gray-400 mt-1">•</span>
                                <span>If you see an unfamiliar device or location, end that session immediately</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-gray-400 mt-1">•</span>
                                <span>Always sign out when using public or shared devices</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-gray-400 mt-1">•</span>
                                <span>Enable two-factor authentication for added security</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-gray-400 mt-1">•</span>
                                <span>Regularly review your active sessions</span>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </RootContainer>
    );
}
