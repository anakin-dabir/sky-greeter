import { ShieldAlert } from "lucide-react";
import { Button, Modal } from "../../../components";
import { useEndAllSessionsMutation } from "../../../api";
import { callApi } from "../../../utils";
import { useUpdateRTKCache } from "../../../hooks";
import { useState } from "react";

export function EndAllSessionsModal({ isOpen, onOpenChange }) {
  const [endAll, { isLoading }] = useEndAllSessionsMutation();
  const { updateCache } = useUpdateRTKCache();
  const [lock, lockSet] = useState(false);

  const endAllSessions = async () => {
    await callApi(endAll, null, { success: "All Other Sessions has been ended", error: "Failed to end all sessions, Try Again" }, () => {
      updateCache("getAllSessions", undefined, draft => {
        draft.data = draft.data.filter(s => s.current === true);
      });
      onOpenChange();
      lockSet(true);
    });
  };

  const closeModal = () => (isLoading ? null : onOpenChange());
  return (
    <Modal
      isOpen={isOpen}
      stopDismissing={isLoading}
      onOpenChange={onOpenChange}
      iconButtonCallback={closeModal}
      heading={
        <div className="flex items-center gap-2">
          <ShieldAlert className="text-amber-600 shrink-0" size={30} />
          <span>End All Other Sessions</span>
        </div>
      }
      customButtons={
        <div className="flex flex-row gap-2 ml-auto">
          <Button fit variant="flat" onClick={closeModal}>
            Cancel
          </Button>
          <Button fit color="danger" onClick={endAllSessions} disabled={lock} isLoading={isLoading}>
            End All Sessions
          </Button>
        </div>
      }
    >
      <div className="flex gap-3 rounded-lg bg-amber-100/60 text-amber-800 p-3">
        <p className="text-base leading-relaxed">
          This will sign you out from all devices <strong>except this one</strong>. Your current session will remain active, but all other active sessions will
          be terminated immediately.
        </p>
      </div>
    </Modal>
  );
}
