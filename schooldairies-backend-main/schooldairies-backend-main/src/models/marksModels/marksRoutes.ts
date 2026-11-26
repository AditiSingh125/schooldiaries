import { RequestHandler, Router } from "express";
import marksService from "./marksService";
import { verifyToken } from "../../utils/auth";
import { validate } from "../../utils/validations";
import { addOrUpdateMarksValidation, updateMarkAdminValidation } from "./marksValidations";
import { tenantExtractor } from "../../middlewares/tenant";

const marksRouter = Router();

marksRouter.use(verifyToken(), tenantExtractor());

marksRouter.get("/", marksService.getExaminationsSummary as RequestHandler);
marksRouter.get("/student", marksService.MarksForStudent as RequestHandler);
marksRouter.get("/stmarks/:studentId", marksService.studentMarksForAdmin as RequestHandler);
marksRouter.get("/slot/:timetableSlotId", marksService.getAllMarks as RequestHandler);
marksRouter.patch("/:studentID", validate(updateMarkAdminValidation), marksService.updateMarkAdmin as RequestHandler);
marksRouter.post("/:timetableSlotId", validate(addOrUpdateMarksValidation), marksService.addOrUpdateMarksForStudent as RequestHandler);
marksRouter.get("/:studentId/:timetableSlotId", marksService.getMarksForStudent as RequestHandler);
marksRouter.delete("/:id", marksService.deleteMarks as RequestHandler);

export default marksRouter;
