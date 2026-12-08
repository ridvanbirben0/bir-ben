// Bir Ben · Cüzdan: gelir, zorunlu gider, borç, harcama, ihtiyaç/istek listesi
export const EXP_CATS = {
  yemek: "🍔 Yemek", market: "🛒 Market", ulasim: "🚌 Ulaşım", yakit: "⛽ Yakıt", sigara: "🚬 Sigara/alkol",
  eglence: "🎉 Eğlence", giyim: "👕 Giyim", okul: "📚 Okul", muzik: "🎵 Müzik/ekipman", diger: "📦 Diğer",
};
export const INC_CATS = { harclik: "Harçlık", burs: "Burs / KYK", is: "İş / maaş", satis: "Satış", diger: "Diğer" };
export const COOL_DAYS = 30; // istek listesi için bekleme kuralı

export const freshWallet = () => ({ income: [], fixed: [], debts: [], tx: [], wishes: [], paid: {}, logXp: {} });

const pad = (n) => String(n).padStart(2, "0");
export const monthKey = (k) => k.slice(0, 7);
export const tl = (n) => `${Math.round(+n || 0).toLocaleString("tr-TR")} ₺`;
// "1.250,50" · "1250,5" · "12.5" · "1.250" hepsini doğru oku
export const num = (v) => {
  let t = String(v ?? "").trim().replace(/\s|₺/g, "");
  if (t.includes(",")) t = t.replace(/\./g, "").replace(",", ".");
  else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, "");
  const x = parseFloat(t);
  return isFinite(x) ? x : 0;
};
const daysInMonth = (k) => { const [y, m] = k.split("-").map(Number); return new Date(y, m, 0).getDate(); };

// Ayın tablosu
export function monthSummary(w, k) {
  const mk = monthKey(k);
  const inTx = w.tx.filter((t) => monthKey(t.date) === mk);
  const regIncome = w.income.reduce((a, i) => a + (+i.amount || 0), 0);
  const extraIncome = inTx.filter((t) => t.kind === "gelir").reduce((a, t) => a + t.amount, 0);
  const fixedTotal = w.fixed.reduce((a, f) => a + (+f.amount || 0), 0);
  const fixedPaid = w.fixed.filter((f) => w.paid[mk]?.[f.id]).reduce((a, f) => a + (+f.amount || 0), 0);
  const debtMonthly = w.debts.filter((d) => d.paid < d.total).reduce((a, d) => a + Math.min(+d.monthly || 0, d.total - d.paid), 0);
  const spent = inTx.filter((t) => t.kind === "gider").reduce((a, t) => a + t.amount, 0);
  const debtPaid = inTx.filter((t) => t.kind === "borc").reduce((a, t) => a + t.amount, 0);
  const free = regIncome + extraIncome - fixedTotal - debtMonthly; // değişken harcamalar için kalan bütçe
  const left = free - spent;
  const dim = daysInMonth(k), day = +k.slice(8, 10), daysLeft = dim - day + 1;
  const byCat = {};
  for (const t of inTx.filter((t) => t.kind === "gider")) byCat[t.cat] = (byCat[t.cat] || 0) + t.amount;
  return { regIncome, extraIncome, income: regIncome + extraIncome, fixedTotal, fixedPaid, debtMonthly, debtPaid, spent, free, left, daysLeft, perDay: daysLeft > 0 ? left / daysLeft : 0, byCat };
}
// Bu ay ödenmemiş zorunlu giderler, yaklaşanlar önce
export function billsDue(w, k, within = 3) {
  const mk = monthKey(k), d = +k.slice(8, 10);
  return w.fixed.filter((f) => f.day && !w.paid[mk]?.[f.id]).map((f) => ({ ...f, left: f.day - d })).filter((f) => f.left <= within).sort((a, b) => a.left - b.left);
}
export const debtLeft = (d) => Math.max(0, d.total - d.paid);
export const totalDebt = (w) => w.debts.reduce((a, d) => a + debtLeft(d), 0);
export function coolLeft(item, k) {
  if (item.kind !== "istek" || !item.added) return 0;
  const [a, b] = [item.added, k].map((x) => { const [y, m, d] = x.split("-").map(Number); return Date.UTC(y, m - 1, d); });
  return Math.max(0, COOL_DAYS - Math.round((b - a) / 864e5));
}
export const lastNDays = (w, k, n) => {
  const out = [];
  const [y, m, d] = k.split("-").map(Number);
  for (let i = n - 1; i >= 0; i--) { const dt = new Date(y, m - 1, d - i); const kk = `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`; out.push({ k: kk, v: w.tx.filter((t) => t.date === kk && t.kind === "gider").reduce((a, t) => a + t.amount, 0) }); }
  return out;
};
