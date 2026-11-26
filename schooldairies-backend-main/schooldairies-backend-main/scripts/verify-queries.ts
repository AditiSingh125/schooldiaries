import dotenv from "dotenv";
import mongoose from "mongoose";
import { Student, Assignment } from "../lib/models";

dotenv.config();

async function verifyQueries() {
  try {
    await mongoose.connect(process.env.MONGO_URI!);
    console.log("Connected to DB");

    // 1. Simulate Student assignments lookup for Rahul Sharma
    const student = await Student.findOne({ name: "Rahul Sharma" });
    if (!student) {
      console.log("Student Rahul Sharma not found!");
      return;
    }

    const collegeId = student.collegeId || student.college;
    
    // Query assignments matching student (using updated query logic)
    const assignments = await Assignment.find({
      course: student.course,
      semester: student.currentSemester,
      section: student.section,
      collegeId: collegeId,
      status: "Published" as any,
      assignedDate: { $lte: new Date() },
    } as any);

    console.log(`\nVerified Student Assignments Query:`);
    console.log(`Student "${student.name}" (Course: ${student.course}, Sem: ${student.currentSemester}, Section: ${student.section})`);
    console.log(`Found ${assignments.length} assignments:`);
    assignments.forEach(ass => {
      console.log(`- Title: "${ass.title}", Subject: "${ass.subjectName}"`);
    });

    // 2. Simulate Faculty checking submissions/students for the assignment
    if (assignments.length > 0) {
      const assignment = assignments[0];
      const students = await Student.find({
        course: assignment.course,
        currentSemester: assignment.semester,
        section: assignment.section,
        collegeId: assignment.collegeId,
      });

      console.log(`\nVerified Faculty Student Submissions Query:`);
      console.log(`For assignment: "${assignment.title}"`);
      console.log(`Found ${students.length} students in this class:`);
      students.forEach(std => {
        console.log(`- Student: "${std.name}" (Roll: ${std.rollNumber || "N/A"})`);
      });
    }

  } catch (err) {
    console.error(err);
  } finally {
    await mongoose.disconnect();
  }
}

verifyQueries();
