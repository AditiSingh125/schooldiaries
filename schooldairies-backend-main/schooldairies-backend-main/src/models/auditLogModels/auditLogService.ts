import { Request, Response, NextFunction } from "express";
import auditLogDao from "../../dao/auditLogDao";

class AuditLogService {
  async createLog(req: Request, res: Response, next: NextFunction) {
    try {
      const { action, details } = req.body;
      const log = await auditLogDao.create({
        userId: (req as any).user?._id || req.body.userId,
        action,
        details,
        ipAddress: req.ip,
      });
      return res.status(201).json({ success: true, data: log });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async getAllLogs(req: Request, res: Response, next: NextFunction) {
    try {
      const filter: any = {};
      if (req.user && req.user.role !== "central_admin") {
        if (req.branchId) {
          filter.branchId = req.branchId;
        } else if (req.collegeId) {
          filter.institutionId = req.collegeId;
        } else {
          return res.status(200).json({ success: true, results: 0, data: [] });
        }
      }
      const logs = await auditLogDao.find(filter);
      return res.status(200).json({ success: true, results: logs.length, data: logs });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }
}

export default new AuditLogService();
