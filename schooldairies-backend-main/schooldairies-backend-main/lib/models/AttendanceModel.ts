import { model, Schema } from "mongoose";
import { IAttendanceDoc, IAttendanceModel } from "../schemas";

const attendanceSchema = new Schema<IAttendanceDoc>(
  {
    student: {
      type: Schema.Types.ObjectId,
      ref: "Student",
      required: [true, "Attendance must belong to a Student!"],
    },
    timetableSlot: {
      type: Schema.Types.ObjectId,
      ref: "TimetableSlot",
    },
    classId: {
      type: Schema.Types.ObjectId,
      ref: "Class",
    },
    classAttendanceSessionId: {
      type: Schema.Types.ObjectId,
      ref: "ClassAttendanceSession",
    },
    date: {
      type: Date,
      required: [true, "Date is required"],
    },
    status: {
      type: String,
      enum: ["Present", "Absent", "Leave"],
      required: [true, "Attendance status is required"],
    },
    college: {
      type: Schema.Types.ObjectId,
      ref: "College",
    },
    schoolId: {
      type: Schema.Types.ObjectId,
      ref: "OnboardedSchool",
    },
  },
  {
    timestamps: true,
  }
);

attendanceSchema.index({ student: 1, timetableSlot: 1, classAttendanceSessionId: 1, date: 1 }, { unique: true });

export const Attendance = model<IAttendanceDoc, IAttendanceModel>("Attendance", attendanceSchema, "attendances");
