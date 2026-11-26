import { model, Schema } from "mongoose";
import bcrypt from "bcrypt";
import crypto from "crypto";
import { IUserDoc, IUserModel } from "../schemas";
import { Role } from "../enums";

const userSchema = new Schema<IUserDoc, IUserModel>(
  {
    profilePhoto: {
      type: String,
    },
    username: {
      type: String,
      required: [true, "Please provide a username"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Please provide an email"],
      unique: true,
      trim: true,
      lowercase: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        "Please fill a valid email address",
      ],
    },
    password: {
      type: String,
      minlength: 8,
      select: false,
    },
    contactNumber: {
      type: String,
      trim: true,
    },
    collegeId: {
      type: Schema.Types.ObjectId,
      ref: "College",
    },
    collegeKey: {
      type: String,
    },
    role: {
      type: String,
      enum: Object.values(Role),
      default: Role.STUDENT,
    },
    attempt: {
      type: Number,
      default: 0,
    },
    islocked: {
      type: Boolean,
      default: false,
    },
    lockedUntil: {
      type: Date,
      default: null,
    },
    firstLogin: {
      type: Boolean,
      default: true,
      select: false,
    },
    passwordChangedAt: Date,
    passwordResetToken: String,
    passwordResetExpires: Date,
    active: {
      type: Boolean,
      default: true,
      select: false,
    },
  },
  {
    timestamps: true,
    toObject: { getters: true },
    toJSON: { getters: true },
  }
);

userSchema.methods.correctPassword = async function (
  candidatePassword: string,
  passwordHash: string
): Promise<boolean> {
  return await bcrypt.compare(candidatePassword, passwordHash);
};

userSchema.methods.changedPasswordAfter = function (JWTTimestamp: number): boolean {
  if (this.passwordChangedAt) {
    const changedTimestamp = parseInt(
      (this.passwordChangedAt.getTime() / 1000).toString(),
      10
    );
    return JWTTimestamp < changedTimestamp;
  }
  return false;
};

userSchema.methods.createPasswordResetToken = function (): string {
  const resetToken = crypto.randomBytes(32).toString("hex");
  this.passwordResetToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");
  this.passwordResetExpires = new Date(Date.now() + 10 * 60 * 1000);
  return resetToken;
};

export const User = model<IUserDoc, IUserModel>("User", userSchema, "users");
