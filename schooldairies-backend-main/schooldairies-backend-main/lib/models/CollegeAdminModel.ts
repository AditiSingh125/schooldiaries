import { model, Schema } from "mongoose";
import { ICollegeAdminDoc, ICollegeAdminModel } from "../schemas";
import { accountStatus } from "../enums";

const generateCollegeKey = (): string => {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%";
  return Array.from(
    { length: 8 },
    () => chars[Math.floor(Math.random() * chars.length)],
  ).join("");
};

const generatedCollegeKey = generateCollegeKey;

const collegeAdminSchema = new Schema<ICollegeAdminDoc>(
  {
    accountId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "College Admin must belong to a User account!"],
    },
    collegeId: {
      type: Schema.Types.ObjectId,
      ref: "College",
      required: [true, "College Admin must belong to a College!"],
    },
    collegeCode: {
      type: String,
      trim: true,
      required: [true, "College code is required!"],
    },
    collegeKey: {
      type: String,
      trim: true,
      default: generatedCollegeKey,
    },
    name: {
      type: String,
      trim: true,
      required: [true, "Name is required!"],
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      required: [true, "Email is required!"],
    },
    phone: {
      type: String,
      trim: true,
      required: [true, "Phone is required!"],
    },
    alternatePhone: {
      type: String,
      trim: true,
    },
    designation: {
      type: String,
      trim: true,
      required: [true, "Designation is required!"],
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
  }
);

collegeAdminSchema.virtual("isActive").get(function() {
  return this.status === accountStatus.ACTIVE;
}).set(function(value: boolean) {
  this.status = value ? accountStatus.ACTIVE : accountStatus.SUSPENDED;
});

export const CollegeAdmin = model<ICollegeAdminDoc, ICollegeAdminModel>(
  "CollegeAdmin",
  collegeAdminSchema,
  "collegeadmins"
);
