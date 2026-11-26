import { RequestHandler, Router } from "express";
import examResultService from "./examResultService";
import { verifyToken } from "../../utils/auth";
import { validate } from "../../utils/validations";
import { enterMarksValidation } from "./examResultValidations";
import { tenantExtractor } from "../../middlewares/tenant";
import restrictTo from "../../middlewares/role.middleware";
import { Role } from "../../../lib/enums";

const examResultRouter = Router();

// Enforce auth and tenant scoping for all routes
examResultRouter.use(verifyToken(), tenantExtractor());

examResultRouter.post(
  "/enter-marks",
  restrictTo(Role.FACULTY),
  validate(enterMarksValidation),
  examResultService.enterMarks as RequestHandler
);

examResultRouter.get(
  "/my-results",
  restrictTo(Role.STUDENT),
  examResultService.getMyResults as RequestHandler
);

examResultRouter.get(
  "/examination/:examinationId",
  restrictTo(Role.COLLEGE_ADMIN, Role.FACULTY),
  examResultService.getResultsByExamination as RequestHandler
);

examResultRouter.get(
  "/student/:studentId",
  restrictTo(Role.COLLEGE_ADMIN, Role.FACULTY),
  examResultService.getResultsByStudent as RequestHandler
);

export default examResultRouter;
