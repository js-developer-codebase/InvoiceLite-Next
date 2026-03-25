import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { verifyToken } from "./jwt";
import { COOKIE_NAME } from "./cookies";

export async function requireAuth() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) {
    return {
      ok: false as const,
      response: NextResponse.json({ message: "Not authorized, no token" }, { status: 401 }),
    };
  }

  try {
    const decoded = verifyToken(token);
    return { ok: true as const, userId: decoded.id };
  } catch {
    return {
      ok: false as const,
      response: NextResponse.json({ message: "Not authorized, token failed" }, { status: 401 }),
    };
  }
}

