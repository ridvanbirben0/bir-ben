// Katmanlı pixel karakter (16 × 21). Katmanlar üst üste: '.' = alttakini koru, 'x' = sil.

export const SKINS = ["#f6d7bd", "#ebbb95", "#dca07a", "#c08157", "#94603f", "#64402a"];
export const HAIR_COLORS = ["#16110e", "#3b2618", "#6b4226", "#a8743f", "#dcb66e", "#8d8d8d", "#b8452a", "#2f3d6e"];
export const BEARD_COLORS = [null, "#5a3d28", "#7a5534", "#a8743f", "#16110e"]; // null = saçla aynı
export const SHIRTS = ["#6cb6ff", "#ffb547", "#7bd88f", "#ff7a66", "#ece8dc", "#2b2f3a", "#b48ead", "#c2462a", "#4c7a32", "#1f4e79"];
export const PANTS = ["#3b4458", "#1d1d24", "#5a4632", "#3b6a9c", "#8c7b62", "#4a5240"];
export const SHOES = ["#ece8dc", "#1d1d24", "#8a4b2a", "#c2462a"];

const BASE = [
  "................",
  "................",
  "....SSSSSSSS....",
  "...SSSSSSSSSS...",
  "...SSSSSSSSSS...",
  "...SSESSSSESS...",
  "...SSSSSSSSSS...",
  "....SSSMMSSS....",
  ".....SSSSSS.....",
  "......ssss......",
  "...TTTTTTTTTT...",
  "..TTTTTTTTTTTT..",
  "..TTTTTTTTTTTT..",
  "..STTTTTTTTTTS..",
  "..STTTTTTTTTTS..",
  "..S.tttttttt.S..",
  "....PPPPPPPP....",
  "....PPPPPPPP....",
  "....PPP..PPP....",
  "....PPP..PPP....",
  "...BBBB..BBBB...",
];

export const HAIR_STYLES = {
  kisa: { label: "Kısa", rows: { 1: ".....HHHHHH.....", 2: "....HHHHHHHH....", 3: "...HHHHHHHHHH...", 4: "...HH......HH..." } },
  dalgali: { label: "Dalgalı", rows: { 0: "....HH.HHH.H....", 1: "...HHHHHHHHHH...", 2: "..HHHHHHHHHHHH..", 3: "..HHHHHHHHHHHH..", 4: "..H.H......H.H..", 5: "..H..........H.." } },
  daginik: { label: "Dağınık", rows: { 0: "....H.HH.HH.H...", 1: "...HHHHHHHHHHH..", 2: "..HHHHHHHHHHHH..", 3: "...HHHHHHHHHHH..", 4: "...HH.H..H..H..." } },
  yan: { label: "Yana taralı", rows: { 1: "....HHHHHHHHH...", 2: "...HHHHHHHHHHH..", 3: "...HHHHHHHHHHH..", 4: "...H.....HHHHH.." } },
  kivircik: { label: "Kıvırcık", rows: { 0: "....HHHHHHHH....", 1: "..HHHHHHHHHHHH..", 2: ".HHHHHHHHHHHHHH.", 3: ".HHHHHHHHHHHHHH.", 4: ".HHH........HHH.", 5: ".HH..........HH." } },
  uzun: { label: "Uzun", rows: { 1: ".....HHHHHH.....", 2: "....HHHHHHHH....", 3: "...HHHHHHHHHH...", 4: "..HHH......HHH..", 5: "..HH........HH..", 6: "..HH........HH..", 7: "..HH........HH..", 8: "..HHH......HHH..", 9: "...HH......HH..." } },
  kazima: { label: "Kazıma", rows: { 2: "....HHHHHHHH....", 3: "...H........H..." } },
  topuz: { label: "Topuz", rows: { 0: "......HHHH......", 1: ".....HHHHHH.....", 2: "....HHHHHHHH....", 3: "...HHHHHHHHHH...", 4: "...HH......HH..." } },
};

export const BEARDS = {
  yok: { label: "Yok", rows: {} },
  kirli: { label: "Kirli sakal", rows: { 7: "....D......D....", 8: ".....DDDDDD....." } },
  biyik: { label: "Bıyık", rows: { 6: "......DDDD......" } },
  biyiksakal: { label: "Bıyık + sakal", rows: { 6: "...D..DDDD..D...", 7: "...DD......DD...", 8: "....DDDDDDDD....", 9: "......DDDD......" } },
  sakal: { label: "Gür sakal", rows: { 6: "...D..DDDD..D...", 7: "...DDD....DDD...", 8: "....DDDDDDDD....", 9: ".....DDDDDD....." } },
};

export const GLASSES = {
  yok: { label: "Yok", rows: {} },
  cerceve: { label: "Çerçeve", rows: { 4: "...GGGGGGGGGG...", 5: "...G..G..G..G..." } },
  gunes: { label: "Güneş", rows: { 4: "...aaaa..aaaa...", 5: "...aoooaaoooa...", 6: "....oo....oo...." } },
};

export const HATS = {
  yok: { label: "Yok", rows: {}, colors: {} },
  ters: { label: "Ters şapka", colors: { C: "#3f6aa8" }, rows: {
    0: "xxxxxxxxxxxxxxxx", 1: "xxxxxCCCCCCxxxxx", 2: "xxxCCCCCCCCCCxxx", 3: "...CCCHHHHCCC..." } },
  ny: { label: "NY şapka", colors: { C: "#2a2a2e", K: "#1d1d20", Y: "#ece8dc" }, rows: {
    0: "xxxxxxxxxxxxxxxx", 1: "xxxxxCCCCCCxxxxx", 2: "xxxCCCCYYCCCCxxx", 3: "..KKKKKKKKKKKK.." } },
  nj: { label: "NJ şapka", colors: { C: "#3f5a8a", F: "#e8e0cc", N: "#23366b", K: "#8f8f86" }, rows: {
    0: "xxxxxxxxxxxxxxxx", 1: "xxxxxFFFFFFxxxxx", 2: "xxxCCFNNNNFCCxxx", 3: "..KKKKKKKKKKKK.." } },
  bere: { label: "Bere", colors: { C: "#3b3f4a", K: "#555a66" }, rows: {
    0: "xxxxxxxxxxxxxxxx", 1: "xxxxCCCCCCCCxxxx", 2: "xxxCCCCCCCCCCxxx", 3: "...KKKKKKKKKK..." } },
};

// Kıyafetler: rows (9-20) + renkler. season: all | summer | winter
export const OUTFITS = {
  basit: { label: "Kendi renklerim", season: "all", rows: {}, colors: {} },
  beyaz: { label: "Beyaz tişört", season: "all", rows: {}, colors: { T: "#ece8dc", t: "#d2ccbe", P: "#3b4f73", B: "#ece8dc" } },
  ekose: { label: "Ekose gömlek", season: "all", colors: { k: "#1d1d24", w: "#ece8dc", u: "#2f5fd0", P: "#2b3346", B: "#1d1d24" }, rows: {
    10: "...wkkwkkwkkw...", 11: "..kkwkkwkkwkkw..", 12: "..wwuwwuwwuwwu..", 13: "..SkkwkkwkkwkS..", 14: "..SwwuwwuwwuwS..", 15: "..S.kkwkkwkk.S.." } },
  kot: { label: "Kot ceket", season: "winter", colors: { j: "#8fb3d9", J: "#6f93bd", c: "#e8dcc4", i: "#8c8f96", P: "#2b2f3a", B: "#ece8dc" }, rows: {
    10: "...cccciicccc...", 11: "..jjjjjiijjjjj..", 12: "..jjjjjiijjjjj..", 13: "..jjjjjiijjjjj..", 14: "..jjjjjiijjjjj..", 15: "..S.JJJiiJJJ.S.." } },
  sweat: { label: "Kahve sweatshirt", season: "winter", colors: { T: "#4a2f27", t: "#3a241e", P: "#3b4f73", B: "#ece8dc" }, rows: {
    10: "...tTTTTTTTTt...", 13: "..TTTTTTTTTTTT..", 14: "..TTTTTTTTTTTT.." } },
  deri: { label: "Hoodie + deri ceket", season: "winter", colors: { h: "#2e3247", L: "#3a3b3f", l: "#2a2b2e", W: "#ece8dc", P: "#1d1d24", B: "#ece8dc" }, rows: {
    9: "....hhsssshh....", 10: "...LLhhhhhhLL...", 11: "..LLLhhhhhhLLL..", 12: "..LLLhWhhWhLLL..", 13: "..LLLhhhhhhLLL..", 14: "..LLLhhhhhhLLL..", 15: "..S.lllhhlll.S.." } },
  yaz: { label: "Yaz · plaj", season: "summer", colors: { g: "#8d9198", b: "#2f5fd0", n: "#9cc3ff", B: "#8a5a3a" }, rows: {
    10: "...ggSSSSSSgg...", 11: "..gggSSSSSSggg..", 12: "..gggSSSSSSggg..", 13: "..SggSSSSSSggS..", 14: "..S.gSSSSSSg.S..", 15: "..S.gSSSSSSg.S..",
    16: "....bnbbbbnb....", 17: "....bbbnbbbb....", 18: "....SSS..SSS....", 19: "....SSS..SSS...." } },
  siyah: { label: "Siyah tişört", season: "all", colors: { T: "#1d1d24", t: "#121216", P: "#5b6b84", B: "#ece8dc" }, rows: {} },
};

const EARRING = { 7: "..R............." };
const HEADPHONES = { 1: "....QQQQQQQQ....", 2: "...Q........Q...", 3: "..Q..........Q..", 4: "..QQ........QQ..", 5: "..QQ........QQ..", 6: "..QQ........QQ.." };
const HAPPY_MOUTH = { 7: "....SSMMMMSS...." };

export const DEFAULT_AVATAR = {
  skin: 1, hair: "kisa", hairColor: 1, beard: "yok", beardColor: 0, glasses: "yok", hat: "yok", earring: false,
  outfit: "basit", wardrobe: [], autoOutfit: false, shirt: 0, pants: 0, shoes: 0,
};
export const PRESET_RIDVAN = {
  skin: 1, hair: "dalgali", hairColor: 1, beard: "biyiksakal", beardColor: 2, glasses: "cerceve", hat: "yok", earring: true,
  outfit: "beyaz", wardrobe: ["beyaz", "ekose", "kot", "sweat", "deri", "yaz", "siyah"], autoOutfit: true, shirt: 4, pants: 0, shoes: 0,
};

export function normalizeAvatar(a) {
  a = { ...DEFAULT_AVATAR, ...(a || {}) };
  if (a.glasses === true) a.glasses = "cerceve";
  if (a.glasses === false || !GLASSES[a.glasses]) a.glasses = "yok";
  if (!HATS[a.hat]) a.hat = "yok";
  if (!OUTFITS[a.outfit]) a.outfit = "basit";
  if (!Array.isArray(a.wardrobe)) a.wardrobe = [];
  return a;
}

const seasonOf = (d) => { const m = d.getMonth(); return m >= 5 && m <= 8 ? "summer" : "winter"; };
export function outfitFor(a, dateKey, date = new Date()) {
  a = normalizeAvatar(a);
  if (!a.autoOutfit || !a.wardrobe.length) return a.outfit;
  const s = seasonOf(date);
  let list = a.wardrobe.filter((o) => OUTFITS[o] && (OUTFITS[o].season === "all" || OUTFITS[o].season === s));
  if (!list.length) list = a.wardrobe.filter((o) => OUTFITS[o]);
  let h = 0;
  for (const c of dateKey) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return list[h % list.length];
}

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(v * f))));
  return "#" + c.map((v) => v.toString(16).padStart(2, "0")).join("");
}

export function avatarSVG(a = DEFAULT_AVATAR, scale = 6, opt = {}) {
  a = normalizeAvatar(a);
  const outfit = OUTFITS[opt.outfit || a.outfit] || OUTFITS.basit;
  const hat = HATS[a.hat];
  const g = BASE.map((r) => r.split(""));
  const put = (rows) => {
    for (const [y, row] of Object.entries(rows)) for (let x = 0; x < 16; x++) {
      const c = row[x];
      if (c === ".") continue;
      g[+y][x] = c === "x" ? "." : c;
    }
  };
  put(outfit.rows);
  if (opt.athletic) for (const y of [11, 12, 13, 14, 15]) { g[y][1] = g[y][2]; g[y][14] = g[y][13]; }
  if (opt.happy) put(HAPPY_MOUTH);
  put(BEARDS[a.beard]?.rows || {});
  put(HAIR_STYLES[a.hair]?.rows || HAIR_STYLES.kisa.rows);
  put(hat.rows);
  put(GLASSES[a.glasses].rows);
  if (a.earring) put(EARRING);
  if (opt.headphones) put(HEADPHONES);

  const skin = SKINS[a.skin] ?? SKINS[1];
  const hair = HAIR_COLORS[a.hairColor] ?? HAIR_COLORS[1];
  const shirt = SHIRTS[a.shirt] ?? SHIRTS[0];
  const col = {
    S: skin, s: shade(skin, 0.85),
    E: opt.sleepy ? shade(skin, 0.6) : "#16110e",
    M: shade(skin, 0.68),
    H: hair, D: BEARD_COLORS[a.beardColor] || shade(hair, 1.1),
    G: "#16110e", a: "#c9a24a", o: "#b9775c",
    T: shirt, t: shade(shirt, 0.8), P: PANTS[a.pants] ?? PANTS[0], B: SHOES[a.shoes] ?? SHOES[0],
    R: "#d0d4da", Q: "#1d1d24",
    ...outfit.colors, ...hat.colors,
  };
  let out = "";
  for (let y = 0; y < g.length; y++) {
    let x = 0;
    while (x < 16) {
      const c = g[y][x];
      if (c === "." || !col[c]) { x++; continue; }
      let x2 = x;
      while (x2 < 16 && g[y][x2] === c) x2++;
      out += `<rect x="${x}" y="${y}" width="${x2 - x}" height="1" fill="${col[c]}"/>`;
      x = x2;
    }
  }
  return `<svg class="px" width="${16 * scale}" height="${21 * scale}" viewBox="0 0 16 21" shape-rendering="crispEdges" aria-hidden="true">${out}</svg>`;
}

export function pixSVG(grid, colors, scale, cls = "px") {
  let out = "";
  grid.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const c = row[x];
      if (c === "." || !colors[c]) { x++; continue; }
      let x2 = x;
      while (x2 < row.length && row[x2] === c) x2++;
      out += `<rect x="${x}" y="${y}" width="${x2 - x}" height="1" fill="${colors[c]}"/>`;
      x = x2;
    }
  });
  return `<svg class="${cls}" width="${grid[0].length * scale}" height="${grid.length * scale}" viewBox="0 0 ${grid[0].length} ${grid.length}" shape-rendering="crispEdges" aria-hidden="true">${out}</svg>`;
}

export const PLANT = ["..LL..L.", ".LLL.LL.", "..LLLL..", "...LL...", "..KKKK..", "..KKKK..", "...KK..."];
export const SPROUT = ["........", "........", "...L.L..", "....L...", "..KKKK..", "..KKKK..", "...KK..."];

export const ICONS = {
  home: ["...XX...", "..XXXX..", ".XXXXXX.", "XXXXXXXX", ".X....X.", ".X.XX.X.", ".X.XX.X.", ".XXXXXX."],
  cal: [".X....X.", "XXXXXXXX", "X......X", "XXXXXXXX", "X.X.X..X", "X......X", "X.X.X..X", "XXXXXXXX"],
  dumb: ["........", "XX....XX", "XX....XX", "XXXXXXXX", "XXXXXXXX", "XX....XX", "XX....XX", "........"],
  wal: ["........", "XXXXXXX.", "X......X", "X....XXX", "X....X.X", "X....XXX", "X......X", "XXXXXXXX"],
  user: ["..XXXX..", "..XXXX..", "..XXXX..", "...XX...", ".XXXXXX.", "XXXXXXXX", "XXXXXXXX", "XXXXXXXX"],
  plus: ["...XX...", "...XX...", "...XX...", "XXXXXXXX", "XXXXXXXX", "...XX...", "...XX...", "...XX..."],
  gift: ["XXX..XXX", "X.XXXX.X", "XXXXXXXX", "XXXXXXXX", ".X.XX.X.", ".X.XX.X.", ".X.XX.X.", ".XXXXXX."],
  gear: ["...XX...", ".XXXXXX.", ".XX..XX.", "XX....XX", "XX....XX", ".XX..XX.", ".XXXXXX.", "...XX..."],
};
export const icon = (name, color, scale = 3) => pixSVG(ICONS[name], { X: color }, scale, "pxi");
