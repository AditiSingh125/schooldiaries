import { Document, Model } from "mongoose";
import { TypesObjectId } from ".";
import {
  DAY_OF_WEEK,
  CLASS_TYPE,
  CLASS_STATUS,
  RECURRENCE_TYPE,
} from "../enums/class.enums";

export interface IClass {
  id: TypesObjectId;
  schoolId?: TypesObjectId;
  schoolKey?: string;
  collegeId?: TypesObjectId;
  collegeKey?: string;
  createdBy: TypesObjectId;
  course: TypesObjectId;
  courseName: string;
  subjectCode: string;
  subjectName: string;
  assignedTeacherId: TypesObjectId;
  teacherName: string;
  className?: string;
  section?: string;
  semester?: number;
  academicYear: string;
  classType: CLASS_TYPE;
  recurrenceType: RECURRENCE_TYPE;
  dayOfWeek?: DAY_OF_WEEK;
  date?: Date;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  room?: string;
  building?: string;
  status: CLASS_STATUS;
  cancelledReason?: string;
  rescheduledFrom?: TypesObjectId;
  lastAttendanceSessionId?: TypesObjectId;
  lastAttendanceDate?: Date;
  totalSessionsHeld: number;
  remarks?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IClassDoc extends IClass, Document {
  _id: TypesObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export type IClassModel = Model<IClassDoc>;