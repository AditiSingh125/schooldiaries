import { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import crypto from "crypto";
import bcrypt from "bcrypt";
import nodemailer from "nodemailer";
import { Role, subscription, accountStatus } from "../../../lib/enums";
import userDao from "../../dao/userDao";
import collegeDao from "../../dao/collegeDao";
import collegeAdminDao from "../../dao/collegeAdminDao";
import dotenv from "dotenv";
import { sendEmail } from "../../../lib/mailer/mailer";
import { logAuditEvent } from "../../utils/auditLogger";
import { Student, Faculty, Notice, Course, Class, Attendance, AuditLog } from "../../../lib/models";
dotenv.config();
class CollegeAdminService {
  private getTransporter() {
    return nodemailer.createTransport({
      service: "Gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  }

  async createCollegeAndAdmin(req: Request, res: Response, next: NextFunction) {
    try {
      const {
        collegeName,
        address,
        collegeAddress,
        contactNo,
        collegeContactInfo,
        adminUsername,
        adminEmail,
        collegeKey,
        collegeCode,
        collegeType,
        affiliatedUniversity,
        approvedBy,
        accreditation,
        medium,
        establishedYear,
        contactPersonName,
        designation,
        alternateContactNo,
        email,
        website,
        city,
        state,
        country,
        pincode,
        coordinates,
        totalStudents,
        totalTeachers,
        totalClasses,
        departments,
        coursesOffered,
        academicYear,
        timezone,
        plan,
        logo,
      } = req.body;

      const finalLogo = logo || req.body.logoUrl || "";
      const finalAddress = collegeAddress || address;
      const finalContactNo = collegeContactInfo || contactNo;
      const finalEmail = email || adminEmail;

      if (!collegeName || !finalAddress || !adminUsername || !adminEmail) {
        return res
          .status(400)
          .json({
            success: false,
            message: "All college and admin details are required",
          });
      }

      // Check unique
      const existingUser = await userDao.findByEmail(adminEmail);
      if (existingUser) {
        return res
          .status(409)
          .json({ success: false, message: "Admin email already registered" });
      }

      const passwordToHash = process.env.DEFAULT_PASSWORD!;
      const hashedPassword = await bcrypt.hash(passwordToHash, 12);

      const newUser = await userDao.createUser({
        username: adminUsername,
        email: adminEmail.toLowerCase(),
        password: hashedPassword,
        contactNumber: finalContactNo,
        role: Role.COLLEGE_ADMIN,
        active: true, // Created by centralAdmin, active immediately
      });

      const subscriptionStartDate = new Date();
      const durationDays = plan === subscription.GROWTH ? 180 : (plan === subscription.ENTERPRISE ? 365 : 30);
      const subscriptionEndDate = new Date(subscriptionStartDate.getTime() + durationDays * 24 * 60 * 60 * 1000);
      const subscriptionStatus = "Active";

      const newCollege = await collegeDao.create({
        createdBy: newUser._id,
        collegeAdminId: newUser._id,
        adminName: adminUsername,
        collegeKey,
        collegeName,
        collegeCode,
        collegeType,
        affiliatedUniversity,
        approvedBy,
        accreditation,
        medium,
        establishedYear,
        contactPersonName: contactPersonName || adminUsername,
        designation,
        contactNo: finalContactNo,
        alternateContactNo,
        email: finalEmail ? finalEmail.toLowerCase() : undefined,
        website,
        address: finalAddress,
        city,
        state,
        country,
        pincode,
        coordinates,
        totalStudents,
        totalTeachers,
        totalClasses,
        departments,
        coursesOffered,
        academicYear,
        timezone,
        plan,
        subscriptionStatus,
        subscriptionStartDate,
        subscriptionEndDate,
        logo: finalLogo,
        logoUrl: finalLogo,
      }).catch(async (err: any) => {
        await userDao.deleteById(newUser._id);
        throw err;
      });

      const collegeAdmin = await collegeAdminDao.create({
        accountId: newUser._id.toString(),
        collegeId: newCollege._id.toString(),
        collegeCode: newCollege.collegeCode,
        collegeKey: newCollege.collegeKey,
        name: adminUsername,
        email: adminEmail,
        phone: finalContactNo,
        alternatePhone: alternateContactNo,
        designation: designation,
        profilePhoto: logo || req.body.profilePhoto,
        status: accountStatus.ACTIVE,
      }).catch(async (err: any) => {
        await collegeDao.deleteById(newCollege._id);
        await userDao.deleteById(newUser._id);
        throw err;
      });

      
      try {
        const recipientEmail = process.env.ADMIN_NOTIFICATION_EMAIL;
        if (recipientEmail) {
          await sendEmail({
            to: recipientEmail,
            subject: `New College Registered and Onboarded: ${collegeName}`,
            templateName: "admin-onboarding-notification",
            templateData: {
              collegeName,
              address: finalAddress,
              contactNo: finalContactNo || "N/A",
              adminUsername,
              adminEmail,
            },
          });
        }
      } catch (emailErr) {
        console.error("Failed to send admin notification email:", emailErr);
      }

      // Send onboarding email to the college admin
      try {
        const origins = process.env.CORS_ORIGINS ? process.env.CORS_ORIGINS.split(",") : [];
        const loginUrl = origins.length > 0 ? origins[0] : "http://localhost:3000";

        await sendEmail({
          to: adminEmail,
          subject: `Welcome to Edu Eagle ERP - ${collegeName}`,
          templateName: "college-onboarded",
          templateData: {
            adminName: adminUsername,
            collegeName,
            email: adminEmail,
            password: passwordToHash,
            loginUrl,
          },
        });
      } catch (emailErr) {
        console.error("Failed to send onboarding email to college admin:", emailErr);
      }

      // Log audit events
      await logAuditEvent(req, {
        action: "INSTITUTION_CREATED",
        details: `Institution onboarded: ${newCollege.collegeName} (${newCollege.collegeCode}) with plan ${newCollege.plan}`,
        newData: newCollege,
      });

      await logAuditEvent(req, {
        action: "COLLEGE_ADMIN_CREATED",
        details: `College admin account created for ${collegeAdmin.name} (${collegeAdmin.email})`,
        newData: collegeAdmin,
      });

      return res.status(201).json({
        success: true,
        message:
          "College and Admin created successfully. A notification has been sent for review.",
        data: {
          college: newCollege,
          collegeAdmin,
        },
      });
    } catch (err: any) {
      console.error("Error in createCollegeAndAdmin:", err);
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async getAllCollegeAdmins(req: Request, res: Response, next: NextFunction) {
    try {
      const admins = await collegeAdminDao.find({}, [
        {
          path: "accountId",
          select: "-password +active",
        },
        "collegeId",
      ]);

      return res.status(200).json({
        success: true,
        results: admins.length,
        data: admins,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async getCollegeAdmin(req: Request, res: Response, next: NextFunction) {
    try {
      const admin = await collegeAdminDao.findByIdPopulated(req.params.id, [
        {
          path: "accountId",
          select: "-password +active",
        },
        "collegeId",
      ]);

      if (!admin) {
        return res
          .status(404)
          .json({ success: false, message: "College admin not found" });
      }

      return res.status(200).json({ success: true, data: admin });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async updateCollegeAdmin(req: Request, res: Response, next: NextFunction) {
    try {
      const admin = await collegeAdminDao.updateById(req.params.id, req.body);

      if (!admin) {
        return res
          .status(404)
          .json({ success: false, message: "College admin not found" });
      }

      return res.status(200).json({ success: true, data: admin });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async activeCollegeAdmin(req: Request, res: Response, next: NextFunction) {
    try {

      const admin = await collegeAdminDao.findById(req.params.id);
      console.log(admin);
      
      if (!admin) {
        return res
          .status(404)
          .json({ success: false, message: "College admin not found" });
      }

      const user = await userDao.findByIdIncludingInactive(admin.accountId);
      if (!user) {
        return res
          .status(404)
          .json({ success: false, message: "User account not found" });
      }
console.log();

      user.active = !user.active;
      await user.save();

      admin.status = user.active ? accountStatus.ACTIVE : accountStatus.SUSPENDED;
      await admin.save();

      // Log audit event for status change
      await logAuditEvent(req, {
        action: user.active ? "COLLEGE_ADMIN_ACTIVATED" : "COLLEGE_ADMIN_SUSPENDED",
        details: `College admin ${admin.name} (${admin.email}) status changed to ${admin.status}`,
        newData: admin,
      });

      return res.status(200).json({
        success: true,
        message: `Admin ${user.active ? "activated" : "deactivated"} successfully.`,
        data: admin,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async deleteCollegeAdmin(req: Request, res: Response, next: NextFunction) {
    try {
      const admin = await collegeAdminDao.findById(req.params.id);
      if (!admin) {
        return res
          .status(404)
          .json({ success: false, message: "College admin not found" });
      }

      await userDao.deleteById(admin.accountId);
      await collegeAdminDao.deleteById(req.params.id);

      // Log audit event for deletion
      await logAuditEvent(req, {
        action: "COLLEGE_ADMIN_DELETED",
        details: `Deleted college admin account: ${admin.name} (${admin.email})`,
        oldData: admin,
      });

      return res.status(204).json({ success: true, data: null });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async forgetPassword(req: Request, res: Response, next: NextFunction) {
    try {
      const { email } = req.body;
      const OTP_EXPIRY_TIME = parseInt(process.env.OTP_EXPIRY_TIME || "10", 10);
      const user = await userDao.findByEmail(email);

      if (!user) {
        return res
          .status(404)
          .json({ success: false, message: "User not found" });
      }

      const otp = crypto.randomInt(100000, 999999).toString();
      const salt = await bcrypt.genSalt(10);
      const hashedOtp = await bcrypt.hash(otp, salt);

      (user as any).passwordResetToken = hashedOtp;
      (user as any).passwordResetExpires = new Date(
        Date.now() + OTP_EXPIRY_TIME * 60 * 1000,
      );
      await user.save({ validateBeforeSave: false });

      // Always console log the OTP for testing/development
      console.log(`[DEVELOPMENT] Password Reset OTP for ${email} is: ${otp}`);

      try {
        await sendEmail({
          to: email,
          subject: "Password Reset OTP",
          templateName: "password-reset-otp",
          templateData: {
            otp,
          },
        });
      } catch (error) {
        console.error(
          "Email send failed, OTP logged to console instead:",
          error,
        );
      }

      // Log audit event for password reset request
      await logAuditEvent(req, {
        action: "PASSWORD_RESET_REQUESTED",
        details: `Password reset OTP generated for email: ${email}`,
        userId: user._id,
        username: user.username,
        role: user.role,
      });

      return res.status(200).json({
        success: true,
        message: "Password reset OTP sent to email",
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async resetPassword(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, otp, newPassword } = req.body;

      const user = await userDao.findOneWithFields(
        { email },
        "+passwordResetToken +passwordResetExpires",
      );
      if (!user) {
        return res
          .status(404)
          .json({ success: false, message: "User not found" });
      }

      if (
        !(user as any).passwordResetToken ||
        !(user as any).passwordResetExpires ||
        (user as any).passwordResetExpires < new Date()
      ) {
        return res
          .status(400)
          .json({ success: false, message: "Invalid or expired OTP" });
      }

      const isMatch = await bcrypt.compare(
        otp,
        (user as any).passwordResetToken,
      );
      if (!isMatch) {
        return res.status(400).json({ success: false, message: "Invalid OTP" });
      }

      const hashedPassword = await bcrypt.hash(newPassword, 12);
      await userDao.updateById(user._id, {
        password: hashedPassword,
        passwordChangedAt: new Date(),
        passwordResetToken: undefined,
        passwordResetExpires: undefined,
      });

      // Log audit event for password reset success
      await logAuditEvent(req, {
        action: "PASSWORD_RESET",
        details: `Password reset successfully completed for email: ${email}`,
        userId: user._id,
        username: user.username,
        role: user.role,
      });

      return res
        .status(200)
        .json({ success: true, message: "Password reset successful" });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async getDashboardStats(req: Request, res: Response, next: NextFunction) {
    try {
      const collegeId = req.collegeId;
      if (!collegeId) {
        return res.status(400).json({ success: false, message: "College ID is required" });
      }

      const collegeIdObj = new mongoose.Types.ObjectId(collegeId);

      // 1. Total counts
      const studentsCount = await Student.countDocuments({ collegeId: collegeIdObj });
      const facultyCount = await Faculty.countDocuments({ collegeId: collegeIdObj });
      const noticesCount = await Notice.countDocuments({ college: collegeIdObj });
      const coursesCount = await Course.countDocuments({ collegeId: collegeIdObj });
      const classesCount = await Class.countDocuments({ collegeId: collegeIdObj });

      // 2. Attendance percentage
      const attendanceStats = await Attendance.aggregate([
        { $match: { college: collegeIdObj } },
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            present: { $sum: { $cond: [{ $eq: ["$status", "Present"] }, 1, 0] } }
          }
        }
      ]);
      const attendancePercentage = attendanceStats.length > 0 && attendanceStats[0].total > 0
        ? Math.round((attendanceStats[0].present / attendanceStats[0].total) * 100)
        : 0;

      // 3. Department distribution
      const deptAgg = await Student.aggregate([
        { $match: { collegeId: collegeIdObj } },
        { $lookup: { from: "courses", localField: "course", foreignField: "_id", as: "courseDoc" } },
        { $unwind: { path: "$courseDoc", preserveNullAndEmptyArrays: true } },
        {
          $group: {
            _id: { $ifNull: ["$courseDoc.department", "Unassigned"] },
            v: { $sum: 1 }
          }
        }
      ]);
      const departmentDistribution = deptAgg.map(d => ({
        name: d._id,
        v: d.v
      }));

      // 4. Monthly Attendance Trend
      const attTrend = await Attendance.aggregate([
        { $match: { college: collegeIdObj } },
        {
          $group: {
            _id: { month: { $month: "$date" } },
            total: { $sum: 1 },
            present: { $sum: { $cond: [{ $eq: ["$status", "Present"] }, 1, 0] } }
          }
        },
        { $sort: { "_id.month": 1 } }
      ]);
      const monthsList = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      const monthlyAttendanceTrend = attTrend.map(t => ({
        m: monthsList[t._id.month - 1] || "Unk",
        rate: t.total ? Math.round((t.present / t.total) * 100) : 0
      }));

      // 5. Fees details (collected & outstanding)
      const feeAgg = await Student.aggregate([
        { $match: { collegeId: collegeIdObj } },
        {
          $group: {
            _id: null,
            collected: { $sum: "$totalFeePaid" },
            outstanding: { $sum: "$totalFeeDue" }
          }
        }
      ]);
      const feeCollected = feeAgg.length > 0 ? feeAgg[0].collected : 0;
      const feeOutstanding = feeAgg.length > 0 ? feeAgg[0].outstanding : 0;

      // 6. Monthly fee trend
      const feePaymentsAgg = await Student.aggregate([
        { $match: { collegeId: collegeIdObj } },
        { $unwind: "$feePayments" },
        {
          $group: {
            _id: { month: { $month: { $ifNull: ["$feePayments.dueDate", "$createdAt"] } } },
            col: { $sum: "$feePayments.amountPaid" },
            pen: { $sum: "$feePayments.balance" }
          }
        },
        { $sort: { "_id.month": 1 } }
      ]);
      const monthlyFeeTrend = feePaymentsAgg.map(f => ({
        m: monthsList[f._id.month - 1] || "Unk",
        col: Math.round((f.col / 100000) * 10) / 10, // in Lakhs
        pen: Math.round((f.pen / 100000) * 10) / 10  // in Lakhs
      }));

      // 7. Recent activities
      const logs = await AuditLog.find({ institutionId: collegeId })
        .sort({ createdAt: -1 })
        .limit(10);
      const recentActivities = logs.map(l => ({
        text: l.details || l.action,
        time: new Date(l.createdAt).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          hour: "2-digit",
          minute: "2-digit"
        }),
        action: l.action
      }));

      return res.status(200).json({
        success: true,
        data: {
          studentsCount,
          facultyCount,
          noticesCount,
          coursesCount,
          classesCount,
          attendancePercentage,
          departmentDistribution,
          monthlyAttendanceTrend,
          feeCollected,
          feeOutstanding,
          monthlyFeeTrend,
          recentActivities
        }
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }
}

export default new CollegeAdminService();
