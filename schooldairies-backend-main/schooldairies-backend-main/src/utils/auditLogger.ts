import { Request } from "express";
import { AuditLog } from "../../lib/models";

export function parseUserAgent(userAgent: string = "") {
  let browser = "Unknown";
  let os = "Unknown";
  
  const ua = userAgent.toLowerCase();
  
  if (ua.includes("firefox")) browser = "Firefox";
  else if (ua.includes("chrome")) browser = "Chrome";
  else if (ua.includes("safari")) browser = "Safari";
  else if (ua.includes("edge")) browser = "Edge";
  else if (ua.includes("opera") || ua.includes("opr")) browser = "Opera";
  else if (ua.includes("msie") || ua.includes("trident")) browser = "IE";
  
  if (ua.includes("windows")) os = "Windows";
  else if (ua.includes("macintosh") || ua.includes("mac os x")) os = "macOS";
  else if (ua.includes("linux")) os = "Linux";
  else if (ua.includes("android")) os = "Android";
  else if (ua.includes("iphone") || ua.includes("ipad")) os = "iOS";

  return { browser, os };
}

export async function logAuditEvent(
  req: Request | null,
  logData: {
    action: string;
    details: string;
    oldData?: any;
    newData?: any;
    userId?: any;
    username?: string;
    role?: string;
    institutionId?: string;
    branchId?: string;
  }
) {
  try {
    let finalUserId = logData.userId;
    let finalUsername = logData.username;
    let finalRole = logData.role;
    let finalInstitutionId = logData.institutionId;
    let finalBranchId = logData.branchId;
    
    let ipAddress = req ? ((req.headers["x-forwarded-for"] as string) ?? req.ip ?? "") : "";
    let userAgent = req ? req.headers["user-agent"] : "";
    let requestId = req ? (req as any).requestId : undefined;
    
    if (req && req.user) {
      if (!finalUserId) finalUserId = req.user.id || req.user._id;
      if (!finalUsername) finalUsername = req.user.username;
      if (!finalRole) finalRole = req.user.role;
      if (!finalInstitutionId) finalInstitutionId = req.collegeId || req.user.collegeId;
      if (!finalBranchId) finalBranchId = req.branchId || req.user.branchId;
    }
    
    const { browser, os } = parseUserAgent(userAgent);
    
    const auditLog = await AuditLog.create({
      userId: finalUserId,
      username: finalUsername,
      role: finalRole,
      institutionId: finalInstitutionId ? String(finalInstitutionId) : undefined,
      branchId: finalBranchId ? String(finalBranchId) : undefined,
      ipAddress,
      browser,
      os,
      requestId,
      action: logData.action,
      details: logData.details,
      oldData: logData.oldData,
      newData: logData.newData,
    });
    
    return auditLog;
  } catch (error) {
    console.error("[AuditLogger] Error logging audit event:", error);
  }
}
