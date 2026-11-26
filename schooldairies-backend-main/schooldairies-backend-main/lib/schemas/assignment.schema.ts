import { Document, Model } from "mongoose";
import { TypesObjectId } from ".";
import {
  ASSIGNMENT_TYPE,
  ASSIGNMENT_STATUS,
  SUBMISSION_MODE,
} from "../enums/assignment.enums";

export interface IAssignmentAttachment {
  fileName: string;
  fileUrl: string;
  fileType?: string;
}

export interface IAssignment {
  id: TypesObjectId;
  schoolId?: TypesObjectId;
  schoolKey?: string;
  collegeId?: TypesObjectId;
  collegeKey?: string;
  createdBy: TypesObjectId;
  course: TypesObjectId;
  courseName: string;
  subjectCode: string;
  subjectName: string;
  className?: string;
  section?: string;
  semester?: number;
  academicYear: string;
  title: string;
  description: string;
  assignmentType: ASSIGNMENT_TYPE;
  attachments?: IAssignmentAttachment[];
  submissionMode: SUBMISSION_MODE;
  maxMarks: number;
  assignedDate: Date;
  dueDate: Date;
  allowLateSubmission: boolean;
  lateSubmissionPenaltyPercent?: number;
  assignedBy: TypesObjectId;
  assignedByName: string;
  status: ASSIGNMENT_STATUS;
  totalStudentsAssigned: number;
  totalSubmitted: number;
  totalGraded: number;
  remarks?: string;
  // Submission configuration
  passingMarks?: number;
  instructions?: string;
  allowTextAnswer?: boolean;
  allowLinkSubmission?: boolean;
  allowedFileTypes?: string[];
  maxFileSizeMB?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface IAssignmentDoc extends IAssignment, Document {
  _id: TypesObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export type IAssignmentModel = Model<IAssignmentDoc>;