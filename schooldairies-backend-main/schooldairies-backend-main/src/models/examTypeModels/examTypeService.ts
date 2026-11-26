import { Request, Response, NextFunction } from "express";
import examTypeDao from "../../dao/examTypeDao";

class ExamTypeService {
  async addMarksField(req: Request, res: Response, next: NextFunction) {
    try {
      const data = req.body;
      const collegeId = req.collegeId;

      if (!collegeId) {
        return res
          .status(400)
          .json({ success: false, message: "College ID is required" });
      }

      // Check if already exists for this college
      let examtype = await examTypeDao.findOne({ college: collegeId });

      if (examtype) {
        // If config already exists, update/overwrite it instead of creating duplicates
        examtype.data = data;
        await examTypeDao.save(examtype);
      } else {
        examtype = await examTypeDao.create({
          data,
          college: collegeId,
        });
      }

      return res.status(200).json({
        success: true,
        data: examtype,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async getMarksField(req: Request, res: Response, next: NextFunction) {
    try {
      const collegeId = req.collegeId;
      if (!collegeId) {
        return res
          .status(400)
          .json({ success: false, message: "College ID is required" });
      }

      const examtype = await examTypeDao.find({ college: collegeId });

      return res.status(200).json({
        success: true,
        data: examtype,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async updateMarksField(req: Request, res: Response, next: NextFunction) {
    try {
      const { data } = req.body;
      const { id } = req.params;

      const examtype = await examTypeDao.updateById(id, { data });

      if (!examtype) {
        return res
          .status(404)
          .json({ success: false, message: "ExamType config not found" });
      }

      return res.status(200).json({
        success: true,
        data: examtype,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }
}

export default new ExamTypeService();
