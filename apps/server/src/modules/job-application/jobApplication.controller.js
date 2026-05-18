// @ts-nocheck
import { AppError, catchAsync, sendResponse } from "../../response/index.js";
import { unflattenBody } from "../../utils/helpers.js";
import { createJobApplication, listApplications, updateApplicationStatus } from "./jobApplication.service.js";
import { createJobApplicationSchema } from "./jobApplication.validator.js";

export const createJobApplicationController = catchAsync(async (req, res) => {
  const nestedData = unflattenBody(req.body);
  const resumeFile = req.files?.resume?.[0];
  const photoFile = req.files?.photo?.[0];

  if (!resumeFile) throw new AppError("Resume file is required", 400);

  nestedData.resumeUrl = `/job-applications/resumes/${resumeFile.filename}`;
  nestedData.professionalPhotoUrl = photoFile ? `/job-applications/photos/${photoFile.filename}` : null;

  const validatedData = createJobApplicationSchema.parse(nestedData);

  const doc = await createJobApplication(validatedData);

  sendResponse(res, 201, "Application submitted successfully", doc);
});

export async function listApplicationsController(req, res, next) {
  try {
    const data = await listApplications(req.query);
    return res.json({ message: "Applications fetched", data });
  } catch (e) {
    return next(e);
  }
}

export async function updateApplicationStatusController(req, res, next) {
  try {
    const decidedBy = req?.user?._id || req?.user?.id || null;
    const { status, decisionNote } = req.body;

    const updated = await updateApplicationStatus(req.params.id, status, decidedBy, decisionNote);
    return res.json({ message: "Application status updated", data: updated });
  } catch (e) {
    return next(e);
  }
}
