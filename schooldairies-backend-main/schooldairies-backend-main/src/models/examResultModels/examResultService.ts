import { Request, Response, NextFunction } from "express";
import examResultDao from "../../dao/examResultDao";
import examinationDao from "../../dao/examinationDao";
import facultyDao from "../../dao/facultyDao";
import studentDao from "../../dao/studentDao";
import classDao from "../../dao/classDao";
import { RESULT_STATUS } from "../../../lib/enums/examination.enums";
import { ExamResult } from "../../../lib/models/examResult.model";

class ExamResultService {
  async enterMarks(req: Request, res: Response, next: NextFunction) {
    try {
      const { examinationId, subjectCode, marks } = req.body;
      const collegeId = req.collegeId;

      if (!collegeId) {
        return res.status(400).json({
          success: false,
          message: "College context not found in request (College ID is required)",
        });
      }

      // 1. Fetch Faculty profile matching user ID (if faculty user)
      let faculty = null;
      if (req.user.role === "faculty") {
        faculty = await facultyDao.findOne({ user: req.user.id });
        if (!faculty) {
          return res.status(403).json({
            success: false,
            message: "Access denied: Faculty profile not found for this user",
          });
        }
      }

      // 2. Fetch Examination
      const exam = await examinationDao.findById(examinationId);
      if (!exam) {
        return res.status(404).json({
          success: false,
          message: "Examination not found",
        });
      }

      // Check college context matching exam
      if (exam.collegeId?.toString() !== collegeId.toString()) {
        return res.status(403).json({
          success: false,
          message: "Access denied: Examination does not belong to your college",
        });
      }

      // 3. Find scheduled subject in examination
      const subjectSchedule = (exam.examSubjects || []).find(
        (s) => s.subjectCode === subjectCode
      );
      if (!subjectSchedule) {
        return res.status(400).json({
          success: false,
          message: `Subject with code "${subjectCode}" is not scheduled in this examination`,
        });
      }

      // 4. Verify that this user is authorized to enter marks for this subject and get assigned sections
      let assignedSections: string[] = [];
      if (req.user.role === "faculty" && faculty) {
        const assignedClasses = await classDao.find({
          $or: [
            { assignedTeacherId: faculty._id },
            ...(faculty.user ? [{ assignedTeacherId: faculty.user }] : [])
          ],
          course: exam.course,
          semester: exam.semester,
        });

        const normalizeSubjectName = (name: string) => {
          return name
            .toLowerCase()
            .replace(/[^a-z0-9]/g, "")
            .replace(/(i|v|x)+$/, "");
        };

        const matchingClasses = assignedClasses.filter((c: any) => {
          const matchesCode =
            c.subjectCode &&
            subjectSchedule.subjectCode &&
            c.subjectCode.trim().toLowerCase() === subjectSchedule.subjectCode.trim().toLowerCase();
          const matchesName =
            c.subjectName &&
            subjectSchedule.subjectName &&
            normalizeSubjectName(c.subjectName) === normalizeSubjectName(subjectSchedule.subjectName);
          return matchesCode || matchesName;
        });

        assignedSections = Array.from(new Set(matchingClasses.map((c: any) => c.section).filter(Boolean)));

        if (assignedSections.length === 0) {
          return res.status(403).json({
            success: false,
            message: "Access denied: You are not assigned to teach this subject for this course and semester",
          });
        }
      }

      // 5. Verify current date is at or after exam date
      const now = new Date();
      const examDate = new Date(subjectSchedule.examDate);
      if (now < examDate) {
        return res.status(400).json({
          success: false,
          message: `Cannot enter marks before the exam date. Scheduled date: ${examDate.toDateString()}`,
        });
      }

      // 6. Enter / update marks for students
      const savedResults = [];
      for (const m of marks) {
        const student = await studentDao.findById(m.studentId);
        if (!student) {
          return res.status(400).json({
            success: false,
            message: `Student with ID "${m.studentId}" not found`,
          });
        }

        // Verify section isolation if logged in user is a faculty
        if (req.user.role === "faculty" && faculty && assignedSections.length > 0) {
          if (!student.section || !assignedSections.includes(student.section)) {
            return res.status(403).json({
              success: false,
              message: `Access denied: You are not authorized to grade student ${student.name} in section ${student.section || "N/A"}. You are only assigned to section(s): ${assignedSections.join(", ")}`,
            });
          }
        }

        // Find or create result document
        let resultDoc = await ExamResult.findOne({
          examinationId: exam._id,
          studentId: student._id,
          subjectCode: subjectSchedule.subjectCode,
        });

        const resultData = {
          schoolId: exam.schoolId || undefined,
          schoolKey: exam.schoolKey || undefined,
          collegeId: exam.collegeId || undefined,
          collegeKey: exam.collegeKey || undefined,
          examinationId: exam._id,
          examName: exam.examName,
          course: exam.course,
          subjectCode: subjectSchedule.subjectCode,
          subjectName: subjectSchedule.subjectName,
          studentId: student._id,
          studentName: student.name,
          rollNumber: student.rollNumber || student.studentCode || "",
          className: student.className || exam.className || undefined,
          section: student.section || exam.section || undefined,
          semester: student.currentSemester || exam.semester || undefined,
          academicYear: exam.academicYear,
          maxMarks: subjectSchedule.maxMarks,
          passingMarks: subjectSchedule.passingMarks,
          marksObtained: m.marksObtained !== undefined ? m.marksObtained : undefined,
          resultStatus: m.resultStatus || (m.marksObtained !== undefined ? undefined : RESULT_STATUS.ABSENT),
          remarks: m.remarks || undefined,
          evaluatedBy: req.user.id,
          evaluatedByName: faculty?.name || req.user.username || "Staff",
          evaluatedAt: new Date(),
        };

        if (resultDoc) {
          // Update existing
          Object.assign(resultDoc, resultData);
        } else {
          // Create new
          resultDoc = new ExamResult(resultData);
        }

        // Save doc triggers pre-save validation hooks for grades
        await resultDoc.save();
        savedResults.push(resultDoc);
      }

      return res.status(200).json({
        success: true,
        message: "Marks entered successfully",
        results: savedResults.length,
        data: savedResults,
      });
    } catch (err: any) {
      console.error(err);
      return res.status(500).json({
        success: false,
        message: err.message || "Internal Server Error",
      });
    }
  }

  async getMyResults(req: Request, res: Response, next: NextFunction) {
    try {
      // 1. Fetch Student profile matching user ID
      const student = await studentDao.findOne({ user: req.user.id });
      if (!student) {
        return res.status(404).json({
          success: false,
          message: "Student profile not found for this user",
        });
      }

      // 2. Query all results for student
      const results = await examResultDao.find({ studentId: student._id }, ["examinationId"]);

      // 3. Format result list containing all details requested by user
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
          passingMarks: result.passingMarks, // required passing marks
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
      return res.status(500).json({
        success: false,
        message: err.message || "Internal Server Error",
      });
    }
  }

  async getResultsByExamination(req: Request, res: Response, next: NextFunction) {
    try {
      const { examinationId } = req.params;
      const collegeId = req.collegeId;

      const exam = await examinationDao.findById(examinationId);
      if (!exam) {
        return res.status(404).json({
          success: false,
          message: "Examination not found",
        });
      }

      // Check college context
      if (exam.collegeId?.toString() !== collegeId?.toString()) {
        return res.status(403).json({
          success: false,
          message: "Access denied: Examination does not belong to your college",
        });
      }

      const results = await examResultDao.find({ examinationId });

      return res.status(200).json({
        success: true,
        results: results.length,
        data: results,
      });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        message: err.message || "Internal Server Error",
      });
    }
  }

  async getResultsByStudent(req: Request, res: Response, next: NextFunction) {
    try {
      const { studentId } = req.params;
      const collegeId = req.collegeId;

      const student = await studentDao.findById(studentId);
      if (!student) {
        return res.status(404).json({
          success: false,
          message: "Student not found",
        });
      }

      // Check college context
      if (student.collegeId?.toString() !== collegeId?.toString() && student.college?.toString() !== collegeId?.toString()) {
        return res.status(403).json({
          success: false,
          message: "Access denied: Student does not belong to your college",
        });
      }

      const results = await examResultDao.find({ studentId });

      return res.status(200).json({
        success: true,
        results: results.length,
        data: results,
      });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        message: err.message || "Internal Server Error",
      });
    }
  }
}

export default new ExamResultService();
