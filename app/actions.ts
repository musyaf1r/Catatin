"use server";

import { redirect } from "next/navigation";
import { googleOAuthConfigured, signIn, signOut } from "@/auth";
import { hashPassword, verifyPassword } from "@/lib/crypto";
import { db } from "@/lib/db";
import { type Change, type DailyRecord, isValidChange } from "@/lib/record";
import { createSession, deleteSession, getUserId } from "@/lib/session";

export async function authenticate(_previous: string, form: FormData): Promise<string> {
  const field = (key: string) => String(form.get(key) ?? "").trim();
  const isRegister = field("mode") === "register";
  const email = field("email").toLowerCase();
  const password = String(form.get("password") ?? "");
  if (!email || !password) return "Isi email dan kata sandi untuk melanjutkan.";

  let userId: string;
  if (isRegister) {
    const name = field("name");
    const shopName = field("shopName");
    if (!name || !shopName) return "Isi nama dan nama usahamu.";
    if (!/^\S+@\S+\.\S+$/.test(email)) return "Format email belum benar.";
    if (password.length < 8) return "Kata sandi minimal 8 karakter.";
    if (await db.user.findUnique({ where: { email } })) return "Email sudah terdaftar. Silakan masuk.";
    const user = await db.user.create({ data: { email, name, shopName, passwordHash: hashPassword(password) } });
    userId = user.id;
  } else {
    const user = await db.user.findUnique({ where: { email } });
    if (!user || !user.passwordHash || !verifyPassword(password, user.passwordHash)) return "Email atau kata sandi salah.";
    userId = user.id;
  }

  await createSession(userId, form.get("remember") === "on");
  redirect("/catatan");
}

export async function signInWithGoogle() {
  if (!googleOAuthConfigured) {
    throw new Error("Login Google belum dikonfigurasi. Isi AUTH_SECRET, AUTH_GOOGLE_ID, dan AUTH_GOOGLE_SECRET.");
  }
  await signIn("google", { redirectTo: "/catatan" });
}

export async function logout() {
  await deleteSession();
  if (googleOAuthConfigured) {
    await signOut({ redirectTo: "/login" });
  }
  redirect("/login");
}

export async function saveRecord(date: string, change: Change): Promise<DailyRecord | null> {
  const userId = await getUserId();
  if (!userId || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !isValidChange(change)) return null;

  const update =
    change.type === "add"
      ? { income: { increment: change.income }, spending: { increment: change.spending } }
      : change.type === "close"
        ? { closed: true }
        : { income: 0, spending: 0, closed: false };
  const create =
    change.type === "add"
      ? { income: change.income, spending: change.spending }
      : { closed: change.type === "close" };

  const saved = await db.dailyRecord.upsert({
    where: { userId_date: { userId, date } },
    update,
    create: { userId, date, ...create },
  });
  return { income: Number(saved.income), spending: Number(saved.spending), closed: saved.closed };
}