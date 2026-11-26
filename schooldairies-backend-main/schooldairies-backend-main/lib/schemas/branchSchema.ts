import { Model, Document } from "mongoose";
import { TypesObjectId } from ".";
import { accountStatus } from "../enums";

export interface IBranch {
  id: TypesObjectId;
  collegeId: TypesObjectId;
  name: string;
  code: string;
  address?: string;
  status: accountStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface IBranchDoc extends IBranch, Document {
  _id: TypesObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export type IBranchModel = Model<IBranchDoc>;
