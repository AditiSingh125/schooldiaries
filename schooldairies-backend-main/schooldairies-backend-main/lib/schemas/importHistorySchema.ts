import { Model, Document } from "mongoose";
import { TypesObjectId } from ".";

export interface IImportError {
  rowNumber: number;
  column?: string;
  enteredValue?: string;
  expectedValue?: string;
  message: string;
}

export interface IImportHistory {
  id: TypesObjectId;
  userId?: TypesObjectId;
  username?: string;
  collegeId?: TypesObjectId;
  branchId?: TypesObjectId;
  module: string;
  fileName: string;
  totalRows: number;
  imported: number;
  failed: number;
  skipped: number;
  durationMs: number;
  status: "Pending" | "Processing" | "Completed" | "Failed" | "Completed with errors";
  progressPercent?: number;
  createdAt: Date;
  rowErrors?: IImportError[];
  rows?: any[];
  duplicateHandling?: string;
  rollbackOnError?: boolean;
}

export interface IImportHistoryDoc extends IImportHistory, Document {
  _id: TypesObjectId;
}

export type IImportHistoryModel = Model<IImportHistoryDoc>;
