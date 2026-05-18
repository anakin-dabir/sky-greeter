import { useState } from "react";
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Button, Textarea } from "@heroui/react";
import { X } from "lucide-react";

export default function ActionModal({ isOpen, onClose, type, onConfirm, loading }) {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const modalContent = {
    approve: {
      title: "Confirm Approval",
      description: "Are you sure you want to approve this partner registration? Once approved, the applicant will gain access to the partner portal and onboarding tools.",
      buttonText: "Yes, Approve",
      buttonColor: "bg-[#001C34]",
    },
    deny: {
      title: "Confirm Denial",
      description: "Are you sure you want to deny this partner registration? The applicant will be informed, and this action cannot be undone.",
      buttonText: "Yes, Deny Application",
      buttonColor: "bg-[#D31308]",
    },
    modify: {
      title: "Request Form Modification",
      description: "Do you want to request changes for this submission? The applicant will be notified to update the required fields before the review continues.",
      buttonText: "Send Modification Request",
      buttonColor: "bg-[#001C34]",
    },
    delete: {
      title: "Delete Application",
      description: "Are you sure you want to delete this partner registration? This removes the application record from the dashboard.",
      buttonText: "Yes, Delete Application",
      buttonColor: "bg-[#D31308]",
    },
  };

  const content = modalContent[type] || modalContent.approve;

  const handleConfirm = () => {
    if (type === "modify") {
      if (!message.trim()) {
        setError("Please specify what needs to be changed.");
        return;
      }
      onConfirm(message.trim());
    } else {
      onConfirm();
    }
  };

  const handleClose = () => {
    setMessage("");
    setError("");
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      hideCloseButton
      size="2xl"
      classNames={{
        base: "bg-white rounded-[40px] p-12",
        header: "p-0",
        body: "p-0",
        footer: "p-0"
      }}
    >
      <ModalContent>
        <ModalHeader className="flex flex-col items-center mb-8">
          <button onClick={handleClose} className="absolute right-5 top-5 text-[#001C34] hover:text-gray-600 transition-colors">
            <X size={24} strokeWidth={2.5} />
          </button>

        </ModalHeader>
        <ModalBody>
          <div className="bg-white rounded-3xl p-5 border border-gray-100 flex flex-col items-center text-center shadow-sm mb-8">
            <h2 className="text-2xl font-bold text-[#001C34] text-center mb-4">{content.title}</h2>
            <p className="text-[16px] text-[#344256] font-[400]">
              {content.description}
            </p>
          </div>

          {type === "modify" && (
            <div className="mb-8 flex flex-col gap-4">
              <label className="text-[16px] font-medium text-[#344256]">
                Modification Messages
              </label>
              <Textarea
                placeholder="Message"
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (error) setError("");
                }}
                variant="bordered"
                isInvalid={!!error}
                errorMessage={error}
                classNames={{
                  inputWrapper: "rounded-2xl border-gray-200 min-h-[160px]",
                  input: "text-[16px] font-medium placeholder:text-gray-400",
                }}
              />
            </div>
          )}
        </ModalBody>
        <ModalFooter className="flex gap-4">
          <Button
            onPress={handleClose}
            variant="bordered"
            className="flex-1 h-14 rounded-full border-gray-100 text-[#374758] font-medium text-[16px]"
          >
            Cancel
          </Button>
          <Button
            onPress={handleConfirm}
            isLoading={loading}
            className={`flex-1 h-14 rounded-full text-white font-medium text-[16px] ${content.buttonColor}`}
          >
            {content.buttonText}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
