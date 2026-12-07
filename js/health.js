// Bir Ben · Uyku & Sağlık: uyku kaydı, 90 dk döngü hesaplayıcı, ilaç takibi
export const CYCLE = 90; // dk, bir uyku döngüsü
export const FALL = 14; // dk, ortalama uykuya dalma süresi

export const freshHealth = () => ({
  sleep: { log: {}, cur: null, xpGiven: {}, bed: "", wake: "", goal: 0, remind: true },
  meds: [],
  medLog: {}, // { "YYYY-MM-DD": { "medId@HH:MM": zamanDamgası } }
  inboxAt: 0,
});

const pad = (n) => String(n).padStart(2, "0");
export const hm = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
export const toMin = (s) => { const [h, m] = String(s || "0:0").split(":").map(Number); return h * 60 + (m || 0); };
export const minToHM = (m) => { m = ((Math.round(m) % 1440) + 1440) % 1440; return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`; };
const keyOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const addK = (k, n) => { const [y, m, d] = k.split("-").map(Number); return keyOf(new Date(y, m - 1, d + n)); };
export const durText = (min) => `${Math.floor(min / 60)} sa ${pad(Math.round(min % 60))} dk`;

/* ---------- hesaplayıcı (sleepcalculator.com mantığı) ---------- */
// Şimdi yatarsam: uykuya dalma + 3..6 döngü sonrası uyanış saatleri
export function wakeTimesFrom(startMs) {
  return [6, 5, 4, 3].map((c) => ({ cycles: c, hours: (c * CYCLE) / 60, at: hm(new Date(startMs + (FALL + c * CYCLE) * 60000)) }));
}
// Şu saatte kalkmak için: en geç yatış saatleri
export function bedTimesFor(wakeHM) {
  const w = toMin(wakeHM);
  return [6, 5, 4].map((c) => ({ cycles: c, hours: (c * CYCLE) / 60, at: minToHM(w - FALL - c * CYCLE) }));
}
// Hedef saate göre önerilen döngü sayısı (hedefe en yakın, ama altına düşmeyen)
export const cyclesForGoal = (goalH) => Math.max(4, Math.min(6, Math.round((goalH * 60) / CYCLE)));

/* ---------- kayıt ---------- */
// Uyku kaydı uyanılan günün anahtarına yazılır
export function finishSleep(h, bedMs, wakeMs, src = "buton") {
  const k = keyOf(new Date(wakeMs));
  h.sleep.log[k] = { bed: bedMs, wake: wakeMs, src, q: h.sleep.log[k]?.q || "" };
  h.sleep.cur = null;
  return k;
}
export const sleepMin = (e) => Math.max(0, Math.round((e.wake - e.bed) / 60000));

// Hedef yatış saatine sapma (dk). Gece yarısını doğru sarar.
export function bedDiff(bedMs, targetHM) {
  const m = toMin(hm(new Date(bedMs)));
  let d = m - toMin(targetHM);
  if (d > 720) d -= 1440;
  if (d < -720) d += 1440;
  return d;
}

export function sleepXp(e, goalH, targetBed) {
  const dur = sleepMin(e);
  let xp = 10;
  const tags = ["Kayıt +10"];
  if (dur >= goalH * 60 - 30) { xp += 15; tags.push("Hedef süre +15"); }
  if (targetBed && Math.abs(bedDiff(e.bed, targetBed)) <= 30) { xp += 10; tags.push("Zamanında yattın +10"); }
  return { xp, tags, dur };
}

export function sleepStats(h, today, goalH, targetBed, n = 7) {
  const nights = [];
  for (let i = 0; i < n; i++) { const k = addK(today, -i); const e = h.sleep.log[k]; if (e) nights.push({ k, ...e, dur: sleepMin(e) }); }
  if (!nights.length) return null;
  const avg = nights.reduce((a, x) => a + x.dur, 0) / nights.length;
  // yatış saatlerinin ortalaması: hedefe göre sapma üzerinden (gece yarısı sorununu önler)
  const ref = targetBed || "00:00";
  const diffs = nights.map((x) => bedDiff(x.bed, ref));
  const md = diffs.reduce((a, b) => a + b, 0) / diffs.length;
  const sd = Math.sqrt(diffs.reduce((a, b) => a + (b - md) ** 2, 0) / diffs.length);
  const debt = nights.reduce((a, x) => a + Math.max(0, goalH * 60 - x.dur), 0);
  const hit = nights.filter((x) => x.dur >= goalH * 60 - 30).length;
  return { nights, count: nights.length, avg, avgBed: minToHM(toMin(ref) + md), spread: Math.round(sd), debt, hit };
}

/* ---------- ilaçlar ---------- */
const wdayOf = (k) => { const [y, m, d] = k.split("-").map(Number); return (new Date(y, m - 1, d).getDay() + 6) % 7; }; // Pzt=0
export function medActiveOn(m, k) {
  if (m.paused) return false;
  if (m.start && k < m.start) return false;
  if (m.end && k > m.end) return false;
  if (m.days?.length && !m.days.includes(wdayOf(k))) return false;
  return true;
}
export function dosesOn(h, k) {
  const out = [];
  for (const m of h.meds) if (medActiveOn(m, k)) for (const t of [...(m.times || [])].sort()) {
    const key = `${m.id}@${t}`;
    out.push({ med: m, time: t, key, taken: h.medLog[k]?.[key] || 0 });
  }
  return out.sort((a, b) => toMin(a.time) - toMin(b.time));
}
// Son n günde alınan / planlanan doz oranı
export function medAdherence(h, today, n = 7) {
  let plan = 0, took = 0;
  for (let i = 0; i < n; i++) { const k = addK(today, -i); for (const d of dosesOn(h, k)) { if (i === 0 && toMin(d.time) > nowMin()) continue; plan++; if (d.taken) took++; } }
  return plan ? { plan, took, pct: Math.round((took / plan) * 100) } : null;
}
const nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };

/* ---------- Kestirme olayları (sunucu kutusu) ---------- */
// events: [{ kind: "sleep"|"wake", at: ms }] — sırayla uygula
export function applyEvents(h, events) {
  let changed = 0, done = null;
  for (const ev of events.sort((a, b) => a.at - b.at)) {
    if (ev.at <= (h.inboxAt || 0)) continue;
    h.inboxAt = ev.at;
    if (ev.kind === "sleep") { h.sleep.cur = ev.at; changed++; }
    else if (ev.kind === "wake" && h.sleep.cur && ev.at - h.sleep.cur > 60 * 60000 && ev.at - h.sleep.cur < 16 * 3600000) {
      done = finishSleep(h, h.sleep.cur, ev.at, "kestirme"); changed++;
    } else if (ev.kind === "wake" && h.sleep.cur) { h.sleep.cur = null; changed++; } // çok kısa/uzun: iptal
  }
  return { changed, done };
}
