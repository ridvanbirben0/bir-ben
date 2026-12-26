// Bir Ben — disiplin & gelişim uygulaması (v1)
import {
  EX, GOALS, LEVEL_NAMES, WARMUP, assessLevel, generateProgram, exName, loadLabel, targetText, applyProgression,
  ENERGY, alternatives, planFor, buildSession, pace, runXp, weekStartK, weekKm,
} from "./fitness.js";
import { generateProgram3, revise, guessRate, RATES, OVERALL, EXP, STR, CARDIO, muscleMap, MUSCLES, videoUrl, easier, harder, ladderOf } from "./sport.js";
import { PAL, applyTheme, currentTheme, greeting, sunText, DEFAULT_PLACE } from "./theme.js";
import { avatarSVG, pixSVG, icon, PLANT, SPROUT, SKINS, HAIR_COLORS, BEARD_COLORS, SHIRTS, PANTS, SHOES, HAIR_STYLES, BEARDS, GLASSES, HATS, OUTFITS, DEFAULT_AVATAR, PRESET_RIDVAN, normalizeAvatar, outfitFor } from "./avatar.js";
import { cap, allActivities, STATS, CAT_STAT, statLevel, CLASSES, ACTIVITIES, BLOCKERS, BLOCKER_TIPS, MOTIVE_Q, INJURY_REGIONS, CHORE_PRESETS, PEAK_WINDOWS, buildProfile, suggestions, pairingTip } from "./persona.js";
import { freshSchool, classesOn, absences, defaultAbsLimit, upcomingExams, examTitle, addDaysK, toMin, EXAM_KINDS, COURSE_COLORS, PRESET_DEU_RIDVAN, PRESET_EXTRA_EXAMS, DEYSIS_URL, attendanceStats, PRESET_DEYSIS, periodsOf } from "./school.js";
import { freshFree, TRACKERS, trackerLabel, FEELINGS, PLACES, ALTERNATIVES, initFromProfile, cigTarget, cigStats, alcStats, socStats, shieldStats, triggerInsights, hashPin } from "./freedom.js";
import { freshHealth, wakeTimesFrom, bedTimesFor, cyclesForGoal, finishSleep, sleepMin, sleepXp, sleepStats, dosesOn, medAdherence, applyEvents, hm, durText, FALL } from "./health.js";
import { PTYPES, PICONS, PSTATUS, freshProjects, newItem, newProject, lastStage, progress, stageCounts, weekMin, totalMin, daysSinceWork, workXp, hText, presetRidvan } from "./projects.js";
import { EXP_CATS, INC_CATS, freshWallet, monthKey, tl as money, num, monthSummary, billsDue, debtLeft, coolLeft, lastNDays } from "./wallet.js";
import { DOC_PRESETS, VTYPES, freshGarage, newVehicle, newItem as newGItem, newDoc, itemState, docState, alerts, consumption, fmtKm } from "./garage.js";
import { PETS, PET_COLORS, PET_UNLOCK, petSVG, ITEMS, itemSVG, unlockedItems, petMood, moodText, MOOD_LINES } from "./room.js";
import { GTYPES, DUR, templateFor, totalMin as gTotal, doneMin as gDone, progress as gProgress, spreadDue, feasibility, pace as gPace, nextSteps, urgency, newGoal, daysBetween as gDays, hm as gHm, ms as goalMs, step as goalStepNew } from "./goals.js";
import { estMin, order as planOrder, buildDay, repairProposal, toMin as toMinP, fmt as fmtP } from "./planner.js";
import { COMB, STRATEGY, SITUATIONS, evidence } from "./barriers.js";
import { parsePlan, SAMPLE as TP_SAMPLE } from "./nlp.js";
import { studyPlan, pace as exPace, needed as gradeNeed, gpa as calcGpa, LETTERS, dayMinutes, LEARN_MIN, REVIEW_MIN } from "./exam.js";
import { prayerTimes, nextPrayer, currentPrayer, hijri, PRAYERS, PRAYABLE, PRAYER_NAME } from "./prayer.js";
import { deriveKey, newSalt, remember, loadKey, forget as forgetKey, seal, open as unseal } from "./vault.js";
import { sb, cloud, initCloud, schedulePush, pull, push as cloudPush, signIn, signUp, signOut, fn, FN, backups, backupIfDue, listBackups, fetchBackup } from "./cloud.js";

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
const hms = (ms) => { const s = Math.max(0, Math.floor(ms / 1000)); return `${Math.floor(s / 3600)}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`; };
const mmss = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${pad(Math.floor(s / 60))}:${pad(s % 60)}`; };
const fmtDate = (k) => { const d = parseKey(k); return `${d.getDate()} ${MONTHS[d.getMonth()]} ${DAYS_LONG[wday(k)]}`; };

/* ---------------- Sabitler ---------------- */
const CATS = {
  ders: { label: "Ders", icon: "📚", color: "#60a5fa" },
  spor: { label: "Spor", icon: "🏋️", color: "#fb923c" },
  saglik: { label: "Sağlık", icon: "💧", color: "#34d399" },
  kisisel: { label: "Kişisel", icon: "🌱", color: "#a78bfa" },
  takim: { label: "Takım/İş", icon: "🛠️", color: "#fbbf24" },
  proje: { label: "Proje", icon: "🎵", color: "#b48ead" },
  ev: { label: "Ev & düzen", icon: "🧹", color: "#c9a24a" },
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
  { title: "2 litre su iç", icon: "💧", cat: "saglik", diff: 1, freq: "daily" },
  { title: "45 dk odaklı ders çalış", icon: "📚", cat: "ders", diff: 2, freq: "weekdays" },
  { title: "10 sayfa kitap oku", icon: "📖", cat: "kisisel", diff: 1, freq: "3x" },
  { title: "Günü planla (5 dk)", icon: "📝", cat: "kisisel", diff: 1, freq: "daily" },
  { title: "Öğlen sosyal medyaya girmeden geçir", icon: "📵", cat: "kisisel", diff: 2, freq: "weekdays" },
  { title: "Gece 00:00'dan önce yat", icon: "🛏️", cat: "saglik", diff: 2, freq: "weekdays" },
  { title: "Takım çalışması / haberleşme föyü", icon: "📡", cat: "takim", diff: 2, freq: "2x" },
  { title: "Odayı / masayı topla", icon: "🧹", cat: "kisisel", diff: 1, freq: "2x" },
];
// Sıklık seçenekleri: her yerde aynı
const FREQS = [["daily", "Her gün"], ["weekdays", "Hafta içi"], ["3x", "Haftada 3"], ["2x", "Haftada 2"], ["1x", "Haftada 1"]];
const FREQ_DAYS = { weekdays: [0, 1, 2, 3, 4], "3x": [0, 2, 4], "2x": [1, 3], "1x": [5] };
const freqData = (f, days) => (f === "daily" ? { type: "daily", days: [] } : f === "custom" ? { type: "weekly", days: [...days].sort() } : { type: "weekly", days: [...FREQ_DAYS[f]] });
function freqOf(t) {
  if (t.type === "daily") return "daily";
  const d = [...(t.days || [])].sort().join(",");
  return Object.entries(FREQ_DAYS).find(([, v]) => v.join(",") === d)?.[0] || "custom";
}
const freqLabel = (t) => { const f = freqOf(t); return f === "custom" ? (t.days || []).map((d) => DAYS[d]).join(" ") : FREQS.find((x) => x[0] === f)[1]; };
const ROUTINE_CAP = { hafif: 6, orta: 4, yogun: 3 };
const routineCap = () => +S.prefs.routineCap || ROUTINE_CAP[S.me?.density] || 5;
const BADGES = [
  { id: "ch1", e: "🏆", n: "İlk Meydan Okuma", test: (s) => (s.stats.challenges || 0) >= 1 },
  { id: "ch10", e: "👑", n: "10 Meydan Okuma", test: (s) => (s.stats.challenges || 0) >= 10 },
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
  { id: "karakter", e: "🪪", n: "Karakter Kartı", test: (s) => !!s.me?.done },
  { id: "dayanis", e: "🕊️", n: "İlk Dayanış", test: (s) => (s.free?.urges || []).some((u) => u.resisted) },
  { id: "temiz7", e: "🌿", n: "7 Temiz Gün", test: (s) => !!s.free?.on?.kalkan && shieldStats(s.free, dkey()).best >= 7 },
  { id: "kalkan", e: "🛡️", n: "Kalkanlı", test: (s) => Object.keys(s.shieldDays || {}).length >= 1 },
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
  fitness: { tests: [], program: null, sessions: [], active: null, runs: [], runGoal: 0, runBonus: {} },
  meta: { updatedAt: 0, syncedUser: null, lastRoll: null, shieldAt: null },
  school: freshSchool(),
  free: null,
  health: null,
  projects: null,
  wallet: null,
  garage: null,
  pet: null,
  reviews: {},
  goals: null,
  barriers: null,
  ibadet: null,
  xpDay: {},
  roomHide: [],
  me: null, meDraft: null, statXp: null, shields: 1, shieldDays: {}, penaltyDays: {}, chores: [],
  prefs: { theme: "auto", lat: DEFAULT_PLACE.lat, lon: DEFAULT_PLACE.lon, place: DEFAULT_PLACE.place },
  avatar: { ...DEFAULT_AVATAR },
  notify: { enabled: false, morning: "08:30", evening: "21:00", morningOn: true, eveningOn: true, ig: { enabled: true, start: "12:00", end: "15:00", limit: 20 }, hookToken: "" },
});
function normalize(raw) {
  const f = fresh();
  const o = Object.assign(f, raw || {});
  o.stats = Object.assign(fresh().stats, o.stats);
  o.fitness = Object.assign(fresh().fitness, o.fitness);
  o.fitness.runs ||= []; o.fitness.runBonus ||= {};
  o.meta = Object.assign(fresh().meta, o.meta);
  o.notify = Object.assign(fresh().notify, o.notify);
  o.prefs = Object.assign(fresh().prefs, o.prefs);
  o.avatar = normalizeAvatar(o.avatar);
  o.chores ||= []; o.shieldDays ||= {}; o.penaltyDays ||= {};
  o.school = Object.assign(freshSchool(), o.school);
  if (!o.school.archive?.length) for (const c of o.school.courses) if (!c.dey && PRESET_DEYSIS[c.id] && /r[ıi]dvan/i.test(o.profile?.name || "")) { c.dey = { ...PRESET_DEYSIS[c.id] }; o.school.deysis = true; }
  if (!o.school.archive?.length) for (const ex of PRESET_EXTRA_EXAMS) if (o.school.courses.some((c) => c.id === ex.courseId) && !o.school.exams.some((e) => e.id === ex.id)) { o.school.exams.push({ ...ex }); o._needPrep = true; }
  (o.tasks || []).forEach((t) => (t.title = cap(t.title)));
  (o.rewards || []).forEach((r) => (r.title = cap(r.title)));
  o.chores.forEach((c) => (c.name = cap(c.name)));
  if (o.me) {
    (o.me.goals || []).forEach((g) => (g.title = cap(g.title)));
    (o.me.wants || []).forEach((w) => (w.title = cap(w.title)));
    o.me.dream = cap(o.me.dream);
  }
  if (!o.statXp) {
    // geçmişten statları doldur
    o.statXp = Object.fromEntries(Object.keys(STATS).map((k) => [k, 0]));
    for (const comp of Object.values(o.completions || {})) for (const [id, xp] of Object.entries(comp)) {
      const t = (o.tasks || []).find((x) => x.id === id);
      o.statXp[CAT_STAT[t?.cat] || "duzen"] += xp || 0;
    }
    for (const se of o.fitness?.sessions || []) o.statXp.beden += se.xp || 0;
    o.statXp.odak += Math.round((o.stats?.focusMin || 0) * 0.6);
  }
  o.notify.ig = Object.assign(fresh().notify.ig, o.notify.ig);
  if (!o.goals) {
    const td = dkey();
    o.goals = (o.me?.goals || []).map((g) => ({ ...newGoal({ id: g.id, title: g.title, stat: g.stat }, td), status: "taslak" }));
    // testten gelen "her gün hedef adımı" görevleri: hedefler artık parçalanıp adım adım planlanıyor
    for (const t of o.tasks || []) if (t.goal && t.type === "daily" && /^Hedef adımı: /.test(t.title) && !t.deletedAt) { t.deletedAt = td; t.migratedGoal = 1; }
  }
  if (o.wallet) o.wallet = Object.assign(freshWallet(), o.wallet);
  if (o.garage) o.garage = Object.assign(freshGarage(), o.garage);
  if (o.projects) o.projects = Object.assign(freshProjects(), o.projects);
  if (o.health) { const fh = freshHealth(); o.health = Object.assign(fh, o.health); o.health.sleep = Object.assign(freshHealth().sleep, o.health.sleep); }
  return o;
}
let S;
try { S = normalize(JSON.parse(localStorage.getItem(KEY) || "null")); } catch { S = fresh(); }
const saveLocal = () => { _streak = null; localStorage.setItem(KEY, JSON.stringify(S)); };
const save = () => { S.meta.updatedAt = Date.now(); saveLocal(); schedulePush(); };
function applyRemote(data, userId, how) {
  const active = S.fitness.active;
  S = normalize(data);
  if (!S.fitness.active && active) S.fitness.active = active;
  S.meta.syncedUser = userId;
  saveLocal();
  if (!S.onboarded) return render();
  render();
  if (!sheetFn) toast(how === "merge" ? "☁️ İki cihazdaki değişiklikler birleştirildi" : "☁️ Veriler buluttan yüklendi");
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
  if (S.skips?.[k]?.[t.id]) return false;
  if (S.extras?.[k]?.[t.id]) return true;
  if (t.createdAt > k) return false;
  if (t.type === "daily") return true;
  if (t.type === "weekly") return (t.days || []).includes(wday(k));
  if (t.type === "once") return t.date === k;
  if (t.type === "range") return k >= t.from && k <= t.to;
  return false;
}
function todaysTasks(k = dkey()) {
  const list = S.tasks.filter((t) => !t.deletedAt && scheduledOn(t, k));
  // gecikmiş tek seferlik görevler bugün de görünsün
  S.tasks.forEach((t) => {
    if (!t.deletedAt && t.type === "once" && t.date < k && !t.doneAt && !list.includes(t)) list.push({ ...t, overdue: (t.due || t.date) < k });
  });
  return list;
}
// Antrenman günleri: haftaya özel değişiklik > o tarihte geçerli düzen. Geçmiş günler gün değişince bozulmaz.
const isTrainingDay = (k) => {
  const f = S.fitness, p = f.program;
  if (!p) return false;
  const wk = f.weekDays?.[weekStartOf(k)];
  if (wk) return wk.includes(wday(k));
  if (f.sched?.length) { const e = f.sched.filter((x) => x.from <= k).pop(); return !!e && e.days.includes(wday(k)); }
  return p.days.includes(wday(k)) && dkey(new Date(p.createdAt)) <= k;
};
const weekTrain = (ws) => [0, 1, 2, 3, 4, 5, 6].filter((d) => isTrainingDay(addDays(ws, d)));
// Tek bir tarihi antrenman günü yap / çıkar (o haftaya özel)
function setTrain(k, on) {
  const ws = weekStartOf(k), d = wday(k), cur = weekTrain(ws).filter((x) => x !== d);
  (S.fitness.weekDays ||= {})[ws] = (on ? [...cur, d] : cur).sort();
  _streak = null; _plan = null;
}
// Kalıcı düzen: bugünden itibaren geçerli
function setSched(days) {
  const f = S.fitness, k = dkey(), ws = weekStartOf(k), p = f.program;
  if (!f.sched?.length) f.sched = p ? [{ from: dkey(new Date(p.createdAt)), days: [...p.days] }] : [];
  const kept = f.weekDays?.[ws] ? weekTrain(ws).filter((d) => d < wday(k)) : null;
  f.sched = f.sched.filter((x) => x.from < k); f.sched.push({ from: k, days: [...days].sort() });
  for (const w of Object.keys(f.weekDays || {})) if (w > ws) delete f.weekDays[w];
  if (kept) f.weekDays[ws] = [...kept, ...days.filter((d) => d >= wday(k))].sort();
  _streak = null; _plan = null;
}
const sessionOn = (k) => S.fitness.sessions.find((s) => s.date === k);
function dayStat(k) {
  const tasks = k === dkey() ? todaysTasks(k) : S.tasks.filter((t) => scheduledOn(t, k));
  const comp = S.completions[k] || {};
  let s = tasks.length, d = tasks.filter((t) => comp[t.id] !== undefined).length;
  if (isTrainingDay(k)) { s++; if (sessionOn(k)) d++; }
  return { s, d };
}
const daySuccess = (k) => { if (S.shieldDays?.[k]) return null; const { s, d } = dayStat(k); return s === 0 ? null : d / s >= 0.6; };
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
function missRate(t) {
  let sc = 0, dn = 0;
  for (let i = 1; i <= 14; i++) {
    const k = addDays(dkey(), -i);
    if (k < S.createdAt) break;
    if (scheduledOn(t, k)) { sc++; if ((S.completions[k] || {})[t.id] !== undefined) dn++; }
  }
  return sc >= 4 ? 1 - dn / sc : 0;
}
function taskXp(t) {
  let m = multiplier();
  const tags = [];
  const me = S.me;
  if (me?.hatedCats?.includes(t.cat)) { m *= 1.3; tags.push("sevmediğin ×1.3"); }
  else if (missRate(t) >= 0.5) { m *= 1.2; tags.push("zorlandığın ×1.2"); }
  if (t.goal && (S.goals || []).some((g) => g.id === t.goal)) { m *= 1.25; tags.push("hedef ×1.25"); }
  if (me && t.diff >= 2) {
    const [a, b] = PEAK_WINDOWS[me.peak] || [0, 0];
    const h = new Date().getHours(), hh = h < 6 ? h + 24 : h;
    if (hh >= a && hh < b) { m *= 1.1; tags.push("zirve ×1.1"); }
  }
  return { xp: Math.round(DIFFS[t.diff].xp * m), tags };
}
function addStat(k, xp) { S.statXp[k] = Math.max(0, (S.statXp[k] || 0) + xp); }
function rollover() {
  const today = dkey();
  if (!S.onboarded || S.meta.lastRoll === today) return;
  const prev = S.meta.lastRoll;
  S.meta.lastRoll = today;
  const y = addDays(today, -1);
  if (prev && y >= S.createdAt && prev <= y) {
    _streak = null;
    if (daySuccess(y) === false) {
      if (S.me?.penalty) {
        const { s, d } = dayStat(y);
        const lost = Math.min(30, (s - d) * 5);
        if (lost && !S.penaltyDays[y]) { S.gold = Math.max(0, S.gold - lost); S.penaltyDays[y] = lost; setTimeout(() => toast(`Ceza modu: dün ${s - d} görev kaçtı, −${lost} altın`, "gold"), 900); }
      } else if (S.shields > 0 && daySuccess(addDays(y, -1)) === true) {
        S.shields--; S.shieldDays[y] = 1; _streak = null;
        setTimeout(() => toast("🛡️ Seri kalkanı kullanıldı, serin korundu", "gold"), 900);
      }
    }
  }
  save();
}

/* ---------------- Ödül verme ---------------- */
const LOG_CAP = 40; // küçük kayıt ödüllerinin günlük XP tavanı
function grant(xp, gold, label, kind) {
  if (kind === "log") {
    S.logXp ||= {}; const k0 = dkey(), used = S.logXp[k0] || 0;
    const ok = Math.max(0, Math.min(xp, LOG_CAP - used));
    S.logXp = { [k0]: used + ok };
    if (ok < xp) { gold = ok ? gold : 0; label = (label ? label + " · " : "") + "günlük kayıt tavanı"; }
    xp = ok;
  }
  const before = levelInfo(S.xp).level;
  S.xp += xp;
  S.xpDay ||= {}; S.xpDay[dkey()] = (S.xpDay[dkey()] || 0) + xp;
  S.gold += gold;
  if (!UI.quietXp) toast(`+${xp} XP${gold ? ` · +${gold} 🪙` : ""}${label ? " · " + label : ""}`, "xp");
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
  if (!S.me?.penalty && st.total > 0 && st.total % 7 === 0 && S.meta.shieldAt !== dkey() && S.shields < 2) {
    S.shields++; S.meta.shieldAt = dkey();
    setTimeout(() => toast(`🛡️ ${st.total} günlük seri: seri kalkanı kazandın`, "gold"), 1100);
  }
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
function toggleTask(id, k = dkey()) {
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
    if (S.xpDay?.[k]) S.xpDay[k] = Math.max(0, S.xpDay[k] - xp);
    if (t.goalStep) { const f = findStep(t.goalStep); if (f && f.s.via === "task") f.s.done = 0; }
    if (t.examId) applyStudy(t, k, true);
    addStat(CAT_STAT[t.cat] || "duzen", -xp);
    S.stats.tasksDone = Math.max(0, S.stats.tasksDone - 1);
    if (t.type === "once") t.doneAt = null;
    const ds0 = dayStat(k);
    if (S.stats.perfectDates[k] && ds0.d < ds0.s) {
      delete S.stats.perfectDates[k];
      S.stats.perfectDays = Math.max(0, S.stats.perfectDays - 1);
      S.xp = Math.max(0, S.xp - 25); S.gold = Math.max(0, S.gold - 10);
    }
    hideUndo();
    save();
    render();
    toast(`↩︎ Geri alındı · −${xp} XP`);
    return;
  }
  if (k !== dkey()) return;
  const xp = taskXp(t).xp;
  const g = Math.ceil(xp / 2);
  addStat(CAT_STAT[t.cat] || "duzen", xp);
  S.completions[k][id] = xp;
  if (t.goalStep) { const f = findStep(t.goalStep); if (f && !f.s.done) { f.s.done = Date.now(); f.s.via = "task"; } }
  if (t.examId) applyStudy(t, k, false);
  S.goldGiven[k][id] = g;
  S.stats.tasksDone++;
  if (t.type === "once") t.doneAt = k;
  UI.quietXp = sade(); grant(xp, g); UI.quietXp = false;
  if (!UI.fx) UI.fx = { row: id, xp };
  const ds = dayStat(k);
  if (ds.d === ds.s && ds.s > 0) confetti();
  render();
  showUndo(t, k);
}
let undoTimer = null;
function showUndo(t, k) {
  hideUndo();
  if (UI.noUndo) return;
  const el = document.createElement("div");
  el.id = "undo-bar";
  const ask = S.prefs.askDur !== false && t.cat !== "spor" && !(sade() && innerHeight < 720) && !(sade() && (S.durLog || []).filter((x) => x.cat === t.cat).length >= 5);
  const est = durEst(t).min;
  el.innerHTML = `<div class="row" style="gap:10px;width:100%"><span class="grow">✓ ${esc(t.title)}</span><button data-a="undo-task" data-id="${t.id}" data-k="${k}" data-quick="1">Geri al</button></div>
    ${ask ? `<div class="durask"><span class="tiny muted">${sade() ? "Süre?" : "Ne kadar sürdü?"}</span>${durChoices(est).map((m) => `<button data-a="dur-log" data-id="${t.id}" data-v="${m}" data-e="${est}">${m === est ? "≈" : ""}${durTxt(m)}</button>`).join("")}</div>` : ""}`;
  if (ask) el.classList.add("tall");
  document.body.appendChild(el);
  undoTimer = setTimeout(hideUndo, ask ? 9000 : 5000);
}
/* ----- Gerçek süre öğrenme ----- */
const rnd = (m) => (m > 60 ? Math.round(m / 15) * 15 : Math.max(5, Math.round(m / 5) * 5));
const durChoices = (est) => [...new Set([rnd(est / 2), est, rnd(est * 1.5), rnd(est * 2)])];
function durRatio(cat) {
  const L = (S.durLog || []).filter((x) => !cat || x.cat === cat).slice(-20);
  if (L.length < 3) return null;
  const r = L.map((x) => x.act / x.est).sort((a, b) => a - b);
  return { ratio: Math.min(2.5, Math.max(0.5, r[Math.floor(r.length / 2)])), n: L.length };
}
function durEst(t) {
  const base = estMin(t);
  if (t.min) return { min: base, base, ratio: null };
  const r = durRatio(t.cat) || ((S.durLog || []).length >= 10 && new Set(S.durLog.map((x) => x.cat)).size >= 2 ? durRatio(null) : null);
  if (!r || Math.abs(r.ratio - 1) < 0.1) return { min: base, base, ratio: null };
  return { min: Math.max(5, Math.round((base * r.ratio) / 5) * 5), base, ratio: r.ratio };
}
function durInsight() {
  const all = durRatio(null); if (!all) return "";
  const byCat = Object.keys(CATS).map((c) => [c, durRatio(c)]).filter(([, r]) => r && Math.abs(r.ratio - 1) >= 0.15);
  const pct = (r) => `%${Math.round(Math.abs(r - 1) * 100)} ${r > 1 ? "daha uzun" : "daha kısa"}`;
  return `<div class="section-title"><h2>Süre tahminlerin</h2><span class="tiny muted">${(S.durLog || []).length} kayıt</span></div>
  <div class="card small">${Math.abs(all.ratio - 1) < 0.1 ? "İşlerin genelde tahmin ettiğin kadar sürüyor. 👌" : `İşlerin genelde tahmininden <b>${pct(all.ratio)}</b> sürüyor. Planlayıcı bunu hesaba katıyor.`}
  ${byCat.length ? `<ul class="list-plain" style="margin-top:8px">${byCat.map(([c, r]) => `<li>${CATS[c].icon} ${CATS[c].label || c}: ${pct(r.ratio)}</li>`).join("")}</ul>` : ""}</div>`;
}
function hideUndo() { clearTimeout(undoTimer); document.getElementById("undo-bar")?.remove(); }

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
    ${(() => { const its = ITEMS.filter((it) => it.need === "Level " + l).map((it) => it.name); if (l === PET_UNLOCK && !S.pet) its.unshift("Evcil hayvan 🐾"); return its.length ? `<div class="mt" style="font-weight:800;color:var(--acc)">🏠 Odana geldi: ${its.join(", ")}</div>` : ""; })()}
    <div class="muted small mt">Devam et. Bir sonraki level ${need(l)} XP uzakta.</div>
    <button class="btn mt2" data-a="close-lvl">Harika!</button></div>`;
  document.body.appendChild(el);
  confetti();
}

/* ---------------- Sheet (alt panel) ---------------- */
let sheetFn = null;
function openSheet(fn, full = false) { if (sade()) hideUndo();
  sheetFn = fn;
  $("#sheet-root").innerHTML = `<div class="sheet-backdrop" data-a="${full ? "" : "close-sheet"}"></div><div class="sheet ${full ? "full" : ""}" id="sheet">${full ? "" : '<div class="grab"></div>'}<div id="sheet-body"></div></div>`;
  $("#sheet-body").innerHTML = fn();
  a11y($("#sheet-body"));
}
function rerenderSheet() {
  const sh = $("#sheet");
  if (!sh || !sheetFn) return;
  const top = sh.scrollTop;
  $("#sheet-body").innerHTML = sheetFn();
  a11y($("#sheet-body"));
  sh.scrollTop = top;
}
function closeSheet() { $("#sheet-root").innerHTML = ""; sheetFn = null; F = {}; }

/* ---------------- Ortak parçalar ---------------- */
const seg = (k, opts, cur, cls = "") => `<div class="seg ${cls}">${opts.map(([v, l]) => `<button data-a="seg" data-k="${k}" data-v="${v}" class="${String(cur) === String(v) ? "on" : ""}">${l}</button>`).join("")}</div>`;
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
/* ---------- Oda & evcil hayvan ---------- */
const petYoung = () => S.pet && daysBetweenK(S.pet.born, dkey()) < 14;
function daysBetweenK(a, b) { return Math.round((parseKey(b) - parseKey(a)) / 864e5); }
function petMoodNow() {
  const k = dkey();
  const days = [0, 1, 2].map((i) => dayStat(addDaysK(k, -i)));
  return petMood(S.pet, { days, streak: streakInfo().total, pettedToday: !!S.pet.petted?.[k] });
}
function roomLayers(P, lvl, sleepy) {
  const hide = S.roomHide || [];
  const its = unlockedItems(S, lvl).filter((it) => !hide.includes(it.id));
  const by = (slot) => its.filter((i) => i.slot === slot);
  const shelf = by("shelfbase")[0];
  const petSleep = sleepy || !!S.health?.sleep.cur;
  return {
    back: `${by("rug").map((it) => `<div class="rug">${itemSVG(it, P)}</div>`).join("")}
      ${by("wall").map((it) => `<div class="poster">${itemSVG(it, P)}</div>`).join("")}
      ${shelf ? `<div class="shelf"><div class="on">${by("shelf").slice(0, 4).map((it) => itemSVG(it, P)).join("")}</div>${itemSVG(shelf, P)}</div>` : ""}
      ${by("floorL").length ? `<div class="floorl">${by("floorL").map((it) => itemSVG(it, P)).join("")}</div>` : ""}`,
    front: S.pet ? `<button class="petbox ${petSleep ? "zz" : ""}" data-a="pet-open" aria-label="${esc(S.pet.name)}">${petSVG(S.pet, { sleeping: petSleep, scale: petYoung() ? 3 : 4 })}</button>` : "",
  };
}
function petAdoptCard() {
  if (S.pet || levelInfo(S.xp).level < PET_UNLOCK) return "";
  return `<div class="card mt accent"><div class="row"><div class="grow"><div class="label" style="color:var(--acc)">Level ${PET_UNLOCK} ödülü</div><b class="px-font" style="font-size:16px">🐾 Bir arkadaş seni bekliyor</b>
    <div class="tiny muted">Görevlerini yaptıkça mutlu olur, odanda seninle yaşar.</div></div><button class="btn sm" data-a="pet-adopt">Tanış</button></div></div>`;
}
function petAdoptForm() {
  return `<div class="row between"><h2>${S.pet ? "Arkadaşın" : "🐾 Yeni arkadaş"}</h2><button class="icon-btn" data-a="close-sheet">✕</button></div>
  <div class="center mt" style="min-height:70px">${petSVG({ type: F.type, color: F.color }, { scale: 7 })}</div>
  <label class="f"><span>Tür</span>${seg("type", Object.entries(PETS).map(([k, p]) => [k, p.label]), F.type)}</label>
  <label class="f"><span>Renk</span><div class="swatches">${Object.entries(PET_COLORS).map(([k, c]) => `<button data-a="seg" data-k="color" data-v="${k}" class="${F.color === k ? "on" : ""}" style="background:${c}" aria-label="${k}"></button>`).join("")}</div></label>
  <label class="f"><span>Adı</span>${inp("name", "text", "Örn: Pamuk")}</label>
  <button class="btn block mt2" data-a="pet-save">${S.pet ? "Kaydet" : "Sahiplen 🤍"}</button><div style="height:12px"></div>`;
}
function petView() {
  const p = S.pet, m = petMoodNow(), k = dkey();
  const lines = MOOD_LINES[m >= 70 ? "high" : m >= 40 ? "mid" : "low"];
  const line = lines[(parseKey(k).getDate() + p.name.length) % lines.length];
  const age = daysBetweenK(p.born, k);
  const hearts = Math.round(m / 20);
  return `<div class="row between"><h2>${esc(p.name)}</h2><button class="icon-btn" data-a="close-sheet">✕</button></div>
  <div class="center mt2"><div class="petbig">${petSVG(p, { scale: 9 })}</div>
    <div class="px-font hearts" style="font-size:22px;margin-top:10px;letter-spacing:2px"><b>${"♥".repeat(hearts)}</b><span class="muted" style="opacity:.4">${"♥".repeat(5 - hearts)}</span></div>
    <b class="px-font">${moodText(m)}</b><p class="small muted" style="margin:6px 0 0">${line}</p></div>
  <div class="chips mt2" style="justify-content:center"><span class="chip">${PETS[p.type].label}</span><span class="chip">${age} günlük</span><span class="chip">${age < 14 ? `Yavru · ${14 - age} gün sonra büyür` : "Yetişkin"}</span></div>
  <p class="tiny muted center mt">Ruh hâli son 3 günde görevlerini ne kadar bitirdiğine ve serine bağlı. Kötü bir gün onu üzer ama asla kaybetmezsin.</p>
  <button class="btn block mt2 ${p.petted?.[k] ? "ghost" : ""}" data-a="pet-pet">${p.petted?.[k] ? "Bugün sevdin 🤍" : "Sev 🤍 (+3 XP)"}</button>
  <button class="btn ghost block mt" data-a="pet-edit">Adını / rengini değiştir</button><div style="height:12px"></div>`;
}
function roomItemsView() {
  const lvl = levelInfo(S.xp).level, P = PAL[currentTheme()], hide = S.roomHide || [];
  return `<div class="row between"><h2>🏠 Odam</h2><button class="icon-btn" data-a="close-sheet">✕</button></div>
  <p class="small muted">Level atladıkça ve başarı kazandıkça odana eşya gelir. Açılanları gizleyip gösterebilirsin.</p>
  <div class="itemgrid">${[{ id: "pet", name: S.pet ? esc(S.pet.name) : "Evcil hayvan", pet: true }, ...ITEMS].map((it) => {
    if (it.pet) { const on = !!S.pet; return `<div class="itemcell ${on ? "" : "locked"}" ${on ? 'data-a="pet-open"' : lvl >= PET_UNLOCK ? 'data-a="pet-adopt"' : ""}><div class="pic">${petSVG(S.pet || { type: "kedi", color: "gri" }, { scale: 3 })}</div><b>${it.name}</b><span class="tiny muted">${on ? "Odanda" : lvl >= PET_UNLOCK ? "Tanışmaya hazır" : "Level " + PET_UNLOCK}</span></div>`; }
    const open = it.req(S, lvl), shown = open && !hide.includes(it.id);
    return `<div class="itemcell ${open ? "" : "locked"}" ${open ? `data-a="room-tog" data-id="${it.id}"` : ""}><div class="pic">${itemSVG(it, P)}</div><b>${it.name}</b><span class="tiny ${shown ? "green" : "muted"}">${open ? (shown ? "Odada ✓" : "Gizli") : "🔒 " + it.need}</span></div>`;
  }).join("")}</div><div style="height:12px"></div>`;
}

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
  const L = roomLayers(P, lvl, sleepy);
  return `<div class="room">
    <div class="wall" style="background:${P.wall}"></div><div class="floor" style="background:${P.floor}"></div>
    <div class="window">${win}</div>
    ${L.back}
    <div class="char">${avatarSVG(S.avatar, 6, { sleepy, happy, athletic, outfit: outfitFor(S.avatar, k), headphones: !!S.focus && Date.now() < S.focus.endAt })}</div>
    ${plant ? `<div class="plant">${plant}</div>` : ""}
    ${L.front}
    ${editable ? `<button class="icon-btn edit" data-a="avatar-open" aria-label="Karakteri düzenle">✎</button>` : ""}
  </div>`;
}
function render() {
  const app = $("#app");
  const tb = $("#tabbar");
  if (!S.onboarded) { tb.classList.add("hidden"); app.innerHTML = renderOnboarding(); return; }
  tb.classList.remove("hidden");
  const sub = SUBS.includes(UI.tab);
  if (!sub) UI.from = UI.tab;
  const tabOf = sub ? (sade() && UI.from) || "me" : UI.tab, sd = sade();
  document.body.classList.toggle("sade", sd);
  document.body.classList.toggle("stepv", false);
  tb.querySelectorAll("button[data-tab]").forEach((b) => b.classList.toggle("active", b.dataset.tab === tabOf));
  const map = { mestats: () => backBar("İstatistik") + renderMe("stats"), medata: () => backBar("Bildirim ve yedek") + renderMe("data"), today: sd ? renderTodaySade : renderToday, tasks: renderTasks, fit: renderFit, rewards: renderRewards, wallet: renderWallet, garage: renderGarage, report: renderReport, ibadet: renderIbadet, me: sd ? renderMeSade : () => renderMe() };
  app.innerHTML = map[UI.tab]();
  document.body.classList.toggle("readable", S.prefs.font === "readable");
  a11y(app);
  if (sd) {
    const v = [UI.tab, UI.tab === "tasks" ? UI.planTab : UI.tab === "fit" ? UI.fitTab : UI.tab === "today" ? !!UI.todayList : ""].join("|");
    app.classList.remove("pg"); if (UI.view !== v) { UI.view = v; void app.offsetWidth; app.classList.add("pg"); }
    afterSade();
  }
  if (sheetFn?.live) rerenderSheet();
  if (UI.tour != null) drawTour();
}
// Simge butonlarına ekran okuyucu (VoiceOver) etiketi
const A11Y = { "✕": "Kapat", "＋": "Ekle", "+": "Ekle", "‹": "Geri", "›": "İleri", "↑": "Yukarı", "↓": "Aşağı", "⋯": "Seçenekler", "⌫": "Sil", "↕️": "Sırala" };
function a11y(root) {
  if (!root) return;
  for (const b of root.querySelectorAll("button:not([aria-label])")) { const t = b.textContent.trim(); if (A11Y[t]) b.setAttribute("aria-label", A11Y[t]); }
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

/* ================= KARAKTER OLUŞTURMA TESTİ ================= */
const ta = (k, ph = "", rows = 2) => `<textarea data-in="${k}" rows="${rows}" placeholder="${esc(ph)}">${esc(F[k] ?? "")}</textarea>`;
const sel = (k, opts) => `<select data-in="${k}">${opts.map(([v, l]) => `<option value="${v}" ${String(F[k] ?? "") === String(v) ? "selected" : ""}>${esc(l)}</option>`).join("")}</select>`;
const tog = (k, label, sub = "") => `<button class="starter ${F[k] ? "on" : ""}" data-a="tog" data-k="${k}" style="width:100%;text-align:left"><div class="grow"><b>${label}</b>${sub ? `<div class="tiny muted">${sub}</div>` : ""}</div><div class="check">${F[k] ? "✓" : ""}</div></button>`;
const PQ_TITLES = ["Başlarken", "Kim olmak istiyorum?", "Sevdiklerim, sevmediklerim", "İsteyip yapamadıklarım", "Ritmim", "Beni ne harekete geçirir?", "Bedenim", "Özgürlük", "Sorumluluklarım", "Karakter kartın"];
const statOpts = Object.entries(STATS).filter(([k]) => k !== "irade").map(([k, s]) => [k, s.label]);

function personaPage() {
  const p = UI.pq || 0, N = PQ_TITLES.length - 1;
  const head = `<div class="row between"><div><div class="label">${p === 0 ? "Karakter Oluşturma" : p < N ? `Bölüm ${p} / ${N - 1}` : "Sonuç"}</div><h2 style="margin-top:4px">${PQ_TITLES[p]}</h2></div><button class="icon-btn" data-a="pq-exit" aria-label="Kaydet ve çık">✕</button></div>
  ${p > 0 && p < N ? xpBlocks(Math.round((p / (N - 1)) * 100), N - 1, "thin") : ""}`;
  const nav = (next = "Devam") => `<div class="row mt2">${p > 0 ? `<button class="btn ghost" data-a="pq-prev">‹ Geri</button>` : ""}<button class="btn grow" data-a="pq-next">${next}</button></div>
    ${p > 0 && p < N ? `<button class="btn ghost block mt" data-a="pq-exit" style="box-shadow:none">Kaydet, sonra devam ederim</button>` : ""}<div style="height:16px"></div>`;
  let body = "";
  if (p === 0) body = `<div class="card mt"><p style="margin:0">Bu test seni tanımak için. Cevaplarına göre <b>sınıfın</b>, <b>zayıf noktan</b>, sana özel <b>XP kuralların</b>, görev ve ödül önerilerin çıkacak.</p>
    <ul class="small muted" style="padding-left:18px;margin:10px 0 0;line-height:1.6"><li>8 kısa bölüm, toplam ~10 dakika</li><li>İstediğin yerde bırakabilirsin, kaldığın yerden devam eder</li><li>Doğru cevap yok; ne kadar dürüst olursan program o kadar sana uyar</li></ul></div>
    <div class="av-stage mt">${avatarSVG(S.avatar, 6, { happy: true, outfit: outfitFor(S.avatar, dkey()) })}</div>${nav("Başlayalım")}`;
  if (p === 1) body = `<label class="f"><span>1 yıl sonra hayatında ne değişmiş olsun?</span>${ta("dream", "Örn: Çiğdem EP çıkmış, ortalamam 3'ün üstünde, sigarayı bırakmışım…", 3)}</label>
    <div class="label mt2">Önümüzdeki 3 ayın hedefleri</div>
    ${Array.from({ length: +F.goalN || 3 }, (_, k) => k + 1).map((i) => `<div class="card mt" style="padding:10px">${inp("g" + i, "text", ["Örn: Çiğdem EP'yi bitirmek", "Örn: Finallerden BB üstü", "Örn: Haftada 15 km koşmak"][i - 1] || "Bir hedef daha")}<div style="margin-top:8px">${sel("g" + i + "s", statOpts)}</div></div>`).join("")}
    ${(+F.goalN || 3) < 8 ? `<button class="btn ghost block mt" data-a="pq-more" data-k="goalN" data-d="3">＋ Hedef ekle</button>` : ""}
    <label class="f"><span>5 yıl sonraki sen nasıl biri? (isteğe bağlı)</span>${ta("future", "Kısaca…", 2)}</label>${nav()}`;
  if (p === 2) {
    const ACTS = allActivities(F);
    const answered = ACTS.filter(([id]) => F["l_" + id]).length;
    body = `<p class="small muted">Her biri için seç. Sevdiklerin <b>ödüllere</b>, sevmediklerin <b>daha çok XP'ye</b> dönüşecek. Seçince bir sonrakine geçer.</p>
    <div class="row between" style="position:sticky;top:-10px;z-index:2;background:var(--bg);padding:8px 0"><span class="label">${answered} / ${ACTS.length} cevaplandı</span>${answered < ACTS.length ? `<button class="btn sm ghost" data-a="like-skip">Kalanlar: fark etmez</button>` : ""}</div>
    ${ACTS.map(([id, label]) => `<div class="likecard ${F["l_" + id] ? "answered" : ""}" id="lc_${id}"><div class="row between"><div class="lc-title">${esc(label)}</div>${id.startsWith("u_") ? `<button class="btn sm ghost" data-a="act-del" data-k="${id}" style="margin-bottom:10px">Sil</button>` : ""}</div><div class="likeseg">
      ${[["like", "♥ Severim"], ["meh", "Fark etmez"], ["hate", "✕ Sevmem"]].map(([v, t]) => `<button data-a="like" data-k="${id}" data-v="${v}" class="${F["l_" + id] === v ? "on " + v : ""}">${t}</button>`).join("")}</div></div>`).join("")}
    <div class="card mt2"><div class="label">Listede olmayan bir şey ekle</div>
      <div style="margin-top:8px">${inp("newAct", "text", "Örn: Fotoğraf çekmek, satranç, konser…")}</div>
      <div class="row" style="margin-top:8px"><div class="grow">${sel("newActCat", Object.entries(CATS).map(([k, c]) => [k, c.label]))}</div><button class="btn sm" data-a="act-add">Ekle</button></div></div>${nav()}`;
  }
  if (p === 3) body = `<p class="small muted">Yapmak isteyip bir türlü yapamadığın şeyler. Her biri için seni en çok ne durduruyor?</p>
    ${Array.from({ length: +F.wantN || 4 }, (_, k) => k + 1).map((i) => `<div class="card mt" style="padding:10px">${inp("wt" + i, "text", ["Örn: Ahşap boyama", "Örn: 2. el pazarı gezmek", "Örn: İngilizce çalışmak", "Örn: Erken kalkmak"][i - 1] || "Bir tane daha")}<div style="margin-top:8px">${sel("wb" + i, Object.entries(BLOCKERS))}</div></div>`).join("")}
    ${(+F.wantN || 4) < 15 ? `<button class="btn ghost block mt" data-a="pq-more" data-k="wantN" data-d="4">＋ Bir tane daha ekle</button>` : ""}${nav()}`;
  if (p === 4) body = `<div class="row"><label class="f grow"><span>Genelde kaçta kalkarsın?</span>${inp("wake", "time")}</label><label class="f grow"><span>Kaçta yatarsın?</span>${inp("bed", "time")}</label></div>
    <label class="f"><span>Hedef uyku süren</span>${seg("sleep", [["6", "6 sa"], ["7", "7 sa"], ["8", "8 sa"], ["9", "9 sa"]], F.sleep)}</label>
    <label class="f"><span>Enerjin en çok ne zaman yüksek?</span>${seg("peak", [["sabah", "Sabah"], ["oglen", "Öğleden s."], ["aksam", "Akşam"], ["gece", "Gece"]], F.peak)}</label>
    <label class="f"><span>Haftalık programın (ders, takım, iş) ne kadar yoğun?</span>${seg("density", [["hafif", "Hafif"], ["orta", "Orta"], ["yogun", "Yoğun"]], F.density)}</label>${nav()}`;
  if (p === 5) body = `${MOTIVE_Q.map((m) => `<div class="mt"><div class="small" style="font-weight:600;margin-bottom:6px">${m.q}</div>${seg(m.k, [["a", m.a[0]], ["b", m.b[0]]], F[m.k])}</div>`).join("")}
    <div class="card mt2"><div class="small" style="font-weight:600;margin-bottom:6px">Kaçırdığın görevler sana bir şey kaybettirsin mi?</div>
    ${seg("penalty", [["evet", "Evet, ceza beni ateşler"], ["hayir", "Hayır, beni bıraktırır"]], F.penalty)}
    <p class="tiny muted" style="margin:8px 0 0">Evet: kaçırılan her görev ertesi gün 5 altın götürür (en fazla 30). Hayır: her 7 günlük seride bir <b>seri kalkanı</b> kazanırsın; kötü bir günde serini korur.</p></div>${nav()}`;
  if (p === 6) body = `<div class="label">Ağrın ya da sakatlığın var mı?</div>
    <div class="seg grid4 mt" style="margin-top:8px">${Object.entries(INJURY_REGIONS).map(([r, l]) => `<button data-a="tog" data-k="inj_${r}" class="${F["inj_" + r] ? "on" : ""}">${l}</button>`).join("")}</div>
    ${Object.keys(INJURY_REGIONS).filter((r) => F["inj_" + r]).map((r) => `<div class="mt"><div class="small" style="font-weight:600;margin-bottom:6px">${INJURY_REGIONS[r]}: ne kadar?</div>${seg("injs_" + r, [["hafif", "Hafif"], ["orta", "Orta"], ["ciddi", "Ciddi"]], F["injs_" + r])}</div>`).join("")}
    ${Object.keys(INJURY_REGIONS).some((r) => F["injs_" + r] === "ciddi") ? `<div class="note mt">Ciddi ağrıda o bölgeyi zorlayan hareketleri programdan çıkarırım, ama bir fizyoterapiste ya da doktora görünmeni öneririm.</div>` : ""}
    <label class="f"><span>Bir antrenmana kaç dakika ayırmak istersin?</span>${seg("wmin", [["20", "20 dk"], ["30", "30 dk"], ["45", "45 dk"], ["60", "60 dk"]], F.wmin)}</label>
    <label class="f"><span>Haftalık koşu hedefin (km, koşmuyorsan boş bırak)</span>${inp("runkm", "number", "Örn: 15")}</label>${nav()}`;
  if (p === 7) body = `<p class="small muted">Bu bölüm <b>isteğe bağlı</b>. Uzaklaşmak istediğin alışkanlıkları seç; bir sonraki güncellemede gelecek <b>Özgürlük</b> modülü bu cevaplarla kurulacak. Kayma cezalandırılmaz, dürüst giriş XP kazandırır.</p>
    ${tog("f_sigara", "Sigara")}
    ${F.f_sigara ? `<div class="card" style="margin:6px 0 10px"><div class="row"><label class="f grow" style="margin-top:0"><span>Günde ortalama</span>${inp("f_sigara_n", "number", "adet")}</label><label class="f grow" style="margin-top:0"><span>Paket fiyatı (₺)</span>${inp("f_sigara_pack", "number", "₺")}</label></div>
      <label class="f"><span>Nasıl bırakmak istersin?</span>${seg("f_sigara_mode", [["kademeli", "Kademeli azaltarak"], ["tarih", "Belirli bir tarihte"]], F.f_sigara_mode)}</label>
      ${F.f_sigara_mode === "tarih" ? `<label class="f"><span>Bırakma tarihi</span>${inp("f_sigara_date", "date")}</label>` : ""}</div>` : ""}
    ${tog("f_alkol", "Alkol")}
    ${F.f_alkol ? `<div class="card" style="margin:6px 0 10px"><div class="row"><label class="f grow" style="margin-top:0"><span>Haftada kaç gün içiyorsun?</span>${inp("f_alkol_n", "number", "gün")}</label><label class="f grow" style="margin-top:0"><span>Hedef: en fazla</span>${inp("f_alkol_goal", "number", "gün / hafta")}</label></div></div>` : ""}
    ${tog("f_sosyal", "Sosyal medya")}
    ${F.f_sosyal ? `<div class="card" style="margin:6px 0 10px"><label class="f" style="margin-top:0"><span>Günlük hedef süre</span>${seg("f_sosyal_min", [["30", "30 dk"], ["60", "1 sa"], ["90", "1,5 sa"], ["120", "2 sa"]], F.f_sosyal_min)}</label></div>` : ""}
    ${tog("f_kalkan", "Pornografi", "Uygulamada sadece senin verdiğin takma adla görünür")}
    ${F.f_kalkan ? `<div class="card" style="margin:6px 0 10px"><label class="f" style="margin-top:0"><span>Takma ad</span>${inp("f_kalkan_alias", "text", "Kalkan")}</label></div>` : ""}
    <div class="note mt">Uzun süredir her gün yoğun alkol kullanan biri için birden bırakmak tehlikeli olabilir; o durumda azaltma ve doktor desteği gerekir. Ücretsiz destek: <b>ALO 171</b> (sigara bırakma), <b>Yeşilay 115</b> (alkol ve diğer bağımlılıklar).</div>${nav()}`;
  if (p === 8) body = `<p class="small muted">Düzenli yaptığın işleri seç ve ne sıklıkla yaptığını yaz. Her biri bir <b>ihtiyaç barı</b> olur: zamanla boşalır, yaklaşınca ve gecikince uyarır. Sonra kendi alışkanlığına göre sıklığı öğrenir.</p>
    ${CHORE_PRESETS.concat((F.customChores || []).map((c) => [c.id, c.name, c.icon, c.every])).map(([id, name, ic, def]) => `<div class="row" style="padding:7px 0;border-bottom:2px solid var(--line)"><button data-a="tog" data-k="c_${id}" class="check" style="${F["c_" + id] ? "background:var(--acc);border-color:var(--acc);color:var(--acc-ink)" : ""}" aria-label="${name}">${F["c_" + id] ? "✓" : ""}</button>
      <span style="font-size:20px">${ic}</span><span class="grow small" style="font-weight:600">${name}</span>
      ${F["c_" + id] ? `<span class="tiny muted">her</span><input type="number" inputmode="numeric" data-in="ce_${id}" value="${esc(F["ce_" + id] ?? def)}" style="width:62px;padding:8px;text-align:center"><span class="tiny muted">günde</span>` : ""}</div>`).join("")}
    <div class="card mt2"><div class="label">Kendi sorumluluğunu ekle</div>
      <div style="margin-top:8px">${inp("newChore", "text", "Örn: Kediye mama, saç tıraşı, takım raporu…")}</div>
      <div class="row" style="margin-top:8px"><span class="tiny muted">her</span><input type="number" inputmode="numeric" data-in="newChoreEvery" value="${esc(F.newChoreEvery ?? 7)}" style="width:70px;padding:8px;text-align:center"><span class="tiny muted grow">günde bir</span><button class="btn sm" data-a="chore-add-q">Ekle</button></div></div>${nav("Karakterimi oluştur")}`;
  if (p === 9) {
    const pr = buildProfile(F);
    const sug = suggestions(pr, S.tasks.filter((t) => !t.deletedAt).map((t) => t.title));
    const cls = CLASSES[pr.cls];
    const tip = pairingTip(pr);
    body = `<div class="card mt accent" style="text-align:center"><div class="av-stage" style="border:0;height:150px">${avatarSVG(S.avatar, 6, { happy: true, outfit: outfitFor(S.avatar, dkey()) })}</div>
      <div class="label mt">Sınıfın</div><div class="px-font" style="font-size:30px;font-weight:700;color:var(--acc)">${cls.name}</div><p class="small" style="margin:6px 0 0">${cls.desc}</p></div>
      <div class="card mt"><div class="label">Kuralların</div>
        <ul class="small" style="padding-left:18px;margin:8px 0 0;line-height:1.55">
        <li>${pr.penalty ? "<b>Ceza modu açık:</b> kaçırılan görev ertesi gün altın götürür." : "<b>Seri kalkanı:</b> her 7 günlük seride bir kalkan; kötü günde serini korur."}</li>
        ${pr.hatedCats.length ? `<li>Sevmediğin işler <b>×1.3 XP</b> verir.</li>` : ""}
        ${pr.goals.length ? `<li>Hedefine bağlı görevler <b>×1.25 XP</b> verir.</li>` : ""}
        <li>Zor ve orta görevleri <b>${{ sabah: "sabah", oglen: "öğleden sonra", aksam: "akşam", gece: "gece" }[pr.peak]}</b> yaparsan <b>×1.1</b>.</li>
        <li>14 günde yarısından azını yaptığın görevler kendiliğinden <b>×1.2</b> değerlenir.</li></ul></div>
      ${pr.weakness ? `<div class="card mt"><div class="label">Zayıf noktan</div><b class="px-font" style="font-size:17px">${BLOCKERS[pr.weakness]}</b><p class="small muted" style="margin:6px 0 0">${BLOCKER_TIPS[pr.weakness]}</p></div>` : ""}
      ${tip ? `<div class="card mt"><div class="label">Eşleştirme</div><p class="small" style="margin:6px 0 0">${esc(tip)}</p></div>` : ""}
      ${sug.length ? `<div class="section-title"><h2>Sana özel öneriler</h2><span class="tiny muted">seçtiklerin eklenir</span></div>
      <p class="tiny muted" style="margin:-4px 2px 8px">Görevlerin sıklığını sen seç. Haftalık programın "${{ hafif: "hafif", orta: "orta", yogun: "yoğun" }[pr.density] || "orta"}" dediğin için her gün en fazla ${ROUTINE_CAP[pr.density] || 4} sabit iş öneriyorum.</p>
      ${sug.map((s) => { const dup = s.kind === "task" && similarTo(s.data.title), on = dup ? F["s_" + s.id] === true : F["s_" + s.id] !== false; const fq = F["f_" + s.id] || sugFreq(s); return `<div class="starter ${on ? "on" : ""}" style="flex-wrap:wrap"><button data-a="sug" data-k="${s.id}" class="row grow" style="background:none;border:0;color:inherit;text-align:left;padding:0;gap:10px"><span class="pill">${{ task: "Görev", reward: "Ödül", chore: "Bar" }[s.kind]}</span><div class="grow"><b>${esc(s.label)}</b><div class="tiny muted">${s.kind === "task" ? FREQS.find((x) => x[0] === fq)?.[1] || "" : esc(s.sub)}${dup ? ` · <span class="red">"${esc(dup.title)}" zaten var</span>` : ""}</div></div><div class="check">${on ? "✓" : ""}</div></button>
        ${on && s.kind === "task" ? `<div class="seg mini" style="width:100%;margin-top:8px;flex-wrap:wrap">${FREQS.map(([v, l]) => `<button data-a="seg" data-k="f_${s.id}" data-v="${v}" class="${fq === v ? "on" : ""}">${l}</button>`).join("")}</div>` : ""}</div>`; }).join("")}` : ""}
      <button class="btn block mt2" data-a="pq-apply">Karakterimi kaydet</button>
      <button class="btn ghost block mt" data-a="pq-prev">‹ Cevaplarımı değiştir</button><div style="height:16px"></div>`;
  }
  return head + body;
}

function personaDefaults() {
  return { sleep: "8", peak: "aksam", density: "orta", wmin: "45", wake: "08:00", bed: "00:00", f_sigara_mode: "kademeli", f_sosyal_min: "60",
    g1s: "zanaat", g2s: "zihin", g3s: "beden", wb1: "baslama", wb2: "vakit", wb3: "motivasyon", wb4: "enerji" };
}
function characterCard() {
  const p = S.me;
  if (!p?.done) return "";
  const cls = CLASSES[p.cls];
  const LIKE = Object.fromEntries(allActivities(p.answers || {}).map((a) => [a[0], a[1]]));
  const fr = p.freedom || {};
  const frList = [fr.sigara && "Sigara", fr.alkol && "Alkol", fr.sosyal && "Sosyal medya", fr.kalkan && fr.kalkan.alias].filter(Boolean);
  return `<div class="row between"><h2>Karakter kartın</h2><button class="icon-btn" data-a="close-sheet" aria-label="Kapat">✕</button></div>
  <div class="card mt accent" style="text-align:center"><div class="label">Sınıf</div><div class="px-font" style="font-size:28px;font-weight:700;color:var(--acc)">${cls.name}</div><p class="small" style="margin:6px 0 0">${cls.desc}</p></div>
  ${p.dream ? `<div class="card mt"><div class="label">1 yıl sonra</div><p style="margin:6px 0 0">${esc(p.dream)}</p></div>` : ""}
  ${p.goals.length ? `<div class="card mt"><div class="label">3 aylık hedefler</div><ul class="list-plain mt" style="margin-top:4px">${p.goals.map((g) => `<li class="row between small"><b>${esc(g.title)}</b><span class="pill">${STATS[g.stat]?.label}</span></li>`).join("")}</ul></div>` : ""}
  <div class="card mt"><div class="label">Sevdiklerin</div><div class="chips" style="margin-top:8px">${p.likes.map((l) => `<span class="chip">${LIKE[l]}</span>`).join("") || "<span class='tiny muted'>—</span>"}</div>
    <div class="label mt">Sevmediklerin</div><div class="chips" style="margin-top:8px">${p.hates.map((l) => `<span class="chip">${LIKE[l]}</span>`).join("") || "<span class='tiny muted'>—</span>"}</div></div>
  ${p.weakness ? `<div class="card mt"><div class="label">Zayıf noktan</div><b>${BLOCKERS[p.weakness]}</b><p class="small muted" style="margin:6px 0 0">${BLOCKER_TIPS[p.weakness]}</p></div>` : ""}
  <div class="card mt"><div class="label">Ritim</div><p class="small" style="margin:6px 0 0">Kalkış ${p.wake} · yatış ${p.bed} · hedef ${p.sleepGoal} saat uyku · enerji zirvesi: ${{ sabah: "sabah", oglen: "öğleden sonra", aksam: "akşam", gece: "gece" }[p.peak]}</p>
    <div class="label mt">Mod</div><p class="small" style="margin:6px 0 0">${p.penalty ? "Ceza modu" : `Seri kalkanı · şu an ${S.shields} kalkan`}</p>
    ${Object.keys(p.injuries || {}).length ? `<div class="label mt">Dikkat edilen bölgeler</div><p class="small" style="margin:6px 0 0">${Object.entries(p.injuries).map(([r, s]) => `${INJURY_REGIONS[r]} (${s})`).join(", ")}</p>` : ""}
    ${frList.length ? `<div class="label mt">Özgürlük</div><p class="small" style="margin:6px 0 0">${frList.map(esc).join(", ")}</p>` : ""}</div>
  <button class="btn ghost block mt2" data-a="persona-open">Testi yeniden yap</button><div style="height:16px"></div>`;
}

function applyPersona() {
  const pr = buildProfile(F);
  const sug = suggestions(pr, S.tasks.filter((t) => !t.deletedAt).map((t) => t.title)).filter((s) => !(s.kind === "task" && similarTo(s.data.title) && F["s_" + s.id] !== true));
  const answers = { ...F };
  let added = 0;
  for (const s of sug) {
    if (answers["s_" + s.id] === false) continue;
    if (s.kind === "task") { S.tasks.push({ id: uid(), createdAt: dkey(), date: null, time: "", ...s.data, ...freqData(answers["f_" + s.id] || sugFreq(s)) }); added++; }
    if (s.kind === "reward" && !S.rewards.some((r) => r.title === s.data.title)) { S.rewards.push({ id: uid(), claims: [], ...s.data }); added++; }
    if (s.kind === "chore" && !S.chores.some((c) => c.id === s.data.id)) { S.chores.push({ ...s.data, last: null, hist: [] }); added++; }
  }
  const first = !S.me?.done;
  S.me = { ...pr, answers, date: dkey() };
  barriersEnsure();
  for (const w of pr.wants) if (!S.barriers.some((b) => b.title.toLocaleLowerCase("tr") === w.title.toLocaleLowerCase("tr"))) S.barriers.push({ id: uid(), title: w.title, blocker: w.blocker, created: dkey(), checks: [], plan: null, status: "acik" });
  S.goals ||= [];
  for (const g of pr.goals) if (!S.goals.some((x) => x.id === g.id || x.title.toLowerCase() === g.title.toLowerCase())) S.goals.push({ ...newGoal({ title: g.title, stat: g.stat }, dkey()), status: "taslak" });
  S.meDraft = null;
  const p = S.fitness.program, lastT = S.fitness.tests[S.fitness.tests.length - 1];
  if (p && !p.v && lastT) {
    const np = generateProgram(lastT, p.goal, p.days, { minutes: pr.workoutMin, injuries: pr.injuries });
    np.next = p.next; np.createdAt = p.createdAt;
    S.fitness.program = np;
  }
  if (first) { for (const k of Object.keys(STATS)) addStat(k, 10); grant(100, 50, "Karakter kartı"); } else save();
  closeSheet();
  UI.pq = 0;
  render();
  confetti();
  toast(`Karakterin kaydedildi${added ? ` · ${added} öneri eklendi` : ""}`);
}

/* ---------- İhtiyaç barları ---------- */
const daysBetween = (a, b) => Math.round((parseKey(b) - parseKey(a)) / 864e5);
function choreState(c) {
  const days = c.last ? daysBetween(c.last, dkey()) : c.every;
  const pct = Math.max(0, Math.min(100, Math.round((1 - days / c.every) * 100)));
  const left = c.every - days;
  const status = days > c.every ? "late" : left <= 1 ? "soon" : "ok";
  const text = !c.last ? "Henüz işaretlenmedi" : days === 0 ? "Bugün yapıldı" : status === "late" ? `${days - c.every} gün gecikti` : left === 0 ? "Bugün sırası" : left === 1 ? "Yarın sırası" : `${left} gün var`;
  return { days, pct, left, status, text };
}
function choreSuggest(c) {
  const h = c.hist || [];
  if (h.length < 4) return null;
  const iv = h.slice(1).map((d, i) => daysBetween(h[i], d)).filter((x) => x > 0).sort((a, b) => a - b);
  if (iv.length < 3) return null;
  const med = iv[Math.floor(iv.length / 2)];
  return Math.abs(med - c.every) >= 1 ? med : null;
}
function choreRow(c, compact = false) {
  const st = choreState(c);
  const sugg = !compact && choreSuggest(c);
  return `<div class="card" style="padding:10px 12px;margin-top:8px">
    <div class="row"><span style="font-size:20px">${c.icon || "🔁"}</span><div class="grow"><div class="row between"><b class="small">${esc(c.name)}</b><span class="tiny ${st.status === "late" ? "red" : st.status === "soon" ? "gold" : "muted"}" style="font-weight:600">${st.text}</span></div>
    <div style="margin-top:6px">${xpBlocks(st.pct, 10, "thin " + (st.status === "late" ? "warn" : st.status === "soon" ? "" : "ok"))}</div></div>
    <button class="btn sm ${st.days === 0 && c.last ? "ghost" : ""}" data-a="chore-done" data-id="${c.id}">${st.days === 0 && c.last ? "✓" : "Yaptım"}</button>
    ${compact ? "" : `<button class="icon-btn" data-a="chore-edit" data-id="${c.id}" aria-label="${esc(c.name)} düzenle" style="width:36px;height:36px">✎</button>`}</div>
    ${sugg ? `<div class="note mt" style="margin-top:8px">Genelde <b>${sugg} günde bir</b> yapıyorsun. <button class="btn sm ghost" data-a="chore-adapt" data-id="${c.id}" data-v="${sugg}" style="margin-left:6px">Sıklığı ${sugg} gün yap</button></div>` : ""}</div>`;
}
function choreForm() {
  return `<h2>${F.id ? "Sorumluluğu düzenle" : "Yeni sorumluluk"}</h2>
  <label class="f"><span>Ad</span>${inp("name", "text", "Örn: Çamaşır")}</label>
  <label class="f"><span>İkon</span>${iconGrid("icon", ["🧺", "🍽️", "🧹", "🛒", "🗑️", "🛏️", "🪴", "🧾", "🏍️", "📞", "💊", "✂️", "🚿", "🐾", "📦", "🔧", "👥", "📡"], F.icon)}</label>
  <label class="f"><span>Kaç günde bir?</span>${inp("every", "number", "3")}</label>
  <button class="btn block mt2" data-a="chore-save">Kaydet</button>
  ${F.id ? `<button class="btn danger block mt" data-a="chore-del">Sil</button>` : ""}`;
}

/* ================= OKUL + HAFTALIK TAKVİM ================= */
const fmtShort = (k) => { const d = parseKey(k); return `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)}`; };
const minNow = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
const durTxt = (m) => (m >= 60 ? `${Math.floor(m / 60)} sa ${m % 60 ? (m % 60) + " dk" : ""}` : `${m} dk`).trim();
const daysUntil = (k) => Math.round((parseKey(k) - parseKey(dkey())) / 864e5);
const absLimitOf = (c) => (c.absLimit != null && c.absLimit !== "" ? +c.absLimit : defaultAbsLimit(c));
const isRidvan = () => /r[ıi]dvan/i.test(S.profile.name || "");

function syncPrepTasks() {
  const sc = S.school, today = dkey();
  for (const e of sc.exams) {
    const id = "prep_" + e.id;
    let t = S.tasks.find((x) => x.id === id);
    const c = sc.courses.find((x) => x.id === e.courseId);
    const want = +e.prep > 0 && !e.optional && e.date > today;
    if (!want) { if (t && !t.deletedAt) t.deletedAt = today; continue; }
    const from = addDaysK(e.date, -(+e.prep)), to = addDaysK(e.date, -1);
    const data = { title: `${EXAM_KINDS[e.kind]} hazırlığı: ${c ? c.name : "Sınav"}`, icon: "📖", cat: "ders", diff: 3, type: "range", from, to, examId: e.id, deletedAt: null };
    if (t) Object.assign(t, data);
    else S.tasks.push({ id, createdAt: from > today ? from : today, days: [], date: null, time: "", goal: null, ...data });
  }
  for (const t of S.tasks) if (t.examId && !sc.exams.some((e) => e.id === t.examId) && !t.deletedAt) t.deletedAt = today;
}

function attLine(c) {
  if (c.attend === false) return { txt: "", cls: "" };
  const a = attendanceStats(S.school, c, dkey());
  const pctTxt = a.known ? `%${(a.pct * 100).toFixed(a.pct === 1 ? 0 : 1).replace(".", ",")}` : "—";
  const missTxt = a.canMiss < 0 ? "devam şartı risk altında" : a.canMiss === 0 ? "hiç saat kaçıramazsın" : `en fazla ${a.canMiss} saat daha kaçırabilirsin`;
  const cls = a.canMiss < 0 ? "red" : a.canMiss <= 2 ? "red" : a.canMiss <= 4 ? "gold" : "";
  return { a, pctTxt, missTxt, cls, txt: `Katılım ${pctTxt} · ${missTxt}` };
}
function classRow(x, k) {
  const { course: c, slot: s, key } = x;
  const att = S.school.att[key];
  const isToday = k === dkey();
  const n = minNow(), a = toMin(s.s), b = toMin(s.e);
  const phase = !isToday ? (k < dkey() ? "after" : "before") : n < a ? "before" : n < b ? "during" : "after";
  const AL = attLine(c);
  const when = !isToday ? "" : phase === "before" ? (a - n <= 180 ? `${durTxt(a - n)} sonra` : "") : phase === "during" ? "Şu an derste" : "Bitti";
  let act = "";
  if (c.attend === false) act = `<span class="pill">Muaf</span>`;
  else if (att) act = `<button class="pill ${att === "gittim" ? "green" : "red"}" data-a="att-clear" data-k="${key}" style="padding:6px 9px">${{ gittim: "Gittim ✓", gitmedim: "Gitmedim", gitmeyecegim: "Gitmeyeceğim" }[att]}</button>`;
  else if (phase === "before") act = `<button class="btn sm ghost" data-a="att" data-k="${key}" data-v="gitmeyecegim">Gitmeyeceğim</button>`;
  else act = `<div class="row wrap" style="gap:6px">${S.school.deysis && phase === "during" ? `<button class="btn sm" data-a="att-qr" data-k="${key}">QR yoklama ↗</button>` : ""}<button class="btn sm green" data-a="att" data-k="${key}" data-v="gittim">Gittim</button><button class="btn sm ghost" data-a="att" data-k="${key}" data-v="gitmedim">Gitmedim</button></div>`;
  return `<div class="quest" style="${c.attend === false ? "opacity:.6" : ""}"><div class="bar" style="background:${c.color}"></div>
    <div style="width:54px;flex:none;text-align:center"><div class="px-font" style="font-size:16px;font-weight:700">${s.s}</div><div class="tiny muted">${s.e}</div></div>
    <div class="grow"><div class="t">${esc(c.name)}</div><div class="meta"><span>${esc(c.code || "")}</span>${s.room ? `<span>${esc(s.room)}</span>` : ""}${when ? `<span style="color:var(--info)">${when}</span>` : ""}
      ${c.attend !== false ? `<span class="${AL.cls}">${AL.txt}</span>` : ""}<span>${periodsOf(s)} saat</span></div>
      <div style="margin-top:10px">${act}</div></div></div>`;
}
function examCountdowns() {
  const list = upcomingExams(S.school, dkey()).filter((e) => daysUntil(e.date) <= 30).slice(0, 2);
  if (!list.length) return "";
  return list.map((e) => {
    const d = daysUntil(e.date);
    return `<div class="card mt" style="border-color:${d <= 3 ? "var(--warn)" : "var(--line)"}"><div class="row"><div class="grow"><div class="label" style="color:${d <= 3 ? "var(--warn)" : "var(--acc)"}">${EXAM_KINDS[e.kind]}</div>
      <b class="px-font" style="font-size:17px">${esc(examTitle(S.school, e).split(": ")[1])}</b><div class="tiny muted">${fmtDate(e.date)} · ${e.time}${e.room ? " · " + esc(e.room) : ""}</div></div>
      <div class="center"><div class="px-font" style="font-size:34px;font-weight:700;line-height:1;color:${d <= 3 ? "var(--warn)" : "var(--ink)"}">${d === 0 ? "BUGÜN" : d}</div>${d ? `<div class="tiny muted">gün</div>` : ""}</div></div></div>`;
  }).join("");
}
function attWarnings(day) {
  const risky0 = S.school.courses.filter((c) => c.attend !== false && c.dey).map((c) => ({ c, L: attLine(c) })).filter((x) => x.L.a.canMiss <= 2);
  const risky = day ? risky0.filter(({ c }) => (c.slots || []).some((x) => x.d === wday(day))) : risky0;
  if (!risky.length) return "";
  return risky.map(({ c, L }) => `<div class="card mt" style="border-color:var(--warn)"><div class="label" style="color:var(--warn)">Devam uyarısı</div>
    <b class="px-font" style="font-size:16px">${esc(c.name)} · ${L.pctTxt}</b><p class="small" style="margin:6px 0 0">${L.a.canMiss < 0 ? `Kalan derslerin hepsine girsen bile %${Math.round(L.a.min * 100)} altında kalıyorsun. Hocanla ya da danışmanınla konuş.` : L.a.canMiss === 0 ? "Dönem sonuna kadar <b>hiçbir</b> saati kaçırmaman lazım." : `Dönem sonuna kadar en fazla <b>${L.a.canMiss} saat</b> kaçırabilirsin.`}</p></div>`).join("");
}
/* ----- Özgürlük şifreleme (bulut kopyası) ----- */
async function vaultOut(st) {
  if (st.freeEnc && !st.free?.pinHash) return { ...st, free: st.freeEnc, freeEnc: undefined };
  if (!st.free?.pinHash) return st;
  const k = await loadKey();
  if (!k) return st; // anahtar yoksa (PIN bu sürümden önce konduysa) bir kez kilidi açınca şifrelemeye başlar
  return { ...st, free: { ...(await seal(st.free, k)), len: st.free.pinLen || 4 }, freeEnc: undefined };
}
async function vaultIn(data) {
  if (!data?.free?.__enc) return data;
  const k = await loadKey();
  if (k && k.salt === data.free.salt) { try { return { ...data, free: await unseal(data.free, k.key), freeEnc: undefined }; } catch {} }
  // çözülemedi: yerel düz kopyayı koru, şifreli bloğu sakla
  return { ...data, free: S.free && !S.freeEnc ? S.free : freshFree(), freeEnc: data.free };
}
const pinLen = () => (F.setPin ? 6 : S.freeEnc ? S.freeEnc.len || 4 : S.free?.pinLen || 4);
async function vaultSetPin(pin) {
  const salt = S.free.encSalt || (S.free.encSalt = newSalt());
  await remember(await deriveKey(pin, salt), salt);
}
/* ----- "Yaptım, zaten bitti": plandaki bir görevi bugün ya da geçmiş bir güne tamamlandı yaz ----- */
function didView() {
  const t = S.tasks.find((x) => x.id === F.mid); if (!t) return "";
  const days = Array.from({ length: PAST_DAYS + 1 }, (_, i) => addDays(dkey(), -i)).filter((k) => k === dkey() || pastOk(k));
  const lbl = (k, i) => (i === 0 ? "Bugün" : i === 1 ? "Dün" : `${DAYS[wday(k)]} ${parseKey(k).getDate()}`);
  const doneOn = (k) => (S.completions[k] || {})[t.id] !== undefined;
  return `<div class="row between"><h2>✅ Ne zaman yaptın?</h2><button class="icon-btn" data-a="close-sheet" aria-label="Kapat">✕</button></div>
  <p class="small muted"><b>${esc(t.title)}</b>${t.type === "once" ? "" : " · tekrar eden görev: seçtiğin gün için tamamlandı sayılır"}</p>
  <div class="seg grid4">${days.map((k, i) => `<button data-a="task-did-on" data-v="${k}" ${doneOn(k) ? "disabled" : ""}>${lbl(k, i)}${doneOn(k) ? " ✓" : ""}</button>`).join("")}</div>
  <button class="btn ghost block mt" data-a="tog" data-k="vague">🤷 Tam hatırlamıyorum</button>
  ${F.vague ? `<div class="card mt"><p class="small muted" style="margin:0 0 8px">Sorun değil. Kabaca ne zamandı?</p>
    <div class="seg grid4" style="grid-template-columns:repeat(${t.type === "once" ? 3 : 2},1fr)"><button data-a="task-did-vague" data-v="week">Bu hafta bir ara</button><button data-a="task-did-vague" data-v="lastweek">Geçen hafta</button>${t.type === "once" ? `<button data-a="task-did-vague" data-v="older">Daha önce</button>` : ""}</div>
    <p class="tiny muted" style="margin:8px 0 0">Gün belli olmadığı için XP'si verilir ama hiçbir günün yüzdesine ya da serine yazılmaz.${t.type === "once" ? " \"Daha önce\" seçilirse görev sadece kapanır." : ""}</p></div>` : ""}
  <p class="tiny muted mt">Bugün ya da son ${PAST_DAYS} gün için o günün XP'si, yüzdesi ve serin güncellenir.</p><div style="height:12px"></div>`;
}
function didOn(id, k) {
  const t = S.tasks.find((x) => x.id === id); if (!t) return;
  if (t.type === "once") t.date = k;
  else if (!scheduledOn(t, k)) { S.extras ||= {}; (S.extras[k] ||= {})[t.id] = 1; if (S.skips?.[k]?.[t.id]) delete S.skips[k][t.id]; }
  _plan = null;
  if (k === dkey()) { UI.noUndo = true; toggleTask(id, k); UI.noUndo = false; }
  else markPast(id, k);
}
/* ----- Hızlı işaretleme (akşam bildirimi buraya açar) ----- */
function quickView() {
  const k = dkey(), comp = S.completions[k] || {};
  const list = todaysTasks(k).filter((t) => t.type !== "once" || !t.doneAt || t.doneAt === k);
  const left = list.filter((t) => comp[t.id] === undefined).length, ds = dayStat(k);
  const past = pastMissing();
  const row = (t, kk, done) => `<button class="quest ${done ? "done" : ""}" data-a="quick-tog" data-id="${t.id}" data-k="${kk}" style="width:100%;text-align:left;color:var(--ink);min-height:64px"><div class="bar" style="background:${CATS[t.cat]?.color}"></div><div class="ic">${t.icon || CATS[t.cat]?.icon || "•"}</div><div class="grow"><div class="t">${esc(t.title)}</div>${t.time ? `<div class="meta"><span>⏰ ${esc(t.time)}</span></div>` : ""}</div><div class="check">${done ? "✓" : ""}</div></button>`;
  return `<div class="row between"><h2>Bugün neleri yaptın?</h2><button class="icon-btn" data-a="close-sheet" aria-label="Kapat">✕</button></div>
  <p class="small muted">Yaptıklarına dokun, hepsi bu kadar. Yanlış dokunursan tekrar dokun.</p>
  <div class="card row between"><b>${ds.d}/${ds.s}</b><span class="small ${ds.s && ds.d / ds.s >= 0.6 ? "green" : "muted"}">${ds.s && ds.d / ds.s >= 0.6 ? "Seri güvende ✓" : `Seri için ${Math.max(0, Math.ceil(ds.s * 0.6) - ds.d)} görev daha`}</span></div>
  ${list.sort((a, b) => (comp[a.id] !== undefined) - (comp[b.id] !== undefined)).map((t) => row(t, k, comp[t.id] !== undefined)).join("") || `<div class="card small muted">Bugün için görev yok.</div>`}
  ${isTrainingDay(k) && !sessionOn(k) ? `<p class="tiny muted">Antrenmanı Takip sekmesinden kaydedebilirsin.</p>` : ""}
  ${past.length ? `<button class="btn ghost block mt" data-a="past-open">🕰 Önceki günlerde ${past.reduce((a, x) => a + x.n, 0)} işaretsiz görev var</button>` : ""}
  <button class="btn block mt2" data-a="close-sheet">${left ? "Şimdilik bu kadar" : "Bitti 🎉"}</button><div style="height:16px"></div>`;
}
function handleGo(url) {
  const q = new URL(url, location.href).searchParams.get("q");
  if (!q || !S?.onboarded) return;
  UI.tab = "today"; render();
  if (q === "done" && sade()) { UI.todayList = true; render(); }
  else if (q === "done") openSheet(quickView, true);
  else if (q === "past") openSheet(pastView, true);
}
/* ----- Geçmişi düzelt: unutulan işaretlemeler ----- */
const PAST_DAYS = 7;
const pastOk = (k) => k < dkey() && k >= addDays(dkey(), -PAST_DAYS) && k >= S.createdAt;
const pastTasks = (k) => S.tasks.filter((t) => !t.deletedAt && scheduledOn(t, k) && (t.type !== "once" || !t.doneAt || t.doneAt === k));
function markPast(id, k) {
  const t = S.tasks.find((x) => x.id === id);
  if (!t || !pastOk(k)) return;
  S.completions[k] ||= {}; S.goldGiven[k] ||= {};
  if (S.completions[k][id] !== undefined) return;
  _streak = null;
  const wasOk = (() => { const d = dayStat(k); return d.s > 0 && d.d / d.s >= 0.6; })();
  const xp = Math.round(DIFFS[t.diff].xp * multiplier()), g = Math.ceil(xp / 2);
  S.completions[k][id] = xp; S.goldGiven[k][id] = g;
  addStat(CAT_STAT[t.cat] || "duzen", xp);
  if (t.goalStep) { const f = findStep(t.goalStep); if (f && !f.s.done) { f.s.done = Date.now(); f.s.via = "task"; } }
  if (t.examId) applyStudy(t, k, false);
  S.stats.tasksDone++;
  if (t.type === "once") t.doneAt = k;
  S.xp += xp; S.gold += g; S.xpDay ||= {}; S.xpDay[k] = (S.xpDay[k] || 0) + xp;
  const ds = dayStat(k), nowOk = ds.s > 0 && ds.d / ds.s >= 0.6;
  const notes = [];
  if (!wasOk && nowOk) {
    S.pastRefund ||= {}; const R = (S.pastRefund[k] = {});
    if (S.penaltyDays[k]) { S.gold += S.penaltyDays[k]; R.gold = S.penaltyDays[k]; notes.push(`ceza iade +${S.penaltyDays[k]} altın`); delete S.penaltyDays[k]; }
    if (S.shieldDays[k] && S.shields < 2) { delete S.shieldDays[k]; S.shields++; R.shield = 1; notes.push("kalkanın geri geldi"); }
  }
  if (ds.s >= 3 && ds.d === ds.s && !S.stats.perfectDates[k]) { S.stats.perfectDates[k] = 1; S.stats.perfectDays++; S.xp += 25; S.gold += 10; notes.push("💯 kusursuz gün"); }
  _streak = null;
  const st = streakInfo(); if (st.total > S.stats.bestStreak) S.stats.bestStreak = st.total;
  save();
  toast(`✓ ${fmtShort(k)}: ${t.title} · +${xp} XP${notes.length ? " · " + notes.join(", ") : ""}`);
}
function pastMissing() {
  const out = [];
  for (let i = 1; i <= 3; i++) {
    const k = addDays(dkey(), -i); if (!pastOk(k)) break;
    const comp = S.completions[k] || {}, miss = pastTasks(k).filter((t) => comp[t.id] === undefined);
    if (miss.length) out.push({ k, n: miss.length });
  }
  return out;
}
function pastCard() {
  if (S.prefs.pastSeen === dkey()) return "";
  const m = pastMissing(); if (!m.length) return "";
  const y = m[0], total = m.reduce((a, x) => a + x.n, 0);
  const when = y.k === addDays(dkey(), -1) ? "Dün" : fmtShort(y.k);
  return `<div class="card mt"><b class="small">🕰 İşaretlemeyi unuttun mu?</b><div class="tiny muted" style="margin:4px 0 10px">${when}${m.length > 1 ? " ve öncesinde" : ""} ${total} görev işaretsiz kaldı. Yaptıysan şimdi işaretle; XP'n ve serin geri gelir.</div>
  <div class="row"><button class="btn sm grow" data-a="past-open">Geçmişi düzelt</button><button class="btn sm ghost grow" data-a="past-dismiss">Yapmadım</button></div></div>`;
}
function pastView() {
  const days = Array.from({ length: PAST_DAYS }, (_, i) => addDays(dkey(), -(i + 1))).filter(pastOk);
  const blocks = days.map((k) => {
    const comp = S.completions[k] || {}, list = pastTasks(k);
    if (!list.length) return "";
    const ds = dayStat(k), pct = ds.s ? Math.round((ds.d / ds.s) * 100) : 0;
    return `<div class="section-title"><h2>${k === addDays(dkey(), -1) ? "Dün" : fmtShort(k) + " " + DAYS[wday(k)]}</h2><span class="small ${pct >= 60 ? "green" : "muted"}">${ds.d}/${ds.s}${pct >= 60 ? " ✓" : ""}</span></div>
    ${list.map((t) => { const done = comp[t.id] !== undefined; return `<button class="quest ${done ? "done" : ""}" data-a="past-tog" data-id="${t.id}" data-k="${k}" style="width:100%;text-align:left;color:var(--ink)"><div class="bar" style="background:${CATS[t.cat]?.color}"></div><div class="ic">${t.icon || CATS[t.cat]?.icon || "•"}</div><div class="grow"><div class="t">${esc(t.title)}</div>${t.time ? `<div class="meta"><span>⏰ ${esc(t.time)}</span></div>` : ""}</div><div class="check">${done ? "✓" : ""}</div></button>`; }).join("")}`;
  }).join("");
  return `<div class="row between"><h2>Geçmişi düzelt</h2><button class="icon-btn" data-a="close-sheet" aria-label="Kapat">✕</button></div>
  <p class="small muted">Son ${PAST_DAYS} günde yapıp işaretlemeyi unuttuğun görevlere dokun. O günün yüzdesi, serin, kalkanın ve (ceza modundaysan) kesilen altın ona göre düzelir. Yanlış dokunursan tekrar dokunup geri al.</p>
  ${blocks || `<div class="card small muted">Son ${PAST_DAYS} günde işaretlenecek görev yok.</div>`}
  <p class="tiny muted mt">Antrenman ve koşuları Takip sekmesinden tarih seçerek ekleyebilirsin.</p><div style="height:16px"></div>`;
}
/* ---------- Düzenim: tekrar eden işler, sıklık, tekrarlar ---------- */
const STOP = new Set(["her", "gün", "günde", "günlük", "dakika", "saat", "sadece", "haftada", "hafta", "için", "daha", "yapmak", "yap", "bir", "kadar", "önce", "sonra", "olan", "ile", "veya"]);
const stems = (t) => new Set(String(t).toLocaleLowerCase("tr").replace(/[^a-zçğıöşü\s]/g, " ").split(/\s+/).filter((w) => w.length >= 4 && !STOP.has(w)).map((w) => w.slice(0, 5)));
const routineTasks = () => S.tasks.filter((t) => !t.deletedAt && (t.type === "daily" || t.type === "weekly") && !t.examId);
function similarTo(title, exceptId) {
  const a = stems(title); if (!a.size) return null;
  return routineTasks().find((t) => t.id !== exceptId && [...stems(t.title)].some((x) => a.has(x))) || null;
}
function dupPairs() {
  const L = routineTasks(), out = [], ok = S.prefs.dupOk || {};
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
    const key = [L[i].id, L[j].id].sort().join("|"); if (ok[key]) continue;
    const a = stems(L[i].title); if ([...stems(L[j].title)].some((x) => a.has(x))) out.push([L[i], L[j], key]);
  }
  return out;
}
function dayLoad() { const L = routineTasks(); return DAYS.map((_, d) => L.filter((t) => t.type === "daily" || (t.days || []).includes(d)).length); }
function sugFreq(s) { const d = s.data; return d.type === "daily" ? (["sleep"].includes(s.id) ? "weekdays" : "3x") : freqOf(d); }
function routineNeedsReview() {
  if (!S.onboarded) return false;
  const max = Math.max(...dayLoad());
  return dupPairs().length > 0 || max > routineCap();
}
function routineCard() {
  if (S.prefs.routineSeen === dkey() || !routineNeedsReview()) return "";
  const d = dupPairs(), max = Math.max(...dayLoad()), daily = routineTasks().filter((t) => t.type === "daily").length;
  return `<div class="card mt accent"><b class="px-font" style="font-size:16px">🧹 Düzenini gözden geçir</b>
    <p class="small muted" style="margin:6px 0 10px">${d.length ? `Aynı iş gibi görünen ${d.length} görev çifti var (ör. "${esc(d[0][0].title)}" ve "${esc(d[0][1].title)}"). ` : ""}${max > routineCap() ? `Bazı günlerde ${max} sabit iş düşüyor${daily ? `, ${daily} tanesi her gün` : ""}. ` : ""}Hangisinin ne sıklıkla olacağını birlikte ayarlayalım; 1 dakika sürer.</p>
    <div class="row"><button class="btn sm grow" data-a="routine-open">Düzenle</button><button class="btn sm ghost grow" data-a="routine-later">Sonra</button></div></div>`;
}
function routineView() {
  const L = routineTasks(), load = dayLoad(), cap0 = routineCap(), pairs = dupPairs();
  const paused = S.tasks.filter((t) => t.paused && t.deletedAt);
  const row = (t) => { const f = freqOf(t), g = t.goal && goalById(t.goal); return `<div class="card" style="padding:12px">
    <div class="row between"><div class="grow"><b>${t.icon || "•"} ${esc(t.title)}</b><div class="tiny muted">${g ? `🎯 Hedef: ${esc(g.title)} · ` : ""}${freqLabel(t)}</div></div><button class="btn sm ghost" data-a="rt-pause" data-id="${t.id}">Durdur</button></div>
    <div class="seg mini mt" style="flex-wrap:wrap">${FREQS.map(([v, l]) => `<button data-a="rt-freq" data-id="${t.id}" data-v="${v}" class="${f === v ? "on" : ""}">${l}</button>`).join("")}<button data-a="rt-custom" data-id="${t.id}" class="${f === "custom" || UI.rtCustom === t.id ? "on" : ""}">Gün seç</button></div>
    ${UI.rtCustom === t.id ? `<div class="seg days mt">${DAYS.map((d, i) => `<button data-a="rt-day" data-id="${t.id}" data-v="${i}" class="${t.type === "daily" || (t.days || []).includes(i) ? "on" : ""}">${d}</button>`).join("")}</div>` : ""}</div>`; };
  return `<div class="row between"><h2>Düzenim</h2><button class="icon-btn" data-a="close-sheet" aria-label="Kapat">✕</button></div>
  <p class="small muted">Burada sadece <b>tekrar eden</b> işlerin var. Her birinin ne sıklıkla olacağını sen belirle; tek seferlik işler planlayıcıda kalır.</p>
  <div class="card"><div class="row between"><b class="small">Günlük sabit iş yükü</b><span class="tiny muted">sınır: günde ${cap0}</span></div>
    <div class="row" style="gap:6px;align-items:flex-end;height:70px;margin-top:8px">${load.map((n, i) => `<div class="grow center"><div style="height:${Math.min(50, n * 8)}px;background:${n > cap0 ? "var(--warn)" : "var(--acc)"};border-radius:4px"></div><div class="tiny">${n}</div><div class="tiny muted">${DAYS[i]}</div></div>`).join("")}</div>
    <div class="tiny muted mt">Günde en fazla kaç sabit iş istersin?</div><div class="seg grid4" style="grid-template-columns:repeat(5,minmax(0,1fr));margin-top:6px">${[3, 4, 5, 6, 8].map((n) => `<button data-a="seg" data-k="rtCap" data-v="${n}" class="${cap0 === n ? "on" : ""}">${n}</button>`).join("")}</div></div>
  ${pairs.map(([a, b, key]) => `<div class="card warnbox"><b class="small">Bunlar aynı iş mi?</b><div class="small" style="margin:6px 0 10px">"${esc(a.title)}" <span class="muted">(${freqLabel(a)})</span> ve "${esc(b.title)}" <span class="muted">(${freqLabel(b)})</span></div>
    <div class="stack"><button class="btn sm block" data-a="rt-keep" data-k="${a.id}" data-d="${b.id}">"${esc(a.title)}" kalsın</button><button class="btn sm block" data-a="rt-keep" data-k="${b.id}" data-d="${a.id}">"${esc(b.title)}" kalsın</button><button class="btn sm ghost block" data-a="rt-diff" data-v="${key}">İkisi farklı, ikisi de kalsın</button></div>
    <p class="tiny muted" style="margin:6px 0 0">Silinen görevin geçmiş kayıtları ve XP'si korunur; hedefe bağlıysa hedef kalan göreve bağlanır.</p></div>`).join("")}
  ${L.map(row).join("") || `<div class="card small muted">Tekrar eden görevin yok.</div>`}
  ${paused.length ? `<div class="section-title"><h2>Durdurulanlar</h2></div>${paused.map((t) => `<div class="card row between"><span class="small">${t.icon || "•"} ${esc(t.title)}</span><button class="btn sm ghost" data-a="rt-resume" data-id="${t.id}">Devam ettir</button></div>`).join("")}` : ""}
  <button class="btn block mt2" data-a="routine-done">Tamam</button><div style="height:16px"></div>`;
}
function setTaskFreq(t, data) {
  Object.assign(t, data);
  const g = t.goal && goalById(t.goal);
  if (g && g.type === "aliskanlik") { g.days = data.type === "daily" ? [0, 1, 2, 3, 4, 5, 6] : [...data.days]; }
  _plan = null; save();
}
/* ----- Haftalık meydan okumalar ----- */
const CH_TEMPLATES = [
  { id: "won5", t: "5 gün planının %60'ını bitir", ic: "✅", xp: 80, ok: () => true, val: (w) => w.won, target: 5 },
  { id: "perfect2", t: "2 kusursuz gün yap", ic: "💯", xp: 80, ok: () => true, val: (w) => w.perfect, target: 2 },
  { id: "focus180", t: "Toplam 3 saat odak modu", ic: "🎧", xp: 70, ok: () => true, val: (w) => w.focus, target: 180, unit: "dk" },
  { id: "work3", t: "3 antrenman tamamla", ic: "🏋️", xp: 80, ok: () => !!S.fitness.program, val: (w) => w.workouts, target: 3 },
  { id: "km10", t: "Haftada 10 km koş", ic: "🏃", xp: 80, ok: () => (S.fitness.runs || []).length > 0, val: (w) => Math.floor(w.km), target: 10, unit: "km" },
  { id: "sleep4", t: "4 gece en az 7 saat uyu", ic: "🌙", xp: 70, ok: () => !!S.health, val: (w) => w.sleep7, target: 4 },
  { id: "topics8", t: "8 konu çalış ya da tekrar et", ic: "📗", xp: 90, ok: () => studyExams().some((e) => e.topics?.length), val: (w) => w.topics, target: 8 },
  { id: "class100", t: "Bu hafta hiç ders kaçırma", ic: "📚", xp: 70, ok: () => S.school.courses.some((c) => c.attend !== false) && !!S.school.term.start && dkey() <= (S.school.term.end || "9999"), val: (w) => (w.missed ? 0 : w.went), target: 1, final: true },
  { id: "proj240", t: "Projelerine 4 saat ver", ic: "🎛", xp: 80, ok: () => (S.projects?.list || []).some((p) => p.status !== "bitti"), val: (w) => w.projMin, target: 240, unit: "dk" },
];
function chWeek(ws) {
  const r = weekData(ws), days = Array.from({ length: 7 }, (_, i) => addDaysK(ws, i));
  let topics = 0; for (const [key, L] of Object.entries(S.studyLog || {})) if (days.includes(key.split("|")[0])) topics += L.learn.length + L.review.length;
  const sleep7 = S.health ? days.map((k) => S.health.sleep.log[k]).filter((e) => e && sleepMin(e) >= 420).length : 0;
  return { won: r.won, perfect: r.perfect ?? days.filter((k) => S.stats.perfectDates[k]).length, workouts: r.workouts, km: r.km, went: r.went, missed: r.missed,
    focus: days.reduce((a, k) => a + (S.focusDay?.[k] || 0), 0), topics, sleep7, projMin: (r.proj || []).reduce((a, p) => a + (p.min || 0), 0) };
}
function challenges() {
  const ws = weekStartOf(dkey());
  S.challenges ||= {};
  if (!S.challenges[ws]) {
    const pool = CH_TEMPLATES.filter((c) => c.ok());
    const seed = parseKey(ws).getTime() / 864e5;
    const pick = [pool.find((c) => c.id === "won5")];
    const rest = pool.filter((c) => c.id !== "won5" && c.id !== "perfect2").sort((a, b) => ((a.id.length * 7 + seed) % 11) - ((b.id.length * 7 + seed) % 11));
    pick.push(...rest.slice(0, 2));
    S.challenges = { [ws]: pick.map((c) => ({ id: c.id, claimed: 0 })) };
    saveLocal();
  }
  const w = chWeek(ws);
  return S.challenges[ws].map((x) => { const tpl = CH_TEMPLATES.find((c) => c.id === x.id); if (!tpl) return null; const v = tpl.val(w) || 0; return { ...tpl, ws, claimed: x.claimed, v: Math.min(v, tpl.target), done: v >= tpl.target }; }).filter(Boolean);
}
function challengeCard(full = false) {
  const list = challenges(); if (!list.length) return "";
  const ready = list.filter((c) => c.done && !c.claimed);
  if (!full && !ready.length && new Date().getDay() !== 1) return "";
  return `<div class="section-title"><h2>🏆 Haftalık meydan okuma</h2><span class="tiny muted">${list.filter((c) => c.claimed).length}/${list.length}</span></div>
  ${list.map((c) => `<div class="card row" style="gap:12px;padding:12px"><span style="font-size:22px">${c.ic}</span><div class="grow"><b>${c.t}</b>
    <div class="progress-mini mt"><div style="width:${Math.round((c.v / c.target) * 100)}%"></div></div><div class="tiny muted">${c.v}${c.unit ? " " + c.unit : ""} / ${c.target}${c.unit ? " " + c.unit : ""} · +${c.xp} XP</div></div>
    ${c.claimed ? `<span class="pill green">✓</span>` : c.done ? `<button class="btn sm gold" data-a="ch-claim" data-id="${c.id}">Al</button>` : ""}</div>`).join("")}`;
}
/* ----- Enerji kaydı ----- */
const EN_LEVELS = [["1", "🪫"], ["2", "😮‍💨"], ["3", "😐"], ["4", "🙂"], ["5", "⚡"]];
const energySlot = (h = new Date().getHours()) => (h >= 8 && h < 12 ? "sabah" : h >= 13 && h < 17 ? "oglen" : h >= 18 && h < 23 ? "aksam" : null);
function energyCard() {
  if (S.prefs.energyAsk === false) return "";
  const slot = energySlot(); if (!slot) return "";
  const k = dkey(); if (S.energy?.[k]?.[slot]) return "";
  return `<div class="card mt" style="padding:12px"><b class="small">Enerjin şu an nasıl?</b><div class="tiny muted">Planlayıcı zor işleri senin gerçek enerji saatlerine koymayı öğrenir</div>
  <div class="seg grid4 mt" style="grid-template-columns:repeat(5,minmax(0,1fr))">${EN_LEVELS.map(([v, e]) => `<button data-a="energy" data-v="${v}" aria-label="Enerji ${v} / 5" style="font-size:20px;min-height:46px;padding:6px 0">${e}</button>`).join("")}</div></div>`;
}
function learnedPeak() {
  const E = S.energy || {}, by = {};
  for (const day of Object.values(E)) for (const [, x] of Object.entries(day)) { if (!x?.h && x?.h !== 0) continue; const b = Math.floor(x.h / 3) * 3; (by[b] ||= []).push(x.v); }
  const n = Object.values(by).reduce((a, l) => a + l.length, 0);
  if (n < 10) return null;
  const best = Object.entries(by).filter(([, l]) => l.length >= 3).map(([b, l]) => [+b, l.reduce((a, v) => a + v, 0) / l.length]).sort((a, b) => b[1] - a[1])[0];
  return best ? { from: best[0], to: best[0] + 3, avg: Math.round(best[1] * 10) / 10, n } : null;
}
function energyInsight() {
  const p = learnedPeak(); if (!p) return (S.energy && Object.keys(S.energy).length) ? `<div class="section-title"><h2>Enerji saatlerin</h2></div><div class="card small muted">${Object.values(S.energy).reduce((a, d) => a + Object.keys(d).length, 0)}/10 kayıt. 10 kayıttan sonra en verimli saatlerini çıkarıp planlayıcıya söyleyeceğim.</div>` : "";
  return `<div class="section-title"><h2>Enerji saatlerin</h2></div><div class="card small">En enerjik olduğun aralık <b>${String(p.from).padStart(2, "0")}:00–${String(p.to).padStart(2, "0")}:00</b> (ort. ${p.avg}/5, ${p.n} kayıt). Planlayıcı zor işleri buraya koyuyor.</div>`;
}
/* ----- Ödevler / teslimler ----- */
const hwTasks = () => S.tasks.filter((t) => t.hwCourse && !t.deletedAt);
function hwSection() {
  const k = dkey(), list = hwTasks().sort((a, b) => (!!a.doneAt - !!b.doneAt) || (a.due || a.date).localeCompare(b.due || b.date));
  const open = list.filter((t) => !t.doneAt), done = list.filter((t) => t.doneAt).slice(0, 3);
  const row = (t) => { const c = S.school.courses.find((x) => x.id === t.hwCourse); const d = t.due ? daysUntil(t.due) : null;
    return `<button class="quest ${t.doneAt ? "done" : ""}" data-a="hw-edit" data-id="${t.id}" style="width:100%;text-align:left;color:var(--ink)"><div class="bar" style="background:${c?.color || "var(--line2)"}"></div>
      <div class="grow"><div class="t">${esc(t.title)}</div><div class="meta"><span>${esc(c ? c.code || c.name : "")}</span>${t.due ? `<span class="${!t.doneAt && d <= 1 ? "red" : ""}">Teslim: ${d === 0 ? "bugün" : d === 1 ? "yarın" : fmtShort(t.due)}${t.time ? " " + t.time : ""}</span>` : ""}${!t.doneAt && t.date !== t.due ? `<span>Çalışma: ${t.date === k ? "bugün" : fmtShort(t.date)}</span>` : ""}</div></div>${t.doneAt ? `<div class="check">✓</div>` : `<span class="muted">›</span>`}</button>`; };
  return `<div class="section-title"><h2>Ödev ve teslimler</h2><button class="btn sm ghost" data-a="hw-new">＋ Ödev</button></div>
  ${open.map(row).join("") || `<div class="card small muted">Bekleyen ödev, lab raporu ya da proje teslimi yok.</div>`}${done.map(row).join("")}`;
}
function hwForm() {
  return `<div class="row between"><h2>${F.id ? "Ödevi düzenle" : "Yeni ödev / teslim"}</h2><button class="icon-btn" data-a="close-sheet" aria-label="Kapat">✕</button></div>
  <label class="f"><span>Ders</span>${sel("course", S.school.courses.map((c) => [c.id, `${c.code ? c.code + " · " : ""}${c.name}`]))}</label>
  <label class="f"><span>Ne?</span>${inp("title", "text", "Örn: Lab 3 raporu")}</label>
  <div class="row"><label class="f grow"><span>Teslim tarihi</span>${inp("due", "date")}</label><label class="f grow"><span>Saat (varsa)</span>${inp("time", "time")}</label></div>
  <label class="f"><span>Hangi gün üzerinde çalışayım?</span>${inp("date", "date")}</label>
  <p class="tiny muted">Görev o gün Bugün'e gelir; bitmezse teslim tarihine kadar her gün öne çıkar.</p>
  <label class="f"><span>Ne kadar sürer?</span>${seg("min", [["30", "30 dk"], ["60", "1 sa"], ["120", "2 sa"], ["180", "3 sa+"]], F.min)}</label>
  <button class="btn block mt2" data-a="hw-save">Kaydet</button>
  ${F.id ? `<button class="btn danger block mt" data-a="hw-del">Sil</button>` : ""}<div style="height:16px"></div>`;
}
/* ----- Dönem geçişi ----- */
function termName(t) {
  const k = t?.start; if (!k) return "Geçen dönem";
  const [y, m] = k.split("-").map(Number);
  return m >= 8 ? `${y}-${String((y + 1) % 100).padStart(2, "0")} Güz` : m >= 6 ? `${y} Yaz` : `${y - 1}-${String(y % 100).padStart(2, "0")} Bahar`;
}
function termEndCard() {
  const sc = S.school, k = dkey();
  if (!sc.courses.length || !sc.term.end || k <= sc.term.end) return "";
  if (sc.exams.some((e) => e.date >= k && !e.optional)) return "";
  return `<div class="card mt accent"><b class="px-font" style="font-size:16px">🎒 Dönem bitti gibi</b><p class="small muted" style="margin:6px 0 10px">Derslerin ve sınavların bitti. Bu dönemi arşivleyip yeni dönemin programını girmek ister misin?</p><button class="btn block" data-a="term-new">Yeni döneme geç</button></div>`;
}
function termWizard() {
  const sc = S.school, withLetter = sc.courses.filter((c) => c.grade?.letter && +c.grade.credit > 0).length;
  return `<div class="row between"><h2>Yeni döneme geç</h2><button class="icon-btn" data-a="close-sheet" aria-label="Kapat">✕</button></div>
  <div class="card small"><b>Arşive gidecek:</b> ${sc.courses.length} ders, ${sc.exams.length} sınav, devam kayıtları.<br>${withLetter ? `Harf notu ve kredisi girilmiş <b>${withLetter} ders</b> genel ortalamana (AGNO) eklenecek.` : `Harf notlarını girmediysen önce <button class="btn sm ghost" data-a="gpa-open">AGNO</button> ekranından girebilirsin; sonra da girebilirsin.`}</div>
  <label class="f"><span>Biten dönemin adı</span>${inp("tname", "text")}</label>
  <label class="f"><span>Dersler</span>${seg("keep", [["0", "Hepsini arşivle"], ["1", "Dersleri koru, saatleri değiştiririm"]], F.keep)}</label>
  <div class="row"><label class="f grow"><span>Yeni dönem başlangıcı</span>${inp("start", "date")}</label><label class="f grow"><span>Bitişi (tahmini)</span>${inp("end", "date")}</label></div>
  <p class="tiny muted">Sonra Plan → Okul'dan yeni derslerini (＋ Ders) ve sınav tarihlerini eklersin. Ödev görevlerin olduğu gibi kalır.</p>
  <button class="btn block mt2" data-a="term-go">Arşivle ve yeni döneme başla</button><div style="height:16px"></div>`;
}
/* ----- Final modu: konu dağıtımı, tekrar, not hesabı ----- */
const STUDY_KINDS = ["final", "vize", "but", "quiz"];
const studyExams = (k = dkey()) => (S.school?.exams || []).filter((e) => STUDY_KINDS.includes(e.kind) && e.date > k && !(e.optional && !e.topics?.length)).sort((a, b) => a.date.localeCompare(b.date));
const courseOf = (e) => S.school.courses.find((x) => x.id === e.courseId);
const examLabel = (e) => { const c = courseOf(e); return `${c ? c.code || c.name : "Sınav"} ${EXAM_KINDS[e.kind] || ""}`.trim(); };
function finalModeOn(k = dkey()) {
  const m = S.prefs.finalMode || "auto";
  if (m === "off") return false;
  const near = studyExams(k).filter((e) => !e.optional && (e.kind === "final" || e.kind === "vize") && daysUntil(e.date) <= 14);
  return m === "on" ? studyExams(k).length > 0 : near.length > 0;
}
const studyToday = (e, k = dkey()) => studyPlan(e, k).find((d) => d.k === k) || null;
function studyLine(e, k = dkey()) {
  const d = studyToday(e, k);
  if (!e.topics?.length) return "Konu listesi ekle, günlere dağıtayım";
  if (!d || (!d.learn.length && !d.review.length && !d.general)) return "Bugün bu sınav için iş yok";
  const parts = [];
  if (d.learn.length) parts.push("Yeni: " + d.learn.map((t) => t.n).join(", "));
  if (d.review.length) parts.push("Tekrar: " + d.review.map((t) => t.n).join(", "));
  if (d.general) parts.push("Genel tekrar + çıkmış sorular");
  return parts.join(" · ");
}
function applyStudy(t, k, undo) {
  const e = S.school.exams.find((x) => x.id === t.examId);
  if (!e?.topics?.length) return;
  S.studyLog ||= {};
  const key = k + "|" + e.id;
  if (undo) {
    const L = S.studyLog[key]; if (!L) return;
    for (const id of L.learn) { const tp = e.topics.find((x) => x.id === id); if (tp && tp.learned === k) { tp.learned = null; tp.rev = []; } }
    for (const id of L.review) { const tp = e.topics.find((x) => x.id === id); if (tp) { const i = (tp.rev || []).lastIndexOf(k); if (i >= 0) tp.rev.splice(i, 1); } }
    delete S.studyLog[key]; return;
  }
  const d = studyToday(e, k); if (!d) return;
  const L = { learn: [], review: [] };
  for (const tp of d.learn) if (!tp.learned) { tp.learned = k; tp.rev = []; L.learn.push(tp.id); }
  for (const tp of d.review) { tp.rev ||= []; tp.rev.push(k); L.review.push(tp.id); }
  S.studyLog[key] = L;
}
function finalModeCard() {
  const k = dkey(), list = studyExams(k).filter((e) => daysUntil(e.date) <= 21).slice(0, 4);
  if (!list.length) return "";
  let total = 0;
  const rows = list.map((e) => {
    const d = daysUntil(e.date), p = exPace(e, k), td = studyToday(e, k); total += dayMinutes(td);
    const col = d <= 3 ? "var(--warn)" : "var(--acc)";
    return `<button class="quest" data-a="exam-open" data-id="${e.id}" style="width:100%;text-align:left;color:var(--ink)"><div class="bar" style="background:${col}"></div>
      <div style="width:52px;flex:none;text-align:center"><div class="px-font" style="font-size:24px;font-weight:700;color:${col}">${d}</div><div class="tiny muted">gün</div></div>
      <div class="grow"><div class="t">${esc(examLabel(e))}</div><div class="why">${esc(studyLine(e, k))}</div>
      <div class="meta">${p.total ? `<span>${p.learned}/${p.total} konu</span>${p.left ? `<span class="${p.heavy ? "red" : ""}">günde ~${p.perDay} konu</span>` : `<span class="green">Hepsi çalışıldı</span>`}` : `<span class="red">Konu listesi yok</span>`}<span>${fmtShort(e.date)} ${e.time}</span></div></div><span class="muted">›</span></button>`;
  }).join("");
  return `<div class="section-title"><h2>🎓 Final modu</h2><span class="small muted">${total ? `bugün ~${durTxt(total)}` : ""}</span></div>
    ${rows}<p class="tiny muted" style="margin:6px 2px 0">Hazırlık görevini tikleyince bugünkü konular "çalışıldı" sayılır, tekrarları 1, 3 ve 7 gün sonraya kurulur. Final modunda proje ve takım işleri planda geriye alınır.</p>`;
}
function gradeOf(c) {
  c.grade ||= { comps: [{ n: "Vize", w: 40, s: "" }, { n: "Final", w: 60, s: "" }], pass: 50, finMin: 0, credit: "", letter: "" };
  return c.grade;
}
function gradeOut(c) {
  const r = gradeNeed(gradeOf(c));
  if (r.wSum !== 100) return `<span class="red">Ağırlıkların toplamı %${r.wSum}, 100 olmalı.</span>`;
  if (r.done) return `Ortalaman: <b>${r.avg}</b> (geçme sınırı ${c.grade.pass})`;
  if (r.impossible) return `<span class="red">${r.names.join(" + ")} için ${r.need} gerekiyor, yani bu sınırla geçmek zor. Bütünlemeyi ve bağıl değerlendirmeyi hesaba kat.</span>`;
  return `Geçmek için <b>${r.names.join(" + ")}</b> sınavından en az <b class="px-font" style="font-size:20px">${r.need}</b> almalısın.`;
}
function gradeBox(c) {
  const g = gradeOf(c);
  return `<div class="label mt2">Not hesabı · ${esc(c.code || c.name)}</div>
  ${g.comps.map((x, i) => `<div class="row steprow"><input data-gr="${c.id}.${i}.n" value="${esc(x.n)}" placeholder="Bileşen" style="flex:2"><input data-gr="${c.id}.${i}.w" value="${esc(x.w)}" inputmode="decimal" placeholder="%" style="flex:1"><input data-gr="${c.id}.${i}.s" value="${esc(x.s)}" inputmode="decimal" placeholder="Not" style="flex:1"><button class="icon-btn" data-a="gr-del" data-c="${c.id}" data-i="${i}" aria-label="Sil">✕</button></div>`).join("")}
  <div class="row between tiny muted" style="margin-top:2px"><span>Ad · ağırlık % · aldığın not (bilmiyorsan boş)</span><button class="btn sm ghost" data-a="gr-add" data-c="${c.id}">＋ Bileşen</button></div>
  <div class="row steprow"><label class="f grow"><span>Geçme ortalaması</span><input data-gr="${c.id}.pass" value="${esc(g.pass)}" inputmode="decimal"></label><label class="f grow"><span>Final alt sınırı</span><input data-gr="${c.id}.finMin" value="${esc(g.finMin)}" inputmode="decimal"></label></div>
  <div class="card small" id="gr-out-${c.id}">${gradeOut(c)}</div>
  <p class="tiny muted">Ağırlıkları ve sınırları dersin izlencesinden gir. Bağıl değerlendirmede harf notu sınıf ortalamasına göre değişir; bu hesap mutlak sınıra göredir.</p>`;
}
function examView() {
  const e = S.school.exams.find((x) => x.id === UI.examId);
  if (!e) return `<p>Sınav bulunamadı.</p>`;
  e.topics ||= [];
  const c = courseOf(e), k = dkey(), d = daysUntil(e.date), p = exPace(e, k), plan = studyPlan(e, k);
  const planned = {}; for (const day of plan) for (const t of day.learn) planned[t.id] ||= day.k;
  const topics = e.topics.map((t) => `<div class="quest ${t.learned ? "done" : ""}" data-a="ex-learn" data-id="${t.id}"><div class="grow"><div class="t">${esc(t.n)}</div><div class="meta">${t.learned ? `<span>Çalışıldı ${fmtShort(t.learned)}</span><span>Tekrar ${Math.min(3, (t.rev || []).length)}/3</span>` : planned[t.id] ? `<span>Planlanan: ${planned[t.id] === k ? "bugün" : fmtShort(planned[t.id]) + " " + DAYS[wday(planned[t.id])]}</span>` : ""}</div></div>
    <button class="qmenu" data-a="ex-tdel" data-id="${t.id}" aria-label="Konuyu sil">✕</button><div class="check">${t.learned ? "✓" : ""}</div></div>`).join("");
  const days = plan.filter((x) => x.learn.length || x.review.length || x.general).slice(0, 10).map((x) => `<div class="row" style="gap:10px;padding:8px 0;border-bottom:1px solid var(--line)"><div style="width:62px;flex:none"><b class="px-font" style="font-size:15px">${x.k === k ? "Bugün" : fmtShort(x.k)}</b><div class="tiny muted">${DAYS[wday(x.k)]} · ${durTxt(dayMinutes(x))}</div></div>
    <div class="grow small">${x.learn.length ? `<div>📗 ${esc(x.learn.map((t) => t.n).join(", "))}</div>` : ""}${x.review.length ? `<div class="muted">🔁 ${esc(x.review.map((t) => t.n).join(", "))}</div>` : ""}${x.general ? `<div style="color:var(--acc)">🧠 Genel tekrar + çıkmış sorular</div>` : ""}</div></div>`).join("");
  return `<div class="row between"><h2>${esc(examLabel(e))}</h2><button class="icon-btn" data-a="close-sheet" aria-label="Kapat">✕</button></div>
  <div class="card row"><div class="grow"><div class="small">${fmtDate(e.date)} · ${e.time}</div>${e.room ? `<div class="tiny muted">${esc(e.room)}</div>` : ""}${e.optional ? `<div class="tiny muted">Gerekirse girilecek</div>` : ""}</div>
    <div class="center"><div class="px-font" style="font-size:36px;font-weight:700;line-height:1;color:${d <= 3 ? "var(--warn)" : "var(--ink)"}">${d}</div><div class="tiny muted">gün</div></div></div>
  ${p.total ? `<div class="card small ${p.heavy ? "warnbox" : ""}">${p.left ? `${p.left} konu kaldı → günde <b>${p.perDay}</b> yeni konu (${p.days} günlük plan, son gün genel tekrar).${p.heavy ? " Bu tempo ağır: konuları birleştir ya da hazırlığı erkene çek." : ""}` : "Bütün konuları çalıştın. Kalan günlerde tekrarlar ve genel tekrar var."}</div>` : ""}
  <div class="section-title"><h2>Konular</h2><span class="small muted">${p.learned}/${p.total}</span></div>
  ${topics || `<div class="card small muted">Henüz konu yok. Slayt/ünite başlıklarını aşağıya her satıra bir tane yaz; uygulama onları hazırlık günlerine dağıtıp tekrarlarını kurar.</div>`}
  <label class="f mt"><span>Konu ekle (her satıra bir konu)</span><textarea data-in="topicsTxt" rows="4" placeholder="Hafta 1: Crystal structures&#10;Hafta 2: Defects&#10;Hafta 3: Diffusion">${esc(F.topicsTxt || "")}</textarea></label>
  <button class="btn block" data-a="ex-tadd">Konuları ekle</button>
  ${days ? `<div class="section-title"><h2>Çalışma planı</h2></div><div class="card">${days}</div>` : ""}
  ${c ? gradeBox(c) : ""}
  <label class="f mt2"><span>Hazırlık kaç gün önceden başlasın?</span>${seg("exprep", [["7", "7 gün"], ["10", "10 gün"], ["14", "14 gün"], ["21", "21 gün"]], e.prep || 0)}</label>
  <button class="btn ghost block mt" data-a="exam-edit" data-id="${e.id}">Tarih, saat, yer düzenle</button><div style="height:16px"></div>`;
}
function gpaView() {
  const sc = S.school; sc.prevGpa ||= { gpa: "", credits: "" };
  const list = sc.courses.map((c) => ({ c, g: gradeOf(c) }));
  const r = calcGpa(list.map((x) => x.g), sc.prevGpa);
  return `<div class="row between"><h2>Not ortalaması</h2><button class="icon-btn" data-a="close-sheet" aria-label="Kapat">✕</button></div>
  <p class="small muted">Her ders için kredisini (AKTS ya da yerel kredi, okulun hangisini kullanıyorsa) ve beklediğin harf notunu seç. Geçmiş dönemleri de girersen genel ortalaman (AGNO) hesaplanır.</p>
  ${list.map(({ c, g }) => `<div class="card"><div class="row between"><b>${esc(c.code || "")} ${esc(c.name)}</b><input data-gp="${c.id}.credit" value="${esc(g.credit)}" inputmode="decimal" placeholder="Kredi" style="width:84px;flex:none"></div>
    <div class="seg grid4 mt" style="grid-template-columns:repeat(5,1fr)">${LETTERS.map(([l]) => `<button data-a="gp-letter" data-c="${c.id}" data-v="${l}" class="${g.letter === l ? "on" : ""}">${l}</button>`).join("")}</div></div>`).join("")}
  <div class="row steprow"><label class="f grow"><span>Önceki AGNO</span><input data-gp="prev.gpa" value="${esc(sc.prevGpa.gpa)}" inputmode="decimal" placeholder="2.85"></label><label class="f grow"><span>Önceki toplam kredi</span><input data-gp="prev.credits" value="${esc(sc.prevGpa.credits)}" inputmode="decimal" placeholder="120"></label></div>
  <div class="card center" id="gpa-out">${gpaOut(r)}</div>
  <p class="tiny muted">Harf katsayıları: AA 4 · BA 3.5 · BB 3 · CB 2.5 · CC 2 · DC 1.5 · DD 1 · FD 0.5 · FF 0.</p><div style="height:16px"></div>`;
}
const gpaOut = (r) => `<div class="row" style="justify-content:space-around"><div><div class="label">Dönem</div><div class="px-font" style="font-size:30px;font-weight:700">${r.term ?? "—"}</div></div><div><div class="label">Genel (AGNO)</div><div class="px-font" style="font-size:30px;font-weight:700;color:var(--acc)">${r.cum ?? "—"}</div></div></div><div class="tiny muted">${r.credits} kredi bu dönem · ${r.totalCredits} toplam</div>`;
const gpaNow = () => calcGpa(S.school.courses.map((c) => gradeOf(c)), S.school.prevGpa || {});
function todaySchool() {
  const k = dkey();
  const cls = classesOn(S.school, k).filter((x) => x.course.attend !== false);
  return `${attWarnings()}${finalModeOn(k) ? finalModeCard() : examCountdowns()}${cls.length ? `<div class="section-title"><h2>Dersler</h2><span class="small muted">${cls.length}</span></div>${cls.map((x) => classRow(x, k)).join("")}` : ""}`;
}

/* ----- Plan sekmesi ----- */
function weekStartOf(k) { return addDaysK(k, -wday(k)); }
function agendaFor(k) {
  const items = [];
  for (const x of classesOn(S.school, k)) items.push({ t: x.slot.s, html: classRow(x, k) });
  for (const e of S.school.exams.filter((e) => e.date === k)) items.push({ t: e.time, html: `<div class="quest" style="border-color:var(--warn)"><div class="bar" style="background:var(--warn)"></div><div style="width:54px;flex:none;text-align:center"><div class="px-font" style="font-size:16px;font-weight:700">${e.time}</div></div><div class="grow"><div class="t">${esc(examTitle(S.school, e))}</div><div class="meta">${e.room ? `<span>${esc(e.room)}</span>` : ""}${e.optional ? `<span>Gerekirse</span>` : ""}</div></div></div>` });
  const comp = S.completions[k] || {};
  const tasks = k === dkey() ? todaysTasks(k) : S.tasks.filter((t) => !t.deletedAt && scheduledOn(t, k));
  for (const t of tasks) {
    const done = comp[t.id] !== undefined;
    items.push({ t: t.time || "99:99", html: k === dkey() ? questHtml(t, comp[t.id]) : `<div class="quest ${done ? "done" : ""}" ${done && k < dkey() ? `data-a="undo-task" data-id="${t.id}" data-k="${k}"` : !done && pastOk(k) ? `data-a="past-tog" data-id="${t.id}" data-k="${k}"` : ""}><div class="bar" style="background:${CATS[t.cat]?.color}"></div><div class="ic">${t.icon}</div><div class="grow"><div class="t">${esc(t.title)}</div><div class="meta"><span class="diff d${t.diff}">${DIFFS[t.diff].label}</span>${t.time ? `<span>⏰ ${esc(t.time)}</span>` : ""}${done && k < dkey() ? `<span class="muted">dokun → geri al</span>` : !done && pastOk(k) ? `<span class="muted">yaptıysan dokun → işaretle</span>` : ""}</div></div>${done ? `<div class="check">✓</div>` : k >= dkey() ? `<button class="qmenu" data-a="task-menu" data-id="${t.id}" aria-label="Seçenekler">⋯</button>` : ""}</div>` });
  }
  if (isTrainingDay(k) && S.fitness.program) {
    const p = S.fitness.program, s = sessionOn(k);
    items.push({ t: "98:00", html: `<div class="quest ${s ? "done" : ""}"><div class="bar" style="background:var(--acc)"></div><div class="ic">🏋️</div><div class="grow"><div class="t">Antrenman${s ? ": " + esc(s.name) : ""}</div><div class="meta"><span>${p.minutes || 45} dk</span></div></div></div>` });
  }
  for (const c of S.chores) {
    const due = c.last ? addDaysK(c.last, c.every) : dkey();
    if (due === k || (k === dkey() && due < k)) items.push({ t: "99:98", html: choreRow(c, true) });
  }
  return items.sort((a, b) => a.t.localeCompare(b.t)).map((x) => x.html).join("");
}
function planWeek() {
  const today = dkey();
  UI.planDay ||= today;
  UI.weekStart ||= weekStartOf(UI.planDay);
  const days = Array.from({ length: 7 }, (_, i) => addDaysK(UI.weekStart, i));
  const dots = (k) => {
    const n = classesOn(S.school, k).filter((x) => x.course.attend !== false).length;
    const ex = S.school.exams.some((e) => e.date === k && !e.optional);
    return `${n ? `<i style="background:var(--info)"></i>` : ""}${ex ? `<i style="background:var(--warn)"></i>` : ""}`;
  };
  const sel = UI.planDay;
  const agenda = agendaFor(sel);
  return `<div class="row between mt"><button class="icon-btn" data-a="wk" data-v="-7" aria-label="Önceki hafta">‹</button>
    <b class="px-font">${fmtShort(days[0])} – ${fmtShort(days[6])}</b>
    <button class="icon-btn" data-a="wk" data-v="7" aria-label="Sonraki hafta">›</button></div>
  <div class="daystrip mt">${days.map((k) => `<button data-a="pday" data-k="${k}" class="${k === sel ? "on" : ""} ${k === today ? "today" : ""}"><span>${DAYS[wday(k)]}</span><b>${parseKey(k).getDate()}</b><em>${dots(k)}</em></button>`).join("")}</div>
  ${sel !== today ? `<button class="btn sm ghost mt" data-a="pday" data-k="${today}">Bugüne dön</button>` : ""}
  <div class="section-title"><h2>${sel === today ? "Bugün" : fmtDate(sel)}</h2>${sel < today && pastOk(sel) ? `<button class="btn sm ghost" data-a="past-open">🕰 Geçmişi düzelt</button>` : ""}</div>
  ${agenda || `<div class="card empty">Bu gün için bir şey yok.</div>`}
  ${sel >= today ? `<button class="btn ghost block mt" data-a="add-on-day" data-v="${sel}">＋ ${sel === today ? "Bugüne" : DAYS_LONG[wday(sel)] + " gününe"} görev ekle</button>` : ""}`;
}
function planSchool() {
  const sc = S.school, k = dkey();
  const courses = sc.courses.map((c) => {
    const AL = attLine(c);
    return `<button class="quest" data-a="course-edit" data-id="${c.id}" style="width:100%;text-align:left;color:var(--ink)"><div class="bar" style="background:${c.color}"></div>
      <div class="grow"><div class="t">${esc(c.name)}</div><div class="meta"><span>${esc(c.code || "")}</span><span>${(c.slots || []).map((s) => `${DAYS[s.d]} ${s.s}–${s.e}`).join(", ")}</span></div>
      ${c.attend === false ? `<div class="tiny muted" style="margin-top:6px">${esc(c.note || "Devamdan muaf")}</div>` : `<div style="margin-top:8px">${xpBlocks(Math.round(AL.a.pct * 100), 10, "thin " + (AL.cls === "red" ? "warn" : "ok"))}
        <div class="row between" style="margin-top:6px"><b class="px-font ${AL.cls}" style="font-size:18px">${AL.pctTxt}</b><span class="tiny muted">${AL.a.att}/${AL.a.total} saat · alt sınır %${Math.round(AL.a.min * 100)}</span></div>
        <div class="tiny ${AL.cls || "muted"}" style="margin-top:2px">${AL.missTxt[0].toLocaleUpperCase("tr-TR") + AL.missTxt.slice(1)}${AL.a.remaining ? ` (dönem sonuna ${AL.a.remaining} saat ders)` : ""}</div>
        ${c.dey?.date ? `<div class="tiny muted">DEYSIS: ${fmtShort(c.dey.date)} itibarıyla</div>` : ""}</div>`}</div><span class="muted">›</span></button>`;
  }).join("");
  const up = upcomingExams(sc, k, { withOptional: true });
  const missingFinal = sc.courses.filter((c) => !sc.exams.some((e) => e.courseId === c.id && e.kind === "final"));
  const exams = up.map((e) => `<button class="quest" data-a="exam-open" data-id="${e.id}" style="width:100%;text-align:left;color:var(--ink);${e.optional ? "opacity:.6" : ""}"><div class="bar" style="background:${e.optional ? "var(--line2)" : "var(--warn)"}"></div>
    <div style="width:56px;flex:none;text-align:center"><div class="px-font" style="font-size:22px;font-weight:700">${daysUntil(e.date)}</div><div class="tiny muted">gün</div></div>
    <div class="grow"><div class="t">${esc(examTitle(sc, e))}</div><div class="meta"><span>${fmtShort(e.date)} ${DAYS[wday(e.date)]} · ${e.time}</span>${e.room ? `<span>${esc(e.room)}</span>` : ""}${e.optional ? "<span>Gerekirse</span>" : +e.prep ? `<span>${e.prep} gün önceden hazırlık</span>` : ""}${e.topics?.length ? `<span>${exPace(e, k).learned}/${e.topics.length} konu</span>` : ""}</div></div><span class="muted">›</span></button>`).join("");
  return `${termEndCard()}${!sc.courses.length && isRidvan() && !sc.archive?.length ? `<div class="card mt accent"><b class="px-font" style="font-size:16px">Ders programın hazır</b><p class="small muted" style="margin:6px 0 10px">DEÜ EEE 2026 Güz: 4 ders (EMT'nin pazartesi 16:10 saati, Türk Dili muafiyeti dahil), final ve bütünleme tarihleri, sınav hazırlık görevleri.</p><button class="btn block" data-a="school-preset">Programımı yükle</button></div>` : ""}
  ${sc.courses.length ? `<div class="card mt row"><div class="grow"><b class="px-font" style="font-size:15px">DEYSIS e-yoklama</b><div class="tiny muted">${sc.deysis ? "Derste \"QR yoklama\" butonu DEYSIS'i açar ve seni \"Gittim\" olarak işaretler." : "Okulun QR yoklama sistemine kısayol."}</div></div>
    ${sc.deysis ? `<a class="btn sm ghost" href="${DEYSIS_URL}" target="_blank" rel="noopener">Aç ↗</a>` : `<button class="btn sm" data-a="deysis-on">Bağla</button>`}</div>` : ""}
  <div class="section-title"><h2>Derslerim</h2><button class="btn sm ghost" data-a="course-new">＋ Ders</button></div>
  ${courses || `<div class="card small muted">Henüz ders yok.</div>`}
  <div class="section-title"><h2>Sınavlar</h2><button class="btn sm ghost" data-a="exam-new">＋ Sınav</button></div>
  ${missingFinal.length ? `<div class="note">${missingFinal.map((c) => esc(c.code || c.name)).join(", ")} için final tarihi yok. <button class="btn sm ghost" data-a="exam-new" data-c="${missingFinal[0].id}" style="margin-left:4px">Ekle</button></div>` : ""}
  ${exams || `<div class="card small muted">Yaklaşan sınav yok.</div>`}
  ${sc.courses.length ? `<div class="card mt"><b class="px-font" style="font-size:15px">🎓 Final modu</b><div class="tiny muted" style="margin:4px 0 10px">${{ auto: "Otomatik: final ya da vize 14 gün içindeyse açılır", on: "Hep açık", off: "Kapalı" }[S.prefs.finalMode || "auto"]}${finalModeOn() ? " · şu an açık" : ""}. Açıkken Bugün'de sınav kartları ve günün konuları çıkar, proje/takım işleri planda geriye alınır.</div>${seg("finalMode", [["auto", "Otomatik"], ["on", "Açık"], ["off", "Kapalı"]], S.prefs.finalMode || "auto")}</div>
  <button class="btn ghost block mt" data-a="gpa-open">📊 Not ortalaması (AGNO) hesapla</button>` : ""}
  ${sc.courses.length ? hwSection() : ""}
  <div class="section-title"><h2>Dönem</h2><button class="btn sm ghost" data-a="term-edit">Düzenle</button></div>
  <div class="card small">${sc.term.start ? `Dersler: <b>${fmtShort(sc.term.start)}</b>${sc.term.end ? ` – <b>${fmtShort(sc.term.end)}</b>` : "'dan itibaren (bitiş girilmedi)"}` : "Dönem tarihleri girilmedi"}${(sc.term.holidays || []).length ? `<div class="tiny muted" style="margin-top:4px">Tatil: ${sc.term.holidays.map((h) => `${fmtShort(h.date)} ${esc(h.label)}`).join(", ")}</div>` : ""}
  <div class="tiny muted" style="margin-top:6px">Katılım DEYSIS gibi ders saati (45 dk) bazında ve yüzde olarak hesaplanır. "Kaçırabileceğin saat", dönem sonuna kalan derslerin hepsine katılırsan alt sınırın üstünde kalmak için hesaplanır. Dönem bitişi tahmini; değişirse Düzenle'den güncelle.</div></div>
  ${sc.courses.length ? `<button class="btn ghost block mt" data-a="term-new">🎒 Yeni döneme geç</button>` : ""}
  ${(sc.archive || []).length ? `<div class="section-title"><h2>Geçmiş dönemler</h2></div>${sc.archive.map((a) => `<details class="card fold"><summary class="row between"><b>${esc(a.name)}</b><span class="tiny muted">${a.courses.length} ders ›</span></summary>
    <ul class="list-plain small" style="margin-top:8px">${a.courses.map((c) => `<li class="row between"><span>${esc(c.code || c.name)}</span><span>${c.letter ? `<b>${c.letter}</b>` : "—"}${c.credit ? ` · ${c.credit} kr` : ""}${c.att ? ` · devam ${c.att}` : ""}</span></li>`).join("")}</ul></details>`).join("")}` : ""}`;
}

function courseForm() {
  const n = +F.slotN || 0;
  return `<div class="row between"><h2>${F.id ? "Dersi düzenle" : "Yeni ders"}</h2><button class="icon-btn" data-a="close-sheet" aria-label="Kapat">✕</button></div>
  <div class="row"><label class="f" style="width:120px"><span>Kod</span>${inp("code", "text", "EED 2008")}</label><label class="f grow"><span>Ders adı</span>${inp("name", "text", "Electromagnetic Theory")}</label></div>
  <label class="f"><span>Renk</span><div class="swatches">${COURSE_COLORS.map((c) => `<button data-a="seg" data-k="color" data-v="${c}" class="${F.color === c ? "on" : ""}" style="background:${c}" aria-label="Renk"></button>`).join("")}</div></label>
  <label class="f"><span>Devam</span>${seg("attend", [["1", "Derse gidiyorum"], ["0", "Muafım / gitmiyorum"]], F.attend)}</label>
  ${F.attend === "1" ? `<div class="label mt2">${S.school.deysis ? "DEYSIS'teki katılım durumu" : "Şimdiye kadarki katılım"}</div>
  <div class="row"><label class="f grow"><span>Toplam yoklama</span>${inp("deyTotal", "number", "örn. 30")}</label><label class="f grow"><span>Katılım</span>${inp("deyAtt", "number", "örn. 21")}</label><label class="f" style="width:90px"><span>Alt sınır %</span>${inp("minPct", "number", "70")}</label></div>
  <p class="tiny muted">${S.school.deysis ? `DEYSIS'teki "X yoklamada Y katılım" sayılarını gir; sonrası uygulamadaki işaretlerinle devam eder. Ara sıra <a href="${DEYSIS_URL}" target="_blank" rel="noopener" style="color:var(--info)">DEYSIS</a>'e bakıp güncelleyebilirsin.` : "Bu sayı girildiği günden sonra uygulamadaki işaretlerinle artar."}${F.deyDate ? ` Son güncelleme: ${fmtShort(F.deyDate)}.` : ""}</p>` : ""}
  <div class="label mt2">Ders saatleri</div>
  ${Array.from({ length: n }, (_, i) => `<div class="card mt" style="padding:10px">
    <div class="seg days">${DAYS.map((d, j) => `<button data-a="seg" data-k="s${i}d" data-v="${j}" class="${String(F["s" + i + "d"]) === String(j) ? "on" : ""}">${d}</button>`).join("")}</div>
    <div class="row" style="margin-top:8px">${inp("s" + i + "s", "time")}<span class="muted">–</span>${inp("s" + i + "e", "time")}</div>
    <div class="row" style="margin-top:8px"><div class="grow">${inp("s" + i + "r", "text", "Derslik")}</div><button class="btn sm danger" data-a="slot-del" data-i="${i}">Sil</button></div></div>`).join("")}
  <button class="btn ghost block mt" data-a="slot-add">＋ Saat ekle</button>
  <button class="btn block mt2" data-a="course-save">Kaydet</button>
  ${F.id ? `<button class="btn danger block mt" data-a="course-del">Dersi sil</button>` : ""}<div style="height:16px"></div>`;
}
function examForm() {
  return `<div class="row between"><h2>${F.id ? "Sınavı düzenle" : "Yeni sınav"}</h2><button class="icon-btn" data-a="close-sheet" aria-label="Kapat">✕</button></div>
  <label class="f"><span>Ders</span>${sel("courseId", S.school.courses.map((c) => [c.id, `${c.code ? c.code + " · " : ""}${c.name}`]))}</label>
  <label class="f"><span>Tür</span><div class="seg grid4">${Object.entries(EXAM_KINDS).map(([k, l]) => `<button data-a="seg" data-k="kind" data-v="${k}" class="${F.kind === k ? "on" : ""}">${l}</button>`).join("")}</div></label>
  <div class="row"><label class="f grow"><span>Tarih</span>${inp("date", "date")}</label><label class="f grow"><span>Saat</span>${inp("time", "time")}</label></div>
  <label class="f"><span>Yer</span>${inp("room", "text", "Derslik")}</label>
  <label class="f"><span>Kaç gün önceden hazırlık görevi gelsin?</span>${seg("prep", [["0", "Yok"], ["7", "7 gün"], ["10", "10 gün"], ["14", "14 gün"]], F.prep)}</label>
  <label class="f"><span>Kesin mi?</span>${seg("optional", [["0", "Kesin"], ["1", "Gerekirse (bütünleme)"]], F.optional)}</label>
  <button class="btn block mt2" data-a="exam-save">Kaydet</button>
  ${F.id ? `<button class="btn danger block mt" data-a="exam-del">Sınavı sil</button>` : ""}<div style="height:16px"></div>`;
}
function termForm() {
  return `<h2>Dönem</h2>
  <div class="row"><label class="f grow"><span>Derslerin başlangıcı</span>${inp("start", "date")}</label><label class="f grow"><span>Derslerin bitişi</span>${inp("end", "date")}</label></div>
  <p class="tiny muted">Bu tarihler dışında ders hatırlatması gelmez. Resmî tatiller ders günlerinden düşülür.</p>
  <button class="btn block mt2" data-a="term-save">Kaydet</button>`;
}

/* ================= ÖZGÜRLÜK ================= */
function freeEnsure() {
  if (!S.free) S.free = freshFree();
  if (!S.free.initDone && S.me?.freedom) { initFromProfile(S.free, S.me.freedom, dkey()); S.free.initDone = true; save(); }
  return S.free;
}
const freeOn = () => Object.values(S.free?.on || {}).some(Boolean);
const tl = (id) => trackerLabel(S.free, id);

function freeCheckinForm() {
  const fr = S.free, k = F.day;
  const step = (key, unit) => `<div class="row" style="gap:10px"><button class="btn ghost" data-a="step" data-k="${key}" data-v="-1" style="width:52px">−</button>
    <div class="px-font center" style="font-size:30px;font-weight:700;min-width:70px">${F[key] ?? 0}</div><button class="btn ghost" data-a="step" data-k="${key}" data-v="1" style="width:52px">＋</button><span class="muted small">${unit}</span></div>`;
  const urges = fr.urges.map((u, i) => ({ ...u, i })).filter((u) => u.day === k);
  return `<div class="row between"><div><div class="label">${k === dkey() ? "Bugün" : k === addDaysK(dkey(), -1) ? "Dün · " + fmtDate(k) : fmtDate(k)}</div><h2 style="margin-top:4px">${k === dkey() ? "Gün sonu girişi" : fr.log[k] ? "Girişi düzelt" : "Geçmiş gün girişi"}</h2></div><button class="icon-btn" data-a="close-sheet" aria-label="Kapat">✕</button></div>
  <p class="small muted">Dürüst giriş her zaman XP kazandırır. Hedefi tutturamadıysan da yaz; veri seni ilerletir, ceza yok.${k !== dkey() ? " Geçmiş bir günü değiştirirsen serilerin ve istatistiklerin ona göre yeniden hesaplanır." : ""}</p>
  ${urges.length ? `<div class="card mt"><div class="label">Bu günün 🆘 kayıtları</div>${urges.map((u) => `<div class="row between" style="padding:8px 0;border-bottom:1px solid var(--line)"><span class="small">${TRACKERS[u.tracker]?.icon || ""} ${esc(tl(u.tracker))} · ${new Date(u.t).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })} · <b class="${u.resisted ? "green" : "red"}">${u.resisted ? "Dayandım" : "Kaydım"}</b></span><button class="btn sm ghost" data-a="urge-fix" data-i="${u.i}">${u.resisted ? "Aslında kaydım" : "Aslında dayandım"}</button></div>`).join("")}<p class="tiny muted" style="margin:6px 0 0">Yanlış seçtiysen buradan düzelt.</p></div>` : ""}
  ${fr.on.sigara ? `<div class="card mt"><div class="row between"><b>${TRACKERS.sigara.icon} Sigara</b><span class="tiny muted">Hedef: en fazla ${cigTarget(fr.cfg.sigara, k)}</span></div><div class="mt" style="margin-top:10px">${step("cig", "adet")}</div></div>` : ""}
  ${fr.on.alkol ? `<div class="card mt"><div class="row between"><b>${TRACKERS.alkol.icon} Alkol</b><span class="tiny muted">0 = alkolsüz gün</span></div><div class="mt" style="margin-top:10px">${step("alc", "kadeh / şişe")}</div></div>` : ""}
  ${fr.on.sosyal ? `<div class="card mt"><div class="row between"><b>${TRACKERS.sosyal.icon} Sosyal medya</b><span class="tiny muted">Hedef: ${fr.cfg.sosyal.goalMin} dk</span></div>
    <p class="tiny muted" style="margin:6px 0 8px">${F.igAuto ? `📲 Kestirmeye göre bugün Instagram'da <b>${F.igAuto} dk</b> geçirdin (diğer uygulamalar hariç).` : "Ayarlar → Ekran Süresi'nden bugünkü toplamı bakabilirsin."}</p>${seg("soc", [["15", "≤15"], ["30", "30"], ["60", "60"], ["90", "90"], ["120", "120"], ["180", "180+"]], F.soc)}</div>` : ""}
  ${k !== dkey() && (!fr.log[k] || fr.log[k].unknown) ? `<button class="btn ghost block mt" data-a="free-unknown" data-k="${k}">🤷 Bu günü hatırlamıyorum</button><p class="tiny muted" style="margin:4px 2px 0">Gün boş kalmaz, hatırlatma durur; XP verilmez. Kayma sayılmaz. Kaydığını düşünüyorsan aşağıdan Kaydım de.</p>` : ""}
  ${fr.on.kalkan ? `<div class="card mt"><b>${TRACKERS.kalkan.icon} ${esc(tl("kalkan"))}</b><div class="mt" style="margin-top:10px">${seg("kal", [["temiz", "Temiz gün"], ["kayma", "Kaydım"]], F.kal)}</div>
    ${F.kal === "kayma" ? `<p class="tiny muted" style="margin:8px 0 0">Olur. Seri sıfırlanır ama en uzun serin rekor olarak kalır. Yarın yeni bir gün.</p>` : ""}</div>` : ""}
  <button class="btn block mt2" data-a="free-save">Kaydet</button><div style="height:12px"></div>`;
}
function freeCheckinCard() {
  if (!freeOn()) return "";
  const today = dkey(), y = addDaysK(today, -1), h = new Date().getHours();
  const needY = !S.free.log[y] && y >= freeStart();
  const needT = h >= 19 && !S.free.log[today];
  if (!needY && !needT) return "";
  const day = needY ? y : today;
  return `<div class="card mt accent"><div class="row"><div class="grow"><div class="label" style="color:var(--acc)">Özgürlük</div><b class="px-font" style="font-size:16px">${needY ? "Dünün girişi eksik" : "Gün sonu girişi"}</b><div class="tiny muted">30 saniye · dürüst giriş +XP</div></div>
    <button class="btn sm" data-a="free-checkin" data-k="${day}">Gir</button></div></div>`;
}
function sosButton() {
  if (!freeOn()) return "";
  return `<button class="btn ghost block mt sos" data-a="sos-open">🆘 İsteğim geldi</button>`;
}
function sosView() {
  const fr = S.free, st = F.stage || "who";
  const head = `<div class="row between"><h2>🆘 İsteğim geldi</h2><button class="icon-btn" data-a="sos-close" aria-label="Kapat">✕</button></div>`;
  const ids = Object.keys(TRACKERS).filter((id) => fr.on[id]);
  if (st === "who") return `${head}<p class="small muted">Buna bastığın için tebrikler; en zor kısım fark etmek. İstek bir dalga gibidir: yükselir, birkaç dakikada söner.</p>
    <div class="label mt2">Ne için?</div><div class="seg grid4" style="margin-top:8px">${ids.map((id) => `<button data-a="seg" data-k="tracker" data-v="${id}" class="${F.tracker === id ? "on" : ""}">${TRACKERS[id].icon} ${esc(tl(id))}</button>`).join("")}</div>
    <div class="label mt2">Şu an nasıl hissediyorsun?</div><div class="seg grid4" style="margin-top:8px">${Object.entries(FEELINGS).map(([k, l]) => `<button data-a="seg" data-k="feeling" data-v="${k}" class="${F.feeling === k ? "on" : ""}">${l}</button>`).join("")}</div>
    <div class="label mt2">Neredesin?</div><div class="seg grid4" style="margin-top:8px">${Object.entries(PLACES).map(([k, l]) => `<button data-a="seg" data-k="place" data-v="${k}" class="${F.place === k ? "on" : ""}">${l}</button>`).join("")}</div>
    <button class="btn block mt2" data-a="sos-start">10 dakikalık sayacı başlat</button><div style="height:12px"></div>`;
  if (st === "timer") {
    const left = F.endAt - Date.now();
    return `${head}<div class="center mt2"><div class="label">Dalgayı geçir</div>${left > 0 ? `<div class="timer-big" data-end="${F.endAt}" data-kind="urge">${mmss(left)}</div>` : `<div class="timer-big">Bitti</div>`}
      <p class="small muted">Bu sürede şunlardan birini yap:</p></div>
      ${ALTERNATIVES.map((a, i) => `<button class="starter ${F["alt" + i] ? "on" : ""}" data-a="tog" data-k="alt${i}" style="width:100%;text-align:left"><div class="grow small" style="font-weight:600">${a}</div><div class="check">${F["alt" + i] ? "✓" : ""}</div></button>`).join("")}
      <div class="note mt">Şu an: <b>${FEELINGS[F.feeling] || ""} · ${PLACES[F.place] || ""}</b>. Bu ikili senin tetikleyicin olabilir; fark etmek, kontrolü geri almanın ilk adımı.</div>
      <div class="row mt2"><button class="btn green grow" data-a="sos-end" data-v="1">Geçti, dayandım</button><button class="btn ghost" data-a="sos-end" data-v="0">Kaydım</button></div><div style="height:12px"></div>`;
  }
  return `${head}<div class="center mt2">${F.resisted ? `<div style="font-size:54px">🛡️</div><h2>Dayandın!</h2><p class="small muted">+30 XP · İrade. Bunu her yaptığında beynin "istek = mutlaka yap" bağını biraz daha zayıflatıyor.</p>`
    : `<div style="font-size:54px">🌱</div><h2>Kaydettim</h2><p class="small muted">Suçluluk yok. Bunu kaydetmen bile önemli: hangi anlarda zorlandığını görüp ona göre plan yapacağız. +5 XP dürüstlük için.</p>`}</div>
    <button class="btn block mt2" data-a="sos-close">Tamam</button>`;
}
function freePinView() {
  const n = (F.pin || "").length, L = pinLen();
  return `<div class="center mt2"><div style="font-size:40px">🔒</div><h2>${F.setPin ? (F.pin1 ? "PIN'i tekrar gir" : "Yeni 6 haneli PIN belirle") : "Özgürlük kilitli"}</h2>
    ${F.setPin && !F.pin1 ? `<p class="small muted" style="margin:0 12px">Bu PIN hem ekranı kilitler hem de Özgürlük kayıtlarını buluta gitmeden önce telefonunda şifreler. Unutursan bulut kopyası açılamaz; doğum tarihi gibi tahmin edilebilir bir şey seçme.</p>` : ""}
    ${!F.setPin && S.freeEnc ? `<p class="small muted" style="margin:0 12px">Kayıtların bulutta şifreli. Açmak için PIN'ini gir.</p>` : ""}
    <div class="row" style="justify-content:center;gap:12px;margin:18px 0">${Array.from({ length: L }, (_, i) => i).map((i) => `<i style="width:16px;height:16px;display:block;border:2px solid var(--ink);background:${i < n ? "var(--ink)" : "transparent"}"></i>`).join("")}</div></div>
    <div class="pinpad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, "", 0, "⌫"].map((d) => d === "" ? "<span></span>" : `<button data-a="pin" data-v="${d}">${d}</button>`).join("")}</div>
    ${F.setPin ? `<button class="btn ghost block mt" data-a="close-sheet">Vazgeç</button>` : ""}`;
}
function freeSettingsForm() {
  const on = (id) => F["on_" + id];
  return `<div class="row between"><h2>Özgürlük ayarları</h2><button class="icon-btn" data-a="close-sheet" aria-label="Kapat">✕</button></div>
  ${tog("on_sigara", "🚬 Sigara")}
  ${on("sigara") ? `<div class="card" style="margin:6px 0 10px"><div class="row"><label class="f grow" style="margin-top:0"><span>Başlangıç: günde</span>${inp("perDay", "number", "adet")}</label><label class="f grow" style="margin-top:0"><span>Paket (₺)</span>${inp("pack", "number", "₺")}</label></div>
    <label class="f"><span>Yöntem</span>${seg("mode", [["kademeli", "Kademeli (her hafta ~%15)"], ["tarih", "Belirli tarihte bırak"]], F.mode)}</label>${F.mode === "tarih" ? `<label class="f"><span>Bırakma tarihi</span>${inp("quitDate", "date")}</label>` : ""}</div>` : ""}
  ${tog("on_alkol", "🍺 Alkol")}
  ${on("alkol") ? `<div class="card" style="margin:6px 0 10px"><label class="f" style="margin-top:0"><span>Haftalık hedef: en fazla kaç gün?</span>${inp("goalDays", "number", "1")}</label></div>` : ""}
  ${tog("on_sosyal", "📱 Sosyal medya")}
  ${on("sosyal") ? `<div class="card" style="margin:6px 0 10px"><label class="f" style="margin-top:0"><span>Günlük hedef</span>${seg("goalMin", [["30", "30 dk"], ["60", "1 sa"], ["90", "1,5 sa"], ["120", "2 sa"]], F.goalMin)}</label></div>` : ""}
  ${tog("on_kalkan", "🛡️ Takma adlı takipçi (Kalkan)", "Ekranda ve bildirimlerde sadece takma ad görünür")}
  ${on("kalkan") ? `<div class="card" style="margin:6px 0 10px"><label class="f" style="margin-top:0"><span>Takma ad</span>${inp("alias", "text", "Kalkan")}</label></div>` : ""}
  <div class="label mt2">Gizlilik</div>
  <div class="row mt" style="margin-top:8px"><div class="grow small">${S.free.pinHash ? "PIN kilidi açık" : "PIN kilidi kapalı"}</div>${S.free.pinHash ? `<button class="btn sm ghost" data-a="pin-off">Kaldır</button>` : `<button class="btn sm" data-a="pin-set">PIN koy</button>`}</div>
  <button class="btn block mt2" data-a="free-settings-save">Kaydet</button><div style="height:12px"></div>`;
}

const freeStart = () => Object.values(S.free?.cfg || {}).map((c) => c.start).filter(Boolean).sort()[0] || dkey();
function freeHistory() {
  const fr = S.free, start = freeStart(), today = dkey();
  const days = Array.from({ length: 14 }, (_, i) => addDaysK(today, -i)).filter((k) => k >= start);
  const chips = (k) => {
    const v = fr.log[k]; if (!v) return `<span class="red">Girilmedi</span>`;
    if (v.unknown) return `<span class="muted">🤷 Hatırlamıyorum</span>`;
    const out = [];
    if (fr.on.sigara && v.sigara != null) out.push(`🚬 ${v.sigara}`);
    if (fr.on.alkol && v.alkol != null) out.push(`🍺 ${v.alkol}`);
    if (fr.on.sosyal && v.sosyal != null) out.push(`📱 ${v.sosyal} dk`);
    if (fr.on.kalkan && v.kalkan) out.push(`🛡️ <b class="${v.kalkan === "temiz" ? "green" : "red"}">${v.kalkan === "temiz" ? "temiz" : "kayma"}</b>`);
    return out.join(" · ");
  };
  const missingDays = days.filter((k) => k !== today && !fr.log[k]), missing = missingDays.length;
  return `<details class="card mt fold"${missing || UI.freeHist ? " open" : ""}><summary class="row between"><b class="px-font" style="font-size:16px">🗓 Geçmiş günler</b><span class="tiny ${missing ? "red" : "muted"}">${missing ? missing + " gün girilmedi" : "son 14 gün"} ›</span></summary>
    <p class="tiny muted" style="margin:8px 0">Unuttuğun ya da yanlış girdiğin bir güne dokun. Örneğin dün kaydıysan dünü "kayma" olarak düzelt; temiz gün serin doğru hesaplanır. Hatırlamadığın günleri "Hatırlamıyorum" diye geçebilirsin.</p>
    ${missing >= 2 ? `<button class="btn sm ghost block" data-a="free-unknown-all" style="margin-bottom:8px">🤷 Girilmeyen ${missing} günü hatırlamıyorum</button>` : ""}
    ${days.map((k) => `<button class="row between" data-a="free-checkin" data-k="${k}" style="width:100%;padding:10px 2px;border:0;border-top:1px solid var(--line);background:none;color:var(--ink);text-align:left"><span style="min-width:74px"><b>${k === today ? "Bugün" : k === addDaysK(today, -1) ? "Dün" : fmtShort(k)}</b><span class="tiny muted"> ${DAYS[wday(k)]}</span></span><span class="small grow" style="text-align:right">${chips(k)}</span><span class="muted" style="margin-left:6px">›</span></button>`).join("")}
  </details>`;
}
function renderFreedom() {
  const fr = freeEnsure(), today = dkey();
  if ((fr.pinHash || S.freeEnc) && !UI.freeUnlocked) return `<div class="card mt center" style="padding:28px 16px"><div style="font-size:40px">🔒</div><b class="px-font" style="font-size:17px">Bu bölüm kilitli</b><p class="small muted">PIN'inle aç.</p><button class="btn mt" data-a="pin-open">Kilidi aç</button></div>`;
  if (!freeOn()) return `<div class="card mt center" style="padding:24px 16px"><div style="font-size:44px">🕊️</div><h2 class="mt">Özgürlük</h2>
    <p class="small muted">Uzaklaşmak istediğin alışkanlıkları burada takip edersin. Kayma cezalandırılmaz; dürüst giriş ve dayandığın her istek XP kazandırır.</p>
    <button class="btn mt" data-a="free-settings">Takipçileri seç</button></div>`;
  const cards = [];
  const cs = cigStats(fr, today);
  if (cs) cards.push(`<div class="card mt"><div class="row between"><b class="px-font" style="font-size:16px">🚬 Sigara</b><span class="pill">${fr.cfg.sigara.mode === "tarih" ? "Bırakma: " + fmtShort(fr.cfg.sigara.quitDate) : "Kademeli"}</span></div>
    <div class="stat-grid mt" style="margin-top:10px"><div class="stat"><b>${cs.target}</b><span>Bugünkü hedef (en fazla)</span></div><div class="stat"><b>${cs.today ?? "—"}</b><span>Bugün girilen</span></div>
    <div class="stat"><b>${cs.avg7 != null ? cs.avg7.toFixed(1).replace(".", ",") : "—"}</b><span>7 gün ortalama (başlangıç ${fr.cfg.sigara.perDay})</span></div><div class="stat"><b>${cs.saved} ₺</b><span>Biriken para</span></div></div>
    ${cs.under ? `<p class="tiny green" style="margin:8px 0 0">${cs.under} gündür hedefin altındasın.</p>` : ""}</div>`);
  const as = alcStats(fr, today);
  if (as) cards.push(`<div class="card mt"><b class="px-font" style="font-size:16px">🍺 Alkol</b>
    <div class="stat-grid mt" style="margin-top:10px"><div class="stat"><b class="${as.days > as.goal ? "red" : ""}">${as.days}/${as.goal}</b><span>Bu hafta içilen gün / hedef</span></div><div class="stat"><b>${as.freeTotal}</b><span>Toplam alkolsüz gün</span></div></div></div>`);
  const ss = socStats(fr, today);
  if (ss) cards.push(`<div class="card mt"><b class="px-font" style="font-size:16px">📱 Sosyal medya</b>
    <div class="stat-grid mt" style="margin-top:10px"><div class="stat"><b>${ss.today ?? "—"}${ss.today != null ? " dk" : ""}</b><span>Bugün · hedef ${ss.goal} dk</span></div><div class="stat"><b>${ss.avg7 != null ? ss.avg7 + " dk" : "—"}</b><span>7 gün ortalama · ${ss.under}/${ss.n} gün hedefte</span></div></div></div>`);
  const ks = shieldStats(fr, today);
  if (ks) cards.push(`<div class="card mt"><b class="px-font" style="font-size:16px">🛡️ ${esc(tl("kalkan"))}</b>
    <div class="row mt" style="margin-top:10px;align-items:flex-end"><div class="px-font" style="font-size:52px;font-weight:700;line-height:1;color:var(--ok)">${ks.current}</div><div class="small muted" style="padding-bottom:6px">temiz gün</div></div>
    ${xpBlocks(Math.min(100, Math.round((ks.current / (ks.current < 7 ? 7 : ks.current < 30 ? 30 : 90)) * 100)), 10, "ok")}
    <div class="tiny muted" style="margin-top:6px">Sıradaki hedef: ${ks.current < 7 ? 7 : ks.current < 30 ? 30 : 90} gün · En uzun serin: ${ks.best} gün</div></div>`);
  const ins = triggerInsights(fr.urges);
  const insHtml = ins ? `<div class="card mt"><div class="label">Tetikleyicilerin (${ins.n} istek)</div><ul class="small" style="padding-left:18px;margin:8px 0 0;line-height:1.6">
    ${ins.time ? `<li>İsteklerinin <b>%${ins.time.pct}</b>'i <b>${ins.time.key}</b> geliyor.</li>` : ""}${ins.feeling ? `<li>En sık his: <b>${FEELINGS[ins.feeling.key]}</b> (%${ins.feeling.pct}).</li>` : ""}${ins.place ? `<li>En sık yer: <b>${PLACES[ins.place.key]}</b> (%${ins.place.pct}).</li>` : ""}
    <li>İsteklerin <b>%${ins.resisted}</b>'ine dayandın.</li></ul></div>`
    : `<div class="card mt small muted">${fr.urges.length}/5 istek kaydedildi. 5 kayıttan sonra en çok hangi saatte, hangi hisle ve nerede zorlandığını göstereceğim.</div>`;
  return `<div class="row mt"><button class="btn grow" data-a="sos-open">🆘 İsteğim geldi</button><button class="btn ghost" data-a="free-checkin" data-k="${today}">Gün sonu girişi</button></div>
    ${cards.join("")}${freeHistory()}${insHtml}
    <div class="row mt2"><button class="btn sm ghost grow" data-a="free-settings">Takipçileri düzenle</button>${fr.pinHash ? `<button class="btn sm ghost" data-a="free-lock">🔒 Kilitle</button>` : ""}</div>
    <div class="note mt">Destek istersen ücretsiz: <a href="tel:171" style="color:var(--info)">ALO 171</a> (sigara bırakma) · <a href="tel:115" style="color:var(--info)">Yeşilay 115</a> (alkol ve diğer bağımlılıklar). Uzun süredir her gün yoğun alkol kullanıyorsan birden bırakmak tehlikeli olabilir; doktor desteğiyle azalt.</div>`;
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
    F.starters ||= [0, 2, 3];
    F.sfreq ||= Object.fromEntries(STARTERS.map((t, i) => [i, t.freq]));
    const daily = F.starters.filter((i) => F.sfreq[i] === "daily").length;
    return `<div class="onb">${dots}
    <h2>İlk alışkanlıkların</h2>
    <p class="muted small">İstersen birkaçını seç, <b>ne sıklıkla</b> olacağını da sen belirle. Az başlamak daha iyi: sonra Plan'dan istediğin gibi eklersin. Hiç seçmeden de devam edebilirsin.</p>
    <div class="mt">${STARTERS.map((t, i) => { const on = F.starters.includes(i); return `<div class="starter ${on ? "on" : ""}" data-a="starter" data-i="${i}" style="flex-wrap:wrap">
      <span style="font-size:22px">${t.icon}</span><div class="grow"><b>${esc(t.title)}</b><div class="tiny muted">${CATS[t.cat].label} · ${on ? FREQS.find((x) => x[0] === F.sfreq[i])[1] : "seçmek için dokun"}</div></div>
      <div class="check">${on ? "✓" : ""}</div>
      ${on ? `<div class="seg mini" style="width:100%;margin-top:8px;flex-wrap:wrap">${FREQS.map(([v, l]) => `<button data-a="starter-freq" data-i="${i}" data-v="${v}" class="${F.sfreq[i] === v ? "on" : ""}">${l}</button>`).join("")}</div>` : ""}</div>`; }).join("")}</div>
    ${daily > 3 ? `<div class="note mt">Her gün ${daily} iş seçtin. Başlangıç için 2-3 tanesi yeterli; diğerlerini haftada birkaç güne çekmek seriyi korumayı kolaylaştırır.</div>` : ""}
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
/* ----- Veri sağlığı: boyut, hata günlüğü, bulut yedekleri ----- */
const ERR_KEY = "birben-errors";
const errLog = () => { try { return JSON.parse(localStorage.getItem(ERR_KEY) || "[]"); } catch { return []; } };
function logErr(msg) { try { const L = errLog(); L.unshift({ at: Date.now(), v: APP_VERSION, msg: String(msg).slice(0, 300) }); localStorage.setItem(ERR_KEY, JSON.stringify(L.slice(0, 20))); } catch {} }
addEventListener("error", (e) => logErr(`${e.message} @${(e.filename || "").split("/").pop()}:${e.lineno}`));
addEventListener("unhandledrejection", (e) => logErr("Promise: " + (e.reason?.message || e.reason)));
function dataSizeTxt() {
  const b = (localStorage.getItem(KEY) || "").length * 2;
  const kb = Math.round(b / 1024);
  return `${kb > 1024 ? (kb / 1024).toFixed(1) + " MB" : kb + " KB"} / ~5 MB${b > 3 * 1048576 ? " ⚠️ dolmak üzere" : ""}`;
}
function errView() {
  const L = errLog();
  return `<div class="row between"><h2>Hata günlüğü</h2><button class="icon-btn" data-a="close-sheet" aria-label="Kapat">✕</button></div>
  <p class="small muted">Uygulamada bir şey ters giderse burada kaydı kalır. Bir sorun yaşarsan bunu kopyalayıp bana gönder.</p>
  <div class="card tiny" style="font-family:monospace;white-space:pre-wrap;word-break:break-word">${L.map((x) => `${new Date(x.at).toLocaleString("tr-TR")} · v${x.v}\n${esc(x.msg)}`).join("\n\n") || "Kayıt yok"}</div>
  <div class="row"><button class="btn grow" data-a="err-copy">Kopyala</button><button class="btn ghost grow" data-a="err-clear">Temizle</button></div>`;
}
function backupView() {
  return `<div class="row between"><h2>Bulut yedekleri</h2><button class="icon-btn" data-a="close-sheet" aria-label="Kapat">✕</button></div>
  <p class="small muted">Her hafta otomatik bir kopya alınır, son 8'i saklanır. Bir şey bozulursa eski bir haftaya dönebilirsin. Dönmeden önce şu anki hâlin de yedeklenir.</p>
  ${backups.error ? `<div class="card small warnbox">${esc(backups.error)}</div>` : ""}
  ${!backups.loaded ? `<div class="card small muted">Yükleniyor…</div>` : backups.list.length ? backups.list.map((b) => `<div class="card row"><div class="grow"><b>${fmtDate(b.day)}</b><div class="tiny muted">${new Date(b.created_at).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })}</div></div><button class="btn sm ghost" data-a="bk-restore" data-v="${b.day}">Geri dön</button></div>`).join("") : `<div class="card small muted">Henüz yedek yok.</div>`}
  <button class="btn block mt" data-a="bk-now">Şimdi yedekle</button><div style="height:16px"></div>`;
}
/* ----- Bugün düzeni ----- */
const TODAY_BLOCKS = [
  ["room", "🧍 Karakter ve oda", "Karakterin, level, seri, altın"],
  ["routine", "🧹 Düzen önerisi", "Aynı iş iki kez ya da gün çok doluysa"],
  ["past", "🕰 Unutulan işaretlemeler", "Dün işaretsiz kalan görevler"],
  ["nudge", "⏳ Gün sonu uyarısı", "Akşam kalan görev hatırlatması"],
  ["focus", "🎧 Odak sayacı", "Sadece odak modu açıkken"],
  ["workout", "🏋️ Antrenman", "Sadece antrenman günlerinde"],
  ["sleep", "🌙 Uyku", "Uyku girişi ve yatma vakti"],
  ["school", "📚 Okul ve final modu", "Bugünkü dersler, sınavlar"],
  ["meds", "💊 İlaçlar", "İlaç takibi açıksa"],
  ["energy", "⚡ Enerji sorusu", "Günde 3 kez tek dokunuş"],
  ["plan", "✅ Bugünün planı", "Görevlerin (gizlenemez)"],
  ["challenge", "🏆 Haftalık meydan okuma", "Pazartesi ve ödül hazırken"],
  ["ibadet", "🕌 İbadet", "İbadet açıksa vakitler"],
  ["goalsug", "🎯 Hedef önerisi", "Bugüne eklenecek hedef adımı"],
  ["barrier", "🧩 Engel hatırlatması", "Eğer–o zaman planların"],
  ["free", "🛡 Özgürlük girişi", "Bağımlılık takibi"],
  ["life", "🧾 Fatura ve garaj uyarıları", "Yaklaşan ödeme ve bakım"],
  ["chores", "🧹 Sorumluluklar", "Zamanı gelen ev işleri"],
  ["report", "📈 Haftalık rapor kartı", "Pazar akşamı"],
  ["focusweek", "🔭 Haftanın odağı", "Haftalık hedef cümlen"],
  ["pet", "🐾 Evcil hayvan", "Sahiplenme kartı"],
  ["sos", "🆘 Kriz butonu", "İstek geldiğinde"],
];
const LAYOUT_DEFAULT = TODAY_BLOCKS.map((b) => b[0]);
function layoutOf() {
  const L = (S.prefs.todayLayout ||= { order: [...LAYOUT_DEFAULT], mode: {}, mini: false });
  for (const id of LAYOUT_DEFAULT) if (!L.order.includes(id)) L.order.splice(LAYOUT_DEFAULT.indexOf(id), 0, id);
  L.order = L.order.filter((id) => LAYOUT_DEFAULT.includes(id));
  return L;
}
function todayBlocks(H, pinned) {
  const L = layoutOf(), out = [], folded = [];
  for (const id of L.order) {
    let html = id === "room" && L.mini ? H.roomMini : H[id];
    if (id === "room") html += pinned;
    if (!html) continue;
    const m = id === "plan" ? "show" : L.mode[id] || "show";
    if (m === "hide") continue;
    if (m === "fold" && id !== "room") folded.push(html); else out.push(html);
  }
  return out.join("\n") + (folded.length ? `<details class="fold mt"><summary class="btn ghost block">Diğer kartlar (${folded.length})</summary>${folded.join("\n")}</details>` : "");
}
function layoutView() {
  const L = layoutOf(), meta = Object.fromEntries(TODAY_BLOCKS.map((b) => [b[0], b]));
  return `<div class="row between"><h2>Bugün düzeni</h2><button class="icon-btn" data-a="close-sheet" aria-label="Kapat">✕</button></div>
  <p class="small muted">Kartları sırala. <b>Göster</b>: her zaman yerinde. <b>Katla</b>: en alttaki "Diğer kartlar" kutusuna girer. <b>Gizle</b>: hiç görünme. Çoğu kart zaten sadece gerektiğinde çıkar.</p>
  <div class="card row between"><div><b>Enerji sorusu</b><div class="tiny muted">Sabah, öğlen, akşam tek dokunuş; zor işler enerjik saatlerine konur</div></div>${togBtn("energy-ask", S.prefs.energyAsk !== false)}</div>
  <div class="card row between"><div><b>Görev bitince süre sor</b><div class="tiny muted">Planlayıcı tahminlerini gerçek sürelere göre düzeltir</div></div>${togBtn("dur-ask", S.prefs.askDur !== false)}</div>
  <div class="card row between"><div><b>Küçük karakter kartı</b><div class="tiny muted">Odayı gizler, sadece level ve XP çubuğu kalır</div></div>${togBtn("layout-mini", L.mini)}</div>
  ${L.order.map((id, i) => { const b = meta[id], m = id === "plan" ? "show" : L.mode[id] || "show"; return `<div class="card" style="padding:12px"><div class="row" style="gap:8px"><div class="grow"><b>${b[1]}</b><div class="tiny muted">${b[2]}</div></div>
    <button class="icon-btn" data-a="layout-mv" data-id="${id}" data-v="-1" ${i ? "" : "disabled"} aria-label="Yukarı">↑</button><button class="icon-btn" data-a="layout-mv" data-id="${id}" data-v="1" ${i < L.order.length - 1 ? "" : "disabled"} aria-label="Aşağı">↓</button></div>
    ${id === "plan" ? "" : `<div class="seg mt" style="grid-template-columns:repeat(3,1fr)">${[["show", "Göster"], ["fold", "Katla"], ["hide", "Gizle"]].map(([v, l]) => `<button data-a="layout-mode" data-id="${id}" data-v="${v}" class="${m === v ? "on" : ""}">${l}</button>`).join("")}</div>`}</div>`; }).join("")}
  <button class="btn ghost block mt" data-a="layout-reset">Varsayılana dön</button><div style="height:16px"></div>`;
}
function renderToday() {
  _plan = null;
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
      : `<div class="card workout-hero mt"><div class="row between"><div class="grow"><div class="label" style="color:var(--acc)">Bugün antrenman günü</div><h3>${esc(w.name)}</h3><div class="small muted">${w.exercises.length} hareket · ~${w.exercises.length * 8} dk · <span class="xp-tag">50+ XP</span></div></div><button class="btn sm gold" data-a="start-workout">Başla</button></div><button class="btn sm ghost block mt" data-a="mw-open">Bugün olmaz, başka güne al</button></div>`;
  }

  let focusCard = "";
  if (S.focus) {
    const doneF = Date.now() >= S.focus.endAt;
    focusCard = `<div class="card cyan-glow mt"><div class="row between"><div><div class="label" style="color:var(--info)">Odak modu · ${S.focus.min} dk${S.focus.project && projById(S.focus.project) ? " · " + esc(projById(S.focus.project).name) : ""}</div>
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
  ${todayBlocks({ room: `<div class="card room-card">
    ${roomHtml()}
    <div class="room-info">
      <div class="row between"><span class="title-badge">${titleOf(li.level)}</span><span class="tiny muted">${li.into} / ${li.need} XP</span></div>
      ${xpBlocks(li.pct)}
      <div class="chips"><span class="chip">Seri <b>${st.total}</b></span>${S.me?.penalty ? "" : `<span class="chip">Kalkan <b>${S.shields}</b></span>`}<span class="chip">Altın <b>${S.gold}</b></span>${mult ? `<span class="chip">Bonus <b>×${(1 + mult / 100).toFixed(2)}</b></span>` : ""}</div>
    <div class="quote" style="margin-top:4px">“${esc(quote)}”</div>
    </div>
  </div>`,
    roomMini: `<div class="card row mt" style="gap:12px"><div class="grow"><div class="row between"><span class="title-badge">LV ${li.level} · ${titleOf(li.level)}</span><span class="tiny muted">${li.into}/${li.need} XP</span></div>${xpBlocks(li.pct)}<div class="tiny muted">Seri ${st.total} · Altın ${S.gold}${S.me?.penalty ? "" : ` · Kalkan ${S.shields}`}</div></div></div>`,
    report: reportCard(), focusweek: focusOfWeek(), pet: petAdoptCard(), nudge, sleep: sleepCard(), ibadet: ibadetCard(), focus: focusCard,
    goalsug: goalSuggestCard(), barrier: barNudgeCard(), meds: medsCard(), workout: workoutCard, free: !S.freeEnc && freeEnsure() && freeCheckinCard(), school: todaySchool(),
    life: lifeAlertsCard(), energy: energyCard(), past: pastCard(), routine: routineCard(), challenge: challengeCard(),
    plan: `${planSection()}
  ${ds.s ? `<div class="row between tiny muted" style="margin:10px 2px 4px"><span>Bugün</span><b class="${doneCount === ds.s ? "green" : ""}">${doneCount}/${ds.s}</b></div><div class="daybar" style="margin:0 2px 12px">${Array.from({ length: ds.s }, (_, i) => `<div class="${i < doneCount ? "on" : ""}"></div>`).join("")}</div>` : ""}`,
    chores: (() => { const due = S.chores.filter((c) => choreState(c).status !== "ok"); return due.length ? `<div class="section-title"><h2>Sorumluluklar</h2><span class="small muted">${due.length}</span></div>${due.map((c) => choreRow(c, true)).join("")}` : ""; })(),
    sos: sosButton(),
  }, `${startChecklist()}
  ${!S.me?.done ? `<div class="card mt accent"><div class="label" style="color:var(--acc)">Karakter Oluşturma</div><b class="px-font" style="font-size:17px">Seni tanıyalım</b>
    <p class="small muted" style="margin:6px 0 10px">~10 dakikalık test: sınıfın, zayıf noktan, sana özel XP kuralları ve öneriler.${S.meDraft ? " Kaldığın yerden devam edebilirsin." : ""}</p>
    <button class="btn sm" data-a="persona-open">${S.meDraft ? "Devam et" : "Teste başla"}</button></div>` : ""}`)}
  <button class="btn ghost block mt" data-a="quick-open">✓ Hızlı işaretle</button>
  <div class="row mt">
    <button class="btn ghost grow" data-a="focus-open">Odak modu</button>
    <button class="btn ghost grow" data-a="add-task" data-v="repeat">＋ Tekrar eden görev</button>
  </div>
  <div class="row mt"><button class="btn ghost grow" data-a="routine-open">🧹 Düzenim</button><button class="btn ghost grow" data-a="layout-open">⚙︎ Ekranı düzenle</button></div>`;
}
function questHtml(t, xpGiven, opt = {}) {
  const done = xpGiven !== undefined;
  const tx = taskXp(t);
  const xp = done ? xpGiven : tx.xp;
  return `<div class="quest ${done ? "done" : ""}" data-a="toggle" data-id="${t.id}">
    <div class="bar" style="background:${CATS[t.cat]?.color}"></div>
    <div class="ic">${opt.num ? `<span class="qnum">${opt.num}</span>` : t.icon || CATS[t.cat]?.icon}</div>
    <div class="grow"><div class="t">${opt.num ? `${t.icon || ""} ` : ""}${esc(t.title)}</div>${t.examId && !done && S.school.exams.find((e) => e.id === t.examId)?.topics?.length ? `<div class="why">📗 ${esc(studyLine(S.school.exams.find((e) => e.id === t.examId)))}</div>` : opt.why && !done ? `<div class="why">${esc(opt.why)}</div>` : ""}
      <div class="meta"><span class="diff d${t.diff}">${DIFFS[t.diff].label}</span>${t.time ? `<span>⏰ ${esc(t.time)}</span>` : ""}${t.overdue ? `<span class="red">Gecikti</span>` : ""}<span class="xp-tag">+${xp} XP</span>${!done && tx.tags.length ? `<span class="tiny" style="color:var(--info)">${tx.tags.map((x) => x.split(" ")[0]).join(" · ")}</span>` : ""}</div></div>
    ${opt.menu && !done ? `<button class="qmenu" data-a="task-menu" data-id="${t.id}" aria-label="Seçenekler">⋯</button>` : ""}<div class="check">${done ? "✓" : ""}</div></div>`;
}
const focusXp = (min) => Math.round(min * 0.6);

/* ================= SADE GÖRÜNÜM (v3) =================
   Bugün: varsayılan "tek adım", bir dokunuş uzakta "tüm liste". Plan ve Takip: tek sayfa + alt sayfalar.
   Eski görünüm: Ayarlar → Görünüm → Klasik (S.prefs.look === "klasik"). */
const sade = () => S.prefs.look !== "klasik";
const SUBS = ["rewards", "wallet", "garage", "report", "ibadet", "mestats", "medata"];
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const CHEV = `<svg class="chev" aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3l5 5-5 5"/></svg>`;
const TICK = `<svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 7.5l3 3 6-7"/></svg>`;
const laterIds = () => (S.laterQ?.day === dkey() ? S.laterQ.ids : []);
// Planlayıcının sırası; "Sonra yap" denenler en sona
function stepList() { const lq = laterIds(); 
  const k = dkey(), n = minNow(), soon = ({ t }) => (t.due && t.due <= k && t.time && toMin(t.time) - n <= 180 ? 0 : 1); // bugün, birkaç saat içinde son bulan iş öne
  return [...todayPlan().sorted].sort((a, b) => lq.indexOf(a.t.id) - lq.indexOf(b.t.id) || soon(a) - soon(b)); }
function dayEvents(k) {
  const cls = classesOn(S.school, k).filter((x) => x.course.attend !== false).map((x) => ({ s: toMin(x.slot.s), e: toMin(x.slot.e), title: x.course.name, room: x.slot.room || "", key: x.key, x }));
  const ex = S.school.exams.filter((e) => e.date === k && e.time).map((e) => ({ s: toMin(e.time), e: toMin(e.time) + 120, title: examTitle(S.school, e), room: e.room || "", exam: e }));
  return [...cls, ...ex].sort((a, b) => a.s - b.s);
}
const hhmm = (m) => fmtP(m);
function stepWhy(it) {
  const t = it.t, out = [], e = t.examId && S.school.exams.find((x) => x.id === t.examId);
  if (it.kind === "workout") { const p = S.fitness.program, w = p.workouts[p.next % p.workouts.length]; return `${w.exercises.length} hareket, yaklaşık ${durTxt(p.minutes || 45)}.`; }
  if (e) { const d = daysUntil(e.date); out.push(e.topics?.length ? studyLine(e) : "Konu listesi eklersen günlere dağıtırım", d === 1 ? "Sınav yarın" : `Sınava ${d} gün var`); }
  else { const r = it.reasons.find((r) => !["🔁", "⚡", "🧱", "⏱"].includes(r.ic) && !/geriye alındı/.test(r.txt)); if (r) out.push(r.txt.replace(/ \(Son tarih\)/, "").replace("Son günü bugün", "Bugün son gün")); }
  if (t.time) out.push(`Saati ${t.time}`);
  out.push(`Yaklaşık ${durTxt(it.t.min || durEst(t).min)}`);
  return out.join(". ") + ".";
}
function sadeCtx(live) {
  const n = minNow(), ev = dayEvents(dkey()).find((e) => e.e > n && e.key !== (live?.key || 0)), out = [];
  if (ev) out.push(ev.s <= n ? `Şu an: ${ev.title}, bitiş ${hhmm(ev.e)}` : `${hhmm(ev.s)} ${ev.title}${ev.room ? ", " + ev.room : ""}`);
  if (S.ibadet?.on && layoutOf().mode.ibadet !== "hide") { const nx = nextPrayer(ibTimes(dkey()), nowMinute()); out.push(`${nx.label} ${hhmm(nx.min)}, ${leftTxt(nx.left)} kaldı`); }
  return out;
}
const planWarnNeeded = () => { const p = todayPlan(), od = p.sorted.filter((x) => x.overdue && x.kind === "once").length; return (od && !S.repairSeen?.[dkey()]) || (p.day.need > p.day.avail && p.sorted.length) ? { p, od } : null; };
function urgentCards() {
  const h = healthEnsure(), k = dkey(), n = minNow(), out = [];
  if (S.focus) {
    const f = Date.now() >= S.focus.endAt;
    out.push(`<div class="card row between"><div><div class="small muted">Odak, ${S.focus.min} dk</div><div class="bignum" ${f ? "" : `data-end="${S.focus.endAt}" data-kind="focus"`}>${f ? "Bitti" : mmss(S.focus.endAt - Date.now())}</div></div>${f ? `<button class="btn sm" data-a="focus-claim">+${focusXp(S.focus.min)} XP al</button>` : `<button class="btn sm ghost" data-a="focus-cancel">Bırak</button>`}</div>`);
  }
  if (h.sleep.cur) out.push(sleepCard());
  if (h.meds.length) out.push(...dosesOn(h, k).filter((d) => !d.taken && toMin(d.time) <= n + 60).map((d) => doseRow(d, k, n)));
  return out.join("");
}
// Eskiden Bugün'e dağılan kartlar: tek satırın arkasında
function remindCards() {
  const k = dkey(), n = minNow(), M = layoutOf().mode, out = [];
  const add = (id, html) => { if (html && String(html).trim() && M[id] !== "hide") out.push(html); };
  for (const e of dayEvents(k)) if (e.x && e.e <= n && !S.school.att[e.key]) add("school", classRow(e.x, k));
  if (dayEvents(k).some((e) => e.x)) add("school", attWarnings(k));
  const w = planWarnNeeded();
  if (w) add("plan", `<div class="card"><b>${w.od ? `Önceki günlerden ${w.od} iş kaldı` : "Bugün sığmıyor"}</b><p class="small muted" style="margin:4px 0 12px">Hangisi hangi güne kaysın, birlikte bakalım.</p><button class="btn block" data-a="plan-repair">Planı düzenle</button></div>`);
  add("past", pastCard()); add("free", !S.freeEnc && freeEnsure() && freeCheckinCard());
  if (!healthEnsure().sleep.cur) add("sleep", sleepCard());
  add("energy", energyCard()); add("routine", routineCard()); add("life", lifeAlertsCard()); add("report", reportCard());
  const due = S.chores.filter((c) => choreState(c).status !== "ok");
  if (due.length) add("chores", `<div>${due.map((c) => choreRow(c, true)).join("")}</div>`);
  if (challenges().some((c) => c.done && !c.claimed)) add("challenge", challengeCard());
  add("goalsug", goalSuggestCard()); add("barrier", barNudgeCard()); add("pet", petAdoptCard());
  add("x", startChecklist().replaceAll('data-a="go-me"', 'data-a="go-medata"'));
  if (!S.me?.done) add("x", `<div class="card"><b>Seni tanıyalım</b><p class="small muted" style="margin:4px 0 12px">Yaklaşık 10 dakikalık test. Uygulama kendini sana göre ayarlar.</p><button class="btn block" data-a="persona-open">${S.meDraft ? "Devam et" : "Teste başla"}</button></div>`);
  return out;
}
function remindView() {
  const L = remindCards();
  return `<div class="row between"><h2>Hatırlatmalar</h2><button class="icon-btn" data-a="close-sheet" aria-label="Kapat">✕</button></div>
  <div class="stack mt remind">${L.join("") || `<p class="muted">Hepsi tamam, bekleyen bir şey yok.</p>`}</div><div style="height:16px"></div>`;
}
remindView.live = true;
const remindRow = () => { const n = remindCards().length; return n ? `<button class="sline" data-a="remind-open"><span class="grow">${n} küçük hatırlatma</span>${CHEV}</button>` : ""; };

function sadeRoom(happy) {
  const h = new Date().getHours(), pet = S.pet ? `<button class="spet ${h >= 23 || h < 6 ? "zz" : ""}" data-a="pet-open" aria-label="${esc(S.pet.name)}">${petSVG(S.pet, { sleeping: h >= 23 || h < 6, scale: petYoung() ? 3 : 4 })}</button>` : "";
  return `<div class="sroom"><i></i><button class="schar" data-a="go-me" aria-label="Karakterin">${avatarSVG(S.avatar, 7, { sleepy: h >= 23 || h < 6, happy, athletic: (S.stats.workouts || 0) >= 12, outfit: outfitFor(S.avatar, dkey()), headphones: !!S.focus && Date.now() < S.focus.endAt })}</button>${pet}</div>`;
}
function renderTodaySade() {
  _plan = null;
  const k = dkey(), ds = dayStat(k);
  document.body.classList.toggle("stepv", !UI.todayList);
  return UI.todayList ? sadeList(k, ds) : sadeStep(k, ds);
}
function sadeStep(k, ds) {
  const L = stepList(), n = minNow();
  const live = dayEvents(k).find((e) => e.x && e.s <= n && n < e.e && !S.school.att[e.key]), ctx = sadeCtx(live);
  const dots = ds.s && ds.s <= 12 ? `<div class="sdots" aria-hidden="true">${Array.from({ length: ds.s }, (_, i) => `<i class="${i < ds.d ? "on" : ""}"></i>`).join("")}</div>` : ds.s ? `<div class="sbar2"><i style="width:${(ds.d / ds.s) * 100}%"></i></div>` : "";
  let body, next = "";
  const two = (a, b) => `<div class="stwo">${a}${b}</div>`, listBtn = `<button class="btn ghost" data-a="today-list">Tüm liste</button>`;
  if (S.fitness.active) {
    const w = S.fitness.program?.workouts.find((x) => x.id === S.fitness.active.workoutId);
    body = `<p class="slead">Antrenmanın sürüyor</p><h2>${esc(w?.name || "Antrenman")}</h2><p class="swhy">Kaldığın yerden devam et.</p><button class="btn block big" data-a="open-session">Devam et</button>${two("", listBtn)}`;
  } else if (live) {
    body = `<p class="slead">Şu an derstesin</p><h2>${esc(live.title)}</h2><p class="swhy">${live.room ? esc(live.room) + ". " : ""}Bitiş ${hhmm(live.e)}.</p>
      <button class="btn block big" data-a="att" data-k="${live.key}" data-v="gittim">Gittim</button>${two(`<button class="btn ghost" data-a="att" data-k="${live.key}" data-v="gitmedim">Gitmedim</button>`, S.school.deysis ? `<button class="btn ghost" data-a="att-qr" data-k="${live.key}">QR yoklama</button>` : listBtn)}`;
  } else if (L.length) {
    const it = L[0], t = it.t, wk = it.kind === "workout";
    body = `<p class="slead">Şimdi bunu yap</p><h2 ${wk ? "" : `data-a="task-menu" data-id="${t.id}"`}>${esc(t.title)}</h2><p class="swhy">${esc(stepWhy(it))}</p>
      ${wk ? `<button class="btn block big" data-a="start-workout">Başla</button>` : `<button class="btn block big" data-a="step-done" data-id="${t.id}">Bitirdim</button>`}
      ${two(wk ? `<button class="btn ghost" data-a="mw-open">Bugün olmaz</button>` : L.length > 1 ? `<button class="btn ghost" data-a="step-later" data-id="${t.id}">Sonra yap</button>` : `<button class="btn ghost" data-a="task-menu" data-id="${t.id}">Seçenekler</button>`, listBtn)}`;
    if (L[1]) next = `Sırada: ${esc(L[1].t.title)}`;
  } else if (ds.s) {
    const st = streakInfo();
    body = `<h1 class="mt">Bugün bitti</h1><p class="swhy">${ds.d} işin hepsi tamam. Serin ${st.total} gün.</p>${two(`<button class="btn ghost" data-a="add-task">İş ekle</button>`, listBtn)}`;
  } else {
    body = `<h1 class="mt">Bugün boş</h1><p class="swhy">Aklındakini yaz, ne zaman yapacağını birlikte ayarlayalım.</p><button class="btn block big" data-a="text-plan">Yazarak ekle</button>${two(`<button class="btn ghost" data-a="add-task">Tek iş ekle</button>`, `<button class="btn ghost" data-a="go-goals">Hedef koy</button>`)}`;
  }
  return `<div class="shead"><b>${fmtDate(k)}</b><span class="muted">${ds.s ? `${ds.d} / ${ds.s}` : ""}</span></div>${dots}
  ${urgentCards()}
  ${sadeRoom(ds.s > 0 && ds.d === ds.s)}
  <section class="step ${UI.fx?.in ? "in" : ""}">${body}</section>
  <div class="sctx">${next ? `<p>${next}</p>` : ""}${ctx.map((c) => `<p>${esc(c)}</p>`).join("")}</div>
  ${remindRow()}`;
}
function sadeSub(it) {
  const t = it.t, e = t.examId && S.school.exams.find((x) => x.id === t.examId);
  if (t.overdue || it.overdue) return ["Gecikti", 1];
  if (e) return [e.topics?.length ? studyLine(e) : `Sınava ${daysUntil(e.date)} gün`, daysUntil(e.date) <= 3];
  if (t.due) { const d = daysUntil(t.due); return [d <= 0 ? `Bugün son gün${t.time ? ", " + t.time : ""}` : `Son tarih ${fmtShort(t.due)}`, d <= 0]; }
  if (t.time) return [t.time, 0];
  return [it.goalTitle || "", 0];
}
function sadeRow(t, done, sub = ["", 0]) {
  return `<div class="srow ${done ? "dn" : ""}" data-row="${t.id}"><button class="sck" data-a="toggle" data-id="${t.id}" aria-label="${esc(t.title)}${done ? ", geri al" : ", tamamla"}"><i>${done ? TICK : ""}</i></button>
    <button class="stx" data-a="task-menu" data-id="${t.id}"><b>${esc(t.title)}</b>${sub[0] && !done ? `<span class="${sub[1] ? "red" : ""}">${esc(sub[0])}</span>` : ""}</button></div>`;
}
const evRow = (e, k) => { const past = k < dkey() || (k === dkey() && e.e <= minNow()); return `<button class="srow ev ${past ? "dn" : ""}" data-a="${e.x ? "class-open" : "exam-open"}" ${e.x ? `data-k="${e.key}" data-d="${k}"` : `data-id="${e.exam.id}"`}><time>${hhmm(e.s)}</time><span class="grow">${esc(e.title)}</span><span class="small ${e.exam ? "red" : "muted"}">${e.exam ? "Sınav" : esc(e.room)}</span></button>`; };
function sadeList(k, ds) {
  const comp = S.completions[k] || {}, L = stepList(), done = todaysTasks(k).filter((t) => comp[t.id] !== undefined), n = minNow();
  const st = streakInfo(), pct = ds.s ? Math.round((ds.d / ds.s) * 100) : 0, from = UI.lastPct ?? pct;
  const sum = !ds.s ? "Bugün için iş yok" : ds.d === ds.s ? "Hepsi bitti. Güzel bir gündü." : `${ds.d} / ${ds.s} tamam${st.todayOk ? ", serin güvende" : `, seri için ${Math.max(1, Math.ceil(ds.s * 0.6) - ds.d)} iş daha`}`;
  const s = sessionOn(k), ib = sadeCtx().slice(dayEvents(k).some((e) => e.e > n) ? 1 : 0);
  return `<div class="topbar"><div class="grow"><h1>Bugün</h1><p class="muted" style="margin:4px 0 0">${fmtDate(k)}</p></div>
    <button class="sava" data-a="today-step" aria-label="Tek adım görünümü">${avatarSVG(S.avatar, 3, { outfit: outfitFor(S.avatar, k) })}</button></div>
  <div class="sbar2"><i style="width:${from}%" data-w="${pct}"></i></div>
  <div class="row between" style="min-height:44px"><span class="small muted">${sum}</span><button class="sdots3" data-a="list-menu" aria-label="Liste seçenekleri">⋯</button></div>
  ${urgentCards()}
  <div class="slist">${dayEvents(k).filter((e) => e.e > n).map((e) => evRow(e, k)).join("")}
  ${L.map((it) => (it.kind === "workout" ? `<button class="srow ev" data-a="start-workout"><time>Spor</time><span class="grow">${esc(it.t.title.replace("Antrenman: ", ""))}</span><span class="acc">Başla</span></button>` : sadeRow(it.t, false, sadeSub(it)))).join("")}
  ${done.map((t) => sadeRow(t, true)).join("")}${s ? `<div class="srow ev dn"><time>Spor</time><span class="grow">${esc(s.name)}</span><span class="green">✓</span></div>` : ""}</div>
  ${ib.map((c) => `<button class="sline" data-a="go-ibadet"><span class="grow">${esc(c)}</span>${CHEV}</button>`).join("")}
  ${remindRow()}
  <button class="btn ghost block mt" data-a="today-step">Tek tek göster</button>`;
}
function listMenuView() {
  const r = (a, l, x = "") => `<button class="sopt" data-a="${a}" ${x}><span>${l}</span>${CHEV}</button>`;
  return `<h2>Liste seçenekleri</h2><div class="mt">${r("plan-reorder", "Sırayı değiştir")}${r("plan-why", "Neden bu sıra?")}${r("day-line", "Saat saat gör")}${r("text-plan", "Yazarak ekle")}${r("routine-open", "Tekrar eden işleri ayarla")}</div><div style="height:12px"></div>`;
}
const dayLineView = () => `<div class="row between"><h2>Saat saat bugün</h2><button class="icon-btn" data-a="close-sheet" aria-label="Kapat">✕</button></div>${planSection("saat")}<div style="height:16px"></div>`;
dayLineView.live = true;
function taskSheetSade(t) {
  const k = dkey(), rep = t.type !== "once", done = (S.completions[k] || {})[t.id] !== undefined, closed = !rep && t.doneAt;
  const today = scheduledOn(t, k) || (!rep && t.date < k && !t.doneAt), it = todayPlan().sorted.find((x) => x.t.id === t.id), tx = taskXp(t);
  const o = (a, l, v = "", x = "", c = "") => `<button class="sopt ${c}" data-a="${a}" ${x}><span>${l}</span>${v ? `<em>${v}</em>` : c ? "" : CHEV}</button>`;
  return `<h2 class="stitle">${esc(t.title)}</h2>
  <p class="swhy muted" style="margin-top:6px">${it ? esc(stepWhy(it)) : done || closed ? "Tamamlandı." : rep ? freqLabel(t).toString() : t.date ? fmtDate(t.date) : ""}</p>
  ${closed && !done ? "" : `<button class="btn block big mt" data-a="tm-done">${done ? "Geri al" : "Bitirdim"}</button>`}
  ${done || closed ? "" : `<button class="btn ghost block mt8" data-a="focus-open">Odaklan</button>`}
  <div class="mt">
    ${t.examId ? o("exam-open", "Konular", "", `data-id="${t.examId}"`) : ""}
    ${today || done || closed ? "" : o("task-move", "Bugüne ekle", "", `data-v="${k}"`)}
    ${done || closed ? "" : today && rep ? o("task-skip", "Bugünlük atla") : today && t.date <= k ? o("task-later", "Yarına ertele") : ""}
    ${closed ? "" : o("task-pickday", "Başka güne al")}
    ${done || closed ? "" : o("task-did", "Daha önce yaptım")}
    ${o("edit-task", "Düzenle", `${durTxt(durEst(t).min)}, ${DIFFS[t.diff].label.toLocaleLowerCase("tr")}, +${tx.xp} XP`, `data-id="${t.id}"`)}
    ${o("task-del-quick", "Sil", "", "", "red")}
  </div><div style="height:8px"></div>`;
}
/* --- Plan ana sayfa --- */
const hubRow = (a, title, sub, x = "", right = "", red = false) => `<button class="shub" data-a="${a}" ${x}><span class="grow"><b>${title}</b><span class="small ${red ? "red" : "muted"}">${sub}</span></span>${right ? `<strong>${right}</strong>` : CHEV}</button>`;
function planHome() {
  const k = dkey(), ws = weekStartOf(k), days = Array.from({ length: 7 }, (_, i) => addDaysK(ws, i));
  const sel = days.includes(UI.pDay) ? UI.pDay : wday(k) < 6 ? addDaysK(k, 1) : k, comp = S.completions[sel] || {};
  const tasks = sel === k ? todaysTasks(k) : S.tasks.filter((t) => !t.deletedAt && scheduledOn(t, sel));
  const name = sel === k ? "Bugün" : sel === addDaysK(k, 1) ? "Yarın" : fmtDate(sel), tr = isTrainingDay(sel);
  const rows = dayEvents(sel).map((e) => evRow(e, sel)).join("") + tasks.map((t) => { const d = comp[t.id] !== undefined; return `<button class="srow ev ${d ? "dn" : ""}" data-a="${sel < k ? "past-open" : "task-menu"}" data-id="${t.id}"><span class="grow">${esc(t.title)}</span><span class="small muted">${d ? "✓" : durTxt(durEst(t).min)}</span></button>`; }).join("")
    + (tr ? `<div class="srow ev ${sessionOn(sel) ? "dn" : ""}"><span class="grow">Antrenman</span><span class="small muted">${sessionOn(sel) ? "✓" : durTxt(S.fitness.program.minutes || 45)}</span></div>` : "");
  const ex = upcomingExams(S.school, k).filter((e) => !e.optional)[0], ed = ex && daysUntil(ex.date);
  const pj = (S.projects?.list || []).filter((p) => p.status !== "bitti"), gl = (S.goals || []).filter((g) => g.status === "aktif"), once = S.tasks.filter((t) => !t.deletedAt && t.type === "once" && !t.doneAt).length;
  return `<h1 class="ph">Plan</h1>
  <div class="swk">${days.map((d) => `<button data-a="pd" data-v="${d}" class="${d === sel ? "on" : d === k ? "now" : ""}" aria-label="${fmtDate(d)}"><span>${DAYS[wday(d)]}</span><b>${parseKey(d).getDate()}</b></button>`).join("")}</div>
  <h2 class="sh">${name}</h2><div class="slist">${rows || `<p class="muted" style="margin:0;padding:14px 0">Bu gün için bir şey yok.</p>`}
  ${sel >= k ? `<button class="sadd" data-a="add-on-day" data-v="${sel}">${sel === k ? "Bugüne ekle" : sel === addDaysK(k, 1) ? "Yarına ekle" : DAYS_LONG[wday(sel)] + " gününe ekle"}</button>` : ""}</div>
  <h2 class="sh">Hepsi</h2><div class="sgroup">
    ${hubRow("ptab", "Okul", ex ? (ed === 0 ? "Bugün sınav var" : `İlk sınav ${ed} gün sonra`) : S.school.courses.length ? `${S.school.courses.length} ders` : "Ders programını ekle", `data-v="okul"`, "", ex && ed <= 7)}
    ${hubRow("ptab", "Projeler", pj.length ? esc(pj.slice(0, 2).map((p) => p.name).join(", ")) : "Proje ekle", `data-v="proje"`)}
    ${hubRow("ptab", "Hedefler", gl.length ? esc(gl[0].title) + (gl.length > 1 ? ` ve ${gl.length - 1} hedef daha` : "") : "Hedef koy", `data-v="hedef"`)}
    ${hubRow("routine-open", "Alışkanlıklar", `${routineTasks().length} tekrar eden iş`)}
    ${hubRow("ptab", "Bütün işler", once ? `${once} tek seferlik iş bekliyor` : "Görevler ve sorumluluklar", `data-v="gorev"`)}
    ${hubRow("ptab", "Takvim", "Geçmiş ve gelecek haftalar", `data-v="hafta"`)}
  </div>`;
}
const subBar = (title, act, extra = "") => `<div class="topbar sub"><button class="icon-btn" data-a="${act}" data-v="ana" aria-label="Geri">‹</button><h1 class="grow">${title}</h1>${extra}</div>`;
/* --- Takip ana sayfa --- */
function trackHome() {
  const f = S.fitness, p = f.program, k = dkey(), ws = weekStartOf(k), h = healthEnsure();
  const w = p && p.workouts[p.next % p.workouts.length], dn = sessionOn(k), tr = isTrainingDay(k);
  let nx = null; if (p) for (let i = 1; i < 8 && !nx; i++) if (isTrainingDay(addDaysK(k, i))) nx = addDaysK(k, i);
  const sport = !p ? `<section class="sbig"><div><h2>Spor</h2><p class="muted">Birkaç soruyla sana göre bir program çıkaralım.</p></div><button class="btn block big" data-a="fit-setup">Programımı çıkar</button></section>`
    : `<section class="sbig"><button class="row between sbt" data-a="ftab" data-v="spor"><h2>Spor</h2><span class="small muted">${esc(w.name)}</span>${CHEV}</button>
      <div class="sweek">${DAYS.map((l, d) => { const x = addDaysK(ws, d), t = isTrainingDay(x); return `<div class="${x === k ? "now" : ""}"><i class="${sessionOn(x) ? "dn" : t ? "tr" : ""}"></i><span>${l}</span></div>`; }).join("")}</div>
      ${f.active ? `<button class="btn block big" data-a="open-session">Antrenmana devam et</button>` : dn ? `<p class="green" style="margin:0">Bugünkü antrenman tamam.</p>` : tr ? `<button class="btn block big" data-a="start-workout">Antrenmana başla</button>` : `<p class="muted" style="margin:0">Bugün dinlenme günü.${nx ? ` Sıradaki ${nx === addDaysK(k, 1) ? "yarın" : DAYS_LONG[wday(nx)]}.` : ""}</p>`}</section>`;
  const e = h.sleep.log[k], fr = freeEnsure(), lock = (fr.pinHash || S.freeEnc) && !UI.freeUnlocked, y = addDaysK(k, -1), miss = !lock && freeOn() && !fr.log[y] && y >= freeStart();
  const km = weekKm(f.runs, k), ds = dosesOn(h, k), nxP = S.ibadet?.on && nextPrayer(ibTimes(k), nowMinute());
  return `<h1 class="ph">Takip</h1><div class="stackh">${sport}
    ${hubRow("ftab", "Uyku", h.sleep.cur ? "Uyku sayacı çalışıyor" : targetBed() ? `Bu gece ${targetBed()} yatış hedefin` : "Yatış ve kalkış", `data-v="uyku"`, e ? `${(sleepMin(e) / 60).toFixed(1).replace(".", ",")} sa` : "")}
    ${hubRow("ftab", "Özgürlük", lock ? "Kilitli" : !freeOn() ? "Bırakmak istediğin alışkanlıklar" : miss ? "Dünün girişi eksik" : "Takip açık", `data-v="ozgurluk"`, "", miss)}
    ${hubRow("ftab", "Koşu", f.runGoal ? `Bu hafta, hedef ${f.runGoal} km` : "Bu hafta", `data-v="spor"`, `${km.toFixed(1).replace(".", ",")} km`)}
    ${h.meds.length ? hubRow("ftab", "İlaç", ds.length ? `Bugün ${ds.filter((d) => d.taken).length} / ${ds.length} alındı` : "Bugün doz yok", `data-v="ilac"`) : ""}
    ${nxP ? hubRow("go-ibadet", "İbadet", `${nxP.label} ${hhmm(nxP.min)}`) : ""}
    ${!h.meds.length || !nxP ? `<div class="smore">${!h.meds.length ? `<button data-a="ftab" data-v="ilac">İlaç hatırlatıcısı ekle</button>` : ""}${!nxP ? `<button data-a="go-ibadet">Namaz vakitlerini ekle</button>` : ""}</div>` : ""}</div>`;
}
/* --- Ben --- */
function renderMeSade() {
  const li = levelInfo(S.xp), st = streakInfo(), rw = S.rewards.filter((r) => (r.mode === "level" ? li.level >= r.level : S.gold >= r.cost) && (!(r.claims || []).length || r.repeat)).length;
  return `<div class="topbar"><h1 class="grow">${esc(S.profile.name || "Ben")}</h1><button class="btn sm ghost" data-a="settings">Ayarlar</button></div>
  <div class="card room-card">${roomHtml({ editable: true })}<div class="room-info"><div class="row between"><b>Level ${li.level}, ${titleOf(li.level)}</b><span class="small muted">${li.into} / ${li.need} XP</span></div>${xpBlocks(li.pct)}
    <div class="sthree"><div><b>${st.total}</b><span>gün seri</span></div><div><b>${S.gold}</b><span>altın</span></div><div><b>${S.me?.penalty ? S.stats.tasksDone : S.shields}</b><span>${S.me?.penalty ? "biten iş" : "kalkan"}</span></div></div></div></div>
  <div class="sgroup mt">
    ${S.me?.done ? hubRow("card-open", "Karakter kartım", CLASSES[S.me.cls].name) : hubRow("persona-open", "Karakter testi", "Uygulama kendini sana göre ayarlasın")}
    ${hubRow("go-rewards", "Ödüller", rw ? `${rw} ödül alabilirsin` : "Kendine söz ver")}
    ${hubRow("room-open", "Odam", `${unlockedItems(S, li.level).length} / ${ITEMS.length} eşya açık`)}
    ${hubRow("go-mestats", "İstatistik ve rozetler", `${Object.keys(S.badges).length} / ${BADGES.length} rozet`)}
  </div>
  <div class="sgroup mt">
    ${hubRow("go-report", "Haftalık rapor", "Haftan nasıl geçti?")}
    ${hubRow("go-wallet", "Cüzdan", "Gelir, gider, borç")}
    ${hubRow("go-garage", "Garaj", S.garage?.vehicles.length && alerts(S.garage, dkey()).length ? `${alerts(S.garage, dkey()).length} uyarı var` : "Bakım, sigorta, muayene", "", "", !!(S.garage?.vehicles.length && alerts(S.garage, dkey()).length))}
  </div>
  <div class="sgroup mt">
    ${hubRow("go-medata", "Bildirim, bulut ve yedek", cloud.user ? (cloud.error ? "Senkron hatası var" : "Bulut kaydı açık") : "Bulut kaydı kapalı", "", "", !!cloud.error)}
    ${hubRow("tour-start", "Kullanım kılavuzu", "1 dakikalık tur")}
    ${hubRow("whats-new", "Yenilikler", `Sürüm ${APP_VERSION}`)}
  </div>`;
}
const TOUR_SADE = [
  { tab: "today", title: "Bir Ben'e hoş geldin", text: "Burası gününü oyun gibi yönettiğin yer. 1 dakikada her şeyin yerini göstereyim." },
  { tab: "today", sel: ".step", title: "Sadece şimdiki iş", text: "Uygulama neyle başlayacağını senin için seçer. Bitince Bitirdim'e dokun, sıradaki gelir. Uygun değilse Sonra yap." },
  { tab: "today", list: true, sel: ".slist", title: "Tüm liste", text: "Bütün günü bir arada görmek ya da topluca işaretlemek istersen buradan. Bir işin adına dokununca bütün seçenekleri açılır." },
  { tab: "today", sel: "#tabbar .plus", title: "Hızlı ekle", text: "Ortadaki artı ile iş, hedef ya da harcama eklersin. Düz yazı yazarsan uygulama ayıklar." },
  { tab: "tasks", planTab: "ana", sel: ".swk", title: "Plan", text: "Haftanın günlerine dokun, ne olduğunu gör ve ekle. Okul, projeler ve hedefler hemen altta." },
  { tab: "fit", fitTab: "ana", sel: ".sbig", title: "Takip", text: "Spor, uyku, koşu ve bırakmak istediğin alışkanlıklar burada." },
  { tab: "me", sel: ".room-card", title: "Ben", text: "Karakterin, odan, ödüllerin, raporun ve ayarların burada. Level atladıkça odan dolar." },
  { tab: "today", final: true, title: "Başlamak için 3 şey", text: "" },
];
const tourSteps = () => (sade() ? TOUR_SADE : TOUR);
// Çizimden sonra: çubuk kayarak dolsun, tiklenen satır zıplasın, XP uçsun
function afterSade() {
  const w = document.querySelector(".sbar2 i[data-w]");
  if (w) { const to = +w.dataset.w; UI.lastPct = to; requestAnimationFrame(() => requestAnimationFrame(() => (w.style.width = to + "%"))); }
  const fx = UI.fx; UI.fx = null;
  if (fx?.row && !calm()) { const r = document.querySelector(`[data-row="${CSS.escape(fx.row)}"]`); if (r) { r.classList.add("pop"); floatXp(r, fx.xp); } }
}
function floatXp(host, xp) { if (!xp || !host) return; const s = document.createElement("span"); s.className = "xpfly"; s.textContent = `+${xp} XP`; s.setAttribute("aria-hidden", "true"); host.appendChild(s); setTimeout(() => s.remove(), 1000); }

/* ---------- Görevler ---------- */
function renderTasks() {
  if (sade()) {
    UI.planTab ||= "ana";
    const P = { hafta: ["Takvim", planWeek], okul: ["Okul", planSchool], proje: ["Projeler", planProjects], hedef: ["Hedefler", planGoals], gorev: ["Bütün işler", planTasks] }[UI.planTab];
    return P ? subBar(P[0], "ptab") + P[1]() : planHome();
  }
  if (UI.planTab === "ana") UI.planTab = "hafta";
  UI.planTab ||= "hafta";
  const tabs = [["hafta", "Hafta"], ["gorev", "Görev"], ["hedef", "Hedef"], ["okul", "Okul"], ["proje", "Proje"]];
  return `<div class="topbar"><h1>Plan</h1><button class="icon-btn" data-a="add-task" aria-label="Görev ekle">＋</button></div>
    <div class="seg tabs">${tabs.map(([k, l]) => `<button data-a="ptab" data-v="${k}" class="${UI.planTab === k ? "on" : ""}">${l}</button>`).join("")}</div>
    ${UI.planTab === "hafta" ? planWeek() : UI.planTab === "okul" ? planSchool() : UI.planTab === "proje" ? planProjects() : UI.planTab === "hedef" ? planGoals() : planTasks()}`;
}
function planTasks() {
  const active = S.tasks.filter((t) => !t.deletedAt);
  const group = (type, title) => {
    const list = active.filter((t) => t.type === type && !(type === "once" && t.doneAt));
    if (!list.length) return "";
    return `<div class="section-title"><h2>${title}</h2><span class="small muted">${list.length}</span></div>` +
      list.map((t) => `<div class="quest" data-a="edit-task" data-id="${t.id}">
        <div class="bar" style="background:${CATS[t.cat]?.color}"></div>
        <div class="ic">${t.icon}</div>
        <div class="grow"><div class="t">${esc(t.title)}</div><div class="meta"><span class="diff d${t.diff}">${DIFFS[t.diff].label}</span><span>${CATS[t.cat].label}</span><span>${schedText(t)}</span>${t.due ? `<span>⏳ ${fmtShort(t.due)}</span>` : ""}</div></div>
        ${type === "once" ? `<button class="qmenu" data-a="task-did" data-id="${t.id}" aria-label="Yaptım" title="Yaptım" style="color:var(--ok);font-size:20px">✓</button>` : ""}<button class="qmenu" data-a="task-menu" data-id="${t.id}" aria-label="Seçenekler">⋯</button></div>`).join("");
  };
  const doneOnce = active.filter((t) => t.type === "once" && t.doneAt).length;
  return `${active.length ? group("daily", "Her gün") + group("weekly", "Belirli günler") + group("range", "Sınav hazırlığı") + group("once", "Tek seferlik") : `<div class="card empty mt"><div class="e">🗡️</div>Henüz görev yok.</div>`}
    ${doneOnce ? `<p class="small muted center mt2">${doneOnce} tek seferlik görev tamamlandı ✓</p>` : ""}
    <div class="section-title"><h2>Sorumluluklar</h2><button class="btn sm ghost" data-a="chore-new">＋ Ekle</button></div>
    ${S.chores.length ? S.chores.map((c) => choreRow(c)).join("") : `<div class="card small muted">Çamaşır, temizlik, fatura gibi tekrar eden işler burada ihtiyaç barı olarak durur.</div>`}
    `;
}
const schedText = (t) => t.type === "daily" ? "Her gün" : t.type === "weekly" ? (t.days || []).sort().map((d) => DAYS[d]).join(", ") : t.type === "range" ? `${fmtShort(t.from)} – ${fmtShort(t.to)}` : fmtDate(t.date).split(" ").slice(0, 2).join(" ");

function taskForm() {
  const isEdit = !!F.id;
  return `<div class="row between"><h2>${isEdit ? "Görevi düzenle" : "Yeni görev"}</h2><button class="icon-btn" data-a="close-sheet" aria-label="Kapat">✕</button></div>
  <label class="f"><span>Görev</span>${inp("title", "text", "Örn: 30 dk İngilizce")}</label>
  <label class="f"><span>İkon</span>${iconGrid("icon", ICONS, F.icon)}</label>
  <label class="f"><span>Kategori</span><div class="seg grid4">${Object.entries(CATS).map(([k, c]) => `<button data-a="seg" data-k="cat" data-v="${k}" class="${F.cat === k ? "on" : ""}">${c.icon} ${c.label}</button>`).join("")}</div></label>
  ${activeGoals().length ? `<label class="f"><span>Bir hedefine hizmet ediyor mu? (×1.25 XP)</span>${seg("goal", [["", "Hayır"], ...activeGoals().map((g) => [g.id, g.title.length > 30 ? g.title.slice(0, 29) + "…" : g.title])], F.goal || "")}</label>` : ""}
  <label class="f"><span>Zorluk</span>${seg("diff", Object.entries(DIFFS).map(([k, d]) => [k, `${d.label} · ${d.xp}`]), F.diff)}</label>
  <label class="f"><span>Ne kadar sürer? (planlayıcı için)</span>${seg("min", [["", "Zorluğa göre"], ["15", "15 dk"], ["30", "30 dk"], ["60", "1 sa"], ["90", "1,5 sa"], ["120", "2 sa"], ["180", "3 sa"]], F.min ? String(F.min) : "")}</label>
  <label class="f"><span>Önemli mi?</span>${seg("imp", [["", "Normal"], ["1", "⭐ Önemli"]], F.imp ? "1" : "")}</label>
  ${F.type === "range" ? `<div class="note mt">Sınav hazırlık görevi: ${fmtShort(F.from)} – ${fmtShort(F.to)} arası her gün. Tarihleri sınavdan değiştirebilirsin.</div>` : `<label class="f"><span>Tekrar</span>${seg("type", [["once", "Tek sefer"], ["daily", "Her gün"], ["weekly", "Belirli günler"]], F.type)}</label>`}
  ${F.type === "weekly" ? `<label class="f"><span>Günler</span>${daysSeg("days", F.days)}</label>` : ""}
  ${F.type === "once" ? `<div class="row"><label class="f grow"><span>Hangi gün yapacaksın?</span>${inp("date", "date")}</label><label class="f grow"><span>Son tarih (isteğe bağlı)</span>${inp("due", "date")}</label></div>` : ""}
  <label class="f"><span>Saat (isteğe bağlı)</span>${inp("time", "time")}</label>
  <button class="btn block mt2" data-a="save-task">${isEdit ? "Kaydet" : "Görevi ekle"}</button>
  ${isEdit ? `<button class="btn danger block mt" data-a="del-task">Görevi sil</button>` : ""}`;
}

/* ---------- Spor ---------- */
/* ---------- Uyku & Sağlık ---------- */
function healthEnsure() {
  if (!S.health) S.health = freshHealth();
  return S.health;
}
const sleepGoal = () => +(S.health?.sleep.goal || S.me?.sleepGoal || 8);
const targetBed = () => S.health?.sleep.bed || S.me?.bed || "";
const targetWake = () => S.health?.sleep.wake || S.me?.wake || "08:00";
const Q_LABEL = { iyi: "😊 Dinç", orta: "😐 İdare", kotu: "😵 Yorgun" };

function sleepCard() {
  const h = healthEnsure(), hr = new Date().getHours(), k = dkey();
  if (h.sleep.cur) {
    return `<div class="card mt cyan-glow"><div class="row between"><div class="grow"><div class="label" style="color:var(--info)">Uyku · ${hm(new Date(h.sleep.cur))}'dan beri</div>
      <div class="px-font" style="font-size:28px;font-weight:700;font-variant-numeric:tabular-nums" data-sinceh="${h.sleep.cur}">${hms(Date.now() - h.sleep.cur)}</div></div>
      <button class="btn sm gold" data-a="sleep-wake">Uyandım ☀️</button></div>
      <button class="btn ghost sm mt" data-a="sleep-cancel" style="width:100%">Yanlış bastım, iptal</button></div>`;
  }
  const tb = targetBed();
  const evening = hr >= 21 || hr < 4;
  if (evening) {
    const opts = wakeTimesFrom(Date.now()).slice(0, 3);
    return `<div class="card mt"><div class="row between"><div class="grow"><div class="label">Uyku${tb ? ` · hedef yatış ${tb}` : ""}</div>
      <b class="px-font" style="font-size:16px">Yatmaya hazır mısın?</b>
      <div class="tiny muted">Şimdi yatarsan dinç kalkış: ${opts.map((o) => `<b>${o.at}</b>`).join(" · ")}</div></div>
      <button class="btn sm" data-a="sleep-start">Yatıyorum 🌙</button></div></div>`;
  }
  if (hr >= 4 && hr < 14 && !h.sleep.log[k]) {
    return `<div class="card mt"><div class="row between"><div class="grow"><div class="label">Uyku</div><b class="px-font" style="font-size:16px">Dün gece kaç saat uyudun?</b>
      <div class="tiny muted">Butona basmayı unuttuysan saatleri elle gir · +XP</div></div>
      <button class="btn sm ghost" data-a="sleep-manual">Gir</button></div></div>`;
  }
  return "";
}
function medsCard() {
  const h = healthEnsure();
  if (!h.meds.length) return "";
  const k = dkey(), now = new Date().getHours() * 60 + new Date().getMinutes();
  const list = dosesOn(h, k);
  if (!list.length) return "";
  const show = list.filter((d) => !d.taken && toMin(d.time) <= now + 60);
  const done = list.filter((d) => d.taken).length;
  if (!show.length) return done === list.length
    ? `<div class="quest done mt"><div class="ic">💊</div><div class="grow"><div class="t">İlaçlar tamam</div><div class="meta"><span>${done}/${list.length} doz</span></div></div><div class="check">✓</div></div>` : "";
  return `<div class="section-title"><h2>İlaç</h2><span class="small muted">${done}/${list.length}</span></div>` + show.map((d) => doseRow(d, k, now)).join("");
}
function doseRow(d, k, now = 1e9) {
  const late = !d.taken && k === dkey() && now - toMin(d.time) > 60;
  return `<div class="quest ${d.taken ? "done" : ""}" data-a="med-take" data-k="${k}" data-id="${d.key}">
    <div class="bar" style="background:var(--info)"></div><div class="ic">💊</div>
    <div class="grow"><div class="t">${esc(d.med.name)}${d.med.dose ? ` <span class="muted small">· ${esc(d.med.dose)}</span>` : ""}</div>
    <div class="meta"><span>⏰ ${d.time}</span>${d.med.note ? `<span>${esc(d.med.note)}</span>` : ""}${late ? `<span class="red">Gecikti</span>` : ""}${d.taken ? `<span>${hm(new Date(d.taken))}'de alındı</span>` : `<span class="xp-tag">+5 XP</span>`}</div></div>
    <div class="check">${d.taken ? "✓" : ""}</div></div>`;
}

function renderSleep() {
  const h = healthEnsure(), k = dkey(), g = sleepGoal(), tb = targetBed(), tw = targetWake();
  UI.calc ||= "kalk";
  UI.calcWake ||= tw;
  const st = sleepStats(h, k, g, tb);
  const bars = [];
  for (let i = 6; i >= 0; i--) {
    const dk = addDaysK(k, -i), e = h.sleep.log[dk], m = e ? sleepMin(e) : 0;
    const pct = Math.min(100, Math.round((m / (10 * 60)) * 100));
    bars.push(`<div class="sbar"><div class="tiny muted">${m ? (m / 60).toFixed(1) : "–"}</div><div class="col"><div style="height:${pct}%;background:${m >= g * 60 - 30 ? "var(--ok)" : m ? "var(--warn)" : "transparent"}"></div><i style="bottom:${(g / 10) * 100}%"></i></div><div class="tiny muted">${DAYS[(parseKey(dk).getDay() + 6) % 7]}</div></div>`);
  }
  const recent = Object.keys(h.sleep.log).sort().reverse().slice(0, 7);
  return `
  ${sleepCard() || `<div class="card mt"><div class="row between"><div class="grow"><b>🌙 Uyku</b><div class="tiny muted">Yatarken "Yatıyorum", kalkınca "Uyandım" — ya da Kestirme ile otomatik.</div></div><button class="btn sm" data-a="sleep-start">Yatıyorum</button></div></div>`}
  <div class="card mt"><div class="row between"><div class="label">Son 7 gece</div><span class="tiny muted">çizgi = ${g} sa hedef</span></div>
    <div class="sbars">${bars.join("")}</div>
    ${st ? `<div class="chips mt"><span class="chip">Ort. <b>${durText(st.avg)}</b></span><span class="chip">Ort. yatış <b>${st.avgBed}</b></span><span class="chip">Hedef <b>${st.hit}/${st.count}</b></span>${st.debt >= 60 ? `<span class="chip">Uyku borcu <b>${durText(st.debt)}</b></span>` : ""}</div>
      ${st.count >= 3 && st.spread > 60 ? `<p class="tiny muted" style="margin:8px 0 0">Yatış saatin gece gece ~${Math.round(st.spread / 6) * 6 || st.spread} dk oynuyor. Süreden önce düzenli saat, sabah dinçliğini daha çok etkiler.</p>` : ""}` : `<p class="small muted" style="margin:8px 0 0">İlk geceni kaydettiğinde burada grafiğin çıkar.</p>`}
  </div>

  <div class="section-title"><h2>Hesaplayıcı</h2><span class="tiny muted">90 dk döngü · ${FALL} dk dalma</span></div>
  <div class="card">
    <div class="seg"><button data-a="calcmode" data-v="kalk" class="${UI.calc === "kalk" ? "on" : ""}">Şu saatte kalkacağım</button><button data-a="calcmode" data-v="yat" class="${UI.calc === "yat" ? "on" : ""}">Şimdi yatarsam</button></div>
    ${UI.calc === "kalk" ? `<label class="f"><span>Kalkış saati</span><input type="time" data-calc="1" value="${esc(UI.calcWake)}"></label><div id="calc-out">${calcOut()}</div>`
      : `<div class="mt">${wakeTimesFrom(Date.now()).map((o) => `<div class="row between calcrow"><span class="px-font" style="font-size:22px">${o.at}</span><span class="small muted">${o.cycles} döngü · ${o.hours} sa</span></div>`).join("")}</div>
         <p class="tiny muted" style="margin:8px 0 0">Döngü sonunda uyanmak, döngü ortasında uyanmaktan çok daha az sersemletir.</p>`}
  </div>

  ${recent.length ? `<div class="section-title"><h2>Kayıtlar</h2></div>${recent.map((dk) => { const e = h.sleep.log[dk]; return `<div class="quest" data-a="sleep-edit" data-k="${dk}"><div class="ic">${e.src === "kestirme" ? "📲" : e.src === "manuel" ? "✍️" : "🌙"}</div>
    <div class="grow"><div class="t">${fmtDate(dk).split(" ").slice(0, 2).join(" ")} · ${durText(sleepMin(e))}</div><div class="meta"><span>${hm(new Date(e.bed))} → ${hm(new Date(e.wake))}</span>${e.q ? `<span>${Q_LABEL[e.q]}</span>` : ""}${h.sleep.xpGiven[dk] ? `<span class="xp-tag">+${h.sleep.xpGiven[dk]} XP</span>` : ""}</div></div><span class="muted">›</span></div>`; }).join("")}` : ""}

  <div class="section-title"><h2>Ayarlar</h2></div>
  <div class="card"><div class="small">Hedef: <b>${g} saat</b> · yatış <b>${tb || "—"}</b> · kalkış <b>${tw}</b> · hatırlatma <b>${h.sleep.remind ? "açık" : "kapalı"}</b></div>
    <div class="row mt"><button class="btn ghost sm grow" data-a="sleep-settings">⚙️ Hedefler</button><button class="btn ghost sm grow" data-a="sleep-shortcut">📲 Otomatik kayıt</button></div></div>
  <div style="height:8px"></div>`;
}
function calcOut() {
  const g = sleepGoal(), best = cyclesForGoal(g);
  return bedTimesFor(UI.calcWake || targetWake()).map((o) => `<div class="row between calcrow ${o.cycles === best ? "best" : ""}"><span class="px-font" style="font-size:22px">${o.at}</span><span class="small muted">${o.cycles} döngü · ${o.hours} sa${o.cycles === best ? " · senin hedefin" : ""}</span></div>`).join("")
    + `<p class="tiny muted" style="margin:8px 0 0">Bu saatlerde <b>uykuya dalmış</b> olmak için ~${FALL} dk önce yatakta ol.</p>`;
}
function sleepResult() {
  const h = S.health, e = h.sleep.log[F.k], r = sleepXp(e, sleepGoal(), targetBed());
  return `<div class="row between"><h2>☀️ Günaydın</h2><button class="icon-btn" data-a="close-sheet">✕</button></div>
  <div class="center mt2"><div class="label">Uyku süren</div><div class="px-font" style="font-size:34px;font-weight:700">${durText(r.dur)}</div>
  <div class="small muted">${hm(new Date(e.bed))} → ${hm(new Date(e.wake))}</div>
  <div class="chips" style="justify-content:center;margin-top:10px">${r.tags.map((t) => `<span class="chip">${t}</span>`).join("")}</div></div>
  <label class="f mt2"><span>Nasıl uyandın?</span>${seg("q", Object.entries(Q_LABEL), F.q || "")}</label>
  <button class="btn block mt2" data-a="sleep-q-save">Tamam</button><div style="height:12px"></div>`;
}
function sleepManualForm() {
  return `<div class="row between"><h2>${F.edit ? "Uyku kaydı" : "Dün gece"}</h2><button class="icon-btn" data-a="close-sheet">✕</button></div>
  <p class="small muted">${fmtDate(F.k)} sabahı biten uyku.</p>
  <div class="row"><label class="f grow"><span>Yattım</span>${inp("bedT", "time")}</label><label class="f grow"><span>Kalktım</span>${inp("wakeT", "time")}</label></div>
  <label class="f"><span>Nasıl uyandın?</span>${seg("q", Object.entries(Q_LABEL), F.q || "")}</label>
  <button class="btn block mt2" data-a="sleep-manual-save">Kaydet</button>
  ${F.edit ? `<button class="btn danger block mt" data-a="sleep-del">Kaydı sil</button>` : ""}<div style="height:12px"></div>`;
}
function sleepSettingsForm() {
  return `<div class="row between"><h2>🌙 Uyku hedefleri</h2><button class="icon-btn" data-a="close-sheet">✕</button></div>
  <label class="f"><span>Hedef uyku süresi</span>${seg("goal", [["6", "6 sa"], ["7", "7 sa"], ["7.5", "7,5"], ["8", "8 sa"], ["9", "9 sa"]], F.goal)}</label>
  <div class="row"><label class="f grow"><span>Hedef yatış</span>${inp("bed", "time")}</label><label class="f grow"><span>Hedef kalkış</span>${inp("wake", "time")}</label></div>
  <div class="note">Kalkışa göre önerilen yatış (dinç uyanmak için): ${bedTimesFor(F.wake || "08:00").map((o) => `<b>${o.at}</b> (${o.hours} sa)`).join(" · ")}</div>
  <label class="f mt"><span>Yatma hatırlatması (30 dk önce bildirim)</span>${seg("remind", [["1", "Açık"], ["0", "Kapalı"]], F.remind)}</label>
  <p class="tiny muted">Zamanında yatarsan (±30 dk) +10 XP, hedef süreyi doldurursan +15 XP.</p>
  <button class="btn block mt2" data-a="sleep-settings-save">Kaydet</button><div style="height:12px"></div>`;
}
function sleepShortcutForm() {
  if (!S.notify.hookToken) { S.notify.hookToken = newToken(); save(); }
  const u = (e) => `${FN}?a=hook&t=${S.notify.hookToken}&e=${e}`;
  return `<div class="row between"><h2>📲 Otomatik uyku kaydı</h2><button class="icon-btn" data-a="close-sheet">✕</button></div>
  <p class="small muted">Butonlara basmayı unutursan diye: iPhone uyku odağını açtığında "yattı", alarmı kapattığında "uyandı" diye uygulamaya haber versin. Uygulamayı açtığında kayıt kendiliğinden düşer.</p>
  ${cloud.user ? "" : `<div class="note" style="border-color:var(--warn)">Bunun için önce Ben sekmesinden buluta giriş yapmalısın.</div>`}
  <ol class="small" style="padding-left:18px;line-height:1.6">
    <li><b>Kestirmeler</b> → <b>Otomasyon</b> → <b>＋</b> → <b>Odak</b> → <b>Uyku</b> → <b>Açıldığında</b> → <b>Hemen Çalıştır</b></li>
    <li><b>Yeni Boş Otomasyon</b> → <b>"URL'nin İçeriğini Al"</b> → aşağıdaki <b>YATTIM</b> linki</li>
    <li>Yeni otomasyon → <b>Alarm</b> → <b>Durdurulduğunda</b> → sabah alarmını seç → <b>Hemen Çalıştır</b> → <b>UYANDIM</b> linki<br><span class="tiny muted">Alarm kurmuyorsan: Odak → Uyku → <b>Kapandığında</b> da olur.</span></li>
  </ol>
  <label class="f"><span>YATTIM linki</span><div class="row"><input type="text" readonly value="${esc(u("sleep"))}"><button class="btn sm cyan" data-a="copy" data-v="${esc(u("sleep"))}">Kopyala</button></div></label>
  <label class="f"><span>UYANDIM linki</span><div class="row"><input type="text" readonly value="${esc(u("wake"))}"><button class="btn sm cyan" data-a="copy" data-v="${esc(u("wake"))}">Kopyala</button></div></label>
  <p class="tiny muted">1 saatten kısa ya da 16 saatten uzun kayıtlar yok sayılır. Linkler Instagram linkleriyle aynı gizli anahtarı kullanır.</p>${hookDiag()}<div style="height:12px"></div>`;
}

function renderMeds() {
  const h = healthEnsure(), k = dkey();
  const list = dosesOn(h, k), ad = medAdherence(h, k);
  const now = new Date().getHours() * 60 + new Date().getMinutes();
  return `
  ${h.meds.length ? `${list.length ? `<div class="section-title"><h2>Bugün</h2><span class="small muted">${list.filter((d) => d.taken).length}/${list.length}</span></div>${list.map((d) => doseRow(d, k, now)).join("")}` : `<div class="card mt small muted">Bugün planlı doz yok.</div>`}
    ${ad ? `<div class="card mt"><div class="row between"><span class="label">Son 7 gün düzen</span><b class="${ad.pct >= 90 ? "green" : ad.pct < 70 ? "red" : ""}">%${ad.pct}</b></div><div class="progress-mini mt"><div style="width:${ad.pct}%"></div></div><div class="tiny muted" style="margin-top:6px">${ad.took}/${ad.plan} doz alındı</div></div>` : ""}
    <div class="section-title"><h2>İlaçlarım</h2><button class="btn sm ghost" data-a="med-new">＋ Ekle</button></div>
    ${h.meds.map((m) => `<div class="quest ${m.paused ? "done" : ""}" data-a="med-edit" data-id="${m.id}"><div class="ic">💊</div><div class="grow"><div class="t">${esc(m.name)}${m.dose ? ` <span class="muted small">· ${esc(m.dose)}</span>` : ""}</div>
      <div class="meta"><span>⏰ ${(m.times || []).join(", ")}</span><span>${m.days?.length && m.days.length < 7 ? m.days.map((d) => DAYS[d]).join(" ") : "Her gün"}</span>${m.end ? `<span>${fmtShort(m.end)}'e kadar</span>` : ""}${m.paused ? `<span>Durduruldu</span>` : ""}</div></div><span class="muted">›</span></div>`).join("")}`
  : `<div class="card glow center mt" style="padding:24px 18px"><div style="font-size:34px">💊</div><b class="px-font" style="font-size:17px">İlaç hatırlatıcı</b>
      <p class="small muted" style="margin:6px 0 12px">Saatinde bildirim gelir, "Aldım" dersin. Almadıysan 1 saat sonra bir kez daha hatırlatır.</p><button class="btn" data-a="med-new">＋ İlaç ekle</button></div>`}
  <p class="tiny muted center mt2">Bu bir hatırlatıcıdır; doz ve kullanım için doktorunun ya da eczacının söylediği geçerlidir.</p><div style="height:8px"></div>`;
}
function medForm() {
  return `<div class="row between"><h2>${F.id ? "İlacı düzenle" : "Yeni ilaç"}</h2><button class="icon-btn" data-a="close-sheet">✕</button></div>
  <label class="f"><span>İlaç adı</span>${inp("name", "text", "Örn: D vitamini")}</label>
  <label class="f"><span>Doz (isteğe bağlı)</span>${inp("dose", "text", "Örn: 1 tablet")}</label>
  <label class="f"><span>Kaç kez?</span>${seg("n", [["1", "1×"], ["2", "2×"], ["3", "3×"], ["4", "4×"]], F.n)}</label>
  <div class="row">${Array.from({ length: +F.n }, (_, i) => `<label class="f grow"><span>${i + 1}. saat</span>${inp("t" + i, "time")}</label>`).join("")}</div>
  <label class="f"><span>Günler (boş = her gün)</span>${daysSeg("days", F.days)}</label>
  <div class="row"><label class="f grow"><span>Başlangıç</span>${inp("start", "date")}</label><label class="f grow"><span>Bitiş (isteğe bağlı)</span>${inp("end", "date")}</label></div>
  <label class="f"><span>Not</span>${seg("note", [["", "Yok"], ["Aç karnına", "Aç karnına"], ["Tok karnına", "Tok karnına"], ["Yemekle", "Yemekle"]], F.note || "")}</label>
  <button class="btn block mt2" data-a="med-save">${F.id ? "Kaydet" : "Ekle"}</button>
  ${F.id ? `<button class="btn ghost block mt" data-a="med-pause">${F.paused ? "Devam ettir" : "Durdur (kayıtlar kalır)"}</button><button class="btn danger block mt" data-a="med-del">Sil</button>` : ""}<div style="height:12px"></div>`;
}
function sleepFinish(k, src) {
  const h = S.health, e = h.sleep.log[k], r = sleepXp(e, sleepGoal(), targetBed());
  const prev = h.sleep.xpGiven[k] || 0, delta = r.xp - prev;
  h.sleep.xpGiven[k] = r.xp;
  addStat("beden", delta);
  if (delta > 0) grant(delta, Math.round(delta / 3), "Uyku"); else { S.xp = Math.max(0, S.xp + delta); save(); }
  return r;
}
let inboxBusy = false;
async function pullInbox() {
  if (inboxBusy || !cloud.user || !S.notify.hookToken) return;
  inboxBusy = true;
  try {
    const r = await fn("inbox", {});
    const all = (r?.events || []).map((e) => ({ kind: e.kind, at: Date.parse(e.at) }));
    if (!all.length) return;
    // NRC koşuları: günün son toplamı geçerli
    S.inboxLog = [...all.map((e) => ({ k: e.kind, at: e.at })), ...(S.inboxLog || [])].slice(0, 20);
    const ig = all.filter((e) => e.kind.startsWith("ig:")).sort((a, b) => a.at - b.at);
    if (ig.length) {
      S.igLog ||= { open: null, min: {} };
      for (const e of ig) {
        if (e.kind === "ig:open") S.igLog.open = e.at;
        else if (S.igLog.open && e.at > S.igLog.open) {
          // oturumu günlere böl, kapanış kaçtıysa en fazla 3 saat say
          let a = S.igLog.open; const b = Math.min(e.at, a + 3 * 3600000);
          while (a < b) { const d = new Date(a); const k = dkey(d); const end = Math.min(b, new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime()); S.igLog.min[k] = Math.round((S.igLog.min[k] || 0) + (end - a) / 60000); a = end; }
          S.igLog.open = null;
        }
      }
      save();
    }
    const runs = all.filter((e) => e.kind.startsWith("run:"));
    const evs = all.filter((e) => !e.kind.startsWith("run:") && !e.kind.startsWith("ig:"));
    const perDay = {};
    for (const e of runs) perDay[dkey(new Date(e.at))] = parseFloat(e.kind.slice(4));
    for (const [d, km0] of Object.entries(perDay)) {
      const km = Math.round(km0 * 100) / 100;
      if (!(km >= 0.2)) continue;
      let rr = S.fitness.runs.find((x) => x.src === "nrc" && x.date === d), prev = 0;
      if (rr) { if (rr.km === km) continue; prev = rr.xp || 0; rr.km = km; } else { rr = { id: uid(), date: d, km, min: 0, src: "nrc" }; S.fitness.runs.push(rr); }
      runCommit(rr, prev); toast(`📲 NRC koşusu: ${km.toFixed(2)} km`);
    }
    if (!evs.length) { if (!sheetFn) render(); return; }
    healthEnsure();
    const { changed, done } = applyEvents(S.health, evs);
    if (done) { sleepFinish(done, "kestirme"); toast(`📲 Uyku kaydedildi: ${durText(sleepMin(S.health.sleep.log[done]))}`); }
    else if (changed) save();
    if (changed && !sheetFn) render();
  } catch { /* sunucu fonksiyonu eski olabilir */ } finally { inboxBusy = false; }
}

/* ---------- Projeler ---------- */
function projEnsure() {
  if (!S.projects) S.projects = freshProjects();
  const P = S.projects;
  if (!P.wishSeeded && S.me?.wants?.length) { P.wishes.push(...S.me.wants.map((w) => ({ id: uid(), title: w.title, done: 0 }))); P.wishSeeded = true; }
  return P;
}
const projById = (id) => S.projects?.list.find((p) => p.id === id);
function projCard(p) {
  const k = dkey(), wm = weekMin(p, k), pr = progress(p), ds = daysSinceWork(p, k);
  const T = PTYPES[p.type];
  const cnt = stageCounts(p);
  return `<button class="card proj mt" data-a="proj-open" data-id="${p.id}" style="width:100%;text-align:left;color:var(--ink)">
    <div class="row"><div class="ic">${p.icon}</div><div class="grow"><b class="px-font" style="font-size:16px">${esc(p.name)}</b>
      <div class="tiny muted">${T.label}${p.deadline ? ` · son tarih ${fmtShort(p.deadline)}` : ""}${p.status !== "aktif" ? ` · ${PSTATUS[p.status]}` : ""}</div></div>
      ${p.items.length ? `<b class="px-font" style="font-size:18px;color:var(--acc)">%${pr}</b>` : ""}</div>
    ${p.items.length ? `<div class="progress-mini mt"><div style="width:${pr}%"></div></div>
      <div class="chips" style="margin-top:8px">${T.stages.map((s, i) => (cnt[i] ? `<span class="chip">${s} <b>${cnt[i]}</b></span>` : "")).join("")}</div>` : `<div class="tiny muted mt">Henüz ${T.items.toLowerCase()} yok. Açıp ekle.</div>`}
    ${p.status === "aktif" ? `<div class="row between tiny" style="margin-top:8px"><span class="muted">Bu hafta <b style="color:var(--ink)">${hText(wm)}</b>${p.weeklyMin ? ` / ${hText(p.weeklyMin)}` : ""}</span>
      ${ds === null ? `<span class="muted">Henüz çalışma kaydı yok</span>` : ds >= 7 ? `<span style="color:var(--warn)">${ds} gündür dokunmadın</span>` : `<span class="muted">${ds === 0 ? "Bugün çalıştın" : ds + " gün önce"}</span>`}</div>
      ${p.weeklyMin ? `<div class="daybar" style="margin-top:6px"><div class="on" style="flex:${Math.min(wm, p.weeklyMin)}"></div><div style="flex:${Math.max(0, p.weeklyMin - wm)}"></div></div>` : ""}` : ""}
  </button>`;
}
function planProjects() {
  const P = projEnsure();
  const act = P.list.filter((p) => p.status === "aktif"), rest = P.list.filter((p) => p.status !== "aktif");
  const preset = !P.list.length && !P.presetDone && /r[ıi]dvan/i.test(S.profile.name || "");
  const wishes = P.wishes.filter((w) => !w.done), doneW = P.wishes.filter((w) => w.done);
  return `
  ${preset ? `<div class="card mt accent"><div class="label" style="color:var(--acc)">Hızlı başlangıç</div><b class="px-font" style="font-size:16px">Projelerini ekleyeyim mi?</b>
    <p class="small muted" style="margin:6px 0 10px">Çiğdem EP (2 parça bitti, 1 kayıtta, 1 beat aşamasında, 1 kararsız), KOBİ ve Sınav takip uygulaması. Parça adlarını sonra değiştirirsin.</p>
    <div class="row"><button class="btn sm grow" data-a="proj-preset">Ekle</button><button class="btn sm ghost grow" data-a="proj-preset-no">Boş başla</button></div></div>` : ""}
  <div class="section-title"><h2>Projeler</h2><button class="btn sm ghost" data-a="proj-new">＋ Proje</button></div>
  ${act.length ? act.map(projCard).join("") : preset ? "" : `<div class="card empty"><div class="e">🚀</div>Müzik, yazılım, topluluk ya da başka bir iş: istediğin projeyi ekle.<br><button class="btn sm mt" data-a="proj-new">＋ Proje ekle</button></div>`}
  ${rest.length ? `<details class="mt2"><summary class="small muted" style="font-weight:700">Beklemede / tamamlanan (${rest.length})</summary>${rest.map(projCard).join("")}</details>` : ""}
  <div class="section-title"><h2>Yapmak istediklerim</h2><button class="btn sm ghost" data-a="wish-new">＋ Ekle</button></div>
  ${wishes.length ? wishes.map((w) => `<div class="quest" data-a="wish-done" data-id="${w.id}"><div class="ic">✨</div><div class="grow"><div class="t">${esc(w.title)}</div><div class="meta"><span class="xp-tag">Yapınca +20 XP</span></div></div>
    <button class="btn sm ghost" data-a="wish-del" data-id="${w.id}" aria-label="Sil" style="padding:4px 10px">✕</button><div class="check"></div></div>`).join("")
    : `<div class="card small muted">Ahşap boyama, 2. el pazarı gibi "bir gün yapacağım" dediklerin burada durur. Yaptığında işaretle.</div>`}
  ${doneW.length ? `<p class="tiny muted mt">Yaptıkların: ${doneW.map((w) => esc(w.title)).join(", ")}</p>` : ""}
  <div style="height:8px"></div>`;
}
function projView() {
  const p = projById(F.pid); if (!p) return "";
  const T = PTYPES[p.type], k = dkey(), pr = progress(p), wm = weekMin(p, k);
  const L = lastStage(p);
  const items = [...p.items].sort((a, b) => (a.stage >= L) - (b.stage >= L) || b.stage - a.stage);
  const tasks = S.tasks.filter((t) => !t.deletedAt && t.project === p.id);
  return `<div class="row between"><div class="row" style="gap:10px"><div style="font-size:30px">${p.icon}</div><div><div class="label">${T.label}</div><h2 style="margin-top:2px">${esc(p.name)}</h2></div></div>
    <div class="row" style="gap:6px"><button class="icon-btn" data-a="proj-edit" aria-label="Düzenle">✎</button><button class="icon-btn" data-a="close-sheet" aria-label="Kapat">✕</button></div></div>
  ${p.goal ? `<p class="small muted" style="margin:6px 0 0">🎯 ${esc(p.goal)}${p.deadline ? ` · ${fmtDate(p.deadline)}` : ""}</p>` : p.deadline ? `<p class="small muted">Son tarih: ${fmtDate(p.deadline)}</p>` : ""}
  <div class="card mt"><div class="row between"><span class="label">Bu hafta</span><span class="small"><b>${hText(wm)}</b>${p.weeklyMin ? ` / ${hText(p.weeklyMin)}` : ""} · toplam ${hText(totalMin(p))}</span></div>
    ${p.weeklyMin ? `<div class="progress-mini mt"><div style="width:${Math.min(100, Math.round((wm / p.weeklyMin) * 100))}%"></div></div>` : ""}
    <div class="row mt"><button class="btn sm grow" data-a="proj-log">✍️ Çalıştım</button><button class="btn sm cyan grow" data-a="proj-focus">🧠 Odak başlat</button></div></div>
  <div class="section-title"><h2>${T.items}</h2><span class="small muted">${p.items.length ? `%${pr}` : ""}</span></div>
  ${items.map((it) => {
    const done = it.stage >= L;
    return `<div class="quest ${done ? "done" : ""}" data-a="item-edit" data-id="${it.id}"><div class="bar" style="background:${done ? "var(--ok)" : "var(--acc)"}"></div>
      <div class="grow"><div class="t">${esc(it.title)}</div><div class="meta"><span class="pill">${T.stages[Math.min(it.stage, L)]}</span>${it.due ? `<span>📅 ${fmtShort(it.due)}</span>` : ""}${it.note ? `<span>${esc(it.note.slice(0, 40))}</span>` : ""}</div>
      <div class="stagebar">${T.stages.map((_, i) => `<i class="${i <= it.stage ? "on" : ""}"></i>`).join("")}</div></div>
      ${done ? `<div class="check">✓</div>` : `<button class="btn sm ghost" data-a="item-next" data-id="${it.id}" style="white-space:nowrap">${T.stages[it.stage + 1]} →</button>`}</div>`;
  }).join("")}
  <button class="btn ghost block mt" data-a="item-new">＋ ${T.item} ekle</button>
  <div class="section-title"><h2>Düzenli görevler</h2><button class="btn sm ghost" data-a="proj-task">＋ Görev</button></div>
  ${tasks.length ? tasks.map((t) => `<div class="quest" data-a="edit-task" data-id="${t.id}"><div class="ic">${t.icon}</div><div class="grow"><div class="t">${esc(t.title)}</div><div class="meta"><span>${schedText(t)}</span>${t.time ? `<span>⏰ ${t.time}</span>` : ""}</div></div><span class="muted">›</span></div>`).join("")
    : `<p class="small muted">${p.type === "topluluk" ? "Haftalık toplantı, sabit sorumluluk gibi tekrar eden işleri buraya ekle; Bugün listende görünür." : "Örn. her Salı-Perşembe 1 saat bu projeye. Bugün listende görünür."}</p>`}
  ${p.log.length ? `<div class="section-title"><h2>Son çalışmalar</h2></div><div class="card"><ul class="list-plain">${[...p.log].reverse().slice(0, 6).map((l) => `<li class="row between small"><span>${fmtDate(l.date).split(" ").slice(0, 2).join(" ")}${l.note ? ` · <span class="muted">${esc(l.note)}</span>` : ""}</span><b>${hText(l.min)}</b></li>`).join("")}</ul></div>` : ""}
  <div style="height:16px"></div>`;
}
function projForm() {
  const isEdit = !!F.id;
  return `<div class="row between"><h2>${isEdit ? "Projeyi düzenle" : "Yeni proje"}</h2><button class="icon-btn" data-a="${isEdit ? "proj-back" : "close-sheet"}">✕</button></div>
  <label class="f"><span>Proje adı</span>${inp("name", "text", "Örn: Çiğdem EP")}</label>
  ${isEdit ? "" : `<label class="f"><span>Tür (aşamaları belirler)</span><div class="seg grid4" style="grid-template-columns:repeat(2,1fr)">${Object.entries(PTYPES).map(([k, t]) => `<button data-a="ptype" data-v="${k}" class="${F.type === k ? "on" : ""}">${t.icon} ${t.label}</button>`).join("")}</div></label>
    <p class="tiny muted" style="margin:-4px 0 8px">Aşamalar: ${PTYPES[F.type].stages.join(" → ")}</p>`}
  <label class="f"><span>İkon</span>${iconGrid("icon", PICONS, F.icon)}</label>
  <label class="f"><span>Hedef (isteğe bağlı)</span>${inp("goal", "text", "Örn: Mart'ta yayınlamak")}</label>
  <label class="f"><span>Son tarih (isteğe bağlı)</span>${inp("deadline", "date")}</label>
  <label class="f"><span>Haftalık hedef süre</span>${seg("weeklyMin", [["0", "Yok"], ["60", "1 sa"], ["120", "2 sa"], ["240", "4 sa"], ["360", "6 sa"], ["600", "10 sa"]], F.weeklyMin)}</label>
  ${isEdit ? `<label class="f"><span>Durum</span>${seg("status", Object.entries(PSTATUS), F.status)}</label>` : ""}
  <button class="btn block mt2" data-a="proj-save">${isEdit ? "Kaydet" : "Projeyi oluştur"}</button>
  ${isEdit ? `<button class="btn danger block mt" data-a="proj-del">Projeyi sil</button>` : ""}<div style="height:12px"></div>`;
}
function itemForm() {
  const p = projById(F.pid), T = PTYPES[p.type];
  return `<div class="row between"><h2>${F.iid ? T.item : "Yeni " + T.item.toLowerCase()}</h2><button class="icon-btn" data-a="proj-back">✕</button></div>
  <label class="f"><span>Ad</span>${inp("title", "text", { muzik: "Parça adı", sponsor: "Firma adı", basvuru: "Örn: Anadolu Efes Project Future", produksiyon: "Örn: 2. perde provası" }[p.type] || "")}</label>
  <label class="f"><span>Aşama</span><div class="seg grid4">${T.stages.map((s, i) => `<button data-a="seg" data-k="stage" data-v="${i}" class="${+F.stage === i ? "on" : ""}">${s}</button>`).join("")}</div></label>
  <label class="f"><span>Son tarih (isteğe bağlı)</span>${inp("due", "date")}</label>
  <label class="f"><span>Not</span>${inp("note", "text", { muzik: "Örn: nakarat yeniden yazılacak", sponsor: "Örn: 12 Oca e-posta attım, kişi: pazarlama", basvuru: "Örn: CV + niyet mektubu, link", produksiyon: "Örn: ışık geçişi oturmadı" }[p.type] || "")}</label>
  <button class="btn block mt2" data-a="item-save">Kaydet</button>
  ${F.iid ? `<button class="btn danger block mt" data-a="item-del">Sil</button>` : ""}<div style="height:12px"></div>`;
}
function logForm() {
  const p = projById(F.pid);
  return `<div class="row between"><h2>✍️ ${esc(p.name)}</h2><button class="icon-btn" data-a="proj-back">✕</button></div>
  <label class="f"><span>Ne kadar çalıştın?</span>${seg("min", [["15", "15 dk"], ["30", "30 dk"], ["45", "45 dk"], ["60", "1 sa"], ["90", "1,5 sa"], ["120", "2 sa"], ["180", "3 sa"]], F.min)}</label>
  <label class="f"><span>Ne yaptın? (isteğe bağlı)</span>${inp("note", "text", "Örn: Parça 3 vokal kaydı")}</label>
  <label class="f"><span>Gün</span>${seg("day", [[dkey(), "Bugün"], [addDaysK(dkey(), -1), "Dün"]], F.day)}</label>
  <div class="center mt"><span class="xp-tag">+${workXp(+F.min)} XP</span></div>
  <button class="btn block mt2" data-a="log-save">Kaydet</button><div style="height:12px"></div>`;
}
function stageXp(p, it, steps) {
  let xp = steps * 10;
  const done = it.stage >= lastStage(p);
  if (done) xp += 25;
  addStat("zanaat", xp);
  grant(xp, Math.ceil(xp / 2), done ? `${it.title} bitti ✓` : `${it.title}: ${PTYPES[p.type].stages[it.stage]}`);
  if (done) confetti();
}

/* ---------- Cüzdan ---------- */
function walletEnsure() { if (!S.wallet) S.wallet = freshWallet(); return S.wallet; }
const backBar = (title, extra = "") => `<div class="topbar sub"><button class="icon-btn" data-a="go-back" aria-label="Geri">‹</button><h1 class="grow" style="margin-left:6px">${title}</h1>${extra}</div>`;
const moneyInp = (k, ph = "0") => `<input type="text" inputmode="decimal" data-in="${k}" value="${esc(F[k] ?? "")}" placeholder="${ph}">`;
function walletLogXp() {
  const w = S.wallet, k = dkey();
  if (w.logXp[k]) return false;
  w.logXp[k] = 5; addStat("duzen", 5); grant(5, 2, "Kayıt tuttun", "log");
  return true;
}
function renderWallet() {
  const w = walletEnsure(), k = dkey(), m = monthSummary(w, k);
  const setup = !w.income.length && !w.fixed.length;
  const days7 = lastNDays(w, k, 7), max7 = Math.max(1, ...days7.map((d) => d.v));
  const cats = Object.entries(m.byCat).sort((a, b) => b[1] - a[1]);
  const mk = monthKey(k);
  const cig = S.free?.on?.sigara ? cigStats(S.free, k) : null;
  const wishes = w.wishes.filter((x) => !x.done);
  const MONTH = MONTHS[+k.slice(5, 7) - 1];
  return `${backBar("Cüzdan")}
  ${setup ? `<div class="card accent"><div class="label" style="color:var(--acc)">Kurulum · 1 dk</div><b class="px-font" style="font-size:16px">Aylık düzenini gir</b>
    <p class="small muted" style="margin:6px 0 10px">Önce her ay gelen paranı (harçlık, burs, iş), sonra her ay ödemek zorunda olduklarını (kira, fatura, abonelik) ekle. Kalan harcama bütçeni ben hesaplarım.</p>
    <div class="row"><button class="btn sm grow" data-a="inc-new">＋ Gelir</button><button class="btn sm ghost grow" data-a="fix-new">＋ Zorunlu gider</button></div></div>` : ""}
  <div class="card ${setup ? "mt" : ""}"><div class="label">${MONTH} · harcama bütçen</div>
    <div class="row between" style="align-items:flex-end"><div class="px-font" style="font-size:30px;font-weight:700;color:${m.left < 0 ? "var(--warn)" : "var(--ink)"}">${money(m.left)}</div>
      <div class="small muted right">kaldı · ${m.daysLeft} gün<br>günlük <b style="color:var(--ink)">${money(Math.max(0, m.perDay))}</b></div></div>
    ${m.free > 0 ? `<div class="progress-mini mt"><div style="width:${Math.min(100, Math.round((m.spent / m.free) * 100))}%;${m.spent > m.free ? "background:var(--warn)" : ""}"></div></div>` : ""}
    <ul class="list-plain mt small" style="margin-top:10px">
      <li class="row between"><span>Gelir</span><b>${money(m.income)}</b></li>
      <li class="row between"><span>Zorunlu giderler</span><span>−${money(m.fixedTotal)} <span class="muted">(${money(m.fixedPaid)} ödendi)</span></span></li>
      ${m.debtMonthly ? `<li class="row between"><span>Borç taksitleri</span><span>−${money(m.debtMonthly)}</span></li>` : ""}
      <li class="row between"><span>Harcadın</span><span>−${money(m.spent)}</span></li></ul>
    <div class="row mt"><button class="btn sm grow" data-a="tx-new" data-v="gider">＋ Harcama</button><button class="btn sm ghost grow" data-a="tx-new" data-v="gelir">＋ Ek gelir</button></div></div>
  ${cig && cig.saved >= 1 ? `<div class="card mt"><div class="row between"><span class="small">🚬 Sigarayı azaltarak biriktirdiğin</span><b class="px-font" style="font-size:18px;color:var(--ok)">${money(cig.saved)}</b></div><div class="tiny muted" style="margin-top:4px">Özgürlük girişlerinden hesaplanıyor. İstek listendeki bir şeye ayırabilirsin.</div></div>` : ""}
  <div class="section-title"><h2>Son 7 gün</h2><span class="small muted">${money(days7.reduce((a, d) => a + d.v, 0))}</span></div>
  <div class="card"><div class="sbars">${days7.map((d) => `<div class="sbar"><div class="tiny muted">${d.v ? Math.round(d.v) : "–"}</div><div class="col" style="height:70px"><div style="height:${Math.round((d.v / max7) * 100)}%;background:var(--acc)"></div></div><div class="tiny muted">${DAYS[(parseKey(d.k).getDay() + 6) % 7]}</div></div>`).join("")}</div>
    ${cats.length ? `<div class="chips mt">${cats.map(([c, v]) => `<span class="chip">${EXP_CATS[c] || c} <b>${money(v)}</b></span>`).join("")}</div>` : ""}
    ${w.tx.length ? `<button class="btn ghost sm block mt" data-a="tx-list">Tüm kayıtlar</button>` : ""}</div>
  <div class="section-title"><h2>Zorunlu giderler</h2><button class="btn sm ghost" data-a="fix-new">＋</button></div>
  ${w.fixed.length ? w.fixed.slice().sort((a, b) => (a.day || 99) - (b.day || 99)).map((f) => { const paid = w.paid[mk]?.[f.id]; return `<div class="quest ${paid ? "done" : ""}" data-a="fix-edit" data-id="${f.id}"><div class="ic">🧾</div>
    <div class="grow"><div class="t">${esc(f.name)}</div><div class="meta"><span>${money(f.amount)}</span>${f.day ? `<span>her ayın ${f.day}'i</span>` : ""}${!paid && f.day && f.day - +k.slice(8, 10) <= 3 ? `<span class="${f.day < +k.slice(8, 10) ? "red" : ""}">${f.day < +k.slice(8, 10) ? "Gecikti" : f.day === +k.slice(8, 10) ? "Bugün" : "Yaklaşıyor"}</span>` : ""}</div></div>
    <button class="btn sm ${paid ? "ghost" : ""}" data-a="fix-pay" data-id="${f.id}">${paid ? "Ödendi ✓" : "Öde"}</button></div>`; }).join("") : `<div class="card small muted">Kira, fatura, telefon, abonelik…</div>`}
  <div class="section-title"><h2>Gelirler</h2><button class="btn sm ghost" data-a="inc-new">＋</button></div>
  ${w.income.length ? `<div class="card"><ul class="list-plain">${w.income.map((i) => `<li class="row between small" data-a="inc-edit" data-id="${i.id}"><span><b>${esc(i.name)}</b><br><span class="muted">${INC_CATS[i.cat] || ""}${i.day ? ` · ayın ${i.day}'i` : ""}</span></span><b>${money(i.amount)}</b></li>`).join("")}</ul></div>` : `<div class="card small muted">Her ay düzenli gelen para.</div>`}
  <div class="section-title"><h2>Borçlar</h2><button class="btn sm ghost" data-a="debt-new">＋</button></div>
  ${w.debts.length ? w.debts.map((d) => { const L = debtLeft(d), pct = d.total ? Math.round((d.paid / d.total) * 100) : 0; return `<div class="card mt" data-a="debt-edit" data-id="${d.id}">
    <div class="row between"><b>${esc(d.name)}</b><span class="small">${L ? `kalan <b>${money(L)}</b>` : `<span class="pill green">Bitti ✓</span>`}</span></div>
    <div class="progress-mini mt"><div style="width:${pct}%;background:var(--ok)"></div></div>
    <div class="row between tiny muted" style="margin-top:6px"><span>${money(d.paid)} / ${money(d.total)}${d.monthly ? ` · ayda ${money(d.monthly)}` : ""}${d.due ? ` · son ${fmtShort(d.due)}` : ""}</span>${L ? `<button class="btn sm" data-a="debt-pay" data-id="${d.id}">Ödeme yap</button>` : ""}</div></div>`; }).join("") : `<div class="card small muted">Kredi kartı, arkadaşa borç, taksit… Ödedikçe çubuk dolar.</div>`}
  <div class="section-title"><h2>İhtiyaç / istek</h2><button class="btn sm ghost" data-a="wsh-new">＋</button></div>
  ${wishes.length ? wishes.map((x) => { const cl = coolLeft(x, k); return `<div class="quest" data-a="wsh-edit" data-id="${x.id}"><div class="ic">${x.kind === "ihtiyac" ? "🧰" : "🛍️"}</div>
    <div class="grow"><div class="t">${esc(x.title)}</div><div class="meta"><span>${x.price ? money(x.price) : "fiyat yok"}</span><span>${x.kind === "ihtiyac" ? "İhtiyaç" : "İstek"}</span>${x.kind === "istek" ? (cl ? `<span>⏳ ${cl} gün bekle</span>` : `<span class="green">Bekleme bitti</span>`) : ""}</div></div><span class="muted">›</span></div>`; }).join("")
    : `<div class="card small muted">İsteklerde 30 gün kuralı: ekle, 30 gün sonra hâlâ istiyorsan al. Vazgeçersen İrade XP'si kazanırsın.</div>`}
  <div style="height:12px"></div>`;
}
function txForm() {
  const gelir = F.kind === "gelir";
  return `<div class="row between"><h2>${gelir ? "Ek gelir" : "Harcama"}</h2><button class="icon-btn" data-a="close-sheet">✕</button></div>
  <label class="f"><span>Tutar (₺)</span>${moneyInp("amount")}</label>
  <label class="f"><span>${gelir ? "Kaynak" : "Kategori"}</span><div class="seg grid4">${Object.entries(gelir ? INC_CATS : EXP_CATS).map(([c, l]) => `<button data-a="seg" data-k="cat" data-v="${c}" class="${F.cat === c ? "on" : ""}">${l}</button>`).join("")}</div></label>
  <label class="f"><span>Not (isteğe bağlı)</span>${inp("note", "text", gelir ? "" : "Örn: kantin")}</label>
  <label class="f"><span>Gün</span>${seg("date", [[dkey(), "Bugün"], [addDaysK(dkey(), -1), "Dün"]], F.date)}</label>
  <button class="btn block mt2" data-a="tx-save">Kaydet</button>
  ${F.id ? `<button class="btn danger block mt" data-a="tx-del">Sil</button>` : ""}<div style="height:12px"></div>`;
}
function txListView() {
  const w = S.wallet, list = [...w.tx].sort((a, b) => b.date.localeCompare(a.date) || b.at - a.at).slice(0, 60);
  return `<div class="row between"><h2>Kayıtlar</h2><button class="icon-btn" data-a="close-sheet">✕</button></div>
  <div class="card"><ul class="list-plain">${list.map((t) => `<li class="row between small" data-a="tx-edit" data-id="${t.id}"><span>${t.kind === "gelir" ? "💵" : t.kind === "borc" ? "🏦" : (EXP_CATS[t.cat] || "📦").split(" ")[0]} ${esc(t.note || (t.kind === "gelir" ? INC_CATS[t.cat] : t.kind === "borc" ? "Borç ödemesi" : (EXP_CATS[t.cat] || "").split(" ").slice(1).join(" ")))}<br><span class="muted">${fmtDate(t.date).split(" ").slice(0, 2).join(" ")}</span></span><b class="${t.kind === "gelir" ? "green" : ""}">${t.kind === "gelir" ? "+" : "−"}${money(t.amount)}</b></li>`).join("")}</ul></div><div style="height:12px"></div>`;
}
function recForm() {
  const isInc = F.rec === "inc";
  return `<div class="row between"><h2>${isInc ? "Düzenli gelir" : "Zorunlu gider"}</h2><button class="icon-btn" data-a="close-sheet">✕</button></div>
  <label class="f"><span>Ad</span>${inp("name", "text", isInc ? "Örn: Harçlık" : "Örn: Telefon faturası")}</label>
  <label class="f"><span>Aylık tutar (₺)</span>${moneyInp("amount")}</label>
  ${isInc ? `<label class="f"><span>Tür</span>${seg("cat", Object.entries(INC_CATS), F.cat)}</label>` : ""}
  <label class="f"><span>Ayın kaçında? (isteğe bağlı${isInc ? "" : ", hatırlatma için"})</span>${inp("day", "number", "1-31")}</label>
  <button class="btn block mt2" data-a="rec-save">Kaydet</button>
  ${F.id ? `<button class="btn danger block mt" data-a="rec-del">Sil</button>` : ""}<div style="height:12px"></div>`;
}
function debtForm() {
  return `<div class="row between"><h2>Borç</h2><button class="icon-btn" data-a="close-sheet">✕</button></div>
  <label class="f"><span>Ne / kime?</span>${inp("name", "text", "Örn: Kredi kartı")}</label>
  <div class="row"><label class="f grow"><span>Toplam (₺)</span>${moneyInp("total")}</label><label class="f grow"><span>Şu ana kadar ödenen</span>${moneyInp("paid")}</label></div>
  <div class="row"><label class="f grow"><span>Aylık taksit (isteğe bağlı)</span>${moneyInp("monthly")}</label><label class="f grow"><span>Son tarih</span>${inp("due", "date")}</label></div>
  <button class="btn block mt2" data-a="debt-save">Kaydet</button>
  ${F.id ? `<button class="btn danger block mt" data-a="debt-del">Sil</button>` : ""}<div style="height:12px"></div>`;
}
function payForm() {
  const d = S.wallet.debts.find((x) => x.id === F.id);
  return `<div class="row between"><h2>Ödeme · ${esc(d.name)}</h2><button class="icon-btn" data-a="close-sheet">✕</button></div>
  <p class="small muted">Kalan: <b>${money(debtLeft(d))}</b></p>
  <label class="f"><span>Ödediğin tutar (₺)</span>${moneyInp("amount")}</label>
  <button class="btn block mt2" data-a="pay-save">Kaydet</button><div style="height:12px"></div>`;
}
function wishForm() {
  const x = F.id && S.wallet.wishes.find((y) => y.id === F.id), cl = x ? coolLeft(x, dkey()) : 0;
  return `<div class="row between"><h2>${F.kind === "ihtiyac" ? "İhtiyaç" : "İstek"}</h2><button class="icon-btn" data-a="close-sheet">✕</button></div>
  <label class="f"><span>Ne?</span>${inp("title", "text", "Örn: Kulaklık")}</label>
  <label class="f"><span>Tahmini fiyat (₺)</span>${moneyInp("price")}</label>
  <label class="f"><span>Tür</span>${seg("kind", [["ihtiyac", "🧰 İhtiyaç"], ["istek", "🛍️ İstek"]], F.kind)}</label>
  ${F.kind === "istek" ? `<p class="tiny muted">30 gün kuralı: ani isteklerin çoğu bir ay içinde söner. Hâlâ istiyorsan sonra al.</p>` : ""}
  <button class="btn block mt2" data-a="wsh-save">Kaydet</button>
  ${x ? `<div class="row mt"><button class="btn sm grow ${cl ? "ghost" : "gold"}" data-a="wsh-buy">${cl ? `Aldım (${cl} gün erken)` : "Aldım 🛍️"}</button><button class="btn sm ghost grow" data-a="wsh-skip">Vazgeçtim 💪</button></div>
    <button class="btn danger block mt" data-a="wsh-del">Sil</button>` : ""}<div style="height:12px"></div>`;
}

/* ---------- Garaj ---------- */
function garageEnsure() { if (!S.garage) S.garage = freshGarage(); return S.garage; }
const vById = (id) => S.garage.vehicles.find((v) => v.id === id);
function renderGarage() {
  const g = garageEnsure(), k = dkey();
  if (!g.vehicles.length) return `${backBar("Garaj")}
    <div class="card glow center" style="padding:24px 18px"><div style="font-size:40px">🏍️</div><b class="px-font" style="font-size:17px">Motorunu ekle</b>
    <p class="small muted" style="margin:6px 0 12px">Kilometresini girersin; zincir, yağ, lastik gibi bakımları km ve tarihe göre takip ederim. Sigorta, muayene, MTV tarihlerini de hatırlatırım.</p>
    <button class="btn" data-a="veh-new">＋ Araç ekle</button></div>`;
  return `${backBar("Garaj", `<button class="icon-btn" data-a="veh-new" aria-label="Araç ekle">＋</button>`)}${g.vehicles.map((v) => vehicleBlock(v, k)).join("")}<div style="height:12px"></div>`;
}
function vehicleBlock(v, k) {
  const items = v.items.map((it) => ({ it, s: itemState(v, it, k) })).sort((a, b) => b.s.r - a.s.r);
  const cons = consumption(v);
  const late = items.filter((x) => x.s.status === "late").length;
  const pill = (st) => `<span class="pill ${st === "late" ? "red" : st === "soon" ? "" : "green"}" ${st === "soon" ? 'style="color:var(--warn)"' : ""}>${st === "late" ? "Vakti geçti" : st === "soon" ? "Yaklaşıyor" : "Tamam"}</span>`;
  return `<div class="card"><div class="row between"><div><div class="label">${VTYPES[v.type]}</div><b class="px-font" style="font-size:18px">${esc(v.name)}</b></div><button class="icon-btn" data-a="veh-edit" data-id="${v.id}" aria-label="Düzenle">✎</button></div>
    <div class="row between mt"><div><div class="px-font" style="font-size:26px;font-weight:700">${fmtKm(v.km)}</div><div class="tiny muted">${fmtDate(v.kmDate).split(" ").slice(0, 2).join(" ")} itibarıyla${cons ? ` · ${cons.toFixed(1)} l/100 km` : ""}</div></div>
      <button class="btn sm" data-a="km-upd" data-id="${v.id}">KM güncelle</button></div>
    <div class="row mt"><button class="btn sm ghost grow" data-a="fuel-new" data-id="${v.id}">⛽ Yakıt aldım</button><button class="btn sm ghost grow" data-a="vlog-new" data-id="${v.id}">🔧 Servis / not</button></div></div>
  <div class="section-title"><h2>Bakım</h2><span class="small muted">${late ? `<span class="red">${late} gecikmiş</span>` : "hepsi yolunda"}</span></div>
  ${items.map(({ it, s }) => `<div class="quest" data-a="mi-edit" data-v="${v.id}" data-id="${it.id}"><div class="bar" style="background:${s.status === "late" ? "var(--warn)" : s.status === "soon" ? "var(--gold)" : "var(--ok)"}"></div>
    <div class="grow"><div class="t">${esc(it.name)}</div><div class="meta">${pill(s.status)}${s.kmLeft !== null ? `<span>${s.kmLeft >= 0 ? fmtKm(s.kmLeft) + " kaldı" : fmtKm(-s.kmLeft) + " geçti"}</span>` : ""}${s.dLeft !== null ? `<span>${s.dLeft >= 0 ? s.dLeft + " gün" : -s.dLeft + " gün geçti"}</span>` : ""}</div></div>
    <button class="btn sm ${s.status === "ok" ? "ghost" : ""}" data-a="mi-done" data-v="${v.id}" data-id="${it.id}">Yaptım</button></div>`).join("")}
  <button class="btn ghost block mt" data-a="mi-new" data-v="${v.id}">＋ Bakım kalemi</button>
  <div class="section-title"><h2>Belgeler & tarihler</h2><button class="btn sm ghost" data-a="doc-new" data-v="${v.id}">＋</button></div>
  ${v.docs.length ? v.docs.slice().sort((a, b) => a.due.localeCompare(b.due)).map((d) => { const s = docState(d, k); return `<div class="quest" data-a="doc-edit" data-v="${v.id}" data-id="${d.id}"><div class="ic">📄</div><div class="grow"><div class="t">${esc(d.name)}</div>
    <div class="meta"><span>${fmtDate(d.due).split(" ").slice(0, 3).join(" ")}</span><span class="${s.status === "late" ? "red" : ""}" ${s.status === "soon" ? 'style="color:var(--warn)"' : ""}>${s.left < 0 ? -s.left + " gün geçti" : s.left === 0 ? "Bugün" : s.left + " gün"}</span></div></div><span class="muted">›</span></div>`; }).join("")
    : `<div class="card small muted">Trafik sigortası, muayene, MTV… 15 gün kala sabah bildiriminde hatırlatırım.</div>`}
  ${v.log.length || v.fuel.length ? `<div class="section-title"><h2>Geçmiş</h2></div><div class="card"><ul class="list-plain">${[...v.log.map((l) => ({ ...l, t: "log" })), ...v.fuel.map((f) => ({ ...f, t: "fuel" }))].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8)
    .map((l) => `<li class="row between small"><span>${l.t === "fuel" ? `⛽ ${l.liters ? l.liters + " L" : "Yakıt"}` : `🔧 ${esc(l.note)}`}<br><span class="muted">${fmtDate(l.date).split(" ").slice(0, 2).join(" ")}${l.km ? " · " + fmtKm(l.km) : ""}</span></span><b>${l.cost ? money(l.cost) : ""}</b></li>`).join("")}</ul></div>` : ""}`;
}
function vehForm() {
  return `<div class="row between"><h2>${F.id ? "Aracı düzenle" : "Araç ekle"}</h2><button class="icon-btn" data-a="close-sheet">✕</button></div>
  <label class="f"><span>Ad / model</span>${inp("name", "text", "Örn: Motorum")}</label>
  ${F.id ? "" : `<label class="f"><span>Tür</span>${seg("type", Object.entries(VTYPES), F.type, "grid4")}</label>${F.type === "motor" ? `<p class="tiny muted" style="margin:-4px 0 8px">Motosiklet için zincir, yağ, filtre, lastik, buji ve fren bakımlarını ortalama aralıklarla ekleyeceğim. Kullanım kılavuzundaki değerlere göre düzenleyebilirsin.</p>` : ""}`}
  <label class="f"><span>Şu anki km</span>${inp("km", "number", "Örn: 18500")}</label>
  <button class="btn block mt2" data-a="veh-save">Kaydet</button>
  ${F.id ? `<button class="btn danger block mt" data-a="veh-del">Aracı sil</button>` : ""}<div style="height:12px"></div>`;
}
function kmForm() {
  const v = vById(F.vid);
  return `<div class="row between"><h2>KM güncelle</h2><button class="icon-btn" data-a="close-sheet">✕</button></div>
  <p class="small muted">Son kayıt: ${fmtKm(v.km)}</p><label class="f"><span>Göstergedeki km</span>${inp("km", "number")}</label>
  <button class="btn block mt2" data-a="km-save">Kaydet</button><div style="height:12px"></div>`;
}
function fuelForm() {
  const v = vById(F.vid);
  return `<div class="row between"><h2>⛽ Yakıt</h2><button class="icon-btn" data-a="close-sheet">✕</button></div>
  <label class="f"><span>Göstergedeki km</span>${inp("km", "number", String(v.km))}</label>
  <div class="row"><label class="f grow"><span>Litre</span>${moneyInp("liters", "0,0")}</label><label class="f grow"><span>Tutar (₺)</span>${moneyInp("cost")}</label></div>
  <p class="tiny muted">Her seferinde depoyu fullersen tüketimi (l/100 km) hesaplarım. Tutar Cüzdan'a "Yakıt" harcaması olarak da düşer.</p>
  <button class="btn block mt2" data-a="fuel-save">Kaydet</button><div style="height:12px"></div>`;
}
function vlogForm() {
  return `<div class="row between"><h2>🔧 Servis / not</h2><button class="icon-btn" data-a="close-sheet">✕</button></div>
  <label class="f"><span>Ne yapıldı?</span>${inp("note", "text", "Örn: Ön lastik değişti")}</label>
  <div class="row"><label class="f grow"><span>Km</span>${inp("km", "number")}</label><label class="f grow"><span>Tutar (₺, isteğe bağlı)</span>${moneyInp("cost")}</label></div>
  <button class="btn block mt2" data-a="vlog-save">Kaydet</button><div style="height:12px"></div>`;
}
function miForm() {
  return `<div class="row between"><h2>${F.id ? "Bakım kalemi" : "Yeni bakım kalemi"}</h2><button class="icon-btn" data-a="close-sheet">✕</button></div>
  <label class="f"><span>Ad</span>${inp("name", "text", "Örn: Motor yağı")}</label>
  <div class="row"><label class="f grow"><span>Her … km (0 = yok)</span>${inp("everyKm", "number")}</label><label class="f grow"><span>Her … gün (0 = yok)</span>${inp("everyDays", "number")}</label></div>
  <div class="row"><label class="f grow"><span>En son yapıldığı km</span>${inp("lastKm", "number")}</label><label class="f grow"><span>En son tarih</span>${inp("lastDate", "date")}</label></div>
  <button class="btn block mt2" data-a="mi-save">Kaydet</button>
  ${F.id ? `<button class="btn danger block mt" data-a="mi-del">Sil</button>` : ""}<div style="height:12px"></div>`;
}
function miDoneForm() {
  const v = vById(F.vid), it = v.items.find((x) => x.id === F.id);
  return `<div class="row between"><h2>✓ ${esc(it.name)}</h2><button class="icon-btn" data-a="close-sheet">✕</button></div>
  <div class="row"><label class="f grow"><span>Km</span>${inp("km", "number")}</label><label class="f grow"><span>Tutar (₺, isteğe bağlı)</span>${moneyInp("cost")}</label></div>
  <button class="btn block mt2" data-a="mi-done-save">Kaydet (+10 XP)</button><div style="height:12px"></div>`;
}
function docForm() {
  return `<div class="row between"><h2>${F.id ? "Belge" : "Yeni tarih"}</h2><button class="icon-btn" data-a="close-sheet">✕</button></div>
  ${F.id ? "" : `<div class="seg grid4">${DOC_PRESETS.map((d) => `<button data-a="seg" data-k="name" data-v="${d}" class="${F.name === d ? "on" : ""}">${d}</button>`).join("")}</div>`}
  <label class="f"><span>Ad</span>${inp("name", "text", "Örn: Trafik sigortası")}</label>
  <label class="f"><span>Bitiş / son tarih</span>${inp("due", "date")}</label>
  <button class="btn block mt2" data-a="doc-save">Kaydet</button>
  ${F.id ? `<button class="btn danger block mt" data-a="doc-del">Sil</button>` : ""}<div style="height:12px"></div>`;
}
function lifeAlertsCard() {
  const k = dkey(), out = [];
  if (S.wallet) for (const b of billsDue(S.wallet, k, 1)) out.push(`<li class="row between small" data-a="go-wallet"><span>🧾 ${esc(b.name)} · ${money(b.amount)}</span><span class="${b.left < 0 ? "red" : ""}">${b.left < 0 ? "gecikti" : b.left === 0 ? "bugün" : "yarın"}</span></li>`);
  if (S.garage) for (const a of alerts(S.garage, k).slice(0, 3)) out.push(`<li class="row between small" data-a="go-garage"><span>${a.kind === "doc" ? "📄" : "🔧"} ${esc(a.name)}</span><span class="${a.s.status === "late" ? "red" : ""}">${a.kind === "doc" ? (a.s.left < 0 ? "süresi geçti" : a.s.left + " gün") : "vakti geçti"}</span></li>`);
  return out.length ? `<div class="card mt"><div class="label">Hatırlatma</div><ul class="list-plain mt" style="margin-top:6px">${out.join("")}</ul></div>` : "";
}

/* ---------- Haftalık rapor ---------- */
function weekData(ws) {
  const days = Array.from({ length: 7 }, (_, i) => addDaysK(ws, i));
  const today = dkey();
  const past = days.filter((k) => k <= today);
  // görevler
  let s = 0, d = 0, perfect = 0, best = null;
  const daily = days.map((k) => {
    if (k > today || k < S.createdAt) return { k, s: 0, d: 0, pct: null };
    const st = dayStat(k); s += st.s; d += st.d;
    const pct = st.s ? st.d / st.s : null;
    if (st.s >= 3 && st.d === st.s) perfect++;
    if (pct !== null && (!best || pct > best.pct || (pct === best.pct && st.d > best.d))) best = { k, pct, d: st.d, s: st.s };
    return { k, s: st.s, d: st.d, pct };
  });
  const won = daily.filter((x) => x.pct !== null && x.pct >= 0.6).length;
  const active = daily.filter((x) => x.pct !== null).length;
  // xp
  const xp = days.reduce((a, k) => a + (S.xpDay?.[k] || 0), 0);
  // uyku
  let sl = null;
  if (S.health) {
    const n = days.map((k) => S.health.sleep.log[k]).filter(Boolean);
    if (n.length) sl = { n: n.length, avg: n.reduce((a, e) => a + sleepMin(e), 0) / n.length };
  }
  // spor
  const workouts = S.fitness.sessions.filter((x) => x.date >= ws && x.date <= days[6]).length;
  const km = (S.fitness.runs || []).filter((r) => r.date >= ws && r.date <= days[6]).reduce((a, r) => a + (+r.km || 0), 0);
  // okul
  let went = 0, missed = 0;
  for (const k of past) for (const c of classesOn(S.school, k)) {
    if (c.course.attend === false) continue;
    const v = S.school.att[`${k}|${c.course.id}|${c.slot.s}`];
    if (v === "gittim") went++; else if (v) missed++;
  }
  // projeler
  const proj = (S.projects?.list || []).map((p) => ({ name: p.name, icon: p.icon, min: p.log.filter((l) => l.date >= ws && l.date <= days[6]).reduce((a, l) => a + l.min, 0) })).filter((p) => p.min > 0).sort((a, b) => b.min - a.min);
  // özgürlük
  let cig = null, clean = null, soc = null;
  if (S.free && freeOn()) {
    const logs = days.map((k) => S.free.log[k]).filter(Boolean);
    if (S.free.on.sigara) { const v = logs.filter((l) => l.sigara != null); if (v.length) cig = { total: v.reduce((a, l) => a + l.sigara, 0), n: v.length }; }
    if (S.free.on.kalkan) { const v = logs.filter((l) => l.kalkan); if (v.length) clean = { clean: v.filter((l) => l.kalkan === "temiz").length, n: v.length }; }
    if (S.free.on.sosyal) { const v = logs.filter((l) => l.sosyal != null); if (v.length) soc = v.reduce((a, l) => a + l.sosyal, 0) / v.length; }
  }
  // cüzdan
  let spent = null;
  if (S.wallet) {
    const tx = S.wallet.tx.filter((t) => t.kind === "gider" && t.date >= ws && t.date <= days[6]);
    if (tx.length) { const by = {}; tx.forEach((t) => (by[t.cat] = (by[t.cat] || 0) + t.amount)); const top = Object.entries(by).sort((a, b) => b[1] - a[1])[0]; spent = { total: tx.reduce((a, t) => a + t.amount, 0), top }; }
  }
  return { ws, days, daily, s, d, pct: s ? d / s : null, perfect, best, won, active, xp, sl, workouts, km, went, missed, proj, cig, clean, soc, spent };
}
function toneLine(r, prev) {
  const cls = S.me?.cls || "S";
  if (r.pct === null) return "Bu hafta henüz görev yok. Plan sekmesinden birkaç tane ekleyerek başla.";
  const pct = Math.round(r.pct * 100), diff = prev?.pct != null ? Math.round((r.pct - prev.pct) * 100) : null;
  if (cls === "W") return `${r.active} günün ${r.won}'ini kazandın${r.perfect ? `, ${r.perfect} kusursuz gün` : ""}. ${diff > 0 ? "Geçen haftayı geçtin." : diff < 0 ? "Geçen hafta daha iyiydin; rövanş zamanı." : "Gelecek hafta rekoru zorla."}`;
  if (cls === "K") { const areas = [r.workouts || r.km ? "spor" : "", r.proj.length ? "projeler" : "", r.went ? "okul" : "", r.sl ? "uyku" : ""].filter(Boolean); return `Bu hafta ${areas.length ? areas.join(", ") + " alanlarında" : "farklı alanlarda"} hareket vardı. ${pct >= 60 ? "Çeşitlilik sana iyi geliyor." : "Gelecek hafta yeni bir şey dene, motivasyon gelir."}`; }
  if (cls === "M") return `Kendine verdiğin ${r.s} sözün ${r.d}'ini tuttun. ${pct >= 80 ? "Güvenilirsin." : pct >= 60 ? "Sağlam bir hafta." : "Taahhütlerini biraz azaltmak, hepsini tutmaktan iyidir."}`;
  return `Görevlerinin %${pct}'ini bitirdin${diff !== null ? ` (geçen haftaya göre ${diff >= 0 ? "+" : ""}${diff} puan)` : ""}. ${pct >= 80 ? "Plan işliyor." : pct >= 60 ? "Hedef çizgisinin üstündesin." : "Görev sayısını gerçekçi tutmayı dene."}`;
}
function renderReport() {
  UI.repWeek ||= weekStartOf(addDaysK(dkey(), new Date().getDay() === 1 && new Date().getHours() < 14 ? -7 : 0));
  const ws = UI.repWeek, r = weekData(ws), prev = weekData(addDaysK(ws, -7));
  const thisWeek = ws === weekStartOf(dkey());
  const rv = S.reviews?.[ws] || {};
  const delta = (a, b, fmt = (x) => x, better = 1) => (b == null || a == null || a === b ? "" : `<span class="${(a - b) * better > 0 ? "green" : "red"} tiny"> ${a > b ? "▲" : "▼"} ${fmt(Math.abs(a - b))}</span>`);
  const row = (ic, label, val, extra = "") => `<li class="row between small"><span>${ic} ${label}</span><span><b>${val}</b>${extra}</span></li>`;
  const max = Math.max(1, ...r.daily.map((x) => x.s));
  return `${backBar("Haftalık rapor")}
  <div class="row between"><button class="icon-btn" data-a="rep-wk" data-v="-7" aria-label="Önceki hafta">‹</button><b class="px-font">${fmtShort(r.days[0])} – ${fmtShort(r.days[6])}</b>
    <button class="icon-btn" data-a="rep-wk" data-v="7" aria-label="Sonraki hafta" ${thisWeek ? "disabled style='opacity:.3'" : ""}>›</button></div>
  <div class="card mt accent"><div class="label" style="color:var(--acc)">${CLASSES[S.me?.cls]?.name || "Özet"}</div><p style="margin:6px 0 0;font-size:15.5px;line-height:1.45">${toneLine(r, prev)}</p>
    <div class="chips mt"><span class="chip">Görev <b>${r.d}/${r.s}</b></span><span class="chip">Kazanılan gün <b>${r.won}/${r.active}</b></span>${r.xp ? `<span class="chip">XP <b>+${r.xp}</b></span>` : ""}${r.perfect ? `<span class="chip">Kusursuz <b>${r.perfect}</b></span>` : ""}</div></div>
  <div class="card mt"><div class="label">Günler</div><div class="sbars">${r.daily.map((x) => `<div class="sbar"><div class="tiny muted">${x.s ? `${x.d}/${x.s}` : "–"}</div><div class="col" style="height:80px"><div style="height:${x.s ? Math.round((x.d / max) * 100) : 0}%;background:${x.pct >= 0.6 ? "var(--ok)" : "var(--warn)"}"></div></div><div class="tiny ${r.best && x.pct === r.best.pct && x.s ? "" : "muted"}" ${r.best && x.pct === r.best.pct && x.s ? 'style="color:var(--acc);font-weight:700"' : ""}>${DAYS[wday(x.k)]}</div></div>`).join("")}</div>
    ${r.best ? (() => { const ties = r.daily.filter((x) => x.pct === r.best.pct && x.s); return `<p class="tiny muted" style="margin:8px 0 0">${ties.length > 1 ? "En iyi günlerin" : "En iyi günün"}: <b style="color:var(--ink)">${ties.map((x) => DAYS_LONG[wday(x.k)]).join(", ")}</b>${r.best.pct === 1 ? " (hepsi tamam)" : ` (%${Math.round(r.best.pct * 100)})`}</p>`; })() : ""}</div>
  <div class="section-title"><h2>Alanlar</h2><span class="tiny muted">geçen haftaya göre</span></div>
  <div class="card"><ul class="list-plain">
    ${row("✅", "Görev tamamlama", r.pct != null ? "%" + Math.round(r.pct * 100) : "—", delta(r.pct != null ? Math.round(r.pct * 100) : null, prev.pct != null ? Math.round(prev.pct * 100) : null, (x) => x + " puan"))}
    ${r.sl || prev.sl ? row("🌙", "Ort. uyku", r.sl ? durText(r.sl.avg) : "—", delta(r.sl?.avg, prev.sl?.avg, (x) => Math.round(x) + " dk")) : ""}
    ${S.fitness.program || r.workouts ? row("🏋️", "Antrenman", r.workouts, delta(r.workouts, prev.workouts)) : ""}
    ${r.km || prev.km ? row("🏃", "Koşu", r.km.toFixed(1) + " km", delta(+r.km.toFixed(1), +prev.km.toFixed(1), (x) => x.toFixed(1) + " km")) : ""}
    ${r.went + r.missed ? row("📚", "Derse gittin", `${r.went}/${r.went + r.missed}`) : ""}
    ${r.cig ? row("🚬", "Sigara (günlük ort.)", (r.cig.total / r.cig.n).toFixed(1), delta(+(r.cig.total / r.cig.n).toFixed(1), prev.cig ? +(prev.cig.total / prev.cig.n).toFixed(1) : null, (x) => x.toFixed(1), -1)) : ""}
    ${r.clean ? row("🛡️", esc(tl("kalkan")), `${r.clean.clean}/${r.clean.n} temiz gün`) : ""}
    ${r.soc != null ? row("📱", "Sosyal medya (ort.)", Math.round(r.soc) + " dk", delta(Math.round(r.soc), prev.soc != null ? Math.round(prev.soc) : null, (x) => x + " dk", -1)) : ""}
    ${r.spent ? row("💸", "Harcama", money(r.spent.total), delta(Math.round(r.spent.total), prev.spent ? Math.round(prev.spent.total) : null, (x) => money(x), -1)) : ""}
  </ul>
  ${r.spent?.top ? `<p class="tiny muted" style="margin:8px 0 0">En çok: ${EXP_CATS[r.spent.top[0]] || r.spent.top[0]} · ${money(r.spent.top[1])}</p>` : ""}</div>
  ${thisWeek ? challengeCard(true) : ""}${durInsight()}${energyInsight()}
  ${r.proj.length ? `<div class="section-title"><h2>Projeler</h2></div><div class="card"><ul class="list-plain">${r.proj.map((p) => row(p.icon, esc(p.name), hText(p.min))).join("")}</ul></div>` : ""}
  <div class="section-title"><h2>Haftanı değerlendir</h2>${rv.done ? `<span class="pill green">+20 XP alındı</span>` : `<span class="xp-tag">+20 XP</span>`}</div>
  <div class="card stack">
    <label class="f"><span>Bu haftanın en iyi şeyi neydi?</span><input type="text" data-rv="win" value="${esc(rv.win || "")}" placeholder="Örn: Parça 3'ün vokallerini bitirdim"></label>
    <label class="f"><span>Ne zorladı?</span><input type="text" data-rv="hard" value="${esc(rv.hard || "")}" placeholder="Örn: Gece geç yattım, sabahlar kayboldu"></label>
    <label class="f"><span>Gelecek hafta tek odağın</span><input type="text" data-rv="focus" value="${esc(rv.focus || "")}" placeholder="Örn: 00:30'dan önce yatmak"></label>
    <button class="btn block" data-a="rep-save" data-v="${ws}">${rv.done ? "Güncelle" : "Kaydet"}</button></div>
  <div style="height:12px"></div>`;
}
function reportCard() {
  const day = new Date().getDay(), h = new Date().getHours();
  if (!((day === 0 && h >= 18) || (day === 1 && h < 14))) return "";
  const ws = weekStartOf(addDaysK(dkey(), day === 0 ? 0 : -7));
  if (S.reviews?.[ws]?.done) return "";
  return `<button class="card row mt accent" data-a="go-report" style="width:100%;text-align:left;color:var(--ink)"><span style="font-size:22px">📊</span><div class="grow"><b class="px-font" style="font-size:16px">Haftan hazır</b><div class="tiny muted">Raporuna bak, 3 soruyla değerlendir · +20 XP</div></div><span class="muted px-font">›</span></button>`;
}
function focusOfWeek() {
  const ws = weekStartOf(dkey()), prevWs = addDaysK(ws, -7);
  const f = S.reviews?.[prevWs]?.focus;
  return f ? `<div class="note mt">🎯 Bu haftanın odağı: <b>${esc(f)}</b></div>` : "";
}

/* ---------- Hedefler ---------- */
const goalById = (id) => (S.goals || []).find((g) => g.id === id);
const activeGoals = () => (S.goals || []).filter((g) => g.status === "aktif" || g.status === "taslak");
function stepXp(min) { return Math.min(50, 10 + Math.round((+min || 0) / 6)); }
function goalWizard() {
  const p = F.gp || 0, T = GTYPES[F.type] || GTYPES.genel;
  const head = (n, title, sub = "") => `<div class="row between"><div><div class="label">${F.id ? "Hedefi düzenle" : "Yeni hedef"} · ${n}/4</div><h2 style="margin-top:4px">${title}</h2></div><button class="icon-btn" data-a="close-sheet" aria-label="Kapat">✕</button></div>
    <div class="qprog">${[0, 1, 2, 3].map((i) => `<i class="${i <= p ? "on" : ""}"></i>`).join("")}</div>${sub ? `<p class="small muted">${sub}</p>` : ""}`;
  const nav = (next = "Devam") => `<div class="row mt2">${p ? `<button class="btn ghost" data-a="gw-prev">‹ Geri</button>` : ""}<button class="btn grow" data-a="gw-next">${next}</button></div><div style="height:12px"></div>`;
  if (p === 0) return `${head(1, "Ne başarmak istiyorsun?")}
    <label class="f"><span>Hedef</span>${inp("title", "text", "Örn: Çiğdem EP'yi bitirmek")}</label>
    <label class="f"><span>Türü (parçalara bölme şeklini belirler)</span><div class="seg grid4">${Object.entries(GTYPES).map(([k, t]) => `<button data-a="seg" data-k="type" data-v="${k}" class="${F.type === k ? "on" : ""}">${t.icon} ${t.label}</button>`).join("")}</div></label>
    <label class="f"><span>Hangi yanını geliştirir?</span><div class="seg grid4">${Object.entries(STATS).map(([k, s]) => `<button data-a="seg" data-k="stat" data-v="${k}" class="${F.stat === k ? "on" : ""}">${STAT_ICON[k]} ${s.label}</button>`).join("")}</div></label>${nav()}`;
  if (p === 1) {
    const habit = F.type === "aliskanlik";
    return `${head(2, "Bittiğinde ne olmuş olacak?", habit ? "Alışkanlıklar parçalara bölünmez; hangi günler yapacağını seçersin, uygulama sadece o günler gösterir." : "Ölçülebilir yaz: nasıl anlayacaksın bittiğini?")}
    <label class="f"><span>${habit ? "Neye ulaşmak istiyorsun?" : "Sonuç"}</span><textarea data-in="outcome" rows="2" placeholder="${habit ? "Örn: Haftada 12 km koşabiliyor olmak" : "Örn: 5 parça Spotify'da yayında"}">${esc(F.outcome || "")}</textarea></label>
    <label class="f"><span>Son tarih</span>${inp("deadline", "date")}</label>
    ${habit ? `<label class="f"><span>Hangi günler?</span>${daysSeg("days", F.days)}</label><p class="tiny muted" style="margin-top:-4px">Her gün değil, gerçekten yapabileceğin günleri seç. Az ama düzenli, çok ama ara sıradan iyidir.</p>`
      : `<label class="f"><span>Haftada bu hedefe ne kadar ayırabilirsin?</span>${seg("weeklyMin", [["60", "1 sa"], ["120", "2 sa"], ["180", "3 sa"], ["240", "4 sa"], ["360", "6 sa"], ["600", "10 sa"]], F.weeklyMin)}</label>`}
    ${nav()}`;
  }
  if (p === 2) {
    let body = "";
    if (F.type === "muzik") {
      const mp = (S.projects?.list || []).filter((x) => x.type === "muzik");
      body = `${mp.length ? `<label class="f"><span>Bir müzik projene bağlı mı? (parçaların kalan aşamaları adım olur)</span>${seg("project", [["", "Hayır"], ...mp.map((x) => [x.id, x.icon + " " + x.name])], F.project || "")}</label>` : ""}
        ${!F.project ? `<label class="f"><span>Kaç parça?</span>${seg("tracks", [["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"], ["5", "5"], ["6", "6"], ["8", "8"]], F.tracks)}</label>` : ""}`;
    } else if (F.type === "sinav") {
      const ex = (S.school?.exams || []).filter((e) => e.date >= dkey() && !e.optional).sort((a, b) => a.date.localeCompare(b.date));
      body = `${ex.length ? `<label class="f"><span>Hangi sınav? (son tarih otomatik gelir)</span><div class="seg grid4">${ex.map((e) => { const c = S.school.courses.find((x) => x.id === e.courseId); return `<button data-a="gw-exam" data-v="${e.id}" class="${F.examId === e.id ? "on" : ""}">${esc(c ? c.code || c.name : "Sınav")} · ${fmtShort(e.date)}</button>`; }).join("")}</div></label>` : ""}
        <label class="f"><span>Konular (her satıra bir tane)</span><textarea data-in="topics" rows="5" placeholder="Örn:\nGauss yasası\nPotansiyel\nManyetik alan">${esc(F.topics || "")}</textarea></label>`;
    } else if (F.type === "yazilim") {
      const sp = (S.projects?.list || []).filter((x) => x.type === "yazilim");
      body = `${sp.length ? `<label class="f"><span>Bir yazılım projene bağlı mı?</span>${seg("project", [["", "Hayır"], ...sp.map((x) => [x.id, x.icon + " " + x.name])], F.project || "")}</label>` : ""}
        <label class="f"><span>Ana özellikler (her satıra bir tane)</span><textarea data-in="features" rows="5" placeholder="Örn:\nGiriş ekranı\nSınav ekleme\nBildirimler">${esc(F.features || "")}</textarea></label>`;
    } else if (F.type === "aliskanlik") {
      body = `<label class="f"><span>Saati (isteğe bağlı)</span>${inp("time", "time")}</label><div class="note">Seçtiğin günlerde Bugün listende <b>${esc(F.title)}</b> görünür. İlerlemen, o günlerin kaçında yaptığına göre ölçülür.</div>`;
    } else {
      body = `<label class="f"><span>Aklına gelen parçalar (her satıra bir; boş bırakırsan genel bir şablon gelir)</span><textarea data-in="parts" rows="6" placeholder="Örn:\nAraştırma\nMalzeme al\nİlk taslak">${esc(F.parts || "")}</textarea></label>`;
    }
    return `${head(3, F.type === "aliskanlik" ? "Ne zaman?" : "Hangi parçalardan oluşuyor?", F.type === "aliskanlik" ? "" : "Sonraki adımda bunlardan bir plan önereceğim, istediğin gibi değiştirebilirsin.")}${body}${nav(F.type === "aliskanlik" ? "Devam" : "Planı öner")}`;
  }
  // 3: öneri + düzenleme
  const g = { ...F, milestones: F.ms || [] };
  if (F.type === "aliskanlik") return `${head(4, "Özet")}
    <div class="card"><b>${esc(F.title)}</b><p class="small muted" style="margin:6px 0 0">${esc(F.outcome || "")}</p><div class="chips mt"><span class="chip">${F.days.length ? F.days.map((d) => DAYS[d]).join(" ") : "Gün seçilmedi"}</span>${F.deadline ? `<span class="chip">${fmtShort(F.deadline)}'e kadar</span>` : ""}</div></div>
    ${nav(F.id ? "Kaydet" : "Hedefi oluştur")}`;
  const fz = feasibility(g, dkey());
  return `${head(4, "Önerilen plan", "Adımları değiştir, sil, ekle. Süreler tahmini; yaklaşık olması yeter.")}
    ${(F.ms || []).map((m, i) => `<div class="card mt msedit"><div class="row"><input type="text" class="grow" data-gm="${i}" value="${esc(m.title)}" style="font-weight:700"><button class="icon-btn" data-a="gm-del" data-i="${i}" aria-label="Kilometre taşını sil">✕</button></div>
      ${m.steps.map((s, j) => `<div class="row steprow"><input type="text" class="grow" data-gs="${i}.${j}.title" value="${esc(s.title)}"><select data-gs="${i}.${j}.min">${DUR.map(([v, l]) => `<option value="${v}" ${+s.min === v ? "selected" : ""}>${l}</option>`).join("")}</select><button class="btn sm ghost" data-a="gs-del" data-i="${i}" data-j="${j}" aria-label="Adımı sil" style="padding:6px 10px">✕</button></div>`).join("")}
      <button class="btn sm ghost block" data-a="gs-add" data-i="${i}" style="margin-top:6px">＋ Adım</button></div>`).join("")}
    <button class="btn ghost block mt" data-a="gm-add">＋ Kilometre taşı</button>
    <div class="card mt ${fz.ok ? "" : "warnbox"}" id="gw-fz">${fzHtml(fz)}</div>
    ${nav(F.id ? "Kaydet" : "Hedefi oluştur")}`;
}
function fzHtml(fz) {
  if (!fz.need) return `<span class="small muted">Henüz adım yok.</span>`;
  if (fz.have === null) return `<b>Toplam iş: ${hmGoal(fz.need)}</b><div class="tiny muted">Son tarih koyarsan yetişip yetişmeyeceğini hesaplarım.</div>`;
  return fz.ok ? `<b class="green">Yetişir ✓</b><div class="small" style="margin-top:4px">Toplam ${hmGoal(fz.need)} iş · son tarihe kadar ${fz.days} gün, ayırdığın süreyle ~${hmGoal(fz.have)} vaktin var.</div>`
    : `<b style="color:var(--warn)">Bu tempoyla yetişmiyor</b><div class="small" style="margin-top:4px">Toplam ${hmGoal(fz.need)} iş var, son tarihe kadar ~${hmGoal(fz.have)} ayırabiliyorsun. Seçenekler: haftada <b>${hmGoal(fz.perWeek)}</b> ayır, son tarihi ertele ya da birkaç adımı çıkar.</div>`;
}
function goalCard(g) {
  const k = dkey(), pr = gProgress(g), pc = gPace(g, k), T = GTYPES[g.type] || GTYPES.genel;
  const nx = nextSteps(g, 1)[0];
  const left = g.deadline ? daysBetweenG(k, g.deadline) : null;
  const habit = g.type === "aliskanlik";
  const hs = habit ? habitStats(g) : null;
  return `<button class="card mt" data-a="goal-open" data-id="${g.id}" style="width:100%;text-align:left;color:var(--ink)">
    <div class="row"><span style="font-size:24px;width:34px">${T.icon}</span><div class="grow"><b class="px-font" style="font-size:16px">${esc(g.title)}</b>
      <div class="tiny muted">${T.label}${left !== null ? ` · ${left >= 0 ? left + " gün kaldı" : "son tarih geçti"}` : ""}</div></div>
      ${g.status === "taslak" ? `<span class="pill" style="color:var(--acc)">Parçala</span>` : habit ? `<b class="px-font" style="font-size:18px;color:var(--acc)">%${hs.pct}</b>` : `<b class="px-font" style="font-size:18px;color:var(--acc)">%${pr}</b>`}</div>
    ${g.status === "taslak" ? `<p class="small muted" style="margin:8px 0 0">Bu hedef henüz parçalara bölünmedi. Dokun, birlikte bölelim.</p>`
      : habit ? `<div class="progress-mini mt"><div style="width:${hs.pct}%"></div></div><div class="tiny muted" style="margin-top:6px">Son 4 hafta: ${hs.done}/${hs.plan} gün · ${g.days.map((d) => DAYS[d]).join(" ")}</div>`
      : `<div class="progress-mini mt"><div style="width:${pr}%"></div></div>
        <div class="row between tiny" style="margin-top:6px"><span class="muted">${nx ? `Sıradaki: <b style="color:var(--ink)">${esc(nx.s.title)}</b>` : "Bütün adımlar bitti 🎉"}</span>
        ${pc ? `<span class="${pc.status === "geride" ? "red" : pc.status === "onde" ? "green" : "muted"}">${{ geride: `${hmGoal(pc.behind)} geride`, onde: "Önde", planda: "Planda", bitti: "Bitti" }[pc.status]}</span>` : ""}</div>`}
  </button>`;
}
const daysBetweenG = (a, b) => gDays(a, b);
const hmGoal = (m) => gHm(Math.round(m));
function habitStats(g) {
  const t = S.tasks.find((x) => x.id === g.taskId && !x.deletedAt);
  if (!t) return { pct: 0, done: 0, plan: 0 };
  let plan = 0, done = 0;
  for (let i = 0; i < 28; i++) { const k = addDaysK(dkey(), -i); if (k < (g.start || k)) break; if (scheduledOn(t, k)) { plan++; if (S.completions[k]?.[t.id] !== undefined) done++; } }
  return { plan, done, pct: plan ? Math.round((done / plan) * 100) : 0 };
}
function planGoals() {
  const gs = S.goals || [];
  const act = gs.filter((g) => g.status === "aktif" || g.status === "taslak"), rest = gs.filter((g) => g.status === "bitti" || g.status === "durdu");
  return `<div class="section-title"><h2>Hedefler</h2><button class="btn sm ghost" data-a="goal-new">＋ Hedef</button></div>
  ${act.length ? act.map(goalCard).join("") : `<div class="card empty"><div class="e">🎯</div>Büyük bir hedef ekle; birlikte parçalara bölelim, uygulama her gün sıradaki adımı önersin.<br><button class="btn sm mt" data-a="goal-new">＋ Hedef ekle</button></div>`}
  ${rest.length ? `<details class="mt2"><summary class="small muted" style="font-weight:700">Tamamlanan / durdurulan (${rest.length})</summary>${rest.map(goalCard).join("")}</details>` : ""}
  ${barrierSection()}<div style="height:8px"></div>`;
}
function goalView() {
  const g = goalById(F.gid); if (!g) return "";
  const k = dkey(), T = GTYPES[g.type] || GTYPES.genel, pr = gProgress(g), pc = gPace(g, k), fz = feasibility(g, k);
  const habit = g.type === "aliskanlik";
  const todayTasks = S.tasks.filter((t) => !t.deletedAt && t.goalStep && (t.date === k || !t.doneAt));
  return `<div class="row between"><div class="row" style="gap:10px"><span style="font-size:28px">${T.icon}</span><div><div class="label">${T.label}</div><h2 style="margin-top:2px">${esc(g.title)}</h2></div></div>
    <div class="row" style="gap:6px"><button class="icon-btn" data-a="goal-edit" aria-label="Düzenle">✎</button><button class="icon-btn" data-a="close-sheet" aria-label="Kapat">✕</button></div></div>
  ${g.outcome ? `<p class="small" style="margin:8px 0 0">🏁 ${esc(g.outcome)}</p>` : ""}
  ${g.status === "taslak" ? `<div class="card mt accent"><b>Henüz parçalara bölünmedi</b><p class="small muted" style="margin:6px 0 10px">Birkaç soruyla bölelim; sonra uygulama sana her gün sıradaki adımı önersin.</p><button class="btn block" data-a="goal-edit">Parçalara böl →</button></div>` : ""}
  ${habit ? (() => { const hs = habitStats(g); return `<div class="card mt"><div class="row between"><span class="label">Son 4 hafta</span><b>${hs.done}/${hs.plan} gün</b></div><div class="progress-mini mt"><div style="width:${hs.pct}%"></div></div><div class="tiny muted" style="margin-top:6px">${g.days.map((d) => DAYS_LONG[d]).join(", ")}${g.deadline ? ` · ${fmtDate(g.deadline)}'e kadar` : ""}</div></div>`; })()
    : g.status !== "taslak" ? `<div class="card mt"><div class="row between"><span class="label">İlerleme</span><b>%${pr} · ${hmGoal(gDone(g))} / ${hmGoal(gTotal(g))}</b></div><div class="progress-mini mt"><div style="width:${pr}%"></div></div>
      ${g.deadline ? `<div class="small" style="margin-top:8px">${fmtDate(g.deadline)} · ${Math.max(0, gDays(k, g.deadline))} gün kaldı${pc ? ` · <b class="${pc.status === "geride" ? "red" : pc.status === "onde" ? "green" : ""}">${{ geride: `${hmGoal(pc.behind)} geridesin`, onde: "plandan öndesin", planda: "plandasın", bitti: "bitti" }[pc.status]}</b>` : ""}</div>` : ""}
      ${!fz.ok ? `<div class="note mt" style="border-color:var(--warn)">Bu tempoyla yetişmiyor: haftada <b>${hmGoal(fz.perWeek)}</b> gerekiyor, şu an ${hmGoal(g.weeklyMin)} ayırıyorsun.</div>` : ""}</div>` : ""}
  ${g.milestones.map((m) => { const md = m.steps.filter((s) => s.done).length, open = md < m.steps.length; return `<div class="section-title"><h2>${esc(m.title)}</h2><span class="tiny muted">${md}/${m.steps.length}${m.due && open ? ` · ${fmtShort(m.due)}'e kadar` : ""}</span></div>
    ${m.steps.map((s) => { const inToday = todayTasks.some((t) => t.goalStep === s.id); return `<div class="quest ${s.done ? "done" : ""}" data-a="gstep" data-m="${m.id}" data-id="${s.id}"><div class="grow"><div class="t">${esc(s.title)}</div><div class="meta"><span>⏱ ${hmGoal(s.min)}</span>${s.done ? `<span>${fmtShort(dkey(new Date(s.done)))}</span>` : `<span class="xp-tag">+${stepXp(s.min)} XP</span>`}</div></div>
      ${s.done ? `<div class="check">✓</div>` : inToday ? `<span class="pill green">Bugünde</span>` : `<button class="btn sm ghost" data-a="gstep-today" data-m="${m.id}" data-id="${s.id}" style="white-space:nowrap">＋ Bugün</button>`}</div>`; }).join("")}`; }).join("")}
  ${g.status !== "taslak" ? `<div class="row mt2"><button class="btn ghost grow" data-a="goal-status" data-v="${g.status === "aktif" ? "durdu" : "aktif"}">${g.status === "aktif" ? "Durdur" : "Devam ettir"}</button>${g.status !== "bitti" ? `<button class="btn ghost grow" data-a="goal-status" data-v="bitti">Tamamlandı 🏁</button>` : ""}</div>` : ""}
  <button class="btn danger block mt" data-a="del-goal">Hedefi sil</button><div style="height:16px"></div>`;
}
// Bugün: hedeflerden sıradaki adım önerisi (planlayıcı gelene kadar)
function goalSuggestCard() {
  const k = dkey();
  const inTasks = new Set(S.tasks.filter((t) => !t.deletedAt && t.goalStep && !t.doneAt).map((t) => t.goalStep));
  // her kilometre taşında sıra önemli: taşın ilk açık adımı zaten bugündeyse o taşı atla
  const pick = (g) => { for (const m of g.milestones) { const s = m.steps.find((x) => !x.done); if (!s) continue; if (inTasks.has(s.id)) continue; return { g, m, s }; } return null; };
  const list = (S.goals || []).filter((g) => g.status === "aktif").map((g) => ({ g, u: urgency(g, k) })).filter((x) => x.u > 0).sort((a, b) => b.u - a.u)
    .map((x) => pick(x.g)).filter(Boolean).slice(0, 2);
  const drafts = (S.goals || []).filter((g) => g.status === "taslak");
  if (!list.length && !drafts.length) return "";
  return `<div class="section-title"><h2>Hedeflerinden</h2><button class="btn sm ghost" data-a="go-goals">Tümü</button></div>
  ${list.map(({ g, m, s }) => `<div class="quest"><div class="bar" style="background:var(--acc)"></div><div class="ic">${(GTYPES[g.type] || GTYPES.genel).icon}</div><div class="grow"><div class="t">${esc(stepLabel(m, s))}</div><div class="meta"><span>${esc(g.title)}</span><span>⏱ ${hmGoal(s.min)}</span>${g.deadline ? `<span>${Math.max(0, gDays(k, g.deadline))} gün</span>` : ""}</div></div>
    <button class="btn sm" data-a="gstep-today" data-g="${g.id}" data-m="${m.id}" data-id="${s.id}">＋ Bugün</button></div>`).join("")}
  ${drafts.length ? `<button class="card row mt" data-a="goal-open" data-id="${drafts[0].id}" style="width:100%;text-align:left;color:var(--ink)"><span style="font-size:20px">🧩</span><div class="grow"><b>${drafts.length} hedefin parçalanmayı bekliyor</b><div class="tiny muted">${esc(drafts.map((d) => d.title).join(", "))}</div></div><span class="muted">›</span></button>` : ""}`;
}
const stepLabel = (m, s) => (s.title.length > 18 || s.title.toLocaleLowerCase("tr").includes(m.title.toLocaleLowerCase("tr")) || /^(adımlar|başlangıç|ana iş|bitiriş)$/i.test(m.title) ? s.title : `${m.title} · ${s.title}`);
function findStep(stepId) {
  for (const g of S.goals || []) for (const m of g.milestones) { const s = m.steps.find((x) => x.id === stepId); if (s) return { g, m, s }; }
  return null;
}
function syncHabitTask(g) {
  let t = S.tasks.find((x) => x.id === g.taskId);
  const days = [...(g.days || [])].sort();
  const data = { title: g.title, icon: "🔁", cat: CAT_OF_STAT[g.stat] || "kisisel", diff: 2, type: days.length === 7 ? "daily" : "weekly", days: days.length === 7 ? [] : days, time: g.time || "", goal: g.id, deletedAt: g.status === "aktif" ? null : t?.deletedAt || dkey() };
  if (t) { if (t.keepTitle) { delete data.title; delete data.icon; delete data.cat; delete data.diff; } Object.assign(t, data); }
  else { t = { id: uid(), createdAt: dkey(), date: null, ...data }; S.tasks.push(t); g.taskId = t.id; }
}

const STAT_ICON = { zihin: "🧠", beden: "💪", odak: "🎯", zanaat: "🛠️", ruh: "🌿", duzen: "🧹", irade: "🛡️" };
const CAT_OF_STAT = { zihin: "ders", beden: "spor", odak: "kisisel", zanaat: "proje", ruh: "kisisel", duzen: "ev", irade: "kisisel" };

/* ---------- Günlük planlayıcı ---------- */
function planItems(k = dkey()) {
  const comp = S.completions[k] || {};
  const fm = finalModeOn(k);
  const items = [];
  for (const t of todaysTasks(k)) {
    if (comp[t.id] !== undefined) continue;
    const g = t.goal && goalById(t.goal);
    let kind = t.type === "once" ? "once" : t.type === "range" ? "range" : "recurring", dl = null;
    if (t.type === "once") dl = { date: t.due || t.date || k, label: t.due ? "Son tarih" : "" };
    if (t.type === "range") dl = { date: addDaysK(t.to, 1), label: t.examId ? "Sınav" : "Bitiş" };
    if (t.goalStep) { const f = findStep(t.goalStep); const d = [f?.m.due, f?.g.deadline].filter(Boolean).sort()[0]; if (d) dl = { date: d, label: f.g.title }; }
    if (kind === "recurring") dl = { date: k, label: "" };
    const de = durEst(t);
    const it = { t: de.ratio ? { ...t, min: de.min } : t, kind, dl, goalTitle: g ? g.title : "" };
    if (de.ratio) it.boostWhy = { ic: "⏱", txt: `Süre ${durTxt(de.base)} yerine ${durTxt(de.min)} sayıldı (geçmiş kayıtlarına göre)` };
    if (t.examId) { const e = S.school.exams.find((x) => x.id === t.examId); const td = e?.topics?.length ? studyToday(e, k) : null; if (td) { const m = dayMinutes(td); if (!m) continue; it.t = { ...t, min: m }; } }
    if (it.boostWhy) it.note = it.boostWhy;
    if (fm) {
      if (t.examId || t.cat === "ders") it.boost = { v: 2, ic: "🎓", txt: "Final modu: ders öne alındı" };
      else if ((t.cat === "proje" || t.cat === "takim") && !t.imp && kind !== "once") it.mult = { v: 0.6, ic: "🎓", txt: "Final modu: ertelenebilir iş, geriye alındı" };
    }
    items.push(it);
  }
  const p = S.fitness.program;
  if (p && isTrainingDay(k) && !sessionOn(k) && !S.fitness.active) {
    const w = p.workouts[p.next % p.workouts.length];
    items.push({ t: { id: "__workout", title: `Antrenman: ${w.name}`, icon: "🏋️", diff: 3, min: p.minutes || 45, cat: "spor" }, kind: "workout", dl: { date: k, label: "" } });
  }
  return items;
}
function dayWindow(k = dkey()) {
  const wake = toMinP(targetWake()) ?? 480;
  let bed = toMinP(targetBed() || "00:00");
  if (bed <= wake) bed += 1440;
  let from = wake;
  if (k === dkey()) { const n = new Date(); const now = n.getHours() * 60 + n.getMinutes(); const adj = now < 240 ? now + 1440 : now; from = Math.max(wake, Math.ceil(adj / 5) * 5); }
  return { from, to: bed - 30 };
}
function dayBusy(k = dkey()) {
  const busy = [];
  for (const x of classesOn(S.school, k)) if (x.course.attend !== false) busy.push({ s: toMinP(x.slot.s), e: toMinP(x.slot.e), label: x.course.code || x.course.name, kind: "ders", icon: "📚" });
  for (const e of S.school?.exams || []) if (e.date === k && e.time) { const c = S.school.courses.find((x) => x.id === e.courseId); busy.push({ s: toMinP(e.time), e: toMinP(e.time) + 120, label: `${c ? c.code || c.name : ""} sınavı`, kind: "sinav", icon: "📝" }); }
  return busy;
}
let _plan = null;
function todayPlan() {
  const k = dkey(), stamp = k + "|" + new Date().getHours() + "|" + JSON.stringify(S.completions[k] || {}) + S.tasks.length;
  if (_plan?.stamp === stamp) return _plan;
  let sorted = planOrder(planItems(k), k);
  const mo = S.manualOrder?.[k];
  if (mo?.length) {
    const pos = (id) => { const i = mo.indexOf(id); return i < 0 ? 999 : i; };
    sorted = [...sorted].sort((a, b) => pos(a.t.id) - pos(b.t.id));
    sorted.forEach((x) => { if (mo.includes(x.t.id)) x.reasons.unshift({ ic: "✋", txt: "Sırayı sen belirledin" }); });
  }
  const lp = learnedPeak(), pk = lp ? [lp.from, lp.to] : PEAK_WINDOWS[S.me?.peak] || null;
  const day = buildDay(sorted, { busy: dayBusy(k), ...dayWindow(k), peak: pk ? [pk[0] * 60, pk[1] * 60] : null });
  _plan = { stamp, sorted, day };
  return _plan;
}
const topReason = (x) => (x.reasons[0] ? `${x.reasons[0].ic} ${x.reasons[0].txt.replace(/^Hedefine hizmet ediyor: /, "")}` : "");
function planSection(only) {
  const k = dkey(), comp = S.completions[k] || {};
  const plan = todayPlan();
  const mode = only || S.prefs.planMode || "sira";
  const done = todaysTasks(k).filter((t) => comp[t.id] !== undefined);
  const over = plan.day.need > plan.day.avail && plan.sorted.length;
  const overdue = plan.sorted.filter((x) => x.overdue && x.kind === "once").length;
  const head = only ? "" : `<div class="section-title planhead"><h2>Bugün</h2><div class="row" style="gap:6px"><div class="seg tabs mini">${[["sira", "Sıra"], ["saat", "Saat"]].map(([v, l]) => `<button data-a="plan-mode" data-v="${v}" class="${mode === v ? "on" : ""}">${l}</button>`).join("")}</div>${plan.sorted.length > 1 ? `<button class="btn sm ghost" data-a="plan-reorder" style="padding:6px 10px" aria-label="Sırayı düzenle">↕️</button><button class="btn sm ghost" data-a="plan-why" style="padding:6px 10px">Neden?</button>` : ""}</div></div>`;
  const warn = (overdue && !S.repairSeen?.[k]) || over
    ? `<div class="card mt warnbox"><div class="row"><div class="grow"><b>${overdue ? `Önceki günlerden ${overdue} iş kaldı` : "Bugün sığmıyor"}</b><div class="tiny muted">${over ? `~${hmGoal(plan.day.need)} iş var, boş vaktin ~${hmGoal(plan.day.avail)}. ` : ""}Hangisi hangi güne kaysın, birlikte bakalım.</div></div><button class="btn sm" data-a="plan-repair">Planı düzenle</button></div></div>` : "";
  if (mode === "saat") {
    const rows = plan.day.blocks.map((b) => {
      const time = `<div class="tl-time">${fmtP(b.s)}<br><span>${fmtP(b.e)}</span></div>`;
      if (b.busy) return `<div class="tl-row">${time}<div class="tl-busy grow">${b.busy.icon} ${esc(b.busy.label)}</div></div>`;
      if (b.it.kind === "workout") return `<div class="tl-row">${time}<div class="grow"><div class="quest" data-a="start-workout"><div class="bar" style="background:var(--ok)"></div><div class="ic">🏋️</div><div class="grow"><div class="t">${esc(b.it.t.title)}</div><div class="meta"><span>⏱ ${hmGoal(b.it.min)}</span></div></div><span class="btn sm gold">Başla</span></div></div></div>`;
      return `<div class="tl-row">${time}<div class="grow">${questHtml(b.it.t, undefined, { why: topReason(b.it), menu: true })}</div></div>`;
    });
    // boşluklar
    const gaps = plan.day.gaps.filter((g) => g.e - g.s >= 30).map((g) => ({ s: g.s, html: `<div class="tl-row tl-gap"><div class="tl-time">${fmtP(g.s)}</div><div class="grow tiny muted">☕ boş · ${hmGoal(g.e - g.s)}</div></div>` }));
    const all = [...plan.day.blocks.map((b, i) => ({ s: b.s, html: rows[i] })), ...gaps].sort((a, b) => a.s - b.s).map((x) => x.html).join("");
    return `${head}${warn}<div class="timeline">${all || `<div class="card small muted">Bugün planlanacak bir şey kalmadı.</div>`}</div>
      ${plan.day.unplaced.length ? `<div class="section-title"><h2>Sığmayanlar</h2><span class="tiny muted">${plan.day.unplaced.length}</span></div>${plan.day.unplaced.map((x) => (x.kind === "workout" ? "" : questHtml(x.t, undefined, { why: topReason(x) }))).join("")}` : ""}
      ${done.map((t) => questHtml(t, comp[t.id])).join("")}
      <div class="row mt"><button class="btn ghost sm grow" data-a="add-task">＋ Bugüne ekle</button><button class="btn ghost sm grow" data-a="text-plan">✍️ Yazarak ekle</button></div>`;
  }
  const open = plan.sorted.filter((x) => x.kind !== "workout");
  return `${head}${warn}${open.map((x, i) => questHtml(x.t, undefined, { num: i + 1, why: topReason(x), menu: true })).join("")}${done.map((t) => questHtml(t, comp[t.id])).join("")}
    ${!open.length && !done.length ? `<div class="card empty"><div class="e">🗡️</div>Bugün için görev yok.</div>` : ""}
    <div class="row mt"><button class="btn ghost sm grow" data-a="add-task">＋ Bugüne ekle</button><button class="btn ghost sm grow" data-a="text-plan">✍️ Yazarak ekle</button></div>`;
}
function planWhyView() {
  const plan = todayPlan();
  const max = Math.max(...plan.sorted.map((x) => x.score), 1);
  return `<div class="row between"><h2>Neden bu sırada?</h2><button class="icon-btn" data-a="close-sheet" aria-label="Kapat">✕</button></div>
  <p class="small muted">Sıra: önce gecikmiş işler, sonra <b>(önem + son tarih yakınlığı) ÷ süre</b> puanı yüksek olanlar. Kısa ve acil işler öne, uzun işler enerjinin yüksek olduğu saate gider.</p>
  ${plan.sorted.map((x, i) => `<div class="card mt"><div class="row between"><b>${i + 1}. ${esc(x.t.title)}</b><span class="tiny muted">${hmGoal(x.min)}</span></div>
    <div class="progress-mini mt"><div style="width:${Math.round((x.score / max) * 100)}%"></div></div>
    <ul class="list-plain small" style="margin-top:8px">${x.reasons.length ? x.reasons.map((r) => `<li>${r.ic} ${esc(r.txt)}</li>`).join("") : `<li class="muted">Özel bir aciliyeti yok; boşluğa göre yerleşti.</li>`}</ul></div>`).join("")}
  <p class="tiny muted mt">Bir görevi "⭐ Önemli" yapmak ya da süresini girmek sırayı değiştirir (görevi düzenle).</p><div style="height:12px"></div>`;
}
function repairView() {
  const k = dkey(), cap = +(F.dayCap || S.prefs.dayCap || 180);
  const plan = todayPlan();
  const movable = plan.sorted.filter((x) => x.kind === "once");
  const fixedToday = plan.sorted.filter((x) => x.kind !== "once").reduce((a, x) => a + x.min, 0);
  const todayFree = Math.max(0, plan.day.freeMin + plan.day.need - plan.day.unplaced.reduce((a, x) => a + x.min, 0) - fixedToday);
  const usedFor = (d) => (d === k ? 0 : S.tasks.filter((t) => !t.deletedAt && t.type === "once" && t.date === d && !t.doneAt).reduce((a, t) => a + estMin(t), 0));
  const capFor = (d) => (d === k ? Math.min(todayFree, cap) : cap);
  F.moves = repairProposal(movable, k, capFor, usedFor);
  F.mvOver ||= {};
  for (const mv of F.moves) if (F.mvOver[mv.x.t.id]) mv.to = F.mvOver[mv.x.t.id];
  const label = (d) => (d === k ? "Bugün" : d === addDaysK(k, 1) ? "Yarın" : fmtDate(d).split(" ").slice(0, 3).join(" "));
  return `<div class="row between"><h2>Planı düzenle</h2><button class="icon-btn" data-a="close-sheet" aria-label="Kapat">✕</button></div>
  <p class="small muted">Önerim aşağıda. Onaylamadan hiçbir şey değişmez. Sıra yine önem ve son tarihe göre; hiçbir iş son tarihinden sonraya atılmaz.</p>
  <label class="f"><span>Bir günde bu tür işlere ne kadar ayırabilirsin?</span>${seg("dayCap", [["60", "1 sa"], ["120", "2 sa"], ["180", "3 sa"], ["240", "4 sa"], ["360", "6 sa"]], String(cap))}</label>
  <div class="card mt"><ul class="list-plain">${F.moves.map((mv) => `<li class="row between small"><span><b>${esc(mv.x.t.title)}</b><br><span class="muted">${hmGoal(mv.x.min)}${mv.x.dl && mv.x.dl.label ? ` · ${esc(mv.x.dl.label)}` : ""}</span></span>
    <span class="right"><select data-mv="${mv.x.t.id}" class="mvsel">${Array.from({ length: 10 }, (_, i) => addDaysK(k, i)).map((d) => `<option value="${d}" ${d === mv.to ? "selected" : ""}>${label(d)}${mv.x.dl?.date && mv.x.dl.date >= k && d > mv.x.dl.date ? " ⚠️" : ""}</option>`).join("")}</select>${mv.tight ? `<br><span class="tiny" style="color:var(--warn)">son tarihine sıkışık</span>` : ""}</span></li>`).join("") || `<li class="muted small">Kaydırılacak tek seferlik iş yok.</li>`}</ul></div>
  <p class="tiny muted">Önerilen günü beğenmezsen yandaki listeden kendin seç.</p>
  <p class="tiny muted mt">Tekrar eden görevler (her gün / belirli günler) ve sınav hazırlıkları kaydırılmaz; bunlar kendi günlerinde kalır.</p>
  <button class="btn block mt2" data-a="repair-apply">Onayla</button>
  <button class="btn ghost block mt" data-a="repair-skip">Bugün böyle kalsın</button><div style="height:12px"></div>`;
}

/* ---------- Engel analizi ---------- */
function barriersEnsure() {
  if (!S.barriers) {
    S.barriers = (S.me?.wants || []).map((w) => ({ id: uid(), title: w.title, blocker: w.blocker || "baslama", created: dkey(), checks: [], plan: null, status: "acik" }));
  }
  return S.barriers;
}
const barById = (id) => (S.barriers || []).find((b) => b.id === id);
function barTaskStats(b) {
  const lower = b.title.toLocaleLowerCase("tr");
  const ts = S.tasks.filter((t) => (t.barrierId === b.id || t.title.toLocaleLowerCase("tr").startsWith(lower)) && !t.deletedAt);
  if (!ts.length) return null;
  let plan = 0, done = 0;
  for (let i = 1; i <= 14; i++) { const k = addDaysK(dkey(), -i); for (const t of ts) if (t.createdAt <= k && scheduledOn(t, k)) { plan++; if (S.completions[k]?.[t.id] !== undefined) done++; } }
  return { plan, done, time: ts.some((t) => t.time) };
}
function freeEvenings() {
  let free = 0, freeMin = 0;
  for (let i = 0; i < 7; i++) {
    const k = addDaysK(dkey(), i);
    const w = dayWindow(addDaysK(dkey(), i + 7)); // saat kısıtı olmayan pencere (bugün değil)
    const from = Math.max(w.from, 18 * 60), to = Math.min(w.to, 23 * 60);
    if (to <= from) continue;
    const items = planOrder(planItems(k).filter((x) => x.kind !== "once" || x.t.date === k), k);
    const d = buildDay(items, { busy: dayBusy(k), from, to });
    freeMin += d.freeMin;
    if (d.freeMin >= 90) free++;
  }
  return { free, freeMin, total: 7 };
}
function barCtx(b) {
  let social = null, sleep = null;
  if (S.free?.on?.sosyal) { const v = [...Array(7)].map((_, i) => S.free.log[addDaysK(dkey(), -i)]?.sosyal).filter((x) => x != null); if (v.length) social = v.reduce((a, x) => a + x, 0) / v.length; }
  if (S.health) { const n = [...Array(7)].map((_, i) => S.health.sleep.log[addDaysK(dkey(), -i)]).filter(Boolean); if (n.length) sleep = n.reduce((a, e) => a + sleepMin(e), 0) / n.length; }
  return { tasks: barTaskStats(b), evenings: S.school?.courses?.length || S.tasks.length ? freeEvenings() : null, social, sleep, sleepGoal: sleepGoal() };
}
function barPlanStats(b) {
  const t = b.plan && S.tasks.find((x) => x.id === b.plan.taskId && !x.deletedAt);
  if (!t) return null;
  let plan = 0, done = 0;
  for (let i = 0; i < 14; i++) { const k = addDaysK(dkey(), -i); if (k < b.plan.from) break; if (scheduledOn(t, k) && (k < dkey() || S.completions[k]?.[t.id] !== undefined)) { plan++; if (S.completions[k]?.[t.id] !== undefined) done++; } }
  return { plan, done, pct: plan ? Math.round((done / plan) * 100) : null };
}
function barrierSection() {
  const bs = barriersEnsure().filter((b) => b.status !== "birakildi");
  return `<div class="section-title"><h2>İsteyip yapamadıklarım</h2><button class="btn sm ghost" data-a="bar-new">＋</button></div>
  ${bs.length ? bs.map((b) => {
    const ps = barPlanStats(b), C = COMB[b.real || b.blocker] || COMB.motivasyon;
    const needRecheck = ps && ps.plan >= 3 && ps.pct < 40;
    return `<button class="card mt" data-a="bar-open" data-id="${b.id}" style="width:100%;text-align:left;color:var(--ink)">
      <div class="row between"><b class="px-font" style="font-size:15.5px">${esc(b.title)}</b>${b.plan ? (needRecheck ? `<span class="pill" style="color:var(--warn)">Tekrar bakalım</span>` : `<span class="pill green">Planlı</span>`) : `<span class="pill" style="color:var(--acc)">İncele</span>`}</div>
      <div class="chips" style="margin-top:8px"><span class="chip">Dediğin: ${BLOCKERS[b.blocker] || b.blocker}</span>${b.real && b.real !== b.blocker ? `<span class="chip">Asıl engel: <b>${BLOCKERS[b.real]}</b></span>` : ""}<span class="chip" style="color:${C.color}">${C.tag}</span></div>
      ${b.plan ? `<div class="tiny muted" style="margin-top:8px">${esc(barSentence(b.plan, b.title))}${ps && ps.plan ? ` · ${ps.done}/${ps.plan} kez yaptın` : ""}</div>` : ""}</button>`;
  }).join("") : `<div class="card small muted">Yapmak isteyip bir türlü yapamadığın şeyleri ve sence sebebini ekle; sebebin gerçekten engel mi, birlikte bakalım.</div>`}`;
}
function barSentence(p, title) {
  const days = (p.days || []).length === 7 ? "Her gün" : (p.days || []).map((d) => DAYS[d]).join(", ");
  const when = [days, p.time ? `${p.time}'de` : "", p.situation ? p.situation.toLocaleLowerCase("tr") : ""].filter(Boolean).join(" ");
  return `${when}: ${p.step || title} (${p.min} dk)`;
}
function barView() {
  const b = barById(F.bid); if (!b) return "";
  const step = F.bp || 0;
  const head = (title) => `<div class="row between"><div><div class="label">Engel analizi · ${step + 1}/3</div><h2 style="margin-top:4px">${title}</h2></div><button class="icon-btn" data-a="close-sheet" aria-label="Kapat">✕</button></div><div class="qprog">${[0, 1, 2].map((i) => `<i class="${i <= step ? "on" : ""}"></i>`).join("")}</div>`;
  if (step === 0) {
    const ev = F.ev || (F.ev = evidence(b.blocker, barCtx(b)));
    return `${head(esc(b.title))}
    <div class="chips"><span class="chip">Senin sebebin: <b>${BLOCKERS[b.blocker]}</b></span><span class="chip" style="color:${COMB[b.blocker]?.color}">${COMB[b.blocker]?.tag}</span></div>
    <div class="card mt"><div class="label">Verilerin ne diyor?</div>${ev.facts.length ? `<ul class="list-plain small" style="margin-top:6px">${ev.facts.map((f) => `<li>• ${esc(f)}</li>`).join("")}</ul>` : `<p class="small muted" style="margin:6px 0 0">Bu konuda henüz yeterli veri yok. Uygulamayı kullandıkça daha net göreceğim.</p>`}</div>
    <div class="card mt accent"><p style="margin:0;font-size:15.5px;line-height:1.45">${esc(ev.question)}</p></div>
    <div class="stack mt">${ev.options.map(([v, l]) => `<button class="btn opt ${F.real === v ? "" : "ghost"} block" data-a="bar-real" data-v="${v}" style="text-align:left;justify-content:flex-start">${esc(l)}</button>`).join("")}</div>
    <p class="tiny muted mt">Doğru ya da yanlış cevap yok. Amaç sebebi doğru bulmak; çünkü "vakit yok" ile "başlamak zor" farklı çözümler ister.</p><div style="height:12px"></div>`;
  }
  if (step === 1) {
    const r = F.real || b.blocker;
    return `${head("Neden istiyorsun?")}
    <div class="note">Asıl engel: <b>${BLOCKERS[r]}</b> · ${COMB[r]?.tag}<br><span class="small">${STRATEGY[r]}</span></div>
    <label class="f mt"><span>Bunu yaptığında ne kazanacaksın, nasıl hissedeceksin? (tek cümle)</span><textarea data-in="why" rows="2" placeholder="Örn: Kafamı boşaltırım, ellerimle bir şey üretmiş olurum">${esc(F.why || "")}</textarea></label>
    <label class="f"><span>Seni en çok ne durduracak? (kendi cümlenle)</span><textarea data-in="obstacle" rows="2" placeholder="Örn: Eve gelince telefona dalıyorum">${esc(F.obstacle || "")}</textarea></label>
    <p class="tiny muted">Önce kazancı, sonra engeli düşünmek (WOOP yöntemi) hedefe bağlılığı artırıyor.</p>
    <div class="row mt2"><button class="btn ghost" data-a="bar-prev">‹ Geri</button><button class="btn grow" data-a="bar-next">Devam</button></div><div style="height:12px"></div>`;
  }
  const p = { days: F.days, time: F.time, situation: F.situation, step: F.step, min: +F.min };
  return `${head("Eğer… o zaman…")}
    <p class="small muted">Engeline karşı küçük ve net bir plan: ne zaman, nerede, ilk adım ne?</p>
    <label class="f"><span>Hangi günler?</span>${daysSeg("days", F.days)}</label>
    <div class="row"><label class="f grow"><span>Saat (isteğe bağlı)</span>${inp("time", "time")}</label></div>
    <label class="f"><span>Ya da bir duruma bağla</span>${seg("situation", [["", "Yok"], ...SITUATIONS.map((x) => [x, x])], F.situation || "")}</label>
    <label class="f"><span>İlk adım (gülünç derecede küçük olsun)</span>${inp("step", "text", "Örn: Boyaları masaya çıkar ve 10 dk başla")}</label>
    <label class="f"><span>Kaç dakika?</span>${seg("min", [["5", "5 dk"], ["10", "10 dk"], ["15", "15 dk"], ["30", "30 dk"], ["45", "45 dk"]], F.min)}</label>
    <div class="card mt accent"><div class="label">Planın</div><b style="font-size:15.5px">${esc(barSentence(p, b.title))}</b></div>
    <p class="tiny muted">Seçtiğin günlerde Bugün listende görünür${F.time ? " ve o saatte bildirim gelir" : ""}. 2 hafta sonra işe yarayıp yaramadığına birlikte bakarız.</p>
    <div class="row mt2"><button class="btn ghost" data-a="bar-prev">‹ Geri</button><button class="btn grow" data-a="bar-save">Planı kur</button></div>
    ${b.plan ? `<button class="btn ghost block mt" data-a="bar-plan-off">Planı kaldır</button>` : ""}
    <button class="btn danger block mt" data-a="bar-del">Listeden çıkar</button><div style="height:12px"></div>`;
}
function barNewForm() {
  return `<div class="row between"><h2>İsteyip yapamadığım</h2><button class="icon-btn" data-a="close-sheet" aria-label="Kapat">✕</button></div>
  <label class="f"><span>Ne?</span>${inp("title", "text", "Örn: Ahşap boyama")}</label>
  <label class="f"><span>Sence neden yapamıyorsun?</span><div class="seg grid4">${Object.entries(BLOCKERS).map(([k, l]) => `<button data-a="seg" data-k="blocker" data-v="${k}" class="${F.blocker === k ? "on" : ""}">${l}</button>`).join("")}</div></label>
  <button class="btn block mt2" data-a="bar-add">Ekle ve incele</button><div style="height:12px"></div>`;
}
function barNudgeCard() {
  const bs = (S.barriers || []).filter((b) => b.status !== "birakildi");
  const todo = bs.find((b) => !b.plan) || bs.find((b) => { const ps = barPlanStats(b); return ps && ps.plan >= 3 && ps.pct < 40; });
  if (!todo || ![0, 3].includes(new Date().getDay()) || S.barSeen?.[dkey()]) return "";
  return `<button class="card row mt" data-a="bar-open" data-id="${todo.id}" style="width:100%;text-align:left;color:var(--ink)"><span style="font-size:20px">🔍</span><div class="grow"><b>${esc(todo.title)}</b><div class="tiny muted">${todo.plan ? "Planın pek işlemedi; engeline tekrar bakalım mı?" : `"${BLOCKERS[todo.blocker]}" demiştin. 2 dakikada birlikte bakalım mı?`}</div></div><span class="muted">›</span></button>`;
}

/* ---------- Kullanım kılavuzu (tanıtım turu) ---------- */
const TOUR = [
  { tab: "today", title: "Bir Ben'e hoş geldin 👋", text: "Burası hayatını bir oyun gibi yönettiğin yer: görevleri bitirdikçe XP kazanır, level atlar, karakterini ve odanı geliştirirsin. 1 dakikalık turda her şeyin yerini göstereyim." },
  { tab: "today", sel: ".room", title: "Karakterin ve odan", text: "Level, seri ve kalkanın burada. Level atladıkça odana eşya gelir; Level 4'te bir evcil hayvan seni bekliyor. Karakterine dokunarak görünüşünü değiştirebilirsin." },
  { tab: "today", sel: ".planhead", title: "Bugünün planı", text: "Görevlerin önem, son tarih ve süreye göre sıralanır: 1 numaradan başla. \"Neden?\" sıranın sebebini, \"Saat\" ise günü derslerinin arasına saat saat yerleştirilmiş hâlini gösterir." },
  { tab: "today", sel: ".quest[data-a=toggle]", title: "Tikle, XP kazan", text: "Bir görevi bitirince üstüne dokun. Yanlışlıkla mı dokundun? Altta 5 saniye \"Geri al\" çıkar. Günün %60'ını bitirirsen serin devam eder." },
  { tab: "today", sel: "#tabbar .plus", title: "Hızlı ekle", text: "Ortadaki ＋ ile görev, harcama, ödül gibi şeyleri hızlıca eklersin. Görev eklerken \"ne kadar sürer\" ve \"önemli mi\" dersen planlayıcı daha iyi sıralar." },
  { tab: "tasks", planTab: "hafta", sel: ".seg.tabs", title: "Plan sekmesi", text: "Hafta: günlerin ajandası. Görev: bütün görevlerin. Hedef: büyük hedeflerin. Okul: ders programı, devamsızlık, sınavlar. Proje: kendi projelerin." },
  { tab: "tasks", planTab: "hedef", sel: "[data-a=goal-new]", title: "Hedefler", text: "3 aylık bir hedef ekle; birkaç soruyla birlikte parçalara bölelim. Uygulama son tarihe yetişip yetişmeyeceğini hesaplar ve her gün sıradaki adımı önerir. Altta \"isteyip yapamadıkların\" için engel analizi var." },
  { tab: "tasks", planTab: "okul", sel: ".seg.tabs button[data-v=okul]", title: "Okul", text: "Ders programını, dönem tarihlerini ve sınavlarını gir. Derse gittiğini işaretlersin; uygulama kaç saat daha kaçırabileceğini ve sınavlara kaç gün kaldığını söyler, sınav hazırlığını plana ekler." },
  { tab: "fit", fitTab: "spor", sel: ".seg.tabs", title: "Takip", text: "Spor: kısa bir testle sana özel ev antrenmanı ve koşu takibi. Uyku: yatış/kalkış ve uyku hesaplayıcı. İlaç: hatırlatıcı. Özgürlük: sigara, sosyal medya gibi alışkanlıklardan uzaklaşma (cezasız)." },
  { tab: "me", sel: "[data-a=go-wallet]", title: "Ben", text: "Karakter testi (uygulamayı sana göre ayarlar), haftalık rapor, Cüzdan, Garaj, Odam ve ayarlar burada. Bildirimleri ve bulut yedeğini de buradan açarsın." },
  { tab: "today", final: true, title: "Başlamak için 3 şey", text: "" },
];
function tourStart(i = 0) { UI.tour = i; tourGo(); }
function tourGo() {
  const st = tourSteps()[UI.tour];
  if (!st) return tourEnd();
  closeSheet?.();
  UI.tab = st.tab;
  if (st.planTab) UI.planTab = st.planTab;
  if (st.fitTab) UI.fitTab = st.fitTab;
  UI.todayList = !!st.list;
  render();
  scrollTo(0, 0);
  drawTour();
}
function tourEnd() {
  UI.tour = null; S.prefs.tourDone = 1; save();
  document.getElementById("tour")?.remove();
  render(); scrollTo(0, 0);
}
function drawTour() {
  document.getElementById("tour")?.remove();
  if (UI.tour == null) return;
  const st = tourSteps()[UI.tour], n = tourSteps().length;
  const el = document.createElement("div");
  el.id = "tour";
  const target = st.sel ? document.querySelector(st.sel) : null;
  const body = st.final ? `<ul class="list-plain small" style="margin:6px 0 0">
      <li>🧭 <b>Karakter testini çöz</b> (~10 dk): sınıfın, XP kuralların ve sana özel öneriler çıkar.</li>
      <li>🔔 <b>Ben → Bildirimler:</b> ders, ilaç, görev hatırlatmaları için.</li>
      <li>☁️ <b>Ben → Bulut:</b> hesap aç; verilerin telefon değişse de kaybolmaz.</li></ul>
      <p class="tiny muted" style="margin:8px 0 0">Bu turu istediğin zaman Ben → 📖 Kullanım kılavuzu'ndan tekrar açabilirsin.</p>` : `<p style="margin:6px 0 0;font-size:15px;line-height:1.45">${st.text}</p>`;
  el.innerHTML = `<div class="tour-block"></div>${target ? `<div class="tour-spot"></div>` : ""}
    <div class="tour-card"><div class="row between"><span class="label">${UI.tour + 1} / ${n}</span><button class="tour-skip" data-a="tour-end">Turu geç</button></div>
      <b class="px-font" style="font-size:16.5px;display:block;margin-top:6px">${st.title}</b>${body}
      <div class="row mt">${UI.tour ? `<button class="btn ghost" data-a="tour-prev">‹ Geri</button>` : ""}<button class="btn grow" data-a="${st.final ? (S.me?.done ? "tour-end" : "tour-test") : "tour-next"}">${st.final ? (S.me?.done ? "Bitir" : "Teste başla 🧭") : "İleri ›"}</button></div></div>`;
  if (!target) el.classList.add("dim");
  document.body.appendChild(el);
  if (target) {
    target.scrollIntoView({ block: "center", behavior: "instant" });
    const place = () => {
      const r = target.getBoundingClientRect(), pad = 6;
      const spot = el.querySelector(".tour-spot"), card = el.querySelector(".tour-card");
      Object.assign(spot.style, { left: r.left - pad + "px", top: r.top - pad + "px", width: r.width + pad * 2 + "px", height: r.height + pad * 2 + "px" });
      const low = r.top + r.height / 2 > innerHeight * 0.55;
      card.classList.toggle("top", low);
    };
    requestAnimationFrame(place); setTimeout(place, 120);
  }
}
function startChecklist() {
  if (S.prefs.checklistDone) return "";
  const items = [
    { ok: !!S.me?.done, ic: "🧭", t: "Karakter testini çöz", a: "persona-open" },
    { ok: !!S.notify?.enabled, ic: "🔔", t: "Bildirimleri aç", a: "go-me" },
    { ok: !!cloud.user || (!cloud.ready && !!S.prefs.cloudSeen), ic: "☁️", t: "Buluta yedekle (hesap aç)", a: "go-me" },
    { ok: (S.goals || []).some((g) => g.status === "aktif"), ic: "🎯", t: "İlk hedefini parçalara böl", a: "go-goals" },
    { ok: !!S.school?.courses?.length, ic: "📚", t: "Ders programını ekle (öğrenciysen)", a: "go-school" },
  ];
  const done = items.filter((x) => x.ok).length;
  if (done === items.length) return "";
  return `<div class="card mt"><div class="row between"><div class="label">Başlangıç · ${done}/${items.length}</div><button class="tour-skip" data-a="checklist-hide">Gizle</button></div>
    <div class="progress-mini mt"><div style="width:${Math.round((done / items.length) * 100)}%"></div></div>
    <ul class="list-plain" style="margin-top:8px">${items.map((x) => `<li class="row between small" ${x.ok ? "" : `data-a="${x.a}"`} style="cursor:${x.ok ? "default" : "pointer"}"><span>${x.ic} ${x.ok ? `<s class="muted">${x.t}</s>` : `<b>${x.t}</b>`}</span><span class="${x.ok ? "green" : "muted"}">${x.ok ? "✓" : "›"}</span></li>`).join("")}</ul>
    <button class="btn ghost sm block mt" data-a="tour-start">📖 Uygulamayı tanı (1 dk)</button></div>`;
}


function delChoiceView() {
  const isTask = F.delKind === "task";
  const t = isTask ? S.tasks.find((x) => x.id === F.id) : goalById(F.id);
  const created = t.createdAt || dkey();
  const recurring = isTask ? t.type !== "once" : t.type === "aliskanlik";
  return `<div class="row between"><h2>${isTask ? "Görevi sil" : "Hedefi sil"}</h2><button class="icon-btn" data-a="close-sheet" aria-label="Kapat">✕</button></div>
  <p class="small"><b>${esc(t.title)}</b><br><span class="muted">${fmtDate(created)} tarihinde eklendi</span></p>
  <button class="btn block mt2 opt ghost" data-a="del-do" data-v="today"><b>Bugünden itibaren kaldır</b><br><span class="small muted">Geçmiş günlerdeki kayıtları kalır${recurring ? "; yapmadığın günler istatistikte kaçırılmış sayılmaya devam eder" : ""}.</span></button>
  <button class="btn block mt opt ghost" data-a="del-do" data-v="all" style="border-color:var(--warn)"><b>Hiç eklenmemiş gibi sil</b><br><span class="small muted">Eklendiği ${fmtDate(created).split(" ").slice(0, 2).join(" ")} gününden beri her yerden kalkar: kaçırılan günler, seri ve rapor yeniden hesaplanır. Kazandığın XP ve altın kalır.</span></button>
  <p class="tiny muted mt">Geçmişte bu görev yüzünden düşen altın cezaları geri gelmez.</p><div style="height:12px"></div>`;
}
/* ---------- Metinden plan ---------- */
const COURSE_ALIASES = { materials: ["materyal", "malzeme"], economics: ["ekonomi"], electromagnetic: ["emt", "elektromanyetik", "em teori"], türk: ["tdl", "türkçe"], circuit: ["devre"], mathematics: ["matematik", "mat"], physics: ["fizik"] };
const EXAM_POSS = { final: "finali", vize: "vizesi", but: "bütünlemesi", quiz: "quizi", proje: "proje teslimi" };
function examCtx() {
  const out = [];
  for (const e of S.school?.exams || []) {
    const c = S.school.courses.find((x) => x.id === e.courseId);
    if (!c || e.date < dkey()) continue;
    const code = (c.code || "").toLocaleLowerCase("tr"), name = (c.name || "").toLocaleLowerCase("tr");
    const keys = new Set([code, code.replace(/\s+/g, ""), code.split(/\s+/)[0], ...name.split(/[^a-zçğıöşü]+/).filter((w) => w.length >= 4)]);
    for (const [k, al] of Object.entries(COURSE_ALIASES)) if (name.includes(k)) al.forEach((a) => keys.add(a));
    out.push({ id: e.id, kind: e.kind, date: e.date, label: `${c.code || c.name} ${EXAM_POSS[e.kind] || "sınavı"}`, keys: [...keys].filter(Boolean) });
  }
  return out;
}
const STAT_OF_CAT = { ders: "zihin", spor: "beden", saglik: "beden", ev: "duzen", proje: "zanaat", takim: "zanaat", kisisel: "ruh", diger: "duzen" };
function textPlanView() {
  const items = F.items;
  const chip = (t) => `<span class="chip">${t}</span>`;
  const dayTxt = (k) => (k === dkey() ? "Bugün" : k === addDaysK(dkey(), 1) ? "Yarın" : fmtDate(k).split(" ").slice(0, 3).join(" "));
  return `<div class="row between"><h2>✍️ Metinden plan</h2><button class="icon-btn" data-a="close-sheet" aria-label="Kapat">✕</button></div>
  ${!items ? `<p class="small muted">Aklındakileri düz yazıyla yaz; tarihleri, saatleri, süreleri, tekrarları ve önemini ben ayıklayayım. Her satır ya da cümle ayrı bir iş olur.</p>
    <textarea data-in="txt" rows="8" placeholder="Örn: Cumaya kadar burs başvurusunu bitir, önemli.&#10;Her salı ve perşembe akşam 8'de 1 saat EP vokal çalış.&#10;EMT finaline kadar 6 konu var, her biri 2 saat.">${esc(F.txt || "")}</textarea>
    <div class="row mt"><button class="btn ghost sm" data-a="tp-sample">Örnek doldur</button><span class="grow"></span></div>
    <button class="btn block mt2" data-a="tp-parse">Anla →</button>
    <details class="mt2"><summary class="small muted" style="font-weight:700">Neleri anlıyorum?</summary><ul class="list-plain small" style="margin-top:6px">
      <li>📅 bugün, yarın, cuma, haftaya salı, 15 Ocak, 25.12, ay sonu, "cumaya kadar", "EMT finaline kadar"</li>
      <li>⏰ 15:30, saat 3'te, akşam 8'de, sabahları</li><li>⏱ 2 saat, 45 dk, yarım saat, "her biri 90 dk"</li>
      <li>🔁 her gün, hafta içi, her salı ve perşembe, haftada 3 kez</li><li>⭐ önemli, acil</li>
      <li>🎯 "6 konu", "8 deneme" gibi sayılı işler son tarihle birlikte <b>parçalı hedef</b> olur</li>
      <li>"… sonra …" aynı güne sıralanır. Anlamadığım kısmı işaretlerim, sen düzeltirsin.</li></ul></details>`
  : `<p class="small muted">Böyle anladım. Başlıkları düzeltebilir, istemediğini çıkarabilirsin; ayrıntıları ekledikten sonra da değiştirebilirsin.</p>
    ${items.map((it, i) => `<div class="card mt ${it.unknown ? "warnbox" : ""}" style="${it.off ? "opacity:.45" : ""}">
      <div class="row"><span style="font-size:20px">${it.kind === "goal" ? "🎯" : it.icon}</span><input type="text" class="grow" data-ti="${i}" value="${esc(it.title)}" style="font-weight:700"><button class="icon-btn" data-a="tp-off" data-i="${i}" aria-label="${it.off ? "Geri al" : "Çıkar"}">${it.off ? "↺" : "✕"}</button></div>
      <div class="chips" style="margin-top:8px">
        ${it.kind === "goal" ? chip(`Hedef · ${it.qty} adım × ${hmGoal(it.perMin)}`) : ""}
        ${it.kind === "task" ? (it.type === "daily" ? chip("🔁 Her gün") : it.type === "weekly" ? chip("🔁 " + it.days.map((d) => DAYS[d]).join(" ")) : chip("📅 " + dayTxt(it.date))) : ""}
        ${it.due ? chip("⏳ Son: " + dayTxt(it.due)) : ""}${it.time ? chip("⏰ " + it.time) : ""}${it.min && it.kind === "task" ? chip("⏱ " + hmGoal(it.min)) : ""}${it.imp ? chip("⭐ Önemli") : ""}
        ${chip((CATS[it.cat]?.label || it.cat))}
      </div>${it.notes.length ? `<div class="tiny" style="margin-top:6px;color:${it.unknown ? "var(--warn)" : "var(--muted)"}">${it.notes.map(esc).join(" · ")}</div>` : ""}</div>`).join("")}
    <div class="row mt2"><button class="btn ghost" data-a="tp-back">‹ Metne dön</button><button class="btn grow" data-a="tp-add">Ekle (${items.filter((x) => !x.off).length})</button></div>`}
  <div style="height:12px"></div>`;
}
function tpCreate(it) {
  const today = dkey();
  if (it.kind === "goal") {
    const total = it.qty * it.perMin;
    const deadline = it.due || addDaysK(today, 30);
    const weeks = Math.max(1, gDays(today, deadline) / 7);
    const g = newGoal({ title: cap(it.title), type: it.examId ? "sinav" : "genel", stat: STAT_OF_CAT[it.cat] || "zihin", deadline, weeklyMin: Math.max(60, Math.ceil(total / weeks / 30) * 30), examId: it.examId || null, outcome: "",
      milestones: [goalMs("Adımlar", it.steps.map((st) => goalStepNew(st, it.perMin)))] }, today);
    S.goals ||= []; S.goals.push(g); spreadDue(g, today);
    return "hedef";
  }
  S.tasks.push({ id: uid(), title: cap(it.title), icon: it.icon, cat: it.cat, diff: it.diff, type: it.type === "daily" ? "daily" : it.type === "weekly" ? "weekly" : "once",
    days: it.type === "weekly" ? it.days : [], date: it.type === "once" ? it.date || today : null, due: it.due || "", time: it.time || "", min: it.min || 0, imp: !!it.imp, createdAt: today, goal: null });
  return "görev";
}


function hookDiag() {
  const names = { sleep: "🌙 Yattım", wake: "☀️ Uyandım", "ig:open": "📱 Instagram açıldı", "ig:close": "📱 Instagram kapandı" };
  const log = (S.inboxLog || []).slice(0, 6);
  return `<div class="card mt"><div class="row between"><b>Bağlantı kontrolü</b><button class="btn sm ghost" data-a="hook-test">Dene</button></div>
    <div class="tiny muted" style="margin-top:6px">${UI.hookTest || "Kestirme linkinin sunucuda tanındığını kontrol eder."}</div>
    <div class="label mt">Son gelen olaylar</div>${log.length ? `<ul class="list-plain small" style="margin-top:4px">${log.map((e) => `<li class="row between"><span>${names[e.k] || (e.k.startsWith("run:") ? "🏃 Koşu " + e.k.slice(4) + " km" : e.k)}</span><span class="muted">${fmtShort(dkey(new Date(e.at)))} ${hm(new Date(e.at))}</span></li>`).join("")}</ul>`
      : `<p class="tiny muted" style="margin:4px 0 0">Henüz bir olay gelmedi. Kestirme çalıştıktan sonra uygulamayı açtığında burada görünür (en geç 1 dk).</p>`}</div>`;
}

function taskMenuView() {
  const t = S.tasks.find((x) => x.id === F.mid); if (!t) return "";
  if (sade()) return taskSheetSade(t);
  const rep = t.type !== "once";
  return `<div class="row between"><h2 style="font-size:18px">${esc(t.title)}</h2><button class="icon-btn" data-a="close-sheet" aria-label="Kapat">✕</button></div>
  <p class="small muted">${rep ? (t.type === "daily" ? "Her gün tekrar ediyor" : t.type === "weekly" ? "Belirli günlerde tekrar ediyor" : "Sınav hazırlığı") : "Tek seferlik"}</p>
  <div class="stack mt">
    ${(S.completions[dkey()] || {})[t.id] !== undefined || (t.type === "once" && t.doneAt) ? "" : `<button class="btn opt ghost block" data-a="task-did" style="border-color:var(--ok)"><b>✅ Yaptım, zaten bitti</b><span class="small muted">Bugün ya da geçmiş bir gün yaptıysan işaretle; o günün XP'si ve serisi ona göre yazılır.</span></button>`}
    ${scheduledOn(t, dkey()) || (t.type === "once" && t.date < dkey() && !t.doneAt) ? "" : `<button class="btn opt ghost block" data-a="task-move" data-v="${dkey()}"><b>☀️ Bugüne ekle</b><span class="small muted">${rep ? "Tekrarı bozulmaz; bugün ekstra olarak da yaparsın." : "Bugünün listesine alınır."}</span></button>`}
    <button class="btn opt ghost block" data-a="task-pickday"><b>🗓 Başka bir güne koy</b><span class="small muted">${rep ? "Seçtiğin güne ekstra olarak eklenir." : "Seçtiğin günün listesine taşınır."}</span></button>
    ${scheduledOn(t, dkey()) && rep ? `<button class="btn opt ghost block" data-a="task-skip"><b>⏭ Bugünlük atla</b><span class="small muted">Sadece bugün listeden kalkar, kaçırılmış sayılmaz. Yarın yine gelir.</span></button>` : ""}
    ${rep || !(t.date <= dkey()) ? "" : `<button class="btn opt ghost block" data-a="task-later" data-v="1"><b>📅 Yarına ertele</b><span class="small muted">${t.due ? `Son tarihi ${fmtShort(t.due)} değişmez.` : "Yarının listesine geçer."}</span></button>`}
    <button class="btn opt ghost block" data-a="edit-task" data-id="${t.id}"><b>✏️ Düzenle</b><span class="small muted">Adı, günleri, saati, süresi, önemi…</span></button>
    <button class="btn opt ghost block" data-a="task-del-quick" style="border-color:var(--warn)"><b>🗑 Sil</b><span class="small muted">${rep ? "Tamamen kaldır (bugünden itibaren ya da hiç eklenmemiş gibi)." : "Görevi sil."}</span></button>
  </div><div style="height:12px"></div>`;
}

function pickDayView() {
  const t = S.tasks.find((x) => x.id === F.mid);
  const days = Array.from({ length: 10 }, (_, i) => addDaysK(dkey(), i));
  const lbl = (k) => (k === dkey() ? "Bugün" : k === addDaysK(dkey(), 1) ? "Yarın" : `${DAYS[wday(k)]} ${parseKey(k).getDate()}`);
  return `<div class="row between"><h2>🗓 Hangi gün?</h2><button class="icon-btn" data-a="close-sheet" aria-label="Kapat">✕</button></div>
  <p class="small muted"><b>${esc(t.title)}</b>${t.due ? ` · son tarih ${fmtShort(t.due)}` : ""}</p>
  <div class="seg grid4">${days.map((k) => `<button data-a="task-move" data-v="${k}" class="${(t.type === "once" && t.date === k) ? "on" : ""}">${lbl(k)}${t.due && k > t.due ? " ⚠️" : ""}</button>`).join("")}</div>
  <label class="f mt"><span>Ya da tarih seç</span><input type="date" data-in="pick" value="${esc(F.pick || "")}" min="${dkey()}"></label>
  <button class="btn block mt" data-a="task-move-pick">Bu güne koy</button>
  ${t.due ? `<p class="tiny muted mt">⚠️ işaretli günler son tarihinden sonra.</p>` : ""}<div style="height:12px"></div>`;
}
function reorderView() {
  const ids = F.order;
  const byId = Object.fromEntries(todayPlan().sorted.map((x) => [x.t.id, x]));
  return `<div class="row between"><h2>↕️ Kendi sıran</h2><button class="icon-btn" data-a="close-sheet" aria-label="Kapat">✕</button></div>
  <p class="small muted">Okları kullanarak sırala. Kaydedersen planlayıcı bugün senin sıranı kullanır, saat modu da buna göre yerleşir.</p>
  ${ids.map((id, i) => { const x = byId[id]; if (!x) return ""; return `<div class="row reord"><b class="qnum" style="width:26px">${i + 1}</b><div class="grow"><b>${esc(x.t.title)}</b><div class="tiny muted">${hmGoal(x.min)}${x.reasons[0] ? " · " + x.reasons[0].ic + " " + esc(x.reasons[0].txt) : ""}</div></div>
    <button class="icon-btn" data-a="ro-mv" data-i="${i}" data-v="-1" ${i === 0 ? "disabled style='opacity:.3'" : ""} aria-label="Yukarı">▲</button><button class="icon-btn" data-a="ro-mv" data-i="${i}" data-v="1" ${i === ids.length - 1 ? "disabled style='opacity:.3'" : ""} aria-label="Aşağı">▼</button></div>`; }).join("")}
  <button class="btn block mt2" data-a="ro-save">Sıramı kaydet</button>
  ${S.manualOrder?.[dkey()] ? `<button class="btn ghost block mt" data-a="ro-reset">Otomatik sıraya dön</button>` : ""}<div style="height:12px"></div>`;
}
/* ---------- İbadet (isteğe bağlı) ---------- */
const CITIES = { İzmir: [38.419, 27.129], İstanbul: [41.008, 28.978], Ankara: [39.933, 32.86], Bursa: [40.183, 29.067], Antalya: [36.897, 30.713], Konya: [37.872, 32.485], Adana: [37.0, 35.321], Manisa: [38.614, 27.429], Aydın: [37.845, 27.84], Denizli: [37.776, 29.087], Eskişehir: [39.777, 30.52], Kayseri: [38.721, 35.487], Samsun: [41.287, 36.33], Trabzon: [41.003, 39.717], Gaziantep: [37.066, 37.383], Diyarbakır: [37.914, 40.23], Erzurum: [39.904, 41.268], Balıkesir: [39.648, 27.882] };
function ibEnsure() { if (!S.ibadet) S.ibadet = { on: false, notify: false, track: false, log: {} }; return S.ibadet; }
const ibTimes = (k = dkey()) => prayerTimes(k, +S.prefs.lat || 38.419, +S.prefs.lon || 27.129);
const nowMinute = () => { const n = new Date(); return n.getHours() * 60 + n.getMinutes(); };
const leftTxt = (m) => (m >= 60 ? `${Math.floor(m / 60)} sa ${m % 60} dk` : `${m} dk`);
function ibadetCard() {
  if (!S.ibadet?.on) return "";
  const k = dkey(), t = ibTimes(k), now = nowMinute(), nx = nextPrayer(t, now), cur = currentPrayer(t, now);
  const hj = hijri();
  const ramazan = hj?.month === 9;
  const iftar = ramazan && now < t.aksam.min ? `İftara ${leftTxt(t.aksam.min - now)}` : ramazan && now >= t.aksam.min ? `Sahura (imsak) ${leftTxt(t.imsak.min + 1440 - now)}` : "";
  const log = S.ibadet.log[k] || {};
  return `<div class="card mt ibcard" data-a="go-ibadet">
    <div class="row between"><div><div class="label">🕌 ${esc(S.prefs.place || "İzmir")}${hj ? ` · ${esc(hj.text)}` : ""}</div>
      <b class="px-font" style="font-size:17px">${iftar || `${nx.label} ${fmtP(nx.min)}`}</b><div class="tiny muted">${iftar ? `${nx.label} ${fmtP(nx.min)}` : `${leftTxt(nx.left)} kaldı`}</div></div>
      <span class="muted px-font">›</span></div>
    <div class="ibrow mt">${PRAYERS.map(([key, label]) => `<div class="${key === cur ? "on" : ""}"><span>${label}</span><b>${t[key].hm}</b>${S.ibadet.track && PRAYABLE.includes(key) && t[key].min <= now ? `<button data-a="ib-mark" data-v="${key}" class="${log[key] ? "done" : ""}" aria-label="${PRAYER_NAME[key]} kıldım">${log[key] ? "✓" : "○"}</button>` : ""}</div>`).join("")}</div>
  </div>`;
}
function renderIbadet() {
  const ib = ibEnsure(), k = dkey();
  const days = Array.from({ length: 7 }, (_, i) => addDaysK(k, i));
  const hj = hijri();
  let week = 0, plan = 0;
  if (ib.track) for (let i = 0; i < 7; i++) { const d = addDaysK(k, -i); const t = ibTimes(d); for (const p of PRAYABLE) { if (d === k && t[p].min > nowMinute()) continue; plan++; if (ib.log[d]?.[p]) week++; } }
  return `${backBar("İbadet")}
  <div class="card"><div class="row between"><div class="grow"><b>🕌 Namaz vakitleri</b><div class="small muted">Bugün ekranında sıradaki vakit ve geri sayım</div></div>${togBtn("ib-on", ib.on)}</div></div>
  ${ib.on ? `
  <div class="card mt"><div class="row between"><div><div class="label">Konum</div><b>${esc(S.prefs.place || "İzmir")}</b> <span class="tiny muted">${(+S.prefs.lat).toFixed(2)}, ${(+S.prefs.lon).toFixed(2)}</span></div><button class="btn sm ghost" data-a="geo">📍 Konumumu bul</button></div>
    <details class="mt"><summary class="small muted" style="font-weight:700">Ya da şehir seç</summary><div class="seg grid4 mt">${Object.keys(CITIES).map((c) => `<button data-a="ib-city" data-v="${c}" class="${S.prefs.place === c ? "on" : ""}">${c}</button>`).join("")}</div></details>
    <p class="tiny muted" style="margin:8px 0 0">Vakitler Diyanet yöntemiyle telefonda hesaplanır (internet gerekmez); resmi takvimle en fazla ±1 dk fark olabilir.${hj ? ` · Hicri: ${esc(hj.text)}` : ""}</p></div>
  <div class="section-title"><h2>Bu hafta</h2></div>
  <div class="card ibtable"><div class="ibt-row head"><span></span>${PRAYERS.map(([, l]) => `<span>${l}</span>`).join("")}</div>
    ${days.map((d) => { const t = ibTimes(d); return `<div class="ibt-row ${d === k ? "today" : ""}"><span>${d === k ? "Bugün" : DAYS[wday(d)] + " " + parseKey(d).getDate()}</span>${PRAYERS.map(([key]) => `<span>${t[key].hm}</span>`).join("")}</div>`; }).join("")}</div>
  <div class="section-title"><h2>Seçenekler</h2></div>
  <div class="card stack">
    <div class="row between"><div class="grow"><b>🔔 Vakit bildirimi</b><div class="tiny muted">Her vakit girdiğinde kısa bir bildirim (bildirimler açıksa)</div></div>${togBtn("ib-notify", ib.notify)}</div>
    <div class="row between"><div class="grow"><b>✓ Kıldıklarımı işaretle</b><div class="tiny muted">Sadece senin için bir kayıt; XP ya da ceza yok</div></div>${togBtn("ib-track", ib.track)}</div>
    ${ib.track && plan ? `<div class="small">Son 7 gün: <b>${week}/${plan}</b> vakit</div>` : ""}
  </div>` : `<p class="small muted mt">Açarsan bulunduğun konuma göre namaz vakitlerini gösteririm. Kapalıyken uygulamada hiçbir yerde görünmez.</p>`}
  <div style="height:12px"></div>`;
}
const togBtn = (a, on) => `<button class="tog ${on ? "on" : ""}" data-a="${a}" role="switch" aria-checked="${on}"><i></i></button>`;

/* ---------- Yenilikler (her güncellemeden sonra 1 kez) ---------- */
const APP_VERSION = "3.0";
const CHANGELOG = [
  { v: "3.0", t: "Yepyeni, sade görünüm", items: ["<b>Bugün</b> artık tek bir iş gösteriyor: şimdi ne yapacağını. Bitirince sıradaki gelir, uygun değilse Sonra yap", "<b>Tüm liste</b> bir dokunuş uzakta: hepsini gör, topluca işaretle", "Bir işin adına dokun: bütün seçenekleri tek sayfada", "<b>Plan</b> ve <b>Takip</b> (eski Gelişim) birer sade sayfa oldu", "Enerji sorusu, eksik girişler ve öneriler tek satırda toplandı: küçük hatırlatmalar", "Rakamlar artık rahat okunuyor", "Eski görünümü özlersen: Ben → Ayarlar → Görünüm → Klasik"] },
  { v: "2.37", t: "Antrenman günleri sende", items: ["🗓 Müsait olduğun günleri işaretle, haftada kaç gün istediğini seç; en dengeli günleri uygulama bulur ve programı ona göre böler", "Günleri istediğin an değiştir: sadece bu hafta, gelecek hafta ya da her hafta (Takip → Spor)", "<b>Bugün olmaz</b>: antrenmanı başka güne al ya da atla, serin bozulmaz", "🕐 Telefonun saati artık her ekranda ve gündüz temasında okunuyor"] },
  { v: "2.36", t: "Düzenim", items: ["🧹 Bugün'ün altında <b>Düzenim</b>: tekrar eden her işin sıklığını sen seç (her gün, hafta içi, haftada 3/2/1, gün seç) ya da durdur", "Aynı iş iki kez varsa (ör. bir hedef ve bir görev ikisi de kitap okuma) sorar, birini tutarsın; geçmişin korunur", "Günde kaç sabit iş istediğini sen belirlersin; gün dolunca uyarır", "İlk kurulum ve karakter testi artık hiçbir şeyi kendiliğinden her güne koymuyor; her önerinin sıklığını sen seçiyorsun"] },
  { v: "2.35", t: "Spor 3.0", items: ["🏋️ Test yok: 7 kısa soruyla (hedef, geçmiş, kendini nasıl gördüğün, elindeki ekipman, günler, süre, ağrı) program", "Ekipmana göre hareket: sadece vücut ağırlığı, dambıl, Z bar, barfiks barı, sandalye", "🏁 Antrenman sonunda <b>Nasıl geçti?</b> Her hareket için Kolaydı / Tam / Zordu / Yapamadım: ağırlık, tekrar, set ya da zorluk basamağı (duvar şınavı → dizüstü → şınav…) buna göre değişir", "ⓘ Her harekette <b>nasıl yapılır</b>: çalışan kaslar haritası, adımlar, sık hatalar, YouTube videosu", "Eski programın çalışmaya devam eder; Spor → Soruları güncelle ile yenisine geçebilirsin (ağırlıkların korunur)"] },
  { v: "2.34", t: "Tam hatırlamıyorum", items: ["🤷 Bir görevi yaptın ama hangi gün olduğunu hatırlamıyorsan: <b>Bu hafta bir ara / Geçen hafta / Daha önce</b>. XP'si verilir, hiçbir güne ya da seriye yazılmaz", "Özgürlük'te hatırlamadığın günleri tek tek ya da toplu <b>Hatırlamıyorum</b> diye geçebilirsin; hatırlatma durur, kayma sayılmaz"] },
  { v: "2.33", t: "Özgürlük: geçmiş günler", items: ["🗓 Özgürlük'te <b>Geçmiş günler</b>: son 14 günden istediğine dokunup gir ya da düzelt (ör. dün kaydıysan dünü kayma yap)", "Temiz gün serisi, hedef altı gün sayısı ve haftalık sayılar ona göre yeniden hesaplanır", "🆘 kaydında yanlış seçtiysen (dayandım/kaydım) o günün girişinden düzeltebilirsin", "Dünün girişi eksikse Bugün kartı artık gün boyu hatırlatır"] },
  { v: "2.32", t: "Yaptım, zaten bitti", items: ["✅ Plan'daki bir görevi Bugün'e eklemeden <b>yaptım</b> diye işaretle: görevin ⋯ menüsünde ya da tek seferlik görevlerin yanındaki ✓ ile", "Ne zaman yaptığını seç (bugün ya da son 7 gün); XP ve seri o güne yazılır", "Daha eski işler: \"Daha önce yaptım\" ile sadece kapanır"] },
  { v: "2.31", t: "Hızlı işaretleme", items: ["✓ Akşam bildirimine dokununca <b>Bugün neleri yaptın?</b> listesi açılır: yaptıklarına dokun, bitti", "Sabah bildirimi dün işaretsiz kalan görev varsa söyler; dokununca Geçmişi düzelt açılır", "Bugün ekranında da ✓ Hızlı işaretle butonu var"] },
  { v: "2.30", t: "Geçmişi düzelt", items: ["🕰 Yapıp işaretlemeyi unuttuğun görevleri <b>son 7 gün</b> için sonradan işaretle", "Bugün'de \"İşaretlemeyi unuttun mu?\" kartı; Plan'da geçmiş bir güne dokunup da işaretleyebilirsin", "Gün %60'ı geçerse serin geri gelir; harcanan kalkan ya da kesilen ceza altını iade edilir"] },
  { v: "2.29", t: "Gizlilik ve okunabilirlik", items: ["🔐 Özgürlük'te PIN koyarsan kayıtların buluta gitmeden önce telefonunda <b>şifrelenir</b>; yeni PIN'ler 6 haneli", "📨 Yeni proje türleri: <b>Başvurular</b>, <b>Prodüksiyon / Tiyatro</b>, <b>Sponsorluk</b>", "🔤 Ayarlar → Yazı tipi: <b>Okunaklı</b> (küçük yazılar normal yazı tipiyle)", "Ekran okuyucu (VoiceOver) etiketleri"] },
  { v: "2.28", t: "Meydan okumalar ve enerji", items: ["🏆 Her hafta sana göre seçilen 3 <b>meydan okuma</b> (Pazartesi Bugün'de, ilerleme raporda)", "⚡ Günde 3 kez tek dokunuşla <b>enerji</b>: 10 kayıttan sonra planlayıcı zor işleri senin gerçek enerjik saatlerine koyar", "⚖️ XP dengesi: ilaç, kayıt, fatura, evcil hayvan gibi küçük ödüllerin günlük tavanı var; asıl XP görevlerden gelir"] },
  { v: "2.27", t: "Ödevler ve yeni dönem", items: ["📝 <b>Ödev ve teslimler</b>: teslim tarihi + hangi gün çalışacağın; Bugün'e görev olarak gelir (Plan → Okul)", "🎒 <b>Yeni döneme geç</b>: dönemi arşivler, harf notlarını AGNO'na ekler, yeni dönemi başlatır", "Geçmiş dönemlerin notları ve devam oranları arşivde"] },
  { v: "2.26", t: "Bildirim merkezi", items: ["🔔 Her bildirim türünü ayrı ayrı aç/kapa (Ben → Bildirimler → Ayarlar)", "🤫 Sessiz saatler ve günlük bildirim sınırı (ilaç hatırlatmaları hep gelir)"] },
  { v: "2.25", t: "Gerçek süreler", items: ["⏱ Görevi bitirince <b>ne kadar sürdü?</b> diye sorar (tek dokunuş)", "Planlayıcı tahminlerini senin gerçek sürelerine göre düzeltir; Neden? ekranında görürsün", "Haftalık raporda tahmin isabetin", "İstemezsen: Bugün ekranını düzenle → Görev bitince süre sor"] },
  { v: "2.24", t: "Daha güvenli veriler", items: ["☁️ İki cihazda aynı anda değişiklik yaparsan artık biri diğerini silmez, birleştirilir", "🗂 Her hafta otomatik <b>bulut yedeği</b>; son 8 haftaya geri dönebilirsin (Ben → Veriler)", "Veri boyutu ve hata günlüğü (bir sorun olursa kopyalayıp gönder)"] },
  { v: "2.23", t: "Bugün düzeni", items: ["⚙︎ Bugün ekranının en altında <b>Bugün ekranını düzenle</b>: kartları sırala, göster / katla / gizle", "Katlanan kartlar en alttaki \"Diğer kartlar\" kutusunda durur", "İstersen odayı gizleyip küçük karakter kartı kullan"] },
  { v: "2.22", t: "Final modu", items: ["🎓 Sınava <b>konu listesi</b> ekle: konular hazırlık günlerine dağıtılır, tekrarlar 1, 3 ve 7 gün sonraya kurulur, son gün genel tekrar", "Hazırlık görevi o günün konularını ve süresini gösterir; tikleyince konular çalışıldı sayılır", "Final haftasında ders işleri öne, proje/takım işleri geriye alınır (Plan → Okul → Final modu)", "🧮 <b>Finalden kaç almalıyım?</b> hesabı (sınava dokun)", "📊 <b>AGNO</b> hesaplayıcı (Plan → Okul)"] },
  { v: "2.21", t: "İbadet ve Yenilikler", items: ["🕌 İsteğe bağlı <b>İbadet</b>: konumuna göre namaz vakitleri, sıradaki vakte geri sayım, Ramazan'da iftar/sahur sayacı (Ben → İbadet'ten aç)", "✨ Bu ekran: her güncellemede yenilikler bir kez gösterilir; Ben → Yenilikler'den tekrar bakabilirsin"] },
  { v: "2.20", t: "Kontrol sende", items: ["Her görevde ⋯ → <b>Bugüne ekle</b> / <b>Başka bir güne koy</b>", "Bugün'de ↕️ ile <b>kendi sıran</b>", "Plan düzenlemede her işin gününü sen seçebilirsin", "Görev formunda \"hangi gün\" ve \"son tarih\" ayrı"] },
  { v: "2.18", t: "Bugün ekranı", items: ["⋯ menüsü: bugünlük atla, yarına ertele, düzenle, sil", "＋ Bugüne ekle ve ✍️ Yazarak ekle butonları"] },
  { v: "2.17", t: "Metinden plan", items: ["✍️ Düz yazıyla yaz, tarih/saat/süre/tekrar/önemi ben ayıklayayım", "Instagram süresi Kestirmeden otomatik hesaplanır"] },
  { v: "2.16", t: "Silme seçenekleri", items: ["Görev ve hedefleri \"hiç eklenmemiş gibi\" silebilirsin; seri ve rapor yeniden hesaplanır"] },
  { v: "2.14", t: "Engel analizi", items: ["İsteyip yapamadıkların için sebebini verilerle karşılaştır, eğer–o zaman planı kur"] },
  { v: "2.13", t: "Günlük planlayıcı", items: ["Görevler önem, son tarih ve süreye göre sıralanır; Saat modunda derslerin arasına yerleşir"] },
  { v: "2.12", t: "Hedefler", items: ["Hedefleri sorularla parçalara böl; uygulama her gün sıradaki adımı önerir"] },
];
const verNum = (v) => v.split(".").map(Number).reduce((a, x, i) => a + x * Math.pow(1000, 2 - i), 0);
function whatsNewView() {
  const seen = F.seen ? verNum(F.seen) : 0;
  const list = F.all ? CHANGELOG : CHANGELOG.filter((c) => verNum(c.v) > seen).slice(0, F.seen ? 6 : 1);
  return `<div class="center"><div style="font-size:38px">✨</div><h2 style="margin:6px 0 2px">${F.all ? "Yenilikler" : "Bir Ben güncellendi"}</h2><div class="tiny muted">Sürüm ${APP_VERSION}</div></div>
  ${list.map((c) => `<div class="card mt"><div class="row between"><b class="px-font">${c.t}</b><span class="tiny muted">v${c.v}</span></div><ul class="list-plain small" style="margin-top:8px">${c.items.map((i) => `<li style="margin-top:6px">• ${i}</li>`).join("")}</ul></div>`).join("")}
  <button class="btn block mt2" data-a="wn-ok">Tamam</button><div style="height:12px"></div>`;
}
function maybeWhatsNew() {
  if (!S.onboarded || UI.tour != null || sheetFn) return;
  if (!S.prefs.seenVersion) { S.prefs.seenVersion = "2.20"; }
  if (verNum(S.prefs.seenVersion) >= verNum(APP_VERSION)) return;
  F = { seen: S.prefs.seenVersion };
  openSheet(whatsNewView);
}

function renderFit() {
  if (sade()) {
    UI.fitTab ||= "ana";
    const P = { spor: ["Spor", () => `<div class="mt">${fitSpor()}</div>`], uyku: ["Uyku", renderSleep], ilac: ["İlaç", renderMeds], ozgurluk: ["Özgürlük", renderFreedom] }[UI.fitTab];
    return P ? subBar(P[0], "ftab") + P[1]() : trackHome();
  }
  if (UI.fitTab === "ana") UI.fitTab = "spor";
  UI.fitTab ||= "spor";
  const tabs = [["spor", "Spor"], ["uyku", "Uyku"], ["ilac", "İlaç"], ["ozgurluk", "Özgürlük"]];
  return `<div class="topbar"><h1>Takip</h1>${UI.fitTab === "spor" && S.fitness.program ? `<span class="chip">${GOALS[S.fitness.program.goal].emoji} ${GOALS[S.fitness.program.goal].label}</span>` : ""}</div>
    <div class="seg tabs">${tabs.map(([k, l]) => `<button data-a="ftab" data-v="${k}" class="${UI.fitTab === k ? "on" : ""}">${l}</button>`).join("")}</div>
    ${UI.fitTab === "ozgurluk" ? renderFreedom() : UI.fitTab === "uyku" ? renderSleep() : UI.fitTab === "ilac" ? renderMeds() : `<div class="mt">${fitSpor()}</div>`}`;
}
function weekStrip() {
  const k = dkey(), ws = weekStartOf(k), custom = !!S.fitness.weekDays?.[ws];
  return `<div class="card mt"><div class="row between"><b>Bu haftan</b><button class="btn sm ghost" data-a="train-days">🗓 Günleri değiştir</button></div>
    <div class="wkstrip">${DAYS.map((l, d) => { const x = addDays(ws, d), t = isTrainingDay(x), dn = sessionOn(x); return `<div class="${x === k ? "now" : ""}"><span class="tiny">${l}</span><i class="${dn ? "dn" : t ? (x < k ? "ms" : "tr") : ""}">${dn ? "✓" : t ? (x < k ? "–" : "💪") : ""}</i></div>`; }).join("")}</div>
    ${custom ? `<div class="tiny muted">Bu haftaya özel günler. Normal düzenin: ${S.fitness.program.days.map((d) => DAYS[d]).join(", ")}</div>` : ""}</div>`;
}
function fitSpor() {
  const fit = S.fitness, p = fit.program;
  if (!p) return `    <div class="card glow center" style="padding:26px 18px">
      <div style="font-size:54px">🏋️</div><h2 class="mt">Programını çıkaralım</h2>
      <p class="muted small">Ölçüm ya da test yok. Kendini nasıl gördüğünü, elinde ne olduğunu ve ne kadar vaktin olduğunu soracağım; 1 dakika sürer. Sonra her antrenmandan sonra "nasıldı?" diye sorup programı sana göre ayarlarım.</p>
      <button class="btn block mt" data-a="fit-setup">Başla</button></div>`;
  const k = dkey();
  const daysSince = Math.floor((Date.now() - (p.createdAt || Date.now())) / 864e5);
  const next = p.workouts[p.next % p.workouts.length];
  const done = sessionOn(k);
  const g = GOALS[p.goal];
  return `  ${fit.active ? `<div class="card workout-hero"><div class="row between"><div><div class="tiny muted" style="font-weight:800">DEVAM EDEN</div><h3>${esc(p.workouts.find((w) => w.id === fit.active.workoutId)?.name)}</h3></div><button class="btn sm" data-a="open-session">Devam ▶</button></div></div>`
    : `<div class="card workout-hero">
      <div class="tiny" style="font-weight:800;color:var(--orange)">${done ? "BUGÜN TAMAMLANDI ✓" : isTrainingDay(k) ? "BUGÜN ANTRENMAN GÜNÜ" : "BUGÜN DİNLENME GÜNÜ"}</div>
      <h2 style="margin-top:4px">${done ? "Sıradaki: " : ""}${esc(next.name)}</h2>
      <div class="small muted">${next.exercises.map((e) => exName(e.key, p)).join(" · ")}</div>
      <button class="btn block mt ${done || !isTrainingDay(k) ? "ghost" : "gold"}" data-a="start-workout">${done ? "Ekstra antrenman yap" : isTrainingDay(k) ? "Antrenmanı başlat 🔥" : "Yine de antrenman yap"}</button>
      ${!done && isTrainingDay(k) ? `<button class="btn ghost block mt" data-a="mw-open">Bugün olmaz, başka güne al</button>` : ""}</div>`}
  ${weekStrip()}
  ${runCard()}
  ${daysSince >= 42 ? `<div class="card mt" style="border-color:rgba(34,211,238,.5)"><b>🔄 Programı tazeleme zamanı</b><div class="small muted">Bu program ${Math.floor(daysSince / 7)} haftadır seninle. Soruları yeniden cevaplarsan yeni hareketlerle taze bir program çıkarırım; ağırlıkların korunur.</div><button class="btn sm cyan mt" data-a="fit-setup">Programı yenile</button></div>` : ""}
  <div class="section-title"><h2>Programın</h2><span class="small muted">${LEVEL_NAMES[p.level]} · ${p.days.map((d) => DAYS[d]).join(", ")}</span></div>
  ${p.workouts.map((w, i) => `<div class="card" style="margin-bottom:10px">
    <div class="row between"><h3>${esc(w.name)}</h3>${i === p.next % p.workouts.length ? `<span class="pill" style="color:var(--orange)">Sıradaki</span>` : ""}</div>
    <ul class="list-plain mt" style="margin-top:6px">${w.exercises.map((e) => `<li class="row between small" data-a="ex-info" data-v="${e.key}" style="cursor:pointer"><span>${exName(e.key, p)} <span class="muted">ⓘ</span></span><span class="muted">${targetText(e)}</span></li>`).join("")}</ul></div>`).join("")}
  <p class="tiny muted" style="margin:-2px 2px 0">Bir harekete dokun: nasıl yapılır, nereyi çalıştırır, video.</p>
  <button class="btn ghost block mt" data-a="fit-setup">⚙️ Soruları güncelle / programı yeniden kur</button>
  ${fit.tests.length ? `<details class="card mt fold"><summary class="row between"><b>Eski test sonuçların</b><span class="tiny muted">›</span></summary><div class="mt">${testTable()}</div></details>` : ""}
  <div class="section-title"><h2>Geçmiş</h2><span class="small muted">${fit.sessions.length} antrenman</span></div>
  ${fit.sessions.length ? `<div class="card"><ul class="list-plain">${fit.sessions.slice(-8).reverse().map((s) => `<li class="row between small"><span><b>${esc(s.name)}</b><br><span class="muted">${fmtDate(s.date)}</span></span><span class="muted right">${s.sets} set · ${Math.round(s.dur / 60)} dk<br><span class="xp-tag">+${s.xp} XP</span></span></li>`).join("")}</ul></div>` : `<div class="card empty">Henüz antrenman yok. İlki her zaman en zoru 💪</div>`}
  <p class="tiny muted center mt2">Ağırlıklar tahmini başlangıç önerisidir. İlk antrenmanda formunu bozmadan hedef tekrarı yapabileceğin şekilde ayarla. Antrenman sonunda "nasıldı?" sorusuna verdiğin cevaplarla program kendini ayarlar.</p>`;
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

/* ---------- Antrenman günleri: müsaitlik, haftalık değişiklik ---------- */
function classHint(d) {
  const sc = S.school; if (!sc?.courses?.length || (sc.term?.end && dkey() > sc.term.end)) return null;
  const l = sc.courses.filter((c) => c.attend !== false).flatMap((c) => (c.slots || []).filter((x) => x.d === d)).sort((a, b) => toMinP(a.s) - toMinP(b.s));
  if (!l.length) return { txt: "Ders yok", h: 0 };
  const e = l.map((x) => x.e).sort((a, b) => toMinP(b) - toMinP(a))[0];
  return { txt: `Ders ${l[0].s}–${e}`, h: l.reduce((a, x) => a + (toMinP(x.e) - toMinP(x.s)) / 60, 0) };
}
function availRows(sel, act, note = () => "", locked = () => false) {
  return `<div class="avail">${DAYS_LONG.map((l, d) => { const on = sel.includes(d), n = note(d) || classHint(d)?.txt || ""; return `<button data-a="${act}" data-v="${d}" class="${on ? "on" : ""}" aria-pressed="${on}" ${locked(d) ? "disabled" : ""}><b>${l}</b><span class="tiny muted grow">${n}</span><span class="check">${on ? "✓" : ""}</span></button>`; }).join("")}</div>`;
}
// Müsait günlerden, dinlenme aralığı en dengeli ve ders yükü en az olan günleri seç
function pickTrainDays(avail, n) {
  const a = [...avail].sort((x, y) => x - y); n = Math.min(n, a.length);
  if (!n) return [];
  let best = null, bs = -Infinity;
  const go = (i, cur) => {
    if (cur.length === n) {
      const gaps = cur.map((d, j) => (j ? d - cur[j - 1] : d + 7 - cur[n - 1])), sc = -gaps.reduce((t, g) => t + (g - 7 / n) ** 2, 0) - cur.reduce((t, d) => t + (classHint(d)?.h || 0), 0) * 0.15;
      if (sc > bs + 1e-9) { bs = sc; best = cur; } return;
    }
    for (let j = i; j < a.length; j++) go(j + 1, [...cur, a[j]]);
  };
  go(0, []); return best;
}
const splitN = (n) => Math.min(5, Math.max(2, n));
function trainDaysView() {
  const k = dkey(), sc = F.scope, always = sc === "always", ws = always ? null : addDays(weekStartOf(k), sc === "next" ? 7 : 0);
  const past = (d) => !always && addDays(ws, d) < k;
  const note = (d) => { if (always) return ""; const x = addDays(ws, d), dt = fmtShort(x); if (sessionOn(x)) return `${dt} · yapıldı ✓`; if (past(d)) return `${dt} · ${F.days.includes(d) ? "yapılmadı" : "geçti"}`; const h = classHint(d); return `${dt}${x === k ? " · bugün" : ""}${h ? " · " + h.txt : ""}`; };
  const p = S.fitness.program, n = F.days.length, resplit = always && p.v && S.fitness.profile && n && splitN(n) !== p.workouts.length;
  return `<div class="row between"><h2>Antrenman günlerin</h2><button class="icon-btn" data-a="close-sheet" aria-label="Kapat">✕</button></div>
  <div class="seg grid4" style="grid-template-columns:repeat(3,minmax(0,1fr))">${[["week", "Bu hafta"], ["next", "Gelecek hafta"], ["always", "Her hafta"]].map(([v, l]) => `<button data-a="td-scope" data-v="${v}" class="${sc === v ? "on" : ""}">${l}</button>`).join("")}</div>
  <p class="small muted">${always ? "Kalıcı düzenin. Bugünden itibaren geçerli olur, geçmiş günlerin değişmez." : "Sadece bu haftayı etkiler; sonraki haftalar normal düzenine döner."}</p>
  ${availRows(F.days, "td-day", note, past)}
  ${resplit ? `<button class="starter mt ${F.resplit ? "on" : ""}" data-a="tog" data-k="resplit" style="width:100%;text-align:left"><div class="grow"><b>Programı ${n} güne göre yeniden böl</b><div class="tiny muted">Kapalıysa mevcut ${p.workouts.length} antrenman sırayla devam eder. Ağırlıkların ve seviyen iki durumda da korunur.</div></div><div class="check">${F.resplit ? "✓" : ""}</div></button>` : ""}
  <button class="btn block mt2" data-a="td-save">Kaydet</button><div style="height:16px"></div>`;
}
function moveWorkoutView() {
  const k = dkey(), opts = [1, 2, 3, 4, 5, 6].map((i) => addDays(k, i)).filter((x) => !isTrainingDay(x)), av = S.fitness.profile?.avail;
  return `<div class="row between"><h2>Bugün olmuyor mu?</h2><button class="icon-btn" data-a="close-sheet" aria-label="Kapat">✕</button></div>
  <p class="small muted">Sorun değil. Başka bir güne al; bugünün yüzdesi ve serin etkilenmez.</p>
  <div class="avail">${opts.map((x) => { const d = wday(x), h = classHint(d), near = isTrainingDay(addDays(x, 1)) || (isTrainingDay(addDays(x, -1)) && addDays(x, -1) !== k); return `<button data-a="mw-to" data-v="${x}"><b>${DAYS_LONG[d]}</b><span class="tiny muted grow">${[fmtShort(x), h?.txt, near ? "antrenmana bitişik" : "", av && !av.includes(d) ? "müsait değil demiştin" : ""].filter(Boolean).join(" · ")}</span><span class="muted">›</span></button>`; }).join("")}</div>
  <button class="btn ghost block mt2" data-a="mw-skip">Bu antrenmanı atla</button><div style="height:12px"></div>`;
}
// Aynı profille yeniden böl; ağırlık, tekrar ve zorluk basamağı korunur
function resplitProgram(days) {
  const old = S.fitness.program, np = generateProgram3({ ...S.fitness.profile, days }), was = {}, rung = {};
  for (const e of old.workouts.flatMap((w) => w.exercises)) { was[e.key] = e; const l = ladderOf(e.key); if (l) rung[l] ||= e; }
  for (const w of np.workouts) w.exercises = w.exercises.map((e) => { const o = was[e.key] || rung[ladderOf(e.key)]; return o && !w.exercises.some((x) => x !== e && x.key === o.key) ? { ...o } : e; });
  np.createdAt = old.createdAt; S.fitness.program = np;
}
/* ---------- Spor 3.0: kısa sorular, değerlendirme, hareket bilgisi ---------- */
function setupView() {
  const eqT = (k, l, d) => `<button class="starter ${F.eq[k] ? "on" : ""}" data-a="su-eq" data-v="${k}" style="width:100%;text-align:left"><div class="grow"><b>${l}</b>${d ? `<div class="tiny muted">${d}</div>` : ""}</div><div class="check">${F.eq[k] ? "✓" : ""}</div></button>`;
  const opt = (k, arr) => `<div class="stack">${arr.map((l, i) => `<button class="btn opt ghost block ${+F[k] === i ? "on" : ""}" data-a="seg" data-k="${k}" data-v="${i}" style="${+F[k] === i ? "border-color:var(--acc);color:var(--acc)" : ""}">${l}</button>`).join("")}</div>`;
  return `<div class="row between"><h2>Programını çıkaralım</h2><button class="icon-btn" data-a="close-sheet" aria-label="Kapat">✕</button></div>
  <p class="small muted">Doğru ya da yanlış cevap yok; kendini nasıl görüyorsan öyle seç. Program ilk antrenmanlarda sana göre ayarlanacak.</p>
  <h3 class="mt2">1 · Ne istiyorsun?</h3>${seg("goal", Object.entries(GOALS).map(([k, g]) => [k, g.emoji + " " + g.label]), F.goal)}
  <h3 class="mt2">2 · Spor geçmişin</h3>${opt("exp", EXP)}
  <h3 class="mt2">3 · Ağır bir şeyi kaldırmak, taşımak, itmek sana nasıl gelir?</h3>${seg("str", STR.map((l, i) => [String(i), l]), String(F.str))}
  <h3 class="mt2">4 · Merdiven çıkınca ya da kısa koşuda?</h3>${seg("cardio", CARDIO.map((l, i) => [String(i), l]), String(F.cardio))}
  <h3 class="mt2">5 · Elinde ne var?</h3><p class="tiny muted" style="margin:-4px 0 6px">Vücut ağırlığı hareketleri her zaman var. Ne seçersen ona göre hareket seçerim.</p>
  ${eqT("db", "Dambıl")}${eqT("bar", "Z bar / halter", "Ağırlık plakalarıyla")}${eqT("pull", "Barfiks barı", "Kapı barı da olur")}${eqT("chair", "Sağlam sandalye / sehpa", "Dip ve split squat için")}
  ${F.eq.bar ? `<label class="f"><span>Barın boş ağırlığı (bilmiyorsan 7 kalsın)</span>${inp("barW", "number", "7")}</label>` : ""}
  <h3 class="mt2">6 · Hangi günler müsaitsin?</h3>
  <p class="tiny muted" style="margin:-4px 0 6px">Yapabileceğin bütün günleri işaretle. Aralarından dinlenmene ve derslerine en uygun olanları ben seçerim.</p>
  ${availRows(F.avail, "su-av")}
  <label class="f"><span>Haftada kaç gün antrenman istersin?</span></label><div class="seg grid4" style="grid-template-columns:repeat(5,minmax(0,1fr))">${[1, 2, 3, 4, 5].map((n) => `<button data-a="seg" data-k="cnt" data-v="${n}" class="${+F.cnt === n ? "on" : ""}">${n}</button>`).join("")}</div>
  <div class="note mt">${!F.avail.length ? "Önce en az bir müsait gün seç." : `Antrenman günlerin: <b>${pickTrainDays(F.avail, +F.cnt).map((d) => DAYS_LONG[d]).join(", ")}</b>${F.avail.length < +F.cnt ? ` · ${F.avail.length} müsait günün var, o yüzden ${F.avail.length} gün` : ""}. Sonradan istediğin gibi değiştirebilirsin.`}</div>
  <label class="f"><span>Bir antrenmana ne kadar vaktin var?</span>${seg("min", [["20", "20 dk"], ["30", "30 dk"], ["45", "45 dk"], ["60", "60 dk"]], F.min)}</label>
  <h3 class="mt2">7 · Ağrıyan ya da sakat bir yerin var mı?</h3><div class="seg grid4">${Object.entries(INJURY_REGIONS).map(([r, l]) => `<button data-a="su-inj" data-v="${r}" class="${F.inj[r] ? "on" : ""}">${l}</button>`).join("")}</div>
  <p class="tiny muted">Seçtiğin bölgeyi zorlayan hareketleri programa koymam.</p>
  ${S.fitness.program ? `<p class="tiny muted mt">Yeni program kurulunca aynı hareketlerdeki ağırlıkların korunur.</p>` : ""}
  <button class="btn block green mt2" data-a="su-save">Programımı çıkar ⚡</button><div style="height:20px"></div>`;
}
function programSummary(p) {
  return `${p.workouts.map((w) => `<div class="card mt"><h3>${esc(w.name)}</h3><ul class="list-plain">${w.exercises.map((e) => `<li class="row between small" data-a="ex-info" data-v="${e.key}"><span>${exName(e.key, p)} <span class="muted">ⓘ</span></span><span class="muted">${targetText(e)}</span></li>`).join("")}</ul></div>`).join("")}`;
}
function exInfoView(key, inSession) {
  const e = EX[key]; if (!e) return "";
  const m = e.m || { p: [], s: [] }, dn = easier(key), up = harder(key);
  return `<div class="row between"><h2 style="font-size:19px">${esc(e.name)}</h2><button class="icon-btn" data-a="${inSession ? "info-back" : "close-sheet"}" aria-label="Kapat">✕</button></div>
  <div class="card">${muscleMap(m.p, m.s)}
    <div class="small mt"><b style="color:var(--acc)">Ana:</b> ${m.p.map((x) => MUSCLES[x]).join(", ") || "—"}${m.s.length ? `<br><b class="muted">Yardımcı:</b> ${m.s.map((x) => MUSCLES[x]).join(", ")}` : ""}</div></div>
  ${e.steps?.length ? `<div class="section-title"><h2>Nasıl yapılır</h2></div><ol class="card small" style="padding-left:30px;line-height:1.6;margin:0">${e.steps.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>` : ""}
  ${e.errs?.length ? `<div class="section-title"><h2>Sık hatalar</h2></div><ul class="card small" style="padding-left:30px;line-height:1.6;margin:0">${e.errs.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
  ${e.tip ? `<div class="note mt">💡 ${esc(e.tip)}</div>` : ""}
  ${dn || up ? `<div class="card small mt">${dn ? `⬇️ Daha kolayı: <b>${esc(EX[dn].name)}</b>` : ""}${dn && up ? "<br>" : ""}${up ? `⬆️ Daha zoru: <b>${esc(EX[up].name)}</b>` : ""}<div class="tiny muted">Antrenman sonunda verdiğin cevaplara göre uygulama basamak değiştirir.</div></div>` : ""}
  <a class="btn block mt2" href="${videoUrl(key)}" target="_blank" rel="noopener">▶ YouTube'da nasıl yapıldığını izle</a>
  <p class="tiny muted center">YouTube'da "${esc(e.en || e.name)}" araması açılır.</p>
  ${inSession ? `<button class="btn ghost block mt" data-a="info-back">‹ Antrenmana dön</button>` : ""}<div style="height:16px"></div>`;
}
function evalView() {
  const a = S.fitness.active, p = S.fitness.program;
  const list = a.ex.filter((e) => e.sets.some((s) => s.done) || true);
  return `<div class="row between"><h2>Nasıl geçti?</h2><button class="icon-btn" data-a="eval-back" aria-label="Geri">‹</button></div>
  <p class="small muted">Bu cevaplara göre bir sonraki antrenmanı ayarlarım: kolaysa ağırlık/tekrar artar ya da daha zor versiyona geçersin; yapamadıysan bir basamak kolaylaşır. Tahmini seçimleri yaptığın setlerden doldurdum, istersen değiştir.</p>
  <label class="f"><span>Genel olarak</span>${seg("overall", Object.entries(OVERALL), F.overall)}</label>
  ${list.map((le) => { const k = le.plan.key, done = le.sets.filter((s) => s.done); return `<div class="card" style="padding:12px"><div class="row between"><b>${esc(exName(k, p))}</b><span class="tiny muted">${done.length}/${le.sets.length} set${done.length ? " · " + done.map((s) => (s.r || "?") + (EX[k].load === "time" ? " sn" : "") + (s.w ? "×" + s.w + " kg" : "")).join(", ") : ""}</span></div>
    <div class="seg grid4 mt" style="grid-template-columns:repeat(2,1fr)">${Object.entries(RATES).map(([v, l]) => `<button data-a="ev-rate" data-k="${k}" data-v="${v}" class="${F.rates[k] === v ? "on" : ""}">${l}</button>`).join("")}</div></div>`; }).join("")}
  <button class="btn block green mt2" data-a="eval-save">Kaydet ve bitir 🏁</button><div style="height:20px"></div>`;
}
/* ---------- Spor 2.0 ---------- */
function precheckForm() {
  const p = S.fitness.program, w = p.workouts[p.next % p.workouts.length];
  const prev = buildSession(p, w, { energy: F.energy, pain: F.pain, minutes: +F.min });
  const chronic = Object.keys(p.injuries || {});
  return `<div class="row between"><div><div class="label">Antrenman öncesi · 20 sn</div><h2 style="margin-top:4px">${esc(w.name)}</h2></div><button class="icon-btn" data-a="close-sheet">✕</button></div>
  <label class="f"><span>Enerjin nasıl?</span>${seg("energy", Object.entries(ENERGY), F.energy)}</label>
  <label class="f"><span>Bugün ağrıyan bir yer var mı?</span><div class="seg grid4">${Object.entries(INJURY_REGIONS).map(([r, l]) => `<button data-a="pain-t" data-v="${r}" class="${F.pain.includes(r) ? "on" : ""}">${l}</button>`).join("")}</div></label>
  ${chronic.length ? `<p class="tiny muted" style="margin:-4px 0 8px">Programın zaten ${chronic.map((r) => INJURY_REGIONS[r].toLowerCase()).join(", ")} için ayarlı.</p>` : ""}
  <label class="f"><span>Ne kadar vaktin var?</span>${seg("min", [["20", "20 dk"], ["30", "30 dk"], ["45", "45 dk"], ["60", "60 dk"]], F.min)}</label>
  <div class="card mt"><div class="label">Bugünkü antrenman</div>
    <ul class="list-plain mt" style="margin-top:6px">${prev.ex.map((e) => `<li class="row between small"><span>${e.from ? "↔ " : ""}${exName(e.key, p)}</span><span class="muted">${targetText(e)}</span></li>`).join("")}</ul>
    ${prev.notes.length ? `<div class="note mt">${prev.notes.map(esc).join("<br>")}</div>` : ""}</div>
  ${F.pain.length ? `<p class="tiny muted mt">Keskin, batıcı ya da şişlikli bir ağrıysa bugün dinlen; zorlamak iyileşmeyi uzatır. Geçmiyorsa bir doktora göster.</p>` : ""}
  <button class="btn block gold mt2" data-a="pre-go">Başla 🔥</button>
  ${F.pain.length || F.energy === "yorgun" ? `<button class="btn ghost block mt" data-a="pre-rest">Bugün dinleneceğim</button>` : ""}<div style="height:12px"></div>`;
}
function swapView() {
  const a = S.fitness.active, p = S.fitness.program, i = F.swapI, le = a.ex[i];
  const cur = le.plan.key, regions = [...(a.pain || []), ...Object.keys(p.injuries || {})];
  const alts = alternatives(cur, regions, a.ex.map((x) => x.plan.key), p.eq || null);
  return `<div class="row between"><h2>↔ Hareketi değiştir</h2><button class="icon-btn" data-a="swap-back">✕</button></div>
  <p class="small muted">${esc(exName(cur, p))} yerine aynı kas grubundan:</p>
  ${alts.length ? alts.map((k) => `<button class="starter" data-a="swap-do" data-v="${k}" style="width:100%;text-align:left"><div class="grow"><b>${esc(exName(k, p))}</b><div class="tiny muted">${esc(EX[k].tip)}</div></div><span class="muted" style="font-size:20px">›</span></button>`).join("") : `<div class="card small muted">Bu grupta, ağrıyan bölgeni zorlamayan başka hareket kalmadı. Bu hareketi atlayabilirsin.</div>`}
  <button class="btn ghost block mt2" data-a="swap-skip">Bu hareketi bugün atla</button><div style="height:12px"></div>`;
}

function runCard() {
  const fit = S.fitness, k = dkey(), goal = +fit.runGoal || 0, km = weekKm(fit.runs, k);
  const recent = [...fit.runs].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4);
  const pct = goal ? Math.min(100, Math.round((km / goal) * 100)) : 0;
  return `<div class="section-title"><h2>Koşu</h2><span class="small muted">bu hafta</span></div>
  <div class="card">
    <div class="row between"><div class="px-font" style="font-size:28px;font-weight:700">${km.toFixed(1)}<span class="small muted"> ${goal ? `/ ${goal}` : ""} km</span></div>
      ${goal && km >= goal ? `<span class="pill green">Hedef ✓</span>` : goal ? `<span class="tiny muted">${(goal - km).toFixed(1)} km kaldı</span>` : `<button class="btn sm ghost" data-a="run-goal">Hedef koy</button>`}</div>
    ${goal ? `<div class="progress-mini mt"><div style="width:${pct}%"></div></div>` : ""}
    ${recent.length ? `<ul class="list-plain mt" style="margin-top:10px">${recent.map((r) => `<li class="row between small" data-a="run-edit" data-id="${r.id}"><span><b>${(+r.km).toFixed(2)} km</b>${r.min ? ` · ${r.min} dk · ${pace(r.min, r.km)}` : ""}<br><span class="muted">${fmtDate(r.date).split(" ").slice(0, 3).join(" ")}${r.src === "nrc" ? " · 📲 NRC" : ""}</span></span><span class="xp-tag">+${r.xp} XP</span></li>`).join("")}</ul>` : `<p class="small muted" style="margin:8px 0 0">Nike Run Club koşuların Apple Sağlık üzerinden buraya otomatik gelebilir.</p>`}
    <div class="row mt"><button class="btn sm grow" data-a="run-new">＋ Koşu</button><button class="btn sm ghost grow" data-a="run-nrc">📲 NRC bağla</button>${goal ? `<button class="btn sm ghost" data-a="run-goal">🎯</button>` : ""}</div>
  </div>`;
}
function runForm() {
  return `<div class="row between"><h2>${F.id ? "Koşuyu düzenle" : "Koşu ekle"}</h2><button class="icon-btn" data-a="close-sheet">✕</button></div>
  <div class="row"><label class="f grow"><span>Mesafe (km)</span>${inp("km", "text", "5,0", 'inputmode="decimal"')}</label><label class="f grow"><span>Süre (dk, isteğe bağlı)</span>${inp("min", "number", "30")}</label></div>
  <label class="f"><span>Tarih</span>${inp("date", "date")}</label>
  ${F.km && F.min ? `<div class="note">Tempo: <b>${pace(+F.min, +F.km)}</b></div>` : ""}
  <p class="tiny muted">Koşu XP'si: 15 + km başına 8 (en fazla 80). Haftalık hedefi tutturursan +50 bonus.</p>
  <button class="btn block mt2" data-a="run-save">Kaydet</button>
  ${F.id ? `<button class="btn danger block mt" data-a="run-del">Sil</button>` : ""}<div style="height:12px"></div>`;
}
function runGoalForm() {
  return `<div class="row between"><h2>🎯 Haftalık koşu hedefi</h2><button class="icon-btn" data-a="close-sheet">✕</button></div>
  <label class="f"><span>Her hafta (Pzt–Paz)</span>${seg("g", [["0", "Yok"], ["5", "5 km"], ["10", "10 km"], ["15", "15 km"], ["20", "20 km"], ["30", "30 km"]], F.g)}</label>
  <p class="tiny muted">Yeni başlıyorsan haftalık artışı %10 civarında tut; ani artış diz ve kaval kemiği sorunlarının en sık sebebi.</p>
  <button class="btn block mt2" data-a="run-goal-save">Kaydet</button><div style="height:12px"></div>`;
}
function runNrcForm() {
  if (!S.notify.hookToken) { S.notify.hookToken = newToken(); save(); }
  const u = `${FN}?a=hook&t=${S.notify.hookToken}&e=run&km=`;
  return `<div class="row between"><h2>📲 Nike Run Club bağlantısı</h2><button class="icon-btn" data-a="close-sheet">✕</button></div>
  <p class="small muted">NRC'nin doğrudan bağlantısı yok, ama koşularını Apple Sağlık'a yazıyor. Bir Kestirme, NRC'yi kapattığında bugünkü NRC mesafeni Bir Ben'e gönderir. Aynı gün birden çok gelirse en son toplam geçerli olur.</p>
  ${cloud.user ? "" : `<div class="note" style="border-color:var(--warn)">Önce Ben sekmesinden buluta giriş yapmalısın.</div>`}
  <div class="note"><b>Önce:</b> NRC → Profil → Ayarlar → Bağlantılar → <b>Sağlık</b> açık olsun.</div>
  <ol class="small" style="padding-left:18px;line-height:1.65">
    <li><b>Kestirmeler</b> → <b>Otomasyon</b> → <b>＋</b> → <b>Uygulama</b> → <b>Nike Run Club</b> → sadece <b>Kapandığında</b> → <b>Hemen Çalıştır</b></li>
    <li>Eylem ekle: <b>Sağlık Örneklerini Bul</b><br><span class="tiny muted">Tür: <b>Yürüme + Koşu Mesafesi</b> · Filtre ekle: <b>Kaynak</b> = Nike Run Club · <b>Başlangıç Tarihi</b> = bugün · Birim: <b>km</b></span></li>
    <li>Eylem ekle: <b>İstatistikleri Hesapla</b> → <b>Toplam</b> (Sağlık Örnekleri)</li>
    <li>Eylem ekle: <b>Metin</b> → aşağıdaki linki yapıştır, sonuna <b>İstatistikler</b> değişkenini ekle</li>
    <li>Eylem ekle: <b>URL'nin İçeriğini Al</b> → (Metin)</li>
  </ol>
  <label class="f"><span>Link (sonuna mesafe değişkeni gelecek)</span><div class="row"><input type="text" readonly value="${esc(u)}"><button class="btn sm cyan" data-a="copy" data-v="${esc(u)}">Kopyala</button></div></label>
  <p class="tiny muted">Menüler iOS sürümüne göre biraz farklı adlandırılmış olabilir. Takılırsan ekran görüntüsü at, birlikte kuralım. Çalışmazsa "＋ Koşu" ile elle girmek her zaman mümkün.</p><div style="height:12px"></div>`;
}
function runCommit(r, prevXp = 0) {
  const fit = S.fitness, k = r.date;
  r.xp = runXp(+r.km);
  const delta = r.xp - prevXp;
  addStat("beden", delta);
  if (delta > 0) grant(delta, Math.ceil(delta / 3), "Koşu"); else { S.xp = Math.max(0, S.xp + delta); save(); }
  const wk = weekStartK(k), goal = +fit.runGoal || 0;
  fit.runBonus ||= {};
  if (goal && !fit.runBonus[wk] && weekKm(fit.runs, k) >= goal) {
    fit.runBonus[wk] = 50; addStat("beden", 50);
    setTimeout(() => { grant(50, 25, "Haftalık koşu hedefi 🎯"); confetti(); }, 700);
  }
}

function sessionView() {
  if (UI.info) return exInfoView(UI.info, true);
  if (UI.evalOpen) return evalView();
  if (UI.swap) return swapView();
  const a = S.fitness.active, p = S.fitness.program;
  const w = p.workouts.find((x) => x.id === a.workoutId);
  const doneSets = a.ex.reduce((n, e) => n + e.sets.filter((s) => s.done).length, 0);
  const totalSets = a.ex.reduce((n, e) => n + e.sets.length, 0);
  return `<div class="row between"><div><div class="tiny muted" style="font-weight:800">ANTRENMAN · <span data-since="${a.startedAt}">${mmss(Date.now() - a.startedAt)}</span></div><h2>${esc(w.name)}</h2></div>
    <button class="icon-btn" data-a="close-sheet">⌄</button></div>
  <div class="xpbar"><div style="width:${Math.round((doneSets / totalSets) * 100)}%"></div></div>
  <div class="small muted" style="margin-top:6px">${doneSets}/${totalSets} set</div>
  <details class="card mt" ${doneSets ? "" : "open"}><summary style="font-weight:800">🔥 Isınma (5 dk)</summary><ul class="small muted" style="margin:8px 0 0;padding-left:18px">${WARMUP.map((x) => `<li>${x}</li>`).join("")}</ul></details>
  ${a.notes?.length ? `<div class="note mt">${a.notes.map(esc).join("<br>")}</div>` : ""}
  <div class="mt">${a.ex.map((le, i) => {
    const e = le.plan || w.exercises[i];
    const load = EX[e.key].load;
    const ph = load === "time" ? e.target : e.repMin + "-" + e.repMax;
    return `<div class="ex"><div class="row between"><div class="name">${exName(e.key, p)}</div><span class="row" style="gap:6px"><span class="pill">${targetText(e)}</span><button class="btn sm ghost" data-a="info-open" data-v="${e.key}" aria-label="Nasıl yapılır" style="padding:4px 9px">ⓘ</button>${le.sets.some((s) => s.done) ? "" : `<button class="btn sm ghost" data-a="swap-open" data-i="${i}" aria-label="Değiştir" style="padding:4px 9px">↔</button>`}</span></div>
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
  return `<div class="topbar"><div class="row"><button class="icon-btn" data-a="go-back" aria-label="Geri">‹</button><h1>Ödüller</h1></div><span class="chip">Altın <b>${S.gold}</b></span></div>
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
function renderMe(part) {
  const li = levelInfo(S.xp), st = streakInfo();
  const k = dkey();
  const week = Array.from({ length: 7 }, (_, i) => addDays(k, i - 6)).map((date) => ({ date, ...dayStat(date) }));
  const openRewards = S.rewards.filter((r) => (r.mode === "level" ? li.level >= r.level : S.gold >= r.cost) && (!(r.claims || []).length || r.repeat)).length;
  const html = `<div class="topbar"><h1>${esc(S.profile.name || "Ben")}</h1><button class="icon-btn" data-a="settings" aria-label="Ayarlar">${icon("gear", "currentColor", 2)}</button></div>
  <div class="card room-card">${roomHtml({ editable: true })}
    <div class="room-info"><div class="row between"><span class="title-badge">LV ${li.level} · ${titleOf(li.level)}</span><span class="tiny muted">${S.xp} toplam XP</span></div>
    ${xpBlocks(li.pct)}
    <div class="tiny muted">Sıradaki unvan: <b style="color:var(--ink)">${titleOf(Math.floor((li.level - 1) / 5) * 5 + 6)}</b> (Lv ${Math.floor((li.level - 1) / 5) * 5 + 6})${li.level < 5 ? " · Lv 3'te filiz, Lv 5'te bitkin gelir" : ""}</div>
    <div class="tiny muted">Bugünün kıyafeti: <b style="color:var(--ink)">${OUTFITS[outfitFor(S.avatar, dkey())].label}</b></div></div></div>
  ${S.me?.done ? `<button class="card row mt" data-a="card-open" style="width:100%;text-align:left;color:var(--ink)"><div class="grow"><div class="label">Sınıf</div><b class="px-font" style="font-size:18px;color:var(--acc)">${CLASSES[S.me.cls].name}</b>${S.me.weakness ? `<div class="tiny muted">Zayıf nokta: ${BLOCKERS[S.me.weakness]}</div>` : ""}</div><span class="muted px-font">Karakter kartı ›</span></button>`
    : `<button class="card row mt accent" data-a="persona-open" style="width:100%;text-align:left;color:var(--ink)"><div class="grow"><b class="px-font" style="font-size:16px">Karakter Oluşturma testi</b><div class="tiny muted">Sınıfını ve sana özel kuralları öğren</div></div><span class="muted px-font">›</span></button>`}
  <button class="card row mt" data-a="go-rewards" style="width:100%;text-align:left;color:var(--ink)"><span style="color:var(--acc)">${icon("gift", "currentColor", 3)}</span><div class="grow"><b class="px-font" style="font-size:16px">Ödüller</b><div class="tiny muted">${S.gold} altın · ${openRewards} ödül alınabilir</div></div><span class="muted px-font">›</span></button>
  <button class="card row mt" data-a="tour-start" style="width:100%;text-align:left;color:var(--ink)"><span style="font-size:22px;width:28px;text-align:center">📖</span><div class="grow"><b class="px-font" style="font-size:16px">Kullanım kılavuzu</b><div class="tiny muted">Uygulamayı ekran ekran tanıtan 1 dakikalık tur</div></div><span class="muted px-font">›</span></button>
  <button class="card row mt" data-a="go-wallet" style="width:100%;text-align:left;color:var(--ink)"><span style="font-size:22px;width:28px;text-align:center">💰</span><div class="grow"><b class="px-font" style="font-size:16px">Cüzdan</b><div class="tiny muted">${S.wallet && (S.wallet.income.length || S.wallet.fixed.length) ? `Bu ay kalan: ${money(monthSummary(S.wallet, dkey()).left)}` : "Gelir, gider, borç, istek listesi"}</div></div><span class="muted px-font">›</span></button>
  <button class="card row mt" data-a="go-garage" style="width:100%;text-align:left;color:var(--ink)"><span style="font-size:22px;width:28px;text-align:center">🏍️</span><div class="grow"><b class="px-font" style="font-size:16px">Garaj</b><div class="tiny muted">${S.garage?.vehicles.length ? (alerts(S.garage, dkey()).length ? `${alerts(S.garage, dkey()).length} hatırlatma var` : `${esc(S.garage.vehicles[0].name)} · ${fmtKm(S.garage.vehicles[0].km)}`) : "Motor bakımı, sigorta, muayene"}</div></div><span class="muted px-font">›</span></button>
  <button class="card row mt" data-a="room-open" style="width:100%;text-align:left;color:var(--ink)"><span style="font-size:22px;width:28px;text-align:center">🏠</span><div class="grow"><b class="px-font" style="font-size:16px">Odam</b><div class="tiny muted">${unlockedItems(S, levelInfo(S.xp).level).length}/${ITEMS.length} eşya${S.pet ? " · " + esc(S.pet.name) : ""}</div></div><span class="muted px-font">›</span></button>
  <button class="card row mt" data-a="go-report" style="width:100%;text-align:left;color:var(--ink)"><span style="font-size:22px;width:28px;text-align:center">📊</span><div class="grow"><b class="px-font" style="font-size:16px">Haftalık rapor</b><div class="tiny muted">Görev, uyku, spor, ders, para · haftalık değerlendirme</div></div><span class="muted px-font">›</span></button>
  <button class="card row mt" data-a="go-ibadet" style="width:100%;text-align:left;color:var(--ink)"><span style="font-size:22px;width:28px;text-align:center">🕌</span><div class="grow"><b class="px-font" style="font-size:16px">İbadet</b><div class="tiny muted">${S.ibadet?.on ? (() => { const t = ibTimes(), nx = nextPrayer(t, nowMinute()); return `${nx.label} ${fmtP(nx.min)} · ${leftTxt(nx.left)} kaldı`; })() : "Namaz vakitleri · kapalı"}</div></div><span class="muted px-font">›</span></button>
  <button class="card row mt" data-a="whats-new" style="width:100%;text-align:left;color:var(--ink)"><span style="font-size:22px;width:28px;text-align:center">✨</span><div class="grow"><b class="px-font" style="font-size:16px">Yenilikler</b><div class="tiny muted">Son güncellemelerde neler eklendi · v${APP_VERSION}</div></div><span class="muted px-font">›</span></button>
  <!--stats--><div class="section-title"><h2>Statlar</h2></div>
  <div class="card">${Object.entries(STATS).map(([k, st2]) => { const L = statLevel(S.statXp[k]); return `<div class="row" style="padding:5px 0"><span class="px-font" style="width:64px;font-size:13px">${st2.label}</span><span class="px-font" style="width:34px;font-size:13px;color:${st2.color}">${L.level}</span><div class="grow"><div class="xpblocks thin">${Array.from({ length: 10 }, (_, i) => `<i style="${i < Math.round(L.pct / 10) ? "background:" + st2.color : ""}"></i>`).join("")}</div></div></div>`; }).join("")}
    <p class="tiny muted" style="margin:8px 0 0">${Object.values(STATS).map((x) => `${x.label}: ${x.desc}`).join(" · ")}</p></div>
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
  <!--data--><div class="section-title"><h2>Bulut</h2></div>
  ${cloudCard()}
  <div class="section-title"><h2>Bildirimler</h2></div>
  ${notifyCard()}
  <div class="section-title"><h2>Veriler</h2></div>
  <div class="card stack">
    <div class="small muted">${cloud.user ? "Verilerin bu telefonda ve bulutta. Bulut her hafta otomatik bir kopya alır; son 8 hafta saklanır." : "Verilerin sadece bu telefonda duruyor. Buluta giriş yap ya da ara sıra dosya olarak yedek al."}</div>
    ${cloud.user ? `<button class="btn ghost block" data-a="bk-open">🗂 Bulut yedekleri${S.meta.backupAt ? ` · son: ${fmtShort(dkey(new Date(S.meta.backupAt)))}` : ""}</button>${backups.error ? `<div class="tiny red">${esc(backups.error)}</div>` : ""}` : ""}
    <div class="row"><button class="btn ghost grow" data-a="export">⬇️ Dosyaya yedekle</button><button class="btn ghost grow" data-a="import">⬆️ Dosyadan yükle</button></div>
    <div class="tiny muted">Veri boyutu: ${dataSizeTxt()}${errLog().length ? ` · <button class="btn sm ghost" data-a="err-open">Hata günlüğü (${errLog().length})</button>` : ""}</div>
  </div>
  <p class="tiny muted center mt2">Bir Ben · v${APP_VERSION}</p>
  <input type="file" id="import-file" accept="application/json,.json" class="hidden">`;
  const [, stats, data] = html.split(/<!--(?:stats|data)-->/);
  return part === "stats" ? stats : part === "data" ? data : html;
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
const NOTIF_TYPES = [
  ["morning", "☀️ Sabah planı", "Günün görevleri, dersler, sınavlar"], ["evening", "🌙 Akşam kontrolü", "Görev kaldıysa seri uyarısı"],
  ["class", "📚 Ders öncesi", "Dersten 15 dk önce"], ["exam", "📝 Sınav arifesi", "Sınavdan önceki akşam"],
  ["task", "⏰ Saatli görevler", "Saati gelen görev"], ["med", "💊 İlaç", "Doz saati ve hatırlatma"],
  ["bed", "🛏 Yatma vakti", "Yatmadan 30 dk önce"], ["namaz", "🕌 Namaz vakitleri", "İbadet açıksa"],
  ["weekly", "📊 Haftalık özet", "Pazar akşamı"], ["ig", "📵 Instagram", "Uzun süre açık kalınca"], ["focus", "⏳ Odak bitişi", "Odak sayacı bitince"],
];
function notifyForm() {
  const hookUrl = (e) => `${FN}?a=hook&t=${S.notify.hookToken}&e=${e}`;
  return `<div class="row between"><h2>🔔 Bildirim ayarları</h2><button class="icon-btn" data-a="close-sheet">✕</button></div>
  <h3 class="mt2">Günlük hatırlatmalar</h3>
  <label class="f"><span>☀️ Sabah planı</span><div class="row">${inp("morning", "time")}${seg("morningOn", [["1", "Açık"], ["0", "Kapalı"]], F.morningOn)}</div></label>
  <label class="f"><span>🌙 Akşam kontrolü (görev kaldıysa)</span><div class="row">${inp("evening", "time")}${seg("eveningOn", [["1", "Açık"], ["0", "Kapalı"]], F.eveningOn)}</div></label>
  <h3 class="mt2">Hangi bildirimler gelsin?</h3>
  <div class="card">${NOTIF_TYPES.map(([k, l, d]) => `<div class="row between" style="padding:8px 0;border-bottom:1px solid var(--line)"><div class="grow"><b>${l}</b><div class="tiny muted">${d}</div></div>${togBtn("nt-type\" data-v=\"" + k, S.notify.types?.[k] !== false)}</div>`).join("")}</div>
  <h3 class="mt2">🤫 Sessiz saatler</h3>
  <p class="small muted">Bu aralıkta bildirim gelmez (ilaç hatırlatması hariç).</p>
  <label class="f"><span>Sessiz saatler</span>${seg("qOn", [["1", "Açık"], ["0", "Kapalı"]], F.qOn)}</label>
  <div class="row"><label class="f grow"><span>Başlangıç</span>${inp("qFrom", "time")}</label><label class="f grow"><span>Bitiş</span>${inp("qTo", "time")}</label></div>
  <label class="f"><span>Günde en fazla kaç bildirim?</span>${seg("cap", [["0", "Sınırsız"], ["6", "6"], ["10", "10"], ["15", "15"]], F.cap)}</label>
  <p class="tiny muted">Sınır dolunca sadece ilaç hatırlatmaları gelmeye devam eder.</p>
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
  <p class="tiny muted">Instagram'ı açıp kapattığın anlar ayrıca uygulamaya da düşer; Özgürlük'te günlük Instagram süren otomatik hesaplanır.</p>
  ${hookDiag()}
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
  <label class="f"><span>Görünüm</span>${seg("look", [["sade", "Sade"], ["klasik", "Klasik"]], F.look || "sade")}</label>
  <label class="f"><span>Tema</span>${seg("theme", [["auto", "Otomatik"], ["light", "Gündüz"], ["dark", "Gece"]], F.theme)}</label>
  ${F.look !== "klasik" ? "" : `<label class="f"><span>Yazı tipi</span>${seg("font", [["pixel", "Piksel"], ["readable", "Okunaklı"]], F.font || "pixel")}</label>
  <p class="tiny muted" style="margin-top:-6px">Okunaklı: başlıklar piksel kalır, butonlar ve küçük yazılar normal yazı tipiyle gösterilir.</p>`}
  <div class="note mt">Otomatikte <b>${esc(S.prefs.place || "konumun")}</b> için gün doğumunda (${sunText(S.prefs).rise}) gündüz temasına, gün batımında (${sunText(S.prefs).set}) gece temasına geçer.
  <div class="mt" style="margin-top:8px"><button class="btn sm ghost" data-a="geo">Konumumu kullan</button></div></div>
  <button class="btn block mt" data-a="save-settings">Kaydet</button>
  <div class="note mt2">Uygulamayı iPhone'da tam ekran kullanmak için: Safari'de paylaş ⬆️ → <b>Ana Ekrana Ekle</b>.</div>
  ${F.look === "klasik" ? "" : `<button class="btn ghost block mt2" data-a="layout-open">Hangi hatırlatmalar çıksın?</button>`}
  <button class="btn ghost block mt2" data-a="persona-open">Karakter testini ${S.me?.done ? "yeniden yap" : "başlat"}</button>
  <button class="btn danger block mt2" data-a="reset">Tüm verileri sıfırla</button>`;
}

/* ================= OLAYLAR ================= */
const A = {
  "close-sheet": () => { if (swTimer) { clearInterval(swTimer.id); swTimer = null; } closeSheet(); render(); },
  "close-lvl": (el) => el.closest(".levelup").remove(),
  seg: (el) => {
    if (el.dataset.k === "rtCap") { S.prefs.routineCap = +el.dataset.v; save(); rerenderSheet(); return render(); }
    if (el.dataset.k === "finalMode") { S.prefs.finalMode = el.dataset.v; _plan = null; save(); return render(); }
    if (el.dataset.k === "exprep") { const e = S.school.exams.find((x) => x.id === UI.examId); if (e) { e.prep = +el.dataset.v; syncPrepTasks(); save(); } return rerenderSheet(); }
    F[el.dataset.k] = el.dataset.v; rerenderSheet() || (sheetFn ? null : render());
  },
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
      S.profile.name = cap(F.name);
    }
    UI.onbStep++;
    render();
  },
  "starter-freq": (el) => { F.sfreq[+el.dataset.i] = el.dataset.v; render(); },
  starter: (el) => {
    const i = +el.dataset.i;
    F.starters = F.starters.includes(i) ? F.starters.filter((x) => x !== i) : [...F.starters, i];
    render();
  },
  "onb-finish": () => {
    (F.starters || []).forEach((i) => { const { freq, ...t } = STARTERS[i]; S.tasks.push({ id: uid(), ...t, ...freqData(F.sfreq?.[i] || freq), createdAt: dkey() }); });
    S.rewards = [
      { id: uid(), title: "1 bölüm dizi / film", icon: "📺", mode: "gold", cost: 120, repeat: true, claims: [] },
      { id: uid(), title: "Sevdiğim yerden yemek", icon: "🍔", mode: "level", level: 5, repeat: false, claims: [] },
      { id: uid(), title: "Kendime bir hediye", icon: "🛍️", mode: "level", level: 10, repeat: false, claims: [] },
    ];
    S.onboarded = true;
    S.prefs.seenVersion = APP_VERSION;
    F = {};
    save();
    render();
    confetti();
    setTimeout(() => tourStart(0), 900);
  },
  /* görevler */
  toggle: (el) => toggleTask(el.dataset.id),
  "add-on-day": (el) => { F = { title: "", icon: "🎯", cat: "kisisel", diff: "2", type: "once", days: [], date: el.dataset.v, time: "" }; openSheet(taskForm); },
  "add-task": (el) => { F = { title: "", icon: "🎯", cat: "kisisel", diff: "2", type: el?.dataset?.v === "repeat" ? "daily" : "once", days: [], date: dkey(), time: "" }; openSheet(taskForm); },
  "edit-task": (el) => { const t = S.tasks.find((x) => x.id === el.dataset.id); F = { ...t, diff: String(t.diff), days: [...(t.days || [])] }; openSheet(taskForm); },
  "save-task": () => {
    if (!String(F.title || "").trim()) return toast("Görev adı yaz");
    if (F.type === "weekly" && !F.days.length) return toast("En az bir gün seç");
    const data = { title: cap(F.title), icon: F.icon, cat: F.cat, diff: +F.diff, type: F.type, days: F.type === "weekly" ? F.days : [], date: F.type === "once" ? F.date || dkey() : null, due: F.type === "once" ? F.due || "" : "", time: F.time || "", goal: F.goal || null, project: F.project || null, min: +F.min || 0, imp: F.imp === "1" || F.imp === true };
    if (F.type === "range") { data.from = F.from; data.to = F.to; data.examId = F.examId; }
    if (!F.id && data.type !== "once" && data.type !== "range") {
      const dup = similarTo(data.title);
      if (dup && !confirm(`"${dup.title}" zaten var (${freqLabel(dup)}). Yine de ayrı bir görev olarak eklensin mi?\n\nİptal dersen ekleme yapmam; mevcut görevi Düzenim'den ayarlayabilirsin.`)) return;
    }
    if (F.id) Object.assign(S.tasks.find((x) => x.id === F.id), data);
    else S.tasks.push({ id: uid(), createdAt: dkey(), ...data });
    const back = F.backTo || (F.id && F.project);
    save(); closeSheet(); render(); toast(F.id ? "Kaydedildi" : "Görev eklendi 🗡️");
    if (back && projById(back)) { F = { pid: back }; openSheet(projView, true); }
  },
  "task-menu": (el) => { F = { mid: el.dataset.id }; openSheet(taskMenuView); },
  "task-move": (el) => {
    const t = S.tasks.find((x) => x.id === F.mid), k = el.dataset.v || F.pick;
    if (!k) return toast("Bir gün seç");
    if (t.type === "once") { t.date = k; } else { if (scheduledOn(t, k)) { closeSheet(); return toast("Bu görev o gün zaten var"); } S.extras ||= {}; (S.extras[k] ||= {})[t.id] = 1; if (S.skips?.[k]?.[t.id]) delete S.skips[k][t.id]; }
    _plan = null; closeSheet(); save(); render();
    toast(k === dkey() ? "Bugüne eklendi ☀️" : `${fmtDate(k).split(" ").slice(0, 2).join(" ")} gününe kondu 🗓`);
  },
  "task-did": (el) => { F = { mid: el.dataset.id || F.mid }; openSheet(didView); },
  "task-did-on": (el) => { const id = F.mid; closeSheet(); didOn(id, el.dataset.v); render(); },
  "task-did-vague": (el) => {
    const t = S.tasks.find((x) => x.id === F.mid); if (!t) return;
    const v = el.dataset.v, k = dkey();
    const xp = v === "older" ? 0 : Math.round(DIFFS[t.diff].xp * multiplier());
    if (t.type === "once") { t.doneAt = v === "week" ? addDays(k, -1) : v === "lastweek" ? addDays(weekStartOf(k), -3) : addDays(k, -(PAST_DAYS + 1)); t.vague = 1; }
    S.looseDone ||= []; S.looseDone.push({ id: t.id, at: k, when: v, xp }); S.looseDone = S.looseDone.slice(-100);
    if (t.goalStep) { const f = findStep(t.goalStep); if (f && !f.s.done) { f.s.done = Date.now(); f.s.via = "loose"; } }
    _plan = null; closeSheet();
    if (xp) { addStat(CAT_STAT[t.cat] || "duzen", xp); S.stats.tasksDone++; grant(xp, Math.ceil(xp / 2), "Tarihsiz"); } else save();
    render(); toast(`✓ ${t.title}${xp ? ` · +${xp} XP` : " kapandı"}`);
  },
  "task-did-old": () => {
    const t = S.tasks.find((x) => x.id === F.mid); if (!t) return;
    t.doneAt = t.date < addDays(dkey(), -PAST_DAYS) ? t.date : addDays(dkey(), -(PAST_DAYS + 1)); _plan = null;
    closeSheet(); save(); render(); toast(`✓ ${t.title} tamamlandı olarak kapandı`);
  },
  "task-pickday": () => { F = { mid: F.mid, pick: "" }; openSheet(pickDayView); },
  "task-move-pick": () => A["task-move"]({ dataset: {} }),
  "plan-reorder": () => { F = { order: todayPlan().sorted.filter((x) => x.kind !== "workout").map((x) => x.t.id) }; openSheet(reorderView, true); },
  "ro-mv": (el) => { const i = +el.dataset.i, j = i + +el.dataset.v; if (j < 0 || j >= F.order.length) return; [F.order[i], F.order[j]] = [F.order[j], F.order[i]]; rerenderSheet(); },
  "ro-save": () => { S.manualOrder ||= {}; S.manualOrder[dkey()] = [...F.order]; _plan = null; closeSheet(); save(); render(); toast("Bugün senin sıranla ✋"); },
  "ro-reset": () => { delete S.manualOrder[dkey()]; _plan = null; closeSheet(); save(); render(); },
  "task-skip": () => { const k = dkey(); S.skips ||= {}; (S.skips[k] ||= {})[F.mid] = 1; _streak = null; closeSheet(); save(); render(); toast("Bugünlük atlandı ⏭"); },
  "task-later": () => { const t = S.tasks.find((x) => x.id === F.mid); t.date = addDaysK(dkey(), 1); closeSheet(); save(); render(); toast("Yarına ertelendi 📅"); },
  "task-del-quick": () => { F = { delKind: "task", id: F.mid }; openSheet(delChoiceView); },
  "del-task": () => { const t = S.tasks.find((x) => x.id === F.id); F = { delKind: "task", id: t.id, back: F }; openSheet(delChoiceView); },
  "del-goal": () => { const g = goalById(F.gid); F = { delKind: "goal", id: g.id, back: F }; openSheet(delChoiceView); },
  "del-do": (el) => {
    const all = el.dataset.v === "all", today = dkey();
    const kill = (t) => { if (!t) return; t.deletedAt = all ? t.createdAt || today : today; if (t.createdAt === today) S.tasks = S.tasks.filter((x) => x.id !== t.id); };
    let msg = "";
    if (F.delKind === "task") { const t = S.tasks.find((x) => x.id === F.id); kill(t); msg = all ? "Görev geçmişiyle birlikte silindi" : "Görev bugünden itibaren kaldırıldı"; }
    else {
      const g = goalById(F.id);
      S.tasks.filter((t) => t.goal === g.id && !t.deletedAt && (t.goalStep || t.id === g.taskId)).forEach(kill);
      S.tasks.forEach((t) => { if (t.goal === g.id) t.goal = null; });
      S.goals = S.goals.filter((x) => x.id !== g.id);
      msg = "Hedef silindi";
    }
    _streak = null; S.stats.perfectDates ||= {};
    if (all) for (const k of Object.keys(S.stats.perfectDates)) { const d = dayStat(k); if (!(d.s && d.d >= d.s)) { delete S.stats.perfectDates[k]; S.stats.perfectDays = Math.max(0, (S.stats.perfectDays || 0) - 1); } }
    save(); closeSheet(); render(); toast(msg);
  },
  /* odak */
  "focus-open": () => {
    F = { min: "25" };
    openSheet(() => `<h2>🧠 Odak modu</h2>${F.project && projById(F.project) ? `<div class="chip" style="margin:4px 0 8px">${projById(F.project).icon} ${esc(projById(F.project).name)}</div>` : ""}<p class="small muted">Telefonu bırak, tek işe odaklan. Bitince XP kazanırsın. Süre boyunca uygulamayı kapatabilirsin; sayaç devam eder.</p>
      <label class="f"><span>Süre</span>${seg("min", [["15", "15 dk"], ["25", "25 dk"], ["45", "45 dk"], ["60", "60 dk"]], F.min)}</label>
      <div class="center mt2"><div class="timer-big">${pad(F.min)}:00</div><div class="xp-tag">+${focusXp(+F.min)} XP</div></div>
      <button class="btn block cyan mt2" data-a="focus-start">Başlat</button>`);
  },
  "focus-start": () => {
    S.focus = { min: +F.min, endAt: Date.now() + F.min * 60000, project: F.project || null };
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
    const fp = S.focus.project && projById(S.focus.project);
    if (fp) { fp.log.push({ date: dkey(), min: m, note: "Odak oturumu" }); addStat("zanaat", Math.round(focusXp(m) / 2)); }
    S.focus = null;
    S.stats.focusSessions++;
    S.stats.focusMin += m;
    S.focusDay ||= {}; S.focusDay[dkey()] = (S.focusDay[dkey()] || 0) + m;
    addStat("odak", focusXp(m));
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
    const data = { title: cap(F.title), icon: F.icon, mode: F.mode, level: F.mode === "level" ? Math.max(2, +F.level || 5) : null, cost: F.mode === "gold" ? Math.max(1, +F.cost || 100) : null, repeat: F.repeat === "1" };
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
    setSched(F.days);
    S.fitness.program = generateProgram(t, F.goal, F.days, { minutes: S.me?.workoutMin || 45, injuries: S.me?.injuries || {} });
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
    F = { energy: "normal", pain: [], min: String([20, 30, 45, 60].includes(p.minutes) ? p.minutes : 45) };
    openSheet(precheckForm);
  },
  "pain-t": (el) => { const r = el.dataset.v; F.pain = F.pain.includes(r) ? F.pain.filter((x) => x !== r) : [...F.pain, r]; rerenderSheet(); },
  "pre-rest": () => { closeSheet(); toast("Dinlenmek de antrenmanın parçası. Yarın görüşürüz 🌱"); },
  "pre-go": () => {
    const p = S.fitness.program, w = p.workouts[p.next % p.workouts.length];
    const s = buildSession(p, w, { energy: F.energy, pain: F.pain, minutes: +F.min });
    if (!s.ex.length) return toast("Bugün yapılabilecek hareket kalmadı, dinlen");
    S.fitness.active = {
      workoutId: w.id, startedAt: Date.now(), energy: F.energy, pain: [...F.pain], light: s.light, notes: s.notes,
      ex: s.ex.map((e) => ({ key: e.key, plan: e, sets: Array.from({ length: e.sets }, () => ({ r: "", w: e.weight ?? "", done: false })) })),
    };
    save(); UI.swap = false; UI.info = null; UI.evalOpen = false;
    openSheet(sessionView, true);
  },
  "swap-open": (el) => { F.swapI = +el.dataset.i; UI.swap = true; rerenderSheet(); },
  "swap-back": () => { UI.swap = false; rerenderSheet(); },
  "swap-do": (el) => {
    const a = S.fitness.active, le = a.ex[F.swapI], k = el.dataset.v;
    const plan = planFor(S.fitness.program, k, le.plan);
    if (a.light && plan.weight) plan.weight = Math.max(1, Math.round(plan.weight * 0.9 * 2) / 2);
    plan.from = le.plan.from || le.plan.key;
    a.ex[F.swapI] = { key: k, plan, sets: Array.from({ length: plan.sets }, () => ({ r: "", w: plan.weight ?? "", done: false })) };
    UI.swap = false; save(); rerenderSheet();
  },
  "swap-skip": () => {
    const a = S.fitness.active;
    if (a.ex.length <= 1) return toast("Son hareketi atlayamazsın; antrenmanı iptal edebilirsin");
    a.ex.splice(F.swapI, 1); UI.swap = false; save(); rerenderSheet();
  },
  "run-new": () => { F = { km: "", min: "", date: dkey() }; openSheet(runForm); },
  "run-edit": (el) => { const r = S.fitness.runs.find((x) => x.id === el.dataset.id); F = { ...r, km: String(r.km), min: r.min ? String(r.min) : "" }; openSheet(runForm); },
  "run-save": () => {
    const km = Math.round(parseFloat(String(F.km).replace(",", ".")) * 100) / 100;
    if (!(km > 0 && km < 100)) return toast("Mesafeyi km olarak gir");
    const min = Math.round(parseFloat(String(F.min || "").replace(",", ".")) || 0);
    const fit = S.fitness;
    let r = fit.runs.find((x) => x.id === F.id), prev = 0;
    if (r) { prev = r.xp || 0; Object.assign(r, { km, min, date: F.date || dkey() }); }
    else { r = { id: uid(), date: F.date || dkey(), km, min, src: "elle" }; fit.runs.push(r); }
    closeSheet(); runCommit(r, prev); render();
  },
  "run-del": () => {
    if (!confirm("Koşu silinsin mi?")) return;
    const fit = S.fitness, r = fit.runs.find((x) => x.id === F.id);
    fit.runs = fit.runs.filter((x) => x.id !== F.id);
    S.xp = Math.max(0, S.xp - (r.xp || 0)); addStat("beden", -(r.xp || 0));
    closeSheet(); save(); render();
  },
  "run-goal": () => { F = { g: String(S.fitness.runGoal || 0) }; openSheet(runGoalForm); },
  "run-goal-save": () => { S.fitness.runGoal = +F.g; closeSheet(); save(); render(); },
  "run-nrc": () => { F = {}; openSheet(runNrcForm); },
  "open-session": () => { UI.swap = false; UI.info = null; UI.evalOpen = false; openSheet(sessionView, true); },
  "set-done": (el) => {
    const a = S.fitness.active, i = +el.dataset.i, j = +el.dataset.j;
    const s = a.ex[i].sets[j];
    const w = S.fitness.program.workouts.find((x) => x.id === a.workoutId);
    const e = a.ex[i].plan || w.exercises[i];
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
    const a = S.fitness.active;
    const sets = a.ex.reduce((n, e) => n + e.sets.filter((s) => s.done).length, 0);
    if (!sets) return toast("Henüz hiç set işaretlemedin");
    F.rates = {}; for (const le of a.ex) F.rates[le.plan.key] = guessRate(le.plan, le.sets);
    F.overall = a.light ? "zor" : "iyi"; UI.evalOpen = true; UI.restEnd = 0; $("#rest")?.remove(); rerenderSheet(); $("#sheet")?.scrollTo?.(0, 0);
  },
  "eval-back": () => { UI.evalOpen = false; rerenderSheet(); },
  "ev-rate": (el) => { F.rates[el.dataset.k] = el.dataset.v; rerenderSheet(); },
  "info-open": (el) => { UI.info = el.dataset.v; rerenderSheet(); $("#sheet")?.scrollTo?.(0, 0); },
  "info-back": () => { UI.info = null; rerenderSheet(); },
  "ex-info": (el) => { UI.info = null; openSheet(() => exInfoView(el.dataset.v, false), true); },
  "fit-setup": () => {
    const p = S.fitness.program, pr = S.fitness.profile || {};
    F = { goal: pr.goal || p?.goal || "kas", exp: String(pr.exp ?? 1), str: String(pr.str ?? 1), cardio: String(pr.cardio ?? 1), eq: { ...(pr.eq || (p && !p.v ? { db: true, bar: true } : {})) },
      barW: pr.barW || S.fitness.tests.at(-1)?.barW || 7, avail: [...(pr.avail || pr.days || p?.days || [])], cnt: String(Math.min(5, (pr.days || p?.days || [0, 2, 4]).length)), min: String(pr.minutes || p?.minutes || S.me?.workoutMin || 45), inj: { ...(pr.injuries || p?.injuries || S.me?.injuries || {}) } };
    openSheet(setupView, true);
  },
  "su-eq": (el) => { F.eq[el.dataset.v] = !F.eq[el.dataset.v]; rerenderSheet(); },
  "su-av": (el) => { const d = +el.dataset.v; F.avail = F.avail.includes(d) ? F.avail.filter((x) => x !== d) : [...F.avail, d]; rerenderSheet(); },
  "train-days": (el) => { const sc = el.dataset.v || "week"; F = { scope: sc, resplit: true, days: sc === "always" ? [...S.fitness.program.days] : weekTrain(weekStartOf(dkey())) }; openSheet(trainDaysView, true); },
  "td-scope": (el) => { const v = el.dataset.v, ws = addDays(weekStartOf(dkey()), v === "next" ? 7 : 0); F.scope = v; F.days = v === "always" ? [...S.fitness.program.days] : weekTrain(ws); rerenderSheet(); },
  "td-day": (el) => { const d = +el.dataset.v; F.days = F.days.includes(d) ? F.days.filter((x) => x !== d) : [...F.days, d]; rerenderSheet(); },
  "td-save": () => {
    const p = S.fitness.program, days = [...F.days].sort();
    if (F.scope === "always") {
      if (!days.length) return toast("En az bir gün seç");
      setSched(days);
      if (F.resplit && p.v && S.fitness.profile && splitN(days.length) !== p.workouts.length && !S.fitness.active) resplitProgram(days);
      S.fitness.program.days = days; if (S.fitness.profile) { S.fitness.profile.days = days; S.fitness.profile.avail = [...new Set([...(S.fitness.profile.avail || []), ...days])].sort(); }
    } else { (S.fitness.weekDays ||= {})[addDays(weekStartOf(dkey()), F.scope === "next" ? 7 : 0)] = days; _streak = null; _plan = null; }
    save(); closeSheet(); render(); toast(`Antrenman günlerin: ${days.map((d) => DAYS[d]).join(", ") || "yok"}`);
  },
  "mw-open": () => openSheet(moveWorkoutView),
  "mw-to": (el) => { setTrain(dkey(), false); setTrain(el.dataset.v, true); save(); closeSheet(); render(); toast(`Antrenman ${DAYS_LONG[wday(el.dataset.v)]} gününe alındı`); },
  "mw-skip": () => { setTrain(dkey(), false); save(); closeSheet(); render(); toast("Bugünkü antrenman atlandı; sıradaki gün kaldığın yerden"); },
  "su-inj": (el) => { const r = el.dataset.v; if (F.inj[r]) delete F.inj[r]; else F.inj[r] = 1; rerenderSheet(); },
  "su-save": () => {
    if (!F.avail.length) return toast("En az bir müsait gün seç");
    F.days = pickTrainDays(F.avail, +F.cnt);
    const pr = { avail: [...F.avail].sort(), goal: F.goal, exp: +F.exp, str: +F.str, cardio: +F.cardio, eq: { ...F.eq }, barW: +F.barW || 7, days: [...F.days], minutes: +F.min || 45, injuries: { ...F.inj } };
    const old = S.fitness.program, first = !S.fitness.profile;
    const p = generateProgram3(pr);
    if (old) { const w = {}; for (const wk of old.workouts) for (const e of wk.exercises) if (e.weight) w[e.key] = e.weight; for (const wk of p.workouts) for (const e of wk.exercises) if (w[e.key]) e.weight = w[e.key]; }
    setSched(p.days);
    S.fitness.profile = pr; S.fitness.program = p; S.fitness.active = null;
    if (first) grant(30, 15, "Spor profili"); else save();
    openSheet(() => `<div class="center"><div style="font-size:54px">📋</div><h2>Programın hazır!</h2>
      <p class="muted small">Hedef: <b>${GOALS[p.goal].label}</b> · ${p.days.map((d) => DAYS[d]).join(", ")} · ${p.minutes} dk</p></div>
      ${programSummary(p)}
      <div class="note mt">İlk antrenmanda ağırlıkları ve zorluk basamağını kendine göre ayarla. Her antrenmanın sonunda "nasıldı?" diye soracağım; cevaplarına göre program kendini günceller. Bir harekete dokunursan nasıl yapıldığını görürsün.</div>
      <button class="btn block mt2" data-a="close-sheet">Anladım 💪</button>`, true);
    render();
  },
  "eval-save": () => {
    const a = S.fitness.active, p = S.fitness.program;
    const sets = a.ex.reduce((n, e) => n + e.sets.filter((s) => s.done).length, 0);
    const w = p.workouts.find((x) => x.id === a.workoutId);
    const logs = a.ex.filter((e) => !e.plan?.from).map((e) => ({ key: e.plan.key, sets: e.sets }));
    const changes = a.light && F.overall !== "kolay" ? [] : p.v ? revise(p, a.workoutId, logs, F.rates, F.overall) : applyProgression(p, a.workoutId, a.ex.filter((e) => !e.plan?.from));
    UI.evalOpen = false;
    const xp = Math.round(Math.min(120, 50 + sets * 3) * multiplier());
    const vol = a.ex.reduce((v, e) => v + e.sets.filter((s) => s.done).reduce((x, s) => x + (+s.r || 0) * (+s.w || 0), 0), 0);
    const dur = Math.round((Date.now() - a.startedAt) / 1000);
    S.fitness.sessions.push({ date: dkey(), workoutId: a.workoutId, name: w.name, sets, dur, vol, xp, overall: F.overall, rates: { ...F.rates }, changes, ex: a.ex.map((e) => ({ key: e.plan?.key || e.key, sets: e.sets.filter((s) => s.done).map((s) => ({ r: +s.r || 0, w: +s.w || 0 })) })) });
    S.fitness.active = null;
    p.next++;
    S.stats.workouts++;
    addStat("beden", xp);
    UI.restEnd = 0; $("#rest")?.remove();
    grant(xp, Math.ceil(xp / 2), "Antrenman");
    confetti();
    openSheet(() => `<div class="center"><div style="font-size:60px">🏆</div><h2>Antrenman tamam!</h2>
      <div class="stat-grid mt"><div class="stat"><b>${sets}</b><span>Set</span></div><div class="stat"><b>${Math.round(dur / 60)} dk</b><span>Süre</span></div>
      <div class="stat"><b>${Math.round(vol)}</b><span>Toplam hacim (kg)</span></div><div class="stat"><b class="cyan">+${xp}</b><span>XP</span></div></div></div>
      ${changes.length ? `<div class="card mt"><b>🔧 Programın güncellendi</b><ul class="list-plain small">${changes.map((c) => `<li>${esc(c)}</li>`).join("")}</ul></div>` : `<div class="note mt">Program aynı kaldı: tam kıvamındaymış. Hedef tekrarın üst sınırına ulaştıkça artacak.</div>`}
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
    const q = n.quiet || { on: false, from: "00:30", to: "08:00" };
    F = { qOn: q.on ? "1" : "0", qFrom: q.from, qTo: q.to, cap: String(n.cap || 0), morning: n.morning, evening: n.evening, morningOn: n.morningOn ? "1" : "0", eveningOn: n.eveningOn ? "1" : "0", igOn: n.ig.enabled ? "1" : "0", igStart: n.ig.start, igEnd: n.ig.end, igLimit: String(n.ig.limit) };
    openSheet(notifyForm, true);
  },
  "nt-type": (el) => { S.notify.types ||= {}; const k = el.dataset.v; S.notify.types[k] = S.notify.types[k] === false; save(); rerenderSheet(); },
  "notify-save": () => {
    S.notify.quiet = { on: F.qOn === "1", from: F.qFrom || "00:30", to: F.qTo || "08:00" };
    S.notify.cap = +F.cap || 0;
    Object.assign(S.notify, { morning: F.morning || "08:30", evening: F.evening || "21:00", morningOn: F.morningOn === "1", eveningOn: F.eveningOn === "1" });
    Object.assign(S.notify.ig, { enabled: F.igOn === "1", start: F.igStart || "12:00", end: F.igEnd || "15:00", limit: +F.igLimit || 20 });
    save(); closeSheet(); render(); toast("Kaydedildi ✓");
  },
  "hook-test": async () => {
    if (!S.notify.hookToken) { UI.hookTest = "❌ Henüz bir Kestirme anahtarın yok; önce linki kopyala."; return rerenderSheet(); }
    UI.hookTest = "Kontrol ediliyor…"; rerenderSheet();
    try {
      if (cloud.user) await cloudPush();
      const r = await fetch(`${FN}?a=hook&t=${S.notify.hookToken}&e=ping`).then((x) => x.json());
      UI.hookTest = r.ok ? "✅ Link çalışıyor; Kestirmeden gelen olaylar uygulamaya düşecek." : r.error === "token bulunamadı" ? "❌ Sunucu bu linki tanımıyor. Ben → Bulut'tan 'Şimdi senkronize et' de, sonra tekrar dene." : "❌ " + (r.error || "Bilinmeyen hata");
    } catch { UI.hookTest = "❌ Sunucuya ulaşılamadı (internet?)."; }
    pullInbox(); rerenderSheet();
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
  settings: () => { F = { name: S.profile.name, theme: S.prefs.theme, font: S.prefs.font || "pixel", look: S.prefs.look || "sade" }; openSheet(settingsForm); },
  "save-settings": () => {
    S.profile.name = String(F.name || "").trim() || S.profile.name;
    S.prefs.font = F.font || "pixel"; S.prefs.look = F.look || "sade";
    S.prefs.theme = F.theme || "auto";
    save(); applyTheme(S.prefs); closeSheet(); render();
  },
  geo: (el) => {
    if (!navigator.geolocation) return toast("Konum desteklenmiyor");
    el.disabled = true;
    navigator.geolocation.getCurrentPosition((p) => {
      S.prefs.lat = +p.coords.latitude.toFixed(3); S.prefs.lon = +p.coords.longitude.toFixed(3);
      const near = Object.entries(CITIES).map(([n, c]) => [n, Math.hypot(c[0] - S.prefs.lat, c[1] - S.prefs.lon)]).sort((a, b) => a[1] - b[1])[0];
      S.prefs.place = near && near[1] < 0.6 ? near[0] : "Konumun";
      save(); applyTheme(S.prefs); rerenderSheet(); render(); toast("Konum kaydedildi");
    }, () => { el.disabled = false; toast("Konum alınamadı, İzmir kullanılıyor"); }, { timeout: 10000, maximumAge: 864e5 });
  },
  ftab: (el) => { UI.tab = "fit"; UI.fitTab = el.dataset.v; render(); if (sade()) scrollTo(0, 0); },
  calcmode: (el) => { UI.calc = el.dataset.v; render(); },
  "sleep-start": () => {
    healthEnsure().sleep.cur = Date.now(); save(); render();
    toast("İyi geceler 🌙 Telefonu bırak.");
  },
  "sleep-cancel": () => { S.health.sleep.cur = null; save(); render(); },
  "sleep-wake": () => {
    const h = S.health, bed = h.sleep.cur, now = Date.now();
    if (!bed) return;
    if (now - bed < 60 * 60000) { if (!confirm("1 saatten kısa sürdü. Yine de uyku olarak kaydedilsin mi?")) { h.sleep.cur = null; save(); return render(); } }
    const k = finishSleep(h, bed, now, "buton");
    sleepFinish(k);
    render();
    F = { k, q: "" }; openSheet(sleepResult);
  },
  "sleep-q-save": () => { if (F.q) { S.health.sleep.log[F.k].q = F.q; save(); } closeSheet(); render(); },
  "sleep-manual": () => {
    const k = dkey();
    F = { k, bedT: targetBed() || "00:00", wakeT: hm(new Date()) < targetWake() ? hm(new Date()) : targetWake(), q: "" };
    openSheet(sleepManualForm);
  },
  "sleep-edit": (el) => {
    const k = el.dataset.k, e = S.health.sleep.log[k];
    F = { k, edit: true, bedT: hm(new Date(e.bed)), wakeT: hm(new Date(e.wake)), q: e.q || "" };
    openSheet(sleepManualForm);
  },
  "sleep-manual-save": () => {
    if (!F.bedT || !F.wakeT) return toast("İki saati de gir");
    const wake = parseKey(F.k); const [wh, wm] = F.wakeT.split(":").map(Number); wake.setHours(wh, wm, 0, 0);
    const bed = new Date(wake); const [bh, bm] = F.bedT.split(":").map(Number); bed.setHours(bh, bm, 0, 0);
    if (bed >= wake) bed.setDate(bed.getDate() - 1);
    const dur = (wake - bed) / 60000;
    if (dur < 60 || dur > 16 * 60) return toast("Süre 1-16 saat arasında olmalı");
    const h = S.health;
    h.sleep.log[F.k] = { bed: +bed, wake: +wake, src: F.edit ? h.sleep.log[F.k]?.src || "manuel" : "manuel", q: F.q || "" };
    closeSheet();
    sleepFinish(F.k);
    render();
  },
  "sleep-del": () => {
    if (!confirm("Bu uyku kaydı silinsin mi?")) return;
    const h = S.health, k = F.k, x = h.sleep.xpGiven[k] || 0;
    delete h.sleep.log[k]; delete h.sleep.xpGiven[k];
    S.xp = Math.max(0, S.xp - x); addStat("beden", -x);
    closeSheet(); save(); render();
  },
  "sleep-settings": () => { const s = healthEnsure().sleep; F = { goal: String(sleepGoal()), bed: targetBed() || "00:00", wake: targetWake(), remind: s.remind ? "1" : "0" }; openSheet(sleepSettingsForm); },
  "sleep-settings-save": () => {
    const s = S.health.sleep;
    s.goal = +F.goal; s.bed = F.bed; s.wake = F.wake; s.remind = F.remind === "1";
    UI.calcWake = F.wake;
    closeSheet(); save(); render(); toast("Uyku hedeflerin kaydedildi");
  },
  "sleep-shortcut": () => { F = {}; openSheet(sleepShortcutForm); },
  "med-new": () => { F = { name: "", dose: "", n: "1", t0: "09:00", t1: "21:00", t2: "14:00", t3: "18:00", days: [], start: dkey(), end: "", note: "" }; openSheet(medForm); },
  "med-edit": (el) => {
    const m = S.health.meds.find((x) => x.id === el.dataset.id);
    F = { ...m, n: String(m.times.length), days: [...(m.days || [])], end: m.end || "", note: m.note || "", ...Object.fromEntries(m.times.map((t, i) => ["t" + i, t])) };
    openSheet(medForm);
  },
  "med-save": () => {
    const name = cap((F.name || "").trim());
    if (!name) return toast("İlaç adını yaz");
    const times = [...new Set(Array.from({ length: +F.n }, (_, i) => F["t" + i]).filter(Boolean))].sort();
    if (!times.length) return toast("En az bir saat seç");
    if (F.end && F.end < F.start) return toast("Bitiş başlangıçtan önce olamaz");
    const h = healthEnsure();
    const m = { id: F.id || uid(), name, dose: (F.dose || "").trim(), times, days: (F.days || []).length === 7 ? [] : [...(F.days || [])].sort(), start: F.start || dkey(), end: F.end || "", note: F.note || "", paused: !!F.paused };
    const i = h.meds.findIndex((x) => x.id === m.id);
    if (i >= 0) h.meds[i] = m; else h.meds.push(m);
    closeSheet(); save(); render();
    toast(cloud.user && S.notify.enabled ? "Kaydedildi. Saatinde bildirim gelecek 🔔" : "Kaydedildi. Bildirim için Ben → Bildirimler'i aç");
  },
  "med-pause": () => { const m = S.health.meds.find((x) => x.id === F.id); m.paused = !m.paused; closeSheet(); save(); render(); },
  "med-del": () => { if (!confirm("İlaç silinsin mi? Geçmiş kayıtlar kalır.")) return; S.health.meds = S.health.meds.filter((x) => x.id !== F.id); closeSheet(); save(); render(); },
  "med-take": (el) => {
    const h = S.health, k = el.dataset.k, key = el.dataset.id;
    h.medLog[k] ||= {};
    if (h.medLog[k][key]) {
      delete h.medLog[k][key]; S.xp = Math.max(0, S.xp - 5); addStat("beden", -5); save();
    } else {
      h.medLog[k][key] = Date.now(); addStat("beden", 5); grant(5, 1, "İlaç", "log");
    }
    render();
  },
  "free-checkin": (el) => {
    freeEnsure();
    if (el.closest?.("details")) UI.freeHist = true;
    const k = el.dataset.k || dkey(), v = S.free.log[k] || {};
    F = { day: k, cig: v.sigara ?? (S.free.on.sigara ? cigTarget(S.free.cfg.sigara, k) : 0), alc: v.alkol ?? 0, soc: v.sosyal != null ? String(v.sosyal) : S.igLog?.min?.[k] ? String([15, 30, 60, 90, 120, 180].find((x) => x >= S.igLog.min[k]) || 180) : "", kal: v.kalkan || "", igAuto: S.igLog?.min?.[k] || 0 };
    openSheet(freeCheckinForm, true);
  },
  step: (el) => { const k = el.dataset.k; F[k] = Math.max(0, (+F[k] || 0) + +el.dataset.v); rerenderSheet(); },
  "free-save": () => {
    const fr = S.free, k = F.day;
    if (fr.on.sosyal && F.soc === "") return toast("Sosyal medya süresini seç");
    if (fr.on.kalkan && !F.kal) return toast(`${tl("kalkan")} için seçim yap`);
    const entry = {};
    let xp = 0;
    if (fr.on.sigara) { entry.sigara = +F.cig || 0; xp += 10 + (entry.sigara <= cigTarget(fr.cfg.sigara, k) ? 15 : 0); }
    if (fr.on.alkol) { entry.alkol = +F.alc || 0; xp += 10 + (entry.alkol === 0 ? 15 : 0); }
    if (fr.on.sosyal) { entry.sosyal = +F.soc; xp += 10 + (entry.sosyal <= fr.cfg.sosyal.goalMin ? 15 : 0); }
    if (fr.on.kalkan) { entry.kalkan = F.kal; xp += 10 + (F.kal === "temiz" ? 15 : 0); }
    fr.log[k] = entry;
    const prev = fr.xpGiven[k] || 0, delta = xp - prev;
    fr.xpGiven[k] = xp;
    addStat("irade", delta);
    closeSheet();
    if (delta) grant(delta, Math.round(delta / 2), "İrade"); else save();
    render();
    if (F.kal === "kayma") setTimeout(() => toast("Kaydettim. Yarın yeni bir gün 🌱"), 600);
  },
  "free-unknown": (el) => { UI.freeHist = true; S.free.log[el.dataset.k] = { unknown: 1 }; closeSheet(); save(); render(); toast("Tamam, o gün boş geçildi"); },
  "free-unknown-all": () => {
    const fr = S.free, start = freeStart(), today = dkey();
    let n = 0; for (let i = 1; i < 14; i++) { const k = addDaysK(today, -i); if (k < start) break; if (!fr.log[k]) { fr.log[k] = { unknown: 1 }; n++; } }
    UI.freeHist = true; save(); render(); toast(`${n} gün "hatırlamıyorum" olarak geçildi`);
  },
  "urge-fix": (el) => {
    const u = S.free.urges[+el.dataset.i]; if (!u) return;
    u.resisted = !u.resisted;
    const d = u.resisted ? 25 : -25; addStat("irade", d); S.xp = Math.max(0, S.xp + d); S.gold = Math.max(0, S.gold + Math.round(d / 2));
    save(); rerenderSheet(); render(); toast(u.resisted ? "Düzeltildi: dayandın 🛡️" : "Düzeltildi: kayma olarak kaydedildi");
  },
  "sos-open": () => { freeEnsure(); const ids = Object.keys(TRACKERS).filter((id) => S.free.on[id]); F = { stage: "who", tracker: ids[0], feeling: "", place: "" }; openSheet(sosView, true); },
  "sos-start": () => { if (!F.feeling || !F.place) return toast("Hissini ve yerini seç"); F.stage = "timer"; F.endAt = Date.now() + 10 * 60000; F.startT = Date.now(); rerenderSheet(); },
  "sos-end": (el) => {
    const resisted = el.dataset.v === "1";
    S.free.urges.push({ t: F.startT || Date.now(), day: dkey(), tracker: F.tracker, feeling: F.feeling, place: F.place, resisted, alts: ALTERNATIVES.filter((_, i) => F["alt" + i]) });
    F.stage = "done"; F.resisted = resisted;
    const xp = resisted ? 30 : 5;
    addStat("irade", xp); grant(xp, Math.round(xp / 2), resisted ? "Dayandın" : "Dürüstlük");
    if (resisted) confetti();
    rerenderSheet();
  },
  "sos-close": () => { if (F.stage === "timer" && !confirm("Sayaç bitmeden çıkmak istiyor musun? Bu istek kaydedilmez.")) return; closeSheet(); render(); },
  "free-settings": () => {
    freeEnsure(); const c = S.free.cfg;
    F = { on_sigara: !!S.free.on.sigara, on_alkol: !!S.free.on.alkol, on_sosyal: !!S.free.on.sosyal, on_kalkan: !!S.free.on.kalkan,
      perDay: c.sigara?.perDay ?? "", pack: c.sigara?.pack ?? "", mode: c.sigara?.mode || "kademeli", quitDate: c.sigara?.quitDate || "",
      goalDays: c.alkol?.goalDays ?? 1, goalMin: String(c.sosyal?.goalMin || 60), alias: c.kalkan?.alias || "Kalkan" };
    openSheet(freeSettingsForm, true);
  },
  "free-settings-save": () => {
    const fr = S.free, today = dkey();
    if (F.on_sigara && !(+F.perDay > 0)) return toast("Günde kaç sigara içtiğini yaz");
    if (F.on_sigara && F.mode === "tarih" && !F.quitDate) return toast("Bırakma tarihini seç");
    fr.on = { sigara: !!F.on_sigara, alkol: !!F.on_alkol, sosyal: !!F.on_sosyal, kalkan: !!F.on_kalkan };
    if (F.on_sigara) fr.cfg.sigara = { ...(fr.cfg.sigara || { start: today }), perDay: +F.perDay, pack: +F.pack || 0, mode: F.mode, quitDate: F.mode === "tarih" ? F.quitDate : null };
    if (F.on_alkol) fr.cfg.alkol = { ...(fr.cfg.alkol || { start: today }), goalDays: Math.max(0, +F.goalDays || 0) };
    if (F.on_sosyal) fr.cfg.sosyal = { ...(fr.cfg.sosyal || { start: today }), goalMin: +F.goalMin || 60 };
    if (F.on_kalkan) fr.cfg.kalkan = { ...(fr.cfg.kalkan || { start: today }), alias: cap(F.alias) || "Kalkan" };
    fr.initDone = true;
    save(); closeSheet(); render();
  },
  "pin-set": () => { F = { setPin: true, pin: "", pin1: null }; openSheet(freePinView); },
  "pin-open": () => { F = { setPin: false, pin: "" }; openSheet(freePinView); },
  "pin-off": () => { if (confirm("PIN kilidi kaldırılsın mı? Kayıtların bundan sonra buluta şifresiz gider.")) { S.free.pinHash = null; S.free.pinLen = null; forgetKey(); save(); rerenderSheet(); } },
  "free-lock": () => { UI.freeUnlocked = false; render(); },
  pin: async (el) => {
    const d = el.dataset.v;
    const L = pinLen();
    F.pin = d === "⌫" ? (F.pin || "").slice(0, -1) : ((F.pin || "") + d).slice(0, L);
    rerenderSheet();
    if (F.pin.length < L) return;
    if (F.setPin) {
      if (!F.pin1) { F.pin1 = F.pin; F.pin = ""; rerenderSheet(); return; }
      if (F.pin1 !== F.pin) { toast("PIN'ler eşleşmedi, tekrar dene"); F.pin1 = null; F.pin = ""; rerenderSheet(); return; }
      S.free.pinHash = await hashPin(F.pin); S.free.pinLen = 6; S.free.encSalt = newSalt(); await vaultSetPin(F.pin);
      UI.freeUnlocked = true; save(); closeSheet(); render(); toast("🔒 PIN kondu, kayıtların artık şifreli yedekleniyor");
    } else if (S.freeEnc) {
      try {
        const key = await deriveKey(F.pin, S.freeEnc.salt), plain = await unseal(S.freeEnc, key);
        await remember(key, S.freeEnc.salt); S.free = plain; delete S.freeEnc; UI.freeUnlocked = true; saveLocal(); closeSheet(); render(); toast("🔓 Kayıtların açıldı");
      } catch { toast("Yanlış PIN"); F.pin = ""; rerenderSheet(); }
    } else {
      if ((await hashPin(F.pin)) === S.free.pinHash) { if (!(await loadKey())) { await vaultSetPin(F.pin); save(); } UI.freeUnlocked = true; closeSheet(); render(); }
      else { toast("Yanlış PIN"); F.pin = ""; rerenderSheet(); }
    }
  },
  "undo-task": (el) => {
    const id = el.dataset.id, k = el.dataset.k, t = S.tasks.find((x) => x.id === id);
    if (!t || S.completions[k]?.[id] === undefined) return hideUndo();
    if (!el.dataset.quick && !confirm(`"${t.title}" ${k === dkey() ? "bugün" : fmtDate(k).split(" ").slice(0, 2).join(" ")} için geri alınsın mı?\n−${S.completions[k][id]} XP`)) return;
    toggleTask(id, k);
  },
  "plan-mode": (el) => { S.prefs.planMode = el.dataset.v; save(); render(); },
  "plan-why": () => openSheet(planWhyView, true),
  "plan-repair": () => { F = { dayCap: String(S.prefs.dayCap || 180) }; openSheet(repairView, true); },
  "repair-apply": () => {
    const k = dkey(); let n = 0;
    for (const mv of F.moves || []) { const to = F.mvOver?.[mv.x.t.id] || mv.to; const t = S.tasks.find((x) => x.id === mv.x.t.id); if (t && t.date !== to) { t.date = to; n++; } }
    S.prefs.dayCap = +F.dayCap || 180; S.repairSeen ||= {}; S.repairSeen[k] = 1; _plan = null;
    closeSheet(); save(); render(); toast(n ? `${n} iş yeni günlerine taşındı` : "Plan aynı kaldı");
  },
  "repair-skip": () => { S.repairSeen ||= {}; S.repairSeen[dkey()] = 1; _plan = null; closeSheet(); save(); render(); },
  "bar-new": () => { F = { title: "", blocker: "baslama" }; openSheet(barNewForm); },
  "bar-add": () => {
    const title = cap((F.title || "").trim()); if (!title) return toast("Ne olduğunu yaz");
    const b = { id: uid(), title, blocker: F.blocker, created: dkey(), checks: [], plan: null, status: "acik" };
    barriersEnsure().push(b); save(); render();
    A["bar-open"]({ dataset: { id: b.id } });
  },
  "bar-open": (el) => {
    const b = barById(el.dataset.id);
    F = { bid: b.id, bp: 0, real: null, ev: null, why: b.why || "", obstacle: b.obstacle || "", days: [...(b.plan?.days || [1, 3, 5])], time: b.plan?.time || "", situation: b.plan?.situation || "", step: b.plan?.step || `${b.title}: sadece başla`, min: String(b.plan?.min || 10) };
    S.barSeen ||= {}; S.barSeen[dkey()] = 1;
    openSheet(barView, true);
  },
  "bar-real": (el) => {
    const b = barById(F.bid), v = el.dataset.v;
    if (v === "birak") {
      if (!confirm(`"${b.title}" listeden çıkarılsın mı? Bu da bir karar; artık kafanda yer kaplamaz.`)) return;
      b.status = "birakildi"; if (b.plan?.taskId) { const t = S.tasks.find((x) => x.id === b.plan.taskId); if (t) t.deletedAt = dkey(); }
      addStat("irade", 5); grant(5, 2, "Net karar", "log"); closeSheet(); render(); return;
    }
    F.real = v;
    b.checks.push({ date: dkey(), stated: b.blocker, real: v, verdict: F.ev?.verdict || "" });
    if (v === "unutma" && !F.time) F.time = "20:00";
    if ((v === "baslama" || v === "mukemmel") && +F.min > 10) F.min = "10";
    F.bp = 1; save(); rerenderSheet(); $("#sheet") && ($("#sheet").scrollTop = 0);
  },
  "bar-prev": () => { F.bp = Math.max(0, F.bp - 1); rerenderSheet(); },
  "bar-next": () => { F.bp = 2; rerenderSheet(); $("#sheet") && ($("#sheet").scrollTop = 0); },
  "bar-save": () => {
    const b = barById(F.bid);
    if (!F.days?.length) return toast("En az bir gün seç");
    const stepTxt = cap((F.step || "").trim()) || `${b.title}: sadece başla`;
    b.real = F.real || b.real || b.blocker; b.why = (F.why || "").trim(); b.obstacle = (F.obstacle || "").trim();
    const days = [...F.days].sort();
    let t = b.plan?.taskId && S.tasks.find((x) => x.id === b.plan.taskId);
    const data = { title: stepTxt, icon: "🌱", cat: "kisisel", diff: +F.min <= 15 ? 1 : 2, type: days.length === 7 ? "daily" : "weekly", days: days.length === 7 ? [] : days, time: F.time || "", min: +F.min, barrierId: b.id, deletedAt: null, note: b.why };
    if (t) Object.assign(t, data); else { t = { id: uid(), createdAt: dkey(), date: null, goal: null, ...data }; S.tasks.push(t); }
    // testten gelen eski "haftada 3 gün" görevi varsa yerini bu plan alır
    const lower = b.title.toLocaleLowerCase("tr");
    S.tasks.forEach((x) => { if (x !== t && !x.deletedAt && !x.barrierId && x.icon === "🌱" && x.title.toLocaleLowerCase("tr").startsWith(lower)) x.deletedAt = dkey(); });
    const first = !b.plan;
    b.plan = { days, time: F.time || "", situation: F.situation || "", step: stepTxt, min: +F.min, from: dkey(), taskId: t.id };
    closeSheet();
    if (first) { addStat("irade", 15); grant(15, 8, "Eğer–o zaman planı"); } else save();
    render(); toast("Plan kuruldu 🌱");
  },
  "bar-plan-off": () => { const b = barById(F.bid); const t = S.tasks.find((x) => x.id === b.plan?.taskId); if (t) t.deletedAt = dkey(); b.plan = null; closeSheet(); save(); render(); },
  "bar-del": () => { const b = barById(F.bid); if (!confirm(`"${b.title}" listeden çıkarılsın mı?`)) return; b.status = "birakildi"; const t = S.tasks.find((x) => x.id === b.plan?.taskId); if (t) t.deletedAt = dkey(); closeSheet(); save(); render(); },
  "text-plan": () => { F = { txt: "", items: null }; openSheet(textPlanView, true); },
  "tp-sample": () => { F.txt = TP_SAMPLE; rerenderSheet(); },
  "tp-parse": () => {
    if (!String(F.txt || "").trim()) return toast("Bir şeyler yaz");
    F.items = parsePlan(F.txt, { today: dkey(), exams: examCtx() });
    if (!F.items.length) return toast("Bir iş çıkaramadım; biraz daha açık yazar mısın?");
    rerenderSheet(); $("#sheet") && ($("#sheet").scrollTop = 0);
  },
  "tp-back": () => { F.items = null; rerenderSheet(); },
  "tp-off": (el) => { const it = F.items[+el.dataset.i]; it.off = !it.off; rerenderSheet(); },
  "tp-add": () => {
    const list = F.items.filter((x) => !x.off && x.title.trim());
    if (!list.length) return toast("Eklenecek bir şey kalmadı");
    const c = { görev: 0, hedef: 0 };
    for (const it of list) c[tpCreate(it)]++;
    closeSheet(); save(); render();
    toast(`${c.görev ? c.görev + " görev" : ""}${c.görev && c.hedef ? " ve " : ""}${c.hedef ? c.hedef + " hedef" : ""} eklendi ✍️`);
  },
  ptab: (el) => { UI.planTab = el.dataset.v; render(); if (sade()) scrollTo(0, 0); },
  pd: (el) => { UI.pDay = el.dataset.v; render(); },
  "go-back": () => { UI.tab = (sade() && UI.from) || "me"; render(); scrollTo(0, 0); },
  "go-mestats": () => { UI.tab = "mestats"; render(); scrollTo(0, 0); },
  "go-medata": () => { closeSheet(); UI.tab = "medata"; render(); scrollTo(0, 0); },
  "today-list": () => { UI.todayList = true; UI.lastPct = null; render(); scrollTo(0, 0); },
  "today-step": () => { UI.todayList = false; UI.tab = "today"; render(); scrollTo(0, 0); },
  "remind-open": () => openSheet(remindView, true),
  "list-menu": () => openSheet(listMenuView),
  "day-line": () => openSheet(dayLineView, true),
  "class-open": (el) => { const d = el.dataset.d, key = el.dataset.k; const v = () => { const e = dayEvents(d).find((x) => x.key === key); return e ? `<div class="row between"><h2>Ders</h2><button class="icon-btn" data-a="close-sheet" aria-label="Kapat">✕</button></div><div class="mt">${classRow(e.x, d)}</div><div style="height:12px"></div>` : ""; }; v.live = true; openSheet(v); },
  "tm-done": () => {
    const id = F.mid, t = S.tasks.find((x) => x.id === id), k = dkey(); if (!t) return;
    if ((S.completions[k] || {})[id] !== undefined || scheduledOn(t, k) || (t.type === "once" && t.date < k)) { closeSheet(); toggleTask(id); } else A["task-did"]({ dataset: { id } });
  },
  "step-later": (el) => { const id = el.dataset.id; S.laterQ = { day: dkey(), ids: [...laterIds().filter((x) => x !== id), id] }; save(); UI.fx = { in: 1 }; render(); },
  "step-done": (el) => {
    if (UI.busy) return;
    const id = el.dataset.id, t = S.tasks.find((x) => x.id === id); if (!t) return;
    const go = () => { UI.busy = false; UI.fx = { in: 1 }; toggleTask(id); };
    if (calm()) return go();
    UI.busy = true; el.classList.add("okd"); el.innerHTML = TICK;
    const r = $(".sroom"); r?.classList.add("jump"); floatXp(r, taskXp(t).xp); $(".step")?.classList.add("out");
    setTimeout(go, 380);
  },
  "go-goals": () => { UI.tab = "tasks"; UI.planTab = "hedef"; closeSheet(); render(); scrollTo(0, 0); },
  "goal-new": () => { F = { gp: 0, title: "", type: "genel", stat: "zihin", outcome: "", deadline: addDaysK(dkey(), 90), weeklyMin: "180", days: [], tracks: "4", project: "", topics: "", features: "", parts: "", time: "" }; openSheet(goalWizard, true); },
  "goal-open": (el) => { F = { gid: el.dataset.id }; openSheet(goalView, true); },
  "goal-edit": () => {
    const g = goalById(F.gid);
    F = { ...g, gid: g.id, gp: g.status === "taslak" ? 0 : 3, weeklyMin: String(g.weeklyMin || 180), deadline: g.deadline || addDaysK(dkey(), 90), days: [...(g.days || [])], ms: JSON.parse(JSON.stringify(g.milestones || [])), project: g.project || "", tracks: "4", topics: "", features: "", parts: "", msKey: g.milestones?.length ? "keep" : "" };
    openSheet(goalWizard, true);
  },
  "gw-prev": () => { F.gp = Math.max(0, (F.gp || 0) - 1); rerenderSheet(); $("#sheet") && ($("#sheet").scrollTop = 0); },
  "gw-exam": (el) => {
    F.examId = F.examId === el.dataset.v ? null : el.dataset.v;
    const e = S.school.exams.find((x) => x.id === F.examId);
    if (e) F.deadline = addDaysK(e.date, -1);
    rerenderSheet();
  },
  "gw-next": () => {
    const p = F.gp || 0;
    if (p === 0) { F.title = cap((F.title || "").trim()); if (!F.title) return toast("Hedefini yaz"); }
    if (p === 1) {
      if (F.type === "aliskanlik" && !F.days.length) return toast("En az bir gün seç");
      if (F.deadline && F.deadline <= dkey()) return toast("Son tarih bugünden sonra olmalı");
    }
    if (p === 2 && F.type !== "aliskanlik") {
      const key = [F.type, F.project, F.tracks, F.topics, F.features, F.parts].join("|");
      if (F.msKey !== "keep" && F.msKey !== key) {
        const pr = F.project && S.projects?.list.find((x) => x.id === F.project);
        F.ms = templateFor(F.type, { project: pr, stages: pr ? PTYPES[pr.type].stages : null, tracks: F.tracks, topics: F.topics, features: F.features, parts: F.parts });
        F.msKey = key;
      }
    }
    if (p < 3) { F.gp = p + 1; rerenderSheet(); $("#sheet") && ($("#sheet").scrollTop = 0); return; }
    // kaydet
    const today = dkey();
    let g = F.id && goalById(F.id);
    const data = { title: F.title, type: F.type, stat: F.stat, outcome: (F.outcome || "").trim(), deadline: F.deadline || "", weeklyMin: +F.weeklyMin || 0, project: F.project || null, examId: F.examId || null, days: [...(F.days || [])], time: F.time || "",
      milestones: F.type === "aliskanlik" ? [] : (F.ms || []).map((m) => ({ ...m, title: cap((m.title || "").trim()) || "Adımlar", steps: m.steps.filter((s) => (s.title || "").trim()).map((s) => ({ ...s, title: cap(s.title.trim()), min: +s.min || 60 })) })).filter((m) => m.steps.length) };
    if (F.type !== "aliskanlik" && !data.milestones.length) return toast("En az bir adım ekle");
    if (g) { Object.assign(g, data); if (g.status === "taslak") { g.status = "aktif"; g.start = today; } }
    else { g = newGoal(data, today); S.goals ||= []; S.goals.push(g); }
    spreadDue(g, today);
    if (g.type === "aliskanlik" && !g.taskId) {
      const dup = similarTo(g.title);
      if (dup && !dup.goal && confirm(`"${dup.title}" görevi zaten var (${freqLabel(dup)}). Bu alışkanlık hedefi o göreve bağlansın mı?\n\nTamam: aynı görev, sıklığı hedefteki günler olur. İptal: ayrı bir görev oluşturulur.`)) {
        g.taskId = dup.id; dup.goal = g.id; dup.keepTitle = 1;
      }
    }
    if (g.type === "aliskanlik") syncHabitTask(g);
    save(); render();
    toast(F.id ? "Hedef güncellendi" : "Hedef oluşturuldu 🎯");
    F = { gid: g.id }; openSheet(goalView, true);
  },
  "gm-add": () => { F.ms.push(goalMs("Yeni kilometre taşı", [goalStepNew("İlk adım", 60)])); F.msKey = "keep"; rerenderSheet(); },
  "gm-del": (el) => { F.ms.splice(+el.dataset.i, 1); F.msKey = "keep"; rerenderSheet(); },
  "gs-add": (el) => { F.ms[+el.dataset.i].steps.push(goalStepNew("", 60)); F.msKey = "keep"; rerenderSheet(); const ins = document.querySelectorAll(`[data-gs^="${el.dataset.i}."][data-gs$=".title"]`); ins[ins.length - 1]?.focus(); },
  "gs-del": (el) => { F.ms[+el.dataset.i].steps.splice(+el.dataset.j, 1); F.msKey = "keep"; rerenderSheet(); },
  gstep: (el) => {
    const g = goalById(F.gid), m = g.milestones.find((x) => x.id === el.dataset.m), s = m.steps.find((x) => x.id === el.dataset.id);
    if (s.done) {
      if (s.via === "task") return toast("Bu adımı görevden tamamladın; geri almak için görevi geri al");
      if (!confirm("Bu adım geri alınsın mı?")) return;
      S.xp = Math.max(0, S.xp - (s.xp || 0)); addStat(g.stat, -(s.xp || 0)); s.done = 0; s.xp = 0; save();
    } else {
      s.done = Date.now(); s.via = "goal"; s.xp = stepXp(s.min);
      S.tasks.forEach((t) => { if (t.goalStep === s.id && !t.doneAt && !t.deletedAt) t.deletedAt = dkey(); });
      addStat(g.stat, s.xp); grant(s.xp, Math.ceil(s.xp / 2), s.title);
      if (!nextSteps(g, 1).length) { setTimeout(() => { confetti(); toast(`🏁 ${g.title}: bütün adımlar bitti!`, "gold"); }, 600); }
    }
    rerenderSheet(); render();
  },
  "gstep-today": (el) => {
    const f = findStep(el.dataset.id); if (!f) return;
    const { g, m, s } = f;
    S.tasks.push({ id: uid(), title: stepLabel(m, s), icon: (GTYPES[g.type] || GTYPES.genel).icon, cat: CAT_OF_STAT[g.stat] || "kisisel", diff: s.min <= 30 ? 1 : s.min <= 90 ? 2 : 3, type: "once", days: [], date: dkey(), time: "", goal: g.id, goalStep: s.id, createdAt: dkey(), note: g.title });
    save(); render(); if (sheetFn === goalView) rerenderSheet();
    toast(`Bugüne eklendi: ${stepLabel(m, s)}`);
  },
  "goal-status": (el) => {
    const g = goalById(F.gid), v = el.dataset.v, was = g.status;
    g.status = v;
    if (g.type === "aliskanlik") syncHabitTask(g);
    if (v === "bitti" && was !== "bitti") { addStat(g.stat, 100); grant(100, 50, `${g.title} tamamlandı 🏁`); confetti(); } else save();
    rerenderSheet(); render();
  },
  "goal-del": () => {
    const g = goalById(F.gid);
    if (!confirm(`"${g.title}" hedefi silinsin mi? Bağlı görevler de kaldırılır.`)) return;
    S.goals = S.goals.filter((x) => x.id !== g.id);
    S.tasks.forEach((t) => { if (t.goal === g.id && !t.deletedAt && (t.goalStep || t.id === g.taskId)) t.deletedAt = dkey(); if (t.goal === g.id) t.goal = null; });
    closeSheet(); save(); render();
  },
  "proj-preset": () => { const P = projEnsure(); P.list.push(...presetRidvan()); P.presetDone = true; save(); render(); toast("Projelerin eklendi. Parça adlarını açıp düzenleyebilirsin"); },
  "proj-preset-no": () => { projEnsure().presetDone = true; save(); render(); },
  "proj-new": () => { F = { name: "", type: "genel", icon: PTYPES.genel.icon, goal: "", deadline: "", weeklyMin: "120" }; openSheet(projForm); },
  ptype: (el) => { const t = el.dataset.v; if (!F.icon || F.icon === PTYPES[F.type].icon) F.icon = PTYPES[t].icon; F.type = t; rerenderSheet(); },
  "proj-open": (el) => { F = { pid: el.dataset.id }; openSheet(projView, true); },
  "proj-back": () => { F = { pid: F.pid }; openSheet(projView, true); },
  "proj-edit": () => { const p = projById(F.pid); F = { ...p, pid: p.id, weeklyMin: String(p.weeklyMin || 0) }; openSheet(projForm); },
  "proj-save": () => {
    const name = cap((F.name || "").trim());
    if (!name) return toast("Proje adını yaz");
    const P = projEnsure();
    if (F.id) {
      const p = projById(F.id);
      const wasDone = p.status === "bitti";
      Object.assign(p, { name, icon: F.icon, goal: (F.goal || "").trim(), deadline: F.deadline || "", weeklyMin: +F.weeklyMin || 0, status: F.status });
      save();
      if (!wasDone && p.status === "bitti") { addStat("zanaat", 100); grant(100, 50, `${p.name} tamamlandı 🏁`); confetti(); }
      F = { pid: p.id }; openSheet(projView, true); render();
    } else {
      const p = newProject({ ...F, name, goal: (F.goal || "").trim() });
      P.list.push(p); save(); render();
      F = { pid: p.id }; openSheet(projView, true);
    }
  },
  "proj-del": () => {
    if (!confirm("Proje ve içindeki her şey silinsin mi? Bağlı düzenli görevler de kaldırılır.")) return;
    const id = F.id;
    S.projects.list = S.projects.list.filter((p) => p.id !== id);
    S.tasks.forEach((t) => { if (t.project === id) t.deletedAt = Date.now(); });
    closeSheet(); save(); render();
  },
  "item-new": () => { F = { pid: F.pid, title: "", stage: "0", due: "", note: "" }; openSheet(itemForm); },
  "item-edit": (el) => { const it = projById(F.pid).items.find((x) => x.id === el.dataset.id); F = { pid: F.pid, iid: it.id, title: it.title, stage: String(it.stage), due: it.due, note: it.note }; openSheet(itemForm); },
  "item-save": () => {
    const p = projById(F.pid), title = cap((F.title || "").trim());
    if (!title) return toast("Bir ad yaz");
    let it = p.items.find((x) => x.id === F.iid);
    const before = it ? it.stage : -1, stage = +F.stage;
    if (it) Object.assign(it, { title, stage, due: F.due || "", note: (F.note || "").trim() });
    else { it = newItem(title, stage, { due: F.due || "", note: (F.note || "").trim() }); p.items.push(it); }
    const pid = F.pid;
    if (it && before >= 0 && stage > before) stageXp(p, it, stage - before); else save();
    F = { pid }; openSheet(projView, true); render();
  },
  "item-del": () => { const p = projById(F.pid); p.items = p.items.filter((x) => x.id !== F.iid); save(); F = { pid: F.pid }; openSheet(projView, true); render(); },
  "item-next": (el) => {
    const p = projById(F.pid), it = p.items.find((x) => x.id === el.dataset.id);
    if (it.stage >= lastStage(p)) return;
    it.stage++; stageXp(p, it, 1); rerenderSheet(); render();
  },
  "proj-log": () => { F = { pid: F.pid, min: "60", note: "", day: dkey() }; openSheet(logForm); },
  "log-save": () => {
    const p = projById(F.pid), min = +F.min;
    p.log.push({ date: F.day || dkey(), min, note: (F.note || "").trim() });
    const xp = workXp(min); addStat("zanaat", xp); grant(xp, Math.ceil(xp / 2), p.name);
    const pid = F.pid; F = { pid }; openSheet(projView, true); render();
  },
  "proj-focus": () => { const pid = F.pid; A["focus-open"](); F.project = pid; F.min = "45"; rerenderSheet(); },
  "proj-task": () => {
    const p = projById(F.pid);
    F = { title: p.type === "topluluk" ? `${p.name}: ` : `${p.name} üzerinde çalış`, icon: p.icon, cat: p.type === "topluluk" ? "takim" : "proje", diff: "2", type: "weekly", days: [], date: dkey(), time: "", project: p.id, backTo: p.id };
    openSheet(taskForm);
  },
  "wish-new": () => { F = { title: "" }; openSheet(() => `<div class="row between"><h2>✨ Yapmak istediğim</h2><button class="icon-btn" data-a="close-sheet">✕</button></div>
    <label class="f"><span>Ne?</span>${inp("title", "text", "Örn: Ahşap boyama")}</label><button class="btn block mt2" data-a="wish-save">Ekle</button><div style="height:12px"></div>`); },
  "wish-save": () => { const t = cap((F.title || "").trim()); if (!t) return toast("Bir şey yaz"); projEnsure().wishes.push({ id: uid(), title: t, done: 0 }); closeSheet(); save(); render(); },
  "wish-done": (el) => { const w = S.projects.wishes.find((x) => x.id === el.dataset.id); w.done = Date.now(); addStat("ruh", 20); grant(20, 10, "Keyif ✨", "log"); confetti(); render(); },
  "wish-del": (el) => { if (!confirm("Listeden silinsin mi?")) return; S.projects.wishes = S.projects.wishes.filter((x) => x.id !== el.dataset.id); save(); render(); },
  wk: (el) => { UI.weekStart = addDaysK(UI.weekStart, +el.dataset.v); UI.planDay = UI.weekStart; render(); },
  pday: (el) => { UI.planDay = el.dataset.k; UI.weekStart = addDaysK(el.dataset.k, -wday(el.dataset.k)); render(); },
  att: (el) => {
    const key = el.dataset.k, v = el.dataset.v;
    S.school.att[key] = v;
    if (v === "gittim") { addStat("zihin", 15); grant(15, 8, "Derste"); } else save();
    render();
  },
  "att-qr": (el) => {
    window.open(DEYSIS_URL, "_blank", "noopener");
    const key = el.dataset.k;
    S.school.att[key] = "gittim";
    addStat("zihin", 15); grant(15, 8, "Derste");
    render();
  },
  "att-clear": (el) => {
    const key = el.dataset.k;
    if (S.school.att[key] === "gittim") { S.xp = Math.max(0, S.xp - 15); S.gold = Math.max(0, S.gold - 8); addStat("zihin", -15); }
    delete S.school.att[key];
    save(); render();
  },
  "deysis-on": () => { S.school.deysis = true; save(); render(); },
  "school-preset": () => {
    S.school = Object.assign(freshSchool(), JSON.parse(JSON.stringify(PRESET_DEU_RIDVAN)));
    syncPrepTasks(); save(); render(); confetti();
    toast("Ders programın ve sınavların yüklendi");
  },
  "course-new": () => { F = { code: "", name: "", color: COURSE_COLORS[S.school.courses.length % COURSE_COLORS.length], attend: "1", absLimit: "", absBase: "0", slotN: 1, s0d: "0", s0s: "09:00", s0e: "10:40", s0r: "" }; openSheet(courseForm, true); },
  "course-edit": (el) => {
    const c = S.school.courses.find((x) => x.id === el.dataset.id);
    F = { id: c.id, code: c.code, name: c.name, color: c.color, attend: c.attend === false ? "0" : "1", absLimit: c.absLimit ?? "", absBase: String(c.absBase || 0), deyTotal: c.dey?.total ?? "", deyAtt: c.dey?.att ?? "", deyDate: c.dey?.date || null, minPct: String(c.minPct || 70), note: c.note, slotN: (c.slots || []).length };
    (c.slots || []).forEach((sl, i) => Object.assign(F, { ["s" + i + "d"]: String(sl.d), ["s" + i + "s"]: sl.s, ["s" + i + "e"]: sl.e, ["s" + i + "r"]: sl.room || "" }));
    openSheet(courseForm, true);
  },
  "slot-add": () => { const i = +F.slotN || 0; Object.assign(F, { slotN: i + 1, ["s" + i + "d"]: "0", ["s" + i + "s"]: "09:00", ["s" + i + "e"]: "10:40", ["s" + i + "r"]: "" }); rerenderSheet(); },
  "slot-del": (el) => {
    const i = +el.dataset.i, n = +F.slotN;
    for (let j = i; j < n - 1; j++) for (const f of ["d", "s", "e", "r"]) F["s" + j + f] = F["s" + (j + 1) + f];
    F.slotN = n - 1; rerenderSheet();
  },
  "course-save": () => {
    if (!String(F.name || "").trim()) return toast("Ders adını yaz");
    const slots = Array.from({ length: +F.slotN || 0 }, (_, i) => ({ d: +F["s" + i + "d"], s: F["s" + i + "s"] || "09:00", e: F["s" + i + "e"] || "10:00", room: cap(F["s" + i + "r"] || "") }));
    const prev = F.id ? S.school.courses.find((x) => x.id === F.id) : null;
    const tot = F.deyTotal === "" || F.deyTotal == null ? null : +F.deyTotal, at = F.deyAtt === "" || F.deyAtt == null ? null : +F.deyAtt;
    if (tot != null && at != null && at > tot) return toast("Katılım toplamdan büyük olamaz");
    const changed = !prev?.dey || prev.dey.total !== tot || prev.dey.att !== at;
    const dey = tot != null && at != null ? (changed ? { total: tot, att: at, date: dkey() } : prev.dey) : null;
    const data = { code: String(F.code || "").trim().toLocaleUpperCase("tr-TR"), name: cap(F.name), color: F.color, attend: F.attend !== "0", minPct: +F.minPct || 70, dey, slots, note: F.note };
    if (F.id) Object.assign(S.school.courses.find((x) => x.id === F.id), data);
    else S.school.courses.push({ id: uid(), ...data });
    syncPrepTasks(); save(); closeSheet(); render();
  },
  "course-del": () => {
    if (!confirm("Ders ve sınavları silinsin mi?")) return;
    S.school.courses = S.school.courses.filter((x) => x.id !== F.id);
    S.school.exams = S.school.exams.filter((e) => e.courseId !== F.id);
    syncPrepTasks(); save(); closeSheet(); render();
  },
  "exam-new": (el) => {
    if (!S.school.courses.length) return toast("Önce bir ders ekle");
    F = { courseId: el?.dataset?.c || S.school.courses[0].id, kind: "final", date: addDaysK(dkey(), 14), time: "09:00", room: "", prep: "14", optional: "0" };
    openSheet(examForm, true);
  },
  "err-open": () => openSheet(errView, true),
  "err-copy": async () => { try { await navigator.clipboard.writeText(JSON.stringify(errLog(), null, 1)); toast("Kopyalandı"); } catch { toast("Kopyalanamadı"); } },
  "err-clear": () => { localStorage.removeItem(ERR_KEY); closeSheet(); render(); },
  "bk-open": async () => { backups.loaded = false; openSheet(backupView, true); await listBackups(); rerenderSheet(); },
  "bk-now": async () => { const ok = await backupIfDue(S, true); await listBackups(); rerenderSheet(); toast(ok ? "☁️ Yedeklendi" : backups.error || "Yedeklenemedi"); },
  "bk-restore": async (el) => {
    if (!confirm(`${fmtDate(el.dataset.v)} tarihli yedeğe dönülsün mü? Şu anki hâlin önce bugünün yedeği olarak kaydedilir.`)) return;
    try {
      const data = await fetchBackup(el.dataset.v); if (!data) return toast("Yedek bulunamadı");
      await backupIfDue(S, true);
      S = normalize(data); S.meta.updatedAt = Date.now(); saveLocal(); await cloudPush();
      closeSheet(); render(); toast("↩︎ Yedeğe dönüldü");
    } catch (e) { toast(e.message); }
  },
  "past-open": () => openSheet(pastView, true),
  "routine-open": () => { UI.rtCustom = null; openSheet(routineView, true); },
  "routine-later": () => { S.prefs.routineSeen = dkey(); save(); render(); },
  "routine-done": () => { S.prefs.routineSeen = dkey(); save(); closeSheet(); render(); },
  "rt-freq": (el) => { const t = S.tasks.find((x) => x.id === el.dataset.id); if (!t) return; UI.rtCustom = null; setTaskFreq(t, freqData(el.dataset.v)); rerenderSheet(); render(); },
  "rt-custom": (el) => { UI.rtCustom = UI.rtCustom === el.dataset.id ? null : el.dataset.id; rerenderSheet(); },
  "rt-day": (el) => {
    const t = S.tasks.find((x) => x.id === el.dataset.id); if (!t) return;
    const cur = t.type === "daily" ? [0, 1, 2, 3, 4, 5, 6] : [...(t.days || [])], d = +el.dataset.v;
    const next = cur.includes(d) ? cur.filter((x) => x !== d) : [...cur, d];
    if (!next.length) return toast("En az bir gün kalsın; istemiyorsan Durdur");
    setTaskFreq(t, next.length === 7 ? { type: "daily", days: [] } : { type: "weekly", days: next.sort() }); rerenderSheet(); render();
  },
  "rt-pause": (el) => {
    const t = S.tasks.find((x) => x.id === el.dataset.id); if (!t) return;
    t.deletedAt = dkey(); t.paused = 1; const g = t.goal && goalById(t.goal); if (g && g.type === "aliskanlik" && g.status === "aktif") { g.status = "durdu"; t.pausedGoal = g.id; }
    _plan = null; save(); rerenderSheet(); render(); toast("Durduruldu; istediğinde devam ettirebilirsin");
  },
  "rt-resume": (el) => {
    const t = S.tasks.find((x) => x.id === el.dataset.id); if (!t) return;
    t.deletedAt = null; t.paused = 0; const g = t.pausedGoal && goalById(t.pausedGoal); if (g) { g.status = "aktif"; delete t.pausedGoal; }
    _plan = null; save(); rerenderSheet(); render();
  },
  "rt-keep": (el) => {
    const keep = S.tasks.find((x) => x.id === el.dataset.k), drop = S.tasks.find((x) => x.id === el.dataset.d); if (!keep || !drop) return;
    if (drop.goal && !keep.goal) { const g = goalById(drop.goal); keep.goal = drop.goal; keep.keepTitle = 1; if (g) { if (g.taskId === drop.id) g.taskId = keep.id; if (g.type === "aliskanlik") g.days = keep.type === "daily" ? [0, 1, 2, 3, 4, 5, 6] : [...keep.days]; } }
    drop.deletedAt = dkey(); drop.mergedInto = keep.id; _plan = null; save(); rerenderSheet(); render(); toast(`"${keep.title}" kaldı`);
  },
  "rt-diff": (el) => { S.prefs.dupOk ||= {}; S.prefs.dupOk[el.dataset.v] = 1; save(); rerenderSheet(); render(); },
  "quick-open": () => openSheet(quickView, true),
  "quick-tog": (el) => {
    const { id, k } = el.dataset;
    UI.noUndo = true; toggleTask(id, k); UI.noUndo = false;
    rerenderSheet();
  },
  "past-dismiss": () => { S.prefs.pastSeen = dkey(); save(); render(); },
  "past-tog": (el) => {
    const { id, k } = el.dataset;
    if ((S.completions[k] || {})[id] !== undefined) {
      toggleTask(id, k);
      const R = S.pastRefund?.[k], ds = dayStat(k);
      if (R && !(ds.s > 0 && ds.d / ds.s >= 0.6)) {
        if (R.shield) { S.shields = Math.max(0, S.shields - 1); S.shieldDays[k] = 1; }
        if (R.gold) { S.gold = Math.max(0, S.gold - R.gold); S.penaltyDays[k] = R.gold; }
        delete S.pastRefund[k]; _streak = null; save();
      }
    } else markPast(id, k);
    rerenderSheet(); render();
  },
  "ch-claim": (el) => {
    const ws = weekStartOf(dkey()), x = S.challenges?.[ws]?.find((c) => c.id === el.dataset.id), c = challenges().find((c) => c.id === el.dataset.id);
    if (!x || x.claimed || !c?.done) return;
    x.claimed = 1; S.stats.challenges = (S.stats.challenges || 0) + 1; grant(c.xp, Math.ceil(c.xp / 2), "Meydan okuma 🏆"); confetti(); save(); render();
  },
  energy: (el) => {
    const k = dkey(), slot = energySlot(); if (!slot) return;
    S.energy ||= {}; S.energy[k] ||= {}; S.energy[k][slot] = { v: +el.dataset.v, h: new Date().getHours() };
    _plan = null; save(); render(); toast("Kaydedildi ✓");
  },
  "energy-ask": () => { S.prefs.energyAsk = S.prefs.energyAsk === false; save(); rerenderSheet(); render(); },
  "dur-log": (el) => {
    const t = S.tasks.find((x) => x.id === el.dataset.id);
    S.durLog ||= []; S.durLog.push({ k: dkey(), cat: t?.cat || "diger", est: +el.dataset.e, act: +el.dataset.v });
    S.durLog = S.durLog.slice(-200); _plan = null; save(); hideUndo(); toast("⏱ Kaydedildi, tahminler buna göre düzelecek");
  },
  "dur-ask": () => { S.prefs.askDur = S.prefs.askDur === false; save(); rerenderSheet(); render(); },
  "layout-open": () => openSheet(layoutView, true),
  "layout-mini": () => { const L = layoutOf(); L.mini = !L.mini; save(); rerenderSheet(); render(); },
  "layout-mode": (el) => { const L = layoutOf(); L.mode[el.dataset.id] = el.dataset.v; save(); rerenderSheet(); render(); },
  "layout-mv": (el) => { const L = layoutOf(), i = L.order.indexOf(el.dataset.id), j = i + +el.dataset.v; if (j < 0 || j >= L.order.length) return; [L.order[i], L.order[j]] = [L.order[j], L.order[i]]; save(); rerenderSheet(); render(); },
  "layout-reset": () => { S.prefs.todayLayout = null; layoutOf(); save(); rerenderSheet(); render(); },
  "exam-open": (el) => { UI.examId = el.dataset.id; F = { topicsTxt: "" }; openSheet(examView, true); },
  "ex-tadd": () => {
    const e = S.school.exams.find((x) => x.id === UI.examId); if (!e) return;
    const lines = (F.topicsTxt || "").split(/\n+/).map((x) => x.replace(/^[\s\-•*\d.)]+/, "").trim()).filter(Boolean);
    if (!lines.length) return toast("Her satıra bir konu yaz");
    e.topics ||= []; for (const n of lines) e.topics.push({ id: uid(), n: cap(n), learned: null, rev: [] });
    if (!+e.prep) { e.prep = 14; syncPrepTasks(); }
    F.topicsTxt = ""; save(); rerenderSheet(); toast(`${lines.length} konu eklendi`);
  },
  "ex-learn": (el) => {
    const e = S.school.exams.find((x) => x.id === UI.examId); const t = e?.topics.find((x) => x.id === el.dataset.id); if (!t) return;
    if (t.learned) { t.learned = null; t.rev = []; } else { t.learned = dkey(); t.rev = []; }
    save(); rerenderSheet();
  },
  "ex-tdel": (el) => { const e = S.school.exams.find((x) => x.id === UI.examId); if (!e) return; e.topics = e.topics.filter((x) => x.id !== el.dataset.id); save(); rerenderSheet(); },
  "gr-add": (el) => { const c = S.school.courses.find((x) => x.id === el.dataset.c); gradeOf(c).comps.push({ n: "Quiz", w: 0, s: "" }); save(); rerenderSheet(); },
  "gr-del": (el) => { const c = S.school.courses.find((x) => x.id === el.dataset.c); gradeOf(c).comps.splice(+el.dataset.i, 1); save(); rerenderSheet(); },
  "gpa-open": () => { openSheet(gpaView, true); },
  "gp-letter": (el) => { const c = S.school.courses.find((x) => x.id === el.dataset.c); const g = gradeOf(c); g.letter = g.letter === el.dataset.v ? "" : el.dataset.v; save(); rerenderSheet(); },
  "exam-edit": (el) => { const e = S.school.exams.find((x) => x.id === el.dataset.id); F = { ...e, prep: String(e.prep || 0), optional: e.optional ? "1" : "0" }; openSheet(examForm, true); },
  "exam-save": () => {
    if (!F.date) return toast("Tarih seç");
    const data = { courseId: F.courseId, kind: F.kind, date: F.date, time: F.time || "09:00", room: cap(F.room || ""), prep: +F.prep || 0, optional: F.optional === "1" };
    if (F.id) Object.assign(S.school.exams.find((x) => x.id === F.id), data);
    else S.school.exams.push({ id: uid(), ...data });
    syncPrepTasks(); save(); closeSheet(); render();
  },
  "exam-del": () => { if (!confirm("Sınav silinsin mi?")) return; S.school.exams = S.school.exams.filter((x) => x.id !== F.id); syncPrepTasks(); save(); closeSheet(); render(); },
  "term-new": () => { F = { tname: termName(S.school.term), keep: "0", start: "", end: "" }; openSheet(termWizard, true); },
  "term-go": () => {
    const sc = S.school;
    if (!confirm("Bu dönem arşivlenecek. Devam edilsin mi?")) return;
    const graded = sc.courses.filter((c) => c.grade?.letter && +c.grade.credit > 0);
    if (graded.length) { const r = calcGpa(graded.map((c) => c.grade), sc.prevGpa || {}); sc.prevGpa = { gpa: String(r.cum), credits: String(r.totalCredits) }; }
    sc.archive ||= [];
    sc.archive.unshift({ id: uid(), name: (F.tname || termName(sc.term)).trim(), term: { ...sc.term }, at: dkey(), exams: sc.exams.length,
      courses: sc.courses.map((c) => ({ code: c.code || "", name: c.name, credit: c.grade?.credit || "", letter: c.grade?.letter || "", att: c.attend === false ? "" : attLine(c).pctTxt })) });
    if (F.keep === "1") sc.courses.forEach((c) => { delete c.dey; c.absBase = 0; c.slots = c.slots || []; if (c.grade) { c.grade.letter = ""; c.grade.comps.forEach((x) => (x.s = "")); } });
    else sc.courses = [];
    sc.exams = []; sc.att = {}; sc.term = { start: F.start || null, end: F.end || null, holidays: [] };
    syncPrepTasks(); save(); closeSheet(); UI.tab = "tasks"; UI.planTab = "okul"; render(); toast("🎒 Yeni dönem başladı");
  },
  "hw-new": () => { const k = dkey(); F = { course: S.school.courses[0]?.id, title: "", due: addDaysK(k, 7), time: "", date: addDaysK(k, 5), min: "60" }; openSheet(hwForm, true); },
  "hw-edit": (el) => { const t = S.tasks.find((x) => x.id === el.dataset.id); if (!t) return; F = { id: t.id, course: t.hwCourse, title: t.title.replace(/^[^:]+: /, ""), due: t.due || "", time: t.time || "", date: t.date, min: String(t.min || 60) }; openSheet(hwForm, true); },
  "hw-save": () => {
    if (!F.title?.trim()) return toast("Ne olduğunu yaz");
    const c = S.school.courses.find((x) => x.id === F.course), k = dkey();
    const due = F.due || null, date = F.date && (!due || F.date <= due) ? F.date : due || k;
    const data = { title: `${c ? c.code || c.name : "Ödev"}: ${cap(F.title.trim())}`, icon: "📝", cat: "ders", diff: +F.min >= 120 ? 3 : 2, type: "once", date: date < k ? k : date, due, time: F.time || "", min: +F.min || 60, hwCourse: F.course, imp: 1 };
    if (F.id) Object.assign(S.tasks.find((x) => x.id === F.id), data);
    else S.tasks.push({ id: uid(), createdAt: k, days: [], goal: null, deletedAt: null, doneAt: null, ...data });
    _plan = null; save(); closeSheet(); render(); toast("Kaydedildi ✓");
  },
  "hw-del": () => { const t = S.tasks.find((x) => x.id === F.id); if (t) t.deletedAt = dkey(); save(); closeSheet(); render(); },
  "term-edit": () => { F = { start: S.school.term.start || "", end: S.school.term.end || "" }; openSheet(termForm); },
  "term-save": () => { S.school.term.start = F.start || null; S.school.term.end = F.end || null; save(); closeSheet(); render(); },
  "persona-open": () => {
    F = S.meDraft ? { ...S.meDraft } : S.me?.answers ? { ...S.me.answers } : personaDefaults();
    UI.pq = S.meDraft?._p || 0;
    openSheet(personaPage, true);
  },
  "pq-next": () => { UI.pq = Math.min(9, (UI.pq || 0) + 1); S.meDraft = { ...F, _p: UI.pq }; save(); rerenderSheet(); $("#sheet").scrollTop = 0; },
  "pq-prev": () => { UI.pq = Math.max(0, (UI.pq || 0) - 1); rerenderSheet(); $("#sheet").scrollTop = 0; },
  "pq-exit": () => { if ((UI.pq || 0) > 0 && UI.pq < 9) { S.meDraft = { ...F, _p: UI.pq }; save(); toast("Kaydedildi, istediğin zaman devam edebilirsin"); } closeSheet(); render(); },
  "pq-apply": () => applyPersona(),
  "pq-more": (el) => { const k = el.dataset.k; F[k] = (+F[k] || +el.dataset.d) + 1; rerenderSheet(); },
  "act-add": () => {
    const label = cap(F.newAct);
    if (!label) return toast("Bir etkinlik yaz");
    const id = "u_" + uid();
    F.customActs = [...(F.customActs || []), { id, label, cat: F.newActCat || "kisisel" }];
    F.newAct = "";
    rerenderSheet();
    document.getElementById("lc_" + id)?.scrollIntoView({ block: "center", behavior: "smooth" });
  },
  "act-del": (el) => { F.customActs = (F.customActs || []).filter((a) => a.id !== el.dataset.k); delete F["l_" + el.dataset.k]; rerenderSheet(); },
  "chore-add-q": () => {
    const name = cap(F.newChore);
    if (!name) return toast("Bir ad yaz");
    const id = "u_" + uid();
    F.customChores = [...(F.customChores || []), { id, name, icon: "🔁", every: Math.max(1, +F.newChoreEvery || 7) }];
    F["c_" + id] = true; F["ce_" + id] = Math.max(1, +F.newChoreEvery || 7);
    F.newChore = "";
    rerenderSheet();
  },
  like: (el) => {
    const id = el.dataset.k;
    F["l_" + id] = el.dataset.v;
    rerenderSheet();
    const ACTS = allActivities(F);
    const idx = ACTS.findIndex((x) => x[0] === id);
    const next = ACTS.slice(idx + 1).find(([n]) => !F["l_" + n]) || ACTS[idx + 1];
    const elN = next && document.getElementById("lc_" + next[0]);
    const sh = $("#sheet");
    if (elN && sh) sh.scrollTo({ top: elN.offsetTop - 140, behavior: "smooth" });
  },
  "like-skip": () => { allActivities(F).forEach(([id]) => { if (!F["l_" + id]) F["l_" + id] = "meh"; }); rerenderSheet(); },
  tog: (el) => { F[el.dataset.k] = !F[el.dataset.k]; rerenderSheet(); },
  sug: (el) => { const k = "s_" + el.dataset.k; F[k] = !el.closest(".starter")?.classList.contains("on"); rerenderSheet(); },
  "card-open": () => openSheet(characterCard, true),
  "chore-done": (el) => {
    const c = S.chores.find((x) => x.id === el.dataset.id);
    const k = dkey();
    if (c.last === k) return toast("Bugün zaten işaretli");
    c.last = k; c.hist = [...(c.hist || []), k].slice(-7);
    addStat("duzen", 10);
    grant(10, 5, c.name);
    render();
  },
  "chore-new": () => { F = { name: "", icon: "🧺", every: "3" }; openSheet(choreForm); },
  "chore-edit": (el) => { const c = S.chores.find((x) => x.id === el.dataset.id); F = { ...c, every: String(c.every) }; openSheet(choreForm); },
  "chore-save": () => {
    if (!String(F.name || "").trim()) return toast("Bir ad yaz");
    const data = { name: cap(F.name), icon: F.icon || "🔁", every: Math.max(1, +F.every || 3) };
    if (F.id) Object.assign(S.chores.find((x) => x.id === F.id), data);
    else S.chores.push({ id: uid(), last: null, hist: [], ...data });
    save(); closeSheet(); render();
  },
  "chore-del": () => { if (confirm("Silinsin mi?")) { S.chores = S.chores.filter((x) => x.id !== F.id); save(); closeSheet(); render(); } },
  "chore-adapt": (el) => { const c = S.chores.find((x) => x.id === el.dataset.id); c.every = +el.dataset.v; save(); render(); toast(`${c.name}: artık ${c.every} günde bir`); },
  "go-me": () => { UI.tab = "me"; render(); scrollTo(0, 0); },
  "go-wallet": () => { UI.tab = "wallet"; render(); scrollTo(0, 0); },
  "go-garage": () => { UI.tab = "garage"; render(); scrollTo(0, 0); },
  /* cüzdan */
  "tx-new": (el) => { const gelir = el.dataset.v === "gelir"; F = { kind: gelir ? "gelir" : "gider", amount: "", cat: gelir ? "diger" : "yemek", note: "", date: dkey() }; openSheet(txForm); },
  "tx-list": () => openSheet(txListView, true),
  "tx-edit": (el) => { const t = S.wallet.tx.find((x) => x.id === el.dataset.id); if (t.kind === "borc") return toast("Borç ödemesini Borçlar'dan düzenle"); F = { ...t, amount: String(t.amount).replace(".", ",") }; openSheet(txForm); },
  "tx-save": () => {
    const amount = num(F.amount);
    if (!(amount > 0)) return toast("Tutarı gir");
    const w = walletEnsure();
    const data = { kind: F.kind, amount, cat: F.cat, note: (F.note || "").trim(), date: F.date || dkey() };
    if (F.id) Object.assign(w.tx.find((x) => x.id === F.id), data); else w.tx.push({ id: uid(), at: Date.now(), ...data });
    closeSheet();
    if (!walletLogXp()) save();
    render();
    const m = monthSummary(w, dkey());
    if (F.kind === "gider" && m.free > 0 && m.left < 0) setTimeout(() => toast(`Bu ayki bütçeyi ${money(-m.left)} aştın`), 700);
  },
  "tx-del": () => { S.wallet.tx = S.wallet.tx.filter((x) => x.id !== F.id); closeSheet(); save(); render(); },
  "inc-new": () => { F = { rec: "inc", name: "", amount: "", cat: "harclik", day: "" }; openSheet(recForm); },
  "fix-new": () => { F = { rec: "fix", name: "", amount: "", day: "" }; openSheet(recForm); },
  "inc-edit": (el) => { const i = S.wallet.income.find((x) => x.id === el.dataset.id); F = { rec: "inc", ...i, amount: String(i.amount), day: i.day ? String(i.day) : "" }; openSheet(recForm); },
  "fix-edit": (el) => { const i = S.wallet.fixed.find((x) => x.id === el.dataset.id); F = { rec: "fix", ...i, amount: String(i.amount), day: i.day ? String(i.day) : "" }; openSheet(recForm); },
  "rec-save": () => {
    const name = cap((F.name || "").trim()), amount = num(F.amount), day = Math.min(31, Math.max(0, parseInt(F.day) || 0));
    if (!name || !(amount > 0)) return toast("Ad ve tutar gir");
    const w = walletEnsure(), list = F.rec === "inc" ? w.income : w.fixed;
    const data = { name, amount, day, cat: F.cat || "" };
    if (F.id) Object.assign(list.find((x) => x.id === F.id), data); else list.push({ id: uid(), ...data });
    closeSheet(); save(); render();
  },
  "rec-del": () => { const w = S.wallet; if (F.rec === "inc") w.income = w.income.filter((x) => x.id !== F.id); else w.fixed = w.fixed.filter((x) => x.id !== F.id); closeSheet(); save(); render(); },
  "fix-pay": (el) => {
    const w = S.wallet, mk = monthKey(dkey()), id = el.dataset.id;
    w.paid[mk] ||= {};
    if (w.paid[mk][id]) delete w.paid[mk][id]; else { w.paid[mk][id] = Date.now(); addStat("duzen", 5); grant(5, 2, "Fatura ödendi", "log"); }
    save(); render();
  },
  "debt-new": () => { F = { name: "", total: "", paid: "", monthly: "", due: "" }; openSheet(debtForm); },
  "debt-edit": (el) => { const d = S.wallet.debts.find((x) => x.id === el.dataset.id); F = { ...d, total: String(d.total), paid: String(d.paid), monthly: d.monthly ? String(d.monthly) : "" }; openSheet(debtForm); },
  "debt-save": () => {
    const name = cap((F.name || "").trim()), total = num(F.total);
    if (!name || !(total > 0)) return toast("Ad ve toplam tutar gir");
    const w = walletEnsure(), data = { name, total, paid: Math.min(total, num(F.paid)), monthly: num(F.monthly), due: F.due || "" };
    if (F.id) Object.assign(w.debts.find((x) => x.id === F.id), data); else w.debts.push({ id: uid(), ...data });
    closeSheet(); save(); render();
  },
  "debt-del": () => { S.wallet.debts = S.wallet.debts.filter((x) => x.id !== F.id); closeSheet(); save(); render(); },
  "debt-pay": (el) => { const d = S.wallet.debts.find((x) => x.id === el.dataset.id); F = { id: d.id, amount: d.monthly ? String(Math.min(d.monthly, debtLeft(d))) : "" }; openSheet(payForm); },
  "pay-save": () => {
    const w = S.wallet, d = w.debts.find((x) => x.id === F.id), amount = Math.min(num(F.amount), debtLeft(d));
    if (!(amount > 0)) return toast("Tutarı gir");
    d.paid += amount;
    w.tx.push({ id: uid(), at: Date.now(), kind: "borc", amount, cat: "borc", note: d.name, date: dkey(), debt: d.id });
    closeSheet();
    if (!debtLeft(d)) { addStat("duzen", 100); grant(100, 50, `${d.name} bitti 🎉`); confetti(); }
    else { addStat("duzen", 15); grant(15, 7, "Borç ödemesi"); }
    render();
  },
  "wsh-new": () => { F = { title: "", price: "", kind: "istek" }; openSheet(wishForm); },
  "wsh-edit": (el) => { const x = S.wallet.wishes.find((y) => y.id === el.dataset.id); F = { ...x, price: x.price ? String(x.price) : "" }; openSheet(wishForm); },
  "wsh-save": () => {
    const title = cap((F.title || "").trim());
    if (!title) return toast("Ne olduğunu yaz");
    const w = walletEnsure(), data = { title, price: num(F.price), kind: F.kind };
    if (F.id) Object.assign(w.wishes.find((x) => x.id === F.id), data); else w.wishes.push({ id: uid(), added: dkey(), done: 0, ...data });
    closeSheet(); save(); render();
  },
  "wsh-buy": () => {
    const w = S.wallet, x = w.wishes.find((y) => y.id === F.id);
    x.done = Date.now(); x.result = "aldim";
    if (x.price) w.tx.push({ id: uid(), at: Date.now(), kind: "gider", amount: x.price, cat: x.kind === "ihtiyac" ? "diger" : "giyim", note: x.title, date: dkey() });
    closeSheet(); save(); render(); toast(x.price ? `${money(x.price)} harcama olarak yazıldı` : "Listeden çıkarıldı");
  },
  "wsh-skip": () => {
    const x = S.wallet.wishes.find((y) => y.id === F.id);
    x.done = Date.now(); x.result = "vazgectim";
    closeSheet(); addStat("irade", 15); grant(15, 8, x.price ? `${money(x.price)} cebinde kaldı` : "Vazgeçtin");
    render();
  },
  "wsh-del": () => { S.wallet.wishes = S.wallet.wishes.filter((x) => x.id !== F.id); closeSheet(); save(); render(); },
  /* garaj */
  "veh-new": () => { F = { name: "", type: "motor", km: "" }; openSheet(vehForm); },
  "veh-edit": (el) => { const v = vById(el.dataset.id); F = { id: v.id, name: v.name, km: String(v.km) }; openSheet(vehForm); },
  "veh-save": () => {
    const name = cap((F.name || "").trim()), km = Math.max(0, parseInt(F.km) || 0);
    if (!name) return toast("Bir ad ver");
    const g = garageEnsure();
    if (F.id) { const v = vById(F.id); v.name = name; if (km !== v.km) { v.km = km; v.kmDate = dkey(); } }
    else g.vehicles.push(newVehicle({ name, type: F.type, km }, dkey()));
    closeSheet(); save(); render();
  },
  "veh-del": () => { if (!confirm("Araç ve tüm kayıtları silinsin mi?")) return; S.garage.vehicles = S.garage.vehicles.filter((v) => v.id !== F.id); closeSheet(); save(); render(); },
  "km-upd": (el) => { const v = vById(el.dataset.id); F = { vid: v.id, km: String(v.km) }; openSheet(kmForm); },
  "km-save": () => {
    const v = vById(F.vid), km = parseInt(F.km) || 0;
    if (km < v.km && !confirm(`Yeni km (${km}) eskisinden (${v.km}) düşük. Yine de kaydedilsin mi?`)) return;
    v.km = km; v.kmDate = dkey(); closeSheet(); save(); render();
    const late = v.items.filter((it) => itemState(v, it, dkey()).status === "late");
    if (late.length) setTimeout(() => toast(`🔧 Vakti gelen: ${late.map((x) => x.name).slice(0, 2).join(", ")}`), 400);
  },
  "fuel-new": (el) => { const v = vById(el.dataset.id); F = { vid: v.id, km: String(v.km), liters: "", cost: "" }; openSheet(fuelForm); },
  "fuel-save": () => {
    const v = vById(F.vid), km = parseInt(F.km) || v.km, liters = num(F.liters), cost = num(F.cost);
    if (!liters && !cost) return toast("Litre ya da tutar gir");
    v.fuel.push({ date: dkey(), km, liters, cost });
    if (km > v.km) { v.km = km; v.kmDate = dkey(); }
    if (cost) walletEnsure().tx.push({ id: uid(), at: Date.now(), kind: "gider", amount: cost, cat: "yakit", note: v.name, date: dkey() });
    closeSheet(); if (!(cost && walletLogXp())) save(); render();
  },
  "vlog-new": (el) => { const v = vById(el.dataset.id); F = { vid: v.id, note: "", km: String(v.km), cost: "" }; openSheet(vlogForm); },
  "vlog-save": () => {
    const v = vById(F.vid), note = cap((F.note || "").trim()), cost = num(F.cost), km = parseInt(F.km) || v.km;
    if (!note) return toast("Ne yapıldığını yaz");
    v.log.push({ date: dkey(), km, note, cost });
    if (km > v.km) { v.km = km; v.kmDate = dkey(); }
    if (cost) walletEnsure().tx.push({ id: uid(), at: Date.now(), kind: "gider", amount: cost, cat: "diger", note: `${v.name}: ${note}`, date: dkey() });
    closeSheet(); save(); render();
  },
  "mi-new": (el) => { const v = vById(el.dataset.v); F = { vid: v.id, name: "", everyKm: "0", everyDays: "0", lastKm: String(v.km), lastDate: dkey() }; openSheet(miForm); },
  "mi-edit": (el) => { const v = vById(el.dataset.v), it = v.items.find((x) => x.id === el.dataset.id); F = { vid: v.id, id: it.id, name: it.name, everyKm: String(it.everyKm), everyDays: String(it.everyDays), lastKm: String(it.lastKm), lastDate: it.lastDate }; openSheet(miForm); },
  "mi-save": () => {
    const v = vById(F.vid), name = cap((F.name || "").trim()), ek = parseInt(F.everyKm) || 0, ed = parseInt(F.everyDays) || 0;
    if (!name) return toast("Ad yaz");
    if (!ek && !ed) return toast("Km ya da gün aralığından en az birini gir");
    const data = { name, everyKm: ek, everyDays: ed, lastKm: parseInt(F.lastKm) || 0, lastDate: F.lastDate || dkey() };
    if (F.id) Object.assign(v.items.find((x) => x.id === F.id), data); else v.items.push(newGItem(name, ek, ed, data.lastKm, data.lastDate));
    closeSheet(); save(); render();
  },
  "mi-del": () => { const v = vById(F.vid); v.items = v.items.filter((x) => x.id !== F.id); closeSheet(); save(); render(); },
  "mi-done": (el) => { const v = vById(el.dataset.v); F = { vid: v.id, id: el.dataset.id, km: String(v.km), cost: "" }; openSheet(miDoneForm); },
  "mi-done-save": () => {
    const v = vById(F.vid), it = v.items.find((x) => x.id === F.id), km = parseInt(F.km) || v.km, cost = num(F.cost);
    it.lastKm = km; it.lastDate = dkey();
    if (km > v.km) { v.km = km; v.kmDate = dkey(); }
    v.log.push({ date: dkey(), km, note: it.name, cost });
    if (cost) walletEnsure().tx.push({ id: uid(), at: Date.now(), kind: "gider", amount: cost, cat: "diger", note: `${v.name}: ${it.name}`, date: dkey() });
    closeSheet(); addStat("duzen", 10); grant(10, 5, it.name); render();
  },
  "doc-new": (el) => { F = { vid: el.dataset.v, name: "", due: "" }; openSheet(docForm); },
  "doc-edit": (el) => { const v = vById(el.dataset.v), d = v.docs.find((x) => x.id === el.dataset.id); F = { vid: v.id, ...d }; openSheet(docForm); },
  "doc-save": () => {
    const v = vById(F.vid), name = (F.name || "").trim();
    if (!name || !F.due) return toast("Ad ve tarih gir");
    if (F.id) Object.assign(v.docs.find((x) => x.id === F.id), { name, due: F.due }); else v.docs.push(newDoc(name, F.due));
    closeSheet(); save(); render();
  },
  "doc-del": () => { const v = vById(F.vid); v.docs = v.docs.filter((x) => x.id !== F.id); closeSheet(); save(); render(); },
  "pet-adopt": () => { F = { type: "kedi", color: "turuncu", name: "" }; openSheet(petAdoptForm); },
  "pet-edit": () => { F = { type: S.pet.type, color: S.pet.color, name: S.pet.name }; openSheet(petAdoptForm); },
  "pet-save": () => {
    const name = cap((F.name || "").trim());
    if (!name) return toast("Bir ad ver");
    const first = !S.pet;
    S.pet = Object.assign(S.pet || { born: dkey(), petted: {} }, { type: F.type, color: F.color, name });
    closeSheet(); save(); render();
    if (first) { confetti(); toast(`🐾 ${name} artık odanda!`, "gold"); }
  },
  "pet-open": () => openSheet(petView),
  "pet-pet": () => {
    const k = dkey(); S.pet.petted ||= {};
    if (S.pet.petted[k]) return toast(`${S.pet.name} mutlu 🤍`);
    S.pet.petted[k] = 1; addStat("ruh", 3); grant(3, 1, S.pet.name + " 🤍", "log");
    document.querySelector(".petbig")?.classList.add("hop");
    setTimeout(() => rerenderSheet(), 450);
  },
  "room-open": () => openSheet(roomItemsView, true),
  "room-tog": (el) => { S.roomHide ||= []; const id = el.dataset.id; S.roomHide = S.roomHide.includes(id) ? S.roomHide.filter((x) => x !== id) : [...S.roomHide, id]; save(); rerenderSheet(); render(); },
  "go-report": () => { UI.repWeek = null; UI.tab = "report"; render(); scrollTo(0, 0); },
  "rep-wk": (el) => { const n = addDaysK(UI.repWeek, +el.dataset.v); if (n > weekStartOf(dkey())) return; UI.repWeek = n; render(); },
  "rep-save": (el) => {
    const ws = el.dataset.v; S.reviews ||= {}; const rv = (S.reviews[ws] ||= {});
    document.querySelectorAll("[data-rv]").forEach((i) => (rv[i.dataset.rv] = i.value.trim()));
    if (!rv.win && !rv.hard && !rv.focus) return toast("En az bir soruyu cevapla");
    if (!rv.done) { rv.done = Date.now(); addStat("ruh", 10); addStat("duzen", 10); grant(20, 10, "Haftayı değerlendirdin"); } else { save(); toast("Güncellendi"); }
    render();
  },
  "go-rewards": () => { UI.tab = "rewards"; render(); scrollTo(0, 0); },
  "go-ibadet": () => { ibEnsure(); UI.tab = "ibadet"; render(); scrollTo(0, 0); },
  "ib-on": () => { const ib = ibEnsure(); ib.on = !ib.on; save(); render(); if (ib.on) toast("🕌 Namaz vakitleri Bugün ekranında"); },
  "ib-notify": () => { const ib = ibEnsure(); ib.notify = !ib.notify; save(); render(); if (ib.notify && !S.notify?.enabled) toast("Bildirim için Ben → Bildirimler'i de aç"); },
  "ib-track": () => { const ib = ibEnsure(); ib.track = !ib.track; save(); render(); },
  "ib-city": (el) => { const c = CITIES[el.dataset.v]; S.prefs.lat = c[0]; S.prefs.lon = c[1]; S.prefs.place = el.dataset.v; save(); applyTheme(S.prefs); render(); toast(`📍 ${el.dataset.v}`); },
  "ib-mark": (el) => { const k = dkey(), ib = S.ibadet; ib.log[k] ||= {}; const p = el.dataset.v; if (ib.log[k][p]) delete ib.log[k][p]; else ib.log[k][p] = Date.now(); save(); render(); },
  "whats-new": () => { F = { all: true }; openSheet(whatsNewView, true); },
  "wn-ok": () => { S.prefs.seenVersion = APP_VERSION; save(); closeSheet(); },
  "tour-start": () => tourStart(0),
  "tour-next": () => { UI.tour++; tourGo(); },
  "tour-prev": () => { UI.tour = Math.max(0, UI.tour - 1); tourGo(); },
  "tour-end": () => tourEnd(),
  "tour-test": () => { tourEnd(); A["persona-open"](); },
  "checklist-hide": () => { S.prefs.checklistDone = 1; save(); render(); },
  "go-school": () => { UI.tab = "tasks"; UI.planTab = "okul"; render(); scrollTo(0, 0); },
  "go-me": () => { UI.tab = "me"; render(); scrollTo(0, 0); },
  quick: () => {
    openSheet(() => `<div class="row between"><h2>Hızlı ekle</h2><button class="icon-btn" data-a="close-sheet" aria-label="Kapat">✕</button></div><div class="quick mt">
      <button data-a="add-task"><b>Görev</b><span>Yeni alışkanlık ya da iş</span></button>
      <button data-a="text-plan"><b>✍️ Metinden plan</b><span>Düz yaz, ben ayıklayayım</span></button>
      <button data-a="goal-new"><b>Hedef</b><span>Büyük hedefi parçalara böl</span></button>
      <button data-a="tx-new" data-v="gider"><b>Harcama</b><span>Cüzdana hızlı kayıt</span></button>
      <button data-a="focus-open"><b>Odak modu</b><span>15-60 dk derin çalışma</span></button>
      <button data-a="add-reward"><b>Ödül</b><span>Kendine söz ver</span></button>
      ${sade() && freeOn() ? `<button data-a="sos-open"><b>İsteğim geldi</b><span>Dayanmana yardım edeyim</span></button>` : ""}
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
  if (tab) { UI.tab = tab.dataset.tab; if (sade()) { UI.todayList = false; UI.planTab = "ana"; UI.fitTab = "ana"; UI.pDay = null; } render(); scrollTo(0, 0); return; }
  const el = e.target.closest("[data-a]");
  if (!el || !el.dataset.a) return;
  const fn = A[el.dataset.a];
  if (fn) { e.preventDefault(); fn(el, e); }
});
document.addEventListener("input", (e) => {
  const t = e.target;
  if (t.dataset.in) F[t.dataset.in] = t.value;
  if (t.dataset.gr) {
    const [cid, a, b] = t.dataset.gr.split("."); const c = S.school.courses.find((x) => x.id === cid); if (!c) return;
    const g = gradeOf(c), v = t.value.replace(",", ".");
    if (b) g.comps[+a][b] = b === "n" ? t.value : v; else g[a] = v;
    save(); const o = document.getElementById("gr-out-" + cid); if (o) o.innerHTML = gradeOut(c);
  }
  if (t.dataset.gp) {
    const [cid, f] = t.dataset.gp.split("."), v = t.value.replace(",", ".");
    if (cid === "prev") S.school.prevGpa[f] = v; else { const c = S.school.courses.find((x) => x.id === cid); if (c) gradeOf(c)[f] = v; }
    save(); const o = document.getElementById("gpa-out"); if (o) o.innerHTML = gpaOut(gpaNow());
  }
  if (t.dataset.mv) { F.mvOver ||= {}; F.mvOver[t.dataset.mv] = t.value; }
  if (t.dataset.ti !== undefined && F.items) F.items[+t.dataset.ti].title = t.value;
  if (t.dataset.gm !== undefined && F.ms) { F.ms[+t.dataset.gm].title = t.value; F.msKey = "keep"; }
  if (t.dataset.gs && F.ms) {
    const [i, j, f] = t.dataset.gs.split(".");
    F.ms[+i].steps[+j][f] = f === "min" ? +t.value : t.value; F.msKey = "keep";
    if (f === "min") { const box = $("#gw-fz"); if (box) { const fz = feasibility({ ...F, milestones: F.ms }, dkey()); box.innerHTML = fzHtml(fz); box.classList.toggle("warnbox", !fz.ok); } }
  }
  if (t.dataset.calc) { UI.calcWake = t.value; const o = $("#calc-out"); if (o) o.innerHTML = calcOut(); }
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
    if (end <= now && el.dataset.kind === "urge") { el.removeAttribute("data-end"); el.textContent = "Bitti"; navigator.vibrate?.([200, 100, 200]); toast("Dalga geçti. Nasıl hissediyorsun?"); }
  });
  document.querySelectorAll("[data-since]").forEach((el) => (el.textContent = mmss(now - +el.dataset.since)));
  document.querySelectorAll("[data-sinceh]").forEach((el) => (el.textContent = hms(now - +el.dataset.sinceh)));
  if (UI.restEnd) {
    const left = UI.restEnd - now;
    const t = $("#rest-t");
    if (t) t.textContent = mmss(left);
    if (left <= 0) { UI.restEnd = 0; $("#rest")?.remove(); navigator.vibrate?.([150, 80, 150]); toast("💥 Dinlenme bitti, sıradaki set!"); }
  }
  if (dkey() !== UI.lastDay) { UI.lastDay = dkey(); rollover(); render(); }
  if (applyTheme(S.prefs) && !sheetFn) render();
}, 1000);
document.addEventListener("visibilitychange", () => { if (document.hidden) UI.freeUnlocked = false; if (!document.hidden) { pullInbox(); if (!sheetFn) render(); } });
setTimeout(pullInbox, 2500);

/* ---------------- Başlat ---------------- */
applyTheme(S.prefs);
if (S._needPrep) { delete S._needPrep; syncPrepTasks(); save(); }
rollover();
// Kaydırılabilir seçim satırları: sağda solma efekti, seçili düğme görünür
let segRaf = 0;
function markSegs() {
  segRaf = 0;
  document.querySelectorAll(".seg:not(.days):not(.grid4):not(.tabs)").forEach((el) => {
    if (el.classList.contains("wrap")) return;
    const over = el.scrollWidth > el.clientWidth + 4;
    // az seçenekli ama uzun yazılı satırlar kaymasın, iki sütuna sarılsın
    if (over && el.children.length <= 4) { el.classList.add("wrap"); return; }
    el.classList.toggle("scrolls", over);
    if (over && !el.dataset.init) {
      el.dataset.init = 1;
      const on = el.querySelector("button.on");
      if (on && on.offsetLeft + on.offsetWidth > el.clientWidth) el.scrollLeft = on.offsetLeft + on.offsetWidth - el.clientWidth + 44;
      el.addEventListener("scroll", () => el.classList.toggle("end", el.scrollLeft + el.clientWidth >= el.scrollWidth - 6), { passive: true });
    }
    el.classList.toggle("end", over && el.scrollLeft + el.clientWidth >= el.scrollWidth - 6);
  });
}
new MutationObserver(() => { if (!segRaf) segRaf = requestAnimationFrame(markSegs); }).observe(document.body, { childList: true, subtree: true });
$("#tabbar").innerHTML = [
  ["today", "home", "Bugün"], ["tasks", "cal", "Plan"], null, ["fit", "dumb", "Takip"], ["me", "user", "Ben"],
].map((t) => t ? `<button data-tab="${t[0]}">${icon(t[1], "currentColor", 3)}<span>${t[2]}</span></button>`
  : `<button class="plus" data-a="quick" aria-label="Hızlı ekle">${icon("plus", "currentColor", 3)}</button>`).join("");
initCloud({ get: () => S, apply: applyRemote, persist: saveLocal, outbound: vaultOut, inbound: vaultIn, onChange: () => {
  if (cloud.user && !S.prefs.cloudSeen) { S.prefs.cloudSeen = 1; save(); }
  if (!cloud.user && cloud.ready && S.prefs.cloudSeen) { S.prefs.cloudSeen = 0; save(); }
  pullInbox();
  if (!sheetFn) render();
} });
setInterval(() => { if (!document.hidden) pullInbox(); }, 60000);
setTimeout(() => backupIfDue(S), 15000);
if (new URLSearchParams(location.search).get("q")) { const u = location.href; history.replaceState(null, "", location.pathname); setTimeout(() => handleGo(u), 600); }
navigator.serviceWorker?.addEventListener("message", (e) => { if (e.data?.go) handleGo(e.data.go); });
if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js").catch(() => {});
render();
if (S.fitness.active) openSheet(sessionView, true);
else setTimeout(maybeWhatsNew, 1200);
