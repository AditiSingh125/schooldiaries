import { Document, Model } from "mongoose";
import { TypesObjectId } from ".";
import { DAY_OF_WEEK } from "../enums/class.enums";
import { ATTENDANCE_SESSION_STATUS } from "../enums/attendance.enums";

export interface IAttendanceRecord {
  student: TypesObjectId;
  status: "Present" | "Absent" | "Leave";
}

export interface IClassAttendanceSession {
  id: TypesObjectId;
  schoolId?: TypesObjectId;
  schoolKey?: string;
  collegeId?: TypesObjectId;
  collegeKey?: string;
  classId: TypesObjectId;
  course: TypesObjectId;
  courseName: string;
  subjectCode: string;
  subjectName: string;
  className?: string;
  section?: string;
  semester?: number;
  academicYear: string;
  date: Date;
  dayOfWeek: DAY_OF_WEEK;
  startTime: string;
  endTime: string;
  totalStudents: number;
  presentCount: number;
  absentCount: number;
  leaveCount: number;
  attendancePercentage: number;
  sessionStatus: ATTENDANCE_SESSION_STATUS;
  markedBy: TypesObjectId;
  markedByName: string;
  markedAt: Date;
  isLocked: boolean;
  remarks?: string;
  attendanceRecords?: IAttendanceRecord[];
  createdAt: Date;
  updatedAt: Date;
}

export interface IClassAttendanceSessionDoc
  extends IClassAttendanceSession,
    Document {
  _id: TypesObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export type IClassAttendanceSessionModel = Model<IClassAttendanceSessionDoc>;