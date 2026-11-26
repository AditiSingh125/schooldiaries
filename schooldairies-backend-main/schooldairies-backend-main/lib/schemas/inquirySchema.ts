import { Model, Document } from "mongoose";
import { TypesObjectId } from ".";

export interface IInquiry {
  name: string;
  mobile: string;
  institution: string;
  type: "Request Pricing" | "Book Free Demo";
  createdAt: Date;
}

export interface IInquiryDoc extends IInquiry, Document {
  _id: TypesObjectId;
}

export type IInquiryModel = Model<IInquiryDoc>;
