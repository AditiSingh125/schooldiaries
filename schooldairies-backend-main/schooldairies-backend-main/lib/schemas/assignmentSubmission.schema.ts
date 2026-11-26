import { Document, Model } from "mongoose";
import { TypesObjectId } from ".";
import { SUBMISSION_STATUS } from "../enums/assignment.enums";

export interface ISubmissionAttachment {
  fileName: string;
  fileUrl: string;
  fileType?: string;
}

export interface IAssignmentSubmission {
  id: TypesObjectId;
  schoolId?: TypesObjectId;
  schoolKey?: string;
  collegeId?: TypesObjectId;
  collegeKey?: string;
  assignmentId: TypesObjectId;
  assignmentTitle: string;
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
  submissionStatus: SUBMISSION_STATUS;
  textAnswer?: string;
  submissionLink?: string;
  attachments?: ISubmissionAttachment[];
  submittedAt?: Date;
  isLate: boolean;
  maxMarks: number;
  marksObtained?: number;
  gradedBy?: TypesObjectId;
  gradedByName?: string;
  gradedAt?: Date;
  feedback?: string;
  resubmissionAllowed: boolean;
  remarks?: string;
  // Per-student faculty overrides
  isLocked?: boolean;
  extendedDueDate?: Date;
  // History of previous submissions
  versionHistory?: {
    submittedAt?: Date;
    attachments?: ISubmissionAttachment[];
    submissionStatus?: string;
    textAnswer?: string;
    submissionLink?: string;
  }[];
  createdAt: Date;
  updatedAt: Date;
}

export interface IAssignmentSubmissionDoc
  extends IAssignmentSubmission,
    Document {
  _id: TypesObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export type IAssignmentSubmissionModel = Model<IAssignmentSubmissionDoc>;