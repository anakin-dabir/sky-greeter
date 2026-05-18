import { useGetConciergesQuery, useUpdateUserMutation } from "@ui/api";
import { RootContainer, Table } from "@ui/components";
import { useDisclosure, usePaginate, usePagination } from "@ui/hooks";
import { getFullName } from "@ui/utils";
import dayjs from "@ui/lib/dayjs";
import { UserModal } from "./components/UserModal";
import { useState, useMemo } from "react";
import { Search, Plus, MoreHorizontal, Eye, Users, UserCheck, UserMinus, UserX, UserRoundPen, Ban, Link as LinkIcon, Trash2, ChevronRight } from "lucide-react";
import { DropdownMenu, DropdownItem } from "@ui/components";
import { useNavigate } from "react-router";
import { useResendInvite } from "@/hooks/useResendInvite";
import { getFlagUrlFromPhone } from "@/utils/phoneUtils";

const HEADER_COLUMNS = [
  { name: "conciergeId", label: "Concierge ID" },
  { name: "nameEmail", label: "Name & Email" },
  { name: "phone", label: "Phone Number" },
  { name: "dateAdded", label: "Date & Time Added" },
  { name: "location", label: "Location" },
  { name: "status", label: "Status" },
  { name: "actions", label: "Action", align: "end" },
];

const STATUS_OPTIONS = [
  { value: "", label: "All Status" },
  { value: "AVAILABLE", label: "Available" },
  { value: "UNAVAILABLE", label: "Unavailable" },
  { value: "OFF_DUTY", label: "Off-Duty" },
  { value: "OFFLINE", label: "Offline" },
  { value: "ON_BREAK", label: "On-Break" },
  { value: "BLOCKED", label: "Blocked" },
];

function normalizeStatus(value) {
  return String(value || "")
    .trim()
    .toUpperCase()
    .replace(/[\s-]+/g, "_");
}

function formatStatusLabel(value) {
  const normalized = normalizeStatus(value);
  if (normalized === "OFF_DUTY") return "Off-Duty";
  if (normalized === "ON_BREAK") return "On-Break";
  if (normalized === "UNAVAILABLE") return "Unavailable";
  if (normalized === "BLOCKED") return "Blocked";
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, " ")
    .replace(/\b\w/g, char => char.toUpperCase());
}

function getStatusStyles(status) {
  switch (normalizeStatus(status)) {
    case "AVAILABLE":
    case "ACTIVE":
      return "bg-[#F0FDF4] text-[#16A34A] border-[#DCFCE7]";
    case "UNAVAILABLE":
      return "bg-[#FFF7ED] text-[#EA580C] border-[#FED7AA]";
    case "OFF_DUTY":
      return "bg-[#F3E8FF] text-[#9333EA] border-[#E9D5FF]";
    case "OFFLINE":
      return "bg-[#F1F5F9] text-[#64748B] border-[#E2E8F0]";
    case "ON_BREAK":
    case "BREAK":
      return "bg-[#FEF3C7] text-[#D97706] border-[#FDE68A]";
    case "BLOCKED":
    case "SUSPENDED":
      return "bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]";
    case "BUSY":
    case "PENDING":
      return "bg-[#EFF6FF] text-[#2563EB] border-[#BFDBFE]";
    default:
      return "bg-[#EFF6FF] text-[#2563EB] border-[#BFDBFE]";
  }
}

function getConciergeState(item) {
  const profileStatus = normalizeStatus(item?.availabilityStatus || item?.profile?.status || item?.status || "AVAILABLE");
  const isBlocked = Boolean(item?.moderation?.isSuspended) || profileStatus === "BLOCKED" || profileStatus === "SUSPENDED";
  return {
    status: profileStatus,
    isBlocked,
    isAvailable: profileStatus === "AVAILABLE" || profileStatus === "ACTIVE",
  };
}

export function ManageConciergesPage() {
  const { page, pageSet, rowsPerPage } = usePagination({ defaultRowsPerPage: 10 });
  const [statusFilter, setStatusFilter] = useState("");

  const queryArgs = useMemo(
    () => ({
      page,
      limit: rowsPerPage,
      statusMode: "stored",
      status: statusFilter || undefined,
    }),
    [page, rowsPerPage, statusFilter]
  );

  const { data, isLoading, isFetching, refetch } = useGetConciergesQuery(queryArgs);
  const { data: users, pagination } = usePaginate({ isLoading, data });
  const statusCount = users.reduce((acc, user) => {
    const status = normalizeStatus(user?.availabilityStatus || user?.profile?.status || user?.status || "");
    if (status.includes("BLOCK") || status.includes("SUSPEND")) acc.blocked += 1;
    else if (["OFFLINE", "UNAVAILABLE", "OFF_DUTY", "ON_BREAK", "BREAK"].some(token => status.includes(token))) acc.offline += 1;
    else if (status.includes("AVAILABLE") || status.includes("ACTIVE") || status.includes("BUSY")) acc.active += 1;
    return acc;
  }, { active: 0, offline: 0, blocked: 0 });

  const stats = [
    { label: "Total Concierges", value: pagination?.totalDocuments ?? users.length, icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "Active (Page)", value: statusCount.active, icon: UserCheck, color: "text-emerald-600", bg: "bg-emerald-50" },
    { label: "Offline (Page)", value: statusCount.offline, icon: UserMinus, color: "text-gray-600", bg: "bg-gray-50" },
    { label: "Blocked (Page)", value: statusCount.blocked, icon: UserX, color: "text-rose-600", bg: "bg-rose-50" },
  ];

  const [edit, editSet] = useState(null);
  const { isOpen, onOpenChange, onOpen } = useDisclosure();
  const [updateUser, { isLoading: isUpdatingUser }] = useUpdateUserMutation();

  const navigate = useNavigate();

  const { resend } = useResendInvite();

  const refreshConcierges = async () => {
    try {
      await refetch();
    } catch { }
  };

  const handleSetAvailability = async (item, nextStatus) => {
    if (!item?._id) return;
    try {
      await updateUser({
        userId: item._id,
        profile: {
          status: nextStatus,
        },
      }).unwrap();
      await refreshConcierges();
    } catch (error) {
      console.error(`Failed to set concierge availability to ${nextStatus}:`, error);
    }
  };

  const handleSetBlocked = async (item, shouldBlock) => {
    if (!item?._id) return;
    if (shouldBlock) {
      const confirmed = window.confirm(`Block ${getFullName(item)}? This will suspend the account.`);
      if (!confirmed) return;

      const reason = window.prompt("Optional reason for blocking this account:") || "";

      try {
        await updateUser({
          userId: item._id,
          moderation: {
            isSuspended: true,
            suspendReason: reason,
            suspendedAt: new Date().toISOString(),
          },
        }).unwrap();
        await refreshConcierges();
      } catch (error) {
        console.error("Failed to block concierge account:", error);
      }
      return;
    }

    try {
      await updateUser({
        userId: item._id,
        moderation: {
          isSuspended: false,
        },
      }).unwrap();
      await refreshConcierges();
    } catch (error) {
      console.error("Failed to unblock concierge account:", error);
    }
  };

  const handleStatusChange = event => {
    setStatusFilter(event.target.value);
    pageSet(1);
  };

  return (
    <>
      <UserModal key={edit} isOpen={isOpen} onOpenChange={onOpenChange} edit={edit} queryArgs={queryArgs} />

      <RootContainer>
        <div className="flex flex-col gap-8">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-[26px] font-bold text-[#001C34]">Concierges</h1>
              <p className="text-sm text-[#64748B] mt-1 font-medium">Manage concierges and their data</p>
            </div>
            <button
              onClick={() => {
                editSet(false);
                onOpen();
              }}
              className="bg-[#001C34] text-white px-5 py-2.5 rounded-full font-medium text-sm flex items-center gap-2 hover:bg-[#002a4d] transition-all shadow-lg shadow-blue-900/10"
            >
              <Plus size={18} />
              Add New Concierge
            </button>
          </div>
          {/* Body padding wrapper */}
          <div className="pb-12 flex flex-col gap-8">
            {/* Stats Grid */}
            <div className="grid grid-cols-4 gap-6">
              {stats.map((stat) => (
                <div key={stat.label} className="bg-white rounded-[12px] p-6 shadow-sm border border-gray-100 flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-[11px] font-bold text-[#94A3B8] uppercase tracking-wider">{stat.label}</span>
                    <div className={`p-2 rounded-lg ${stat.bg} ${stat.color}`}>
                      <stat.icon size={16} />
                    </div>
                  </div>
                  <div className="text-3xl font-bold text-[#1E293B]">{stat.value}</div>
                </div>
              ))}
            </div>

            {/* Table Card */}
            <div className="bg-white rounded-[32px] p-5 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-10">
                <h2 className="text-[24px] font-bold text-[#001C34]">All Concierges</h2>
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#94A3B8]" size={18} />
                    <input
                      type="text"
                      placeholder="Search by email, name or ID"
                      className="pl-12 pr-4 py-3 bg-white border border-gray-100 rounded-2xl text-sm text-[#525866] w-[350px] focus:outline-none focus:ring-2 focus:ring-blue-500/10 transition-all"
                    />
                  </div>
                  <div className="relative">
                    <select
                      value={statusFilter}
                      onChange={handleStatusChange}
                      className="appearance-none pl-4 pr-12 py-3 bg-white border border-gray-100 rounded-2xl text-sm font-[400] text-[#344256] focus:outline-none cursor-pointer"
                    >
                      {STATUS_OPTIONS.map(option => (
                        <option key={option.value || "all"} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                    <ChevronRight className="absolute right-4 top-1/2 -translate-y-1/2 text-[#94A3B8] pointer-events-none rotate-90" size={16} />
                  </div>
                </div>
              </div>

              <div className="max-h-[700px] overflow-auto custom-scrollbar">
                <div className="min-w-[1200px]">
                  <Table
                    hideHoveringOnRow
                    headerColumns={HEADER_COLUMNS}
                    headerColumnClassName="capitalize text-[#001C34] text-[12px]"
                    renderCell={{
                      conciergeId: ({ item }) => (
                        <span className="text-[14px] font-bold text-[#001C34] font-mono tracking-tighter">WGCCG - {item._id?.slice(-8)}</span>
                      ),
                      nameEmail: ({ item }) => (
                        <div className="flex items-center gap-4 py-1">
                          <div className="w-12 h-12 rounded-full border-2 border-white shadow-sm bg-[#E2E8F0] text-[#475569] font-bold text-sm flex items-center justify-center overflow-hidden">
                            {item.img_url ? (
                              <img src={item.img_url} className="w-full h-full object-cover" alt={getFullName(item)} />
                            ) : (
                              <span>{getFullName(item).split(" ").filter(Boolean).map(x => x[0]).join("").slice(0, 2).toUpperCase()}</span>
                            )}
                          </div>
                          <div className="flex flex-col">
                            <span className="text-[16px] font-bold text-[#001C34]">{getFullName(item)}</span>
                            <span className="text-[12px] text-[#64748B] font-medium tracking-tight">{item.email}</span>
                          </div>
                        </div>
                      ),
                      phone: ({ item }) => {
                        const phoneNumber = item.phoneNo || "N/A";
                        const flagUrl = getFlagUrlFromPhone(phoneNumber);
                        return (
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-6 bg-gray-50 flex items-center justify-center rounded-full border border-gray-100 shadow-sm overflow-hidden">
                              <img src={flagUrl} className="w-full h-auto object-cover scale-150" alt="flag" />
                            </div>
                            <span className="text-[15px] font-[400] text-[#344256]">{phoneNumber}</span>
                          </div>
                        );
                      },
                      dateAdded: ({ item }) => (
                        <div className="flex flex-col text-[#344256] gap-1">
                          <span className="text-[14px] font-[400] tracking-tight">{dayjs(item.createdAt).format("YYYY-MM-DD")}</span>
                          <span className="text-[12px] font-[400] uppercase">{dayjs(item.createdAt).format("hh:mmA")}</span>
                        </div>
                      ),
                      location: ({ item }) => (
                        <span className="text-[14px] font-[400] tracking-tight">
                          {[item?.address?.city, item?.address?.country].filter(Boolean).join(", ") || "N/A"}
                        </span>
                      ),
                      status: ({ item }) => {
                        const status = item?.availabilityStatus || item?.profile?.status || item?.status || "AVAILABLE";
                        return (
                          <span className={`px-5 py-2 rounded-xl border text-[12px] font-bold tracking-tight ${getStatusStyles(status)}`}>
                            {formatStatusLabel(status)}
                          </span>
                        );
                      },
                      actions: ({ item }) => (
                        <div className="flex items-center justify-end gap-5">
                          <button
                            onClick={() => navigate(`profile/${item._id}`)}
                            className="p-2 hover:bg-gray-100 rounded-xl text-[#409EDB] transition-all"
                          >
                            <Eye size={20} />
                          </button>
                          <DropdownMenu
                            dropdownTrigger={
                              <button className="p-2 hover:bg-gray-100 rounded-xl text-[#001C34] transition-all">
                                <MoreHorizontal size={20} />
                              </button>
                            }
                          >
                            <DropdownItem key="header" isReadOnly className="opacity-100 cursor-default">
                              <span className="text-[11px] font-bold text-[#94A3B8] uppercase tracking-wider">Action</span>
                            </DropdownItem>
                            <DropdownItem
                              key="edit"
                              startContent={<UserRoundPen size={16} />}
                              onPress={() => {
                                editSet(item);
                                onOpen();
                              }}
                              className="text-[#1E293B] font-medium border-t border-dashed border-gray-100 mt-1 pt-2 rounded-none data-[hover=true]:bg-[#F1F5F9]"
                            >
                              Edit Profile
                            </DropdownItem>
                            {(() => {
                              const conciergeState = getConciergeState(item);
                              const availabilityActionLabel = conciergeState.isAvailable ? "Mark Unavailable" : "Mark Available";
                              const availabilityActionHandler = () =>
                                handleSetAvailability(item, conciergeState.isAvailable ? "UNAVAILABLE" : "AVAILABLE");

                              return (
                                <DropdownItem
                                  key="availability"
                                  startContent={<Ban size={16} />}
                                  onPress={availabilityActionHandler}
                                  isDisabled={isUpdatingUser}
                                  className="text-[#64748B] font-medium"
                                >
                                  {availabilityActionLabel}
                                </DropdownItem>
                              );
                            })()}
                            <DropdownItem
                              key="resend"
                              startContent={<LinkIcon size={16} />}
                              onPress={() => resend(item._id)}
                              className="text-[#64748B] font-medium"
                            >
                              Re-send Activation Link
                            </DropdownItem>
                            {(() => {
                              const conciergeState = getConciergeState(item);
                              const isBlocking = !conciergeState.isBlocked;
                              return (
                                <DropdownItem
                                  key="block"
                                  startContent={<Trash2 size={16} />}
                                  onPress={() => handleSetBlocked(item, isBlocking)}
                                  isDisabled={isUpdatingUser}
                                  className={isBlocking ? "text-rose-600 font-medium border-t border-dashed border-gray-100 mt-1 pt-2 rounded-none hover:bg-rose-50" : "text-[#64748B] font-medium border-t border-dashed border-gray-100 mt-1 pt-2 rounded-none data-[hover=true]:bg-[#F1F5F9]"}
                                >
                                  {isBlocking ? "Block Account" : "Unblock"}
                                </DropdownItem>
                              );
                            })()}
                          </DropdownMenu>
                        </div>
                      ),
                    }}
                    items={users}
                    page={page}
                    pageSet={pageSet}
                    pagination={pagination}
                    isLoading={isLoading || isFetching}
                    searchFilterContainerClassName="hidden"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </RootContainer>
    </>
  );
}
