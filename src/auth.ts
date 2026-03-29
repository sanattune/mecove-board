import NextAuth from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { db } from "@/lib/db";
import { authConfig } from "@/auth.config";

const trustedDomains = () =>
  (process.env.TRUSTED_DOMAINS ?? "").split(",").map((d) => d.trim()).filter(Boolean);

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  adapter: PrismaAdapter(db),
  events: {
    // Keep DB role in sync on first sign-in
    async createUser({ user }) {
      if (!user.email || !user.id) return;
      const domain = user.email.split("@")[1];
      if (trustedDomains().includes(domain)) {
        await db.user.update({
          where: { id: user.id },
          data: { role: "TRUSTED" },
        });
      }
    },
  },
});
