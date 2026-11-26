import { Request, Response, NextFunction } from "express";
import fs from "fs";
import ExcelJS from "exceljs";
import subjectDao from "../../dao/subjectDao";
import courseDao from "../../dao/courseDao";

const EXPECTED_HEADERS = [
  "subjectCode",
  "subjectName",
  "semester",
  "creditHours",
  "description",
  "courseName",
  "courseBranch",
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

class SubjectService {
  async createSubject(req: Request, res: Response, next: NextFunction) {
    try {
      const {
        subjectCode,
        subjectName,
        semester,
        creditHours,
        description,
        programme,
      } = req.body;
      const collegeId = req.collegeId;

      if (!collegeId) {
        return res
          .status(400)
          .json({
            success: false,
            message: "College ID not found in request.",
          });
      }

      const course = await courseDao.findOne({
        _id: programme,
        entityId: collegeId,
      });
      if (!course) {
        return res
          .status(400)
          .json({
            success: false,
            message: "Course not found in this college.",
          });
      }

      const existing = await subjectDao.findOne({
        subjectCode,
        college: collegeId,
      });
      if (existing) {
        return res.status(409).json({
          success: false,
          message: `Subject with code '${subjectCode}' already exists in this college.`,
        });
      }

      const subject = await subjectDao.create({
        subjectCode,
        subjectName,
        semester,
        creditHours,
        description,
        course: programme,
        college: collegeId,
      });

      return res.status(201).json({
        success: true,
        message: "Subject created successfully",
        data: subject,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async getAllSubjects(req: Request, res: Response, next: NextFunction) {
    try {
      const collegeId = req.collegeId;
      const subjects = await subjectDao.find({ college: collegeId }, [
        "course",
      ]);

      return res.status(200).json({
        success: true,
        results: subjects.length,
        data: subjects,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async getSubject(req: Request, res: Response, next: NextFunction) {
    try {
      const subject = await subjectDao.findByIdPopulated(req.params.id, [
        "course",
      ]);
      if (!subject) {
        return res
          .status(404)
          .json({ success: false, message: "Subject not found" });
      }

      // Tenant isolation
      if (subject.college.toString() !== req.collegeId) {
        return res
          .status(403)
          .json({ success: false, message: "Access denied" });
      }

      return res.status(200).json({ success: true, data: subject });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async updateSubject(req: Request, res: Response, next: NextFunction) {
    try {
      const subject = await subjectDao.findById(req.params.id);
      if (!subject) {
        return res
          .status(404)
          .json({ success: false, message: "Subject not found" });
      }

      // Tenant isolation
      if (subject.college.toString() !== req.collegeId) {
        return res
          .status(403)
          .json({ success: false, message: "Access denied" });
      }

      const {
        subjectCode,
        subjectName,
        semester,
        creditHours,
        description,
        programme,
      } = req.body;
      const updates: any = {};
      if (subjectCode) updates.subjectCode = subjectCode;
      if (subjectName) updates.subjectName = subjectName;
      if (semester) updates.semester = semester;
      if (creditHours) updates.creditHours = creditHours;
      if (description) updates.description = description;

      if (programme) {
        // Verify course exists
        const course = await courseDao.findOne({
          _id: programme,
          entityId: req.collegeId,
        });
        if (!course) {
          return res
            .status(400)
            .json({
              success: false,
              message: "Course not found in this college.",
            });
        }
        updates.course = programme;
      }

      const updated = await subjectDao.updateById(req.params.id, updates);
      return res.status(200).json({
        success: true,
        message: "Subject updated successfully",
        data: updated,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async deleteSubject(req: Request, res: Response, next: NextFunction) {
    try {
      const subject = await subjectDao.findById(req.params.id);
      if (!subject) {
        return res
          .status(404)
          .json({ success: false, message: "Subject not found" });
      }

      // Tenant isolation
      if (subject.college.toString() !== req.collegeId) {
        return res
          .status(403)
          .json({ success: false, message: "Access denied" });
      }

      await subjectDao.deleteById(req.params.id);
      return res.status(200).json({
        success: true,
        message: "Subject deleted successfully",
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async bulkCreateSubjects(req: Request, res: Response, next: NextFunction) {
    const filePath = req.file?.path;
    const collegeId = req.collegeId;

    if (!filePath) {
      return res
        .status(400)
        .json({ success: false, message: "Uploaded Excel file is required" });
    }

    if (!collegeId) {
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
      const subjectsToCreate: any[] = [];
      const rowPromises: Promise<any>[] = [];

      worksheet.eachRow({ includeEmpty: false }, (row, rowNumber) => {
        if (rowNumber === 1) return;

        const cells = row.values as any[];
        if (cells.slice(1).every((val) => val === null || val === "")) return;

        rowPromises.push(
          (async () => {
            const subjectCode = row.getCell(1).value?.toString().trim();
            const subjectName = row.getCell(2).value?.toString().trim();
            const semester = row.getCell(3).value?.toString().trim();
            const creditHoursRaw = row.getCell(4).value;
            const creditHours = Number(creditHoursRaw);
            const description = row.getCell(5).value?.toString().trim();
            const courseName = row.getCell(6).value?.toString().trim();
            const courseBranch = row.getCell(7).value?.toString().trim();

            const errors: string[] = [];
            if (!subjectCode) errors.push("Subject code is missing.");
            if (!subjectName) errors.push("Subject name is missing.");
            if (!semester) errors.push("Semester is missing.");
            if (isNaN(creditHours) || creditHours < 1)
              errors.push("Credit hours must be a number (minimum 1).");
            if (!courseName) errors.push("Course name is missing.");
            if (!courseBranch) errors.push("Course branch name is missing.");

            if (errors.length > 0) {
              return { rowNumber, errors, isValid: false };
            }

            try {
              // Find matching Course
              const course = await courseDao.findOne({
                courseName: courseName,
                department: courseBranch,
                entityId: collegeId,
              });

              if (!course) {
                return {
                  rowNumber,
                  errors: [
                    `Course with name '${courseName}' and branch '${courseBranch}' not found in this college.`,
                  ],
                  isValid: false,
                };
              }

              // Check existing subject
              const existing = await subjectDao.findOneLean({
                subjectCode,
                college: collegeId,
              });
              if (existing) {
                return {
                  rowNumber,
                  errors: [
                    `Subject with code '${subjectCode}' already exists in this college.`,
                  ],
                  isValid: false,
                };
              }

              return {
                rowNumber,
                data: {
                  subjectCode,
                  subjectName,
                  semester,
                  creditHours,
                  description,
                  course: course._id.toString(),
                  college: collegeId,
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
          subjectsToCreate.push(resVal.data);
        } else {
          validationErrors.push({
            row: resVal.rowNumber,
            errors: resVal.errors,
          });
        }
      });

      let insertedCount = 0;
      if (subjectsToCreate.length > 0) {
        try {
          const inserted = await subjectDao.insertMany(subjectsToCreate);
          insertedCount = inserted.length;
        } catch (insertErr: any) {
          insertedCount = insertErr.insertedDocs?.length || 0;
        }
      }

      return res.status(201).json({
        success: true,
        message: `Successfully imported ${insertedCount} subject(s).`,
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

export default new SubjectService();
