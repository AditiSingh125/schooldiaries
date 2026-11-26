import { RequestHandler, Router } from "express";
import classService from "./classService";
import classAttendanceSessionService from "./classAttendanceSessionService";
import { verifyToken } from "../../utils/auth";
import { validate } from "../../utils/validations";
import { createClassValidation, updateClassValidation } from "./classValidations";
import {
  createAttendanceSessionValidation,
  updateAttendanceSessionValidation,
} from "./classAttendanceSessionValidations";
import { tenantExtractor } from "../../middlewares/tenant";

const classRouter = Router();

classRouter.use(verifyToken(), tenantExtractor());

classRouter.route("/")
  .post(
    validate(createClassValidation),
    classService.createClass as RequestHandler
  )
  .get(classService.getAllClasses as RequestHandler);

classRouter.route("/attendance-sessions")
  .post(
    validate(createAttendanceSessionValidation),
    classAttendanceSessionService.createSession as RequestHandler
  )
  .get(classAttendanceSessionService.getAllSessions as RequestHandler);

classRouter.route("/attendance-sessions/faculty-students")
  .get(classAttendanceSessionService.getFacultyStudents as RequestHandler);

classRouter.route("/attendance-sessions/:id")
  .get(classAttendanceSessionService.getSessionById as RequestHandler)
  .patch(
    validate(updateAttendanceSessionValidation),
    classAttendanceSessionService.updateSession as RequestHandler
  )
  .delete(classAttendanceSessionService.deleteSession as RequestHandler);

classRouter.route("/faculty/:facultyId")
  .get(classService.getClassesByFaculty as RequestHandler);

classRouter.route("/:id")
  .get(classService.getClassById as RequestHandler)
  .patch(
    validate(updateClassValidation),
    classService.updateClass as RequestHandler
  )
  .delete(classService.deleteClass as RequestHandler);

classRouter.route("/:id/students")
  .get(classService.getStudentsForClass as RequestHandler);

export default classRouter;
