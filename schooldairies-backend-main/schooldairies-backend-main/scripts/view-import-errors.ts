import dotenv from "dotenv";
import mongoose from "mongoose";
import { ImportHistory } from "../lib/models";

dotenv.config();

async function viewImportErrors() {
  try {
    console.log("Connecting to MongoDB...");
    await mongoose.connect(process.env.MONGO_URI!);
    console.log("Connected.");

    const histories = await ImportHistory.find().sort({ createdAt: -1 }).limit(5).lean();
    console.log(`Found ${histories.length} import histories.`);
    for (const h of histories) {
      console.log("=========================================");
      console.log(`Job ID: ${h._id}`);
      console.log(`Module: ${h.module}`);
      console.log(`File Name: ${h.fileName}`);
      console.log(`Status: ${h.status}`);
      console.log(`Total Rows: ${h.totalRows}, Imported: ${h.imported}, Failed: ${h.failed}`);
      console.log("Errors:", JSON.stringify(h.rowErrors, null, 2));
    }
  } catch (err: any) {
    console.error("Error:", err);
  } finally {
    await mongoose.disconnect();
  }
}

viewImportErrors();
