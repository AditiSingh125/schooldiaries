import { Document, Model } from "mongoose";
import { TypesObjectId } from ".";
import {
    ADMISSION_TYPE,
    ADMISSION_STATUS,
    GENDER,
    CATEGORY,
    ENTITY_TYPE,
    DOCUMENT_TYPE,
    PAYMENT_STATUS,
} from "../enums/admission.enums";

export interface IAdmissionDocument {
    type: DOCUMENT_TYPE;
    url: string;
    verified: boolean;
    verifiedBy?: TypesObjectId;
    verifiedAt?: Date;
    remarks?: string;
}

export interface IPreviousEducation {
    institutionName: string;
    board?: string;
    university?: string;
    yearOfPassing: number;
    percentage?: number;
    grade?: string;
    rollNumber?: string;
}

export interface IParentGuardian {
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

export interface IAdmission {
    id: TypesObjectId;
    entityType: ENTITY_TYPE;
    entityId: TypesObjectId;
    createdBy: TypesObjectId;
    collegeId?: TypesObjectId;
    collegeKey?: string;
    applicationNo: string;
    admissionType: ADMISSION_TYPE;
    academicYear: string;
    appliedFor: string;
    studentName: string;
    dob: Date;
    gender: GENDER;
    bloodGroup?: string;
    nationality: string;
    religion?: string;
    category: CATEGORY;
    aadharNo?: string;
    photo?: string;
    parentGuardian: IParentGuardian;
    address: string;
    city: string;
    state: string;
    country: string;
    pincode: string;
    previousEducation?: IPreviousEducation;
    documents: IAdmissionDocument[];
    admissionStatus: ADMISSION_STATUS;
    interviewDate?: Date;
    interviewRemarks?: string;
    reviewedBy?: TypesObjectId;
    reviewedAt?: Date;
    rejectionReason?: string;
    feeAmount?: number;
    feePaid?: number;
    paymentStatus: PAYMENT_STATUS;
    transactionId?: string;
    assignedRollNumber?: string;
    assignedSection?: string;
    assignedCourse?: string;
    assignedSemester?: number;
    enrolledStudentId?: TypesObjectId;
    enrolledAt?: Date;
    remarks?: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface IAdmissionDoc extends IAdmission, Document {
    _id: TypesObjectId;
    createdAt: Date;
    updatedAt: Date;
}

export type IAdmissionModel = Model<IAdmissionDoc>;