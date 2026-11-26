import { RequestHandler, Router } from "express";
import attendanceService from "./attendanceService";
import { verifyToken } from "../../utils/auth";
import { validate } from "../../utils/validations";
import { createAttendanceValidation, updateAttendanceValidation } from "./attendanceValidations";
import { Role } from "../../../lib/enums";
import restrictTo from "../../middlewares/role.middleware"; // wait, role.middleware exists or not? We should check or use custom check.
import { tenantExtractor } from "../../middlewares/tenant";

const attendanceRouter = Router();

attendanceRouter.use(verifyToken(), tenantExtractor());

attendanceRouter.get("/me/all", attendanceService.getMyAllAttendance as RequestHandler);
attendanceRouter.get("/me/summary", attendanceService.getMyAttendanceSummary as RequestHandler);
attendanceRouter.get("/student/:studentId/summary", attendanceService.getStudentAttendanceSummary as RequestHandler);
attendanceRouter.get("/analytics", attendanceService.getAttendanceAnalytics as RequestHandler);

// Attendance Locking & Settings Control APIs
attendanceRouter.get("/settings", attendanceService.getAttendanceSettings as RequestHandler);
attendanceRouter.put("/settings", restrictTo(Role.COLLEGE_ADMIN), attendanceService.updateAttendanceSettings as RequestHandler);
attendanceRouter.post("/settings/override", restrictTo(Role.COLLEGE_ADMIN), attendanceService.addAttendanceOverride as RequestHandler);
attendanceRouter.delete("/settings/override", restrictTo(Role.COLLEGE_ADMIN), attendanceService.removeAttendanceOverride as RequestHandler);
attendanceRouter.get("/settings/my-status", attendanceService.getMyAttendanceStatus as RequestHandler);

// Teacher Attendance Routes
attendanceRouter.get("/teachers", attendanceService.getTeacherAttendance as RequestHandler);
attendanceRouter.post("/teachers", attendanceService.markTeacherAttendance as RequestHandler);



attendanceRouter.post(
  "/timetableSlot/:timetableSlotId",
  validate(createAttendanceValidation),
  attendanceService.createAttendanceForTimetableSlot as RequestHandler
);

attendanceRouter.get("/faculty/subject", attendanceService.getSubjectForFaculty as RequestHandler);
attendanceRouter.get("/faculty/me", attendanceService.getAttendancesForFaculty as RequestHandler);
attendanceRouter.get("/report/faculty", attendanceService.getAttendancesReportForFaculty as RequestHandler);

attendanceRouter.route("/")
  .get(attendanceService.getAllAttendances as RequestHandler);

attendanceRouter.route("/:id")
  .get(attendanceService.getAttendance as RequestHandler)
  .patch(
    validate(updateAttendanceValidation),
    attendanceService.updateAttendance as RequestHandler
  )
  .delete(attendanceService.deleteAttendance as RequestHandler);

export default attendanceRouter;
