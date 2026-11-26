import dotenv from "dotenv";
import mongoose from "mongoose";
import { Student, Assignment, AssignmentSubmission, Faculty } from "../lib/models";

dotenv.config();

async function run() {
  try {
    await mongoose.connect(process.env.MONGO_URI!);
    console.log("Connected to DB");

    const faculties = await Faculty.find({});
    console.log(`\nFound ${faculties.length} faculties:`);
    for (const f of faculties) {
      console.log(`Faculty: ${f.name}`);
      console.log(`- ID: ${f._id}`);
      console.log(`- User: ${f.user}`);
      console.log(`- Email: ${f.email}`);
      console.log(`- CollegeKey: ${f.collegeKey}`);
    }

    const assignments = await Assignment.find({});
    console.log(`\nFound ${assignments.length} assignments:`);
    for (const a of assignments) {
      console.log(`Assignment: ${a.title}`);
      console.log(`- ID: ${a._id}`);
      console.log(`- createdBy: ${a.createdBy}`);
      console.log(`- assignedBy: ${a.assignedBy}`);
    }
  } catch (err) {
    console.error(err);
  } finally {
    await mongoose.disconnect();
  }
}

run();
