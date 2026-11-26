import { Model, Document } from "mongoose";
import { TypesObjectId } from ".";

export interface ITimetableSlot {
  id: TypesObjectId;
  course: TypesObjectId;
  faculty?: TypesObjectId;
  section: string;
  subject: string;
  dayOfWeek: string;
  time: string;
  college: TypesObjectId;
  createdAt: Date;
}

export interface ITimetableSlotDoc extends ITimetableSlot, Document {
  _id: TypesObjectId;
}

export type ITimetableSlotModel = Model<ITimetableSlotDoc>;
