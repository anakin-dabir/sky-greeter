import React from "react";
import { Avatar, Chip, Button } from "@heroui/react";
import { Check, X, Eye } from "lucide-react";

export function ClientTransactionRow({ transaction, onView, onApprove, onReject }) {
    const isPending = transaction.status === "Pending";
    const isCompleted = transaction.status === "Completed";
    const isFailed = transaction.status === "Failed";

    const statusColors = {
        Completed: "bg-[#E6F4EA] text-[#1E8E3E] border-[#C2E7CB]",
        Pending: "bg-[#FFF8E1] text-[#F9A825] border-[#FFF1C1]",
        Failed: "bg-[#FCE4E4] text-[#C62828] border-[#FFCDD2]",
        Rejected: "bg-[#FCE4E4] text-[#C62828] border-[#FFCDD2]"
    };

    return (
        <div className="flex flex-col md:flex-row items-center justify-between p-6 bg-white border border-[#E2E8F0] rounded-[24px] hover:border-[#3B82F6]/30 transition-all gap-8">
            <div className="flex items-center gap-8 flex-1">
                <Avatar
                    src={transaction.user?.img_url || "https://i.pravatar.cc/150?u=john"}
                    className="w-[100px] h-[100px] rounded-full border border-gray-100 shrink-0"
                />
                <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-4">
                        <span className="text-[16px] font-semibold text-[#001C34]">{transaction.paymentId || transaction.id}</span>
                        <Chip
                            variant="flat"
                            className={`${statusColors[transaction.status] || "bg-gray-100"} font-bold text-[14px] h-8 px-5 border rounded-full`}
                        >
                            {transaction.status}
                        </Chip>
                    </div>
                    <div className="flex items-center text-[16px] font-[400] text-[#344256]">
                        <span className="text-[#001C34]">{transaction.user?.name}</span>
                        <span className="mx-2">•</span>
                        <span>{transaction.user?.reference || "SG2025-O01"}</span>
                    </div>
                    <div className="text-[16px] text-[#344256] font-[400]">{transaction.description || "VIP Lounge Access + Departure Help"}</div>
                </div>
            </div>

            <div className="flex items-center gap-10">
                <div className="flex flex-col items-end gap-1.5 min-w-[120px]">
                    <span className="text-[16px] font-semibold text-[#001C34]">${(transaction.amount || 0).toFixed(2)}</span>
                    <span className="text-[14px] text-[#344256] font-[400]">{transaction.method || "Credit Card"}</span>
                    <span className="text-[14px] text-[#344256] font-[400]">{transaction.date || "2024-01-15 14:30"}</span>
                </div>

                <div className="flex items-center gap-4">
                    <Button
                        isIconOnly
                        variant="light"
                        onPress={() => onView(transaction)}
                        className="text-[#409EDB] w-12 h-12"
                    >
                        <Eye size={24} strokeWidth={2.5} />
                    </Button>

                    {isPending && (
                        <div className="flex items-center gap-3">
                            <Button
                                onPress={() => onApprove(transaction)}
                                className="bg-[#4CAF50] text-white h-14 px-8 rounded-full font-medium text-[16px] flex items-center gap-2 hover:bg-[#43a047] shadow-sm transition-all active:scale-95"
                            >
                                <Check size={20} strokeWidth={3} />
                                Approve
                            </Button>
                            <Button
                                onPress={() => onReject(transaction)}
                                className="bg-[#D31308] text-white h-14 px-8 rounded-full font-medium text-[16px] flex items-center gap-2 hover:bg-[#b71107] shadow-sm transition-all active:scale-95"
                            >
                                <X size={20} strokeWidth={3} />
                                Reject
                            </Button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
