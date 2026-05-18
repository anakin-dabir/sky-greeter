import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Button, Input, Select, SelectItem } from "@heroui/react";
import { CheckCircle2, X, ArrowRight } from "lucide-react";

export function SuccessModal({ isOpen, onClose, serviceName }) {
    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            size="xl"
            scrollBehavior="inside"
            classNames={{
                base: "bg-white rounded-[32px] p-8",
            }}
        >
            <ModalContent className="flex flex-col items-center text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-6">
                    <CheckCircle2 size={32} className="text-green-500" />
                </div>
                <h2 className="text-2xl font-bold text-[#001C34] mb-3">Pricing Updated Successfully</h2>
                <p className="text-[#344256] font-[400] text-[16px] mb-10">
                    The <span className="text-[#001C34] font-bold">{serviceName}</span> pricing has been updated. All changes will apply to future bookings only. Existing and completed bookings remain unchanged.
                </p>
                <Button
                    onPress={onClose}
                    className="w-fit h-14 rounded-full border-gray-200 bg-white border text-[#344256] font-[400] text-[16px] gap-2"
                >
                    <HouseIcon size={20} />
                    Back to Dashboard
                </Button>
            </ModalContent>
        </Modal>
    );
}

function HouseIcon({ size = 20 }) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
        </svg>
    );
}

export function PauseModal({ isOpen, onClose, serviceName, onConfirm }) {
    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            size="2xl"
            hideCloseButton
            classNames={{
                base: "bg-white rounded-[32px] p-10",
            }}
        >
            <ModalContent className="flex flex-col items-center">
                <button onClick={onClose} className="absolute right-4 top-4 text-gray-400 hover:text-gray-600">
                    <X size={24} />
                </button>

                <div className="w-full border border-gray-100 rounded-[20px] p-10 mb-10 text-center">
                    <h2 className="text-2xl font-bold text-[#001C34] mb-3">Pause {serviceName}?</h2>
                    <p className="text-[#344256] text-[16px] font-[400] leading-relaxed">
                        Pausing this service will make it unavailable for new bookings.<br />
                        Existing and ongoing bookings will continue as scheduled.
                    </p>
                </div>

                <div className="flex gap-6 w-full">
                    <Button
                        onPress={onClose}
                        variant="bordered"
                        className="flex-1 h-14 rounded-full border-gray-100 text-[#001C34] font-medium text-[16px]"
                    >
                        Cancel
                    </Button>
                    <Button
                        onPress={onConfirm}
                        className="flex-1 h-14 rounded-full bg-[#FFA928] text-white font-medium text-[16px]"
                    >
                        Yes, Pause Service
                    </Button>
                </div>
            </ModalContent>
        </Modal>
    );
}

export function DeleteModal({ isOpen, onClose, serviceName, onConfirm }) {
    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            size="2xl"
            hideCloseButton
            classNames={{
                base: "bg-white rounded-[32px] p-10",
            }}
        >
            <ModalContent className="flex flex-col items-center">
                <button onClick={onClose} className="absolute right-4 top-4 text-gray-400 hover:text-gray-600">
                    <X size={24} />
                </button>

                <div className="w-full border border-gray-100 rounded-[20px] p-10 mb-10 text-center">
                    <h2 className="text-2xl font-bold text-[#001C34] mb-3">Delete {serviceName}?</h2>
                    <p className="text-[#344256] text-[16px] font-[400] leading-relaxed">
                        This action is permanent and cannot be undone.<br />
                        The service will be permanently removed and will no longer be available for future bookings.
                    </p>
                </div>

                <div className="flex gap-6 w-full">
                    <Button
                        onPress={onClose}
                        variant="bordered"
                        className="flex-1 h-14 rounded-full border-gray-100 text-[#001C34] font-bold text-[16px]"
                    >
                        Cancel
                    </Button>
                    <Button
                        onPress={onConfirm}
                        className="flex-1 h-14 rounded-full bg-[#D31308] text-white font-bold text-[16px]"
                    >
                        Delete Service
                    </Button>
                </div>
            </ModalContent>
        </Modal>
    );
}

export function PaymentProcessConfirmationModal({ isOpen, onClose, onConfirm }) {
    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            size="3xl"
            hideCloseButton
            scrollBehavior="inside"
            classNames={{
                base: "bg-white rounded-[40px] p-12 max-w-[850px]",
            }}
        >
            <ModalContent>
                <ModalHeader className="flex justify-between items-center mb-8 bg-white p-0">
                    <h2 className="text-[32px] font-bold text-[#111827]">Payment Process Confirmation</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 outline-none">
                        <X size={28} />
                    </button>
                </ModalHeader>
                <ModalBody className="p-0">
                    <div className="flex flex-col gap-10">
                        <div>
                            <label className="text-[17px] font-medium text-[#374151] mb-3 block">
                                Transaction ID No# <span className="text-red-500">*</span>
                            </label>
                            <Input
                                placeholder="Enter Transaction ID"
                                className="h-16 rounded-[14px]"
                                classNames={{
                                    inputWrapper: "h-16 rounded-[14px] bg-white border border-gray-200 px-6",
                                    input: "text-lg text-[#111827] font-medium"
                                }}
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-8">
                            <div>
                                <label className="text-[17px] font-medium text-[#374151] mb-3 block">
                                    Payment Method <span className="text-red-500">*</span>
                                </label>
                                <Select
                                    placeholder="Select a payment method"
                                    className="h-16 rounded-[14px]"
                                    classNames={{
                                        trigger: "h-16 rounded-[14px] bg-white border border-gray-200 px-6",
                                        value: "text-lg text-[#374151] font-medium"
                                    }}
                                >
                                    <SelectItem key="bank">Bank Transfer</SelectItem>
                                    <SelectItem key="paypal">PayPal</SelectItem>
                                </Select>
                            </div>
                            <div>
                                <label className="text-[17px] font-medium text-[#374151] mb-3 block">
                                    Amount Paid <span className="text-red-500">*</span>
                                </label>
                                <Input
                                    placeholder="Enter amount paid"
                                    className="h-16 rounded-[14px]"
                                    classNames={{
                                        inputWrapper: "h-16 rounded-[14px] bg-white border border-gray-200 px-6",
                                        input: "text-lg text-[#111827] font-medium"
                                    }}
                                />
                            </div>
                        </div>

                        <div className="flex justify-between items-center mt-12 pt-8 border-t border-gray-50">
                            <Button
                                onPress={onClose}
                                variant="bordered"
                                className="h-16 px-12 rounded-full border-gray-100 text-[#001C34] font-bold text-lg"
                            >
                                Cancel
                            </Button>
                            <Button
                                onPress={() => { onConfirm(); onClose(); }}
                                className="h-16 px-10 rounded-full bg-[#001C34] text-white font-bold text-lg flex items-center gap-2"
                                endContent={<ArrowRight size={22} />}
                            >
                                Confirm Payout
                            </Button>
                        </div>
                    </div>
                </ModalBody>
            </ModalContent>
        </Modal>
    );
}
