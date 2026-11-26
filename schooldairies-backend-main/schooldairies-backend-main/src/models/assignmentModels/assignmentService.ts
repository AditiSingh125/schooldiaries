import { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import assignmentDao from "../../dao/assignmentDao";
import assignmentSubmissionDao from "../../dao/assignmentSubmissionDao";
import studentDao from "../../dao/studentDao";
import facultyDao from "../../dao/facultyDao";
import notificationTokenDao from "../../dao/notificationTokenDao";
import { Class } from "../../../lib/models/ClassModel";
import { Notice } from "../../../lib/models/NoticeModel";
import {
  ASSIGNMENT_STATUS,
  SUBMISSION_STATUS,
} from "../../../lib/enums/assignment.enums";
import { sendPushNotification } from "../../utils/firebase";
import { uploadFileToCloudinary } from "../../middlewares/uploadMiddleware";

/** Push to class students when an assignment is published. Failures are non-blocking. */
async function pushAssignmentToClassStudents(
  assignment: any,
  title: string,
  body: string,
) {
  try {
    const students = await studentDao.find({
      course: assignment.course,
      currentSemester: assignment.semester,
      section: assignment.section,
      collegeId: assignment.collegeId,
    });
    const userIds = students
      .map((s: any) => s.userId || s.user)
      .filter(Boolean)
      .map((id: any) => id.toString());
    if (userIds.length === 0) return;

    const tokens = await notificationTokenDao.getTokensByUserIds(userIds);
    if (!tokens?.length) return;

    await sendPushNotification({
      tokens: tokens.map((t: any) => t.token),
      title,
      body,
      data: {
        type: "assignment",
        assignmentId: String(assignment._id),
      },
    });
  } catch (err: any) {
    console.warn("Could not send assignment push notification:", err.message);
  }
}

class AssignmentService {
  // ─── FACULTY WORKFLOWS ────────────────────────────────────────────────────────

  // Get all assigned classes for a faculty (from timetable)
  async getAssignedClasses(req: Request, res: Response) {
    try {
      const faculty = await facultyDao.findOne({ user: req.user.id });
      if (!faculty) {
        return res
          .status(404)
          .json({ success: false, message: "Faculty profile not found" });
      }

      const classes = await Class.find({
        $or: [
          { assignedTeacherId: faculty._id },
          { assignedTeacherId: faculty.user },
        ],
      }).populate("course", "courseName courseCode");

      const uniqueClasses = [];
      const seen = new Set();
      for (const cls of classes) {
        const key = `${cls.course?._id || cls.course}-${cls.subjectCode}-${cls.semester}-${cls.section}-${cls.academicYear}`;
        if (!seen.has(key)) {
          seen.add(key);
          uniqueClasses.push({
            courseId: cls.course?._id || cls.course,
            courseName: cls.courseName,
            subjectCode: cls.subjectCode,
            subjectName: cls.subjectName,
            section: cls.section,
            semester: cls.semester,
            academicYear: cls.academicYear,
          });
        }
      }

      return res.status(200).json({ success: true, data: uniqueClasses });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  // Create Assignment
  async createAssignment(req: Request, res: Response) {
    try {
      const faculty = await facultyDao.findOne({ user: req.user.id });
      if (!faculty) {
        return res
          .status(404)
          .json({ success: false, message: "Faculty profile not found" });
      }

      const collegeId = req.collegeId;
      if (!collegeId) {
        return res
          .status(400)
          .json({ success: false, message: "College ID is required" });
      }

      // Timetable validation: check if this class is assigned to the faculty
      const assignedClass = await Class.findOne({
        course: req.body.course,
        subjectCode: req.body.subjectCode,
        section: req.body.section,
        semester: req.body.semester,
        academicYear: req.body.academicYear,
        $or: [
          { assignedTeacherId: faculty._id },
          { assignedTeacherId: faculty.user },
        ],
      });

      if (
        !assignedClass &&
        req.user.role !== "collegeAdmin" &&
        req.user.role !== "centralAdmin"
      ) {
        return res.status(403).json({
          success: false,
          message:
            "Forbidden: You are not assigned to teach this class/subject in the timetable.",
        });
      }

      // Auto-derive submission flags from submissionMode if not explicitly provided
      const mode = req.body.submissionMode || "File Upload";
      const derivedFlags: any = {};
      if (req.body.allowTextAnswer === undefined) {
        derivedFlags.allowTextAnswer = mode === "Text Entry";
      }
      if (req.body.allowLinkSubmission === undefined) {
        derivedFlags.allowLinkSubmission = mode === "Link";
      }

      // Count students in this class/semester/section for the counter
      const totalStudentsAssigned = await studentDao.countDocuments({
        course: req.body.course,
        currentSemester: req.body.semester,
        section: req.body.section,
        collegeId: new mongoose.Types.ObjectId(collegeId),
      });

      const assignmentData = {
        ...req.body,
        ...derivedFlags,
        collegeId: new mongoose.Types.ObjectId(collegeId),
        collegeKey: req.user.collegeKey || faculty.collegeKey || "",
        createdBy: new mongoose.Types.ObjectId(req.user.id),
        assignedBy: faculty._id,
        assignedByName: faculty.name,
        totalStudentsAssigned,
      };

      const assignment = await assignmentDao.create(assignmentData);

      // Create Notice + push if Published
      if (assignment.status === ASSIGNMENT_STATUS.PUBLISHED) {
        const description = `An assignment "${assignment.title}" has been published by ${faculty.name} for ${assignment.subjectName}. Due: ${new Date(assignment.dueDate).toLocaleString()}`;
        await Notice.create({
          title: `New Assignment: ${assignment.title}`,
          type: "other",
          date: new Date(),
          location: "Online LMS",
          description,
          college: assignment.collegeId,
          courseName: assignment.courseName,
        });
        await pushAssignmentToClassStudents(
          assignment,
          `New Assignment: ${assignment.title}`,
          description,
        );
      }

      return res.status(201).json({
        success: true,
        message: "Assignment created successfully",
        data: assignment,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  // Update Assignment
  async updateAssignment(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const assignment = await assignmentDao.findById(id);
      if (!assignment) {
        return res
          .status(404)
          .json({ success: false, message: "Assignment not found" });
      }

      // Check ownership or admin status
      if (
        assignment.createdBy.toString() !== req.user.id &&
        req.user.role !== "collegeAdmin" &&
        req.user.role !== "centralAdmin"
      ) {
        return res.status(403).json({
          success: false,
          message: "Forbidden: You cannot modify this assignment",
        });
      }

      const wasDraft = assignment.status === ASSIGNMENT_STATUS.DRAFT;

      // Recalculate totalStudentsAssigned if class-scope fields may have changed
      const updatedCourse = req.body.course || assignment.course;
      const updatedSemester = req.body.semester ?? assignment.semester;
      const updatedSection = req.body.section || assignment.section;
      const updatedCollegeId = assignment.collegeId;

      const freshStudentCount = await studentDao.countDocuments({
        course: updatedCourse,
        currentSemester: updatedSemester,
        section: updatedSection,
        collegeId: updatedCollegeId,
      });

      const updated = await assignmentDao.updateById(id, {
        ...req.body,
        totalStudentsAssigned: freshStudentCount,
      });

      // Trigger notification if published or updated
      if (updated) {
        let msg = `Assignment "${updated.title}" has been updated.`;
        if (wasDraft && updated.status === ASSIGNMENT_STATUS.PUBLISHED) {
          msg = `New Assignment Published: "${updated.title}" for ${updated.subjectName}.`;
        }

        if (updated.status === ASSIGNMENT_STATUS.PUBLISHED) {
          const description = `${msg} Due: ${new Date(updated.dueDate).toLocaleString()}`;
          await Notice.create({
            title: wasDraft
              ? `New Assignment: ${updated.title}`
              : `Assignment Updated: ${updated.title}`,
            type: "other",
            date: new Date(),
            location: "Online LMS",
            description,
            college: updated.collegeId,
            courseName: updated.courseName,
          });
          // Push only when first published (assign), not on every edit
          if (wasDraft) {
            await pushAssignmentToClassStudents(
              updated,
              `New Assignment: ${updated.title}`,
              description,
            );
          }
        }
      }

      return res.status(200).json({
        success: true,
        message: "Assignment updated successfully",
        data: updated,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  // Delete Assignment
  async deleteAssignment(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const assignment = await assignmentDao.findById(id);
      if (!assignment) {
        return res
          .status(404)
          .json({ success: false, message: "Assignment not found" });
      }

      if (
        assignment.createdBy.toString() !== req.user.id &&
        req.user.role !== "collegeAdmin" &&
        req.user.role !== "centralAdmin"
      ) {
        return res.status(403).json({
          success: false,
          message: "Forbidden: You cannot delete this assignment",
        });
      }

      await assignmentDao.deleteById(id);
      // Clean up submissions
      await assignmentSubmissionDao.updateRaw(
        { assignmentId: id },
        { $set: { submissionStatus: "Cancelled" } },
      );

      return res
        .status(200)
        .json({ success: true, message: "Assignment deleted successfully" });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  // Get Faculty's Assignments
  async getFacultyAssignments(req: Request, res: Response) {
    try {
      const faculty = await facultyDao.findOne({ user: req.user.id });
      let filter: any = { collegeId: req.collegeId };

      if (
        req.user.role !== "collegeAdmin" &&
        req.user.role !== "centralAdmin"
      ) {
        if (!faculty) {
          return res
            .status(404)
            .json({ success: false, message: "Faculty profile not found" });
        }
        filter.assignedBy = faculty._id;
      }

      // Add query filters if present
      if (req.query.subjectCode) filter.subjectCode = req.query.subjectCode;
      if (req.query.status) filter.status = req.query.status;
      if (req.query.course) filter.course = req.query.course;
      if (req.query.semester) filter.semester = Number(req.query.semester);
      if (req.query.section) filter.section = req.query.section;

      const assignments = await assignmentDao.find(filter, { createdAt: -1 });
      return res.status(200).json({ success: true, data: assignments });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  // Get Assignment Details for Faculty
  async getAssignmentDetails(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const assignment = await assignmentDao.findById(id);
      if (!assignment) {
        return res
          .status(404)
          .json({ success: false, message: "Assignment not found" });
      }
      return res.status(200).json({ success: true, data: assignment });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  // Get Submissions (showing all students in the class)
  async getAssignmentSubmissions(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const assignment = await assignmentDao.findById(id);
      if (!assignment) {
        return res
          .status(404)
          .json({ success: false, message: "Assignment not found" });
      }

      // Find all students in this class/section
      const students = await studentDao.find({
        course: assignment.course,
        currentSemester: assignment.semester,
        section: assignment.section,
        collegeId: assignment.collegeId,
      });

      // Find actual submissions
      const submissions = await assignmentSubmissionDao.find({
        assignmentId: assignment._id,
      });
      const submissionsMap = new Map(
        submissions.map((s) => [s.studentId.toString(), s]),
      );

      // Merge to return details for all students (whether submitted or not)
      const results = students.map((student) => {
        const sub = submissionsMap.get(student._id.toString());
        return {
          studentId: student._id,
          studentName: student.name,
          rollNumber: student.rollNumber || "N/A",
          submissionId: sub ? sub._id : null,
          submissionStatus: sub
            ? sub.submissionStatus
            : SUBMISSION_STATUS.NOT_SUBMITTED,
          submittedAt: sub ? sub.submittedAt : null,
          isLate: sub ? sub.isLate : false,
          marksObtained:
            sub && sub.marksObtained !== undefined ? sub.marksObtained : null,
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

      return res.status(200).json({ success: true, data: results });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  // Grade Submission (Supports existing submission OR direct offline/manual student grading)
  async gradeSubmission(req: Request, res: Response) {
    try {
      const { submissionId } = req.params;
      const {
        marksObtained,
        feedback,
        remarks,
        resubmissionAllowed,
        studentId,
        assignmentId,
      } = req.body;

      const subIdStr = Array.isArray(submissionId) ? submissionId[0] : submissionId;
      let submission: any = null;
      if (
        subIdStr &&
        subIdStr !== "new" &&
        mongoose.Types.ObjectId.isValid(subIdStr)
      ) {
        submission = await assignmentSubmissionDao.findById(subIdStr);
      }

      let targetAssignmentId = submission ? submission.assignmentId : assignmentId;
      let targetStudentId = submission ? submission.studentId : studentId;

      const assignment = await assignmentDao.findById(targetAssignmentId);
      if (!assignment) {
        return res
          .status(404)
          .json({ success: false, message: "Assignment not found" });
      }

      let newlyCreated = false;
      if (!submission && targetStudentId) {
        const student = await studentDao.findById(targetStudentId);
        if (!student) {
          return res
            .status(404)
            .json({ success: false, message: "Student not found" });
        }

        submission = await assignmentSubmissionDao.findOneAndUpdate(
          { assignmentId: assignment._id, studentId: student._id },
          {
            $setOnInsert: {
              schoolId: assignment.schoolId,
              schoolKey: assignment.schoolKey,
              collegeId: assignment.collegeId,
              collegeKey: assignment.collegeKey,
              assignmentTitle: assignment.title,
              course: assignment.course,
              subjectCode: assignment.subjectCode,
              subjectName: assignment.subjectName,
              studentName: student.name,
              rollNumber: student.rollNumber || "N/A",
              className: student.className,
              section: student.section,
              semester: student.currentSemester,
              academicYear: assignment.academicYear,
              submissionStatus: SUBMISSION_STATUS.SUBMITTED,
              maxMarks: assignment.maxMarks,
              isLate: false,
              submittedAt: new Date(),
            },
          },
          { upsert: true, new: true }
        );
        newlyCreated = true;
      }

      if (!submission) {
        return res
          .status(404)
          .json({ success: false, message: "Submission not found" });
      }

      if (marksObtained > assignment.maxMarks) {
        return res.status(400).json({
          success: false,
          message: `Marks obtained (${marksObtained}) cannot exceed maximum marks (${assignment.maxMarks})`,
        });
      }

      const faculty = await facultyDao.findOne({ user: req.user.id });

      const wasAlreadyGraded =
        !newlyCreated && submission.submissionStatus === SUBMISSION_STATUS.GRADED;

      const updates: any = {
        marksObtained,
        feedback,
        remarks,
        resubmissionAllowed: !!resubmissionAllowed,
        gradedBy: req.user.id,
        gradedByName: faculty ? faculty.name : req.user.name || "Faculty",
        gradedAt: new Date(),
        submissionStatus: resubmissionAllowed
          ? SUBMISSION_STATUS.RESUBMISSION_REQUESTED
          : SUBMISSION_STATUS.GRADED,
      };

      const updatedSubmission = await assignmentSubmissionDao.updateById(
        submission._id,
        updates,
      );

      // Update assignment counters
      const incFields: any = {};
      if (newlyCreated) {
        incFields.totalSubmitted = 1;
      }
      if (!wasAlreadyGraded && !resubmissionAllowed) {
        incFields.totalGraded = 1;
      }

      if (Object.keys(incFields).length > 0) {
        await assignmentDao.updateRawById(assignment._id, {
          $inc: incFields,
        });
      }

      // Create Notice for the student
      await Notice.create({
        title: `Assignment Graded: ${assignment.title}`,
        type: "other",
        date: new Date(),
        location: "Online LMS",
        description: `Your submission for "${assignment.title}" has been graded. Marks: ${marksObtained}/${assignment.maxMarks}. Feedback: ${feedback || "No feedback left."}`,
        college: assignment.collegeId,
        courseName: assignment.courseName,
      });

      return res.status(200).json({
        success: true,
        message: "Submission graded successfully",
        data: updatedSubmission,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  // Override Submissions (Lock, Unlock, Extend deadline)
  async facultyOverride(req: Request, res: Response) {
    try {
      const { id } = req.params; // Assignment ID
      const { studentIds, action, extendedDueDate } = req.body;

      const assignment = await assignmentDao.findById(id);
      if (!assignment) {
        return res
          .status(404)
          .json({ success: false, message: "Assignment not found" });
      }

      if (!studentIds || studentIds.length === 0) {
        // Class-wide override
        if (action === "extend") {
          await assignmentDao.updateById(assignment._id, {
            dueDate: new Date(extendedDueDate),
          });
          // Create Notice
          await Notice.create({
            title: `Deadline Extended: ${assignment.title}`,
            type: "other",
            date: new Date(),
            location: "Online LMS",
            description: `The deadline for the assignment "${assignment.title}" has been extended to ${new Date(extendedDueDate).toLocaleString()}`,
            college: assignment.collegeId,
            courseName: assignment.courseName,
          });
        } else if (action === "lock") {
          await assignmentDao.updateById(assignment._id, {
            status: ASSIGNMENT_STATUS.CLOSED,
          });
        } else if (action === "unlock") {
          await assignmentDao.updateById(assignment._id, {
            status: ASSIGNMENT_STATUS.PUBLISHED,
          });
        }
      } else {
        // Student-specific overrides
        for (const studentId of studentIds) {
          const student = await studentDao.findById(studentId);
          if (!student) continue;

          const filter = {
            assignmentId: assignment._id,
            studentId: student._id,
          };
          const update: any = {};
          if (action === "extend") {
            update.extendedDueDate = new Date(extendedDueDate);
          } else if (action === "lock") {
            update.isLocked = true;
          } else if (action === "unlock") {
            update.isLocked = false;
            update.resubmissionAllowed = true; // allow submission again
          }

          await assignmentSubmissionDao.findOneAndUpdate(
            filter,
            {
              $set: update,
              $setOnInsert: {
                schoolId: assignment.schoolId,
                schoolKey: assignment.schoolKey,
                collegeId: assignment.collegeId,
                collegeKey: assignment.collegeKey,
                assignmentTitle: assignment.title,
                course: assignment.course,
                subjectCode: assignment.subjectCode,
                subjectName: assignment.subjectName,
                studentName: student.name,
                rollNumber: student.rollNumber || "N/A",
                className: student.className,
                section: student.section,
                semester: student.currentSemester,
                academicYear: assignment.academicYear,
                submissionStatus: SUBMISSION_STATUS.NOT_SUBMITTED,
                maxMarks: assignment.maxMarks,
                isLate: false,
              },
            },
            { upsert: true, new: true },
          );
        }
      }

      return res.status(200).json({
        success: true,
        message: `Override (${action}) applied successfully`,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  // ─── STUDENT WORKFLOWS ────────────────────────────────────────────────────────

  // Get student dashboard statistics
  async getStudentDashboard(req: Request, res: Response) {
    try {
      const student = await studentDao.findOne({ user: req.user.id });
      if (!student) {
        return res
          .status(404)
          .json({ success: false, message: "Student profile not found" });
      }

      const collegeId = student.collegeId || student.college;
      const assignments = await assignmentDao.find({
        course: student.course,
        semester: student.currentSemester,
        section: student.section,
        collegeId: collegeId,
        status: ASSIGNMENT_STATUS.PUBLISHED,
        assignedDate: { $lte: new Date() },
      });

      const submissions = await assignmentSubmissionDao.find({
        studentId: student._id,
      });
      const submissionsMap = new Map(
        submissions.map((s) => [s.assignmentId.toString(), s]),
      );

      let upcoming = 0;
      let completed = 0;
      let overdue = 0;
      let graded = 0;
      let totalMarksObtained = 0;
      let totalMaxMarks = 0;
      const feedbacks: any[] = [];

      const now = new Date();

      for (const ass of assignments) {
        const sub = submissionsMap.get(ass._id.toString());
        const effectiveDueDate =
          sub && (sub as any).extendedDueDate
            ? new Date((sub as any).extendedDueDate)
            : new Date(ass.dueDate);

        const status = sub
          ? sub.submissionStatus
          : SUBMISSION_STATUS.NOT_SUBMITTED;

        if (status === SUBMISSION_STATUS.GRADED && sub) {
          completed++;
          graded++;
          totalMarksObtained += sub.marksObtained || 0;
          totalMaxMarks += ass.maxMarks;
          if (sub.feedback) {
            feedbacks.push({
              assignmentId: ass._id,
              assignmentTitle: ass.title,
              subjectName: ass.subjectName,
              feedback: sub.feedback,
              marksObtained: sub.marksObtained,
              maxMarks: ass.maxMarks,
              gradedAt: sub.gradedAt || sub.updatedAt,
            });
          }
        } else if (
          sub &&
          (status === SUBMISSION_STATUS.SUBMITTED ||
            status === SUBMISSION_STATUS.LATE_SUBMITTED)
        ) {
          completed++;
        } else {
          // Uncompleted
          if (now > effectiveDueDate) {
            overdue++;
          } else {
            upcoming++;
          }
        }
      }

      const averagePercentage =
        totalMaxMarks > 0 ? (totalMarksObtained / totalMaxMarks) * 100 : 0;

      return res.status(200).json({
        success: true,
        data: {
          upcoming,
          completed,
          pending: upcoming + overdue,
          overdue,
          averageMarks: Number(averagePercentage.toFixed(1)),
          recentFeedback: feedbacks.slice(0, 5),
        },
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  // Get student assignment list (merged with submission status)
  async getStudentAssignments(req: Request, res: Response) {
    try {
      const student = await studentDao.findOne({ user: req.user.id });
      if (!student) {
        return res
          .status(404)
          .json({ success: false, message: "Student profile not found" });
      }

      const collegeId = student.collegeId || student.college;
      const assignments = await assignmentDao.find({
        course: student.course,
        semester: student.currentSemester,
        section: student.section,
        collegeId: collegeId,
        status: ASSIGNMENT_STATUS.PUBLISHED,
        assignedDate: { $lte: new Date() },
      });

      const submissions = await assignmentSubmissionDao.find({
        studentId: student._id,
      });
      const submissionsMap = new Map(
        submissions.map((s) => [s.assignmentId.toString(), s]),
      );

      const results = assignments.map((ass) => {
        const sub = submissionsMap.get(ass._id.toString());
        const extendedDueDate = sub ? (sub as any).extendedDueDate : null;
        const isLocked = sub ? (sub as any).isLocked : false;
        const resubmissionAllowed = sub ? sub.resubmissionAllowed : false;

        return {
          assignmentId: ass._id,
          title: ass.title,
          description: ass.description,
          subjectCode: ass.subjectCode,
          subjectName: ass.subjectName,
          assignedByName: ass.assignedByName,
          assignmentType: ass.assignmentType,
          submissionMode: (ass as any).submissionMode || "File Upload",
          maxMarks: ass.maxMarks,
          assignedDate: ass.assignedDate,
          dueDate: ass.dueDate,
          allowLateSubmission: ass.allowLateSubmission,
          status: ass.status,
          submissionStatus: sub
            ? sub.submissionStatus
            : SUBMISSION_STATUS.NOT_SUBMITTED,
          submittedAt: sub ? sub.submittedAt : null,
          isLate: sub ? sub.isLate : false,
          marksObtained: sub ? sub.marksObtained : null,
          feedback: sub ? sub.feedback : null,
          remarks: sub ? sub.remarks : null,
          extendedDueDate,
          isLocked,
          resubmissionAllowed,
        };
      });

      return res.status(200).json({ success: true, data: results });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  // Get single assignment with student's submission history - flat merged for frontend
  async getStudentAssignmentDetails(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const assignment = await assignmentDao.findById(id);
      if (!assignment || assignment.status !== ASSIGNMENT_STATUS.PUBLISHED) {
        return res.status(404).json({
          success: false,
          message: "Assignment not found or not published",
        });
      }

      const student = await studentDao.findOne({ user: req.user.id });
      if (!student) {
        return res
          .status(404)
          .json({ success: false, message: "Student profile not found" });
      }

      const submission = await assignmentSubmissionDao.findOne({
        assignmentId: assignment._id,
        studentId: student._id,
      });

      // Derive effective submission flags from submissionMode
      const mode = (assignment as any).submissionMode || "File Upload";
      const effectiveAllowFileUpload = mode === "File Upload";
      const effectiveAllowTextAnswer =
        mode === "Offline"
          ? false
          : assignment.allowTextAnswer || mode === "Text Entry";
      const effectiveAllowLinkSubmission =
        mode === "Offline"
          ? false
          : assignment.allowLinkSubmission || mode === "Link";

      // Return a flat merged object that the student submission page consumes directly
      const data = {
        assignmentId: assignment._id,
        title: assignment.title,
        description: assignment.description,
        subjectCode: assignment.subjectCode,
        subjectName: assignment.subjectName,
        assignedByName: assignment.assignedByName,
        assignmentType: assignment.assignmentType,
        maxMarks: assignment.maxMarks,
        passingMarks: assignment.passingMarks,
        assignedDate: assignment.assignedDate,
        dueDate: assignment.dueDate,
        instructions: assignment.instructions || "",
        allowedFileTypes: assignment.allowedFileTypes || [],
        maxFileSizeMB: assignment.maxFileSizeMB || 50,
        allowLateSubmission: assignment.allowLateSubmission,
        submissionMode: mode,
        allowTextAnswer: effectiveAllowTextAnswer,
        allowLinkSubmission: effectiveAllowLinkSubmission,
        allowFileUpload: effectiveAllowFileUpload,
        referenceAttachments: assignment.attachments || [],
        // Submission state (null-safe defaults when no submission exists)
        submissionStatus: submission
          ? submission.submissionStatus
          : "Not Submitted",
        submittedAt: submission ? submission.submittedAt : null,
        isLate: submission ? submission.isLate : false,
        marksObtained: submission ? submission.marksObtained : null,
        feedback: submission ? submission.feedback : null,
        attachments: submission ? submission.attachments || [] : [],
        textAnswer: submission ? submission.textAnswer || "" : "",
        submissionLink: submission ? submission.submissionLink || "" : "",
        resubmissionAllowed: submission
          ? submission.resubmissionAllowed
          : false,
        extendedDueDate: submission
          ? (submission as any).extendedDueDate
          : null,
        isLocked: submission ? (submission as any).isLocked || false : false,
        versionHistory: submission
          ? (submission as any).versionHistory || []
          : [],
      };

      return res.status(200).json({ success: true, data });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  // Submit Assignment
  async submitAssignment(req: Request, res: Response) {
    try {
      const { id } = req.params; // Assignment ID
      const {
        textAnswer,
        submissionLink,
        attachments: bodyAttachments,
      } = req.body;

      const assignment = await assignmentDao.findById(id);
      if (!assignment || assignment.status === ASSIGNMENT_STATUS.DRAFT) {
        return res
          .status(404)
          .json({ success: false, message: "Assignment not found or closed" });
      }

      const student = await studentDao.findOne({ user: req.user.id });
      if (!student) {
        return res
          .status(404)
          .json({ success: false, message: "Student profile not found" });
      }

      const submission = await assignmentSubmissionDao.findOne({
        assignmentId: assignment._id,
        studentId: student._id,
      });

      const now = new Date();

      // Check lock status
      if (submission && (submission as any).isLocked) {
        return res.status(403).json({
          success: false,
          message: "Submission is locked by the faculty",
        });
      }
      if (assignment.status === ASSIGNMENT_STATUS.CLOSED) {
        return res.status(403).json({
          success: false,
          message: "Assignment is closed by the faculty",
        });
      }

      // Check deadline
      const deadline =
        submission && (submission as any).extendedDueDate
          ? new Date((submission as any).extendedDueDate)
          : new Date(assignment.dueDate);
      const isLate = now > deadline;

      if (isLate && !assignment.allowLateSubmission) {
        return res.status(403).json({
          success: false,
          message:
            "Submission deadline has passed and late submissions are disabled",
        });
      }

      // Check resubmission permissions
      if (
        submission &&
        submission.submissionStatus === SUBMISSION_STATUS.GRADED &&
        !submission.resubmissionAllowed
      ) {
        return res.status(403).json({
          success: false,
          message: "Assignment already graded. Resubmission not allowed",
        });
      }
      if (
        submission &&
        submission.submissionStatus === SUBMISSION_STATUS.SUBMITTED &&
        !submission.resubmissionAllowed
      ) {
        return res.status(403).json({
          success: false,
          message: "Assignment already submitted and pending review",
        });
      }

      // Check submission mode restrictions
      const mode = (assignment as any).submissionMode || "File Upload";
      if (mode === "Offline") {
        return res.status(400).json({
          success: false,
          message:
            "This assignment requires offline submission. Online submissions are disabled.",
        });
      }

      // Validate required inputs based on submissionMode
      const reqFiles = (req.files as Express.Multer.File[]) || [];
      const hasFiles =
        reqFiles.length > 0 || (bodyAttachments && bodyAttachments.length > 0);
      const hasText = !!(textAnswer && textAnswer.trim());
      const hasLink = !!(submissionLink && submissionLink.trim());

      if (mode === "Text Entry" && !hasText) {
        return res.status(400).json({
          success: false,
          message: "A text answer is required for this assignment.",
        });
      }

      if (mode === "Link" && !hasLink) {
        return res.status(400).json({
          success: false,
          message: "A submission link is required for this assignment.",
        });
      }

      if (mode === "File Upload" && !hasFiles && !hasText && !hasLink) {
        return res.status(400).json({
          success: false,
          message: "Please upload at least one file for submission.",
        });
      }

      // Handle file attachments from request
      const files = (req.files as Express.Multer.File[]) || [];
      const fileAttachments = await Promise.all(
        files.map(async (file) => {
          const fileUrl = await uploadFileToCloudinary(file.path);
          return {
            fileName: file.originalname,
            fileUrl,
            fileType: file.mimetype,
          };
        }),
      );

      // Combine body-provided attachments and uploaded files
      const finalAttachments = [...(bodyAttachments || []), ...fileAttachments];

      const filter = { assignmentId: assignment._id, studentId: student._id };
      const subStatus = isLate
        ? SUBMISSION_STATUS.LATE_SUBMITTED
        : SUBMISSION_STATUS.SUBMITTED;

      // Snapshot current submission into versionHistory before overwriting
      if (submission) {
        await assignmentSubmissionDao.findOneAndUpdate(
          filter,
          {
            $push: {
              versionHistory: {
                submittedAt: submission.submittedAt,
                attachments: submission.attachments || [],
                submissionStatus: submission.submissionStatus,
                textAnswer: submission.textAnswer || "",
                submissionLink: submission.submissionLink || "",
              },
            },
          },
          { new: false, upsert: false },
        );
      }

      const updateData = {
        schoolId: assignment.schoolId,
        schoolKey: assignment.schoolKey,
        collegeId: assignment.collegeId,
        collegeKey: assignment.collegeKey,
        assignmentTitle: assignment.title,
        course: assignment.course,
        subjectCode: assignment.subjectCode,
        subjectName: assignment.subjectName,
        studentName: student.name,
        rollNumber: student.rollNumber || "N/A",
        className: student.className,
        section: student.section,
        semester: student.currentSemester,
        academicYear: assignment.academicYear,
        submissionStatus: subStatus,
        textAnswer,
        submissionLink,
        attachments: finalAttachments,
        submittedAt: now,
        isLate,
        maxMarks: assignment.maxMarks,
        resubmissionAllowed: false, // Reset flag after submission
      };

      const finalSubmission = await assignmentSubmissionDao.findOneAndUpdate(
        filter,
        { $set: updateData },
        { upsert: true, new: true },
      );

      // Update counters on Assignment
      // Increment if this is a brand-new submission OR if prior record was only a faculty-initialized "Not Submitted" stub
      const wasAlreadyCounted =
        submission &&
        [
          SUBMISSION_STATUS.SUBMITTED,
          SUBMISSION_STATUS.LATE_SUBMITTED,
          SUBMISSION_STATUS.GRADED,
          SUBMISSION_STATUS.RESUBMISSION_REQUESTED,
        ].includes(submission.submissionStatus as any);

      if (!wasAlreadyCounted) {
        await assignmentDao.updateRawById(assignment._id, {
          $inc: { totalSubmitted: 1 },
        });
      }

      // Notify Faculty via a Notice
      await Notice.create({
        title: `Assignment Submission: ${student.name}`,
        type: "other",
        date: new Date(),
        location: "Online LMS",
        description: `Student ${student.name} (${student.rollNumber}) has uploaded a submission for "${assignment.title}". Status: ${subStatus}.`,
        college: assignment.collegeId,
        courseName: assignment.courseName,
      });

      return res.status(200).json({
        success: true,
        message: isLate
          ? "Assignment submitted late successfully"
          : "Assignment submitted successfully",
        data: finalSubmission,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  // Helper endpoint to check allowed file extensions
  async getAllowedExtensions(req: Request, res: Response) {
    return res.status(200).json({
      success: true,
      data: {
        extensions: [
          ".pdf",
          ".doc",
          ".docx",
          ".xls",
          ".xlsx",
          ".zip",
          ".rar",
          ".png",
          ".jpg",
          ".jpeg",
          ".txt",
          ".py",
          ".js",
          ".ts",
          ".java",
          ".cpp",
        ],
        maxFileSizeMb: 50,
      },
    });
  }
}

export default new AssignmentService();
