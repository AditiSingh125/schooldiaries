import { Queue, Worker, Job } from "bullmq";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import fs from "fs";
import path from "path";
import {
  ImportHistory,
  Student,
  User,
  Faculty,
  Class,
  Course,
  Subject,
  College
} from "../../lib/models";
import { Role, FEE_PAYMENT_STATUS, HOSTEL_STATUS } from "../../lib/enums";
import { logAuditEvent } from "../utils/auditLogger";

const REDIS_HOST = process.env.REDIS_HOST || "127.0.0.1";
const REDIS_PORT = Number(process.env.REDIS_PORT) || 6379;

const connection = {
  host: REDIS_HOST,
  port: REDIS_PORT,
};

export const bulkUploadQueue = new Queue("bulk-upload", { connection });

export async function addBulkImportJob(data: {
  historyId: string;
  module: string;
  rows?: any[];
  duplicateHandling: string;
  rollbackOnError: boolean;
  collegeId: string;
  user: any;
  branchId?: string;
  fileName: string;
}) {
  return bulkUploadQueue.add("import-job", data, {
    attempts: 3,
    backoff: {
      type: "exponential",
      delay: 2000,
    },
  });
}


function timeToMinutes(timeStr: string): number {
  const parts = timeStr.split(":");
  const h = Number(parts[0]) || 0;
  const m = Number(parts[1]) || 0;
  return h * 60 + m;
}

export function startBulkUploadWorker() {
  console.log(`[Queue Worker] Starting BullMQ worker for 'bulk-upload' on redis://${REDIS_HOST}:${REDIS_PORT}...`);

  const worker = new Worker(
    "bulk-upload",
    async (job: Job) => {
      const {
        historyId,
        module,
        rows: jobRows,
        duplicateHandling,
        rollbackOnError,
        collegeId,
        user,
        branchId,
        fileName
      } = job.data;

      let rows = jobRows;
      if (!rows) {
        const filePath = path.join(process.cwd(), "uploads", "imports", `import_${historyId}.json`);
        if (fs.existsSync(filePath)) {
          rows = JSON.parse(fs.readFileSync(filePath, "utf-8"));
        } else {
          throw new Error(`Import rows data file not found on disk at: ${filePath}`);
        }
      }

      console.log(`[Queue Worker] Starting Job ${job.id} for module '${module}' (History: ${historyId}), rows: ${rows.length}`);

      const startTime = Date.now();
      const session = await mongoose.startSession();
      let isSessionActive = false;

      await ImportHistory.updateOne(
        { _id: historyId },
        { $set: { status: "Processing", progressPercent: 0 } }
      );

      const importErrors: any[] = [];
      let imported = 0;
      let failed = 0;
      let skipped = 0;
      let processedCount = 0;

      const useTransaction = rollbackOnError && rows.length <= 2000;

      try {
        if (useTransaction) {
          await session.startTransaction();
          isSessionActive = true;
        }

        const college = await College.findById(collegeId).session(isSessionActive ? session : null);
        if (!college) {
          throw new Error("College context not found");
        }

        const courses = await Course.find({ collegeId }).session(isSessionActive ? session : null).lean();
        const subjects = await Subject.find({ college: collegeId }).session(isSessionActive ? session : null).lean();

        if (module === "students") {
          const defaultPassword = process.env.DEFAULT_PASSWORD || "schooldairies@2026";
          const hashedPassword = await bcrypt.hash(defaultPassword, 10); // Hashed ONCE for the entire bulk import!

          const batchStudentCodes = rows.map((r: any) => r.data.studentCode?.toLowerCase().trim()).filter(Boolean);
          const batchRollNumbers = rows.map((r: any) => r.data.rollNumber?.toLowerCase().trim()).filter(Boolean);
          const existingStudents = await Student.find(
            { collegeId, $or: [ { studentCode: { $in: batchStudentCodes } }, { rollNumber: { $in: batchRollNumbers } } ] },
            { studentCode: 1, className: 1, section: 1, rollNumber: 1 }
          ).session(isSessionActive ? session : null).lean();
          console.log("[Queue Worker Debug] batchStudentCodes:", batchStudentCodes, "batchRollNumbers:", batchRollNumbers);
          console.log("[Queue Worker Debug] existingStudents found:", existingStudents);

          const dbStudentCodes = new Set(existingStudents.map((s: any) => s.studentCode?.toLowerCase().trim()).filter(Boolean));
          const dbRollsToDocMap = new Map(existingStudents.map((s: any) => [`${s.className || ""}_${s.section || ""}_${s.rollNumber || ""}`.toLowerCase().trim(), s]));
          const studentCodeToDocMap = new Map(existingStudents.map((s: any) => [s.studentCode?.toLowerCase().trim(), s]));

          const batchSize = 500;
          for (let i = 0; i < rows.length; i += batchSize) {
            const batch = rows.slice(i, i + batchSize);

            let attempt = 1;
            let success = false;
            let lastErr: any = null;

            while (attempt <= 3 && !success) {
              try {
                const usersToInsert: any[] = [];
                const parentsToInsert: any[] = [];
                const studentsToInsert: any[] = [];
                const studentsToUpdate: any[] = [];

                const batchEmails = batch.map((r: any) => r.data.email?.toLowerCase()).filter(Boolean);

                const batchParentEmails = batch.map((r: any) => {
                  const d = r.data;
                  if (!d) return null;
                  const email = d.email?.toLowerCase().trim();

                  const pEmail = d.parentGuardian
                    ? d.parentGuardian.email?.toLowerCase().trim()
                    : d.guardianEmail?.toLowerCase().trim();

                  if (pEmail && pEmail !== email) {
                    return pEmail;
                  }
                  return null;
                }).filter(Boolean) as string[];

                const [existingUsers, existingParents] = await Promise.all([
                  User.find({ email: { $in: batchEmails } }).session(isSessionActive ? session : null).lean(),
                  batchParentEmails.length > 0 ? User.find({ email: { $in: batchParentEmails } }).session(isSessionActive ? session : null).lean() : Promise.resolve([])
                ]);

                const userEmailMap = new Map(existingUsers.map((u: any) => [u.email.toLowerCase(), u]));
                const parentEmailMap = new Map(existingParents.map((u: any) => [u.email.toLowerCase(), u]));

                const localSeenCodes = new Set<string>();
                const localSeenEmails = new Set<string>();
                const localSeenRolls = new Set<string>();
                const localSeenParentEmails = new Set<string>();

                for (const row of batch) {
                  const { data, errors } = row;

                  const isSampleRow =
                    data?.studentCode === "SAMPLE-STU-001" ||
                    data?.studentCode === "STUD2026001" ||
                    data?.email === "sample.student@schooldairies.com" ||
                    data?.email === "arjun.sharma@yopmail.com";

                  if (isSampleRow) {
                    skipped++;
                    processedCount++;
                    continue;
                  }

                  if (errors && errors.length > 0) {
                    failed++;
                    processedCount++;
                    errors.forEach((errStr: string) => {
                      importErrors.push({ rowNumber: row.rowNumber, message: errStr });
                    });
                    if (rollbackOnError) {
                      throw new Error(`Rollback triggered due to validation error in row: ${errors.join(", ")}`);
                    }
                    continue;
                  }

                  const emailKey = data.email?.toLowerCase().trim();
                  const codeKey = data.studentCode?.toLowerCase().trim();
                  const rollKey = `${data.className || ""}_${data.section || ""}_${data.rollNumber || data.studentCode}`.toLowerCase().trim();

                  let isDup = false;

                  if (data.rollNumber) {
                    const existingRollStudent = dbRollsToDocMap.get(rollKey);
                    if (existingRollStudent && existingRollStudent.studentCode?.toLowerCase() !== codeKey) {
                      if (duplicateHandling === "Reject") {
                        throw new Error(`Student with Roll Number '${data.rollNumber}' already exists in class '${data.className}' Section '${data.section}'`);
                      } else if (duplicateHandling === "Skip") {
                        skipped++;
                        processedCount++;
                        isDup = true;
                      }
                    }
                  }

                  const existingStudent = studentCodeToDocMap.get(codeKey);
                  if (existingStudent && !isDup) {
                    if (duplicateHandling === "Reject") {
                      throw new Error(`Student with Code '${data.studentCode}' already exists`);
                    } else if (duplicateHandling === "Skip") {
                      skipped++;
                      processedCount++;
                      isDup = true;
                    } else if (duplicateHandling === "Update") {
                      studentsToUpdate.push({
                        updateOne: {
                          filter: { _id: existingStudent._id },
                          update: { $set: data }
                        }
                      });
                      imported++;
                      processedCount++;
                      isDup = true;
                    }
                  }

                  const existingUser = userEmailMap.get(emailKey);
                  if (existingUser && !isDup) {
                    if (duplicateHandling === "Reject") {
                      throw new Error(`User credentials for email '${data.email}' already exist`);
                    } else if (duplicateHandling === "Skip") {
                      skipped++;
                      processedCount++;
                      isDup = true;
                    }
                  }

                  if (!isDup) {
                    if (localSeenCodes.has(codeKey) || localSeenEmails.has(emailKey) || localSeenRolls.has(rollKey)) {
                      skipped++;
                      processedCount++;
                      isDup = true;
                    } else {
                      localSeenCodes.add(codeKey);
                      localSeenEmails.add(emailKey);
                      localSeenRolls.add(rollKey);
                    }
                  }

                  if (isDup) continue;

                  let resolvedCourseId = data.course;
                  let courseMatch: any = null;
                  if (data.course) {
                    courseMatch = courses.find(
                      (c: any) =>
                        c.courseName.toLowerCase() === data.course.toLowerCase() ||
                        c._id.toString() === data.course
                    );
                    if (courseMatch) resolvedCourseId = courseMatch._id;
                  }
                  if (!courseMatch && resolvedCourseId) {
                    courseMatch = courses.find((c: any) => c._id.toString() === resolvedCourseId.toString());
                  }

                  const parentGuardian = data.parentGuardian
                    ? {
                      ...data.parentGuardian,
                      email: data.parentGuardian.email && data.parentGuardian.email.toLowerCase() !== data.email?.toLowerCase()
                        ? data.parentGuardian.email
                        : undefined,
                    }
                    : {
                      fatherName: data.fatherName,
                      motherName: data.motherName,
                      contactNo: data.guardianContactNo || data.parentContactNo || data.contactNo || "0000000000",
                      guardianName: data.guardianName,
                      email: data.guardianEmail && data.guardianEmail.toLowerCase() !== data.email?.toLowerCase()
                        ? data.guardianEmail
                        : undefined,
                    };

                  if (parentGuardian && !parentGuardian.contactNo) {
                    parentGuardian.contactNo = data.contactNo || "0000000000";
                  }

                  const userId = new mongoose.Types.ObjectId();
                  usersToInsert.push({
                    _id: userId,
                    username: data.username || data.name.toLowerCase().replace(/\s+/g, "") + Math.floor(Math.random() * 1000),
                    email: data.email.toLowerCase(),
                    password: hashedPassword,
                    contactNumber: data.contactNo,
                    role: Role.STUDENT,
                    active: true,
                  });

                  if (parentGuardian && parentGuardian.email) {
                    const parentEmail = parentGuardian.email.toLowerCase().trim();
                    const parentExists = parentEmailMap.has(parentEmail) || localSeenParentEmails.has(parentEmail);
                    if (!parentExists) {
                      const parentUserId = new mongoose.Types.ObjectId();
                      const fatherNameStr = parentGuardian.fatherName || "";
                      const guardianNameStr = parentGuardian.guardianName || "";
                      const motherNameStr = parentGuardian.motherName || "";
                      const baseName = (fatherNameStr || guardianNameStr || motherNameStr || "parent")
                        .toLowerCase()
                        .replace(/[^a-z0-9]/g, "");
                      const parentUsername = `${baseName}_${Math.floor(1000 + Math.random() * 9000)}`;

                      parentsToInsert.push({
                        _id: parentUserId,
                        username: parentUsername,
                        email: parentEmail,
                        password: hashedPassword,
                        contactNumber: parentGuardian.contactNo || data.contactNo,
                        role: Role.PARENT,
                        active: true,
                      });

                      localSeenParentEmails.add(parentEmail);
                    }
                  }

                  const studentId = new mongoose.Types.ObjectId();

                  const feePayments: any[] = [];
                  const semesterWiseFeeNames = new Set<string>();
                  const hostelStatusVal = data.hostelStatus || "Day Scholar";

                  if (courseMatch) {
                    if (courseMatch.semesterWiseFee && courseMatch.semesterWiseFee.length > 0) {
                      courseMatch.semesterWiseFee.forEach((sem: any) => {
                        if (sem.feeComponents && sem.feeComponents.length > 0) {
                          sem.feeComponents.forEach((fee: any) => {
                            feePayments.push({
                              feeComponentName: fee.name,
                              amount: fee.amount,
                              frequency: fee.frequency || "Yearly",
                              semester: sem.semester,
                              amountPaid: 0,
                              balance: fee.amount,
                              paymentStatus: FEE_PAYMENT_STATUS.PENDING,
                            });
                            semesterWiseFeeNames.add(fee.name);
                          });
                        }
                      });
                    }

                    if (courseMatch.feeComponents && courseMatch.feeComponents.length > 0) {
                      courseMatch.feeComponents.forEach((fee: any) => {
                        if (semesterWiseFeeNames.has(fee.name)) return;
                        if (
                          fee.name === "Hostel Fee" &&
                          hostelStatusVal !== "Hosteller" &&
                          hostelStatusVal !== HOSTEL_STATUS.HOSTELLER
                        ) {
                          return;
                        }
                        feePayments.push({
                          feeComponentName: fee.name,
                          amount: fee.amount,
                          frequency: fee.frequency || "Yearly",
                          semester: fee.semester || undefined,
                          amountPaid: 0,
                          balance: fee.amount,
                          paymentStatus: FEE_PAYMENT_STATUS.PENDING,
                        });
                      });
                    }
                  }

                  const totalFeeDue = feePayments.reduce((sum: number, fee: any) => sum + (fee.balance || 0), 0);
                  const totalFeePaid = 0;

                  studentsToInsert.push({
                    _id: studentId,
                    collegeId,
                    college: collegeId,
                    collegeKey: college.collegeKey ? college.collegeKey.toString() : undefined,
                    createdBy: user.id || user._id,
                    userId,
                    user: userId,
                    studentCode: data.studentCode,
                    rollNumber: data.rollNumber || data.studentCode,
                    name: data.name,
                    dob: data.dob,
                    gender: data.gender,
                    bloodGroup: data.bloodGroup,
                    nationality: data.nationality,
                    religion: data.religion,
                    category: data.category,
                    aadharNo: data.aadharNo,
                    email: data.email.toLowerCase(),
                    contactNo: data.contactNo,
                    address: data.address,
                    city: data.city,
                    state: data.state,
                    country: data.country,
                    pincode: data.pincode,
                    parentGuardian,
                    course: resolvedCourseId,
                    className: data.className,
                    section: data.section,
                    currentSemester: Number(data.currentSemester) || 1,
                    academicYear: data.academicYear,
                    hostelStatus: hostelStatusVal,
                    hostelRoomNo: data.hostelRoomNo,
                    transportOpted: data.transportOpted === "Yes" || !!data.transportOpted,
                    transportRoute: data.transportRoute,
                    admissionDate: data.admissionDate,
                    remarks: data.remarks,
                    feePayments,
                    totalFeeDue,
                    totalFeePaid,
                  });

                  dbStudentCodes.add(codeKey);
                  dbRollsToDocMap.set(rollKey, { studentCode: data.studentCode, className: data.className, section: data.section, rollNumber: data.rollNumber || data.studentCode });
                  studentCodeToDocMap.set(codeKey, { _id: studentId, studentCode: data.studentCode, className: data.className, section: data.section, rollNumber: data.rollNumber || data.studentCode });

                  imported++;
                  processedCount++;
                }

                if (usersToInsert.length > 0) {
                  await User.insertMany(usersToInsert, { session: isSessionActive ? session : undefined });
                }
                if (parentsToInsert.length > 0) {
                  await User.insertMany(parentsToInsert, { session: isSessionActive ? session : undefined });
                }
                if (studentsToInsert.length > 0) {
                  await Student.insertMany(studentsToInsert, { session: isSessionActive ? session : undefined });
                }
                if (studentsToUpdate.length > 0) {
                  await Student.bulkWrite(studentsToUpdate, { session: isSessionActive ? session : undefined });
                }

                success = true;
              } catch (err: any) {
                lastErr = err;
                if (!isSessionActive && attempt < 3) {
                  console.warn(`[Queue Worker] Batch student insert failed (Attempt ${attempt}/3). Retrying in 1s. Error: ${err.message}`);
                  await new Promise(resolve => setTimeout(resolve, 1000));
                  attempt++;
                } else {
                  throw err;
                }
              }
            }

            if (!success && lastErr) {
              throw lastErr;
            }

            const progressPercent = Math.round((processedCount / rows.length) * 100);
            await ImportHistory.updateOne(
              { _id: historyId },
              { $set: { imported, failed, skipped, progressPercent, rowErrors: importErrors } }
            );
          }
        }

        else if (module === "faculty") {
          const defaultPassword = process.env.DEFAULT_PASSWORD || "schooldairies@2026";
          const hashedPassword = await bcrypt.hash(defaultPassword, 10);
          const existingFaculty = await Faculty.find(
            { collegeId },
            { employeeCode: 1 },
          ).session(isSessionActive ? session : null).lean();
          const facultyByCode = new Map(
            existingFaculty
              .filter((faculty: any) => faculty.employeeCode)
              .map((faculty: any) => [faculty.employeeCode.toLowerCase().trim(), faculty]),
          );

          const batchSize = 500;
          let processedCount = 0;
          for (let i = 0; i < rows.length; i += batchSize) {
            const batch = rows.slice(i, i + batchSize);
            let attempt = 1;
            let success = false;
            let lastErr: any = null;

            while (attempt <= 3 && !success) {
              try {
                const usersToInsert: any[] = [];
                const facultyToInsert: any[] = [];
                const facultyToUpdate: any[] = [];
                const batchEmails = batch
                  .map((row: any) => row.data?.email?.toLowerCase().trim())
                  .filter(Boolean);
                const existingUsers = await User.find(
                  { email: { $in: batchEmails } },
                  { email: 1 },
                ).session(isSessionActive ? session : null).lean();
                const existingUserEmails = new Set(
                  existingUsers.map((existingUser: any) => existingUser.email.toLowerCase()),
                );
                const seenCodes = new Set<string>();
                const seenEmails = new Set<string>();

                for (const row of batch) {
                  const { data, errors } = row;
                  const isSampleRow =
                    data?.employeeCode === "EMP2025001" ||
                    data?.email === "ananya.mehta@faculty.edu";

                  if (isSampleRow) {
                    skipped++;
                    processedCount++;
                    continue;
                  }

                  if (errors?.length > 0) {
                    failed++;
                    processedCount++;
                    errors.forEach((message: string) =>
                      importErrors.push({ rowNumber: row.rowNumber, message }),
                    );
                    if (rollbackOnError) {
                      throw new Error(`Rollback triggered due to validation error in row: ${errors.join(", ")}`);
                    }
                    continue;
                  }

                  const codeKey = data.employeeCode?.toLowerCase().trim();
                  const emailKey = data.email?.toLowerCase().trim();
                  const existingFacultyRecord = facultyByCode.get(codeKey);

                  if (existingFacultyRecord) {
                    if (duplicateHandling === "Reject") {
                      throw new Error(`Faculty with Code '${data.employeeCode}' already exists`);
                    }
                    if (duplicateHandling === "Skip") {
                      skipped++;
                      processedCount++;
                      continue;
                    }
                    if (duplicateHandling === "Update") {
                      facultyToUpdate.push({
                        updateOne: {
                          filter: { _id: existingFacultyRecord._id },
                          update: { $set: data },
                        },
                      });
                      imported++;
                      processedCount++;
                      continue;
                    }
                  }

                  if (existingUserEmails.has(emailKey)) {
                    if (duplicateHandling === "Reject") {
                      throw new Error(`User credentials for email '${data.email}' already exist`);
                    }
                    skipped++;
                    processedCount++;
                    continue;
                  }

                  if (seenCodes.has(codeKey) || seenEmails.has(emailKey)) {
                    skipped++;
                    processedCount++;
                    continue;
                  }
                  seenCodes.add(codeKey);
                  seenEmails.add(emailKey);

                  const userId = new mongoose.Types.ObjectId();
                  const facultyId = new mongoose.Types.ObjectId();
                  usersToInsert.push({
                    _id: userId,
                    username: data.username || data.name.toLowerCase().replace(/\s+/g, ""),
                    email: emailKey,
                    password: hashedPassword,
                    contactNumber: data.contactNo,
                    role: Role.FACULTY,
                    active: true,
                  });
                  facultyToInsert.push({
                    _id: facultyId,
                    collegeId,
                    college: collegeId,
                    collegeKey: college.collegeKey ? college.collegeKey.toString() : undefined,
                    createdBy: user.id || user._id,
                    userId,
                    user: userId,
                    employeeCode: data.employeeCode,
                    name: data.name,
                    dob: data.dob,
                    gender: data.gender,
                    bloodGroup: data.bloodGroup,
                    nationality: data.nationality,
                    email: emailKey,
                    contactNo: data.contactNo,
                    alternateContactNo: data.alternateContactNo,
                    address: data.address,
                    city: data.city,
                    state: data.state,
                    country: data.country,
                    pincode: data.pincode,
                    department: data.department,
                    designation: data.designation,
                    employmentType: data.employmentType,
                    dateOfJoining: data.dateOfJoining,
                    dateOfLeaving: data.dateOfLeaving,
                    qualifications: data.qualifications || [],
                    experience: data.experience || [],
                    totalExperienceYears: data.totalExperienceYears,
                    assignedSubjects: data.assignedSubjects || [],
                    isClassTeacherOf: data.isClassTeacherOf,
                    specializations: data.specializations || (data.specialization ? [data.specialization] : []),
                    researchPublications: data.researchPublications || [],
                    salary: data.salary,
                    panNo: data.panNo,
                    aadharNo: data.aadharNo,
                    bankAccountNo: data.bankAccountNo,
                    bankIFSC: data.bankIFSC,
                    remarks: data.remarks,
                  });
                  imported++;
                  processedCount++;
                }

                if (usersToInsert.length > 0) {
                  await User.insertMany(usersToInsert, { session: isSessionActive ? session : undefined });
                }
                if (facultyToInsert.length > 0) {
                  await Faculty.insertMany(facultyToInsert, { session: isSessionActive ? session : undefined });
                }
                if (facultyToUpdate.length > 0) {
                  await Faculty.bulkWrite(facultyToUpdate, { session: isSessionActive ? session : undefined });
                }
                facultyToInsert.forEach((faculty) =>
                  facultyByCode.set(faculty.employeeCode.toLowerCase().trim(), faculty),
                );
                success = true;
              } catch (err: any) {
                lastErr = err;
                if (!isSessionActive && attempt < 3) {
                  console.warn(`[Queue Worker] Batch faculty import failed (Attempt ${attempt}/3). Retrying in 1s. Error: ${err.message}`);
                  await new Promise((resolve) => setTimeout(resolve, 1000));
                  attempt++;
                } else {
                  throw err;
                }
              }
            }

            if (!success && lastErr) {
              throw lastErr;
            }
            const progressPercent = Math.round((processedCount / rows.length) * 100);
            await ImportHistory.updateOne(
              { _id: historyId },
              { $set: { imported, failed, skipped, progressPercent, rowErrors: importErrors } },
            );
          }
        } else {
          const defaultPassword = process.env.DEFAULT_PASSWORD || "schooldairies@2026";
          const hashedPassword = await bcrypt.hash(defaultPassword, 10);

          let idx = 0;
          for (const row of rows) {
            idx++;
            const { data, errors } = row;

            const isSampleRow =
              (module === "faculty" && (data?.employeeCode === "EMP2025001" || data?.email === "ananya.mehta@faculty.edu")) ||
              (module === "timetable" && data?.subjectCode === "CS201" && data?.assignedTeacherId === "EMP2025001");

            if (isSampleRow) {
              skipped++;
              continue;
            }

            if (errors && errors.length > 0) {
              failed++;
              errors.forEach((errStr: string) => {
                importErrors.push({ rowNumber: row.rowNumber, message: errStr });
              });
              if (rollbackOnError) {
                throw new Error(`Rollback triggered due to validation error in row: ${errors.join(", ")}`);
              }
              continue;
            }

            try {
              if (module === "timetable") {
                let resolvedCourseId = data.course;
                if (data.course) {
                  const courseMatch = courses.find((c: any) => c.courseName.toLowerCase() === data.course.toLowerCase());
                  if (courseMatch) resolvedCourseId = courseMatch._id;
                }

                let resolvedTeacherId = data.assignedTeacherId;
                if (data.assignedTeacherId) {
                  const teacherMatch = await Faculty.findOne({ employeeCode: data.assignedTeacherId }).session(isSessionActive ? session : null);
                  if (teacherMatch) resolvedTeacherId = teacherMatch._id;
                }

                const classObj = new Class({
                  collegeId,
                  collegeKey: college.collegeKey ? college.collegeKey.toString() : undefined,
                  createdBy: user.id || user._id,
                  course: resolvedCourseId,
                  courseName: data.courseName || courses.find((c: any) => c._id.toString() === resolvedCourseId)?.courseName,
                  subjectCode: data.subjectCode,
                  subjectName: data.subjectName || subjects.find((s: any) => s.subjectCode.toLowerCase() === data.subjectCode.toLowerCase())?.subjectName,
                  assignedTeacherId: resolvedTeacherId,
                  teacherName: data.teacherName || data.facultyEmployeeCode,
                  className: data.className,
                  section: data.section,
                  semester: Number(data.semester),
                  academicYear: data.academicYear,
                  classType: data.classType,
                  dayOfWeek: data.dayOfWeek,
                  startTime: data.startTime,
                  endTime: data.endTime,
                  room: data.room,
                  building: data.building,
                  remarks: data.remarks,
                });
                await classObj.save({ session: isSessionActive ? session : undefined });
                imported++;
              }

              if (module === "courses") {
                const existingCourse = await Course.findOne({ collegeId, courseCode: data.courseCode }).session(isSessionActive ? session : null);
                if (existingCourse) {
                  if (duplicateHandling === "Reject") {
                    throw new Error(`Course with Code '${data.courseCode}' already exists`);
                  } else if (duplicateHandling === "Skip") {
                    skipped++;
                    continue;
                  } else if (duplicateHandling === "Update") {
                    await Course.updateOne({ _id: existingCourse._id }, { $set: data }).session(isSessionActive ? session : null);
                    imported++;
                    continue;
                  }
                }

                const courseObj = new Course({
                  collegeId,
                  collegeKey: college.collegeKey ? college.collegeKey.toString() : undefined,
                  entityId: collegeId,
                  entityType: "College",
                  createdBy: user.id || user._id,
                  courseName: data.courseName,
                  courseCode: data.courseCode,
                  department: data.department,
                  level: data.level,
                  duration: Number(data.duration),
                  durationUnit: data.durationUnit,
                  totalSeats: Number(data.totalSeats),
                  availableSeats: Number(data.availableSeats),
                  academicYear: data.academicYear,
                });
                await courseObj.save({ session: isSessionActive ? session : undefined });
                imported++;
              }

              if (module === "subjects") {
                const existingSubject = await Subject.findOne({ college: collegeId, subjectCode: data.subjectCode }).session(isSessionActive ? session : null);
                if (existingSubject) {
                  if (duplicateHandling === "Reject") {
                    throw new Error(`Subject Code '${data.subjectCode}' already registered`);
                  } else if (duplicateHandling === "Skip") {
                    skipped++;
                    continue;
                  } else if (duplicateHandling === "Update") {
                    await Subject.updateOne({ _id: existingSubject._id }, { $set: data }).session(isSessionActive ? session : null);
                    imported++;
                    continue;
                  }
                }

                const subjectObj = new Subject({
                  college: collegeId,
                  course: data.course,
                  subjectCode: data.subjectCode,
                  subjectName: data.subjectName,
                  semester: data.semester,
                  creditHours: Number(data.creditHours),
                  description: data.description,
                });
                await subjectObj.save({ session: isSessionActive ? session : undefined });
                imported++;
              }

              if (module === "departments") {
                const deptName = data.departmentName;
                if (college.departments?.includes(deptName)) {
                  if (duplicateHandling === "Reject") {
                    throw new Error(`Department '${deptName}' already exists`);
                  } else if (duplicateHandling === "Skip") {
                    skipped++;
                    continue;
                  }
                } else {
                  college.departments = college.departments || [];
                  college.departments.push(deptName);
                  await college.save({ session: isSessionActive ? session : undefined });
                  imported++;
                }
              }
            } catch (err: any) {
              failed++;
              importErrors.push({ rowNumber: row.rowNumber, message: err.message || "Failed to import row" });
              if (rollbackOnError) {
                throw err;
              }
            }

            // Update Progress in Database
            const progressPercent = Math.round((idx / rows.length) * 100);
            await ImportHistory.updateOne(
              { _id: historyId },
              { $set: { imported, failed, skipped, progressPercent, rowErrors: importErrors } }
            );
          }
        }

        if (isSessionActive) {
          await session.commitTransaction();
        }

        const durationMs = Date.now() - startTime;
        const finalStatus =
          failed === 0
            ? "Completed"
            : imported > 0
              ? "Completed with errors"
              : "Failed";

        // Log final stats
        await ImportHistory.updateOne(
          { _id: historyId },
          {
            $set: {
              status: finalStatus,
              durationMs,
              imported,
              failed,
              skipped,
              progressPercent: 100,
              rowErrors: importErrors
            }
          }
        );

        // Audit Log
        await logAuditEvent(null, {
          userId: user.id || user._id,
          username: user.username,
          role: user.role,
          institutionId: collegeId,
          branchId,
          action: `BULK_IMPORT_${module.toUpperCase()}`,
          details: `Bulk Import Completed: ${imported} rows, failed ${failed}, skipped ${skipped} in ${durationMs}ms. Status: ${finalStatus}`,
          newData: { imported, failed, skipped, durationMs },
        });

        console.log(`[Queue Worker] Finished Job ${job.id} successfully: Imported: ${imported}, Failed: ${failed}, Skipped: ${skipped}`);
        return { imported, failed, skipped };
      } catch (error: any) {
        console.error(`[Queue Worker] Job ${job.id} failed with error:`, error);

        if (isSessionActive) {
          try {
            await session.abortTransaction();
          } catch (abortError: any) {
            console.error(`[Queue Worker] Failed to abort transaction:`, abortError.message);
          }
        }

        const durationMs = Date.now() - startTime;

        // Log to database as Failed
        await ImportHistory.updateOne(
          { _id: historyId },
          {
            $set: {
              status: "Failed",
              durationMs,
              imported: isSessionActive ? 0 : imported, // Reset imported count to 0 if transaction rolled back!
              progressPercent: 100,
              rowErrors: [...importErrors, { rowNumber: 0, message: `System error: ${error.message}` }]
            }
          }
        );

        throw error;
      } finally {
        session.endSession();
      }
    },
    { connection, concurrency: Number(process.env.QUEUE_CONCURRENCY) || 5 }
  );

  worker.on("failed", (job, err) => {
    console.error(`[Queue Worker] Job ${job?.id} failed globally:`, err);
  });
}
