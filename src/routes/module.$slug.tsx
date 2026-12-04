import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState, type CSSProperties } from "react";
import { ArrowLeft, Plus, Search, Bell, Download, TrendingUp, TrendingDown, CheckCircle2, Clock, AlertTriangle, MapPin, ChevronRight } from "lucide-react";
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, RadialBarChart, RadialBar } from "recharts";
import { getModule, hueOf, MAP_MODULES } from "@/data/modules";
import { buildSeries } from "@/data/series";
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
  return "bg-primary/12 text-primary";
};

const C = ["var(--primary)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];
const tip = { contentStyle: { borderRadius: 12, border: "1px solid var(--border)", background: "var(--card)", fontSize: 12 } };

function Panel({ title, sub, children, className = "" }: { title: string; sub?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`rounded-2xl border border-border bg-card p-5 shadow-sm ${className}`}>
      <div className="mb-4 flex items-start justify-between gap-2">
        <div className="min-w-0"><h3 className="truncate font-semibold text-card-foreground">{title}</h3>{sub && <p className="text-xs text-muted-foreground">{sub}</p>}</div>
        <span className="rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">2026</span>
      </div>
      {children}
    </div>
  );
}

function MapPanel({ points, labels }: { points: { x: number; y: number; id: number }[]; labels: string[] }) {
  const hub = points[0] ?? { x: 50, y: 50, id: 0 };
  return (
    <div className="relative h-72 overflow-hidden rounded-xl bg-[oklch(0.96_0.02_230)]">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        <defs><pattern id="g" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M6 0H0V6" fill="none" stroke="oklch(0.88 0.03 230)" strokeWidth="0.2" /></pattern></defs>
        <rect width="100" height="100" fill="url(#g)" />
        <path d="M30 5 C 55 8, 72 22, 78 45 S 70 88, 50 95 S 18 80, 20 55 S 15 15, 30 5Z" fill="oklch(0.93 0.04 150)" stroke="oklch(0.8 0.06 150)" strokeWidth="0.4" />
        <path d="M10 70 Q 40 60 60 75 T 95 65" fill="none" stroke="oklch(0.85 0.03 260)" strokeWidth="1.2" />
        <path d="M45 0 Q 50 40 40 100" fill="none" stroke="oklch(0.85 0.03 260)" strokeWidth="0.9" />
        {points.slice(1).map((p) => (
          <line key={p.id} x1={hub.x} y1={hub.y} x2={p.x} y2={p.y} stroke="var(--primary)" strokeWidth="0.35" strokeDasharray="1.2 1" opacity="0.7" />
        ))}
      </svg>
      {points.map((p, i) => (
        <div key={p.id} className="group absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${p.x}%`, top: `${p.y}%` }}>
          <span className={`absolute inset-0 animate-ping rounded-full bg-primary/40 ${i === 0 ? "" : "hidden"}`} />
          <span className={`relative block rounded-full border-2 border-card shadow ${i === 0 ? "h-4 w-4 bg-accent" : "h-3 w-3 bg-primary"}`} />
          <span className="pointer-events-none absolute left-4 top-[-6px] whitespace-nowrap rounded-md bg-card px-1.5 py-0.5 text-[10px] font-medium text-card-foreground shadow">
            {labels[i % labels.length]}
          </span>
        </div>
      ))}
      <div className="absolute bottom-3 left-3 flex gap-3 rounded-lg bg-card/90 px-3 py-2 text-xs text-card-foreground shadow backdrop-blur-sm">
        <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-accent" /> Hub</span>
        <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-primary" /> Active</span>
      </div>
    </div>
  );
}

function FlowDiagram({ steps }: { steps: string[] }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {steps.map((s, i) => (
        <div key={s} className="flex items-center gap-2">
          <div className={`rounded-xl border px-4 py-3 text-sm font-medium ${i < 2 ? "border-primary bg-primary text-primary-foreground" : i === 2 ? "border-primary bg-primary/10 text-primary" : "border-border bg-muted text-muted-foreground"}`}>
            <span className="mr-1.5 font-mono text-xs opacity-70">{i + 1}</span>{s}
          </div>
          {i < steps.length - 1 && <ChevronRight className="h-4 w-4 text-muted-foreground" />}
        </div>
      ))}
    </div>
  );
}

function ModulePage() {
  const { slug } = Route.useLoaderData();
  const m = getModule(slug)!;
  const Icon = m.icon;
  const hue = hueOf(slug);
  const d = buildSeries(slug);
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const last = m.columns.length - 1;
  const hasMap = MAP_MODULES.includes(slug);
  const pie = m.rows.slice(0, 5).map((r, i) => ({ name: r[1] ?? "", value: d.progress[i % 4] ?? 50 }));
  const radial = [{ name: "Goal", value: d.progress[0] ?? 70, fill: "var(--primary)" }];
  const style = { "--primary": `oklch(0.58 0.2 ${hue})`, "--ring": `oklch(0.58 0.2 ${hue})`, "--chart-2": `oklch(0.72 0.14 ${(hue + 60) % 360})` } as CSSProperties;

  return (
    <div className="flex min-h-screen bg-background" style={style}>
      <aside className="hidden w-64 shrink-0 flex-col bg-sidebar p-4 text-sidebar-foreground lg:flex">
        <div className="mb-8 flex items-center gap-3 px-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-[var(--shadow-glow)]"><Icon className="h-5 w-5" /></span>
          <div className="min-w-0"><p className="truncate font-semibold text-sidebar-accent-foreground">{m.title}</p><p className="text-xs opacity-60">Nexora Suite</p></div>
        </div>
        <p className="mb-2 px-3 text-[10px] uppercase tracking-widest opacity-50">Menu</p>
        {m.menu.map((item, i) => (
          <button key={item} onClick={() => setActive(i)}
            className={`mb-1 flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm transition ${i === active ? "bg-primary text-primary-foreground shadow-[var(--shadow-glow)]" : "hover:bg-sidebar-accent"}`}>
            {item}{i === active && <ChevronRight className="h-4 w-4" />}
          </button>
        ))}
        <div className="mt-auto rounded-2xl bg-sidebar-accent p-4 text-xs">
          <p className="font-semibold text-sidebar-accent-foreground">System health</p>
          <div className="mt-2 h-2 rounded-full bg-sidebar"><div className="h-2 rounded-full bg-primary" style={{ width: "92%" }} /></div>
          <p className="mt-2 opacity-70">All services operational</p>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-10 flex items-center gap-3 border-b border-border bg-card/80 px-5 py-3 backdrop-blur-sm">
          <Button asChild variant="outline" size="sm"><Link to="/"><ArrowLeft className="h-4 w-4" /> Back to Home</Link></Button>
          <div className="flex min-w-0 items-center gap-2 lg:hidden"><Icon className="h-5 w-5 shrink-0 text-primary" /><span className="truncate font-semibold">{m.title}</span></div>
          <div className="ml-auto hidden items-center gap-2 rounded-xl bg-muted px-3 py-2 text-sm text-muted-foreground md:flex"><Search className="h-4 w-4" /> Search {m.title.toLowerCase()}…</div>
          <button className="relative rounded-xl bg-muted p-2 text-muted-foreground" aria-label="Notifications"><Bell className="h-4 w-4" /><span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-destructive" /></button>
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">DD</span>
        </header>

        <main className="space-y-6 p-5 md:p-7">
          <section className="relative overflow-hidden rounded-3xl p-7 text-primary-foreground" style={{ background: `linear-gradient(120deg, oklch(0.35 0.14 ${hue}), oklch(0.55 0.2 ${hue}) 60%, oklch(0.72 0.15 ${(hue + 50) % 360}))` }}>
            <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-primary-foreground/10" />
            <div className="absolute -bottom-16 right-32 h-40 w-40 rounded-full bg-primary-foreground/10" />
            <div className="relative grid gap-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
              <div className="min-w-0">
                <p className="text-sm opacity-80">{m.title} · {m.menu[active]}</p>
                <h1 className="mt-1 text-3xl font-bold">Good evening, Dinil 👋</h1>
                <p className="mt-1 max-w-xl opacity-85">{m.desc} — here's what's happening today.</p>
              </div>
              <div className="flex gap-2">
                <Button variant="secondary" className="bg-primary-foreground/15 text-primary-foreground hover:bg-primary-foreground/25"><Download className="h-4 w-4" /> Export</Button>
                <Button onClick={() => setOpen(true)} className="bg-primary-foreground text-foreground hover:bg-primary-foreground/90"><Plus className="h-4 w-4" /> Add New</Button>
              </div>
            </div>
          </section>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {m.stats.map(([label, value, delta], i) => {
              const down = delta.startsWith("-");
              return (
                <div key={label} className="rounded-2xl border border-border bg-card p-5 shadow-sm">
                  <div className="flex items-center justify-between"><p className="text-sm text-muted-foreground">{label}</p>
                    <span className={`flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${down ? "bg-destructive/10 text-destructive" : "bg-success/15 text-success"}`}>{down ? <TrendingDown className="h-3 w-3" /> : <TrendingUp className="h-3 w-3" />}{delta}</span></div>
                  <p className="mt-2 text-2xl font-bold text-card-foreground">{value}</p>
                  <div className="mt-2 h-10"><ResponsiveContainer><LineChart data={d.sparks[i] ?? []}><Line type="monotone" dataKey="v" stroke={C[i]} strokeWidth={2} dot={false} /></LineChart></ResponsiveContainer></div>
                </div>
              );
            })}
          </div>

          <div className="grid gap-6 xl:grid-cols-3">
            <Panel title="Performance Trend" sub="This year vs last year" className="xl:col-span-2">
              <div className="h-72"><ResponsiveContainer>
                <AreaChart data={d.trend}>
                  <defs><linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--primary)" stopOpacity={0.45} /><stop offset="100%" stopColor="var(--primary)" stopOpacity={0} /></linearGradient></defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} />
                  <Tooltip {...tip} />
                  <Area type="monotone" dataKey="previous" stroke="var(--chart-2)" fill="transparent" strokeDasharray="5 4" strokeWidth={2} />
                  <Area type="monotone" dataKey="current" stroke="var(--primary)" fill="url(#ga)" strokeWidth={3} />
                </AreaChart>
              </ResponsiveContainer></div>
            </Panel>
            <Panel title="Distribution" sub="Share by top records">
              <div className="h-52"><ResponsiveContainer><PieChart>
                <Pie data={pie} dataKey="value" innerRadius={55} outerRadius={85} paddingAngle={3}>{pie.map((_, i) => <Cell key={i} fill={C[i % 5]} />)}</Pie><Tooltip {...tip} />
              </PieChart></ResponsiveContainer></div>
              <div className="mt-2 space-y-1.5">{pie.map((p, i) => (
                <div key={p.name} className="flex items-center justify-between text-sm"><span className="flex min-w-0 items-center gap-2"><span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: C[i % 5] }} /><span className="truncate">{p.name}</span></span><span className="font-mono text-muted-foreground">{p.value}%</span></div>
              ))}</div>
            </Panel>
          </div>

          <div className="grid gap-6 xl:grid-cols-3">
            <Panel title={hasMap ? "Live Network Map" : "Process Workflow"} sub={hasMap ? "Locations and active routes" : "Current pipeline stage"} className="xl:col-span-2">
              {hasMap ? <MapPanel points={d.points} labels={["Colombo", "Kandy", "Galle", "Jaffna", "Matara", "Negombo", "Kurunegala", "Batticaloa", "Anuradhapura"]} /> : (
                <div className="space-y-6">
                  <FlowDiagram steps={[m.menu[0] ?? "Create", "Review", "Approve", "Process", "Complete"]} />
                  <div className="h-48"><ResponsiveContainer><BarChart data={d.weekly}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                    <XAxis dataKey="day" tick={{ fontSize: 12, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} />
                    <Tooltip {...tip} /><Bar dataKey="a" fill="var(--primary)" radius={[6, 6, 0, 0]} /><Bar dataKey="b" fill="var(--chart-2)" radius={[6, 6, 0, 0]} />
                  </BarChart></ResponsiveContainer></div>
                </div>
              )}
            </Panel>
            <Panel title="Monthly Goal" sub="Target completion">
              <div className="relative h-44"><ResponsiveContainer><RadialBarChart innerRadius="72%" outerRadius="100%" data={radial} startAngle={90} endAngle={-270}>
                <RadialBar dataKey="value" cornerRadius={20} background={{ fill: "var(--muted)" }} />
              </RadialBarChart></ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center"><span className="text-3xl font-bold">{radial[0]?.value}%</span><span className="text-xs text-muted-foreground">achieved</span></div>
              </div>
              <div className="mt-4 space-y-3">{m.menu.slice(0, 4).map((x, i) => (
                <div key={x}><div className="mb-1 flex justify-between text-xs"><span>{x}</span><span className="font-mono">{d.progress[i]}%</span></div>
                  <div className="h-2 rounded-full bg-muted"><div className="h-2 rounded-full" style={{ width: `${d.progress[i]}%`, background: C[i] }} /></div></div>
              ))}</div>
            </Panel>
          </div>

          <div className="grid gap-6 xl:grid-cols-3">
            <Panel title="Recent Records" sub={`${m.rows.length} items`} className="xl:col-span-2">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="text-left text-xs uppercase tracking-wide text-muted-foreground">{m.columns.map((c) => <th key={c} className="px-3 pb-3 font-medium">{c}</th>)}</tr></thead>
                  <tbody>{m.rows.map((r) => (
                    <tr key={r[0]} className="border-t border-border hover:bg-muted/50">
                      {r.map((cell, i) => (
                        <td key={i} className={`px-3 py-3 ${i === 0 ? "font-medium" : ""}`}>
                          {i === last && m.columns[last] !== "Credit" && m.columns[last] !== "Date"
                            ? <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${tone(cell)}`}>{cell}</span> : cell}
                        </td>
                      ))}
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            </Panel>
            <Panel title="Activity" sub="Latest updates">
              <ol className="relative space-y-5 border-l-2 border-border pl-5">
                {m.rows.slice(0, 5).map((r, i) => {
                  const I = [CheckCircle2, Clock, AlertTriangle, MapPin, CheckCircle2][i] ?? Clock;
                  return (
                    <li key={r[0]} className="relative">
                      <span className="absolute -left-[31px] flex h-5 w-5 items-center justify-center rounded-full bg-card text-primary"><I className="h-4 w-4" /></span>
                      <p className="text-sm font-medium">{r[0]} · {r[1]}</p>
                      <p className="text-xs text-muted-foreground">Status changed to {r[r.length - 1]} · {i + 1}h ago</p>
                    </li>
                  );
                })}
              </ol>
            </Panel>
          </div>
        </main>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent style={style}>
          <DialogHeader><DialogTitle>Add New — {m.title}</DialogTitle></DialogHeader>
          <div className="grid gap-3">{m.columns.slice(0, 4).map((c) => <Input key={c} placeholder={c} />)}</div>
          <DialogFooter><Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={() => setOpen(false)}>Save</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
