import { Request, Response, NextFunction } from "express";
import fs from "fs";
import mongoose from "mongoose";
import ExcelJS from "exceljs";
import { Course, expandMonthlyFeeComponents } from "../../../lib/models";
import { Role } from "../../../lib/enums";
import { ENTITY_TYPE } from "../../../lib/enums/admission.enums";
import { COURSE_STATUS } from "../../../lib/enums/course.enum";

const EXPECTED_HEADERS = [
  "courseName",
  "courseCode",
  "department",
  "level",
  "duration",
  "durationUnit",
  "totalSeats",
  "availableSeats",
  "academicYear",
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

class CourseService {
  async createCourse(req: Request, res: Response, next: NextFunction) {
    try {
      const data = { ...req.body };
      data.createdBy = req.user.id;

      // Extract entityType and entityId from tenant context if not Super Admin
      if (req.user.role !== Role.CENTRAL_ADMIN) {
        if (req.branchId) {
          data.entityType = ENTITY_TYPE.SCHOOL;
          data.entityId = new mongoose.Types.ObjectId(req.branchId);
        } else if (req.collegeId) {
          data.entityType = ENTITY_TYPE.COLLEGE;
          data.entityId = new mongoose.Types.ObjectId(req.collegeId);
        }
      } else {
        const queryEntityId = req.query.entityId || req.headers["x-college-id"] || req.headers["x-branch-id"] || data.entityId;
        const queryEntityType = req.query.entityType || data.entityType;
        if (queryEntityId) {
          data.entityId = new mongoose.Types.ObjectId(String(queryEntityId));
        }
        data.entityType = queryEntityType || ENTITY_TYPE.COLLEGE;
      }

      if (req.collegeId) {
        data.collegeId = new mongoose.Types.ObjectId(req.collegeId);
      }
      if (req.user.collegeKey) {
        data.collegeKey = req.user.collegeKey;
      }

      if (!data.entityId) {
        return res.status(400).json({
          success: false,
          message: "Entity ID not found or required.",
        });
      }

      // Check uniqueness of courseCode under this entity
      const existing = await Course.findOne({
        courseCode: data.courseCode,
        entityId: data.entityId,
        entityType: data.entityType,
      });

      if (existing) {
        return res.status(409).json({
          success: false,
          message: `Course with code '${data.courseCode}' already exists for this entity.`,
        });
      }

      if (data.feeComponents && Array.isArray(data.feeComponents)) {
        data.feeComponents = expandMonthlyFeeComponents(data.feeComponents);
      }
      if (data.semesterWiseFee && Array.isArray(data.semesterWiseFee)) {
        data.semesterWiseFee = data.semesterWiseFee.map((sem: any) => ({
          ...sem,
          feeComponents: expandMonthlyFeeComponents(sem.feeComponents || []),
        }));
      }

      const course = await Course.create(data);

      return res.status(201).json({
        success: true,
        message: "Course created successfully",
        data: course,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async getAllCourses(req: Request, res: Response, next: NextFunction) {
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

      if (req.query.status) {
        filter.status = req.query.status;
      }

      const courses = await Course.find(filter).populate("createdBy", "username email");

      return res.status(200).json({
        success: true,
        results: courses.length,
        data: courses,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async getCourse(req: Request, res: Response, next: NextFunction) {
    try {
      const course = await Course.findById(req.params.id).populate("createdBy", "username email");
      if (!course) {
        return res
          .status(404)
          .json({ success: false, message: "Course not found" });
      }

      // Tenant isolation
      if (req.user.role !== Role.CENTRAL_ADMIN) {
        const userEntityId = req.branchId || req.collegeId;
        if (course.entityId.toString() !== userEntityId) {
          return res
            .status(403)
            .json({ success: false, message: "Access denied" });
        }
      }

      return res.status(200).json({ success: true, data: course });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async updateCourse(req: Request, res: Response, next: NextFunction) {
    try {
      const course = await Course.findById(req.params.id);
      if (!course) {
        return res
          .status(404)
          .json({ success: false, message: "Course not found" });
      }

      // Tenant isolation
      if (req.user.role !== Role.CENTRAL_ADMIN) {
        const userEntityId = req.branchId || req.collegeId;
        if (course.entityId.toString() !== userEntityId) {
          return res
            .status(403)
            .json({ success: false, message: "Access denied" });
        }
      }

      // Remove readonly metadata properties
      delete req.body.entityId;
      delete req.body.entityType;
      delete req.body.createdBy;

      if (req.body.feeComponents && Array.isArray(req.body.feeComponents)) {
        req.body.feeComponents = expandMonthlyFeeComponents(req.body.feeComponents);
        req.body.totalCourseFee = req.body.feeComponents.reduce(
          (sum: number, f: any) => sum + (f.amount || 0),
          0,
        );
      }
      if (req.body.semesterWiseFee && Array.isArray(req.body.semesterWiseFee)) {
        req.body.semesterWiseFee = req.body.semesterWiseFee.map((sem: any) => ({
          ...sem,
          feeComponents: expandMonthlyFeeComponents(sem.feeComponents || []),
        }));
      }

      const updated = await Course.findByIdAndUpdate(
        req.params.id,
        { $set: req.body },
        { new: true, runValidators: true },
      );

      return res.status(200).json({
        success: true,
        message: "Course updated successfully",
        data: updated,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async deleteCourse(req: Request, res: Response, next: NextFunction) {
    try {
      const course = await Course.findById(req.params.id);
      if (!course) {
        return res
          .status(404)
          .json({ success: false, message: "Course not found" });
      }

      // Tenant isolation
      if (req.user.role !== Role.CENTRAL_ADMIN) {
        const userEntityId = req.branchId || req.collegeId;
        if (course.entityId.toString() !== userEntityId) {
          return res
            .status(403)
            .json({ success: false, message: "Access denied" });
        }
      }

      await Course.findByIdAndDelete(req.params.id);
      return res.status(200).json({
        success: true,
        message: "Course deleted successfully",
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async bulkCreateCourses(req: Request, res: Response, next: NextFunction) {
    const filePath = req.file?.path;
    let collegeId = req.collegeId;

    if (!filePath) {
      return res
        .status(400)
        .json({ success: false, message: "Uploaded Excel file is required" });
    }

    if (req.user.role !== Role.CENTRAL_ADMIN && !collegeId) {
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      return res
        .status(400)
        .json({ success: false, message: "College ID not found in request." });
    }

    try {
      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.readFile(filePath);
      const worksheet = workbook.worksheets[0];

      if (!worksheet) {
        throw new Error("Worksheet not found in Excel file");
      }

      const headerRow = worksheet.getRow(1).values as any[];
      const actualHeaders = headerRow
        .slice(1)
        .map((cell: any) => cell?.toString() || "");

      if (!areHeadersValid(actualHeaders, EXPECTED_HEADERS)) {
        throw new Error(
          `Invalid Excel headers. Expected: ${EXPECTED_HEADERS.join(", ")}. Found: ${actualHeaders.join(", ")}`,
        );
      }

      const validationErrors: any[] = [];
      const coursesToCreate: any[] = [];
      const rowPromises: Promise<any>[] = [];

      worksheet.eachRow({ includeEmpty: false }, (row, rowNumber) => {
        if (rowNumber === 1) return;

        const cells = row.values as any[];
        if (cells.slice(1).every((val) => val === null || val === "")) return;

        rowPromises.push(
          (async () => {
            const courseName = row.getCell(1).value?.toString().trim();
            const courseCode = row.getCell(2).value?.toString().trim();
            const department = row.getCell(3).value?.toString().trim();
            const level = row.getCell(4).value?.toString().trim();
            const durationRaw = row.getCell(5).value;
            const duration = Number(durationRaw);
            const durationUnit = row.getCell(6).value?.toString().trim();
            const totalSeatsRaw = row.getCell(7).value;
            const totalSeats = Number(totalSeatsRaw);
            const availableSeatsRaw = row.getCell(8).value;
            const availableSeats = Number(availableSeatsRaw);
            const academicYear = row.getCell(9).value?.toString().trim();

            const errors: string[] = [];
            if (!courseName) errors.push("Course Name is missing.");
            if (!courseCode) errors.push("Course Code is missing.");
            if (!level) errors.push("Course Level is missing.");
            if (isNaN(duration)) errors.push("Duration is missing or invalid.");
            if (!durationUnit) errors.push("Duration Unit is missing.");
            if (isNaN(totalSeats)) errors.push("Total Seats is missing or invalid.");
            if (isNaN(availableSeats)) errors.push("Available Seats is missing or invalid.");
            if (!academicYear) errors.push("Academic Year is missing.");

            let resolvedEntityId = collegeId;
            let resolvedEntityType = ENTITY_TYPE.COLLEGE;

            if (req.user.role === Role.CENTRAL_ADMIN) {
              const headerCollegeId = req.headers["x-college-id"] || req.query.collegeId;
              const headerBranchId = req.headers["x-branch-id"] || req.query.branchId;
              if (headerBranchId) {
                resolvedEntityId = String(headerBranchId);
                resolvedEntityType = ENTITY_TYPE.SCHOOL;
              } else if (headerCollegeId) {
                resolvedEntityId = String(headerCollegeId);
                resolvedEntityType = ENTITY_TYPE.COLLEGE;
              } else {
                errors.push("College ID context is missing for Central Admin.");
              }
            } else {
              if (req.branchId) {
                resolvedEntityId = req.branchId;
                resolvedEntityType = ENTITY_TYPE.SCHOOL;
              }
            }

            if (errors.length > 0) {
              return { rowNumber, errors, isValid: false };
            }

            try {
              const existing = await Course.findOne({
                courseCode,
                entityId: resolvedEntityId,
                entityType: resolvedEntityType,
              }).lean();

              if (existing) {
                return {
                  rowNumber,
                  errors: [
                    `Course with code '${courseCode}' already exists for this entity.`,
                  ],
                  isValid: false,
                };
              }

              return {
                rowNumber,
                data: {
                  courseName,
                  courseCode,
                  department,
                  level,
                  duration,
                  durationUnit,
                  totalSeats,
                  availableSeats,
                  academicYear,
                  entityId: resolvedEntityId,
                  entityType: resolvedEntityType,
                  collegeId: req.collegeId ? new mongoose.Types.ObjectId(req.collegeId) : undefined,
                  collegeKey: req.user.collegeKey || undefined,
                  createdBy: req.user.id,
                  status: COURSE_STATUS.ACTIVE,
                },
                isValid: true,
              };
            } catch (err: any) {
              return { rowNumber, errors: [err.message], isValid: false };
            }
          })(),
        );
      });

      const results = await Promise.all(rowPromises);
      results.forEach((resVal) => {
        if (resVal.isValid) {
          coursesToCreate.push(resVal.data);
        } else {
          validationErrors.push({
            row: resVal.rowNumber,
            errors: resVal.errors,
          });
        }
      });

      let insertedCount = 0;
      if (coursesToCreate.length > 0) {
        try {
          const inserted = await Course.insertMany(coursesToCreate, {
            ordered: false,
          });
          insertedCount = inserted.length;
        } catch (insertErr: any) {
          insertedCount = insertErr.insertedDocs?.length || 0;
        }
      }

      return res.status(201).json({
        success: true,
        message: `Successfully imported ${insertedCount} course(s).`,
        createdCount: insertedCount,
        errors: validationErrors,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    } finally {
      if (filePath && fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
  }
}

export default new CourseService();
