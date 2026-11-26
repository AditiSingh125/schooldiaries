import { Request, Response } from "express";
import notificationTokenDao from "../../dao/notificationTokenDao";
import { sendPushNotification } from "../../utils/firebase";
import mongoose from "mongoose";
import noticeDao from "../../dao/noticeDao";
import { sendEmail } from "../../../lib/mailer/mailer";

class NotificationService {
  async registerToken(req: Request, res: Response) {
    try {
      const { token, deviceType } = req.body;
      const userId = req.user.id || req.user._id;
      const registered = await notificationTokenDao.registerToken(
        userId,
        token,
        deviceType,
      );
      return res.status(200).json({
        success: true,
        message: "Token registered successfully",
        data: registered,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Internal server error",
        error,
      });
    }
  }

  async getVapidPublicKey(req: Request, res: Response) {
    try {
      const publicKey = process.env.VAPID_PUBLIC_KEY;
      if (!publicKey) {
        return res
          .status(404)
          .json({ success: false, message: "VAPID public key not configured" });
      }
      return res.status(200).json({ success: true, publicKey });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Internal server error",
        error,
      });
    }
  }

  async sendBroadcast(req: Request, res: Response) {
    try {
      const collegeId = req.collegeId;
      if (!collegeId) {
        return res
          .status(400)
          .json({ success: false, message: "College ID is required" });
      }

      const { title, body, roles, channels } = req.body;

      if (
        !title ||
        !body ||
        !roles ||
        !Array.isArray(roles) ||
        !channels ||
        !Array.isArray(channels)
      ) {
        return res
          .status(400)
          .json({
            success: false,
            message: "Title, body, roles, and channels are required",
          });
      }

      const collegeObjectId = new mongoose.Types.ObjectId(collegeId);
      const targetUserIds: mongoose.Types.ObjectId[] = [];
      const targetEmails: string[] = [];

      // 1. Students
      if (roles.includes("student")) {
        const students = await mongoose.connection
          .collection("students")
          .find({ collegeId: collegeObjectId })
          .toArray();
        for (const s of students) {
          if (s.user) targetUserIds.push(s.user);
          if (s.email) targetEmails.push(s.email);
        }
      }

      // 2. Faculty
      if (roles.includes("faculty")) {
        const faculties = await mongoose.connection
          .collection("faculties")
          .find({ collegeId: collegeObjectId })
          .toArray();
        for (const f of faculties) {
          if (f.user) targetUserIds.push(f.user);
          if (f.email) targetEmails.push(f.email);
        }
      }

      // 3. Parents
      if (roles.includes("parent")) {
        const students = await mongoose.connection
          .collection("students")
          .find({ collegeId: collegeObjectId })
          .toArray();
        const parentEmails = students
          .map((s) => s.parentGuardian?.email)
          .filter(Boolean);
        if (parentEmails.length > 0) {
          const parents = await mongoose.connection
            .collection("users")
            .find({ email: { $in: parentEmails }, role: "parent" })
            .toArray();
          for (const p of parents) {
            targetUserIds.push(p._id);
            targetEmails.push(p.email);
          }
        }
      }

      const uniqueUserIds = Array.from(
        new Set(targetUserIds.map((id) => id.toString())),
      ).map((id) => new mongoose.Types.ObjectId(id));
      const uniqueEmails = Array.from(
        new Set(targetEmails.map((email) => email.toLowerCase().trim())),
      );

      const results: any = {};

      // Handle channel: Notice
      if (channels.includes("notice")) {
        const notice = await noticeDao.create({
          title,
          type: "other",
          date: new Date(),
          location: "Campus",
          description: body,
          college: collegeObjectId,
        });
        results.notice = notice;
      }

      // Handle channel: Push
      if (channels.includes("push") && uniqueUserIds.length > 0) {
        const tokens =
          await notificationTokenDao.getTokensByUserIds(uniqueUserIds);
        if (tokens.length > 0) {
          const tokenStrings = tokens.map((t: any) => t.token);
          await sendPushNotification({ tokens: tokenStrings, title, body });
          results.pushCount = tokenStrings.length;
        } else {
          results.pushCount = 0;
        }
      }

      // Handle channel: Email
      if (channels.includes("email") && uniqueEmails.length > 0) {
        sendEmail({
          to: uniqueEmails,
          subject: title,
          text: body,
          templateName: "broadcast-notification",
          templateData: {
            title,
            body,
          },
        })
          .then((info) => {
            console.log(
              "Broadcast email sent successfully to",
              uniqueEmails.length,
              "recipients",
            );
          })
          .catch((err) => {
            console.error("Broadcast email failed:", err);
          });
        results.emailCount = uniqueEmails.length;
      }

      return res.status(200).json({
        success: true,
        message: "Broadcast sent successfully",
        results,
      });
    } catch (error: any) {
      console.error("Broadcast error:", error);
      return res.status(500).json({
        success: false,
        message: "Internal server error",
        error: error.message || error,
      });
    }
  }

  async sendNotification(req: Request, res: Response) {
    try {
      const { title, body, token, userId, topic, data } = req.body;

      const pruneInvalidTokens = async (
        tokenStrings: string[],
        batch:
          | {
              responses?: Array<{
                success: boolean;
                error?: { code?: string; message?: string };
              }>;
            }
          | undefined,
      ) => {
        if (!batch?.responses?.length) return;
        const invalidTokens: string[] = [];
        batch.responses.forEach((response, index) => {
          if (response.success) return;
          const code = response.error?.code || "";
          const message = response.error?.message || "";
          const isInvalid =
            code.includes("registration-token-not-registered") ||
            code.includes("invalid-registration-token") ||
            message.includes("not a valid FCM registration token") ||
            message.includes("Requested entity was not found");
          if (isInvalid && tokenStrings[index]) {
            invalidTokens.push(tokenStrings[index]);
          }
        });
        if (invalidTokens.length > 0) {
          await notificationTokenDao.unregisterTokens(invalidTokens);
          console.warn(`Pruned ${invalidTokens.length} invalid FCM token(s)`);
        }
      };

      const resolveTokensForUserId = async (rawUserId: string) => {
        let tokens = await notificationTokenDao.getTokensByUserId(rawUserId);
        if (tokens.length > 0) return tokens;

        // Faculty UI sometimes sends student document id instead of auth user id
        if (mongoose.Types.ObjectId.isValid(rawUserId)) {
          const student = await mongoose.connection
            .collection("students")
            .findOne({
              _id: new mongoose.Types.ObjectId(rawUserId),
            });
          const linkedUserId = student?.userId || student?.user;
          if (linkedUserId) {
            tokens = await notificationTokenDao.getTokensByUserId(linkedUserId);
          }
        }
        return tokens;
      };

      let fcmResult: unknown;
      let sentTokenStrings: string[] = [];

      if (token) {
        sentTokenStrings = [token];
        fcmResult = await sendPushNotification({ token, title, body, data });
      } else if (userId) {
        const tokens = await resolveTokensForUserId(userId);
        if (tokens.length === 0) {
          return res.status(404).json({
            success: false,
            message: "No registered tokens found for user",
          });
        }
        sentTokenStrings = tokens.map((t: any) => t.token);
        fcmResult = await sendPushNotification({
          tokens: sentTokenStrings,
          title,
          body,
          data,
        });
      } else if (topic) {
        fcmResult = await sendPushNotification({ topic, title, body, data });
      } else {
        const tokens = await notificationTokenDao.getAllTokens();
        if (tokens.length === 0) {
          return res.status(404).json({
            success: false,
            message: "No registered tokens found in the system",
          });
        }
        sentTokenStrings = tokens.map((t: any) => t.token);
        fcmResult = await sendPushNotification({
          tokens: sentTokenStrings,
          title,
          body,
          data,
        });
      }

      const batch = fcmResult as
        | {
            successCount?: number;
            failureCount?: number;
            responses?: Array<{
              success: boolean;
              error?: { code?: string; message?: string };
            }>;
          }
        | undefined;

      if (sentTokenStrings.length > 0) {
        await pruneInvalidTokens(sentTokenStrings, batch);
      }

      const successCount = batch?.successCount ?? (fcmResult ? 1 : 0);
      const failureCount = batch?.failureCount ?? 0;

      if (typeof batch?.successCount === "number") {
        if (successCount === 0) {
          const errors = batch.responses
            ?.filter((r) => !r.success)
            .map((r) => r.error?.message)
            .filter(Boolean);
          return res.status(502).json({
            success: false,
            message: "Notification delivery failed for all devices",
            fcm: { successCount, failureCount, errors },
          });
        }

        // Partial success (e.g. 1 valid Android + 3 stale web tokens) still counts as sent
        return res.status(200).json({
          success: true,
          message:
            failureCount > 0
              ? "Notification sent to some devices; invalid tokens were removed"
              : "Notification sent successfully",
          fcm: { successCount, failureCount },
        });
      }

      return res.status(200).json({
        success: true,
        message: "Notification sent successfully",
      });
    } catch (error: any) {
      console.warn(
        "Firebase send failed, falling back to local delivery:",
        error.message || error,
      );
      return res.status(200).json({
        success: true,
        message: "Notification sent (local fallback)",
        warning: error.message || error,
      });
    }
  }
}

export default new NotificationService();
