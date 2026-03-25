import { sign, verify } from "jsonwebtoken";

export function generateToken(id: string) {
  const secret = process.env.JWT_SECRET;
  const expire = process.env.JWT_EXPIRE;
  if (!secret) throw new Error("Missing JWT_SECRET");
  if (!expire) throw new Error("Missing JWT_EXPIRE");

  return sign({ id }, secret, { expiresIn: expire } as any);
}

export function verifyToken(token: string): { id: string } {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("Missing JWT_SECRET");

  const decoded = verify(token, secret) as { id: string };
  return { id: decoded.id };
}

