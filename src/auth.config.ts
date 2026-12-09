import type { NextAuthConfig } from "next-auth";
import type { UserRole } from "@/types";

export const authConfig: NextAuthConfig = {
  trustHost: true,
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 7 * 24 * 60 * 60, // 7 days
  },
  callbacks: {
    async session({ session, token }) {
      if (session.user) {
        session.user.id = (token.id as string) || "";
        session.user.role = (token.role as UserRole) || "USER";
      }
      return session;
    },
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = Boolean(auth?.user);
      const role = auth?.user?.role;
      const pathname = nextUrl.pathname;

      const isPublicAuthPage =
        pathname === "/login" ||
        pathname === "/register" ||
        pathname === "/forgot-password";

      const isAdminRoute = pathname.startsWith("/admin");

      // Logged-in visitors opening login/register go directly to Homepage
      if (isPublicAuthPage) {
        if (isLoggedIn && (pathname === "/login" || pathname === "/register")) {
          return Response.redirect(new URL("/", nextUrl));
        }
        return true;
      }

      // Unauthenticated visitors opening any storefront, account, or admin page -> Login page
      if (!isLoggedIn) {
        return false;
      }

      // Role protection: customers cannot access /admin
      if (isAdminRoute && role !== "ADMIN") {
        return Response.redirect(new URL("/", nextUrl));
      }

      return true;
    },
  },
  providers: [],
};
