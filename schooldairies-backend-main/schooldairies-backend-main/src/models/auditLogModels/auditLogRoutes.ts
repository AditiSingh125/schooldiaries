import { RequestHandler, Router } from "express";
import auditLogService from "./auditLogService";
import { verifyToken } from "../../utils/auth";

const auditLogRouter = Router();

auditLogRouter.use(verifyToken());

auditLogRouter.route("/")
  .post(auditLogService.createLog as RequestHandler)
  .get(auditLogService.getAllLogs as RequestHandler);

export default auditLogRouter;
