import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { parsePhoneNumberFromString } from "libphonenumber-js";
import { z } from "zod";
import { db } from "@/lib/db";
import { startSession } from "@/lib/auth";

export const runtime = "nodejs";

const inputSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().min(7).max(32),
  password: z.string().min(12).max(128).regex(/[a-z]/, "Use a lowercase letter.").regex(/[A-Z]/, "Use an uppercase letter.").regex(/[0-9]/, "Use a number."),
  confirmPassword: z.string(),
  role: z.enum(["customer", "driver"]),
}).refine((value) => value.password === value.confirmPassword, { path: ["confirmPassword"], message: "Passwords do not match." });

export async function POST(request: Request) {
  try {
    const payload = inputSchema.safeParse(await request.json());
    if (!payload.success) return NextResponse.json({ error: payload.error.issues[0]?.message ?? "Check the information and try again." }, { status: 400 });
    const input = payload.data;
    const parsedPhone = parsePhoneNumberFromString(input.phone, input.phone.startsWith("+") ? undefined : input.role === "driver" ? "SA" : undefined);
    if (!parsedPhone?.isValid()) return NextResponse.json({ error: "Enter a valid phone number with its country code." }, { status: 400 });
    if (input.role === "driver" && parsedPhone.country !== "SA") return NextResponse.json({ error: "Driver applications require a valid Saudi mobile number (+966)." }, { status: 400 });
    const email = input.email.toLowerCase();
    const phone = parsedPhone.number;
    const existing = await db.user.findFirst({ where: { OR: [{ email }, { phone }] }, select: { id: true } });
    if (existing) return NextResponse.json({ error: "An account with that email address or phone number already exists." }, { status: 409 });
    const passwordHash = await bcrypt.hash(input.password, 12);
    const role = input.role === "driver" ? "DRIVER" : "PASSENGER";
    const user = await db.$transaction(async (tx) => {
      const created = await tx.user.create({ data: { name: input.name, email, phone, passwordHash, role, country: parsedPhone.country === "SA" ? "SA" : null } });
      if (role === "DRIVER") await tx.driverProfile.create({ data: { userId: created.id, verification: "DRAFT", availability: "OFFLINE" } });
      return created;
    });
    await startSession({ id: user.id, role: user.role });
    return NextResponse.json({ ok: true, redirect: role === "DRIVER" ? "/driver/onboarding" : "/ride" }, { status: 201 });
  } catch (error) {
    // Unique indexes are the final defense against simultaneous duplicate registrations.
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") return NextResponse.json({ error: "An account with that email address or phone number already exists." }, { status: 409 });
    console.error("Registration failed", error);
    return NextResponse.json({ error: "Registration is temporarily unavailable. Please try again." }, { status: 500 });
  }
}
