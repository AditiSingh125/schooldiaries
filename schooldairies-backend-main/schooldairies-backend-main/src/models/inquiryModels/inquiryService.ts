import { Request, Response, NextFunction } from "express";
import inquiryDao from "../../dao/inquiryDao";
import { User } from "../../../lib/models";
import { Role } from "../../../lib/enums";
import notificationTokenDao from "../../dao/notificationTokenDao";
import { sendPushNotification } from "../../utils/firebase";

class InquiryService {
  async createInquiry(req: Request, res: Response, next: NextFunction) {
    try {
      const { name, mobile, institution, type } = req.body;

      if (!name || !mobile || !institution || !type) {
        return res.status(400).json({ success: false, message: "Missing required fields: name, mobile, institution, and type are all required." });
      }

      if (type !== "Request Pricing" && type !== "Book Free Demo") {
        return res.status(400).json({ success: false, message: "Invalid inquiry type. Must be 'Request Pricing' or 'Book Free Demo'." });
      }

      const inquiry = await inquiryDao.create({
        name,
        mobile,
        institution,
        type,
      });

      // Send push notification to all Central Admins
      (async () => {
        try {
          const admins = await User.find({ role: Role.CENTRAL_ADMIN });
          const adminIds = admins.map((a: any) => a._id);
          if (adminIds.length > 0) {
            const tokens = await notificationTokenDao.getTokensByUserIds(adminIds);
            const tokenStrings = tokens.map((t: any) => t.token);
            if (tokenStrings.length > 0) {
              await sendPushNotification({
                tokens: tokenStrings,
                title: `New ${type} Inquiry`,
                body: `${name} from ${institution} has requested this.`,
                data: {
                  type: "inquiry",
                  click_action: "/dashboard?tab=inquiry"
                }
              });
            }
          }
        } catch (pushErr: any) {
          console.error("Failed to send inquiry push notification to central admins:", pushErr.message);
        }
      })();

      return res.status(201).json({ success: true, data: inquiry });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }


  async getAllInquiries(req: Request, res: Response, next: NextFunction) {
    try {
      const { role } = req.user;
      if (role !== "centralAdmin") {
        return res.status(403).json({ success: false, message: "Forbidden: Only central administrators can access inquiries." });
      }

      const inquiries = await inquiryDao.find();
      return res.status(200).json({ success: true, results: inquiries.length, data: inquiries });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }
}

export default new InquiryService();
