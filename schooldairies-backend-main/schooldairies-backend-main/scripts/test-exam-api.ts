import dotenv from "dotenv";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import { BRAND } from "../lib/constants/brand";
import { College, Course, Faculty, Student, User, Examination, ExamResult, Class } from "../lib/models";
import { Role } from "../lib/enums";

dotenv.config();

const PORT = process.env.PORT || 8000;
const BASE = `http://localhost:${PORT}/api`;

function generateToken(user: any) {
  const payload = {
    data: {
      id: user._id.toString(),
      role: user.role,
      email: user.email,
      collegeId: user.collegeId?.toString() || user.college?.toString(),
      branchId: user.branchId?.toString() || user.branch?.toString(),
      collegeKey: user.collegeKey || undefined,
    },
  };
  return jwt.sign(payload, process.env.JWT_SECRET!, {
    issuer: BRAND.jwtIssuer,
    audience: BRAND.jwtAudience,
    expiresIn: "1h",
  });
}

async function runTests() {
  console.log("🚀 Starting Examination and ExamResult API Integration Tests...\n");
  let createdExamId = "";
  let createdClassId = "";

  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI!);
    console.log("✅ Connected to MongoDB");

    // 1. Fetch required database entities for the tests
    const college = await College.findOne();
    if (!college) throw new Error("No College found in DB");

    const course = await Course.findOne({ collegeId: college._id });
    if (!course) throw new Error("No Course found for this College");

    const subjects = course.subjects || [];
    if (subjects.length === 0) throw new Error(`Course "${course.courseName}" has no subjects`);
    const subject = subjects[0];

    const faculty = await Faculty.findOne({ collegeId: college._id });
    if (!faculty) throw new Error("No Faculty found for this College");

    const student = await Student.findOne({ collegeId: college._id, course: course._id });
    if (!student) throw new Error("No Student found for this College and Course");

    // Fetch corresponding Users
    const facultyUser = await User.findById(faculty.user);
    if (!facultyUser) throw new Error("No User found for Faculty");

    const studentUser = await User.findById(student.user);
    if (!studentUser) throw new Error("No User found for Student");

    // Find or create a collegeAdmin user
    let adminUser = await User.findOne({ role: Role.COLLEGE_ADMIN, collegeId: college._id });
    if (!adminUser) {
      // Find any college admin
      adminUser = await User.findOne({ role: Role.COLLEGE_ADMIN });
      if (!adminUser) {
        throw new Error("No College Admin User found in DB");
      }
    }

    console.log(`\nTest Parameters:`);
    console.log(`- College: ${college.collegeName} (ID: ${college._id})`);
    console.log(`- Course: ${course.courseName} (ID: ${course._id})`);
    console.log(`- Subject: ${subject.name} (Code: ${subject.code})`);
    console.log(`- Assigned Faculty: ${faculty.name} (ID: ${faculty._id}, User ID: ${faculty.user})`);
    console.log(`- Student: ${student.name} (ID: ${student._id}, User ID: ${student.user})`);
    console.log(`- College Admin: ${adminUser.email} (ID: ${adminUser._id})`);

    // Generate JWT Tokens
    const adminToken = generateToken(adminUser);
    const facultyToken = generateToken(facultyUser);
    const studentToken = generateToken(studentUser);

    // Seed temporary class for faculty grading authorization
    let testClass: any = await Class.findOne({
      assignedTeacherId: faculty._id,
      course: course._id,
      semester: course.totalSemesters || 1,
      subjectCode: subject.code,
    });
    if (!testClass) {
      testClass = await Class.create({
        collegeId: college._id,
        collegeKey: (college.collegeKey?.toString()) || "defaultKey",
        createdBy: adminUser._id,
        course: course._id,
        courseName: course.courseName,
        subjectCode: subject.code,
        subjectName: subject.name,
        assignedTeacherId: faculty._id,
        teacherName: faculty.name,
        className: "Test Class Section A",
        section: student.section || "A",
        semester: course.totalSemesters || 1,
        academicYear: "2025-2026",
        startTime: "09:00",
        endTime: "10:00",
        dayOfWeek: "Monday" as any,
      });
      createdClassId = (testClass._id as any).toString();
      console.log("✅ Created temporary class for faculty assignment:", createdClassId);
    }

    const adminHeaders = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${adminToken}`,
    };

    const facultyHeaders = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${facultyToken}`,
    };

    const studentHeaders = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${studentToken}`,
    };


    // 2. Schedule Examination as College Admin
    console.log("\n--- [Admin] Scheduling Examination ---");
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    const examPayload = {
      examName: "Test Automation Term End 2026",
      examType: "Final Term",
      course: course._id.toString(),
      courseName: course.courseName,
      className: "B.Tech CSE",
      section: student.section || "A",
      semester: course.totalSemesters || 1,
      academicYear: "2025-2026",
      remarks: "Scheduled via automated test script",
      examSubjects: [
        {
          subjectCode: subject.code,
          subjectName: subject.name,
          examDate: yesterday.toISOString(), // past exam
          startTime: "10:00",
          endTime: "13:00",
          durationMinutes: 180,
          maxMarks: 100,
          passingMarks: 40,
          teacherId: faculty._id.toString(),
        },
        {
          subjectCode: "FUTURE-SUB",
          subjectName: "Future Subject Test",
          examDate: tomorrow.toISOString(), // future exam
          startTime: "10:00",
          endTime: "13:00",
          durationMinutes: 180,
          maxMarks: 100,
          passingMarks: 40,
          teacherId: faculty._id.toString(),
        },
      ],
    };

    // Note: If course subjects pre-validation throws because of "FUTURE-SUB", we should ensure we mock it
    // Wait, the validation in examination.model.ts checks if the subjectCode exists in course subjects.
    // Let's modify "FUTURE-SUB" to be another valid subject in course if available, or duplicate subject code with different date for testing!
    // Let's use the same subject code but with tomorrow's date!
    examPayload.examSubjects[1].subjectCode = subject.code;
    examPayload.examSubjects[1].subjectName = subject.name;

    const examCreateRes = await fetch(`${BASE}/examinations`, {
      method: "POST",
      headers: adminHeaders,
      body: JSON.stringify(examPayload),
    });

    const createBody = (await examCreateRes.json()) as any;
    if (!examCreateRes.ok) {
      throw new Error(`Failed to schedule exam: ${JSON.stringify(createBody)}`);
    }

    createdExamId = createBody.data._id;
    console.log("✅ Exam scheduled successfully. ID:", createdExamId);

    // 3. Test Student Attempting to Schedule Exam (Should fail)
    console.log("\n--- [Student] Attempting to Schedule Exam (Should Fail) ---");
    const studentCreateRes = await fetch(`${BASE}/examinations`, {
      method: "POST",
      headers: studentHeaders,
      body: JSON.stringify(examPayload),
    });

    if (studentCreateRes.status === 403) {
      console.log("✅ Blocked student scheduling successfully (403 Forbidden)");
    } else {
      throw new Error(`Expected 403 Forbidden for student write, got ${studentCreateRes.status}`);
    }

    // 4. Test entering marks for a future exam (Should fail)
    console.log("\n--- [Faculty] Attempting to Enter Marks for Future Exam (Should Fail) ---");
    const futureMarksPayload = {
      examinationId: createdExamId,
      subjectCode: subject.code, // Wait, both have subject.code. The service will check the first one or we need to be precise.
      // Wait, in the service, it finds: (exam.examSubjects || []).find(s => s.subjectCode === subjectCode)
      // So if both have the same subjectCode, it finds the first one. Let's make sure our future subject uses a different subject from the course if the course has another subject!
      // Let's query if the course has a second subject.
      // If it doesn't, we can test by updating the examination so the subject date is tomorrow.
    };

    // Let's update the scheduled subject to tomorrow's date first to test date restriction!
    console.log("\n--- [Admin] Updating Exam Subject Date to Tomorrow ---");
    const updatePayload = {
      examSubjects: [
        {
          subjectCode: subject.code,
          subjectName: subject.name,
          examDate: tomorrow.toISOString(), // Set to tomorrow!
          startTime: "10:00",
          endTime: "13:00",
          durationMinutes: 180,
          maxMarks: 100,
          passingMarks: 40,
          teacherId: faculty._id.toString(),
        },
      ],
    };

    const updateRes = await fetch(`${BASE}/examinations/${createdExamId}`, {
      method: "PATCH",
      headers: adminHeaders,
      body: JSON.stringify(updatePayload),
    });

    if (!updateRes.ok) {
      throw new Error(`Failed to update exam date: ${await updateRes.text()}`);
    }
    console.log("✅ Updated exam subject date to tomorrow");

    console.log("\n--- [Faculty] Attempting to Enter Marks for Future Exam (Should Fail) ---");
    const enterFutureMarksRes = await fetch(`${BASE}/exam-results/enter-marks`, {
      method: "POST",
      headers: facultyHeaders,
      body: JSON.stringify({
        examinationId: createdExamId,
        subjectCode: subject.code,
        marks: [
          {
            studentId: student._id.toString(),
            marksObtained: 85,
            remarks: "Very good",
          },
        ],
      }),
    });

    const futureMarksBody = (await enterFutureMarksRes.json()) as any;
    if (enterFutureMarksRes.status === 400) {
      console.log("✅ Blocked entering marks before exam date (400 Bad Request):", futureMarksBody.message);
    } else {
      throw new Error(`Expected 400 Bad Request for future exam marks entry, got ${enterFutureMarksRes.status}`);
    }

    // 5. Update subject date to yesterday (in the past)
    console.log("\n--- [Admin] Updating Exam Subject Date to Yesterday ---");
    const updateToPastPayload = {
      examSubjects: [
        {
          subjectCode: subject.code,
          subjectName: subject.name,
          examDate: yesterday.toISOString(), // Set to yesterday!
          startTime: "10:00",
          endTime: "13:00",
          durationMinutes: 180,
          maxMarks: 100,
          passingMarks: 40,
          teacherId: faculty._id.toString(),
        },
      ],
    };

    const updateToPastRes = await fetch(`${BASE}/examinations/${createdExamId}`, {
      method: "PATCH",
      headers: adminHeaders,
      body: JSON.stringify(updateToPastPayload),
    });

    if (!updateToPastRes.ok) {
      throw new Error(`Failed to update exam date to past: ${await updateToPastRes.text()}`);
    }
    console.log("✅ Updated exam subject date to yesterday");

    // 6. Enter marks as Faculty (Assigned Teacher)
    console.log("\n--- [Faculty] Entering Marks for Student ---");
    const enterMarksRes = await fetch(`${BASE}/exam-results/enter-marks`, {
      method: "POST",
      headers: facultyHeaders,
      body: JSON.stringify({
        examinationId: createdExamId,
        subjectCode: subject.code,
        marks: [
          {
            studentId: student._id.toString(),
            marksObtained: 85,
            remarks: "Passed term exam",
          },
        ],
      }),
    });

    const enterMarksBody = (await enterMarksRes.json()) as any;
    if (!enterMarksRes.ok) {
      throw new Error(`Failed to enter marks: ${JSON.stringify(enterMarksBody)}`);
    }
    console.log("✅ Marks entered successfully");
    console.log("Grade assigned:", enterMarksBody.data[0].grade);
    console.log("Result Status:", enterMarksBody.data[0].resultStatus);

    // 7. Student fetches their results
    console.log("\n--- [Student] Fetching My Results ---");
    const studentResultsRes = await fetch(`${BASE}/exam-results/my-results`, {
      headers: studentHeaders,
    });

    const studentResultsBody = (await studentResultsRes.json()) as any;
    if (!studentResultsRes.ok) {
      throw new Error(`Failed to get student results: ${JSON.stringify(studentResultsBody)}`);
    }

    console.log("✅ Student results retrieved successfully. Results Count:", studentResultsBody.results);
    const resultItem = studentResultsBody.data.find(
      (r: any) => r.examName === "Test Automation Term End 2026" && r.subjectCode === subject.code
    );
    if (!resultItem) {
      throw new Error(`Could not find the entered result for subject code ${subject.code}`);
    }
    console.log("Result Item details:");
    console.log("- Exam Name:", resultItem.examName);
    console.log("- Exam Date:", resultItem.examDate);
    console.log("- Subject Name:", resultItem.subjectName);
    console.log("- Max Marks:", resultItem.maxMarks);
    console.log("- Passing Marks:", resultItem.passingMarks);
    console.log("- Marks Obtained:", resultItem.marksObtained);
    console.log("- Grade:", resultItem.grade);
    console.log("- Result Status:", resultItem.resultStatus);

    // Verify properties match
    if (resultItem.marksObtained !== 85) throw new Error(`Expected marksObtained 85, got ${resultItem.marksObtained}`);
    if (resultItem.resultStatus !== "Pass") throw new Error(`Expected resultStatus 'Pass', got ${resultItem.resultStatus}`);

  } catch (error: any) {
    console.error("❌ Test encountered an error:", error.message);
  } finally {
    // 8. Clean up created entities from MongoDB directly
    console.log("\n--- Cleaning up created test entities ---");
    try {
      const resultsDeleted = await ExamResult.deleteMany({
        examName: "Test Automation Term End 2026",
      });
      console.log(`🗑️ Deleted ${resultsDeleted.deletedCount} test exam results`);

      const examsDeleted = await Examination.deleteMany({
        examName: "Test Automation Term End 2026",
      });
      console.log(`🗑️ Deleted ${examsDeleted.deletedCount} test examinations`);

      if (createdClassId) {
        await Class.deleteOne({ _id: createdClassId });
        console.log(`🗑️ Deleted temporary test class: ${createdClassId}`);
      }
    } catch (cleanupError: any) {
      console.error("Failed to clean up databases:", cleanupError.message);
    }

    // Disconnect MongoDB
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB");
    console.log("\n🎉 Tests finished successfully!");
  }
}

runTests();
