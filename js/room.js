// Bir Ben · Oda eşyaları ve evcil hayvan (el çizimi pixel sprite'lar)
import { pixSVG } from "./avatar.js";

/* ---------- evcil hayvan ---------- */
const CAT = [
  ".D....D.....",
  "DBD..DBD....",
  "DBBDDBBD....",
  "DBEBBEBD....",
  "DBBPPBBD..D.",
  ".DBBBBD..DBD",
  ".DBWWBBD.DBD",
  ".DBWWBBBDBD.",
  ".DBBBBBBBD..",
  "..DD..DD....",
];
const CAT_SLEEP = CAT.map((r, i) => (i === 3 ? "DBDDBDDBD...".slice(0, 12) : r));
const DOG = [
  "............",
  ".DD....DD...",
  "DBBDDDDBBD..",
  "DBDBBBBDBD..",
  "DD.BEBEB.D..",
  "...BBDDB..D.",
  "..DBBPBD.DBD",
  ".DBWWBBBDBD.",
  ".DBWWBBBBD..",
  "..DD..DD....",
];
const DOG_SLEEP = DOG.map((r, i) => (i === 4 ? "DD.BDBDB.D.." : r));
const BUNNY = [
  "..DD.DD.....",
  "..DBDBD.....",
  "..DPDPD.....",
  ".DBBBBBD....",
  ".DBEBEBD....",
  ".DBBPBBD....",
  "..DBBBD.....",
  ".DBWWBBD.D..",
  ".DBWWBBBDWD.",
  "..DD.DD.....",
];
const BUNNY_SLEEP = BUNNY.map((r, i) => (i === 4 ? ".DBDBDBD...." : r));
export const PETS = {
  kedi: { label: "Kedi", awake: CAT, sleep: CAT_SLEEP },
  kopek: { label: "Köpek", awake: DOG, sleep: DOG_SLEEP },
  tavsan: { label: "Tavşan", awake: BUNNY, sleep: BUNNY_SLEEP },
};
export const PET_COLORS = { turuncu: "#e8954a", gri: "#9aa3ad", kahve: "#8a5a3b", siyah: "#3b3f47", beyaz: "#efe9df" };
export const PET_UNLOCK = 4;
export function petSVG(pet, { sleeping = false, scale = 4 } = {}) {
  const P = PETS[pet.type] || PETS.kedi, body = PET_COLORS[pet.color] || PET_COLORS.turuncu;
  const dark = pet.color === "siyah" ? "#1a1c20" : "#2a2420";
  return pixSVG(sleeping ? P.sleep : P.awake, { D: dark, B: body, E: "#1a1c20", P: "#e98a9a", W: pet.color === "beyaz" ? "#ffffff" : "#f4ead8" }, scale, "px pet");
}

/* ---------- oda eşyaları ---------- */
const POSTER = [
  "FFFFFFFFF",
  "FAAAAAAAF",
  "FAAKKKAAF",
  "FAKAAAAAF",
  "FAKAAAAAF",
  "FAAKKKAAF",
  "FAAAKAAAF",
  "FAAAAAAAF",
  "FAWWWWWAF",
  "FAAAAAAAF",
  "FFFFFFFFF",
];
const RUG = ["..RRRRRRRRRRRRRR..", ".RAAAAAAAAAAAAAAR.", "RARRRRRRRRRRRRRRAR", ".RAAAAAAAAAAAAAAR.", "..RRRRRRRRRRRRRR.."];
const SHELF = ["WWWWWWWWWWWWWWWWW", ".K.............K."];
const MIC = ["..GG.", ".GMMG", ".GMMG", "..GG.", "..K..", "..K..", "..K..", "..K..", "..K..", "..K..", ".KKK.", "K.K.K"];
const SPEAKER = ["KKKKKK", "KGGGGK", "KGKKGK", "KGGGGK", "KKKKKK", "KGGGGK", "KGKKGK", "KGKKGK", "KGGGGK", "KKKKKK"];
const BOOKS = [".A.....", ".AB.C..", ".AB.CD.", ".ABBCD.", "AABBCDD"];
const TROPHY = ["YYYYY", "YYYYY", ".YYY.", "..Y..", ".YYY."];
const DUMBBELL = ["G....G", "GGMMGG", "G....G"];
const HELMET = ["..KKK..", ".KAAAK.", "KAAGGGK", "KAAAAAK", ".KKKKK."];
const MEDAL = ["A...A", ".A.A.", "..Y..", ".YYY.", "..Y.."];

// slot: wall | shelf | floorL | rug ; req(S, lvl) => true ise açık
export const ITEMS = [
  { id: "poster", name: "Çiğdem posteri", slot: "wall", grid: POSTER, scale: 4, req: (S, l) => l >= 2, need: "Level 2" },
  { id: "rug", name: "Halı", slot: "rug", grid: RUG, scale: 6, req: (S, l) => l >= 6, need: "Level 6" },
  { id: "shelf", name: "Duvar rafı", slot: "shelfbase", grid: SHELF, scale: 4, req: (S, l) => l >= 7, need: "Level 7" },
  { id: "books", name: "Kitaplar", slot: "shelf", grid: BOOKS, scale: 3, req: (S, l) => l >= 7, need: "Level 7" },
  { id: "mic", name: "Mikrofon standı", slot: "floorL", grid: MIC, scale: 3, req: (S, l) => l >= 8, need: "Level 8" },
  { id: "speaker", name: "Hoparlör", slot: "floorL", grid: SPEAKER, scale: 3, req: (S, l) => l >= 10, need: "Level 10" },
  { id: "dumbbell", name: "Dambıl", slot: "shelf", grid: DUMBBELL, scale: 3, req: (S) => (S.stats.workouts || 0) >= 10, need: "10 antrenman" },
  { id: "helmet", name: "Kask", slot: "shelf", grid: HELMET, scale: 3, req: (S) => (S.garage?.vehicles || []).length > 0, need: "Garaja motor ekle" },
  { id: "medal", name: "Madalya", slot: "shelf", grid: MEDAL, scale: 3, req: (S) => (S.stats.perfectDays || 0) >= 10, need: "10 kusursuz gün" },
  { id: "trophy", name: "Kupa", slot: "shelf", grid: TROPHY, scale: 3, req: (S) => (S.stats.bestStreak || 0) >= 30, need: "30 günlük seri" },
];
export function itemSVG(it, P) {
  return pixSVG(it.grid, { F: P.frame, A: P.acc, K: "#2b2b30", W: P.frame, R: P.frame, G: "#8b929c", M: "#55595f", Y: "#e8b84a", B: P.ok, C: P.info || "#6cb6ff", D: P.muted }, it.scale);
}
export const unlockedItems = (S, lvl) => ITEMS.filter((it) => it.req(S, lvl));

/* ---------- ruh hâli ---------- */
// dayStat(k) => {s, d}; streak sayısı; bugün sevildi mi
export function petMood(pet, { days, streak, pettedToday }) {
  const act = days.filter((d) => d.s > 0);
  const base = act.length ? (act.reduce((a, d) => a + d.d / d.s, 0) / act.length) * 70 : 40;
  return Math.max(5, Math.min(100, Math.round(base + Math.min(20, streak * 2) + (pettedToday ? 10 : 0))));
}
export const moodText = (m) => (m >= 80 ? "Çok mutlu" : m >= 55 ? "Keyifli" : m >= 30 ? "Seni özledi" : "Biraz üzgün");
export const MOOD_LINES = {
  high: ["Bugün harikasın, kuyruğu durmuyor.", "Seninle gurur duyuyor.", "Enerjin ona da geçmiş."],
  mid: ["Yanında olmaktan memnun.", "Bir görev daha, sonra oyun?", "Seni izliyor, devam et."],
  low: ["Biraz ilgi bekliyor.", "Bir görevle başla, o da sevinsin.", "Dün sessizdi, bugün telafi edelim."],
};
