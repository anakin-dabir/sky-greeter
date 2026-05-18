export const PAYOUT_STATUSES = {
  PENDING: "PENDING",
  COMPLETED: "COMPLETED",
  REJECTED: "REJECTED",
};
export const PAYOUT_STATUSES_ENUM = Object.keys(PAYOUT_STATUSES);
export const PAYOUT_STATUSES_OPTIONS = [
  { label: "Pending", value: PAYOUT_STATUSES.PENDING },
  { label: "Completed", value: PAYOUT_STATUSES.COMPLETED },
  { label: "Rejected", value: PAYOUT_STATUSES.REJECTED },
];

export const PAYOUT_METHODS = {
  BANK_TRANSFER: "BANK_TRANSFER",
  PAYPAL: "PAYPAL",
  CARD: "CARD",
};
export const PAYOUT_METHODS_ENUM = Object.keys(PAYOUT_METHODS);
export const PAYOUT_METHOD_OPTIONS = [
  { label: "Bank Transfer(2-3days, 5% fee)", value: PAYOUT_METHODS.BANK_TRANSFER },
  { label: "Paypal (instant, 3% fee)", value: PAYOUT_METHODS.PAYPAL },
  { label: "Card (1-2days, 3% fee)", value: PAYOUT_METHODS.CARD },
];
