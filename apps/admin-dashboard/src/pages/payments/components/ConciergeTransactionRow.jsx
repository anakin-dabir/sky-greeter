import React from "react";
import { Avatar, Chip, Button } from "@heroui/react";
import { Check, X, Eye } from "lucide-react";

export function ConciergeTransactionRow({ transaction, onView, onApprove, onReject, onMarkAsPaid }) {
    const isPending = transaction.status === "Pending";
    const isApproved = transaction.status === "Approved";
    const isCompleted = transaction.status === "Completed";
    const isRejected = transaction.status === "Rejected";

    const statusColors = {
        Completed: "bg-[#F0FDF4] text-[#22C55E] border-[#BBF7D0]",
        Pending: "bg-[#FFF7ED] text-[#F97316] border-[#FED7AA]",
        Approved: "bg-[#F0F9FF] text-[#0EA5E9] border-[#BAE6FD]",
        Rejected: "bg-[#FEF2F2] text-[#EF4444] border-[#FECACA]"
    };

    return (
        <div className="flex flex-col md:flex-row items-center justify-between p-6 bg-white border border-gray-100 rounded-[16px] hover:border-[#3B82F6]/30 transition-all gap-6">
            <div className="flex items-center gap-6 flex-1">
                <Avatar
                    src={transaction.user?.img_url || "https://i.pravatar.cc/150?u=john"}
                    className="w-[84px] h-[84px] rounded-[24px]"
                />
                <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-3">
                        <span className="text-[18px] font-bold text-[#001C34]">{transaction.paymentId}</span>
                        <Chip
                            variant="flat"
                            className={`${statusColors[transaction.status] || "bg-gray-100"} font-bold text-[13px] h-7 px-4 border`}
                        >
                            {transaction.status}
                        </Chip>
                    </div>
                    <div className="flex items-center text-[15px] font-medium text-[#64748B]">
                        <span>{transaction.user?.name}</span>
                        <span className="mx-2">•</span>
                        <span>SG2025-O01</span>
                    </div>
                    <div className="text-[15px] text-[#64748B] font-medium">VIP Lounge Access + Departure Help</div>
                </div>
            </div>

            <div className="flex items-center gap-8">
                <div className="flex flex-col items-end gap-1">
                    <span className="text-[20px] font-bold text-[#001C34]">${transaction.amount.toFixed(2)}</span>
                    <span className="text-[14px] text-[#64748B] font-medium">{transaction.method || "Bank Transfer"}</span>
                    <span className="text-[14px] text-[#64748B] font-medium">2024-01-15 14:30</span>
                </div>

                <div className="flex items-center gap-3">
                    <Button
                        isIconOnly
                        variant="light"
                        onPress={() => onView(transaction)}
                        className="text-[#409EDB]"
                    >
                        <Eye size={22} strokeWidth={2.5} />
                    </Button>

                    {isPending && (
                        <div className="flex items-center gap-2">
                            <Button
                                onPress={() => onApprove(transaction)}
                                className="w-fit bg-[#22C55E] text-white h-12 px-8 rounded-full font-medium text-[15px] flex items-center gap-2 hover:bg-[#16a34a]"
                            >
                                <Check size={18} strokeWidth={3} />
                                Approve
                            </Button>
                            <Button
                                onPress={() => onReject(transaction)}
                                className="w-fit bg-[#DC2626] text-white h-12 px-8 rounded-full font-medium text-[15px] flex items-center gap-2 hover:bg-[#b91c1c]"
                            >
                                <X size={18} strokeWidth={3} />
                                Reject
                            </Button>
                        </div>
                    )}

                    {isApproved && (
                        <Button
                            onPress={() => onMarkAsPaid(transaction)}
                            className="w-fit bg-[#001C34] text-white h-12 px-10 rounded-full font-medium text-[15px] flex items-center gap-2 hover:bg-[#002a4d]"
                        >
                            <Check size={18} strokeWidth={3} />
                            Mark as Paid
                        </Button>
                    )}
                </div>
            </div>
        </div>
    );
}
