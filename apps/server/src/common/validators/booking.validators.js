import { z } from "zod";
import { BOOKING_STATUSES_MAP, INTERNAL_BOOKING_STATUSES_MAP, PAYMENT_STATUSES_ENUM, RESERVATION_TYPE_ENUM, SERVICE_TYPES_ENUM } from "@worldwidegreeter/config";
import { coordinateSchema, emailSchema, numberSchema, objectIdSchema } from "./common.validators.js";

const PACKAGE_TIERS = ["SILVER", "GOLD", "PLATINUM", "DIAMOND"];
const AIRPORT_TIERS = ["TIER_1", "TIER_2", "TIER_3", "TIER_4"];
const ratingSchema = z.coerce.number().min(1).max(5);
const flightTypeSchema = z.enum(["Domestic", "International"]);
const passengerGenderSchema = z.enum(["Male", "Female", "Other"]);

const trimToUndefined = value => {
  if (value === null || value === undefined) return undefined;
  if (typeof value !== "string") return value;

  const trimmed = value.trim();
  return trimmed.length ? trimmed : undefined;
};

const requiredText = (field, max = 120) => z.string().trim().min(1, `${field} is required`).max(max, `${field} must be at most ${max} characters`);
const optionalText = (max = 120) => z.preprocess(trimToUndefined, z.string().max(max, `Must be at most ${max} characters`).optional());
const phoneSchema = z
  .string()
  .trim()
  .min(7, "Phone number is too short")
  .max(20, "Phone number is too long")
  .regex(/^[0-9+\-() ]+$/, "Invalid phone number format");
const requiredDateSchema = z
  .any()
  .refine(value => value !== null && value !== undefined && value !== "", "Flight date and time is required")
  .pipe(z.coerce.date())
  .refine(value => !Number.isNaN(value.getTime()), "Invalid flight date and time");
const optionalDateSchema = z.preprocess(
  value => (value === null || value === "" ? undefined : value),
  z
    .coerce
    .date()
    .optional()
    .refine(value => !value || !Number.isNaN(value.getTime()), "Invalid date")
);

export const bookingSchema = z
  .object({
    reservationType: z.enum(RESERVATION_TYPE_ENUM),
    serviceType: z.enum(SERVICE_TYPES_ENUM),
    flight: z
      .object({
        airport: z.object({
          name: requiredText("Airport name", 120),
          code: requiredText("Airport code", 4)
            .toUpperCase()
            .regex(/^[A-Z0-9]{3,4}$/, "Airport code must be a valid IATA/ICAO code"),
          city: requiredText("Airport city", 80),
          ...coordinateSchema.shape,
        }),

        type: flightTypeSchema,
        flightNo: requiredText("Flight number", 16).regex(/^[A-Za-z0-9-]+$/, "Flight number can only contain letters, numbers and hyphens"),
        airline: requiredText("Airline", 80),
        dateTime: requiredDateSchema,
        driverDropoff: z.boolean(),
        driver: z
          .object({
            companyName: optionalText(120),
            confirmationNo: optionalText(120),
            name: optionalText(120),
            phoneNo: z.preprocess(trimToUndefined, phoneSchema.optional()),
          })
          .optional(),
      }),
    passenger: z.object({
      pnr: optionalText(40),
      firstName: requiredText("Passenger first name", 80),
      lastName: requiredText("Passenger last name", 80),
      gender: z.preprocess(trimToUndefined, passengerGenderSchema.optional()),
      age: z.coerce.number().int().min(1, "Age must be at least 1").max(120, "Age must be at most 120"),
      language: requiredText("Passenger language", 32),
      email: emailSchema,
      phoneNo: phoneSchema,
      note: optionalText(500),
    }),

    extras: z.object({
      adults: z.coerce.number().int().min(1).default(1),
      children: z.coerce.number().int().min(0).default(0),
      infants: z.coerce.number().int().min(0).default(0),
      bags: z.coerce.number().int().min(0).default(0),
      pets: z.coerce.number().int().min(0).default(0),
    }),
    coordination: z
      .object({
        dropOff: z
          .object({
            locationType: optionalText(120),
            terminal: optionalText(120),
            zone: optionalText(120),
            date: optionalDateSchema,
            time: optionalText(20),
          })
          .optional(),
        emergencyContact: z
          .object({
            name: optionalText(120),
            phone: z.preprocess(trimToUndefined, phoneSchema.optional()),
          })
          .optional(),
        additionalInstructions: optionalText(1000),
      })
      .optional(),
    pricing: z
      .object({
        packageTier: z.enum(PACKAGE_TIERS).optional(),
        airportTier: z.enum(AIRPORT_TIERS).optional(),
        addOns: z
          .array(
            z.object({
              key: z.string().trim().min(1),
              quantity: z.number().int().positive().optional(),
              travelers: z.number().int().positive().optional(),
            })
          )
          .optional(),
        isPeakWindow: z.boolean().optional(),
        corporateAccountId: z.string().trim().optional(),
        serviceMarginPct: z.number().min(0).optional(),
        taxRatePct: z.number().min(0).optional(),
        manualFinalTotal: z.number().min(0).optional(),
      })
      .optional(),
  })
  .strict()
  .superRefine((value, ctx) => {
    if (!value.flight?.driverDropoff) return;

    if (!value.flight.driver) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["flight", "driver"],
        message: "Driver details are required when driver drop-off is enabled",
      });
      return;
    }

    if (!value.flight.driver.companyName) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["flight", "driver", "companyName"],
        message: "Driver company name is required when driver drop-off is enabled",
      });
    }

    if (!value.flight.driver.name) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["flight", "driver", "name"],
        message: "Driver name is required when driver drop-off is enabled",
      });
    }

    if (!value.flight.driver.phoneNo) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["flight", "driver", "phoneNo"],
        message: "Driver phone number is required when driver drop-off is enabled",
      });
    }
  });

export const bookingStatusSchema = z.object({
  id: objectIdSchema,
});

export const flightValidationSchema = z.object({
  flightNo: requiredText("Flight number", 16).regex(/^[A-Za-z0-9- ]+$/, "Flight number can only contain letters, numbers, spaces and hyphens"),
  airportCode: z.string().trim().max(8).optional(),
  reservationType: z.enum(["departing", "arrival", "connecting"]).optional(),
});

export const bookingQuerySchema = z
  .object({
    page: z.string().optional(),
    limit: z.string().optional(),
    user: objectIdSchema.optional(),
    // allow frontend 'all' option (value is 'all') in addition to known status enums
    status: z.enum(BOOKING_STATUSES_MAP).optional(),
    subStatus: z.enum(INTERNAL_BOOKING_STATUSES_MAP).optional(),
    dispatchStatus: z.enum(["PENDING", "UNASSIGNED", "ASSIGNED", "ACCEPTED", "ON_THE_WAY", "EN_ROUTE", "ON_LOCATION", "ON_SITE", "IN_PROGRESS", "WITH_CLIENT", "COMPLETED", "DONE", "NO_SHOW"]).optional(),
    search: z.string().optional(),
    searchIn: z.enum(["bookingId", "passenger", "location"]).optional(),

    createdAt: z.object({ gte: z.coerce.date().optional(), lte: z.coerce.date().optional() }).optional(),
    "flight.dateTime": z.object({ gte: z.coerce.date().optional(), lte: z.coerce.date().optional() }).optional(),
  });

export const customerDashboardBookingQuerySchema = z
  .object({
    page: z.string().optional(),
    limit: z.string().optional(),
    tab: z.enum(["upcoming", "past", "cancelled"]).optional(),
    status: z.enum(BOOKING_STATUSES_MAP).optional(),
    search: z.string().optional(),
    startDate: z.coerce.date().optional(),
    endDate: z.coerce.date().optional(),
  })
  .strict();

export const customerDashboardBookingIdSchema = z.object({
  id: z.string().trim().min(1),
});

export const bookingAndUserIdSchema = z.object({
  bookingId: objectIdSchema,
  userId: objectIdSchema,
});

export const numericPaginationSchema = z
  .object({
    page: z.string().optional(),
    limit: z.string().optional(),
  })
  .strict();

export const acceptCancellationSchema = z.object({
  bookingId: objectIdSchema,
  refundAmount: z.number().optional(),
});

export const rejectCancellationSchema = z.object({
  bookingId: objectIdSchema,
  reason: z.string().trim().optional(),
});

export const markCompleteSchema = z.object({
  bookingId: objectIdSchema,
  rating: ratingSchema.optional(),
});

export const updateConciergeAssignmentStatusSchema = z.object({
  status: z.enum(["ACCEPTED", "IN_PROGRESS", "EN_ROUTE", "ON_SITE", "WITH_CLIENT", "COMPLETED"]),
  serviceDurationSeconds: z.coerce.number().int().min(0).optional(),
});

export const confirmConciergeSeenSchema = z.object({
  bookingId: objectIdSchema,
});

export const updateBookingSchema = z.object({
  passenger: z
    .object({
      firstName: z.string().optional(),
      lastName: z.string().optional(),
      phoneNo: z.string().optional(),
      email: emailSchema.optional(),
    })
    .optional(),
  flight: z
    .object({
      flightNo: z.string().optional(),
      airline: z.string().optional(),
      dateTime: z.string().datetime().optional(),
    })
    .optional(),

  serviceType: z.string().optional(),
  price: z
    .object({
      basePrice: numberSchema.optional(),
    })
    .optional(),
  dispatchNotes: z.string().optional(),
  backupConcierge: objectIdSchema.optional(),
  backupConciergeReason: z.string().trim().max(1000).optional(),
});

export const modifyBookingSchema = z.object({
  flight: z
    .object({
      flightNo: z.string().trim().optional(),
      dateTime: z.string().datetime().optional(),
      gate: z.string().trim().optional(),
      terminal: z.string().trim().optional(),
    })
    .optional(),
  pickupLocation: z.string().trim().optional(),
  dropOffLocation: z.string().trim().optional(),
  specialInstructions: z.string().trim().optional(),
});

export const rateConciergeSchema = z.object({
  bookingId: objectIdSchema,
  rating: ratingSchema,
  recommendation: z.string().trim().max(2000).optional(),
});

export const rateClientSchema = z.object({
  bookingId: objectIdSchema,
  rating: ratingSchema,
  recommendation: z.string().trim().max(2000).optional(),
});

export const updateLocationSchema = coordinateSchema;

export const updateBookingStatusSchema = z.object({
  status: z.enum(BOOKING_STATUSES_MAP).optional(),
  subStatus: z.enum(INTERNAL_BOOKING_STATUSES_MAP).optional(),
});

export const updateBookingPaymentStatusSchema = z.object({
  status: z.enum(PAYMENT_STATUSES_ENUM),
  note: z.string().trim().optional(),
  receiptId: z.string().trim().optional(),
  receiptUrl: z.string().trim().optional(),
});
