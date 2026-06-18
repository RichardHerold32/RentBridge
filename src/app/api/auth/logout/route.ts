import { NextResponse } from "next/server";
import { getAuthCookieOptions } from "@/lib/auth";

export async function POST() {
  const response = NextResponse.json({ message: "Logged out" }, { status: 200 });
  response.cookies.set("token", "", {
    ...getAuthCookieOptions(),
    maxAge: 0,
  });
  return response;
}
