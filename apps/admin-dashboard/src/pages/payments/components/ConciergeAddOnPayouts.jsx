import React, { useState } from "react";
import { Table, TableHeader, TableColumn, TableBody, TableRow, TableCell, Input, Chip, Button } from "@heroui/react";
import { useGetPricingPolicyQuery, useUpdatePricingPolicySectionMutation } from "@ui/api";
import { callApi } from "@ui/utils";

const PRICING_TYPE_LABELS = {
    PER_TRAVELER: "Per Traveler",
    PER_BOOKING: "Per Booking",
};

export function ConciergeAddOnPayouts() {
    const { data: policyData, isLoading } = useGetPricingPolicyQuery();
    const [updatePolicySection] = useUpdatePricingPolicySectionMutation();
    
    const [editedValues, setEditedValues] = useState({});

    const policy = policyData?.data;
    const addOns = policy?.addOns || [];

    const addOnsWithMargins = addOns.map(addon => {
        const clientPrice = addon.unitPrice || 0;
        const payout = addon.conciergePayout || 0;
        const margin = clientPrice - payout;
        const marginPercent = clientPrice > 0 ? ((margin / clientPrice) * 100).toFixed(1) : "0.0";

        return {
            ...addon,
            clientPrice,
            payout,
            margin,
            marginPercent: `${marginPercent}%`
        };
    });

    const handleChange = (addOnKey, value) => {
        setEditedValues(prev => ({
            ...prev,
            [addOnKey]: value
        }));
    };

    const handleSave = async (addOnKey) => {
        const edited = editedValues[addOnKey];
        if (edited === undefined) return;

        const updatedAddOns = addOns.map(addon => {
            if (addon.key === addOnKey) {
                return {
                    ...addon,
                    conciergePayout: Number(edited)
                };
            }
            return addon;
        });

        await callApi(
            updatePolicySection,
            { section: 'add-ons', addOns: updatedAddOns },
            { success: "Add-on payout updated successfully", serverError: true },
            () => {
                setEditedValues(prev => {
                    const next = { ...prev };
                    delete next[addOnKey];
                    return next;
                });
            }
        );
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-20">
                <div className="text-gray-400">Loading add-on payouts...</div>
            </div>
        );
    }

    return (
        <div className="mt-10 bg-white rounded-[32px] border border-gray-100 shadow-sm overflow-hidden">
            <Table
                aria-label="Add-On Payouts"
                classNames={{
                    base: "max-w-full overflow-x-auto",
                    table: "min-w-full divide-y divide-gray-100",
                    thead: "bg-[#F8F9FB] rounded-none",
                    tr: "group",
                    th: "px-10 py-6 bg-[#F8F9FB] text-[#64748B] text-[13px] font-bold tracking-wider text-left border-none first:rounded-l-none last:rounded-r-none",
                    td: "px-10 py-8 text-[#001C34] text-[15px] font-medium border-none group-last:border-none",
                    wrapper: "p-0 shadow-none bg-transparent rounded-none border-none",
                }}
                removeWrapper
            >
                <TableHeader>
                    <TableColumn>ADD-ON NAME</TableColumn>
                    <TableColumn>CLIENT PRICE</TableColumn>
                    <TableColumn>CONCIERGE PAYOUT</TableColumn>
                    <TableColumn>MARGIN</TableColumn>
                    <TableColumn>MARGIN %</TableColumn>
                    <TableColumn>ACTION</TableColumn>
                </TableHeader>
                <TableBody>
                    {addOnsWithMargins.map((addon) => {
                        const edited = editedValues[addon.key];
                        const currentPayout = edited !== undefined ? edited : addon.payout;
                        const hasChanges = edited !== undefined;
                        
                        // Recalculate margin if edited
                        const displayMargin = hasChanges 
                            ? addon.clientPrice - Number(currentPayout)
                            : addon.margin;
                        const displayMarginPercent = hasChanges && addon.clientPrice > 0
                            ? `${((displayMargin / addon.clientPrice) * 100).toFixed(1)}%`
                            : addon.marginPercent;

                        return (
                            <TableRow key={addon.key} className="border-b border-gray-50 last:border-none">
                                <TableCell>
                                    <div className="flex flex-col gap-1">
                                        <span className="text-[18px] font-medium text-[#344256]">{addon.label}</span>
                                        <span className="text-[14px] text-[#64748B] font-medium">
                                            {PRICING_TYPE_LABELS[addon.pricingType] || addon.pricingType}
                                        </span>
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <span className="text-[18px] font-semibold text-[#344256]">${addon.clientPrice}</span>
                                </TableCell>
                                <TableCell>
                                    <div className="flex items-center gap-3">
                                        <span className="text-[16px] font-semibold text-[#64748B]">$</span>
                                        <Input
                                            type="number"
                                            variant="bordered"
                                            value={currentPayout}
                                            onChange={(e) => handleChange(addon.key, e.target.value)}
                                            classNames={{
                                                inputWrapper: "h-11 w-32 rounded-[12px] border-[#EAECF0] hover:border-[#3B82F6] focus-within:border-[#3B82F6] transition-all px-4 bg-[#F8F9FB] shadow-none",
                                                input: "text-[16px] font-semibold text-[#001C34]"
                                            }}
                                        />
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <span className="text-[18px] font-semibold text-[#344256]">${displayMargin}</span>
                                </TableCell>
                                <TableCell>
                                    <Chip
                                        variant="flat"
                                        className="bg-[#F0FDF4] text-[#22C55E] border border-[#BBF7D0] font-bold text-[14px] h-10 px-3 rounded-[8px]"
                                    >
                                        {displayMarginPercent}
                                    </Chip>
                                </TableCell>
                                <TableCell>
                                    {hasChanges && (
                                        <Button
                                            size="sm"
                                            onClick={() => handleSave(addon.key)}
                                            className="bg-[#001C34] text-white rounded-lg font-medium text-[12px] h-9 px-4"
                                        >
                                            Save
                                        </Button>
                                    )}
                                </TableCell>
                            </TableRow>
                        );
                    })}
                </TableBody>
            </Table>
        </div>
    );
}
