import { Model } from "mongoose";
import { TypesObjectId } from ".";
import { accountStatus } from "../enums";

export interface ISchoolAdmin {
  id: TypesObjectId;
  accountId: TypesObjectId;
  schoolCode: string;
  schoolKey: string;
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

export interface ISchoolAdminDoc extends ISchoolAdmin, Document {
  _id: TypesObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export type ISchoolAdminModel = Model<ISchoolAdminDoc>;
