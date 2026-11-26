import { Model, Document } from "mongoose";
import { TypesObjectId } from ".";

export interface ISupportTicket {
  id: TypesObjectId;
  title: string;
  description: string;
  priority: "Low" | "Medium" | "High";
  status: "Open" | "Closed";
  collegeId?: TypesObjectId;
  assignedTo?: string;
  createdAt: Date;
}

export interface ISupportTicketDoc extends ISupportTicket, Document {
  _id: TypesObjectId;
}

export type ISupportTicketModel = Model<ISupportTicketDoc>;
