import { Model, Document } from "mongoose";
import { TypesObjectId } from ".";

export interface IExamTypeItem {
  key: string;
  value: any; // maxMarks
  minMarks?: number;
}

export interface IExamType {
  id: TypesObjectId;
  data: IExamTypeItem[];
  college: TypesObjectId;
  createdAt: Date;
}

export interface IExamTypeDoc extends IExamType, Document {
  _id: TypesObjectId;
}

export type IExamTypeModel = Model<IExamTypeDoc>;
