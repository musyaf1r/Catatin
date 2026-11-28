import { cookies } from "next/headers";
import { auth, googleOAuthConfigured } from "@/auth";
import { createToken, readToken } from "./crypto";

const COOKIE = "catatain_session";
const DAY = 86_400;

function secret() {
  const value = process.env.SESSION_SECRET;
  if (!value || value.length < 32) throw new Error("SESSION_SECRET wajib diisi minimal 32 karakter di file .env");
  return value;
}

export async function createSession(userId: string, remember: boolean) {
  const maxAge = remember ? 30 * DAY : DAY;
  (await cookies()).set(COOKIE, createToken(userId, Date.now() + maxAge * 1000, secret()), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    // Tanpa "Ingat saya", cookie hilang saat browser ditutup.
    ...(remember ? { maxAge } : {}),
  });
}

export async function getUserId() {
  if (googleOAuthConfigured) {
    const session = await auth();
    if (session?.user.id) return session.user.id;
  }

  const token = (await cookies()).get(COOKIE)?.value;
  return token ? readToken(token, secret()) : null;
}

export async function deleteSession() {
  (await cookies()).delete(COOKIE);
}