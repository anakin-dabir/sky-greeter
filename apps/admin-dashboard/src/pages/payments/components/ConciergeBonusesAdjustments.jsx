import React, { useState } from "react";
import { Input, Button } from "@heroui/react";
import { useGetPricingPolicyQuery, useUpdatePricingPolicySectionMutation } from "@ui/api";
import { callApi } from "@ui/utils";

export function ConciergeBonusesAdjustments() {
    const { data: policyData, isLoading } = useGetPricingPolicyQuery();
    const [updatePolicySection] = useUpdatePricingPolicySectionMutation();
    
    const [editedValues, setEditedValues] = useState({});

    const policy = policyData?.data;
    const tierAdjustmentPct = policy?.payoutRules?.tierAdjustmentPct || {};
    const urgentBookingBonus = policy?.payoutRules?.urgentBookingBonus || {};
    const lastMinuteCoverageBonus = policy?.payoutRules?.lastMinuteCoverageBonus || {};
    const taxRatePct = policy?.payoutRules?.taxRatePct || 0;
    const performanceBonuses = policy?.payoutRules?.performanceBonuses || {};

    const handleChange = (field, value) => {
        setEditedValues(prev => ({ ...prev, [field]: value }));
    };

    const handleSave = async () => {
        if (Object.keys(editedValues).length === 0) return;

        const payload = {};

        if (editedValues.urgentBookingAmount !== undefined) {
            payload.urgentBookingBonus = { amount: Number(editedValues.urgentBookingAmount) };
        }
        if (editedValues.lastMinuteAmount !== undefined) {
            payload.lastMinuteCoverageBonus = { amount: Number(editedValues.lastMinuteAmount) };
        }
        if (editedValues.taxRatePct !== undefined) {
            payload.taxRatePct = Number(editedValues.taxRatePct) / 100;
        }

        const perfKeys = ['fiveStarReview', 'repeatVipClient', 'corporateExecutiveClient'];
        const perfChanges = {};
        perfKeys.forEach(key => {
            if (editedValues[key] !== undefined) perfChanges[key] = Number(editedValues[key]);
        });
        if (Object.keys(perfChanges).length > 0) payload.performanceBonuses = perfChanges;

        await callApi(
            updatePolicySection,
            { section: 'payouts', ...payload },
            { success: "Bonuses and adjustments updated successfully", serverError: true },
            () => setEditedValues({})
        );
    };

    const getValue = (field, defaultValue) => editedValues[field] !== undefined ? editedValues[field] : defaultValue;
    const hasChanges = Object.keys(editedValues).length > 0;

    if (isLoading) {
        return <div className="flex items-center justify-center py-20 text-gray-400">Loading...</div>;
    }

    const getTierBadge = (val) => {
        const pct = (val || 0) * 100;
        if (pct > 0) return { text: `+${pct}%`, className: "bg-[#E6F4EA] text-[#34A853]" };
        if (pct < 0) return { text: `${pct}%`, className: "bg-[#FCE8E8] text-[#EA4335]" };
        return { text: "Standard", className: "bg-[#F1F5F9] text-[#64748B]" };
    };

    const t1Badge = getTierBadge(tierAdjustmentPct.TIER_1);
    const t2Badge = { text: "Standard", className: "bg-[#EAECF0] text-[#344256] border border-[#D0D5DD]" };
    const t3Badge = getTierBadge(tierAdjustmentPct.TIER_3 || tierAdjustmentPct.TIER_4 || -0.1); 

    return (
        <div className="flex flex-col gap-8 mt-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                
                {/* Time-Based Adjustments */}
                <div className="bg-white rounded-[24px] border border-[#EAECF0] shadow-sm p-6">
                    <h3 className="text-[20px] font-bold text-[#001C34] mb-6">Time-Based Adjustments</h3>
                    <div className="flex flex-col gap-4">
                        <div className="flex justify-between items-center p-4 border border-[#EAECF0] rounded-[12px]">
                            <div>
                                <h4 className="text-[14px] font-bold text-[#344256]">Tier 1 Airport</h4>
                                <p className="text-[13px] text-[#64748B] mt-0.5">Major international hubs</p>
                            </div>
                            <span className={`px-2.5 py-1 text-[11px] font-bold rounded-md ${t1Badge.className}`}>{t1Badge.text}</span>
                        </div>
                        <div className="flex justify-between items-center p-4 border border-[#EAECF0] rounded-[12px]">
                            <div>
                                <h4 className="text-[14px] font-bold text-[#344256]">Tier 2 Airport</h4>
                                <p className="text-[13px] text-[#64748B] mt-0.5">Regional hubs</p>
                            </div>
                            <span className={`px-2.5 py-1 text-[11px] font-bold rounded-md ${t2Badge.className}`}>{t2Badge.text}</span>
                        </div>
                        <div className="flex justify-between items-center p-4 border border-[#EAECF0] rounded-[12px]">
                            <div>
                                <h4 className="text-[14px] font-bold text-[#344256]">Tier 3-4 Airport</h4>
                                <p className="text-[13px] text-[#64748B] mt-0.5">Secondary/regional</p>
                            </div>
                            <span className={`px-2.5 py-1 text-[11px] font-bold rounded-md ${t3Badge.className}`}>{t3Badge.text}</span>
                        </div>
                    </div>
                </div>

                {/* Urgency Bonuses */}
                <div className="bg-white rounded-[24px] border border-[#EAECF0] shadow-sm p-6">
                    <h3 className="text-[20px] font-bold text-[#001C34] mb-6">Urgency Bonuses</h3>
                    <div className="flex flex-col gap-4">
                        <div className="flex justify-between items-center p-4 border border-[#EAECF0] rounded-[12px]">
                            <div>
                                <h4 className="text-[14px] font-bold text-[#344256]">Urgent Booking</h4>
                                <p className="text-[13px] text-[#64748B] mt-0.5">Accepted within 2 hours</p>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-[14px] font-bold text-[#0F172A]">$</span>
                                <Input
                                    type="number"
                                    variant="bordered"
                                    value={getValue('urgentBookingAmount', urgentBookingBonus.amount || 0)}
                                    onChange={(e) => handleChange('urgentBookingAmount', e.target.value)}
                                    classNames={{
                                        inputWrapper: "h-9 w-20 rounded-[8px] border border-[#D0D5DD] hover:border-[#3B82F6] focus-within:border-[#3B82F6] bg-white px-2 shadow-none",
                                        input: "text-[14px] font-bold text-[#0F172A] text-center"
                                    }}
                                />
                                <span className="text-[12px] font-semibold text-[#64748B]">-$75</span>
                            </div>
                        </div>
                        <div className="flex justify-between items-center p-4 border border-[#EAECF0] rounded-[12px]">
                            <div>
                                <h4 className="text-[14px] font-bold text-[#344256]">Last-Minute Coverage</h4>
                                <p className="text-[13px] text-[#64748B] mt-0.5">Within 24 hours</p>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-[14px] font-bold text-[#0F172A]">$</span>
                                <Input
                                    type="number"
                                    variant="bordered"
                                    value={getValue('lastMinuteAmount', lastMinuteCoverageBonus.amount || 0)}
                                    onChange={(e) => handleChange('lastMinuteAmount', e.target.value)}
                                    classNames={{
                                        inputWrapper: "h-9 w-20 rounded-[8px] border border-[#D0D5DD] hover:border-[#3B82F6] focus-within:border-[#3B82F6] bg-white px-2 shadow-none",
                                        input: "text-[14px] font-bold text-[#0F172A] text-center"
                                    }}
                                />
                            </div>
                        </div>
                        <div className="flex justify-between items-center p-4 border border-[#EAECF0] rounded-[12px]">
                            <div>
                                <h4 className="text-[14px] font-bold text-[#344256]">Tax</h4>
                                <p className="text-[13px] text-[#64748B] mt-0.5">Tax rate from earning</p>
                            </div>
                            <div className="flex items-center gap-2">
                                <Input
                                    type="number"
                                    variant="bordered"
                                    value={getValue('taxRatePct', (taxRatePct || 0) * 100)}
                                    onChange={(e) => handleChange('taxRatePct', e.target.value)}
                                    classNames={{
                                        inputWrapper: "h-9 w-20 rounded-[8px] border border-[#D0D5DD] hover:border-[#3B82F6] focus-within:border-[#3B82F6] bg-white px-2 shadow-none",
                                        input: "text-[14px] font-bold text-[#0F172A] text-center"
                                    }}
                                />
                                <span className="text-[14px] font-bold text-[#0F172A]">%</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Performance Bonuses */}
                <div className="bg-white rounded-[24px] border border-[#EAECF0] shadow-sm p-6">
                    <h3 className="text-[20px] font-bold text-[#001C34] mb-6">Performance Bonuses</h3>
                    <div className="flex flex-col gap-4">
                        <div className="flex justify-between items-center p-4 border border-[#EAECF0] rounded-[12px]">
                            <div>
                                <h4 className="text-[14px] font-bold text-[#344256]">5-Star Rating</h4>
                                <p className="text-[13px] text-[#64748B] mt-0.5">Perfect service rating</p>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-[14px] font-bold text-[#0F172A]">$</span>
                                <Input
                                    type="number"
                                    variant="bordered"
                                    value={getValue('fiveStarReview', performanceBonuses.fiveStarReview || 0)}
                                    onChange={(e) => handleChange('fiveStarReview', e.target.value)}
                                    classNames={{
                                        inputWrapper: "h-9 w-20 rounded-[8px] border border-[#D0D5DD] hover:border-[#3B82F6] focus-within:border-[#3B82F6] bg-white px-2 shadow-none",
                                        input: "text-[14px] font-bold text-[#0F172A] text-center"
                                    }}
                                />
                            </div>
                        </div>
                        <div className="flex justify-between items-center p-4 border border-[#EAECF0] rounded-[12px]">
                            <div>
                                <h4 className="text-[14px] font-bold text-[#344256]">Repeat VIP Client</h4>
                                <p className="text-[13px] text-[#64748B] mt-0.5">Return customer request</p>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-[14px] font-bold text-[#0F172A]">$</span>
                                <Input
                                    type="number"
                                    variant="bordered"
                                    value={getValue('repeatVipClient', performanceBonuses.repeatVipClient || 0)}
                                    onChange={(e) => handleChange('repeatVipClient', e.target.value)}
                                    classNames={{
                                        inputWrapper: "h-9 w-20 rounded-[8px] border border-[#D0D5DD] hover:border-[#3B82F6] focus-within:border-[#3B82F6] bg-white px-2 shadow-none",
                                        input: "text-[14px] font-bold text-[#0F172A] text-center"
                                    }}
                                />
                            </div>
                        </div>
                        <div className="flex justify-between items-center p-4 border border-[#EAECF0] rounded-[12px]">
                            <div>
                                <h4 className="text-[14px] font-bold text-[#344256]">Corporate Executive</h4>
                                <p className="text-[13px] text-[#64748B] mt-0.5">High-value client</p>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-[14px] font-bold text-[#0F172A]">$</span>
                                <Input
                                    type="number"
                                    variant="bordered"
                                    value={getValue('corporateExecutiveClient', performanceBonuses.corporateExecutiveClient || 0)}
                                    onChange={(e) => handleChange('corporateExecutiveClient', e.target.value)}
                                    classNames={{
                                        inputWrapper: "h-9 w-20 rounded-[8px] border border-[#D0D5DD] hover:border-[#3B82F6] focus-within:border-[#3B82F6] bg-white px-2 shadow-none",
                                        input: "text-[14px] font-bold text-[#0F172A] text-center"
                                    }}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Payout Calculation Example */}
                <div className="bg-[#FAFBFD] rounded-[24px] border border-[#EAECF0] p-6 shadow-sm">
                    <h3 className="text-[18px] font-bold text-[#001C34] mb-6">Payout Calculation Example</h3>
                    <div className="flex flex-col gap-4 text-[15px] font-medium text-[#64748B]">
                        <div className="flex justify-between">
                            <span>Gold Package Base</span>
                            <span className="font-bold text-[#0F172A]">+$36.00</span>
                        </div>
                        <div className="flex justify-between">
                            <span>+ Tier 1 Airport Bonus (20%)</span>
                            <span className="font-bold text-[#0F172A]">+$36.00</span>
                        </div>
                        <div className="flex justify-between">
                            <span>+ Urgent Booking Bonus</span>
                            <span className="font-bold text-[#0F172A]">+$50.00</span>
                        </div>
                        <div className="flex justify-between">
                            <span>+ 5-Star Rating Bonus</span>
                            <span className="font-bold text-[#0F172A]">+$20.00</span>
                        </div>
                    </div>
                    <div className="mt-6 pt-5 border-t border-[#EAECF0] flex justify-between items-center">
                        <span className="text-[16px] font-bold text-[#0F172A]">Total Payout</span>
                        <span className="text-[18px] font-bold text-[#001C34]">$286.00</span>
                    </div>
                </div>
            </div>

            <div className="flex justify-end mt-2">
                <Button
                    onClick={handleSave}
                    isDisabled={!hasChanges}
                    className="h-12 px-8 bg-[#001C34] text-white rounded-full font-bold text-[14px] shadow-sm transition-all hover:bg-[#002a4d] transform active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    Save All Changes
                </Button>
            </div>
        </div>
    );
}
