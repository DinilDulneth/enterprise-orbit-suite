import { createFileRoute, Link } from "@tanstack/react-router";
import { modules, type Module } from "@/data/modules";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Nexora Suite — Business Management Software" }, { name: "description", content: "20 connected business modules in one suite." }] }),
  component: Index,
});

function Card({ m, n }: { m: Module; n: number }) {
  const Icon = m.icon;
  return (
    <Link to="/module/$slug" params={{ slug: m.slug }}
      className="group relative flex flex-col gap-4 rounded-2xl border border-border bg-card p-6 transition hover:-translate-y-1 hover:border-primary hover:shadow-[var(--shadow-glow)]">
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
    <section className="mt-14">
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
    <main className="min-h-screen bg-background px-6 py-14 md:px-12">
      <div className="mx-auto max-w-7xl">
        <p className="font-mono text-sm uppercase tracking-[0.3em] text-primary">Nexora Suite</p>
        <h1 className="mt-3 max-w-3xl text-4xl font-bold leading-tight text-foreground md:text-5xl">One suite to run your entire business.</h1>
        <p className="mt-4 max-w-2xl text-lg text-muted-foreground">Choose a module to open its workspace.</p>
        <Section title="Core Business Modules" sub="Sales, stock, people, money and customers." list={modules.filter((m) => m.group === 1)} offset={0} />
        <Section title="Manufacturing, Logistics & Operations" sub="Advanced modules for production, quality, fleet, distribution and project execution." list={modules.filter((m) => m.group === 2)} offset={10} />
      </div>
    </main>
  );
}
