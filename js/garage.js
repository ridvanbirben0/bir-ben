// Bir Ben · Garaj: araç km'si, km/tarih bazlı bakım, belgeler, yakıt
// Aralıklar genel ortalamadır; kullanıcı kılavuzuna göre düzenlenebilir.
export const MOTO_ITEMS = [
  ["Zincir yağlama", 500, 14], ["Zincir gerginliği", 1000, 30], ["Lastik basıncı", 0, 14], ["Motor yağı", 3000, 180],
  ["Yağ filtresi", 6000, 365], ["Hava filtresi", 12000, 365], ["Buji", 12000, 730], ["Fren hidroliği", 0, 730], ["Fren balataları (kontrol)", 5000, 180],
];
export const DOC_PRESETS = ["Zorunlu trafik sigortası", "Kasko", "Muayene", "MTV (Ocak)", "MTV (Temmuz)", "Ehliyet"];
export const VTYPES = { motor: "🏍️ Motosiklet", araba: "🚗 Araba", bisiklet: "🚲 Bisiklet", diger: "🛞 Diğer" };

const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
export const freshGarage = () => ({ vehicles: [] });
export function newVehicle(d, today) {
  const items = d.type === "motor" ? MOTO_ITEMS.map(([name, everyKm, everyDays]) => ({ id: uid(), name, everyKm, everyDays, lastKm: +d.km || 0, lastDate: today })) : [];
  return { id: uid(), name: d.name, type: d.type, km: +d.km || 0, kmDate: today, items, docs: [], fuel: [], log: [] };
}
export const newItem = (name, everyKm, everyDays, km, today) => ({ id: uid(), name, everyKm: +everyKm || 0, everyDays: +everyDays || 0, lastKm: km, lastDate: today });
export const newDoc = (name, due) => ({ id: uid(), name, due });

const days = (a, b) => { const [x, y] = [a, b].map((s) => { const [Y, M, D] = s.split("-").map(Number); return Date.UTC(Y, M - 1, D); }); return Math.round((y - x) / 864e5); };
// 0 = yeni yapıldı, 1 = vakti geldi, >1 gecikti
export function itemState(v, it, today) {
  const rk = it.everyKm ? (v.km - it.lastKm) / it.everyKm : 0;
  const rd = it.everyDays ? days(it.lastDate, today) / it.everyDays : 0;
  const r = Math.max(rk, rd);
  const kmLeft = it.everyKm ? it.everyKm - (v.km - it.lastKm) : null;
  const dLeft = it.everyDays ? it.everyDays - days(it.lastDate, today) : null;
  return { r, status: r >= 1 ? "late" : r >= 0.85 ? "soon" : "ok", kmLeft, dLeft };
}
export function docState(d, today) { const left = days(today, d.due); return { left, status: left < 0 ? "late" : left <= 30 ? "soon" : "ok" }; }
export function alerts(g, today) {
  const out = [];
  for (const v of g?.vehicles || []) {
    for (const it of v.items) { const s = itemState(v, it, today); if (s.status === "late") out.push({ v, kind: "item", name: it.name, s }); }
    for (const d of v.docs) { const s = docState(d, today); if (s.left <= 15) out.push({ v, kind: "doc", name: d.name, s }); }
  }
  return out;
}
// Son iki depo dolumu arası tüketim (l/100 km) — tam depo varsayımı
export function consumption(v) {
  const f = [...v.fuel].filter((x) => x.km && x.liters).sort((a, b) => a.km - b.km);
  if (f.length < 2) return null;
  const a = f[f.length - 2], b = f[f.length - 1];
  const dist = b.km - a.km;
  return dist > 0 ? (b.liters / dist) * 100 : null;
}
export const fmtKm = (n) => `${Math.round(n).toLocaleString("tr-TR")} km`;
