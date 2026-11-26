import { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import { Student, ExamResult, AttendanceSetting, User, FeeTransaction } from "../../../lib/models";
import classDao from "../../dao/classDao";
import { Role } from "../../../lib/enums";

class ParentService {
  constructor() {
    this.searchParentByEmail = this.searchParentByEmail.bind(this);
    this.getStudentForParent = this.getStudentForParent.bind(this);
    this.getMyChildren = this.getMyChildren.bind(this);
    this.getChildProfile = this.getChildProfile.bind(this);
    this.getChildAttendanceSummary = this.getChildAttendanceSummary.bind(this);
    this.getChildAttendanceAll = this.getChildAttendanceAll.bind(this);
    this.getChildFees = this.getChildFees.bind(this);
    this.getChildTimetable = this.getChildTimetable.bind(this);
    this.getChildResults = this.getChildResults.bind(this);
  }
  /**
   * Search existing parent details by email (for student creation modal)
   */
  async searchParentByEmail(req: Request, res: Response, next: NextFunction) {
    try {
      const email = (req.query.email as string || "").toLowerCase().trim();
      if (!email) {
        return res.status(400).json({ success: false, message: "Email query parameter is required" });
      }

      // First search student with matching parentGuardian.email
      const studentWithParent = await Student.findOne({
        "parentGuardian.email": new RegExp(`^${email}$`, "i")
      }).lean();

      if (studentWithParent && studentWithParent.parentGuardian) {
        const pg = studentWithParent.parentGuardian;
        return res.status(200).json({
          success: true,
          found: true,
          data: {
            fatherName: pg.fatherName || "",
            motherName: pg.motherName || "",
            guardianName: pg.guardianName || "",
            guardianRelation: pg.guardianRelation || "",
            contactNo: pg.contactNo || "",
            alternateContactNo: pg.alternateContactNo || "",
            email: pg.email || email,
            occupation: pg.occupation || "",
            annualIncome: pg.annualIncome || "",
          },
        });
      }

      // Next check if user account with role parent exists
      const parentUser = await User.findOne({
        $or: [
          { email: new RegExp(`^${email}$`, "i") },
          { username: new RegExp(`^${email}$`, "i") }
        ],
        role: Role.PARENT
      }).lean();

      if (parentUser) {
        return res.status(200).json({
          success: true,
          found: true,
          data: {
            fatherName: parentUser.username || "",
            motherName: "",
            guardianName: parentUser.username || "",
            guardianRelation: "Parent",
            contactNo: parentUser.contactNumber || "",
            alternateContactNo: "",
            email: parentUser.email || email,
            occupation: "",
            annualIncome: "",
          },
        });
      }

      return res.status(200).json({
        success: true,
        found: false,
        message: "No existing parent found with this email",
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Helper method to locate student profile for logged in parent
   */
  private async getStudentForParent(req: Request, studentId?: string) {
    const parentEmail = req.user?.email;
    const parentContact = req.user?.contactNumber;
    const parentUsername = req.user?.username;

    const queryConditions: any[] = [];
    if (parentEmail) {
      const cleanEmail = parentEmail.toLowerCase().trim();
      queryConditions.push({ "parentGuardian.email": new RegExp(`^${cleanEmail}$`, "i") });
      queryConditions.push({ email: new RegExp(`^${cleanEmail}$`, "i") });
    }
    if (parentContact) {
      queryConditions.push({ "parentGuardian.contactNo": parentContact });
    }
    if (parentUsername) {
      queryConditions.push({ "parentGuardian.email": new RegExp(`^${parentUsername}$`, "i") });
    }

    if (queryConditions.length === 0) return null;

    // 1. If explicit studentId is provided and valid, verify it belongs to this parent
    if (studentId && mongoose.Types.ObjectId.isValid(studentId)) {
      const student = await Student.findOne({ _id: studentId, $or: queryConditions })
        .populate({ path: "user", select: "-password" })
        .populate("course");
      if (student) return student;
    }

    // 2. Fallback to default (first) matching child
    return await Student.findOne({ $or: queryConditions })
      .populate({ path: "user", select: "-password" })
      .populate("course");
  }

  /**
   * Get all students (children) linked to the logged-in parent
   */
  async getMyChildren(req: Request, res: Response, next: NextFunction) {
    try {
      const parentEmail = req.user?.email;
      const parentContact = req.user?.contactNumber;
      const parentUsername = req.user?.username;

      const queryConditions: any[] = [];
      if (parentEmail) {
        const cleanEmail = parentEmail.toLowerCase().trim();
        queryConditions.push({ "parentGuardian.email": new RegExp(`^${cleanEmail}$`, "i") });
        queryConditions.push({ email: new RegExp(`^${cleanEmail}$`, "i") });
      }
      if (parentContact) {
        queryConditions.push({ "parentGuardian.contactNo": parentContact });
      }
      if (parentUsername) {
        queryConditions.push({ "parentGuardian.email": new RegExp(`^${parentUsername}$`, "i") });
      }

      if (queryConditions.length === 0) {
        return res.status(200).json({ success: true, results: 0, data: [] });
      }

      const students = await Student.find({ $or: queryConditions })
        .populate({ path: "user", select: "-password" })
        .populate("course")
        .lean();

      return res.status(200).json({
        success: true,
        results: students.length,
        data: students,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Get student (child) profile linked to the parent
   */
  async getChildProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const studentId = req.query.studentId as string;
      const student = await this.getStudentForParent(req, studentId);

      if (!student) {
        return res.status(404).json({ success: false, message: "No linked student profile found for this parent" });
      }

      return res.status(200).json({ success: true, data: student });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Get attendance summary of child
   */
  async getChildAttendanceSummary(req: Request, res: Response, next: NextFunction) {
    try {
      const studentId = req.query.studentId as string;
      const student = await this.getStudentForParent(req, studentId);
      if (!student) {
        return res.status(404).json({ success: false, message: "No linked student profile found for this parent" });
      }

      const summary = student.attendanceSummary || {
        totalClasses: 0,
        presentCount: 0,
        absentCount: 0,
        leaveCount: 0,
        overallAttendancePercentage: 0,
      };

      const collegeId = student.collegeId || student.college;
      let minimumAttendance = 75;
      if (collegeId) {
        const settings = await AttendanceSetting.findOne({ collegeId });
        if (settings && settings.minimumAttendance !== undefined) {
          minimumAttendance = settings.minimumAttendance;
        }
      }

      return res.status(200).json({
        success: true,
        data: {
          totalAttendance: summary.totalClasses || 0,
          presentCount: summary.presentCount || 0,
          absentCount: summary.absentCount || 0,
          percentage: summary.overallAttendancePercentage || 0,
          minimumAttendance,
        },
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Get child's detailed attendance records list
   */
  async getChildAttendanceAll(req: Request, res: Response, next: NextFunction) {
    try {
      const studentId = req.query.studentId as string;
      const student = await this.getStudentForParent(req, studentId);
      if (!student) {
        return res.status(404).json({ success: false, message: "No linked student profile found for this parent" });
      }

      await Student.populate(student, { path: "attendanceDays.classId" });

      const attendanceList = (student.attendanceDays || []).map((att: any) => {
        const cls = att.classId;
        const className = cls?.className || "";
        const courseName = cls?.courseName || "";
        const semester = cls?.semester || student.currentSemester;
        const subjectCode = cls?.subjectCode || "";
        const subjectName = cls?.subjectName || "";
        const markedBy = cls?.markedByName || "Faculty";
        const academicYear = cls?.academicYear || student.academicYear;

        return {
          _id: att._id,
          date: att.date,
          status: att.status,
          className,
          courseName,
          semester,
          subjectCode,
          subjectName,
          markedBy,
          academicYear,
        };
      });

      return res.status(200).json({
        success: true,
        results: attendanceList.length,
        data: attendanceList,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Get child's fee payments and remaining balance details
   */
  async getChildFees(req: Request, res: Response, next: NextFunction) {
    try {
      const studentId = req.query.studentId as string;
      const student = await this.getStudentForParent(req, studentId);
      if (!student) {
        return res.status(404).json({ success: false, message: "No linked student profile found for this parent" });
      }

      // Query all transactions for this child, populated for receipt generation
      const transactions = await FeeTransaction.find({ studentId: student._id })
        .populate({
          path: "studentId",
          select: "name studentCode rollNumber course section currentSemester academicYear",
          populate: { path: "course", select: "courseName department" },
        })
        .populate({ path: "collectedBy", select: "username email role" })
        .sort({ paymentDate: -1 });

      const rawFeePayments = student.feePayments || [];
      const feePayments = rawFeePayments.map((f: any) => {
        // Find if there is any pending verification transaction for this fee component
        const hasPending = transactions.some((tx: any) => 
          tx.feeComponentName.toLowerCase() === f.feeComponentName.toLowerCase() &&
          (tx.semester === f.semester || (!tx.semester && !f.semester)) &&
          tx.status === "Pending Verification"
        );

        const feeObj = f.toObject ? f.toObject() : { ...f };
        if (hasPending) {
          feeObj.isPendingVerification = true;
          feeObj.paymentStatus = "Pending Verification";
        }
        return feeObj;
      });

      // Calculate total expected fee (base + fine)
      const totalFeeExpected = feePayments.reduce((acc: number, f: any) => acc + (f.amount || 0) + (f.fine || 0), 0);
      
      // Calculate actual total paid/settled including waivers and discounts
      const totalFeePaid = feePayments.reduce((acc: number, f: any) => {
        return acc + (f.amountPaid || 0) + (f.discount || 0) + (f.scholarship || 0) + (f.waiver || 0);
      }, 0);
      
      // Calculate actual outstanding dues (balance due)
      const remainingBalance = feePayments.reduce((acc: number, f: any) => acc + (f.balance || 0), 0);

      return res.status(200).json({
        success: true,
        data: {
          feePayments,
          totalFeeDue: totalFeeExpected,
          totalFeePaid,
          remainingBalance,
          transactions,
        },
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Get child's timetable
   */
  async getChildTimetable(req: Request, res: Response, next: NextFunction) {
    try {
      const studentId = req.query.studentId as string;
      const student = await this.getStudentForParent(req, studentId);
      if (!student) {
        return res.status(404).json({ success: false, message: "No linked student profile found for this parent" });
      }

      const collegeId = student.collegeId || student.college;
      const course = (student.course as any)?._id || student.course;
      const section = student.section;
      const semester = student.currentSemester;

      const filter: any = {
        course,
        section,
        semester,
      };

      if (student.schoolId) {
        filter.$or = [
          { schoolId: student.schoolId },
          { school: student.schoolId }
        ];
      } else if (collegeId) {
        filter.$or = [
          { collegeId },
          { college: collegeId }
        ];
      }

      const classes = await classDao.find(filter, [
        { path: "course", select: "courseName courseCode" },
        { path: "assignedTeacherId", select: "name employeeCode" },
      ]);

      return res.status(200).json({
        success: true,
        results: classes.length,
        data: classes,
      });
    } catch (err: any) {
      console.error("Error in getChildTimetable:", err);
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Get child's exam results
   */
  async getChildResults(req: Request, res: Response, next: NextFunction) {
    try {
      const studentId = req.query.studentId as string;
      const student = await this.getStudentForParent(req, studentId);
      if (!student) {
        return res.status(404).json({ success: false, message: "No linked student profile found for this parent" });
      }

      const results = await ExamResult.find({ studentId: student._id }).populate("examinationId").lean();

      const formattedResults = results.map((result: any) => {
        const exam = result.examinationId;
        let examDate = null;

        if (exam && exam.examSubjects) {
          const subjectDetail = exam.examSubjects.find(
            (s: any) => s.subjectCode === result.subjectCode
          );
          if (subjectDetail) {
            examDate = subjectDetail.examDate;
          }
        }

        return {
          examName: result.examName,
          examDate,
          subjectCode: result.subjectCode,
          subjectName: result.subjectName,
          maxMarks: result.maxMarks,
          passingMarks: result.passingMarks,
          marksObtained: result.marksObtained,
          grade: result.grade,
          resultStatus: result.resultStatus,
          remarks: result.remarks,
        };
      });

      return res.status(200).json({
        success: true,
        results: formattedResults.length,
        data: formattedResults,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }
}

export default new ParentService();
