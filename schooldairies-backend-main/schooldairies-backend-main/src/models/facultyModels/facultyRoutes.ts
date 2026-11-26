import { RequestHandler, Router } from "express";
import facultyService from "./facultyService";
import { verifyToken } from "../../utils/auth";
import { validate } from "../../utils/validations";
import { upload } from "../../middlewares/uploadMiddleware";
import { createFacultyValidation, updateFacultyValidation } from "./facultyValidations";
import { changePasswordValidation } from "../authModels/authValidations";
import { tenantExtractor } from "../../middlewares/tenant";

const facultyRouter = Router();

facultyRouter.use(verifyToken(), tenantExtractor());

facultyRouter.post(
  "/changePassword",
  validate(changePasswordValidation),
  facultyService.changePassword as RequestHandler
);
facultyRouter.patch("/updatepassword", facultyService.updatePassword as RequestHandler);

facultyRouter.post(
  "/bulk",
  upload.single("excelFile"),
  facultyService.bulkCreateFaculty as RequestHandler
);

facultyRouter.route("/")
  .post(
    upload.single("profilePhoto"),
    validate(createFacultyValidation),
    facultyService.createFaculty as RequestHandler
  )
  .get(facultyService.getAllFaculties as RequestHandler);

facultyRouter.route("/faculty/:id")
  .get(facultyService.getFaculty as RequestHandler)
  .patch(
    upload.single("profilePhoto"),
    validate(updateFacultyValidation),
    facultyService.updateFaculty as RequestHandler
  )
  .delete(facultyService.deleteFaculty as RequestHandler);

export default facultyRouter;
