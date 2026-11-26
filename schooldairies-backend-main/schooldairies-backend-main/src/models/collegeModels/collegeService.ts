import { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import { Role } from "../../../lib/enums";
import collegeDao from "../../dao/collegeDao";
import collegeAdminDao from "../../dao/collegeAdminDao";
import studentDao from "../../dao/studentDao";
import facultyDao from "../../dao/facultyDao";
import userDao from "../../dao/userDao";
import { logAuditEvent } from "../../utils/auditLogger";

class CollegeService {
  async getAllColleges(req: Request, res: Response, next: NextFunction) {
    try {
      if (req.user.role === Role.COLLEGE_ADMIN) {
        const admin = await collegeAdminDao.findOne({ accountId: req.user.id });
        if (!admin) {
          return res.status(404).json({ success: false, message: "College admin profile not found" });
        }

        const college = await collegeDao.findById(admin.collegeId);
        return res.status(200).json({
          success: true,
          data: college ? [college] : [],
        });
      } else {
        // Central Admin returns all
        const colleges = await collegeDao.find();
        return res.status(200).json({
          success: true,
          results: colleges.length,
          data: colleges,
        });
      }
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async getMyCollege(req: Request, res: Response, next: NextFunction) {
    try {
      let collegeId = req.collegeId;
      if (req.user.role === Role.COLLEGE_ADMIN) {
        const admin = await collegeAdminDao.findOne({ accountId: req.user.id });
        if (admin) collegeId = admin.collegeId.toString();
      }
      if (!collegeId) {
        const firstCollege = await collegeDao.findOne({});
        return res.status(200).json({ success: true, data: firstCollege });
      }
      const college = await collegeDao.findById(collegeId);
      return res.status(200).json({ success: true, data: college });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async getStudentsByCollege(req: Request, res: Response, next: NextFunction) {
    try {
      const collegeId = req.params.collegeId as string;

      if (!mongoose.Types.ObjectId.isValid(collegeId)) {
        return res.status(400).json({ success: false, message: "Invalid college ID" });
      }

      const students = await studentDao.aggregate([
        {
          $match: {
            college: new mongoose.Types.ObjectId(collegeId),
          },
        },
        {
          $lookup: {
            from: "users",
            localField: "user",
            foreignField: "_id",
            as: "userDoc",
          },
        },
        { $unwind: { path: "$userDoc", preserveNullAndEmptyArrays: true } },
        {
          $project: {
            _id: 1,
            registrationNumber: 1,
            batch: 1,
            section: 1,
            semester: 1,
            gender: 1,
            dateOfBirth: 1,
            fatherName: 1,
            fatherContactNo: 1,
            motherName: 1,
            motherContactNo: 1,
            residentialAddress: 1,
            state: 1,
            course: 1,
            user: {
              _id: "$userDoc._id",
              username: "$userDoc.username",
              email: "$userDoc.email",
              profilePhoto: "$userDoc.profilePhoto",
              role: "$userDoc.role",
              contactNumber: "$userDoc.contactNumber",
            },
          },
        },
      ]);

      return res.status(200).json({
        success: true,
        results: students.length,
        data: students,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async getFacultyByCollege(req: Request, res: Response, next: NextFunction) {
    try {
      const collegeId = req.params.collegeId as string;

      if (!mongoose.Types.ObjectId.isValid(collegeId)) {
        return res.status(400).json({ success: false, message: "Invalid college ID" });
      }

      const faculty = await facultyDao.aggregate([
        {
          $match: {
            college: new mongoose.Types.ObjectId(collegeId),
          },
        },
        {
          $lookup: {
            from: "users",
            localField: "user",
            foreignField: "_id",
            as: "userDoc",
          },
        },
        { $unwind: { path: "$userDoc", preserveNullAndEmptyArrays: true } },
        {
          $project: {
            _id: 1,
            employeeID: 1,
            department: 1,
            designation: 1,
            user: {
              _id: "$userDoc._id",
              username: "$userDoc.username",
              email: "$userDoc.email",
              profilePhoto: "$userDoc.profilePhoto",
              role: "$userDoc.role",
              contactNumber: "$userDoc.contactNumber",
            },
          },
        },
      ]);

      return res.status(200).json({
        success: true,
        results: faculty.length,
        data: faculty,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async updateCollege(req: Request, res: Response, next: NextFunction) {
    try {
      const collegeId = (req.params.collegeId || req.params.id) as string;

      if (!mongoose.Types.ObjectId.isValid(collegeId)) {
        return res.status(400).json({ success: false, message: "Invalid college ID" });
      }

      if (req.user.role === Role.COLLEGE_ADMIN) {
        const admin = await collegeAdminDao.findOne({ accountId: req.user.id });
        if (!admin || admin.collegeId.toString() !== collegeId) {
          return res.status(403).json({ success: false, message: "Access denied. You do not manage this college." });
        }
      }

      const oldCollege = await collegeDao.findById(collegeId);
      if (!oldCollege) {
        return res.status(404).json({ success: false, message: "College not found" });
      }

      const updatedCollege = await collegeDao.updateById(collegeId, req.body);
      if (!updatedCollege) {
        return res.status(404).json({ success: false, message: "College not found" });
      }

      // Determine audit action
      let action = "INSTITUTION_UPDATED";
      let details = `Updated institution details for ${updatedCollege.collegeName}`;
      
      if (req.body.status && req.body.status !== oldCollege.status) {
        action = req.body.status.toLowerCase() === "active" ? "INSTITUTION_ACTIVATED" : "INSTITUTION_SUSPENDED";
        details = `Institution status changed to ${req.body.status} for ${updatedCollege.collegeName}`;
      } else if (req.body.plan && req.body.plan !== oldCollege.plan) {
        action = "SUBSCRIPTION_CHANGED";
        details = `Institution subscription plan updated from ${oldCollege.plan} to ${req.body.plan} for ${updatedCollege.collegeName}`;
      }

      await logAuditEvent(req, {
        action,
        details,
        oldData: oldCollege,
        newData: updatedCollege,
      });

      return res.status(200).json({
        success: true,
        message: "College updated successfully",
        data: updatedCollege,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async deleteCollege(req: Request, res: Response, next: NextFunction) {
    try {
      if (req.user.role !== Role.CENTRAL_ADMIN) {
        return res.status(403).json({ success: false, message: "Forbidden: Only Central Admin can delete institutions." });
      }
      
      const collegeId = (req.params.collegeId || req.params.id) as string;
      if (!mongoose.Types.ObjectId.isValid(collegeId)) {
        return res.status(400).json({ success: false, message: "Invalid college ID" });
      }

      const college = await collegeDao.findById(collegeId);
      if (!college) {
        return res.status(404).json({ success: false, message: "College not found" });
      }

      await collegeDao.deleteById(collegeId);
      
      // Also delete any collegeAdmins and user accounts associated with this college
      const admins = await collegeAdminDao.find({ collegeId });
      for (const admin of admins) {
        await userDao.deleteById(admin.accountId);
        await collegeAdminDao.deleteById(admin._id);
      }

      await logAuditEvent(req, {
        action: "INSTITUTION_DELETED",
        details: `Deleted institution: ${college.collegeName} (${college.collegeCode})`,
        oldData: college,
      });

      return res.status(200).json({
        success: true,
        message: "College deleted successfully",
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }
}

export default new CollegeService();
