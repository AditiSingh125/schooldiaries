import { model, Schema } from "mongoose";
import { ISchoolAdminDoc, ISchoolAdminModel } from "../schemas";
import { accountStatus } from "../enums";

const generateSchoolKey = (): string => {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%";
  return Array.from(
    { length: 8 },
    () => chars[Math.floor(Math.random() * chars.length)],
  ).join("");
};

const schoolAdminSchema = new Schema<ISchoolAdminDoc>(
  {
    accountId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    schoolCode: {
      type: String,
      trim: true,
      required: true,
    },
    schoolKey: {
      type: String,
      trim: true,
      default: generateSchoolKey,
    },
    name: {
      type: String,
      trim: true,
      required: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      required: true,
    },
    phone: {
      type: String,
      trim: true,
      required: true,
    },
    alternatePhone: {
      type: String,
      trim: true,
    },
    designation: {
      type: String,
      trim: true,
      required: true,
    },
    profilePhoto: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: Object.values(accountStatus),
      default: accountStatus.ACTIVE,
    },
  },
  {
    timestamps: true,
    toObject: { getters: true, virtuals: true },
    toJSON: { getters: true, virtuals: true },
  },
);

schoolAdminSchema.virtual("isActive").get(function() {
  return this.status === accountStatus.ACTIVE;
}).set(function(value: boolean) {
  this.status = value ? accountStatus.ACTIVE : accountStatus.SUSPENDED;
});

export const SchoolAdmin = model<ISchoolAdminDoc, ISchoolAdminModel>(
  "SchoolAdmin",
  schoolAdminSchema,
  "schoolAdmins",
);
