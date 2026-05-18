import React, { useState } from "react";
import { Input, Button } from "@heroui/react";
import { useGetPricingPolicyQuery, useUpdatePricingPolicySectionMutation } from "@ui/api";
import { callApi } from "@ui/utils";

const PACKAGE_NAMES = {
    SILVER: "SILVER SERVICE",
    GOLD: "GOLD SERVICE",
    PLATINUM: "PLATINUM SERVICE",
    DIAMOND: "DIAMOND ELITE SERVICE",
};

export function BasePackagesGrid() {
    const { data: policyData, isLoading } = useGetPricingPolicyQuery();
    const [updatePolicySection] = useUpdatePricingPolicySectionMutation();
    
    const [editedValues, setEditedValues] = useState({});

    const policy = policyData?.data;
    const packageBaseRates = policy?.packageBaseRates || {};
    const packageBasePayouts = policy?.payoutRules?.packageBasePayouts || {};

    const packages = ['SILVER', 'GOLD', 'PLATINUM', 'DIAMOND'].map(tier => ({
        key: tier,
        name: PACKAGE_NAMES[tier],
        price: packageBaseRates[tier] || 0,
        basePayout: packageBasePayouts[tier] || 0,
    }));

    const handleSave = async (packageKey) => {
        const edited = editedValues[packageKey];
        if (!edited) return;

        const updates = [];

        if (edited.price !== undefined && edited.price !== "") {
            updates.push({
                section: "base-packages",
                body: { packageBaseRates: { [packageKey]: Number(edited.price) } },
            });
        }

        if (edited.basePayout !== undefined && edited.basePayout !== "") {
            updates.push({
                section: "payouts",
                body: { packageBasePayouts: { [packageKey]: Number(edited.basePayout) } },
            });
        }

        if (!updates.length) return;

        for (let i = 0; i < updates.length; i += 1) {
            const { section, body } = updates[i];
            const result = await callApi(
                updatePolicySection,
                { section, ...body },
                {
                    serverError: true,
                    ...(i === updates.length - 1 ? { success: `${PACKAGE_NAMES[packageKey]} updated successfully` } : {}),
                }
            );

            if (result === null) return;
        }

        setEditedValues(prev => {
            const next = { ...prev };
            delete next[packageKey];
            return next;
        });
    };

    const handleChange = (packageKey, field, value) => {
        setEditedValues(prev => ({
            ...prev,
            [packageKey]: {
                ...prev[packageKey],
                [field]: value
            }
        }));
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-20">
                <div className="text-gray-400">Loading packages...</div>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            {packages.map((pkg) => {
                const edited = editedValues[pkg.key] || {};
                const currentPrice = edited.price !== undefined ? edited.price : pkg.price;
                const currentPayout = edited.basePayout !== undefined ? edited.basePayout : pkg.basePayout;
                const hasChanges = edited.price !== undefined || edited.basePayout !== undefined;

                return (
                    <div key={pkg.key} className="bg-white rounded-[24px] border border-gray-100 p-6 shadow-sm transition-all hover:shadow-md">
                        <h3 className="text-[20px] font-bold text-[#001C34] uppercase tracking-wide mb-8">{pkg.name}</h3>

                        <div className="flex flex-col gap-8">
                            {/* Price Section */}
                            <div className="flex flex-col gap-2">
                                <label className="text-[14px] font-bold text-[#64748B]">Client Price</label>
                                <div className="flex items-center gap-4">
                                    <span className="text-[18px] font-bold text-[#64748B] w-4">$</span>
                                    <Input
                                        type="number"
                                        variant="bordered"
                                        value={currentPrice}
                                        onValueChange={(value) => handleChange(pkg.key, "price", value)}
                                        classNames={{
                                            inputWrapper: "h-14 w-full md:w-[280px] rounded-[10px] border-[#EAECF0] hover:border-[#3B82F6] focus-within:border-[#3B82F6] transition-all px-6 bg-white",
                                            input: "text-[16px] font-bold text-[#001C34]"
                                        }}
                                    />
                                </div>
                            </div>

                            {/* Concierge Payout Section */}
                            <div className="flex flex-col gap-4">
                                <label className="text-[14px] font-bold text-[#64748B]">Concierge Base Payout</label>
                                <div className="flex items-center gap-4">
                                    <span className="text-[18px] font-bold text-[#64748B] w-4">$</span>
                                    <Input
                                        type="number"
                                        variant="bordered"
                                        value={currentPayout}
                                        onValueChange={(value) => handleChange(pkg.key, "basePayout", value)}
                                        classNames={{
                                            inputWrapper: "h-14 w-full md:w-[280px] rounded-[10px] border-[#EAECF0] hover:border-[#3B82F6] focus-within:border-[#3B82F6] transition-all px-6 bg-white",
                                            input: "text-[16px] font-bold text-[#001C34]"
                                        }}
                                    />
                                </div>
                            </div>

                            <Button
                                onClick={() => handleSave(pkg.key)}
                                isDisabled={!hasChanges}
                                className="w-full h-[56px] bg-[#001C34] text-white rounded-full font-medium text-[16px] mt-2 transition-all hover:bg-[#002a4d] shadow-sm transform active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {hasChanges ? 'Save Changes' : 'No Changes'}
                            </Button>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
