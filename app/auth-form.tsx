"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

type Role = "customer" | "driver" | "admin";

export function AuthForm({ mode, role, next }: { mode: "login" | "register"; role: Role; next?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const isRegister = mode === "register";
  const safeNext = next?.startsWith("/") && !next.startsWith("//") ? next : "";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const values = Object.fromEntries(new FormData(event.currentTarget).entries());
    try {
      const response = await fetch(`/api/auth/${isRegister ? "register" : "login"}`, {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...values, role }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "We couldn't complete that request.");
      router.replace(data.mustChangePassword ? "/change-password" : data.redirect ?? safeNext ?? (role === "driver" ? "/driver" : role === "admin" ? "/admin" : "/ride"));
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to connect. Please try again.");
    } finally { setBusy(false); }
  }

  const title = isRegister ? role === "driver" ? "Apply as a driver" : "Create your account" : role === "admin" ? "Administrator sign in" : "Welcome back";
  return <main className="grid min-h-dvh place-items-center bg-cream px-4 py-10">
    <section className="w-full max-w-md rounded-[2rem] bg-white p-6 shadow-xl shadow-brand-900/5 ring-1 ring-line sm:p-9">
      <Link href="/" className="text-2xl font-black tracking-[-.08em] text-brand-800">goti<span className="text-brand-500">.</span></Link>
      <p className="mt-8 text-sm font-semibold text-brand-600">{role === "driver" ? "DRIVER NETWORK" : role === "admin" ? "SECURE ACCESS" : "RIDE TOGETHER"}</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink">{title}</h1>
      {role === "driver" && isRegister && <p className="mt-2 text-sm leading-6 text-muted">Driver accounts stay inactive until an administrator reviews and approves the required application and documents.</p>}
      <form className="mt-7 space-y-4" onSubmit={submit}>
        {isRegister && <Field label="Full legal name" name="name" autoComplete="name" required minLength={2} />}
        {isRegister && <Field label="Phone number" name="phone" type="tel" autoComplete="tel" placeholder={role === "driver" ? "+966 5X XXX XXXX" : "+966…"} required />}
        <Field label="Email address" name="email" type="email" autoComplete="email" required />
        <Field label="Password" name="password" type="password" autoComplete={isRegister ? "new-password" : "current-password"} required minLength={isRegister ? 12 : 1} />
        {isRegister && <Field label="Confirm password" name="confirmPassword" type="password" autoComplete="new-password" required />}
        {error && <p role="alert" className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-800">{error}</p>}
        <button disabled={busy} className="flex min-h-12 w-full items-center justify-center rounded-xl bg-brand-700 px-5 font-semibold text-white transition hover:bg-brand-800 disabled:cursor-wait disabled:opacity-60">{busy ? "Please wait…" : isRegister ? "Create account" : "Log in"}</button>
      </form>
      {isRegister ? <p className="mt-6 text-center text-sm text-muted">Already have an account? <Link className="font-semibold text-brand-700 underline" href={`/login?role=${role}`}>Log in</Link></p> : <p className="mt-6 text-center text-sm text-muted">New to GOTI? <Link className="font-semibold text-brand-700 underline" href={`/register?role=${role === "admin" ? "customer" : role}`}>Create an account</Link></p>}
      <p className="mt-6 text-center text-xs text-muted">Need help? <a className="underline" href="mailto:Info@goti.site">Info@goti.site</a></p>
    </section>
  </main>;
}

function Field({ label, ...props }: { label: string; name: string; type?: string; autoComplete?: string; placeholder?: string; required?: boolean; minLength?: number }) {
  return <label className="block text-sm font-medium text-ink">{label}<input {...props} className="mt-1.5 min-h-12 w-full rounded-xl border border-line bg-cream/50 px-4 text-base outline-none transition placeholder:text-muted/60 focus:border-brand-500 focus:ring-2 focus:ring-brand-100" /></label>;
}
