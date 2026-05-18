import { useState } from "react";
import { Search, Plus, MapPin, Clock, DollarSign, Calendar, Eye, Briefcase, FileText, ChevronRight, CheckCheck, Ban, Pencil } from "lucide-react";
import { useNavigate } from "react-router";
import { RootContainer, Container, MainHeadingAndCTA, Button } from "@ui/components";
import { Dropdown, DropdownTrigger, DropdownMenu, DropdownItem } from "@heroui/react";
import { PostJobModal } from "./components/PostJobModal";
import { Analytics } from "./components/Analytics";
import { useGetJobsQuery, useUpdateJobStatusMutation } from "@ui/api";
import { callApi } from "@ui/utils";

const TABS = [
  { label: "All Hiring", value: "all" },
  { label: "Active Hiring", value: "Active" },
  { label: "Paused Hiring", value: "Paused" },
  { label: "Draft Hiring", value: "Draft" },
];


export function JobApplicationsPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("all");
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const queryArgs = { ...(search && { search }), ...(activeTab !== "all" && { status: activeTab }) };
  const { data: jobs = [], isLoading: loading } = useGetJobsQuery(queryArgs);

  return (
    <RootContainer>
      <div className="flex justify-between items-start mb-10">
        <div>
          <h1 className="text-[24px] font-bold text-[#001C34] mb-2">Applications Management</h1>
          <p className="text-[16px] font-[400] text-[#344256]">A summary of the different hiring initiatives at your company.</p>
        </div>
        <Button
          onPress={() => setIsModalOpen(true)}
          className="w-fit bg-[#001A24] text-white font-medium h-14 px-8 rounded-full flex items-center gap-2 text-[16px]"
          startContent={<Plus size={18} />}
        >
          Post New Job
        </Button>
      </div>

      <div className="mb-12">
        <Analytics />
      </div>

      <Container className="bg-white rounded-[40px] border border-gray-100 shadow-sm p-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-5">
          <h2 className="text-3xl font-bold text-[#001C34]">Applications</h2>
          <div className="relative w-full md:w-[400px]">
            <input
              type="text"
              placeholder="Search application"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-14 pl-4 pr-12 bg-white border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#001C34]/5 focus:border-[#001C34] transition-all text-base font-medium"
            />
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mb-5">
          {TABS.map((tab) => (
            <button
              key={tab.value}
              onClick={() => setActiveTab(tab.value)}
              className={`px-6 py-2.5 rounded-full text-[14px] text-[#000000] font-medium transition-all ${activeTab === tab.value
                ? "bg-[#D9DDDE] text-[#001A24] border border-[#B0B8BB]"
                : "bg-transparent text-[#6B7280] hover:bg-gray-50"
                }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Job Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {loading ? (
            [1, 2, 3, 4].map(i => (
              <div key={i} className="bg-white rounded-[32px] border border-gray-100 h-72 animate-pulse" />
            ))
          ) : jobs.length > 0 ? (
            jobs.map((job) => (
              <JobCard key={job._id} job={job} />
            ))
          ) : (
            <div className="col-span-2 text-center py-20 bg-gray-50 rounded-3xl border border-dashed border-gray-200">
              <p className="text-gray-400 font-bold">No jobs found.</p>
            </div>
          )}
        </div>
      </Container>

      <PostJobModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </RootContainer>
  );
}

function JobCard({ job }) {
  const navigate = useNavigate();
  const [updateStatus] = useUpdateJobStatusMutation();
  const [editOpen, setEditOpen] = useState(false);
  const statusColors = {
    Active: "bg-[#4CAF50]/10 text-[#4CAF50]",
    Paused: "bg-[#D31308]/10 text-[#D31308]",
    Draft: "bg-[#6B7280]/10 text-[#6B7280]",
  };

  const handleAction = (key) => {
    const statusMap = { activate: "Active", pause: "Paused", draft: "Draft" };
    if (statusMap[key]) callApi(updateStatus, { jobCode: job.jobCode, status: statusMap[key] }, { success: "Job status updated", serverError: true });
    if (key === "edit") setEditOpen(true);
    if (key === "view") navigate(`/job-applications/${job.jobCode}`);
  };

  return (
    <div className="bg-white border border-gray-100 rounded-[32px] overflow-hidden hover:shadow-lg transition-all border-b-2">
      {/* Card Header */}
      <div className="bg-[#F3F4F6] px-6 py-3 flex justify-between items-center border-b border-gray-200">
        <div className="flex items-center gap-2">
          <input type="checkbox" className="size-4 rounded border-gray-300 accent-[#001C34]" />
          <span className="text-[15px] font-bold text-[#374758]">{job.category}</span>
        </div>
        <span className={`px-4 py-1.5 rounded-full text-[11px] font-semibold ${statusColors[job.status]}`}>
          {job.status}
        </span>
      </div>

      {/* Card Body */}
      <div className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-[18px] font-bold text-[#001C34] mb-1">{job.title}</h3>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-[#4CAF50] font-bold">
              <Briefcase size={18} />
              <span className="text-[12px]">Regular: {job.jobCode}</span>
            </div>
            <Dropdown
              classNames={{
                content: "p-0 bg-white rounded-[32px] border border-gray-100 shadow-2xl min-w-[240px]",
              }}
            >
              <DropdownTrigger>
                <button className="text-[#6B7280] hover:text-[#001C34] transition-colors outline-none">
                  <span className="text-xl font-bold">•••</span>
                </button>
              </DropdownTrigger>
              <DropdownMenu
                aria-label="Job Actions"
                className="p-4"
                onAction={handleAction}
                itemClasses={{
                  base: "rounded-xl py-3 px-4 data-[hover=true]:bg-[#F3F6F9] transition-all",
                  title: "text-[16px] font-medium text-[#374758]",
                }}
              >
                <DropdownItem
                  key="header"
                  isReadOnly
                  className="data-[hover=true]:bg-transparent pb-1"
                >
                  <p className="text-[16px] text-[#6B7280] font-medium">Action</p>
                </DropdownItem>
                <DropdownItem
                  key="divider-1"
                  isReadOnly
                  className="p-0 data-[hover=true]:bg-transparent"
                >
                  <div className="border-t border-dashed border-gray-200 my-1" />
                </DropdownItem>
                <DropdownItem
                  key="activate"
                  startContent={<CheckCheck size={20} strokeWidth={2.5} className="text-[#374758]" />}
                >
                  Activate Application
                </DropdownItem>
                <DropdownItem
                  key="pause"
                  startContent={<Ban size={20} strokeWidth={2.5} className="text-[#6B7280]" />}
                >
                  Pause Application
                </DropdownItem>
                <DropdownItem
                  key="edit"
                  startContent={<Pencil size={20} strokeWidth={2.5} className="text-[#6B7280]" />}
                >
                  Edit Application
                </DropdownItem>
                <DropdownItem
                  key="draft"
                  startContent={<FileText size={20} strokeWidth={2.5} className="text-[#6B7280]" />}
                >
                  Move to Draft
                </DropdownItem>
                <DropdownItem
                  key="divider-2"
                  isReadOnly
                  className="p-0 data-[hover=true]:bg-transparent"
                >
                  <div className="border-t border-dashed border-gray-200 my-1" />
                </DropdownItem>
                <DropdownItem
                  key="view"
                  startContent={<Eye size={20} strokeWidth={2.5} className="text-[#409EDB]" />}
                >
                  View Job Application
                </DropdownItem>
              </DropdownMenu>
            </Dropdown>
          </div>
        </div>

        <p className="text-[14px] text-[#344256] font-medium leading-relaxed mb-8 line-clamp-2">
          {job.description}
        </p>

        {/* Metrics */}
        <div className="grid grid-cols-4 gap-4 mb-8 pt-2 border-t border-gray-100">
          <MetricItem label="Total Applied" value={job.applied ?? 0} />
          <MetricItem label="Total Review" value={job.review ?? 0} />
          <MetricItem label="Total Interview" value={job.interview ?? 0} />
          <MetricItem label="Total Rejected" value={job.rejected ?? 0} last />
        </div>

        {/* Pills */}
        <div className="flex flex-wrap gap-4 pt-4 border-t border-gray-100">
          <Pill icon={<MapPin size={14} />} text={job.location} color="bg-[#EBF5FF] text-[#2196F3]" />
          <Pill icon={<Clock size={14} />} text={job.type} color="bg-[#F3F4F6] text-[#374151]" />
          <Pill icon={<DollarSign size={14} />} text={job.salaryType} color="bg-[#FFF7ED] text-[#EA580C]" />
          <Pill icon={<Calendar size={14} />} text={formatPosted(job.postedAt)} color="bg-[#FEFCE8] text-[#A16207]" />
        </div>
      </div>
      <PostJobModal isOpen={editOpen} onClose={() => setEditOpen(false)} editJob={job} />
    </div>
  );
}

function MetricItem({ label, value, last }) {
  return (
    <div className={!last ? "border-r border-gray-200" : ""}>
      <p className="text-[18px] font-bold text-[#001C34]">{value}</p>
      <p className="text-[11px] text-[#344256] font-semibold mt-1">{label}</p>
    </div>
  );
}

function Pill({ icon, text, color }) {
  return (
    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-[11px] font-bold ${color}`}>
      {icon}
      {text}
    </div>
  );
}

function formatPosted(dateStr) {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now - date;
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffHours / 24);

  if (diffHours < 24) return `Posted ${diffHours}H Ago`;
  return `Posted ${diffDays} Days Ago`;
}
