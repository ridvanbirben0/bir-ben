// Katmanlı pixel karakter (16 × 21). Parçalar üst üste bindirilir; '.' = alttakini koru.

export const SKINS = ["#f6d7bd", "#ebbb95", "#dca07a", "#c08157", "#94603f", "#64402a"];
export const HAIR_COLORS = ["#16110e", "#3b2618", "#6b4226", "#a8743f", "#dcb66e", "#8d8d8d", "#b8452a", "#2f3d6e"];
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
// Atletik vücut (Beden statı yükselince)
const ATHLETIC = {
  10: "..TTTTTTTTTTTT..",
  11: ".TTTTTTTTTTTTTT.",
  12: ".TTTTTTTTTTTTTT.",
  13: ".SSTTTTTTTTTTSS.",
  14: ".SSTTTTTTTTTTSS.",
  15: ".SS.tttttttt.SS.",
};

export const HAIR_STYLES = {
  kisa: { label: "Kısa", rows: {
    1: ".....HHHHHH.....",
    2: "....HHHHHHHH....",
    3: "...HHHHHHHHHH...",
    4: "...HH......HH...",
  } },
  daginik: { label: "Dağınık", rows: {
    0: "....H.HH.HH.H...",
    1: "...HHHHHHHHHHH..",
    2: "..HHHHHHHHHHHH..",
    3: "...HHHHHHHHHHH..",
    4: "...HH.H..H..H...",
  } },
  yan: { label: "Yana taralı", rows: {
    1: "....HHHHHHHHH...",
    2: "...HHHHHHHHHHH..",
    3: "...HHHHHHHHHHH..",
    4: "...H.....HHHHH..",
  } },
  uzun: { label: "Uzun", rows: {
    1: ".....HHHHHH.....",
    2: "....HHHHHHHH....",
    3: "...HHHHHHHHHH...",
    4: "..HHH......HHH..",
    5: "..HH........HH..",
    6: "..HH........HH..",
    7: "..HH........HH..",
    8: "..HHH......HHH..",
    9: "...HH......HH...",
  } },
  kivircik: { label: "Kıvırcık", rows: {
    0: "....HHHHHHHH....",
    1: "..HHHHHHHHHHHH..",
    2: ".HHHHHHHHHHHHHH.",
    3: ".HHHHHHHHHHHHHH.",
    4: ".HHH........HHH.",
    5: ".HH..........HH.",
  } },
  kazima: { label: "Kazıma", rows: {
    2: "....HHHHHHHH....",
    3: "...H........H...",
  } },
  topuz: { label: "Topuz", rows: {
    0: "......HHHH......",
    1: ".....HHHHHH.....",
    2: "....HHHHHHHH....",
    3: "...HHHHHHHHHH...",
    4: "...HH......HH...",
  } },
};

export const BEARDS = {
  yok: { label: "Yok", rows: {} },
  kirli: { label: "Kirli sakal", rows: {
    7: "....D......D....",
    8: ".....DDDDDD.....",
  } },
  biyik: { label: "Bıyık", rows: {
    7: ".....DD..DD.....",
  } },
  sakal: { label: "Sakal", rows: {
    6: "...D........D...",
    7: "...DDD....DDD...",
    8: "....DDDDDDDD....",
    9: "......DDDD......",
  } },
};

const GLASSES = {
  4: "...GGGG..GGGG...",
  5: "...G..GGGG..G...",
  6: "...GGGG..GGGG...",
};
const HAPPY_MOUTH = { 7: "....SSMMMMSS...." };

export const DEFAULT_AVATAR = { skin: 1, hair: "kisa", hairColor: 1, beard: "yok", glasses: false, shirt: 0, pants: 0, shoes: 0 };

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(v * f))));
  return "#" + c.map((v) => v.toString(16).padStart(2, "0")).join("");
}

export function avatarGrid(a = DEFAULT_AVATAR, opt = {}) {
  const g = BASE.map((r) => r.split(""));
  const put = (rows) => {
    for (const [y, row] of Object.entries(rows)) for (let x = 0; x < 16; x++) if (row[x] !== ".") g[+y][x] = row[x];
  };
  if (opt.athletic) put(ATHLETIC);
  if (opt.happy) put(HAPPY_MOUTH);
  put((BEARDS[a.beard] || BEARDS.yok).rows);
  put((HAIR_STYLES[a.hair] || HAIR_STYLES.kisa).rows);
  if (a.glasses) put(GLASSES);
  return g;
}

export function avatarSVG(a = DEFAULT_AVATAR, scale = 6, opt = {}) {
  a = { ...DEFAULT_AVATAR, ...(a || {}) };
  const skin = SKINS[a.skin] ?? SKINS[1];
  const hair = HAIR_COLORS[a.hairColor] ?? HAIR_COLORS[1];
  const shirt = SHIRTS[a.shirt] ?? SHIRTS[0];
  const col = {
    S: skin, s: shade(skin, 0.85),
    E: opt.sleepy ? shade(skin, 0.6) : "#16110e",
    M: shade(skin, 0.68),
    H: hair, D: shade(hair, 1.08),
    G: "#16110e",
    T: shirt, t: shade(shirt, 0.8),
    P: PANTS[a.pants] ?? PANTS[0],
    B: SHOES[a.shoes] ?? SHOES[0],
  };
  const g = avatarGrid(a, opt);
  let out = "";
  for (let y = 0; y < g.length; y++) {
    let x = 0;
    while (x < 16) {
      const c = g[y][x];
      if (c === ".") { x++; continue; }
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

export const PLANT = [
  "..LL..L.",
  ".LLL.LL.",
  "..LLLL..",
  "...LL...",
  "..KKKK..",
  "..KKKK..",
  "...KK...",
];
export const SPROUT = [
  "........",
  "........",
  "...L.L..",
  "....L...",
  "..KKKK..",
  "..KKKK..",
  "...KK...",
];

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
