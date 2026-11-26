import dotenv from "dotenv";
import mongoose from "mongoose";
import { Student, Assignment, AssignmentSubmission } from "../lib/models";

dotenv.config();

async function run() {
  try {
    await mongoose.connect(process.env.MONGO_URI!);
    console.log("Connected to DB");

    const assignment = await Assignment.findOne({ title: "Testing" });
    if (!assignment) {
      console.log("Assignment Testing not found!");
      return;
    }

    console.log("Assignment details:", {
      id: assignment._id,
      course: assignment.course,
      semester: assignment.semester,
      section: assignment.section,
      collegeId: assignment.collegeId,
    });

    const students = await Student.find({
      course: assignment.course,
      currentSemester: assignment.semester,
      section: assignment.section,
      collegeId: assignment.collegeId,
    });

    console.log(`Querying students: Found ${students.length} students`);
    for (const student of students) {
      console.log(`- ${student.name} (ID: ${student._id})`);
    }

    const submissions = await AssignmentSubmission.find({ assignmentId: assignment._id });
    console.log(`Querying submissions: Found ${submissions.length} submissions`);
    for (const sub of submissions) {
      console.log(`- Sub: ${sub._id}, Student: ${sub.studentId}`);
    }
  } catch (err) {
    console.error(err);
  } finally {
    await mongoose.disconnect();
  }
}

run();
