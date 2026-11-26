import { Request, Response, NextFunction } from "express";
import examinationDao from "../../dao/examinationDao";
import facultyDao from "../../dao/facultyDao";
import courseDao from "../../dao/courseDao";

class ExaminationService {
  async createExamination(req: Request, res: Response, next: NextFunction) {
    try {
      const {
        examName,
        examType,
        course,
        courseName,
        className,
        section,
        semester,
        academicYear,
        evaluationMode,
        examSubjects,
        remarks,
      } = req.body;

      const collegeId = req.collegeId;

      if (!collegeId) {
        return res.status(400).json({
          success: false,
          message: "College context not found in request (College ID is required)",
        });
      }

      // 1. Verify Course exists
      const courseDoc = await courseDao.findById(course);
      if (!courseDoc) {
        return res.status(400).json({
          success: false,
          message: `Referenced course with ID ${course} does not exist`,
        });
      }

      // 2. Resolve teacherNames for exam subjects
      const updatedExamSubjects = [];
      if (examSubjects && examSubjects.length > 0) {
        for (const subject of examSubjects) {
          // Verify faculty exists
          const teacher = await facultyDao.findById(subject.teacherId);
          if (!teacher) {
            return res.status(400).json({
              success: false,
              message: `Teacher (Faculty ID: ${subject.teacherId}) scheduled for subject "${subject.subjectCode}" does not exist`,
            });
          }

          updatedExamSubjects.push({
            ...subject,
            teacherName: teacher.name,
          });
        }
      }

      const examDoc = await examinationDao.create({
        collegeId,
        collegeKey: req.user?.collegeKey || undefined,
        createdBy: req.user.id,
        examName,
        examType,
        course,
        courseName: courseDoc.courseName,
        className,
        section,
        semester,
        academicYear,
        evaluationMode,
        examSubjects: updatedExamSubjects,
        remarks,
      });

      return res.status(201).json({
        success: true,
        message: "Examination scheduled successfully",
        data: examDoc,
      });
    } catch (err: any) {
      console.error(err);
      return res.status(500).json({
        success: false,
        message: err.message || "Internal Server Error",
      });
    }
  }

  async getAllExaminations(req: Request, res: Response, next: NextFunction) {
    try {
      const collegeId = req.collegeId;
      const { course, semester, academicYear, status } = req.query;

      const filter: any = { collegeId };

      if (course) filter.course = course;
      if (semester) filter.semester = Number(semester);
      if (academicYear) filter.academicYear = academicYear;
      if (status) filter.status = status;

      const examinations = await examinationDao.find(filter);

      return res.status(200).json({
        success: true,
        results: examinations.length,
        data: examinations,
      });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        message: err.message || "Internal Server Error",
      });
    }
  }

  async getExaminationById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const collegeId = req.collegeId;

      const examination = await examinationDao.findById(id);

      if (!examination) {
        return res.status(404).json({
          success: false,
          message: "Examination not found",
        });
      }

      // Check college context
      if (examination.collegeId?.toString() !== collegeId?.toString()) {
        return res.status(403).json({
          success: false,
          message: "Access denied: Examination does not belong to your college",
        });
      }

      return res.status(200).json({
        success: true,
        data: examination,
      });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        message: err.message || "Internal Server Error",
      });
    }
  }

  async updateExamination(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const collegeId = req.collegeId;

      const examination = await examinationDao.findById(id);

      if (!examination) {
        return res.status(404).json({
          success: false,
          message: "Examination not found",
        });
      }

      // Check college context
      if (examination.collegeId?.toString() !== collegeId?.toString()) {
        return res.status(403).json({
          success: false,
          message: "Access denied: Examination does not belong to your college",
        });
      }

      const body = req.body;

      // Handle custom resolution of teacher names if examSubjects is updated
      if (body.examSubjects && body.examSubjects.length > 0) {
        const updatedExamSubjects = [];
        for (const subject of body.examSubjects) {
          const teacher = await facultyDao.findById(subject.teacherId);
          if (!teacher) {
            return res.status(400).json({
              success: false,
              message: `Teacher (Faculty ID: ${subject.teacherId}) scheduled for subject "${subject.subjectCode}" does not exist`,
            });
          }
          updatedExamSubjects.push({
            ...subject,
            teacherName: teacher.name,
          });
        }
        body.examSubjects = updatedExamSubjects;
      }

      const updatedExam = await examinationDao.updateById(id, body);

      return res.status(200).json({
        success: true,
        message: "Examination updated successfully",
        data: updatedExam,
      });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        message: err.message || "Internal Server Error",
      });
    }
  }

  async deleteExamination(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const collegeId = req.collegeId;

      const examination = await examinationDao.findById(id);

      if (!examination) {
        return res.status(404).json({
          success: false,
          message: "Examination not found",
        });
      }

      // Check college context
      if (examination.collegeId?.toString() !== collegeId?.toString()) {
        return res.status(403).json({
          success: false,
          message: "Access denied: Examination does not belong to your college",
        });
      }

      await examinationDao.deleteById(id);

      return res.status(200).json({
        success: true,
        message: "Examination deleted successfully",
      });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        message: err.message || "Internal Server Error",
      });
    }
  }
}

export default new ExaminationService();
