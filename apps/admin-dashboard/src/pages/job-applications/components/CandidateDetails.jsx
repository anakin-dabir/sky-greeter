import { Check, Info, FileText, Download, CheckCircle2, XCircle, ExternalLink } from "lucide-react";
import { Container } from "@ui/components";
import { useUpdateJobApplicationStatusMutation } from "@ui/api";
import { callApi, getAssetUrl } from "@ui/utils";

const STATUS_CONFIGS = {
  New: {
    label: "Needs Review",
    icon: <Info size={14} strokeWidth={3} />,
    className: "bg-[#2196F3]/10 text-[#2196F3] border-[#2196F3]/20",
  },
  Shortlisted: {
    label: "Shortlisted",
    icon: <Check size={14} strokeWidth={3} />,
    className: "bg-[#FFA928]/10 text-[#FFA928] border-[#FFA928]/20",
  },
  Approved: {
    label: "Approved",
    icon: <CheckCircle2 size={14} strokeWidth={3} />,
    className: "bg-[#4CAF50]/10 text-[#4CAF50] border-[#4CAF50]/20",
  },
  Rejected: {
    label: "Rejected",
    icon: <XCircle size={14} strokeWidth={3} />,
    className: "bg-[#D31308]/10 text-[#D31308] border-[#D31308]/20",
  },
};

const ACTIONS = [
  { key: "approve", label: "Approve", icon: <CheckCircle2 size={18} />, color: "text-[#4CAF50] border-[#4CAF50]/30 bg-white hover:bg-[#4CAF50]/5" },
  { key: "shortlist", label: "Shortlisted", icon: <Check size={18} strokeWidth={3} />, color: "text-[#FFA928] bg-[#FFA928]/10 border-[#FFA928]/30 hover:bg-[#FFA928]/20" },
  { key: "reject", label: "Reject", icon: <XCircle size={18} />, color: "text-[#D31308] border-[#D31308]/30 bg-white hover:bg-[#D31308]/5" },
  { key: "needsReview", label: "Needs Review", icon: <Info size={18} />, color: "text-[#2196F3] border-[#2196F3]/30 bg-white hover:bg-[#2196F3]/5" },
];

const ACTION_TO_STATUS = {
  approve: "Approved",
  shortlist: "Shortlisted",
  reject: "Rejected",
  needsReview: "New",
};

export default function CandidateDetails({ candidate, onCandidateStatusChange }) {
  const [updateAppStatus, { isLoading }] = useUpdateJobApplicationStatusMutation();
  const status = candidate?.status || "New";
  const statusConfig = STATUS_CONFIGS[status] || STATUS_CONFIGS.New;

  const proofLinks = Array.isArray(candidate?.proofOfWork) ? candidate.proofOfWork.filter(Boolean) : [];
  const workExperience = Array.isArray(candidate?.workExperience) ? candidate.workExperience : [];

  const resumeUrl = candidate?.resumeUrl ? getAssetUrl(candidate.resumeUrl) : null;
  const photoUrl = candidate?.professionalPhotoUrl ? getAssetUrl(candidate.professionalPhotoUrl) : null;

  const fullAddress = [candidate?.residentialAddress, candidate?.city, candidate?.state, candidate?.country].filter(Boolean).join(", ");
  const languages = Array.isArray(candidate?.languagesSpoken) && candidate.languagesSpoken.length > 0 ? candidate.languagesSpoken.join(", ") : "N/A";

  const handleAction = async actionKey => {
    const nextStatus = ACTION_TO_STATUS[actionKey];
    if (!candidate?._id || !nextStatus || nextStatus === status) return;

    const updated = await callApi(updateAppStatus, { id: candidate._id, status: nextStatus }, { success: "Candidate status updated", serverError: true });
    if (updated) onCandidateStatusChange?.(nextStatus);
  };

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col lg:flex-row items-center justify-between gap-6 bg-white border border-gray-100 rounded-[40px] p-6 sm:p-10 shadow-sm">
        <div className="flex items-center gap-4">
          <h2 className="text-[24px] font-bold text-[#001C34]">Candidate Information</h2>
          <span className={`px-5 py-1.5 rounded-full text-[13px] font-bold border flex items-center gap-2 ${statusConfig.className}`}>
            {statusConfig.icon} {statusConfig.label}
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          {ACTIONS.map(action => (
            <ActionButton
              key={action.key}
              icon={action.icon}
              label={action.label}
              color={action.color}
              disabled={isLoading || ACTION_TO_STATUS[action.key] === status}
              onClick={() => handleAction(action.key)}
            />
          ))}
        </div>
      </div>

      <Container className="bg-white rounded-[40px] border border-gray-100 shadow-sm p-8 sm:p-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-20 gap-y-16 mb-20 border-b border-gray-100 pb-20">
          <div>
            <h3 className="text-[20px] font-bold text-[#001C34] mb-10">Personal Information</h3>
            <div className="space-y-6">
              <DetailRow label="Full Name" value={candidate?.name} />
              <DetailRow label="Email" value={candidate?.email} />
              <DetailRow label="Phone Number" value={candidate?.phone} />
              <DetailRow label="Residential Address" value={fullAddress} />
              <DetailRow label="State" value={candidate?.state} />
              <DetailRow label="Country" value={candidate?.country} />
            </div>
          </div>
          <div>
            <h3 className="text-[20px] font-bold text-[#001C34] mb-10">Professional Information</h3>
            <div className="space-y-6">
              <DetailRow label="Languages Spoken" value={languages} />
              <DetailRow label="Availability" value={candidate?.availability} />
              <div className="pt-2">
                <p className="text-[#344256] font-medium text-[16px] mb-3">Proof of Eligibility to Work:</p>
                {proofLinks.length > 0 ? (
                  <div className="space-y-2">
                    {proofLinks.map((link, idx) => (
                      <a key={`${link}-${idx}`} href={link} target="_blank" rel="noreferrer" className="text-[16px] text-[#2196F3] font-bold underline decoration-2 underline-offset-4 flex items-center gap-2">
                        <ExternalLink size={14} />
                        {link}
                      </a>
                    ))}
                  </div>
                ) : (
                  <p className="text-[#001C34] font-bold">N/A</p>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="pb-20 border-b border-gray-100 mb-20">
          <h3 className="text-[20px] font-bold text-[#001C34] mb-10">Work Experience</h3>
          {workExperience.length > 0 ? (
            <div className="space-y-10">
              {workExperience.map((item, idx) => (
                <div key={`${item?.company || "work"}-${idx}`} className="text-[16px] text-[#344256] font-medium leading-relaxed">
                  <p className="mb-1 font-bold text-[#001C34] text-[18px]">{item?.title || "N/A"}</p>
                  <p className="mb-1 font-bold">{item?.company || "N/A"}</p>
                  <p className="mb-4 text-gray-500 font-medium">{item?.duration || "N/A"}</p>
                  {Array.isArray(item?.details) && item.details.length > 0 ? (
                    <ul className="list-disc pl-6 space-y-2">
                      {item.details.map((line, lineIdx) => (
                        <li key={`${line}-${lineIdx}`}>{line}</li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-[#344256] font-medium">No work experience provided.</p>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-20 gap-y-16">
          <div>
            <h3 className="text-[20px] font-bold text-[#001C34] mb-10">Uploaded Documents</h3>
            <p className="text-[#344256] font-medium text-[16px] mb-5">Resume / CV:</p>
            <div className="flex items-center justify-between p-6 bg-[#F3F6F8] rounded-[32px] border border-gray-100 max-w-lg shadow-sm">
              <div className="flex items-center gap-5">
                <div className="size-16 bg-white rounded-2xl flex items-center justify-center text-[#D31308] shadow-sm">
                  <FileText size={32} />
                </div>
                <div>
                  <p className="font-bold text-[#001C34] text-[16px]">{resumeUrl ? "Resume Uploaded" : "No Resume"}</p>
                  <p className="text-[13px] text-[#6B7280] font-medium">{resumeUrl ? "Document available" : "N/A"}</p>
                </div>
              </div>
              {resumeUrl ? (
                <a href={resumeUrl} target="_blank" rel="noreferrer" className="text-[#6B7280] hover:text-[#001C34] transition-all p-3 bg-white rounded-full shadow-sm hover:shadow-md">
                  <Download size={22} />
                </a>
              ) : null}
            </div>
          </div>
          <div className="flex flex-col">
            <div className="h-[30px] mb-10" />
            <p className="text-[#344256] font-medium text-[16px] mb-5">Professional Photo:</p>
            <div className="size-[120px] rounded-full overflow-hidden border-[6px] border-white shadow-2xl bg-gray-100 ring-1 ring-gray-100">
              {photoUrl ? <img src={photoUrl} className="w-full h-full object-cover" alt={candidate?.name || "Profile"} /> : null}
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}

function ActionButton({ icon, label, color, onClick, disabled = false }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`flex items-center gap-2 px-6 py-3 rounded-full border text-[14px] font-bold transition-all hover:shadow-md active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed ${color}`}
    >
      {icon}
      {label}
    </button>
  );
}

function DetailRow({ label, value }) {
  return (
    <div className="flex items-start text-[16px] gap-2">
      <p className="text-[#4B5563] font-medium min-w-[180px]">{label}:</p>
      <p className="text-[#001C34] font-bold flex-1">{value || "N/A"}</p>
    </div>
  );
}
