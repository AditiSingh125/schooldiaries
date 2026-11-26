import { Document, Model } from "mongoose";
import { TypesObjectId } from ".";
import { RESULT_STATUS, GRADE } from "../enums/examination.enums";

export interface IExamResult {
  id: TypesObjectId;
  schoolId?: TypesObjectId;
  schoolKey?: string;
  collegeId?: TypesObjectId;
  collegeKey?: string;
  examinationId: TypesObjectId;
  examName: string;
  course: TypesObjectId;
  subjectCode: string;
  subjectName: string;
  studentId: TypesObjectId;
  studentName: string;
  rollNumber: string;
  className?: string;
  section?: string;
  semester?: number;
  academicYear: string;
  maxMarks: number;
  passingMarks: number;
  marksObtained?: number;
  grade?: GRADE;
  resultStatus: RESULT_STATUS;
  isRevaluated: boolean;
  revaluatedMarks?: number;
  revaluationRemarks?: string;
  evaluatedBy?: TypesObjectId;
  evaluatedByName?: string;
  evaluatedAt?: Date;
  remarks?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IExamResultDoc extends IExamResult, Document {
  _id: TypesObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export type IExamResultModel = Model<IExamResultDoc>;
