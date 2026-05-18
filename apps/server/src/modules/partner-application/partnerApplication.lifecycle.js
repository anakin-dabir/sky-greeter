import { AppError } from "../../response/index.js";

export const PARTNER_APPLICATION_STATUS = {
  PENDING: "pending",
  MODIFICATION: "modification",
  APPROVED: "approved",
  DENIED: "denied",
  ARCHIVED: "archived",
};

export const ALLOWED_TRANSITIONS = {
  pending: ["approved", "denied", "modification"],
  modification: ["denied"],   
  approved: ["archived", "modification"],
  denied: ["archived"],
  archived: [],
};


export function assertValidTransition(from, to) {
  const allowed = ALLOWED_TRANSITIONS[from] || [];
  if (!allowed.includes(to)) {
    throw new AppError(`Invalid status transition: ${from} → ${to}`, 409);
  }
}
