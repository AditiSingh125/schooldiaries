import dotenv from "dotenv";
import mongoose from "mongoose";
import { Student, Assignment, AssignmentSubmission } from "../lib/models";
import { SUBMISSION_STATUS } from "../lib/enums/assignment.enums";

dotenv.config();

async function run() {
  try {
    await mongoose.connect(process.env.MONGO_URI!);
    console.log("Connected to DB");

    const assignments = await Assignment.find({});
    console.log(`Found ${assignments.length} assignments to sync.`);

    for (const a of assignments) {
      // 1. Count total students assigned
      const totalStudents = await Student.countDocuments({
        course: a.course,
        currentSemester: a.semester,
        section: a.section,
        collegeId: a.collegeId,
      });

      // 2. Count total submitted
      const totalSubmitted = await AssignmentSubmission.countDocuments({
        assignmentId: a._id,
        submissionStatus: {
          $in: [
            SUBMISSION_STATUS.SUBMITTED,
            SUBMISSION_STATUS.LATE_SUBMITTED,
            SUBMISSION_STATUS.GRADED,
          ],
        },
      });

      // 3. Count total graded
      const totalGraded = await AssignmentSubmission.countDocuments({
        assignmentId: a._id,
        submissionStatus: SUBMISSION_STATUS.GRADED,
      });

      console.log(`Syncing Assignment "${a.title}":`, {
        totalStudentsAssigned: totalStudents,
        totalSubmitted,
        totalGraded,
      });

      a.totalStudentsAssigned = totalStudents;
      a.totalSubmitted = totalSubmitted;
      a.totalGraded = totalGraded;
      await a.save();
    }

    console.log("All assignments synced successfully!");
  } catch (err) {
    console.error(err);
  } finally {
    await mongoose.disconnect();
  }
}

run();
