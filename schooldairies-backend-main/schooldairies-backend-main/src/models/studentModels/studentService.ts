import { Request, Response, NextFunction } from "express";
import bcrypt from "bcrypt";
import fs from "fs";
import ExcelJS from "exceljs";
import {
  Role,
  GENDER,
  CATEGORY,
  BLOOD_GROUP,
  HOSTEL_STATUS,
  FEE_PAYMENT_STATUS,
} from "../../../lib/enums";
import { uploadToCloudinary } from "../../middlewares/uploadMiddleware";
import userDao from "../../dao/userDao";
import studentDao from "../../dao/studentDao";
import courseDao from "../../dao/courseDao";
import subjectDao from "../../dao/subjectDao";
import { checkSubscriptionLimit } from "../../utils/subscriptionHelper";
import { logAuditEvent } from "../../utils/auditLogger";
import { createParentAccountForStudent } from "../../utils/parentHelper";

const EXPECTED_HEADERS = [
  "studentCode",
  "rollNumber",
  "name",
  "email",
  "dob",
  "gender",
  "bloodGroup",
  "nationality",
  "religion",
  "category",
  "aadharNo",
  "contactNo",
  "address",
  "city",
  "state",
  "country",
  "pincode",
  "fatherName",
  "motherName",
  "parentContactNo",
  "parentEmail",
  "courseName",
  "branchName",
  "className",
  "section",
  "currentSemester",
  "academicYear",
  "hostelStatus",
  "admissionDate",
  "remarks",
];

function areHeadersValid(
  actualHeaders: string[],
  expectedHeaders: string[],
): boolean {
  if (actualHeaders.length !== expectedHeaders.length) {
    return false;
  }
  for (let i = 0; i < expectedHeaders.length; i++) {
    if (
      actualHeaders[i].trim().toLowerCase() !==
      expectedHeaders[i].trim().toLowerCase()
    ) {
      return false;
    }
  }
  return true;
}

class StudentService {
  async createStudent(req: Request, res: Response, next: NextFunction) {
    let profilePhotoLocalPath = null;
    let newUser: any = null;

    try {
      const {
        username,
        email,
        studentCode,
        rollNumber,
        name,
        dob,
        gender,
        bloodGroup,
        nationality,
        religion,
        category,
        aadharNo,
        contactNo,
        address,
        city,
        state,
        country,
        pincode,
        parentGuardian,
        course,
        className,
        section,
        currentSemester,
        academicYear,
        hostelStatus,
        hostelRoomNo,
        transportOpted,
        transportRoute,
        admissionDate,
        remarks,
      } = req.body;

      const collegeId = req.collegeId;
      const branchId = req.branchId;

      if (!collegeId && !branchId) {
        return res
          .status(400)
          .json({
            success: false,
            message: "Either college ID or branch ID is required.",
          });
      }

      if (collegeId) {
        const limitCheck = await checkSubscriptionLimit(collegeId, "student");
        if (!limitCheck.allowed) {
          return res
            .status(403)
            .json({ success: false, message: limitCheck.message });
        }
      }

      const requiredFields = [
        { key: "username", label: "Username" },
        { key: "email", label: "Email" },
        { key: "studentCode", label: "Student Code" },
        { key: "rollNumber", label: "Roll Number" },
        { key: "name", label: "Name" },
        { key: "dob", label: "Date of Birth" },
        { key: "gender", label: "Gender" },
        { key: "nationality", label: "Nationality" },
        { key: "category", label: "Category" },
        { key: "address", label: "Address" },
        { key: "city", label: "City" },
        { key: "state", label: "State" },
        { key: "country", label: "Country" },
        { key: "pincode", label: "Pincode" },
        { key: "academicYear", label: "Academic Year" },
        { key: "admissionDate", label: "Admission Date" },
        { key: "course", label: "Course ID" },
        { key: "parentGuardian", label: "Parent/Guardian information" },
      ];

      for (const field of requiredFields) {
        const val = req.body[field.key];
        if (
          val === undefined ||
          val === null ||
          (typeof val === "string" && val.trim() === "")
        ) {
          return res
            .status(400)
            .json({ success: false, message: `${field.label} is required.` });
        }
      }

      const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
      if (!emailRegex.test(email)) {
        return res
          .status(400)
          .json({
            success: false,
            message: "Please provide a valid email address.",
          });
      }

      let parsedParentGuardian = parentGuardian;
      if (typeof parentGuardian === "string") {
        try {
          parsedParentGuardian = JSON.parse(parentGuardian);
        } catch (err) {
          return res
            .status(400)
            .json({
              success: false,
              message: "Invalid JSON format for parentGuardian.",
            });
        }
      }

      if (!parsedParentGuardian || typeof parsedParentGuardian !== "object") {
        return res
          .status(400)
          .json({
            success: false,
            message: "Parent/Guardian information must be a valid object.",
          });
      }

      const pgRequired = [
        { key: "fatherName", label: "Father Name" },
        { key: "motherName", label: "Mother Name" },
        { key: "contactNo", label: "Parent Contact Number" },
      ];

      for (const pgField of pgRequired) {
        const val = parsedParentGuardian[pgField.key];
        if (
          val === undefined ||
          val === null ||
          (typeof val === "string" && val.trim() === "")
        ) {
          return res
            .status(400)
            .json({
              success: false,
              message: `Parent/Guardian ${pgField.label} is required.`,
            });
        }
      }

      if (!Object.values(GENDER).includes(gender)) {
        return res
          .status(400)
          .json({
            success: false,
            message: `Gender must be one of: ${Object.values(GENDER).join(", ")}`,
          });
      }

      if (!Object.values(CATEGORY).includes(category)) {
        return res
          .status(400)
          .json({
            success: false,
            message: `Category must be one of: ${Object.values(CATEGORY).join(", ")}`,
          });
      }

      if (bloodGroup && !Object.values(BLOOD_GROUP).includes(bloodGroup)) {
        return res
          .status(400)
          .json({
            success: false,
            message: `Blood Group must be one of: ${Object.values(BLOOD_GROUP).join(", ")}`,
          });
      }

      if (
        hostelStatus &&
        !Object.values(HOSTEL_STATUS).includes(hostelStatus)
      ) {
        return res
          .status(400)
          .json({
            success: false,
            message: `Hostel Status must be one of: ${Object.values(HOSTEL_STATUS).join(", ")}`,
          });
      }

      const courseQuery: any = { _id: course };
      if (branchId) {
        courseQuery.schoolId = branchId;
      } else {
        courseQuery.collegeId = collegeId;
      }

      const existingCourse = await courseDao.findOne(courseQuery);

      if (!existingCourse) {
        return res.status(400).json({
          success: false,
          message: "The specified course does not exist for this institution.",
        });
      }

      const existingUser = await userDao.findByEmail(email);
      if (existingUser) {
        return res
          .status(409)
          .json({
            success: false,
            message: "User with this email already exists.",
          });
      }

      const queryFilter: any = {};
      if (branchId) {
        queryFilter.schoolId = branchId;
        if (req.user?.schoolKey) {
          queryFilter.schoolKey = req.user.schoolKey;
        }
      } else {
        queryFilter.collegeId = collegeId;
        if (req.user?.collegeKey) {
          queryFilter.collegeKey = req.user.collegeKey;
        }
      }

      const existingStudent = await studentDao.findOne({
        $or: [
          { rollNumber, ...queryFilter },
          { studentCode, ...queryFilter },
        ],
      });

      if (existingStudent) {
        return res.status(409).json({
          success: false,
          message:
            "Student with this roll number or student code already exists in this institution.",
        });
      }

      const feePayments: any[] = [];
      const semesterWiseFeeNames = new Set<string>();

      if (
        existingCourse.semesterWiseFee &&
        existingCourse.semesterWiseFee.length > 0
      ) {
        existingCourse.semesterWiseFee.forEach((sem: any) => {
          if (sem.feeComponents && sem.feeComponents.length > 0) {
            sem.feeComponents.forEach((fee: any) => {
              feePayments.push({
                feeComponentName: fee.name,
                amount: fee.amount,
                frequency: fee.frequency,
                semester: sem.semester,
                amountPaid: 0,
                balance: fee.amount,
                paymentStatus: FEE_PAYMENT_STATUS.PENDING,
              });
              semesterWiseFeeNames.add(fee.name);
            });
          }
        });
      }

      if (
        existingCourse.feeComponents &&
        existingCourse.feeComponents.length > 0
      ) {
        existingCourse.feeComponents.forEach((fee: any) => {
          if (semesterWiseFeeNames.has(fee.name)) return;
          if (
            fee.name === "Hostel Fee" &&
            hostelStatus !== HOSTEL_STATUS.HOSTELLER
          )
            return;

          feePayments.push({
            feeComponentName: fee.name,
            amount: fee.amount,
            frequency: fee.frequency,
            semester: fee.semester || undefined,
            amountPaid: 0,
            balance: fee.amount,
            paymentStatus: FEE_PAYMENT_STATUS.PENDING,
          });
        });
      }

      let photo = null;
      if (req.file) {
        profilePhotoLocalPath = req.file.path;
        try {
          photo = await uploadToCloudinary(profilePhotoLocalPath);
        } catch (uploadError: any) {
          return res.status(500).json({
            success: false,
            message: `Profile picture upload failed: ${uploadError.message}`,
          });
        }
      }

      const defaultPassword = process.env.DEFAULT_PASSWORD || "schooldairies@2026";
      const hashedPassword = await bcrypt.hash(defaultPassword, 12);

      newUser = await userDao.createUser({
        username,
        email: email.toLowerCase(),
        password: hashedPassword,
        contactNumber: contactNo,
        role: Role.STUDENT,
        profilePhoto: photo || undefined,
        active: true,
      });

      const student = await studentDao.create({
        schoolId: branchId ? branchId : undefined,
        schoolKey: branchId ? req.user?.schoolKey || undefined : undefined,
        collegeId: collegeId ? collegeId : undefined,
        collegeKey: collegeId ? req.user?.collegeKey || undefined : undefined,
        createdBy: req.user.id,
        userId: newUser._id,
        user: newUser._id,
        college: collegeId ? collegeId : undefined,

        studentCode,
        rollNumber,
        name,
        dob,
        gender,
        bloodGroup,
        nationality,
        religion,
        category,
        aadharNo,
        photo: photo || undefined,
        email: email.toLowerCase(),
        contactNo,
        address,
        city,
        state,
        country,
        pincode,
        parentGuardian: parsedParentGuardian,
        course: course || undefined,
        className,
        section,
        currentSemester,
        academicYear,
        hostelStatus,
        hostelRoomNo,
        transportOpted,
        transportRoute,
        admissionDate,
        remarks,
        feePayments,
      });

      // Auto-create parent account
      await createParentAccountForStudent(student);

      // Log audit event
      await logAuditEvent(req, {
        action: "STUDENT_CREATED",
        details: `Created student user: ${student.name} (${student.studentCode})`,
        newData: student,
      });

      return res.status(201).json({
        success: true,
        message: "Student created successfully",
        data: student,
      });
    } catch (err: any) {
      console.error("Error creating student:", err);
      if (newUser && newUser._id) {
        await userDao.deleteById(newUser._id);
      }
      return res.status(500).json({
        success: false,
        message: `Error creating student: ${err.message}`,
      });
    }
  }

  async getAllStudents(req: Request, res: Response, next: NextFunction) {
    try {
      let filter: any = {};
      const collegeId = req.collegeId;
      const branchId = req.branchId;

      if (req.user.role !== Role.CENTRAL_ADMIN) {
        if (branchId) {
          filter.schoolId = branchId;
        } else if (collegeId) {
          filter.collegeId = collegeId;
        } else {
          return res
            .status(403)
            .json({
              success: false,
              message: "Access denied. No associated college found.",
            });
        }
        if (req.user.collegeKey) {
          filter.collegeKey = req.user.collegeKey;
        }
      } else {
        // Central Admin can search all or filter by query parameters
        const queryCollegeId = req.query.collegeId;
        const querySchoolId = req.query.schoolId;
        if (queryCollegeId) {
          filter.collegeId = queryCollegeId;
        } else if (querySchoolId) {
          filter.schoolId = querySchoolId;
        }
      }

      const {
        search,
        department,
        course,
        semester,
        section,
        status,
        academicYear,
        sortBy = "createdAt",
        sortOrder = "desc",
      } = req.query as Record<string, string>;
      const page = Math.max(1, Number(req.query.page) || 1);
      const limit = Math.min(1000, Math.max(1, Number(req.query.limit) || 100));

      if (search) {
        const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        filter.$or = [
          "name",
          "email",
          "studentCode",
          "rollNumber",
          "contactNo",
        ].map((field) => ({
          [field]: { $regex: escaped, $options: "i" },
        }));
      }
      if (course) filter.course = course;
      if (semester) filter.currentSemester = Number(semester);
      if (section) filter.section = section;
      if (status) filter.status = status;
      if (academicYear) filter.academicYear = academicYear;

      if (department) {
        const tenantCourseFilter: any = {
          department: {
            $regex: `^${department.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
            $options: "i",
          },
        };
        if (branchId) tenantCourseFilter.schoolId = branchId;
        else if (collegeId) tenantCourseFilter.collegeId = collegeId;
        const courses = await courseDao.find(tenantCourseFilter);
        filter.course = { $in: courses.map((item: any) => item._id) };
      }

      const allowedSortFields = new Set([
        "name",
        "studentCode",
        "rollNumber",
        "currentSemester",
        "admissionDate",
        "status",
        "createdAt",
      ]);
      const safeSortBy = allowedSortFields.has(sortBy) ? sortBy : "createdAt";
      const { data: students, total } = await studentDao.findPaginated(
        filter,
        { page, limit, sort: { [safeSortBy]: sortOrder === "asc" ? 1 : -1 } },
        [{ path: "user", select: "-password" }, "course"],
      );

      return res.status(200).json({
        success: true,
        results: students.length,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
          hasNextPage: page * limit < total,
          hasPreviousPage: page > 1,
        },
        data: students,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async getStudent(req: Request, res: Response, next: NextFunction) {
    try {
      const student = await studentDao.findByIdPopulated(req.params.id, [
        { path: "user", select: "-password" },
        // "collegeId",
        // "schoolId",
        "course",
      ]);
      if (!student) {
        return res
          .status(404)
          .json({ success: false, message: "Student not found" });
      }

      if (req.user.role !== Role.CENTRAL_ADMIN) {
        const userEntityId = req.branchId || req.collegeId;
        const studentEntityId =
          student.schoolId?.toString() || student.collegeId?.toString();
        if (studentEntityId !== userEntityId) {
          return res
            .status(403)
            .json({ success: false, message: "Access denied" });
        }
        if (req.user.collegeKey && student.collegeKey !== req.user.collegeKey) {
          return res
            .status(403)
            .json({
              success: false,
              message: "Access denied: Code key mismatch",
            });
        }
      }

      return res.status(200).json({ success: true, data: student });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async updateStudent(req: Request, res: Response, next: NextFunction) {
    let profilePhotoLocalPath = null;
    try {
      const student = await studentDao.findById(req.params.id);
      if (!student) {
        return res
          .status(404)
          .json({ success: false, message: "Student not found" });
      }

      // Tenant check
      if (req.user.role !== Role.CENTRAL_ADMIN) {
        const userEntityId = req.branchId || req.collegeId;
        const studentEntityId =
          student.schoolId?.toString() || student.collegeId?.toString();
        if (studentEntityId !== userEntityId) {
          return res
            .status(403)
            .json({ success: false, message: "Access denied" });
        }
        if (req.user.collegeKey && student.collegeKey !== req.user.collegeKey) {
          return res
            .status(403)
            .json({
              success: false,
              message: "Access denied: Code key mismatch",
            });
        }
      }

      const { username, email, contactNo } = req.body;

      // Handle user account updates
      let userUpdate: any = {};
      if (username) userUpdate.username = username;
      if (email) userUpdate.email = email.toLowerCase();
      if (contactNo) userUpdate.contactNumber = contactNo;

      if (req.file) {
        profilePhotoLocalPath = req.file.path;
        try {
          userUpdate.profilePhoto = await uploadToCloudinary(
            profilePhotoLocalPath,
          );
        } catch (uploadError: any) {
          return res.status(500).json({
            success: false,
            message: `Profile picture upload failed: ${uploadError.message}`,
          });
        }
      }

      const studentUserId = student.userId || student.user;
      if (studentUserId && Object.keys(userUpdate).length > 0) {
        await userDao.updateById(studentUserId, userUpdate);
      }

      // Update student profile
      if (
        req.body.parentGuardian &&
        typeof req.body.parentGuardian === "string"
      ) {
        try {
          req.body.parentGuardian = JSON.parse(req.body.parentGuardian);
        } catch (err) {}
      }
      const studentUpdate: any = {};
      const fields = [
        "studentCode",
        "rollNumber",
        "name",
        "dob",
        "gender",
        "bloodGroup",
        "nationality",
        "religion",
        "category",
        "aadharNo",
        "email",
        "contactNo",
        "address",
        "city",
        "state",
        "country",
        "pincode",
        "parentGuardian",
        "course",
        "className",
        "section",
        "currentSemester",
        "academicYear",
        "hostelStatus",
        "hostelRoomNo",
        "transportOpted",
        "transportRoute",
        "admissionDate",
        "remarks",
        "status",
      ];

      fields.forEach((field) => {
        if (req.body[field] !== undefined) {
          studentUpdate[field] = req.body[field];
        }
      });

      if (userUpdate.profilePhoto) {
        studentUpdate.photo = userUpdate.profilePhoto;
      }

      if (Object.keys(studentUpdate).length > 0) {
        await studentDao.updateById(req.params.id, studentUpdate);
      }

      const finalStudent = await studentDao.findByIdPopulated(req.params.id, [
        { path: "user", select: "-password" },
      ]);

      return res.status(200).json({
        success: true,
        message: "Student updated successfully",
        data: finalStudent,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async deleteStudent(req: Request, res: Response, next: NextFunction) {
    try {
      const student = await studentDao.findById(req.params.id);
      if (!student) {
        return res
          .status(404)
          .json({ success: false, message: "Student not found" });
      }

      // Tenant check
      if (req.user.role !== Role.CENTRAL_ADMIN) {
        const userEntityId = req.branchId || req.collegeId;
        const studentEntityId =
          student.schoolId?.toString() || student.collegeId?.toString();
        if (studentEntityId !== userEntityId) {
          return res
            .status(403)
            .json({ success: false, message: "Access denied" });
        }
        if (req.user.collegeKey && student.collegeKey !== req.user.collegeKey) {
          return res
            .status(403)
            .json({
              success: false,
              message: "Access denied: Code key mismatch",
            });
        }
      }

      const studentUserId = student.userId || student.user;
      if (studentUserId) {
        await userDao.deleteById(studentUserId);
      }
      await studentDao.deleteById(req.params.id);

      return res.status(200).json({
        success: true,
        message: "Student deleted successfully",
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async updatePassword(req: Request, res: Response, next: NextFunction) {
    try {
      const { studentId, newPassword } = req.body;
      if (!studentId || !newPassword) {
        return res
          .status(400)
          .json({
            success: false,
            message: "Student ID and new password are required",
          });
      }

      const student = await studentDao.findById(studentId);
      if (!student) {
        return res
          .status(404)
          .json({ success: false, message: "Student profile not found" });
      }

      // Tenant check
      if (req.user.role !== Role.CENTRAL_ADMIN) {
        const userEntityId = req.branchId || req.collegeId;
        const studentEntityId =
          student.schoolId?.toString() || student.collegeId?.toString();
        if (studentEntityId !== userEntityId) {
          return res
            .status(403)
            .json({ success: false, message: "Access denied" });
        }
        if (req.user.collegeKey && student.collegeKey !== req.user.collegeKey) {
          return res
            .status(403)
            .json({
              success: false,
              message: "Access denied: Code key mismatch",
            });
        }
      }

      const studentUserId = student.userId || student.user;
      if (!studentUserId) {
        return res
          .status(400)
          .json({
            success: false,
            message: "Associated user not found on this profile",
          });
      }

      const hashedPassword = await bcrypt.hash(newPassword, 12);
      await userDao.updateById(studentUserId, {
        password: hashedPassword,
        firstLogin: false,
      });

      return res.status(200).json({
        success: true,
        message: "Password updated successfully",
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async changePassword(req: Request, res: Response, next: NextFunction) {
    try {
      const { oldPassword, newPassword } = req.body;
      const user = await userDao.findByIdWithPassword(req.user.id);

      if (!user) {
        return res
          .status(404)
          .json({ success: false, message: "User not found" });
      }

      const isMatch = await bcrypt.compare(oldPassword, user.password || "");
      if (!isMatch) {
        return res
          .status(403)
          .json({ success: false, message: "Incorrect old password" });
      }

      const hashedPassword = await bcrypt.hash(newPassword, 12);
      await userDao.updateById(req.user.id, {
        password: hashedPassword,
        firstLogin: false,
      });

      return res.status(200).json({
        success: true,
        message: "Password changed successfully",
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async bulkCreateStudents(req: Request, res: Response, next: NextFunction) {
    const filePath = req.file?.path;
    const collegeId = req.collegeId;
    const branchId = req.branchId;

    if (!filePath) {
      return res
        .status(400)
        .json({ success: false, message: "Uploaded Excel file is required." });
    }

    if (!collegeId && !branchId) {
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      return res
        .status(400)
        .json({
          success: false,
          message: "College ID or Branch ID not found in request.",
        });
    }

    try {
      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.readFile(filePath);
      const worksheet = workbook.worksheets[0];

      if (!worksheet) {
        throw new Error("Worksheet not found in the Excel file.");
      }

      const headerRow = worksheet.getRow(1).values as any[];
      const actualHeaders = headerRow
        .slice(1)
        .map((cell: any) => cell?.toString() || "");

      if (!areHeadersValid(actualHeaders, EXPECTED_HEADERS)) {
        throw new Error(
          `Invalid Excel headers format. Expected: ${EXPECTED_HEADERS.join(", ")}. Found: ${actualHeaders.join(", ")}`,
        );
      }

      const validationErrors: any[] = [];
      const studentsToCreate: any[] = [];
      const rowPromises: Promise<any>[] = [];

      worksheet.eachRow({ includeEmpty: false }, (row, rowNumber) => {
        if (rowNumber === 1) return;

        const cells = row.values as any[];
        if (cells.slice(1).every((val) => val === null || val === "")) {
          return;
        }

        rowPromises.push(
          (async () => {
            const rawEmail = row.getCell(4).value;
            let email = "";
            if (rawEmail) {
              if (typeof rawEmail === "object" && "hyperlink" in rawEmail) {
                email = (rawEmail.hyperlink as string)
                  .replace("mailto:", "")
                  .trim();
              } else {
                email = rawEmail.toString().trim();
              }
            }

            const rawParentEmail = row.getCell(21).value;
            let parentEmail = "";
            if (rawParentEmail) {
              if (
                typeof rawParentEmail === "object" &&
                "hyperlink" in rawParentEmail
              ) {
                parentEmail = (rawParentEmail.hyperlink as string)
                  .replace("mailto:", "")
                  .trim();
              } else {
                parentEmail = rawParentEmail.toString().trim();
              }
            }

            const rowData = {
              rowNumber,
              studentCode: row.getCell(1).value?.toString().trim(),
              rollNumber: row.getCell(2).value?.toString().trim(),
              name: row.getCell(3).value?.toString().trim(),
              email: email,
              dob: row.getCell(5).value,
              gender: row.getCell(6).value?.toString().trim(),
              bloodGroup: row.getCell(7).value?.toString().trim(),
              nationality: row.getCell(8).value?.toString().trim(),
              religion: row.getCell(9).value?.toString().trim(),
              category: row.getCell(10).value?.toString().trim(),
              aadharNo: row.getCell(11).value?.toString().trim(),
              contactNo: row.getCell(12).value?.toString().trim(),
              address: row.getCell(13).value?.toString().trim(),
              city: row.getCell(14).value?.toString().trim(),
              state: row.getCell(15).value?.toString().trim(),
              country: row.getCell(16).value?.toString().trim(),
              pincode: row.getCell(17).value?.toString().trim(),
              fatherName: row.getCell(18).value?.toString().trim(),
              motherName: row.getCell(19).value?.toString().trim(),
              parentContactNo: row.getCell(20).value?.toString().trim(),
              parentEmail: parentEmail,
              courseName: row.getCell(22).value?.toString().trim(),
              branchName: row.getCell(23).value?.toString().trim(),
              className: row.getCell(24).value?.toString().trim(),
              section: row.getCell(25).value?.toString().trim(),
              currentSemester: row.getCell(26).value
                ? Number(row.getCell(26).value)
                : undefined,
              academicYear: row.getCell(27).value?.toString().trim(),
              hostelStatus: row.getCell(28).value?.toString().trim(),
              admissionDate: row.getCell(29).value,
              remarks: row.getCell(30).value?.toString().trim(),
              courseId: "",
              parentGuardian: {} as any,
            };

            const errors: string[] = [];
            if (!rowData.studentCode) errors.push("studentCode is missing.");
            if (!rowData.rollNumber) errors.push("rollNumber is missing.");
            if (!rowData.name) errors.push("name is missing.");
            if (!rowData.email) errors.push("email is missing or unparseable.");
            if (!rowData.dob) errors.push("dob is missing.");
            if (!rowData.gender) errors.push("gender is missing.");
            if (!rowData.nationality) errors.push("nationality is missing.");
            if (!rowData.category) errors.push("category is missing.");
            if (!rowData.address) errors.push("address is missing.");
            if (!rowData.city) errors.push("city is missing.");
            if (!rowData.state) errors.push("state is missing.");
            if (!rowData.country) errors.push("country is missing.");
            if (!rowData.pincode) errors.push("pincode is missing.");
            if (!rowData.academicYear) errors.push("academicYear is missing.");
            if (!rowData.fatherName) errors.push("fatherName is missing.");
            if (!rowData.motherName) errors.push("motherName is missing.");

            if (errors.length > 0) {
              return { rowNumber, errors, isValid: false };
            }

            rowData.parentGuardian = {
              fatherName: rowData.fatherName,
              motherName: rowData.motherName,
              contactNo:
                rowData.parentContactNo || rowData.contactNo || "0000000000",
              // Only set parent email if it is different from the student's own email
              email:
                rowData.parentEmail &&
                rowData.parentEmail.toLowerCase() !==
                  rowData.email?.toLowerCase()
                  ? rowData.parentEmail
                  : undefined,
            };

            try {
              // Find matching Course for College if applicable
              if (collegeId && rowData.courseName) {
                const course = await courseDao.findOne({
                  courseName: rowData.courseName,
                  department: rowData.branchName,
                  entityId: collegeId,
                });

                if (!course) {
                  return {
                    rowNumber,
                    errors: [
                      `Course with name '${rowData.courseName}' and branch '${rowData.branchName}' not found.`,
                    ],
                    isValid: false,
                  };
                }
                rowData.courseId = course._id.toString();
              }

              // Check existing user/student
              const existingUser = await userDao.findByEmail(rowData.email);
              if (existingUser) {
                return {
                  rowNumber,
                  errors: [
                    `User with email '${rowData.email}' already exists.`,
                  ],
                  isValid: false,
                };
              }

              const queryFilter: any = {};
              if (branchId) {
                queryFilter.schoolId = branchId;
              } else {
                queryFilter.collegeId = collegeId;
              }

              const existingStudent = await studentDao.findOne({
                $or: [
                  { rollNumber: rowData.rollNumber, ...queryFilter },
                  { studentCode: rowData.studentCode, ...queryFilter },
                ],
              });

              if (existingStudent) {
                return {
                  rowNumber,
                  errors: [
                    `Student with Roll Number '${rowData.rollNumber}' or Student Code '${rowData.studentCode}' already exists in this institution.`,
                  ],
                  isValid: false,
                };
              }

              return { rowNumber, data: rowData, isValid: true };
            } catch (err: any) {
              return {
                rowNumber,
                errors: [`Database error: ${err.message}`],
                isValid: false,
              };
            }
          })(),
        );
      });

      const results = await Promise.all(rowPromises);
      results.forEach((resVal) => {
        if (resVal.isValid) {
          studentsToCreate.push(resVal.data);
        } else {
          validationErrors.push({
            row: resVal.rowNumber,
            errors: resVal.errors,
          });
        }
      });

      if (studentsToCreate.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Excel contains no valid student rows.",
          errors: validationErrors,
        });
      }

      // Bulk create users first
      const usersBulk = await Promise.all(
        studentsToCreate.map(async (student) => ({
          username: student.name.toLowerCase().replace(/\s+/g, ""),
          email: student.email.toLowerCase(),
          password: await bcrypt.hash(
            `${student.name.replace(/\s+/g, "")}${student.rollNumber}`,
            10,
          ),
          contactNumber: student.contactNo,
          role: Role.STUDENT,
          active: true,
        })),
      );

      const { User } = require("../../../lib/models");
      let insertedUsers: any[] = [];
      try {
        insertedUsers = (await User.insertMany(usersBulk, {
          ordered: false,
        })) as any[];
      } catch (err: any) {
        insertedUsers = err.insertedDocs || [];
      }

      const emails = usersBulk.map((u) => u.email);
      const dbUsers = await User.find({ email: { $in: emails } }).lean();
      const userMap = new Map();
      dbUsers.forEach((u: any) => userMap.set(u.email, u._id.toString()));

      // Get all unique course IDs referenced in valid students
      const courseIds = [
        ...new Set(studentsToCreate.map((s) => s.courseId).filter(Boolean)),
      ];
      const courses = await courseDao.find({ _id: { $in: courseIds } });
      const courseMap = new Map();
      courses.forEach((c: any) => courseMap.set(c._id.toString(), c));

      // Bulk create students
      const studentsBulk = studentsToCreate
        .filter((s) => userMap.has(s.email))
        .map((s) => {
          const courseDoc = s.courseId ? courseMap.get(s.courseId) : null;
          const feePayments: any[] = [];
          if (courseDoc) {
            if (courseDoc.feeComponents && courseDoc.feeComponents.length > 0) {
              courseDoc.feeComponents.forEach((fee: any) => {
                feePayments.push({
                  feeComponentName: fee.name,
                  amount: fee.amount,
                  frequency: fee.frequency,
                  semester: fee.semester || undefined,
                  amountPaid: 0,
                  balance: fee.amount,
                  paymentStatus: FEE_PAYMENT_STATUS.PENDING,
                });
              });
            }
            if (
              courseDoc.semesterWiseFee &&
              courseDoc.semesterWiseFee.length > 0
            ) {
              courseDoc.semesterWiseFee.forEach((sem: any) => {
                if (sem.feeComponents && sem.feeComponents.length > 0) {
                  sem.feeComponents.forEach((fee: any) => {
                    feePayments.push({
                      feeComponentName: fee.name,
                      amount: fee.amount,
                      frequency: fee.frequency,
                      semester: sem.semester,
                      amountPaid: 0,
                      balance: fee.amount,
                      paymentStatus: FEE_PAYMENT_STATUS.PENDING,
                    });
                  });
                }
              });
            }
          }

          return {
            schoolId: branchId ? branchId : undefined,
            schoolKey: branchId ? req.user?.schoolKey || undefined : undefined,
            collegeId: collegeId ? collegeId : undefined,
            collegeKey: collegeId
              ? req.user?.collegeKey || undefined
              : undefined,
            createdBy: req.user.id,
            userId: userMap.get(s.email),
            user: userMap.get(s.email), // legacy link
            college: collegeId ? collegeId : undefined, // legacy link

            studentCode: s.studentCode,
            rollNumber: s.rollNumber,
            name: s.name,
            dob: s.dob ? new Date(s.dob) : undefined,
            gender: s.gender,
            bloodGroup: s.bloodGroup,
            nationality: s.nationality,
            religion: s.religion,
            category: s.category,
            aadharNo: s.aadharNo,
            email: s.email.toLowerCase(),
            contactNo: s.contactNo,
            address: s.address,
            city: s.city,
            state: s.state,
            country: s.country,
            pincode: s.pincode,
            parentGuardian: s.parentGuardian,
            course: s.courseId || undefined,
            className: s.className,
            section: s.section,
            currentSemester: s.currentSemester,
            academicYear: s.academicYear,
            hostelStatus: s.hostelStatus,
            admissionDate: s.admissionDate
              ? new Date(s.admissionDate)
              : new Date(),
            remarks: s.remarks,
            feePayments,
          };
        });

      let insertedStudents: any[] = [];
      if (studentsBulk.length > 0) {
        try {
          insertedStudents = (await studentDao.insertMany(
            studentsBulk,
          )) as any[];
        } catch (err: any) {
          insertedStudents = err.insertedDocs || [];
        }
      }

      // Auto-create parent accounts for bulk imported students
      for (const student of insertedStudents) {
        await createParentAccountForStudent(student);
      }

      const totalSuccess = insertedStudents.length;
      return res.status(201).json({
        success: true,
        message: `Successfully imported ${totalSuccess} student(s).`,
        createdCount: totalSuccess,
        errors: validationErrors,
      });
    } catch (err: any) {
      console.error("Bulk upload error:", err);
      return res.status(500).json({ success: false, message: err.message });
    } finally {
      if (filePath && fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
  }
}

export default new StudentService();
