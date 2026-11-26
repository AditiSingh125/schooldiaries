import dotenv from "dotenv";
import mongoose from "mongoose";
import ExcelJS from "exceljs";
import fs from "fs";
import path from "path";
import { getColumnsFromSwagger } from "../src/models/importModels/importService";
import { Student, User, Course } from "../lib/models";

dotenv.config();

const PORT = process.env.PORT || 8000;
const BASE_URL = `http://localhost:${PORT}/api`;

async function testBulkImport() {
  let tempFilePath = path.join(__dirname, "test_bulk_students.xlsx");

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

    // 3. Generate Mock Excel Sheet using getColumnsFromSwagger
    console.log("Generating test Excel spreadsheet...");
    const columns = getColumnsFromSwagger("students");
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("Students Template");

    // Add Headers
    const headers = columns.map((col: any) => col.header);
    sheet.addRow(headers);

    // Prepare student data row
    const testData: Record<string, any> = {
      "username": "test_bulk_student",
      "studentCode": "TEST_BULK_STU_12345",
      "rollNumber": "TEST_BULK_REG2025001",
      "name": "Test Bulk Student",
      "dob": "2005-06-15",
      "gender": "Male",
      "bloodGroup": "O+",
      "nationality": "Indian",
      "religion": "Hinduism",
      "category": "General",
      "aadharNo": "123456789012",
      "email": "test_bulk_student@student.edu",
      "contactNo": "919123456789",
      "address": "12 MG Road, Bengaluru",
      "city": "Bengaluru",
      "state": "Karnataka",
      "country": "India",
      "pincode": "560001",
      "parentGuardian.fatherName": "Mr. Sharma",
      "parentGuardian.motherName": "Mrs. Sharma",
      "parentGuardian.guardianName": "Mr. Anand",
      "parentGuardian.guardianRelation": "Uncle",
      "parentGuardian.contactNo": "919876543210",
      "parentGuardian.alternateContactNo": "919876543211",
      "parentGuardian.email": "sharma@parent.com",
      "parentGuardian.occupation": "Business",
      "parentGuardian.annualIncome": 500000,
      "course": "B.Tech Computer Science",
      "className": "10th Class",
      "section": "A",
      "currentSemester": 3,
      "academicYear": "2024-2028",
      "hostelStatus": "Day Scholar",
      "hostelRoomNo": "202-B",
      "transportOpted": "No",
      "transportRoute": "Route 5",
      "admissionDate": "2024-08-01",
      "remarks": "Onboarded via test script",
    };

    const rowValues = columns.map((col: any) => testData[col.key] !== undefined ? testData[col.key] : "");
    sheet.addRow(rowValues);

    await workbook.xlsx.writeFile(tempFilePath);
    console.log(`Excel spreadsheet written to ${tempFilePath}`);

    // 4. Call /api/bulk/students/validate
    console.log("Calling /bulk/students/validate...");
    const formData = new FormData();
    const fileBuffer = fs.readFileSync(tempFilePath);
    const fileBlob = new Blob([fileBuffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    formData.append("excelFile", fileBlob, "test_bulk_students.xlsx");

    const validateRes = await fetch(`${BASE_URL}/bulk/students/validate`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
        "x-college-id": course.collegeId ? course.collegeId.toString() : "",
      },
      body: formData,
    });

    console.log("Validation status:", validateRes.status);
    const validateData = await validateRes.json() as any;
    console.log("Validation Response summary:");
    console.log(`- success: ${validateData.success}`);
    console.log(`- totalRows: ${validateData.totalRows}`);
    console.log(`- validRowsCount: ${validateData.validRowsCount}`);
    console.log(`- invalidRowsCount: ${validateData.invalidRowsCount}`);
    console.log(`- errorsCount: ${validateData.errorsCount}`);
    console.log(`- warningsCount: ${validateData.warningsCount}`);

    if (validateData.invalidRowsCount > 0 || (validateData.rows && validateData.rows[0]?.errors?.length > 0)) {
      console.error("Validation failed. Errors:");
      console.log(JSON.stringify(validateData.rows, null, 2));
      return;
    }

    // 5. Call /api/bulk/students/import
    console.log("Calling /bulk/students/import...");
    const importRes = await fetch(`${BASE_URL}/bulk/students/import`, {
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
        fileName: "test_bulk_students.xlsx"
      }),
    });

    console.log("Import status:", importRes.status);
    const importData = await importRes.json() as any;
    console.log("Import Response:", JSON.stringify(importData, null, 2));

    // 6. Verify in DB
    console.log("Verifying record in database...");
    const checkStudent = await Student.findOne({ studentCode: "TEST_BULK_STU_12345" });
    if (checkStudent) {
      console.log("🎉 Student verified in DB successfully!");
      console.log("- Name:", checkStudent.name);
      console.log("- Parent Guardian:", JSON.stringify(checkStudent.parentGuardian, null, 2));
      console.log("- Course:", checkStudent.course);
      console.log("- Admission Date:", checkStudent.admissionDate);

      // Verify User document
      const checkUser = await User.findOne({ email: "test_bulk_student@student.edu" });
      if (checkUser) {
        console.log("🎉 User verified in DB successfully!");
        console.log("- Username:", checkUser.username);
        console.log("- Role:", checkUser.role);
      } else {
        console.error("❌ User not found in DB!");
      }
    } else {
      console.error("❌ Student record not found in database after import!");
    }

    // 7. Cleanup
    console.log("Cleaning up test records from database...");
    const delStudent = await Student.deleteMany({ studentCode: "TEST_BULK_STU_12345" });
    const delUser = await User.deleteMany({ email: "test_bulk_student@student.edu" });
    console.log(`Deleted: ${delStudent.deletedCount} student(s) and ${delUser.deletedCount} user(s).`);

  } catch (err: any) {
    console.error("Execution error:", err);
  } finally {
    if (fs.existsSync(tempFilePath)) {
      fs.unlinkSync(tempFilePath);
      console.log("Cleaned up local Excel file.");
    }
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB.");
  }
}

testBulkImport();
