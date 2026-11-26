import { model, Schema } from "mongoose";
import {
  IClassAttendanceSessionDoc,
  IClassAttendanceSessionModel,
} from "../schemas";
import { DAY_OF_WEEK } from "../enums/class.enums";
import { ATTENDANCE_SESSION_STATUS } from "../enums/attendance.enums";

const classAttendanceSessionSchema = new Schema<IClassAttendanceSessionDoc>(
  {
    schoolId: {
      type: "ObjectID",
      ref: "OnboardedSchool",
    },
    schoolKey: {
      type: String,
      trim: true,
    },
    collegeId: {
      type: "ObjectID",
      ref: "College",
    },
    collegeKey: {
      type: String,
      trim: true,
    },
    classId: {
      type: "ObjectID",
      ref: "Class",
      required: true,
    },
    course: {
      type: "ObjectID",
      ref: "Course",
      required: true,
    },
    courseName: {
      type: String,
      trim: true,
      required: true,
    },
    subjectCode: {
      type: String,
      trim: true,
      required: true,
    },
    subjectName: {
      type: String,
      trim: true,
      required: true,
    },
    className: {
      type: String,
      trim: true,
    },
    section: {
      type: String,
      trim: true,
    },
    semester: {
      type: Number,
      min: 1,
    },
    academicYear: {
      type: String,
      trim: true,
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    dayOfWeek: {
      type: String,
      enum: Object.values(DAY_OF_WEEK),
      required: true,
    },
    startTime: {
      type: String,
      trim: true,
      required: true,
    },
    endTime: {
      type: String,
      trim: true,
      required: true,
    },
    totalStudents: {
      type: Number,
      default: 0,
      min: 0,
    },
    presentCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    absentCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    leaveCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    attendancePercentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    sessionStatus: {
      type: String,
      enum: Object.values(ATTENDANCE_SESSION_STATUS),
      default: ATTENDANCE_SESSION_STATUS.DRAFT,
    },
    markedBy: {
      type: "ObjectID",
      ref: "User",
      required: true,
    },
    markedByName: {
      type: String,
      trim: true,
      required: true,
    },
    markedAt: {
      type: Date,
      default: Date.now,
    },
    isLocked: {
      type: Boolean,
      default: false,
    },
    remarks: {
      type: String,
      trim: true,
    },
    attendanceRecords: [
      {
        student: {
          type: Schema.Types.ObjectId,
          ref: "Student",
          required: true,
        },
        status: {
          type: String,
          enum: ["Present", "Absent", "Leave"],
          required: true,
        },
      },
    ],
  },
  {
    timestamps: true,
    toObject: { getters: true },
    toJSON: { getters: true },
  },
);

classAttendanceSessionSchema.index({ classId: 1, date: 1 }, { unique: true });
classAttendanceSessionSchema.index(
  {
    academicYear: 1,
    course: 1,
    semester: 1,
    classId: 1,
    section: 1,
    subjectCode: 1,
    markedBy: 1,
    date: 1,
  },
  { unique: true }
);
classAttendanceSessionSchema.index({ schoolKey: 1, className: 1, section: 1, date: 1 });
classAttendanceSessionSchema.index({ collegeKey: 1, course: 1, semester: 1, date: 1 });
classAttendanceSessionSchema.index({ subjectCode: 1, date: 1 });

classAttendanceSessionSchema.pre("validate", async function (this: IClassAttendanceSessionDoc) {
  if (!this.schoolId && !this.collegeId) {
    throw new Error("Either schoolId or collegeId is required");
  }
  if (this.schoolId && this.collegeId) {
    throw new Error("Cannot set both schoolId and collegeId");
  }
});

export const ClassAttendanceSession = model<
  IClassAttendanceSessionDoc,
  IClassAttendanceSessionModel
>("ClassAttendanceSession", classAttendanceSessionSchema, "class_attendance_sessions");