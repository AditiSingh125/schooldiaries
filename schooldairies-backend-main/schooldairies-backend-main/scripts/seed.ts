import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import { Role } from "../lib/enums";
import { User } from "../lib/models";

// Run this TypeScript file with `npm run seed`, not plain `node`.
dotenv.config();

const getRequiredEnv = (name: string): string => {
  const value = process.env[name]?.trim();

  if (!value) {
    throw new Error(`${name} is required in the environment`);
  }

  return value;
};

const seedSuperAdmin = async (): Promise<void> => {
  try {
    const mongoUri = getRequiredEnv("MONGO_URI");
    const name = getRequiredEnv("SUPER_ADMIN_NAME");
    const email = getRequiredEnv("SUPER_ADMIN_EMAIL").toLowerCase();
    const password = getRequiredEnv("SUPER_ADMIN_PASSWORD");
    if (password.length < 8) {
      throw new Error("SUPER_ADMIN_PASSWORD must contain at least 8 characters");
    }

    await mongoose.connect(mongoUri);

    const existingSuperAdmin = await User.findOne({
      role: Role.CENTRAL_ADMIN,
    });

    if (existingSuperAdmin) {
      console.log(`[schooldairies] Super Admin already exists: ${existingSuperAdmin.email}`);
      return;
    }

    const existingAccount = await User.findOne({ email });

    if (existingAccount) {
      throw new Error(
        `An account already exists with ${email}; it was not promoted automatically`,
      );
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const superAdmin = await User.create({
      username: name,
      email,
      password: hashedPassword,
      role: Role.CENTRAL_ADMIN,
      active: true,
      firstLogin: false,
    });

    console.log(`[schooldairies] Super Admin created successfully: ${superAdmin.email}`);
  } finally {
    await mongoose.disconnect();
  }
};

seedSuperAdmin().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Unknown seed error";
  console.error(`[schooldairies] Super Admin seed failed: ${message}`);
  process.exitCode = 1;
});
