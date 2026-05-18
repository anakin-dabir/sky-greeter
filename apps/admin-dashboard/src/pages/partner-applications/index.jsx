import { RootContainer, Container, MainHeadingAndCTA, Button } from "@ui/components";
import { useState } from "react";
import { Search, ChevronDown, Check, Eye, X, Filter, ChevronRight, FileText, Trash2 } from "lucide-react";
import { Dropdown, DropdownTrigger, DropdownMenu, DropdownItem } from "@heroui/react";
import { useNavigate } from "react-router";
import { getAssetUrl } from "@ui/utils";
import { useListPartnerApplicationsQuery } from "@ui/api";
import { useUpdateRTKCache } from "@ui/hooks";
import ActionModal from "./components/ActionModal";
import { Analytics } from "./components/Analytics";
import { useAction } from "./fn/useAction";

const STATUS_OPTIONS = [
  { label: "All status", value: "all" },
  { label: "Approved", value: "approved" },
  { label: "Pending", value: "pending" },
  { label: "Modification Requested", value: "modification" },
  { label: "Denied", value: "denied" },
];

const ACTION_TO_STATUS = {
  approve: "approved",
  deny: "denied",
  modify: "modification",
};

export function PartnerApplicationsPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  const queryArgs = { ...(search && { search }), ...(status !== "all" && { status }) };
  const { data, isLoading: loading } = useListPartnerApplicationsQuery(queryArgs);
  const applications = data?.data || [];

  return (
    <RootContainer>
      <MainHeadingAndCTA heading="Partner Applications" description="Manage Car Service Partner Applications" />

      <Container className="bg-transparent pt-0 mt-[-20px]">
        <div className="mb-10">
          <Analytics />
        </div>

        <div className="p-10 bg-white rounded-[40px] border border-gray-100 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
            <h2 className="text-3xl font-bold text-[#001C34]">Applications</h2>
            <Button variant="bordered" className="w-fit h-12 rounded-2xl border-gray-200 text-[#001C34] font-bold gap-2 px-8">
              View All <ChevronRight size={18} strokeWidth={3} />
            </Button>
          </div>

          <div className="flex flex-col md:flex-row gap-4 mb-10">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="search"
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full h-14 pl-12 pr-4 bg-white border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#001C34]/5 focus:border-[#001C34] transition-all text-sm font-medium"
              />
            </div>
            <div className="flex gap-4">
              <Dropdown placement="bottom-end">
                <DropdownTrigger>
                  <button className="h-14 px-8 bg-white border border-gray-200 rounded-2xl flex items-center gap-2 text-sm font-bold text-gray-600 hover:bg-gray-50 transition-all">
                    <Filter size={18} />
                    {STATUS_OPTIONS.find(opt => opt.value === status)?.label || "All status"}
                    <ChevronDown size={18} />
                  </button>
                </DropdownTrigger>
                <DropdownMenu
                  aria-label="Filter Status"
                  selectionMode="single"
                  selectedKeys={new Set([status])}
                  onSelectionChange={keys => setStatus(Array.from(keys)[0])}
                  classNames={{
                    base: "bg-white rounded-xl shadow-xl border border-gray-100 p-2 min-w-[200px]",
                  }}
                >
                  {STATUS_OPTIONS.map(opt => (
                    <DropdownItem key={opt.value} className="rounded-lg h-12 px-4 font-bold text-gray-700">
                      {opt.label}
                    </DropdownItem>
                  ))}
                </DropdownMenu>
              </Dropdown>
            </div>
          </div>

          <div className="flex flex-col gap-6">
            {loading ? (
              [1, 2, 3].map(i => <div key={i} className="bg-white rounded-[32px] border border-gray-100 h-32 animate-pulse" />)
            ) : applications.length > 0 ? (
              applications.map(item => <ApplicationCard key={item._id} item={item} queryArgs={queryArgs} />)
            ) : (
              <div className="text-center py-20 bg-gray-50 rounded-3xl border border-dashed border-gray-200">
                <p className="text-gray-400 font-bold">No applications found.</p>
              </div>
            )}
          </div>
        </div>
      </Container>
    </RootContainer>
  );
}

function ApplicationCard({ item, queryArgs }) {
  const navigate = useNavigate();
  const [modalType, setModalType] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const { updateCache } = useUpdateRTKCache();

  const statusClasses = {
    approved: "bg-[#4CAF50]/10 text-[#4CAF50] border-[#4CAF50]/20",
    pending: "bg-[#FFA928]/10 text-[#FFA928] border-[#FFA928]/20",
    modification: "bg-[#2196F3]/10 text-[#2196F3] border-[#2196F3]/20",
    denied: "bg-[#D31308]/10 text-[#D31308] border-[#D31308]/20",
  };

  const { action } = useAction();

  const handleConfirm = async modificationMessage => {
    setActionLoading(true);
    const actionMap = { approve: "approve", deny: "deny", modify: "requestModification", delete: "delete" };
    const fallbackStatus = ACTION_TO_STATUS[modalType];
    const body = { id: item._id, ...(modificationMessage && { message: modificationMessage }) };
    await action(actionMap[modalType], body, data => {
      if (modalType === "delete") {
        updateCache("listPartnerApplications", queryArgs, { remove: item._id });
        return;
      }

      if (data || fallbackStatus) {
        updateCache("listPartnerApplications", queryArgs, { update: { _id: item._id, status: data?.status || fallbackStatus } });
      }
    });
    setActionLoading(false);
    setModalType(null);
  };

  return (
    <div className="bg-white border border-gray-100 rounded-[32px] p-8 hover:shadow-lg hover:border-gray-200 transition-all relative group">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
        <div className="flex items-start gap-6">
          <div className="size-[88px] rounded-full overflow-hidden border-4 border-white shadow-md shrink-0 bg-[#F9FAFB] flex items-center justify-center">
            {item.company?.logoUrl ? (
              <img src={getAssetUrl(item.company?.logoUrl)} alt={item.company?.name} className="w-full h-full object-cover" />
            ) : (
              <span className="text-3xl font-bold text-[#2196F3]">{item.company?.name?.charAt(0)}</span>
            )}
          </div>
          <div className="pt-1">
            <div className="flex items-center gap-4 mb-2">
              <h3 className="text-2xl font-bold text-[#001C34] line-clamp-1">{item.company?.name}</h3>
              <span className={`px-4 py-1 rounded-full text-xs font-bold border ${statusClasses[item.status]}`}>
                {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
              </span>
            </div>
            <p className="text-base text-[#374758] font-medium mb-1">
              Owner • <span className="text-[#001C34] font-bold">{item.owner?.fullName}</span>
            </p>
            <p className="text-base text-gray-400 font-medium max-w-xl line-clamp-1">{item.company?.description}</p>
          </div>
        </div>

        <div className="flex items-center gap-10 self-end lg:self-center">
          <div className="text-right">
            <p className="text-sm text-gray-400 font-bold uppercase tracking-wider mb-1">Date Submitted</p>
            <p className="text-lg text-[#001C34] font-bold">
              {new Date(item.createdAt)
                .toLocaleString("en-GB", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                  hour12: false,
                })
                .replace(",", "")}
            </p>
          </div>

          <div className="flex items-center gap-4">
            {item.status === "pending" ? (
              <>
                <button onClick={() => navigate(`/partner-applications/${item._id}`, { state: { queryArgs } })} className="p-3 text-[#409EDB] transition-colors rounded-full hover:bg-gray-50">
                  <Eye size={24} strokeWidth={2.5} />
                </button>
                <Button
                  onPress={() => setModalType("approve")}
                  className="bg-[#4CAF50] text-white font-bold text-lg h-12 px-6 rounded-full gap-2 min-w-[130px]"
                  startContent={<Check size={18} strokeWidth={3} />}
                >
                  Approve
                </Button>
                <Button
                  onPress={() => setModalType("deny")}
                  className="bg-[#D31308] text-white font-bold text-lg h-12 px-6 rounded-full gap-2 min-w-[130px]"
                  startContent={<X size={18} strokeWidth={3} />}
                >
                  Denied
                </Button>
                <Button
                  onPress={() => setModalType("modify")}
                  variant="bordered"
                  className="border-[#2196F3] text-[#2196F3] font-bold text-lg h-12 px-6 rounded-full gap-2 min-w-[130px]"
                  startContent={<FileText size={20} />}
                >
                  Modify
                </Button>
                <Button
                  onPress={() => setModalType("delete")}
                  variant="bordered"
                  className="border-[#D31308] text-[#D31308] font-bold text-lg h-12 px-6 rounded-full gap-2 min-w-[130px]"
                  startContent={<Trash2 size={20} />}
                >
                  Deletion
                </Button>
              </>
            ) : (
              <button
                onClick={() => navigate(`/partner-applications/${item._id}`, { state: { queryArgs } })}
                className="p-4 text-[#409EDB] transition-all rounded-full hover:bg-gray-50 border border-transparent hover:border-gray-100"
              >
                <Eye size={28} strokeWidth={2.5} />
              </button>
            )}
          </div>
        </div>
      </div>
      <ActionModal isOpen={modalType !== null} type={modalType} loading={actionLoading} onClose={() => setModalType(null)} onConfirm={handleConfirm} />
    </div>
  );
}
