import { model, Schema } from "mongoose";
import { IFeeTransactionDocument, IFeeTransactionModel } from "../schemas";

const feeTransactionSchema = new Schema<IFeeTransactionDocument>(
  {
    collegeId: {
      type: Schema.Types.ObjectId,
      ref: "College",
      required: true,
    },
    studentId: {
      type: Schema.Types.ObjectId,
      ref: "Student",
      required: true,
    },
    feeComponentName: {
      type: String,
      required: true,
      trim: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    paymentMethod: {
      type: String,
      enum: ["Cash", "UPI", "Bank Transfer", "Cheque", "Online"],
      required: true,
    },
    paymentDate: {
      type: Date,
      default: Date.now,
      required: true,
    },
    receiptNumber: {
      type: String,
      required: true,
      unique: true,
    },
    referenceNumber: {
      type: String,
      trim: true,
    },
    collectedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    remarks: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ["Paid", "Pending Verification", "Rejected"],
      default: "Paid",
      required: true,
    },
    paymentDetails: {
      receivedBy: String,
      upiApp: String,
      screenshotUrl: String,
      bankName: String,
      transactionNumber: String,
      chequeNumber: String,
      chequeDate: Date,
    },
    scholarshipApplied: {
      type: Boolean,
      default: false,
    },
    discountApplied: {
      type: Boolean,
      default: false,
    },
    fineApplied: {
      type: Number,
      default: 0,
    },
    waiverApplied: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

feeTransactionSchema.index({ collegeId: 1, createdAt: -1 });
feeTransactionSchema.index({ studentId: 1, createdAt: -1 });
feeTransactionSchema.index({ receiptNumber: 1 }, { unique: true });
// Compound indexes for aggregation-based dashboard & reports
feeTransactionSchema.index({ collegeId: 1, status: 1, paymentDate: -1 });
feeTransactionSchema.index({ collegeId: 1, paymentMethod: 1 });

export const FeeTransaction = model<IFeeTransactionDocument, IFeeTransactionModel>(
  "FeeTransaction",
  feeTransactionSchema,
  "fee_transactions"
);
