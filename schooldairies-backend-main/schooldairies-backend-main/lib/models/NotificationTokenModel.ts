import { model, Schema } from "mongoose";
import { INotificationTokenDoc, INotificationTokenModel } from "../schemas";

const notificationTokenSchema = new Schema<INotificationTokenDoc>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    token: {
      type: String,
      required: true,
      unique: true,
    },
    deviceType: {
      type: String,
      default: "web",
    },
  },
  {
    timestamps: true,
    toObject: { getters: true },
    toJSON: { getters: true },
  }
);

export const NotificationToken = model<INotificationTokenDoc, INotificationTokenModel>(
  "NotificationToken",
  notificationTokenSchema,
  "notification_tokens"
);
