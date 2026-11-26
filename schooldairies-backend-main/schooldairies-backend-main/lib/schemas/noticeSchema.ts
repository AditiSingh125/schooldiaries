import { Model, Document } from "mongoose";
import { TypesObjectId } from ".";

export interface INotice {
  id: TypesObjectId;
  title: string;
  type: "event" | "workshop" | "conference" | "series" | "other";
  date: Date;
  location: string;
  description: string;
  college: TypesObjectId;
  courseName?: string;
  createdAt: Date;
}

export interface INoticeDoc extends INotice, Document {
  _id: TypesObjectId;
}

export type INoticeModel = Model<INoticeDoc>;
