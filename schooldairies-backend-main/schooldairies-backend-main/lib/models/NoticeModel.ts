import { model, Schema } from "mongoose";
import { INoticeDoc, INoticeModel } from "../schemas";

const noticeSchema = new Schema<INoticeDoc>(
  {
    title: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ["event", "workshop", "conference", "series", "other"],
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    location: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    college: {
      type: Schema.Types.ObjectId,
      ref: "College",
      required: true,
    },
    courseName: {
      type: String,
      required: false,
    },
  },
  {
    timestamps: true,
  }
);

export const Notice = model<INoticeDoc, INoticeModel>("Notice", noticeSchema, "notices");
