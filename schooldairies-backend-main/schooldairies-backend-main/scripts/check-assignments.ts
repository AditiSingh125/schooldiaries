import dotenv from "dotenv";
import mongoose from "mongoose";
import { Student, Assignment } from "../lib/models";

dotenv.config();

async function checkAssignments() {
  try {
    await mongoose.connect(process.env.MONGO_URI!);
    console.log("Connected to DB");

    // Fetch all students
    const students = await Student.find({});
    console.log(`\nFound ${students.length} students:`);
    for (const student of students) {
      console.log(`Student name: ${student.name}`);
      console.log(`- ID: ${student._id}`);
      console.log(`- User: ${student.user}`);
      console.log(`- Course: ${student.course} (Type: ${typeof student.course})`);
      console.log(`- Current Semester: ${student.currentSemester} (Type: ${typeof student.currentSemester})`);
      console.log(`- Section: "${student.section}"`);
      console.log(`- Academic Year: "${student.academicYear}"`);
      console.log(`- CollegeId: ${student.collegeId}`);
    }

    // Fetch all assignments
    const assignments = await Assignment.find({});
    console.log(`\nFound ${assignments.length} assignments:`);
    for (const ass of assignments) {
      console.log(`Assignment Title: ${ass.title}`);
      console.log(`- ID: ${ass._id}`);
      console.log(`- Course: ${ass.course} (Type: ${typeof ass.course})`);
      console.log(`- Semester: ${ass.semester} (Type: ${typeof ass.semester})`);
      console.log(`- Section: "${ass.section}"`);
      console.log(`- Academic Year: "${ass.academicYear}"`);
      console.log(`- CollegeId: ${ass.collegeId}`);
      console.log(`- Status: ${ass.status}`);
      console.log(`- Assigned Date: ${ass.assignedDate}`);
    }
  } catch (err) {
    console.error(err);
  } finally {
    await mongoose.disconnect();
  }
}

checkAssignments();
