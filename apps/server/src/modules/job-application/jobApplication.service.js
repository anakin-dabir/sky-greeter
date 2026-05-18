// @ts-nocheck
import { Types } from "mongoose";
import { JobApplicationModel } from "./jobApplication.model.js";
import { JobModel } from "../job/job.model.js";
// import { sendTemplateEmail } from "../../mailer/index.js"; // do later

function buildSearchFilter(search) {
  if (!search) return null;
  const rx = new RegExp(search, "i");
  return {
    $or: [
      { name: rx },
      { email: rx },
      { phone: rx },
      { residentialAddress: rx },
      { city: rx },
      { country: rx },
    ],
  };
}

export async function createJobApplication(payload) {
  // 1) jobCode MUST exist
  const jobCode = payload?.jobCode;
  if (!jobCode) {
    const err = new Error("jobCode is required");
    err.statusCode = 400;
    throw err;
  }

  // 2) Ensure job exists + active
  const job = await JobModel.findOne({ jobCode }).lean();
  if (!job) {
    const err = new Error("Job not found");
    err.statusCode = 404;
    throw err;
  }
  if (job.status !== "Active") {
    const err = new Error("This job is not accepting applications.");
    err.statusCode = 400;
    throw err;
  }

  // 3) Create application with REQUIRED model fields
  const { jobCode: _, ...rest } = payload;

  const doc = await JobApplicationModel.create({
    ...rest,
    job: job._id,
    jobCode: job.jobCode,

    status: "New",
    appliedAt: new Date(),
    decisionAt: null,
    decisionNote: null,
    reviewedBy: null,
  });

  return doc;
}

export async function listApplications(query) {
  const { jobCode, status, search, page = 1, limit = 20 } = query;

  const filter = {};
  if (jobCode) filter.jobCode = jobCode;
  if (status) filter.status = status;

  const searchFilter = buildSearchFilter(search);
  const finalFilter = searchFilter ? { $and: [filter, searchFilter] } : filter;

  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    JobApplicationModel.find(finalFilter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    JobApplicationModel.countDocuments(finalFilter),
  ]);

  return {
    items,
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  };
}

export async function updateApplicationStatus(applicationId, status, decidedByUserId = null, decisionNote = null) {
  const decisionAt = status === "Approved" || status === "Rejected" ? new Date() : null;

  const updated = await JobApplicationModel.findByIdAndUpdate(
    applicationId,
    {
      $set: {
        status,
        decisionAt,
        decisionNote: decisionNote ?? null,
        reviewedBy: decidedByUserId ? new Types.ObjectId(decidedByUserId) : null,
      },
    },
    { new: true }
  ).lean();

  if (!updated) {
    const err = new Error("Application not found");
    err.statusCode = 404;
    throw err;
  }

  // Email later (same pattern as partner-applications)
  // if (status === "Approved" || status === "Rejected") { ... }

  return updated;
}
