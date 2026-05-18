import { model } from "mongoose";
import { USER_ROLES } from "@worldwidegreeter/config";
import { createAccountSchema } from "./account.schema.js";

const conciergeSchema = createAccountSchema({
  roleEnum: [USER_ROLES.CONCIERGE],
  defaultRole: USER_ROLES.CONCIERGE,
  immutableRole: true,
});

conciergeSchema.add({
  stats: {
    totalJobs: { type: Number, default: 0 },
    totalEarnings: { type: Number, default: 0 },
    completionRate: { type: Number, default: 0 },
    onTimeRate: { type: Number, default: 0 },
    satisfactionRate: { type: Number, default: 0 },
    acceptedJobs: { type: Number, default: 0 },
    rejectedJobs: { type: Number, default: 0 },
    activeJobs: { type: Number, default: 0 },
  },
});

export default model("Concierge", conciergeSchema, "concierges");
