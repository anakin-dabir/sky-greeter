import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Button, Select, SelectItem, Input, Textarea } from "@heroui/react";
import { Mail, MessageSquare, Phone, Video } from "lucide-react";
import { useState, useMemo } from "react";

export function ContactModal({ isOpen, onClose, customerName, customerEmail }) {
  const [contactMethod, setContactMethod] = useState("email");
  const [contactDetails, setContactDetails] = useState(customerEmail || "");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  const contactMethods = [
    { value: "email", label: "Email", icon: Mail },
    { value: "sms", label: "SMS", icon: MessageSquare },
    { value: "chat", label: "Chat", icon: MessageSquare },
    { value: "call", label: "Call", icon: Phone }
  ];

  // Get the icon for the selected contact method
  const SelectedIcon = useMemo(() => {
    const method = contactMethods.find(m => m.value === contactMethod);
    return method ? method.icon : Mail;
  }, [contactMethod]);

  function handleSend() {
    // Handle send logic
    console.log({ contactMethod, contactDetails, subject, message });
    onClose();
  }

  function handleCancel() {
    // Reset form
    setContactMethod("email");
    setContactDetails(customerEmail || "");
    setSubject("");
    setMessage("");
    onClose();
  }

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose}
      size="xl"
      classNames={{
        base: "bg-white",
        header: "border-b border-gray-200 py-4",
        body: "py-4",
        footer: "border-t border-gray-200 py-4"
      }}
    >
      <ModalContent>
        <ModalHeader className="flex flex-col gap-1">
          <h2 className="text-xl font-bold text-gray-900">Contact {customerName}</h2>
        </ModalHeader>
        <ModalBody>
          <div className="flex flex-col gap-4">
            {/* Contact Method */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold text-gray-900">Contact Method</label>
              <Select
                selectedKeys={[contactMethod]}
                onSelectionChange={(keys) => setContactMethod(Array.from(keys)[0])}
                classNames={{
                  trigger: "bg-gray-50 border border-gray-200 rounded-xl h-12",
                  value: "text-gray-900"
                }}
                startContent={<SelectedIcon className="text-gray-500" size={18} />}
              >
                {contactMethods.map((method) => (
                  <SelectItem key={method.value} value={method.value}>
                    {method.label}
                  </SelectItem>
                ))}
              </Select>
            </div>

            {/* Contact Details */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold text-gray-900">Contact Details</label>
              <Input
                value={contactDetails}
                onChange={(e) => setContactDetails(e.target.value)}
                placeholder="example@gmail.com"
                startContent={<Mail className="text-gray-500" size={18} />}
                classNames={{
                  input: "text-gray-900",
                  inputWrapper: "bg-gray-50 border border-gray-200 rounded-xl h-12"
                }}
              />
            </div>

            {/* Subject */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold text-gray-900">Subject</label>
              <Input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Report"
                classNames={{
                  input: "text-gray-900",
                  inputWrapper: "bg-gray-50 border border-gray-200 rounded-xl h-12"
                }}
              />
            </div>

            {/* Special Request */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold text-gray-900">Special Request</label>
              <Textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Message here"
                minRows={4}
                classNames={{
                  input: "text-gray-900",
                  inputWrapper: "bg-gray-50 border border-gray-200 rounded-xl"
                }}
              />
            </div>
          </div>
        </ModalBody>
        <ModalFooter className="gap-3">
          <Button
            variant="flat"
            onPress={handleCancel}
            className="px-8 py-2.5 rounded-full bg-gray-100 text-gray-700 font-semibold hover:bg-gray-200"
          >
            Cancel
          </Button>
          <Button
            onPress={handleSend}
            className="px-8 py-2.5 rounded-full bg-[#001C34] text-white font-semibold hover:bg-[#002545]"
          >
            Send
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
