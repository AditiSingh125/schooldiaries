import { Request, Response, NextFunction } from "express";
import fs from "fs";
import path from "path";
import mongoose from "mongoose";
import ExcelJS from "exceljs";
import bcrypt from "bcrypt";
import YAML from "yamljs";
import {
  Student,
  Faculty,
  Class,
  Course,
  Subject,
  College,
  User,
  ImportHistory,
} from "../../../lib/models";
import { Role } from "../../../lib/enums";
import { logAuditEvent } from "../../utils/auditLogger";
import { createParentAccountForStudent } from "../../utils/parentHelper";
import { addBulkImportJob } from "../../queues/bulkUploadQueue";

/**
 * Department names are user-entered in both the institution configuration and
 * import spreadsheets. Normalize harmless Excel formatting differences before
 * comparing them (case, non-breaking spaces, repeated spaces, and wrapping
 * quotes) without changing the value saved for the faculty member.
 */
const normalizeDepartmentName = (value: unknown) =>
  String(value ?? "")
    .replace(/\u00a0/g, " ")
    .trim()
    .replace(/^["'“”‘’]+|["'“”‘’]+$/g, "")
    .replace(/\s+/g, " ")
    .toLocaleLowerCase();

// DTO Joi validation imports
import { createStudentValidation } from "../studentModels/studentValidations";
import { createFacultyValidation } from "../facultyModels/facultyValidations";
import { createClassValidation } from "../classModels/classValidations";

const STATIC_COLUMNS: Record<string, any[]> = {
  departments: [
    {
      header: "Department Name",
      key: "departmentName",
      required: true,
      type: "string",
    },
  ],
};

const getJoiSchema = (module: string) => {
  if (module === "students") return createStudentValidation;
  if (module === "faculty") return createFacultyValidation;
  if (module === "timetable") return createClassValidation;
  return null;
};

/**
 * Dynamically parses Swagger schemas to extract valid template columns and properties
 */
export const getColumnsFromSwagger = (module: string) => {
  if (STATIC_COLUMNS[module]) {
    return STATIC_COLUMNS[module];
  }

  let fileName = "";
  let schemaName = "";

  if (module === "students") {
    fileName = "student.swagger.yaml";
    schemaName = "CreateStudentRequest";
  } else if (module === "faculty") {
    fileName = "faculty.swagger.yaml";
    schemaName = "CreateFacultyRequest";
  } else if (module === "timetable") {
    fileName = "class.swagger.yaml";
    schemaName = "CreateClassRequest";
  } else if (module === "courses") {
    fileName = "course.swagger.yaml";
    schemaName = "CreateCourseRequest";
  } else if (module === "subjects") {
    fileName = "subject.swagger.yaml";
    schemaName = "CreateSubjectRequest";
  } else {
    throw new Error(`Invalid import module name: '${module}'`);
  }

  const docsPath = path.join(__dirname, "../../docs");
  const filePath = path.join(docsPath, fileName);
  const doc = YAML.load(filePath);
  if (!doc) {
    throw new Error(`Swagger specification file not found: ${filePath}`);
  }

  const schemas = doc.components?.schemas || {};
  const targetSchema = schemas[schemaName];
  if (!targetSchema) {
    throw new Error(`Schema ${schemaName} not found in ${fileName}`);
  }

  const columns: {
    header: string;
    key: string;
    required: boolean;
    choices?: string[];
    type?: string;
  }[] = [];

  const resolveRef = (refStr: string) => {
    if (refStr && refStr.startsWith("#/components/schemas/")) {
      const name = refStr.replace("#/components/schemas/", "");
      return schemas[name];
    }
    return null;
  };

  const processProperties = (
    properties: any,
    requiredList: string[],
    parentKey = "",
  ) => {
    if (!properties) return;
    for (const key of Object.keys(properties)) {
      let prop = properties[key];
      const fullKey = parentKey ? `${parentKey}.${key}` : key;
      const fieldRequired = requiredList.includes(key);

      // Resolve $ref if present
      if (prop.$ref) {
        const resolved = resolveRef(prop.$ref);
        if (resolved) {
          prop = resolved;
        }
      }

      // Check if nested object
      if (prop.type === "object" && prop.properties) {
        const nestedRequired = Array.isArray(prop.required)
          ? prop.required
          : [];
        processProperties(prop.properties, nestedRequired, fullKey);
      } else {
        // Human-readable header from camelCase or dot.notation key
        const header = fullKey
          .replace(/([A-Z])/g, " $1")
          .replace(/[._]/g, " ")
          .split(" ")
          .filter(Boolean)
          .map(
            (part) =>
              part.charAt(0).toUpperCase() + part.slice(1).toLowerCase(),
          )
          .join(" ");

        const col: any = {
          header,
          key: fullKey,
          required: fieldRequired,
          type: prop.type || "string",
        };

        // Handle choices/enum
        if (prop.enum) {
          col.choices = prop.enum;
        } else if (prop.items && prop.items.enum) {
          col.choices = prop.items.enum;
        } else if (prop.items && prop.items.$ref) {
          const resolvedItems = resolveRef(prop.items.$ref);
          if (resolvedItems && resolvedItems.enum) {
            col.choices = resolvedItems.enum;
          }
        }

        columns.push(col);
      }
    }
  };

  const reqProperties = targetSchema.properties || {};
  const reqRequired = Array.isArray(targetSchema.required)
    ? targetSchema.required
    : [];
  processProperties(reqProperties, reqRequired);

  return columns;
};

/**
 * Inflates a flat object with dot-notated keys (e.g. parentGuardian.fatherName) into a nested object
 */
const inflateObject = (flatObj: Record<string, any>): Record<string, any> => {
  const inflated: Record<string, any> = {};
  for (const key of Object.keys(flatObj)) {
    const value = flatObj[key];
    const parts = key.split(".");
    let current = inflated;
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      if (i === parts.length - 1) {
        current[part] = value;
      } else {
        if (!current[part] || typeof current[part] !== "object") {
          current[part] = {};
        }
        current = current[part];
      }
    }
  }
  return inflated;
};

class ImportService {
  /**
   * Generates downloadable dynamic templates with dropdown validation
   */
  getTemplate = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const module = req.params.module as string;
      const collegeId = req.collegeId;

      const columns = getColumnsFromSwagger(module);
      if (!columns || columns.length === 0) {
        return res
          .status(404)
          .json({
            success: false,
            message: `Module template '${module}' not found`,
          });
      }

      const workbook = new ExcelJS.Workbook();
      const sheet = workbook.addWorksheet(`${module.toUpperCase()} Template`);

      const headers = columns.map((c: any) => c.header);
      const headerRow = sheet.addRow(headers);

      // Stylize headers
      headerRow.font = { bold: true, color: { argb: "FFFFFFFF" } };
      headerRow.eachCell((cell) => {
        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: "FF0D1B2E" }, // Navy Theme
        };
        cell.alignment = { horizontal: "center", vertical: "middle" };
      });

      // Add a sample row (Row 2) to guide the user on formatting
      const sampleRow: Record<string, any> = {};
      if (module === "faculty") {
        sampleRow["username"] = "ananya.mehta";
        sampleRow["email"] = "ananya.mehta@faculty.edu";
        sampleRow["employeeCode"] = "EMP2025001";
        sampleRow["name"] = "Dr. Ananya Mehta";
        sampleRow["dob"] = "1985-03-20";
        sampleRow["gender"] = "Female";
        sampleRow["bloodGroup"] = "A+";
        sampleRow["nationality"] = "Indian";
        sampleRow["contactNo"] = "919123456789";
        sampleRow["alternateContactNo"] = "919876543210";
        sampleRow["address"] = "45 Knowledge Park, Bengaluru";
        sampleRow["city"] = "Bengaluru";
        sampleRow["state"] = "Karnataka";
        sampleRow["country"] = "India";
        sampleRow["pincode"] = "560001";
        sampleRow["department"] = "Computer Science";
        sampleRow["designation"] = "Assistant Professor";
        sampleRow["employmentType"] = "Full Time";
        sampleRow["dateOfJoining"] = "2020-07-01";
        sampleRow["dateOfLeaving"] = "2026-07-09";
        sampleRow["qualifications"] = JSON.stringify([
          {
            level: "PhD",
            degreeName: "Doctor of Philosophy",
            specialization: "Machine Learning",
            institution: "IISc Bengaluru",
            university: "IISc",
            yearOfCompletion: 2018,
            percentage: 92,
            grade: "A+",
          },
        ]);
        sampleRow["experience"] = JSON.stringify([
          {
            organizationName: "Tech University",
            designation: "Assistant Professor",
            fromDate: "2018-08-01",
            toDate: "2022-06-30",
            isCurrent: false,
            description: "Taught CS subjects and guided research projects.",
          },
        ]);
        sampleRow["totalExperienceYears"] = 5;
        sampleRow["assignedSubjects"] = JSON.stringify([
          {
            assignedAt: "2026-07-09T04:45:43.176Z",
            className: "10th Class",
            academicYear: "2024-2028",
            section: "A",
            courseName: "B.Tech Computer Science",
            isClassTeacher: false,
            subjectName: "Data Structures",
            semester: 3,
            subjectCode: "CS201",
            course: "665a1b2c3d4e5f6789012345",
          },
        ]);
        sampleRow["isClassTeacherOf"] = "10th Class - Section D";
        sampleRow["specializations"] = "Machine Learning, Data Structures";
        sampleRow["researchPublications"] =
          "AI Journal 2023, ML Conference 2024";
        sampleRow["salary"] = 75000;
        sampleRow["panNo"] = "ABCDE1234F";
        sampleRow["aadharNo"] = "123456789012";
        sampleRow["bankAccountNo"] = "12345678901";
        sampleRow["bankIFSC"] = "SBIN0001234";
        sampleRow["remarks"] = "Outstanding researcher";
      } else if (module === "students") {
        sampleRow["username"] = "sample.student";
        sampleRow["studentCode"] = "SAMPLE-STU-001";
        sampleRow["rollNumber"] = "SAMPLE-REG-001";
        sampleRow["name"] = "Sample Student";
        sampleRow["dob"] = "2005-06-15";
        sampleRow["gender"] = "Male";
        sampleRow["bloodGroup"] = "O+";
        sampleRow["nationality"] = "Indian";
        sampleRow["religion"] = "Hinduism";
        sampleRow["category"] = "General";
        sampleRow["aadharNo"] = "123456789012";
        sampleRow["email"] = "sample.student@schooldairies.com";
        sampleRow["contactNo"] = "919123456789";
        sampleRow["address"] = "12 MG Road, Bengaluru";
        sampleRow["city"] = "Bengaluru";
        sampleRow["state"] = "Karnataka";
        sampleRow["country"] = "India";
        sampleRow["pincode"] = "560001";
        sampleRow["parentGuardian.fatherName"] = "Mr. Sharma";
        sampleRow["parentGuardian.motherName"] = "Mrs. Sharma";
        sampleRow["parentGuardian.guardianName"] = "Mr. Anand";
        sampleRow["parentGuardian.guardianRelation"] = "Uncle";
        sampleRow["parentGuardian.contactNo"] = "919876543210";
        sampleRow["parentGuardian.alternateContactNo"] = "919876543211";
        sampleRow["parentGuardian.email"] = "sharma@parent.com";
        sampleRow["parentGuardian.occupation"] = "Business";
        sampleRow["parentGuardian.annualIncome"] = 500000;
        sampleRow["course"] = "B.Tech Computer Science";
        sampleRow["className"] = "10th Class";
        sampleRow["section"] = "A";
        sampleRow["currentSemester"] = 3;
        sampleRow["academicYear"] = "2024-2028";
        sampleRow["hostelStatus"] = "Day Scholar";
        sampleRow["hostelRoomNo"] = "202-B";
        sampleRow["transportOpted"] = "No";
        sampleRow["transportRoute"] = "Route 5";
        sampleRow["admissionDate"] = "2024-08-01";
        sampleRow["remarks"] = "Onboarded via portal";
      } else if (module === "timetable") {
        sampleRow["course"] = "B.Tech Computer Science";
        sampleRow["subjectCode"] = "CS201";
        sampleRow["subjectName"] = "Data Structures";
        sampleRow["assignedTeacherId"] = "EMP2025001";
        sampleRow["className"] = "10th Class";
        sampleRow["section"] = "A";
        sampleRow["semester"] = 3;
        sampleRow["academicYear"] = "2024-2028";
        sampleRow["classType"] = "Lecture";
        sampleRow["dayOfWeek"] = "Monday";
        sampleRow["startTime"] = "09:00";
        sampleRow["endTime"] = "10:00";
        sampleRow["room"] = "Room 301";
        sampleRow["building"] = "Main Block";
        sampleRow["remarks"] = "Regular Class";
      }

      if (Object.keys(sampleRow).length > 0) {
        const sampleValues = columns.map((col: any) =>
          sampleRow[col.key] !== undefined ? sampleRow[col.key] : "",
        );
        const dataRow = sheet.addRow(sampleValues);
        dataRow.font = { italic: true, color: { argb: "FF555555" } };
      }

      // Fetch dynamic database choices to seed dropdown selections
      let dynamicChoices: Record<string, string[]> = {};
      if (collegeId) {
        if (
          module === "students" ||
          module === "timetable" ||
          module === "subjects"
        ) {
          const courses = await Course.find({ collegeId })
            .select("courseName courseCode")
            .lean();
          dynamicChoices.courses = courses.map((c: any) => c.courseName);
        }
        if (module === "timetable") {
          const faculties = await Faculty.find({ collegeId })
            .select("employeeCode name")
            .lean();
          dynamicChoices.faculties = faculties.map(
            (f: any) => `${f.employeeCode}`,
          );
        }
        const college = await College.findById(collegeId)
          .select("departments")
          .lean();
        if (college && college.departments) {
          dynamicChoices.departments = college.departments;
        }
      }

      // Add dropdown range constraints
      columns.forEach((col: any, idx: number) => {
        let list: string[] | undefined = col.choices;

        // Overwrite standard list if we have dynamic database lists
        if (col.key === "course" && dynamicChoices.courses?.length) {
          list = dynamicChoices.courses;
        } else if (
          (col.key === "branchName" || col.key === "department") &&
          dynamicChoices.departments?.length
        ) {
          list = dynamicChoices.departments;
        } else if (
          col.key === "assignedTeacherId" &&
          dynamicChoices.faculties?.length
        ) {
          list = dynamicChoices.faculties;
        }

        if (list && list.length > 0) {
          const formula = `"${list.slice(0, 30).join(",")}"`;
          for (let rowIdx = 3; rowIdx <= 100; rowIdx++) {
            sheet.getCell(rowIdx, idx + 1).dataValidation = {
              type: "list",
              allowBlank: !col.required,
              formulae: [formula],
            };
          }
        }
      });

      res.setHeader(
        "Content-Type",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      );
      res.setHeader(
        "Content-Disposition",
        `attachment; filename=template_${module}.xlsx`,
      );

      await workbook.xlsx.write(res);
      res.end();
    } catch (err: any) {
      next(err);
    }
  };

  /**
   * Helper to parse Excel workbook or CSV using ExcelJS
   */
  private parseSpreadsheet = async (
    filePath: string,
    extension: string,
  ): Promise<any> => {
    const workbook = new ExcelJS.Workbook();
    if (extension.toLowerCase() === "csv") {
      await workbook.csv.readFile(filePath);
    } else {
      await workbook.xlsx.readFile(filePath);
    }

    const worksheet = workbook.worksheets[0];
    if (!worksheet) {
      throw new Error("Spreadsheet contains no worksheet tabs");
    }

    const headers: string[] = [];
    const headerRow = worksheet.getRow(1);
    headerRow.eachCell({ includeEmpty: true }, (cell, colNumber) => {
      headers[colNumber] = cell.value?.toString().trim() || "";
    });

    const rows: any[] = [];
    worksheet.eachRow({ includeEmpty: false }, (row, rowNumber) => {
      if (rowNumber === 1) return;

      const rowVals: any[] = [];
      let hasData = false;
      row.eachCell({ includeEmpty: true }, (cell, colNumber) => {
        const val = cell.value;
        rowVals[colNumber] = val;
        if (val !== null && val !== undefined && val !== "") {
          hasData = true;
        }
      });

      if (hasData) {
        rows.push({ rowNumber, values: rowVals, rawRow: row });
      }
    });

    return { headers, rows };
  };

  /**
   * Validates Excel rows against DB constraints and Joi schemas, returns preview array
   */
  validateImport = async (req: Request, res: Response, next: NextFunction) => {
    const filePath = req.file?.path;
    const module = req.params.module as string;
    const collegeId = req.collegeId;

    if (!filePath) {
      return res
        .status(400)
        .json({ success: false, message: "Uploaded file is required" });
    }

    try {
      const columns = getColumnsFromSwagger(module);
      if (!columns || columns.length === 0) {
        throw new Error(`Invalid import module name: '${module}'`);
      }

      const fileExtension = path.extname(req.file!.originalname).substring(1);
      const { headers: actualHeaders, rows } = await this.parseSpreadsheet(
        filePath,
        fileExtension,
      );

      // Map headers to column indices (case-insensitive)
      const headerMap: Record<string, number> = {};
      actualHeaders.forEach((h: string, idx: number) => {
        if (h) headerMap[h.toLowerCase()] = idx;
      });

      // Verify that all required headers from Swagger exist in the spreadsheet
      const missingHeaders: string[] = [];
      columns.forEach((col: any) => {
        if (col.required && headerMap[col.header.toLowerCase()] === undefined) {
          missingHeaders.push(col.header);
        }
      });

      if (missingHeaders.length > 0) {
        return res.status(400).json({
          success: false,
          message: `Excel missing required headers: ${missingHeaders.join(", ")}`,
        });
      }

      const validationResults: any[] = [];
      let validRowsCount = 0;
      let invalidRowsCount = 0;
      let duplicateCount = 0;
      let warningsCount = 0;
      let errorsCount = 0;

      // Bulk pre-fetch database context to avoid N+1 queries in loop
      const collegeDoc = await College.findById(collegeId)
        .select("departments")
        .lean();
      const departmentNames = new Set(
        (collegeDoc?.departments || [])
          .map(normalizeDepartmentName)
          .filter(Boolean),
      );

      // Extract emails, studentCodes, rollNumbers, and employeeCodes from rows to optimize DB pre-fetch
      const batchEmails: string[] = [];
      const batchStudentCodes: string[] = [];
      const batchEmployeeCodes: string[] = [];
      const batchRollNumbers: string[] = [];

      rows.forEach((row: any) => {
        if (!row || !row.values) return;
        const emailVal = headerMap["email"] !== undefined ? row.values[headerMap["email"]] : undefined;
        if (emailVal) batchEmails.push(emailVal.toString().trim());

        const parentEmailVal = headerMap["parentguardian.email"] !== undefined
          ? row.values[headerMap["parentguardian.email"]]
          : headerMap["guardian email"] !== undefined
            ? row.values[headerMap["guardian email"]]
            : undefined;
        if (parentEmailVal) batchEmails.push(parentEmailVal.toString().trim());

        const studentCodeVal = headerMap["student code"] !== undefined
          ? row.values[headerMap["student code"]]
          : headerMap["admission code"] !== undefined
            ? row.values[headerMap["admission code"]]
            : undefined;
        if (studentCodeVal) batchStudentCodes.push(studentCodeVal.toString().trim());

        const employeeCodeVal = headerMap["employee code"] !== undefined ? row.values[headerMap["employee code"]] : undefined;
        if (employeeCodeVal) batchEmployeeCodes.push(employeeCodeVal.toString().trim());

        const rollVal = headerMap["roll number"] !== undefined ? row.values[headerMap["roll number"]] : undefined;
        if (rollVal) batchRollNumbers.push(rollVal.toString().trim());
      });

      const courses = await Course.find({ collegeId }).lean();
      const faculties = await Faculty.find({ collegeId }).lean();
      const subjects = await Subject.find({ college: collegeId }).lean();

      const existingStudents =
        module === "students"
          ? await Student.find(
              { collegeId, $or: [ { studentCode: { $in: batchStudentCodes } }, { rollNumber: { $in: batchRollNumbers } } ] },
              { studentCode: 1, className: 1, section: 1, rollNumber: 1 },
            ).lean()
          : [];
      const existingUsers =
        module === "students" || module === "faculty"
          ? await User.find({ email: { $in: batchEmails } }, { email: 1 }).lean()
          : [];
      const existingFaculties =
        module === "faculty"
          ? await Faculty.find({ collegeId, employeeCode: { $in: batchEmployeeCodes } }, { employeeCode: 1 }).lean()
          : [];

      const dbStudentCodes = new Set(
        existingStudents
          .map((s) => s.studentCode?.toLowerCase().trim())
          .filter(Boolean),
      );
      const dbUserEmails = new Set(
        existingUsers.map((u) => u.email?.toLowerCase().trim()).filter(Boolean),
      );
      const dbRolls = new Set(
        existingStudents.map((s) =>
          `${s.className || ""}_${s.section || ""}_${s.rollNumber || ""}`
            .toLowerCase()
            .trim(),
        ),
      );
      const dbFacultyCodes = new Set(
        existingFaculties
          .map((f) => f.employeeCode?.toLowerCase().trim())
          .filter(Boolean),
      );

      const seenStudentRollNumbers = new Set<string>();
      const seenStudentCodes = new Set<string>();
      const seenStudentEmails = new Set<string>();
      const seenFacultyCodes = new Set<string>();
      const seenFacultyEmails = new Set<string>();

      // Validate each row
      for (const row of rows) {
        const errors: string[] = [];
        const warnings: string[] = [];
        const flatParsed: Record<string, any> = {};

        // Check if it is a sample placeholder row from the template
        const checkEmployeeCode =
          headerMap["employee code"] !== undefined
            ? row.values[headerMap["employee code"]]
            : undefined;
        const checkEmail =
          headerMap["email"] !== undefined
            ? row.values[headerMap["email"]]
            : undefined;
        const checkStudentCode =
          headerMap["student code"] !== undefined
            ? row.values[headerMap["student code"]]
            : headerMap["admission code"] !== undefined
              ? row.values[headerMap["admission code"]]
              : undefined;
        const checkSubjectCode =
          headerMap["subject code"] !== undefined
            ? row.values[headerMap["subject code"]]
            : undefined;
        const checkTeacherId =
          headerMap["assigned teacher id"] !== undefined
            ? row.values[headerMap["assigned teacher id"]]
            : undefined;

        const isSampleRow =
          (module === "faculty" &&
            (checkEmployeeCode === "EMP2025001" ||
              checkEmail === "ananya.mehta@faculty.edu")) ||
          (module === "students" &&
            (checkStudentCode === "SAMPLE-STU-001" ||
              checkStudentCode === "STUD2026001" ||
              checkEmail === "sample.student@schooldairies.com" ||
              checkEmail === "arjun.sharma@yopmail.com")) ||
          (module === "timetable" &&
            checkSubjectCode === "CS201" &&
            checkTeacherId === "EMP2025001");

        if (isSampleRow) {
          warnings.push(
            "Sample template row detected. This row will be ignored during final database commit.",
          );
        }

        columns.forEach((col: any) => {
          const colIdx = headerMap[col.header.toLowerCase()];
          if (colIdx === undefined) return;

          let cellValue = row.values[colIdx];

          if (
            cellValue &&
            typeof cellValue === "object" &&
            "hyperlink" in cellValue
          ) {
            cellValue = cellValue.text || cellValue.hyperlink;
          }

          let stringVal =
            cellValue !== undefined && cellValue !== null
              ? cellValue.toString().trim()
              : "";
          if (col.required && !stringVal) {
            errors.push(`Column '${col.header}' is required`);
          }

          if (stringVal) {
            if (col.type === "number" || col.type === "integer") {
              const num = Number(stringVal);
              if (isNaN(num)) {
                errors.push(`Column '${col.header}' must be a valid number`);
              } else {
                flatParsed[col.key] = num;
              }
            } else if (
              col.type === "date" ||
              col.key === "dob" ||
              col.key === "dateOfJoining" ||
              col.key === "admissionDate" ||
              col.key === "date"
            ) {
              let date: Date;
              if (cellValue instanceof Date) {
                date = cellValue;
              } else if (typeof cellValue === "number") {
                date = new Date((cellValue - 25569) * 86400 * 1000);
              } else {
                date = new Date(stringVal);
              }

              if (isNaN(date.getTime())) {
                errors.push(
                  `Column '${col.header}' has an invalid Date format`,
                );
              } else {
                flatParsed[col.key] = date;
              }
            } else if (col.type === "boolean" || col.key === "transportOpted") {
              const lower = stringVal.toLowerCase();
              flatParsed[col.key] =
                lower === "yes" || lower === "true" || lower === "1";
            } else if (col.type === "array") {
              if (stringVal.startsWith("[") || stringVal.startsWith("{")) {
                try {
                  flatParsed[col.key] = JSON.parse(stringVal);
                } catch (err) {
                  errors.push(
                    `Column '${col.header}' has an invalid JSON format`,
                  );
                }
              } else {
                flatParsed[col.key] = stringVal
                  .split(/[;,]/)
                  .map((s: string) => s.trim())
                  .filter(Boolean);
              }
            } else {
              flatParsed[col.key] = stringVal;
            }

            if (col.choices && col.choices.length > 0) {
              const normalizedValue = stringVal.toLowerCase();
              const matchedChoice = col.choices.find(
                (c: any) => c.toLowerCase() === normalizedValue,
              );
              if (!matchedChoice) {
                errors.push(
                  `Column '${col.header}' must be one of: ${col.choices.join(", ")}`,
                );
              } else {
                flatParsed[col.key] = matchedChoice; // preserve proper casing
              }
            }
          } else {
            flatParsed[col.key] = undefined;
          }
        });

        // Inflate dot-notation to nested objects (e.g. parentGuardian.fatherName)
        let parsedData = inflateObject(flatParsed);

        // Run DTO Joi validation
        const joiSchema = getJoiSchema(module);
        if (joiSchema) {
          // Pre-populate username if missing for students or faculty
          if (
            (module === "students" || module === "faculty") &&
            !parsedData.username &&
            parsedData.name
          ) {
            parsedData.username =
              parsedData.name.toLowerCase().replace(/\s+/g, "") +
              Math.floor(100 + Math.random() * 900);
          }

          // Pre-populate default student rollNumber if missing
          if (
            module === "students" &&
            !parsedData.rollNumber &&
            parsedData.studentCode
          ) {
            parsedData.rollNumber = parsedData.studentCode;
          }

          // Validate using Joi
          const { error, value: validatedVal } = joiSchema.validate(
            parsedData,
            { abortEarly: false, allowUnknown: true },
          );
          if (error) {
            error.details.forEach((d: any) => {
              errors.push(d.message);
            });
          } else {
            // Merge validated/coerced values back
            Object.assign(parsedData, validatedVal);
          }
        }

        // Module-specific business validations
        if (errors.length === 0) {
          if (module === "students") {
            // Validate Course reference
            if (parsedData.course) {
              const courseMatch = courses.find(
                (c) =>
                  c.courseName.toLowerCase() ===
                  parsedData.course?.toLowerCase(),
              );
              if (!courseMatch) {
                errors.push(
                  `Course '${parsedData.course}' not found in this institution`,
                );
              } else {
                parsedData.course = courseMatch._id.toString();
              }
            }

            // Validate duplicate admission code / roll number
            if (parsedData.studentCode) {
              const codeKey = parsedData.studentCode.toLowerCase().trim();
              if (seenStudentCodes.has(codeKey)) {
                errors.push(`Duplicate Student Code '${parsedData.studentCode}' in the uploaded batch`);
              } else {
                seenStudentCodes.add(codeKey);
              }
              if (dbStudentCodes.has(codeKey)) {
                errors.push(
                  `Admission Code '${parsedData.studentCode}' already exists (Duplicate student profile)`,
                );
                duplicateCount++;
              }
            }

            if (parsedData.rollNumber) {
              const rollKey = `${parsedData.className || ""}_${parsedData.section || ""}_${parsedData.rollNumber}`.toLowerCase().trim();
              if (seenStudentRollNumbers.has(rollKey)) {
                errors.push(`Duplicate Roll Number '${parsedData.rollNumber}' in the uploaded batch for this class`);
              } else {
                seenStudentRollNumbers.add(rollKey);
              }
              if (dbRolls.has(rollKey)) {
                errors.push(
                  `Roll Number '${parsedData.rollNumber}' already exists in this class`,
                );
              }
            }

            if (parsedData.email) {
              const emailKey = parsedData.email.toLowerCase().trim();
              if (seenStudentEmails.has(emailKey)) {
                errors.push(`Duplicate Email '${parsedData.email}' in the uploaded batch`);
              } else {
                seenStudentEmails.add(emailKey);
              }
              if (dbUserEmails.has(emailKey)) {
                errors.push(
                  `User credentials for email '${parsedData.email}' already exist`,
                );
              }
            }
          }

          if (module === "faculty") {
            if (parsedData.employeeCode) {
              const codeKey = parsedData.employeeCode.toLowerCase().trim();
              if (seenFacultyCodes.has(codeKey)) {
                errors.push(`Duplicate Employee Code '${parsedData.employeeCode}' in the uploaded batch`);
              } else {
                seenFacultyCodes.add(codeKey);
              }
              if (dbFacultyCodes.has(codeKey)) {
                warnings.push(
                  `Employee Code '${parsedData.employeeCode}' already exists`,
                );
                duplicateCount++;
              }
            }

            if (parsedData.email) {
              const emailKey = parsedData.email.toLowerCase().trim();
              if (seenFacultyEmails.has(emailKey)) {
                errors.push(`Duplicate Email '${parsedData.email}' in the uploaded batch`);
              } else {
                seenFacultyEmails.add(emailKey);
              }
              if (dbUserEmails.has(emailKey)) {
                warnings.push(
                  `Email address '${parsedData.email}' is already registered to another user`,
                );
              }
            }

            if (parsedData.department) {
              const normDept = normalizeDepartmentName(parsedData.department);
              if (!departmentNames.has(normDept)) {
                warnings.push(
                  `Department '${parsedData.department}' is not in the college departments list`,
                );
              }
            }

            if (parsedData.assignedSubjects) {
              const rawSubjects = Array.isArray(parsedData.assignedSubjects)
                ? parsedData.assignedSubjects
                : typeof parsedData.assignedSubjects === "string"
                ? [parsedData.assignedSubjects]
                : [];

              const cleanedSubjects: any[] = [];
              for (let i = 0; i < rawSubjects.length; i++) {
                let item = rawSubjects[i];
                if (item && typeof item === "object") {
                  // Resolve Course
                  const courseNameSearch = item.courseName || item.course;
                  if (courseNameSearch) {
                    const courseMatch = courses.find((c) =>
                      c.courseName.toLowerCase() === courseNameSearch.toLowerCase() ||
                      c._id.toString() === courseNameSearch
                    );
                    if (courseMatch) {
                      item.course = courseMatch._id.toString();
                      item.courseName = courseMatch.courseName;
                    } else {
                      errors.push(`Assigned Subject #${i + 1}: Course '${courseNameSearch}' not found in this institution`);
                    }
                  } else {
                    errors.push(`Assigned Subject #${i + 1}: Course Name/ID is required`);
                  }

                  // Resolve Subject
                  const subjectSearch = item.subjectName || item.subjectCode;
                  if (subjectSearch) {
                    const subjectMatch = subjects.find((s) =>
                      s.subjectName.toLowerCase() === subjectSearch.toLowerCase() ||
                      s.subjectCode.toLowerCase() === subjectSearch.toLowerCase()
                    );
                    if (subjectMatch) {
                      item.subjectCode = subjectMatch.subjectCode;
                      item.subjectName = subjectMatch.subjectName;
                    } else {
                      errors.push(`Assigned Subject #${i + 1}: Subject '${subjectSearch}' not found`);
                    }
                  } else {
                    errors.push(`Assigned Subject #${i + 1}: Subject Code/Name is required`);
                  }

                  // Default academic year if missing
                  if (!item.academicYear) {
                    item.academicYear = parsedData.academicYear || "2024-2028";
                  }

                  cleanedSubjects.push(item);
                } else if (typeof item === "string" && item.trim()) {
                  const searchStr = item.trim();
                  const subjectMatch = subjects.find((s) =>
                    s.subjectName.toLowerCase() === searchStr.toLowerCase() ||
                    s.subjectCode.toLowerCase() === searchStr.toLowerCase()
                  );
                  if (subjectMatch) {
                    const courseMatch = courses.find((c) =>
                      c._id.toString() === subjectMatch.course?.toString()
                    );
                    cleanedSubjects.push({
                      course: subjectMatch.course ? subjectMatch.course.toString() : "",
                      courseName: courseMatch ? courseMatch.courseName : "Unknown Course",
                      subjectCode: subjectMatch.subjectCode,
                      subjectName: subjectMatch.subjectName,
                      academicYear: parsedData.academicYear || "2024-2028",
                      assignedAt: new Date()
                    });
                  } else {
                    errors.push(`Assigned Subject: '${searchStr}' not found in database`);
                  }
                }
              }
              parsedData.assignedSubjects = cleanedSubjects;
            }
          }

          if (module === "timetable") {
            if (parsedData.course) {
              const courseMatch = courses.find(
                (c) =>
                  c.courseName.toLowerCase() ===
                  parsedData.course?.toLowerCase(),
              );
              if (!courseMatch) {
                errors.push(`Course '${parsedData.course}' not found`);
              } else {
                parsedData.course = courseMatch._id.toString();
              }
            }

            if (parsedData.assignedTeacherId) {
              const teacherMatch = faculties.find(
                (f) => f.employeeCode === parsedData.assignedTeacherId,
              );
              if (!teacherMatch) {
                errors.push(
                  `Faculty employee code '${parsedData.assignedTeacherId}' not found`,
                );
              } else {
                parsedData.assignedTeacherId = teacherMatch._id.toString();
              }
            }

            if (parsedData.subjectCode) {
              const subjectMatch = subjects.find(
                (s) =>
                  s.subjectCode.toLowerCase() ===
                  parsedData.subjectCode?.toLowerCase(),
              );
              if (!subjectMatch) {
                errors.push(
                  `Subject code '${parsedData.subjectCode}' not registered`,
                );
              }
            }

            // Conflict timetable checks
            if (
              parsedData.course &&
              parsedData.assignedTeacherId &&
              parsedData.dayOfWeek &&
              parsedData.startTime &&
              parsedData.endTime
            ) {
              const startTotal = this.timeToMinutes(parsedData.startTime);
              const endTotal = this.timeToMinutes(parsedData.endTime);

              if (endTotal <= startTotal) {
                errors.push("End Time must be after Start Time");
              } else {
                // Room conflict check
                if (parsedData.room) {
                  const roomConflict = await Class.findOne({
                    collegeId,
                    dayOfWeek: parsedData.dayOfWeek,
                    room: parsedData.room,
                    startTime: { $lt: parsedData.endTime },
                    endTime: { $gt: parsedData.startTime },
                  });
                  if (roomConflict) {
                    warnings.push(
                      `Room conflict in room '${parsedData.room}' at this time slot`,
                    );
                  }
                }

                // Teacher conflict check
                const teacherConflict = await Class.findOne({
                  collegeId,
                  dayOfWeek: parsedData.dayOfWeek,
                  assignedTeacherId: parsedData.assignedTeacherId,
                  startTime: { $lt: parsedData.endTime },
                  endTime: { $gt: parsedData.startTime },
                });
                if (teacherConflict) {
                  warnings.push(
                    `Teacher conflict: Faculty member is already assigned to a class in this timeslot`,
                  );
                }
              }
            }
          }
        }

        const isValid = errors.length === 0;
        if (isValid) validRowsCount++;
        else invalidRowsCount++;

        warningsCount += warnings.length;
        errorsCount += errors.length;

        validationResults.push({
          rowNumber: row.rowNumber,
          status: isValid ? "valid" : "invalid",
          errors,
          warnings,
          data: parsedData,
        });
      }

      return res.status(200).json({
        success: true,
        totalRows: rows.length,
        validRowsCount,
        invalidRowsCount,
        validCount: validRowsCount,
        invalidCount: invalidRowsCount,
        duplicateCount,
        warningsCount,
        errorsCount,
        rows: validationResults,
        preview: validationResults,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    } finally {
      if (filePath && fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
  };

  /**
   * Commits the Excel import data to the database with rollback configuration
   */
  submitImport = async (req: Request, res: Response, next: NextFunction) => {
    const module = req.params.module as string;
    const collegeId = req.collegeId;
    const { rows, duplicateHandling, rollbackOnError } = req.body;

    if (!Array.isArray(rows) || rows.length === 0) {
      return res
        .status(400)
        .json({ success: false, message: "Import rows array is required" });
    }

    try {
      // Create a Pending ImportHistory record
      const historyLog = new ImportHistory({
        userId: req.user.id,
        username: req.user.username,
        collegeId,
        branchId: req.branchId || undefined,
        module,
        fileName: req.body.fileName || `import_${module}.xlsx`,
        totalRows: rows.length,
        imported: 0,
        failed: 0,
        skipped: 0,
        durationMs: 0,
        progressPercent: 0,
        status: "Pending",
        rowErrors: [],
        rows: [],
        duplicateHandling: duplicateHandling || "Skip",
        rollbackOnError: rollbackOnError !== false,
      });
      await historyLog.save();

      // Write rows to local JSON file
      const importsDir = path.join(process.cwd(), "uploads", "imports");
      if (!fs.existsSync(importsDir)) {
        fs.mkdirSync(importsDir, { recursive: true });
      }
      const filePath = path.join(importsDir, `import_${historyLog._id}.json`);
      fs.writeFileSync(filePath, JSON.stringify(rows));

      // Enqueue the job in BullMQ
      await addBulkImportJob({
        historyId: historyLog._id.toString(),
        module,
        rows: undefined,
        duplicateHandling,
        rollbackOnError,
        collegeId: collegeId ? collegeId.toString() : "",
        user: {
          id: req.user.id,
          username: req.user.username,
          role: req.user.role,
        },
        branchId: req.branchId ? req.branchId.toString() : undefined,
        fileName: req.body.fileName || `import_${module}.xlsx`,
      });

      return res.status(200).json({
        success: true,
        message: `Import process started: enqueued in queue for background processing.`,
        historyId: historyLog._id,
        imported: 0,
        failed: 0,
        skipped: 0,
        warningsCount: 0,
        processingTimeMs: 0,
      });
    } catch (error: any) {
      return res.status(500).json({
        success: false,
        message: `Import queuing failed: ${error.message}`,
      });
    }
  };

  /**
   * Generates a downloadable Excel containing error reports
   */
  downloadErrorReport = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const { errors } = req.body;
      if (!Array.isArray(errors)) {
        return res
          .status(400)
          .json({ success: false, message: "Errors list is required" });
      }

      const workbook = new ExcelJS.Workbook();
      const sheet = workbook.addWorksheet("Error Report");

      const headers = [
        "Row Number",
        "Column",
        "Entered Value",
        "Expected Value",
        "Error Message",
      ];
      const headerRow = sheet.addRow(headers);
      headerRow.font = { bold: true, color: { argb: "FFFFFFFF" } };
      headerRow.eachCell((cell) => {
        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: "FFE11D48" }, // Red Alert Theme
        };
      });

      errors.forEach((err) => {
        sheet.addRow([
          err.rowNumber,
          err.column || "All",
          err.enteredValue || "N/A",
          err.expectedValue || "Valid Data",
          err.message || "Unknown error",
        ]);
      });

      res.setHeader(
        "Content-Type",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      );
      res.setHeader(
        "Content-Disposition",
        "attachment; filename=import_error_report.xlsx",
      );

      await workbook.xlsx.write(res);
      res.end();
    } catch (err) {
      next(err);
    }
  };

  /**
   * Fetch all logs
   */
  getImportHistory = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const collegeId = req.collegeId;
      const history = await ImportHistory.find({ collegeId })
        .sort({ createdAt: -1 })
        .populate("userId", "username email")
        .lean();

      return res.status(200).json({
        success: true,
        results: history.length,
        data: history,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  };

  /**
   * Helper: Parse hh:mm format to total minutes for conflict comparisons
   */
  private timeToMinutes(timeStr: string): number {
    const parts = timeStr.split(":");
    const h = Number(parts[0]) || 0;
    const m = Number(parts[1]) || 0;
    return h * 60 + m;
  }
}

export default new ImportService();
