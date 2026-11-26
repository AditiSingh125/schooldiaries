import dotenv from "dotenv";
import mongoose from "mongoose";
import { User } from "../lib/models";

dotenv.config();

async function listUsers() {
  try {
    await mongoose.connect(process.env.MONGO_URI!);
    console.log("Connected to DB");

    const users = await User.find({}, { password: 0 });
    console.log("\nUsers in DB:");
    users.forEach(u => {
      console.log(`- Username: ${u.username}, Email: ${u.email}, Role: ${u.role}, Active: ${u.active}`);
    });
  } catch (err) {
    console.error(err);
  } finally {
    await mongoose.disconnect();
  }
}

listUsers();
