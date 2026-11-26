import { model, Schema } from "mongoose";
import { IExaminationDoc, IExaminationModel } from "../schemas";
import { EXAM_TYPE, EXAM_STATUS, EVALUATION_MODE } from "../enums/examination.enums";
import { Course } from "./CourseModel";

const examSubjectScheduleSchema = new Schema(
  {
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
    examDate: {
      type: Date,
      required: true,
    },
    startTime: {
      type: String,
      trim: true,
      required: true,
    },
    endTime: {
      type: String,
      trim: true,
      required: true,
    },
    durationMinutes: {
      type: Number,
      required: true,
      min: 1,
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
    room: {
      type: String,
      trim: true,
    },
    invigilatorId: {
      type: "ObjectID",
      ref: "Faculty",
    },
    invigilatorName: {
      type: String,
      trim: true,
    },
    teacherId: {
      type: "ObjectID",
      ref: "Faculty",
      required: true,
    },
    teacherName: {
      type: String,
      trim: true,
    },
  },
  { _id: false },
);

const examinationSchema = new Schema<IExaminationDoc>(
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
    examName: {
      type: String,
      trim: true,
      required: true,
    },
    examType: {
      type: String,
      enum: Object.values(EXAM_TYPE),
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
    evaluationMode: {
      type: String,
      enum: Object.values(EVALUATION_MODE),
      default: EVALUATION_MODE.MARKS,
    },
    examSubjects: {
      type: [examSubjectScheduleSchema],
      default: [],
    },
    status: {
      type: String,
      enum: Object.values(EXAM_STATUS),
      default: EXAM_STATUS.SCHEDULED,
    },
    resultDeclared: {
      type: Boolean,
      default: false,
    },
    resultDeclaredAt: {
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

examinationSchema.index({ schoolKey: 1, className: 1, section: 1, academicYear: 1 });
examinationSchema.index({ collegeKey: 1, course: 1, semester: 1, academicYear: 1 });
examinationSchema.index({ course: 1, examType: 1 });
examinationSchema.index({ status: 1 });

examinationSchema.pre("validate", async function (this: IExaminationDoc) {
  if (!this.schoolId && !this.collegeId) {
    throw new Error("Either schoolId or collegeId is required");
  }
  if (this.schoolId && this.collegeId) {
    throw new Error("Cannot set both schoolId and collegeId");
  }

  if (this.examSubjects && this.examSubjects.length > 0) {
    const courseDoc = await Course.findById(this.course).lean();

    if (!courseDoc) {
      throw new Error("Referenced course does not exist");
    }

    const validSubjectCodes = new Set(
      (courseDoc.subjects || []).map((s: any) => s.code),
    );

    for (const examSubject of this.examSubjects) {
      if (!validSubjectCodes.has(examSubject.subjectCode)) {
        throw new Error(
          `Subject "${examSubject.subjectCode}" does not exist in the course "${courseDoc.courseName}"`
        );
      }
    }
  }
});

export const Examination = model<IExaminationDoc, IExaminationModel>(
  "Examination",
  examinationSchema,
  "examinations",
);