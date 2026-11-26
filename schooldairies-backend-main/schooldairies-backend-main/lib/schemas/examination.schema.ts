import { Document, Model } from "mongoose";
import { TypesObjectId } from ".";
import { EXAM_TYPE, EXAM_STATUS, EVALUATION_MODE } from "../enums/examination.enums";

export interface IExamSubjectSchedule {
  subjectCode: string;
  subjectName: string;
  examDate: Date;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  maxMarks: number;
  passingMarks: number;
  room?: string;
  invigilatorId?: TypesObjectId;
  invigilatorName?: string;
  teacherId: TypesObjectId;
  teacherName?: string;
}

export interface IExamination {
  id: TypesObjectId;
  schoolId?: TypesObjectId;
  schoolKey?: string;
  collegeId?: TypesObjectId;
  collegeKey?: string;
  createdBy: TypesObjectId;
  examName: string;
  examType: EXAM_TYPE;
  course: TypesObjectId;
  courseName: string;
  className?: string;
  section?: string;
  semester?: number;
  academicYear: string;
  evaluationMode: EVALUATION_MODE;
  examSubjects: IExamSubjectSchedule[];
  status: EXAM_STATUS;
  resultDeclared: boolean;
  resultDeclaredAt?: Date;
  remarks?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IExaminationDoc extends IExamination, Document {
  _id: TypesObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export type IExaminationModel = Model<IExaminationDoc>;