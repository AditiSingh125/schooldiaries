import { Request, Response, NextFunction } from "express";
import classDao from "../../dao/classDao";
import facultyDao from "../../dao/facultyDao";
import studentDao from "../../dao/studentDao";

class TimetableService {
  async getMyTimetable(req: Request, res: Response, next: NextFunction) {
    try {
      const studentId = req.user.id;
      const student = await studentDao.findOne({ user: studentId });

      if (!student) {
        return res.status(404).json({ success: false, message: "Student profile not found" });
      }

      const collegeId = student.collegeId || student.college;
      const course = student.course;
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
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async getFacultyTimetable(req: Request, res: Response, next: NextFunction) {
    try {
      const facultyId = req.user.id;
      const faculty = await facultyDao.findOne({ user: facultyId });

      if (!faculty) {
        return res.status(404).json({ success: false, message: "Faculty profile not found" });
      }

      const filter: any = {
        $or: [
          { assignedTeacherId: faculty._id },
          ...(faculty.user ? [{ assignedTeacherId: faculty.user }] : [])
        ]
      };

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
      return res.status(500).json({ success: false, message: err.message });
    }
  }
}

export default new TimetableService();
