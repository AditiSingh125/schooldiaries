import { Model, Document } from "mongoose";
import { TypesObjectId } from ".";

export interface INotificationToken {
  id: TypesObjectId;
  userId: TypesObjectId;
  token: string;
  deviceType?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface INotificationTokenDoc extends INotificationToken, Document {
  _id: TypesObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export type INotificationTokenModel = Model<INotificationTokenDoc>;
