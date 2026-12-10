// Bir Ben · Namaz vakitleri (internetsiz hesap). Yöntem: Diyanet (Türkiye) —
// imsak 18°, yatsı 17°, ikindi Şafii (gölge 1), temkin: güneş −7, öğle +5, ikindi +4, akşam +7 dk
// Parametreler adhan-js (MIT) "Turkey" yöntemiyle aynıdır.
const rad = (d) => (d * Math.PI) / 180, deg = (r) => (r * 180) / Math.PI;
const fix = (a, b) => { a = a - b * Math.floor(a / b); return a < 0 ? a + b : a; };
function sunPos(jd) {
  const D = jd - 2451545.0;
  const g = fix(357.529 + 0.98560028 * D, 360), q = fix(280.459 + 0.98564736 * D, 360);
  const L = fix(q + 1.915 * Math.sin(rad(g)) + 0.02 * Math.sin(rad(2 * g)), 360);
  const e = 23.439 - 0.00000036 * D;
  const RA = deg(Math.atan2(Math.cos(rad(e)) * Math.sin(rad(L)), Math.cos(rad(L)))) / 15;
  const eqt = q / 15 - fix(RA, 24);
  const decl = deg(Math.asin(Math.sin(rad(e)) * Math.sin(rad(L))));
  return { decl, eqt: eqt > 12 ? eqt - 24 : eqt < -12 ? eqt + 24 : eqt };
}
const julian = (y, m, d) => { if (m <= 2) { y -= 1; m += 12; } const A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4); return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5; };

export const PRAYERS = [["imsak", "İmsak"], ["gunes", "Güneş"], ["ogle", "Öğle"], ["ikindi", "İkindi"], ["aksam", "Akşam"], ["yatsi", "Yatsı"]];
export const PRAYABLE = ["imsak", "ogle", "ikindi", "aksam", "yatsi"]; // imsak = sabah namazı vakti başlangıcı
export const PRAYER_NAME = { imsak: "Sabah", ogle: "Öğle", ikindi: "İkindi", aksam: "Akşam", yatsi: "Yatsı" };

// k: "YYYY-MM-DD", lat/lon: derece. Dönen değerler yerel saatle "HH:MM" ve dakika
export function prayerTimes(k, lat, lon, tzOverride) {
  const [y, m, d] = k.split("-").map(Number);
  const tz = tzOverride ?? -new Date(y, m - 1, d, 12).getTimezoneOffset() / 60;
  const jd = julian(y, m, d) - lon / (15 * 24);
  const noonOf = (t) => { const s = sunPos(jd + t / 24); return fix(12 - s.eqt, 24); };
  const angleTime = (angle, t, ccw) => {
    const s = sunPos(jd + t / 24), n = noonOf(t);
    const c = (-Math.sin(rad(angle)) - Math.sin(rad(s.decl)) * Math.sin(rad(lat))) / (Math.cos(rad(s.decl)) * Math.cos(rad(lat)));
    if (c > 1 || c < -1) return NaN;
    const T = deg(Math.acos(c)) / 15;
    return n + (ccw ? -T : T);
  };
  const asrTime = (factor, t) => {
    const s = sunPos(jd + t / 24);
    const a = -deg(Math.atan(1 / (factor + Math.tan(rad(Math.abs(lat - s.decl))))));
    return angleTime(a, t, false);
  };
  // iki geçişli yaklaşım (önce kaba saat, sonra o saatteki güneş konumu)
  let t = { imsak: 5, gunes: 6, ogle: 12, ikindi: 13, aksam: 18, yatsi: 18 };
  for (let i = 0; i < 2; i++) {
    t = {
      imsak: angleTime(18, t.imsak, true), gunes: angleTime(0.833, t.gunes, true), ogle: noonOf(t.ogle),
      ikindi: asrTime(1, t.ikindi), aksam: angleTime(0.833, t.aksam, false), yatsi: angleTime(17, t.yatsi, false),
    };
  }
  const adj = { imsak: 0, gunes: -7, ogle: 5, ikindi: 4, aksam: 7, yatsi: 0 };
  const out = {};
  for (const [key] of PRAYERS) {
    const h = t[key] + tz - lon / 15 + adj[key] / 60;
    const min = Math.round(fix(h, 24) * 60) % 1440;
    out[key] = { min, hm: `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}` };
  }
  return out;
}
// Şimdiki / sıradaki vakit
export function nextPrayer(times, nowMin) {
  for (const [key, label] of PRAYERS) if (times[key].min > nowMin) return { key, label, min: times[key].min, left: times[key].min - nowMin };
  return { key: "imsak", label: "İmsak", min: times.imsak.min + 1440, left: times.imsak.min + 1440 - nowMin, tomorrow: true };
}
export function currentPrayer(times, nowMin) {
  let cur = null;
  for (const [key] of PRAYERS) if (times[key].min <= nowMin) cur = key;
  return cur || "yatsi";
}
export function hijri(date = new Date()) {
  try {
    const f = new Intl.DateTimeFormat("tr-TR-u-ca-islamic-umalqura", { day: "numeric", month: "long", year: "numeric" });
    const parts = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { month: "numeric" }).format(date);
    return { text: f.format(date).replace(/\s*AH$|\s*Hicri$|^Hicri\s*/gi, "").replace(/^0/, ""), month: +parts.replace(/\D/g, "") };
  } catch { return null; }
}
