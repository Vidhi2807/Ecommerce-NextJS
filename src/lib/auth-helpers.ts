import { auth } from "@/auth";
import { connectToDatabase } from "@/lib/mongodb";
import User from "@/models/User";
import type { UserRole } from "@/types";

export class AuthError extends Error {
  status: number;
  constructor(message: string, status = 401) {
    super(message);
    this.name = "AuthError";
    this.status = status;
  }
}

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  image?: string;
  role: UserRole;
}

export async function getSessionUser(): Promise<AuthenticatedUser | null> {
  const session = await auth();
  if (!session?.user?.id) {
    return null;
  }
  return {
    id: session.user.id,
    name: session.user.name,
    email: session.user.email,
    image: session.user.image || undefined,
    role: session.user.role,
  };
}

/**
 * Verifies user session AND fetches authoritative user record & role from MongoDB.
 * Never trusts client-supplied role claims.
 */
export async function requireAuth(): Promise<AuthenticatedUser> {
  const session = await auth();
  if (!session?.user?.id) {
    throw new AuthError("Authentication required. Please sign in.", 401);
  }

  await connectToDatabase();
  const dbUser = await User.findById(session.user.id).select("name email image role").lean();
  if (!dbUser) {
    throw new AuthError("User account no longer exists. Please sign in again.", 401);
  }

  return {
    id: dbUser._id.toString(),
    name: dbUser.name,
    email: dbUser.email,
    image: dbUser.image || undefined,
    role: dbUser.role,
  };
}

export async function requireAdmin(): Promise<AuthenticatedUser> {
  const user = await requireAuth();
  if (user.role !== "ADMIN") {
    throw new AuthError("Administrator access required.", 403);
  }
  return user;
}
