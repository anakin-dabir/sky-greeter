import ConciergeApplication from "../../models/conciergeApplication.model.js";
import { ConciergeModel, existsByEmail } from "../../models/index.js";
import { sendTemplateEmail } from "../../mailer/index.js";
// import { uploadToR2 } from "../../utils/uploadToR2.js";
import { AppError, sendResponse, catchAsync } from "../../response/index.js";
import { normalizeEmail } from "../../utils/index.js";

export const applyConcierge = catchAsync(async (req, res) => {
  const {
    firstName,
    lastName,
    email,
    phoneNo,
    ssn,
    city,
    country,
    address,
    notes,
    licenseFront,
    licenseBack,
    profileImage,
  } = req.body;

  // const licenseFrontUrl = licenseFront ? await uploadToR2(licenseFront) : null;
  // const licenseBackUrl = licenseBack ? await uploadToR2(licenseBack) : null;
  // const profileImgUrl = profileImage ? await uploadToR2(profileImage) : null;

  const application = await ConciergeApplication.create({
    firstName,
    lastName,
    email: normalizeEmail(email),
    phoneNo,
    ssn,
    city,
    country,
    address,
    notes,
    // licenseFront: licenseFrontUrl,
    // licenseBack: licenseBackUrl,
    // profileImage: profileImgUrl,
  });

  sendResponse(res, 201, "Application submitted successfully", application);
});

export const getConciergeApplications = catchAsync(async (req, res) => {
  const applications = await ConciergeApplication.find()
    .sort({ createdAt: -1 })
    .lean();

  sendResponse(res, 200, "Applications retrieved", applications);
});

export const approveConciergeApplication = catchAsync(async (req, res) => {
  const { id } = req.params;

  const application = await ConciergeApplication.findById(id);
  if (!application) throw new AppError("Application not found", 404);

  if (application.status !== "PENDING")
    throw new AppError("Application already processed", 400);

  // Create actual concierge
  const normalizedEmail = normalizeEmail(application.email);
  const existingEmail = await existsByEmail(ConciergeModel, normalizedEmail);
  if (existingEmail) throw new AppError("An account with this email already exists", 409);

  const newUser = await ConciergeModel.create({
    firstName: application.firstName,
    lastName: application.lastName,
    email: normalizedEmail,
    phoneNo: application.phoneNo,
    role: "CONCIERGE",
    ssn: application.ssn,
    address: {
      city: application.city,
      country: application.country,
      address: application.address,
    },
  });

  application.status = "APPROVED";
  application.reviewedAt = new Date();
  application.reviewedBy = req.user._id;
  await application.save();

  sendTemplateEmail({
    to: application.email,
    subject: "Your Application Was Approved",
    templateName: "concierge-approved",
    templateData: { name: application.firstName },
  });

  sendResponse(res, 200, "Application approved", newUser);
});

export const rejectConciergeApplication = catchAsync(async (req, res) => {
  const { id } = req.params;

  const application = await ConciergeApplication.findById(id);
  if (!application) throw new AppError("Application not found", 404);

  if (application.status !== "PENDING")
    throw new AppError("Application already processed", 400);

  application.status = "REJECTED";
  application.reviewedAt = new Date();
  application.reviewedBy = req.user._id;
  await application.save();

  sendTemplateEmail({
    to: application.email,
    subject: "Your Application Was Rejected",
    templateName: "concierge-rejected",
    templateData: { name: application.firstName },
  });

  sendResponse(res, 200, "Application rejected");
});
