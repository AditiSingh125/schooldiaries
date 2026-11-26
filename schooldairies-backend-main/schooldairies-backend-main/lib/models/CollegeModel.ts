import { model, Schema } from "mongoose";
import { ICollegeDoc, ICollegeModel } from "../schemas";
import { accountStatus, COLLEGE_TYPE, subscription } from "../enums";


// Key generator function is now handled dynamically in a pre-save hook to ensure case-insensitive uniqueness and correct formatting based on institution type.
const collegeSchema = new Schema<ICollegeDoc>(
  {
    createdBy: {
      type: "ObjectID",
      ref: "User",
      required: true,
    },
    collegeAdminId: {
      type: "ObjectID",
      ref: "User",
      required: true,
    },
    adminName: {
      type: String,
      trim: true,
      required: true,
    },
    collegeKey: {
      type: String,
      trim: true,
      unique: true,
      immutable: true,
    },
    collegeName: {
      type: String,
      trim: true,
      required: true,
    },
    collegeCode: {
      type: String,
      trim: true,
      required: true,
      unique: true,
    },
    collegeType: {
      type: String,
      enum: Object.values(COLLEGE_TYPE),
      required: true,
    },
    affiliatedUniversity: {
      type: String,
      trim: true,
      required: false,
    },
    approvedBy: {
      type: [String],
      default: undefined,
    },
    accreditation: {
      type: String,
      trim: true,
    },
    medium: {
      type: String,
      trim: true,
      required: true,
    },
    establishedYear: {
      type: Number,
      required: true,
    },
    contactPersonName: {
      type: String,
      trim: true,
      required: true,
    },
    designation: {
      type: String,
      trim: true,
      required: true,
    },
    contactNo: {
      type: String,
      trim: true,
      required: true,
    },
    alternateContactNo: {
      type: String,
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      required: true,
    },
    website: {
      type: String,
      trim: true,
    },
    address: {
      type: String,
      trim: true,
      required: true,
    },
    city: {
      type: String,
      trim: true,
      required: true,
    },
    state: {
      type: String,
      trim: true,
      required: true,
    },
    status: {
      type: String,
      enum: Object.values(accountStatus),
      default: accountStatus.ACTIVE,
    },
    country: {
      type: String,
      trim: true,
      required: true,
    },
    pincode: {
      type: String,
      trim: true,
      required: true,
    },
    coordinates: {
      lat: {
        type: Number,
        required: true,
      },
      lng: {
        type: Number,
        required: true,
      },
    },
    totalStudents: {
      type: Number,
      required: true,
      min: 0,
    },
    totalTeachers: {
      type: Number,
      required: true,
      min: 0,
    },
    totalClasses: {
      type: Number,
      required: true,
      min: 0,
    },
    departments: {
      type: [String],
      default: undefined,
    },
    coursesOffered: {
      type: [String],
      default: undefined,
    },
    academicYear: {
      type: String,
      trim: true,
      required: true,
    },
    currentSemester: {
      type: String,
      trim: true,
      default: "Sem 2",
    },
    currentTerm: {
      type: String,
      trim: true,
      default: "Term 1/2",
    },
    semesterStartDate: {
      type: Date,
    },
    semesterEndDate: {
      type: Date,
    },
    totalSemesterWeeks: {
      type: Number,
      default: 24,
    },
    academicYearStartDate: {
      type: Date,
    },
    academicYearEndDate: {
      type: Date,
    },
    timezone: {
      type: String,
      trim: true,
      required: true,
    },
    plan: {
      type: String,
      enum: Object.values(subscription),
      default: subscription.STARTER,
    },
    subscriptionStatus: {
      type: String,
      trim: true,
      required: true,
    },
    subscriptionStartDate: {
      type: Date,
      required: true,
    },
    subscriptionEndDate: {
      type: Date,
      required: true,
    },
    planPause: {
      type: Date,
    },
    planResume: {
      type: Date,
    },
    onboardingStatus: {
      type: String,
      default: "Pending",
    },
    logo: {
      type: String,
      trim: true,
    },
    logoUrl: {
      type: String,
      trim: true,
    },
    bankDetails: {
      bankName: { type: String, trim: true },
      accountNumber: { type: String, trim: true },
      ifscCode: { type: String, trim: true },
      accountHolderName: { type: String, trim: true },
      upiId: { type: String, trim: true },
      qrCodeUrl: { type: String, trim: true },
      instructions: { type: String, trim: true },
    },
  },
  {
    timestamps: true,
    toObject: { getters: true },
    toJSON: { getters: true },
  },
);

// Dynamic unique key generator pre-save hook
collegeSchema.pre("save", async function () {
  if (this.isNew || !this.collegeKey) {
    let unique = false;
    let key = "";
    const typeStr = typeof this.collegeType === "string" ? this.collegeType : "";
    let prefix = "EDU";
    
    const typeLower = typeStr.toLowerCase();
    if (typeLower.includes("eng")) prefix = "ENG";
    else if (typeLower.includes("med")) prefix = "MED";
    else if (typeLower.includes("art")) prefix = "ART";
    else if (typeLower.includes("bus")) prefix = "BUS";
    else if (typeLower.includes("poly")) prefix = "POL";
    else if (typeStr) {
      const parsed = typeStr.trim().replace(/[^a-zA-Z]/g, "").substring(0, 3).toUpperCase();
      if (parsed.length >= 3) prefix = parsed;
    }
    
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    const CollegeModel = this.constructor as any;

    while (!unique) {
      const randomPart = Array.from(
        { length: 6 },
        () => chars[Math.floor(Math.random() * chars.length)]
      ).join("");
      key = `${prefix}-${randomPart}`;
      
      const existing = await CollegeModel.findOne({ collegeKey: key });
      if (!existing) {
        unique = true;
      }
    }
    this.collegeKey = key;
  }
});

export const College = model<ICollegeDoc, ICollegeModel>(
  "College",
  collegeSchema,
  "colleges",
);