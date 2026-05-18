import { useLocation, useParams, useNavigate } from "react-router";
import { Check, X, Calendar, Clock4, Copy, ChevronLeft, ChevronRight, FileText, Trash2 } from "lucide-react";
import { RootContainer, Button } from "@ui/components";
import { useState } from "react";
import ActionModal from "./ActionModal";
import { getAssetUrl } from "@ui/utils";
import { useGetPartnerApplicationDetailsQuery } from "@ui/api";
import { useUpdateRTKCache } from "@ui/hooks";
import { useAction } from "../fn/useAction";

const ACTION_TO_STATUS = {
  approve: "approved",
  deny: "denied",
  modify: "modification",
};

export default function PartnerApplicationDetails() {
  const { id } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();
  const queryArgs = state?.queryArgs || null;

  const [modalType, setModalType] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const { data, isLoading: loading } = useGetPartnerApplicationDetailsQuery({ id });
  const application = data?.data || {};
  const { updateCache } = useUpdateRTKCache();
  const { action } = useAction();

  if (loading) {
    return (
      <RootContainer>
        <div className="flex flex-col gap-8 py-10">
          <div className="bg-white rounded-[40px] border border-gray-100 h-80 animate-pulse" />
          <div className="bg-white rounded-[40px] border border-gray-100 h-60 animate-pulse" />
        </div>
      </RootContainer>
    );
  }

  if (!application?.status) {
    return (
      <RootContainer>
        <div className="flex flex-col items-center justify-center py-40 gap-4">
          <div className="text-2xl font-bold text-gray-400">Application not found</div>
          <button onClick={() => navigate("/partner-applications")} className="text-[#2196F3] font-bold flex items-center gap-2">
            <ChevronLeft size={20} /> Back to Applications
          </button>
        </div>
      </RootContainer>
    );
  }

  const statusStyles = {
    approved: "bg-[#4CAF50]/10 text-[#4CAF50] border-[#4CAF50]/20",
    pending: "bg-[#FFA928]/10 text-[#FFA928] border-[#FFA928]/20",
    modification: "bg-[#2196F3]/10 text-[#2196F3] border-[#2196F3]/20",
    denied: "bg-[#D31308]/10 text-[#D31308] border-[#D31308]/20",
  };
  const submittedAt = application.createdAt ? new Date(application.createdAt) : null;
  const hasSubmittedAt = submittedAt && !Number.isNaN(submittedAt.getTime());
  const websiteHref = application.company?.website
    ? application.company.website.startsWith("http")
      ? application.company.website
      : `https://${application.company.website}`
    : null;
  const canApproveOrDeny = application.status === "pending";
  const canModify = application.status === "pending" || application.status === "approved";

  const handleConfirm = async modificationMessage => {
    setActionLoading(true);
    const actionMap = { approve: "approve", deny: "deny", modify: "requestModification", delete: "delete" };
    const fallbackStatus = ACTION_TO_STATUS[modalType];
    const body = { id, ...(modificationMessage && { message: modificationMessage }) };
    await action(actionMap[modalType], body, data => {
      if (modalType === "delete") {
        if (queryArgs) updateCache("listPartnerApplications", queryArgs, { remove: id });
        navigate("/partner-applications");
        return;
      }

      if (data || fallbackStatus) {
        updateCache("getPartnerApplicationDetails", { id }, draft => {
          if (draft?.data) draft.data.status = data?.status || fallbackStatus;
        });
        if (queryArgs) updateCache("listPartnerApplications", queryArgs, { update: { _id: id, status: data?.status || fallbackStatus } });
      }
    });
    setActionLoading(false);
    setModalType(null);
  };

  return (
    <RootContainer>
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 mb-8">
        <button
          onClick={() => navigate("/partner-applications")}
          className="h-11 px-5 bg-white border border-gray-100 rounded-xl flex items-center gap-2 text-base font-bold text-[#001C34] hover:bg-gray-50 transition-all shadow-sm w-fit"
        >
          <ChevronLeft size={20} strokeWidth={3} />
          Back
        </button>
        <div className="flex flex-wrap items-center gap-3 text-lg font-medium text-[#374758]">
          <span className="cursor-pointer hover:text-[#001C34]" onClick={() => navigate("/partner-applications")}>
            Partner Application
          </span>
          <ChevronRight size={20} className="text-gray-300" />
          <span className="text-[#2196F3] font-bold">{application.company?.name}</span>
        </div>
      </div>

      <div className="bg-white rounded-[40px] p-6 sm:p-10 border border-gray-100 shadow-sm mb-8 relative">
        <div className="flex flex-col xl:flex-row xl:items-start justify-between gap-8 mb-12">
          <div className="flex flex-col md:flex-row items-center md:items-start gap-6 md:gap-10">
            <div className="size-[120px] rounded-[32px] overflow-hidden border border-gray-100 bg-[#F9FAFB] flex items-center justify-center shrink-0 shadow-sm">
              {application.company?.logoUrl ? (
                <img src={getAssetUrl(application.company?.logoUrl)} alt={application.company?.name} className="w-full h-full object-cover" />
              ) : (
                <div className="flex items-center justify-center w-full h-full bg-[#EBF5FF]">
                  <span className="text-4xl font-bold text-[#2196F3]">{application.company?.name?.charAt(0)}</span>
                </div>
              )}
            </div>
            <div className="pt-2 text-center md:text-left">
              <h1 className="text-3xl sm:text-[32px] font-bold text-[#111827] mb-2 leading-tight">{application.company?.name}</h1>
              <div className="flex flex-col sm:flex-row items-center gap-4 mb-6">
                {websiteHref ? (
                  <a href={websiteHref} target="_blank" rel="noreferrer" className="text-[20px] text-[#4B5563] font-medium hover:text-[#2196F3] transition-colors">
                    {application.company?.website}
                  </a>
                ) : null}
                <span className={`px-5 py-1 rounded-full text-base font-bold border ${statusStyles[application.status]}`}>
                  {application.status.charAt(0).toUpperCase() + application.status.slice(1)}
                </span>
              </div>

              <div className="flex flex-wrap justify-center md:justify-start gap-y-4 gap-x-10 text-[16px] font-medium text-[#344256]">
                <div className="flex items-center gap-2">
                  <span className="text-[#374758]">Date Submitted:</span>
                  <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 text-[#001C34]">
                    <Calendar size={18} className="text-gray-400" />
                    <span>{hasSubmittedAt ? submittedAt.toLocaleDateString("en-GB") : "N/A"}</span>
                    <Clock4 size={18} className="text-gray-400 ml-2" />
                    <span>{hasSubmittedAt ? submittedAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "N/A"}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[#374758]">Form ID:</span>
                  <span className="text-[#2196F3] font-bold flex items-center gap-2 cursor-pointer active:opacity-50" onClick={() => navigator.clipboard.writeText(application.applicationNumber)}>
                    {application.applicationNumber}
                    <Copy size={18} strokeWidth={2.5} />
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row xl:flex-col gap-4">
            <Button
              disabled={!canApproveOrDeny}
              onPress={() => setModalType("approve")}
              className="bg-[#4CAF50] text-white font-bold h-12 rounded-full text-xl gap-3 flex-1 xl:flex-none disabled:opacity-50"
              startContent={
                <div className="size-6 flex items-center justify-center">
                  <Check size={18} strokeWidth={4} />
                </div>
              }
            >
              Approve
            </Button>
            <Button
              disabled={!canApproveOrDeny}
              onPress={() => setModalType("deny")}
              className="bg-[#D31308] text-white font-bold h-14 rounded-full text-xl gap-3 flex-1 xl:flex-none disabled:opacity-50"
              startContent={
                <div className="size-6 flex items-center justify-center">
                  <X size={18} strokeWidth={4} />
                </div>
              }
            >
              Denied
            </Button>
            <Button
              disabled={!canModify}
              onPress={() => setModalType("modify")}
              variant="bordered"
              className="border-[#2196F3] text-[#2196F3] font-bold h-14 rounded-full text-xl gap-3 flex-1 xl:flex-none disabled:opacity-50"
              startContent={<FileText size={22} />}
            >
              Modify
            </Button>
            <Button
              onPress={() => setModalType("delete")}
              variant="bordered"
              className="border-[#D31308] text-[#D31308] font-bold h-14 rounded-full text-xl gap-3 flex-1 xl:flex-none"
              startContent={<Trash2 size={22} />}
            >
              Deletion
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-20 gap-y-12">
          <div>
            <h3 className="text-[20px] font-bold text-[#001C34] mb-6">Company Information</h3>
            <div className="space-y-4">
              <DetailRow label="EIN" value={application.company?.ein} />
              <DetailRow label="Phone" value={application.company?.phone} />
              <DetailRow label="Business Address" value={application.company?.address} />
              <DetailRow label="Country" value={application.company?.country} />
            </div>
          </div>
          <div>
            <h3 className="text-[20px] font-bold text-[#001C34] mb-6">Owner / Manager Information</h3>
            <div className="space-y-4">
              <DetailRow label="Full Name" value={application.owner?.fullName} />
              <DetailRow label="Phone Number" value={application.owner?.phone} />
              <DetailRow label="Email Address" value={application.owner?.email} />
            </div>
          </div>
        </div>

        <ActionModal isOpen={modalType !== null} onClose={() => setModalType(null)} type={modalType} loading={actionLoading} onConfirm={handleConfirm} />
      </div>

      <div className="bg-white rounded-[40px] border border-gray-100 shadow-sm p-6 sm:p-12">
        <h2 className="text-[24px] font-bold text-[#00010E] mb-10">Other Information</h2>

        <div className="border border-gray-100 rounded-[32px] p-6 sm:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-20 gap-y-16 mb-16">
            <div>
              <h3 className="text-2xl font-bold text-[#001C34] mb-8">Service Details</h3>
              <div className="space-y-6">
                <DetailRow label="Service Type" value={application.service?.serviceType} vertical />
                <DetailRow label="Areas / Airports Covered" value={application.service?.areasCovered} vertical />
                <DetailRow label="Fleet Description" value={application.service?.fleetDescription} vertical />
                <DetailRow label="Number of Available Drivers" value={application.service?.numberOfDrivers} />
              </div>
            </div>

            <div>
              <h3 className="text-2xl font-bold text-[#001C34] mb-8">Additional Information</h3>
              <div className="space-y-6">
                <DetailRow
                  label="Years in Operation"
                  value={
                    application.additional?.yearsInOperation === undefined || application.additional?.yearsInOperation === null
                      ? "N/A"
                      : `${application.additional.yearsInOperation} Years`
                  }
                />
                <DetailRow label="Preferred Method of Communication" value={application.additional?.preferredCommunication} />
                <DetailRow label="Noted / Special Requirements" value={application.additional?.notes} vertical />
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-2xl font-bold text-[#001C34] mb-6">Company Descriptions</h3>
            <p className="text-[#344256] font-[400] text-[14px] max-w-5xl">{application.company?.description}</p>
          </div>
        </div>
      </div>
    </RootContainer>
  );
}

function DetailRow({ label, value, vertical }) {
  if (vertical) {
    return (
      <div className="flex flex-col gap-2">
        <p className="text-[#344256] font-medium text-[16px] leading-tight">
          {label}: <span className="text-[#001C34] font-bold ml-1">{value || "N/A"}</span>
        </p>
      </div>
    );
  }
  return (
    <div className="flex flex-col sm:flex-row sm:items-center text-[16px] gap-1 sm:gap-2">
      <p className="text-[#344256] font-medium min-w-[140px]">{label}:</p>
      <p className="text-[#001C34] font-bold">{value || "N/A"}</p>
    </div>
  );
}
