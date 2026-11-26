import { RequestHandler, Router } from "express";
import notificationService from "./notificationService";
import { verifyToken } from "../../utils/auth";
import { validate } from "../../utils/validations";
import { registerTokenValidation, sendNotificationValidation, broadcastValidation } from "./notificationValidations";
import { tenantExtractor } from "../../middlewares/tenant";

const notificationRouter = Router();

notificationRouter.post(
  "/register-token",
  verifyToken(),
  tenantExtractor(),
  validate(registerTokenValidation),
  notificationService.registerToken as RequestHandler
);

notificationRouter.post(
  "/send",
  verifyToken(),
  tenantExtractor(),
  validate(sendNotificationValidation),
  notificationService.sendNotification as RequestHandler
);

notificationRouter.get(
  "/vapid-public-key",
  verifyToken(),
  tenantExtractor(),
  notificationService.getVapidPublicKey as RequestHandler
);

notificationRouter.post(
  "/broadcast",
  verifyToken(),
  tenantExtractor(),
  validate(broadcastValidation),
  notificationService.sendBroadcast as RequestHandler
);

export default notificationRouter;
