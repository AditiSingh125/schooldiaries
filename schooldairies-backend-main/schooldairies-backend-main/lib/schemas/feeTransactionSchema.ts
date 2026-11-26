import { Document, Model } from "mongoose";
import { TypesObjectId } from ".";

export interface IFeeTransaction {
  collegeId: TypesObjectId;
  studentId: TypesObjectId;
  feeComponentName: string;
  amount: number;
  paymentMethod: "Cash" | "UPI" | "Bank Transfer" | "Cheque" | "Online";
  paymentDate: Date;
  receiptNumber: string;
  referenceNumber?: string;
  collectedBy: TypesObjectId;
  remarks?: string;
  status: "Paid" | "Pending Verification" | "Rejected";
  paymentDetails?: {
    receivedBy?: string;
    upiApp?: string;
    screenshotUrl?: string;
    bankName?: string;
    transactionNumber?: string;
    chequeNumber?: string;
    chequeDate?: Date;
  };
  scholarshipApplied?: boolean;
  discountApplied?: boolean;
  fineApplied?: number;
  waiverApplied?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface IFeeTransactionDocument extends IFeeTransaction, Document {
  _id: TypesObjectId;
}

export type IFeeTransactionModel = Model<IFeeTransactionDocument>;
