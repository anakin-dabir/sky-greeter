import { model } from "mongoose";
import { USER_ROLES } from "@worldwidegreeter/config";
import { createAccountSchema } from "./account.schema.js";

const userSchema = createAccountSchema({
  roleEnum: [USER_ROLES.CUSTOMER],
  defaultRole: USER_ROLES.CUSTOMER,
  immutableRole: true,
});

// userSchema.index({ email: 1 });
// userSchema.index({ role: 1, firstName: 1, createdAt: -1 });
// userSchema.index({ role: 1, lastName: 1, createdAt: -1 });
// userSchema.index(
//   { "address._city": 1, _id: -1 },
//   { name: "concierge_city_cursor_idx", partialFilterExpression: { role: USER_ROLES.CONCIERGE, "address._city": { $type: "string" } } }
// );

export default model("User", userSchema);
