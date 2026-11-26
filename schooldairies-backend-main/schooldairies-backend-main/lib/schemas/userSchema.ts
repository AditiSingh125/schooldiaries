import { Model, Document } from "mongoose";
import { Role } from "../enums";
import { TypesObjectId } from ".";

export interface IUser {
  id: TypesObjectId;
  profilePhoto?: string;
  username: string;
  email: string;
  password?: string;
  contactNumber?: string;
  role: Role;
  collegeId?: TypesObjectId;
  collegeKey?: string;
  firstLogin: boolean;
  passwordChangedAt?: Date;
  passwordResetToken?: string;
  passwordResetExpires?: Date;
  active: boolean;
  attempt?: number;
  islocked?: boolean;
  lockedUntil?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface IUserDoc extends IUser, Document {
  _id: TypesObjectId;
  createdAt: Date;
  updatedAt: Date;
  correctPassword(candidatePassword: string, passwordHash: string): Promise<boolean>;
  changedPasswordAfter(JWTTimestamp: number): boolean;
  createPasswordResetToken(): string;
}

export type IUserModel = Model<IUserDoc>;
