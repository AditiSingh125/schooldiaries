import { Request, Response, NextFunction } from "express";
import supportTicketDao from "../../dao/supportTicketDao";
import { User } from "../../../lib/models";
import { Role } from "../../../lib/enums";
import notificationTokenDao from "../../dao/notificationTokenDao";
import { sendPushNotification } from "../../utils/firebase";

class SupportTicketService {
  async createTicket(req: Request, res: Response, next: NextFunction) {
    try {
      const { role, collegeId: userCollegeId } = req.user;
      const { title, description, priority, collegeId } = req.body;

      const collegeIdToUse = role === "centralAdmin" ? collegeId : (userCollegeId || req.collegeId || collegeId);

      const ticket = await supportTicketDao.create({
        title,
        description,
        priority,
        collegeId: collegeIdToUse,
        status: "Open",
      });

      // Send push notification to all centralAdmin users
      try {
        const centralAdmins = await User.find({ role: Role.CENTRAL_ADMIN });
        const centralAdminIds = centralAdmins.map(admin => admin._id);

        if (centralAdminIds.length > 0) {
          const tokens = await notificationTokenDao.getTokensByUserIds(centralAdminIds);
          if (tokens.length > 0) {
            const tokenStrings = tokens.map((t: any) => t.token);
            await sendPushNotification({
              tokens: tokenStrings,
              title: "New Support Ticket Created",
              body: `A new support ticket has been created: "${title}" by ${req.user.username || "User"} (${role})`,
              data: {
                ticketId: ticket._id.toString(),
                click_action: "/support-tickets",
              }
            });
          }
        }
      } catch (notifErr) {
        console.error("Failed to send push notification to central admin:", notifErr);
      }

      return res.status(201).json({ success: true, data: ticket });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async getAllTickets(req: Request, res: Response, next: NextFunction) {
    try {
      const { role, collegeId } = req.user;
      if (role !== "centralAdmin" && role !== "collegeAdmin") {
        return res.status(403).json({ success: false, message: "Forbidden: Only admins can retrieve support tickets." });
      }

      let filter = {};
      if (role === "collegeAdmin") {
        filter = { collegeId };
      }

      const tickets = await supportTicketDao.find(filter);
      return res.status(200).json({ success: true, results: tickets.length, data: tickets });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  async updateTicket(req: Request, res: Response, next: NextFunction) {
    try {
      const { role, collegeId: userCollegeId } = req.user;
      if (role !== "centralAdmin" && role !== "collegeAdmin") {
        return res.status(403).json({ success: false, message: "Forbidden: Only admins can update support tickets." });
      }

      const ticketToUpdate = await supportTicketDao.findById(req.params.id);
      if (!ticketToUpdate) {
        return res.status(404).json({ success: false, message: "Ticket not found." });
      }

      if (role === "collegeAdmin" && ticketToUpdate.collegeId?.toString() !== userCollegeId?.toString()) {
        return res.status(403).json({ success: false, message: "Forbidden: You cannot modify tickets of other institutions." });
      }

      const { status, priority, assignedTo } = req.body;
      const ticket = await supportTicketDao.updateById(req.params.id, { status, priority, assignedTo });
      return res.status(200).json({ success: true, data: ticket });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }
}

export default new SupportTicketService();
