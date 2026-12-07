// Bir Ben — disiplin & gelişim uygulaması (v1)
import {
  EX, GOALS, LEVEL_NAMES, WARMUP, assessLevel, generateProgram, exName, loadLabel, targetText, applyProgression,
} from "./fitness.js";
import { PAL, applyTheme, currentTheme, greeting, sunText, DEFAULT_PLACE } from "./theme.js";
import { avatarSVG, pixSVG, icon, PLANT, SPROUT, SKINS, HAIR_COLORS, BEARD_COLORS, SHIRTS, PANTS, SHOES, HAIR_STYLES, BEARDS, GLASSES, HATS, OUTFITS, DEFAULT_AVATAR, PRESET_RIDVAN, normalizeAvatar, outfitFor } from "./avatar.js";
import { sb, cloud, initCloud, schedulePush, pull, signIn, signUp, signOut, fn, FN } from "./cloud.js";

/* ---------------- Yardımcılar ---------------- */
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
const pad = (n) => String(n).padStart(2, "0");
const dkey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseKey = (k) => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d); };
const addDays = (k, n) => { const d = parseKey(k); d.setDate(d.getDate() + n); return dkey(d); };
const wday = (k) => (parseKey(k).getDay() + 6) % 7; // 0 = Pazartesi
const DAYS = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
const MONTHS = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const DAYS_LONG = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"];
const mmss = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${pad(Math.floor(s / 60))}:${pad(s % 60)}`; };
const fmtDate = (k) => { const d = parseKey(k); return `${d.getDate()} ${MONTHS[d.getMonth()]} ${DAYS_LONG[wday(k)]}`; };

/* ---------------- Sabitler ---------------- */
const CATS = {
  ders: { label: "Ders", icon: "📚", color: "#60a5fa" },
  spor: { label: "Spor", icon: "🏋️", color: "#fb923c" },
  saglik: { label: "Sağlık", icon: "💧", color: "#34d399" },
  kisisel: { label: "Kişisel", icon: "🌱", color: "#a78bfa" },
  takim: { label: "Takım/İş", icon: "🛠️", color: "#fbbf24" },
  diger: { label: "Diğer", icon: "⭐", color: "#f472b6" },
};
const DIFFS = { 1: { label: "Kolay", xp: 10 }, 2: { label: "Orta", xp: 20 }, 3: { label: "Zor", xp: 35 } };
const ICONS = ["💧", "📚", "📖", "✍️", "🧠", "💻", "🏃", "🧘", "🏋️", "🚶", "🛏️", "⏰", "🍎", "🥗", "🦷", "🚿", "📵", "🎯", "🧹", "💰", "🎸", "🌱", "☀️", "📝", "🔧", "📡", "🤝", "🙏", "🎮", "⭐"];
const REWARD_ICONS = ["🍔", "🍕", "🍦", "☕", "🎬", "📺", "🎮", "🛍️", "👟", "🎧", "📱", "✈️", "🏖️", "🎁", "💆", "🍰", "🎟️", "📚"];
const TITLES = ["Çaylak", "Çırak", "Savaşçı", "Usta", "Şampiyon", "Efsane", "Ölümsüz"];
const QUOTES = [
  "Motivasyon seni başlatır, alışkanlık devam ettirir.",
  "Bugün yaptığın küçük şey, bir yıl sonraki büyük farktır.",
  "Kimse seni izlemiyorken ne yaptığın, kim olduğundur.",
  "Mükemmel gün yok. Tamamlanmış gün var.",
  "Zinciri kırma. Sadece bugünü kazan.",
  "Zor olan ilk 5 dakika. Sonrası akar.",
  "Disiplin, istediğin şeyi şu an istediğin şeye tercih etmektir.",
  "Dünkü senden biraz daha iyi ol, yeter.",
  "Kendine verdiğin sözü tutmak, en güçlü özgüven antrenmanı.",
  "Yorgunken bırakma, bittiğinde bırak.",
  "Erteleme bir karar. Başlamak da.",
  "Hedefler yön verir, sistemler ilerletir.",
  "Bir tekrar daha. Bir sayfa daha. Bir gün daha.",
  "Rahat bölge güzel bir yer ama orada hiçbir şey büyümez.",
  "Sonuçlar gecikir, emek asla boşa gitmez.",
  "Ekran seni bekler; hedeflerin beklemez.",
  "Level atlamak, sıkıcı günleri yine de tamamlamaktır.",
  "Bugün kendine yatırım yaptın mı?",
  "Az ama her gün, çok ama bazen'den iyidir.",
  "Sen bir karakter değilsin; sen o karakteri oynayansın. Güçlendir.",
];
const STARTERS = [
  { title: "2 litre su iç", icon: "💧", cat: "saglik", diff: 1 },
  { title: "45 dk odaklı ders çalış", icon: "📚", cat: "ders", diff: 2 },
  { title: "10 sayfa kitap oku", icon: "📖", cat: "kisisel", diff: 1 },
  { title: "Günü planla (5 dk)", icon: "📝", cat: "kisisel", diff: 1 },
  { title: "Öğlen sosyal medyaya girmeden geçir", icon: "📵", cat: "kisisel", diff: 2 },
  { title: "Gece 00:00'dan önce yat", icon: "🛏️", cat: "saglik", diff: 2 },
  { title: "Takım çalışması / haberleşme föyü", icon: "📡", cat: "takim", diff: 2 },
  { title: "Odayı / masayı topla", icon: "🧹", cat: "kisisel", diff: 1 },
];
const BADGES = [
  { id: "first_task", e: "👣", n: "İlk Adım", test: (s) => s.stats.tasksDone >= 1 },
  { id: "streak3", e: "🔥", n: "3 Gün Seri", test: (s) => s.stats.bestStreak >= 3 },
  { id: "streak7", e: "⚡", n: "7 Gün Seri", test: (s) => s.stats.bestStreak >= 7 },
  { id: "streak30", e: "👑", n: "30 Gün Seri", test: (s) => s.stats.bestStreak >= 30 },
  { id: "perfect", e: "💯", n: "Kusursuz Gün", test: (s) => s.stats.perfectDays >= 1 },
  { id: "tasks50", e: "🎯", n: "50 Görev", test: (s) => s.stats.tasksDone >= 50 },
  { id: "tasks250", e: "⚙️", n: "Makine", test: (s) => s.stats.tasksDone >= 250 },
  { id: "lvl5", e: "⭐", n: "Level 5", test: (s) => levelInfo(s.xp).level >= 5 },
  { id: "lvl10", e: "🌟", n: "Level 10", test: (s) => levelInfo(s.xp).level >= 10 },
  { id: "test", e: "📋", n: "Kendini Tanı", test: (s) => s.fitness.tests.length >= 1 },
  { id: "wk1", e: "🏋️", n: "İlk Antrenman", test: (s) => s.stats.workouts >= 1 },
  { id: "wk10", e: "🦾", n: "10 Antrenman", test: (s) => s.stats.workouts >= 10 },
  { id: "wk30", e: "🏆", n: "30 Antrenman", test: (s) => s.stats.workouts >= 30 },
  { id: "focus5", e: "🧠", n: "Odak Ustası", test: (s) => s.stats.focusSessions >= 5 },
  { id: "reward", e: "🎁", n: "Hak Ettin", test: (s) => s.stats.rewardsClaimed >= 1 },
  { id: "retest", e: "📈", n: "Gelişim Testi", test: (s) => s.fitness.tests.length >= 2 },
];

/* ---------------- Durum ---------------- */
const KEY = "birben-v1";
const fresh = () => ({
  v: 1,
  createdAt: dkey(),
  onboarded: false,
  profile: { name: "" },
  xp: 0,
  gold: 0,
  tasks: [],
  completions: {}, // { "YYYY-MM-DD": { taskId: xpVerilen } }
  goldGiven: {}, // { "YYYY-MM-DD": { taskId: altın } }
  rewards: [],
  badges: {},
  stats: { tasksDone: 0, bestStreak: 0, perfectDays: 0, workouts: 0, focusSessions: 0, focusMin: 0, rewardsClaimed: 0, perfectDates: {} },
  levelLog: [],
  focus: null,
  fitness: { tests: [], program: null, sessions: [], active: null },
  meta: { updatedAt: 0, syncedUser: null },
  prefs: { theme: "auto", lat: DEFAULT_PLACE.lat, lon: DEFAULT_PLACE.lon, place: DEFAULT_PLACE.place },
  avatar: { ...DEFAULT_AVATAR },
  notify: { enabled: false, morning: "08:30", evening: "21:00", morningOn: true, eveningOn: true, ig: { enabled: true, start: "12:00", end: "15:00", limit: 20 }, hookToken: "" },
});
function normalize(raw) {
  const f = fresh();
  const o = Object.assign(f, raw || {});
  o.stats = Object.assign(fresh().stats, o.stats);
  o.fitness = Object.assign(fresh().fitness, o.fitness);
  o.meta = Object.assign(fresh().meta, o.meta);
  o.notify = Object.assign(fresh().notify, o.notify);
  o.prefs = Object.assign(fresh().prefs, o.prefs);
  o.avatar = normalizeAvatar(o.avatar);
  o.notify.ig = Object.assign(fresh().notify.ig, o.notify.ig);
  return o;
}
let S;
try { S = normalize(JSON.parse(localStorage.getItem(KEY) || "null")); } catch { S = fresh(); }
const saveLocal = () => { _streak = null; localStorage.setItem(KEY, JSON.stringify(S)); };
const save = () => { S.meta.updatedAt = Date.now(); saveLocal(); schedulePush(); };
function applyRemote(data, userId) {
  const active = S.fitness.active;
  S = normalize(data);
  if (!S.fitness.active && active) S.fitness.active = active;
  S.meta.syncedUser = userId;
  saveLocal();
  if (!S.onboarded) return render();
  render();
  if (!sheetFn) toast("☁️ Veriler buluttan yüklendi");
}
let _streak = null;
navigator.storage?.persist?.();

const UI = { tab: "today", onbStep: 0, restEnd: 0, lastDay: dkey() };
let F = {}; // açık formun verisi

/* ---------------- Level ---------------- */
const need = (l) => 80 + l * 40;
function levelInfo(xp) {
  let l = 1, rest = xp;
  while (rest >= need(l)) { rest -= need(l); l++; }
  return { level: l, into: rest, need: need(l), pct: Math.round((rest / need(l)) * 100) };
}
const titleOf = (l) => TITLES[Math.min(TITLES.length - 1, Math.floor((l - 1) / 5))];

/* ---------------- Takvim & seri ---------------- */
function scheduledOn(t, k) {
  if (t.deletedAt && t.deletedAt <= k) return false;
  if (t.createdAt > k) return false;
  if (t.type === "daily") return true;
  if (t.type === "weekly") return (t.days || []).includes(wday(k));
  if (t.type === "once") return t.date === k;
  return false;
}
function todaysTasks(k = dkey()) {
  const list = S.tasks.filter((t) => !t.deletedAt && scheduledOn(t, k));
  // gecikmiş tek seferlik görevler bugün de görünsün
  S.tasks.forEach((t) => {
    if (!t.deletedAt && t.type === "once" && t.date < k && !t.doneAt && !list.includes(t)) list.push({ ...t, overdue: true });
  });
  return list;
}
const isTrainingDay = (k) => {
  const p = S.fitness.program;
  return !!p && p.days.includes(wday(k)) && dkey(new Date(p.createdAt)) <= k;
};
const sessionOn = (k) => S.fitness.sessions.find((s) => s.date === k);
function dayStat(k) {
  const tasks = k === dkey() ? todaysTasks(k) : S.tasks.filter((t) => scheduledOn(t, k));
  const comp = S.completions[k] || {};
  let s = tasks.length, d = tasks.filter((t) => comp[t.id] !== undefined).length;
  if (isTrainingDay(k)) { s++; if (sessionOn(k)) d++; }
  return { s, d };
}
const daySuccess = (k) => { const { s, d } = dayStat(k); return s === 0 ? null : d / s >= 0.6; };
function streakInfo() {
  if (_streak && _streak.day === dkey()) return _streak;
  const today = dkey();
  let n = 0, k = addDays(today, -1);
  for (let i = 0; i < 730 && k >= S.createdAt; i++, k = addDays(k, -1)) {
    const ok = daySuccess(k);
    if (ok === null) continue;
    if (!ok) break;
    n++;
  }
  const todayOk = daySuccess(today) === true;
  return (_streak = { day: today, before: n, total: n + (todayOk ? 1 : 0), todayOk });
}
const multiplier = () => 1 + Math.min(streakInfo().before, 20) * 0.025;

/* ---------------- Ödül verme ---------------- */
function grant(xp, gold, label) {
  const before = levelInfo(S.xp).level;
  S.xp += xp;
  S.gold += gold;
  toast(`+${xp} XP${gold ? ` · +${gold} 🪙` : ""}${label ? " · " + label : ""}`, "xp");
  const after = levelInfo(S.xp).level;
  if (after > before) {
    S.levelLog.push({ level: after, date: dkey() });
    setTimeout(() => showLevelUp(after), 500);
  }
  afterChange();
}
function afterChange() {
  _streak = null;
  const st = streakInfo();
  if (st.total > S.stats.bestStreak) S.stats.bestStreak = st.total;
  const k = dkey(), ds = dayStat(k);
  if (ds.s >= 3 && ds.d === ds.s && !S.stats.perfectDates[k]) {
    S.stats.perfectDates[k] = 1;
    S.stats.perfectDays++;
    setTimeout(() => { toast("💯 Kusursuz gün!", "gold"); confetti(); }, 700);
    grant(25, 10, "Kusursuz gün");
    return;
  }
  BADGES.forEach((b) => {
    if (!S.badges[b.id] && b.test(S)) {
      S.badges[b.id] = dkey();
      setTimeout(() => toast(`${b.e} Rozet kazandın: ${b.n}`, "gold"), 900);
    }
  });
  save();
}

/* ---------------- Görev işlemleri ---------------- */
function toggleTask(id) {
  const k = dkey();
  const t = S.tasks.find((x) => x.id === id);
  if (!t) return;
  S.completions[k] ||= {};
  S.goldGiven[k] ||= {};
  _streak = null;
  if (S.completions[k][id] !== undefined) {
    const xp = S.completions[k][id], g = S.goldGiven[k][id] || 0;
    delete S.completions[k][id];
    delete S.goldGiven[k][id];
    S.xp = Math.max(0, S.xp - xp);
    S.gold = Math.max(0, S.gold - g);
    S.stats.tasksDone = Math.max(0, S.stats.tasksDone - 1);
    if (t.type === "once") t.doneAt = null;
    save();
    render();
    return;
  }
  const xp = Math.round(DIFFS[t.diff].xp * multiplier());
  const g = Math.ceil(xp / 2);
  S.completions[k][id] = xp;
  S.goldGiven[k][id] = g;
  S.stats.tasksDone++;
  if (t.type === "once") t.doneAt = k;
  grant(xp, g);
  const ds = dayStat(k);
  if (ds.d === ds.s && ds.s > 0) confetti();
  render();
}

/* ---------------- Toast, konfeti, level ---------------- */
function toast(msg, cls = "") {
  const el = document.createElement("div");
  el.className = "toast " + cls;
  el.textContent = msg;
  const root = $("#toast-root");
  while (root.children.length >= 2) root.firstChild.remove();
  root.appendChild(el);
  setTimeout(() => el.remove(), 2600);
}
function confetti() {
  const c = $("#confetti"), ctx = c.getContext("2d");
  c.width = innerWidth * devicePixelRatio; c.height = innerHeight * devicePixelRatio;
  ctx.scale(devicePixelRatio, devicePixelRatio);
  const P = PAL[currentTheme()];
  const colors = [P.acc, P.ok, P.info, P.gold, P.warn];
  const ps = Array.from({ length: 120 }, () => ({
    x: innerWidth / 2, y: innerHeight * 0.35,
    vx: (Math.random() - 0.5) * 14, vy: -Math.random() * 14 - 4,
    s: 4 + Math.random() * 6, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4,
    c: colors[(Math.random() * colors.length) | 0],
  }));
  let f = 0;
  (function loop() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    ps.forEach((p) => {
      p.vy += 0.35; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c;
      ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore();
    });
    if (++f < 140) requestAnimationFrame(loop); else ctx.clearRect(0, 0, innerWidth, innerHeight);
  })();
}
function showLevelUp(l) {
  const unlocked = S.rewards.filter((r) => r.mode === "level" && r.level === l);
  const el = document.createElement("div");
  el.className = "levelup";
  el.dataset.a = "close-lvl";
  el.innerHTML = `<div class="box">
    <div class="label">Level atladın</div>
    <div class="big">${l}</div>
    <div class="title-badge mt">${titleOf(l)}</div>
    ${unlocked.length ? `<div class="mt gold" style="font-weight:800">🎁 Açılan ödül: ${unlocked.map((r) => esc(r.title)).join(", ")}</div>` : ""}
    <div class="muted small mt">Devam et. Bir sonraki level ${need(l)} XP uzakta.</div>
    <button class="btn mt2" data-a="close-lvl">Harika!</button></div>`;
  document.body.appendChild(el);
  confetti();
}

/* ---------------- Sheet (alt panel) ---------------- */
let sheetFn = null;
function openSheet(fn, full = false) {
  sheetFn = fn;
  $("#sheet-root").innerHTML = `<div class="sheet-backdrop" data-a="${full ? "" : "close-sheet"}"></div><div class="sheet ${full ? "full" : ""}" id="sheet">${full ? "" : '<div class="grab"></div>'}<div id="sheet-body"></div></div>`;
  $("#sheet-body").innerHTML = fn();
}
function rerenderSheet() {
  const sh = $("#sheet");
  if (!sh || !sheetFn) return;
  const top = sh.scrollTop;
  $("#sheet-body").innerHTML = sheetFn();
  sh.scrollTop = top;
}
function closeSheet() { $("#sheet-root").innerHTML = ""; sheetFn = null; F = {}; }

/* ---------------- Ortak parçalar ---------------- */
const seg = (k, opts, cur) => `<div class="seg">${opts.map(([v, l]) => `<button data-a="seg" data-k="${k}" data-v="${v}" class="${String(cur) === String(v) ? "on" : ""}">${l}</button>`).join("")}</div>`;
const daysSeg = (k, arr) => `<div class="seg days">${DAYS.map((d, i) => `<button data-a="dayt" data-k="${k}" data-v="${i}" class="${(arr || []).includes(i) ? "on" : ""}">${d}</button>`).join("")}</div>`;
const iconGrid = (k, list, cur) => `<div class="pick-grid">${list.map((e) => `<button data-a="seg" data-k="${k}" data-v="${e}" class="${cur === e ? "on" : ""}">${e}</button>`).join("")}</div>`;
const inp = (k, type = "text", ph = "", extra = "") => `<input type="${type}" data-in="${k}" value="${esc(F[k] ?? "")}" placeholder="${esc(ph)}" ${type === "number" ? 'inputmode="decimal"' : ""} ${extra}>`;

function ring(pct, size = 92) {
  const r = size / 2 - 7, c = 2 * Math.PI * r;
  return `<svg width="${size}" height="${size}"><defs><linearGradient id="rg" x1="0" x2="1"><stop offset="0" stop-color="#8b5cf6"/><stop offset="1" stop-color="#22d3ee"/></linearGradient></defs>
  <circle cx="${size / 2}" cy="${size / 2}" r="${r}" stroke="#23233a" stroke-width="8" fill="none"/>
  <circle cx="${size / 2}" cy="${size / 2}" r="${r}" stroke="url(#rg)" stroke-width="8" fill="none" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - pct / 100)}" style="filter:drop-shadow(0 0 6px rgba(34,211,238,.6));transition:stroke-dashoffset .6s"/></svg>`;
}

/* ================= EKRANLAR ================= */
const xpBlocks = (pct, n = 10, cls = "") => `<div class="xpblocks ${cls}">${Array.from({ length: n }, (_, i) => `<i class="${i < Math.round((pct / 100) * n) ? "on" : ""}"></i>`).join("")}</div>`;
function roomHtml({ editable = false } = {}) {
  const P = PAL[currentTheme()];
  const dark = currentTheme() === "dark";
  const lvl = levelInfo(S.xp).level;
  const h = new Date().getHours();
  const st = streakInfo();
  const sleepy = h >= 23 || h < 6;
  const k = dkey(), ds = dayStat(k);
  const happy = ds.s > 0 && ds.d === ds.s;
  const athletic = (S.stats.workouts || 0) >= 12;
  const sky = dark
    ? `<rect x="1" y="1" width="12" height="12" fill="${P.win}"/><rect x="3" y="3" width="1" height="1" fill="${P.star}"/><rect x="9" y="4" width="1" height="1" fill="${P.star}"/><rect x="5" y="8" width="1" height="1" fill="${P.star}"/><rect x="9" y="8" width="2" height="2" fill="${P.star}"/><rect x="10" y="8" width="1" height="1" fill="${P.win}"/>`
    : `<rect x="1" y="1" width="12" height="12" fill="${P.sky}"/><rect x="8" y="2" width="3" height="3" fill="${P.star}"/><rect x="2" y="9" width="4" height="1" fill="#fbf6ea"/><rect x="3" y="8" width="2" height="1" fill="#fbf6ea"/>`;
  const win = `<svg class="px" width="78" height="78" viewBox="0 0 14 14" shape-rendering="crispEdges" aria-hidden="true"><rect width="14" height="14" fill="${P.frame}"/>${sky}<rect x="6.5" y="1" width="1" height="12" fill="${P.frame}"/><rect x="1" y="6.5" width="12" height="1" fill="${P.frame}"/></svg>`;
  const wilted = st.total === 0 && S.stats.tasksDone > 0;
  const plant = lvl >= 5 ? pixSVG(PLANT, { L: wilted ? P.muted : P.ok, K: P.acc }, 6) : lvl >= 3 ? pixSVG(SPROUT, { L: P.ok, K: P.acc }, 6) : "";
  return `<div class="room">
    <div class="wall" style="background:${P.wall}"></div><div class="floor" style="background:${P.floor}"></div>
    <div class="window">${win}</div>
    <div class="char">${avatarSVG(S.avatar, 6, { sleepy, happy, athletic, outfit: outfitFor(S.avatar, k), headphones: !!S.focus && Date.now() < S.focus.endAt })}</div>
    ${plant ? `<div class="plant">${plant}</div>` : ""}
    ${editable ? `<button class="icon-btn edit" data-a="avatar-open" aria-label="Karakteri düzenle">✎</button>` : ""}
  </div>`;
}
function render() {
  const app = $("#app");
  const tb = $("#tabbar");
  if (!S.onboarded) { tb.classList.add("hidden"); app.innerHTML = renderOnboarding(); return; }
  tb.classList.remove("hidden");
  const tabOf = UI.tab === "rewards" ? "me" : UI.tab;
  tb.querySelectorAll("button[data-tab]").forEach((b) => b.classList.toggle("active", b.dataset.tab === tabOf));
  const map = { today: renderToday, tasks: renderTasks, fit: renderFit, rewards: renderRewards, me: renderMe };
  app.innerHTML = map[UI.tab]();
}

/* ---------- Karakter oluşturucu ---------- */
function avatarEditor() {
  const a = S.avatar;
  const sw = (key, list) => `<div class="swatches">${list.map((c, i) => `<button data-a="av" data-k="${key}" data-v="${i}" class="${a[key] === i ? "on" : ""}" style="background:${c || "linear-gradient(135deg," + HAIR_COLORS[a.hairColor] + " 50%, transparent 50%)"}" aria-label="${key} ${i + 1}"></button>`).join("")}</div>`;
  const opts = (key, obj) => `<div class="seg grid4">${Object.entries(obj).map(([v, o]) => `<button data-a="av" data-k="${key}" data-v="${v}" class="${a[key] === v ? "on" : ""}">${o.label}</button>`).join("")}</div>`;
  const yesNo = (key) => `<div class="seg"><button data-a="av" data-k="${key}" data-v="0" class="${a[key] ? "" : "on"}">Yok</button><button data-a="av" data-k="${key}" data-v="1" class="${a[key] ? "on" : ""}">Var</button></div>`;
  const today = outfitFor(a, dkey());
  const tiles = Object.entries(OUTFITS).map(([id, o]) => {
    const on = a.autoOutfit ? a.wardrobe.includes(id) : a.outfit === id;
    return `<button class="ward ${on ? "on" : ""}" data-a="av" data-k="${a.autoOutfit ? "wear" : "outfit"}" data-v="${id}">${avatarSVG({ ...a, hat: "yok" }, 3, { outfit: id })}<span>${o.label}</span>${o.season !== "all" ? `<i>${o.season === "summer" ? "yaz" : "kış"}</i>` : ""}</button>`;
  }).join("");
  const showPreset = /r[ıi]dvan/i.test(S.profile.name || "");
  return `<div class="av-stage mt">${avatarSVG(a, 7, { happy: true, outfit: today })}</div>
  ${showPreset ? `<button class="btn ghost block mt" data-a="av" data-k="preset" data-v="ridvan">Fotoğraflarına göre hazırlanan görünüm</button>` : ""}
  <div class="av-row"><span class="label">Ten</span>${sw("skin", SKINS)}</div>
  <div class="av-row"><span class="label">Saç</span>${opts("hair", HAIR_STYLES)}</div>
  <div class="av-row"><span class="label">Saç rengi</span>${sw("hairColor", HAIR_COLORS)}</div>
  <div class="av-row"><span class="label">Sakal</span>${opts("beard", BEARDS)}</div>
  ${a.beard !== "yok" ? `<div class="av-row"><span class="label">Sakal rengi</span>${sw("beardColor", BEARD_COLORS)}</div>` : ""}
  <div class="av-row"><span class="label">Gözlük</span>${opts("glasses", GLASSES)}</div>
  <div class="av-row"><span class="label">Şapka</span>${opts("hat", HATS)}</div>
  <div class="av-row"><span class="label">Küpe</span>${yesNo("earring")}</div>
  <div class="av-row"><span class="label">Kıyafet</span>
    <div class="seg"><button data-a="av" data-k="autoOutfit" data-v="1" class="${a.autoOutfit ? "on" : ""}">Her gün değişsin</button><button data-a="av" data-k="autoOutfit" data-v="0" class="${a.autoOutfit ? "" : "on"}">Hep aynı</button></div>
    <p class="tiny muted" style="margin:8px 0">${a.autoOutfit ? "Gardırobuna eklediklerin arasından her gün biri seçilir; yazlıklar yazın, kışlıklar kışın gelir. Bugün: <b style=\"color:var(--ink)\">" + OUTFITS[today].label + "</b>" : "Giymek istediğini seç."}</p>
    <div class="wardrobe">${tiles}</div></div>
  ${(a.autoOutfit ? a.wardrobe.includes("basit") : a.outfit === "basit") ? `<div class="av-row"><span class="label">Üst</span>${sw("shirt", SHIRTS)}</div>
  <div class="av-row"><span class="label">Alt</span>${sw("pants", PANTS)}</div>
  <div class="av-row"><span class="label">Ayakkabı</span>${sw("shoes", SHOES)}</div>` : ""}`;
}

/* ---------- Karşılama ---------- */
function renderOnboarding() {
  const st = UI.onbStep;
  const dots = `<div class="steps">${[0, 1, 2, 3].map((i) => `<i class="${i <= st ? "on" : ""}"></i>`).join("")}</div>`;
  if (st === 0) return `<div class="onb">${dots}
    <div style="display:flex;justify-content:center;margin-bottom:14px">${avatarSVG(S.avatar, 6, { happy: true })}</div>
    <h1 class="center">Bir Ben</h1>
    <p class="center muted">Her gün biraz daha güçlü bir sen.<br>Görevleri tamamla, XP kazan, level atla.</p>
    <label class="f"><span>Sana nasıl hitap edeyim?</span>${inp("name", "text", "Adın", 'autocomplete="given-name"')}</label>
    <button class="btn block mt2" data-a="onb-next">Başlayalım ⚡</button>
    ${sb ? `<button class="btn ghost block mt" data-a="cloud-open">☁️ Zaten hesabım var, verilerimi getir</button>` : ""}</div>`;
  if (st === 1) return `<div class="onb" style="justify-content:flex-start">${dots}
    <h2>Karakterini oluştur</h2>
    <p class="muted small">Sana benzesin. Sen geliştikçe o da gelişecek; sonra istediğin zaman değiştirebilirsin.</p>
    ${avatarEditor()}
    <button class="btn block mt2" data-a="onb-next">Devam</button></div>`;
  if (st === 2) {
    F.starters ||= [0, 1, 2, 5];
    return `<div class="onb">${dots}
    <h2>İlk görevlerini seç</h2>
    <p class="muted small">Bunlar her gün tekrarlanır. Sonra istediğin gibi düzenleyebilir, yenilerini ekleyebilirsin.</p>
    <div class="mt">${STARTERS.map((t, i) => `<div class="starter ${F.starters.includes(i) ? "on" : ""}" data-a="starter" data-i="${i}">
      <span style="font-size:22px">${t.icon}</span><div class="grow"><b>${esc(t.title)}</b><div class="tiny muted">${CATS[t.cat].label} · ${DIFFS[t.diff].label} · ${DIFFS[t.diff].xp} XP</div></div>
      <div class="check">${F.starters.includes(i) ? "✓" : ""}</div></div>`).join("")}</div>
    <button class="btn block mt2" data-a="onb-next">Devam</button></div>`;
  }
  return `<div class="onb">${dots}
    <h2>Nasıl çalışır?</h2>
    <div class="card mt stack">
      <div class="row"><span style="font-size:24px">⚡</span><div><b>Görev = XP + 🪙 altın</b><div class="small muted">Kolay 10, orta 20, zor 35 XP.</div></div></div>
      <div class="row"><span style="font-size:24px">🔥</span><div><b>Seri bonusu</b><div class="small muted">Günün görevlerinin %60'ını bitirirsen seri devam eder. Her seri günü XP'ni %2,5 artırır (en fazla %50).</div></div></div>
      <div class="row"><span style="font-size:24px">🎁</span><div><b>Ödüller</b><div class="small muted">Kendine ödül tanımla: level'la açılsın ya da altınla satın al.</div></div></div>
      <div class="row"><span style="font-size:24px">🏋️</span><div><b>Spor</b><div class="small muted">Kısa bir testle seviyeni ölçeriz, sana özel program çıkar.</div></div></div>
    </div>
    <button class="btn block mt2" data-a="onb-finish">Maceraya başla 🚀</button></div>`;
}

/* ---------- Bugün ---------- */
function renderToday() {
  const k = dkey();
  const li = levelInfo(S.xp);
  const st = streakInfo();
  const mult = Math.round((multiplier() - 1) * 100);
  const tasks = todaysTasks(k);
  const comp = S.completions[k] || {};
  const ds = dayStat(k);
  const hour = new Date().getHours();
  const doneCount = ds.d, left = ds.s - ds.d;
  const quote = QUOTES[(parseKey(k) - new Date(parseKey(k).getFullYear(), 0, 0)) / 864e5 % QUOTES.length | 0];
  const greet = greeting();
  const sorted = [...tasks].sort((a, b) => (comp[a.id] !== undefined) - (comp[b.id] !== undefined));

  let workoutCard = "";
  const p = S.fitness.program;
  if (S.fitness.active) {
    workoutCard = `<div class="card workout-hero mt"><div class="row between"><div><div class="label">Devam eden antrenman</div><h3>${esc(p?.workouts.find((w) => w.id === S.fitness.active.workoutId)?.name || "Antrenman")}</h3></div><button class="btn sm" data-a="open-session">Devam ▶</button></div></div>`;
  } else if (isTrainingDay(k)) {
    const s = sessionOn(k);
    const w = p.workouts[p.next % p.workouts.length];
    workoutCard = s
      ? `<div class="quest done mt"><div class="ic">🏋️</div><div class="grow"><div class="t">Antrenman: ${esc(s.name)}</div><div class="meta"><span>${s.sets} set · ${Math.round(s.dur / 60)} dk</span></div></div><div class="check">✓</div></div>`
      : `<div class="card workout-hero mt"><div class="row between"><div class="grow"><div class="label" style="color:var(--acc)">Bugün antrenman günü</div><h3>${esc(w.name)}</h3><div class="small muted">${w.exercises.length} hareket · ~${w.exercises.length * 8} dk · <span class="xp-tag">50+ XP</span></div></div><button class="btn sm gold" data-a="start-workout">Başla</button></div></div>`;
  }

  let focusCard = "";
  if (S.focus) {
    const doneF = Date.now() >= S.focus.endAt;
    focusCard = `<div class="card cyan-glow mt"><div class="row between"><div><div class="label" style="color:var(--info)">Odak modu · ${S.focus.min} dk</div>
      <div class="px-font" style="font-size:32px;font-weight:700;font-variant-numeric:tabular-nums" ${doneF ? "" : `data-end="${S.focus.endAt}" data-kind="focus"`}>${doneF ? "Bitti! 🎉" : mmss(S.focus.endAt - Date.now())}</div></div>
      ${doneF ? `<button class="btn sm cyan" data-a="focus-claim">+${focusXp(S.focus.min)} XP al</button>` : `<button class="btn sm ghost" data-a="focus-cancel">Bırak</button>`}</div></div>`;
  }

  const nudge = hour >= 20 && left > 0 && ds.s > 0
    ? `<div class="card mt" style="border-color:var(--warn)"><b class="px-font">Günün bitmesine az kaldı</b><div class="small muted">${left} görevin kaldı. ${st.todayOk ? "Seri güvende, ama kusursuz gün hâlâ mümkün." : `Seriyi korumak için %60'a ulaşman lazım (${Math.ceil(ds.s * 0.6) - ds.d} görev daha).`}</div></div>`
    : "";

  return `
  <div class="topbar">
    <div class="grow"><div class="date">${fmtDate(k)}</div><h1 style="margin-top:4px">${greet}${S.profile.name ? ", " + esc(S.profile.name) : ""}</h1></div>
    <span class="lv-badge">LV ${li.level}</span>
  </div>
  <div class="card room-card">
    ${roomHtml()}
    <div class="room-info">
      <div class="row between"><span class="title-badge">${titleOf(li.level)}</span><span class="tiny muted">${li.into} / ${li.need} XP</span></div>
      ${xpBlocks(li.pct)}
      <div class="chips"><span class="chip">Seri <b>${st.total}</b></span><span class="chip">Altın <b>${S.gold}</b></span>${mult ? `<span class="chip">Bonus <b>×${(1 + mult / 100).toFixed(2)}</b></span>` : ""}</div>
    <div class="quote">“${esc(quote)}”</div>
  </div>
  ${nudge}
  ${focusCard}
  ${workoutCard}
  <div class="section-title"><h2>Bugün</h2><span class="small muted"><b class="${doneCount === ds.s && ds.s ? "green" : ""}">${doneCount}</b>/${ds.s}</span></div>
  ${ds.s ? `<div class="daybar" style="margin:-4px 2px 12px">${Array.from({ length: ds.s }, (_, i) => `<div class="${i < doneCount ? "on" : ""}"></div>`).join("")}</div>` : ""}
  ${sorted.length ? sorted.map((t) => questHtml(t, comp[t.id])).join("") : `<div class="card empty"><div class="e">🗡️</div>Bugün için görev yok.<br><button class="btn sm mt" data-a="add-task">+ Görev ekle</button></div>`}
  <div class="row mt">
    <button class="btn ghost grow" data-a="focus-open">Odak modu</button>
    <button class="btn ghost grow" data-a="add-task">＋ Görev</button>
  </div>`;
}
function questHtml(t, xpGiven) {
  const done = xpGiven !== undefined;
  const xp = done ? xpGiven : Math.round(DIFFS[t.diff].xp * multiplier());
  return `<div class="quest ${done ? "done" : ""}" data-a="toggle" data-id="${t.id}">
    <div class="bar" style="background:${CATS[t.cat]?.color}"></div>
    <div class="ic">${t.icon || CATS[t.cat]?.icon}</div>
    <div class="grow"><div class="t">${esc(t.title)}</div>
      <div class="meta"><span class="diff d${t.diff}">${DIFFS[t.diff].label}</span>${t.time ? `<span>⏰ ${esc(t.time)}</span>` : ""}${t.overdue ? `<span class="red">Gecikti</span>` : ""}<span class="xp-tag">+${xp} XP</span></div></div>
    <div class="check">${done ? "✓" : ""}</div></div>`;
}
const focusXp = (min) => Math.round(min * 0.6);

/* ---------- Görevler ---------- */
function renderTasks() {
  const active = S.tasks.filter((t) => !t.deletedAt);
  const group = (type, title) => {
    const list = active.filter((t) => t.type === type && !(type === "once" && t.doneAt));
    if (!list.length) return "";
    return `<div class="section-title"><h2>${title}</h2><span class="small muted">${list.length}</span></div>` +
      list.map((t) => `<div class="quest" data-a="edit-task" data-id="${t.id}">
        <div class="bar" style="background:${CATS[t.cat]?.color}"></div>
        <div class="ic">${t.icon}</div>
        <div class="grow"><div class="t">${esc(t.title)}</div><div class="meta"><span class="diff d${t.diff}">${DIFFS[t.diff].label}</span><span>${CATS[t.cat].label}</span><span>${schedText(t)}</span></div></div>
        <span class="muted">›</span></div>`).join("");
  };
  const doneOnce = active.filter((t) => t.type === "once" && t.doneAt).length;
  return `<div class="topbar"><h1>Plan</h1><button class="icon-btn" data-a="add-task" aria-label="Görev ekle">＋</button></div>
    <p class="muted small" style="margin-top:-6px">Görevlerini buradan düzenle. Bugün ekranında tamamla.</p>
    ${active.length ? group("daily", "Her gün") + group("weekly", "Belirli günler") + group("once", "Tek seferlik") : `<div class="card empty mt"><div class="e">🗡️</div>Henüz görev yok.</div>`}
    ${doneOnce ? `<p class="small muted center mt2">${doneOnce} tek seferlik görev tamamlandı ✓</p>` : ""}
    <button class="fab" data-a="add-task">＋</button>`;
}
const schedText = (t) => t.type === "daily" ? "Her gün" : t.type === "weekly" ? (t.days || []).sort().map((d) => DAYS[d]).join(", ") : fmtDate(t.date).split(" ").slice(0, 2).join(" ");

function taskForm() {
  const isEdit = !!F.id;
  return `<h2>${isEdit ? "Görevi düzenle" : "Yeni görev"}</h2>
  <label class="f"><span>Görev</span>${inp("title", "text", "Örn: 30 dk İngilizce")}</label>
  <label class="f"><span>İkon</span>${iconGrid("icon", ICONS, F.icon)}</label>
  <label class="f"><span>Kategori</span>${seg("cat", Object.entries(CATS).map(([k, c]) => [k, c.icon + " " + c.label]).slice(0, 3), F.cat)}<div style="height:6px"></div>${seg("cat", Object.entries(CATS).map(([k, c]) => [k, c.icon + " " + c.label]).slice(3), F.cat)}</label>
  <label class="f"><span>Zorluk</span>${seg("diff", Object.entries(DIFFS).map(([k, d]) => [k, `${d.label} · ${d.xp}`]), F.diff)}</label>
  <label class="f"><span>Tekrar</span>${seg("type", [["daily", "Her gün"], ["weekly", "Belirli günler"], ["once", "Tek sefer"]], F.type)}</label>
  ${F.type === "weekly" ? `<label class="f"><span>Günler</span>${daysSeg("days", F.days)}</label>` : ""}
  ${F.type === "once" ? `<label class="f"><span>Tarih</span>${inp("date", "date")}</label>` : ""}
  <label class="f"><span>Saat (isteğe bağlı)</span>${inp("time", "time")}</label>
  <button class="btn block mt2" data-a="save-task">${isEdit ? "Kaydet" : "Görevi ekle"}</button>
  ${isEdit ? `<button class="btn danger block mt" data-a="del-task">Görevi sil</button>` : ""}`;
}

/* ---------- Spor ---------- */
function renderFit() {
  const fit = S.fitness, p = fit.program;
  if (!p) return `<div class="topbar"><h1>Gelişim</h1></div>
    <div class="card glow center" style="padding:26px 18px">
      <div style="font-size:54px">🏋️</div><h2 class="mt">Önce seni tanıyalım</h2>
      <p class="muted small">10-15 dakikalık bir başlangıç testi: şınav, plank, squat ve dambılla iki hareket. Sonuçlara göre evde, dambıl ve Z barla yapacağın programını çıkarırım.</p>
      <button class="btn block mt" data-a="fit-test">Testi başlat</button>
      <p class="tiny muted mt">Testten önce 5 dk ısın. Ağrı ya da sağlık sorunun varsa zorlama.</p></div>`;
  const k = dkey();
  const last = fit.tests[fit.tests.length - 1];
  const daysSince = Math.floor((parseKey(k) - parseKey(last.date)) / 864e5);
  const next = p.workouts[p.next % p.workouts.length];
  const done = sessionOn(k);
  const g = GOALS[p.goal];
  return `<div class="topbar"><h1>Gelişim</h1><span class="chip">${g.emoji} ${g.label}</span></div>
  ${fit.active ? `<div class="card workout-hero"><div class="row between"><div><div class="tiny muted" style="font-weight:800">DEVAM EDEN</div><h3>${esc(p.workouts.find((w) => w.id === fit.active.workoutId)?.name)}</h3></div><button class="btn sm" data-a="open-session">Devam ▶</button></div></div>`
    : `<div class="card workout-hero">
      <div class="tiny" style="font-weight:800;color:var(--orange)">${done ? "BUGÜN TAMAMLANDI ✓" : isTrainingDay(k) ? "BUGÜN ANTRENMAN GÜNÜ" : "BUGÜN DİNLENME GÜNÜ"}</div>
      <h2 style="margin-top:4px">${done ? "Sıradaki: " : ""}${esc(next.name)}</h2>
      <div class="small muted">${next.exercises.map((e) => exName(e.key, p)).join(" · ")}</div>
      <button class="btn block mt ${done || !isTrainingDay(k) ? "ghost" : "gold"}" data-a="start-workout">${done ? "Ekstra antrenman yap" : isTrainingDay(k) ? "Antrenmanı başlat 🔥" : "Yine de antrenman yap"}</button></div>`}
  ${daysSince >= 35 ? `<div class="card mt" style="border-color:rgba(34,211,238,.5)"><b>📈 Yeniden test zamanı</b><div class="small muted">Son testin ${daysSince} gün önceydi. Gelişimini ölç, programını güncelleyelim.</div><button class="btn sm cyan mt" data-a="fit-test">Testi yap</button></div>` : ""}
  <div class="section-title"><h2>Programın</h2><span class="small muted">${LEVEL_NAMES[p.level]} · ${p.days.map((d) => DAYS[d]).join(", ")}</span></div>
  ${p.workouts.map((w, i) => `<div class="card" style="margin-bottom:10px">
    <div class="row between"><h3>${esc(w.name)}</h3>${i === p.next % p.workouts.length ? `<span class="pill" style="color:var(--orange)">Sıradaki</span>` : ""}</div>
    <ul class="list-plain mt" style="margin-top:6px">${w.exercises.map((e) => `<li class="row between small"><span>${exName(e.key, p)}</span><span class="muted">${targetText(e)}</span></li>`).join("")}</ul></div>`).join("")}
  <div class="section-title"><h2>Test sonuçların</h2><button class="btn sm ghost" data-a="fit-test">Yeniden test</button></div>
  <div class="card">${testTable()}</div>
  <div class="section-title"><h2>Geçmiş</h2><span class="small muted">${fit.sessions.length} antrenman</span></div>
  ${fit.sessions.length ? `<div class="card"><ul class="list-plain">${fit.sessions.slice(-8).reverse().map((s) => `<li class="row between small"><span><b>${esc(s.name)}</b><br><span class="muted">${fmtDate(s.date)}</span></span><span class="muted right">${s.sets} set · ${Math.round(s.dur / 60)} dk<br><span class="xp-tag">+${s.xp} XP</span></span></li>`).join("")}</ul></div>` : `<div class="card empty">Henüz antrenman yok. İlki her zaman en zoru 💪</div>`}
  <p class="tiny muted center mt2">Ağırlıklar tahmini başlangıç önerisidir. İlk antrenmanda formunu bozmadan hedef tekrarı yapabileceğin şekilde ayarla. Uygulama sonra otomatik artırır.</p>`;
}
function testTable() {
  const t = S.fitness.tests;
  const a = t[t.length - 1], b = t.length > 1 ? t[t.length - 2] : null;
  const rows = [["Şınav", "pushups", "tekrar"], ["Plank", "plank", "sn"], ["Squat (60 sn)", "squats", "tekrar"], ["Row", "rowR", "tekrar", "rowW"], ["Omuz press", "pressR", "tekrar", "pressW"], ["Kilo", "weight", "kg"]];
  return `<ul class="list-plain">${rows.map(([n, k, u, wk]) => {
    const diff = b && a[k] != null && b[k] != null ? a[k] - b[k] : null;
    return `<li class="row between small"><span>${n}${wk ? ` <span class="muted">(${a[wk]} kg)</span>` : ""}</span><span><b>${a[k] ?? "—"}</b> <span class="muted">${u}</span>${diff ? ` <span class="${(k === "weight" ? -diff : diff) > 0 ? "green" : "red"}">${diff > 0 ? "+" : ""}${diff}</span>` : ""}</span></li>`;
  }).join("")}</ul><div class="tiny muted mt">Test: ${fmtDate(a.date)}</div>`;
}

let swTimer = null;
function testForm() {
  const last = S.fitness.tests[S.fitness.tests.length - 1];
  return `<div class="row between"><h2>Başlangıç testi</h2><button class="icon-btn" data-a="close-sheet">✕</button></div>
  <p class="small muted">Önce 5 dk ısın: kol çevirme, jumping jack, birkaç squat. Her testte formu bozmadan yapabildiğin kadar yap, testler arasında 2-3 dk dinlen.</p>
  <h3 class="mt2">1 · Hakkında</h3>
  <div class="row"><label class="f grow"><span>Yaş</span>${inp("age", "number")}</label><label class="f grow"><span>Boy (cm)</span>${inp("height", "number")}</label><label class="f grow"><span>Kilo (kg)</span>${inp("weight", "number")}</label></div>
  <label class="f"><span>Hedefin</span>${seg("goal", Object.entries(GOALS).map(([k, g]) => [k, g.emoji + " " + g.label]), F.goal)}</label>
  <label class="f"><span>Hangi günler antrenman yapabilirsin? (2-5 gün)</span>${daysSeg("days", F.days)}</label>
  <h3 class="mt2">2 · Vücut ağırlığı testleri</h3>
  <label class="f"><span>Maksimum şınav (düz şınav; yapamıyorsan dizüstü yapıp yanına not et)</span>${inp("pushups", "number", "tekrar")}</label>
  <label class="f"><span>Plank süresi (sn)</span><div class="row">${inp("plank", "number", "saniye")}<button class="btn sm cyan" data-a="sw-plank" style="white-space:nowrap">${swTimer?.kind === "plank" ? "⏹ Durdur" : "⏱ Başlat"}</button></div>
    ${swTimer?.kind === "plank" ? `<div class="timer-big" id="sw-disp">0</div>` : ""}</label>
  <label class="f"><span>60 saniyede squat (vücut ağırlığı)</span><div class="row">${inp("squats", "number", "tekrar")}<button class="btn sm cyan" data-a="cd-squat" style="white-space:nowrap">${swTimer?.kind === "squat" ? "⏹ Durdur" : "⏱ 60 sn"}</button></div>
    ${swTimer?.kind === "squat" ? `<div class="timer-big" id="sw-disp">60</div>` : ""}</label>
  <h3 class="mt2">3 · Dambıl testleri</h3>
  <p class="small muted">Rahat 8-15 tekrar yapabileceğini düşündüğün bir ağırlık seç, formu bozulana kadar tekrar yap. Buradan kaldırabileceğin maksimum ağırlığı tahmin ederim.</p>
  <div class="row"><label class="f grow"><span>Tek kol row — kg</span>${inp("rowW", "number", "kg")}</label><label class="f grow"><span>Tekrar</span>${inp("rowR", "number", "tekrar")}</label></div>
  <div class="row"><label class="f grow"><span>Omuz press — kg / dambıl</span>${inp("pressW", "number", "kg")}</label><label class="f grow"><span>Tekrar</span>${inp("pressR", "number", "tekrar")}</label></div>
  <label class="f"><span>Z bar boş ağırlığı (bilmiyorsan 7 bırak)</span>${inp("barW", "number", "7")}</label>
  ${last ? `<p class="tiny muted mt">Önceki test: şınav ${last.pushups}, plank ${last.plank} sn, squat ${last.squats}</p>` : ""}
  <button class="btn block mt2 green" data-a="fit-save">Programımı oluştur ⚡</button>
  <div style="height:20px"></div>`;
}

function sessionView() {
  const a = S.fitness.active, p = S.fitness.program;
  const w = p.workouts.find((x) => x.id === a.workoutId);
  const doneSets = a.ex.reduce((n, e) => n + e.sets.filter((s) => s.done).length, 0);
  const totalSets = a.ex.reduce((n, e) => n + e.sets.length, 0);
  return `<div class="row between"><div><div class="tiny muted" style="font-weight:800">ANTRENMAN · <span data-since="${a.startedAt}">${mmss(Date.now() - a.startedAt)}</span></div><h2>${esc(w.name)}</h2></div>
    <button class="icon-btn" data-a="close-sheet">⌄</button></div>
  <div class="xpbar"><div style="width:${Math.round((doneSets / totalSets) * 100)}%"></div></div>
  <div class="small muted" style="margin-top:6px">${doneSets}/${totalSets} set</div>
  <details class="card mt" ${doneSets ? "" : "open"}><summary style="font-weight:800">🔥 Isınma (5 dk)</summary><ul class="small muted" style="margin:8px 0 0;padding-left:18px">${WARMUP.map((x) => `<li>${x}</li>`).join("")}</ul></details>
  <div class="mt">${a.ex.map((le, i) => {
    const e = w.exercises[i];
    const load = EX[e.key].load;
    const ph = load === "time" ? e.target : e.repMin + "-" + e.repMax;
    return `<div class="ex"><div class="row between"><div class="name">${exName(e.key, p)}</div><span class="pill">${targetText(e)}</span></div>
      <div class="tiny muted" style="margin-top:3px">${EX[e.key].tip}</div>
      <div class="set-head mt" style="margin-top:10px"><span>Set</span><span>${load === "time" ? "Süre (sn)" : "Tekrar"}</span><span>${load === "db" || load === "bar" ? loadLabel(e.key) : ""}</span><span></span></div>
      <div class="sets" style="margin-top:4px">${le.sets.map((s, j) => `<div class="set ${s.done ? "done" : ""}">
        <span class="n">${j + 1}</span>
        <input type="number" inputmode="numeric" data-set="${i}.${j}.r" value="${esc(s.r)}" placeholder="${ph}">
        ${load === "db" || load === "bar" ? `<input type="number" inputmode="decimal" data-set="${i}.${j}.w" value="${esc(s.w)}" placeholder="kg">` : `<span class="muted center small">—</span>`}
        <button class="ok" data-a="set-done" data-i="${i}" data-j="${j}">${s.done ? "✓" : ""}</button></div>`).join("")}</div></div>`;
  }).join("")}</div>
  <button class="btn block green mt2" data-a="finish-workout">Antrenmanı bitir 🏁</button>
  <button class="btn block danger mt" data-a="cancel-workout">Antrenmanı iptal et</button>
  <div style="height:90px"></div>`;
}

/* ---------- Ödüller ---------- */
function renderRewards() {
  const lvl = levelInfo(S.xp).level;
  const items = S.rewards.map((r) => {
    const claimed = (r.claims || []).length > 0;
    let status, action = "";
    if (r.mode === "level") {
      const open = lvl >= r.level;
      status = `<div class="tiny muted">Level ${r.level}'da açılır${r.repeat ? " · tekrarlanabilir" : ""}</div><div class="progress-mini"><div style="width:${Math.min(100, Math.round((lvl / r.level) * 100))}%"></div></div>`;
      if (open && (!claimed || r.repeat)) action = `<button class="btn sm gold" data-a="claim" data-id="${r.id}">Al 🎉</button>`;
      else if (claimed) action = `<span class="pill green">Alındı ✓</span>`;
      else action = `<span class="pill">🔒 Lv ${r.level}</span>`;
      return `<div class="card reward ${open ? "" : "locked"}" data-a="edit-reward" data-id="${r.id}"><div class="ic">${r.icon}</div><div class="grow"><b>${esc(r.title)}</b>${status}</div>${action}</div>`;
    }
    status = `<div class="tiny muted">🪙 ${r.cost} altın${r.repeat ? " · tekrarlanabilir" : ""}${claimed ? ` · ${r.claims.length} kez alındı` : ""}</div><div class="progress-mini"><div style="width:${Math.min(100, Math.round((S.gold / r.cost) * 100))}%"></div></div>`;
    if (claimed && !r.repeat) action = `<span class="pill green">Alındı ✓</span>`;
    else action = `<button class="btn sm gold" data-a="claim" data-id="${r.id}" ${S.gold >= r.cost ? "" : "disabled"}>Satın al</button>`;
    return `<div class="card reward ${S.gold >= r.cost || claimed ? "" : "locked"}" data-a="edit-reward" data-id="${r.id}"><div class="ic">${r.icon}</div><div class="grow"><b>${esc(r.title)}</b>${status}</div>${action}</div>`;
  });
  return `<div class="topbar"><div class="row"><button class="icon-btn" data-a="go-me" aria-label="Geri">‹</button><h1>Ödüller</h1></div><span class="chip">Altın <b>${S.gold}</b></span></div>
    <p class="muted small" style="margin-top:-6px">Kendine söz ver: hak edince al. Her görev XP'nin yarısı kadar altın kazandırır.</p>
    <div class="mt">${items.join("") || `<div class="card empty"><div class="e">🎁</div>Henüz ödül yok.</div>`}</div>
    <button class="btn ghost block mt" data-a="add-reward">＋ Yeni ödül</button>`;
}
function rewardForm() {
  return `<h2>${F.id ? "Ödülü düzenle" : "Yeni ödül"}</h2>
  <label class="f"><span>Ödül</span>${inp("title", "text", "Örn: Sevdiğim yerden burger")}</label>
  <label class="f"><span>İkon</span>${iconGrid("icon", REWARD_ICONS, F.icon)}</label>
  <label class="f"><span>Nasıl açılsın?</span>${seg("mode", [["level", "⭐ Level ile"], ["gold", "🪙 Altınla al"]], F.mode)}</label>
  ${F.mode === "level" ? `<label class="f"><span>Hangi level'da?</span>${inp("level", "number", "5")}</label>` : `<label class="f"><span>Fiyat (altın)</span>${inp("cost", "number", "150")}</label>`}
  <label class="f"><span>Tekrar alınabilir mi?</span>${seg("repeat", [["0", "Tek sefer"], ["1", "Tekrarlanabilir"]], F.repeat)}</label>
  <button class="btn block mt2 gold" data-a="save-reward">Kaydet</button>
  ${F.id ? `<button class="btn danger block mt" data-a="del-reward">Ödülü sil</button>` : ""}`;
}

/* ---------- Ben ---------- */
function renderMe() {
  const li = levelInfo(S.xp), st = streakInfo();
  const k = dkey();
  const week = Array.from({ length: 7 }, (_, i) => addDays(k, i - 6)).map((date) => ({ date, ...dayStat(date) }));
  const openRewards = S.rewards.filter((r) => (r.mode === "level" ? li.level >= r.level : S.gold >= r.cost) && (!(r.claims || []).length || r.repeat)).length;
  return `<div class="topbar"><h1>${esc(S.profile.name || "Ben")}</h1><button class="icon-btn" data-a="settings" aria-label="Ayarlar">${icon("gear", "currentColor", 2)}</button></div>
  <div class="card room-card">${roomHtml({ editable: true })}
    <div class="room-info"><div class="row between"><span class="title-badge">LV ${li.level} · ${titleOf(li.level)}</span><span class="tiny muted">${S.xp} toplam XP</span></div>
    ${xpBlocks(li.pct)}
    <div class="tiny muted">Sıradaki unvan: <b style="color:var(--ink)">${titleOf(Math.floor((li.level - 1) / 5) * 5 + 6)}</b> (Lv ${Math.floor((li.level - 1) / 5) * 5 + 6})${li.level < 5 ? " · Lv 3'te filiz, Lv 5'te bitkin gelir" : ""}</div>
    <div class="tiny muted">Bugünün kıyafeti: <b style="color:var(--ink)">${OUTFITS[outfitFor(S.avatar, dkey())].label}</b></div></div></div>
  <button class="card row mt" data-a="go-rewards" style="width:100%;text-align:left;color:var(--ink)"><span style="color:var(--acc)">${icon("gift", "currentColor", 3)}</span><div class="grow"><b class="px-font" style="font-size:16px">Ödüller</b><div class="tiny muted">${S.gold} altın · ${openRewards} ödül alınabilir</div></div><span class="muted px-font">›</span></button>
  <div class="section-title"><h2>İstatistik</h2></div>
  <div class="stat-grid">
    <div class="stat"><b>${st.total}</b><span>Mevcut seri</span></div>
    <div class="stat"><b>${S.stats.bestStreak}</b><span>En iyi seri</span></div>
    <div class="stat"><b>${S.stats.tasksDone}</b><span>Tamamlanan görev</span></div>
    <div class="stat"><b>${S.stats.workouts}</b><span>Antrenman</span></div>
    <div class="stat"><b>${S.stats.focusMin}</b><span>Odak dakikası</span></div>
    <div class="stat"><b>${S.stats.perfectDays}</b><span>Kusursuz gün</span></div>
  </div>
  <div class="section-title"><h2>Son 7 gün</h2></div>
  <div class="card"><div class="bars">${week.map((w) => {
    const pct = w.s ? Math.round((w.d / w.s) * 100) : 0;
    return `<div class="b ${w.date === k ? "today" : ""}"><span class="tiny">${w.s ? pct + "%" : "–"}</span><i style="height:${Math.max(4, pct)}%;${pct >= 60 ? "" : "opacity:.45"}"></i><span>${DAYS[wday(w.date)]}</span></div>`;
  }).join("")}</div></div>
  <div class="section-title"><h2>Rozetler</h2><span class="small muted">${Object.keys(S.badges).length}/${BADGES.length}</span></div>
  <div class="badges">${BADGES.map((b) => `<div class="badge ${S.badges[b.id] ? "got" : "locked"}"><div class="e">${b.e}</div><div class="n">${b.n}</div></div>`).join("")}</div>
  <div class="section-title"><h2>Bulut</h2></div>
  ${cloudCard()}
  <div class="section-title"><h2>Bildirimler</h2></div>
  ${notifyCard()}
  <div class="section-title"><h2>Veriler</h2></div>
  <div class="card stack">
    <div class="small muted">Verilerin sadece bu telefonda duruyor. Ara sıra yedek al (iCloud Drive'a kaydedebilirsin).</div>
    <div class="row"><button class="btn ghost grow" data-a="export">⬇️ Yedekle</button><button class="btn ghost grow" data-a="import">⬆️ Geri yükle</button></div>
  </div>
  <p class="tiny muted center mt2">Bir Ben · v2.0</p>
  <input type="file" id="import-file" accept="application/json,.json" class="hidden">`;
}
function cloudCard() {
  if (!sb) return `<div class="card small muted">Bulut kütüphanesi yüklenemedi. İnternet bağlantını kontrol edip uygulamayı yeniden aç.</div>`;
  if (!cloud.ready) return `<div class="card small muted">Bulut kontrol ediliyor…</div>`;
  if (!cloud.user) return `<div class="card stack"><div><b>☁️ Bulut kaydı kapalı</b><div class="small muted">Giriş yaparsan her değişiklik otomatik olarak buluta kaydedilir. Telefon değişse de verilerin kaybolmaz.</div></div>
    <button class="btn cyan block" data-a="cloud-open">Giriş yap / Hesap oluştur</button></div>`;
  const t = cloud.lastSync ? new Date(cloud.lastSync).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }) : "—";
  return `<div class="card stack"><div class="row between"><div class="grow"><b>☁️ Bulut kaydı açık</b><div class="small muted">${esc(cloud.user.email)}</div></div><span class="pill ${cloud.error ? "red" : "green"}">${cloud.error ? "Hata" : "Senkron"}</span></div>
    <div class="small muted">Son senkron: ${t}${cloud.error ? `<br><span class="red">${esc(cloud.error)}</span>` : ""}</div>
    <div class="row"><button class="btn ghost grow sm" data-a="cloud-sync">🔄 Şimdi senkronize et</button><button class="btn ghost sm" data-a="cloud-out">Çıkış</button></div></div>`;
}
const pushReady = () => S.notify.enabled && typeof Notification !== "undefined" && Notification.permission === "granted";
function notifyCard() {
  if (!cloud.user) return `<div class="card small muted">🔔 Bildirimler için önce yukarıdan buluta giriş yap.</div>`;
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  if (!pushReady()) return `<div class="card stack"><div><b>🔔 Bildirimler kapalı</b><div class="small muted">Sabah planı, akşam "serin tehlikede" uyarısı, odak bitişi ve Instagram uyarısı için aç.</div></div>
    ${standalone ? "" : `<div class="note">Bildirimler sadece <b>ana ekrandaki ikondan</b> açılan uygulamada çalışır (iOS 16.4+).</div>`}
    <button class="btn cyan block" data-a="push-on">🔔 Bildirimleri aç</button></div>`;
  const n = S.notify;
  return `<div class="card stack"><div class="row between"><div class="grow"><b>🔔 Bildirimler açık</b>
    <div class="small muted">${n.morningOn ? `☀️ ${n.morning}` : ""} ${n.eveningOn ? `· 🌙 ${n.evening}` : ""} ${n.ig.enabled ? `· 📵 Instagram ${n.ig.start}-${n.ig.end}, ${n.ig.limit} dk` : ""}</div></div><span class="pill green">Açık</span></div>
    <div class="row"><button class="btn ghost grow sm" data-a="notify-open">⚙️ Ayarlar & Instagram</button><button class="btn ghost sm" data-a="push-test">Test</button></div></div>`;
}
function notifyForm() {
  const hookUrl = (e) => `${FN}?a=hook&t=${S.notify.hookToken}&e=${e}`;
  return `<div class="row between"><h2>🔔 Bildirim ayarları</h2><button class="icon-btn" data-a="close-sheet">✕</button></div>
  <h3 class="mt2">Günlük hatırlatmalar</h3>
  <label class="f"><span>☀️ Sabah planı</span><div class="row">${inp("morning", "time")}${seg("morningOn", [["1", "Açık"], ["0", "Kapalı"]], F.morningOn)}</div></label>
  <label class="f"><span>🌙 Akşam kontrolü (görev kaldıysa)</span><div class="row">${inp("evening", "time")}${seg("eveningOn", [["1", "Açık"], ["0", "Kapalı"]], F.eveningOn)}</div></label>
  <h3 class="mt2">📵 Instagram uyarısı</h3>
  <p class="small muted">Bu saat aralığında Instagram'ı açıp belirlediğin süre boyunca kapatmazsan bildirim gelir. 10 dk sonra bir kez daha hatırlatır.</p>
  <label class="f"><span>Uyarı</span>${seg("igOn", [["1", "Açık"], ["0", "Kapalı"]], F.igOn)}</label>
  <div class="row"><label class="f grow"><span>Başlangıç</span>${inp("igStart", "time")}</label><label class="f grow"><span>Bitiş</span>${inp("igEnd", "time")}</label></div>
  <label class="f"><span>Kaç dakika sonra uyarsın?</span>${seg("igLimit", [["10", "10 dk"], ["15", "15 dk"], ["20", "20 dk"], ["30", "30 dk"]], F.igLimit)}</label>
  <button class="btn block mt2" data-a="notify-save">Kaydet</button>
  <h3 class="mt2">📲 Kestirme kurulumu (bir kez)</h3>
  <div class="note">iPhone'un Instagram'ı ne zaman açıp kapattığını uygulamaya bildirmesi için <b>Kestirmeler</b> uygulamasında 2 otomasyon kuracaksın:</div>
  <ol class="small" style="padding-left:18px;line-height:1.6">
    <li><b>Kestirmeler</b> → alttan <b>Otomasyon</b> → sağ üst <b>＋</b></li>
    <li><b>Uygulama</b> → <b>Instagram</b>'ı seç → sadece <b>Açıldığında</b> işaretli olsun → <b>Hemen Çalıştır</b> seç → <b>İleri</b></li>
    <li><b>Yeni Boş Otomasyon</b> → eylem ara: <b>"URL'nin İçeriğini Al"</b> → URL kısmına aşağıdaki <b>AÇILIŞ</b> linkini yapıştır → <b>Bitti</b></li>
    <li>Aynısını tekrarla, bu sefer sadece <b>Kapandığında</b> işaretli ve <b>KAPANIŞ</b> linkiyle.</li>
  </ol>
  <label class="f"><span>AÇILIŞ linki</span><div class="row"><input type="text" readonly value="${esc(hookUrl("open"))}"><button class="btn sm cyan" data-a="copy" data-v="${esc(hookUrl("open"))}">Kopyala</button></div></label>
  <label class="f"><span>KAPANIŞ linki</span><div class="row"><input type="text" readonly value="${esc(hookUrl("close"))}"><button class="btn sm cyan" data-a="copy" data-v="${esc(hookUrl("close"))}">Kopyala</button></div></label>
  <p class="tiny muted">Bu linkler sana özel, kimseyle paylaşma. Yenilemek istersen: <a href="#" data-a="hook-new" style="color:var(--cyan)">yeni link üret</a></p>
  <button class="btn ghost block mt" data-a="push-off">Bildirimleri kapat</button>
  <div style="height:20px"></div>`;
}
const newToken = () => (crypto.randomUUID?.() || uid() + uid() + uid()).replaceAll("-", "");
function b64ToU8(b64) {
  const pad = "=".repeat((4 - (b64.length % 4)) % 4);
  const raw = atob((b64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}
function cloudForm() {
  return `<h2>☁️ Bulut hesabı</h2>
  <p class="small muted">Tek bir hesap yeter. İlk sefer "Hesap oluştur", sonraki cihazlarda "Giriş yap".</p>
  <label class="f"><span>E-posta</span>${inp("email", "email", "ornek@mail.com", 'autocomplete="email" autocapitalize="off"')}</label>
  <label class="f"><span>Şifre (en az 6 karakter)</span>${inp("pw", "password", "", 'autocomplete="current-password"')}</label>
  <div class="row mt2"><button class="btn cyan grow" data-a="cloud-in">Giriş yap</button><button class="btn ghost grow" data-a="cloud-up">Hesap oluştur</button></div>`;
}
function settingsForm() {
  return `<h2>Ayarlar</h2>
  <label class="f"><span>Adın</span>${inp("name")}</label>
  <label class="f"><span>Tema</span>${seg("theme", [["auto", "Otomatik"], ["light", "Gündüz"], ["dark", "Gece"]], F.theme)}</label>
  <div class="note mt">Otomatikte <b>${esc(S.prefs.place || "konumun")}</b> için gün doğumunda (${sunText(S.prefs).rise}) gündüz temasına, gün batımında (${sunText(S.prefs).set}) gece temasına geçer.
  <div class="mt" style="margin-top:8px"><button class="btn sm ghost" data-a="geo">Konumumu kullan</button></div></div>
  <button class="btn block mt" data-a="save-settings">Kaydet</button>
  <div class="note mt2">Uygulamayı iPhone'da tam ekran kullanmak için: Safari'de paylaş ⬆️ → <b>Ana Ekrana Ekle</b>.</div>
  <button class="btn danger block mt2" data-a="reset">Tüm verileri sıfırla</button>`;
}

/* ================= OLAYLAR ================= */
const A = {
  "close-sheet": () => { if (swTimer) { clearInterval(swTimer.id); swTimer = null; } closeSheet(); render(); },
  "close-lvl": (el) => el.closest(".levelup").remove(),
  seg: (el) => { F[el.dataset.k] = el.dataset.v; rerenderSheet() || (sheetFn ? null : render()); },
  dayt: (el) => {
    const k = el.dataset.k, v = +el.dataset.v;
    F[k] = F[k] || [];
    F[k] = F[k].includes(v) ? F[k].filter((x) => x !== v) : [...F[k], v];
    if (sheetFn) rerenderSheet(); else render();
  },
  /* karşılama */
  "onb-next": () => {
    if (UI.onbStep === 0) {
      if (!String(F.name || "").trim()) { toast("Bir isim yaz 🙂"); return; }
      S.profile.name = F.name.trim();
    }
    UI.onbStep++;
    render();
  },
  starter: (el) => {
    const i = +el.dataset.i;
    F.starters = F.starters.includes(i) ? F.starters.filter((x) => x !== i) : [...F.starters, i];
    render();
  },
  "onb-finish": () => {
    (F.starters || []).forEach((i) => S.tasks.push({ id: uid(), ...STARTERS[i], type: "daily", createdAt: dkey() }));
    S.rewards = [
      { id: uid(), title: "1 bölüm dizi / film", icon: "📺", mode: "gold", cost: 120, repeat: true, claims: [] },
      { id: uid(), title: "Sevdiğim yerden yemek", icon: "🍔", mode: "level", level: 5, repeat: false, claims: [] },
      { id: uid(), title: "Kendime bir hediye", icon: "🛍️", mode: "level", level: 10, repeat: false, claims: [] },
    ];
    S.onboarded = true;
    F = {};
    save();
    render();
    confetti();
  },
  /* görevler */
  toggle: (el) => toggleTask(el.dataset.id),
  "add-task": () => { F = { title: "", icon: "🎯", cat: "kisisel", diff: "2", type: "daily", days: [], date: dkey(), time: "" }; openSheet(taskForm); },
  "edit-task": (el) => { const t = S.tasks.find((x) => x.id === el.dataset.id); F = { ...t, diff: String(t.diff), days: [...(t.days || [])] }; openSheet(taskForm); },
  "save-task": () => {
    if (!String(F.title || "").trim()) return toast("Görev adı yaz");
    if (F.type === "weekly" && !F.days.length) return toast("En az bir gün seç");
    const data = { title: F.title.trim(), icon: F.icon, cat: F.cat, diff: +F.diff, type: F.type, days: F.type === "weekly" ? F.days : [], date: F.type === "once" ? F.date || dkey() : null, time: F.time || "" };
    if (F.id) Object.assign(S.tasks.find((x) => x.id === F.id), data);
    else S.tasks.push({ id: uid(), createdAt: dkey(), ...data });
    save(); closeSheet(); render(); toast(F.id ? "Kaydedildi" : "Görev eklendi 🗡️");
  },
  "del-task": () => {
    if (!confirm("Bu görev silinsin mi? Geçmiş kayıtların korunur.")) return;
    const t = S.tasks.find((x) => x.id === F.id);
    t.deletedAt = dkey();
    if (t.createdAt === dkey()) S.tasks = S.tasks.filter((x) => x.id !== F.id);
    save(); closeSheet(); render();
  },
  /* odak */
  "focus-open": () => {
    F = { min: "25" };
    openSheet(() => `<h2>🧠 Odak modu</h2><p class="small muted">Telefonu bırak, tek işe odaklan. Bitince XP kazanırsın. Süre boyunca uygulamayı kapatabilirsin; sayaç devam eder.</p>
      <label class="f"><span>Süre</span>${seg("min", [["15", "15 dk"], ["25", "25 dk"], ["45", "45 dk"], ["60", "60 dk"]], F.min)}</label>
      <div class="center mt2"><div class="timer-big">${pad(F.min)}:00</div><div class="xp-tag">+${focusXp(+F.min)} XP</div></div>
      <button class="btn block cyan mt2" data-a="focus-start">Başlat</button>`);
  },
  "focus-start": () => {
    S.focus = { min: +F.min, endAt: Date.now() + F.min * 60000 };
    save(); closeSheet(); render();
    if (pushReady()) fn("schedule", { at: new Date(S.focus.endAt).toISOString(), tag: "focus", title: "🧠 Odak süresi bitti!", body: `+${focusXp(S.focus.min)} XP seni bekliyor. Uygulamaya girip al.` }).catch(() => {});
  },
  "focus-cancel": () => {
    if (!confirm("Odak oturumunu bırakmak istiyor musun? XP kazanılmaz.")) return;
    S.focus = null; save(); render();
    if (pushReady()) fn("cancel", { tag: "focus" }).catch(() => {});
  },
  "focus-claim": () => {
    const m = S.focus.min;
    S.focus = null;
    S.stats.focusSessions++;
    S.stats.focusMin += m;
    grant(focusXp(m), Math.ceil(focusXp(m) / 2), "Odak");
    confetti();
    render();
  },
  /* ödüller */
  "add-reward": () => { F = { title: "", icon: "🎁", mode: "gold", level: "", cost: "", repeat: "0" }; openSheet(rewardForm); },
  "edit-reward": (el, e) => {
    if (e.target.closest("[data-a=claim]")) return;
    const r = S.rewards.find((x) => x.id === el.dataset.id);
    F = { ...r, repeat: r.repeat ? "1" : "0", level: r.level ?? "", cost: r.cost ?? "" };
    openSheet(rewardForm);
  },
  "save-reward": () => {
    if (!String(F.title || "").trim()) return toast("Ödül adı yaz");
    const data = { title: F.title.trim(), icon: F.icon, mode: F.mode, level: F.mode === "level" ? Math.max(2, +F.level || 5) : null, cost: F.mode === "gold" ? Math.max(1, +F.cost || 100) : null, repeat: F.repeat === "1" };
    if (F.id) Object.assign(S.rewards.find((x) => x.id === F.id), data);
    else S.rewards.push({ id: uid(), claims: [], ...data });
    save(); closeSheet(); render();
  },
  "del-reward": () => { if (confirm("Ödül silinsin mi?")) { S.rewards = S.rewards.filter((x) => x.id !== F.id); save(); closeSheet(); render(); } },
  claim: (el) => {
    const r = S.rewards.find((x) => x.id === el.dataset.id);
    if (r.mode === "gold") {
      if (S.gold < r.cost) return;
      if (!confirm(`"${r.title}" için ${r.cost} altın harcansın mı?`)) return;
      S.gold -= r.cost;
    }
    r.claims = [...(r.claims || []), Date.now()];
    S.stats.rewardsClaimed++;
    afterChange();
    confetti();
    toast(`${r.icon} Afiyet olsun, hak ettin!`, "gold");
    render();
  },
  /* spor */
  "fit-test": () => {
    const last = S.fitness.tests[S.fitness.tests.length - 1];
    const p = S.fitness.program;
    F = last ? { age: last.age, height: last.height, weight: last.weight, goal: p?.goal || "kas", days: [...(p?.days || [0, 2, 4])], barW: last.barW, rowW: last.rowW, pressW: last.pressW } : { goal: "kas", days: [0, 2, 4], barW: 7 };
    openSheet(testForm, true);
  },
  "sw-plank": () => stopwatch("plank"),
  "cd-squat": () => stopwatch("squat"),
  "fit-save": () => {
    const n = (k) => (F[k] === "" || F[k] == null ? null : +String(F[k]).replace(",", "."));
    const t = { date: dkey(), age: n("age"), height: n("height"), weight: n("weight"), pushups: n("pushups"), plank: n("plank"), squats: n("squats"), rowW: n("rowW"), rowR: n("rowR"), pressW: n("pressW"), pressR: n("pressR"), barW: n("barW") || 7 };
    const missing = [["pushups", "şınav"], ["plank", "plank"], ["squats", "squat"], ["rowW", "row ağırlığı"], ["rowR", "row tekrarı"], ["pressW", "press ağırlığı"], ["pressR", "press tekrarı"]].filter(([k]) => t[k] == null);
    if (missing.length) return toast("Eksik: " + missing.map((m) => m[1]).join(", "));
    if (F.days.length < 2 || F.days.length > 5) return toast("2 ile 5 arasında gün seç");
    if (swTimer) { clearInterval(swTimer.id); swTimer = null; }
    S.fitness.tests.push(t);
    S.fitness.program = generateProgram(t, F.goal, F.days);
    const isFirst = S.fitness.tests.length === 1;
    grant(isFirst ? 50 : 40, 20, "Test");
    const p = S.fitness.program;
    F = {};
    openSheet(() => `<div class="center"><div style="font-size:54px">📋</div><h2>Programın hazır!</h2>
      <p class="muted small">Seviye: <b class="cyan">${LEVEL_NAMES[p.level]}</b> · Hedef: <b>${GOALS[p.goal].label}</b><br>Günler: ${p.days.map((d) => DAYS[d]).join(", ")}</p></div>
      ${p.workouts.map((w) => `<div class="card mt"><h3>${esc(w.name)}</h3><ul class="list-plain">${w.exercises.map((e) => `<li class="row between small"><span>${exName(e.key, p)}</span><span class="muted">${targetText(e)}</span></li>`).join("")}</ul></div>`).join("")}
      <div class="note mt">Ağırlıklar tahmini. Bir sette hedef tekrarın üst sınırını tüm setlerde yaparsan uygulama sonraki antrenmanda ağırlığı artırır.</div>
      <button class="btn block mt2" data-a="close-sheet">Anladım 💪</button>`, true);
  },
  "start-workout": () => {
    const p = S.fitness.program;
    const w = p.workouts[p.next % p.workouts.length];
    S.fitness.active = {
      workoutId: w.id, startedAt: Date.now(),
      ex: w.exercises.map((e) => ({ key: e.key, sets: Array.from({ length: e.sets }, () => ({ r: "", w: e.weight ?? "", done: false })) })),
    };
    save();
    openSheet(sessionView, true);
  },
  "open-session": () => openSheet(sessionView, true),
  "set-done": (el) => {
    const a = S.fitness.active, i = +el.dataset.i, j = +el.dataset.j;
    const s = a.ex[i].sets[j];
    const w = S.fitness.program.workouts.find((x) => x.id === a.workoutId);
    const e = w.exercises[i];
    s.done = !s.done;
    if (s.done) {
      if (s.r === "") s.r = String(EX[e.key].load === "time" ? e.target : e.repMin);
      startRest(e.rest);
    }
    save();
    rerenderSheet();
  },
  "rest-add": () => { UI.restEnd += 15000; },
  "rest-skip": () => { UI.restEnd = 0; $("#rest")?.remove(); },
  "finish-workout": () => {
    const a = S.fitness.active, p = S.fitness.program;
    const sets = a.ex.reduce((n, e) => n + e.sets.filter((s) => s.done).length, 0);
    if (!sets) return toast("Henüz hiç set işaretlemedin");
    if (!confirm("Antrenman bitsin mi?")) return;
    const w = p.workouts.find((x) => x.id === a.workoutId);
    const changes = applyProgression(p, a.workoutId, a.ex);
    const xp = Math.round(Math.min(120, 50 + sets * 3) * multiplier());
    const vol = a.ex.reduce((v, e) => v + e.sets.filter((s) => s.done).reduce((x, s) => x + (+s.r || 0) * (+s.w || 0), 0), 0);
    const dur = Math.round((Date.now() - a.startedAt) / 1000);
    S.fitness.sessions.push({ date: dkey(), workoutId: a.workoutId, name: w.name, sets, dur, vol, xp, ex: a.ex.map((e) => ({ key: e.key, sets: e.sets.filter((s) => s.done).map((s) => ({ r: +s.r || 0, w: +s.w || 0 })) })) });
    S.fitness.active = null;
    p.next++;
    S.stats.workouts++;
    UI.restEnd = 0; $("#rest")?.remove();
    grant(xp, Math.ceil(xp / 2), "Antrenman");
    confetti();
    openSheet(() => `<div class="center"><div style="font-size:60px">🏆</div><h2>Antrenman tamam!</h2>
      <div class="stat-grid mt"><div class="stat"><b>${sets}</b><span>Set</span></div><div class="stat"><b>${Math.round(dur / 60)} dk</b><span>Süre</span></div>
      <div class="stat"><b>${Math.round(vol)}</b><span>Toplam hacim (kg)</span></div><div class="stat"><b class="cyan">+${xp}</b><span>XP</span></div></div></div>
      ${changes.length ? `<div class="card mt"><b>📈 Sonraki antrenmanda artış</b><ul class="list-plain small">${changes.map((c) => `<li>${esc(c)}</li>`).join("")}</ul></div>` : `<div class="note mt">Tüm setlerde hedef tekrarın üst sınırına ulaşınca ağırlık artacak. Devam!</div>`}
      <button class="btn block mt2" data-a="close-sheet">Süper 💪</button>`, true);
  },
  "cancel-workout": () => {
    if (!confirm("Antrenman iptal edilsin mi? Kaydedilmez.")) return;
    S.fitness.active = null; UI.restEnd = 0; $("#rest")?.remove();
    save(); closeSheet(); render();
  },
  /* ayarlar & veri */
  "push-on": async (el) => {
    if (!cloud.user) return toast("Önce buluta giriş yap");
    if (typeof Notification === "undefined" || !("PushManager" in window)) return toast("Bildirim desteklenmiyor. Uygulamayı ana ekrandaki ikondan aç (iOS 16.4+).");
    const perm = await Notification.requestPermission();
    if (perm !== "granted") return toast("İzin verilmedi. iPhone Ayarlar → Bildirimler → Bir Ben'den açabilirsin.");
    el.disabled = true;
    try {
      const { publicKey } = await fn("vapid", null, false);
      const reg = await navigator.serviceWorker.ready;
      let sub = await reg.pushManager.getSubscription();
      if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToU8(publicKey) });
      await fn("subscribe", { sub: sub.toJSON() });
      S.notify.enabled = true;
      if (!S.notify.hookToken) S.notify.hookToken = newToken();
      save();
      toast("🔔 Bildirimler açıldı");
      render();
    } catch (e) { toast("⚠️ " + e.message); el.disabled = false; }
  },
  "push-test": async (el) => {
    el.disabled = true;
    try { const r = await fn("test", {}); toast(r.sent ? "🔔 Test bildirimi gönderildi" : "⚠️ Abonelik bulunamadı, bildirimleri yeniden aç"); if (!r.sent) { S.notify.enabled = false; save(); render(); } }
    catch (e) { toast("⚠️ " + e.message); }
    el.disabled = false;
  },
  "push-off": async () => {
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      if (sub) { await fn("unsubscribe", { endpoint: sub.endpoint }).catch(() => {}); await sub.unsubscribe(); }
    } catch {}
    S.notify.enabled = false; save(); closeSheet(); render(); toast("Bildirimler kapatıldı");
  },
  "notify-open": () => {
    const n = S.notify;
    if (!n.hookToken) { n.hookToken = newToken(); save(); }
    F = { morning: n.morning, evening: n.evening, morningOn: n.morningOn ? "1" : "0", eveningOn: n.eveningOn ? "1" : "0", igOn: n.ig.enabled ? "1" : "0", igStart: n.ig.start, igEnd: n.ig.end, igLimit: String(n.ig.limit) };
    openSheet(notifyForm, true);
  },
  "notify-save": () => {
    Object.assign(S.notify, { morning: F.morning || "08:30", evening: F.evening || "21:00", morningOn: F.morningOn === "1", eveningOn: F.eveningOn === "1" });
    Object.assign(S.notify.ig, { enabled: F.igOn === "1", start: F.igStart || "12:00", end: F.igEnd || "15:00", limit: +F.igLimit || 20 });
    save(); closeSheet(); render(); toast("Kaydedildi ✓");
  },
  "hook-new": () => { if (confirm("Yeni link üretilsin mi? Kestirmelerdeki linkleri de güncellemen gerekir.")) { S.notify.hookToken = newToken(); save(); rerenderSheet(); } },
  copy: async (el) => {
    try { await navigator.clipboard.writeText(el.dataset.v); toast("📋 Kopyalandı"); }
    catch { toast("Kopyalanamadı, metni basılı tutup kopyala"); }
  },
  "cloud-open": () => { F = { email: "", pw: "" }; openSheet(cloudForm); },
  "cloud-in": async (el) => {
    const email = String(F.email || "").trim(), pw = String(F.pw || "");
    if (!email || !pw) return toast("E-posta ve şifre yaz");
    el.disabled = true;
    try { await signIn(email, pw); closeSheet(); toast("☁️ Giriş yapıldı"); render(); }
    catch (e) { toast(e.message); el.disabled = false; }
  },
  "cloud-up": async (el) => {
    const email = String(F.email || "").trim(), pw = String(F.pw || "");
    if (!email || pw.length < 6) return toast("E-posta ve en az 6 karakterlik şifre yaz");
    el.disabled = true;
    try {
      const ok = await signUp(email, pw);
      closeSheet();
      toast(ok ? "☁️ Hesap oluşturuldu, bulut kaydı açık" : "📧 E-postana gelen onay linkine tıkla, sonra giriş yap");
      render();
    } catch (e) { toast(e.message); el.disabled = false; }
  },
  "cloud-sync": () => { pull().then(() => toast(cloud.error ? "⚠️ " + cloud.error : "☁️ Senkronize edildi")); },
  "cloud-out": async () => { if (confirm("Buluttan çıkış yapılsın mı? Veriler bu telefonda kalır.")) { await signOut(); render(); } },
  settings: () => { F = { name: S.profile.name, theme: S.prefs.theme }; openSheet(settingsForm); },
  "save-settings": () => {
    S.profile.name = String(F.name || "").trim() || S.profile.name;
    S.prefs.theme = F.theme || "auto";
    save(); applyTheme(S.prefs); closeSheet(); render();
  },
  geo: (el) => {
    if (!navigator.geolocation) return toast("Konum desteklenmiyor");
    el.disabled = true;
    navigator.geolocation.getCurrentPosition((p) => {
      S.prefs.lat = +p.coords.latitude.toFixed(3); S.prefs.lon = +p.coords.longitude.toFixed(3); S.prefs.place = "Konumun";
      save(); applyTheme(S.prefs); rerenderSheet(); render(); toast("Konum kaydedildi");
    }, () => { el.disabled = false; toast("Konum alınamadı, İzmir kullanılıyor"); }, { timeout: 10000, maximumAge: 864e5 });
  },
  "go-rewards": () => { UI.tab = "rewards"; render(); scrollTo(0, 0); },
  "go-me": () => { UI.tab = "me"; render(); scrollTo(0, 0); },
  quick: () => {
    openSheet(() => `<h2>Hızlı ekle</h2><div class="quick mt">
      <button data-a="add-task"><b>Görev</b><span>Yeni alışkanlık ya da iş</span></button>
      <button data-a="focus-open"><b>Odak modu</b><span>15-60 dk derin çalışma</span></button>
      <button data-a="add-reward"><b>Ödül</b><span>Kendine söz ver</span></button>
      <button data-a="quick-workout"><b>Antrenman</b><span>${S.fitness.program ? "Sıradakini başlat" : "Önce test yap"}</span></button>
    </div>`);
  },
  "quick-workout": () => { closeSheet(); if (S.fitness.program) A["start-workout"](); else { UI.tab = "fit"; render(); } },
  "avatar-open": () => openSheet(() => `<div class="row between"><h2>Karakterin</h2><button class="icon-btn" data-a="close-sheet" aria-label="Kapat">✕</button></div>${avatarEditor()}<button class="btn block mt2" data-a="close-sheet">Tamam</button><div style="height:12px"></div>`, true),
  av: (el) => {
    const k = el.dataset.k, v = el.dataset.v, a = S.avatar;
    if (k === "preset") Object.assign(a, JSON.parse(JSON.stringify(PRESET_RIDVAN)));
    else if (k === "wear") {
      a.wardrobe = a.wardrobe.includes(v) ? a.wardrobe.filter((x) => x !== v) : [...a.wardrobe, v];
      if (!a.wardrobe.length) { a.wardrobe = [v]; toast("Gardırobunda en az bir kıyafet olmalı"); }
    } else if (k === "autoOutfit") {
      a.autoOutfit = v === "1";
      if (a.autoOutfit && !a.wardrobe.length) a.wardrobe = [a.outfit];
    } else if (k === "earring") a.earring = v === "1";
    else if (["hair", "beard", "glasses", "hat", "outfit"].includes(k)) a[k] = v;
    else a[k] = +v;
    save();
    if (sheetFn) rerenderSheet(); else render();
  },
  reset: () => {
    if (!confirm("TÜM veriler silinecek. Emin misin?")) return;
    if (!confirm("Son kez soruyorum: geri dönüşü yok. Önce yedek aldın mı? Silinsin mi?")) return;
    localStorage.removeItem(KEY); location.reload();
  },
  export: async () => {
    const blob = new Blob([JSON.stringify(S, null, 1)], { type: "application/json" });
    const name = `bir-ben-yedek-${dkey()}.json`;
    const file = new File([blob], name, { type: "application/json" });
    if (navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file], title: "Bir Ben yedeği" }); return; } catch (e) { if (e.name === "AbortError") return; }
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  },
  import: () => $("#import-file").click(),
};

function startRest(sec) {
  UI.restEnd = Date.now() + sec * 1000;
  if (!$("#rest")) {
    const el = document.createElement("div");
    el.id = "rest"; el.className = "rest-timer";
    el.innerHTML = `<div class="grow"><div class="tiny muted" style="font-weight:800">DİNLENME</div><b id="rest-t">${mmss(sec * 1000)}</b></div>
      <button class="btn sm ghost" data-a="rest-add">+15 sn</button><button class="btn sm cyan" data-a="rest-skip">Geç</button>`;
    document.body.appendChild(el);
  }
}

function stopwatch(kind) {
  if (swTimer) {
    const was = swTimer.kind;
    clearInterval(swTimer.id);
    if (was === "plank") F.plank = Math.round((Date.now() - swTimer.start) / 1000);
    swTimer = null;
    rerenderSheet();
    if (was === kind) return;
  }
  const start = Date.now();
  swTimer = { kind, start, id: setInterval(() => {
    const el = $("#sw-disp");
    const s = Math.floor((Date.now() - start) / 1000);
    if (kind === "plank") { if (el) el.textContent = s; }
    else {
      const left = 60 - s;
      if (el) el.textContent = Math.max(0, left);
      if (left <= 0) {
        clearInterval(swTimer.id); swTimer = null;
        navigator.vibrate?.([200, 100, 200]);
        toast("⏱ Süre doldu! Kaç squat yaptın?");
        rerenderSheet();
      }
    }
  }, 250) };
  rerenderSheet();
}

document.addEventListener("click", (e) => {
  const tab = e.target.closest("[data-tab]");
  if (tab) { UI.tab = tab.dataset.tab; render(); scrollTo(0, 0); return; }
  const el = e.target.closest("[data-a]");
  if (!el || !el.dataset.a) return;
  const fn = A[el.dataset.a];
  if (fn) { e.preventDefault(); fn(el, e); }
});
document.addEventListener("input", (e) => {
  const t = e.target;
  if (t.dataset.in) F[t.dataset.in] = t.value;
  if (t.dataset.set) {
    const [i, j, f] = t.dataset.set.split(".");
    S.fitness.active.ex[+i].sets[+j][f] = t.value;
    save();
  }
});
document.addEventListener("change", (e) => {
  if (e.target.id !== "import-file") return;
  const file = e.target.files[0];
  if (!file) return;
  file.text().then((txt) => {
    try {
      const data = JSON.parse(txt);
      if (!data || data.v !== 1 || !Array.isArray(data.tasks)) throw new Error();
      if (!confirm("Yedek yüklensin mi? Mevcut veriler bu yedekle değiştirilecek.")) return;
      localStorage.setItem(KEY, JSON.stringify(data));
      location.reload();
    } catch { toast("Bu dosya geçerli bir Bir Ben yedeği değil"); }
  });
});

/* ---------------- Saat ---------------- */
setInterval(() => {
  const now = Date.now();
  document.querySelectorAll("[data-end]").forEach((el) => {
    const end = +el.dataset.end;
    el.textContent = mmss(end - now);
    if (end <= now && el.dataset.kind === "focus") { navigator.vibrate?.(300); toast("🧠 Odak süresi bitti! XP'ni al"); render(); }
  });
  document.querySelectorAll("[data-since]").forEach((el) => (el.textContent = mmss(now - +el.dataset.since)));
  if (UI.restEnd) {
    const left = UI.restEnd - now;
    const t = $("#rest-t");
    if (t) t.textContent = mmss(left);
    if (left <= 0) { UI.restEnd = 0; $("#rest")?.remove(); navigator.vibrate?.([150, 80, 150]); toast("💥 Dinlenme bitti, sıradaki set!"); }
  }
  if (dkey() !== UI.lastDay) { UI.lastDay = dkey(); render(); }
  if (applyTheme(S.prefs) && !sheetFn) render();
}, 1000);
document.addEventListener("visibilitychange", () => { if (!document.hidden && !sheetFn) render(); });

/* ---------------- Başlat ---------------- */
applyTheme(S.prefs);
$("#tabbar").innerHTML = [
  ["today", "home", "Bugün"], ["tasks", "cal", "Plan"], null, ["fit", "dumb", "Gelişim"], ["me", "user", "Ben"],
].map((t) => t ? `<button data-tab="${t[0]}">${icon(t[1], "currentColor", 3)}<span>${t[2]}</span></button>`
  : `<button class="plus" data-a="quick" aria-label="Hızlı ekle">${icon("plus", "currentColor", 3)}</button>`).join("");
initCloud({ get: () => S, apply: applyRemote, onChange: () => { if (UI.tab === "me" && !sheetFn) render(); } });
if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js").catch(() => {});
render();
if (S.fitness.active) openSheet(sessionView, true);
