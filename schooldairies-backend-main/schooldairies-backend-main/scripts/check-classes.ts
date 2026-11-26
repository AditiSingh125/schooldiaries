import dotenv from "dotenv";
import mongoose from "mongoose";
import { Student } from "../lib/models";

dotenv.config();

async function run() {
  try {
    await mongoose.connect(process.env.MONGO_URI!);
    console.log("Connected to DB");

    // Fetch classes
    const classes = await mongoose.connection.collection("classes").find().toArray();
    console.log("\n--- CLASSES ---");
    classes.forEach(c => {
      console.log({
        id: c._id,
        courseName: c.courseName,
        subjectCode: c.subjectCode,
        subjectName: c.subjectName,
        className: c.className,
        section: c.section,
        semester: c.semester,
        totalSessionsHeld: c.totalSessionsHeld,
      });
    });

    // Fetch students
    const student = await Student.findOne({ name: "Rahul Sharma" });
    console.log("\n--- STUDENT PROFILE (Rahul Sharma) ---");
    if (student) {
      console.log("studentSummary:", student.attendanceSummary);
      console.log("attendanceDays length:", student.attendanceDays?.length || 0);
      console.log("attendanceDays details:", student.attendanceDays);
    } else {
      console.log("Rahul Sharma not found!");
    }

  } catch (err: any) {
    console.error(err);
  } finally {
    await mongoose.disconnect();
  }
}

run();
