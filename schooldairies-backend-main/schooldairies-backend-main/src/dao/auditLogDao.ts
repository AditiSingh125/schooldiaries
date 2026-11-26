import { AuditLog } from "../../lib/models";

class AuditLogDao {
  async create(data: any) {
    return AuditLog.create(data);
  }

  async find(filter: any = {}) {
    return AuditLog.find(filter).sort({ createdAt: -1 });
  }
}

export default new AuditLogDao();
