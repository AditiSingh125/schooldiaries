import { Model } from "mongoose";
import { Role } from "../enums";
import { TypesObjectId } from ".";

export interface IAccounts {
  id: TypesObjectId;
  name: string;
  email: string;
  password: string;
  role: Role;
  status: string;
  islocked?: boolean;
  attempt: number;
  lockedUntil?: Date;
}

export interface IAccountsDoc extends IAccounts, Document {
  _id: TypesObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export type IAccountModel = Model<IAccountsDoc>;
