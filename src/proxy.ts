import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/auth";

/**
 * Next.js 16 uses `proxy.ts` instead of the deprecated `middleware.ts`.
 * This only checks for the *presence* of the session cookie and redirects
 * accordingly. The session itself is always validated against the database
 * inside Server Actions and pages — never trust the cookie alone.
 */
export function proxy(request: NextRequest) {
  const hasSession = request.cookies.has(SESSION_COOKIE);
  const { pathname } = request.nextUrl;

  const isAuthPage = pathname === "/login" || pathname === "/register";
  const isProtected = pathname.startsWith("/boards");

  if (isProtected && !hasSession) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  if (isAuthPage && hasSession) {
    return NextResponse.redirect(new URL("/boards", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/boards/:path*", "/login", "/register"],
};
