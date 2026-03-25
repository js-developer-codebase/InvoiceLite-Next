import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifyToken } from "./jwt";
import { COOKIE_NAME } from "./cookies";

export async function requireSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) redirect("/login");

  try {
    const decoded = verifyToken(token!);
    return decoded.id;
  } catch {
    redirect("/login");
  }
}

