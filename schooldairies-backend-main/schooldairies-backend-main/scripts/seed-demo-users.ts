import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcrypt";

dotenv.config();

async function run() {
  const mongoUri = process.env.MONGO_URI!;
  console.log("Connecting to MongoDB...");
  await mongoose.connect(mongoUri);
  console.log("Connected.");

  const db = mongoose.connection.db;
  if (!db) {
    throw new Error("Database connection not established");
  }

  const collegeId = new mongoose.Types.ObjectId("665a1b2c3d4e5f6789012341");
  const courseId = new mongoose.Types.ObjectId("665a1b2c3d4e5f6789012342");
  const studentUserId = new mongoose.Types.ObjectId("665a1b2c3d4e5f6789012343");
  const studentProfileId = new mongoose.Types.ObjectId("665a1b2c3d4e5f6789012344");
  const facultyUserId = new mongoose.Types.ObjectId("665a1b2c3d4e5f6789012345");
  const facultyProfileId = new mongoose.Types.ObjectId("665a1b2c3d4e5f6789012346");

  // 1. Seed College
  console.log("Seeding College...");
  await db.collection("colleges").updateOne(
    { _id: collegeId },
    {
      $set: {
        collegeName: "SchoolDairies Academy",
        collegeCode: "SDA",
        collegeKey: "sda_key",
        status: "Active",
        createdAt: new Date(),
        updatedAt: new Date()
      }
    },
    { upsert: true }
  );

  // 2. Seed Course
  console.log("Seeding Course...");
  await db.collection("courses").updateOne(
    { _id: courseId },
    {
      $set: {
        courseName: "B.Tech Computer Science",
        courseCode: "BTECH-CS",
        collegeId: collegeId,
        durationYears: 4,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    },
    { upsert: true }
  );

  // 3. Seed Student User & Profile
  console.log("Seeding Student User & Profile...");
  const studentPasswordHash = await bcrypt.hash("schooldairies@2026", 12);
  await db.collection("users").updateOne(
    { _id: studentUserId },
    {
      $set: {
        username: "Rahul Sharma",
        email: "rahul.sharma@yopmail.com",
        password: studentPasswordHash,
        role: "student",
        active: true,
        attempt: 0,
        islocked: false,
        lockedUntil: null,
        firstLogin: false,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    },
    { upsert: true }
  );

  await db.collection("students").updateOne(
    { _id: studentProfileId },
    {
      $set: {
        user: studentUserId,
        name: "Rahul Sharma",
        email: "rahul.sharma@yopmail.com",
        studentCode: "STU-202601",
        rollNumber: "ROLL-202601",
        collegeId: collegeId,
        college: collegeId,
        course: courseId,
        className: "10th Class",
        section: "A",
        currentSemester: 3,
        status: "Active",
        parentGuardian: {
          fatherName: "Mr. Sharma",
          motherName: "Mrs. Sharma",
          guardianName: "Mr. Sharma",
          guardianRelation: "Father",
          contactNo: "919876543210",
          email: "sharma@parent.com"
        },
        createdAt: new Date(),
        updatedAt: new Date()
      }
    },
    { upsert: true }
  );

  // 4. Seed Faculty User & Profile
  console.log("Seeding Faculty User & Profile...");
  const facultyPasswordHash = await bcrypt.hash("9876543210", 12);
  await db.collection("users").updateOne(
    { _id: facultyUserId },
    {
      $set: {
        username: "Ananya Mehta",
        email: "ananya.mehta@yopmail.com",
        password: facultyPasswordHash,
        role: "faculty",
        active: true,
        attempt: 0,
        islocked: false,
        lockedUntil: null,
        firstLogin: false,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    },
    { upsert: true }
  );

  await db.collection("faculties").updateOne(
    { _id: facultyProfileId },
    {
      $set: {
        user: facultyUserId,
        name: "Ananya Mehta",
        email: "ananya.mehta@yopmail.com",
        employeeCode: "EMP-202601",
        collegeId: collegeId,
        college: collegeId,
        department: "Computer Science",
        designation: "Assistant Professor",
        status: "Active",
        createdAt: new Date(),
        updatedAt: new Date()
      }
    },
    { upsert: true }
  );

  console.log("Seeding Complete!");
  await mongoose.disconnect();
}

run().catch(console.error);
