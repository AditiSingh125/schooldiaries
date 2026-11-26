import { Request, Response, NextFunction, RequestHandler, Router } from "express";
import importService from "./importService";
import { verifyToken } from "../../utils/auth";
import { tenantExtractor } from "../../middlewares/tenant";
import { upload } from "../../middlewares/uploadMiddleware";
import { ImportHistory } from "../../../lib/models";

const bulkRouter = Router();

// Secure routes with verifyToken and tenantExtractor
bulkRouter.use(verifyToken(), tenantExtractor());

// Helper middleware to bind module parameter for student, faculty, timetable
const bindModule = (moduleName: string) => {
  return (req: Request, res: Response, next: NextFunction) => {
    req.params.module = moduleName;
    next();
  };
};

// Generic route to fetch error details for an import history job
const getErrorsHandler = async (req: Request, res: Response) => {
  try {
    const { jobId } = req.params;
    const history = await ImportHistory.findById(jobId).lean();
    if (!history) {
      return res.status(404).json({ success: false, message: "Import history record not found" });
    }
    return res.status(200).json({ success: true, errors: history.rowErrors || [] });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// Students bulk APIs
bulkRouter.get("/students/template", bindModule("students"), importService.getTemplate as RequestHandler);
bulkRouter.post("/students/validate", upload.single("excelFile"), bindModule("students"), importService.validateImport as RequestHandler);
bulkRouter.post("/students/import", bindModule("students"), importService.submitImport as RequestHandler);
bulkRouter.get("/students/history", bindModule("students"), importService.getImportHistory as RequestHandler);
bulkRouter.get("/students/errors/:jobId", getErrorsHandler as RequestHandler);

// Faculty bulk APIs
bulkRouter.get("/faculty/template", bindModule("faculty"), importService.getTemplate as RequestHandler);
bulkRouter.post("/faculty/validate", upload.single("excelFile"), bindModule("faculty"), importService.validateImport as RequestHandler);
bulkRouter.post("/faculty/import", bindModule("faculty"), importService.submitImport as RequestHandler);
bulkRouter.get("/faculty/history", bindModule("faculty"), importService.getImportHistory as RequestHandler);
bulkRouter.get("/faculty/errors/:jobId", getErrorsHandler as RequestHandler);

// Timetable bulk APIs
bulkRouter.get("/timetable/template", bindModule("timetable"), importService.getTemplate as RequestHandler);
bulkRouter.post("/timetable/validate", upload.single("excelFile"), bindModule("timetable"), importService.validateImport as RequestHandler);
bulkRouter.post("/timetable/import", bindModule("timetable"), importService.submitImport as RequestHandler);
bulkRouter.get("/timetable/history", bindModule("timetable"), importService.getImportHistory as RequestHandler);

export default bulkRouter;
