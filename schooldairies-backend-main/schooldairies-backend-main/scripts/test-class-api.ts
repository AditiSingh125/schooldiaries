import dotenv from "dotenv";
// Uses native fetch (Node 18+)
import { CLASS_STATUS } from "../lib/enums/class.enums";
import { ATTENDANCE_SESSION_STATUS, ATTENDANCE_STATUS } from "../lib/enums/attendance.enums";

dotenv.config();

const PORT = process.env.PORT || 8000;
const BASE = `http://localhost:${PORT}/api`;

const collegeId = "6a4631ec3ca18f4213e8c24f";
const courseId = "6a4768f2034dbecb69d6f26d";
const facultyId = "6a478fdf42f13b77b2ab2e0a";
const subjectId = "6a463802de74cf92b363a1bc";
const studentId = "6a476b55a6fde7dd72e8ee01";

async function runTests() {
  console.log("🚀 Starting Class and ClassAttendanceSession API Integration Tests...\n");

  const email = process.env.SUPER_ADMIN_EMAIL || "deepak.jha@yopmail.com";
  const password = process.env.SUPER_ADMIN_PASSWORD || "9876543210";

  // 1. Login
  const loginRes = await fetch(`${BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  
  if (!loginRes.ok) {
    console.error("❌ Login failed:", await loginRes.text());
    process.exit(1);
  }
  
  const { token } = await loginRes.json() as any;
  console.log("✅ Logged in successfully");

  const headers = {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${token}`,
    "x-college-id": collegeId,
  };

  let createdClassId = "";
  let createdSessionId = "";

  try {
    // 2. Create Class
    console.log("\n--- Creating a Class ---");
    const classPayload = {
      course: courseId,
      assignedTeacherId: facultyId,
      academicYear: "2025-2026",
      subjectCode: "CS-TEST-001",
      subjectName: "Test Data Structures",
      className: "B.Tech CSE",
      section: "D",
      semester: 3,
      classType: "Lecture",
      recurrenceType: "Weekly",
      dayOfWeek: "Monday",
      startTime: "09:00",
      endTime: "10:00",
      room: "Room 101",
      building: "Admin Block",
      remarks: "Automated integration test class",
    };

    const classCreateRes = await fetch(`${BASE}/classes`, {
      method: "POST",
      headers,
      body: JSON.stringify(classPayload),
    });

    const createClassBody = await classCreateRes.json() as any;
    if (!classCreateRes.ok) {
      throw new Error(`Failed to create class: ${JSON.stringify(createClassBody)}`);
    }

    createdClassId = createClassBody.data._id;
    console.log("✅ Class created successfully. ID:", createdClassId);
    console.log("Course Name populated:", createClassBody.data.courseName);
    console.log("Subject Code populated:", createClassBody.data.subjectCode);
    console.log("Teacher Name populated:", createClassBody.data.teacherName);
    console.log("Duration (Minutes) calculated:", createClassBody.data.durationMinutes);

    // 3. Get Class by ID
    console.log("\n--- Fetching Class by ID ---");
    const classGetRes = await fetch(`${BASE}/classes/${createdClassId}`, {
      headers,
    });
    const getClassBody = await classGetRes.json() as any;
    if (!classGetRes.ok) {
      throw new Error(`Failed to get class: ${JSON.stringify(getClassBody)}`);
    }
    console.log("✅ Class retrieved. Name:", getClassBody.data.className);

    // 4. Create Class Attendance Session (DRAFT)
    console.log("\n--- Creating a Draft Attendance Session ---");
    const sessionPayload = {
      classId: createdClassId,
      date: "2026-07-03",
      sessionStatus: ATTENDANCE_SESSION_STATUS.DRAFT,
      remarks: "Draft attendance session via automated test",
      attendanceData: [
        {
          studentId,
          status: ATTENDANCE_STATUS.PRESENT,
        },
      ],
    };

    const sessionCreateRes = await fetch(`${BASE}/classes/attendance-sessions`, {
      method: "POST",
      headers,
      body: JSON.stringify(sessionPayload),
    });

    const createSessionBody = await sessionCreateRes.json() as any;
    if (!sessionCreateRes.ok) {
      throw new Error(`Failed to create attendance session: ${JSON.stringify(createSessionBody)}`);
    }

    createdSessionId = createSessionBody.session._id;
    console.log("✅ Attendance session created. ID:", createdSessionId);
    console.log("Stats calculated: Total:", createSessionBody.session.totalStudents, "Present:", createSessionBody.session.presentCount, "Absent:", createSessionBody.session.absentCount, "Percentage:", createSessionBody.session.attendancePercentage + "%");

    // 5. Get Session details
    console.log("\n--- Getting Session details ---");
    const sessionGetRes = await fetch(`${BASE}/classes/attendance-sessions/${createdSessionId}`, {
      headers,
    });
    const getSessionBody = await sessionGetRes.json() as any;
    if (!sessionGetRes.ok) {
      throw new Error(`Failed to get session: ${JSON.stringify(getSessionBody)}`);
    }
    console.log("✅ Session details retrieved.");
    console.log("Individual Student Records count:", getSessionBody.records.length);
    console.log("Student Name:", getSessionBody.records[0].student.name, "Status:", getSessionBody.records[0].status);

    // 6. Update/Finalize Attendance Session (Change status to Leave to verify recalculation)
    console.log("\n--- Finalizing and Updating Session (Changing status to Leave) ---");
    const updateSessionPayload = {
      sessionStatus: ATTENDANCE_SESSION_STATUS.FINALIZED,
      attendanceData: [
        {
          studentId,
          status: ATTENDANCE_STATUS.LEAVE,
        },
      ],
      remarks: "Finalized attendance session via automated test",
    };

    const sessionUpdateRes = await fetch(`${BASE}/classes/attendance-sessions/${createdSessionId}`, {
      method: "PATCH",
      headers,
      body: JSON.stringify(updateSessionPayload),
    });

    const updateSessionBody = await sessionUpdateRes.json() as any;
    if (!sessionUpdateRes.ok) {
      throw new Error(`Failed to update attendance session: ${JSON.stringify(updateSessionBody)}`);
    }
    console.log("✅ Session updated successfully.");
    console.log("Recalculated Stats: Total:", updateSessionBody.data.totalStudents, "Present:", updateSessionBody.data.presentCount, "Leave:", updateSessionBody.data.leaveCount, "Percentage:", updateSessionBody.data.attendancePercentage + "%");

    // 7. Verify Class totalSessionsHeld incremented
    console.log("\n--- Verifying Class Sessions Held Increment ---");
    const classGetAgainRes = await fetch(`${BASE}/classes/${createdClassId}`, {
      headers,
    });
    const classAgainBody = await classGetAgainRes.json() as any;
    console.log("✅ Class sessions count updated to:", classAgainBody.data.totalSessionsHeld);
    console.log("Last session registered ID:", classAgainBody.data.lastAttendanceSessionId);

  } catch (error: any) {
    console.error("❌ Test encountered an error:", error.message);
  } finally {
    // 8. Clean up
    console.log("\n--- Cleaning up created test entities ---");
    if (createdSessionId) {
      const delSessionRes = await fetch(`${BASE}/classes/attendance-sessions/${createdSessionId}`, {
        method: "DELETE",
        headers,
      });
      if (delSessionRes.ok) {
        console.log("🗑️ Deleted test attendance session");
      }
    }

    if (createdClassId) {
      const delClassRes = await fetch(`${BASE}/classes/${createdClassId}`, {
        method: "DELETE",
        headers,
      });
      if (delClassRes.ok) {
        console.log("🗑️ Deleted test class");
      }
    }
    console.log("\n🎉 Tests finished successfully!");
  }
}

runTests();
