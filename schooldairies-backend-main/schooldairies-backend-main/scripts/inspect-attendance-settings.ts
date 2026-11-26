import dotenv from "dotenv";
import mongoose from "mongoose";
import { AttendanceSetting } from "../lib/models";

dotenv.config();

async function run() {
  const mongoUri = process.env.MONGO_URI || "";
  await mongoose.connect(mongoUri);
  console.log("Connected to MongoDB");

  const settings = await AttendanceSetting.find();
  console.log("Attendance Settings Count:", settings.length);
  console.log("All Attendance Settings Documents:");
  console.log(JSON.stringify(settings, null, 2));

  await mongoose.disconnect();
}

run().catch(console.error);
