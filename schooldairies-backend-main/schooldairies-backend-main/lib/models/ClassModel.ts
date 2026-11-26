import { model, Schema } from "mongoose";
import { IClassDoc, IClassModel } from "../schemas";
import {
  DAY_OF_WEEK,
  CLASS_TYPE,
  CLASS_STATUS,
  RECURRENCE_TYPE,
} from "../enums/class.enums";

const classSchema = new Schema<IClassDoc>(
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
    createdBy: {
      type: "ObjectID",
      ref: "User",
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
    assignedTeacherId: {
      type: "ObjectID",
      ref: "Faculty",
      required: true,
    },
    teacherName: {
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
    classType: {
      type: String,
      enum: Object.values(CLASS_TYPE),
      default: CLASS_TYPE.LECTURE,
    },
    recurrenceType: {
      type: String,
      enum: Object.values(RECURRENCE_TYPE),
      default: RECURRENCE_TYPE.WEEKLY,
    },
    dayOfWeek: {
      type: String,
      enum: Object.values(DAY_OF_WEEK),
    },
    date: {
      type: Date,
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
    durationMinutes: {
      type: Number,
      min: 1,
    },
    room: {
      type: String,
      trim: true,
    },
    building: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: Object.values(CLASS_STATUS),
      default: CLASS_STATUS.SCHEDULED,
    },
    cancelledReason: {
      type: String,
      trim: true,
    },
    rescheduledFrom: {
      type: "ObjectID",
      ref: "Class",
    },
    lastAttendanceSessionId: {
      type: "ObjectID",
      ref: "ClassAttendanceSession",
    },
    lastAttendanceDate: {
      type: Date,
    },
    totalSessionsHeld: {
      type: Number,
      default: 0,
      min: 0,
    },
    remarks: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
    toObject: { getters: true },
    toJSON: { getters: true },
  },
);

classSchema.index({ schoolKey: 1, className: 1, section: 1, dayOfWeek: 1 });
classSchema.index({ collegeKey: 1, course: 1, semester: 1, dayOfWeek: 1 });
classSchema.index({ assignedTeacherId: 1, dayOfWeek: 1 });
classSchema.index({ assignedTeacherId: 1, date: 1 });
classSchema.index({ course: 1, subjectCode: 1 });
classSchema.index({ status: 1 });

classSchema.pre("validate", async function (this: IClassDoc) {
  if (!this.schoolId && !this.collegeId) {
    throw new Error("Either schoolId or collegeId is required");
  }
  if (this.schoolId && this.collegeId) {
    throw new Error("Cannot set both schoolId and collegeId");
  }

  if (this.recurrenceType === RECURRENCE_TYPE.WEEKLY && !this.dayOfWeek) {
    throw new Error("dayOfWeek is required for weekly recurring classes");
  }
  if (this.recurrenceType === RECURRENCE_TYPE.ONE_TIME && !this.date) {
    throw new Error("date is required for one-time classes");
  }
});

classSchema.pre("save", async function (this: IClassDoc) {
  if (this.startTime && this.endTime) {
    const [startH, startM] = this.startTime.split(":").map(Number);
    const [endH, endM] = this.endTime.split(":").map(Number);
    const startTotal = startH * 60 + startM;
    const endTotal = endH * 60 + endM;
    this.durationMinutes = endTotal - startTotal;
  }
});

export const Class = model<IClassDoc, IClassModel>(
  "Class",
  classSchema,
  "classes",
);