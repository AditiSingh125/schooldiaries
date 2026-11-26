import { RequestHandler, Router } from "express";
import parentService from "./parentService";
import { verifyToken } from "../../utils/auth";
import { tenantExtractor } from "../../middlewares/tenant";
import restrictTo from "../../middlewares/role.middleware";
import { Role } from "../../../lib/enums";

const parentRouter = Router();

// Search route accessible by staff/admins during student creation
parentRouter.get(
  "/search",
  verifyToken(),
  tenantExtractor(),
  restrictTo(Role.COLLEGE_ADMIN, Role.CENTRAL_ADMIN, Role.FACULTY, Role.SCHOOL_ADMIN, Role.ACCOUNTANT),
  parentService.searchParentByEmail as RequestHandler
);

// Secure parent-only routes
parentRouter.use(verifyToken(), tenantExtractor(), restrictTo(Role.PARENT));

parentRouter.get("/my-children", (req, res, next) => parentService.getMyChildren(req, res, next));
parentRouter.get("/my-child", (req, res, next) => parentService.getChildProfile(req, res, next));
parentRouter.get("/my-child/attendance-summary", (req, res, next) => parentService.getChildAttendanceSummary(req, res, next));
parentRouter.get("/my-child/attendance-all", (req, res, next) => parentService.getChildAttendanceAll(req, res, next));
parentRouter.get("/my-child/fees", (req, res, next) => parentService.getChildFees(req, res, next));
parentRouter.get("/my-child/timetable", (req, res, next) => parentService.getChildTimetable(req, res, next));
parentRouter.get("/my-child/results", (req, res, next) => parentService.getChildResults(req, res, next));

export default parentRouter;
