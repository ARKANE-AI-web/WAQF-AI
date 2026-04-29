import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

const adminOnlyPaths = ["/dashboard/users"];

export async function middleware(request: NextRequest) {
  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });
  const { pathname } = request.nextUrl;

  if (!token?.id) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (adminOnlyPaths.some((path) => pathname.startsWith(path))) {
    if (token.role !== "SUPER_ADMIN") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/waqfs/:path*",
    "/reports/:path*",
    "/ai-suggestion/:path*",
    "/distributions/:path*",
    "/audit-logs/:path*",
    "/subscription-codes/:path*",
    "/profile",
    "/settings",
  ],
};
