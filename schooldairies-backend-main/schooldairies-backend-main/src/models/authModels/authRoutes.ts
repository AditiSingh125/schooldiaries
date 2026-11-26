import { RequestHandler, Router } from "express";
import authService from "./authService";
import { verifyToken } from "../../utils/auth";
import { validate } from "../../utils/validations";
import { loginValidation, forgotPasswordValidation, resetPasswordValidation } from "./authValidations";
import { authRateLimiter } from "../../middlewares/security.middleware";

const authRouter = Router();

authRouter.post("/register", authRateLimiter, authService.register as RequestHandler);
authRouter.post(
  "/login",
  authRateLimiter,
  validate(loginValidation),
  authService.login as RequestHandler
);
authRouter.post(
  "/forgot-password",
  authRateLimiter,
  validate(forgotPasswordValidation),
  authService.forgotPassword as RequestHandler
);
authRouter.post(
  "/reset-password",
  authRateLimiter,
  validate(resetPasswordValidation),
  authService.resetPassword as RequestHandler
);
authRouter.post(
  "/change-password",
  verifyToken(),
  authService.changePassword as RequestHandler
);
authRouter.get(
  "/me",
  verifyToken(),
  authService.getMe as RequestHandler
);
authRouter.post(
  "/logout",
  authService.logout as RequestHandler
);

export default authRouter;
