import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import { authConfig } from "@/auth.config";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/mongodb";
import { loginSchema } from "@/lib/validations/auth";
import User from "@/models/User";
import type { UserRole } from "@/types";

export function isGoogleAuthConfigured(): boolean {
  return Boolean(
    process.env.AUTH_GOOGLE_ID?.trim() && process.env.AUTH_GOOGLE_SECRET?.trim()
  );
}

const providers = [
  Credentials({
    name: "Credentials",
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Password", type: "password" },
    },
    async authorize(credentials) {
      const parsed = loginSchema.safeParse(credentials);
      if (!parsed.success) {
        return null;
      }

      if (!isDatabaseConfigured()) {
        throw new Error("Database is not configured");
      }

      await connectToDatabase();
      const user = await User.findOne({ email: parsed.data.email }).select("+password");
      if (!user || !user.password) {
        return null;
      }

      const isValid = await bcrypt.compare(parsed.data.password, user.password);
      if (!isValid) {
        return null;
      }

      return {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        image: user.image || null,
        role: user.role,
      };
    },
  }),
  ...(isGoogleAuthConfigured()
    ? [
        Google({
          clientId: process.env.AUTH_GOOGLE_ID,
          clientSecret: process.env.AUTH_GOOGLE_SECRET,
        }),
      ]
    : []),
];

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  secret: process.env.AUTH_SECRET,
  providers,
  callbacks: {
    ...authConfig.callbacks,
    async signIn({ user, account }) {
      if (account?.provider === "google") {
        if (!user.email || !isDatabaseConfigured()) {
          return false;
        }
        await connectToDatabase();
        const email = user.email.toLowerCase();
        const existing = await User.findOne({ email });
        if (!existing) {
          // Never allow self-registration as ADMIN
          await User.create({
            name: user.name || email.split("@")[0],
            email,
            image: user.image || "",
            role: "USER",
          });
        } else if (!existing.image && user.image) {
          existing.image = user.image;
          await existing.save();
        }
      }
      return true;
    },
    async jwt({ token, user, account }) {
      if (user) {
        if (account?.provider === "google" && user.email && isDatabaseConfigured()) {
          await connectToDatabase();
          const dbUser = await User.findOne({ email: user.email.toLowerCase() }).lean();
          if (dbUser) {
            token.id = dbUser._id.toString();
            token.role = dbUser.role;
            token.name = dbUser.name;
            token.picture = dbUser.image || user.image;
            return token;
          }
        }
        token.id = user.id;
        token.role = (user.role as UserRole) || "USER";
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = (token.id as string) || "";
        session.user.role = (token.role as UserRole) || "USER";
      }
      return session;
    },
  },
});
