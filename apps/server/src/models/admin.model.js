import { model } from "mongoose";
import { ADMIN_ROLES } from "@worldwidegreeter/config";
import { createAccountSchema } from "./account.schema.js";

const adminSchema = createAccountSchema({
  roleEnum: ADMIN_ROLES,
  defaultRole: ADMIN_ROLES[0],
});

export default model("Admin", adminSchema, "admins");
