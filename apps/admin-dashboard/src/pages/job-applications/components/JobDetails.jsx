import { useNavigate, useParams } from "react-router";
import { useState, useEffect } from "react";
import { RootContainer, Container } from "@ui/components";
import {
  ChevronLeft,
  ChevronRight,
  MapPin,
  DollarSign,
  Clock,
  Calendar,
  Briefcase,
  Search,
  Eye,
  CheckCheck,
  Ban,
  Pencil,
  Check,
  FileText,
  X,
  Star,
  XCircle,
  Crown
} from "lucide-react";
import { Dropdown, DropdownTrigger, DropdownMenu, DropdownItem } from "@heroui/react";
import CandidateDetails from "./CandidateDetails";
import { PostJobModal } from "./PostJobModal";
import { useGetJobByCodeQuery, useGetJobApplicationsByJobCodeQuery, useUpdateJobStatusMutation, useUpdateJobApplicationStatusMutation } from "@ui/api";
import { callApi } from "@ui/utils";

const TABS = [
  { label: "Job Overview", value: "overview" },
  { label: "All Candidates", value: "candidates" },
  { label: "Interviewing", value: "interviewing" },
  { label: "Rejected", value: "rejected" },
];

const JOB_STATUS_STYLES = {
  Active: "bg-[#4CAF50]/10 text-[#4CAF50] border-[#4CAF50]/20",
  Paused: "bg-[#D31308]/10 text-[#D31308] border-[#D31308]/20",
  Draft: "bg-[#6B7280]/10 text-[#6B7280] border-[#6B7280]/20",
};

export default function JobDetails() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [editOpen, setEditOpen] = useState(false);

  const { data: job, isLoading: jobLoading } = useGetJobByCodeQuery(id);
  const [updateJobStatus] = useUpdateJobStatusMutation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [selectedCandidate]);

  const handleJobAction = (key) => {
    const statusMap = { activate: "Active", pause: "Paused", draft: "Draft" };
    if (statusMap[key]) callApi(updateJobStatus, { jobCode: id, status: statusMap[key] }, { success: "Job status updated", serverError: true });
    if (key === "edit") setEditOpen(true);
  };

  if (jobLoading) {
    return (
      <RootContainer>
        <div className="flex flex-col gap-8 py-10">
          <div className="bg-white rounded-[40px] border border-gray-100 h-80 animate-pulse" />
          <div className="bg-white rounded-[40px] border border-gray-100 h-60 animate-pulse" />
        </div>
      </RootContainer>
    );
  }

  if (!job) {
    return (
      <RootContainer>
        <div className="flex flex-col items-center justify-center py-40 gap-4">
          <div className="text-2xl font-bold text-gray-400">Job not found</div>
          <button onClick={() => navigate("/job-applications")} className="text-[#2196F3] font-bold flex items-center gap-2">
            <ChevronLeft size={20} /> Back to Jobs
          </button>
        </div>
      </RootContainer>
    );
  }

  return (
    <RootContainer>
      {/* Breadcrumbs */}
      <div className="flex items-center gap-6 mb-8">
        <button
          onClick={() => navigate("/job-applications")}
          className="h-11 px-5 bg-white border border-gray-100 rounded-xl flex items-center gap-2 text-base font-bold text-[#001C34] hover:bg-gray-50 transition-all shadow-sm"
        >
          <ChevronLeft size={20} strokeWidth={3} />
          Back
        </button>
        <div className="flex items-center gap-3 text-lg font-medium text-[#374758]">
          <span className="cursor-pointer hover:text-[#001C34]" onClick={() => navigate("/job-applications")}>Job Application</span>
          <ChevronRight size={20} className="text-gray-300" />
          <span className={`cursor-pointer ${!selectedCandidate ? "text-[#2196F3] font-bold" : "hover:text-[#001C34]"}`} onClick={() => setSelectedCandidate(null)}>{job.title}</span>
          {selectedCandidate && (
            <>
              <ChevronRight size={20} className="text-gray-300" />
              <span className="text-[#2196F3] font-bold">{selectedCandidate.name}</span>
            </>
          )}
        </div>
      </div>

      {/* HEADER CARD */}
      <div className="bg-white rounded-[40px] p-10 border border-gray-100 shadow-sm mb-8">
        <div className="flex justify-between items-start mb-8">
          <div>
            <div className="flex items-center gap-4 mb-2">
              <h1 className="text-[32px] font-bold text-[#001C34] leading-tight">{job.title}</h1>
              <span className={`px-5 py-1 rounded-full text-base font-bold border ${JOB_STATUS_STYLES[job.status] || JOB_STATUS_STYLES.Draft}`}>
                {job.status}
              </span>
            </div>
            <p className="text-[14px] text-[#344256] font-medium max-w-2xl">
              {job.description}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-[#4CAF50] bg-[#E9FFEA] px-8 py-3 rounded-full font-bold h-12 shadow-sm border border-[#4CAF50]/10">
              <Briefcase size={18} />
              <span className="text-[14px]">Regular: {job.jobCode}</span>
            </div>
            <Dropdown
              classNames={{
                content: "p-0 bg-white rounded-[32px] border border-gray-100 shadow-2xl min-w-[240px]",
              }}
            >
              <DropdownTrigger>
                <button className="text-[#6B7280] hover:text-[#001C34] transition-colors outline-none px-2">
                  <span className="text-xl font-bold">•••</span>
                </button>
              </DropdownTrigger>
              <DropdownMenu
                aria-label="Job Detail Actions"
                className="p-4"
                onAction={handleJobAction}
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
              </DropdownMenu>
            </Dropdown>
          </div>
        </div>

        {/* Metrics Row */}
        <div className="flex items-center justify-between mb-4 border-t border-gray-100 py-8 px-2">
          <MetricItem label="Total Applied" value={job.applied ?? 0} />
          <MetricItem label="Total Review" value={job.review ?? 0} />
          <MetricItem label="Total Interview" value={job.interview ?? 0} />
          <MetricItem label="Total Rejected" value={job.rejected ?? 0} last />
        </div>

        {/* Pills */}
        <div className="flex flex-wrap items-center gap-3 pt-6 border-t border-gray-100">
          <Pill icon={<MapPin size={16} />} text={job.location || "N/A"} color="bg-[#EBF5FF] text-[#2196F3] border-[#2196F3]/10" />
          <Pill icon={<Clock size={16} />} text={job.type || "N/A"} color="bg-[#F3F4F6] text-[#374151] border-gray-200" />
          <Pill icon={<DollarSign size={16} />} text={job.salaryType || "N/A"} color="bg-[#FFF7ED] text-[#EA580C] border-[#EA580C]/10" />
          {job.postedAt && <Pill icon={<Calendar size={16} />} text={`Posted: ${new Date(job.postedAt).toLocaleDateString("en-GB")}`} color="bg-[#EBF5FF] text-[#2196F3] border-[#2196F3]/10" />}
        </div>
      </div>

      {selectedCandidate ? (
        <CandidateDetails
          candidate={selectedCandidate}
          onBack={() => setSelectedCandidate(null)}
          job={job}
          onCandidateStatusChange={(nextStatus) => {
            setSelectedCandidate(prev => (prev ? { ...prev, status: nextStatus } : prev));
          }}
        />
      ) : (
        <>
          {/* Tabs */}
          <div className="flex gap-2 mb-8 border p-2 border-gray-100 rounded-full bg-white w-fit shadow-sm">
            {TABS.map((tab) => (
              <button
                key={tab.value}
                onClick={() => setActiveTab(tab.value)}
                className={`px-6 py-3 rounded-full font-[400] text-[#001A24] text-[12px] transition-all ${activeTab === tab.value
                  ? "bg-[#D9DDDE] border border-[#B0B8BB]"
                  : "text-[#6B7280] hover:bg-gray-50"
                  }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Content */}
          {activeTab === "overview" ? (
            <JobOverview job={job} />
          ) : (
            <CandidatesManagement jobCode={id} activeTab={activeTab} onSelectCandidate={setSelectedCandidate} />
          )}
        </>
      )}
      <PostJobModal isOpen={editOpen} onClose={() => setEditOpen(false)} editJob={job} />
    </RootContainer>
  );
}

function MetricItem({ label, value, last }) {
  return (
    <div className={`px-2 flex-1 ${!last ? "border-r border-gray-100" : ""}`}>
      <p className="text-[32px] font-bold text-[#001C34] leading-none mb-3">{value}</p>
      <p className="text-[14px] text-[#6B7280] font-medium">{label}</p>
    </div>
  );
}

function Pill({ icon, text, color }) {
  return (
    <div className={`flex items-center gap-2 px-6 py-2 rounded-full text-[14px] font-bold border ${color}`}>
      {icon}
      {text}
    </div>
  );
}

function JobOverview({ job }) {
  return (
    <Container className="bg-white rounded-[40px] border border-gray-100 shadow-sm p-12">
      <div className="space-y-12">
        <section>
          <h3 className="text-[16px] font-bold text-[#344256] mb-6 underline underline-offset-8 decoration-1 decoration-[#344256]">Job Description:</h3>
          <p className="text-[14px] text-[#344256] leading-relaxed font-medium whitespace-pre-line">
            {job.jobDescription || job.description || "No description available."}
          </p>
        </section>

        {job.responsibilities?.length > 0 && (
          <section>
            <h3 className="text-[16px] font-bold text-[#344256] mb-6">Responsibilities:</h3>
            <ul className="list-disc pl-6 space-y-4 text-[14px] text-[#344256] font-medium">
              {job.responsibilities.map((item, i) => <li key={i}>{item}</li>)}
            </ul>
          </section>
        )}

        {job.requiredQualifications?.length > 0 && (
          <section>
            <h3 className="text-[16px] font-bold text-[#344256] mb-6">Required Qualifications:</h3>
            <ul className="list-disc pl-6 space-y-4 text-[14px] text-[#344256] font-medium">
              {job.requiredQualifications.map((item, i) => <li key={i}>{item}</li>)}
            </ul>
          </section>
        )}

        {job.preferredQualifications?.length > 0 && (
          <section>
            <h3 className="text-[16px] font-bold text-[#344256] mb-6">Preferred Qualifications:</h3>
            <ul className="list-disc pl-6 space-y-4 text-[14px] text-[#344256] font-medium">
              {job.preferredQualifications.map((item, i) => <li key={i}>{item}</li>)}
            </ul>
          </section>
        )}
      </div>
    </Container>
  );
}

function CandidatesManagement({ jobCode, activeTab, onSelectCandidate }) {
  const [search, setSearch] = useState("");
  const [updateAppStatus] = useUpdateJobApplicationStatusMutation();
  const statusFilter = activeTab === "interviewing" ? "Shortlisted" : activeTab === "rejected" ? "Rejected" : undefined;
  const queryArgs = { jobCode, ...(search && { search }), ...(statusFilter && { status: statusFilter }) };
  const { data, isLoading } = useGetJobApplicationsByJobCodeQuery(queryArgs);
  const candidates = data?.data?.items || [];

  const handleCandidateAction = (cand, key) => {
    const statusMap = { shortlist: "Shortlisted", reject: "Rejected", approve: "Approved" };
    if (statusMap[key]) callApi(updateAppStatus, { id: cand._id, status: statusMap[key] }, { success: "Candidate status updated", serverError: true });
    if (key === "view") onSelectCandidate(cand);
  };

  return (
    <Container className="bg-white rounded-[40px] border border-gray-100 shadow-sm p-10 overflow-hidden">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <h2 className="text-3xl font-bold text-[#001C34]">Applications</h2>
        <div className="relative w-full md:w-[400px]">
          <input
            type="text"
            placeholder="Search candidates"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-12 pl-6 pr-12 bg-white border border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-[#001C34]/5 focus:border-[#001C34] transition-all text-sm font-medium placeholder:text-gray-300"
          />
          <Search className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
        </div>
      </div>

      <div className="overflow-x-auto scrollbar-hide -mx-10 px-10">
        <div className="min-w-[1050px]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F3F6F9] text-[#001C34] font-bold text-[14px]">
                <th className="px-6 py-5 first:rounded-l-2xl">Candidate Name</th>
                <th className="px-6 py-5">Phone Number</th>
                <th className="px-6 py-5">Residential Address</th>
                <th className="px-6 py-5">Status</th>
                <th className="px-6 py-5">Applied Date & Time</th>
                <th className="px-6 py-5 last:rounded-r-2xl text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {isLoading ? (
                [1, 2, 3].map(i => (
                  <tr key={i}><td colSpan={6} className="py-6"><div className="h-12 bg-gray-100 rounded-xl animate-pulse" /></td></tr>
                ))
              ) : candidates.length > 0 ? (
                candidates.map((cand) => (
                  <tr key={cand._id} className="hover:bg-gray-50/50 transition-colors cursor-pointer group" onClick={() => onSelectCandidate(cand)}>
                    <td className="px-6 py-6 font-medium">
                      <div className="font-bold text-[#001C34] text-[14px] mb-1">{cand.name}</div>
                      <div className="text-[12px] text-[#6B7280]">{cand.email}</div>
                    </td>
                    <td className="px-6 py-6 text-[14px] text-[#374758] font-bold">{cand.phone}</td>
                    <td className="px-6 py-6 text-[14px] text-[#374758] font-medium max-w-[250px] truncate">
                      {[cand.residentialAddress, cand.city, cand.state, cand.country].filter(Boolean).join(", ")}
                    </td>
                    <td className="px-6 py-6">
                      <StatusBadge status={cand.status} />
                    </td>
                    <td className="px-6 py-6 text-[14px] text-[#374758] font-medium">
                      {cand.appliedAt ? new Date(cand.appliedAt).toLocaleString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false }).replace(",", "") : "N/A"}
                    </td>
                    <td className="px-6 py-6">
                      <div className="flex items-center justify-center gap-4">
                        <button
                          className="p-1 hover:bg-gray-100 rounded-full transition-colors"
                          onClick={(e) => { e.stopPropagation(); onSelectCandidate(cand); }}
                        >
                          <Eye size={20} className="text-[#409EDB]" />
                        </button>
                        <Dropdown
                          classNames={{
                            content: "p-0 bg-white rounded-[32px] border border-gray-100 shadow-2xl min-w-[240px]",
                          }}
                        >
                          <DropdownTrigger>
                            <button className="text-[#6B7280] hover:text-[#001C34] transition-colors outline-none px-2" onClick={(e) => e.stopPropagation()}>
                              <span className="text-xl font-bold">•••</span>
                            </button>
                          </DropdownTrigger>
                          <DropdownMenu
                            aria-label="Candidate Actions"
                            className="p-4"
                            onAction={(key) => handleCandidateAction(cand, key)}
                            itemClasses={{
                              base: "rounded-xl py-3 px-4 data-[hover=true]:bg-[#F3F6F9] transition-all",
                              title: "text-[16px] font-medium text-[#374758]",
                            }}
                          >
                            <DropdownItem key="header" isReadOnly className="data-[hover=true]:bg-transparent pb-1">
                              <p className="text-[16px] text-[#6B7280] font-medium">Action</p>
                            </DropdownItem>
                            <DropdownItem key="divider-1" isReadOnly className="p-0 data-[hover=true]:bg-transparent">
                              <div className="border-t border-dashed border-gray-200 my-1" />
                            </DropdownItem>
                            <DropdownItem key="shortlist" startContent={<CheckCheck size={20} strokeWidth={2.5} className="text-[#374758]" />}>
                              Shortlist Candidate
                            </DropdownItem>
                            <DropdownItem key="reject" startContent={<XCircle size={20} strokeWidth={2.5} className="text-[#D31308]" />}>
                              Reject Candidate
                            </DropdownItem>
                            <DropdownItem key="approve" startContent={<Crown size={20} strokeWidth={2.5} className="text-[#4CAF50]" />}>
                              Approved Candidate
                            </DropdownItem>
                            <DropdownItem key="divider-2" isReadOnly className="p-0 data-[hover=true]:bg-transparent">
                              <div className="border-t border-dashed border-gray-200 my-1" />
                            </DropdownItem>
                            <DropdownItem key="view" startContent={<Eye size={20} strokeWidth={3} className="text-[#409EDB]" />}>
                              View Candidate Profile
                            </DropdownItem>
                          </DropdownMenu>
                        </Dropdown>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan={6} className="text-center py-16 text-gray-400 font-bold">No candidates found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Container>
  );
}

function StatusBadge({ status }) {
  const configs = {
    Shortlisted: {
      color: "bg-[#2196F3]/10 text-[#2196F3] border-[#2196F3]/20",
      icon: <CheckCheck size={14} strokeWidth={2.5} />
    },
    New: {
      color: "bg-[#FFF4E5] text-[#FFA928] border-[#FFA928]/20",
      icon: <Star size={14} strokeWidth={2.5} />
    },
    Rejected: {
      color: "bg-[#D31308]/10 text-[#D31308] border-[#D31308]/20",
      icon: <X size={14} strokeWidth={3} />
    },
    Approved: {
      color: "bg-[#E6F4EA] text-[#4CAF50] border-[#4CAF50]/20",
      icon: <Check size={14} strokeWidth={3} />
    }
  };

  const config = configs[status] || configs.New;

  return (
    <span className={`px-4 py-1.5 rounded-full text-[12px] font-bold border flex items-center gap-2 w-fit ${config.color}`}>
      {config.icon}
      {status}
    </span>
  );
}
