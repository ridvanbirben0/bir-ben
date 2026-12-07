// Spor modülü: hareket kütüphanesi, test değerlendirme, program üretimi, progresyon.
// Ekipman: dambıllar, Z bar, ağırlık plakaları. Barfiks barı ve sehpa yok varsayılır.

// load: "db" = kg her dambıl, "bar" = Z bar toplam kg, "bw" = vücut ağırlığı, "time" = süre (sn)
export const EX = {
  pushup:       { name: "Şınav", load: "bw", tip: "Gövde düz, göğüs yere yakın inene kadar." },
  db_floor:     { name: "Yerde dambıl press", load: "db", tip: "Sırt üstü yat, dirsekler yere değince it." },
  db_ohp:       { name: "Dambıl omuz press", load: "db", tip: "Ayakta ya da oturarak, karın sıkı, belini bükme." },
  db_lateral:   { name: "Yana açış (lateral raise)", load: "db", tip: "Dirsekler hafif bükük, omuz hizasına kadar kaldır." },
  ez_skull:     { name: "Z bar skull crusher (yerde)", load: "bar", tip: "Dirsekleri sabit tut, barı alnına doğru indir." },
  db_row:       { name: "Tek kol dambıl row", load: "db", tip: "Bir el ve diz sandalyede, dirseği kalçana doğru çek." },
  ez_row:       { name: "Z bar eğilerek row", load: "bar", tip: "Kalçadan eğil, sırt düz, barı göbeğine çek." },
  ez_curl:      { name: "Z bar curl", load: "bar", tip: "Dirsekler gövdeye yakın, sallanmadan kaldır." },
  db_hammer:    { name: "Hammer curl", load: "db", tip: "Avuçlar birbirine bakar, kontrollü indir." },
  db_reardelt:  { name: "Arka omuz açış", load: "db", tip: "Öne eğil, kolları yana aç, kürek kemiklerini sık." },
  goblet:       { name: "Goblet squat", load: "db", tip: "Tek dambılı göğsünde tut, kalça diz hizasının altına insin." },
  db_rdl:       { name: "Dambıl Romanian deadlift", load: "db", tip: "Dizler hafif bükük, kalçayı geri it, sırt düz." },
  lunge:        { name: "Dambıl lunge", load: "db", tip: "Adım at, arka diz yere yaklaşsın. Tekrar = her bacak." },
  split_squat:  { name: "Bulgarian split squat", load: "db", tip: "Arka ayak sandalyede. Tekrar = her bacak." },
  calf:         { name: "Calf raise", load: "db", tip: "Parmak ucuna yüksel, 1 sn tut, yavaş in." },
  glute_bridge: { name: "Glute bridge", load: "db", tip: "Sırt üstü, dambılı kalçana koy, kalçayı sıkarak kaldır. Diz ve bel dostu." },
  plank:        { name: "Plank", load: "time", tip: "Kalça düşmesin, karın ve kalça sıkı." },
  deadbug:      { name: "Dead bug", load: "bw", tip: "Bel yere yapışık, karşı kol-bacak uzat. Tekrar = her taraf." },
  hollow:       { name: "Hollow hold", load: "time", tip: "Bel yerde, kollar ve bacaklar havada." },
  jj:           { name: "Jumping jack", load: "time", tip: "Finisher: tempo yüksek." },
  climber:      { name: "Mountain climber", load: "time", tip: "Finisher: dizleri hızlıca göğse çek." },
  burpee:       { name: "Burpee", load: "time", tip: "Finisher: kendi temponda, formu bozma." },
};

export const GOALS = {
  kas:       { label: "Kas kazanmak", emoji: "💪", repMin: 8,  repMax: 12, rest: 90, factor: 0.72, finisher: false },
  kondisyon: { label: "Kondisyon", emoji: "🫀", repMin: 12, repMax: 15, rest: 45, factor: 0.6,  finisher: true },
  yag:       { label: "Yağ yakmak", emoji: "🔥", repMin: 10, repMax: 15, rest: 60, factor: 0.62, finisher: true },
};

const epley = (w, r) => (w > 0 && r > 0 ? w * (1 + r / 30) : 0);
const round05 = (x) => Math.round(x * 2) / 2;
const round5 = (x) => Math.max(10, Math.round(x / 5) * 5);

export function assessLevel(t) {
  // 0 = başlangıç, 1 = orta, 2 = ileri
  let score = 0;
  score += t.pushups >= 25 ? 2 : t.pushups >= 10 ? 1 : 0;
  score += t.plank >= 90 ? 2 : t.plank >= 40 ? 1 : 0;
  score += t.squats >= 40 ? 2 : t.squats >= 25 ? 1 : 0;
  return score >= 5 ? 2 : score >= 2 ? 1 : 0;
}
export const LEVEL_NAMES = ["Başlangıç", "Orta", "İleri"];

export function pushupName(lvl) {
  return ["Dizüstü şınav", "Şınav", "Ayaklar yüksekte şınav"][lvl];
}

function startWeights(t, goal) {
  const f = GOALS[goal].factor;
  const press = epley(t.pressW, t.pressR) || 8;
  const row = epley(t.rowW, t.rowR) || 10;
  const bar = t.barW || 7;
  const db = (x) => Math.max(1, round05(x * f));
  const bb = (x) => Math.max(bar, round05(x * f));
  return {
    db_ohp: db(press),
    db_floor: db(press * 1.45),
    db_lateral: db(press * 0.3),
    ez_skull: bb(press * 1.2),
    db_row: db(row),
    ez_row: bb(row * 1.6),
    ez_curl: bb(row * 0.85),
    db_hammer: db(row * 0.45),
    db_reardelt: db(row * 0.25),
    goblet: db(row * 1.1),
    db_rdl: db(row * 0.95),
    lunge: db(row * 0.45),
    split_squat: db(row * 0.35),
    calf: db(row * 0.6),
    glute_bridge: db(row * 0.9),
  };
}

const SPLITS = {
  2: [
    ["Tüm vücut A", ["goblet", "db_floor", "db_row", "db_rdl", "db_lateral", "plank"]],
    ["Tüm vücut B", ["lunge", "pushup", "ez_row", "db_ohp", "ez_curl", "ez_skull", "deadbug"]],
  ],
  4: [
    ["Üst vücut A", ["db_floor", "db_row", "db_ohp", "ez_curl", "ez_skull"]],
    ["Alt vücut A", ["goblet", "db_rdl", "split_squat", "calf", "plank"]],
    ["Üst vücut B", ["pushup", "ez_row", "db_lateral", "db_reardelt", "db_hammer"]],
    ["Alt vücut B", ["lunge", "db_rdl", "goblet", "calf", "hollow"]],
  ],
  5: [
    ["İtiş günü", ["db_floor", "db_ohp", "pushup", "db_lateral", "ez_skull"]],
    ["Çekiş günü", ["db_row", "ez_row", "db_reardelt", "ez_curl", "db_hammer"]],
    ["Bacak günü", ["goblet", "db_rdl", "split_squat", "calf", "plank"]],
    ["Üst vücut", ["pushup", "ez_row", "db_ohp", "db_hammer", "ez_skull"]],
    ["Alt vücut + karın", ["lunge", "db_rdl", "goblet", "calf", "hollow", "deadbug"]],
  ],
};
SPLITS[3] = SPLITS[2];

// Sakatlık bölgesine göre kaçınılacak hareketler ve kas grubu alternatifleri
export const AVOID = {
  omuz: ["db_ohp", "db_lateral", "ez_skull"], dirsek: ["ez_skull", "ez_curl"], bilek: ["pushup", "ez_curl"], boyun: [],
  bel: ["db_rdl", "ez_row", "burpee"], kalca: ["lunge", "split_squat"], diz: ["lunge", "split_squat", "goblet", "jj", "burpee"], ayak: ["calf", "jj", "burpee"],
};
const GROUPS = [
  ["db_floor", "pushup", "db_ohp", "db_lateral"], ["db_row", "ez_row", "db_reardelt"], ["ez_curl", "db_hammer", "ez_skull"],
  ["goblet", "glute_bridge", "db_rdl", "lunge", "split_squat", "calf"], ["plank", "deadbug", "hollow"], ["jj", "climber", "burpee"],
];
const MIN_EX = { 20: 3, 30: 4, 45: 5, 60: 7 };
function adjustKeys(keys, injuries = {}) {
  const avoid = new Set(Object.keys(injuries).flatMap((r) => AVOID[r] || []));
  const out = [];
  for (const k of keys) {
    if (!avoid.has(k)) { if (!out.includes(k)) out.push(k); continue; }
    const grp = GROUPS.find((g) => g.includes(k)) || [];
    const alt = grp.find((x) => !avoid.has(x) && !out.includes(x) && !keys.includes(x)) || grp.find((x) => !avoid.has(x) && !out.includes(x));
    if (alt) out.push(alt);
  }
  return out;
}

export function generateProgram(test, goal, days, opts = {}) {
  const g = GOALS[goal];
  const lvl = assessLevel(test);
  const w = startWeights(test, goal);
  const minutes = opts.minutes || 45;
  const injuries = opts.injuries || {};
  const sets = lvl === 0 ? 3 : lvl === 1 ? 3 : 4;
  const split = SPLITS[Math.min(5, Math.max(2, days.length))];
  const workouts = split.map(([name, keys0], i) => {
    const keys = adjustKeys(keys0, injuries).slice(0, MIN_EX[minutes] || 5);
    const exs = keys.map((key) => {
      const ex = EX[key];
      if (ex.load === "time") {
        const base = key === "plank" ? test.plank : Math.round(test.plank * 0.6);
        return { key, sets: 3, target: round5(Math.max(15, base * 0.7)), rest: 45 };
      }
      if (key === "pushup") {
        const maxR = Math.max(4, test.pushups || 5);
        const rMin = Math.max(4, Math.round(maxR * 0.5));
        const rMax = Math.max(rMin + 2, Math.round(maxR * 0.7));
        return { key, sets, repMin: rMin, repMax: rMax, rest: g.rest };
      }
      if (key === "deadbug") return { key, sets: 3, repMin: 8, repMax: 12, rest: 45 };
      const lowRep = ["calf", "db_lateral", "db_reardelt"].includes(key);
      return {
        key, sets,
        repMin: lowRep ? 12 : g.repMin,
        repMax: lowRep ? 15 : g.repMax,
        weight: w[key] ?? 0,
        rest: g.rest,
      };
    });
    if (g.finisher && minutes >= 30) {
      const fin = adjustKeys([lvl === 0 ? "jj" : i % 2 === 0 ? "climber" : "burpee"], injuries)[0];
      if (fin) exs.push({ key: fin, sets: 3, target: lvl === 0 ? 30 : 40, rest: 20 });
    }
    return { id: "w" + i, name, exercises: exs };
  });
  return {
    createdAt: Date.now(),
    goal, level: lvl, days: [...days].sort(), next: 0, workouts, minutes, injuries,
  };
}

export function exName(key, program) {
  if (key === "pushup" && program) return pushupName(program.level);
  return EX[key]?.name ?? key;
}

export function loadLabel(key) {
  const l = EX[key]?.load;
  return l === "db" ? "kg / dambıl" : l === "bar" ? "kg (bar toplam)" : l === "time" ? "sn" : "tekrar";
}

export function targetText(e) {
  if (EX[e.key].load === "time") return `${e.sets} × ${e.target} sn`;
  const w = e.weight ? ` · ${e.weight} kg` : "";
  return `${e.sets} × ${e.repMin}-${e.repMax}${w}`;
}

// Antrenman bittikten sonra: hedefin üstüne çıkıldıysa yükü artır.
export function applyProgression(program, workoutId, loggedExercises) {
  const wk = program.workouts.find((w) => w.id === workoutId);
  const changes = [];
  if (!wk) return changes;
  for (const log of loggedExercises) {
    const done = log.sets.filter((s) => s.done);
    if (!done.length) continue;
    // aynı hareket programın diğer günlerinde de varsa birlikte güncelle
    const targets = program.workouts.flatMap((w) => w.exercises.filter((e) => e.key === log.key));
    const e = targets[0];
    if (!e) continue;
    const allDone = done.length >= e.sets;
    const load = EX[log.key].load;
    if (load === "time") {
      if (allDone && done.every((s) => (+s.r || 0) >= e.target)) {
        const nt = e.target + 5;
        targets.forEach((t) => (t.target = nt));
        changes.push(`${exName(log.key, program)}: ${e.target} → ${nt} sn`);
      }
    } else if (load === "bw") {
      if (allDone && done.every((s) => (+s.r || 0) >= e.repMax)) {
        targets.forEach((t) => { t.repMin += 1; t.repMax += 2; });
        changes.push(`${exName(log.key, program)}: hedef ${e.repMin}-${e.repMax} tekrar`);
      }
    } else {
      const usedW = Math.max(...done.map((s) => +s.w || 0));
      if (allDone && done.every((s) => (+s.r || 0) >= e.repMax) && usedW >= (e.weight || 0)) {
        const step = load === "bar" ? 2.5 : usedW < 10 ? 1 : 2;
        const nw = round05(usedW + step);
        targets.forEach((t) => (t.weight = nw));
        changes.push(`${exName(log.key, program)}: ${usedW} → ${nw} kg`);
      } else if (usedW && usedW !== e.weight) {
        // kullanıcı ağırlığı elle değiştirdiyse onu yeni başlangıç say
        targets.forEach((t) => (t.weight = usedW));
      }
    }
  }
  return changes;
}

export const WARMUP = [
  "1 dk yerinde koşu / jumping jack",
  "10 kol çevirme (öne + geriye)",
  "10 vücut ağırlığıyla squat",
  "8 kalça açma (her taraf)",
  "İlk harekete hafif ağırlıkla 1 ısınma seti",
];
