import { model, Schema } from "mongoose";
import { IMarksDoc, IMarksModel } from "../schemas";

const marksSchema = new Schema<IMarksDoc>(
  {
    student: {
      type: Schema.Types.ObjectId,
      ref: "Student",
      required: true,
    },
    timetableSlot: {
      type: Schema.Types.ObjectId,
      ref: "TimetableSlot",
      required: true,
    },
    marksFinalized: {
      type: Boolean,
      default: false,
    },
    assignmentName: {
      type: String,
      required: true,
    },
    marksObtained: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    minMarks: {
      type: Number,
      required: true,
      min: 0,
    },
    totalMarks: {
      type: Number,
      required: true,
      min: 1,
    },
    college: {
      type: Schema.Types.ObjectId,
      ref: "College",
      required: true,
    },
    faculty: {
      type: Schema.Types.ObjectId,
      ref: "Faculty",
      required: true,
    },
    subject: {
      type: Schema.Types.ObjectId,
      ref: "Subject",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

export const Marks = model<IMarksDoc, IMarksModel>("Marks", marksSchema, "marks");
