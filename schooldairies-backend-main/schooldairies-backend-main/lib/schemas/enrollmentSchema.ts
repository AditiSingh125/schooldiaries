import { Model, Document } from "mongoose";
import { TypesObjectId } from ".";

export interface IEnrollment {
  id: TypesObjectId;
  student: TypesObjectId; 
  subject: TypesObjectId;
  college: TypesObjectId;
  course: TypesObjectId;
  section: string;
}

export interface IEnrollmentDoc extends IEnrollment, Document {
  _id: TypesObjectId;
}

export type IEnrollmentModel = Model<IEnrollmentDoc>;
