import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { db } from "@/lib/db";
import { startSession } from "@/lib/auth";

export const runtime = "nodejs";
const schema = z.object({ email: z.string().trim().email().max(254), password: z.string().min(1).max(128), role: z.enum(["customer", "driver", "admin"]).optional() });
const WINDOW_MS = 15 * 60_000;
const MAX_ATTEMPTS = 8;

export async function POST(request: Request) {
  try {
    const input = schema.safeParse(await request.json());
    if (!input.success) return NextResponse.json({ error: "Enter a valid email address and password." }, { status: 400 });
    const email = input.data.email.toLowerCase();
    const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
    const keys = [`email:${email}`, `ip:${forwarded}`];
    const now = new Date();
    const attempts = await db.loginAttempt.findMany({ where: { key: { in: keys } } });
    if (attempts.some((item) => item.lockedUntil && item.lockedUntil > now)) return NextResponse.json({ error: "Too many attempts. Please wait 15 minutes and try again." }, { status: 429 });

    const user = await db.user.findUnique({ where: { email } });
    const matches = Boolean(user?.passwordHash && await bcrypt.compare(input.data.password, user.passwordHash));
    const roleMatches = input.data.role === "admin" ? user?.role === "ADMIN" || user?.role === "SUPER_ADMIN" : input.data.role === "driver" ? user?.role === "DRIVER" : input.data.role === "customer" ? user?.role === "PASSENGER" : Boolean(user);
    if (!user || !matches || !roleMatches || user.status !== "ACTIVE") {
      for (const key of keys) {
        const existing = attempts.find((item) => item.key === key);
        const count = existing && existing.firstAt.getTime() > now.getTime() - WINDOW_MS ? existing.count + 1 : 1;
        await db.loginAttempt.upsert({ where: { key }, create: { key, count, firstAt: now, lockedUntil: count >= MAX_ATTEMPTS ? new Date(now.getTime() + WINDOW_MS) : null }, update: { count, firstAt: existing && existing.firstAt.getTime() > now.getTime() - WINDOW_MS ? existing.firstAt : now, lockedUntil: count >= MAX_ATTEMPTS ? new Date(now.getTime() + WINDOW_MS) : null } });
      }
      return NextResponse.json({ error: "The email, password, or account type is incorrect." }, { status: 401 });
    }
    await db.loginAttempt.deleteMany({ where: { key: { in: keys } } });
    await startSession({ id: user.id, role: user.role });
    return NextResponse.json({ ok: true, mustChangePassword: user.mustChangePassword, redirect: user.role === "DRIVER" ? "/driver" : user.role === "ADMIN" || user.role === "SUPER_ADMIN" ? "/admin" : "/ride" });
  } catch (error) {
    console.error("Login failed", error);
    return NextResponse.json({ error: "Sign in is temporarily unavailable. Please try again." }, { status: 500 });
  }
}
