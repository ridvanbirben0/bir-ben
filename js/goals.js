// Bir Ben · Hedefler: hedef → kilometre taşı → adım; şablonlar, tarih dağıtımı, yetişir mi, tempo
export const GTYPES = {
  muzik: { label: "Müzik / EP", icon: "🎵" },
  sinav: { label: "Sınav / ders", icon: "📚" },
  aliskanlik: { label: "Alışkanlık / spor", icon: "🔁" },
  yazilim: { label: "Yazılım / ürün", icon: "💻" },
  genel: { label: "Genel", icon: "🎯" },
};
export const DUR = [[15, "15 dk"], [30, "30 dk"], [45, "45 dk"], [60, "1 sa"], [90, "1,5 sa"], [120, "2 sa"], [180, "3 sa"], [240, "4 sa"]];

const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
const pad = (n) => String(n).padStart(2, "0");
const keyOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = (k) => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d); };
export const addK = (k, n) => { const d = parse(k); d.setDate(d.getDate() + n); return keyOf(d); };
export const daysBetween = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
export const hm = (min) => (min >= 60 ? `${Math.floor(min / 60)} sa${min % 60 ? " " + (min % 60) + " dk" : ""}` : `${min} dk`);
export const step = (title, min = 60) => ({ id: uid(), title, min, done: 0 });
export const ms = (title, steps = []) => ({ id: uid(), title, due: "", steps });
const lines = (t) => String(t || "").split(/\n|,|;/).map((x) => x.trim()).filter(Boolean);

// Müzik projesindeki parçaların kalan aşamaları → adımlar
const STAGE_MIN = { Beat: 180, Yazım: 120, Kayıt: 120, Mix: 120, Master: 60 };
export function templateFor(type, ctx = {}) {
  if (type === "muzik") {
    const out = [];
    if (ctx.project) {
      const st = ctx.stages || [];
      for (const it of ctx.project.items) {
        if (it.stage >= st.length - 1) continue;
        const rest = st.slice(it.stage + 1, -1);
        if (rest.length) out.push(ms(it.title, rest.map((s) => step(`${s}`, STAGE_MIN[s] || 90))));
      }
    } else {
      const n = Math.max(1, +ctx.tracks || 4);
      for (let i = 1; i <= n; i++) out.push(ms(`Parça ${i}`, ["Beat", "Yazım", "Kayıt", "Mix"].map((s) => step(s, STAGE_MIN[s]))));
    }
    out.push(ms("Yayın", [step("Master ve son dinleme", 90), step("Kapak tasarımı", 120), step("Dağıtıcıya yükleme", 45), step("Tanıtım içerikleri (3 video)", 180)]));
    return out;
  }
  if (type === "sinav") {
    const topics = lines(ctx.topics);
    const t = topics.length ? topics : ["Konu 1", "Konu 2", "Konu 3"];
    return [
      ms("Konuları çalış", t.map((x) => step(`${x}: konu çalış`, 120))),
      ms("Soru çöz", [...t.map((x) => step(`${x}: soru çöz`, 60)), step("Çıkmış sorular", 120)]),
      ms("Son tekrar", [step("Genel tekrar ve formül özeti", 120), step("Deneme / zamanlı çözüm", 90)]),
    ];
  }
  if (type === "yazilim") {
    const f = lines(ctx.features);
    return [
      ms("Hazırlık", [step("Ne yapacağını 1 sayfada yaz", 60), step("Ekran taslakları", 120), step("Veri yapısı", 60)]),
      ms("Ana özellikler", (f.length ? f : ["Temel özellik 1", "Temel özellik 2"]).map((x) => step(x, 240))),
      ms("Bitiriş", [step("Test ve hata düzeltme", 180), step("Yayınla / birine kullandır", 90)]),
    ];
  }
  if (type === "aliskanlik") return [];
  const p = lines(ctx.parts);
  return p.length
    ? [ms("Adımlar", p.map((x) => step(x, 60)))]
    : [ms("Başlangıç", [step("Araştır ve ne gerektiğini listele", 45), step("İlk somut adım", 30)]), ms("Ana iş", [step("Ana parça 1", 120), step("Ana parça 2", 120)]), ms("Bitiriş", [step("Gözden geçir ve bitir", 60)])];
}

export const allSteps = (g) => g.milestones.flatMap((m) => m.steps);
export const totalMin = (g) => allSteps(g).reduce((a, s) => a + (+s.min || 0), 0);
export const doneMin = (g) => allSteps(g).filter((s) => s.done).reduce((a, s) => a + (+s.min || 0), 0);
export const progress = (g) => { const t = totalMin(g); return t ? Math.round((doneMin(g) / t) * 100) : 0; };

// Kilometre taşı tarihlerini efora göre bugünden son tarihe (%10 pay bırakarak) dağıt
export function spreadDue(g, today) {
  if (!g.deadline) return;
  const span = Math.max(1, Math.floor(daysBetween(today, g.deadline) * 0.9));
  const open = g.milestones.filter((m) => m.steps.some((s) => !s.done));
  const total = open.reduce((a, m) => a + m.steps.filter((s) => !s.done).reduce((b, s) => b + (+s.min || 0), 0), 0) || 1;
  let acc = 0;
  for (const m of open) { acc += m.steps.filter((s) => !s.done).reduce((b, s) => b + (+s.min || 0), 0); m.due = addK(today, Math.max(1, Math.round((acc / total) * span))); }
}
// Son tarihe kadar haftalık süreyle yetişir mi?
export function feasibility(g, today) {
  const need = totalMin(g) - doneMin(g);
  if (!g.deadline || !need) return { ok: true, need, have: null };
  const days = Math.max(0, daysBetween(today, g.deadline));
  const have = Math.round(((+g.weeklyMin || 0) * days) / 7);
  const perWeek = days ? Math.ceil((need / days) * 7 / 15) * 15 : need;
  return { ok: have >= need, need, have, days, perWeek };
}
// Tempo: zamanın ne kadarı geçti, işin ne kadarı bitti
export function pace(g, today) {
  if (!g.deadline || !g.start || g.type === "aliskanlik") return null;
  const span = Math.max(1, daysBetween(g.start, g.deadline));
  const t = Math.min(1, Math.max(0, daysBetween(g.start, today) / span));
  const p = totalMin(g) ? doneMin(g) / totalMin(g) : 0;
  const behind = Math.round((t - p) * totalMin(g));
  return { t, p, behind, status: p >= 1 ? "bitti" : behind > 60 && t - p > 0.1 ? "geride" : p - t > 0.1 ? "onde" : "planda" };
}
// Sıradaki adımlar: açık kilometre taşlarından sırayla
export function nextSteps(g, n = 1) {
  const out = [];
  for (const m of g.milestones) for (const s of m.steps) if (!s.done && out.length < n) out.push({ g, m, s });
  return out;
}
// Bugün için öneri sırası: kalan iş ÷ kalan gün (yoğunluk), geride olanlar öne
export function urgency(g, today) {
  const rest = totalMin(g) - doneMin(g);
  if (!rest || g.status !== "aktif" || g.type === "aliskanlik") return -1;
  const days = g.deadline ? Math.max(1, daysBetween(today, g.deadline)) : 120;
  const pc = pace(g, today);
  return rest / days + (pc?.status === "geride" ? 30 : 0);
}

export function newGoal(d, today) {
  return {
    id: d.id || uid(), title: d.title, type: d.type || "genel", outcome: d.outcome || "", deadline: d.deadline || "", start: today,
    weeklyMin: +d.weeklyMin || 0, stat: d.stat || "zihin", status: "aktif", project: d.project || null, examId: d.examId || null,
    days: d.days || [], milestones: d.milestones || [], createdAt: today,
  };
}
