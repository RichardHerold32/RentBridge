import { NextRequest, NextResponse } from "next/server";

function parseJwtPayload(token: string) {
  try {
    const base64Url = token.split(".")[1];
    if (!base64Url) return null;
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get("token")?.value;
  const payload = token ? parseJwtPayload(token) : null;
  const isAuthValid = Boolean(payload && payload.userId && payload.role);

  const isProtected = pathname.startsWith("/dashboard");
  const isAuthRoute = pathname === "/login" || pathname === "/signup";

  // 1. Unauthenticated trying to access protected route
  if (isProtected && !isAuthValid) {
    const response = NextResponse.redirect(new URL("/login", req.url));
    if (token) {
      response.cookies.delete("token");
    }
    return response;
  }

  // 2. Authenticated user visiting /login or /signup or /dashboard root
  if (isAuthValid) {
    const targetDashboard =
      payload.role === "TENANT" ? "/dashboard/tenant" : "/dashboard/owner";

    if (isAuthRoute || pathname === "/dashboard") {
      return NextResponse.redirect(new URL(targetDashboard, req.url));
    }

    // Role-specific boundary enforcement
    if (pathname.startsWith("/dashboard/owner") && payload.role !== "OWNER") {
      return NextResponse.redirect(new URL("/dashboard/tenant", req.url));
    }

    if (pathname.startsWith("/dashboard/tenant") && payload.role !== "TENANT") {
      return NextResponse.redirect(new URL("/dashboard/owner", req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/login", "/signup"],
};

