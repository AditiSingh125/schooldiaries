import { Request, Response, NextFunction } from "express";
import enrollmentDao from "../../dao/enrollmentDao";

class EnrollmentService {
  async createEnrollment(req: Request, res: Response, next: NextFunction) {
    try {
      const collegeId = req.collegeId;
      if (!collegeId) {
        return res.status(400).json({ success: false, message: "College ID not found in request" });
      }

      const { student, subject, course, section } = req.body;

      const newEnrollment = await enrollmentDao.create({
        student,
        subject,
        college: collegeId,
        course,
        section,
      });

      return res.status(201).json({
        success: true,
        message: "Enrollment created successfully",
        data: newEnrollment,
      });
    } catch (err: any) {
      console.error(err);
      return res.status(500).json({ success: false, message: err.message || "Internal Server Error" });
    }
  }

  async getAllEnrollments(req: Request, res: Response, next: NextFunction) {
    try {
      const collegeId = req.collegeId;
      const enrollments = await enrollmentDao.find({ college: collegeId }, [
        { path: "student", select: "username email" },
        "subject",
        "course",
      ]);

      return res.status(200).json({
        success: true,
        results: enrollments.length,
        data: enrollments,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async getEnrollment(req: Request, res: Response, next: NextFunction) {
    try {
      const enrollment = await enrollmentDao.findByIdPopulated(req.params.id, [
        { path: "student", select: "username email" },
        "subject",
        "course",
      ]);

      if (!enrollment) {
        return res.status(404).json({ success: false, message: "Enrollment not found" });
      }

      // Tenant isolation
      if (enrollment.college.toString() !== req.collegeId) {
        return res.status(403).json({ success: false, message: "Access denied" });
      }

      return res.status(200).json({ success: true, data: enrollment });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async updateEnrollment(req: Request, res: Response, next: NextFunction) {
    try {
      const enrollment = await enrollmentDao.findById(req.params.id);
      if (!enrollment) {
        return res.status(404).json({ success: false, message: "Enrollment not found" });
      }

      // Tenant isolation
      if (enrollment.college.toString() !== req.collegeId) {
        return res.status(403).json({ success: false, message: "Access denied" });
      }

      const { student, subject, course, section } = req.body;
      const updates: any = {};
      if (student) updates.student = student;
      if (subject) updates.subject = subject;
      if (course) updates.course = course;
      if (section) updates.section = section;

      const updated = await enrollmentDao.updateById(req.params.id, updates);

      return res.status(200).json({
        success: true,
        message: "Enrollment updated successfully",
        data: updated,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async deleteEnrollment(req: Request, res: Response, next: NextFunction) {
    try {
      const enrollment = await enrollmentDao.findById(req.params.id);
      if (!enrollment) {
        return res.status(404).json({ success: false, message: "Enrollment not found" });
      }

      // Tenant isolation
      if (enrollment.college.toString() !== req.collegeId) {
        return res.status(403).json({ success: false, message: "Access denied" });
      }

      await enrollmentDao.deleteById(req.params.id);
      return res.status(200).json({
        success: true,
        message: "Enrollment deleted successfully",
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }
}

export default new EnrollmentService();
