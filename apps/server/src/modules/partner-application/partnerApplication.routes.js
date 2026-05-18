// partnerApplication.routes.ts
import { Router } from "express";
import { PartnerApplicationController } from "./partnerApplication.controller.js";
import { verifyJWTToken, roleCheck } from "../../middleware/index.js";
import { uploadWithConfig } from "../../services/multer.js";

const router = Router();

/* =========================
   PUBLIC ROUTES
   ========================= */

// Create application (public landing form)
router.post(
  "/",
  uploadWithConfig({
    logo: { folder: "partner-logos", types: ["JPG", "PNG", "WEBP", "JPEG"], maxCount: 1 },
  }),
  PartnerApplicationController.create
);

// Public: approved partners (for client listing page)
router.get("/approved", PartnerApplicationController.listApproved);

// Edit link access (from email)
router.get("/edit", PartnerApplicationController.getByEditToken);

// Resubmit after modification request
router.post(
  "/:id/resubmit",
  uploadWithConfig({
    logo: { folder: "partner-logos", types: ["JPG", "PNG", "WEBP", "JPEG"], maxCount: 1 },
  }),
  PartnerApplicationController.resubmit
);

/* =========================
   ADMIN ROUTES
   ========================= */

router.get("/", verifyJWTToken, roleCheck(["SUPER_ADMIN", "ADMIN_MANAGER"]), PartnerApplicationController.list);

router.get("/kpis", verifyJWTToken, roleCheck(["SUPER_ADMIN", "ADMIN_MANAGER"]), PartnerApplicationController.kpis);

router.get("/:id", verifyJWTToken, roleCheck(["SUPER_ADMIN", "ADMIN_MANAGER"]), PartnerApplicationController.get);

router.post("/:id/approve", verifyJWTToken, roleCheck(["SUPER_ADMIN", "ADMIN_MANAGER"]), PartnerApplicationController.approve);

router.post("/:id/deny", verifyJWTToken, roleCheck(["SUPER_ADMIN", "ADMIN_MANAGER"]), PartnerApplicationController.deny);

router.post("/:id/request-modification", verifyJWTToken, roleCheck(["SUPER_ADMIN", "ADMIN_MANAGER"]), PartnerApplicationController.requestModification);

router.delete("/:id", verifyJWTToken, roleCheck(["SUPER_ADMIN", "ADMIN_MANAGER"]), PartnerApplicationController.delete);

export const partnerApplicationRouter = () => router;
