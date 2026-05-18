// @ts-check
import mongoose from "mongoose";

const { Schema } = mongoose;

const JOB_STATUSES = ["Active", "Paused", "Draft"]; // match your UI
const JOB_LOCATIONS = ["All", "Remote", "Onsite", "100% Remote", "Hybrid"];
const JOB_TYPES = ["Full-Time", "Part-Time", "Contract", "Internship", "Temporary"];

const JobSchema = new Schema(
  {
    jobCode: { type: String, required: true, unique: true, index: true }, // "R-30454"
    category: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },

    // UI uses "description" for brief description
    description: { type: String, required: true, trim: true, maxlength: 500 },

    // long description (you have jobDescription in modal)
    jobDescription: { type: String, required: true, trim: true, maxlength: 2000 },

    location: { type: String, enum: JOB_LOCATIONS, required: true },
    type: { type: String, enum: JOB_TYPES, required: true },
    salaryType: { type: String, required: true, trim: true },

    responsibilities: { type: [String], default: [] },
    requiredQualifications: { type: [String], default: [] },
    preferredQualifications: { type: [String], default: [] },

    welcomeMessage: { type: String, default: null, trim: true, maxlength: 150 },
    aboutCompany: { type: String, default: null, trim: true, maxlength: 2000 },

    status: { type: String, enum: JOB_STATUSES, default: "Draft", index: true },

    // Useful metadata
    postedAt: { type: Date, default: null },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
    updatedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

// Helpful indexes for search
JobSchema.index({ title: "text", category: "text", description: "text", jobDescription: "text" });

export const JobModel = mongoose.models.Job || mongoose.model("Job", JobSchema);
export const JOB_ENUMS = { JOB_STATUSES, JOB_LOCATIONS, JOB_TYPES };
