import dotenv from "dotenv";
import mongoose from "mongoose";
import { Student, User, FeeTransaction } from "../lib/models";

dotenv.config();

const PORT = process.env.PORT || 8000;
const BASE = `http://localhost:${PORT}/api`;

async function runTests() {
  console.log("Starting Finance & Fee Collection System Integration Tests...\n");
  
  try {
    // 1. Connect to Database to fetch test data
    await mongoose.connect(process.env.MONGO_URI!);
    console.log("✓ Connected to MongoDB database.");

    // Fetch a student with fee payments configured
    const testStudent = await Student.findOne({ 
      collegeId: { $exists: true },
      feePayments: { $exists: true, $not: { $size: 0 } }
    });

    if (!testStudent) {
      console.error("❌ No student with fee payments found in database to perform tests.");
      process.exit(1);
    }
    console.log(`✓ Selected Test Student: ${testStudent.name} (${testStudent._id}), College ID: ${testStudent.collegeId}`);

    const feeComponent = testStudent.feePayments![0];
    console.log(`✓ Target Fee Component: "${feeComponent.feeComponentName}", Base Amount: ₹${feeComponent.amount}, Balance: ₹${feeComponent.balance}`);

    // 2. Login as College Admin
    const loginRes = await fetch(`${BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "admin@yopmail.com",
        password: "schooldairies@2026",
      }),
    });

    if (!loginRes.ok) {
      throw new Error(`Login failed: ${await loginRes.text()}`);
    }

    const { token } = await loginRes.json() as any;
    console.log("✓ Logged in successfully as College Admin.");

    const headers = {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`
    };

    // 3. Test Cash Payment (Instant "Paid" update)
    console.log("\n--- Testing CASH Payment ---");
    const cashAmount = 500;
    const collectCashRes = await fetch(`${BASE}/finance/collect`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        studentId: testStudent._id.toString(),
        feeComponentName: feeComponent.feeComponentName,
        semester: feeComponent.semester,
        amount: cashAmount,
        paymentMethod: "Cash",
        remarks: "Cash Payment Test",
        paymentDetails: { receivedBy: "ACC-01" }
      })
    });

    if (!collectCashRes.ok) {
      throw new Error(`Cash collection failed: ${await collectCashRes.text()}`);
    }

    const cashResult = await collectCashRes.json() as any;
    console.log("✓ Cash payment response status:", collectCashRes.status);
    console.log(`✓ Receipt Generated: ${cashResult.data.transaction.receiptNumber}`);

    // Verify Cash Payment in DB
    const studentAfterCash = await Student.findById(testStudent._id);
    const updatedFeeComponent = studentAfterCash!.feePayments!.find(
      (f) => f.feeComponentName.toLowerCase() === feeComponent.feeComponentName.toLowerCase()
    );
    console.log(`✓ Updated Amount Paid in DB: ₹${updatedFeeComponent?.amountPaid}, Balance: ₹${updatedFeeComponent?.balance}`);
    if (updatedFeeComponent?.amountPaid !== (feeComponent.amountPaid || 0) + cashAmount) {
      throw new Error("Cash payment amount was not successfully credited to student!");
    }
    console.log("✓ CASH Payment successfully verified in DB.");

    // 4. Test UPI Payment (Starts as "Pending Verification")
    console.log("\n--- Testing UPI Payment (Requires Verification) ---");
    const upiAmount = 1000;
    const collectUpiRes = await fetch(`${BASE}/finance/collect`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        studentId: testStudent._id.toString(),
        feeComponentName: feeComponent.feeComponentName,
        semester: feeComponent.semester,
        amount: upiAmount,
        paymentMethod: "UPI",
        remarks: "UPI Payment Test",
        paymentDetails: { upiUtr: "UTR123456789012", upiApp: "PhonePe" }
      })
    });

    if (!collectUpiRes.ok) {
      throw new Error(`UPI collection failed: ${await collectUpiRes.text()}`);
    }

    const upiResult = await collectUpiRes.json() as any;
    console.log("✓ UPI payment response status:", collectUpiRes.status);
    console.log(`✓ UPI Status in Response: "${upiResult.data.transaction.status}" (expected: Pending Verification)`);

    // Verify UPI transaction status in DB & student fee remains unchanged before verification
    const upiTx = await FeeTransaction.findById(upiResult.data.transaction._id);
    console.log(`✓ UPI Transaction Status in DB: "${upiTx?.status}"`);
    
    const studentAfterUpi = await Student.findById(testStudent._id);
    const feeAfterUpi = studentAfterUpi!.feePayments!.find(
      (f) => f.feeComponentName.toLowerCase() === feeComponent.feeComponentName.toLowerCase()
    );
    console.log(`✓ Student Dues after UPI (before verification) - Paid: ₹${feeAfterUpi?.amountPaid}, Balance: ₹${feeAfterUpi?.balance}`);
    if (feeAfterUpi?.amountPaid !== updatedFeeComponent?.amountPaid) {
      throw new Error("UPI payment credited student account before verification occurred!");
    }

    // 5. Test Verification of UPI Transaction (Post payment and update student dues)
    console.log("\n--- Testing Verification of UPI Payment ---");
    const verifyRes = await fetch(`${BASE}/finance/transactions/${upiTx!._id}/verify`, {
      method: "PATCH",
      headers,
      body: JSON.stringify({
        status: "Paid",
        remarks: "Approved after bank settlement verification"
      })
    });

    if (!verifyRes.ok) {
      throw new Error(`UPI verification failed: ${await verifyRes.text()}`);
    }

    const verifyResult = await verifyRes.json() as any;
    console.log("✓ Verification response status:", verifyRes.status);
    console.log(`✓ Verification Status: "${verifyResult.data.transaction.status}"`);

    // Verify Student Dues updated after verification
    const studentAfterVerify = await Student.findById(testStudent._id);
    const feeAfterVerify = studentAfterVerify!.feePayments!.find(
      (f) => f.feeComponentName.toLowerCase() === feeComponent.feeComponentName.toLowerCase()
    );
    console.log(`✓ Student Dues after Verification - Paid: ₹${feeAfterVerify?.amountPaid}, Balance: ₹${feeAfterVerify?.balance}`);
    if (feeAfterVerify?.amountPaid !== (updatedFeeComponent?.amountPaid || 0) + upiAmount) {
      throw new Error("Student account was not credited after payment verification approved!");
    }
    console.log("✓ Verification flow successfully tested.");

    // 6. Test Dues Adjustments (Fine, Waiver, Discount, Scholarship)
    console.log("\n--- Testing Student Fee Adjustments ---");
    const discountVal = 100;
    const fineVal = 50;
    const adjustRes = await fetch(`${BASE}/finance/student-fee/${testStudent._id}/adjust`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        feeComponentName: feeComponent.feeComponentName,
        semester: feeComponent.semester,
        discount: discountVal,
        fine: fineVal
      })
    });

    if (!adjustRes.ok) {
      throw new Error(`Adjustment failed: ${await adjustRes.text()}`);
    }

    const adjustResult = await adjustRes.json() as any;
    console.log("✓ Adjustment response status:", adjustRes.status);

    // Verify Adjustment in DB
    const studentAfterAdjust = await Student.findById(testStudent._id);
    const feeAfterAdjust = studentAfterAdjust!.feePayments!.find(
      (f) => f.feeComponentName.toLowerCase() === feeComponent.feeComponentName.toLowerCase()
    );
    console.log(`✓ Adjusted values in DB - Fine: ₹${feeAfterAdjust?.fine}, Discount: ₹${feeAfterAdjust?.discount}, Balance: ₹${feeAfterAdjust?.balance}`);
    if (feeAfterAdjust?.discount !== discountVal || feeAfterAdjust?.fine !== fineVal) {
      throw new Error("Adjustment values were not updated correctly in database!");
    }
    console.log("✓ Dues Adjustment successfully verified.");

    // 7. Verify Dashboard Stats & Reports API
    console.log("\n--- Testing Finance Dashboard & Reports APIs ---");
    const dbRes = await fetch(`${BASE}/finance/dashboard`, { headers });
    console.log("✓ GET /finance/dashboard status:", dbRes.status);
    const dbData = await dbRes.json() as any;
    console.log(`✓ Dashboard Totals - Collected: ₹${dbData.data.totalFeeCollected}, Pending: ₹${dbData.data.totalPendingFees}`);

    const repRes = await fetch(`${BASE}/finance/reports`, { headers });
    console.log("✓ GET /finance/reports status:", repRes.status);
    const repData = await repRes.json() as any;
    console.log(`✓ Reports Totals - Daily Collection points count: ${repData.data.dailyCollection?.length}, Pending students count: ${repData.data.pendingFees?.length}`);

    console.log("\n=========================================================");
    console.log("🎉 ALL FINANCE INTEGRATION TESTS PASSED SUCCESSFULLY! 🎉");
    console.log("=========================================================");

  } catch (err: any) {
    console.error("\n❌ Test Suite Failed with error:", err.message || err);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log("\nDisconnected from database.");
  }
}

runTests();
