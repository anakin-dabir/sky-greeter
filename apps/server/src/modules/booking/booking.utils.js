export const FINANCE_CONFIG = {
  CONCIERGE_COMMISSION_RATE: 0.8,
  PLATFORM_FEE_RATE: 0.2,
};
export const calculateSplit = totalAmount => {
  const amount = Number(totalAmount);

  const conciergeEarnings = amount * FINANCE_CONFIG.CONCIERGE_COMMISSION_RATE;
  const platformFee = amount * FINANCE_CONFIG.PLATFORM_FEE_RATE;

  return {
    conciergeEarnings: Math.round((conciergeEarnings + Number.EPSILON) * 100) / 100,
    platformFee: Math.round((platformFee + Number.EPSILON) * 100) / 100,
  };
};
