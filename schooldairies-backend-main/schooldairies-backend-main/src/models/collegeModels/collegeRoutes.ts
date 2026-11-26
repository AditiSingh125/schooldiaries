import { RequestHandler, Router } from "express";
import collegeService from "./collegeService";
import { verifyToken } from "../../utils/auth";
import { tenantExtractor } from "../../middlewares/tenant";

const collegeRouter = Router();

collegeRouter.use(verifyToken(), tenantExtractor());

collegeRouter.get("/", collegeService.getAllColleges as RequestHandler);
collegeRouter.get("/my-college", collegeService.getMyCollege as RequestHandler);
collegeRouter.get("/:collegeId/students", collegeService.getStudentsByCollege as RequestHandler);
collegeRouter.get("/:collegeId/faculty", collegeService.getFacultyByCollege as RequestHandler);
collegeRouter.patch("/:collegeId", collegeService.updateCollege as RequestHandler);
collegeRouter.delete("/:collegeId", collegeService.deleteCollege as RequestHandler);

export default collegeRouter;
