// Creates the first administrator using a one-time deployment secret; never store the password in source control.
import "dotenv/config";
import bcrypt from "bcryptjs";
import { db } from "../db";

async function main() {
  const email = (process.env.INITIAL_ADMIN_EMAIL ?? "info@goti.site").trim().toLowerCase();
  const password = process.env.INITIAL_ADMIN_PASSWORD;
  if (!password || password.length < 16) throw new Error("Set INITIAL_ADMIN_PASSWORD to a strong, one-time secret of at least 16 characters.");
  if (email !== "info@goti.site") throw new Error("The initial administrator email must be info@goti.site.");
  const existing = await db.user.findUnique({ where: { email } });
  if (existing) {
    if (existing.role !== "ADMIN" && existing.role !== "SUPER_ADMIN") throw new Error("That email is already registered as a non-administrator; refusing to elevate it.");
    console.log("Administrator already exists. No password was changed.");
    return;
  }
  await db.user.create({ data: { name: "GOTI Administrator", email, role: "ADMIN", status: "ACTIVE", passwordHash: await bcrypt.hash(password, 12), mustChangePassword: true } });
  console.log("Initial administrator created. Sign in once and change the temporary password immediately.");
}

main().catch((error) => { console.error(error); process.exitCode = 1; }).finally(async () => { await db.$disconnect(); });
