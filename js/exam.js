// Bir Ben · Final modu: konu dağıtımı + aralıklı tekrar, not hesabı, AGNO
// Tekrar aralıkları Leitner/FSRS fikrinden sadeleştirildi: öğrendikten 1, 3 ve 7 gün sonra.
const parse = (k) => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d); };
const key = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const addK = (k, n) => { const d = parse(k); d.setDate(d.getDate() + n); return key(d); };
export const daysBetween = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
export const GAPS = [1, 3, 7];
export const LEARN_MIN = 45, REVIEW_MIN = 15, GENERAL_MIN = 90;

// e: { date, prep, topics:[{id,n,learned,rev:[]}] }
export function studyPlan(e, today) {
  const topics = (e.topics || []).filter((t) => !t.skip);
  const end = addK(e.date, -1);
  const start = e.prep ? [today, addK(e.date, -(+e.prep))].sort()[1] : today;
  const n = daysBetween(start, end) + 1;
  if (n <= 0 || !topics.length) return [];
  const days = Array.from({ length: n }, (_, i) => ({ k: addK(start, i), learn: [], review: [], general: false }));
  const at = (k) => days.find((d) => d.k === k);
  const reserve = n >= 4 ? 1 : 0;
  const L = Math.max(1, n - reserve);
  // 1) öğrenilmiş konuların bekleyen tekrarları (geciken tekrar bugüne gelir)
  for (const t of topics.filter((t) => t.learned)) {
    for (const g of GAPS) {
      let due = addK(t.learned, g);
      if (due >= e.date) continue;
      if ((t.rev || []).length >= GAPS.indexOf(g) + 1) continue;
      if (due < days[0].k) due = days[0].k;
      const d = at(due);
      if (d && !d.review.includes(t)) d.review.push(t);
      break; // bir seferde sadece sıradaki tekrar planlanır
    }
  }
  // 2) öğrenilmemiş konuları eşit dağıt, ardından planlı tekrarlarını ekle
  const U = topics.filter((t) => !t.learned);
  U.forEach((t, i) => {
    const di = Math.floor((i * L) / U.length);
    days[di].learn.push(t);
    for (const g of GAPS) { const d = days[di + g]; if (d && !(reserve && di + g === n - 1)) { if (!d.review.includes(t)) d.review.push(t); break; } }
  });
  if (reserve) days[n - 1].general = true;
  return days;
}
export const dayMinutes = (d) => (d ? d.learn.length * LEARN_MIN + d.review.length * REVIEW_MIN + (d.general ? GENERAL_MIN : 0) : 0);
export function pace(e, today) {
  const topics = (e.topics || []).filter((t) => !t.skip);
  const left = topics.filter((t) => !t.learned).length;
  const plan = studyPlan(e, today);
  const learnDays = plan.filter((d) => !d.general).length || 1;
  const perDay = left ? Math.ceil(left / learnDays) : 0;
  return { total: topics.length, learned: topics.length - left, left, perDay, days: plan.length, heavy: perDay > 3 };
}

// Not hesabı: comps [{n,w,s}] — s boş olan bileşen(ler) bilinmeyen. Birden fazla boşsa hepsinden aynı not varsayılır.
export function needed({ comps = [], pass = 50, finMin = 0 }) {
  const wSum = comps.reduce((a, c) => a + (+c.w || 0), 0);
  const known = comps.filter((c) => c.s !== "" && c.s != null);
  const unk = comps.filter((c) => c.s === "" || c.s == null);
  const got = known.reduce((a, c) => a + ((+c.w || 0) * (+c.s || 0)) / 100, 0);
  const wUnk = unk.reduce((a, c) => a + (+c.w || 0), 0);
  if (!unk.length) return { done: true, avg: Math.round((got / (wSum || 100)) * 1000) / 10, wSum };
  const raw = ((pass - got) / wUnk) * 100;
  const need = Math.max(Math.ceil(raw), +finMin || 0, 0);
  return { done: false, need, impossible: need > 100, wSum, names: unk.map((c) => c.n), got: Math.round(got * 10) / 10 };
}

export const LETTERS = [["AA", 4], ["BA", 3.5], ["BB", 3], ["CB", 2.5], ["CC", 2], ["DC", 1.5], ["DD", 1], ["FD", 0.5], ["FF", 0]];
const LV = Object.fromEntries(LETTERS);
// list [{credit, letter}], prev {gpa, credits}
export function gpa(list, prev = {}) {
  const rows = list.filter((x) => +x.credit > 0 && x.letter in LV);
  const cr = rows.reduce((a, x) => a + +x.credit, 0);
  const pts = rows.reduce((a, x) => a + +x.credit * LV[x.letter], 0);
  const term = cr ? pts / cr : null;
  const pc = +prev.credits || 0, pg = +prev.gpa || 0;
  const all = cr + pc ? (pts + pc * pg) / (cr + pc) : null;
  const r2 = (v) => (v == null ? null : Math.round(v * 100) / 100);
  return { term: r2(term), cum: r2(all), credits: cr, totalCredits: cr + pc };
}
