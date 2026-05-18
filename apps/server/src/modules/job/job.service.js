// @ts-nocheck
import { Types } from "mongoose";
import { JobModel } from "./job.model.js";
import { JobApplicationModel } from "../job-application/jobApplication.model.js";
import { generateNanoId } from "../../utils/nanoid.js";

function genJobCode() {
  return generateNanoId("WG");
}

function toArray(val) {
  if (!val) return [];
  if (Array.isArray(val)) return val.filter(Boolean).map(String);
  if (typeof val === "string")
    return val
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
  return [];
}

function normalizeJobPayload(payload = {}) {
  // Support BOTH:
  // - frontend modal: briefDescription, responsibilities (string), requiredQualifications (string)
  // - backend schema: description, responsibilities (array)
  const description = payload.description ?? payload.briefDescription ?? "";
  return {
    jobCode: payload.jobCode,
    category: payload.category,
    title: payload.title,
    description,
    jobDescription: payload.jobDescription,
    location: payload.location,
    type: payload.type,
    salaryType: payload.salaryType,
    responsibilities: toArray(payload.responsibilities),
    requiredQualifications: toArray(payload.requiredQualifications),
    preferredQualifications: toArray(payload.preferredQualifications),
    welcomeMessage: payload.welcomeMessage || null,
    aboutCompany: payload.aboutCompany || null,
    status: payload.status ?? "Draft",
  };
}

function buildSearchFilter(search) {
  if (!search) return null;
  return { $text: { $search: search } };
}

export async function createJob(payload, createdBy = null) {
  const normalized = normalizeJobPayload(payload);
  const jobCode = normalized.jobCode || genJobCode();

  const doc = new JobModel({
    ...normalized,
    jobCode,
    createdBy: createdBy ? new Types.ObjectId(createdBy) : null,
    postedAt: normalized.status === "Draft" ? null : new Date(),
  });
  await doc.save({ validateBeforeSave: normalized.status !== "Draft" });

  return doc;
}

export async function listJobs(query, { publicOnly = false } = {}) {
  const { search, status, category, page = 1, limit = 20, onlyActive } = query;

  const filter = {};
  if (publicOnly || onlyActive) filter.status = "Active";
  else if (status) filter.status = status;

  if (category) filter.category = category;

  const searchFilter = buildSearchFilter(search);
  const finalFilter = searchFilter ? { $and: [filter, searchFilter] } : filter;

  const skip = (Number(page) - 1) * Number(limit);

  const [items, total] = await Promise.all([
    JobModel.find(finalFilter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .lean(),
    JobModel.countDocuments(finalFilter),
  ]);

  return {
    items,
    page: Number(page),
    limit: Number(limit),
    total,
    totalPages: Math.ceil(total / Number(limit)),
  };
}

export async function getJobByCode(jobCode) {
  return JobModel.findOne({ jobCode }).lean();
}

export async function updateJobStatus(jobCode, status) {
  return JobModel.findOneAndUpdate(
    { jobCode },
    {
      $set: {
        status,
        postedAt: status === "Draft" ? null : new Date(),
      },
    },
    { new: true }
  ).lean();
}

export async function getJobKpisForFrontend() {
  const [total, active, paused, draft] = await Promise.all([
    JobModel.countDocuments({}),
    JobModel.countDocuments({ status: "Active" }),
    JobModel.countDocuments({ status: "Paused" }),
    JobModel.countDocuments({ status: "Draft" }),
  ]);

  return {
    approvedCount: total,      // All Jobs
    pendingCount: active,      // Active Jobs
    modificationCount: paused, // Paused Jobs
    deniedCount: draft,        // Draft Jobs
  };
}

export async function getJobStats(jobCode) {
  const pipeline = [
    { $match: { jobCode } },
    {
      $group: {
        _id: "$jobCode",
        total: { $sum: 1 },
        newCount: { $sum: { $cond: [{ $eq: ["$status", "New"] }, 1, 0] } },
        shortlistedCount: {
          $sum: { $cond: [{ $eq: ["$status", "Shortlisted"] }, 1, 0] },
        },
        rejectedCount: {
          $sum: { $cond: [{ $eq: ["$status", "Rejected"] }, 1, 0] },
        },
      },
    },
  ];

  const rows = await JobApplicationModel.aggregate(pipeline);
  const row = rows?.[0] || null;

  return {
    applied: row?.total || 0,
    review: row?.newCount || 0,
    interview: row?.shortlistedCount || 0,
    rejected: row?.rejectedCount || 0,
  };
}

export const updateJob = async (jobCode, patch = {}) => {
  const $set = {};

  // only set fields that were actually provided
  if (patch.category !== undefined) $set.category = patch.category;
  if (patch.title !== undefined) $set.title = patch.title;

  // allow either description or briefDescription
  if (patch.description !== undefined) $set.description = patch.description;
  if (patch.briefDescription !== undefined) $set.description = patch.briefDescription;

  if (patch.jobDescription !== undefined) $set.jobDescription = patch.jobDescription;
  if (patch.location !== undefined) $set.location = patch.location;
  if (patch.type !== undefined) $set.type = patch.type;
  if (patch.salaryType !== undefined) $set.salaryType = patch.salaryType;

  // accept either array or newline string
  if (patch.responsibilities !== undefined)
    $set.responsibilities = toArray(patch.responsibilities);

  if (patch.requiredQualifications !== undefined)
    $set.requiredQualifications = toArray(patch.requiredQualifications);

  if (patch.preferredQualifications !== undefined)
    $set.preferredQualifications = toArray(patch.preferredQualifications);

  if (patch.welcomeMessage !== undefined) $set.welcomeMessage = patch.welcomeMessage;
  if (patch.aboutCompany !== undefined) $set.aboutCompany = patch.aboutCompany;

  // if status is edited here, keep postedAt consistent
  if (patch.status !== undefined) {
    $set.status = patch.status;
    $set.postedAt = patch.status === "Draft" ? null : new Date();
  }

  const updated = await JobModel.findOneAndUpdate(
    { jobCode },
    { $set },
    { new: true, runValidators: patch.status !== "Draft" }
  ).lean();

  return updated;
};
