import { model, Schema } from "mongoose";
import { IExamTypeDoc, IExamTypeModel } from "../schemas";

const examTypeSchema = new Schema<IExamTypeDoc>(
  {
    data: [
      {
        key: String,
        value: Schema.Types.Mixed, // maxMarks
        minMarks: {
          type: Number,
          min: [0, "Minimum marks cannot be negative."],
        },
      },
    ],
    college: {
      type: Schema.Types.ObjectId,
      ref: "College",
      required: [true, "ExamType must belong to a college!"],
    },
  },
  {
    timestamps: true,
  }
);

export const ExamType = model<IExamTypeDoc, IExamTypeModel>("ExamType", examTypeSchema, "examtypes");
