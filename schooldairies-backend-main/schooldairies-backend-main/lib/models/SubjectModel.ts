import { model, Schema } from "mongoose";
import { ISubjectDoc, ISubjectModel } from "../schemas";

const subjectSchema = new Schema<ISubjectDoc>(
  {
    subjectCode: {
      type: String,
      required: [true, "Subject code is required"],
      trim: true,
    },
    subjectName: {
      type: String,
      required: [true, "Subject name is required"],
      trim: true,
    },
    semester: {
      type: String,
      required: [true, "Semester is required"],
      trim: true,
    },
    creditHours: {
      type: Number,
      required: [true, "Credit hours are required"],
      min: 1,
    },
    description: {
      type: String,
    },
    course: {
      type: Schema.Types.ObjectId,
      ref: "Course",
      required: [true, "Subject must belong to a Course!"],
    },
    college: {
      type: Schema.Types.ObjectId,
      ref: "College",
      required: [true, "Subject must belong to a College!"],
    },
  },
  {
    timestamps: true,
    toObject: { getters: true },
    toJSON: { getters: true },
  }
);

subjectSchema.index({ subjectCode: 1, college: 1 }, { unique: true });

export const Subject = model<ISubjectDoc, ISubjectModel>("Subject", subjectSchema, "subjects");
