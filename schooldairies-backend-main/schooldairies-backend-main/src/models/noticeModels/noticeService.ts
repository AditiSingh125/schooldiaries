import { Request, Response, NextFunction } from "express";
import noticeDao from "../../dao/noticeDao";
import studentDao from "../../dao/studentDao";
import courseDao from "../../dao/courseDao";

class NoticeService {
  async createNotice(req: Request, res: Response, next: NextFunction) {
    try {
      const collegeId = req.collegeId;
      if (!collegeId) {
        return res.status(400).json({ success: false, message: "College ID is required" });
      }

      const { title, type, date, location, description, courseName } = req.body;

      const notice = await noticeDao.create({
        title,
        type,
        date,
        location,
        description,
        college: collegeId,
        courseName,
      });

      return res.status(201).json({
        success: true,
        message: "Notice created successfully",
        data: notice,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async getAllNotices(req: Request, res: Response, next: NextFunction) {
    try {
      const collegeId = req.collegeId;
      const userRole = req.user?.role;
      const userId = req.user?.id;

      let filter: any = { college: collegeId };

      if (userRole === "student") {
        const student = await studentDao.findOne({ user: userId });
        if (student) {
          const course = await courseDao.findOne({ _id: student.course });
          const childCourseName = course?.courseName;
          if (childCourseName) {
            filter.$or = [
              { courseName: { $exists: false } },
              { courseName: "" },
              { courseName: null },
              { courseName: { $regex: `^${childCourseName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" } }
            ];
          } else {
            filter.$or = [
              { courseName: { $exists: false } },
              { courseName: "" },
              { courseName: null }
            ];
          }
        }
      } else if (userRole === "parent") {
        const parentEmail = req.user?.email;
        if (parentEmail) {
          const student = await studentDao.findOne({ "parentGuardian.email": parentEmail.toLowerCase().trim() });
          if (student) {
            const course = await courseDao.findOne({ _id: student.course });
            const childCourseName = course?.courseName;
            if (childCourseName) {
              filter.$or = [
                { courseName: { $exists: false } },
                { courseName: "" },
                { courseName: null },
                { courseName: { $regex: `^${childCourseName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" } }
              ];
            } else {
              filter.$or = [
                { courseName: { $exists: false } },
                { courseName: "" },
                { courseName: null }
              ];
            }
          }
        }
      }

      const notices = await noticeDao.find(filter, { createdAt: -1 });

      return res.status(200).json({
        success: true,
        results: notices.length,
        data: notices,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async getNotice(req: Request, res: Response, next: NextFunction) {
    try {
      const notice = await noticeDao.findById(req.params.id);
      if (!notice) {
        return res.status(404).json({ success: false, message: "Notice not found" });
      }

      if (notice.college.toString() !== req.collegeId) {
        return res.status(403).json({ success: false, message: "Access denied" });
      }

      return res.status(200).json({ success: true, data: notice });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async updateNotice(req: Request, res: Response, next: NextFunction) {
    try {
      const notice = await noticeDao.findById(req.params.id);
      if (!notice) {
        return res.status(404).json({ success: false, message: "Notice not found" });
      }

      if (notice.college.toString() !== req.collegeId) {
        return res.status(403).json({ success: false, message: "Access denied" });
      }

      const { title, type, date, location, description, courseName } = req.body;
      const updates: any = {};
      if (title) updates.title = title;
      if (type) updates.type = type;
      if (date) updates.date = date;
      if (location) updates.location = location;
      if (description) updates.description = description;
      if (courseName !== undefined) updates.courseName = courseName;

      const updated = await noticeDao.updateById(req.params.id, updates);
      return res.status(200).json({
        success: true,
        message: "Notice updated successfully",
        data: updated,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async deleteNotice(req: Request, res: Response, next: NextFunction) {
    try {
      const notice = await noticeDao.findById(req.params.id);
      if (!notice) {
        return res.status(404).json({ success: false, message: "Notice not found" });
      }

      if (notice.college.toString() !== req.collegeId) {
        return res.status(403).json({ success: false, message: "Access denied" });
      }

      await noticeDao.deleteById(req.params.id);
      return res.status(200).json({ success: true, message: "Notice deleted successfully" });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }
}

export default new NoticeService();
