import NextAuth from "next-auth";
import { authConfig } from "@/auth.config";
import { NextResponse } from "next/server";

// Use edge-safe config — no Prisma, reads role from JWT
const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const { nextUrl } = req;
  const session = req.auth;
  const isLoggedIn = !!session;

  if (nextUrl.pathname.startsWith("/api/auth")) return NextResponse.next();

  if (nextUrl.pathname === "/login") {
    if (isLoggedIn) return NextResponse.redirect(new URL("/board", req.url));
    return NextResponse.next();
  }

  if (!isLoggedIn) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  const role: string = session.user.role ?? "PENDING";

  if (role === "PENDING" || role === "REVOKED") {
    if (nextUrl.pathname !== "/restricted") {
      return NextResponse.redirect(new URL("/restricted", req.url));
    }
    return NextResponse.next();
  }

  if (nextUrl.pathname === "/restricted") {
    return NextResponse.redirect(new URL("/board", req.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
