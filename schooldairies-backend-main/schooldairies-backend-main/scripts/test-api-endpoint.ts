import dotenv from "dotenv";
import mongoose from "mongoose";
import { Student, Assignment, AssignmentSubmission } from "../lib/models";
import { SUBMISSION_STATUS } from "../lib/enums/assignment.enums";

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

    const students = await Student.find({
      course: assignment.course,
      currentSemester: assignment.semester,
      section: assignment.section,
      collegeId: assignment.collegeId,
    });

    const submissions = await AssignmentSubmission.find({ assignmentId: assignment._id });
    console.log("Found submissions raw count:", submissions.length);
    for (const sub of submissions) {
      console.log("- sub.studentId:", sub.studentId, typeof sub.studentId);
      console.log("- sub.studentId.toString():", sub.studentId.toString());
    }

    const submissionsMap = new Map(submissions.map((s) => [s.studentId.toString(), s]));
    console.log("submissionsMap keys:", Array.from(submissionsMap.keys()));

    const results = students.map((student) => {
      console.log("Mapping student:", student._id.toString());
      const sub = submissionsMap.get(student._id.toString());
      return {
        studentId: student._id,
        studentName: student.name,
        rollNumber: student.rollNumber || "N/A",
        submissionId: sub ? sub._id : null,
        submissionStatus: sub ? sub.submissionStatus : SUBMISSION_STATUS.NOT_SUBMITTED,
        submittedAt: sub ? sub.submittedAt : null,
        isLate: sub ? sub.isLate : false,
        marksObtained: sub ? sub.marksObtained : null,
        maxMarks: assignment.maxMarks,
        feedback: sub ? sub.feedback : "",
        remarks: sub ? sub.remarks : "",
        attachments: sub ? sub.attachments : [],
        textAnswer: sub ? sub.textAnswer : "",
        submissionLink: sub ? sub.submissionLink : "",
        resubmissionAllowed: sub ? sub.resubmissionAllowed : false,
        extendedDueDate: sub ? (sub as any).extendedDueDate : null,
        isLocked: sub ? (sub as any).isLocked : false,
      };
    });

    console.log("Results:\n", JSON.stringify(results, null, 2));

  } catch (err) {
    console.error(err);
  } finally {
    await mongoose.disconnect();
  }
}

run();
