import dotenv from "dotenv";
import mongoose from "mongoose";
import ExcelJS from "exceljs";
import fs from "fs";
import path from "path";
import { Student, User, Course } from "../lib/models";

dotenv.config();

const PORT = process.env.PORT || 8000;
const BASE_URL = `http://localhost:${PORT}/api`;

async function runVerification() {
  const tempTemplatePath = path.join(__dirname, "downloaded_template_students.xlsx");
  const tempUploadPath = path.join(__dirname, "test_bulk_students_run.xlsx");

  try {
    // 1. Connect to MongoDB
    console.log("Connecting to MongoDB...");
    await mongoose.connect(process.env.MONGO_URI!);
    console.log("Connected to MongoDB.");

    // Verify course exists
    const course = await Course.findOne({ courseName: "B.Tech Computer Science" });
    if (!course) {
      console.error("Test Course 'B.Tech Computer Science' not found in database.");
      return;
    }
    console.log("Found Course:", course.courseName, "ID:", course._id);

    // 2. Obtain Authentication Token
    console.log("Logging in as Super Admin...");
    const loginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: process.env.SUPER_ADMIN_EMAIL || "deepak.jha@yopmail.com",
        password: process.env.SUPER_ADMIN_PASSWORD || "9876543210",
      }),
    });

    if (!loginRes.ok) {
      console.error("Login failed:", await loginRes.text());
      return;
    }

    const { token } = await loginRes.json() as any;
    console.log("Login successful. Token obtained.");

    // 3. Download the Student Template and Verify Sample Student Code is SAMPLE-STU-001
    console.log("Downloading template from /bulk/students/template...");
    const templateRes = await fetch(`${BASE_URL}/bulk/students/template`, {
      headers: {
        "Authorization": `Bearer ${token}`,
        "x-college-id": course.collegeId ? course.collegeId.toString() : "",
      }
    });

    if (!templateRes.ok) {
      console.error("Template download failed:", await templateRes.text());
      return;
    }

    const arrayBuffer = await templateRes.arrayBuffer();
    fs.writeFileSync(tempTemplatePath, Buffer.from(arrayBuffer));
    console.log(`Template saved to ${tempTemplatePath}`);

    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(tempTemplatePath);
    const worksheet = workbook.worksheets[0];
    const headerRow = worksheet.getRow(1).values as any[];
    const sampleRow = worksheet.getRow(2).values as any[];

    // Find studentCode column index (1-based)
    const headers = headerRow.slice(1).map(h => h?.toString());
    const studentCodeIdx = headers.indexOf("Student Code") + 1;
    const emailIdx = headers.indexOf("Email") + 1;

    console.log("Template Sample Data Verification:");
    const sampleStudentCode = worksheet.getRow(2).getCell(studentCodeIdx).value?.toString();
    const sampleEmail = worksheet.getRow(2).getCell(emailIdx).value?.toString();
    console.log(`- Sample Student Code: ${sampleStudentCode}`);
    console.log(`- Sample Email: ${sampleEmail}`);

    if (sampleStudentCode === "SAMPLE-STU-001" && sampleEmail === "sample.student@schooldairies.com") {
      console.log("🎉 SUCCESS: Template sample data updated correctly to SAMPLE-STU-001 / sample.student@schooldairies.com");
    } else {
      console.error("❌ FAILURE: Template sample data was not updated correctly!");
      return;
    }

    // 4. Validate that a spreadsheet containing SAMPLE-STU-001 is skipped during import
    console.log("Testing validation of sample row...");
    const validateRes = await fetch(`${BASE_URL}/bulk/students/validate`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
        "x-college-id": course.collegeId ? course.collegeId.toString() : "",
      },
      body: (() => {
        const fd = new FormData();
        const fileBuffer = fs.readFileSync(tempTemplatePath);
        const fileBlob = new Blob([fileBuffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
        fd.append("excelFile", fileBlob, "template_students.xlsx");
        return fd;
      })()
    });

    console.log("Validation status (Sample):", validateRes.status);
    const validateData = await validateRes.json() as any;
    console.log("- warnings:", JSON.stringify(validateData.rows?.[0]?.warnings));

    const hasSampleWarning = validateData.rows?.[0]?.warnings?.[0]?.includes("Sample template row detected");
    if (hasSampleWarning) {
      console.log("🎉 SUCCESS: Validation correctly identified sample row and issued warning!");
    } else {
      console.error("❌ FAILURE: Validation did not warn about sample row!");
      return;
    }

    // Call import to verify it gets skipped
    console.log("Testing import of sample row...");
    const importSampleRes = await fetch(`${BASE_URL}/bulk/students/import`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
        "x-college-id": course.collegeId ? course.collegeId.toString() : "",
      },
      body: JSON.stringify({
        rows: validateData.rows,
        duplicateHandling: "Skip",
        rollbackOnError: true,
        fileName: "template_students.xlsx"
      })
    });
    const importSampleData = await importSampleRes.json() as any;
    console.log("Import response (Sample):", JSON.stringify(importSampleData));

    if (importSampleData.skipped === 1 && importSampleData.imported === 0) {
      console.log("🎉 SUCCESS: Import successfully skipped the sample template row!");
    } else {
      console.error("❌ FAILURE: Import did not skip the sample row!");
      return;
    }

    // 5. Test importing a new student STU-12347 (which should NOT be skipped)
    console.log("Creating a mock spreadsheet with STU-12347 to import...");
    const uploadWorkbook = new ExcelJS.Workbook();
    const uploadSheet = uploadWorkbook.addWorksheet("Students Template");
    uploadSheet.addRow(headerRow.slice(1)); // copy headers
    
    // Create new data row
    const testData = [...sampleRow.slice(1)];
    testData[studentCodeIdx - 1] = "STU-12347";
    testData[emailIdx - 1] = "arnav.sharma@student.edu";
    // Find Roll Number header
    const rollNumIdx = headers.indexOf("Roll Number") + 1;
    testData[rollNumIdx - 1] = "REG2025003";
    // Find Course header
    const courseHeaderIdx = headers.indexOf("Course") + 1;
    testData[courseHeaderIdx - 1] = "B.Tech Computer Science";

    uploadSheet.addRow(testData);
    await uploadWorkbook.xlsx.writeFile(tempUploadPath);
    console.log(`Mock upload file saved to ${tempUploadPath}`);

    console.log("Validating STU-12347 upload file...");
    const uploadValidateRes = await fetch(`${BASE_URL}/bulk/students/validate`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
        "x-college-id": course.collegeId ? course.collegeId.toString() : "",
      },
      body: (() => {
        const fd = new FormData();
        const fileBuffer = fs.readFileSync(tempUploadPath);
        const fileBlob = new Blob([fileBuffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
        fd.append("excelFile", fileBlob, "test_bulk_students_run.xlsx");
        return fd;
      })()
    });

    const uploadValidateData = await uploadValidateRes.json() as any;
    console.log("Validation details (STU-12347):", JSON.stringify(uploadValidateData.rows?.[0]));

    if (uploadValidateData.rows?.[0]?.errors?.length > 0) {
      console.error("❌ FAILURE: Validation failed for STU-12347!");
      return;
    }

    console.log("Importing STU-12347...");
    const importRes = await fetch(`${BASE_URL}/bulk/students/import`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
        "x-college-id": course.collegeId ? course.collegeId.toString() : "",
      },
      body: JSON.stringify({
        rows: uploadValidateData.rows,
        duplicateHandling: "Skip",
        rollbackOnError: true,
        fileName: "test_bulk_students_run.xlsx"
      })
    });

    const importData = await importRes.json() as any;
    console.log("Import Response (STU-12347):", JSON.stringify(importData));

    if (importData.imported === 1) {
      console.log("🎉 SUCCESS: Student STU-12347 successfully imported!");
    } else {
      console.error("❌ FAILURE: Student STU-12347 was not imported!");
      return;
    }

    // Verify in database
    const verifyStudent = await Student.findOne({ studentCode: "STU-12347" });
    if (verifyStudent) {
      console.log("🎉 SUCCESS: Verified student STU-12347 in database.");
    } else {
      console.error("❌ FAILURE: Student STU-12347 not found in DB after import!");
    }

    // Clean up
    console.log("Cleaning up imported student STU-12347 and user...");
    const delStudent = await Student.deleteMany({ studentCode: "STU-12347" });
    const delUser = await User.deleteMany({ email: "arnav.sharma@student.edu" });
    console.log(`Deleted ${delStudent.deletedCount} student(s) and ${delUser.deletedCount} user(s).`);

  } catch (err: any) {
    console.error("Verification failed with error:", err);
  } finally {
    if (fs.existsSync(tempTemplatePath)) fs.unlinkSync(tempTemplatePath);
    if (fs.existsSync(tempUploadPath)) fs.unlinkSync(tempUploadPath);
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB.");
  }
}

runVerification();
