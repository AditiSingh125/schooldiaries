import { RequestHandler, Router } from "express";
import courseService from "./courseService";
import { verifyToken } from "../../utils/auth";
import { validate } from "../../utils/validations";
import { upload } from "../../middlewares/uploadMiddleware";
import { createCourseValidation, updateCourseValidation } from "./courseValidations";
import { tenantExtractor } from "../../middlewares/tenant";
import restrictTo from "../../middlewares/role.middleware";
import { Role } from "../../../lib/enums";

const courseRouter = Router();

courseRouter.use(verifyToken(), tenantExtractor());

courseRouter.post(
  "/bulk",
  restrictTo(Role.COLLEGE_ADMIN),
  upload.single("excelFile"),
  courseService.bulkCreateCourses as RequestHandler
);

courseRouter.route("/")
  .post(
    restrictTo(Role.COLLEGE_ADMIN),
    validate(createCourseValidation),
    courseService.createCourse as RequestHandler
  )
  .get(courseService.getAllCourses as RequestHandler);

courseRouter.route("/:id")
  .get(courseService.getCourse as RequestHandler)
  .patch(
    restrictTo(Role.COLLEGE_ADMIN),
    validate(updateCourseValidation),
    courseService.updateCourse as RequestHandler
  )
  .delete(
    restrictTo(Role.COLLEGE_ADMIN),
    courseService.deleteCourse as RequestHandler
  );

export default courseRouter;
