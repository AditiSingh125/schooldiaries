import { model, Schema } from "mongoose";
import { IAccountModel, IAccountsDoc } from "../schemas";
import { accountStatus, Role } from "../enums";

const accountsSchema = new Schema<IAccountsDoc>(
  {
    name: {
      type: String,
      trim: true,
      required: true,
    },
    email: {
      type: String,
      trim: true,
      required: true,
    },
    password: {
      type: String,
      trim: true,
      required: true,
    },
    role: {
      type: String,
      enum: Object.values(Role),
      default: Role.STUDENT,
    },
    status: {
      type: String,
      enum: Object.values(accountStatus),
      default: accountStatus.ACTIVE,
    },
    islocked: {
      type: Boolean,
      default: false,
    },
    attempt: {
      type: Number,
      default: 0,
    },
    lockedUntil: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true, toObject: { getters: true }, toJSON: { getters: true } },
);

export const Account = model<IAccountsDoc, IAccountModel>(
  "Account",
  accountsSchema,
  "accounts",
);
