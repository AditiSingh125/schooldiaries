import dotenv from "dotenv";
import mongoose from "mongoose";
import ExcelJS from "exceljs";
import fs from "fs";
import path from "path";
import { getColumnsFromSwagger } from "../src/models/importModels/importService";
import { Faculty, User, Course, Subject } from "../lib/models";

dotenv.config();

const PORT = process.env.PORT || 8000;
const BASE_URL = `http://localhost:${PORT}/api`;

async function testFacultyBulkImport() {
  let tempFilePath = path.join(__dirname, "test_bulk_faculty.xlsx");

  try {
    // 1. Connect to MongoDB
    console.log("Connecting to MongoDB...");
    await mongoose.connect(process.env.MONGO_URI!);
    console.log("Connected to MongoDB.");

    // Fetch a course
    const course = await Course.findOne({ courseName: "B.Tech Computer Science" }) || await Course.findOne();
    if (!course) {
      console.error("No Course found in database.");
      return;
    }
    console.log("Found Course:", course.courseName, "ID:", course._id);

    // Create a temporary Subject linked to this course and college
    console.log("Creating temporary Subject for testing...");
    const subject = new Subject({
      subjectCode: "TEST_BULK_SUB_12345",
      subjectName: "Test Bulk Subject",
      semester: "3",
      creditHours: 4,
      course: course._id,
      college: course.collegeId
    });
    await subject.save();
    console.log("Temporary Subject created:", subject.subjectName, "Code:", subject.subjectCode);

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
    const columns = getColumnsFromSwagger("faculty");
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("Faculty Template");

    // Add Headers
    const headers = columns.map((col: any) => col.header);
    sheet.addRow(headers);

    // Prepare row 1: assignedSubjects as JSON (courseName & subjectName only)
    const testData1: Record<string, any> = {
      "username": "test_bulk_faculty_1",
      "email": "test_bulk_faculty_1@faculty.edu",
      "employeeCode": "TEST_BULK_EMP_12345",
      "name": "Test Bulk Faculty One",
      "dob": "1985-03-20",
      "gender": "Male",
      "bloodGroup": "A+",
      "nationality": "Indian",
      "contactNo": "919123456701",
      "alternateContactNo": "919876543201",
      "address": "45 Knowledge Park, Bengaluru",
      "city": "Bengaluru",
      "state": "Karnataka",
      "country": "India",
      "pincode": "560001",
      "department": "Computer Science",
      "designation": "Assistant Professor",
      "employmentType": "Full Time",
      "dateOfJoining": "2020-07-01",
      "assignedSubjects": JSON.stringify([{
        "courseName": course.courseName,
        "subjectName": subject.subjectName,
        "academicYear": "2024-2028"
      }]),
    };

    // Prepare row 2: assignedSubjects as a flat string (subjectName)
    const testData2: Record<string, any> = {
      "username": "test_bulk_faculty_2",
      "email": "test_bulk_faculty_2@faculty.edu",
      "employeeCode": "TEST_BULK_EMP_12346",
      "name": "Test Bulk Faculty Two",
      "dob": "1988-05-15",
      "gender": "Female",
      "bloodGroup": "B+",
      "nationality": "Indian",
      "contactNo": "919123456702",
      "alternateContactNo": "919876543202",
      "address": "46 Knowledge Park, Bengaluru",
      "city": "Bengaluru",
      "state": "Karnataka",
      "country": "India",
      "pincode": "560001",
      "department": "Computer Science",
      "designation": "Assistant Professor",
      "employmentType": "Full Time",
      "dateOfJoining": "2021-08-01",
      "assignedSubjects": subject.subjectName,
    };

    const rowValues1 = columns.map((col: any) => testData1[col.key] !== undefined ? testData1[col.key] : "");
    sheet.addRow(rowValues1);

    const rowValues2 = columns.map((col: any) => testData2[col.key] !== undefined ? testData2[col.key] : "");
    sheet.addRow(rowValues2);

    await workbook.xlsx.writeFile(tempFilePath);
    console.log(`Excel spreadsheet written to ${tempFilePath}`);

    // 4. Call /api/bulk/faculty/validate
    console.log("Calling /bulk/faculty/validate...");
    const formData = new FormData();
    const fileBuffer = fs.readFileSync(tempFilePath);
    const fileBlob = new Blob([fileBuffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    formData.append("excelFile", fileBlob, "test_bulk_faculty.xlsx");

    const validateRes = await fetch(`${BASE_URL}/bulk/faculty/validate`, {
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

    if (validateData.invalidRowsCount > 0) {
      console.error("Validation failed. Errors:");
      console.log(JSON.stringify(validateData.rows, null, 2));
      return;
    }

    // 5. Call /api/bulk/faculty/import
    console.log("Calling /bulk/faculty/import...");
    const importRes = await fetch(`${BASE_URL}/bulk/faculty/import`, {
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
        fileName: "test_bulk_faculty.xlsx"
      }),
    });

    console.log("Import status:", importRes.status);
    const importData = await importRes.json() as any;
    console.log("Import Response:", JSON.stringify(importData, null, 2));

    // 6. Verify in DB
    console.log("Verifying records in database...");
    const fac1 = await Faculty.findOne({ employeeCode: "TEST_BULK_EMP_12345" });
    const fac2 = await Faculty.findOne({ employeeCode: "TEST_BULK_EMP_12346" });

    if (fac1 && fac2) {
      console.log("🎉 Both Faculty profiles verified in DB successfully!");
      console.log("- Faculty 1 assignedSubjects:", JSON.stringify(fac1.assignedSubjects, null, 2));
      console.log("- Faculty 2 assignedSubjects:", JSON.stringify(fac2.assignedSubjects, null, 2));

      if (
        fac1.assignedSubjects?.[0]?.course?.toString() === course._id.toString() &&
        fac1.assignedSubjects?.[0]?.subjectCode === subject.subjectCode &&
        fac2.assignedSubjects?.[0]?.course?.toString() === course._id.toString() &&
        fac2.assignedSubjects?.[0]?.subjectCode === subject.subjectCode
      ) {
        console.log("🎉 assignedSubjects resolved perfectly for both formats!");
      } else {
        console.error("❌ assignedSubjects mapping verification failed!");
      }
    } else {
      console.error("❌ Faculty records not found in database after import!");
    }

    // 7. Cleanup
    console.log("Cleaning up test records from database...");
    const delFac = await Faculty.deleteMany({ employeeCode: { $in: ["TEST_BULK_EMP_12345", "TEST_BULK_EMP_12346"] } });
    const delUser = await User.deleteMany({ email: { $in: ["test_bulk_faculty_1@faculty.edu", "test_bulk_faculty_2@faculty.edu"] } });
    const delSub = await Subject.deleteOne({ _id: subject._id });
    console.log(`Deleted: ${delFac.deletedCount} faculty profile(s), ${delUser.deletedCount} user(s), and ${delSub.deletedCount} subject(s).`);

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

testFacultyBulkImport();
