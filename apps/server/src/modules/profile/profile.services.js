import { ADMIN_ROLES } from "@worldwidegreeter/config";
import { AdminModel, ConciergeModel, UserModel, findAccountsByIds } from "../../models/index.js";

export function findUserProfile(userId, select) {
  return UserModel.findById(userId, select)
    .lean()
    .then((doc) => doc || ConciergeModel.findById(userId, select).lean())
    .then((doc) => doc || AdminModel.findById(userId, select).lean());
}

const PREFERENCE_DEFAULT = "_id email role notificationPreferences notificationSubscriptions";

export function getUserNotificationPrefs(userId, select) {
  const projection = select || PREFERENCE_DEFAULT;
  return UserModel.findById(userId, projection)
    .lean()
    .then((doc) => doc || ConciergeModel.findById(userId, projection).lean())
    .then((doc) => doc || AdminModel.findById(userId, projection).lean());
}

export function getAdminNotificationPrefs(select) {
  const projection = select || PREFERENCE_DEFAULT;
  return Promise.all([
    AdminModel.find({}, projection).lean(),
    UserModel.find({ role: { $in: ADMIN_ROLES } }, projection).lean(),
  ]).then(([admins, legacyAdmins]) => [...admins, ...legacyAdmins]);
}

export async function getUserAndAdminNotificationPerfs(userId, select) {
  const [user, admins] = await Promise.all([
    UserModel.findById(userId, select || PREFERENCE_DEFAULT).lean(),
    getAdminNotificationPrefs(select || PREFERENCE_DEFAULT),
  ]);

  return [user, ...admins].filter(Boolean);
}

export async function getUserAndConciergeNotificationPerfs(userId, conciergeId, select) {
  const [user, concierge] = await Promise.all([
    UserModel.findById(userId, select || PREFERENCE_DEFAULT).lean(),
    ConciergeModel.findById(conciergeId, select || PREFERENCE_DEFAULT)
      .lean()
      .then((doc) => doc || UserModel.findOne({ _id: conciergeId, role: "CONCIERGE" }, select || PREFERENCE_DEFAULT).lean()),
  ]);
  return [user, concierge].filter(Boolean);
}

export function updateNotificationLastReadAt(userId) {
  const update = { $set: { "notification.lastReadAt": new Date() } };
  const options = { new: true, projection: { _id: 1, "notification.lastReadAt": 1 } };

  return UserModel.findOneAndUpdate({ _id: userId }, update, options)
    .lean()
    .then((doc) => doc || ConciergeModel.findOneAndUpdate({ _id: userId }, update, options).lean())
    .then((doc) => doc || AdminModel.findOneAndUpdate({ _id: userId }, update, options).lean());
}

export async function getUsersNotificationPerfs(userIds, select) {
  return findAccountsByIds(userIds, select || PREFERENCE_DEFAULT);
}
