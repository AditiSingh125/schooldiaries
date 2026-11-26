import { model, Schema } from "mongoose";
import { IBillingDoc, IBillingModel } from "../schemas";

const billingSchema = new Schema<IBillingDoc>(
  {
    collegeId: {
      type: Schema.Types.ObjectId,
      ref: "College",
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    plan: {
      type: String,
      enum: ["Starter", "Growth", "Enterprise"],
      required: true,
    },
    status: {
      type: String,
      enum: ["Paid", "Unpaid"],
      default: "Unpaid",
    },
    invoiceNumber: {
      type: String,
      required: true,
    },
    billingDate: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

export const Billing = model<IBillingDoc, IBillingModel>("Billing", billingSchema, "billings");
