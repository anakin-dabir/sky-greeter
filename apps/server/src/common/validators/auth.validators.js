import { z } from "zod";
import { emailSchema, passwordSchema, ssnRegex } from "./common.validators.js";
import { ADMIN_ROLES, USER_ROLES } from "@worldwidegreeter/config";

export const registerSchema = z
  .object({
    firstName: z.string().trim().min(1).max(50),
    lastName: z.string().trim().min(1).optional(),
    email: emailSchema,
    phoneNo: z.string().trim(),
    password: passwordSchema,
    role: z.enum([USER_ROLES.CUSTOMER, USER_ROLES.CONCIERGE]).optional(),
    ssn: z.string().optional(),
    city: z.string().optional(),
    country: z.string().optional(),
    address: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.role === USER_ROLES.CONCIERGE) {
      if (!data.ssn) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "SSN is required for Concierge accounts",
          path: ["ssn"],
        });
      } else if (!ssnRegex.test(data.ssn)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Invalid SSN format (XXX-XX-XXXX)",
          path: ["ssn"],
        });
      }

      if (!data.city) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "City is required for Concierge accounts",
          path: ["city"],
        });
      }
    }
  })
  .transform(data => {
    const { ssn, city, country, address, ...rest } = data;
    return {
      ...rest,
      address: {
        address: address,
        city: city,
        country: country,
      },
      legal: data.role === USER_ROLES.CONCIERGE && ssn ? { ssn: ssn } : undefined,
    };
  });

export const loginSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  userAgent: z.string().optional(),
});

export const changePasswordSchema = z
  .object({
    password: passwordSchema,
    newPassword: passwordSchema,
  })
  .refine(val => val.newPassword !== val.password, {
    message: "New password must be different from the old password",
    path: ["newPassword"],
  });

export const oAuthSchema = z.object({
  accessToken: z.string().trim(),
});

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const resetPasswordSchema = z.object({
  token: z
    .string({
      required_error: "Reset token is required",
    })
    .min(10, "Invalid reset token"),

  password: passwordSchema,
});

export const createInternalUserSchema = z.object({
  firstName: z.string().min(1, "First Name is required"),
  lastName: z.string().optional(),
  email: emailSchema,
  phoneNo: z.string().min(1, "Phone Number is required"),
  role: z.enum([...ADMIN_ROLES, USER_ROLES.CONCIERGE]).optional(),
  ssn: z.string().optional(),

  profile: z
    .object({
      bio: z.string().max(500).optional(),
    })
    .optional(),
  address: z
    .object({
      city: z.string().trim().min(1, "City is required"),
      country: z.string().optional(),
      address: z.string().optional(),
    })
    .optional(),
});

export const updateInternalUserSchema = z.object({
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  phoneNo: z.string().optional(),
  role: z.enum([...ADMIN_ROLES, USER_ROLES.CONCIERGE]).optional(),

  profile: z
    .object({
      bio: z.string().optional(),
      status: z.string().optional(),
    })
    .optional(),
  address: z
    .object({
      city: z.string().optional(),
      country: z.string().optional(),
      address: z.string().optional(),
    })
    .optional(),
  moderation: z
    .object({
      isSuspended: z.boolean().optional(),
      suspendReason: z.string().optional(),
      suspendedAt: z.coerce.date().optional(),
    })
    .optional(),
});

export const getAdminUsersSchema = z.object({
  page: z.string().optional(),
  limit: z.string().optional(),
  "address._city": z.string().optional(),
  statusMode: z.enum(["live", "stored"]).optional(),
  status: z.string().trim().optional(),
});

export const updatePushTokenSchema = z.object({
  deviceId: z.string().trim().min(1, "Device ID is required"),
  token: z.string().trim().min(1, "FCM Token is required"),
  platform: z.enum(["android", "ios"]),
  voipToken: z.string().trim().min(1).nullish(),
});
