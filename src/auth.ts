import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { db } from "@/lib/db";

const trustedDomains = () =>
  (process.env.TRUSTED_DOMAINS ?? "").split(",").map((d) => d.trim()).filter(Boolean);

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(db),
  providers: [Google],
  callbacks: {
    session({ session, user }) {
      session.user.id = user.id;
      session.user.role = user.role;
      return session;
    },
  },
  events: {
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
  pages: {
    signIn: "/login",
  },
});
