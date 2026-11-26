import { model, Schema } from "mongoose";
import { IBranchDoc, IBranchModel } from "../schemas";
import { accountStatus } from "../enums";

const branchSchema = new Schema<IBranchDoc>(
  {
    collegeId: {
      type: Schema.Types.ObjectId,
      ref: "College",
      required: true,
    },
    name: {
      type: String,
      trim: true,
      required: true,
    },
    code: {
      type: String,
      trim: true,
      required: true,
    },
    address: {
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

branchSchema.virtual("isActive").get(function() {
  return this.status === accountStatus.ACTIVE;
}).set(function(value: boolean) {
  this.status = value ? accountStatus.ACTIVE : accountStatus.SUSPENDED;
});

// Ensure branch code is unique within a single college
branchSchema.index({ collegeId: 1, code: 1 }, { unique: true });

export const Branch = model<IBranchDoc, IBranchModel>(
  "Branch",
  branchSchema,
  "branches"
);
