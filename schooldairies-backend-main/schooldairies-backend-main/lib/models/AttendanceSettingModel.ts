import { model, Schema } from "mongoose";
import { IAttendanceSettingDoc, IAttendanceSettingModel } from "../schemas";

const attendanceOverrideSchema = new Schema(
  {
    overrideType: {
      type: String,
      enum: ["Date", "Class", "Faculty"],
      required: true,
    },
    targetId: {
      type: String,
      required: true,
    },
    allowEdit: {
      type: Boolean,
      default: true,
    },
    expiresAt: {
      type: Date,
    },
  },
  { _id: false }
);

const attendanceSettingSchema = new Schema<IAttendanceSettingDoc>(
  {
    collegeId: {
      type: Schema.Types.ObjectId,
      ref: "College",
      required: true,
      unique: true,
    },
    enableAttendance: {
      type: Boolean,
      default: true,
    },
    enableLock: {
      type: Boolean,
      default: true,
    },
    monthEndLock: {
      type: Boolean,
      default: true,
    },
    lockAfterDays: {
      type: Number,
      default: 5,
    },
    allowPastAttendance: {
      type: Boolean,
      default: true,
    },
    allowFutureAttendance: {
      type: Boolean,
      default: false,
    },
    allowWeekendAttendance: {
      type: Boolean,
      default: false,
    },
    allowHolidayAttendance: {
      type: Boolean,
      default: false,
    },
    pastDaysLimit: {
      type: Number,
      default: 7,
    },
    futureDaysLimit: {
      type: Number,
      default: 0,
    },
    minimumAttendance: {
      type: Number,
      default: 75,
      min: 0,
      max: 100,
    },
    overrides: {
      type: [attendanceOverrideSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

attendanceSettingSchema.index({ collegeId: 1 });

export const AttendanceSetting = model<IAttendanceSettingDoc, IAttendanceSettingModel>(
  "AttendanceSetting",
  attendanceSettingSchema,
  "attendance_settings"
);
