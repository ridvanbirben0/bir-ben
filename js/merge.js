// Bir Ben · İki cihazda aynı anda değişen durumları birleştirir.
// a: daha yeni taraf, b: eski taraf. Haritalar (gün → kayıt) birleşir, id'li listeler id'ye göre birleşir,
// çakışan tek değerlerde yeni taraf kazanır. Silinmiş işaretleri (deletedAt) korunur.
const isObj = (x) => x && typeof x === "object" && !Array.isArray(x);
const idList = (x) => Array.isArray(x) && x.length > 0 && x.every((e) => isObj(e) && e.id != null);
export function mergeStates(a, b) {
  if (isObj(a) && isObj(b)) {
    const out = { ...b, ...a };
    for (const k of Object.keys(a)) if (k in b) out[k] = mergeStates(a[k], b[k]);
    if ("deletedAt" in out) out.deletedAt = a.deletedAt || b.deletedAt || null;
    return out;
  }
  if ((idList(a) || (Array.isArray(a) && !a.length)) && idList(b)) {
    const bm = new Map(b.map((x) => [x.id, x]));
    const out = a.map((x) => (bm.has(x.id) ? mergeStates(x, bm.get(x.id)) : x));
    const seen = new Set(a.map((x) => x.id));
    for (const x of b) if (!seen.has(x.id)) out.push(x);
    return out;
  }
  return a === undefined ? b : a;
}
