import { model, Schema } from "mongoose";
import { IAuditLogDoc, IAuditLogModel } from "../schemas";

const auditLogSchema = new Schema<IAuditLogDoc>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: false,
    },
    username: {
      type: String,
      required: false,
    },
    role: {
      type: String,
      required: false,
    },
    institutionId: {
      type: String,
      required: false,
    },
    branchId: {
      type: String,
      required: false,
    },
    ipAddress: {
      type: String,
      required: false,
    },
    browser: {
      type: String,
      required: false,
    },
    os: {
      type: String,
      required: false,
    },
    requestId: {
      type: String,
      required: false,
    },
    action: {
      type: String,
      required: true,
    },
    details: {
      type: String,
      required: true,
    },
    oldData: {
      type: Schema.Types.Mixed,
      required: false,
    },
    newData: {
      type: Schema.Types.Mixed,
      required: false,
    },
  },
  {
    timestamps: true,
  }
);

// Index for performance querying logs by action, timestamp, and user/institution
auditLogSchema.index({ institutionId: 1, createdAt: -1 });
auditLogSchema.index({ userId: 1, createdAt: -1 });
auditLogSchema.index({ action: 1, createdAt: -1 });

export const AuditLog = model<IAuditLogDoc, IAuditLogModel>("AuditLog", auditLogSchema, "audit_logs");
