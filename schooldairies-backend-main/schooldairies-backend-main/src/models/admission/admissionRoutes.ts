import { RequestHandler, Router } from "express";
import admissionServices from "./admissionServices";
import { verifyToken } from "../../utils/auth";
import { validate } from "../../utils/validations";
import { tenantExtractor } from "../../middlewares/tenant";
import restrictTo from "../../middlewares/role.middleware";
import { Role } from "../../../lib/enums";
import {
  createAdmissionValidation,
  updateAdmissionValidation,
  reviewAdmissionValidation,
} from "./admissionValidation";

const admissionRouter = Router();


admissionRouter.use(verifyToken(), tenantExtractor());

admissionRouter.route("/")
  .post(
    validate(createAdmissionValidation),
    admissionServices.createAdmission as RequestHandler
  )
  .get(admissionServices.getAllAdmissions as RequestHandler);

admissionRouter.route("/:id")
  .get(admissionServices.getAdmission as RequestHandler)
  .patch(
    validate(updateAdmissionValidation),
    admissionServices.updateAdmission as RequestHandler
  )
  .delete(
    restrictTo(Role.CENTRAL_ADMIN),
    admissionServices.deleteAdmission as RequestHandler
  );

admissionRouter.patch(
  "/:id/review",
  restrictTo(Role.CENTRAL_ADMIN, Role.COLLEGE_ADMIN),
  validate(reviewAdmissionValidation),
  admissionServices.reviewAdmission as RequestHandler
);

export default admissionRouter;
