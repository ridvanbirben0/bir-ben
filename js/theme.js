// Tema motoru: gün doğumundan batımına "Kâğıt Defter" (açık), geri kalanında "Gece Konsolu" (koyu).

export const PAL = {
  dark: {
    bg: "#101319", surf: "#1a1f2b", surf2: "#151a24", line: "#2c3344", ink: "#ece8dc", muted: "#a3aaba",
    acc: "#ffb547", accInk: "#101319", ok: "#7bd88f", warn: "#ff7a66", info: "#6cb6ff", gold: "#ffd166",
    wall: "#202637", floor: "#2c3344", win: "#1d2740", sky: "#27334f", star: "#ffe7a3", frame: "#3a4256",
  },
  light: {
    bg: "#efe6d2", surf: "#fbf6ea", surf2: "#f5eddc", line: "#d3c4a4", ink: "#2a2420", muted: "#62584c",
    acc: "#c2462a", accInk: "#fbf6ea", ok: "#4c7a32", warn: "#b23d22", info: "#3b6a9c", gold: "#a8700c",
    wall: "#e6d9bd", floor: "#c9b48a", win: "#a9cbe0", sky: "#cfe4f0", star: "#f6c453", frame: "#b9a580",
  },
};

export const DEFAULT_PLACE = { lat: 38.4237, lon: 27.1428, place: "İzmir" };

// NOAA / "sunrise equation" yaklaşımı (birkaç dakika hassasiyet yeter)
export function sunTimes(date, lat, lon) {
  const rad = Math.PI / 180;
  const noon = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12);
  const jd = noon.getTime() / 864e5 + 2440587.5;
  const n = Math.round(jd - 2451545.0 + 0.0008);
  const Jstar = n - lon / 360;
  const M = (357.5291 + 0.98560028 * Jstar) % 360;
  const C = 1.9148 * Math.sin(M * rad) + 0.02 * Math.sin(2 * M * rad) + 0.0003 * Math.sin(3 * M * rad);
  const L = (M + C + 180 + 102.9372) % 360;
  const Jt = 2451545.0 + Jstar + 0.0053 * Math.sin(M * rad) - 0.0069 * Math.sin(2 * L * rad);
  const sinD = Math.sin(L * rad) * Math.sin(23.4397 * rad);
  const cosD = Math.cos(Math.asin(sinD));
  const cosW = (Math.sin(-0.833 * rad) - Math.sin(lat * rad) * sinD) / (Math.cos(lat * rad) * cosD);
  if (cosW > 1) return { rise: null, set: null, polar: "night" };
  if (cosW < -1) return { rise: null, set: null, polar: "day" };
  const w = Math.acos(cosW) / rad;
  const toDate = (j) => new Date((j - 2440587.5) * 864e5);
  return { rise: toDate(Jt - w / 360), set: toDate(Jt + w / 360) };
}

export function isDaytime(now, lat, lon) {
  const t = sunTimes(now, lat, lon);
  if (t.polar) return t.polar === "day";
  return now >= t.rise && now < t.set;
}

export function greeting(now = new Date()) {
  const h = now.getHours();
  if (h >= 5 && h < 12) return "Günaydın";
  if (h >= 12 && h < 17) return "Tünaydın";
  if (h >= 17 && h < 22) return "İyi akşamlar";
  return "İyi geceler";
}

export function resolveTheme(prefs, now = new Date()) {
  if (prefs?.theme === "light" || prefs?.theme === "dark") return prefs.theme;
  const lat = prefs?.lat ?? DEFAULT_PLACE.lat, lon = prefs?.lon ?? DEFAULT_PLACE.lon;
  return isDaytime(now, lat, lon) ? "light" : "dark";
}

let current = null;
export function applyTheme(prefs) {
  const t = resolveTheme(prefs);
  if (t === current) return false;
  current = t;
  document.documentElement.dataset.theme = t;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", PAL[t].bg);
  return true;
}
export const currentTheme = () => current || "dark";
export const pal = () => PAL[currentTheme()];
const fmtHM = (d) => d ? `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}` : "—";
export function sunText(prefs, now = new Date()) {
  const t = sunTimes(now, prefs?.lat ?? DEFAULT_PLACE.lat, prefs?.lon ?? DEFAULT_PLACE.lon);
  return { rise: fmtHM(t.rise), set: fmtHM(t.set) };
}
