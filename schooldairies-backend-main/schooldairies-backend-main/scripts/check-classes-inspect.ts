import dotenv from "dotenv";
import mongoose from "mongoose";
import { Class } from "../lib/models/ClassModel";

dotenv.config();

async function checkClasses() {
  try {
    await mongoose.connect(process.env.MONGO_URI!);
    console.log("Connected to DB");

    const classes = await Class.find({});
    console.log(`\nFound ${classes.length} classes:`);
    for (const cls of classes.slice(0, 13)) {
      console.log(`Class subjectName: ${cls.subjectName} (Code: ${cls.subjectCode})`);
      console.log(`- Course: ${cls.course}`);
      console.log(`- Semester: ${cls.semester}`);
      console.log(`- Section: "${cls.section}"`);
      console.log(`- Teacher: ${cls.teacherName} (ID: ${cls.assignedTeacherId})`);
      console.log(`- Academic Year: "${cls.academicYear}"`);
    }
  } catch (err) {
    console.error(err);
  } finally {
    await mongoose.disconnect();
  }
}

checkClasses();
