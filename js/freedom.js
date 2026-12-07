// Özgürlük modülü: bağımlılıklardan uzaklaşma takibi. Kayma cezalandırılmaz; dürüst giriş ödüllendirilir.

export const freshFree = () => ({ on: {}, cfg: {}, log: {}, urges: [], pinHash: null, xpGiven: {} });

const p2 = (n) => String(n).padStart(2, "0");
const parseK = (k) => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d); };
const keyOf = (d) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const addD = (k, n) => { const d = parseK(k); d.setDate(d.getDate() + n); return keyOf(d); };
const diffD = (a, b) => Math.round((parseK(b) - parseK(a)) / 864e5);

export const TRACKERS = {
  sigara: { label: "Sigara", icon: "🚬", unit: "adet" },
  alkol: { label: "Alkol", icon: "🍺", unit: "kadeh" },
  sosyal: { label: "Sosyal medya", icon: "📱", unit: "dk" },
  kalkan: { label: "Kalkan", icon: "🛡️", unit: "" },
};
export const trackerLabel = (F, id) => (id === "kalkan" ? F.cfg.kalkan?.alias || "Kalkan" : TRACKERS[id].label);

export const FEELINGS = { sikilmis: "Sıkılmış", stresli: "Stresli", yalniz: "Yalnız", yorgun: "Yorgun", sosyal: "Sosyal ortam", aliskanlik: "Alışkanlık / otomatik" };
export const PLACES = { ev: "Evde", yatak: "Yatakta", okul: "Okulda", disari: "Dışarıda", arkadas: "Arkadaşlarla" };
export const ALTERNATIVES = [
  "10 şınav ya da 20 squat yap",
  "Bir bardak soğuk su iç",
  "5 dakika yürü, mümkünse dışarı çık",
  "4-7-8 nefes: 4 sn al, 7 sn tut, 8 sn ver (4 tur)",
  "Bir arkadaşına yaz ya da birini ara",
  "Elini ve yüzünü soğuk suyla yıka",
  "Telefonu başka odaya bırak",
  "Sakız çiğne ya da bir meyve ye",
];

// Test cevaplarından ilk kurulum
export function initFromProfile(fr, freedom, today) {
  if (!freedom) return fr;
  if (freedom.sigara) { fr.on.sigara = true; fr.cfg.sigara = { perDay: freedom.sigara.perDay || 10, mode: freedom.sigara.mode || "kademeli", quitDate: freedom.sigara.quitDate || null, pack: freedom.sigara.pack || 0, start: today }; }
  if (freedom.alkol) { fr.on.alkol = true; fr.cfg.alkol = { daysPerWeek: freedom.alkol.daysPerWeek || 0, goalDays: freedom.alkol.goalDays ?? 1, start: today }; }
  if (freedom.sosyal) { fr.on.sosyal = true; fr.cfg.sosyal = { goalMin: freedom.sosyal.goalMin || 60, start: today }; }
  if (freedom.kalkan) { fr.on.kalkan = true; fr.cfg.kalkan = { alias: freedom.kalkan.alias || "Kalkan", start: today }; }
  return fr;
}

// Sigara günlük hedefi
export function cigTarget(cfg, k) {
  if (!cfg) return null;
  const per = +cfg.perDay || 0;
  if (cfg.mode === "tarih" && cfg.quitDate) {
    if (k >= cfg.quitDate) return 0;
    const total = Math.max(1, diffD(cfg.start, cfg.quitDate)), left = diffD(k, cfg.quitDate);
    return Math.max(0, Math.ceil(per * (left / total)));
  }
  const weeks = Math.floor(Math.max(0, diffD(cfg.start, k)) / 7);
  const step = Math.max(1, Math.round(per * 0.15));
  return Math.max(0, per - step * weeks);
}

export function cigStats(fr, today) {
  const cfg = fr.cfg.sigara; if (!cfg) return null;
  let saved = 0, logged = 0, sum7 = 0, n7 = 0, under = 0;
  for (const [k, v] of Object.entries(fr.log)) {
    if (v.sigara == null || k < cfg.start) continue;
    logged++;
    saved += Math.max(0, (+cfg.perDay || 0) - v.sigara) * ((+cfg.pack || 0) / 20);
    if (diffD(k, today) < 7) { sum7 += v.sigara; n7++; }
  }
  for (let k = addD(today, -1); k >= cfg.start; k = addD(k, -1)) {
    const v = fr.log[k]?.sigara;
    if (v == null || v > cigTarget(cfg, k)) break;
    under++;
  }
  return { target: cigTarget(cfg, today), today: fr.log[today]?.sigara, avg7: n7 ? sum7 / n7 : null, saved: Math.round(saved), logged, under };
}

export function alcStats(fr, today) {
  const cfg = fr.cfg.alkol; if (!cfg) return null;
  const wkStart = addD(today, -((parseK(today).getDay() + 6) % 7));
  let days = 0, free = 0;
  for (let k = wkStart; k <= today; k = addD(k, 1)) { const v = fr.log[k]?.alkol; if (v > 0) days++; else if (v === 0) free++; }
  let freeTotal = 0;
  for (const [k, v] of Object.entries(fr.log)) if (k >= cfg.start && v.alkol === 0) freeTotal++;
  return { days, goal: +cfg.goalDays || 0, free, freeTotal };
}

export function socStats(fr, today) {
  const cfg = fr.cfg.sosyal; if (!cfg) return null;
  let sum = 0, n = 0, under = 0;
  for (let i = 0; i < 7; i++) { const v = fr.log[addD(today, -i)]?.sosyal; if (v != null) { sum += v; n++; if (v <= cfg.goalMin) under++; } }
  return { goal: +cfg.goalMin, today: fr.log[today]?.sosyal, avg7: n ? Math.round(sum / n) : null, under, n };
}

export function shieldStats(fr, today) {
  const cfg = fr.cfg.kalkan; if (!cfg) return null;
  const slips = Object.entries(fr.log).filter(([k, v]) => v.kalkan === "kayma" && k >= cfg.start).map(([k]) => k).sort();
  const slipUrges = fr.urges.filter((u) => u.tracker === "kalkan" && u.resisted === false).map((u) => u.day);
  const all = [...new Set([...slips, ...slipUrges])].sort();
  const last = all[all.length - 1];
  const from = last ? addD(last, 1) : cfg.start;
  const todayClean = fr.log[today]?.kalkan === "temiz" && !all.includes(today);
  const current = all.includes(today) ? 0 : Math.max(0, diffD(from, today) + (todayClean ? 1 : 0));
  let best = 0, prev = cfg.start;
  for (const s of all) { best = Math.max(best, diffD(prev, s)); prev = addD(s, 1); }
  best = Math.max(best, current);
  return { current, best, slips: all.length };
}

// Tetikleyici analizi
export function triggerInsights(urges, tracker = null) {
  const list = urges.filter((u) => !tracker || u.tracker === tracker);
  if (list.length < 5) return null;
  const bucket = (h) => (h >= 6 && h < 12 ? "sabah (06–12)" : h >= 12 && h < 18 ? "öğleden sonra (12–18)" : h >= 18 && h < 22 ? "akşam (18–22)" : "gece (22–06)");
  const top = (arr) => { const c = {}; arr.forEach((x) => x && (c[x] = (c[x] || 0) + 1)); const e = Object.entries(c).sort((a, b) => b[1] - a[1])[0]; return e ? { key: e[0], pct: Math.round((e[1] / arr.length) * 100) } : null; };
  return {
    n: list.length,
    resisted: Math.round((list.filter((u) => u.resisted).length / list.length) * 100),
    time: top(list.map((u) => bucket(new Date(u.t).getHours()))),
    feeling: top(list.map((u) => u.feeling)),
    place: top(list.map((u) => u.place)),
  };
}

export async function hashPin(pin) {
  const data = new TextEncoder().encode("birben-ozgurluk:" + pin);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
