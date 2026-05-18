import { DATE_FORMATS } from "@config";
import { useGetAdminUsersQuery, useDeleteUserMutation } from "@ui/api";
import { Container, MainHeadingAndCTA, RootContainer, KPIs, Button, Select } from "@ui/components";
import { useDisclosure, usePaginate, usePagination, useSelector } from "@ui/hooks";
import { useUpdateRTKCache } from "@ui/hooks";
import { getFullName } from "@ui/utils";
import dayjs from "@ui/lib/dayjs";
import { UserModal } from "./components/UserModal";
import { useState, useMemo } from "react";
import { Edit, Eye, Trash2, UserPlus, Shield, Layers, Users, ChevronLeft, ChevronRight, Search, ChevronDown } from "lucide-react";
import { useNavigate } from "react-router";
import { getFlagUrlFromPhone } from "@/utils/phoneUtils";

export function ManageAdminsPage() {
  const myId = useSelector(state => state.auth.user._id);
  const { page, pageSet, rowsPerPage } = usePagination({ defaultRowsPerPage: 8 });

  const queryArgs = useMemo(
    () => ({
      page,
      limit: rowsPerPage,
    }),
    [page, rowsPerPage]
  );

  const { data, isLoading, isFetching } = useGetAdminUsersQuery(queryArgs);
  const { data: admins, pagination } = usePaginate({ isLoading, data });
  const users = admins?.filter(admin => admin._id !== myId) || [];

  const [edit, editSet] = useState(null);
  const [viewOnly, viewOnlySet] = useState(false);
  const { isOpen, onOpenChange, onOpen } = useDisclosure();
  const [deleteUser] = useDeleteUserMutation();
  const { updateCache } = useUpdateRTKCache();

  const navigate = useNavigate();

  const handleDelete = async (admin) => {
    if (!confirm(`Delete ${admin.firstName} ${admin.lastName}?`)) return;
    try {
      await deleteUser({ userId: admin._id }).unwrap();
      updateCache("getAdminUsers", queryArgs, { remove: admin._id });
    } catch { }
  };

  const handleView = (admin) => {
    viewOnlySet(true);
    editSet(admin);
    onOpen();
  };

  const handleEdit = (admin) => {
    viewOnlySet(false);
    editSet(admin);
    onOpen();
  };

  const totalAdmins = pagination?.totalDocuments || users.length;
  const thisMonthCount = users.filter(admin => dayjs(admin.createdAt).isAfter(dayjs().startOf("month"))).length;
  const activeAdmins = users.filter(admin => admin.status !== "INACTIVE").length;
  const roleTypes = new Set(users.map(admin => admin.role).filter(Boolean)).size;

  const kpis = useMemo(() => [
    { label: "Total Admins", value: totalAdmins, Icon: Users, iconClassName: "text-orange-400" },
    { label: "This Month", value: thisMonthCount, Icon: UserPlus, iconClassName: "text-green-500" },
    { label: "Active Admins", value: activeAdmins, Icon: Shield, iconClassName: "text-red-500" },
    { label: "Role Types", value: roleTypes, Icon: Layers, iconClassName: "text-blue-400" },
  ], [activeAdmins, roleTypes, thisMonthCount, totalAdmins]);

  return (
    <>
      <UserModal key={`${edit?._id}-${viewOnly}`} isOpen={isOpen} onOpenChange={onOpenChange} edit={edit} queryArgs={queryArgs} viewOnly={viewOnly} />

      <RootContainer>
        <div className="flex items-center gap-4 mb-2">
          <button onClick={() => navigate("/profile")} className="flex items-center gap-2 text-[#6B7280] font-bold text-[14px] hover:text-[#001C34] transition-colors">
            <ChevronLeft size={18} /> Back
          </button>
          <div className="flex items-center gap-2 text-[14px] font-bold">
            <span className="text-[#6B7280]">Super Admin Profile</span>
            <ChevronRight size={12} className="text-[#6B7280]" />
            <span className="text-[#409EDB]">Admin Management</span>
          </div>
        </div>

        <div className="flex items-center justify-between mb-8">
          <div>
            {/* <h1 className="text-[32px] font-bold text-[#001C34]">Admin Management</h1> */}
            <p className="text-[#6B7280] font-medium">Manage admin users and their roles</p>
          </div>
          <Button
            onClick={() => { editSet(null); viewOnlySet(false); onOpen(); }}
            className="w-fit bg-[#001C34] text-white font-bold h-12 px-8 rounded-full shadow-lg"
            startContent={<UserPlus size={18} />}
          >
            Add New Admin
          </Button>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          {kpis.map((kpi, idx) => (
            <KPIs key={idx} {...kpi} loading={false} />
          ))}
        </div>

        {/* Admin Users Table */}
        <Container className="bg-white rounded-[40px] border border-gray-100 shadow-sm p-10 mb-10 overflow-hidden">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
            <h2 className="text-[24px] font-bold text-[#001C34]">Admin Users</h2>
            <div className="flex items-center gap-4">
              <div className="relative w-full md:w-[320px]">
                <input
                  type="text"
                  placeholder="search"
                  className="w-full h-12 pl-6 pr-12 bg-white border border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-[#001C34]/5 focus:border-[#001C34] transition-all text-sm font-medium placeholder:text-gray-300"
                />
                <Search className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
              </div>
              <div className="relative min-w-[160px]">
                <button className="w-full h-12 px-6 flex items-center justify-between bg-white border border-gray-200 rounded-full text-sm font-bold text-[#374758]">
                  <span className="flex items-center gap-2"><Layers size={16} className="text-gray-400" /> All status</span>
                  <ChevronDown size={16} className="text-gray-400" />
                </button>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto scrollbar-hide -mx-10 px-10">
            <div className="min-w-[1100px]">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F3F6F9] text-[#001C34] font-bold text-[14px]">
                    <th className="px-6 py-5 first:rounded-l-2xl">Admin ID</th>
                    <th className="px-6 py-5">Name & Email</th>
                    <th className="px-6 py-5">Phone Number</th>
                    <th className="px-6 py-5">Last Seen</th>
                    <th className="px-6 py-5">Date Added</th>
                    <th className="px-6 py-5">Admin Role</th>
                    <th className="px-6 py-5">Status</th>
                    <th className="px-6 py-5 last:rounded-r-2xl text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {users.map((admin) => (
                    <tr key={admin._id} className="hover:bg-gray-50/50 transition-colors group">
                      <td className="px-6 py-6 text-[13px] text-gray-500 font-bold uppercase tracking-wider">{admin.adminId || admin._id}</td>
                      <td className="px-6 py-6 font-medium">
                        <div className="font-bold text-[#001C34] text-[14px] mb-1">{getFullName(admin)}</div>
                        <div className="text-[12px] text-[#6B7280]">{admin.email}</div>
                      </td>
                      <td className="px-6 py-6 text-[14px] text-[#374758] font-bold">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-6 bg-gray-50 flex items-center justify-center rounded-full border border-gray-100 shadow-sm overflow-hidden">
                            <img src={getFlagUrlFromPhone(admin.phoneNo)} className="w-full h-auto object-cover scale-150" alt="flag" />
                          </div>
                          {admin.phoneNo}
                        </div>
                      </td>
                      <td className="px-6 py-6 text-[14px] text-[#374758] font-bold">{admin.lastSeen || "On"}</td>
                      <td className="px-6 py-6 text-[14px] text-[#374758] font-medium">
                        <div>{dayjs(admin.createdAt).format("YYYY-MM-DD")}</div>
                        <div className="text-[12px] text-gray-400">{dayjs(admin.createdAt).format("HH:mmA")}</div>
                      </td>
                      <td className="px-6 py-6">
                        <div className="relative min-w-[140px]">
                          <select className="w-full h-10 px-4 bg-gray-50 border border-gray-100 rounded-xl text-[13px] font-bold text-[#374758] appearance-none focus:outline-none focus:ring-1 focus:ring-blue-400">
                            <option>{admin.role || "Super Admin"}</option>
                            <option>Admin Manager</option>
                            <option>Support Admin</option>
                          </select>
                          <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                        </div>
                      </td>
                      <td className="px-6 py-6">
                        <StatusBadge status={admin.status === "INACTIVE" ? "Inactive" : "Active"} />
                      </td>
                      <td className="px-6 py-6">
                        <div className="flex items-center justify-center gap-4 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => handleView(admin)} className="p-2 hover:bg-gray-100 rounded-full text-[#409EDB] transition-colors"><Eye size={18} /></button>
                          <button onClick={() => handleEdit(admin)} className="p-2 hover:bg-gray-100 rounded-full text-gray-400 hover:text-green-500 transition-colors"><Edit size={18} /></button>
                          <button onClick={() => handleDelete(admin)} className="p-2 hover:bg-gray-100 rounded-full text-gray-400 hover:text-red-500 transition-colors"><Trash2 size={18} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
          <div className="flex flex-col md:flex-row items-center justify-between mt-10 pt-8 border-t border-gray-100 gap-6">
            <div className="flex items-center gap-4 text-sm font-bold text-[#374151]">
              <span>Rows per Page</span>
              <select className="bg-white border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none">
                <option>8</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <button className="h-10 px-4 flex items-center gap-2 rounded-xl text-sm font-bold text-[#6B7280] hover:bg-gray-50 border border-transparent">
                <ChevronLeft size={16} /> Prev
              </button>
              <PaginationButton active>1</PaginationButton>
              <PaginationButton>2</PaginationButton>
              <PaginationButton>3</PaginationButton>
              <span className="px-2">...</span>
              <PaginationButton>50</PaginationButton>
              <button className="h-10 px-4 flex items-center gap-2 rounded-xl text-sm font-bold text-[#6B7280] hover:bg-gray-50 border border-transparent">
                Next <ChevronRight size={16} />
              </button>
            </div>
            <div className="text-sm font-bold text-[#6B7280]">
              Showing {totalAdmins === 0 ? 0 : (page - 1) * rowsPerPage + 1} - {Math.min(page * rowsPerPage, totalAdmins)} of {totalAdmins}
            </div>
          </div>
        </Container>

        {/* Role Permissions Reference */}
        <div className="mt-20">
          <h2 className="text-[32px] font-bold text-[#001C34] mb-8">Role Permissions Reference</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <PermissionCard title="Super Administrator" tags={["All Access"]} active />
            <PermissionCard title="Admin Manager" tags={["Payments", "Booking Management", "User Management", "Analytics"]} />
            <PermissionCard title="Support Admin" tags={["Messaging", "Customer Support", "Reports"]} />
            <PermissionCard title="Finance Admin" tags={["Payments", "Financial Reports", "Analytics"]} />
            <PermissionCard title="Operations Admin" tags={["Booking Management", "Reports", "Concierge Management"]} />
          </div>
        </div>
      </RootContainer>
    </>
  );
}

function StatusBadge({ status }) {
  const config = {
    Active: "bg-[#E9FFEA] text-[#4CAF50] border-[#4CAF50]/10",
    Inactive: "bg-[#FFF2F2] text-[#D31308] border-[#D31308]/10",
    Off: "bg-[#F3F6F9] text-[#374758] border-gray-100"
  };
  return (
    <span className={`px-4 py-1.5 rounded-full text-[12px] font-bold border flex items-center justify-center gap-2 w-fit min-w-[80px] ${config[status]}`}>
      {status}
    </span>
  );
}

function PaginationButton({ children, active }) {
  return (
    <button className={`size-10 flex items-center justify-center rounded-xl font-bold text-sm transition-all ${active ? "bg-[#F3F4F6] text-[#001C34]" : "bg-transparent text-[#6B7280] hover:bg-gray-50"
      }`}>
      {children}
    </button>
  );
}

function PermissionCard({ title, tags, active }) {
  return (
    <div className="bg-white rounded-[12px] border border-[#E2E8F0] p-5 hover:shadow-xl transition-all h-full shadow-sm">
      <h3 className="text-[16px] font-bold text-[#1F2122] mb-8">{title}</h3>
      <div className="flex flex-wrap gap-4">
        {tags.map((tag, idx) => (
          <span key={idx} className="bg-[#F1F5F9] text-[#344256] border border-[#E2E8F0] text-[12px] font-bold px-4 py-2 rounded-full">
            {tag}
          </span>
        ))}
      </div>
    </div>
  );
}
