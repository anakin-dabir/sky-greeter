import React, { useState } from "react";
import { Input, Button } from "@heroui/react";
import { useGetPricingPolicyQuery, useUpdatePricingPolicySectionMutation } from "@ui/api";
import { callApi } from "@ui/utils";

export function CancellationPolicyGrid() {
    const { data: policyData, isLoading } = useGetPricingPolicyQuery();
    const [updatePolicySection] = useUpdatePricingPolicySectionMutation();

    const [editedValues, setEditedValues] = useState({});

    const policy = policyData?.data;
    const cancellationPolicy = policy?.payoutRules?.cancellationPolicy || {};

    // Note: The current backend model only has 3 cancellation tiers
    // We'll map the UI's 4 tiers to the backend's 3 tiers
    const policies = [
        {
            key: 'fullRefund',
            title: "More than 72 hours before flight",
            subtitle: "Full refund period",
            value: (cancellationPolicy.fullRefundPeriod || 0) * 100,
            backendKey: 'fullRefundPeriod'
        },
        {
            key: 'moderateNoticePeriod',
            title: "Between 72-24 hours before flight",
            subtitle: "Moderate notice period",
            value: (cancellationPolicy.moderateNoticePeriod || 0) * 100,
            backendKey: 'moderateNoticePeriod'
        },
        {
            key: 'shortNoticePeriod',
            title: "Between 24-6 hours before flight",
            subtitle: "Short notice period",
            value: (cancellationPolicy.shortNoticePeriod || 0) * 100,
            backendKey: 'shortNoticePeriod'
        },
        {
            key: 'lateCancellation',
            title: "Less than 6 hours before flight",
            subtitle: "Last-minute cancellation",
            value: (cancellationPolicy.lateCancellationPct || 0) * 100,
            backendKey: 'lateCancellationPct'
        },
    ];

    const handleChange = (key, value) => {
        setEditedValues(prev => ({
            ...prev,
            [key]: value
        }));
    };

    const handleSave = async () => {
        if (Object.keys(editedValues).length === 0) return;

        const cancellationPolicy = {};

        // Convert edited values to backend format
        Object.keys(editedValues).forEach(key => {
            const policy = policies.find(p => p.key === key);
            if (policy && policy.backendKey !== 'noPayoutWindowHours') {
                cancellationPolicy[policy.backendKey] = Number(editedValues[key]) / 100;
            }
        });

        await callApi(
            updatePolicySection,
            { section: 'cancellation', cancellationPolicy },
            { success: "Cancellation policy updated successfully", serverError: true },
            () => setEditedValues({})
        );
    };

    const getValue = (key, defaultValue) => {
        return editedValues[key] !== undefined ? editedValues[key] : defaultValue;
    };

    const hasChanges = Object.keys(editedValues).length > 0;

    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-20">
                <div className="text-gray-400">Loading cancellation policy...</div>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-8">
            <div className="bg-white rounded-[32px] border border-[#E2E8F0] p-5 shadow-sm">
                <div className="mb-6">
                    <h3 className="text-[20px] font-bold text-[#001C34] mb-1">Time-Based Adjustments</h3>
                    <p className="text-[14px] text-[#64748B] font-[400]">Percentage of booking value charged as cancellation fee based on timing</p>
                </div>

                <div className="flex flex-col gap-4">
                    {policies.map((policy) => (
                        <div key={policy.key} className="flex justify-between items-center px-6 py-4 border border-[#EAECF0] rounded-[16px] bg-white transition-all hover:border-[#3B82F6]/30">
                            <div className="flex flex-col gap-0.5">
                                <p className="text-[15px] font-bold text-[#344256]">{policy.title}</p>
                                <p className="text-[13px] text-[#64748B] font-medium">{policy.subtitle}</p>
                            </div>

                            <div className="flex items-center gap-3">
                                <Input
                                    type="number"
                                    variant="bordered"
                                    value={getValue(policy.key, policy.value)}
                                    onChange={(e) => handleChange(policy.key, e.target.value)}
                                    // isDisabled={policy.key === 'fullRefund'}
                                    classNames={{
                                        inputWrapper: "h-10 w-24 rounded-[8px] border-[#EAECF0] hover:border-[#3B82F6] focus-within:border-[#3B82F6] transition-all px-3 bg-white shadow-none",
                                        input: "text-[14px] font-medium text-[#001C34] text-center"
                                    }}
                                />
                                <span className="text-[14px] font-bold text-[#64748B]">%</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="flex justify-end">
                <Button
                    onClick={handleSave}
                    isDisabled={!hasChanges}
                    className="h-14 px-10 bg-[#001C34] text-white rounded-full font-medium text-[16px] shadow-md transition-all hover:bg-[#002a4d] transform active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {hasChanges ? 'Save All Changes' : 'No Changes'}
                </Button>
            </div>
        </div>
    );
}
