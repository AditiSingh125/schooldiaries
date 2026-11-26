import { model, Schema } from "mongoose";
import { ITimetableSlotDoc, ITimetableSlotModel } from "../schemas";

const timetableSlotSchema = new Schema<ITimetableSlotDoc>(
  {
    course: {
      type: Schema.Types.ObjectId,
      ref: "Course",
      required: [true, "Timetable slot must belong to a Course!"],
    },
    faculty: {
      type: Schema.Types.ObjectId,
      ref: "Faculty",
    },
    section: {
      type: String,
      required: [true, "Section is required"],
    },
    subject: {
      type: String,
      required: [true, "Subject code is required"],
    },
    dayOfWeek: {
      type: String,
      enum: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      required: [true, "Day of the week is required"],
    },
    time: {
      type: String,
      required: [true, "Time is required"],
    },
    college: {
      type: Schema.Types.ObjectId,
      ref: "College",
      required: [true, "Timetable slot must belong to a College!"],
    },
  },
  {
    timestamps: true,
  }
);

export const TimetableSlot = model<ITimetableSlotDoc, ITimetableSlotModel>(
  "TimetableSlot",
  timetableSlotSchema,
  "timetableslots"
);
