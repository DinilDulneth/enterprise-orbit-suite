import { createFileRoute, Link } from "@tanstack/react-router";
import type { CSSProperties } from "react";
import { modules, hueOf, type Module } from "@/data/modules";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Nexora Suite — Business Management Software" }, { name: "description", content: "20 connected business modules in one suite." }] }),
  component: Index,
});

function Card({ m, n }: { m: Module; n: number }) {
  const Icon = m.icon;
  const h = hueOf(m.slug);
  return (
    <Link style={{ "--primary": `oklch(0.58 0.2 ${h})` } as CSSProperties} to="/module/$slug" params={{ slug: m.slug }}
      className="group relative flex flex-col gap-4 overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-sm transition hover:-translate-y-1 hover:border-primary hover:shadow-[var(--shadow-glow)]">
      <span className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-primary/10 transition group-hover:scale-150" />
      <span className="absolute right-5 top-5 font-mono text-sm font-semibold text-primary">{String(n).padStart(2, "0")}</span>
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/15 text-primary transition group-hover:bg-primary group-hover:text-primary-foreground">
        <Icon className="h-6 w-6" />
      </div>
      <div>
        <h3 className="text-lg font-semibold text-card-foreground">{m.title}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{m.desc}</p>
      </div>
    </Link>
  );
}

function Section({ title, sub, list, offset }: { title: string; sub: string; list: Module[]; offset: number }) {
  return (
    <section className="mt-14 first:mt-0 rounded-3xl bg-card/60 p-6 backdrop-blur-sm">
      <h2 className="text-2xl font-bold text-foreground">{title}</h2>
      <p className="mt-1 text-muted-foreground">{sub}</p>
      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {list.map((m, i) => <Card key={m.slug} m={m} n={offset + i + 1} />)}
      </div>
    </section>
  );
}

function Index() {
  return (
    <main className="min-h-screen bg-background">
      <div className="px-6 pb-24 pt-14 text-primary-foreground md:px-12" style={{ background: "var(--gradient-hero)" }}>
        <div className="mx-auto max-w-7xl">
          <p className="font-mono text-sm uppercase tracking-[0.3em] opacity-80">Nexora Suite</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-bold leading-tight md:text-6xl">One suite to run your entire business.</h1>
          <p className="mt-4 max-w-2xl text-lg opacity-85">20 connected modules — sales, stock, people, finance, production and logistics.</p>
          <div className="mt-8 flex flex-wrap gap-3">{[["20", "Modules"], ["12", "Branches"], ["248", "Users"], ["99.9%", "Uptime"]].map(([v, l]) => (
            <div key={l} className="rounded-2xl bg-primary-foreground/12 px-5 py-3 backdrop-blur-sm"><p className="text-2xl font-bold">{v}</p><p className="text-xs opacity-80">{l}</p></div>
          ))}</div>
        </div>
      </div>
      <div className="mx-auto -mt-16 max-w-7xl px-6 pb-16 md:px-12">
        <Section title="Core Business Modules" sub="Sales, stock, people, money and customers." list={modules.filter((m) => m.group === 1)} offset={0} />
        <Section title="Manufacturing, Logistics & Operations" sub="Advanced modules for production, quality, fleet, distribution and project execution." list={modules.filter((m) => m.group === 2)} offset={10} />
      </div>
    </main>
  );
}
