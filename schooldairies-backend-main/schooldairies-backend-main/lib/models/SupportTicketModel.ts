import { model, Schema } from "mongoose";
import { ISupportTicketDoc, ISupportTicketModel } from "../schemas";

const supportTicketSchema = new Schema<ISupportTicketDoc>(
  {
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    priority: {
      type: String,
      enum: ["Low", "Medium", "High"],
      default: "Medium",
    },
    status: {
      type: String,
      enum: ["Open", "Closed"],
      default: "Open",
    },
    collegeId: {
      type: Schema.Types.ObjectId,
      ref: "College",
      required: false,
    },
    assignedTo: {
      type: String,
      required: false,
    },
  },
  {
    timestamps: true,
  }
);

export const SupportTicket = model<ISupportTicketDoc, ISupportTicketModel>("SupportTicket", supportTicketSchema, "support_tickets");
