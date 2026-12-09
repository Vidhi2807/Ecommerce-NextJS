"use server";

import bcrypt from "bcryptjs";
import { AuthError as NextAuthError } from "next-auth";
import { signIn, signOut } from "@/auth";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/mongodb";
import { loginSchema, registerSchema } from "@/lib/validations/auth";
import User from "@/models/User";
import type { ActionResult } from "@/types";

export async function registerUserAction(formData: {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}): Promise<ActionResult> {
  try {
    const parsed = registerSchema.safeParse(formData);
    if (!parsed.success) {
      return {
        success: false,
        error: "Please fix the highlighted validation errors.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    if (!isDatabaseConfigured()) {
      return {
        success: false,
        error: "Database is not configured. Please add MONGODB_URI to .env.local.",
      };
    }

    await connectToDatabase();

    const existing = await User.findOne({ email: parsed.data.email }).lean();
    if (existing) {
      return {
        success: false,
        error: "An account with this email already exists.",
      };
    }

    const hashedPassword = await bcrypt.hash(parsed.data.password, 12);

    // Role is strictly forced to USER on registration — never ADMIN
    await User.create({
      name: parsed.data.name,
      email: parsed.data.email,
      password: hashedPassword,
      role: "USER",
    });

    return {
      success: true,
      message: "Account created successfully. You can now sign in.",
    };
  } catch {
    return {
      success: false,
      error: "Unable to create account right now. Please try again.",
    };
  }
}

export async function loginWithCredentialsAction(formData: {
  email: string;
  password: string;
}): Promise<ActionResult> {
  try {
    const parsed = loginSchema.safeParse(formData);
    if (!parsed.success) {
      return {
        success: false,
        error: "Please enter a valid email and password.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    if (!isDatabaseConfigured()) {
      return {
        success: false,
        error: "Database is not configured. Please add MONGODB_URI to .env.local.",
      };
    }

    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirect: false,
    });

    return {
      success: true,
      message: "Signed in successfully.",
    };
  } catch (error) {
    if (error instanceof NextAuthError) {
      return {
        success: false,
        error: "Invalid email or password.",
      };
    }
    return {
      success: false,
      error: "Invalid email or password.",
    };
  }
}

export async function loginWithGoogleAction(redirectTo = "/") {
  await signIn("google", { redirectTo });
}

export async function logoutAction() {
  await signOut({ redirectTo: "/login" });
}
