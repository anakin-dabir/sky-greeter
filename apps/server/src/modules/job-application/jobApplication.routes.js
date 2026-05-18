// @ts-nocheck
import { parseRequest } from "../../middleware/index.js";
import { uploadWithConfig } from "../../services/multer.js";
import { createJobApplicationController, listApplicationsController, updateApplicationStatusController } from "./jobApplication.controller.js";
import { createJobApplicationSchema, listApplicationsQuerySchema, updateApplicationStatusSchema } from "./jobApplication.validator.js";

export function jobApplicationRouter(router) {
  // website apply
  router.post(
    "/",
    uploadWithConfig({
      resume: {
        folder: "job-applications/resumes",
        types: ["PDF", "DOCX"],
        maxCount: 1,
      },
      photo: {
        folder: "job-applications/photos",
        types: ["JPG", "PNG", "WEBP"],
        maxCount: 1,
      },
    }),
    createJobApplicationController
  );

  // admin dashboard
  router.get("/", parseRequest("query", listApplicationsQuerySchema), listApplicationsController);
  router.patch("/:id/status", parseRequest("body", updateApplicationStatusSchema), updateApplicationStatusController);

  return router;
}
