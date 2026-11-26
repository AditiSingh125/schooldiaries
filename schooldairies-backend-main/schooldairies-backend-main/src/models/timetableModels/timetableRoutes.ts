import { RequestHandler, Router } from "express";
import timetableService from "./timetableService";
import { verifyToken } from "../../utils/auth";
import { tenantExtractor } from "../../middlewares/tenant";

const timetableRouter = Router();

timetableRouter.use(verifyToken(), tenantExtractor());

// Student timetable endpoints
timetableRouter.get("/me", timetableService.getMyTimetable as RequestHandler);
timetableRouter.get("/student", timetableService.getMyTimetable as RequestHandler);

// Faculty timetable / session endpoints
timetableRouter.get("/faculty/me", timetableService.getFacultyTimetable as RequestHandler);
timetableRouter.get("/faculty", timetableService.getFacultyTimetable as RequestHandler);

export default timetableRouter;
