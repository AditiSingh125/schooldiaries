import dotenv from "dotenv";
import mongoose from "mongoose";
import { College, Course, Faculty, Subject, Student } from "../lib/models";

dotenv.config();

async function fetchIds() {
  try {
    await mongoose.connect(process.env.MONGO_URI!);
    console.log("Connected to DB");

    const college = await College.findOne();
    const course = await Course.findOne();
    const faculty = await Faculty.findOne();
    const subject = await Subject.findOne();
    const student = await Student.findOne();

    console.log("\nFetched IDs:");
    console.log("College:", college ? { id: college._id, name: (college as any).collegeName, key: college.collegeKey } : "None");
    console.log("Course:", course ? { id: course._id, name: course.courseName } : "None");
    console.log("Faculty:", faculty ? { id: faculty._id, name: faculty.name } : "None");
    console.log("Subject:", subject ? { id: subject._id, code: subject.subjectCode, name: subject.subjectName } : "None");
    console.log("Student:", student ? { id: student._id, name: student.name, course: student.course, section: student.section } : "None");
    
    if (student) {
      const classStudents = await Student.find({ course: student.course, section: student.section });
      console.log(`Matching Students for Course ${student.course} and Section ${student.section}:`, classStudents.map(s => ({ id: s._id, name: s.name })));
    }

  } catch (err: any) {
    console.error(err);
  } finally {
    await mongoose.disconnect();
  }
}

fetchIds();
