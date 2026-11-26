import { Request, Response, NextFunction } from "express";
import bcrypt from "bcrypt";
import mongoose from "mongoose";
import { Role, STUDENT_STATUS } from "../../../lib/enums";
import {
  ADMISSION_STATUS,
  ENTITY_TYPE,
  PAYMENT_STATUS,
} from "../../../lib/enums/admission.enums";
import admissionDao from "../../dao/admissionDao";
import userDao from "../../dao/userDao";
import studentDao from "../../dao/studentDao";
import courseDao from "../../dao/courseDao";
import subjectDao from "../../dao/subjectDao";
import { Branch } from "../../../lib/models";
import { createParentAccountForStudent } from "../../utils/parentHelper";

class AdmissionServices {
  async createAdmission(req: Request, res: Response, next: NextFunction) {
    try {
      const data = { ...req.body };


      data.applicationNo = `APP-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
      data.createdBy = req.user.id;
      data.admissionStatus = ADMISSION_STATUS.PENDING;


      if (req.user.role !== Role.CENTRAL_ADMIN) {
        if (req.branchId) {
          data.entityType = ENTITY_TYPE.SCHOOL;
          data.entityId = new mongoose.Types.ObjectId(req.branchId);
        } else if (req.collegeId) {
          data.entityType = ENTITY_TYPE.COLLEGE;
          data.entityId = new mongoose.Types.ObjectId(req.collegeId);
        } else {
          data.entityId = new mongoose.Types.ObjectId();
          data.entityType = ENTITY_TYPE.COLLEGE;
        }
      } else {
        if (data.entityId) {
          data.entityId = new mongoose.Types.ObjectId(data.entityId);
        } else {
          data.entityId = new mongoose.Types.ObjectId();
        }
        if (!data.entityType) {
          data.entityType = ENTITY_TYPE.COLLEGE;
        }
      }

      if (req.collegeId) {
        data.collegeId = new mongoose.Types.ObjectId(req.collegeId);
      }
      if (req.user.collegeKey) {
        data.collegeKey = req.user.collegeKey;
      }

      const admission = await admissionDao.create(data);

      return res.status(201).json({
        success: true,
        message: "Admission application submitted successfully",
        data: admission,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async getAllAdmissions(req: Request, res: Response, next: NextFunction) {
    try {
      const filter: any = {};

      if (req.user.role !== Role.CENTRAL_ADMIN) {
        if (req.branchId) {
          filter.entityId = req.branchId;
          filter.entityType = ENTITY_TYPE.SCHOOL;
        } else {
          filter.entityId = req.collegeId;
          filter.entityType = ENTITY_TYPE.COLLEGE;
        }
      } else {
        const queryEntityId = req.query.entityId || req.headers["x-college-id"] || req.headers["x-branch-id"];
        const queryEntityType = req.query.entityType;
        if (queryEntityId) {
          filter.entityId = queryEntityId;
        }
        if (queryEntityType) {
          filter.entityType = queryEntityType;
        }
      }

      // Filter options
      if (req.query.status) {
        filter.admissionStatus = req.query.status;
      }
      if (req.query.type) {
        filter.admissionType = req.query.type;
      }
      if (req.query.academicYear) {
        filter.academicYear = req.query.academicYear;
      }
      if (req.query.search) {
        const searchRegex = new RegExp(String(req.query.search), "i");
        filter.$or = [
          { studentName: searchRegex },
          { applicationNo: searchRegex },
        ];
      }

      const admissions = await admissionDao.find(filter, [
        { path: "createdBy", select: "username email" },
        { path: "reviewedBy", select: "username email" },
        { path: "enrolledStudentId" },
      ]);

      return res.status(200).json({
        success: true,
        results: admissions.length,
        data: admissions,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async getAdmission(req: Request, res: Response, next: NextFunction) {
    try {
      const admission = await admissionDao.findByIdPopulated(req.params.id, [
        { path: "createdBy", select: "username email" },
        { path: "reviewedBy", select: "username email" },
        { path: "enrolledStudentId" },
      ]);

      if (!admission) {
        return res.status(404).json({ success: false, message: "Admission application not found" });
      }

      // Tenant verification
      if (req.user.role !== Role.CENTRAL_ADMIN) {
        const userEntityId = req.branchId || req.collegeId;
        if (admission.entityId.toString() !== userEntityId) {
          return res.status(403).json({ success: false, message: "Access denied" });
        }
      }

      return res.status(200).json({ success: true, data: admission });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async updateAdmission(req: Request, res: Response, next: NextFunction) {
    try {
      const admission = await admissionDao.findById(req.params.id);
      if (!admission) {
        return res.status(404).json({ success: false, message: "Admission application not found" });
      }

  
      if (req.user.role !== Role.CENTRAL_ADMIN) {
        const userEntityId = req.branchId || req.collegeId;
        if (admission.entityId.toString() !== userEntityId) {
          return res.status(403).json({ success: false, message: "Access denied" });
        }
      }

     
      delete req.body.admissionStatus;
      delete req.body.entityType;
      delete req.body.entityId;
      delete req.body.applicationNo;

      const updated = await admissionDao.updateById(req.params.id, req.body);

      return res.status(200).json({
        success: true,
        message: "Admission application updated successfully",
        data: updated,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async reviewAdmission(req: Request, res: Response, next: NextFunction) {
    try {
      const admission = await admissionDao.findById(req.params.id);
      if (!admission) {
        return res.status(404).json({ success: false, message: "Admission application not found" });
      }

      // Tenant verification
      if (req.user.role !== Role.CENTRAL_ADMIN) {
        const userEntityId = req.branchId || req.collegeId;
        if (admission.entityId.toString() !== userEntityId) {
          return res.status(403).json({ success: false, message: "Access denied" });
        }
      }

      const reviewFields = { ...req.body };
      reviewFields.reviewedBy = req.user.id;
      reviewFields.reviewedAt = new Date();

      // Resolve College ID context
      let collegeId = req.collegeId || "";
      if (!collegeId) {
        if (admission.entityType === ENTITY_TYPE.SCHOOL) {
          const branch = await Branch.findById(admission.entityId);
          if (branch) {
            collegeId = branch.collegeId.toString();
          }
        } else {
          collegeId = admission.entityId.toString();
        }
      }

      // If transition to ENROLLED, register the student
      if (reviewFields.admissionStatus === ADMISSION_STATUS.ENROLLED) {
        if (admission.enrolledStudentId) {
          return res.status(400).json({
            success: false,
            message: "Student is already enrolled from this application.",
          });
        }

        const rollNo = reviewFields.assignedRollNumber || admission.assignedRollNumber;
        const section = reviewFields.assignedSection || admission.assignedSection;
        const courseId = reviewFields.assignedCourse || admission.assignedCourse;
        const semester = reviewFields.assignedSemester || admission.assignedSemester;

        if (!rollNo || !section || !courseId || !semester) {
          return res.status(400).json({
            success: false,
            message: "Enrollment requires assignedRollNumber, assignedSection, assignedCourse, and assignedSemester.",
          });
        }

        // Verify Course exists
        const course = await courseDao.findOne({ _id: courseId, entityId: collegeId });
        if (!course) {
          return res.status(400).json({
            success: false,
            message: "Assigned course not found in this college.",
          });
        }


        const subjects = await subjectDao.find({
          course: courseId,
          college: collegeId,
          semester,
        });

        if (!subjects || subjects.length === 0) {
          return res.status(400).json({
            success: false,
            message: `No subjects configured for course ${course.courseName} and semester ${semester}.`,
          });
        }

        // Check if student registration number already exists
        const existingStudent = await studentDao.findOne({
          registrationNumber: rollNo,
          college: collegeId,
        });
        if (existingStudent) {
          return res.status(409).json({
            success: false,
            message: "A student with this roll/registration number already exists.",
          });
        }

        // Check or generate student user email
        let studentEmail = admission.parentGuardian.email;
        if (!studentEmail) {
          studentEmail = `student.${admission.applicationNo.toLowerCase()}@schooldairies.edu`;
        }

        let existingUser = await userDao.findByEmail(studentEmail);
        if (existingUser) {
          studentEmail = `student.${Date.now()}.${admission.applicationNo.toLowerCase()}@schooldairies.edu`;
        }

        // Create User Account
        const defaultPassword = process.env.DEFAULT_PASSWORD || "schooldairies@2026";
        const hashedPassword = await bcrypt.hash(defaultPassword, 12);

        const studentUser = await userDao.createUser({
          username: admission.studentName,
          email: studentEmail.toLowerCase(),
          password: hashedPassword,
          contactNumber: admission.parentGuardian.contactNo,
          role: Role.STUDENT,
          active: true,
        });

        // Create Student Profile
        try {
          const isSchool = admission.entityType === ENTITY_TYPE.SCHOOL;
          const studentProfile = await studentDao.create({
            schoolId: isSchool ? admission.entityId : undefined,
            schoolKey: isSchool ? (admission.collegeKey || undefined) : undefined,
            collegeId: isSchool ? undefined : admission.entityId,
            collegeKey: isSchool ? undefined : admission.collegeKey,
            admissionId: admission._id,
            createdBy: admission.createdBy,
            userId: studentUser._id,
            user: studentUser._id, // legacy link
            college: isSchool ? undefined : admission.entityId, // legacy link

            studentCode: `STU-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
            rollNumber: rollNo,
            name: admission.studentName,
            dob: admission.dob,
            gender: admission.gender,
            bloodGroup: admission.bloodGroup || undefined,
            nationality: admission.nationality,
            religion: admission.religion || undefined,
            category: admission.category,
            aadharNo: admission.aadharNo || undefined,
            photo: admission.photo || undefined,
            email: studentEmail.toLowerCase(),
            contactNo: admission.parentGuardian.contactNo,
            address: admission.address,
            city: admission.city,
            state: admission.state,
            country: admission.country,
            pincode: admission.pincode,
            parentGuardian: {
              fatherName: admission.parentGuardian.fatherName,
              motherName: admission.parentGuardian.motherName,
              guardianName: admission.parentGuardian.guardianName || undefined,
              guardianRelation: admission.parentGuardian.guardianRelation || undefined,
              contactNo: admission.parentGuardian.contactNo,
              alternateContactNo: admission.parentGuardian.alternateContactNo || undefined,
              email: admission.parentGuardian.email || undefined,
              occupation: admission.parentGuardian.occupation || undefined,
              annualIncome: admission.parentGuardian.annualIncome !== undefined ? Number(admission.parentGuardian.annualIncome) : undefined,
            },
            course: courseId,
            section: section,
            currentSemester: Number(semester),
            academicYear: admission.academicYear,
            admissionDate: new Date(),
            remarks: admission.remarks || undefined,
            status: STUDENT_STATUS.ACTIVE,
          });

          // Auto-create parent account
          await createParentAccountForStudent(studentProfile);

          // Link enrolled details to admission
          reviewFields.enrolledStudentId = studentProfile._id;
          reviewFields.enrolledAt = new Date();
          reviewFields.paymentStatus = PAYMENT_STATUS.PAID;
        } catch (studentErr: any) {
          // Rollback user creation on profile error
          await userDao.deleteById(studentUser._id);
          throw studentErr;
        }
      }

      const updated = await admissionDao.updateById(req.params.id, reviewFields);

      return res.status(200).json({
        success: true,
        message: "Admission application reviewed successfully",
        data: updated,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async deleteAdmission(req: Request, res: Response, next: NextFunction) {
    try {
      const admission = await admissionDao.findById(req.params.id);
      if (!admission) {
        return res.status(404).json({ success: false, message: "Admission application not found" });
      }

      // Tenant verification
      if (req.user.role !== Role.CENTRAL_ADMIN) {
        const userEntityId = req.branchId || req.collegeId;
        if (admission.entityId.toString() !== userEntityId) {
          return res.status(403).json({ success: false, message: "Access denied" });
        }
      }

      await admissionDao.deleteById(req.params.id);

      return res.status(204).json({ success: true, data: null });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }
}

export default new AdmissionServices();
