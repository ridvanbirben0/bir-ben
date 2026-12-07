// Karakter Oluşturma testi: sorular, puanlama ve kişisel öneriler.

// Kullanıcı yazısını büyük harfle başlat (Türkçe: i → İ, ı → I)
export const cap = (v) => {
  const t = String(v ?? "").trim();
  return t ? t[0].toLocaleUpperCase("tr-TR") + t.slice(1) : t;
};

export const STATS = {
  zihin: { label: "Zihin", short: "ZİH", color: "#6cb6ff", desc: "Ders, öğrenme" },
  beden: { label: "Beden", short: "BED", color: "#7bd88f", desc: "Spor, uyku, sağlık" },
  odak: { label: "Odak", short: "ODK", color: "#ffb547", desc: "Derin çalışma, telefon" },
  zanaat: { label: "Zanaat", short: "ZNT", color: "#b48ead", desc: "Projeler, takım, müzik" },
  ruh: { label: "Ruh", short: "RUH", color: "#ff7a66", desc: "Hobiler, keyif, sosyal" },
  duzen: { label: "Düzen", short: "DÜZ", color: "#c9a24a", desc: "Ev, planlama, sorumluluk" },
  irade: { label: "İrade", short: "İRD", color: "#8fb3d9", desc: "Bağımlılıklardan uzaklaşma" },
};
export const CAT_STAT = { ders: "zihin", spor: "beden", saglik: "beden", kisisel: "ruh", takim: "zanaat", proje: "zanaat", ev: "duzen", diger: "duzen" };
export const statLevel = (xp) => {
  const l = 1 + Math.floor(Math.sqrt((xp || 0) / 30));
  const cur = 30 * (l - 1) ** 2, nxt = 30 * l ** 2;
  return { level: l, pct: Math.round((((xp || 0) - cur) / (nxt - cur)) * 100) };
};

export const CLASSES = {
  S: { name: "Stratejist", desc: "Planlayınca ve ilerlemeyi görünce motive olursun. Uygulama sana grafik, yüzde ve plan gösterecek." },
  W: { name: "Savaşçı", desc: "Meydan okuma seni ateşler. Uygulama sana rekor, seri ve zorlu görevler sunacak." },
  K: { name: "Kâşif", desc: "Merak ve çeşitlilik seni canlı tutar. Uygulama sana yeni şeyler ve değişen görevler önerecek." },
  M: { name: "Muhafız", desc: "Sorumluluk ve söz seni yürütür. Uygulama sana net taahhütler ve hatırlatmalar verecek." },
};

export const ACTIVITIES = [
  ["ders", "Ders çalışmak", "ders"], ["okuma", "Kitap okumak", "kisisel"], ["kosu", "Koşmak", "spor"], ["agirlik", "Ağırlık / ev sporu", "spor"],
  ["muzik", "Müzik yapmak", "proje"], ["kod", "Kod yazmak / proje", "proje"], ["temizlik", "Ev temizliği", "ev"], ["camasir", "Çamaşır / bulaşık", "ev"],
  ["yemek", "Yemek yapmak", "ev"], ["erken", "Erken kalkmak", "saglik"], ["plan", "Planlama yapmak", "diger"], ["sosyal", "Arkadaşlarla buluşmak", "kisisel"],
  ["yalniz", "Yalnız vakit geçirmek", "kisisel"], ["oyun", "Oyun oynamak", "kisisel"], ["dizi", "Dizi / film", "kisisel"], ["doga", "Doğa / yürüyüş", "saglik"],
  ["motor", "Motorla gezmek", "kisisel"], ["elisi", "El işi / boyama", "kisisel"], ["pazar", "2. el pazarı / gezmek", "kisisel"], ["takim", "Takım / topluluk işleri", "takim"],
];

export const BLOCKERS = {
  baslama: "Başlayamıyorum",
  unutma: "Unutuyorum",
  vakit: "Vaktim yok",
  enerji: "Enerjim yok",
  mukemmel: "Mükemmel olmalı diye erteliyorum",
  telefon: "Telefon dikkatimi dağıtıyor",
  motivasyon: "Motivasyonum yok",
};
export const BLOCKER_TIPS = {
  baslama: "Görevlerini '2 dakikalık başlangıç' hâline getireceğiz: sadece başla, devamı gelir.",
  unutma: "Görevlerine saat koy; bildirimler doğru anda hatırlatsın.",
  vakit: "Küçük ama her gün: 15 dakikalık bloklar büyük ama ara sıra yapılandan iyidir.",
  enerji: "Zor işleri enerjinin zirve saatine koyuyoruz; uyku hedefin de programda.",
  mukemmel: "'Yeterince iyi' de tamamlandı sayılır. Bitirmek XP getirir, mükemmellik getirmez.",
  telefon: "Günlük odak bloğu ve Instagram uyarısı birlikte çalışacak.",
  motivasyon: "Hedeflerine bağlanan görevler daha çok XP verir; nedenini her gün göreceksin.",
};

export const MOTIVE_Q = [
  { k: "m1", q: "Bir hedefe ulaştığımda beni en çok sevindiren:", a: ["İlerlememi görmek", "S"], b: ["Birini / kendimi geçmek", "W"] },
  { k: "m2", q: "Yeni bir şeye başlarken:", a: ["Önce planlarım", "S"], b: ["Hemen dalarım", "K"] },
  { k: "m3", q: "Sıkıldığımda:", a: ["Rutinime sadık kalırım", "M"], b: ["Yeni bir şey denerim", "K"] },
  { k: "m4", q: "En iyi çalıştığım an:", a: ["Biri benden bir şey beklerken", "M"], b: ["Kendime meydan okurken", "W"] },
  { k: "m5", q: "Bir işi sürdürmemi sağlayan:", a: ["Sonundaki ödül", "W"], b: ["Merak ve keyif", "K"] },
  { k: "m6", q: "Söz verdiğim bir şeyi kaçırırsam:", a: ["Rahatsız olurum, telafi ederim", "M"], b: ["Planımı gözden geçiririm", "S"] },
];

export const INJURY_REGIONS = { omuz: "Omuz", dirsek: "Dirsek", bilek: "Bilek", boyun: "Boyun", bel: "Bel / sırt", kalca: "Kalça", diz: "Diz", ayak: "Ayak bileği" };

export const CHORE_PRESETS = [
  ["camasir", "Çamaşır", "🧺", 3], ["bulasik", "Bulaşık", "🍽️", 1], ["temizlik", "Ev temizliği", "🧹", 7], ["market", "Market", "🛒", 4],
  ["cop", "Çöp", "🗑️", 2], ["carsaf", "Çarşaf değiştir", "🛏️", 14], ["bitki", "Bitki sulama", "🪴", 4], ["fatura", "Faturalar", "🧾", 30],
  ["motor", "Motor kontrol (lastik, zincir)", "🏍️", 14], ["aile", "Aileyi ara", "📞", 7],
];

export function scoreClass(ans) {
  const s = { S: 0, W: 0, K: 0, M: 0 };
  for (const m of MOTIVE_Q) {
    const v = ans[m.k];
    if (v === "a") s[m.a[1]]++;
    if (v === "b") s[m.b[1]]++;
  }
  return Object.entries(s).sort((x, y) => y[1] - x[1])[0][0];
}

export const allActivities = (ans = {}) => ACTIVITIES.concat((ans.customActs || []).map((a) => [a.id, cap(a.label), a.cat]));
export function topBlocker(ans) {
  const counts = {};
  for (let i = 1; i <= (+ans.wantN || 4); i++) {
    const r = ans[`wb${i}`];
    if (ans[`wt${i}`] && r) counts[r] = (counts[r] || 0) + 1;
  }
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  return top ? top[0] : null;
}

const PEAK_LABEL = { sabah: "sabah", oglen: "öğleden sonra", aksam: "akşam", gece: "gece" };
export const PEAK_WINDOWS = { sabah: [6, 12], oglen: [12, 17], aksam: [17, 22], gece: [22, 27] };

// Test cevaplarından profil
export function buildProfile(ans) {
  const range = (n) => Array.from({ length: n }, (_, i) => i + 1);
  const ACTS = allActivities(ans);
  const goals = range(+ans.goalN || 3).map((i) => ans[`g${i}`]?.trim() ? { id: "g" + i, title: cap(ans[`g${i}`]), stat: ans[`g${i}s`] || "zihin" } : null).filter(Boolean);
  const likes = ACTS.filter(([id]) => ans["l_" + id] === "like").map(([id]) => id);
  const hates = ACTS.filter(([id]) => ans["l_" + id] === "hate").map(([id]) => id);
  const hatedCats = [...new Set(ACTS.filter(([id]) => hates.includes(id)).map((a) => a[2]))];
  const wants = range(+ans.wantN || 4).map((i) => ans[`wt${i}`]?.trim() ? { title: cap(ans[`wt${i}`]), blocker: ans[`wb${i}`] || "baslama" } : null).filter(Boolean);
  const injuries = Object.fromEntries(Object.keys(INJURY_REGIONS).filter((r) => ans["inj_" + r]).map((r) => [r, ans["injs_" + r] || "hafif"]));
  const freedom = {
    sigara: ans.f_sigara ? { perDay: +ans.f_sigara_n || 0, mode: ans.f_sigara_mode || "kademeli", quitDate: ans.f_sigara_date || null, pack: +ans.f_sigara_pack || 0 } : null,
    alkol: ans.f_alkol ? { daysPerWeek: +ans.f_alkol_n || 0, goalDays: +ans.f_alkol_goal || 0 } : null,
    sosyal: ans.f_sosyal ? { goalMin: +ans.f_sosyal_min || 60 } : null,
    kalkan: ans.f_kalkan ? { alias: cap(ans.f_kalkan_alias) || "Kalkan" } : null,
  };
  const chores = CHORE_PRESETS.concat((ans.customChores || []).map((c) => [c.id, c.name, c.icon, c.every]))
    .filter(([id]) => ans["c_" + id]).map(([id, name, icon, def]) => ({ id, name: cap(name), icon, every: Math.max(1, +ans["ce_" + id] || def) }));
  return {
    done: true,
    cls: scoreClass(ans),
    penalty: ans.penalty === "evet",
    dream: cap(ans.dream), future: cap(ans.future),
    goals, likes, hates, hatedCats, wants,
    weakness: topBlocker(ans),
    wake: ans.wake || "08:00", bed: ans.bed || "00:00", sleepGoal: +ans.sleep || 8, peak: ans.peak || "aksam", density: ans.density || "orta",
    injuries, workoutMin: +ans.wmin || 30, runKm: +ans.runkm || 0,
    freedom, chores,
  };
}

// Profile göre öneriler: { id, kind, label, sub, data }
export function suggestions(p, existingTitles = []) {
  const out = [];
  const has = (t) => existingTitles.some((x) => x.toLowerCase() === t.toLowerCase());
  const add = (o) => { if (!(o.kind === "task" && has(o.data.title))) out.push(o); };
  const twoMin = p.weakness === "baslama";
  p.goals.forEach((g, i) => {
    const cat = Object.entries(CAT_STAT).find(([, s]) => s === g.stat)?.[0] || "kisisel";
    const title = `Hedef adımı: ${g.title}`;
    add({ id: "goal" + i, kind: "task", label: title, sub: (twoMin ? "Her gün en az 2 dakika başla" : "Her gün 20 dakikalık bir adım") + " · hedef bonusu ×1.25", data: { title, cat, diff: 2, type: "daily", goal: g.id, icon: "🎯" } });
  });
  p.wants.slice(0, 6).forEach((w, i) => {
    const title = w.blocker === "baslama" || w.blocker === "mukemmel" ? `${w.title} (sadece 5 dk)` : w.blocker === "vakit" ? `${w.title} (15 dk)` : w.title;
    add({ id: "want" + i, kind: "task", label: title, sub: `Engel: ${BLOCKERS[w.blocker]} · haftada 3 gün`, data: { title, cat: "kisisel", diff: 2, type: "weekly", days: [1, 3, 5], icon: "🌱" } });
  });
  if (!existingTitles.some((t) => /önce yat/i.test(t))) add({ id: "sleep", kind: "task", label: `${p.bed}'dan önce yat`, sub: `Uyku hedefin: ${p.sleepGoal} saat`, data: { title: `${p.bed}'dan önce yat`, cat: "saglik", diff: 2, type: "daily", icon: "🛏️", time: p.bed } });
  if (p.weakness === "telefon" || p.freedom.sosyal) add({ id: "focus", kind: "task", label: "25 dk odak bloğu (telefon uzakta)", sub: `Enerjinin zirvesi: ${PEAK_LABEL[p.peak]}`, data: { title: "25 dk odak bloğu (telefon uzakta)", cat: "diger", diff: 2, type: "daily", icon: "🧠" } });
  if (p.runKm > 0) add({ id: "run", kind: "task", label: `Koşu (haftalık hedef ${p.runKm} km)`, sub: "Haftada 3 gün", data: { title: "Koşu", cat: "spor", diff: 3, type: "weekly", days: [0, 2, 5], icon: "🏃" } });
  const R = {
    dizi: ["1 bölüm dizi / film", "📺", "gold", 120], oyun: ["1 saat oyun", "🎮", "gold", 150], motor: ["Motorla uzun tur", "🏍️", "level", 4],
    pazar: ["2. el pazarı gezmesi", "🛍️", "level", 3], elisi: ["Ahşap boyama seansı", "🎨", "gold", 200], sosyal: ["Arkadaşlarla dışarı", "🍻", "gold", 250],
    yemek: ["Sevdiğin yemeği yap / ısmarla", "🍔", "gold", 180], muzik: ["Yeni ekipman / eklenti", "🎧", "level", 8], doga: ["Doğa günü", "🌲", "level", 6],
  };
  p.likes.filter((l) => R[l]).slice(0, 4).forEach((l) => {
    const [title, icon, mode, n] = R[l];
    out.push({ id: "rw_" + l, kind: "reward", label: title, sub: mode === "gold" ? `${n} altın · tekrarlanabilir` : `Level ${n}'te açılır`, data: { title, icon, mode, cost: mode === "gold" ? n : null, level: mode === "level" ? n : null, repeat: mode === "gold" } });
  });
  p.chores.forEach((c) => out.push({ id: "ch_" + c.id, kind: "chore", label: c.name, sub: `${c.every} günde bir · ihtiyaç barı`, data: c }));
  return out;
}

export function pairingTip(p) {
  const hatedNeeded = ["temizlik", "camasir", "ders", "erken"].filter((h) => p.hates.includes(h));
  const liked = ["muzik", "dizi", "yalniz", "doga"].find((l) => p.likes.includes(l));
  if (!hatedNeeded.length || !liked) return null;
  const names = Object.fromEntries(ACTIVITIES.map((a) => [a[0], a[1].toLowerCase()]));
  const pair = { muzik: "sevdiğin müzik listesini", dizi: "bir podcast'i", yalniz: "kendi kafa dinleme listeni", doga: "dışarıda yürüyerek tekrar etmeyi" }[liked];
  return `Sevmediğin "${names[hatedNeeded[0]]}" işine ${pair} eşle: sadece o iş sırasında aç. Bu görevler senin için ×1.3 XP veriyor.`;
}
