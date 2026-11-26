import dotenv from "dotenv";
import mongoose from "mongoose";

dotenv.config();

const PORT = process.env.PORT || 8000;
const BASE_URL = `http://localhost:${PORT}/api`;

async function testCreateSingleStudent() {
  try {
    // 1. Obtain Authentication Token
    console.log("Logging in...");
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

    // 2. Fetch all courses in the DB to see if 665a1b2c3d4e5f6789012345 exists, and if not, pick an existing course
    const coursesRes = await fetch(`${BASE_URL}/courses`, {
      headers: { "Authorization": `Bearer ${token}` }
    });
    if (!coursesRes.ok) {
      console.error("Failed to fetch courses:", await coursesRes.text());
      return;
    }
    const coursesData = await coursesRes.json() as any;
    const courses = coursesData.data || [];
    console.log(`Found ${courses.length} courses in DB.`);
    
    let courseId = "665a1b2c3d4e5f6789012345";
    let collegeId = "";
    let branchId = "";
    if (courses.length > 0) {
      const match = courses.find((c: any) => c._id === courseId);
      if (!match) {
        console.log(`Course ${courseId} not found in DB. Using first available course ID: ${courses[0]._id} (${courses[0].courseName})`);
        courseId = courses[0]._id;
        collegeId = courses[0].collegeId || "";
        branchId = courses[0].schoolId || "";
      } else {
        collegeId = match.collegeId || "";
        branchId = match.schoolId || "";
      }
    }

    console.log(`Using College ID: ${collegeId}, Branch ID: ${branchId}`);

    // 3. Construct form-data matching the Swagger fields exactly
    const boundary = "----WebKitFormBoundary7MA4YWxkTrZu0gW";
    const parentGuardian = {
      contactNo: "919876543210",
      fatherName: "Mr. Sharma",
      alternateContactNo: "919876543211",
      annualIncome: 500000,
      occupation: "Business",
      guardianRelation: "Uncle",
      motherName: "Mrs. Sharma",
      email: "sharma@parent.com",
      guardianName: "Mr. Anand"
    };

    // Use a unique studentCode, rollNumber, and email
    const uniqueSuffix = Date.now().toString().slice(-6);
    const fields: Record<string, any> = {
      username: `rahul.sharma.${uniqueSuffix}`,
      email: `rahul.sharma.${uniqueSuffix}@student.edu`,
      studentCode: `STU-${uniqueSuffix}`,
      rollNumber: `REG-${uniqueSuffix}`,
      name: "Rahul Sharma Test",
      dob: "2005-06-15",
      gender: "Male",
      bloodGroup: "O+",
      nationality: "Indian",
      religion: "Hinduism",
      category: "General",
      aadharNo: "123456789012",
      contactNo: "919123456789",
      address: "12 MG Road, Bengaluru",
      city: "Bengaluru",
      state: "Karnataka",
      country: "India",
      pincode: "560001",
      parentGuardian: JSON.stringify(parentGuardian),
      course: courseId,
      className: "10th Class",
      section: "A",
      currentSemester: "3",
      academicYear: "2024-2028",
      hostelStatus: "Day Scholar",
      hostelRoomNo: "202-B",
      transportOpted: "false",
      transportRoute: "Route 5",
      admissionDate: "2024-08-01",
      remarks: "Onboarded via portal"
    };

    // Construct Multipart Form-Data payload manually for node fetch
    let bodyParts = "";
    for (const [key, val] of Object.entries(fields)) {
      bodyParts += `--${boundary}\r\n`;
      bodyParts += `Content-Disposition: form-data; name="${key}"\r\n\r\n`;
      bodyParts += `${val}\r\n`;
    }
    bodyParts += `--${boundary}--\r\n`;

    console.log("Creating student...");
    const createRes = await fetch(`${BASE_URL}/students`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": `multipart/form-data; boundary=${boundary}`,
        "x-college-id": collegeId,
        "x-branch-id": branchId
      },
      body: bodyParts
    });

    console.log("Create Student Status:", createRes.status);
    const resText = await createRes.text();
    console.log("Create Student Response:", resText);

  } catch (err: any) {
    console.error("Test error:", err);
  }
}

testCreateSingleStudent();
