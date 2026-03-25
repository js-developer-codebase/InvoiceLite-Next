import { NextResponse } from "next/server";
import { clearAuthCookie } from "@/server/auth/cookies";

export const runtime = "nodejs";

export async function POST() {
  const res = NextResponse.json({ message: "Logged out" });
  clearAuthCookie(res);
  return res;
}

