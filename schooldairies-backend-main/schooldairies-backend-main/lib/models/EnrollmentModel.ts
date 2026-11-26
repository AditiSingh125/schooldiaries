import { model, Schema } from "mongoose";
import { IEnrollmentDoc, IEnrollmentModel } from "../schemas";

const enrollmentSchema = new Schema<IEnrollmentDoc>(
  {
    student: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Enrollment must belong to a student!"],
    },
    subject: {
      type: Schema.Types.ObjectId,
      ref: "Subject",
      required: [true, "Enrollment must belong to a subject!"],
    },
    college: {
      type: Schema.Types.ObjectId,
      ref: "College",
      required: [true, "Enrollment must belong to a college!"],
    },
    course: {
      type: Schema.Types.ObjectId,
      ref: "Course",
      required: [true, "Enrollment must have a course"],
    },
    section: {
      type: String,
      required: [true, "Enrollment must have a section"],
    },
  },
  {
    timestamps: true,
  }
);

export const Enrollment = model<IEnrollmentDoc, IEnrollmentModel>("Enrollment", enrollmentSchema, "enrollments");
