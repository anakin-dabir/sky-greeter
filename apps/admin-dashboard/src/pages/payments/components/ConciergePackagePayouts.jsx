import { Input, Card, CardBody, Divider, Button } from "@heroui/react";
import { useState } from "react";
import { useGetPricingPolicyQuery, useUpdatePricingPolicySectionMutation } from "@ui/api";
import { callApi } from "@ui/utils";
import SilverIcon from "../../../assets/booking/silver.svg";
import GoldIcon from "../../../assets/booking/gold.svg";
import PlatinumIcon from "../../../assets/booking/platinum.svg";
import DiamondIcon from "../../../assets/booking/diamond.svg";

const PACKAGE_ICONS = {
    SILVER: SilverIcon,
    GOLD: GoldIcon,
    PLATINUM: PlatinumIcon,
    DIAMOND: DiamondIcon,
};

const PACKAGE_NAMES = {
    SILVER: "SILVER SERVICE",
    GOLD: "GOLD SERVICE",
    PLATINUM: "PLATINUM SERVICE",
    DIAMOND: "DIAMOND ELITE SERVICE",
};

export function ConciergePackagePayouts() {
    const { data: policyData, isLoading } = useGetPricingPolicyQuery();
    const [updatePolicySection] = useUpdatePricingPolicySectionMutation();
    
    const [editedValues, setEditedValues] = useState({});

    const policy = policyData?.data;
    const packageBaseRates = policy?.packageBaseRates || {};
    const packageBasePayouts = policy?.payoutRules?.packageBasePayouts || {};
    const tierAdjustmentPct = policy?.payoutRules?.tierAdjustmentPct || {};

    const packages = ['SILVER', 'GOLD', 'PLATINUM', 'DIAMOND'].map(tier => {
        const clientPrice = packageBaseRates[tier] || 0;
        const basePayout = packageBasePayouts[tier] || 0;
        
        // Calculate min/max based on tier adjustments
        const tier1Adjustment = tierAdjustmentPct.TIER_1 || 0;
        const tier4Adjustment = tierAdjustmentPct.TIER_4 || 0;
        
        const minPayout = Math.round(basePayout * (1 + tier4Adjustment));
        const maxPayout = Math.round(basePayout * (1 + tier1Adjustment));
        
        const minMargin = clientPrice > 0 ? ((clientPrice - maxPayout) / clientPrice * 100).toFixed(0) : 0;
        const maxMargin = clientPrice > 0 ? ((clientPrice - minPayout) / clientPrice * 100).toFixed(0) : 0;

        return {
            key: tier,
            name: PACKAGE_NAMES[tier],
            clientPrice,
            basePayout,
            minPayout,
            maxPayout,
            marginMin: `${minMargin}%`,
            marginMax: `${maxMargin}%`,
            icon: PACKAGE_ICONS[tier]
        };
    });

    const handleChange = (packageKey, value) => {
        setEditedValues(prev => ({
            ...prev,
            [packageKey]: value
        }));
    };

    const handleSave = async (packageKey) => {
        const edited = editedValues[packageKey];
        if (edited === undefined) return;

        const payload = {
            packageBasePayouts: {
                [packageKey]: Number(edited)
            }
        };

        await callApi(
            updatePolicySection,
            { section: 'payouts', ...payload },
            { success: `${PACKAGE_NAMES[packageKey]} payout updated`, serverError: true },
            () => {
                setEditedValues(prev => {
                    const next = { ...prev };
                    delete next[packageKey];
                    return next;
                });
            }
        );
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-20">
                <div className="text-gray-400">Loading package payouts...</div>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-10">
            {packages.map((pkg) => {
                const edited = editedValues[pkg.key];
                const currentPayout = edited !== undefined ? edited : pkg.basePayout;
                const hasChanges = edited !== undefined;

                return (
                    <Card key={pkg.key} className="rounded-[24px] border border-gray-100 shadow-sm p-4 h-full bg-white">
                        <CardBody className="p-4">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-[18px] font-bold text-[#001C34]">{pkg.name}</h3>
                                <img src={pkg.icon} className="w-12 h-12 object-contain" alt="" />
                            </div>

                            <div className="flex flex-col gap-2 mb-8">
                                <p className="text-[14px] font-[500] text-[#64748B]">Client Price</p>
                                <p className="text-[24px] font-bold text-[#001C34]">${pkg.clientPrice}</p>
                            </div>

                            <Divider className="my-6 bg-gray-100" />

                            <div className="flex flex-col gap-4 mb-8">
                                <p className="text-[16px] font-bold text-[#001C34]">Base Concierge Payout</p>

                                <div className="flex flex-col gap-2">
                                    <label className="text-[14px] font-[500] text-[#64748B]">Base Amount (Tier 3)</label>
                                    <div className="flex items-center gap-3">
                                        <span className="text-[16px] font-bold text-[#64748B]">$</span>
                                        <Input
                                            type="number"
                                            variant="bordered"
                                            value={currentPayout}
                                            onChange={(e) => handleChange(pkg.key, e.target.value)}
                                            classNames={{
                                                inputWrapper: "h-12 flex-1 rounded-[12px] border-[#EAECF0] hover:border-[#3B82F6] focus-within:border-[#3B82F6] transition-all px-4 bg-white shadow-none",
                                                input: "text-[16px] font-bold text-[#001C34]"
                                            }}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="bg-[#F8F9FB] rounded-[16px] p-6 border border-[#EAECF0] mb-4">
                                <p className="text-[14px] font-[500] text-[#64748B] mb-2">Payout Range (with tier adjustments)</p>
                                <p className="text-[18px] font-bold text-[#001C34] mb-1">${pkg.minPayout} – ${pkg.maxPayout}</p>
                                <p className="text-[14px] text-[#64748B]">{pkg.marginMin} – {pkg.marginMax} margin</p>
                            </div>

                            {hasChanges && (
                                <Button
                                    onClick={() => handleSave(pkg.key)}
                                    className="w-full h-12 bg-[#001C34] text-white rounded-full font-medium text-[14px] transition-all hover:bg-[#002a4d]"
                                >
                                    Save Changes
                                </Button>
                            )}
                        </CardBody>
                    </Card>
                );
            })}
        </div>
    );
}
