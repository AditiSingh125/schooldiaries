import { Request, Response, NextFunction } from "express";
import bcrypt from "bcrypt";
import fs from "fs";
import ExcelJS from "exceljs";
import { Role, GENDER, FACULTY_DESIGNATION, EMPLOYMENT_TYPE, FACULTY_STATUS } from "../../../lib/enums";
import { uploadToCloudinary } from "../../middlewares/uploadMiddleware";
import userDao from "../../dao/userDao";
import facultyDao from "../../dao/facultyDao";
import { checkSubscriptionLimit } from "../../utils/subscriptionHelper";
import { logAuditEvent } from "../../utils/auditLogger";

import { Course, Subject } from "../../../lib/models";

const EXPECTED_HEADERS = [
  "employeeCode",
  "name",
  "email",
  "contactNo",
  "gender",
  "dob",
  "nationality",
  "address",
  "city",
  "state",
  "country",
  "pincode",
  "designation",
  "employmentType",
  "dateOfJoining",
  "department",
  "bloodGroup",
];

function areHeadersValid(actualHeaders: string[], expectedHeaders: string[]): boolean {
  if (actualHeaders.length !== expectedHeaders.length) {
    return false;
  }
  for (let i = 0; i < expectedHeaders.length; i++) {
    if (actualHeaders[i].trim().toLowerCase() !== expectedHeaders[i].trim().toLowerCase()) {
      return false;
    }
  }
  return true;
}

const parseJSONField = (field: any) => {
  if (typeof field === "string") {
    try {
      return JSON.parse(field);
    } catch (e) {
      return null;
    }
  }
  return field;
};

async function resolveAssignedSubjects(rawSubjects: any[], collegeId?: any): Promise<any[]> {
  if (!Array.isArray(rawSubjects)) return [];

  let courses: any[] = [];
  let subjects: any[] = [];
  try {
    courses = collegeId ? await Course.find({ collegeId }).lean() : await Course.find().lean();
    subjects = collegeId ? await Subject.find({ college: collegeId }).lean() : await Subject.find().lean();
  } catch (e) { }

  const cleaned: any[] = [];
  for (const item of rawSubjects) {
    if (!item || typeof item !== "object") continue;

    let courseId = item.course;
    let courseName = item.courseName;
    let subjectCode = item.subjectCode;
    let subjectName = item.subjectName;

    // Resolve course
    if (courseId || courseName) {
      const matchedCourse = courses.find((c: any) =>
        (courseId && c._id?.toString() === courseId?.toString()) ||
        (courseName && c.courseName?.toLowerCase() === courseName?.toLowerCase())
      );
      if (matchedCourse) {
        courseId = matchedCourse._id;
        courseName = matchedCourse.courseName;
      }
    }

    // Resolve subject
    if (subjectCode || subjectName) {
      const matchedSubject = subjects.find((s: any) =>
        (subjectCode && s.subjectCode?.toLowerCase() === subjectCode?.toLowerCase()) ||
        (subjectName && s.subjectName?.toLowerCase() === subjectName?.toLowerCase())
      );
      if (matchedSubject) {
        subjectCode = matchedSubject.subjectCode;
        subjectName = matchedSubject.subjectName;
        if (!courseId && matchedSubject.course) {
          courseId = matchedSubject.course;
        }
      }
    }

    // Fallbacks if missing
    if (!courseName && courseId) {
      courseName = `Course ${courseId}`;
    }
    if (!subjectName && subjectCode) {
      subjectName = subjectCode;
    }
    if (!subjectCode && subjectName) {
      subjectCode = subjectName;
    }

    cleaned.push({
      ...item,
      course: courseId || undefined,
      courseName: courseName || "General",
      subjectCode: subjectCode || "GEN101",
      subjectName: subjectName || "General Subject",
      academicYear: item.academicYear || "2025-2026",
    });
  }
  return cleaned;
}

class FacultyService {
  async createFaculty(req: Request, res: Response, next: NextFunction) {
    let profilePhotoLocalPath = null;
    let newUser: any = null;

    try {
      const {
        username,
        email,
        employeeCode,
        name,
        dob,
        gender,
        bloodGroup,
        nationality,
        contactNo,
        alternateContactNo,
        address,
        city,
        state,
        country,
        pincode,
        department,
        designation,
        employmentType,
        dateOfJoining,
        dateOfLeaving,
        qualifications,
        experience,
        totalExperienceYears,
        assignedSubjects,
        isClassTeacherOf,
        specializations,
        researchPublications,
        salary,
        panNo,
        aadharNo,
        bankAccountNo,
        bankIFSC,
        remarks,
      } = req.body;

      const collegeId = req.collegeId;
      const branchId = req.branchId;

      if (!collegeId && !branchId) {
        return res.status(400).json({ success: false, message: "Either college ID or branch ID is required." });
      }

      if (collegeId) {
        const limitCheck = await checkSubscriptionLimit(collegeId, "faculty");
        if (!limitCheck.allowed) {
          return res.status(403).json({ success: false, message: limitCheck.message });
        }
      }

      // Check unique constraints
      const existingUser = await userDao.findByEmail(email);
      if (existingUser) {
        return res.status(409).json({ success: false, message: "User with this email already exists." });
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

      const existingFaculty = await facultyDao.findOne({
        $or: [
          { employeeCode, ...queryFilter },
        ],
      });

      if (existingFaculty) {
        return res.status(409).json({
          success: false,
          message: "Faculty with this Employee Code already exists in this institution.",
        });
      }

      let profilePhoto = null;
      if (req.file) {
        profilePhotoLocalPath = req.file.path;
        try {
          profilePhoto = await uploadToCloudinary(profilePhotoLocalPath);
        } catch (uploadError: any) {
          return res.status(500).json({
            success: false,
            message: `Profile picture upload failed: ${uploadError.message}`,
          });
        }
      }

      // Create core user credentials
      const defaultPassword = process.env.DEFAULT_PASSWORD || "schooldairies@2026";
      const hashedPassword = await bcrypt.hash(defaultPassword, 12);

      newUser = await userDao.createUser({
        username,
        email: email.toLowerCase(),
        password: hashedPassword,
        contactNumber: contactNo,
        role: Role.FACULTY,
        profilePhoto: profilePhoto || undefined,
        active: true,
      });

      const parsedQualifications = (parseJSONField(qualifications) || []).filter(
        (q: any) => q && q.degreeName && q.institution
      );
      const parsedExperience = (parseJSONField(experience) || []).filter(
        (e: any) => e && e.organizationName && e.designation
      );
      const rawAssignedSubjects = parseJSONField(assignedSubjects) || [];
      const parsedAssignedSubjects = await resolveAssignedSubjects(rawAssignedSubjects, collegeId || branchId);
      const parsedSpecializations = parseJSONField(specializations);
      const parsedResearchPublications = parseJSONField(researchPublications);

      // Create faculty profile
      const faculty = await facultyDao.create({
        schoolId: branchId ? branchId : undefined,
        schoolKey: branchId ? (req.user?.schoolKey || undefined) : undefined,
        collegeId: collegeId ? collegeId : undefined,
        collegeKey: collegeId ? (req.user?.collegeKey || undefined) : undefined,
        createdBy: req.user.id,
        userId: newUser._id,
        user: newUser._id, // legacy link
        college: collegeId ? collegeId : undefined, // legacy link

        employeeCode,
        name,
        dob,
        gender,
        bloodGroup,
        nationality,
        email: email.toLowerCase(),
        contactNo,
        alternateContactNo,
        address,
        city,
        state,
        country,
        pincode,
        photo: profilePhoto || undefined,
        department,
        designation,
        employmentType: employmentType || undefined,
        dateOfJoining,
        dateOfLeaving,
        qualifications: parsedQualifications,
        experience: parsedExperience,
        totalExperienceYears,
        assignedSubjects: parsedAssignedSubjects,
        isClassTeacherOf,
        specializations: parsedSpecializations,
        researchPublications: parsedResearchPublications,
        salary,
        panNo,
        aadharNo,
        bankAccountNo,
        bankIFSC,
        remarks,
      });

      // Log audit event
      await logAuditEvent(req, {
        action: "FACULTY_CREATED",
        details: `Created faculty user: ${faculty.name} (${faculty.employeeCode})`,
        newData: faculty,
      });

      return res.status(201).json({
        success: true,
        message: "Faculty created successfully",
        data: faculty,
      });
    } catch (err: any) {
      console.error("Error creating faculty:", err);
      if (newUser && newUser._id) {
        await userDao.deleteById(newUser._id);
      }
      return res.status(500).json({
        success: false,
        message: `Error creating faculty: ${err.message}`,
      });
    }
  }

  async getAllFaculties(req: Request, res: Response, next: NextFunction) {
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
          return res.status(403).json({ success: false, message: "Access denied. No associated college found." });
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

      const faculties = await facultyDao.find(filter, [
        { path: "user", select: "-password" },
      ]);

      return res.status(200).json({
        success: true,
        results: faculties.length,
        data: faculties,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async getFaculty(req: Request, res: Response, next: NextFunction) {
    try {
      const faculty = await facultyDao.findByIdPopulated(req.params.id, [
        { path: "user", select: "-password" },
      ]);

      if (!faculty) {
        return res.status(404).json({ success: false, message: "Faculty not found" });
      }

      // Tenant check
      if (req.user.role !== Role.CENTRAL_ADMIN) {
        const userEntityId = req.branchId || req.collegeId;
        const facultyEntityId = faculty.schoolId?.toString() || faculty.collegeId?.toString() || faculty.college?.toString();
        if (facultyEntityId !== userEntityId) {
          return res.status(403).json({ success: false, message: "Access denied" });
        }
      }

      return res.status(200).json({ success: true, data: faculty });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async updateFaculty(req: Request, res: Response, next: NextFunction) {
    let profilePhotoLocalPath = null;
    try {
      const faculty = await facultyDao.findById(req.params.id);
      if (!faculty) {
        return res.status(404).json({ success: false, message: "Faculty not found" });
      }

      // Tenant check
      if (req.user.role !== Role.CENTRAL_ADMIN) {
        const userEntityId = req.branchId || req.collegeId;
        const facultyEntityId = faculty.schoolId?.toString() || faculty.collegeId?.toString() || faculty.college?.toString();
        if (facultyEntityId !== userEntityId) {
          return res.status(403).json({ success: false, message: "Access denied" });
        }
      }

      const {
        username,
        email,
        contactNo,
      } = req.body;

      // Handle user account updates
      let userUpdate: any = {};
      if (username) userUpdate.username = username;
      if (email) userUpdate.email = email.toLowerCase();
      if (contactNo) userUpdate.contactNumber = contactNo;

      if (req.file) {
        profilePhotoLocalPath = req.file.path;
        try {
          userUpdate.profilePhoto = await uploadToCloudinary(profilePhotoLocalPath);
        } catch (uploadError: any) {
          return res.status(500).json({
            success: false,
            message: `Profile picture upload failed: ${uploadError.message}`,
          });
        }
      }

      const facultyUserId = faculty.userId || faculty.user;
      if (facultyUserId && Object.keys(userUpdate).length > 0) {
        await userDao.updateById(facultyUserId, userUpdate);
      }

      // Update faculty profile
      const facultyUpdate: any = {};
      const fields = [
        "employeeCode", "name", "dob", "gender", "bloodGroup", "nationality",
        "email", "contactNo", "alternateContactNo", "address", "city", "state",
        "country", "pincode", "department", "designation", "employmentType",
        "dateOfJoining", "dateOfLeaving", "qualifications", "experience",
        "totalExperienceYears", "assignedSubjects", "isClassTeacherOf",
        "specializations", "researchPublications", "salary", "panNo",
        "aadharNo", "bankAccountNo", "bankIFSC", "remarks", "status", "faceSignature"
      ];

      const parsedFields = ["qualifications", "experience", "assignedSubjects", "specializations", "researchPublications"];
      fields.forEach((field) => {
        if (req.body[field] !== undefined) {
          if (parsedFields.includes(field)) {
            facultyUpdate[field] = parseJSONField(req.body[field]);
          } else {
            facultyUpdate[field] = req.body[field];
          }
        }
      });

      if (facultyUpdate.assignedSubjects) {
        facultyUpdate.assignedSubjects = await resolveAssignedSubjects(
          facultyUpdate.assignedSubjects,
          faculty.collegeId || faculty.schoolId || req.collegeId || req.branchId
        );
      }

      if (userUpdate.profilePhoto) {
        facultyUpdate.photo = userUpdate.profilePhoto;
      }

      if (Object.keys(facultyUpdate).length > 0) {
        await facultyDao.updateById(req.params.id, facultyUpdate);
      }

      const updatedFaculty = await facultyDao.findByIdPopulated(req.params.id, [
        { path: "user", select: "-password" },
      ]);

      return res.status(200).json({
        success: true,
        message: "Faculty updated successfully",
        data: updatedFaculty,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async deleteFaculty(req: Request, res: Response, next: NextFunction) {
    try {
      const faculty = await facultyDao.findById(req.params.id);
      if (!faculty) {
        return res.status(404).json({ success: false, message: "Faculty not found" });
      }

      // Tenant check
      if (req.user.role !== Role.CENTRAL_ADMIN) {
        const userEntityId = req.branchId || req.collegeId;
        const facultyEntityId = faculty.schoolId?.toString() || faculty.collegeId?.toString() || faculty.college?.toString();
        if (facultyEntityId !== userEntityId) {
          return res.status(403).json({ success: false, message: "Access denied" });
        }
      }

      const facultyUserId = faculty.userId || faculty.user;
      if (facultyUserId) {
        await userDao.deleteById(facultyUserId);
      }
      await facultyDao.deleteById(req.params.id);

      return res.status(200).json({
        success: true,
        message: "Faculty deleted successfully",
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async updatePassword(req: Request, res: Response, next: NextFunction) {
    try {
      const { facultyId, newPassword } = req.body;
      if (!facultyId || !newPassword) {
        return res.status(400).json({ success: false, message: "Faculty ID and new password are required" });
      }

      const faculty = await facultyDao.findById(facultyId);
      if (!faculty) {
        return res.status(404).json({ success: false, message: "Faculty profile not found" });
      }

      // Tenant check
      if (req.user.role !== Role.CENTRAL_ADMIN) {
        const userEntityId = req.branchId || req.collegeId;
        const facultyEntityId = faculty.schoolId?.toString() || faculty.collegeId?.toString() || faculty.college?.toString();
        if (facultyEntityId !== userEntityId) {
          return res.status(403).json({ success: false, message: "Access denied" });
        }
      }

      const facultyUserId = faculty.userId || faculty.user;
      if (!facultyUserId) {
        return res.status(400).json({ success: false, message: "Associated user not found on this profile" });
      }

      const hashedPassword = await bcrypt.hash(newPassword, 12);
      await userDao.updateById(facultyUserId, { password: hashedPassword, firstLogin: false });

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
        return res.status(404).json({ success: false, message: "User not found" });
      }

      const isMatch = await bcrypt.compare(oldPassword, user.password || "");
      if (!isMatch) {
        return res.status(403).json({ success: false, message: "Incorrect old password" });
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

  async bulkCreateFaculty(req: Request, res: Response, next: NextFunction) {
    const filePath = req.file?.path;
    const collegeId = req.collegeId;
    const branchId = req.branchId;

    if (!filePath) {
      return res.status(400).json({ success: false, message: "Uploaded Excel file is required." });
    }

    if (!collegeId && !branchId) {
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      return res.status(400).json({ success: false, message: "College ID or Branch ID not found in request." });
    }

    try {
      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.readFile(filePath);
      const worksheet = workbook.worksheets[0];

      if (!worksheet) {
        throw new Error("Worksheet not found in the Excel file.");
      }

      const headerRow = worksheet.getRow(1).values as any[];
      const actualHeaders = headerRow.slice(1).map((cell: any) => cell?.toString() || "");

      if (!areHeadersValid(actualHeaders, EXPECTED_HEADERS)) {
        throw new Error(
          `Invalid Excel headers format. Expected: ${EXPECTED_HEADERS.join(", ")}. Found: ${actualHeaders.join(", ")}`
        );
      }

      const validationErrors: any[] = [];
      const facultyToCreate: any[] = [];
      const rowPromises: Promise<any>[] = [];

      worksheet.eachRow({ includeEmpty: false }, (row, rowNumber) => {
        if (rowNumber === 1) return;

        const cells = row.values as any[];
        if (cells.slice(1).every((val) => val === null || val === "")) {
          return;
        }

        rowPromises.push(
          (async () => {
            const rawEmail = row.getCell(3).value;
            let email = "";
            if (rawEmail) {
              if (typeof rawEmail === "object" && "hyperlink" in rawEmail) {
                email = (rawEmail.hyperlink as string).replace("mailto:", "").trim();
              } else {
                email = rawEmail.toString().trim();
              }
            }

            const contactNo = row.getCell(4).value?.toString().replace(/\s+/g, "") || "";

            const rowData = {
              rowNumber,
              employeeCode: row.getCell(1).value?.toString().trim(),
              name: row.getCell(2).value?.toString().trim(),
              email,
              contactNo,
              gender: row.getCell(5).value?.toString().trim(),
              dob: row.getCell(6).value,
              nationality: row.getCell(7).value?.toString().trim(),
              address: row.getCell(8).value?.toString().trim(),
              city: row.getCell(9).value?.toString().trim(),
              state: row.getCell(10).value?.toString().trim(),
              country: row.getCell(11).value?.toString().trim(),
              pincode: row.getCell(12).value?.toString().trim(),
              designation: row.getCell(13).value?.toString().trim(),
              employmentType: row.getCell(14).value?.toString().trim() || "Full Time",
              dateOfJoining: row.getCell(15).value,
              department: row.getCell(16).value?.toString().trim(),
              bloodGroup: row.getCell(17).value?.toString().trim(),
            };

            const errors: string[] = [];
            if (!rowData.employeeCode) errors.push("Employee Code is missing.");
            if (!rowData.name) errors.push("Name is missing.");
            if (!rowData.email || !/\S+@\S+\.\S+/.test(rowData.email)) errors.push("Invalid or missing email.");
            if (!rowData.contactNo) errors.push("Contact number is missing.");
            if (!rowData.gender) errors.push("Gender is missing.");
            if (!rowData.dob) errors.push("dob is missing.");
            if (!rowData.nationality) errors.push("nationality is missing.");
            if (!rowData.address) errors.push("address is missing.");
            if (!rowData.city) errors.push("city is missing.");
            if (!rowData.state) errors.push("state is missing.");
            if (!rowData.country) errors.push("country is missing.");
            if (!rowData.pincode) errors.push("pincode is missing.");
            if (!rowData.designation) errors.push("designation is missing.");
            if (!rowData.dateOfJoining) errors.push("dateOfJoining is missing.");

            if (errors.length > 0) {
              return { rowNumber, errors, isValid: false };
            }

            try {
              // Check existing user/faculty
              const existingUser = await userDao.findByEmail(rowData.email);
              if (existingUser) {
                return {
                  rowNumber,
                  errors: [`User with email '${rowData.email}' already exists.`],
                  isValid: false,
                };
              }

              const queryFilter: any = {};
              if (branchId) {
                queryFilter.schoolId = branchId;
              } else {
                queryFilter.collegeId = collegeId;
              }

              const existingFaculty = await facultyDao.findOne({
                employeeCode: rowData.employeeCode,
                ...queryFilter,
              });
              if (existingFaculty) {
                return {
                  rowNumber,
                  errors: [`Faculty with Employee Code '${rowData.employeeCode}' already exists in this institution.`],
                  isValid: false,
                };
              }

              return { rowNumber, data: rowData, isValid: true };
            } catch (err: any) {
              return { rowNumber, errors: [`Database error: ${err.message}`], isValid: false };
            }
          })()
        );
      });

      const results = await Promise.all(rowPromises);
      results.forEach((resVal) => {
        if (resVal.isValid) {
          facultyToCreate.push(resVal.data);
        } else {
          validationErrors.push({ row: resVal.rowNumber, errors: resVal.errors });
        }
      });

      if (facultyToCreate.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Excel contains no valid faculty rows.",
          errors: validationErrors,
        });
      }

      // Bulk create users first
      const usersBulk = await Promise.all(
        facultyToCreate.map(async (fac) => ({
          username: fac.name.toLowerCase().replace(/\s+/g, ""),
          email: fac.email.toLowerCase(),
          password: await bcrypt.hash(`${fac.name.replace(/\s+/g, "")}${fac.employeeCode}`, 10),
          contactNumber: fac.contactNo,
          role: Role.FACULTY,
          active: true,
        }))
      );

      const { User } = require("../../../lib/models");
      let insertedUsers: any[] = [];
      try {
        insertedUsers = await User.insertMany(usersBulk, { ordered: false }) as any[];
      } catch (err: any) {
        insertedUsers = err.insertedDocs || [];
      }

      const emails = usersBulk.map((u) => u.email);
      const dbUsers = await User.find({ email: { $in: emails } }).lean();
      const userMap = new Map();
      dbUsers.forEach((u: any) => userMap.set(u.email, u._id.toString()));

      // Bulk create faculty
      const facultyBulk = facultyToCreate
        .filter((f) => userMap.has(f.email))
        .map((f) => ({
          schoolId: branchId ? branchId : undefined,
          schoolKey: branchId ? (req.user?.schoolKey || undefined) : undefined,
          collegeId: collegeId ? collegeId : undefined,
          collegeKey: collegeId ? (req.user?.collegeKey || undefined) : undefined,
          createdBy: req.user.id,
          userId: userMap.get(f.email),
          user: userMap.get(f.email), // legacy link
          college: collegeId ? collegeId : undefined, // legacy link

          employeeCode: f.employeeCode,
          name: f.name,
          dob: f.dob ? new Date(f.dob) : undefined,
          gender: f.gender,
          bloodGroup: f.bloodGroup,
          nationality: f.nationality,
          email: f.email.toLowerCase(),
          contactNo: f.contactNo,
          address: f.address,
          city: f.city,
          state: f.state,
          country: f.country,
          pincode: f.pincode,
          department: f.department,
          designation: f.designation,
          employmentType: f.employmentType,
          dateOfJoining: f.dateOfJoining ? new Date(f.dateOfJoining) : new Date(),
          status: FACULTY_STATUS.ACTIVE,
        }));

      let insertedFaculty: any[] = [];
      if (facultyBulk.length > 0) {
        try {
          insertedFaculty = await facultyDao.insertMany(facultyBulk) as any[];
        } catch (err: any) {
          insertedFaculty = err.insertedDocs || [];
        }
      }

      const totalSuccess = insertedFaculty.length;
      return res.status(201).json({
        success: true,
        message: `Successfully imported ${totalSuccess} faculty record(s).`,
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

export default new FacultyService();
