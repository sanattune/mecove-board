import type { NextAuthConfig } from "next-auth";
import Google from "next-auth/providers/google";
import type { UserRole } from "@prisma/client";

const trustedDomains = () =>
  (process.env.TRUSTED_DOMAINS ?? "").split(",").map((d) => d.trim()).filter(Boolean);

// Edge-safe config — no Prisma imports, used by middleware
export const authConfig = {
  providers: [Google],
  session: { strategy: "jwt" as const },
  pages: { signIn: "/login" },
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        // Compute role from domain so middleware can check without DB
        const email = (token.email ?? user.email ?? "") as string;
        const domain = email.split("@")[1];
        token.role = trustedDomains().includes(domain)
          ? ("TRUSTED" as UserRole)
          : ((user.role ?? "PENDING") as UserRole);
      }
      return token;
    },
    session({ session, token }) {
      session.user.id = token.id as string;
      session.user.role = token.role as UserRole;
      return session;
    },
  },
} satisfies NextAuthConfig;
