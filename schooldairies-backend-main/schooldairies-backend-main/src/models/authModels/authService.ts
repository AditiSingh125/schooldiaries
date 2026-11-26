import { Request, Response } from "express";
import bcrypt from "bcrypt";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import authDao from "../../dao/authDao";
import { getUserCollection, Role } from "../../../lib/enums";
import { BRAND } from "../../../lib/constants/brand";
import { logAuditEvent } from "../../utils/auditLogger";
import notificationTokenDao from "../../dao/notificationTokenDao";

dotenv.config();

const SALT_ROUNDS = 12;

class AuthService {
  async register(req: Request, res: Response) {
    try {
      const { name, email, password } = req.body;
      const existingUser = await authDao.findByemail(email);
      if (existingUser) {
        return res
          .status(409)
          .json({ success: false, message: "Email already registered" });
      }
      const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
      const user = await authDao.register({
        username: name,
        email,
        password: hashedPassword,
      });
      return res.status(201).json({
        success: true,
        message: "User registered successfully",
        email: user.email,
        name: user.username,
      });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal Server Error" });
    }
  }

  async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res
          .status(400)
          .json({ success: false, message: "Email and password are required" });
      }

      const findUser = await authDao.findByemail(email.trim());

      if (!findUser) {
        return res.status(404).json({
          success: false,
          message: `user with ${email} id is not register please register 1st`,
        });
      }

      if (findUser.islocked && findUser.lockedUntil) {
        if (findUser.lockedUntil > new Date()) {
          const timeRemaining = Math.ceil(
            (findUser.lockedUntil.getTime() - Date.now()) / (60 * 1000),
          );
          return res.status(403).json({
            success: false,
            message: `Account locked due to too many failed login attempts. Please try again in ${timeRemaining} minutes.`,
            errorCode: "ACCOUNT_LOCKED",
          });
        } else {
          findUser.islocked = false;
          findUser.lockedUntil = null;
          findUser.attempt = 0;
          await findUser.save();
        }
      }

      if (!findUser.active) {
        return res.status(403).json({
          success: false,
          message:
            "Your account is inactive. Please wait for Super Admin approval.",
        });
      }

      const comparePassword = await bcrypt.compare(
        password,
        findUser.password || "",
      );
      if (!comparePassword) {
        const updateAttemp = (findUser.attempt || 0) + 1;
        if (updateAttemp > 5) {
          await authDao.lockUser(findUser._id);
          return res.status(403).json({
            success: false,
            message:
              "Account locked due to too many failed login attempts. Please contact support or use the 'Forgot Password' feature.",
            errorCode: "ACCOUNT_LOCKED",
          });
        }
        await authDao.updateUser(findUser._id, {
          attempt: updateAttemp,
        });
        return res.status(401).json({
          success: false,
          message: `Invalid username or password. You have ${
            5 - updateAttemp
          } attempts remaining before your account is locked.`,
          errorCode: "INVALID_CREDENTIALS",
        });
      }

      await authDao.updateUser(findUser._id, {
        attempt: 0,
        islocked: false,
        lockedUntil: null,
      });

      const collectionName = getUserCollection(findUser.role);
      const collection = mongoose.connection.collection(collectionName);

      const profileQuery =
        findUser.role === Role.PARENT
          ? { "parentGuardian.email": findUser.email }
          : collectionName === "users"
            ? { email: findUser.email }
            : collectionName === "collegeadmins" ||
                collectionName === "schoolAdmins"
              ? { accountId: findUser._id }
              : { user: findUser._id };

      const roleProjections: Record<string, Record<string, number>> = {
        student: {
          name: 1,
          rollNumber: 1,
          studentCode: 1,
          course: 1,
          className: 1,
          section: 1,
          currentSemester: 1,
          collegeId: 1,
          collegeKey: 1,
          status: 1,
        },
        faculty: {
          name: 1,
          employeeCode: 1,
          user: 1,
          userId: 1,
          department: 1,
          designation: 1,
          assignedSubjects: 1,
          isClassTeacherOf: 1,
          collegeId: 1,
          collegeKey: 1,
          status: 1,
        },
        collegeAdmin: {
          name: 1,
          designation: 1,
          collegeId: 1,
          collegeCode: 1,
          collegeKey: 1,
          status: 1,
        },
        centralAdmin: {
          username: 1,
          email: 1,
          active: 1,
        },
      };

      const projection = roleProjections[findUser.role] || { password: 0 };

      const userdata = await collection.findOne(profileQuery, { projection });

      const hasCollegeRole =
        userdata &&
        [Role.STUDENT, Role.FACULTY, Role.COLLEGE_ADMIN, Role.PARENT].includes(
          findUser.role,
        );
      let collegeId = hasCollegeRole
        ? userdata.college?.toString() || userdata.collegeId?.toString() || null
        : null;
      let branchId = hasCollegeRole
        ? userdata.branch?.toString() || userdata.branchId?.toString() || null
        : null;

      if (userdata && findUser.role === Role.SCHOOL_ADMIN) {
        const branchDoc = await mongoose.connection
          .collection("branches")
          .findOne({
            code: userdata.schoolCode,
          });
        if (branchDoc) {
          branchId = branchDoc._id.toString();
          collegeId = branchDoc.collegeId.toString();
        }
      }

      let collegeDoc = collegeId
        ? await mongoose.connection
            .collection("colleges")
            .findOne({
              $or: [
                ...(mongoose.Types.ObjectId.isValid(collegeId)
                  ? [{ _id: new mongoose.Types.ObjectId(collegeId) }]
                  : []),
                { _id: collegeId as any },
                { collegeKey: collegeId },
                { collegeCode: collegeId },
              ],
            })
        : null;

      if (!collegeDoc) {
        collegeDoc = await mongoose.connection
          .collection("colleges")
          .findOne({ status: "Active" });
        if (!collegeDoc) {
          collegeDoc = await mongoose.connection
            .collection("colleges")
            .findOne({});
        }
        if (collegeDoc) {
          collegeId = collegeDoc._id.toString();
        }
      }

      if (collegeId && collegeDoc && collegeDoc.status !== "Active") {
        return res.status(403).json({
          success: false,
          message: `Your institution (${collegeDoc.collegeName}) is currently ${collegeDoc.status.toLowerCase()}. Please contact support.`,
        });
      }

      const collegeName = collegeDoc?.collegeName || (collegeDoc?.schoolBranding as any)?.name || null;
      const collegeLogo = collegeDoc?.logo || collegeDoc?.logoUrl || (collegeDoc?.schoolBranding as any)?.logoUrl || (collegeDoc?.schoolBranding as any)?.logo || null;

      const token = jwt.sign(
        {
          data: {
            userdata,
            id: findUser._id,
            role: findUser.role,
            email: findUser.email,
            username: findUser.username,
            ...(collegeId && { collegeId }),
            ...(branchId && { branchId }),
            collegeKey: userdata?.collegeKey || null,
            collegeType: collegeDoc?.collegeType || null,
            ...(collegeId && {
              logo: collegeLogo,
              logoUrl: collegeLogo,
              schoolBranding: {
                name: collegeName || "School Management",
                logo: collegeLogo,
                logoUrl: collegeLogo,
                board: collegeDoc?.affiliatedUniversity || collegeDoc?.accreditation || (collegeDoc?.schoolBranding as any)?.board || "CBSE Board",
                ...(collegeDoc?.schoolBranding || {}),
              },
              organizationId: {
                _id: collegeId,
                collegeName,
                logo: collegeLogo,
                logoUrl: collegeLogo,
              },
            }),
          },
        },
        process.env.JWT_SECRET!,
        {
          expiresIn: "7d",
          issuer: BRAND.jwtIssuer,
          audience: BRAND.jwtAudience,
        },
      );

      const isProduction =
        process.env.NODE_ENV === "production" ||
        req.headers["x-forwarded-proto"] === "https";
      res.cookie("token", token, {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? "none" : "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      });

      // Log audit event for successful login
      await logAuditEvent(req, {
        action: "LOGIN",
        details: `User logged in successfully: ${findUser.username} (${findUser.role})`,
        userId: findUser._id,
        username: findUser.username,
        role: findUser.role,
        institutionId: collegeId,
        branchId,
      });

      return res.status(200).json({
        success: true,
        message: "Login successful",
        token,
        _id: findUser._id,
        emailId: findUser.email,
        name: findUser.username,
        role: findUser.role,
        status: findUser.active,
        createdAt: findUser.createdAt,
        collegeId,
        branchId,
        userdata,
        logo: collegeLogo || (findUser as any)?.logo || (findUser as any)?.logoUrl || null,
        logoUrl: collegeLogo || (findUser as any)?.logoUrl || (findUser as any)?.logo || null,
        schoolBranding: {
          name: collegeName || (collegeDoc?.schoolBranding as any)?.name || "School Management",
          logo: collegeLogo || (findUser as any)?.logoUrl || (findUser as any)?.logo || null,
          logoUrl: collegeLogo || (findUser as any)?.logoUrl || (findUser as any)?.logo || null,
          board: collegeDoc?.affiliatedUniversity || collegeDoc?.accreditation || (collegeDoc?.schoolBranding as any)?.board || "CBSE Board",
          ...(collegeDoc?.schoolBranding || {}),
          ...((findUser as any)?.schoolBranding || {}),
        },
        ...(collegeId && {
          organizationId: {
            _id: collegeId,
            collegeName,
            logo: collegeLogo,
            logoUrl: collegeLogo,
          },
        }),
      });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal Server Error" });
    }
  }

  async changePassword(req: Request, res: Response) {
    try {
      const { oldPassword, newPassword } = req.body;

      if (!oldPassword || !newPassword) {
        return res
          .status(400)
          .json({ success: false, message: "Invalid request " });
      }
      if (oldPassword === newPassword) {
        return res.status(400).json({
          success: false,
          message: "your new password and your password are same ",
        });
      }

      const id = req.user.id;
      const user = await authDao.findById(id);
      if (!user) {
        return res
          .status(404)
          .json({ success: false, message: "user not found invalid requests" });
      }

      const matchPaswword = await bcrypt.compare(
        oldPassword,
        user.password || "",
      );

      if (!matchPaswword) {
        return res.status(403).json({
          success: false,
          message: "invalid old password please check",
        });
      }

      const hashedPassword = await bcrypt.hash(newPassword, SALT_ROUNDS);
      const changePassword = await authDao.updateUser(id, {
        password: hashedPassword,
        passwordChangedAt: new Date(),
      });

      if (!changePassword) {
        return res.status(403).json({
          success: false,
          message: "password has not change please try again later......",
        });
      }

      return res.status(201).json({
        success: true,
        message: `${req.user.email} your password has been changes successfully `,
      });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal Server Error" });
    }
  }

  async createAccount(data: {
    name: string;
    email: string;
    password: string;
    role: string;
  }) {
    const { name, email, password, role } = data;

    const existingUser = await authDao.findByemail(email);

    if (existingUser) {
      throw new Error("Email already registered");
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await authDao.register({
      username: name,
      email,
      role,
      password: hashedPassword,
    });

    return user;
  }

  async getMe(req: Request, res: Response) {
    try {
      const userData = { ...req.user };
      let collegeId = userData.collegeId || userData.organizationId?._id;

      let college = collegeId
        ? await mongoose.connection
            .collection("colleges")
            .findOne({
              $or: [
                ...(mongoose.Types.ObjectId.isValid(String(collegeId))
                  ? [{ _id: new mongoose.Types.ObjectId(String(collegeId)) }]
                  : []),
                { _id: String(collegeId) as any },
              ],
            })
        : null;

      if (!college) {
        college = await mongoose.connection
          .collection("colleges")
          .findOne({ status: "Active" });
      }
      if (!college) {
        college = await mongoose.connection.collection("colleges").findOne({});
      }

      const collegeLogo =
        college?.logo ||
        college?.logoUrl ||
        (college?.schoolBranding as any)?.logoUrl ||
        (college?.schoolBranding as any)?.logo ||
        userData.logo ||
        userData.logoUrl ||
        (userData.schoolBranding as any)?.logoUrl ||
        (userData.schoolBranding as any)?.logo ||
        null;

      if (college) {
        userData.collegeId = userData.collegeId || college._id.toString();
        userData.collegeType = college.collegeType || userData.collegeType;
        userData.collegeName = college.collegeName || userData.collegeName;
        userData.institution = college.collegeName || userData.institution;
        userData.logo = collegeLogo;
        userData.logoUrl = collegeLogo;

        userData.schoolBranding = {
          name: college.collegeName || (college.schoolBranding as any)?.name || userData.institution || "School Management",
          logo: collegeLogo,
          logoUrl: collegeLogo,
          board: college.affiliatedUniversity || college.accreditation || (college.schoolBranding as any)?.board || (userData.schoolBranding as any)?.board || "CBSE Board",
          ...(college.schoolBranding || {}),
          ...(userData.schoolBranding || {}),
          ...(collegeLogo ? { logo: collegeLogo, logoUrl: collegeLogo } : {}),
        };

        userData.organizationId = {
          _id: college._id.toString(),
          collegeName: college.collegeName,
          logo: collegeLogo,
          logoUrl: collegeLogo,
        };
      } else {
        userData.logo = collegeLogo;
        userData.logoUrl = collegeLogo;
        userData.schoolBranding = {
          name: userData.institution || "School Management",
          logo: collegeLogo,
          logoUrl: collegeLogo,
          board: (userData.schoolBranding as any)?.board || "CBSE Board",
          ...(userData.schoolBranding || {}),
        };
      }

      return res.status(200).json({
        success: true,
        data: userData,
      });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal Server Error" });
    }
  }

  async logout(req: Request, res: Response) {
    try {
      const isProduction =
        process.env.NODE_ENV === "production" ||
        req.headers["x-forwarded-proto"] === "https";
      res.clearCookie("token", {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? "none" : "lax",
      });
      const pushToken =
        typeof req.body?.token === "string" ? req.body.token.trim() : "";
      if (pushToken) {
        await notificationTokenDao.unregisterToken(pushToken);
      }
      // Log audit event for logout
      await logAuditEvent(req, {
        action: "LOGOUT",
        details: req.user
          ? `User logged out: ${req.user.username} (${req.user.role})`
          : "User logged out",
      });

      return res.status(200).json({
        success: true,
        message: "Logout successful",
      });
    } catch (error) {
      return res
        .status(500)
        .json({ success: false, message: "Internal Server Error" });
    }
  }

  async forgotPassword(req: Request, res: Response) {
    try {
      const { email } = req.body;
      const user = await authDao.findByemail(email.trim());
      if (!user) {
        console.log(
          `Password reset requested for unregistered email: ${email}`,
        );
        return res.status(404).json({
          success: false,
          message: "No account found with this email address.",
        });
      }

      const token = jwt.sign(
        {
          id: user._id,
          email: user.email,
          purpose: "password-reset",
        },
        process.env.JWT_SECRET!,
        { expiresIn: "15m" },
      );

      const host = req.get("host") || "";
      const fallbackHost = host.includes(":")
        ? host.split(":")[0] + ":3000"
        : host;
      const frontendUrl =
        process.env.FRONTEND_URL || `${req.protocol}://${fallbackHost}`;
      const resetLink = `${frontendUrl}/reset-password?token=${token}`;

      console.log(`[PASSWORD RESET LINK]: ${resetLink}`);

      try {
        const { sendEmail } = require("../../../lib/mailer/mailer");
        await sendEmail({
          to: user.email,
          subject: "Reset your schooldairies ERP Password",
          text: `You requested a password reset. Please click on this link to reset your password: ${resetLink}\nThis link will expire in 15 minutes.`,
          templateName: "password-reset-link",
          templateData: {
            resetLink,
          },
        });
      } catch (err) {
        console.error(
          "Mailer send failure, logged reset link to console instead:",
          err,
        );
      }

      return res.status(200).json({
        success: true,
        message: "Password reset link has been sent successfully.",
      });
    } catch (error: any) {
      console.error("ForgotPassword error:", error);
      return res
        .status(500)
        .json({ success: false, message: "Internal Server Error" });
    }
  }

  async resetPassword(req: Request, res: Response) {
    try {
      const { token, password } = req.body;
      let decoded: any;
      try {
        decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
      } catch (err) {
        return res.status(400).json({
          success: false,
          message: "Invalid or expired reset token. Please request a new link.",
        });
      }

      if (decoded.purpose !== "password-reset") {
        return res.status(400).json({
          success: false,
          message: "Invalid token purpose.",
        });
      }

      const user = await authDao.findById(decoded.id);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found.",
        });
      }

      const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
      await authDao.updateUser(user._id, {
        password: hashedPassword,
        attempt: 0,
        islocked: false,
        lockedUntil: null,
        passwordChangedAt: new Date(),
      });

      await logAuditEvent(req, {
        action: "PASSWORD_RESET",
        details: `Password reset successfully via email link for user: ${user.username}`,
        userId: user._id,
        username: user.username,
        role: user.role,
      });

      return res.status(200).json({
        success: true,
        message: "Password has been reset successfully. You can now login.",
      });
    } catch (error: any) {
      console.error("ResetPassword error:", error);
      return res
        .status(500)
        .json({ success: false, message: "Internal Server Error" });
    }
  }
}

export default new AuthService();
