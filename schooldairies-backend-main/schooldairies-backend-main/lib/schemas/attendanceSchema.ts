import { Model, Document } from "mongoose";
import { TypesObjectId } from ".";

export interface IAttendance {
  id: TypesObjectId;
  student: TypesObjectId;
  timetableSlot?: TypesObjectId;
  classId?: TypesObjectId;
  classAttendanceSessionId?: TypesObjectId;
  date: Date;
  status: "Present" | "Absent" | "Leave";
  college?: TypesObjectId;
  schoolId?: TypesObjectId;
  createdAt: Date;
}

export interface IAttendanceDoc extends IAttendance, Document {
  _id: TypesObjectId;
}

export type IAttendanceModel = Model<IAttendanceDoc>;
