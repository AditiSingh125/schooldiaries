import { Schema, Model, Document } from "mongoose";

import { STUDENT_STATUS, FEE_PAYMENT_STATUS, BLOOD_GROUP, HOSTEL_STATUS, ATTENDANCE_STATUS } from "../enums";
import { TypesObjectId } from ".";

export interface IFee {
  type: string;
  amount: number;
  paidAmount?: number;
  balance?: number;
  status: FEE_PAYMENT_STATUS;
  dueDate?: Date;
  paymentDate?: Date;
}

export interface IStudentAdmission {
  applicationNumber: string;
  admissionDate: Date;
  course: TypesObjectId;
  section: TypesObjectId;
  hostelStatus: HOSTEL_STATUS;
  transportStatus: string;
  admissionFeeStatus: FEE_PAYMENT_STATUS;
  rollNumber: string;
  registrationNumber: string;
}

export interface IAward {
  name: string;
  type: string;
  description?: string;
  date: Date;
  year: number;
  certificates?: string[];
}

export interface IConduct {
  comportamiento: string;
  remarks?: string;
  date?: Date;
}

export interface IStudentParentGuardian {
  fatherName: string;
  motherName: string;
  guardianName?: string;
  guardianRelation?: string;
  contactNo: string;
  alternateContactNo?: string;
  email?: string;
  occupation?: string;
  annualIncome?: number;
}

export interface IStudentFeePayment {
  feeComponentName: string;
  amount: number;
  frequency: string;
  semester?: number;
  amountPaid: number;
  balance: number;
  paymentStatus: FEE_PAYMENT_STATUS;
  dueDate?: Date;
  lastPaidDate?: Date;
  transactionIds?: string[];
  discount?: number;
  scholarship?: number;
  fine?: number;
  waiver?: number;
}

export interface IAcademicRecord {
  academicYear: string;
  semester?: number;
  course?: TypesObjectId;
  className?: string;
  section?: string;
  rollNumber: string;
  result?: string;
  percentage?: number;
  cgpa?: number;
  promoted?: boolean;
}

export interface IStudentDocumentField {
  type: string;
  url: string;
  verified?: boolean;
  verifiedBy?: TypesObjectId;
  verifiedAt?: Date;
}

export interface ISubjectAttendanceSummary {
  subject?: TypesObjectId;
  subjectName: string;
  totalClasses: number;
  presentCount: number;
  absentCount: number;
  leaveCount: number;
  attendancePercentage: number;
}

export interface IMonthlyAttendanceSummary {
  month: number;
  year: number;
  totalDays: number;
  presentDays: number;
  absentDays: number;
  leaveDays: number;
  attendancePercentage: number;
}

export interface IAttendanceSummary {
  totalClasses: number;
  presentCount: number;
  absentCount: number;
  leaveCount: number;
  overallAttendancePercentage: number;
  lastMarkedDate?: Date;
  lastMarkedStatus?: ATTENDANCE_STATUS;
  monthlySummary?: IMonthlyAttendanceSummary[];
  subjectWiseSummary?: ISubjectAttendanceSummary[];
}

export interface IStudentAttendanceDay {
  date: Date;
  classId: TypesObjectId;
  status: "Present" | "Absent" | "Leave";
  markedBy: TypesObjectId;
}

export interface IStudent {
  id: TypesObjectId;
  user: any;
  course: any;
  registrationNumber?: string;
  section?: string;
  semester?: string;
  batch?: string;
  college?: any;
  dateOfBirth?: Date;
  gender?: string;
  bloodGroup?: string | BLOOD_GROUP;
  enrollmentStatus?: string;
  fatherName?: string;
  fatherContactNo?: string;
  motherName?: string;
  motherContactNo?: string;
  residentialAddress?: string;
  state?: string;
  profilePhoto?: string;
  subjects?: any[];
  
  schoolId?: TypesObjectId;
  schoolKey?: string;
  collegeId?: TypesObjectId;
  collegeKey?: string;
  admissionId?: TypesObjectId;
  createdBy?: TypesObjectId;
  userId?: TypesObjectId;
  studentCode?: string;
  rollNumber?: string;
  name?: string;
  dob?: Date;
  nationality?: string;
  religion?: string;
  category?: string;
  aadharNo?: string;
  photo?: string;
  email?: string;
  contactNo?: string;
  address?: string;
  city?: string;
  country?: string;
  pincode?: string;
  parentGuardian?: IStudentParentGuardian;
  className?: string;
  currentSemester?: number;
  academicYear?: string;
  hostelStatus?: string | HOSTEL_STATUS;
  hostelRoomNo?: string;
  transportOpted?: boolean;
  transportRoute?: string;
  academicHistory?: IAcademicRecord[];
  feePayments?: IStudentFeePayment[];
  totalFeeDue?: number;
  totalFeePaid?: number;
  attendanceSummary?: IAttendanceSummary;
  attendanceDays?: IStudentAttendanceDay[];
  documents?: IStudentDocumentField[];
  status?: string | STUDENT_STATUS;
  admissionDate?: Date;
  graduationDate?: Date;
  transferCertificateNo?: string;
  remarks?: string;

  entityType?: string;
  entityId?: TypesObjectId;
  phone?: string;
  zipCode?: string;
  hostel?: TypesObjectId;
  transport?: TypesObjectId;
  previousEducation?: TypesObjectId;
  siblings?: TypesObjectId[];
  fees?: IFee[];
  previousCourses?: TypesObjectId[];
  admissions?: IStudentAdmission[];
  awards?: IAward[];
  conducts?: IConduct[];

  createdAt: Date;
  updatedAt: Date;
}

export interface IStudentDocument extends IStudent, Document {
  _id: TypesObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export type IStudentModel = Model<IStudentDocument>;