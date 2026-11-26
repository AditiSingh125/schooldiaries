import { Model, Document } from "mongoose";
import { TypesObjectId } from ".";

export interface IMarks {
  id: TypesObjectId;
  student: TypesObjectId;
  timetableSlot: TypesObjectId;
  marksFinalized: boolean;
  assignmentName: string;
  marksObtained: number;
  minMarks: number;
  totalMarks: number;
  college: TypesObjectId;
  faculty: TypesObjectId;
  subject: TypesObjectId;
  dateCreated: Date;
}

export interface IMarksDoc extends IMarks, Document {
  _id: TypesObjectId;
}

export type IMarksModel = Model<IMarksDoc>;
