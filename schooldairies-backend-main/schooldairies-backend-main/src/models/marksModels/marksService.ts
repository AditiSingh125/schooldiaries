import { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import marksDao from "../../dao/marksDao";
import timetableSlotDao from "../../dao/timetableSlotDao";
import studentDao from "../../dao/studentDao";
import examTypeDao from "../../dao/examTypeDao";

class MarksService {
  async addOrUpdateMarksForStudent(req: Request, res: Response, next: NextFunction) {
    try {
      const timetableSlotId = req.params.timetableSlotId as string;
      const marksDataArray = req.body.marks;

      if (!Array.isArray(marksDataArray) || marksDataArray.length === 0) {
        return res.status(400).json({ success: false, message: "Marks data must be a non-empty array." });
      }

      const timetableSlot = await timetableSlotDao.findByIdPopulated(timetableSlotId, ["subject"]);
      if (!timetableSlot) {
        return res.status(404).json({ success: false, message: "Timetable slot not found" });
      }

      const collegeId = timetableSlot.college;
      const requestingUserId = req.user.id;
      const isAdmin = req.user.role === "centralAdmin";
      const isFacultyForSlot = timetableSlot.faculty?.toString() === requestingUserId.toString();

      if (!isAdmin && !isFacultyForSlot) {
        return res.status(403).json({
          success: false,
          message: "Unauthorized: You are not the faculty for this slot or an admin.",
        });
      }

      const examTypeDoc = await examTypeDao.findOne({ college: collegeId });
      if (!examTypeDoc || !Array.isArray(examTypeDoc.data) || examTypeDoc.data.length === 0) {
        return res.status(404).json({
          success: false,
          message: `No exam types configured for college. Please configure exam types first.`,
        });
      }

      const results = [];
      const errors = [];

      for (let i = 0; i < marksDataArray.length; i++) {
        const { studentId, assignmentName, marksObtained } = marksDataArray[i];

        const examTypeEntry = examTypeDoc.data.find((item: any) => item.key === assignmentName);
        if (!examTypeEntry) {
          errors.push({
            index: i,
            studentId,
            assignmentName,
            message: `Exam type '${assignmentName}' not found in configuration for this college.`,
          });
          continue;
        }

        const totalMarksFromExamType = examTypeEntry.value;
        const minMarksFromExamType = examTypeEntry.minMarks || 0;

        if (marksObtained > totalMarksFromExamType) {
          errors.push({
            index: i,
            studentId,
            assignmentName,
            message: `Marks Obtained (${marksObtained}) cannot exceed Total Marks (${totalMarksFromExamType}).`,
          });
          continue;
        }

        const student = await studentDao.findById(studentId);
        if (!student) {
          errors.push({
            index: i,
            studentId,
            assignmentName,
            message: `Student profile not found.`,
          });
          continue;
        }

        // Verify student is enrolled in this timetable slot course/section/college
        if (
          student.course?.toString() !== timetableSlot.course?.toString() ||
          student.section !== timetableSlot.section ||
          student.college?.toString() !== collegeId.toString()
        ) {
          errors.push({
            index: i,
            studentId,
            assignmentName,
            message: `Student is not enrolled in this specific course/section/college.`,
          });
          continue;
        }

        let marksRecord = await marksDao.findOne({
          student: student._id,
          timetableSlot: timetableSlotId,
          assignmentName,
        });

        if (marksRecord) {
          if (marksRecord.marksFinalized && !isAdmin) {
            errors.push({
              index: i,
              studentId,
              assignmentName,
              message: `Marks for '${assignmentName}' are finalized and can only be updated by an admin.`,
            });
            continue;
          }

          marksRecord.marksObtained = marksObtained;
          marksRecord.totalMarks = totalMarksFromExamType;
          marksRecord.minMarks = minMarksFromExamType;

          const updated = await marksDao.save(marksRecord);
          results.push({
            status: "updated",
            data: updated,
          });
        } else {
          const newMarks = await marksDao.create({
            student: student._id,
            timetableSlot: timetableSlotId,
            assignmentName,
            marksObtained,
            minMarks: minMarksFromExamType,
            totalMarks: totalMarksFromExamType,
            marksFinalized: true,
            subject: timetableSlot.subject,
            college: collegeId,
            faculty: requestingUserId,
          });
          results.push({
            status: "created",
            data: newMarks,
          });
        }
      }

      let overallStatus = "success";
      if (errors.length > 0 && results.length === 0) {
        overallStatus = "failed";
      } else if (errors.length > 0) {
        overallStatus = "partial_success";
      }

      return res.status(200).json({
        success: true,
        status: overallStatus,
        message: `Processed ${marksDataArray.length} entries. ${results.length} succeeded, ${errors.length} failed.`,
        results,
        errors,
      });
    } catch (err: any) {
      console.error(err);
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async getMarksForStudent(req: Request, res: Response, next: NextFunction) {
    try {
      const { studentId, timetableSlotId } = req.params;

      const student = await studentDao.findById(studentId);
      if (!student) {
        return res.status(404).json({ success: false, message: "Student not found" });
      }

      const marks = await marksDao.find({
        student: studentId,
        timetableSlot: timetableSlotId,
      });

      return res.status(200).json({
        success: true,
        data: marks,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async MarksForStudent(req: Request, res: Response, next: NextFunction) {
    try {
      let student;
      if (req.user?.role === "parent") {
        student = await studentDao.findOne({ "parentGuardian.email": req.user.email });
      } else {
        student = await studentDao.findOne({ user: req.user.id });
      }
      if (!student) {
        return res.status(404).json({ success: false, message: "Student profile not found" });
      }

      const marksByAssignment = await marksDao.aggregate([
        {
          $match: {
            student: student._id,
          },
        },
        {
          $lookup: {
            from: "subjects",
            localField: "subject",
            foreignField: "_id",
            as: "subjectInfo",
          },
        },
        { $unwind: "$subjectInfo" },
        {
          $group: {
            _id: "$assignmentName",
            marks: { $push: "$$ROOT" },
          },
        },
        {
          $project: {
            _id: 0,
            assignmentName: "$_id",
            marks: 1,
          },
        },
      ]);

      return res.status(200).json({
        success: true,
        results: marksByAssignment.length,
        data: marksByAssignment,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async getAllMarks(req: Request, res: Response, next: NextFunction) {
    try {
      const timetableSlotId = req.params.timetableSlotId as string;
      const marks = await marksDao.find({ timetableSlot: timetableSlotId }, [
        {
          path: "student",
          populate: { path: "user", select: "username email" },
        },
      ]);

      return res.status(200).json({
        success: true,
        data: marks,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async deleteMarks(req: Request, res: Response, next: NextFunction) {
    try {
      const marks = await marksDao.findById(req.params.id);
      if (!marks) {
        return res.status(404).json({ success: false, message: "Marks record not found" });
      }

      await marksDao.deleteById(req.params.id);
      return res.status(200).json({ success: true, message: "Marks record deleted successfully" });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async studentMarksForAdmin(req: Request, res: Response, next: NextFunction) {
    try {
      const { studentId } = req.params;
      const marks = await marksDao.find({ student: studentId }, ["subject"]);

      return res.status(200).json({
        success: true,
        data: marks,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async updateMarkAdmin(req: Request, res: Response, next: NextFunction) {
    try {
      const { studentID } = req.params;
      const { data } = req.body;

      const examType = data.assignmentName;
      const updatedMarks = data.marks;

      const marks = await marksDao.findOneAndUpdate(
        { student: studentID, assignmentName: examType },
        { marksObtained: updatedMarks }
      );

      if (!marks) {
        return res.status(404).json({ success: false, message: "Marks not found for this student and assignment." });
      }

      return res.status(200).json({
        success: true,
        message: "Marks updated successfully!",
        data: marks,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async getExaminationsSummary(req: Request, res: Response, next: NextFunction) {
    try {
      const collegeId = req.collegeId;
      if (!collegeId) {
        return res.status(400).json({ success: false, message: "College ID is required" });
      }

      const collegeStr = collegeId.toString();

      // 1. Fetch exam types
      const examTypeDoc = await examTypeDao.findOne({ college: collegeId });
      const examTypes = examTypeDoc?.data || [];

      // 2. Fetch classes/schedules
      const classes = await mongoose.connection.collection("classes").find({
        $or: [
          { collegeId: collegeStr },
          { collegeId: new mongoose.Types.ObjectId(collegeStr) as any },
          { college: collegeId }
        ]
      }).toArray();

      // 3. Fetch subjects for mapping
      const subjects = await mongoose.connection.collection("subjects").find({
        $or: [
          { college: collegeId },
          { college: collegeStr }
        ]
      }).toArray();

      // 4. Generate dynamic exams schedule
      const exams = [];
      let examIdCounter = 1;
      for (const cls of classes) {
        for (const et of examTypes) {
          const status = et.key === "Final Exam" ? "Upcoming" : "Completed";
          exams.push({
            id: `EX${String(examIdCounter++).padStart(3, "0")}`,
            name: `${cls.subjectName || "Subject"} — ${et.key}`,
            course: cls.subjectCode || "GEN",
            dept: cls.courseName ? (cls.courseName.includes("Computer") ? "CS" : "All") : "CS",
            date: cls.date ? new Date(cls.date).toISOString().split("T")[0] : "2025-06-15",
            time: cls.startTime ? `${cls.startTime} AM` : "09:00 AM",
            hall: cls.room || "Hall A",
            duration: "3 hrs",
            maxMarks: et.value || 100,
            status,
          });
        }
      }

      if (exams.length === 0) {
        // No mock fallback
      }

      // 5. Fetch students
      const students = await studentDao.find({ college: collegeId });

      // 6. Fetch marks
      const allMarks = await marksDao.find({ college: collegeId });

      // 7. Structure results dynamically
      const results = [];
      for (const student of students) {
        const sMarks = allMarks.filter(m => m.student.toString() === student._id.toString());
        const studentMarks: Record<string, number> = {};
        for (const m of sMarks) {
          const subCode = m.subject?.toString() || "";
          const subDoc = subjects.find(s => s._id.toString() === subCode);
          const name = subDoc?.name?.toLowerCase() || subDoc?.subjectName?.toLowerCase() || "";

          let key = "ds";
          if (name.includes("math")) key = "maths";
          else if (name.includes("system") || name.includes("os")) key = "os";
          else if (name.includes("dbms") || name.includes("database")) key = "dbms";
          else if (name.includes("structure") || name.includes("algo")) key = "ds";

          studentMarks[key] = m.marksObtained;
        }

        // Set missing values to 0 instead of random mock values
        if (!studentMarks.ds) studentMarks.ds = 0;
        if (!studentMarks.os) studentMarks.os = 0;
        if (!studentMarks.maths) studentMarks.maths = 0;
        if (!studentMarks.dbms) studentMarks.dbms = 0;

        results.push({
          name: student.name || "Student",
          rollNo: student.rollNumber || "CS/2026/001",
          marks: studentMarks,
          parentEmail: student.parentGuardian?.email || "",
          fatherName: student.parentGuardian?.fatherName || "",
          motherName: student.parentGuardian?.motherName || "",
        });
      }

      // 8. Generate dynamic perf statistics
      const perf = [
        { range: "0–39", count: 0 },
        { range: "40–49", count: 0 },
        { range: "50–59", count: 0 },
        { range: "60–69", count: 0 },
        { range: "70–79", count: 0 },
        { range: "80–89", count: 0 },
        { range: "90–100", count: 0 },
      ];
      for (const r of results) {
        const total = (r.marks.ds || 0) + (r.marks.os || 0) + (r.marks.maths || 0) + (r.marks.dbms || 0);
        const pct = (total / 325) * 100;
        if (pct < 40) perf[0].count++;
        else if (pct < 50) perf[1].count++;
        else if (pct < 60) perf[2].count++;
        else if (pct < 70) perf[3].count++;
        else if (pct < 80) perf[4].count++;
        else if (pct < 90) perf[5].count++;
        else perf[6].count++;
      }

      return res.status(200).json({
        success: true,
        data: {
          exams,
          results,
          perf,
        }
      });
    } catch (err: any) {
      console.error(err);
      return res.status(500).json({ success: false, message: err.message });
    }
  }
}

export default new MarksService();
