import Link from "next/link";

const roles = [
  { title: "Ride as a customer", text: "Plan a trip across Saudi Arabia, choose a ride option, and manage your bookings.", href: "/register?role=customer", action: "Create customer account", tone: "bg-brand-700 text-white" },
  { title: "Drive with GOTI", text: "Apply to join the driver network. Ride acceptance stays locked until verification is approved.", href: "/register?role=driver", action: "Apply as a driver", tone: "bg-white text-ink ring-1 ring-line" },
];

export default function Home() {
  return (
    <main className="relative min-h-dvh overflow-hidden bg-cream px-5 py-6 sm:px-8">
      <div aria-hidden className="pointer-events-none absolute -right-32 -top-40 size-[30rem] rounded-full bg-brand-200/50 blur-3xl" />
      <header className="relative mx-auto flex max-w-6xl items-center justify-between">
        <Link href="/" className="text-2xl font-black tracking-[-0.08em] text-brand-800" aria-label="GOTI home">goti<span className="text-brand-500">.</span></Link>
        <Link href="/login" className="rounded-full px-4 py-2 text-sm font-semibold text-brand-800 transition hover:bg-brand-100">Log in</Link>
      </header>
      <section className="relative mx-auto grid min-h-[78dvh] max-w-6xl items-center gap-12 py-16 lg:grid-cols-[1.05fr_.95fr]">
        <div>
          <p className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-xs font-semibold tracking-wide text-brand-800 ring-1 ring-line"><span className="size-2 rounded-full bg-emerald-500" /> MADE FOR MOVING AROUND SAUDI ARABIA</p>
          <h1 className="max-w-2xl text-6xl font-semibold leading-[.98] tracking-[-.065em] text-ink sm:text-7xl">Good trips<br />start <span className="text-brand-600">together.</span></h1>
          <p className="mt-6 max-w-lg text-lg leading-8 text-muted">Ride together. Book a comfortable ride in Riyadh or travel between cities with GOTI.</p>
          <div className="mt-8 flex flex-wrap gap-3 text-sm text-brand-800">
            <span className="rounded-full bg-white px-4 py-2 ring-1 ring-line">Riyadh rides · 2h ahead</span>
            <span className="rounded-full bg-white px-4 py-2 ring-1 ring-line">City to city · 12h ahead</span>
            <span className="rounded-full bg-white px-4 py-2 ring-1 ring-line">Prices in SAR</span>
          </div>
        </div>
        <div className="grid gap-4">
          {roles.map((role, i) => <article key={role.title} className={`rounded-[2rem] p-7 shadow-sm transition hover:-translate-y-1 ${role.tone}`}>
            <div className={`mb-7 grid size-12 place-items-center rounded-2xl text-xl font-bold ${i === 0 ? "bg-white/15" : "bg-brand-50 text-brand-700"}`} aria-hidden>{i === 0 ? "↗" : "◉"}</div>
            <h2 className="text-2xl font-semibold tracking-tight">{role.title}</h2>
            <p className={`mt-2 max-w-sm leading-6 ${i === 0 ? "text-white/75" : "text-muted"}`}>{role.text}</p>
            <Link href={role.href} className={`mt-7 inline-flex min-h-12 items-center rounded-xl px-5 font-semibold ${i === 0 ? "bg-white text-brand-800 hover:bg-brand-50" : "bg-brand-700 text-white hover:bg-brand-800"}`}>{role.action} <span className="ml-3" aria-hidden>→</span></Link>
          </article>)}
        </div>
      </section>
      <footer className="relative mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 border-t border-line py-5 text-sm text-muted">
        <p>GOTI · Ride together.</p><p>Support Team · <a className="font-medium text-brand-700 underline" href="mailto:Info@goti.site">Info@goti.site</a></p>
        <Link href="/login?role=admin" className="text-xs text-muted/70 hover:text-brand-700" aria-label="Administrator sign in">Account access</Link>
      </footer>
    </main>
  );
}
