// Okul modülü: dersler, saat dilimleri, sınavlar, devam takibi, dönem.

export const EXAM_KINDS = { vize: "Vize", final: "Final", but: "Bütünleme", quiz: "Quiz", proje: "Proje teslimi" };
export const COURSE_COLORS = ["#6cb6ff", "#ffb547", "#7bd88f", "#ff7a66", "#b48ead", "#c9a24a", "#8fb3d9", "#f472b6"];

export const freshSchool = () => ({
  courses: [], exams: [], att: {},
  term: { start: null, end: null, holidays: [] },
});

const p2 = (n) => String(n).padStart(2, "0");
const parseK = (k) => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d); };
const keyOf = (d) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
export const addDaysK = (k, n) => { const d = parseK(k); d.setDate(d.getDate() + n); return keyOf(d); };
const wd = (k) => (parseK(k).getDay() + 6) % 7;
export const toMin = (hm) => { const [h, m] = String(hm || "0:0").split(":").map(Number); return h * 60 + m; };

export function isTermDay(sc, k) {
  const t = sc.term || {};
  if (t.start && k < t.start) return false;
  if (t.end && k > t.end) return false;
  if ((t.holidays || []).some((h) => h.date === k)) return false;
  return true;
}

// Bir günün ders oturumları (saat sırasıyla)
export function classesOn(sc, k) {
  if (!isTermDay(sc, k)) return [];
  const out = [];
  for (const c of sc.courses) for (const s of c.slots || []) if (s.d === wd(k)) out.push({ course: c, slot: s, key: `${k}|${c.id}|${s.s}` });
  return out.sort((a, b) => toMin(a.slot.s) - toMin(b.slot.s));
}

export const DEYSIS_URL = "https://deysis.deu.edu.tr";
// absBase: DEYSIS'ten girilen sayı (absBaseDate tarihine kadar); sonrası uygulamadaki işaretlerden sayılır
export function absences(sc, c) {
  let n = +c.absBase || 0;
  for (const [key, v] of Object.entries(sc.att || {})) {
    const [day, cid] = key.split("|");
    if (cid !== c.id || (c.absBaseDate && day <= c.absBaseDate)) continue;
    if (v === "gitmedim" || v === "gitmeyecegim") n++;
  }
  return n;
}
// Sonradan eklenen sınavlar (programı önceden yüklemiş olanlara da eklenir)
export const PRESET_EXTRA_EXAMS = [
  { id: "f_ese2037", courseId: "ese2037", kind: "final", date: "2027-01-04", time: "11:00", room: "Maden Mühendisliği MDN 1", prep: 14 },
  { id: "b_ese2037", courseId: "ese2037", kind: "but", date: "2027-01-18", time: "11:00", room: "Maden Mühendisliği MDN 6", prep: 0, optional: true },
];
export const sessionsPerWeek = (c) => (c.slots || []).length;
export const defaultAbsLimit = (c) => Math.floor(0.3 * 14 * Math.max(1, sessionsPerWeek(c)));

export function upcomingExams(sc, k, { withOptional = false } = {}) {
  return (sc.exams || []).filter((e) => e.date >= k && (withOptional || !e.optional)).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
}
export const examTitle = (sc, e) => {
  const c = sc.courses.find((x) => x.id === e.courseId);
  return `${EXAM_KINDS[e.kind] || "Sınav"}: ${c ? c.name : e.title || "Sınav"}`;
};

// Senin programın (DEÜ EEE, 2026-2027 Güz) — fotoğraf + düzeltmeler + final programı
export const PRESET_DEU_RIDVAN = {
  term: { start: "2026-09-14", end: "2026-12-31", holidays: [{ date: "2027-01-01", label: "Yılbaşı" }] },
  courses: [
    { id: "ese2037", code: "ESE 2037", name: "Engineering Economics", color: "#c9a24a", attend: true, absBase: 0,
      slots: [{ d: 0, s: "10:20", e: "12:00", room: "B Blok K1-2" }] },
    { id: "eed2008", code: "EED 2008", name: "Electromagnetic Theory", color: "#6cb6ff", attend: true, absBase: 0,
      slots: [{ d: 0, s: "13:00", e: "14:40", room: "F1 Blok Z-3" }, { d: 0, s: "16:10", e: "17:30", room: "" }] },
    { id: "mme1115", code: "MME 1115", name: "Materials for EEE", color: "#7bd88f", attend: true, absBase: 0,
      slots: [{ d: 3, s: "13:00", e: "15:35", room: "B1 Blok K1-2" }] },
    { id: "tdl1001", code: "TDL 1001", name: "Türk Dili I", color: "#b48ead", attend: false, absBase: 0, note: "Online, devamdan muaf",
      slots: [{ d: 2, s: "13:00", e: "14:40", room: "Online" }] },
  ],
  exams: [
    { id: "f_eed2008", courseId: "eed2008", kind: "final", date: "2027-01-08", time: "09:00", room: "Zemin Kat Amfi + Derslik B + Derslik A", prep: 14 },
    { id: "f_tdl1001", courseId: "tdl1001", kind: "final", date: "2027-01-05", time: "15:00", room: "Zemin Kat Amfi + 1. Kat Amfi + Derslik B", prep: 7 },
    { id: "f_mme1115", courseId: "mme1115", kind: "final", date: "2027-01-14", time: "13:00", room: "Derslik B + Zemin Kat Amfi", prep: 14 },
    { id: "b_tdl1001", courseId: "tdl1001", kind: "but", date: "2027-01-18", time: "13:00", room: "Zemin Amfi + Derslik B", prep: 0, optional: true },
    { id: "b_eed2008", courseId: "eed2008", kind: "but", date: "2027-01-19", time: "09:00", room: "Zemin Amfi + Derslik A", prep: 0, optional: true },
    { id: "b_mme1115", courseId: "mme1115", kind: "but", date: "2027-01-22", time: "09:00", room: "Derslik B", prep: 0, optional: true },
  ],
  deysis: true,
};
