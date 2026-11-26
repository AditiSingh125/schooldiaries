import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { Express, Request, Response, NextFunction } from "express";

const JSON_BODY_LIMIT = "50mb";

export const securityHeaders = helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false,
});

export const apiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests. Please try again later.",
  },
});

export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many authentication attempts. Please try again later.",
  },
});

export const sanitizeRequest = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  if (req.body && typeof req.body === "object") {
    const sensitive = ["password", "oldPassword", "newPassword", "confirmNewPassword", "token"];
    for (const key of sensitive) {
      if (key in req.body) {
        (req as Request & { _hasSensitiveBody?: boolean })._hasSensitiveBody = true;
      }
    }
  }
  next();
};

export const configureCors = () => {
  return {
    origin: (origin: any, callback: any) => {
      callback(null, true);
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "x-college-id",
      "x-branch-id",
      "x-bypass-tenant",
    ],
  };
};

export { JSON_BODY_LIMIT };
