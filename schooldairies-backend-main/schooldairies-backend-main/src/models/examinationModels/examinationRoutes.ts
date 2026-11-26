import { RequestHandler, Router } from "express";
import examinationService from "./examinationService";
import { verifyToken } from "../../utils/auth";
import { validate } from "../../utils/validations";
import { createExaminationValidation, updateExaminationValidation } from "./examinationValidations";
import { tenantExtractor } from "../../middlewares/tenant";
import restrictTo from "../../middlewares/role.middleware";
import { Role } from "../../../lib/enums";

const examinationRouter = Router();

// Enforce auth and tenant scoping for all routes
examinationRouter.use(verifyToken(), tenantExtractor());

examinationRouter.route("/")
  .post(
    restrictTo(Role.COLLEGE_ADMIN),
    validate(createExaminationValidation),
    examinationService.createExamination as RequestHandler
  )
  .get(examinationService.getAllExaminations as RequestHandler);

examinationRouter.route("/:id")
  .get(examinationService.getExaminationById as RequestHandler)
  .patch(
    restrictTo(Role.COLLEGE_ADMIN),
    validate(updateExaminationValidation),
    examinationService.updateExamination as RequestHandler
  )
  .delete(
    restrictTo(Role.COLLEGE_ADMIN),
    examinationService.deleteExamination as RequestHandler
  );

export default examinationRouter;
