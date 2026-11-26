import { Request, Response, NextFunction } from "express";
import billingDao from "../../dao/billingDao";

class BillingService {
  async createInvoice(req: Request, res: Response, next: NextFunction) {
    try {
      const { collegeId, amount, plan, status, invoiceNumber, billingDate } = req.body;
      const billing = await billingDao.create({
        collegeId,
        amount,
        plan,
        status: status || "Unpaid",
        invoiceNumber,
        billingDate: billingDate || new Date(),
      });
      return res.status(201).json({ success: true, data: billing });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async getAllInvoices(req: Request, res: Response, next: NextFunction) {
    try {
      const filter: any = {};
      if (req.user.role !== "central_admin") {
        if (req.collegeId) {
          filter.collegeId = req.collegeId;
        } else {
          return res.status(200).json({ success: true, results: 0, data: [] });
        }
      }
      const billings = await billingDao.find(filter);
      return res.status(200).json({ success: true, results: billings.length, data: billings });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }
}

export default new BillingService();
