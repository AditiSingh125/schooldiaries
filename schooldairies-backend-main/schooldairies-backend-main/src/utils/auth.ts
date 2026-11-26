import { Request, Response, NextFunction, RequestHandler } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import userDao from "../dao/userDao";
import { BRAND } from "../../lib/constants/brand";
declare global {
  namespace Express {
    interface Request {
      user: JwtPayload | string | any;
    }
  }
}
export const verifyToken = (permission?: string) =>
  (async (req: Request, res: Response, next: NextFunction) => {
    let token = "";
    const authHeader = req.header("Authorization");

    if (authHeader && authHeader.startsWith("Bearer ")) {
      token = authHeader.slice(7).trim();
    } else if (req.headers.cookie) {
      const cookies = req.headers.cookie.split(";").reduce((acc: any, c: string) => {
        const [key, val] = c.trim().split("=");
        if (key && val) {
          acc[key] = val;
        }
        return acc;
      }, {});
      token = cookies.token ? decodeURIComponent(cookies.token) : "";
    }

    if (!token) {
      return res.status(401).json({ success: false, message: "Access denied" });
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET!, {
        issuer: BRAND.jwtIssuer,
        audience: BRAND.jwtAudience,
      }) as jwt.JwtPayload;

      if (!decoded.data?.id) {
        return res.status(401).json({ success: false, message: "Invalid token" });
      }

      const currentUser = await userDao.findByIdIncludingInactive(decoded.data.id);
      if (!currentUser || currentUser.active === false) {
        return res.status(401).json({ success: false, message: "The user for this token is no longer active" });
      }

      if (decoded.iat && currentUser.changedPasswordAfter(decoded.iat)) {
        return res.status(401).json({ success: false, message: "Password recently changed. Please log in again" });
      }

      req.user = decoded.data as JwtPayload;

      return next();
    } catch (error) {
      return res.status(401).json({ success: false, message: "Invalid token" });
    }
  }) as RequestHandler;
