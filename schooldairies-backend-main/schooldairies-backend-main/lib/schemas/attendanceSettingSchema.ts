import { Model, Document } from "mongoose";
import { TypesObjectId } from ".";

export interface IAttendanceOverride {
  overrideType: "Date" | "Class" | "Faculty";
  targetId: string; // ISO date string, Class ObjectId, or Faculty ObjectId
  allowEdit: boolean;
  expiresAt?: Date;
}

export interface IAttendanceSetting {
  id: TypesObjectId;
  collegeId: TypesObjectId;
  enableAttendance: boolean;
  enableLock: boolean;
  monthEndLock: boolean;
  lockAfterDays: number;
  allowPastAttendance: boolean;
  allowFutureAttendance: boolean;
  allowWeekendAttendance: boolean;
  allowHolidayAttendance: boolean;
  pastDaysLimit: number;
  futureDaysLimit: number;
  minimumAttendance: number;
  overrides?: IAttendanceOverride[];
}

export interface IAttendanceSettingDoc extends IAttendanceSetting, Document {
  _id: TypesObjectId;
}

export type IAttendanceSettingModel = Model<IAttendanceSettingDoc>;
