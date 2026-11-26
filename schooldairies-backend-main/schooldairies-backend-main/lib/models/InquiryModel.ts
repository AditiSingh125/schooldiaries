import { model, Schema } from "mongoose";
import { IInquiryDoc, IInquiryModel } from "../schemas";

const inquirySchema = new Schema<IInquiryDoc>(
  {
    name: {
      type: String,
      required: true,
    },
    mobile: {
      type: String,
      required: true,
    },
    institution: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ["Request Pricing", "Book Free Demo"],
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

export const Inquiry = model<IInquiryDoc, IInquiryModel>("Inquiry", inquirySchema, "inquiries");
