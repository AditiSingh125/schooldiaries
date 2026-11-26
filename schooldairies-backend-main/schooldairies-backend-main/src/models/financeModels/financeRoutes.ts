import { RequestHandler, Router } from "express";
import financeService from "./financeService";
import { verifyToken } from "../../utils/auth";
import { tenantExtractor } from "../../middlewares/tenant";
import { upload, uploadFileToCloudinary } from "../../middlewares/uploadMiddleware";

const financeRouter = Router();

// Apply auth and tenant middlewares to all routes
financeRouter.use(verifyToken(), tenantExtractor());

financeRouter.get("/dashboard", financeService.getDashboardStats as RequestHandler);
financeRouter.post("/collect", financeService.collectFee as RequestHandler);
financeRouter.get("/transactions", financeService.getTransactions as RequestHandler);
financeRouter.get("/transactions/:id", financeService.getTransactionDetails as RequestHandler);
financeRouter.patch("/transactions/:id/verify", financeService.verifyTransaction as RequestHandler);
financeRouter.post("/student-fee/:id/adjust", financeService.adjustDues as RequestHandler);
financeRouter.get("/reports", financeService.getReports as RequestHandler);
financeRouter.get("/payment-settings", financeService.getPaymentSettings as RequestHandler);
financeRouter.put("/payment-settings", financeService.updatePaymentSettings as RequestHandler);

// Upload payment proof screenshot
financeRouter.post(
  "/upload-proof",
  upload.single("screenshot"),
  (async (req, res) => {
    try {
      const file = req.file;
      if (!file) {
        return res.status(400).json({ success: false, message: "No file uploaded" });
      }
      const fileUrl = await uploadFileToCloudinary(file.path, "schooldairies-payment-proofs");
      return res.status(200).json({ success: true, data: { fileUrl } });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }) as RequestHandler
);

export default financeRouter;
