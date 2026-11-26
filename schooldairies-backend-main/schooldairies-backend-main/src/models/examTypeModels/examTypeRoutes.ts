import { RequestHandler, Router } from "express";
import examTypeService from "./examTypeService";
import { verifyToken } from "../../utils/auth";
import { validate } from "../../utils/validations";
import { createExamTypeValidation, updateExamTypeValidation } from "./examTypeValidations";
import { tenantExtractor } from "../../middlewares/tenant";

const examTypeRouter = Router();

examTypeRouter.use(verifyToken(), tenantExtractor());

examTypeRouter.route("/")
  .post(
    validate(createExamTypeValidation),
    examTypeService.addMarksField as RequestHandler
  )
  .get(examTypeService.getMarksField as RequestHandler);

examTypeRouter.route("/:id")
  .patch(
    validate(updateExamTypeValidation),
    examTypeService.updateMarksField as RequestHandler
  );

export default examTypeRouter;
