import { RequestHandler, Router } from "express";
import inquiryService from "./inquiryService";
import { verifyToken } from "../../utils/auth";

const inquiryRouter = Router();

// Public route for submitting inquiries
inquiryRouter.post("/", inquiryService.createInquiry as RequestHandler);

// Protected route for fetching all inquiries (requires Central Admin)
inquiryRouter.get("/", verifyToken(), inquiryService.getAllInquiries as RequestHandler);

export default inquiryRouter;
