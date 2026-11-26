import { Document, Model } from "mongoose";
import { TypesObjectId } from ".";
import { GENDER } from "../enums/admission.enums";
import {
  FACULTY_DESIGNATION,
  EMPLOYMENT_TYPE,
  FACULTY_STATUS,
  QUALIFICATION_LEVEL,
} from "../enums/faculty.enums";

export interface IQualification {
  level: QUALIFICATION_LEVEL;
  degreeName: string;
  specialization?: string;
  institution: string;
  university?: string;
  yearOfCompletion: number;
  percentage?: number;
  grade?: string;
}

export interface IAssignedSubject {
  course: TypesObjectId; // ref to Course
  courseName: string;
  subjectCode: string; // matches subjects[].code inside the Course document
  subjectName: string;
  semester?: number;
  className?: string; // for school-level assignment (e.g. "10th Class")
  section?: string;
  academicYear: string;
  isClassTeacher?: boolean; // if this faculty is the class/section incharge for this assignment
  assignedAt: Date;
}

export interface IExperience {
  organizationName: string;
  designation: string;
  fromDate: Date;
  toDate?: Date;
  isCurrent: boolean;
  description?: string;
}

export interface IFacultyDocument {
  type: string;
  url: string;
  verified: boolean;
  verifiedBy?: TypesObjectId;
  verifiedAt?: Date;
}

export interface IFaculty {
  id: TypesObjectId;
  schoolId?: TypesObjectId;
  schoolKey?: string;
  collegeId?: TypesObjectId;
  collegeKey?: string;
  college?: TypesObjectId;
  createdBy: TypesObjectId;
  userId?: TypesObjectId;
  user?: TypesObjectId;
  employeeCode: string;
  name: string;
  dob: Date;
  gender: GENDER;
  bloodGroup?: string;
  nationality: string;
  email: string;
  contactNo: string;
  alternateContactNo?: string;
  address: string;
  city: string;
  state: string;
  country: string;
  pincode: string;
  photo?: string;
  department?: string;
  designation: FACULTY_DESIGNATION;
  employmentType: EMPLOYMENT_TYPE;
  dateOfJoining: Date;
  dateOfLeaving?: Date;
  qualifications: IQualification[];
  experience?: IExperience[];
  totalExperienceYears?: number;
  assignedSubjects: IAssignedSubject[];
  isClassTeacherOf?: string; // e.g. "10th Class - Section D"
  specializations?: string[];
  researchPublications?: string[];
  salary?: number;
  panNo?: string;
  aadharNo?: string;
  bankAccountNo?: string;
  bankIFSC?: string;
  documents?: IFacultyDocument[];
  status: FACULTY_STATUS;
  remarks?: string;
  faceSignature?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IFacultyDoc extends IFaculty, Document {
  _id: TypesObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export type IFacultyModel = Model<IFacultyDoc>;