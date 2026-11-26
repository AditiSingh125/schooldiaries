import dotenv from "dotenv";
import mongoose from "mongoose";
import { Student } from "../lib/models";

dotenv.config();

async function run() {
  await mongoose.connect(process.env.MONGO_URI!);
  
  // Check one student with fee payments
  const s = await Student.findOne({ name: /esha varma/i });
  if (!s) {
    console.log("Esha Varma not found, trying any student...");
    const any = await Student.findOne({ feePayments: { $exists: true, $ne: [] } });
    console.log("Any student with feePayments:", any?.name, any?._id);
    console.log("feePayments:", JSON.stringify(any?.feePayments?.slice(0, 2), null, 2));
  } else {
    console.log("Student:", s.name, s._id);
    console.log("feePayments count:", s.feePayments?.length ?? 0);
    if (s.feePayments && s.feePayments.length > 0) {
      console.log("Sample feePayment:", JSON.stringify(s.feePayments[0], null, 2));
    } else {
      console.log("NO fee payments on student!");
    }
  }

  // Also check what /students/student/:id returns - look at the student model fields
  const allStudents = await Student.find({}).limit(3);
  for (const st of allStudents) {
    console.log(`\n--- ${st.name} ---`);
    console.log("feePayments.length:", st.feePayments?.length ?? 0);
    console.log("totalFeeDue:", (st as any).totalFeeDue);
    if (st.feePayments && st.feePayments.length > 0) {
      console.log("feePayment[0] keys:", Object.keys((st.feePayments[0] as any).toObject()));
    }
  }
  
  await mongoose.disconnect();
}

run().catch(console.error);
