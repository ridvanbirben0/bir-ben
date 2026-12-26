// Bir Ben sunucu fonksiyonu (Supabase Edge Function, adı: birben)
// Görevleri: bildirim aboneliği, zamanlanmış bildirimler, sabah/akşam hatırlatmaları,
// Instagram (iOS Kestirmeler) tetikleyicisi. Dakikada bir cron ile "tick" çağrılır.
import { createClient } from "npm:@supabase/supabase-js@2";
import { generateVAPIDKeys, sendNotification } from "npm:web-push-neo@0.1.2";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false },
});
const SUBJECT = "https://ridvanbirben0.github.io/bir-ben/";
const TZ = "Europe/Istanbul";
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, content-type, x-cron, apikey, x-client-info",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};
const json = (o: unknown, status = 200) =>
  new Response(JSON.stringify(o), { status, headers: { ...CORS, "Content-Type": "application/json" } });

/* ---------- gizli anahtarlar (ilk çağrıda üretilir, sadece veritabanında durur) ---------- */
type Secrets = { vapid: { publicKey: string; privateKey: string }; cron: string };
let SECRETS: Secrets | null = null;
async function secrets(): Promise<Secrets> {
  if (SECRETS) return SECRETS;
  const read = async () => {
    const { data, error } = await db.from("app_secrets").select("key, value");
    if (error) throw error;
    return Object.fromEntries((data || []).map((r) => [r.key, r.value]));
  };
  let m = await read();
  if (!m.vapid || !m.cron) {
    const rows = [];
    if (!m.vapid) rows.push({ key: "vapid", value: await generateVAPIDKeys() });
    if (!m.cron) rows.push({ key: "cron", value: crypto.randomUUID().replaceAll("-", "") });
    await db.from("app_secrets").upsert(rows, { onConflict: "key", ignoreDuplicates: true });
    m = await read();
  }
  SECRETS = { vapid: m.vapid, cron: m.cron };
  return SECRETS;
}

/* ---------- zaman (İstanbul) ---------- */
function nowTR() {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
    }).formatToParts(new Date()).map((x) => [x.type, x.value]),
  );
  return { day: `${p.year}-${p.month}-${p.day}`, hm: `${p.hour}:${p.minute}`, min: +p.hour * 60 + +p.minute };
}
const toMin = (hm: string) => { const [h, m] = String(hm || "0:0").split(":").map(Number); return h * 60 + m; };
const wday = (k: string) => { const [y, m, d] = k.split("-").map(Number); return (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7; };

/* ---------- bildirim gönderme ---------- */
// Bildirim merkezi: tür aç/kapa, sessiz saatler, günlük üst sınır (kullanıcının uygulamadaki ayarı)
const _nprefs = new Map<string, Record<string, any>>();
async function nprefs(uid: string) {
  if (!_nprefs.has(uid)) {
    const { data } = await db.from("user_state").select("data").eq("user_id", uid).maybeSingle();
    _nprefs.set(uid, (data?.data as any)?.notify || {});
  }
  return _nprefs.get(uid)!;
}
const EXEMPT = ["med", "test"];
async function gate(userId: string, topic?: string) {
  if (!topic || topic === "test") return true;
  const n = await nprefs(userId);
  if (n.types && n.types[topic] === false) return false;
  if (EXEMPT.includes(topic)) return true;
  const t = nowTR();
  if (n.quiet?.on) {
    const a = toMin(n.quiet.from || "00:30"), b = toMin(n.quiet.to || "08:00");
    const inQ = a <= b ? t.min >= a && t.min < b : t.min >= a || t.min < b;
    if (inQ) return false;
  }
  if (+n.cap > 0) {
    const { count } = await db.from("notif_log").select("kind", { count: "exact", head: true }).eq("user_id", userId).eq("day", t.day).like("kind", "sent:%");
    if ((count || 0) >= +n.cap) return false;
  }
  return true;
}
async function sendTo(userId: string, payload: Record<string, unknown>, topic?: string) {
  if (!(await gate(userId, topic))) return 0;
  const { vapid } = await secrets();
  const { data: subs } = await db.from("push_subs").select("id, sub").eq("user_id", userId);
  let sent = 0;
  for (const s of subs || []) {
    try {
      const r = await sendNotification(s.sub, JSON.stringify(payload), {
        vapidDetails: { subject: SUBJECT, ...vapid }, TTL: 3600, urgency: "high", topic,
        signal: AbortSignal.timeout(8000),
      });
      if (r.statusCode === 404 || r.statusCode === 410) await db.from("push_subs").delete().eq("id", s.id);
      else if (r.statusCode < 300) sent++;
      else console.log("push hata", r.statusCode, r.body);
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) await db.from("push_subs").delete().eq("id", s.id);
      console.log("push istisna", code, String(e));
    }
  }
  if (sent && topic && topic !== "test") await db.from("notif_log").insert({ user_id: userId, kind: "sent:" + topic + ":" + Date.now(), day: nowTR().day });
  return sent;
}
async function once(userId: string, kind: string, day: string) {
  const { error } = await db.from("notif_log").insert({ user_id: userId, kind, day });
  return !error; // aynı gün aynı tür zaten gönderildiyse false
}

/* ---------- kullanıcı & görev hesapları ---------- */
async function userFromJwt(req: Request) {
  const jwt = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!jwt) return null;
  const { data } = await db.auth.getUser(jwt);
  return data.user;
}
type Task = { id: string; title: string; type: string; days?: number[]; date?: string; createdAt: string; deletedAt?: string; doneAt?: string };
// deno-lint-ignore no-explicit-any
function todayInfo(st: any, day: string) {
  const tasks: Task[] = (st.tasks || []).filter((t: Task) => {
    if (t.deletedAt || t.createdAt > day) return false;
    if (t.type === "daily") return true;
    if (t.type === "weekly") return (t.days || []).includes(wday(day));
    if (t.type === "once") return t.date === day || (t.date < day && !t.doneAt);
    if (t.type === "range") return day >= (t as Task & { from: string }).from && day <= (t as Task & { to: string }).to;
    return false;
  });
  const comp = (st.completions || {})[day] || {};
  const left = tasks.filter((t) => comp[t.id] === undefined);
  const p = st.fitness?.program;
  const wkDays = st.fitness?.weekDays?.[addDay(day, -wday(day))] || p?.days || []; // haftaya özel antrenman günleri
  const training = !!p && wkDays.includes(wday(day)) && !(st.fitness.sessions || []).some((s: { date: string }) => s.date === day);
  const workout = training ? p.workouts[p.next % p.workouts.length]?.name : null;
  const total = tasks.length + (p && (p.days || []).includes(wday(day)) ? 1 : 0);
  const done = total - left.length - (training ? 1 : 0);
  return { tasks, left, workout, total, done };
}
const NOTIFY_DEFAULTS = { morning: "08:30", evening: "21:00", morningOn: true, eveningOn: true, ig: { enabled: true, start: "12:00", end: "15:00", limit: 20 } };
// deno-lint-ignore no-explicit-any
const settingsOf = (st: any) => ({ ...NOTIFY_DEFAULTS, ...(st.notify || {}), ig: { ...NOTIFY_DEFAULTS.ig, ...(st.notify?.ig || {}) } });

/* ---------- okul & sorumluluklar ---------- */
const addDay = (k: string, n: number) => { const [y, m, d] = k.split("-").map(Number); const x = new Date(Date.UTC(y, m - 1, d + n)); return x.toISOString().slice(0, 10); };
const daysBetween = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
// deno-lint-ignore no-explicit-any
function classesToday(st: any, day: string) {
  const sc = st.school;
  if (!sc?.courses?.length) return [];
  const t = sc.term || {};
  if ((t.start && day < t.start) || (t.end && day > t.end) || (t.holidays || []).some((h: { date: string }) => h.date === day)) return [];
  const out: { name: string; room: string; s: string; key: string; attend: boolean; att?: string }[] = [];
  for (const c of sc.courses) for (const sl of c.slots || []) if (sl.d === wday(day)) {
    const key = `${day}|${c.id}|${sl.s}`;
    out.push({ name: c.name, room: sl.room || "", s: sl.s, key, attend: c.attend !== false, att: sc.att?.[key] });
  }
  return out.sort((a, b) => toMin(a.s) - toMin(b.s));
}
// deno-lint-ignore no-explicit-any
function examsAhead(st: any, day: string, within: number) {
  const sc = st.school;
  // deno-lint-ignore no-explicit-any
  return (sc?.exams || []).filter((e: any) => !e.optional && e.date >= day && daysBetween(day, e.date) <= within)
    // deno-lint-ignore no-explicit-any
    .map((e: any) => ({ ...e, name: (sc.courses.find((c: any) => c.id === e.courseId) || {}).name || "Sınav", left: daysBetween(day, e.date) }))
    // deno-lint-ignore no-explicit-any
    .sort((a: any, b: any) => a.date.localeCompare(b.date));
}
const KIND: Record<string, string> = { vize: "vize", final: "final", but: "bütünleme", quiz: "quiz", proje: "proje teslimi" };
// deno-lint-ignore no-explicit-any
function overdueChores(st: any, day: string) {
  // deno-lint-ignore no-explicit-any
  return (st.chores || []).filter((c: any) => c.last && daysBetween(c.last, day) > c.every).map((c: any) => c.name);
}

/* ---------- cüzdan & garaj ---------- */
// deno-lint-ignore no-explicit-any
function billsToday(st: any, day: string) {
  const w = st.wallet; if (!w?.fixed?.length) return [];
  const mk = day.slice(0, 7), d = +day.slice(8, 10);
  // deno-lint-ignore no-explicit-any
  return w.fixed.filter((f: any) => f.day && f.day <= d && f.day >= d - 2 && !w.paid?.[mk]?.[f.id]).map((f: any) => f.name);
}
// deno-lint-ignore no-explicit-any
function garageAlerts(st: any, day: string) {
  const out: string[] = [];
  for (const v of st.garage?.vehicles || []) {
    for (const it of v.items || []) {
      const rk = it.everyKm ? (v.km - it.lastKm) / it.everyKm : 0;
      const rd = it.everyDays ? daysBetween(it.lastDate, day) / it.everyDays : 0;
      if (Math.max(rk, rd) >= 1) out.push(it.name);
    }
    for (const d of v.docs || []) { const left = daysBetween(day, d.due); if (left <= 15 && left >= -30) out.push(`${d.name} (${left < 0 ? "geçti" : left + " gün"})`); }
  }
  return out;
}

/* ---------- haftalık rapor ---------- */
// deno-lint-ignore no-explicit-any
function weekSummary(st: any, day: string) {
  let s = 0, d = 0, won = 0, active = 0, sleepSum = 0, nights = 0;
  for (let i = 6; i >= 0; i--) {
    const k = addDay(day, -i);
    if (st.createdAt && k < st.createdAt) continue;
    const info = todayInfo(st, k);
    if (info.total) { s += info.total; d += info.done; active++; if (info.done / info.total >= 0.6) won++; }
    const e = st.health?.sleep?.log?.[k];
    if (e) { sleepSum += (e.wake - e.bed) / 60000; nights++; }
  }
  const ws = addDay(day, -6);
  // deno-lint-ignore no-explicit-any
  const workouts = (st.fitness?.sessions || []).filter((x: any) => x.date >= ws && x.date <= day).length;
  // deno-lint-ignore no-explicit-any
  const km = (st.fitness?.runs || []).filter((r: any) => r.date >= ws && r.date <= day).reduce((a: number, r: any) => a + (+r.km || 0), 0);
  return { s, d, won, active, sleep: nights ? sleepSum / nights : 0, workouts, km };
}
// deno-lint-ignore no-explicit-any
function weekMessage(st: any, w: ReturnType<typeof weekSummary>) {
  const pct = w.s ? Math.round((w.d / w.s) * 100) : 0;
  const extra = [w.workouts ? `${w.workouts} antrenman` : "", w.km ? `${w.km.toFixed(1)} km koşu` : "", w.sleep ? `ort. ${(w.sleep / 60).toFixed(1).replace(".", ",")} sa uyku` : ""].filter(Boolean).join(", ");
  const tail = extra ? ` ${extra[0].toUpperCase()}${extra.slice(1)}.` : "";
  switch (st.me?.cls) {
    case "W": return { title: `⚔️ Haftanın skoru: ${w.won}/${w.active} gün`, body: `${w.won >= 5 ? "Güçlü bir hafta." : "Gelecek hafta rövanş."}${tail} Raporuna bak, hedefini koy.` };
    case "K": return { title: "🧭 Haftanın özeti hazır", body: `Görevlerin %${pct}'i tamam.${tail} Gelecek hafta neyi deneyeceksin?` };
    case "M": return { title: `🛡️ ${w.s} sözün ${w.d}'ini tuttun`, body: `${pct >= 80 ? "Güvenilirsin." : "Sağlam devam."}${tail} 3 soruyla haftanı kapat, +20 XP.` };
    default: return { title: `📊 Haftan: görevlerin %${pct}'i`, body: `${w.won}/${w.active} gün hedefin üstünde.${tail} Raporun ve değerlendirmen seni bekliyor (+20 XP).` };
  }
}


/* ---------- namaz vakitleri (uygulamadaki js/prayer.js ile aynı hesap) ---------- */
// deno-lint-ignore-file no-explicit-any
const rad = (d: number) => (d * Math.PI) / 180, deg = (r: number) => (r * 180) / Math.PI;
const fix = (a: number, b: number) => { a = a - b * Math.floor(a / b); return a < 0 ? a + b : a; };
function sunPos(jd: number) {
  const D = jd - 2451545.0;
  const g = fix(357.529 + 0.98560028 * D, 360), q = fix(280.459 + 0.98564736 * D, 360);
  const L = fix(q + 1.915 * Math.sin(rad(g)) + 0.02 * Math.sin(rad(2 * g)), 360);
  const e = 23.439 - 0.00000036 * D;
  const RA = deg(Math.atan2(Math.cos(rad(e)) * Math.sin(rad(L)), Math.cos(rad(L)))) / 15;
  const eqt = q / 15 - fix(RA, 24);
  const decl = deg(Math.asin(Math.sin(rad(e)) * Math.sin(rad(L))));
  return { decl, eqt: eqt > 12 ? eqt - 24 : eqt < -12 ? eqt + 24 : eqt };
}
const julian = (y: number, m: number, d: number) => { if (m <= 2) { y -= 1; m += 12; } const A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4); return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5; };

const PRAYERS = [["imsak", "İmsak"], ["gunes", "Güneş"], ["ogle", "Öğle"], ["ikindi", "İkindi"], ["aksam", "Akşam"], ["yatsi", "Yatsı"]];
const PRAYABLE = ["imsak", "ogle", "ikindi", "aksam", "yatsi"]; // imsak = sabah namazı vakti başlangıcı
const PRAYER_NAME = { imsak: "Sabah", ogle: "Öğle", ikindi: "İkindi", aksam: "Akşam", yatsi: "Yatsı" };

// k: "YYYY-MM-DD", lat/lon: derece. Dönen değerler yerel saatle "HH:MM" ve dakika
function prayerTimes(k: string, lat: number, lon: number, tzOverride?: number): any {
  const [y, m, d] = k.split("-").map(Number);
  const tz = tzOverride ?? -new Date(y, m - 1, d, 12).getTimezoneOffset() / 60;
  const jd = julian(y, m, d) - lon / (15 * 24);
  const noonOf = (t: number) => { const s = sunPos(jd + t / 24); return fix(12 - s.eqt, 24); };
  const angleTime = (angle: number, t: number, ccw: boolean) => {
    const s = sunPos(jd + t / 24), n = noonOf(t);
    const c = (-Math.sin(rad(angle)) - Math.sin(rad(s.decl)) * Math.sin(rad(lat))) / (Math.cos(rad(s.decl)) * Math.cos(rad(lat)));
    if (c > 1 || c < -1) return NaN;
    const T = deg(Math.acos(c)) / 15;
    return n + (ccw ? -T : T);
  };
  const asrTime = (factor: number, t: number) => {
    const s = sunPos(jd + t / 24);
    const a = -deg(Math.atan(1 / (factor + Math.tan(rad(Math.abs(lat - s.decl))))));
    return angleTime(a, t, false);
  };
  // iki geçişli yaklaşım (önce kaba saat, sonra o saatteki güneş konumu)
  let t: any = { imsak: 5, gunes: 6, ogle: 12, ikindi: 13, aksam: 18, yatsi: 18 };
  for (let i = 0; i < 2; i++) {
    t = {
      imsak: angleTime(18, t.imsak, true), gunes: angleTime(0.833, t.gunes, true), ogle: noonOf(t.ogle),
      ikindi: asrTime(1, t.ikindi), aksam: angleTime(0.833, t.aksam, false), yatsi: angleTime(17, t.yatsi, false),
    };
  }
  const adj: any = { imsak: 0, gunes: -7, ogle: 5, ikindi: 4, aksam: 7, yatsi: 0 };
  const out: any = {};
  for (const [key] of PRAYERS) {
    const h = t[key] + tz - lon / 15 + adj[key] / 60;
    const min = Math.round(fix(h, 24) * 60) % 1440;
    out[key] = { min, hm: `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}` };
  }
  return out;
}

/* ---------- ilaçlar ---------- */
// deno-lint-ignore no-explicit-any
function medDoses(st: any, day: string) {
  const h = st.health;
  if (!h?.meds?.length) return [];
  const out: { key: string; name: string; dose: string; note: string; time: string; taken: boolean }[] = [];
  for (const m of h.meds) {
    if (m.paused || (m.start && day < m.start) || (m.end && day > m.end)) continue;
    if (m.days?.length && !m.days.includes(wday(day))) continue;
    for (const time of m.times || []) {
      const key = `${m.id}@${time}`;
      out.push({ key, name: m.name, dose: m.dose || "", note: m.note || "", time, taken: !!h.medLog?.[day]?.[key] });
    }
  }
  return out;
}

/* ---------- dakikalık iş ---------- */
async function tick() {
  _nprefs.clear();
  const now = new Date().toISOString();
  // 1) zamanı gelen kuyruk bildirimleri
  const { data: due } = await db.from("push_queue").select("*").eq("sent", false).lte("send_at", now).limit(100);
  for (const q of due || []) {
    await db.from("push_queue").update({ sent: true }).eq("id", q.id);
    await sendTo(q.user_id, { title: q.title, body: q.body, tag: q.tag || undefined, url: "./" }, q.tag || undefined);
  }
  // 2) sabah / akşam hatırlatmaları
  const t = nowTR();
  const { data: subUsers } = await db.from("push_subs").select("user_id");
  const ids = [...new Set((subUsers || []).map((r) => r.user_id))];
  if (!ids.length) return { queue: due?.length || 0 };
  const { data: states } = await db.from("user_state").select("user_id, data").in("user_id", ids);
  for (const row of states || []) {
    const st = row.data, cfg = settingsOf(st);
    const name = st.profile?.name ? `, ${st.profile.name}` : "";
    const info = todayInfo(st, t.day);
    const inWin = (hm: string) => t.min >= toMin(hm) && t.min < toMin(hm) + 30;
    const cls = classesToday(st, t.day);
    // dersten 15 dk önce
    for (const c of cls) {
      if (!c.attend || c.att === "gitmeyecegim") continue;
      const m = toMin(c.s);
      if (t.min >= m - 15 && t.min < m - 5 && await once(row.user_id, "class:" + c.key, t.day)) {
        await sendTo(row.user_id, { title: `📚 ${m - t.min} dk sonra: ${c.name}`, body: `${c.s}${c.room ? " · " + c.room : ""}. Gittiysen uygulamada "Gittim" de, +15 XP.`, tag: "class" }, "class");
      }
    }
    // saatli görevler: saatinde hatırlat (yapılmadıysa)
    {
      const comp = st.completions?.[t.day] || {};
      for (const tk of todayInfo(st, t.day).tasks) {
        if (!tk.time || comp[tk.id] !== undefined) continue;
        if (inWin(tk.time) && await once(row.user_id, "task:" + tk.id, t.day)) {
          await sendTo(row.user_id, { title: `⏰ ${tk.title}`, body: "Şimdi zamanı. Küçük başla, devamı gelir.", tag: "task-" + tk.id }, "task");
        }
      }
    }
    // namaz vakitleri (kullanıcı açtıysa)
    if (st.ibadet?.on && st.ibadet?.notify) {
      const pt = prayerTimes(t.day, +(st.prefs?.lat ?? 38.419), +(st.prefs?.lon ?? 27.129), 3);
      for (const key of PRAYABLE) {
        const m = pt[key].min;
        if (t.min >= m && t.min < m + 10 && await once(row.user_id, "namaz:" + key, t.day)) {
          const name = PRAYER_NAME[key];
          await sendTo(row.user_id, { title: `🕌 ${name} vakti`, body: key === "aksam" && /Ramazan/.test(new Intl.DateTimeFormat("tr-TR-u-ca-islamic-umalqura", { month: "long", timeZone: "Europe/Istanbul" }).format(new Date())) ? `İftar vakti. Hayırlı iftarlar.` : `${name} vakti girdi (${pt[key].hm}).`, tag: "namaz" }, "namaz");
        }
      }
    }
    // ilaçlar: saatinde + alınmadıysa 60 dk sonra bir kez
    for (const d of medDoses(st, t.day)) {
      const m = toMin(d.time);
      if (d.taken) continue;
      if (t.min >= m && t.min < m + 10 && await once(row.user_id, "med:" + d.key, t.day)) {
        await sendTo(row.user_id, { title: `💊 ${d.name}${d.dose ? " · " + d.dose : ""}`, body: `${d.time} dozu${d.note ? " (" + d.note.toLowerCase() + ")" : ""}. Aldıysan uygulamada "Aldım" de.`, tag: "med" }, "med");
      } else if (t.min >= m + 60 && t.min < m + 70 && await once(row.user_id, "med2:" + d.key, t.day)) {
        await sendTo(row.user_id, { title: `💊 ${d.name} hâlâ bekliyor`, body: `${d.time} dozunu aldın mı? Aldıysan işaretle.`, tag: "med" }, "med");
      }
    }
    // yatma hatırlatması: hedef yatıştan 30 dk önce (uyuyorsa değil)
    const sl = st.health?.sleep;
    const bed = sl?.bed || st.me?.bed;
    if (bed && sl?.remind !== false && !sl?.cur) {
      const b = toMin(bed), r = (b - 30 + 1440) % 1440;
      const inR = t.min >= r && t.min < r + 10;
      // gece yarısından sonraki yatışlar bir önceki günün "gecesi"dir
      const night = b < 360 && t.min >= r && r < 360 ? addDay(t.day, -1) : t.day;
      if (inR && await once(row.user_id, "bed", night)) {
        await sendTo(row.user_id, { title: `🌙 30 dk sonra yatma vakti (${bed})`, body: "Ekranı kıs, yarını hazırla. Yatınca uygulamada \"Yatıyorum\" de.", tag: "bed" }, "bed");
      }
    }
    // pazar 20:30: haftalık rapor
    if (wday(t.day) === 6 && inWin("20:30") && await once(row.user_id, "weekly", t.day)) {
      const w = weekSummary(st, t.day);
      if (w.s) { const m = weekMessage(st, w); await sendTo(row.user_id, { ...m, tag: "weekly" }, "weekly"); }
    }
    // sınavdan önceki akşam 20:00
    for (const e of examsAhead(st, t.day, 1).filter((e: { left: number }) => e.left === 1)) {
      if (inWin("20:00") && await once(row.user_id, "exam:" + e.id, t.day)) {
        await sendTo(row.user_id, { title: `📝 Yarın ${e.time}: ${e.name} ${KIND[e.kind] || "sınavı"}`, body: `${e.room ? e.room + ". " : ""}Son tekrarını yap ve erken yat. Başarılar!`, tag: "exam" }, "exam");
      }
    }
    if (cfg.morningOn && inWin(cfg.morning) && await once(row.user_id, "morning", t.day)) {
      const parts = [`Bugün ${info.tasks.length} görevin var.`];
      const goCls = cls.filter((c) => c.attend && c.att !== "gitmeyecegim");
      if (goCls.length) parts.push(`📚 Dersler: ${goCls.map((c) => `${c.s} ${c.name}`).join(", ")}.`);
      if (info.workout) parts.push(`🏋️ Antrenman günü: ${info.workout}.`);
      const ex = examsAhead(st, t.day, 7)[0];
      if (ex) parts.push(ex.left === 0 ? `📝 Bugün ${ex.time} ${ex.name} ${KIND[ex.kind]}!` : `📝 ${ex.name} ${KIND[ex.kind]}: ${ex.left} gün.`);
      const late = overdueChores(st, t.day);
      if (late.length) parts.push(`🧺 Geciken: ${late.slice(0, 3).join(", ")}.`);
      const bills = billsToday(st, t.day);
      if (bills.length) parts.push(`🧾 Ödeme: ${bills.slice(0, 3).join(", ")}.`);
      const gar = garageAlerts(st, t.day);
      if (gar.length) parts.push(`🏍️ ${gar.slice(0, 2).join(", ")}.`);
      const yd = todayInfo(st, addDay(t.day, -1)), ymiss = yd.left.filter((x) => x.type !== "once" || x.date === addDay(t.day, -1)).length;
      if (ymiss > 0 && (st.createdAt || "") < t.day) parts.push(`🕰 Dün ${ymiss} görev işaretsiz kaldı; yaptıysan dokun, işaretle.`);
      await sendTo(row.user_id, { title: `☀️ Günaydın${name}!`, body: parts.join(" "), tag: "morning", url: ymiss > 0 ? "./?q=past" : "./" }, "morning");
    }
    if (cfg.eveningOn && inWin(cfg.evening) && info.total > 0 && await once(row.user_id, "evening", t.day)) {
      const leftCount = info.total - info.done;
      if (leftCount > 0) {
        const need = Math.max(0, Math.ceil(info.total * 0.6) - info.done);
        const names = [...(info.workout ? ["Antrenman"] : []), ...info.left.map((x) => x.title)].slice(0, 3).join(", ");
        await sendTo(row.user_id, {
          title: need > 0 ? `🔥 Serin tehlikede! ${need} görev daha` : `⏳ ${leftCount} görevin kaldı`,
          body: `${names}${leftCount > 3 ? "…" : ""}${need > 0 ? " — seriyi korumak için bitir." : " — kusursuz gün hâlâ mümkün!"} Yaptıysan dokun, tek listede işaretle.`,
          tag: "evening", url: "./?q=done",
        }, "evening");
      }
    }
  }
  return { queue: due?.length || 0, users: ids.length };
}

/* ---------- Instagram tetikleyicisi (iOS Kestirmeler) ---------- */
async function hook(token: string, event: string, km = "") {
  if (!token || token.length < 16) return json({ ok: false, error: "token" }, 400);
  const { data: row } = await db.from("user_state").select("user_id, data").eq("data->notify->>hookToken", token).maybeSingle();
  if (!row) return json({ ok: false, error: "token bulunamadı" }, 404);
  if (event === "ping") return json({ ok: true, pong: true });
  if (event === "run") {
    const v = parseFloat(String(km).replace(",", ".").replace(/[^0-9.]/g, ""));
    if (!(v > 0 && v < 100)) return json({ ok: false, error: "km" }, 400);
    await db.from("inbox").insert({ user_id: row.user_id, kind: "run:" + v.toFixed(2) });
    return json({ ok: true, km: v });
  }
  if (event === "sleep" || event === "wake") {
    await db.from("inbox").insert({ user_id: row.user_id, kind: event });
    return json({ ok: true, logged: event });
  }
  // Instagram süresi için uygulamaya da bildir
  if (event === "open" || event === "close") await db.from("inbox").insert({ user_id: row.user_id, kind: "ig:" + event });
  const cfg = settingsOf(row.data).ig;
  await db.from("push_queue").delete().eq("user_id", row.user_id).eq("tag", "ig").eq("sent", false);
  if (event === "close") return json({ ok: true, cleared: true });
  const t = nowTR();
  const s = toMin(cfg.start), e = toMin(cfg.end);
  const inWindow = s <= e ? t.min >= s && t.min < e : t.min >= s || t.min < e;
  if (!cfg.enabled || !inWindow) return json({ ok: true, skipped: true });
  const lim = Math.max(1, +cfg.limit || 20);
  const at = (m: number) => new Date(Date.now() + m * 60000).toISOString();
  await db.from("push_queue").insert([
    { user_id: row.user_id, send_at: at(lim), tag: "ig", title: `📵 ${lim} dakikadır Instagram'dasın`, body: "Kapat ve bir görevi bitir. Hedeflerin beklemez." },
    { user_id: row.user_id, send_at: at(lim + 10), tag: "ig", title: `⚠️ ${lim + 10} dakika oldu`, body: "Şimdi bırakırsan hâlâ günü kurtarırsın. Bir Ben'i aç." },
  ]);
  return json({ ok: true, armed: lim });
}

/* ---------- yönlendirme ---------- */
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const url = new URL(req.url);
  const a = url.searchParams.get("a");
  try {
    if (a === "vapid") return json({ publicKey: (await secrets()).vapid.publicKey });
    if (a === "hook") return await hook(url.searchParams.get("t") || "", url.searchParams.get("e") || "open", url.searchParams.get("km") || "");
    if (a === "tick") {
      const s = await secrets();
      if (req.headers.get("x-cron") !== s.cron) return json({ error: "yetkisiz" }, 401);
      return json(await tick());
    }
    // bundan sonrası giriş yapmış kullanıcı ister
    const user = await userFromJwt(req);
    if (!user) return json({ error: "giriş gerekli" }, 401);
    const body = req.method === "POST" ? await req.json().catch(() => ({})) : {};
    if (a === "subscribe") {
      if (!body.sub?.endpoint) return json({ error: "abonelik yok" }, 400);
      await db.from("push_subs").upsert({ user_id: user.id, endpoint: body.sub.endpoint, sub: body.sub }, { onConflict: "endpoint" });
      return json({ ok: true });
    }
    if (a === "unsubscribe") {
      await db.from("push_subs").delete().eq("user_id", user.id).eq("endpoint", body.endpoint || "");
      return json({ ok: true });
    }
    if (a === "test") {
      const n = await sendTo(user.id, { title: "🔔 Bir Ben", body: "Bildirimler çalışıyor! Level atlamaya devam 💪", tag: "test" }, "test");
      return json({ ok: n > 0, sent: n });
    }
    if (a === "schedule") {
      const at = new Date(body.at);
      if (isNaN(+at)) return json({ error: "tarih" }, 400);
      if (body.tag) await db.from("push_queue").delete().eq("user_id", user.id).eq("tag", body.tag).eq("sent", false);
      await db.from("push_queue").insert({ user_id: user.id, send_at: at.toISOString(), title: String(body.title || "Bir Ben").slice(0, 120), body: String(body.body || "").slice(0, 300), tag: body.tag || null });
      return json({ ok: true });
    }
    if (a === "inbox") {
      const { data } = await db.from("inbox").select("id, kind, at").eq("user_id", user.id).order("at").limit(50);
      const ids = (data || []).map((r) => r.id);
      if (ids.length) await db.from("inbox").delete().in("id", ids);
      return json({ events: (data || []).map((r) => ({ kind: r.kind, at: r.at })) });
    }
    if (a === "cancel") {
      await db.from("push_queue").delete().eq("user_id", user.id).eq("tag", body.tag || "").eq("sent", false);
      return json({ ok: true });
    }
    return json({ error: "bilinmeyen işlem" }, 404);
  } catch (e) {
    console.error(e);
    return json({ error: String((e as Error).message || e) }, 500);
  }
});
