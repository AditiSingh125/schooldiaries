import { Response, Router, Request } from "express";
import authRouter from "./authModels/authRoutes";
import notificationRouter from "./notificationModels/notificationRoutes";

import studentRouter from "./studentModels/studentRoutes";
import facultyRouter from "./facultyModels/facultyRoutes";
import courseRouter from "./courseModels/courseRoutes";
import subjectRouter from "./subjectModels/subjectRoutes";
import classRouter from "./classModels/classRoutes";
import enrollmentRouter from "./enrollmentModels/enrollmentRoutes";
import timetableRouter from "./timetableModels/timetableRoutes";
import attendanceRouter from "./attendanceModels/attendanceRoutes";
import examTypeRouter from "./examTypeModels/examTypeRoutes";
import marksRouter from "./marksModels/marksRoutes";
import collegeRouter from "./collegeModels/collegeRoutes";
import collegeAdminRouter from "./collegeAdminModels/collegeAdminRoutes";
import noticeRouter from "./noticeModels/noticeRoutes";
import admissionRouter from "./admission";
import examinationRouter from "./examinationModels/examinationRoutes";
import examResultRouter from "./examResultModels/examResultRoutes";
import supportTicketRouter from "./supportTicketModels/supportTicketRoutes";
import auditLogRouter from "./auditLogModels/auditLogRoutes";
import billingRouter from "./billingModels/billingRoutes";
import importRouter from "./importModels/importRoutes";
import financeRouter from "./financeModels/financeRoutes";
import bulkRouter from "./importModels/bulkRoutes";
import parentRouter from "./parentModels/parentRoutes";
import assignmentRouter from "./assignmentModels/assignmentRoutes";
import inquiryRouter from "./inquiryModels/inquiryRoutes";


const routers = Router();

routers.use("/auth", authRouter);
routers.use("/notifications", notificationRouter);

routers.use("/students", studentRouter);
routers.use("/faculty", facultyRouter);
routers.use("/courses", courseRouter);
routers.use("/subjects", subjectRouter);
routers.use("/classes", classRouter);
routers.use("/enrollments", enrollmentRouter);
routers.use("/timetables", timetableRouter);
routers.use("/attendance", attendanceRouter);
routers.use("/exam-types", examTypeRouter);
routers.use("/marks", marksRouter);
routers.use("/colleges", collegeRouter);
routers.use("/college-admins", collegeAdminRouter);
routers.use("/notices", noticeRouter);
routers.use("/admissions", admissionRouter);
routers.use("/examinations", examinationRouter);
routers.use("/exam-results", examResultRouter);
routers.use("/support-tickets", supportTicketRouter);
routers.use("/audit-logs", auditLogRouter);
routers.use("/billings", billingRouter);
routers.use("/finance", financeRouter);
routers.use("/imports", importRouter);
routers.use("/bulk", bulkRouter);
routers.use("/parents", parentRouter);
routers.use("/assignments", assignmentRouter);
routers.use("/inquiries", inquiryRouter);

routers.get("/health-check", (req: Request, res: Response) => {
  return res.status(200).json({ success: true, message: "schooldairies API is healthy" });
});

export default routers;
