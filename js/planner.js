// Bir Ben · Günlük planlayıcı
// Sıra: (önem + son tarih yakınlığı) ÷ efor  (WSJF fikri; Kairos ve Taskwarrior'dan esinlenildi)
// Yerleşim: sabit olaylar (ders, saatli görev) arasındaki boşluklara, zor işler enerji zirvesine.
export const DIFF_MIN = { 1: 20, 2: 45, 3: 90 };
export const estMin = (t) => +t.min || DIFF_MIN[t.diff] || 45;
const HORIZON = 14, PEAK = 8, BUFFER = 5;
const parse = (k) => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d); };
const days = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
export const toMin = (s) => { if (!s) return null; const [h, m] = s.split(":").map(Number); return h * 60 + (m || 0); };
export const fmt = (m) => { m = ((Math.round(m) % 1440) + 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`; };
const dur = (m) => (m >= 60 ? `${Math.floor(m / 60)} sa${m % 60 ? " " + (m % 60) + " dk" : ""}` : `${m} dk`);

// dl: { date, label } | null   ·   kind: "once" | "recurring" | "range" | "workout"
export function scoreItem(it, today) {
  const t = it.t, reasons = [];
  const m = estMin(t);
  let value = t.imp ? 3 : 1;
  if (t.imp) reasons.push({ ic: "⭐", txt: "Önemli olarak işaretledin" });
  if (it.goalTitle) { value += 1; reasons.push({ ic: "🎯", txt: `Hedefine hizmet ediyor: ${it.goalTitle}` }); }
  let crit = 0, overdue = false;
  if (it.dl) {
    const d = days(today, it.dl.date);
    if (d < 0 || t.overdue) { overdue = true; crit = PEAK; reasons.unshift({ ic: "⏰", txt: `${Math.max(1, -d)} gün gecikti` }); }
    else if (d <= HORIZON) { crit = (PEAK * (HORIZON - d)) / HORIZON; if (it.kind !== "recurring") reasons.push({ ic: "📅", txt: d === 0 ? `Son günü bugün${it.dl.label ? ` (${it.dl.label})` : ""}` : `${it.dl.label || "Son tarih"}: ${d} gün sonra` }); }
  }
  if (it.kind === "recurring") { crit = Math.max(crit, 2); reasons.push({ ic: "🔁", txt: "Bugünlük tekrar eden iş" }); }
  const effort = Math.min(6, Math.max(1, m / 30));
  if (m <= 20) reasons.push({ ic: "⚡", txt: `Kısa iş (${dur(m)}): hızlıca bitir, ivme kazan` });
  if (m >= 90) reasons.push({ ic: "🧱", txt: `Uzun iş (${dur(m)}): enerjinin yüksek olduğu saate kondu` });
  if (it.note) reasons.push({ ic: it.note.ic, txt: it.note.txt });
  if (it.boost) { value += it.boost.v; reasons.unshift({ ic: it.boost.ic, txt: it.boost.txt }); }
  let score = (value + crit) / effort;
  if (it.mult) { score *= it.mult.v; reasons.push({ ic: it.mult.ic, txt: it.mult.txt }); }
  return { ...it, min: m, score, overdue, reasons, heavy: m >= 60 || t.diff === 3 };
}
export function order(items, today) {
  return items.map((it) => scoreItem(it, today)).sort((a, b) => (b.overdue - a.overdue) || (b.score - a.score) || (a.min - b.min));
}
// busy: [{s,e,label,kind}] dakika · pinned: saatli görevler · window: [from,to] · peak: [a,b]
export function buildDay(sorted, { busy = [], from, to, peak = null }) {
  const blocks = [];
  const obstacles = busy.map((b) => ({ s: b.s, e: b.e + BUFFER })).filter((b) => b.e > from && b.s < to);
  const pinned = sorted.filter((x) => x.t.time && toMin(x.t.time) !== null);
  for (const x of pinned) { const s = toMin(x.t.time); blocks.push({ s, e: s + x.min, it: x, pinned: true }); if (s + x.min > from) obstacles.push({ s, e: s + x.min }); }
  const free = () => {
    const obs = [...obstacles].sort((a, b) => a.s - b.s);
    const gaps = []; let cur = from;
    for (const o of obs) { if (o.s > cur) gaps.push({ s: cur, e: Math.min(o.s, to) }); cur = Math.max(cur, o.e); if (cur >= to) break; }
    if (cur < to) gaps.push({ s: cur, e: to });
    return gaps.filter((g) => g.e - g.s >= 10);
  };
  const unplaced = [];
  for (const x of sorted) {
    if (x.pinned || (x.t.time && toMin(x.t.time) !== null)) continue;
    const gaps = free();
    let slot = null;
    if (x.heavy && peak) {
      for (const g of gaps) { const s = Math.max(g.s, peak[0]); if (s + x.min <= Math.min(g.e, peak[1] + 30)) { slot = s; break; } }
    }
    if (slot === null) for (const g of gaps) if (g.e - g.s >= x.min) { slot = g.s; break; }
    if (slot === null) { unplaced.push(x); continue; }
    blocks.push({ s: slot, e: slot + x.min, it: x });
    obstacles.push({ s: slot, e: slot + x.min + BUFFER });
  }
  for (const b of busy) if (b.e > from - 120 && b.s < to) blocks.push({ s: b.s, e: b.e, busy: b });
  blocks.sort((a, b) => a.s - b.s);
  const freeMin = free().reduce((a, g) => a + (g.e - g.s), 0);
  const need = sorted.filter((x) => !x.t.time).reduce((a, x) => a + x.min, 0);
  const avail = Math.max(0, need - unplaced.reduce((a, x) => a + x.min, 0)) + freeMin;
  return { blocks, unplaced, freeMin, need, avail, gaps: free() };
}
// Kalan işleri günlere dağıtma önerisi (önizleme; onaylanınca uygulanır)
// items: skorlu ve sıralı; capFor(k): o gün bu işlere ayrılabilecek dk; usedFor(k): o gün zaten planlı dk
export function repairProposal(items, today, capFor, usedFor, maxDays = 10) {
  const load = {};
  const moves = [];
  for (const x of items) {
    let target = null;
    const last = x.dl && x.dl.date >= today ? x.dl.date : null;
    for (let i = 0; i < maxDays; i++) {
      const k = addK(today, i);
      if (last && k > last) break;
      const used = (load[k] || 0) + usedFor(k);
      if (used + x.min <= capFor(k)) { target = k; break; }
    }
    let tight = false;
    if (!target) { target = last || addK(today, 0); tight = !!last; }
    load[target] = (load[target] || 0) + x.min;
    moves.push({ x, to: target, tight });
  }
  return moves;
}
export const addK = (k, n) => { const d = parse(k); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
