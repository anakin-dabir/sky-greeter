import { Schema } from "mongoose";
import { AUTH_PROVIDERS, AUTH_PROVIDERS_ENUM, LANGUAGE_CODES, getNotificationEventsForRole } from "@worldwidegreeter/config";
import { compareValue, decryptSSN, encryptSSN, hashValue } from "../utils/index.js";
import { slugifyCity } from "../../../../packages/ui/src/utils/slugifyCity.js";

function ensureFullImageUrl(url) {
  if (!url || typeof url !== "string") return url;
  if (/^https?:\/\//i.test(url)) return url;
  const base = process.env.API_BASE_URL || `http://localhost:${process.env.PORT || 5000}`;
  return url.startsWith("/") ? `${base}${url}` : `${base}/public/images/${url}`;
}

/**
 * Build the shared account schema used by customer, concierge, and admin collections.
 * @param {{ roleEnum: string[], defaultRole: string, immutableRole?: boolean }} options
 */
export function createAccountSchema({ roleEnum, defaultRole, immutableRole = false }) {
  const schema = new Schema(
    {
      verified: { type: Boolean, default: false },
      role: { type: String, enum: roleEnum, default: defaultRole, immutable: immutableRole },
      email: { type: String, unique: true, trim: true, lowercase: true },
      phoneNo: { type: String },
      firstName: { type: String },
      lastName: { type: String, default: "" },
      img_url: { type: String },
      ssn: { type: String },
      password: { type: String },
      authProvider: { type: String, enum: AUTH_PROVIDERS_ENUM, default: AUTH_PROVIDERS.SKY_GREETER },
      address: {
        address: { type: String, default: "" },
        city: { type: String, default: "" },
        _city: { type: String, default: "" },
        country: { type: String, default: "" },
        zipCode: { type: String, default: "" },
        phoneNo: { type: String, default: "" },
      },
      profile: {
        specialRequest: { type: String },
        bio: { type: String },
        languages: [String],
        status: { type: String, default: "AVAILABLE" },
      },
      userPreferences: {
        enableTwoFactorAuth: { type: Boolean, default: false },
        twoFactorAuthSecret: { type: String },
        language: { type: String, default: LANGUAGE_CODES.en },
        timezone: { type: String },
        autoLogoutMinutes: { type: Number, default: 30 },
        currency: { type: String, default: "USD" },
      },
      privacyPreferences: {
        dataSharing: { type: Boolean, default: true },
        showRatings: { type: Boolean, default: true },
        profileVisibility: { type: Boolean, default: true },
        marketingCommunications: { type: Boolean, default: true },
      },
      notificationPreferences: {
        deliveryMethods: {
          realtime: { type: Boolean, default: true },
          push: { type: Boolean, default: false },
          email: { type: Boolean, default: false },
        },
        events: { type: Object, default: {} },
      },
      verification: {
        token: { type: String },
        otp: { type: String },
        exp: { type: Number },
        requestedAt: { type: Date },
        resendCount: { type: Number, default: 0 },
        verifiedAt: { type: Date },
      },
      reset: {
        token: { type: String },
        otp: { type: String },
        exp: { type: Number },
        requestedAt: { type: Date },
        resendCount: { type: Number, default: 0 },
        resettedAt: { type: Date },
      },
      legal: {
        ssn: { type: String },
      },
      moderation: {
        isFlagged: { type: Boolean, default: false },
        flagReason: { type: String },
        flaggedAt: { type: Date },
        isSuspended: { type: Boolean, default: false },
        suspendReason: { type: String },
        suspendedAt: { type: Date },
      },
      notification: { lastReadAt: { type: Date } },
      notificationSubscriptions: {
        mobile: [
          {
            _id: false,
            token: { type: String, required: true },
            deviceId: { type: String },
            platform: { type: String, enum: ["android", "ios"] },
            sessionId: { type: Schema.Types.ObjectId, ref: "Session" },
            exp: { type: Number },
          },
        ],
        web: [
          {
            _id: false,
            endpoint: { type: String },
            keys: {
              p256dh: { type: String },
              auth: { type: String },
            },
            device: { type: String },
          },
        ],
      },
    },
    {
      timestamps: true,
      toJSON: {
        transform(_, ret) {
          if (ret.img_url) ret.img_url = ensureFullImageUrl(ret.img_url);
          if (ret.password) delete ret.password;
          if (ret.authProvider) delete ret.authProvider;
          if (ret.userPreferences && ret.userPreferences.twoFactorAuthSecret) {
            delete ret.userPreferences.twoFactorAuthSecret;
          }
          if (ret.reset) delete ret.reset;
          if (ret.verification) delete ret.verification;
          delete ret?.verified;
          if (ret.notificationSubscriptions) delete ret.notificationSubscriptions;
          if (ret.ssn) delete ret.ssn;
          if (ret.role === "CUSTOMER" && ret.profile) delete ret.profile.status;
          if (ret.legal && ret.legal.ssn) {
            const decruptedSSN = decryptSSN(ret.legal.ssn);
            const maskedSSN = decruptedSSN ? `***-**-${decruptedSSN.slice(-4)}` : "";
            ret.legal.ssn = maskedSSN;
          }

          return ret;
        },
      },
    }
  );

  schema.pre("save", async function (next) {
    if (this.isNew) this.notificationPreferences.events = getNotificationEventsForRole(this.role);
    if (this.isModified("password") && this.password) this.password = await hashValue(this.password);
    if (this.isModified("address.city") && this.address.city) this.address._city = slugifyCity(this.address.city);
    if (this.isModified("legal.ssn") && this.legal.ssn) this.legal.ssn = encryptSSN(this.legal.ssn);

    next();
  });

  schema.methods.comparePassword = async function (value) {
    if (typeof this.password != "string") return false;
    return compareValue(value, this.password);
  };

  return schema;
}
