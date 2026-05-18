import { roleCheck } from "../../middleware/roleCheck.js";
import { verifyJWTToken } from "../../middleware/verifyToken.js";
import { uploadWithConfig } from "../../services/multer.js";
import { exportAdminData, importAdminData, resetAdminData } from "./admin.controller.js";

/** @type {import('../../types/routes.js').CustomRouteFunction} */
export const adminRouter = (router) => {
  router.get("/export", verifyJWTToken, roleCheck(["SUPER_ADMIN"]), exportAdminData);
  router.post(
    "/import",
    verifyJWTToken,
    roleCheck(["SUPER_ADMIN"]),
    uploadWithConfig({
      file: {
        folder: "imports",
        types: ["JSON"],
        maxCount: 1,
      },
    }),
    importAdminData
  );
  router.post("/reset", verifyJWTToken, roleCheck(["SUPER_ADMIN"]), resetAdminData);
  return router;
};
