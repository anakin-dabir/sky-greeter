// @ts-nocheck
import {
  createJobController,
  listJobsController,
  getJobController,
  updateJobController,
  updateJobStatusController,
  getKpisController,
  listPublicJobsController,
  getPublicJobController,
} from "./job.controller.js";

export const jobRouter = (router) => {
  // website
  router.get("/public", listPublicJobsController);
  router.get("/public/:jobCode", getPublicJobController);

  // admin
  router.get("/kpis", getKpisController);
  router.post("/", createJobController);
  router.get("/", listJobsController);
  router.get("/:jobCode", getJobController);
  router.patch("/:jobCode", updateJobController);
  router.patch("/:jobCode/status", updateJobStatusController);

  return router;
};
