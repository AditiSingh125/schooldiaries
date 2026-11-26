import { model, Schema } from "mongoose";
import { IExamResultDoc, IExamResultModel } from "../schemas";
import { RESULT_STATUS, GRADE } from "../enums/examination.enums";
import { Examination } from "./examination.model";

const examResultSchema = new Schema<IExamResultDoc>(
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
    examinationId: {
      type: "ObjectID",
      ref: "Examination",
      required: true,
    },
    examName: {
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
    maxMarks: {
      type: Number,
      required: true,
      min: 0,
    },
    passingMarks: {
      type: Number,
      required: true,
      min: 0,
    },
    marksObtained: {
      type: Number,
      min: 0,
    },
    grade: {
      type: String,
      enum: Object.values(GRADE),
    },
    resultStatus: {
      type: String,
      enum: Object.values(RESULT_STATUS),
      default: RESULT_STATUS.ABSENT,
    },
    isRevaluated: {
      type: Boolean,
      default: false,
    },
    revaluatedMarks: {
      type: Number,
      min: 0,
    },
    revaluationRemarks: {
      type: String,
      trim: true,
    },
    evaluatedBy: {
      type: "ObjectID",
      ref: "User",
    },
    evaluatedByName: {
      type: String,
      trim: true,
    },
    evaluatedAt: {
      type: Date,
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

examResultSchema.index(
  { examinationId: 1, studentId: 1, subjectCode: 1 },
  { unique: true },
);

examResultSchema.index({ studentId: 1, academicYear: 1 });
examResultSchema.index({ studentId: 1, subjectCode: 1 });
examResultSchema.index({ examinationId: 1 });
examResultSchema.index({ schoolKey: 1, className: 1, section: 1, examinationId: 1 });
examResultSchema.index({ collegeKey: 1, course: 1, semester: 1, examinationId: 1 });
examResultSchema.index({ resultStatus: 1 });

examResultSchema.pre("validate", async function (this: IExamResultDoc) {
  if (!this.schoolId && !this.collegeId) {
    throw new Error("Either schoolId or collegeId is required");
  }
  if (this.schoolId && this.collegeId) {
    throw new Error("Cannot set both schoolId and collegeId");
  }

  const examDoc = await Examination.findById(this.examinationId).lean();

  if (!examDoc) {
    throw new Error("Referenced examination does not exist");
  }

  const validSubject = (examDoc.examSubjects || []).find(
    (s: any) => s.subjectCode === this.subjectCode,
  );

  if (!validSubject) {
    throw new Error(
      `Subject "${this.subjectCode}" is not scheduled in the examination "${examDoc.examName}"`
    );
  }
});

examResultSchema.pre("save", function (this: IExamResultDoc) {
  if (this.marksObtained !== undefined && this.marksObtained !== null) {
    this.resultStatus =
      this.marksObtained >= this.passingMarks
        ? RESULT_STATUS.PASS
        : RESULT_STATUS.FAIL;

    const percentage = (this.marksObtained / this.maxMarks) * 100;
    if (percentage >= 90) this.grade = GRADE.A_PLUS;
    else if (percentage >= 80) this.grade = GRADE.A;
    else if (percentage >= 70) this.grade = GRADE.B_PLUS;
    else if (percentage >= 60) this.grade = GRADE.B;
    else if (percentage >= 50) this.grade = GRADE.C_PLUS;
    else if (percentage >= 40) this.grade = GRADE.C;
    else if (percentage >= this.passingMarks) this.grade = GRADE.D;
    else this.grade = GRADE.F;
  }
});

export const ExamResult = model<IExamResultDoc, IExamResultModel>(
  "ExamResult",
  examResultSchema,
  "exam_results",
);