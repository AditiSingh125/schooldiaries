import { model, Schema, Document } from "mongoose";

export interface ITeacherAttendanceDoc extends Document {
  faculty: Schema.Types.ObjectId;
  date: Date;
  status: "Present" | "Absent" | "Leave";
  time?: string;
  confidence?: number;
  photo?: string;
  college: Schema.Types.ObjectId;
  schoolId?: Schema.Types.ObjectId;
  manual?: boolean;
}

const teacherAttendanceSchema = new Schema<ITeacherAttendanceDoc>(
  {
    faculty: {
      type: Schema.Types.ObjectId,
      ref: "Faculty",
      required: [true, "Attendance must belong to a Faculty/Teacher!"],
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
    time: {
      type: String,
      trim: true,
    },
    confidence: {
      type: Number,
    },
    photo: {
      type: String,
      trim: true,
    },
    college: {
      type: Schema.Types.ObjectId,
      ref: "College",
    },
    schoolId: {
      type: Schema.Types.ObjectId,
      ref: "OnboardedSchool",
    },
    manual: {
      type: Boolean,
      default: false,
    }
  },
  {
    timestamps: true,
  }
);

teacherAttendanceSchema.index({ faculty: 1, date: 1 }, { unique: true });

export const TeacherAttendance = model<ITeacherAttendanceDoc>(
  "TeacherAttendance", 
  teacherAttendanceSchema, 
  "teacher_attendances"
);
