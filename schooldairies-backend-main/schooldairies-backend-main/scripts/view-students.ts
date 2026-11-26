import dotenv from "dotenv";
import mongoose from "mongoose";
import { Student } from "../lib/models";

dotenv.config();

async function viewStudents() {
  try {
    console.log("Connecting to MongoDB...");
    await mongoose.connect(process.env.MONGO_URI!);
    console.log("Connected.");

    const students = await Student.find().lean();
    console.log(`Found ${students.length} students in DB.`);
    for (const s of students) {
      console.log(`- ID: ${s._id}, Code: ${s.studentCode}, Roll: ${s.rollNumber}, Name: ${s.name}, Email: ${s.email}`);
    }
  } catch (err: any) {
    console.error("Error:", err);
  } finally {
    await mongoose.disconnect();
  }
}

viewStudents();
