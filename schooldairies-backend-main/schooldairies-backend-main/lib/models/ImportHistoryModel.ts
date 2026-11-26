import { model, Schema } from "mongoose";
import { IImportHistoryDoc, IImportHistoryModel } from "../schemas";

const importHistorySchema = new Schema<IImportHistoryDoc>(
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
    collegeId: {
      type: Schema.Types.ObjectId,
      ref: "College",
      required: false,
    },
    branchId: {
      type: Schema.Types.ObjectId,
      ref: "Branch",
      required: false,
    },
    module: {
      type: String,
      required: true,
    },
    fileName: {
      type: String,
      required: true,
    },
    totalRows: {
      type: Number,
      default: 0,
    },
    imported: {
      type: Number,
      default: 0,
    },
    failed: {
      type: Number,
      default: 0,
    },
    skipped: {
      type: Number,
      default: 0,
    },
    durationMs: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ["Pending", "Processing", "Completed", "Failed", "Completed with errors"],
      required: true,
    },
    progressPercent: {
      type: Number,
      default: 0,
    },
    rowErrors: {
      type: [
        {
          rowNumber: Number,
          column: String,
          enteredValue: String,
          expectedValue: String,
          message: String,
        },
      ],
      default: [],
    },
    rows: {
      type: Array,
      default: [],
    },
    duplicateHandling: {
      type: String,
      default: "Skip",
    },
    rollbackOnError: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

importHistorySchema.index({ collegeId: 1, createdAt: -1 });

export const ImportHistory = model<IImportHistoryDoc, IImportHistoryModel>(
  "ImportHistory",
  importHistorySchema,
  "import_histories"
);
