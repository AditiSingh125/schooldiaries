import { RequestHandler, Router } from "express";
import enrollmentService from "./enrollmentService";
import { verifyToken } from "../../utils/auth";
import { validate } from "../../utils/validations";
import { createEnrollmentValidation, updateEnrollmentValidation } from "./enrollmentValidations";
import { tenantExtractor } from "../../middlewares/tenant";

const enrollmentRouter = Router();

enrollmentRouter.use(verifyToken(), tenantExtractor());

enrollmentRouter.route("/")
  .post(
    validate(createEnrollmentValidation),
    enrollmentService.createEnrollment as RequestHandler
  )
  .get(enrollmentService.getAllEnrollments as RequestHandler);

enrollmentRouter.route("/:id")
  .get(enrollmentService.getEnrollment as RequestHandler)
  .patch(
    validate(updateEnrollmentValidation),
    enrollmentService.updateEnrollment as RequestHandler
  )
  .delete(enrollmentService.deleteEnrollment as RequestHandler);

export default enrollmentRouter;
