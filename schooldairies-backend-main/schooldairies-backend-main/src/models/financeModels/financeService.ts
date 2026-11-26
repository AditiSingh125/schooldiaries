import { Request, Response, NextFunction } from "express";
import { Student, FeeTransaction, User, College } from "../../../lib/models";
import { Role, FEE_PAYMENT_STATUS } from "../../../lib/enums";
import { logAuditEvent } from "../../utils/auditLogger";
import { sendPushNotification } from "../../utils/firebase";
import notificationTokenDao from "../../dao/notificationTokenDao";
import mongoose from "mongoose";

class FinanceService {
  /**
   * Collect a fee payment for a student
   */
  async collectFee(req: Request, res: Response, next: NextFunction) {
    try {
      const {
        studentId,
        feeComponentName,
        semester,
        amount,
        paymentMethod,
        paymentDate,
        remarks,
        paymentDetails,
        fine = 0,
        discount = 0,
        scholarship = 0,
        waiver = 0,
      } = req.body;

      if (
        !studentId ||
        !feeComponentName ||
        amount === undefined ||
        !paymentMethod
      ) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              "Missing required fields: studentId, feeComponentName, amount, paymentMethod",
          });
      }

      const student = await Student.findById(studentId);
      if (!student) {
        return res
          .status(404)
          .json({ success: false, message: "Student not found" });
      }

      // Tenant isolation check
      if (req.user.role !== Role.CENTRAL_ADMIN) {
        const userEntityId = req.branchId || req.collegeId;
        const studentEntityId =
          student.schoolId?.toString() || student.collegeId?.toString();
        if (studentEntityId !== userEntityId) {
          return res
            .status(403)
            .json({
              success: false,
              message: "Access denied: Tenant mismatch",
            });
        }
        if (req.user.collegeKey && student.collegeKey !== req.user.collegeKey) {
          return res
            .status(403)
            .json({
              success: false,
              message: "Access denied: Code key mismatch",
            });
        }
      }

      // Find matching fee component
      const feeIndex = student.feePayments?.findIndex((f) => {
        const nameMatch =
          f.feeComponentName.toLowerCase() === feeComponentName.toLowerCase();
        const semMatch = semester ? f.semester === Number(semester) : true;
        return nameMatch && semMatch;
      });

      if (feeIndex === undefined || feeIndex === -1) {
        return res
          .status(404)
          .json({
            success: false,
            message: "Specified fee component not found on student profile",
          });
      }

      const receiptNumber = `REC-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
      const status =
        paymentMethod === "Cash" || paymentMethod === "Online"
          ? "Paid"
          : "Pending Verification";

      // Create transaction
      const transaction = await FeeTransaction.create({
        collegeId: student.collegeId || (student as any).college,
        studentId: student._id,
        feeComponentName,
        amount: Number(amount),
        paymentMethod,
        paymentDate: paymentDate || new Date(),
        receiptNumber,
        referenceNumber:
          paymentDetails?.upiUtr ||
          paymentDetails?.transactionNumber ||
          paymentDetails?.chequeNumber ||
          undefined,
        collectedBy: req.user.id,
        remarks,
        status,
        paymentDetails,
        fineApplied: Number(fine),
        waiverApplied: Number(waiver),
        discountApplied: discount > 0,
        scholarshipApplied: scholarship > 0,
      });

      // Update student component IMMEDIATELY if status is Paid (Cash)
      if (status === "Paid") {
        const fee = student.feePayments![feeIndex];
        fee.amountPaid = (fee.amountPaid || 0) + Number(amount);
        if (fine) fee.fine = (fee.fine || 0) + Number(fine);
        if (discount) fee.discount = (fee.discount || 0) + Number(discount);
        if (scholarship)
          fee.scholarship = (fee.scholarship || 0) + Number(scholarship);
        if (waiver) fee.waiver = (fee.waiver || 0) + Number(waiver);

        if (!fee.transactionIds) fee.transactionIds = [];
        fee.transactionIds.push(transaction._id.toString());
        fee.lastPaidDate = new Date();

        student.markModified("feePayments");
        await student.save();
      }

     
      await logAuditEvent(req, {
        action: "FEE_COLLECTED",
        details: `Collected fee ₹${amount} for ${feeComponentName} (${paymentMethod}) from ${student.name} (${student.studentCode})`,
        newData: transaction,
      });

      // Notification
      try {
        if (student.userId) {
          const title = "Fee Payment Logged";
          const body =
            status === "Paid"
              ? `Your payment of ₹${amount} for ${feeComponentName} was successful. Receipt No: ${receiptNumber}`
              : `Your payment of ₹${amount} for ${feeComponentName} is pending verification.`;
          const tokens = await notificationTokenDao.getTokensByUserId(
            student.userId.toString(),
          );
          if (tokens && tokens.length > 0) {
            const tokenStrings = tokens.map((t: any) => t.token);
            await sendPushNotification({
              tokens: tokenStrings,
              title,
              body,
              data: { receiptNumber, amount: String(amount) },
            });
          }
        }
      } catch (err: any) {
        console.warn("Could not send notification:", err.message);
      }

      return res.status(201).json({
        success: true,
        message:
          status === "Paid"
            ? "Fee collected successfully"
            : "Payment registered, pending verification",
        data: { transaction, student },
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Verify or Reject a transaction
   */
  async verifyTransaction(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { status, remarks } = req.body;

      if (!["Paid", "Rejected"].includes(status)) {
        return res
          .status(400)
          .json({
            success: false,
            message: "Invalid status. Must be 'Paid' or 'Rejected'",
          });
      }

      const transaction = await FeeTransaction.findById(id);
      if (!transaction) {
        return res
          .status(404)
          .json({ success: false, message: "Transaction not found" });
      }

      // Check tenant
      if (req.user.role !== Role.CENTRAL_ADMIN) {
        const userEntityId = req.branchId || req.collegeId;
        if (transaction.collegeId.toString() !== userEntityId?.toString()) {
          return res
            .status(403)
            .json({ success: false, message: "Access denied" });
        }
        if (req.user.collegeKey) {
          const studentObj = await Student.findById(transaction.studentId);
          if (studentObj && studentObj.collegeKey !== req.user.collegeKey) {
            return res
              .status(403)
              .json({
                success: false,
                message: "Access denied: Code key mismatch",
              });
          }
        }
      }

      if (transaction.status !== "Pending Verification") {
        return res
          .status(400)
          .json({
            success: false,
            message: `Transaction is already in status: ${transaction.status}`,
          });
      }

      transaction.status = status;
      if (remarks) transaction.remarks = remarks;
      if (status === "Paid") {
        transaction.collectedBy = req.user.id;
      }
      await transaction.save();

      // If approved, apply the payment to the student profile
      let student = null;
      if (status === "Paid") {
        student = await Student.findById(transaction.studentId);
        if (student) {
          const feeIndex = student.feePayments?.findIndex(
            (f) =>
              f.feeComponentName.toLowerCase() ===
              transaction.feeComponentName.toLowerCase(),
          );
          if (feeIndex !== undefined && feeIndex !== -1) {
            const fee = student.feePayments![feeIndex];
            fee.amountPaid = (fee.amountPaid || 0) + transaction.amount;
            if (transaction.fineApplied)
              fee.fine = (fee.fine || 0) + transaction.fineApplied;
            if (transaction.waiverApplied)
              fee.waiver = (fee.waiver || 0) + transaction.waiverApplied;

            if (!fee.transactionIds) fee.transactionIds = [];
            fee.transactionIds.push(transaction._id.toString());
            fee.lastPaidDate = new Date();

            student.markModified("feePayments");
            await student.save();
          }
        }
      }

      // Audit Log
      await logAuditEvent(req, {
        action: `FEE_PAYMENT_${status.toUpperCase()}`,
        details: `Payment transaction ${transaction.receiptNumber} was ${status.toLowerCase()}`,
        newData: transaction,
      });

      // Notify student
      try {
        if (student && student.userId) {
          const title =
            status === "Paid" ? "Payment Verified" : "Payment Rejected";
          const body =
            status === "Paid"
              ? `Your payment of ₹${transaction.amount} for ${transaction.feeComponentName} has been verified.`
              : `Your payment of ₹${transaction.amount} for ${transaction.feeComponentName} was rejected. Reason: ${remarks || "Verification failed"}`;
          const tokens = await notificationTokenDao.getTokensByUserId(
            student.userId.toString(),
          );
          if (tokens && tokens.length > 0) {
            const tokenStrings = tokens.map((t: any) => t.token);
            await sendPushNotification({
              tokens: tokenStrings,
              title,
              body,
              data: { status },
            });
          }
        }
      } catch (err: any) {
        console.warn("Could not send notification:", err.message);
      }

      return res.status(200).json({
        success: true,
        message: `Transaction verified as ${status}`,
        data: { transaction, student },
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Adjust dues for a student component
   */
  async adjustDues(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params; // studentId
      const {
        feeComponentName,
        semester,
        fine,
        discount,
        scholarship,
        waiver,
      } = req.body;

      if (!feeComponentName) {
        return res
          .status(400)
          .json({ success: false, message: "feeComponentName is required" });
      }

      const student = await Student.findById(id);
      if (!student) {
        return res
          .status(404)
          .json({ success: false, message: "Student not found" });
      }

      // Check tenant
      if (req.user.role !== Role.CENTRAL_ADMIN) {
        const userEntityId = req.branchId || req.collegeId;
        const studentEntityId =
          student.schoolId?.toString() || student.collegeId?.toString();
        if (studentEntityId !== userEntityId) {
          return res
            .status(403)
            .json({ success: false, message: "Access denied" });
        }
        if (req.user.collegeKey && student.collegeKey !== req.user.collegeKey) {
          return res
            .status(403)
            .json({
              success: false,
              message: "Access denied: Code key mismatch",
            });
        }
      }

      const feeIndex = student.feePayments?.findIndex((f) => {
        const nameMatch =
          f.feeComponentName.toLowerCase() === feeComponentName.toLowerCase();
        const semMatch = semester ? f.semester === Number(semester) : true;
        return nameMatch && semMatch;
      });

      if (feeIndex === undefined || feeIndex === -1) {
        return res
          .status(404)
          .json({ success: false, message: "Fee component not found" });
      }

      const fee = student.feePayments![feeIndex];
      if (fine !== undefined) fee.fine = Number(fine);
      if (discount !== undefined) fee.discount = Number(discount);
      if (scholarship !== undefined) fee.scholarship = Number(scholarship);
      if (waiver !== undefined) fee.waiver = Number(waiver);

      student.markModified("feePayments");
      await student.save();

      // Audit Log
      await logAuditEvent(req, {
        action: "FEE_ADJUSTMENT",
        details: `Adjusted fee component ${feeComponentName} for student ${student.name} (Fine: ${fine}, Discount: ${discount}, Scholarship: ${scholarship}, Waiver: ${waiver})`,
        newData: student,
      });

      return res.status(200).json({
        success: true,
        message: "Fee dues adjusted successfully",
        data: student,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Get Finance Dashboard statistics
   */
  async getDashboardStats(req: Request, res: Response, next: NextFunction) {
    try {
      const collegeId = req.collegeId;
      if (!collegeId) {
        return res
          .status(400)
          .json({ success: false, message: "No associated college context" });
      }

      const studentFilter: any = {
        collegeId: new mongoose.Types.ObjectId(collegeId),
      };
      if (req.user.role !== Role.CENTRAL_ADMIN && req.user.collegeKey) {
        studentFilter.collegeKey = req.user.collegeKey;
      }

      const students = await Student.find(studentFilter).populate("course");
      const studentIds = students.map((s) => s._id);

      const txFilter: any = {
        collegeId: new mongoose.Types.ObjectId(collegeId),
      };
      if (req.user.role !== Role.CENTRAL_ADMIN && req.user.collegeKey) {
        txFilter.studentId = { $in: studentIds };
      }

      const transactions = await FeeTransaction.find(txFilter).populate({
        path: "studentId",
        select: "name studentCode rollNumber course",
      });

      let totalFeeExpected = 0;
      let totalFeeCollected = 0;
      let totalPendingFees = 0;
      let overdueFees = 0;

      const now = new Date();

      students.forEach((student) => {
        student.feePayments?.forEach((fee) => {
          const fine = fee.fine || 0;
          const deductions =
            (fee.discount || 0) + (fee.scholarship || 0) + (fee.waiver || 0);
          totalFeeExpected += fee.amount + fine;
          totalFeeCollected += fee.amountPaid;
          totalPendingFees += fee.balance;

          if (
            fee.paymentStatus !== "Paid" &&
            fee.dueDate &&
            new Date(fee.dueDate) < now
          ) {
            overdueFees += fee.balance;
          }
        });
      });

      // Today and this month collections
      const startOfToday = new Date();
      startOfToday.setHours(0, 0, 0, 0);

      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);

      let todayCollection = 0;
      let thisMonthCollection = 0;
      const paymentMethodsMap: Record<string, number> = {
        UPI: 0,
        Cash: 0,
        "Bank Transfer": 0,
        Cheque: 0,
      };

      // Transactions
      transactions.forEach((tx) => {
        if (tx.status === "Paid") {
          const txDate = new Date(tx.paymentDate);
          if (txDate >= startOfToday) {
            todayCollection += tx.amount;
          }
          if (txDate >= startOfMonth) {
            thisMonthCollection += tx.amount;
          }
          paymentMethodsMap[tx.paymentMethod] =
            (paymentMethodsMap[tx.paymentMethod] || 0) + tx.amount;
        }
      });

      const paymentMethods = Object.keys(paymentMethodsMap).map((key) => ({
        name: key,
        value: paymentMethodsMap[key],
      }));

      const collectionPercentage =
        totalFeeExpected > 0
          ? Math.round((totalFeeCollected / totalFeeExpected) * 100)
          : 0;

      // Recent Transactions
      const recentTransactions = transactions
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
        .slice(0, 15)
        .map((tx) => ({
          id: tx.receiptNumber,
          transactionId: tx._id,
          student: (tx.studentId as any)?.name || "Unknown",
          rollNumber: (tx.studentId as any)?.rollNumber || "N/A",
          amount: tx.amount,
          date: tx.paymentDate.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
          }),
          status: tx.status,
          method: tx.paymentMethod,
          feeComponentName: tx.feeComponentName,
        }));

      // Group collections by month (last 6 months)
      const monthlyCollectionTrend: Record<
        string,
        { col: number; pen: number }
      > = {};
      const months = [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
      ];

      // Initialize last 6 months
      for (let i = 5; i >= 0; i--) {
        const d = new Date();
        d.setMonth(d.getMonth() - i);
        const mName = months[d.getMonth()];
        monthlyCollectionTrend[mName] = { col: 0, pen: 0 };
      }

      // Add collected amounts
      transactions.forEach((tx) => {
        if (tx.status === "Paid") {
          const mName = months[new Date(tx.paymentDate).getMonth()];
          if (monthlyCollectionTrend[mName]) {
            monthlyCollectionTrend[mName].col += tx.amount / 100000; // in Lakhs
          }
        }
      });

      // Add pending amounts by looking at due dates of student components
      students.forEach((student) => {
        student.feePayments?.forEach((fee) => {
          if (fee.paymentStatus !== "Paid" && fee.dueDate) {
            const mName = months[new Date(fee.dueDate).getMonth()];
            if (monthlyCollectionTrend[mName]) {
              monthlyCollectionTrend[mName].pen += fee.balance / 100000; // in Lakhs
            }
          }
        });
      });

      const trendData = Object.keys(monthlyCollectionTrend).map((m) => ({
        m,
        col: Number(monthlyCollectionTrend[m].col.toFixed(2)),
        pen: Number(monthlyCollectionTrend[m].pen.toFixed(2)),
      }));

      // Department-wise collections
      const departmentCollectionMap: Record<string, number> = {};
      transactions.forEach((tx) => {
        if (tx.status === "Paid") {
          const student = tx.studentId as any;
          const dept = student?.course?.department || "General";
          departmentCollectionMap[dept] =
            (departmentCollectionMap[dept] || 0) + tx.amount;
        }
      });

      const departmentCollection = Object.keys(departmentCollectionMap).map(
        (key) => ({
          name: key,
          value: departmentCollectionMap[key],
        }),
      );

      // Semester-wise collections
      const semesterCollectionMap: Record<number, number> = {};
      transactions.forEach((tx) => {
        if (tx.status === "Paid") {
          const student = tx.studentId as any;
          const sem = student?.currentSemester || 1;
          semesterCollectionMap[sem] =
            (semesterCollectionMap[sem] || 0) + tx.amount;
        }
      });

      const semesterCollection = Object.keys(semesterCollectionMap).map(
        (key) => ({
          semester: `Semester ${key}`,
          amount: semesterCollectionMap[Number(key)],
        }),
      );

      // Scholarship Distribution
      let totalScholarshipAmount = 0;
      let totalDiscountAmount = 0;
      students.forEach((student) => {
        student.feePayments?.forEach((fee) => {
          totalScholarshipAmount += fee.scholarship || 0;
          totalDiscountAmount += fee.discount || 0;
        });
      });

      const scholarshipDistribution = [
        { name: "Scholarships", value: totalScholarshipAmount },
        { name: "Discounts", value: totalDiscountAmount },
      ];

      return res.status(200).json({
        success: true,
        data: {
          totalStudents: students.length,
          totalFeeExpected,
          totalFeeCollected,
          totalPendingFees,
          todayCollection,
          thisMonthCollection,
          overdueFees,
          collectionPercentage,
          recentTransactions,
          paymentMethods,
          monthlyCollectionTrend: trendData,
          departmentCollection,
          semesterCollection,
          scholarshipDistribution,
        },
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Get paginated transactions list
   */
  async getTransactions(req: Request, res: Response, next: NextFunction) {
    try {
      const collegeId = req.collegeId;
      if (!collegeId) {
        return res
          .status(400)
          .json({ success: false, message: "No associated college context" });
      }

      const filter: any = { collegeId: new mongoose.Types.ObjectId(collegeId) };

      if (req.user.role !== Role.CENTRAL_ADMIN && req.user.collegeKey) {
        const students = await Student.find(
          {
            collegeId: new mongoose.Types.ObjectId(collegeId),
            collegeKey: req.user.collegeKey,
          },
          { _id: 1 },
        );
        const studentIds = students.map((s) => s._id);
        filter.studentId = { $in: studentIds };
      }

      const {
        search,
        paymentMethod,
        status,
        startDate,
        endDate,
        sortBy = "createdAt",
        sortOrder = "desc",
      } = req.query as Record<string, string>;

      const page = Math.max(1, Number(req.query.page) || 1);
      const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));

      if (paymentMethod) filter.paymentMethod = paymentMethod;
      if (status) filter.status = status;

      if (startDate || endDate) {
        filter.paymentDate = {};
        if (startDate) filter.paymentDate.$gte = new Date(startDate);
        if (endDate) filter.paymentDate.$lte = new Date(endDate);
      }

      let populatedTransactions = await FeeTransaction.find(filter)
        .populate({
          path: "studentId",
          select:
            "name studentCode rollNumber course section currentSemester academicYear",
          populate: { path: "course", select: "courseName department" },
        })
        .populate({ path: "collectedBy", select: "username email role" })
        .sort({ [sortBy]: sortOrder === "asc" ? 1 : -1 });

      // Apply in-memory search if search string is provided
      if (search) {
        const q = search.toLowerCase();
        populatedTransactions = populatedTransactions.filter((tx: any) => {
          const student = tx.studentId;
          return (
            tx.receiptNumber?.toLowerCase().includes(q) ||
            student?.name?.toLowerCase().includes(q) ||
            student?.studentCode?.toLowerCase().includes(q) ||
            student?.rollNumber?.toLowerCase().includes(q)
          );
        });
      }

      const total = populatedTransactions.length;
      const paginated = populatedTransactions.slice(
        (page - 1) * limit,
        page * limit,
      );

      return res.status(200).json({
        success: true,
        results: paginated.length,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
        data: paginated,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Get single transaction details (Receipt Info)
   */
  async getTransactionDetails(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const transaction = await FeeTransaction.findById(id)
        .populate({
          path: "studentId",
          populate: { path: "course" },
        })
        .populate({ path: "collectedBy", select: "username email role" });

      if (!transaction) {
        return res
          .status(404)
          .json({ success: false, message: "Transaction not found" });
      }

      // Check tenant
      if (req.user.role !== Role.CENTRAL_ADMIN) {
        const userEntityId = req.branchId || req.collegeId;
        if (transaction.collegeId.toString() !== userEntityId?.toString()) {
          return res
            .status(403)
            .json({ success: false, message: "Access denied" });
        }
        if (req.user.collegeKey) {
          const studentObj = transaction.studentId as any;
          if (studentObj && studentObj.collegeKey !== req.user.collegeKey) {
            return res
              .status(403)
              .json({
                success: false,
                message: "Access denied: Code key mismatch",
              });
          }
        }
      }

      return res.status(200).json({
        success: true,
        data: transaction,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Get Finance Reports
   */
  async getReports(req: Request, res: Response, next: NextFunction) {
    try {
      const collegeId = req.collegeId;
      if (!collegeId) {
        return res
          .status(400)
          .json({ success: false, message: "No associated college context" });
      }

      const studentFilter: any = {
        collegeId: new mongoose.Types.ObjectId(collegeId),
      };
      if (req.user.role !== Role.CENTRAL_ADMIN && req.user.collegeKey) {
        studentFilter.collegeKey = req.user.collegeKey;
      }

      const students = await Student.find(studentFilter).populate("course");
      const studentIds = students.map((s) => s._id);

      const txFilter: any = {
        collegeId: new mongoose.Types.ObjectId(collegeId),
      };
      if (req.user.role !== Role.CENTRAL_ADMIN && req.user.collegeKey) {
        txFilter.studentId = { $in: studentIds };
      }

      const transactions = await FeeTransaction.find(txFilter).populate({
        path: "studentId",
        select: "name studentCode rollNumber course",
      });

      const now = new Date();

      // 1. Daily Collection Report
      const dailyCollectionMap: Record<string, number> = {};
      transactions.forEach((tx) => {
        if (tx.status === "Paid") {
          const dateStr = tx.paymentDate.toISOString().split("T")[0];
          dailyCollectionMap[dateStr] =
            (dailyCollectionMap[dateStr] || 0) + tx.amount;
        }
      });
      const dailyCollection = Object.keys(dailyCollectionMap).map((date) => ({
        date,
        amount: dailyCollectionMap[date],
      }));

      // 2. Pending & Overdue Report
      const pendingFeesList: any[] = [];
      const overdueFeesList: any[] = [];

      students.forEach((student) => {
        let studentPendingAmount = 0;
        let studentOverdueAmount = 0;

        student.feePayments?.forEach((fee) => {
          if (fee.paymentStatus !== "Paid") {
            studentPendingAmount += fee.balance;
            if (fee.dueDate && new Date(fee.dueDate) < now) {
              studentOverdueAmount += fee.balance;
            }
          }
        });

        if (studentPendingAmount > 0) {
          pendingFeesList.push({
            studentId: student._id,
            name: student.name,
            rollNumber: student.rollNumber,
            studentCode: student.studentCode,
            courseName: (student.course as any)?.courseName || "General",
            amount: studentPendingAmount,
          });
        }

        if (studentOverdueAmount > 0) {
          overdueFeesList.push({
            studentId: student._id,
            name: student.name,
            rollNumber: student.rollNumber,
            studentCode: student.studentCode,
            courseName: (student.course as any)?.courseName || "General",
            amount: studentOverdueAmount,
          });
        }
      });

      // 3. Scholarship Report
      const scholarshipReport: any[] = [];
      students.forEach((student) => {
        let scholarship = 0;
        let discount = 0;
        let waiver = 0;

        student.feePayments?.forEach((fee) => {
          scholarship += fee.scholarship || 0;
          discount += fee.discount || 0;
          waiver += fee.waiver || 0;
        });

        if (scholarship > 0 || discount > 0 || waiver > 0) {
          scholarshipReport.push({
            studentId: student._id,
            name: student.name,
            rollNumber: student.rollNumber,
            studentCode: student.studentCode,
            courseName: (student.course as any)?.courseName || "General",
            scholarship,
            discount,
            waiver,
          });
        }
      });

      return res.status(200).json({
        success: true,
        data: {
          dailyCollection,
          pendingFees: pendingFeesList,
          overdueFees: overdueFeesList,
          scholarshipReport,
        },
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Get College Payment Settings (Bank Details, UPI, etc.)
   */
  async getPaymentSettings(req: Request, res: Response, next: NextFunction) {
    try {
      const collegeId = req.collegeId;
      if (!collegeId) {
        return res
          .status(400)
          .json({ success: false, message: "No associated college context" });
      }

      const college = await College.findById(collegeId);
      if (!college) {
        return res
          .status(404)
          .json({ success: false, message: "College not found" });
      }

      const fullAddress = [college.address, college.city, college.state, college.country, college.pincode]
        .filter(Boolean)
        .join(", ");

      const bankDetailsObj = (college.bankDetails as any) ? (typeof (college.bankDetails as any).toObject === 'function' ? (college.bankDetails as any).toObject() : college.bankDetails) : {};

      return res.status(200).json({
        success: true,
        data: {
          ...bankDetailsObj,
          collegeName: college.collegeName,
          address: fullAddress || college.address || "",
          city: college.city || "",
          state: college.state || "",
          country: college.country || "",
          pinCode: college.pincode || "",
          pincode: college.pincode || "",
          email: college.email || "",
          contactNo: college.contactNo || "",
          logo: (college as any).logo || (college as any).logoUrl || bankDetailsObj.logo || bankDetailsObj.logoUrl || "",
          logoUrl: (college as any).logoUrl || (college as any).logo || bankDetailsObj.logoUrl || bankDetailsObj.logo || "",
        },
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Update College Payment Settings (Bank Details, UPI, etc.)
   */
  async updatePaymentSettings(req: Request, res: Response, next: NextFunction) {
    try {
      // Access check: only college admin or accountant/finance role should do this
      if (
        req.user.role !== Role.COLLEGE_ADMIN &&
        req.user.role !== Role.CENTRAL_ADMIN &&
        req.user.role !== Role.ACCOUNTANT
      ) {
        return res.status(403).json({
          success: false,
          message: "Access denied: Only college admins or accountants can update payment settings",
        });
      }

      const collegeId = req.collegeId;
      if (!collegeId) {
        return res
          .status(400)
          .json({ success: false, message: "No associated college context" });
      }

      const {
        bankName,
        accountNumber,
        ifscCode,
        accountHolderName,
        upiId,
        qrCodeUrl,
        instructions,
      } = req.body;

      const college = await College.findById(collegeId);
      if (!college) {
        return res
          .status(404)
          .json({ success: false, message: "College not found" });
      }

      college.bankDetails = {
        bankName,
        accountNumber,
        ifscCode,
        accountHolderName,
        upiId,
        qrCodeUrl,
        instructions,
      };

      await college.save();

      // Audit Log
      await logAuditEvent(req, {
        action: "COLLEGE_PAYMENT_SETTINGS_UPDATED",
        details: `Updated payment settings for college: ${college.collegeName}`,
        newData: college.bankDetails,
      });

      return res.status(200).json({
        success: true,
        message: "Payment settings updated successfully",
        data: college.bankDetails,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message });
    }
  }
}

export default new FinanceService();
