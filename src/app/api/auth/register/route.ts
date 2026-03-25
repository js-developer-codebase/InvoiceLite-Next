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
    const body = (await request.json()) as { name?: string; email?: string; password?: string };
    const name = body.name?.trim();
    const email = body.email?.trim().toLowerCase();
    const password = body.password;

    if (!name || !email || !password) {
      return NextResponse.json({ message: "Missing required fields" }, { status: 400 });
    }

    const userExists = await User.findOne({ email });
    if (userExists) return NextResponse.json({ message: "User already exists" }, { status: 400 });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({ name, email, password: hashedPassword });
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
    return NextResponse.json({ message: err?.message || "Registration failed" }, { status: 500 });
  }
}

