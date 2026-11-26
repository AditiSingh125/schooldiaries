import { RequestHandler, Router } from "express";
import subjectService from "./subjectService";
import { verifyToken } from "../../utils/auth";
import { validate } from "../../utils/validations";
import { upload } from "../../middlewares/uploadMiddleware";
import { createSubjectValidation, updateSubjectValidation } from "./subjectValidations";
import { tenantExtractor } from "../../middlewares/tenant";

const subjectRouter = Router();

subjectRouter.use(verifyToken(), tenantExtractor());

subjectRouter.post(
  "/bulk",
  upload.single("excelFile"),
  subjectService.bulkCreateSubjects as RequestHandler
);

subjectRouter.route("/")
  .post(
    validate(createSubjectValidation),
    subjectService.createSubject as RequestHandler
  )
  .get(subjectService.getAllSubjects as RequestHandler);

subjectRouter.route("/:id")
  .get(subjectService.getSubject as RequestHandler)
  .patch(
    validate(updateSubjectValidation),
    subjectService.updateSubject as RequestHandler
  )
  .delete(subjectService.deleteSubject as RequestHandler);

export default subjectRouter;
