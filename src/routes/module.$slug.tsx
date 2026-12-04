import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, Plus } from "lucide-react";
import { getModule } from "@/data/modules";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/module/$slug")({
  loader: ({ params }) => {
    if (!getModule(params.slug)) throw notFound();
    return { slug: params.slug };
  },
  head: ({ loaderData }) => ({ meta: [{ title: `${loaderData ? getModule(loaderData.slug)?.title : "Module"} — Nexora Suite` }] }),
  component: ModulePage,
  errorComponent: () => <p className="p-10">Something went wrong.</p>,
  notFoundComponent: () => (
    <div className="p-10"><p>Module not found.</p><Link to="/" className="text-primary underline">Back to Home</Link></div>
  ),
});

const tone = (s: string) => {
  const v = s.toLowerCase();
  if (/(paid|active|completed|approved|received|delivered|pass|ok|open|ready|won|running|on track|arrived|on road)/.test(v)) return "bg-success/15 text-success";
  if (/(overdue|out|fail|delayed|expired|rejected|returned|at risk|failed)/.test(v)) return "bg-destructive/15 text-destructive";
  return "bg-primary/15 text-primary";
};

function ModulePage() {
  const { slug } = Route.useLoaderData();
  const m = getModule(slug)!;
  const Icon = m.icon;
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const last = m.columns.length - 1;

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="flex items-center gap-4 border-b border-border bg-card px-5 py-3">
        <Button asChild variant="ghost" size="sm"><Link to="/"><ArrowLeft className="h-4 w-4" /> Back to Home</Link></Button>
        <div className="h-6 w-px bg-border" />
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground"><Icon className="h-4 w-4" /></span>
          <h1 className="truncate font-semibold text-foreground">{m.title}</h1>
        </div>
      </header>
      <div className="flex flex-1">
        <aside className="hidden w-56 shrink-0 border-r border-border bg-sidebar p-3 md:block">
          {m.menu.map((item, i) => (
            <button key={item} onClick={() => setActive(i)}
              className={`mb-1 w-full rounded-lg px-3 py-2 text-left text-sm transition ${i === active ? "bg-primary text-primary-foreground" : "text-sidebar-foreground hover:bg-sidebar-accent"}`}>
              {item}
            </button>
          ))}
        </aside>
        <main className="min-w-0 flex-1 p-6">
          <div className="mb-6 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
            <div className="min-w-0">
              <h2 className="truncate text-2xl font-bold text-foreground">{m.menu[active]}</h2>
              <p className="text-sm text-muted-foreground">{m.desc}</p>
            </div>
            <Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> Add New</Button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {m.stats.map(([label, value, delta]) => (
              <div key={label} className="rounded-xl border border-border bg-card p-5">
                <p className="text-sm text-muted-foreground">{label}</p>
                <p className="mt-2 text-2xl font-bold text-card-foreground">{value}</p>
                <p className="mt-1 font-mono text-xs text-primary">{delta}</p>
              </div>
            ))}
          </div>
          <div className="mt-6 overflow-x-auto rounded-xl border border-border bg-card">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-border text-left text-muted-foreground">
                {m.columns.map((c) => <th key={c} className="px-4 py-3 font-medium">{c}</th>)}
              </tr></thead>
              <tbody>
                {m.rows.map((r) => (
                  <tr key={r[0]} className="border-b border-border last:border-0 hover:bg-muted/40">
                    {r.map((cell, i) => (
                      <td key={i} className="px-4 py-3 text-card-foreground">
                        {i === last && m.columns[last] !== "Credit" && m.columns[last] !== "Date"
                          ? <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${tone(cell)}`}>{cell}</span>
                          : cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </main>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add New — {m.title}</DialogTitle></DialogHeader>
          <div className="grid gap-3">
            {m.columns.slice(0, 3).map((c) => <Input key={c} placeholder={c} />)}
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={() => setOpen(false)}>Save</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
