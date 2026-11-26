import dotenv from "dotenv";
import mongoose from "mongoose";

dotenv.config();

async function run() {
  try {
    await mongoose.connect(process.env.MONGO_URI!);
    console.log("Connected to DB");

    const sessions = await mongoose.connection.collection("class_attendance_sessions").find().toArray();
    console.log("\n--- CLASS ATTENDANCE SESSIONS ---");
    sessions.forEach(s => {
      console.log({
        id: s._id,
        classId: s.classId,
        date: s.date,
        dateISO: s.date?.toISOString ? s.date.toISOString() : s.date,
        totalStudents: s.totalStudents,
        presentCount: s.presentCount,
        absentCount: s.absentCount,
        leaveCount: s.leaveCount,
        sessionStatus: s.sessionStatus,
        markedByName: s.markedByName,
      });
    });

  } catch (err: any) {
    console.error(err);
  } finally {
    await mongoose.disconnect();
  }
}

run();
