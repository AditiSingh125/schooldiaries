/**
 * Core type definitions for School ERP System
 */

// ==================== USER & AUTH ====================

export type UserRole =
  | 'super_admin'
  | 'school_chain_admin'
  | 'principal'
  | 'teacher'
  | 'student'
  | 'parent'
  | 'accountant'
  | 'receptionist'
  | 'hr_manager'
  | 'medical_officer'
  | 'transport_officer';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatar?: string;
  phone?: string;
  schoolId: string;
  schoolName: string;
  permissions: Permission[];
  createdAt: Date;
  updatedAt: Date;
}

export type Action = 'create' | 'read' | 'update' | 'delete' | 'approve' | 'manage';
export type Resource =
  | 'student'
  | 'teacher'
  | 'fee'
  | 'exam'
  | 'attendance'
  | 'payroll'
  | 'leave'
  | 'timetable'
  | 'library'
  | 'transport'
  | 'hostel'
  | 'inventory'
  | 'report'
  | 'communication'
  | 'health_record'
  | 'visitor'
  | 'school'
  | 'all';

export interface Permission {
  action: Action;
  resource: Resource;
  conditions?: Record<string, any>;
}

// ==================== SCHOOL ====================

export interface School {
  id: string;
  name: string;
  logo?: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  phone: string;
  email: string;
  website?: string;
  principalName: string;
  establishedYear: number;
  board: 'CBSE' | 'ICSE' | 'STATE' | 'IB';
  theme: SchoolTheme;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface SchoolTheme {
  primaryColor: string;
  secondaryColor: string;
  logoUrl?: string;
}

// ==================== STUDENT ====================

export interface Student {
  id: string;
  admissionNumber: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  dateOfBirth: Date;
  gender: 'Male' | 'Female' | 'Other';
  bloodGroup?: string;
  aadhaarNumber?: string;
  email?: string;
  phone?: string;
  
  // Academic
  classId: string;
  className: string;
  section: string;
  rollNumber: string;
  admissionDate: Date;
  academicYear: string;
  
  // Guardian
  fatherName: string;
  fatherPhone?: string;
  fatherOccupation?: string;
  motherName: string;
  motherPhone?: string;
  motherOccupation?: string;
  guardianEmail?: string;
  
  // Address
  address: string;
  city: string;
  state: string;
  pincode: string;
  
  // Status
  status: 'Active' | 'Inactive' | 'Transferred' | 'Graduated';
  
  // Metadata
  avatar?: string;
  documents?: StudentDocument[];
  schoolId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface StudentDocument {
  id: string;
  type: 'birth_certificate' | 'aadhaar' | 'transfer_certificate' | 'photo' | 'other';
  name: string;
  url: string;
  uploadedAt: Date;
}

// ==================== TEACHER ====================

export interface Teacher {
  id: string;
  employeeId: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: Date;
  gender: 'Male' | 'Female' | 'Other';
  dateOfJoining: Date;
  qualification: string;
  department: string;
  subjects: string[];
  address: string;
  city: string;
  state: string;
  pincode: string;
  avatar?: string;
  status: 'Active' | 'On Leave' | 'Resigned';
  schoolId: string;
  createdAt: Date;
  updatedAt: Date;
}

// ==================== ATTENDANCE ====================

export interface Attendance {
  id: string;
  studentId: string;
  classId: string;
  date: Date;
  status: 'Present' | 'Absent' | 'Late' | 'Half Day' | 'On Leave';
  period?: number;
  markedBy: string;
  markedByName: string;
  remarks?: string;
  schoolId: string;
  createdAt: Date;
  updatedAt: Date;
  synced?: boolean; // For offline PWA
}

export interface AttendanceStats {
  totalDays: number;
  presentDays: number;
  absentDays: number;
  percentage: number;
  consecutiveAbsences: number;
  isAtRisk: boolean; // AI-flagged
}

// ==================== FEES ====================

export interface FeeStructure {
  id: string;
  classId: string;
  className: string;
  academicYear: string;
  heads: FeeHead[];
  totalAmount: number;
  schoolId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface FeeHead {
  id: string;
  name: string;
  amount: number;
  dueDate: Date;
  isMandatory: boolean;
}

export interface FeePayment {
  id: string;
  studentId: string;
  studentName: string;
  feeStructureId: string;
  amount: number;
  paidAmount: number;
  dueAmount: number;
  paymentDate?: Date;
  paymentMethod?: 'Cash' | 'Card' | 'Online' | 'Cheque';
  transactionId?: string;
  receiptNumber?: string;
  status: 'Paid' | 'Partial' | 'Pending' | 'Overdue';
  isLateFee: boolean;
  discount?: number;
  remarks?: string;
  schoolId: string;
  createdAt: Date;
  updatedAt: Date;
}

// ==================== EXAMINATION ====================

export interface Exam {
  id: string;
  name: string;
  type: 'Unit Test' | 'Mid Term' | 'Final' | 'Other';
  startDate: Date;
  endDate: Date;
  academicYear: string;
  classIds: string[];
  status: 'Scheduled' | 'Ongoing' | 'Completed';
  schoolId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ExamResult {
  id: string;
  examId: string;
  studentId: string;
  studentName: string;
  classId: string;
  marks: SubjectMark[];
  totalMarks: number;
  obtainedMarks: number;
  percentage: number;
  grade: string;
  rank?: number;
  remarks?: string;
  schoolId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface SubjectMark {
  subjectId: string;
  subjectName: string;
  maxMarks: number;
  marksObtained: number;
  grade?: string;
}

// ==================== TIMETABLE ====================

export interface Timetable {
  id: string;
  classId: string;
  className: string;
  section: string;
  academicYear: string;
  effectiveFrom: Date;
  periods: TimetablePeriod[];
  schoolId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface TimetablePeriod {
  id: string;
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';
  periodNumber: number;
  startTime: string;
  endTime: string;
  subjectId: string;
  subjectName: string;
  teacherId: string;
  teacherName: string;
  roomNumber?: string;
}

// ==================== NOTIFICATIONS ====================

export interface Notification {
  id: string;
  userId: string;
  type: 'fee_reminder' | 'exam_announcement' | 'attendance_alert' | 'general' | 'emergency';
  title: string;
  body: string;
  link?: string;
  priority: 'low' | 'medium' | 'high';
  isRead: boolean;
  createdAt: Date;
}

// ==================== DASHBOARD ====================

export interface DashboardStats {
  totalStudents?: number;
  totalTeachers?: number;
  presentToday?: number;
  absentToday?: number;
  feeCollectedToday?: number;
  feePending?: number;
  upcomingExams?: number;
  newAdmissions?: number;
}

export interface DashboardWidget {
  id: string;
  type: 'stats' | 'chart' | 'calendar' | 'activity' | 'alerts';
  title: string;
  position: { x: number; y: number };
  size: { w: number; h: number };
  isVisible: boolean;
  config?: Record<string, any>;
}

// ==================== API ====================

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ApiError {
  message: string;
  code: string;
  details?: Record<string, any>;
}
