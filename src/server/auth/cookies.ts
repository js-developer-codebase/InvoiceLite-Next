import { NextResponse } from "next/server";

const COOKIE_NAME = process.env.COOKIE_NAME || "token";

function parseExpireToSeconds(input: string | undefined) {
  // Expected values like "30d", "15h", "45m", "120s"
  if (!input) return 30 * 24 * 60 * 60; // default 30d
  const m = input.trim().match(/^(\d+)\s*([smhd])$/i);
  if (!m) return 30 * 24 * 60 * 60;
  const amount = Number(m[1]);
  const unit = m[2].toLowerCase();
  const multipliers: Record<string, number> = {
    s: 1,
    m: 60,
    h: 60 * 60,
    d: 60 * 60 * 24,
  };
  return amount * (multipliers[unit] ?? 30 * 24 * 60 * 60);
}

export function setAuthCookie(res: NextResponse, token: string) {
  const maxAge = parseExpireToSeconds(process.env.JWT_EXPIRE);

  res.cookies.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge,
  });
}

export function clearAuthCookie(res: NextResponse) {
  res.cookies.set(COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export { COOKIE_NAME };

