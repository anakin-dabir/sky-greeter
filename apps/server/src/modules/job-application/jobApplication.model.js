// @ts-check
import mongoose from "mongoose";

const { Schema } = mongoose;

const APPLICATION_STATUSES = ["New", "Shortlisted", "Approved", "Rejected"];

const WorkExperienceSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    duration: { type: String, required: true, trim: true },
    details: { type: [String], default: [] },
  },
  { _id: false }
);

const JobApplicationSchema = new Schema(
  {
    job: { type: Schema.Types.ObjectId, ref: "Job", required: true, index: true },
    jobCode: { type: String, required: true, index: true },

    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true, index: true },
    phone: { type: String, required: true, trim: true },

    residentialAddress: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    country: { type: String, required: true, trim: true },

    languagesSpoken: { type: [String], default: [] },
    availability: { type: String, required: true, trim: true },
    proofOfWork: { type: [String], default: [] },

    workExperience: { type: [WorkExperienceSchema], default: [] },

    resumeUrl: { type: String, required: true, trim: true },
    professionalPhotoUrl: { type: String, default: null, trim: true },

    status: { type: String, enum: APPLICATION_STATUSES, default: "New", index: true },
    appliedAt: { type: Date, default: () => new Date(), index: true },
    decisionAt: { type: Date, default: null },

    // Optional admin note (why rejected, etc.)
    decisionNote: { type: String, default: null, trim: true },

    reviewedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

// prevent duplicate applications by email per job
JobApplicationSchema.index({ job: 1, email: 1 }, { unique: true });

export const JobApplicationModel =
  mongoose.models.JobApplication || mongoose.model("JobApplication", JobApplicationSchema);

export const JOB_APPLICATION_ENUMS = { APPLICATION_STATUSES };
