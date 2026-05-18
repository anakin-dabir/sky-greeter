import React, { useState } from "react";
import { Input, Button, Chip } from "@heroui/react";
import { useGetPricingPolicyQuery, useUpdatePricingPolicySectionMutation } from "@ui/api";
import { callApi } from "@ui/utils";

export function DynamicRulesGrid() {
    const { data: policyData, isLoading } = useGetPricingPolicyQuery();
    const [updatePolicySection] = useUpdatePricingPolicySectionMutation();
    
    const [editedValues, setEditedValues] = useState({});

    const policy = policyData?.data;
    const timeAdjustments = policy?.timeAdjustments || {};
    const groupDiscountRules = policy?.groupDiscountRules || {};
    const serviceMargin = policy?.serviceMargin || {};

    const handleChange = (field, value) => {
        setEditedValues(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleSave = async () => {
        if (Object.keys(editedValues).length === 0) return;

        const payload = {};

        // Time adjustments
        if (editedValues.lastMinutePct !== undefined || editedValues.peakWindowPct !== undefined || editedValues.earlyBirdDiscountPct !== undefined) {
            payload.timeAdjustments = {
                ...(editedValues.lastMinutePct !== undefined && { lastMinutePct: Number(editedValues.lastMinutePct) / 100 }),
                ...(editedValues.peakWindowPct !== undefined && { peakWindowPct: Number(editedValues.peakWindowPct) / 100 }),
                ...(editedValues.earlyBirdDiscountPct !== undefined && { earlyBirdDiscountPct: Math.abs(Number(editedValues.earlyBirdDiscountPct)) / 100 }),
            };
        }

        // Service margin
        if (editedValues.serviceMarginPct !== undefined) {
            payload.serviceMargin = {
                defaultPct: Number(editedValues.serviceMarginPct) / 100
            };
        }

        // Group discounts
        if (editedValues.smallGroupDiscountPct !== undefined || editedValues.largeGroupDiscountPct !== undefined) {
            payload.groupDiscountRules = {
                ...(editedValues.smallGroupDiscountPct !== undefined && { smallGroupDiscountPct: Number(editedValues.smallGroupDiscountPct) / 100 }),
                ...(editedValues.largeGroupDiscountPct !== undefined && { largeGroupDiscountPct: Number(editedValues.largeGroupDiscountPct) / 100 }),
            };
        }

        // Tax
        if (editedValues.taxRatePct !== undefined) {
            payload.taxRatePct = Number(editedValues.taxRatePct) / 100;
        }

        await callApi(
            updatePolicySection,
            { section: 'dynamic-rules', ...payload },
            { success: "Dynamic rules updated successfully", serverError: true },
            () => setEditedValues({})
        );
    };

    const getValue = (field, defaultValue) => {
        return editedValues[field] !== undefined ? editedValues[field] : defaultValue;
    };

    const hasChanges = Object.keys(editedValues).length > 0;

    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-20">
                <div className="text-gray-400">Loading dynamic rules...</div>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Time-Based Adjustments Section */}
                <div className="bg-white rounded-[24px] border border-[#E2E8F0] p-8 shadow-sm">
                    <h3 className="text-[20px] font-bold text-[#001C34] mb-6">Time-Based Adjustments</h3>

                    <div className="flex flex-col gap-6">
                        {/* Last-Minute Booking */}
                        <div className="flex flex-col gap-2">
                            <div className="flex justify-between items-center">
                                <label className="text-[14px] font-bold text-[#64748B]">Last-Minute Booking (&lt;24h)</label>
                                <Chip size="sm" variant="flat" className="bg-[#FFF1E7] text-[#FB923C] font-bold text-[10px] h-5">Surcharge</Chip>
                            </div>
                            <div className="relative">
                                <Input
                                    type="number"
                                    variant="bordered"
                                    value={getValue('lastMinutePct', (timeAdjustments.lastMinutePct || 0) * 100)}
                                    onChange={(e) => handleChange('lastMinutePct', e.target.value)}
                                    classNames={{
                                        inputWrapper: "h-12 rounded-[12px] border-[#D0D5DD] hover:border-[#3B82F6] focus-within:border-[#3B82F6] transition-all px-4 bg-white shadow-none",
                                        input: "text-[16px] font-bold text-[#0F172A]"
                                    }}
                                />
                                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[16px] font-bold text-[#64748B]">%</span>
                            </div>
                        </div>

                        {/* Peak/Holiday Period */}
                        <div className="flex flex-col gap-2">
                            <div className="flex justify-between items-center">
                                <label className="text-[14px] font-bold text-[#64748B]">Peak/Holiday Period</label>
                                <Chip size="sm" variant="flat" className="bg-[#FFF1E7] text-[#FB923C] font-bold text-[10px] h-5">Surcharge</Chip>
                            </div>
                            <div className="relative">
                                <Input
                                    type="number"
                                    variant="bordered"
                                    value={getValue('peakWindowPct', (timeAdjustments.peakWindowPct || 0) * 100)}
                                    onChange={(e) => handleChange('peakWindowPct', e.target.value)}
                                    classNames={{
                                        inputWrapper: "h-12 rounded-[12px] border-[#D0D5DD] hover:border-[#3B82F6] focus-within:border-[#3B82F6] transition-all px-4 bg-white shadow-none",
                                        input: "text-[16px] font-bold text-[#0F172A]"
                                    }}
                                />
                                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[16px] font-bold text-[#64748B]">%</span>
                            </div>
                        </div>

                        {/* Early Bird (14+ days) */}
                        <div className="flex flex-col gap-2">
                            <div className="flex justify-between items-center">
                                <label className="text-[14px] font-bold text-[#64748B]">Early Bird (14+ days)</label>
                                <Chip size="sm" variant="flat" className="bg-[#E6F4EA] text-[#34A853] font-bold text-[10px] h-5">Discount</Chip>
                            </div>
                            <div className="relative">
                                <Input
                                    type="number"
                                    variant="bordered"
                                    value={getValue('earlyBirdDiscountPct', -(timeAdjustments.earlyBirdDiscountPct || 0) * 100)}
                                    onChange={(e) => handleChange('earlyBirdDiscountPct', e.target.value)}
                                    classNames={{
                                        inputWrapper: "h-12 rounded-[12px] border-[#D0D5DD] hover:border-[#3B82F6] focus-within:border-[#3B82F6] transition-all px-4 bg-white shadow-none",
                                        input: "text-[16px] font-bold text-[#0F172A]"
                                    }}
                                />
                                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[16px] font-bold text-[#64748B]">%</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Other Settings Section */}
                <div className="bg-white rounded-[24px] border border-[#E2E8F0] p-8 shadow-sm">
                    <h3 className="text-[20px] font-bold text-[#001C34] mb-6">Other Settings</h3>

                    <div className="flex flex-col gap-6">
                        {/* Service Margin Fee */}
                        <div className="flex flex-col gap-2">
                            <label className="text-[14px] font-bold text-[#64748B]">Service Margin Fee</label>
                            <div className="flex items-center gap-4">
                                <Input
                                    type="number"
                                    variant="bordered"
                                    value={getValue('serviceMarginPct', (serviceMargin.defaultPct || 0) * 100)}
                                    onChange={(e) => handleChange('serviceMarginPct', e.target.value)}
                                    classNames={{
                                        inputWrapper: "flex-1 h-12 rounded-[12px] border-[#D0D5DD] hover:border-[#3B82F6] focus-within:border-[#3B82F6] transition-all px-4 bg-white shadow-none",
                                        input: "text-[16px] font-bold text-[#0F172A]"
                                    }}
                                />
                                <span className="text-[16px] font-bold text-[#64748B]">%</span>
                            </div>
                            <p className="text-[12px] text-[#64748B] font-medium -mt-1">Operational service fee added to all bookings</p>
                        </div>

                        {/* Group Discount (3-4) */}
                        <div className="flex flex-col gap-2">
                            <label className="text-[14px] font-bold text-[#64748B]">
                                Group Discount ({groupDiscountRules.smallGroupMin || 3}-{groupDiscountRules.smallGroupMax || 4} travelers)
                            </label>
                            <div className="flex items-center gap-4">
                                <Input
                                    type="number"
                                    variant="bordered"
                                    value={getValue('smallGroupDiscountPct', (groupDiscountRules.smallGroupDiscountPct || 0) * 100)}
                                    onChange={(e) => handleChange('smallGroupDiscountPct', e.target.value)}
                                    classNames={{
                                        inputWrapper: "flex-1 h-12 rounded-[12px] border-[#D0D5DD] hover:border-[#3B82F6] focus-within:border-[#3B82F6] transition-all px-4 bg-white shadow-none",
                                        input: "text-[16px] font-bold text-[#0F172A]"
                                    }}
                                />
                                <span className="text-[16px] font-bold text-[#64748B]">%</span>
                            </div>
                        </div>

                        {/* Group Discount (5+) */}
                        <div className="flex flex-col gap-2">
                            <label className="text-[14px] font-bold text-[#64748B]">
                                Group Discount ({groupDiscountRules.largeGroupMin || 5}+ travelers)
                            </label>
                            <div className="flex items-center gap-4">
                                <Input
                                    type="number"
                                    variant="bordered"
                                    value={getValue('largeGroupDiscountPct', (groupDiscountRules.largeGroupDiscountPct || 0) * 100)}
                                    onChange={(e) => handleChange('largeGroupDiscountPct', e.target.value)}
                                    classNames={{
                                        inputWrapper: "flex-1 h-12 rounded-[12px] border-[#D0D5DD] hover:border-[#3B82F6] focus-within:border-[#3B82F6] transition-all px-4 bg-white shadow-none",
                                        input: "text-[16px] font-bold text-[#0F172A]"
                                    }}
                                />
                                <span className="text-[16px] font-bold text-[#64748B]">%</span>
                            </div>
                        </div>

                        {/* Tax */}
                        <div className="flex items-center justify-between border border-[#E2E8F0] rounded-[16px] p-4 text-[#0F172A] shadow-sm mt-4">
                            <div>
                                <div className="font-bold text-[14px]">Tax</div>
                                <div className="text-[12px] text-[#64748B] mt-1">Include total tax in bookings</div>
                            </div>
                            <div className="flex items-center gap-3">
                                <Input
                                    type="number"
                                    variant="bordered"
                                    value={getValue('taxRatePct', (policy?.taxRatePct || 0) * 100)}
                                    onChange={(e) => handleChange('taxRatePct', e.target.value)}
                                    classNames={{
                                        inputWrapper: "w-24 h-10 rounded-[8px] border-[#D0D5DD] hover:border-[#3B82F6] focus-within:border-[#3B82F6] transition-all px-3 bg-white shadow-none",
                                        input: "text-[16px] font-bold text-[#0F172A] text-center"
                                    }}
                                />
                                <span className="text-[16px] font-bold text-[#64748B]">%</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex justify-end mt-2">
                <Button
                    onClick={handleSave}
                    isDisabled={!hasChanges}
                    className="h-[56px] px-10 bg-[#001C34] text-white rounded-full font-medium text-[16px] shadow-md transition-all hover:bg-[#002a4d] transform active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {hasChanges ? 'Save All Changes' : 'No Changes'}
                </Button>
            </div>
        </div>
    );
}
