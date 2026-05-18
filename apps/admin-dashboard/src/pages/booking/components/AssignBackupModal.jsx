import { Modal, Row } from "@ui/components";
import { useGetConciergesQuery, useUpdateBookingMutation } from "@ui/api";
import { usePaginate } from "@ui/hooks";
import { callApi, getFullName } from "@ui/utils";
import { useState, useEffect } from "react";

export const AssignBackupModal = ({ isOpen, onOpenChange, booking }) => {
  const [primaryConcierge, setPrimaryConcierge] = useState(booking?.concierge?._id || "");
  const [backupConcierge, setBackupConcierge] = useState(booking?.backupConcierge?._id || "");
  const [purpose, setPurpose] = useState("");
  const [updateBooking] = useUpdateBookingMutation();
  const { data: conciergeResponse, isLoading } = useGetConciergesQuery({ page: 1, limit: 200 }, { skip: !isOpen });
  const { data: conciergeUsers = [] } = usePaginate({ data: conciergeResponse, isLoading });

  useEffect(() => {
    setPrimaryConcierge(booking?.concierge?._id || "");
    setBackupConcierge(booking?.backupConcierge?._id || "");
    setPurpose(booking?.backupConciergeReason || "");
  }, [booking]);

  const handleAssign = async () => {
    if (!booking?._id || !backupConcierge) return;

    await callApi(
      updateBooking,
      {
        bookingId: booking._id,
        backupConcierge,
        backupConciergeReason: purpose?.trim() || undefined,
      },
      {
        success: "Backup concierge assigned successfully",
        error: "Failed to assign backup concierge",
      },
      () => onOpenChange()
    );
  };

  const conciergeOptions = conciergeUsers.map(item => ({
    id: item._id,
    label: getFullName(item),
  }));

  const customButtons = (
    <div className="flex items-center gap-4 ml-auto pt-2">
      <button
        onClick={() => onOpenChange()}
        className="px-8 py-2.5 rounded-full border border-gray-200 text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors"
      >
        Close
      </button>
      <button
        onClick={handleAssign}
        disabled={!backupConcierge}
        className="px-6 py-2.5 rounded-full text-sm font-medium text-white bg-[#001C34] hover:bg-[#002b4f] transition-colors"
      >
        Assign Backup Concierge
      </button>
    </div>
  );

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      heading="Assign Backup Concierge"
      headingClassName="font-bold text-[#1E293B] !text-[22px]"
      size="xl"
      customButtons={customButtons}
    >
      <div className="flex flex-col gap-5 pt-1 pb-4">
        <Row className="gap-5">
          <div className="flex-1 flex flex-col gap-2">
            <label className="text-[14px] font-medium text-[#344256]">Primary Concierge</label>
            <select
              value={primaryConcierge}
              onChange={(e) => setPrimaryConcierge(e.target.value)}
              disabled
              className="w-full px-4 py-3 border border-[#E2E8F0] rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-[#001C34] bg-white text-[#0F172A] appearance-none cursor-pointer hover:border-gray-300 transition-colors"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2364748B' stroke-width='2'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E")`,
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'right 1rem center',
                backgroundSize: '1rem'
              }}
            >
              <option value={primaryConcierge}>
                {conciergeOptions.find(c => c.id === primaryConcierge)?.label || getFullName(booking?.concierge) || "N/A"}
              </option>
            </select>
          </div>
          <div className="flex-1 flex flex-col gap-2">
            <label className="text-[14px] font-medium text-[#344256]">Backup Concierge</label>
            <select
              value={backupConcierge}
              onChange={(e) => setBackupConcierge(e.target.value)}
              className="w-full px-4 py-3 border border-[#E2E8F0] rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-[#001C34] bg-white text-[#64748B] appearance-none cursor-pointer hover:border-gray-300 transition-colors"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2364748B' stroke-width='2'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E")`,
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'right 1rem center',
                backgroundSize: '1rem'
              }}
            >
              <option value="" disabled hidden>Select a concierge</option>
              {conciergeOptions
                .filter(c => c.id !== primaryConcierge)
                .map(c => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
            </select>
          </div>
        </Row>

        <div className="flex flex-col gap-2">
          <label className="text-[14px] font-medium text-[#344256]">What is the purpose of including the backup concierge in this reservation?</label>
          <textarea
            value={purpose}
            onChange={(e) => setPurpose(e.target.value)}
            placeholder="Write your purpose here"
            className="w-full px-4 py-3 border border-[#E2E8F0] rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-[#001C34] bg-white text-[#0F172A] placeholder-[#94A3B8] min-h-[140px] resize-none hover:border-gray-300 transition-colors"
          />
        </div>
      </div>
    </Modal>
  );
};
