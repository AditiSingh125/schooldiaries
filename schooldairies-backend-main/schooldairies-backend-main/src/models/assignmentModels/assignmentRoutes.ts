import { RequestHandler, Router } from "express";
import assignmentService from "./assignmentService";
import { verifyToken } from "../../utils/auth";
import { tenantExtractor } from "../../middlewares/tenant";
import { validate } from "../../utils/validations";
import { assignmentUpload, uploadFileToCloudinary } from "../../middlewares/uploadMiddleware";
import {
  createAssignmentValidation,
  updateAssignmentValidation,
  submitAssignmentValidation,
  gradeSubmissionValidation,
  overrideValidation,
} from "./assignmentValidations";

const assignmentRouter = Router();

assignmentRouter.use(verifyToken(), tenantExtractor());

// Upload files endpoint
assignmentRouter.post(
  "/upload",
  assignmentUpload.array("files", 10),
  (async (req, res) => {
    try {
      const files = (req.files as Express.Multer.File[]) || [];
      const fileData = await Promise.all(
        files.map(async (file) => {
          const fileUrl = await uploadFileToCloudinary(file.path);
          return {
            fileName: file.originalname,
            fileUrl,
            fileType: file.mimetype,
          };
        })
      );
      return res.status(200).json({ success: true, data: fileData });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }) as RequestHandler
);

// File extensions info
assignmentRouter.get("/extensions", assignmentService.getAllowedExtensions as RequestHandler);

// Faculty operations
assignmentRouter.get("/assigned-classes", assignmentService.getAssignedClasses as RequestHandler);
assignmentRouter.get("/", assignmentService.getFacultyAssignments as RequestHandler);
assignmentRouter.post("/", validate(createAssignmentValidation), assignmentService.createAssignment as RequestHandler);
assignmentRouter.get("/:id", assignmentService.getAssignmentDetails as RequestHandler);
assignmentRouter.patch("/:id", validate(updateAssignmentValidation), assignmentService.updateAssignment as RequestHandler);
assignmentRouter.delete("/:id", assignmentService.deleteAssignment as RequestHandler);
assignmentRouter.get("/:id/submissions", assignmentService.getAssignmentSubmissions as RequestHandler);
assignmentRouter.post("/:id/override", validate(overrideValidation), assignmentService.facultyOverride as RequestHandler);
assignmentRouter.patch("/submissions/:submissionId/grade", validate(gradeSubmissionValidation), assignmentService.gradeSubmission as RequestHandler);

// Student operations
assignmentRouter.get("/student/dashboard", assignmentService.getStudentDashboard as RequestHandler);
assignmentRouter.get("/student/assignments", assignmentService.getStudentAssignments as RequestHandler);
// Support both singular and plural forms for the detail endpoint
assignmentRouter.get("/student/assignment/:id", assignmentService.getStudentAssignmentDetails as RequestHandler);
assignmentRouter.get("/student/assignments/:id", assignmentService.getStudentAssignmentDetails as RequestHandler);
// Top-level /:id/submit so the student can POST without needing the /student prefix
assignmentRouter.post(
  "/:id/submit",
  assignmentUpload.array("files", 10),
  validate(submitAssignmentValidation),
  assignmentService.submitAssignment as RequestHandler
);
// Legacy alias kept for backwards compatibility
assignmentRouter.post(
  "/student/assignment/:id/submit",
  assignmentUpload.array("files", 10),
  validate(submitAssignmentValidation),
  assignmentService.submitAssignment as RequestHandler
);

export default assignmentRouter;
