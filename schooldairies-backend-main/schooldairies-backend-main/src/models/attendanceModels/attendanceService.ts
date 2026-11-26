import { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import attendanceDao from "../../dao/attendanceDao";
import timetableSlotDao from "../../dao/timetableSlotDao";
import studentDao from "../../dao/studentDao";
import facultyDao from "../../dao/facultyDao";
import { Attendance, ClassAttendanceSession, Student, AttendanceSetting, Faculty, TimetableSlot, TeacherAttendance } from "../../../lib/models";
import { parseToUTCMidnight, getLocalTodayMidnight } from "../classModels/classAttendanceSessionService";
import { checkAttendanceLock } from "./attendanceLock";

class AttendanceService {
  async getAttendanceAnalytics(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.branchId || req.collegeId;
      if (!tenantId || !mongoose.isValidObjectId(tenantId)) {
        return res.status(400).json({ success: false, message: "A valid tenant is required." });
      }

      const { dateFrom, dateTo, studentId, courseId, department, section, semester } = req.query as Record<string, string>;
      const attendanceMatch: any = {};
      if (studentId) {
        if (!mongoose.isValidObjectId(studentId)) {
          return res.status(400).json({ success: false, message: "Invalid studentId." });
        }
        attendanceMatch.student = new mongoose.Types.ObjectId(studentId);
      }
      if (dateFrom || dateTo) {
        attendanceMatch.date = {};
        if (dateFrom) {
          const parsed = new Date(dateFrom);
          if (Number.isNaN(parsed.getTime())) return res.status(400).json({ success: false, message: "Invalid dateFrom." });
          attendanceMatch.date.$gte = parsed;
        }
        if (dateTo) {
          const parsed = new Date(dateTo);
          if (Number.isNaN(parsed.getTime())) return res.status(400).json({ success: false, message: "Invalid dateTo." });
          parsed.setUTCHours(23, 59, 59, 999);
          attendanceMatch.date.$lte = parsed;
        }
      }

      const studentMatch: any = req.branchId
        ? { "student.schoolId": new mongoose.Types.ObjectId(tenantId) }
        : { "student.collegeId": new mongoose.Types.ObjectId(tenantId) };
      if (courseId) {
        if (!mongoose.isValidObjectId(courseId)) return res.status(400).json({ success: false, message: "Invalid courseId." });
        studentMatch["student.course"] = new mongoose.Types.ObjectId(courseId);
      }
      if (section) studentMatch["student.section"] = section;
      if (semester) studentMatch["student.currentSemester"] = Number(semester);
      if (department) studentMatch["course.department"] = { $regex: `^${department.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" };

      const pipeline: any[] = [
        { $match: attendanceMatch },
        { $lookup: { from: "students", localField: "student", foreignField: "_id", as: "student" } },
        { $unwind: "$student" },
        { $lookup: { from: "courses", localField: "student.course", foreignField: "_id", as: "course" } },
        { $unwind: { path: "$course", preserveNullAndEmptyArrays: true } },
        { $match: studentMatch },
        { $lookup: { from: "classes", localField: "classId", foreignField: "_id", as: "class" } },
        { $unwind: { path: "$class", preserveNullAndEmptyArrays: true } },
        { $lookup: { from: "timetableslots", localField: "timetableSlot", foreignField: "_id", as: "slot" } },
        { $unwind: { path: "$slot", preserveNullAndEmptyArrays: true } },
        {
          $facet: {
            overview: [{ $group: { _id: "$status", count: { $sum: 1 } } }, { $sort: { _id: 1 } }],
            dailyTrend: [{ $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$date" } }, total: { $sum: 1 }, present: { $sum: { $cond: [{ $eq: ["$status", "Present"] }, 1, 0] } }, absent: { $sum: { $cond: [{ $eq: ["$status", "Absent"] }, 1, 0] } }, leave: { $sum: { $cond: [{ $eq: ["$status", "Leave"] }, 1, 0] } } } }, { $sort: { _id: 1 } }],
            weekly: [{ $group: { _id: { $isoDayOfWeek: "$date" }, total: { $sum: 1 }, present: { $sum: { $cond: [{ $eq: ["$status", "Present"] }, 1, 0] } } } }, { $sort: { _id: 1 } }],
            monthly: [{ $group: { _id: { year: { $year: "$date" }, month: { $month: "$date" } }, total: { $sum: 1 }, present: { $sum: { $cond: [{ $eq: ["$status", "Present"] }, 1, 0] } }, absent: { $sum: { $cond: [{ $eq: ["$status", "Absent"] }, 1, 0] } }, leave: { $sum: { $cond: [{ $eq: ["$status", "Leave"] }, 1, 0] } } } }, { $sort: { "_id.year": 1, "_id.month": 1 } }],
            byDepartment: [{ $group: { _id: { $ifNull: ["$course.department", "Unassigned"] }, total: { $sum: 1 }, present: { $sum: { $cond: [{ $eq: ["$status", "Present"] }, 1, 0] } } } }, { $sort: { _id: 1 } }],
            byCourse: [{ $group: { _id: "$student.course", name: { $first: "$course.courseName" }, total: { $sum: 1 }, present: { $sum: { $cond: [{ $eq: ["$status", "Present"] }, 1, 0] } } } }, { $sort: { name: 1 } }],
            bySubject: [{ $project: { subject: { $ifNull: ["$class.subjectName", "$slot.subject"] }, status: 1 } }, { $match: { subject: { $ne: null } } }, { $group: { _id: "$subject", total: { $sum: 1 }, present: { $sum: { $cond: [{ $eq: ["$status", "Present"] }, 1, 0] } } } }, { $sort: { _id: 1 } }],
            riskStudents: [{ $group: { _id: "$student._id", name: { $first: "$student.name" }, rollNumber: { $first: "$student.rollNumber" }, studentCode: { $first: "$student.studentCode" }, course: { $first: "$course.courseName" }, total: { $sum: 1 }, present: { $sum: { $cond: [{ $eq: ["$status", "Present"] }, 1, 0] } } } }, { $addFields: { percentage: { $round: [{ $multiply: [{ $divide: ["$present", "$total"] }, 100] }, 2] } } }, { $match: { percentage: { $lt: 75 } } }, { $sort: { percentage: 1, name: 1 } }],
          },
        },
      ];

      const [analytics] = await attendanceDao.aggregate(pipeline);
      const withPercentage = (items: any[]) => items.map((item) => ({ ...item, percentage: item.total ? Math.round((item.present / item.total) * 10000) / 100 : 0 }));
      return res.status(200).json({
        success: true,
        filters: { dateFrom: dateFrom || null, dateTo: dateTo || null, studentId: studentId || null, courseId: courseId || null, department: department || null, section: section || null, semester: semester ? Number(semester) : null },
        data: {
          overview: analytics?.overview || [],
          dailyTrend: withPercentage(analytics?.dailyTrend || []),
          weekly: withPercentage(analytics?.weekly || []),
          monthly: withPercentage(analytics?.monthly || []),
          byDepartment: withPercentage(analytics?.byDepartment || []),
          byCourse: withPercentage(analytics?.byCourse || []),
          bySubject: withPercentage(analytics?.bySubject || []),
          riskStudents: analytics?.riskStudents || [],
        },
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async createAttendanceForTimetableSlot(req: Request, res: Response, next: NextFunction) {
    try {
      const { date, attendanceData, isPresentAll } = req.body;
      const { timetableSlotId } = req.params;

      const timetableSlot = await timetableSlotDao.findById(timetableSlotId);
      if (!timetableSlot) {
        return res.status(404).json({ success: false, message: "Timetable slot not found." });
      }

      // Faculty check
      if (req.user.role === "faculty" && timetableSlot.faculty?.toString() !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: "Unauthorized: You are not the faculty assigned to this slot.",
        });
      }

      const students = await studentDao.find({
        course: timetableSlot.course,
        section: timetableSlot.section,
        college: timetableSlot.college,
      });

      if (!students || students.length === 0) {
        return res.status(400).json({ success: false, message: "No students found in this course/section." });
      }

      const parsedDate = parseToUTCMidnight(date);
      const today = getLocalTodayMidnight();

      // Rule 2: Verify the date is a scheduled day of week for this class
      const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
      const dateObj = new Date(date);
      const dayOfWeekName = dayNames[dateObj.getDay()];
      if (timetableSlot.dayOfWeek && dayOfWeekName.toLowerCase() !== timetableSlot.dayOfWeek.toLowerCase()) {
        return res.status(400).json({
          success: false,
          message: `Attendance can only be marked for scheduled classes. This slot is scheduled for ${timetableSlot.dayOfWeek}, but you selected a ${dayOfWeekName}.`
        });
      }

      // Rule 6: Backend lock enforcement
      const lockCheck = await checkAttendanceLock(
        timetableSlot.college ? timetableSlot.college.toString() : req.collegeId || "",
        parsedDate,
        req.user.id,
        req.user.role,
        undefined, // ITimetableSlot has no classId
        timetableSlotId as string
      );

      if (!lockCheck.allowed) {
        return res.status(403).json({
          success: false,
          message: `Attendance lock active: ${lockCheck.reason}`
        });
      }

      // Remove existing attendance for the same slot and date
      await attendanceDao.deleteMany({
        timetableSlot: timetableSlotId,
        date: parsedDate,
      });

      const records = students.map((student) => {
        const item = attendanceData?.find((d: any) => d.student === student._id.toString());
        return {
          student: student._id,
          timetableSlot: timetableSlotId,
          date: parsedDate,
          status: isPresentAll ? "Present" : item ? item.status : "Absent",
          college: timetableSlot.college,
        };
      });

      const newAttendances = await attendanceDao.insertMany(records);

      return res.status(201).json({
        success: true,
        message: "Attendance recorded successfully",
        results: newAttendances.length,
        data: newAttendances,
      });
    } catch (err: any) {
      console.error("Create attendance error:", err);
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async getAllAttendances(req: Request, res: Response, next: NextFunction) {
    try {
      const collegeId = req.collegeId;
      const attendances = await attendanceDao.find({ college: collegeId }, [
        "student",
        "timetableSlot",
      ]);

      return res.status(200).json({
        success: true,
        results: attendances.length,
        data: attendances,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async getAttendance(req: Request, res: Response, next: NextFunction) {
    try {
      const attendance = await attendanceDao.findByIdPopulated(req.params.id, [
        "student",
        "timetableSlot",
      ]);

      if (!attendance) {
        return res.status(404).json({ success: false, message: "Attendance record not found" });
      }

      const tenantId = req.collegeId || req.branchId;
      const recordTenantId = attendance.college?.toString() || attendance.schoolId?.toString();
      if (recordTenantId !== tenantId) {
        return res.status(403).json({ success: false, message: "Access denied" });
      }

      return res.status(200).json({ success: true, data: attendance });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async updateAttendance(req: Request, res: Response, next: NextFunction) {
    try {
      const attendance = await attendanceDao.findById(req.params.id);
      if (!attendance) {
        return res.status(404).json({ success: false, message: "Attendance record not found" });
      }

      const tenantId = req.collegeId || req.branchId;
      const recordTenantId = attendance.college?.toString() || attendance.schoolId?.toString();
      if (recordTenantId !== tenantId) {
        return res.status(403).json({ success: false, message: "Access denied" });
      }

      // Rule 6: Backend lock enforcement
      const lockCheck = await checkAttendanceLock(
        tenantId || "",
        attendance.date,
        req.user.id,
        req.user.role,
        attendance.classId ? attendance.classId.toString() : undefined,
        attendance.timetableSlot ? attendance.timetableSlot.toString() : undefined
      );

      if (!lockCheck.allowed) {
        return res.status(403).json({
          success: false,
          message: `Attendance lock active: ${lockCheck.reason}`
        });
      }

      const { status } = req.body;
      const updated = await attendanceDao.updateById(req.params.id, { status });

      return res.status(200).json({
        success: true,
        message: "Attendance updated successfully",
        data: updated,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async deleteAttendance(req: Request, res: Response, next: NextFunction) {
    try {
      const attendance = await attendanceDao.findById(req.params.id);
      if (!attendance) {
        return res.status(404).json({ success: false, message: "Attendance record not found" });
      }

      const tenantId = req.collegeId || req.branchId;
      const recordTenantId = attendance.college?.toString() || attendance.schoolId?.toString();
      if (recordTenantId !== tenantId) {
        return res.status(403).json({ success: false, message: "Access denied" });
      }

      // Rule 6: Backend lock enforcement
      const lockCheck = await checkAttendanceLock(
        tenantId || "",
        attendance.date,
        req.user.id,
        req.user.role,
        attendance.classId ? attendance.classId.toString() : undefined,
        attendance.timetableSlot ? attendance.timetableSlot.toString() : undefined
      );

      if (!lockCheck.allowed) {
        return res.status(403).json({
          success: false,
          message: `Attendance lock active: ${lockCheck.reason}`
        });
      }

      await attendanceDao.deleteById(req.params.id);
      return res.status(200).json({
        success: true,
        message: "Attendance deleted successfully",
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async getMyAllAttendance(req: Request, res: Response, next: NextFunction) {
    try {
      const student = await Student.findOne({ user: req.user.id })
        .populate({
          path: "attendanceDays.classId",
        });
      if (!student) {
        return res.status(404).json({ success: false, message: "Student profile not found" });
      }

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

  async getMyAttendanceSummary(req: Request, res: Response, next: NextFunction) {
    try {
      const student = await studentDao.findOne({ user: req.user.id });
      if (!student) {
        return res.status(404).json({ success: false, message: "Student profile not found" });
      }

      const summary = student.attendanceSummary || {
        totalClasses: 0,
        presentCount: 0,
        absentCount: 0,
        leaveCount: 0,
        overallAttendancePercentage: 0,
      };

      const collegeId = student.collegeId || student.college || req.collegeId;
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

  async getStudentAttendanceSummary(req: Request, res: Response, next: NextFunction) {
    try {
      const studentId = req.params.studentId as string;

      const summary = await attendanceDao.aggregate([
        {
          $match: {
            student: new mongoose.Types.ObjectId(studentId),
          },
        },
        {
          $group: {
            _id: null,
            totalAttendance: { $sum: 1 },
            presentCount: {
              $sum: { $cond: [{ $eq: ["$status", "Present"] }, 1, 0] },
            },
            absentCount: {
              $sum: { $cond: [{ $eq: ["$status", "Absent"] }, 1, 0] },
            },
            attendances: { $push: "$$ROOT" },
          },
        },
      ]);

      if (summary.length === 0) {
        return res.status(200).json({
          success: true,
          data: {
            totalAttendance: 0,
            presentCount: 0,
            absentCount: 0,
            attendances: [],
          },
        });
      }

      return res.status(200).json({ success: true, data: summary[0] });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async getSubjectForFaculty(req: Request, res: Response, next: NextFunction) {
    try {
      const faculty = await facultyDao.findOne({ user: req.user.id });
      if (!faculty) {
        return res.status(404).json({ success: false, message: "Faculty profile not found" });
      }

      // Unique subjects taught by faculty via TimetableSlots
      const slots = await timetableSlotDao.find({
        $or: [
          { faculty: faculty._id },
          { faculty: faculty.user }
        ]
      }, ["subject"]);
      const uniqueSubjectsMap = new Map();
      slots.forEach((s: any) => {
        if (s.subject) {
          uniqueSubjectsMap.set(s.subject._id.toString(), s.subject);
        }
      });

      const uniqueSubjects = Array.from(uniqueSubjectsMap.values());
      return res.status(200).json({ success: true, data: uniqueSubjects });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async getAttendancesForFaculty(req: Request, res: Response, next: NextFunction) {
    try {
      const faculty = await facultyDao.findOne({ user: req.user.id });
      if (!faculty) {
        return res.status(404).json({ success: false, message: "Faculty profile not found" });
      }

      // Find sessions marked by this faculty
      const sessions = await ClassAttendanceSession.find({ markedBy: req.user.id });
      const sessionIds = sessions.map((s) => s._id);

      // Find timetable slots for this faculty
      const slots = await timetableSlotDao.find({
        $or: [
          { faculty: faculty._id },
          { faculty: faculty.user }
        ]
      });
      const slotIds = slots.map((s) => s._id);

      // Query all attendances marked under these sessions or slots
      const attendances = await Attendance.find({
        $or: [
          { classAttendanceSessionId: { $in: sessionIds } },
          { timetableSlot: { $in: slotIds } }
        ]
      })
      .populate({
        path: "student",
        select: "name rollNumber studentCode email section currentSemester course",
      })
      .populate({
        path: "classAttendanceSessionId",
        select: "className section semester subjectCode subjectName date"
      });

      return res.status(200).json({
        success: true,
        results: attendances.length,
        data: attendances,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async getAttendancesReportForFaculty(req: Request, res: Response, next: NextFunction) {
    try {
      const faculty = await facultyDao.findOne({ user: req.user.id });
      if (!faculty) {
        return res.status(404).json({ success: false, message: "Faculty profile not found" });
      }

      // Group attendances by status for slots taught by faculty
      const slots = await timetableSlotDao.find({
        $or: [
          { faculty: faculty._id },
          { faculty: faculty.user }
        ]
      });
      const slotIds = slots.map((s) => s._id);

      const report = await attendanceDao.aggregate([
        {
          $match: {
            timetableSlot: { $in: slotIds },
          },
        },
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
      ]);

      return res.status(200).json({ success: true, data: report });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async getAttendanceSettings(req: Request, res: Response, next: NextFunction) {
    try {
      const collegeId = req.collegeId;
      if (!collegeId) {
        return res.status(400).json({ success: false, message: "College ID context missing" });
      }

      let settings = await AttendanceSetting.findOne({ collegeId });
      if (!settings) {
        settings = await AttendanceSetting.create({ collegeId });
      }
      return res.status(200).json({ success: true, data: settings });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async updateAttendanceSettings(req: Request, res: Response, next: NextFunction) {
    try {
      const collegeId = req.collegeId;
      if (!collegeId) {
        return res.status(400).json({ success: false, message: "College ID context missing" });
      }

      const settings = await AttendanceSetting.findOneAndUpdate(
        { collegeId },
        { $set: req.body },
        { new: true, upsert: true }
      );
      return res.status(200).json({ success: true, message: "Settings updated successfully", data: settings });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async addAttendanceOverride(req: Request, res: Response, next: NextFunction) {
    try {
      const collegeId = req.collegeId;
      if (!collegeId) {
        return res.status(400).json({ success: false, message: "College ID context missing" });
      }

      const { overrideType, targetId, allowEdit, expiresAt } = req.body;
      const settings = await AttendanceSetting.findOneAndUpdate(
        { collegeId },
        { $push: { overrides: { overrideType, targetId, allowEdit, expiresAt } } },
        { new: true, upsert: true }
      );
      return res.status(200).json({ success: true, message: "Override added successfully", data: settings });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async removeAttendanceOverride(req: Request, res: Response, next: NextFunction) {
    try {
      const collegeId = req.collegeId;
      if (!collegeId) {
        return res.status(400).json({ success: false, message: "College ID context missing" });
      }

      const { overrideType, targetId } = req.body;
      const settings = await AttendanceSetting.findOneAndUpdate(
        { collegeId },
        { $pull: { overrides: { overrideType, targetId } } },
        { new: true }
      );
      return res.status(200).json({ success: true, message: "Override removed successfully", data: settings });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async getMyAttendanceStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const collegeId = req.collegeId;
      if (!collegeId) {
        return res.status(400).json({ success: false, message: "College ID context missing" });
      }

      let hasTimetable = true;
      if (req.user.role === "faculty") {
        const facultyProfile = await Faculty.findOne({ user: req.user.id });
        if (facultyProfile) {
          const slotsCount = await TimetableSlot.countDocuments({
            $or: [
              { faculty: facultyProfile._id },
              { faculty: facultyProfile.user }
            ]
          });
          const classesCount = await mongoose.model("Class").countDocuments({
            $or: [
              { assignedTeacherId: facultyProfile._id },
              { assignedTeacherId: facultyProfile.user }
            ]
          });
          hasTimetable = slotsCount > 0 || classesCount > 0;
        } else {
          hasTimetable = false;
        }
      }

      let settings = await AttendanceSetting.findOne({ collegeId });
      if (!settings) {
        settings = await AttendanceSetting.create({ collegeId });
      }

      return res.status(200).json({
        success: true,
        hasTimetable,
        settings
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async getTeacherAttendance(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.collegeId || req.branchId;
      if (!tenantId) {
        return res.status(400).json({ success: false, message: "A valid college/tenant context is required." });
      }

      const { date } = req.query as Record<string, string>;
      const targetDate = date ? new Date(date) : new Date();
      targetDate.setUTCHours(0, 0, 0, 0);

      // Find all teacher attendance records for today
      const logs = await TeacherAttendance.find({
        college: new mongoose.Types.ObjectId(tenantId) as any,
        date: targetDate
      }).populate("faculty");

      return res.status(200).json({
        success: true,
        data: logs
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async markTeacherAttendance(req: Request, res: Response, next: NextFunction) {
    try {
      const tenantId = req.collegeId || req.branchId;
      if (!tenantId) {
        return res.status(400).json({ success: false, message: "A valid college/tenant context is required." });
      }

      const { teacherId, status, date, time, confidence, photo, manual } = req.body;
      if (!teacherId || !status) {
        return res.status(400).json({ success: false, message: "teacherId and status are required." });
      }

      const targetDate = date ? new Date(date) : new Date();
      targetDate.setUTCHours(0, 0, 0, 0);

      // Verify the teacher exists and belongs to the college
      const teacher = await Faculty.findOne({ _id: teacherId, college: new mongoose.Types.ObjectId(tenantId) as any });
      if (!teacher) {
        return res.status(404).json({ success: false, message: "Teacher/Faculty not found under this tenant." });
      }

      // Upsert attendance log
      const record = await TeacherAttendance.findOneAndUpdate(
        { faculty: teacherId, date: targetDate },
        { 
          $set: {
            status,
            time: time || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
            confidence: confidence || 100,
            photo: photo || null,
            manual: !!manual,
            college: new mongoose.Types.ObjectId(tenantId) as any,
            schoolId: req.branchId ? new mongoose.Types.ObjectId(req.branchId) as any : null
          }
        },
        { upsert: true, new: true }
      );

      return res.status(200).json({
        success: true,
        message: "Teacher attendance marked successfully.",
        data: record
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }
}

export default new AttendanceService();
