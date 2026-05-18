// @ts-nocheck
import * as jobService from "./job.service.js";

const getUserId = (req) => req?.user?._id || req?.user?.id || null;

export const createJobController = async (req, res, next) => {
  try {
    const createdBy = getUserId(req);
    const job = await jobService.createJob(req.body, createdBy);
    return res.status(201).json({ message: "Job created", data: job });
  } catch (err) {
    return next(err);
  }
};

export const listJobsController = async (req, res, next) => {
  try {
    const result = await jobService.listJobs(req.query, { publicOnly: false });

    const itemsWithStats = await Promise.all(
      (result.items || []).map(async (job) => {
        const stats = await jobService.getJobStats(job.jobCode);
        return { ...job, ...stats };
      })
    );

    return res.json({
      message: "Jobs fetched",
      data: { ...result, items: itemsWithStats },
    });
  } catch (err) {
    return next(err);
  }
};

export const getJobController = async (req, res, next) => {
  try {
    const job = await jobService.getJobByCode(req.params.jobCode);
    if (!job) return res.status(404).json({ message: "Job not found" });

    const stats = await jobService.getJobStats(job.jobCode);
    return res.json({ message: "Job fetched", data: { ...job, ...stats } });
  } catch (err) {
    return next(err);
  }
};

export const updateJobController = async (req, res, next) => {
  try {
    const jobCode = req.params.jobCode;

    const allowed = [
      "category",
      "title",
      "description",
      "jobDescription",
      "location",
      "type",
      "salaryType",
      "responsibilities",
      "requiredQualifications",
      "preferredQualifications",
      "status",
    ];

    const patch = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) patch[key] = req.body[key];
    }

    const updated = await jobService.updateJob(jobCode, patch);
    if (!updated) return res.status(404).json({ message: "Job not found" });

    return res.json({ message: "Job updated", data: updated });
  } catch (err) {
    return next(err);
  }
};


export const updateJobStatusController = async (req, res, next) => {
  try {
    const { status } = req.body;
    const updated = await jobService.updateJobStatus(req.params.jobCode, status);
    if (!updated) return res.status(404).json({ message: "Job not found" });
    return res.json({ message: "Job status updated", data: updated });
  } catch (err) {
    return next(err);
  }
};

export const getKpisController = async (req, res, next) => {
  try {
    const kpis = await jobService.getJobKpisForFrontend();
    return res.json({ message: "KPIs fetched", data: kpis });
  } catch (err) {
    return next(err);
  }
};

// PUBLIC (website)
export const listPublicJobsController = async (req, res, next) => {
  try {
    const result = await jobService.listJobs(req.query, { publicOnly: true });
    return res.json({ message: "Public jobs fetched", data: result });
  } catch (err) {
    return next(err);
  }
};

export const getPublicJobController = async (req, res, next) => {
  try {
    const job = await jobService.getJobByCode(req.params.jobCode);
    if (!job || job.status !== "Active")
      return res.status(404).json({ message: "Job not found" });

    return res.json({ message: "Public job fetched", data: job });
  } catch (err) {
    return next(err);
  }
};
