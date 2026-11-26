import { model, Schema } from "mongoose";
import { IAssignmentDoc, IAssignmentModel } from "../schemas";
import {
  ASSIGNMENT_TYPE,
  ASSIGNMENT_STATUS,
  SUBMISSION_MODE,
} from "../enums/assignment.enums";
import { Course } from "./CourseModel";

const assignmentAttachmentSchema = new Schema(
  {
    fileName: {
      type: String,
      trim: true,
      required: true,
    },
    fileUrl: {
      type: String,
      trim: true,
      required: true,
    },
    fileType: {
      type: String,
      trim: true,
    },
  },
  { _id: false },
);

const assignmentSchema = new Schema<IAssignmentDoc>(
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
    title: {
      type: String,
      trim: true,
      required: true,
    },
    description: {
      type: String,
      trim: true,
      required: true,
    },
    assignmentType: {
      type: String,
      enum: Object.values(ASSIGNMENT_TYPE),
      required: true,
    },
    attachments: {
      type: [assignmentAttachmentSchema],
      default: undefined,
    },
    submissionMode: {
      type: String,
      enum: Object.values(SUBMISSION_MODE),
      default: SUBMISSION_MODE.FILE_UPLOAD,
    },
    maxMarks: {
      type: Number,
      required: true,
      min: 0,
    },
    assignedDate: {
      type: Date,
      required: true,
    },
    dueDate: {
      type: Date,
      required: true,
    },
    allowLateSubmission: {
      type: Boolean,
      default: false,
    },
    lateSubmissionPenaltyPercent: {
      type: Number,
      min: 0,
      max: 100,
    },
    assignedBy: {
      type: "ObjectID",
      ref: "Faculty",
      required: true,
    },
    assignedByName: {
      type: String,
      trim: true,
      required: true,
    },
    status: {
      type: String,
      enum: Object.values(ASSIGNMENT_STATUS),
      default: ASSIGNMENT_STATUS.DRAFT,
    },
    totalStudentsAssigned: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalSubmitted: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalGraded: {
      type: Number,
      default: 0,
      min: 0,
    },
    remarks: {
      type: String,
      trim: true,
    },
    passingMarks: {
      type: Number,
      min: 0,
    },
    instructions: {
      type: String,
      trim: true,
    },
    allowTextAnswer: {
      type: Boolean,
      default: false,
    },
    allowLinkSubmission: {
      type: Boolean,
      default: false,
    },
    allowedFileTypes: {
      type: [String],
      default: [],
    },
    maxFileSizeMB: {
      type: Number,
      default: 50,
      min: 1,
    },
  },
  {
    timestamps: true,
    toObject: { getters: true },
    toJSON: { getters: true },
  },
);

assignmentSchema.index({ schoolKey: 1, className: 1, section: 1, academicYear: 1 });
assignmentSchema.index({ collegeKey: 1, course: 1, semester: 1, academicYear: 1 });
assignmentSchema.index({ course: 1, subjectCode: 1 });
assignmentSchema.index({ assignedBy: 1 });
assignmentSchema.index({ status: 1, dueDate: 1 });

assignmentSchema.pre("validate", async function (this: IAssignmentDoc) {
  if (!this.schoolId && !this.collegeId) {
    throw new Error("Either schoolId or collegeId is required");
  }
  if (this.schoolId && this.collegeId) {
    throw new Error("Cannot set both schoolId and collegeId");
  }

  if (this.dueDate && this.assignedDate && this.dueDate < this.assignedDate) {
    throw new Error("Due date cannot be before assigned date");
  }

  const courseDoc = await Course.findById(this.course).lean();

  if (!courseDoc) {
    throw new Error("Referenced course does not exist");
  }

  const validSubject = (courseDoc.subjects || []).some(
    (s: any) => s.code === this.subjectCode,
  );

  if (!validSubject) {
    throw new Error(
      `Subject "${this.subjectCode}" does not exist in the course "${courseDoc.courseName}"`,
    );
  }
});

export const Assignment = model<IAssignmentDoc, IAssignmentModel>(
  "Assignment",
  assignmentSchema,
  "assignments",
);