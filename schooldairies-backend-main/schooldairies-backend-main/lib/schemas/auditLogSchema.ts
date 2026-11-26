import { Model, Document } from "mongoose";
import { TypesObjectId } from ".";

export interface IAuditLog {
  id: TypesObjectId;
  userId?: TypesObjectId;
  username?: string;
  role?: string;
  institutionId?: string;
  branchId?: string;
  ipAddress?: string;
  browser?: string;
  os?: string;
  requestId?: string;
  action: string;
  details: string;
  oldData?: any;
  newData?: any;
  createdAt: Date;
}

export interface IAuditLogDoc extends IAuditLog, Document {
  _id: TypesObjectId;
}

export type IAuditLogModel = Model<IAuditLogDoc>;
