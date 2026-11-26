import { RequestHandler, Router } from "express";
import importService from "./importService";
import { verifyToken } from "../../utils/auth";
import { tenantExtractor } from "../../middlewares/tenant";
import { upload } from "../../middlewares/uploadMiddleware";

const importRouter = Router();

// Apply auth verify token and tenant extraction to lock down security
importRouter.use(verifyToken(), tenantExtractor());

importRouter.get("/template/:module", importService.getTemplate as RequestHandler);
importRouter.post("/validate/:module", upload.single("excelFile"), importService.validateImport as RequestHandler);
importRouter.post("/submit/:module", importService.submitImport as RequestHandler);
importRouter.post("/error-report", importService.downloadErrorReport as RequestHandler);
importRouter.get("/history", importService.getImportHistory as RequestHandler);

export default importRouter;
