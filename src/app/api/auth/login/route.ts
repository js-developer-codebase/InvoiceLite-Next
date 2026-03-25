import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { connectDB } from "@/server/db";
import { User } from "@/server/models/User";
import { generateToken } from "@/server/auth/jwt";
import { setAuthCookie } from "@/server/auth/cookies";

export const runtime = "nodejs";

export async function POST(request: Request) {
  await connectDB();

  try {
    const body = (await request.json()) as { email?: string; password?: string };
    const email = body.email?.trim().toLowerCase();
    const password = body.password;

    if (!email || !password) {
      return NextResponse.json({ message: "Missing email or password" }, { status: 400 });
    }

    const user = await User.findOne({ email }).select("+password");
    if (!user) return NextResponse.json({ message: "Invalid email or password" }, { status: 401 });

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return NextResponse.json({ message: "Invalid email or password" }, { status: 401 });

    const token = generateToken(user._id.toString());
    const res = NextResponse.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      token,
    });

    setAuthCookie(res, token);
    return res;
  } catch (err: any) {
    return NextResponse.json({ message: err?.message || "Login failed" }, { status: 500 });
  }
}

