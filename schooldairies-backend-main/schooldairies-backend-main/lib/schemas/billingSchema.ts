import { Model, Document } from "mongoose";
import { TypesObjectId } from ".";

export interface IBilling {
  id: TypesObjectId;
  collegeId: TypesObjectId;
  amount: number;
  plan: "Starter" | "Growth" | "Enterprise";
  status: "Paid" | "Unpaid";
  invoiceNumber: string;
  billingDate: Date;
  createdAt: Date;
}

export interface IBillingDoc extends IBilling, Document {
  _id: TypesObjectId;
}

export type IBillingModel = Model<IBillingDoc>;
