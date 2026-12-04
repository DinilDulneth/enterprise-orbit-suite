// Deterministic pseudo-random data so SSR and browser render the same numbers.
export function seeded(seed: string) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export function buildSeries(slug: string) {
  const r = seeded(slug);
  let base = 40 + r() * 40;
  const trend = MONTHS.map((month) => {
    base = Math.max(20, base + (r() - 0.35) * 18);
    return { month, current: Math.round(base), previous: Math.round(base * (0.7 + r() * 0.3)) };
  });
  const weekly = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => ({ day, a: Math.round(20 + r() * 80), b: Math.round(10 + r() * 50) }));
  const sparks = [0, 1, 2, 3].map(() => Array.from({ length: 10 }, (_, i) => ({ i, v: Math.round(10 + r() * 40) })));
  const progress = Array.from({ length: 4 }, () => Math.round(35 + r() * 60));
  const points = Array.from({ length: 9 }, (_, i) => ({ x: 15 + r() * 70, y: 12 + r() * 76, id: i }));
  return { trend, weekly, sparks, progress, points };
}
