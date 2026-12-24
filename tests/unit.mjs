// Bir Ben · birim testleri:  node tests/unit.mjs
import assert from "node:assert/strict";
import { studyPlan, pace, needed, gpa } from "../js/exam.js";
import { mergeStates } from "../js/merge.js";
import { order, buildDay, toMin } from "../js/planner.js";
import { parsePlan } from "../js/nlp.js";
import { prayerTimes } from "../js/prayer.js";
let n = 0;
const t = (name, f) => { try { f(); n++; } catch (e) { console.error("✗", name, "\n ", e.message); process.exitCode = 1; } };

t("konu dağıtımı + son gün genel tekrar", () => {
  const e = { date: "2027-01-14", prep: 14, topics: Array.from({ length: 9 }, (_, i) => ({ id: "t" + i, n: "K" + i, learned: null, rev: [] })) };
  const p = studyPlan(e, "2026-12-31");
  assert.equal(p[0].k, "2026-12-31");
  assert.equal(p.at(-1).k, "2027-01-13");
  assert.ok(p.at(-1).general);
  assert.equal(p.flatMap((d) => d.learn).length, 9);
  assert.equal(pace(e, "2026-12-31").perDay, 1);
});
t("geciken tekrar bugüne gelir", () => {
  const e = { date: "2027-01-14", prep: 14, topics: [{ id: "a", n: "A", learned: "2026-12-20", rev: [] }] };
  assert.deepEqual(studyPlan(e, "2026-12-31")[0].review.map((x) => x.id), ["a"]);
});
t("finalden kaç lazım", () => {
  assert.equal(needed({ comps: [{ n: "Vize", w: 40, s: 45 }, { n: "Final", w: 60, s: "" }], pass: 50 }).need, 54);
  assert.equal(needed({ comps: [{ n: "Vize", w: 40, s: 100 }, { n: "Final", w: 60, s: "" }], pass: 50, finMin: 40 }).need, 40);
  assert.ok(needed({ comps: [{ n: "Vize", w: 40, s: 0 }, { n: "Final", w: 60, s: "" }], pass: 80 }).impossible);
});
t("AGNO", () => {
  const r = gpa([{ credit: 5, letter: "BB" }, { credit: 4, letter: "CC" }], { gpa: 2.8, credits: 90 });
  assert.equal(r.term, 2.56); assert.equal(r.cum, 2.78);
});
t("senkron birleştirme", () => {
  const m = mergeStates({ xp: 2, tasks: [{ id: "a", title: "yeni" }], completions: { d1: { a: 1 } } },
    { xp: 1, tasks: [{ id: "a", title: "eski", deletedAt: "x" }, { id: "b" }], completions: { d1: { b: 1 }, d0: { b: 1 } } });
  assert.equal(m.xp, 2);
  assert.deepEqual(m.tasks.map((x) => x.id), ["a", "b"]);
  assert.equal(m.tasks[0].title, "yeni"); assert.equal(m.tasks[0].deletedAt, "x");
  assert.deepEqual(m.completions, { d1: { b: 1, a: 1 }, d0: { b: 1 } });
});
t("planlayıcı: geciken iş önce, ders bloğuna çakışmaz", () => {
  const items = [
    { t: { id: "x", title: "X", diff: 2 }, kind: "once", dl: { date: "2026-12-30" } },
    { t: { id: "y", title: "Y", diff: 1, imp: 1 }, kind: "once", dl: { date: "2027-01-10" } },
  ];
  const s = order(items, "2026-12-31");
  assert.equal(s[0].t.id, "x");
  const day = buildDay(s, { busy: [{ s: toMin("10:00"), e: toMin("12:00") }], from: toMin("09:00"), to: toMin("23:00") });
  assert.equal(day.blocks.filter((b) => b.it).length, 2);
  for (const b of day.blocks) if (b.s != null && b.e != null && !b.busy) assert.ok(b.e <= 600 || b.s >= 605, "derse çakıştı");
});
t("metinden plan", () => {
  const r = parsePlan("Yarın 15:00 kargo gönder\nHer salı 20:00 koşu, 30 dk", { today: "2026-12-23", exams: [] });
  assert.equal(r[0].date, "2026-12-24"); assert.equal(r[0].time, "15:00");
  assert.equal(r[1].type, "weekly"); assert.deepEqual(r[1].days, [1]); assert.equal(r[1].min, 30);
});
t("namaz vakitleri (İzmir, Diyanet ±1 dk)", () => {
  const p = prayerTimes("2026-12-11", 38.4237, 27.1428, 3);
  assert.equal(p.ogle.hm, "13:10"); assert.equal(p.aksam.hm, "17:58");
});

import { deriveKey, newSalt, seal, open as unseal } from "../js/vault.js";
{
  const salt = newSalt(), key = await deriveKey("482913", salt);
  const blob = await seal({ cig: { "2026-12-01": 3 } }, { key, salt });
  const back = await unseal(blob, key);
  if (JSON.stringify(back) !== JSON.stringify({ cig: { "2026-12-01": 3 } })) { console.error("✗ şifreleme gidiş-dönüş"); process.exitCode = 1; } else n++;
  let bad = false; try { await unseal(blob, await deriveKey("000000", salt)); } catch { bad = true; }
  if (!bad) { console.error("✗ yanlış PIN çözmemeli"); process.exitCode = 1; } else n++;
  if (JSON.stringify(blob).includes("2026-12-01")) { console.error("✗ blob düz metin içeriyor"); process.exitCode = 1; } else n++;
  console.log(process.exitCode ? "BAŞARISIZ" : `✓ toplam ${n} test geçti`);
}
{
  const { generateProgram3, revise } = await import("../js/sport.js");
  const { EX } = await import("../js/fitness.js");
  const base = { goal: "kas", exp: 1, str: 1, cardio: 1, days: [0, 2, 4], minutes: 45, injuries: {} };
  const ok = (c, m) => { if (c) n++; else { console.error("✗", m); process.exitCode = 1; } };
  const bw = generateProgram3({ ...base, eq: {} });
  ok(bw.workouts.every((w) => w.exercises.every((e) => !EX[e.key].eq || EX[e.key].eq === "bw")), "ekipmansız programda ekipmanlı hareket var");
  const knee = generateProgram3({ ...base, eq: { db: true }, injuries: { diz: 1 } });
  ok(!knee.workouts.some((w) => w.exercises.some((e) => ["goblet", "lunge", "bw_squat", "jj"].includes(e.key))), "diz ağrısında diz zorlayan hareket var");
  const p = generateProgram3({ ...base, eq: {}, str: 1, exp: 0 }); const e = p.workouts.flatMap((w) => w.exercises).find((x) => x.key === "knee_pushup"); e.repMin = 12; e.repMax = 15;
  revise(p, "w0", [{ key: "knee_pushup", sets: [{ done: 1, r: 15 }, { done: 1, r: 15 }] }], { knee_pushup: "kolay" });
  ok(p.workouts.some((w) => w.exercises.some((x) => x.key === "pushup")), "kolay → bir üst basamağa geçmedi");
  const d = generateProgram3({ ...base, eq: { db: true } }); const g = d.workouts[0].exercises.find((x) => x.key === "goblet"); const w0 = g.weight;
  revise(d, "w0", [{ key: "goblet", sets: [{ done: 1, r: 5, w: w0 }] }], { goblet: "yok" });
  ok(g.weight < w0, "yapamadım → ağırlık düşmedi");
  console.log(process.exitCode ? "BAŞARISIZ" : `✓ toplam ${n} test geçti (spor dahil)`);
}
