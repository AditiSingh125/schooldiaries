import dotenv from "dotenv";
import mongoose from "mongoose";
import { Student, Assignment, AssignmentSubmission } from "../lib/models";

dotenv.config();

async function run() {
  await mongoose.connect(process.env.MONGO_URI!);
  console.log("Connected\n");

  // Find Priya Singh
  const student = await Student.findOne({ name: /priya singh/i });
  console.log("Student:", JSON.stringify(student ? { _id: student._id, name: student.name, rollNumber: student.rollNumber, course: student.course, section: student.section, currentSemester: student.currentSemester } : null, null, 2));

  if (!student) { await mongoose.disconnect(); return; }

  // Find all submissions for Priya
  const subs = await AssignmentSubmission.find({ studentId: student._id });
  console.log("\nSubmissions count:", subs.length);
  for (const s of subs) {
    console.log({
      assignmentId: s.assignmentId,
      status: s.submissionStatus,
      marksObtained: s.marksObtained,
      gradedAt: (s as any).gradedAt,
      gradedBy: (s as any).gradedBy,
    });
  }

  // Find all assignments  
  const assignments = await Assignment.find({});
  console.log("\nAssignments:");
  for (const a of assignments) {
    console.log({ _id: a._id, title: a.title, totalStudentsAssigned: a.totalStudentsAssigned, totalSubmitted: a.totalSubmitted, totalGraded: a.totalGraded, course: a.course, section: a.section, semester: a.semester });
  }

  await mongoose.disconnect();
}
run().catch(console.error);
