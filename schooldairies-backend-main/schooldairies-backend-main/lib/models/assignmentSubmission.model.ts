import { model, Schema } from "mongoose";
import {
  IAssignmentSubmissionDoc,
  IAssignmentSubmissionModel,
} from "../schemas";
import { SUBMISSION_STATUS } from "../enums/assignment.enums";
import { Assignment } from "./assignment.model";

const submissionAttachmentSchema = new Schema(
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

const assignmentSubmissionSchema = new Schema<IAssignmentSubmissionDoc>(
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
    assignmentId: {
      type: "ObjectID",
      ref: "Assignment",
      required: true,
    },
    assignmentTitle: {
      type: String,
      trim: true,
      required: true,
    },
    course: {
      type: "ObjectID",
      ref: "Course",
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
    studentId: {
      type: "ObjectID",
      ref: "Student",
      required: true,
    },
    studentName: {
      type: String,
      trim: true,
      required: true,
    },
    rollNumber: {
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
    submissionStatus: {
      type: String,
      enum: Object.values(SUBMISSION_STATUS),
      default: SUBMISSION_STATUS.NOT_SUBMITTED,
    },
    textAnswer: {
      type: String,
      trim: true,
    },
    submissionLink: {
      type: String,
      trim: true,
    },
    attachments: {
      type: [submissionAttachmentSchema],
      default: undefined,
    },
    submittedAt: {
      type: Date,
    },
    isLate: {
      type: Boolean,
      default: false,
    },
    maxMarks: {
      type: Number,
      required: true,
      min: 0,
    },
    marksObtained: {
      type: Number,
      min: 0,
    },
    gradedBy: {
      type: "ObjectID",
      ref: "User",
    },
    gradedByName: {
      type: String,
      trim: true,
    },
    gradedAt: {
      type: Date,
    },
    feedback: {
      type: String,
      trim: true,
    },
    resubmissionAllowed: {
      type: Boolean,
      default: false,
    },
    remarks: {
      type: String,
      trim: true,
    },
    isLocked: {
      type: Boolean,
      default: false,
    },
    extendedDueDate: {
      type: Date,
    },
    versionHistory: {
      type: [
        new Schema(
          {
            submittedAt: { type: Date },
            attachments: { type: [submissionAttachmentSchema], default: undefined },
            submissionStatus: { type: String },
            textAnswer: { type: String, trim: true },
            submissionLink: { type: String, trim: true },
          },
          { _id: false },
        )
      ],
      default: [],
    },
  },
  {
    timestamps: true,
    toObject: { getters: true },
    toJSON: { getters: true },
  },
);

// one submission per student per assignment
assignmentSubmissionSchema.index(
  { assignmentId: 1, studentId: 1 },
  { unique: true },
);

assignmentSubmissionSchema.index({ studentId: 1, academicYear: 1 });
assignmentSubmissionSchema.index({ studentId: 1, subjectCode: 1 });
assignmentSubmissionSchema.index({ assignmentId: 1 });
assignmentSubmissionSchema.index({ schoolKey: 1, className: 1, section: 1, assignmentId: 1 });
assignmentSubmissionSchema.index({ collegeKey: 1, course: 1, semester: 1, assignmentId: 1 });
assignmentSubmissionSchema.index({ submissionStatus: 1 });

assignmentSubmissionSchema.pre("validate", async function (this: IAssignmentSubmissionDoc) {
  if (!this.schoolId && !this.collegeId) {
    throw new Error("Either schoolId or collegeId is required");
  }
  if (this.schoolId && this.collegeId) {
    throw new Error("Cannot set both schoolId and collegeId");
  }

  const assignmentDoc = await Assignment.findById(this.assignmentId).lean();

  if (!assignmentDoc) {
    throw new Error("Referenced assignment does not exist");
  }

  if (assignmentDoc.subjectCode !== this.subjectCode) {
    throw new Error(
      `Subject mismatch: submission subject does not match assignment subject "${assignmentDoc.subjectCode}"`,
    );
  }
});

assignmentSubmissionSchema.pre("save", function (this: IAssignmentSubmissionDoc) {
  if (this.marksObtained !== undefined && this.marksObtained !== null) {
    this.submissionStatus = SUBMISSION_STATUS.GRADED;
  }
});

export const AssignmentSubmission = model<
  IAssignmentSubmissionDoc,
  IAssignmentSubmissionModel
>("AssignmentSubmission", assignmentSubmissionSchema, "assignment_submissions");