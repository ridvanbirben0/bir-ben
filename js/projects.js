// Bir Ben · Projeler: müzik, yazılım, topluluk, genel şablonlar
export const PTYPES = {
  muzik: { label: "Müzik / EP", icon: "🎵", item: "Parça", items: "Parçalar", stages: ["Fikir", "Beat", "Yazım", "Kayıt", "Mix", "Master", "Bitti"] },
  yazilim: { label: "Yazılım", icon: "💻", item: "Özellik", items: "Özellikler", stages: ["Fikir", "Yapılacak", "Yapılıyor", "Test", "Bitti"] },
  topluluk: { label: "Topluluk / Kulüp", icon: "🤝", item: "Görev", items: "Görevler", stages: ["Yapılacak", "Yapılıyor", "Bitti"] },
  basvuru: { label: "Başvurular (staj, burs)", icon: "📨", item: "Başvuru", items: "Başvurular", stages: ["Araştır", "Belgeler", "Gönderildi", "Görüşme", "Sonuç"] },
  produksiyon: { label: "Prodüksiyon / Tiyatro", icon: "🎭", item: "Sahne / iş", items: "Sahneler ve işler", stages: ["Planlandı", "Provada", "Oturdu", "Hazır"] },
  sponsor: { label: "Sponsorluk", icon: "🤝", item: "Firma", items: "Firmalar", stages: ["Listede", "İlk temas", "Görüşme", "Teklif", "Anlaştık"] },
    genel: { label: "Genel", icon: "📌", item: "Adım", items: "Adımlar", stages: ["Yapılacak", "Yapılıyor", "Bitti"] },
};
export const PICONS = ["📨", "🎭", "🎵", "🎤", "💻", "📱", "🏪", "📝", "🤝", "🎨", "📷", "🎬", "🔧", "🤖", "📚", "🌱", "🚀", "📌"];
export const PSTATUS = { aktif: "Aktif", beklemede: "Beklemede", bitti: "Tamamlandı" };

export const freshProjects = () => ({ list: [], wishes: [], presetDone: false });

const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
export const newItem = (title, stage = 0, extra = {}) => ({ id: uid(), title, stage, note: "", due: "", ...extra });

export function newProject(d) {
  return { id: uid(), name: d.name, icon: d.icon || PTYPES[d.type].icon, type: d.type, status: "aktif", goal: d.goal || "", deadline: d.deadline || "", weeklyMin: +d.weeklyMin || 0, items: [], log: [], createdAt: Date.now() };
}

export const lastStage = (p) => PTYPES[p.type].stages.length - 1;
export const isDone = (p, it) => it.stage >= lastStage(p);
// İlerleme: her parçanın aşama oranının ortalaması
export function progress(p) {
  if (!p.items.length) return 0;
  const L = lastStage(p);
  return Math.round((p.items.reduce((a, it) => a + Math.min(it.stage, L) / L, 0) / p.items.length) * 100);
}
export function stageCounts(p) {
  const c = PTYPES[p.type].stages.map(() => 0);
  for (const it of p.items) c[Math.min(it.stage, c.length - 1)]++;
  return c;
}
const pad = (n) => String(n).padStart(2, "0");
const keyOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export function weekStart(k) { const [y, m, d] = k.split("-").map(Number); const dt = new Date(y, m - 1, d); dt.setDate(dt.getDate() - ((dt.getDay() + 6) % 7)); return keyOf(dt); }
export const weekMin = (p, k) => { const s = weekStart(k); return p.log.filter((l) => l.date >= s && l.date <= k).reduce((a, l) => a + l.min, 0); };
export const totalMin = (p) => p.log.reduce((a, l) => a + l.min, 0);
export const daysSinceWork = (p, k) => { const last = p.log.map((l) => l.date).sort().pop(); if (!last) return null; const [a, b] = [last, k].map((x) => { const [y, m, d] = x.split("-").map(Number); return Date.UTC(y, m - 1, d); }); return Math.round((b - a) / 864e5); };
export const workXp = (min) => Math.min(60, Math.round(min * 0.5));
export const hText = (min) => (min >= 60 ? `${Math.floor(min / 60)} sa${min % 60 ? " " + (min % 60) + " dk" : ""}` : `${min} dk`);

// Rıdvan için hazır başlangıç (adlarını sonra değiştirir)
export function presetRidvan() {
  const ep = newProject({ name: "Çiğdem EP", type: "muzik", icon: "🎤", weeklyMin: 240, goal: "EP'yi bitirip yayınlamak" });
  ep.items = [newItem("Parça 1", 6), newItem("Parça 2", 6), newItem("Parça 3", 3), newItem("Parça 4", 1), newItem("Parça 5 (kararsız)", 0)];
  const kobi = newProject({ name: "KOBİ", type: "yazilim", icon: "🏪", weeklyMin: 120 });
  const sinav = newProject({ name: "Sınav takip uygulaması", type: "yazilim", icon: "📝", weeklyMin: 120 });
  return [ep, kobi, sinav];
}
