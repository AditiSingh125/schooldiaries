import { Model, Document } from "mongoose";
import { TypesObjectId } from ".";
import { accountStatus } from "../enums";

export interface ICollegeAdmin {
  id: TypesObjectId;
  accountId: TypesObjectId;
  collegeId: TypesObjectId;
  collegeCode: string;
  collegeKey: string;
  name: string;
  email: string;
  phone: string;
  alternatePhone?: string;
  designation: string;
  profilePhoto?: string;
  status: accountStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface ICollegeAdminDoc extends ICollegeAdmin, Document {
  _id: TypesObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export type ICollegeAdminModel = Model<ICollegeAdminDoc>;
