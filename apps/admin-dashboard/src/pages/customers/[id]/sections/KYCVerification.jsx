import { CheckCircle, XCircle } from "lucide-react";
import dayjs from "@ui/lib/dayjs";
import { DATE_FORMATS } from "@config";

export function KYCVerification({ customer, kyc, isLoading = false }) {
  const verified = String(kyc?.status || "").toUpperCase() === "VERIFIED" || Boolean(customer?.verified);
  const verificationDate = kyc?.verifiedAt || customer?.verification?.verifiedAt || customer?.updatedAt || null;

  return (
    <div className="bg-white rounded-[32px] border border-gray-100 shadow-sm p-10 flex flex-col gap-8">
      <h3 className="text-[24px] font-bold text-[#111827]">KYC & Document Verification</h3>

      <div className="border border-gray-100 rounded-[24px] p-8 grid grid-cols-1 md:grid-cols-3 gap-y-10 gap-x-12">
        <div className="flex flex-col gap-2">
          <span className="text-[14px] text-[#6B7280]">Document Type</span>
          <span className="text-[15px] font-bold text-[#111827]">{isLoading ? "Loading..." : kyc?.documentType || "Government ID"}</span>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-[14px] text-[#6B7280]">Passport Number:</span>
          <span className="text-[15px] font-bold text-[#111827]">{isLoading ? "Loading..." : kyc?.passportNumber || "-"}</span>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-[14px] text-[#6B7280]">Verification Date:</span>
          <span className="text-[15px] font-bold text-[#111827]">{verificationDate ? dayjs(verificationDate).format(DATE_FORMATS.GLOBAL) : "-"}</span>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-[14px] text-[#6B7280]">Notes:</span>
          <span className="text-[15px] font-bold text-[#111827]">{isLoading ? "Loading..." : kyc?.notes || (verified ? "Identity verified" : "Verification pending")}</span>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-[14px] text-[#6B7280]">Document Number:</span>
          <span className="text-[15px] font-bold text-[#111827]">{isLoading ? "Loading..." : kyc?.documentNumber || customer?._id || "-"}</span>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-[14px] text-[#6B7280]">Verification Status:</span>
          <div className={`flex items-center gap-2 px-4 py-2 rounded-full w-fit border ${verified ? "bg-green-50 border-green-100" : "bg-red-50 border-red-100"}`}>
            <span className={`text-[13px] font-bold ${verified ? "text-green-600" : "text-red-600"}`}>{verified ? "Verified" : "Unverified"}</span>
            <div className={`flex items-center justify-center rounded-full w-4 h-4 ${verified ? "bg-green-600" : "bg-red-600"}`}>
              {verified ? <CheckCircle size={10} className="text-white" /> : <XCircle size={10} className="text-white" />}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
