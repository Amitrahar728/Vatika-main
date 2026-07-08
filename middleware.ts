import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Decodes a JWT token without verifying signature (lightweight verification on Edge)
function decodeJwt(token: string) {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const payload = JSON.parse(atob(parts[1].replace(/-/g, "+").replace(/_/g, "/")));
    return payload;
  } catch (e) {
    return null;
  }
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Protect /admin routes
  if (pathname.startsWith("/admin")) {
    const token = request.cookies.get("accessToken")?.value;
    if (!token) {
      return NextResponse.redirect(new URL("/login?redirect=" + pathname, request.url));
    }
    const decoded = decodeJwt(token);
    if (!decoded || decoded.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/login?unauthorized=true", request.url));
    }
  }

  // Protect /store routes (Nursery Owner)
  if (pathname.startsWith("/store") && !pathname.startsWith("/store-static")) {
    const token = request.cookies.get("accessToken")?.value;
    if (!token) {
      return NextResponse.redirect(new URL("/login?redirect=" + pathname, request.url));
    }
    const decoded = decodeJwt(token);
    if (!decoded || (decoded.role !== "OWNER" && decoded.role !== "ADMIN")) {
      return NextResponse.redirect(new URL("/login?unauthorized=true", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/store/:path*"],
};
