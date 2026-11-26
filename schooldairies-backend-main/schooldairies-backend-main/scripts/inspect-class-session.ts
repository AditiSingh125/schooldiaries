import dotenv from "dotenv";
import mongoose from "mongoose";
import { Class, TimetableSlot } from "../lib/models";

dotenv.config();

async function run() {
  const mongoUri = process.env.MONGO_URI || "";
  await mongoose.connect(mongoUri);
  console.log("Connected to MongoDB");

  const classId = "6a64a0b398b2b67ad03cb02e";

  const cls = await Class.findById(classId);
  console.log("Class Document:");
  console.log(JSON.stringify(cls, null, 2));

  // Also query TimetableSlot for this teacher
  const slots = await TimetableSlot.find({ 
    $or: [
      { assignedTeacherId: cls?.assignedTeacherId },
      { faculty: cls?.assignedTeacherId }
    ]
  });
  console.log("\nTimetable Slots Count:", slots.length);
  console.log("Timetable Slots:");
  console.log(JSON.stringify(slots, null, 2));

  await mongoose.disconnect();
}

run().catch(console.error);
