import { auth } from "@/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const { nextUrl } = req;
  const session = req.auth;
  const isLoggedIn = !!session;

  // Always allow static assets and auth API
  if (
    nextUrl.pathname.startsWith("/api/auth") ||
    nextUrl.pathname.startsWith("/_next") ||
    nextUrl.pathname === "/favicon.ico"
  ) {
    return NextResponse.next();
  }

  // Login page: redirect logged-in users to board
  if (nextUrl.pathname === "/login") {
    if (isLoggedIn) return NextResponse.redirect(new URL("/board", req.url));
    return NextResponse.next();
  }

  // All other routes require login
  if (!isLoggedIn) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  const role: string = session.user.role ?? "PENDING";

  // Pending/revoked users can only see /restricted
  if (role === "PENDING" || role === "REVOKED") {
    if (nextUrl.pathname !== "/restricted") {
      return NextResponse.redirect(new URL("/restricted", req.url));
    }
    return NextResponse.next();
  }

  // Approved/trusted users should not see /restricted
  if (nextUrl.pathname === "/restricted") {
    return NextResponse.redirect(new URL("/board", req.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
