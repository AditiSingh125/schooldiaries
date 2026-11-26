import { RequestHandler, Router } from "express";
import collegeAdminService from "./collegeAdminService";
import { verifyToken } from "../../utils/auth";
import { validate } from "../../utils/validations";
import {
  createCollegeAdminValidation,
  updateCollegeAdminValidation,
  forgetPasswordValidation,
  resetPasswordValidation,
} from "./collegeAdminValidations";
import { tenantExtractor } from "../../middlewares/tenant";
import restrictTo from "../../middlewares/role.middleware";
import { Role } from "../../../lib/enums";

const collegeAdminRouter = Router();

collegeAdminRouter.post(
  "/register-college-admin",
  verifyToken(),
  restrictTo(Role.CENTRAL_ADMIN),
  validate(createCollegeAdminValidation),
  collegeAdminService.createCollegeAndAdmin as RequestHandler
);

collegeAdminRouter.post(
  "/forget-password",
  validate(forgetPasswordValidation),
  collegeAdminService.forgetPassword as RequestHandler
);

collegeAdminRouter.post(
  "/reset-password",
  validate(resetPasswordValidation),
  collegeAdminService.resetPassword as RequestHandler
);

// Authenticated routes
collegeAdminRouter.use(verifyToken(), tenantExtractor());

collegeAdminRouter.get("/dashboard-stats", collegeAdminService.getDashboardStats as RequestHandler);
collegeAdminRouter.get("/", collegeAdminService.getAllCollegeAdmins as RequestHandler);
collegeAdminRouter.patch(
  "/active/:id",
  restrictTo(Role.CENTRAL_ADMIN),
  collegeAdminService.activeCollegeAdmin as RequestHandler
);

collegeAdminRouter.route("/:id")
  .get(collegeAdminService.getCollegeAdmin as RequestHandler)
  .patch(
    validate(updateCollegeAdminValidation),
    collegeAdminService.updateCollegeAdmin as RequestHandler
  )
  .delete(collegeAdminService.deleteCollegeAdmin as RequestHandler);

export default collegeAdminRouter;
