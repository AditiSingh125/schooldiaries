import { RequestHandler, Router } from "express";
import studentService from "./studentService";
import { verifyToken } from "../../utils/auth";
import { validate } from "../../utils/validations";
import { upload } from "../../middlewares/uploadMiddleware";
import { createStudentValidation, updateStudentValidation } from "./studentValidations";
import { changePasswordValidation } from "../authModels/authValidations";
import { tenantExtractor } from "../../middlewares/tenant";

const studentRouter = Router();

studentRouter.use(verifyToken(), tenantExtractor());

studentRouter.patch(
  "/changePassword",
  validate(changePasswordValidation),
  studentService.changePassword as RequestHandler
);
studentRouter.patch("/resetpassword", studentService.updatePassword as RequestHandler);

studentRouter.post(
  "/bulk",
  upload.single("excelFile"),
  studentService.bulkCreateStudents as RequestHandler
);

studentRouter.post(
  "/students/bulk",
  upload.single("excelFile"),
  studentService.bulkCreateStudents as RequestHandler
);

studentRouter.route("/")
  .post(
    upload.single("profilePhoto"),
    validate(createStudentValidation),
    studentService.createStudent as RequestHandler
  )
  .get(studentService.getAllStudents as RequestHandler);

studentRouter.route("/student/:id")
  .get(studentService.getStudent as RequestHandler)
  .patch(
    upload.single("profilePhoto"),
    validate(updateStudentValidation),
    studentService.updateStudent as RequestHandler
  )
  .delete(studentService.deleteStudent as RequestHandler);

studentRouter.route("/:id").get(studentService.getStudent as RequestHandler);

export default studentRouter;
