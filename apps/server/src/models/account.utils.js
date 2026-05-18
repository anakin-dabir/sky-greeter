import { ADMIN_ROLES, USER_ROLES } from "@worldwidegreeter/config";
import UserModel from "./user.model.js";
import ConciergeModel from "./concierge.model.js";
import AdminModel from "./admin.model.js";
import { normalizeEmail } from "../utils/index.js";

export const ACCOUNT_MODELS = {
  [USER_ROLES.CUSTOMER]: UserModel,
  [USER_ROLES.CONCIERGE]: ConciergeModel,
};

for (const role of ADMIN_ROLES) ACCOUNT_MODELS[role] = AdminModel;

export const ALL_ACCOUNT_MODELS = [UserModel, ConciergeModel, AdminModel];

const escapeRegex = (value = "") => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const buildExactEmailRegex = (email) => new RegExp(`^${escapeRegex(email)}$`, "i");

export async function findOneByEmail(Model, email, extraFilter = {}) {
  const normalizedEmail = normalizeEmail(email);
  if (!normalizedEmail) return null;

  const exactFilter = { ...extraFilter, email: normalizedEmail };
  const exact = await Model.findOne(exactFilter);
  if (exact) return exact;

  const fallback = await Model.findOne({
    ...extraFilter,
    email: { $regex: buildExactEmailRegex(normalizedEmail) },
  });

  if (fallback?.email && fallback.email !== normalizedEmail) {
    try {
      await Model.updateOne({ _id: fallback._id }, { $set: { email: normalizedEmail } });
      fallback.email = normalizedEmail;
    } catch (error) {
      void error;
    }
  }

  return fallback;
}

export async function existsByEmail(Model, email, extraFilter = {}) {
  const normalizedEmail = normalizeEmail(email);
  if (!normalizedEmail) return false;

  const exact = await Model.exists({ ...extraFilter, email: normalizedEmail });
  if (exact) return true;

  const fallback = await Model.exists({
    ...extraFilter,
    email: { $regex: buildExactEmailRegex(normalizedEmail) },
  });
  return Boolean(fallback);
}

export function getAccountModelByRole(role) {
  return ACCOUNT_MODELS[role];
}

export async function findAccountByEmailAndRoles(email, roles = []) {
  const normalizedEmail = normalizeEmail(email);
  if (!normalizedEmail) return null;

  if (!roles.length) {
    for (const Model of ALL_ACCOUNT_MODELS) {
      const user = await findOneByEmail(Model, normalizedEmail);
      if (user) return user;
    }
    return null;
  }

  const roleSet = new Set(roles);
  const modelToRoles = new Map();
  for (const role of roles) {
    const Model = getAccountModelByRole(role);
    if (!Model) continue;
    if (!modelToRoles.has(Model)) modelToRoles.set(Model, []);
    modelToRoles.get(Model).push(role);
  }

  for (const [Model, modelRoles] of modelToRoles.entries()) {
    const filter = Model === AdminModel ? { role: { $in: modelRoles } } : {};
    const user = await findOneByEmail(Model, normalizedEmail, filter);
    if (user && roleSet.has(user.role)) return user;
  }

  // Backward-compatibility fallback while legacy role records may still exist in users collection.
  const legacy = await findOneByEmail(UserModel, normalizedEmail, { role: { $in: [...roleSet] } });
  if (legacy) return legacy;

  return null;
}

export async function findAccountByIdAndRole(id, role) {
  const Model = getAccountModelByRole(role);
  if (!Model) return null;
  const primary = await Model.findById(id);
  if (primary) return primary;

  // Backward-compatibility fallback for pre-backfill sessions.
  return UserModel.findOne({ _id: id, role });
}

export async function findAccountsByIds(ids, select = null) {
  const users = await UserModel.find({ _id: { $in: ids } }, select || undefined).lean();
  const concierges = await ConciergeModel.find({ _id: { $in: ids } }, select || undefined).lean();
  const admins = await AdminModel.find({ _id: { $in: ids } }, select || undefined).lean();
  const merged = [...users, ...concierges, ...admins];

  const map = new Map(merged.map((u) => [String(u._id), u]));
  return ids.map((id) => map.get(String(id))).filter(Boolean);
}

export async function emailExistsInAnyAccount(email) {
  const normalizedEmail = normalizeEmail(email);
  if (!normalizedEmail) return false;

  for (const Model of ALL_ACCOUNT_MODELS) {
    const existing = await existsByEmail(Model, normalizedEmail);
    if (existing) return true;
  }
  return false;
}
