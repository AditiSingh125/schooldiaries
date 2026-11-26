import bcrypt from "bcrypt";
import userDao from "../dao/userDao";
import { Role } from "../../lib/enums";

export async function createParentAccountForStudent(studentData: any) {
  try {
    const parentGuardian = studentData.parentGuardian;
    if (!parentGuardian || !parentGuardian.email) {
      console.log("[Parent Account Auto-Creation] No parent email provided for student:", studentData.name);
      return;
    }

    const email = parentGuardian.email.toLowerCase().trim();
    if (!email) {
      console.log("[Parent Account Auto-Creation] Parent email is empty.");
      return;
    }

    // Check if the parent user already exists
    const existingUser = await userDao.findByEmail(email);
    if (existingUser) {
      console.log("[Parent Account Auto-Creation] Parent user already exists with email:", email);
      return;
    }

    // Generate parent username
    const fatherName = parentGuardian.fatherName || "";
    const motherName = parentGuardian.motherName || "";
    const guardianName = parentGuardian.guardianName || "";
    const baseName = (fatherName || guardianName || motherName || "parent")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");
    
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const username = `${baseName}_${randomSuffix}`;

    const defaultPassword = process.env.DEFAULT_PASSWORD || "schooldairies@2026";
    const hashedPassword = await bcrypt.hash(defaultPassword, 12);

    const parentUser = await userDao.createUser({
      username,
      email,
      password: hashedPassword,
      contactNumber: parentGuardian.contactNo || studentData.contactNo,
      role: Role.PARENT,
      active: true,
    });

    console.log(`[Parent Account Auto-Creation] Parent account automatically created: ${email}, username: ${username}`);
    return parentUser;
  } catch (err: any) {
    console.error("[Parent Account Auto-Creation] Failed to auto-create parent account:", err.message);
  }
}
