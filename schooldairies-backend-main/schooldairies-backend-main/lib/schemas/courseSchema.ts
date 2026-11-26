import { Document, Model } from "mongoose";
import { TypesObjectId } from ".";
import { ENTITY_TYPE } from "../enums/admission.enums";
import {
  COURSE_LEVEL,
  COURSE_TYPE,
  COURSE_STATUS,
  DURATION_UNIT,
  FEE_FREQUENCY,
} from "../enums/course.enum";

export interface ICourseSubject {
  name: string;
  code: string;
  credits?: number;
  semester?: number;
  isElective: boolean;
}

export interface IFeeComponent {
  name: string; // e.g. "Tuition Fee", "Lab Fee", "Library Fee", "Hostel Fee"
  amount: number;
  frequency: FEE_FREQUENCY;
  semester?: number; // applicable if frequency is SEMESTER_WISE
  isOptional: boolean;
  isRefundable: boolean;
  description?: string;
}

export interface ISemesterFee {
  semester: number;
  feeComponents: IFeeComponent[];
  totalFee: number;
}

export interface ICourse {
  id: TypesObjectId;
  entityType: ENTITY_TYPE;
  entityId: TypesObjectId;
  createdBy: TypesObjectId;
  collegeId?: TypesObjectId;
  collegeKey?: string;
  courseName: string;
  courseCode: string;
  shortName?: string;
  department?: string;
  level: COURSE_LEVEL;
  courseType: COURSE_TYPE;
  duration: number;
  durationUnit: DURATION_UNIT;
  totalSemesters?: number;
  description?: string;
  eligibilityCriteria?: string;
  minimumPercentage?: number;
  entranceExamRequired: boolean;
  entranceExamNames?: string[];
  totalSeats: number;
  availableSeats: number;
  subjects?: ICourseSubject[];
  feeComponents: IFeeComponent[];
  semesterWiseFee?: ISemesterFee[];
  totalCourseFee: number;
  affiliatedUniversity?: string;
  approvedBy?: string[];
  status: COURSE_STATUS;
  academicYear: string;
  hodName?: string;
  hodContactNo?: string;
  hodEmail?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ICourseDoc extends ICourse, Document {
  _id: TypesObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export type ICourseModel = Model<ICourseDoc>;