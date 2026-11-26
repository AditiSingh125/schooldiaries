import dotenv from "dotenv";
import mongoose from "mongoose";
import { AssignmentSubmission, Student } from "../lib/models";

dotenv.config();

async function checkSubmissions() {
  try {
    await mongoose.connect(process.env.MONGO_URI!);
    console.log("Connected to DB");

    const submissions = await AssignmentSubmission.find({});
    console.log(`\nFound ${submissions.length} submissions:`);
    for (const sub of submissions) {
      console.log(`Submission ID: ${sub._id}`);
      console.log(`- Student ID: ${sub.studentId}`);
      console.log(`- Student Name: ${sub.studentName}`);
      console.log(`- Assignment ID: ${sub.assignmentId}`);
      console.log(`- Status: ${sub.submissionStatus}`);
      console.log(`- Submitted At: ${sub.submittedAt}`);
      console.log(`- Attachments:`, JSON.stringify(sub.attachments));
      console.log(`- TextAnswer:`, sub.textAnswer);
      console.log(`- Link:`, sub.submissionLink);
      
      // Let's verify student matching
      const student = await Student.findById(sub.studentId);
      if (student) {
        console.log(`- Associated Student in DB: ${student.name}`);
        console.log(`  * Course: ${student.course}`);
        console.log(`  * Semester: ${student.currentSemester}`);
        console.log(`  * Section: ${student.section}`);
      } else {
        console.log(`- Associated Student NOT found in DB!`);
      }
    }
  } catch (err) {
    console.error(err);
  } finally {
    await mongoose.disconnect();
  }
}

checkSubmissions();
