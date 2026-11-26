import dotenv from "dotenv";
import mongoose from "mongoose";
import { Student, Assignment, AssignmentSubmission, Faculty } from "../lib/models";

dotenv.config();

async function run() {
  try {
    await mongoose.connect(process.env.MONGO_URI!);
    console.log("Connected to DB");

    // Let's find Dr. Ananya Mehta
    const faculty = await Faculty.findOne({ email: "ananya.mehta@yopmail.com" });
    if (!faculty) {
      console.log("Faculty not found!");
      return;
    }

    console.log("Faculty details:", {
      id: faculty._id,
      user: faculty.user,
      college: faculty.college,
      collegeId: (faculty as any).collegeId,
    });

    const collegeIdStr = (faculty.college || (faculty as any).collegeId || "6a4631ec3ca18f4213e8c24f").toString();

    // 1. Replicate getFacultyAssignments filter
    let filter: any = { collegeId: collegeIdStr };
    filter.assignedBy = faculty._id;

    console.log("Replicated filter:", filter);

    const assignments = await Assignment.find(filter);
    console.log(`Querying assignments: Found ${assignments.length} assignments`);
    for (const a of assignments) {
      console.log(`- ${a.title} (ID: ${a._id}), totalSubmitted: ${a.totalSubmitted}, totalStudentsAssigned: ${a.totalStudentsAssigned}`);
    }
  } catch (err) {
    console.error(err);
  } finally {
    await mongoose.disconnect();
  }
}

run();
