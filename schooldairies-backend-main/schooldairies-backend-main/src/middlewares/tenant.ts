import { Request, Response, NextFunction, RequestHandler } from "express";
import mongoose from "mongoose";
import { Role, getUserCollection } from "../../lib/enums";

declare global {
  namespace Express {
    interface Request {
      collegeId?: string;
      branchId?: string;
    }
  }
}

export const tenantExtractor = () => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const user = req.user;

    if (!user) {
      return res.status(401).json({ success: false, message: "Unauthorized: No user session found" });
    }

    // Super Admins can operate on behalf of any college/branch by passing headers
    if (user.role === "centralAdmin") {
      const headerCollegeId = req.headers["x-college-id"];
      const headerBranchId = req.headers["x-branch-id"];

      if (headerCollegeId) {
        req.collegeId = String(headerCollegeId);
      }
      if (headerBranchId) {
        req.branchId = String(headerBranchId);
      }
      return next();
    }

    // For regular tenants, enforce collegeId and branchId from JWT payload
    if (user.collegeId) {
      req.collegeId = String(user.collegeId);
    }
    if (user.branchId) {
      req.branchId = String(user.branchId);
    }

    // Database fallback if req.collegeId is not in JWT payload (e.g. old token)
    if (!req.collegeId && user.role !== "centralAdmin" && user.role !== "platformSupport") {
      try {
        const collectionName = getUserCollection(user.role);
        if (collectionName) {
          const collection = mongoose.connection.collection(collectionName);

          // Parent role is linked to students via parentGuardian.email, not via user field
          const profileQuery = user.role === "parent"
            ? { "parentGuardian.email": user.email?.toLowerCase().trim() }
            : (collectionName === "collegeadmins" || collectionName === "schoolAdmins")
              ? { accountId: new mongoose.Types.ObjectId(user.id) }
              : collectionName === "users"
                ? { _id: new mongoose.Types.ObjectId(user.id) }
                : { user: new mongoose.Types.ObjectId(user.id) };

          const userdata = await collection.findOne(profileQuery);
          if (userdata) {
            const colId = userdata.college || userdata.collegeId;
            const brId = userdata.branch || userdata.branchId;
            if (colId) {
              req.collegeId = colId.toString();
            }
            if (brId) {
              req.branchId = brId.toString();
            }
            if (userdata.collegeKey) {
              req.user.collegeKey = userdata.collegeKey;
            }
          }
        }
      } catch (err) {
        // Log error silently, proceed to check req.collegeId
      }
    }

    // Except for platform roles, users must belong to a college
    if (!req.collegeId && user.role !== "centralAdmin" && user.role !== "platformSupport") {
      return res.status(403).json({
        success: false,
        message: "Forbidden: Access denied. No associated college found.",
      });
    }

    next();
  };
};
