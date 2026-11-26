import { Model, Document } from "mongoose";
import { TypesObjectId } from ".";

export interface ISubject {
  id: TypesObjectId;
  subjectCode: string;
  subjectName: string;
  semester: string;
  creditHours: number;
  description?: string;
  course: TypesObjectId;
  college: TypesObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export interface ISubjectDoc extends ISubject, Document {
  _id: TypesObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export type ISubjectModel = Model<ISubjectDoc>;
