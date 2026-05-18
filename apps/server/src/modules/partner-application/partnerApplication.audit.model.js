import { Schema, model } from "mongoose";

const PartnerApplicationAuditSchema = new Schema(
  {
    applicationId: {
      type: Schema.Types.ObjectId,
      ref: "PartnerApplication",
      required: true,
      index: true,
    },

    actorId: {
      type: Schema.Types.ObjectId,
      ref: "Admin",
      required: true,
    },

    actorRole: {
      type: String,
      required: true,
    },

    action: {
      type: String,
      enum: [
        "APPROVED",
        "DENIED",
        "REQUESTED_MODIFICATION",
        "DELETED",
        "RESUBMITTED",
        "ARCHIVED",
      ],
      required: true,
    },

    fromStatus: {
      type: String,
      required: true,
    },

    toStatus: {
      type: String,
      required: true,
    },

    message: String,
  },
  { timestamps: true }
);

export const PartnerApplicationAudit = model(
  "PartnerApplicationAudit",
  PartnerApplicationAuditSchema
);
