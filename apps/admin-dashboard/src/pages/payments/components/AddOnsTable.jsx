import React, { useState } from "react";
import { Plus, Edit3 } from "lucide-react";
import { Switch, Input, Checkbox } from "@heroui/react";
import { useGetPricingPolicyQuery, useUpdatePricingPolicySectionMutation } from "@ui/api";
import { callApi } from "@ui/utils";

const PRICING_TYPE_LABELS = {
    PER_TRAVELER: "Per Traveler",
    PER_BOOKING: "Per Booking",
};

export function AddOnsTable() {
    const { data: policyData, isLoading } = useGetPricingPolicyQuery();
    const [updatePolicySection] = useUpdatePricingPolicySectionMutation();
    
    const [editedValues, setEditedValues] = useState({});

    const policy = policyData?.data;
    const addOns = policy?.addOns || [];

    const handleToggleActive = async (addOnKey, currentValue) => {
        const updatedAddOns = addOns.map(addon => 
            addon.key === addOnKey ? { ...addon, enabled: !currentValue } : addon
        );

        await callApi(
            updatePolicySection,
            { section: 'add-ons', addOns: updatedAddOns },
            { success: "Add-on status updated", serverError: true }
        );
    };

    const handleSave = async (addOnKey) => {
        const edited = editedValues[addOnKey];
        if (!edited) return;

        const updatedAddOns = addOns.map(addon => {
            if (addon.key === addOnKey) {
                return {
                    ...addon,
                    ...(edited.unitPrice !== undefined && { unitPrice: Number(edited.unitPrice) }),
                    ...(edited.conciergePayout !== undefined && { conciergePayout: Number(edited.conciergePayout) }),
                };
            }
            return addon;
        });

        await callApi(
            updatePolicySection,
            { section: 'add-ons', addOns: updatedAddOns },
            { success: "Add-on updated successfully", serverError: true },
            () => {
                setEditedValues(prev => {
                    const next = { ...prev };
                    delete next[addOnKey];
                    return next;
                });
            }
        );
    };

    const handleChange = (addOnKey, field, value) => {
        setEditedValues(prev => ({
            ...prev,
            [addOnKey]: {
                ...prev[addOnKey],
                [field]: value
            }
        }));
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-20">
                <div className="text-gray-400">Loading add-ons...</div>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-[24px] border border-gray-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[1000px]">
                    <thead>
                        <tr className="bg-[#F8FAFC] border-b border-gray-100">
                            <th className="px-6 py-4 text-[11px] font-bold text-[#64748B] uppercase tracking-wider">
                                <div className="flex items-center gap-3">
                                    <Checkbox size="sm" classNames={{ wrapper: "rounded-md" }} />
                                    ADD-ON NAME
                                </div>
                            </th>
                            <th className="px-4 py-4 text-[11px] font-bold text-[#64748B] uppercase tracking-wider text-center">CLIENT PRICE</th>
                            <th className="px-4 py-4 text-[11px] font-bold text-[#64748B] uppercase tracking-wider text-center">CONCIERGE PAYOUT</th>
                            <th className="px-4 py-4 text-[11px] font-bold text-[#64748B] uppercase tracking-wider text-center">PRICING TYPE</th>
                            <th className="px-4 py-4 text-[11px] font-bold text-[#64748B] uppercase tracking-wider text-center">ACTIVE</th>
                            <th className="px-6 py-4 text-[11px] font-bold text-[#64748B] uppercase tracking-wider text-right">
                                <div className="flex items-center justify-end gap-2 text-center">
                                    ACTIONS
                                </div>
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {addOns.map((addon) => {
                            const edited = editedValues[addon.key] || {};
                            const currentPrice = edited.unitPrice !== undefined ? edited.unitPrice : addon.unitPrice;
                            const currentPayout = edited.conciergePayout !== undefined ? edited.conciergePayout : addon.conciergePayout;
                            const hasChanges = edited.unitPrice !== undefined || edited.conciergePayout !== undefined;

                            return (
                                <tr key={addon.key} data-addon-key={addon.key} className="hover:bg-gray-50/50 transition-colors group">
                                    <td className="px-6 py-6">
                                        <div className="flex items-center gap-3">
                                            <Checkbox size="sm" classNames={{ wrapper: "rounded-md" }} />
                                            <p className="text-[16px] font-bold text-[#001C34]">{addon.label}</p>
                                        </div>
                                    </td>
                                    <td className="px-4 py-6">
                                        <div className="flex items-center justify-center gap-2">
                                            <span className="text-[14px] font-bold text-[#64748B]">$</span>
                                            <Input
                                                type="number"
                                                variant="bordered"
                                                value={currentPrice}
                                                onChange={(e) => handleChange(addon.key, 'unitPrice', e.target.value)}
                                                classNames={{
                                                    inputWrapper: "h-10 w-24 rounded-[8px] border-[#EAECF0] hover:border-[#3B82F6] focus-within:border-[#3B82F6] transition-all px-3 bg-[#F8FAFC]",
                                                    input: "text-[12px] font-bold text-[#001C34] text-center"
                                                }}
                                            />
                                        </div>
                                    </td>
                                    <td className="px-4 py-6">
                                        <div className="flex items-center justify-center gap-2">
                                            <span className="text-[14px] font-bold text-[#64748B]">$</span>
                                            <Input
                                                type="number"
                                                variant="bordered"
                                                value={currentPayout}
                                                onChange={(e) => handleChange(addon.key, 'conciergePayout', e.target.value)}
                                                classNames={{
                                                    inputWrapper: "h-10 w-24 rounded-[8px] border-[#EAECF0] hover:border-[#3B82F6] focus-within:border-[#3B82F6] transition-all px-3 bg-[#F8FAFC]",
                                                    input: "text-[12px] font-bold text-[#001C34] text-center"
                                                }}
                                            />
                                        </div>
                                    </td>
                                    <td className="px-4 py-6 text-center">
                                        <span className="px-3 py-1.5 bg-white border border-gray-100 rounded-[8px] text-[12px] font-medium text-[#64748B] shadow-sm">
                                            {PRICING_TYPE_LABELS[addon.pricingType] || addon.pricingType}
                                        </span>
                                    </td>
                                    <td className="px-4 py-6 text-center">
                                        <div className="flex justify-center">
                                            <Switch
                                                isSelected={addon.enabled}
                                                onValueChange={() => handleToggleActive(addon.key, addon.enabled)}
                                                size="sm"
                                                classNames={{
                                                    wrapper: "group-data-[selected=true]:bg-[#001C34] bg-[#E2E8F0]",
                                                    thumb: "group-data-[selected=true]:bg-[#FFFFFF] bg-[#001A24]"
                                                }}
                                            />
                                        </div>
                                    </td>
                                    <td className="px-6 py-6 text-right">
                                        {hasChanges ? (
                                            <button 
                                                onClick={() => handleSave(addon.key)}
                                                className="px-4 py-2 bg-[#001C34] text-white text-[12px] font-bold rounded-lg hover:bg-[#002a4d] transition-all"
                                            >
                                                Save
                                            </button>
                                        ) : (
                                            <button 
                                                onClick={() => {
                                                    // Focus on the first input to indicate edit mode
                                                    const row = document.querySelector(`tr[data-addon-key="${addon.key}"]`);
                                                    const firstInput = row?.querySelector('input');
                                                    firstInput?.focus();
                                                }}
                                                className="p-2 text-gray-400 hover:text-[#3B82F6] hover:bg-[#EFF6FF] rounded-xl transition-all"
                                            >
                                                <Edit3 size={18} />
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
