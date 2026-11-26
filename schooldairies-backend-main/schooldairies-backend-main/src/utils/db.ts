import mongoose from "mongoose";
import { User } from "../../lib/models";
import { BRAND } from "../../lib/constants/brand";

export const initializeDatabase = async (mongoUri: string) => {
  await mongoose.connect(mongoUri);
  console.log(`[${BRAND.name}] Database connected successfully`);

  // Drop old indexes if they exist
  try {
    await User.collection.dropIndex("contactNumber_1");
  } catch {
    // Index may not exist or already correct
  }

  try {
    const { Attendance } = require("../../lib/models");
    await Attendance.collection.dropIndex("student_1_timetableSlot_1_date_1");
  } catch {
    // Index may not exist or already correct
  }

  try {
    const { Student } = require("../../lib/models");
    await Student.collection.dropIndex("registrationNumber_1_college_1");
  } catch {
    // Index may not exist or already correct
  }

  try {
    const { Course } = require("../../lib/models");
    await Course.collection.dropIndex("code_1_college_1");
  } catch {
    // Index may not exist or already correct
  }

  // Sync indexes
  await User.syncIndexes();
  
  const { Attendance, Student, Course } = require("../../lib/models");
  await Promise.all([
    Attendance.syncIndexes(),
    Student.syncIndexes(),
    Course.syncIndexes(),
  ]);
  
  console.log(`[${BRAND.name}] Database indexes synchronized successfully`);
};
