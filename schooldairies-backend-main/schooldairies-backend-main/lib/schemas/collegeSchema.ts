import { Model } from "mongoose";
import { TypesObjectId } from ".";

export interface ICollege {
  id: TypesObjectId;
  createdBy: TypesObjectId;
  collegeAdminId: TypesObjectId;
  adminName: String;
  collegeKey: String;
  collegeName: string;
  collegeCode: string;
  collegeType: string; // e.g. "Engineering", "Arts & Science", "Medical", "Autonomous", "Deemed"
  affiliatedUniversity: string; // e.g. RTU, VGU, or "Autonomous" if not affiliated
  approvedBy?: string[]; // e.g. ["UGC", "AICTE", "PCI", "BCI"]
  accreditation?: string; // e.g. "NAAC A+", "NBA Accredited"
  medium: string;
  establishedYear: number;
  contactPersonName: string;
  designation: string; // e.g. "Principal", "Registrar", "Director"
  contactNo: string;
  alternateContactNo?: string;
  email: string;
  website?: string;
  address: string;
  city: string;
  state: string;
  status: string;
  country: string;
  pincode: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  totalStudents: number;
  totalTeachers: number;
  totalClasses: number;
  departments?: string[]; // e.g. ["Computer Science", "Mechanical", "Commerce"]
  coursesOffered?: string[]; // e.g. ["B.Tech", "M.Tech", "MBA", "BCA"]
  academicYear: string;
  currentSemester?: string;
  currentTerm?: string;
  semesterStartDate?: Date;
  semesterEndDate?: Date;
  totalSemesterWeeks?: number;
  academicYearStartDate?: Date;
  academicYearEndDate?: Date;
  timezone: string;
  plan: string;
  subscriptionStatus: string;
  subscriptionStartDate: Date;
  subscriptionEndDate: Date;
  planPause?: Date;
  planResume?: Date;
  onboardingStatus: string;
  logo?: string;
  logoUrl?: string;
  bankDetails?: {
    bankName?: string;
    accountNumber?: string;
    ifscCode?: string;
    accountHolderName?: string;
    upiId?: string;
    qrCodeUrl?: string;
    instructions?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface ICollegeDoc extends ICollege, Document {
  _id: TypesObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export type ICollegeModel = Model<ICollegeDoc>