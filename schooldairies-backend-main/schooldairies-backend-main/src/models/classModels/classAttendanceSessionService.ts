import { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import classDao from "../../dao/classDao";
import studentDao from "../../dao/studentDao";
import facultyDao from "../../dao/facultyDao";
import classAttendanceSessionDao from "../../dao/classAttendanceSessionDao";
import { Attendance, College } from "../../../lib/models";
import { ATTENDANCE_SESSION_STATUS } from "../../../lib/enums/attendance.enums";
import { checkAttendanceLock } from "../attendanceModels/attendanceLock";

export const parseToUTCMidnight = (dateInput: string | Date): Date => {
  let dateStr = "";
  if (dateInput instanceof Date) {
    dateStr = dateInput.toISOString().split("T")[0];
  } else if (typeof dateInput === "string") {
    dateStr = dateInput.split("T")[0];
  }
  const [year, month, day] = dateStr.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0));
};

export const getLocalTodayMidnight = (): Date => {
  const d = new Date();
  return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0));
};

class ClassAttendanceSessionService {
  async createSession(req: Request, res: Response, next: NextFunction) {
    try {
      const {
        classId,
        date,
        startTime,
        endTime,
        attendanceData,
        sessionStatus = ATTENDANCE_SESSION_STATUS.DRAFT,
        remarks,
      } = req.body;

      const collegeId = req.collegeId;
      const branchId = req.branchId;
      const userEntityId = branchId || collegeId;

      if (!userEntityId) {
        return res.status(400).json({ success: false, message: "Institution context not found in request" });
      }

      // Check Class exists and matches tenant
      const classItem = await classDao.findById(classId);
      if (!classItem) {
        return res.status(404).json({ success: false, message: "Class not found" });
      }

      const classEntityId = classItem.schoolId?.toString() || classItem.collegeId?.toString();
      if (classEntityId !== userEntityId) {
        return res.status(403).json({ success: false, message: "Access denied" });
      }

      // If logged in user is faculty, ensure they are the assigned teacher for this class
      if (req.user.role === "faculty") {
        const faculty = await facultyDao.findOne({ user: req.user.id });
        if (!faculty || (
          classItem.assignedTeacherId.toString() !== faculty._id.toString() &&
          classItem.assignedTeacherId.toString() !== faculty.user?.toString()
        )) {
          return res.status(403).json({
            success: false,
            message: "Unauthorized: You can only mark attendance for your assigned class",
          });
        }
      }

      const parsedDate = parseToUTCMidnight(date);
      const today = getLocalTodayMidnight();

      // Verify the date is a scheduled day of week for this class
      const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
      const dayOfWeekName = dayNames[parsedDate.getDay()];
      if (classItem.dayOfWeek && dayOfWeekName.toLowerCase() !== classItem.dayOfWeek.toLowerCase()) {
        return res.status(400).json({
          success: false,
          message: `Attendance can only be marked on the scheduled day of the week. This class is scheduled for ${classItem.dayOfWeek}, but you selected a ${dayOfWeekName}.`
        });
      }

      // Determine college timezone
      let timezone = "Asia/Kolkata"; // Default to IST
      if (collegeId) {
        const college = await College.findById(collegeId);
        if (college && college.timezone) {
          timezone = college.timezone;
        }
      }

      // Check if marking before scheduled date and time
      const now = new Date();
      
      // Get current date string in college's timezone
      const getLocalDateString = (tz: string, dateObj: Date) => {
        const formatter = new Intl.DateTimeFormat("en-US", {
          timeZone: tz,
          year: "numeric",
          month: "2-digit",
          day: "2-digit"
        });
        const parts = formatter.formatToParts(dateObj);
        const year = parts.find(p => p.type === "year")?.value;
        const month = parts.find(p => p.type === "month")?.value;
        const day = parts.find(p => p.type === "day")?.value;
        return `${year}-${month}-${day}`;
      };

      const localTodayStr = getLocalDateString(timezone, now);
      const targetDateStr = date instanceof Date ? date.toISOString().split("T")[0] : date.split("T")[0];

      if (targetDateStr > localTodayStr) {
        return res.status(400).json({
          success: false,
          message: "You cannot mark attendance for a future date.",
        });
      }

      if (targetDateStr === localTodayStr) {
        const classStartTimeStr = startTime || classItem.startTime || "09:00";
        const timePart = classStartTimeStr.split(" ")[0]; // handles "09:00" or "09:00 - 10:00"
        const [hours, minutes] = timePart.split(":").map(Number);
        
        // Get current hours and minutes in college's timezone
        const formatter = new Intl.DateTimeFormat("en-US", {
          timeZone: timezone,
          hour: "numeric",
          minute: "numeric",
          hour12: false
        });
        const parts = formatter.formatToParts(now);
        const currentHours = Number(parts.find(p => p.type === "hour")?.value);
        const currentMinutes = Number(parts.find(p => p.type === "minute")?.value);

        const currentMinutesSinceMidnight = currentHours * 60 + currentMinutes;
        const scheduledMinutesSinceMidnight = hours * 60 + minutes;

        if (currentMinutesSinceMidnight < scheduledMinutesSinceMidnight) {
          return res.status(400).json({
            success: false,
            message: `You cannot mark attendance before the scheduled class start time (${classStartTimeStr}).`
          });
        }
      }

      // Enforce administrative lock policies
      const lockCheck = await checkAttendanceLock(
        collegeId ? collegeId.toString() : branchId ? branchId.toString() : "",
        parsedDate,
        req.user.id,
        req.user.role,
        classId
      );

      if (!lockCheck.allowed) {
        return res.status(403).json({
          success: false,
          message: `Attendance lock active: ${lockCheck.reason}`
        });
      }

      // Check if session already exists for this class and date (using range to prevent timezone duplicates)
      const start = new Date(parsedDate.getTime() - 12 * 60 * 60 * 1000);
      const end = new Date(parsedDate.getTime() + 12 * 60 * 60 * 1000);
      const existingSession = await classAttendanceSessionDao.findOne({
        academicYear: classItem.academicYear,
        course: classItem.course,
        semester: classItem.semester,
        classId,
        section: classItem.section,
        subjectCode: classItem.subjectCode,
        markedBy: req.user.id,
        date: { $gte: start, $lte: end },
      });
      if (existingSession) {
        return res.status(400).json({
          success: false,
          message: "An attendance session already exists for this class on the selected date",
        });
      }

      // Find all students in the class (by course, section, and semester)
      const studentFilter: any = {
        course: classItem.course,
        section: classItem.section,
        currentSemester: classItem.semester,
      };
      if (branchId) {
        studentFilter.$or = [
          { schoolId: branchId },
          { school: branchId }
        ];
      } else if (collegeId) {
        studentFilter.$or = [
          { collegeId: collegeId },
          { college: collegeId }
        ];
      }

      const students = await studentDao.find(studentFilter);
      if (!students || students.length === 0) {
        return res.status(400).json({
          success: false,
          message: "No students are enrolled or assigned to this course and section",
        });
      }

      const totalStudents = students.length;
      let presentCount = 0;
      let absentCount = 0;
      let leaveCount = 0;

      // Map day of week
      const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
      const dayOfWeek = days[parsedDate.getDay()];

      // Create session document first to get the ID
      const sessionId = new mongoose.Types.ObjectId();

      const attendanceRecords = students.map((student) => {
        const item = attendanceData?.find(
          (d: any) => (d.studentId || d.student) === student._id.toString()
        );
        const status = item ? item.status : "Absent";

        if (status === "Present") presentCount++;
        else if (status === "Absent") absentCount++;
        else if (status === "Leave") leaveCount++;

        return {
          student: student._id,
          classId: classItem._id,
          classAttendanceSessionId: sessionId,
          date: parsedDate,
          status,
          college: collegeId ? new mongoose.Types.ObjectId(collegeId) : undefined,
          schoolId: branchId ? new mongoose.Types.ObjectId(branchId) : undefined,
        };
      });

      const attendancePercentage = totalStudents > 0 ? (presentCount / totalStudents) * 100 : 0;

      const sessionAttendanceRecords = students.map((student) => {
        const item = attendanceData?.find(
          (d: any) => (d.studentId || d.student) === student._id.toString()
        );
        const status = item ? item.status : "Absent";
        return {
          student: student._id,
          status,
        };
      });

      const newSession = await classAttendanceSessionDao.create({
        _id: sessionId,
        schoolId: branchId ? branchId : undefined,
        schoolKey: branchId ? (req.user?.schoolKey || undefined) : undefined,
        collegeId: collegeId ? collegeId : undefined,
        collegeKey: collegeId ? (req.user?.collegeKey || undefined) : undefined,
        classId,
        course: classItem.course,
        courseName: classItem.courseName,
        subjectCode: classItem.subjectCode,
        subjectName: classItem.subjectName,
        className: classItem.className,
        section: classItem.section,
        semester: classItem.semester,
        academicYear: classItem.academicYear,
        date: parsedDate,
        dayOfWeek,
        startTime: startTime || classItem.startTime,
        endTime: endTime || classItem.endTime,
        totalStudents,
        presentCount,
        absentCount,
        leaveCount,
        attendancePercentage,
        sessionStatus,
        markedBy: req.user.id,
        markedByName: req.user.username || "Staff",
        attendanceRecords: sessionAttendanceRecords,
        remarks,
      });

      // For each student, push the attendance day to their record and update summary
      await Promise.all(students.map(async (student) => {
        const record = attendanceRecords.find(r => r.student.toString() === student._id.toString());
        const status = record ? record.status : "Absent";

        const currentSummary = student.attendanceSummary || {
          totalClasses: 0,
          presentCount: 0,
          absentCount: 0,
          leaveCount: 0,
          overallAttendancePercentage: 0,
        };

        const studentTotalClasses = (currentSummary.totalClasses || 0) + 1;
        let studentPCount = currentSummary.presentCount || 0;
        let studentACount = currentSummary.absentCount || 0;
        let studentLCount = currentSummary.leaveCount || 0;

        if (status === "Present") studentPCount++;
        else if (status === "Absent") studentACount++;
        else if (status === "Leave") studentLCount++;

        const overallAttendancePercentage = studentTotalClasses > 0 ? (studentPCount / studentTotalClasses) * 100 : 0;

        await studentDao.updateByIdRaw(student._id, {
          $push: {
            attendanceDays: {
              date: parsedDate,
              classId: classItem._id,
              status,
              markedBy: req.user.id,
            }
          },
          $set: {
            "attendanceSummary.totalClasses": studentTotalClasses,
            "attendanceSummary.presentCount": studentPCount,
            "attendanceSummary.absentCount": studentACount,
            "attendanceSummary.leaveCount": studentLCount,
            "attendanceSummary.overallAttendancePercentage": overallAttendancePercentage,
            "attendanceSummary.lastMarkedDate": parsedDate,
            "attendanceSummary.lastMarkedStatus": status,
          }
        });
      }));

      // Insert individual records in database
      const insertedAttendances = await Attendance.insertMany(attendanceRecords);

      // If finalized, update the class document
      if (sessionStatus === ATTENDANCE_SESSION_STATUS.FINALIZED) {
        await classDao.updateByIdRaw(classItem._id, {
          $set: { lastAttendanceSessionId: sessionId, lastAttendanceDate: parsedDate },
          $inc: { totalSessionsHeld: 1 },
        });
      }

      return res.status(201).json({
        success: true,
        message: "Class attendance session created successfully",
        session: newSession,
        records: insertedAttendances,
      });
    } catch (err: any) {
      console.error("Create session error:", err);
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async updateSession(req: Request, res: Response, next: NextFunction) {
    try {
      const sessionId = req.params.id;
      const session = await classAttendanceSessionDao.findById(sessionId);

      if (!session) {
        return res.status(404).json({ success: false, message: "Attendance session not found" });
      }

      const userEntityId = req.branchId || req.collegeId;
      const sessionEntityId = session.schoolId?.toString() || session.collegeId?.toString();
      if (sessionEntityId !== userEntityId) {
        return res.status(403).json({ success: false, message: "Access denied" });
      }

      // If logged in user is faculty, ensure they are the assigned teacher for this class
      if (req.user.role === "faculty") {
        const faculty = await facultyDao.findOne({ user: req.user.id });
        const classItem = await classDao.findById(session.classId);
        if (!faculty || !classItem || (
          classItem.assignedTeacherId.toString() !== faculty._id.toString() &&
          classItem.assignedTeacherId.toString() !== faculty.user?.toString()
        )) {
          return res.status(403).json({
            success: false,
            message: "Unauthorized: You can only update attendance for your assigned class",
          });
        }
      }

      if (session.isLocked) {
        return res.status(400).json({ success: false, message: "This session has been locked and cannot be updated" });
      }

      // Enforce administrative lock policies
      const lockCheck = await checkAttendanceLock(
        session.collegeId ? session.collegeId.toString() : session.schoolId ? session.schoolId.toString() : "",
        session.date,
        req.user.id,
        req.user.role,
        session.classId ? session.classId.toString() : undefined
      );

      if (!lockCheck.allowed) {
        return res.status(403).json({
          success: false,
          message: `Attendance lock active: ${lockCheck.reason}`
        });
      }

      const { attendanceData, sessionStatus, remarks, isLocked } = req.body;

      const updates: any = {};
      if (remarks !== undefined) updates.remarks = remarks;
      if (isLocked !== undefined) updates.isLocked = isLocked;

      let recalculatedStats: any = {};
      let finalStatus = session.sessionStatus;

      if (sessionStatus) {
        finalStatus = sessionStatus;
        updates.sessionStatus = sessionStatus;
      }

      if (attendanceData) {
        const studentFilter: any = {
          course: session.course,
          section: session.section,
          currentSemester: session.semester,
        };
        if (session.schoolId) {
          studentFilter.$or = [
            { schoolId: session.schoolId },
            { school: session.schoolId }
          ];
        } else if (session.collegeId) {
          studentFilter.$or = [
            { collegeId: session.collegeId },
            { college: session.collegeId }
          ];
        }

        const students = await studentDao.find(studentFilter);
        const totalStudents = students.length;

        let presentCount = 0;
        let absentCount = 0;
        let leaveCount = 0;

        const newRecords = students.map((student) => {
          const item = attendanceData?.find(
            (d: any) => (d.studentId || d.student) === student._id.toString()
          );
          const status = item ? item.status : "Absent";

          if (status === "Present") presentCount++;
          else if (status === "Absent") absentCount++;
          else if (status === "Leave") leaveCount++;

          return {
            student: student._id,
            classId: session.classId,
            classAttendanceSessionId: session._id,
            date: session.date,
            status,
            college: session.collegeId ? new mongoose.Types.ObjectId(session.collegeId.toString()) : undefined,
            schoolId: session.schoolId ? new mongoose.Types.ObjectId(session.schoolId.toString()) : undefined,
          };
        });

        const sessionAttendanceRecords = students.map((student) => {
          const item = attendanceData?.find(
            (d: any) => (d.studentId || d.student) === student._id.toString()
          );
          const status = item ? item.status : "Absent";
          return {
            student: student._id,
            status,
          };
        });

        updates.attendanceRecords = sessionAttendanceRecords;

        const attendancePercentage = totalStudents > 0 ? (presentCount / totalStudents) * 100 : 0;

        recalculatedStats = {
          totalStudents,
          presentCount,
          absentCount,
          leaveCount,
          attendancePercentage,
        };

        Object.assign(updates, recalculatedStats);

        // Delete old student attendance records and replace
        await Attendance.deleteMany({ classAttendanceSessionId: session._id });
        await Attendance.insertMany(newRecords);

        // Update all students' attendance history
        await Promise.all(students.map(async (student) => {
          const record = newRecords.find(r => r.student.toString() === student._id.toString());
          const status = record ? record.status : "Absent";

          // Pull the old entry for this session/date/class
          await studentDao.updateByIdRaw(student._id, {
            $pull: {
              attendanceDays: {
                date: session.date,
                classId: session.classId,
              }
            }
          });

          // Fetch the updated student profile to recalculate summary correctly
          const updatedStudent = await studentDao.findById(student._id);
          const currentHistory = updatedStudent?.attendanceDays || [];
          
          const studentTotalClasses = currentHistory.length + 1; // plus the one we are about to push
          let studentPCount = 0;
          let studentACount = 0;
          let studentLCount = 0;

          currentHistory.forEach((day: any) => {
            if (day.status === "Present") studentPCount++;
            else if (day.status === "Absent") studentACount++;
            else if (day.status === "Leave") studentLCount++;
          });

          if (status === "Present") studentPCount++;
          else if (status === "Absent") studentACount++;
          else if (status === "Leave") studentLCount++;

          const overallAttendancePercentage = studentTotalClasses > 0 ? (studentPCount / studentTotalClasses) * 100 : 0;

          await studentDao.updateByIdRaw(student._id, {
            $push: {
              attendanceDays: {
                date: session.date,
                classId: session.classId,
                status,
                markedBy: req.user.id,
              }
            },
            $set: {
              "attendanceSummary.totalClasses": studentTotalClasses,
              "attendanceSummary.presentCount": studentPCount,
              "attendanceSummary.absentCount": studentACount,
              "attendanceSummary.leaveCount": studentLCount,
              "attendanceSummary.overallAttendancePercentage": overallAttendancePercentage,
              "attendanceSummary.lastMarkedDate": session.date,
              "attendanceSummary.lastMarkedStatus": status,
            }
          });
        }));
      }

      const updatedSession = await classAttendanceSessionDao.updateById(sessionId, updates);

      // If transition to finalized, update the class
      if (
        finalStatus === ATTENDANCE_SESSION_STATUS.FINALIZED &&
        session.sessionStatus === ATTENDANCE_SESSION_STATUS.DRAFT
      ) {
        await classDao.updateByIdRaw(session.classId, {
          $set: { lastAttendanceSessionId: session._id, lastAttendanceDate: session.date },
          $inc: { totalSessionsHeld: 1 },
        });
      }

      return res.status(200).json({
        success: true,
        message: "Attendance session updated successfully",
        data: updatedSession,
      });
    } catch (err: any) {
      console.error("Update session error:", err);
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async getSessionById(req: Request, res: Response, next: NextFunction) {
    try {
      const session = await classAttendanceSessionDao.findById(req.params.id);
      if (!session) {
        return res.status(404).json({ success: false, message: "Attendance session not found" });
      }

      
      const userEntityId = req.branchId || req.collegeId;
      const sessionEntityId = session.schoolId?.toString() || session.collegeId?.toString();
      if (sessionEntityId !== userEntityId) {
        console.log(sessionEntityId, userEntityId);
        
        return res.status(403).json({ success: false, message: "Access denied" });
      }

      // Populate student records
      const records = await Attendance.find({ classAttendanceSessionId: session._id })
        .populate({ path: "student", select: "name rollNumber studentCode email" });

      return res.status(200).json({
        success: true,
        session,
        records,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async getAllSessions(req: Request, res: Response, next: NextFunction) {
    try {
      const userEntityId = req.branchId || req.collegeId;
      const filter: any = {};

      if (req.branchId) {
        filter.schoolId = req.branchId;
      } else {
        filter.collegeId = req.collegeId;
      }

      if (req.user.role === "faculty") {
        const faculty = await facultyDao.findOne({ user: req.user.id });
        if (!faculty) {
          return res.status(404).json({ success: false, message: "Faculty profile not found" });
        }

        const classes = await classDao.find({
          $or: [
            { assignedTeacherId: faculty._id },
            ...(faculty.user ? [{ assignedTeacherId: faculty.user }] : [])
          ]
        });
        console.log(classes);
        
        console.log(req.user.role);
        
        const classIds = classes.map((c) => c._id);

        if (req.query.classId) {
          if (!classIds.map(id => id.toString()).includes(req.query.classId.toString())) {
            return res.status(403).json({ success: false, message: "Access denied to this class" });
          }
          filter.classId = req.query.classId;
        } else {
          filter.classId = { $in: classIds };
        }
      } else {
        if (req.query.classId) {
          filter.classId = req.query.classId;
        }
      }
      if (req.query.date) {
        try {
          const queryDate = parseToUTCMidnight(req.query.date as string);
          const start = new Date(queryDate.getTime() - 12 * 60 * 60 * 1000);
          const end = new Date(queryDate.getTime() + 12 * 60 * 60 * 1000);
          filter.date = { $gte: start, $lte: end };
        } catch (e) {
          // ignore
        }
      }

      const sessions = await classAttendanceSessionDao.find(filter);

      return res.status(200).json({
        success: true,
        results: sessions.length,
        data: sessions,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async deleteSession(req: Request, res: Response, next: NextFunction) {
    try {
      const session = await classAttendanceSessionDao.findById(req.params.id);
      if (!session) {
        return res.status(404).json({ success: false, message: "Attendance session not found" });
      }

      const userEntityId = req.branchId || req.collegeId;
      const sessionEntityId = session.schoolId?.toString() || session.collegeId?.toString();
      if (sessionEntityId !== userEntityId) {
        return res.status(403).json({ success: false, message: "Access denied" });
      }

      // Enforce administrative lock policies
      const lockCheck = await checkAttendanceLock(
        session.collegeId ? session.collegeId.toString() : session.schoolId ? session.schoolId.toString() : "",
        session.date,
        req.user.id,
        req.user.role,
        session.classId ? session.classId.toString() : undefined
      );

      if (!lockCheck.allowed) {
        return res.status(403).json({
          success: false,
          message: `Attendance lock active: ${lockCheck.reason}`
        });
      }

      // Check if session was finalized. If so, we decrement held sessions count from the Class.
      if (session.sessionStatus === ATTENDANCE_SESSION_STATUS.FINALIZED) {
        await classDao.updateByIdRaw(session.classId, {
          $inc: { totalSessionsHeld: -1 },
        });
      }

      await classAttendanceSessionDao.deleteById(session._id);
      await Attendance.deleteMany({ classAttendanceSessionId: session._id });

      // Pull student attendance records for this session
      const students = await studentDao.find({
        course: session.course,
        section: session.section,
        $or: [{ schoolId: session.schoolId }, { collegeId: session.collegeId }],
      });

      await Promise.all(students.map(async (student) => {
        await studentDao.updateByIdRaw(student._id, {
          $pull: {
            attendanceDays: {
              date: session.date,
              classId: session.classId,
            }
          }
        });

        // Recalculate summary
        const updatedStudent = await studentDao.findById(student._id);
        const currentHistory = updatedStudent?.attendanceDays || [];
        const totalClasses = currentHistory.length;
        let studentPCount = 0;
        let studentACount = 0;
        let studentLCount = 0;

        currentHistory.forEach((day: any) => {
          if (day.status === "Present") studentPCount++;
          else if (day.status === "Absent") studentACount++;
          else if (day.status === "Leave") studentLCount++;
        });

        const overallAttendancePercentage = totalClasses > 0 ? (studentPCount / totalClasses) * 100 : 0;

        await studentDao.updateByIdRaw(student._id, {
          $set: {
            "attendanceSummary.totalClasses": totalClasses,
            "attendanceSummary.presentCount": studentPCount,
            "attendanceSummary.absentCount": studentACount,
            "attendanceSummary.leaveCount": studentLCount,
            "attendanceSummary.overallAttendancePercentage": overallAttendancePercentage,
            "attendanceSummary.lastMarkedDate": currentHistory[currentHistory.length - 1]?.date || null,
            "attendanceSummary.lastMarkedStatus": currentHistory[currentHistory.length - 1]?.status || null,
          }
        });
      }));

      return res.status(200).json({
        success: true,
        message: "Attendance session deleted successfully",
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async getFacultyStudents(req: Request, res: Response, next: NextFunction) {
    try {
      let facultyId = req.query.facultyId as string;

      // Enforce faculty role check if user is faculty
      if (req.user.role === "faculty") {
        const faculty = await facultyDao.findOne({ user: req.user.id });
        if (!faculty) {
          return res.status(404).json({ success: false, message: "Faculty profile not found" });
        }
        facultyId = faculty._id.toString();
      } else {
        // For admin roles, facultyId must be provided in the query string
        if (!facultyId) {
          return res.status(400).json({ success: false, message: "facultyId is required in query parameters for admin users" });
        }
      }

      const collegeId = req.collegeId;
      const branchId = req.branchId;

      // Find all classes assigned to this faculty
      const classFilter: any = {
        assignedTeacherId: new mongoose.Types.ObjectId(facultyId)
      };
      if (branchId) {
        classFilter.schoolId = branchId;
      } else if (collegeId) {
        classFilter.collegeId = collegeId;
      }

      const classes = await classDao.find(classFilter);
      if (!classes || classes.length === 0) {
        return res.status(200).json({
          success: true,
          results: 0,
          data: []
        });
      }

      // For each class, fetch the students and map them
      const resultList: any[] = [];
      const seenKeys = new Set<string>(); // to prevent duplicate student-class mapping

      for (const classItem of classes) {
        const studentFilter: any = {
          course: classItem.course,
          section: classItem.section,
          currentSemester: classItem.semester,
        };
        if (classItem.schoolId) {
          studentFilter.$or = [
            { schoolId: classItem.schoolId },
            { school: classItem.schoolId }
          ];
        } else if (classItem.collegeId) {
          studentFilter.$or = [
            { collegeId: classItem.collegeId },
            { college: classItem.collegeId }
          ];
        }

        const students = await studentDao.find(studentFilter, ["course"]);
        for (const student of students) {
          const uniqueKey = `${student._id.toString()}_${classItem._id.toString()}`;
          if (seenKeys.has(uniqueKey)) continue;
          seenKeys.add(uniqueKey);

          resultList.push({
            id: student._id,
            userId: student.userId || student.user || null,
            name: student.name,
            rollNo: student.rollNumber || student.studentCode || "N/A",
            studentCode: student.studentCode || "N/A",
            email: student.email || "N/A",
            phone: student.contactNo || "N/A",
            dept: student.course?.courseName || student.course?.department || (student as any).department || (student as any).courseName || "N/A",
            attendance: student.attendanceSummary?.overallAttendancePercentage || 0,
            sem: student.currentSemester || classItem.semester,
            class: {
              id: classItem._id,
              name: classItem.className,
              section: classItem.section,
              subjectCode: classItem.subjectCode,
              subjectName: classItem.subjectName
            },
            semester: classItem.semester,
            dob: student.dob,
            gender: student.gender,
            bloodGroup: student.bloodGroup,
            nationality: student.nationality,
            religion: student.religion,
            category: student.category,
            aadharNo: student.aadharNo,
            address: student.address,
            city: student.city,
            state: student.state,
            country: student.country,
            pincode: student.pincode,
            className: classItem.className,
            section: classItem.section,
            academicYear: student.academicYear,
            status: student.status,
            guardian: student.parentGuardian?.fatherName || student.parentGuardian?.guardianName || "N/A",
            guardianPhone: student.parentGuardian?.contactNo || "N/A",
            guardianEmail: student.parentGuardian?.email || "N/A",
          });
        }
      }

      return res.status(200).json({
        success: true,
        results: resultList.length,
        data: resultList
      });
    } catch (err: any) {
      console.error("Get faculty students error:", err);
      return res.status(500).json({ success: false, message: err.message });
    }
  }
}

export default new ClassAttendanceSessionService();
