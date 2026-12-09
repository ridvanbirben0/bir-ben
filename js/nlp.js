// Bir Ben · Türkçe metinden plan (kural tabanlı, yapay zekâ yok, internetsiz)
const pad = (n) => String(n).padStart(2, "0");
const keyOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = (k) => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d); };
const addK = (k, n) => { const d = parse(k); d.setDate(d.getDate() + n); return keyOf(d); };
const wd = (k) => (parse(k).getDay() + 6) % 7; // Pzt=0
const low = (s) => s.toLocaleLowerCase("tr");

const DAYS = [["pazartesi", "pzt"], ["salı", "sal"], ["çarşamba", "çarş", "çar"], ["perşembe", "perş", "per"], ["cuma"], ["cumartesi", "cmt"], ["pazar", "paz"]];
const MONTHS = ["ocak", "şubat", "mart", "nisan", "mayıs", "haziran", "temmuz", "ağustos", "eylül", "ekim", "kasım", "aralık"];
const NUMW = { bir: 1, iki: 2, üç: 3, dört: 4, beş: 5, altı: 6, yedi: 7, sekiz: 8, dokuz: 9, on: 10, yarım: 0.5 };
const SUF = "(?:'?(?:y?[ae]|[dt][ae]|n?[ıiuü]n|[ıiuü]|y?[ıiuü]|ne|na|nda|nde))?";
const dayRe = (i) => DAYS[i].map((x) => x.replace(/ş/g, "ş")).join("|");
// pazar ⊂ pazartesi: sıralama önemli (uzun önce), \b yerine harf olmayan sınır
const B = "(?<![a-zçğıöşü])", E = "(?![a-zçğıöşü])";

const CATS = [
  ["proje", "🎵", /((?<![a-zçğıöşü])ep(?![a-zçğıöşü])|vokal|beat|kayıt|mix|master|şarkı|klip|kod yaz|uygulama|site)/],
  ["takim", "🤝", /(kulüp|topluluk|toplantı|takım|ekip|sunum)/],
  ["saglik", "🩺", /(ilaç|doktor|diş|randevu|hastane|vitamin|kontrol)/],
  ["spor", "🏃", /(koş|spor|antrenman|yürü|egzersiz|fitness|yüz(me|üş)|bisiklet|şınav)/],
  ["ders", "📚", /(ders|sınav|final|vize|büt|konu|ödev|ünite|çalış|soru|deneme|quiz|lab|proje teslim|ingilizce|kitap)/],
  ["ev", "🧹", /(temizl|çamaşır|bulaşık|market|alışveriş|ütü|fatura|çöp|toparla)/],
];
function guessCat(t) { const l = low(t); for (const [c, ic, re] of CATS) if (re.test(l)) return { cat: c, icon: ic }; return { cat: "kisisel", icon: "📌" }; }

// cümle ve parça bölme
export function splitText(text) {
  const out = [];
  for (const sent of String(text).split(/\n+|(?<=[.!?;])\s+/)) {
    let first = true;
    for (const chunk of sent.split(/(?:^|\s)(?:sonra|ardından|daha sonra)\s+/i)) {
      const parts = chunk.split(/,\s*/);
      let cur = "";
      const push = () => { const t = cur.replace(/[.!?;]+$/, "").trim(); if (t.length > 1) { out.push({ text: t, cont: !first }); first = false; } };
      for (const p of parts) {
        const lp = low(p.trim());
        if (cur && /^(önemli|acil|kritik|her biri|her birine|toplam|yaklaşık|tahminen|\d+\s*(saat|sa|dk|dakika))/.test(lp)) cur += ", " + p;
        else { push(); cur = p; }
      }
      push();
    }
  }
  return out;
}

function numOf(s) { if (s == null) return null; s = low(s); if (NUMW[s] != null) return NUMW[s]; const v = parseFloat(s.replace(",", ".")); return isFinite(v) ? v : null; }
const NUM = "(\\d+(?:[.,]\\d+)?|bir|iki|üç|dört|beş|altı|yedi|sekiz|dokuz|on|yarım)";

export function parseOne(raw, ctx) {
  const today = ctx.today;
  let s = " " + raw + " ", l = low(s);
  const it = { raw, imp: false, type: "once", date: null, due: null, time: "", days: [], min: 0, perMin: 0, qty: 0, unit: "", notes: [], unknown: false };
  const cut = (re) => { const m = l.match(re); if (!m) return null; const i = m.index; s = s.slice(0, i) + " " + s.slice(i + m[0].length); l = low(s); return m; };

  // önem
  if (cut(new RegExp(`${B}(önemli|acil|kritik|mutlaka|öncelikli)${E}[^\\s,]*`))) it.imp = true;
  // tekrar
  if (cut(new RegExp(`${B}her\\s+gün${E}|${B}hergün${E}|${B}günlük${E}`))) it.type = "daily";
  if (cut(new RegExp(`${B}(her\\s+)?hafta\\s*içi${E}`))) { it.type = "weekly"; it.days = [0, 1, 2, 3, 4]; }
  if (cut(new RegExp(`${B}(her\\s+)?hafta\\s*sonu${E}`))) { it.type = "weekly"; it.days = [5, 6]; }
  let m = cut(new RegExp(`${B}haftada\\s+${NUM}\\s*(kez|kere|gün|defa)${E}`));
  if (m) { const n = Math.min(7, Math.round(numOf(m[1]))); it.type = "weekly"; it.days = ({ 1: [2], 2: [1, 4], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 3, 4], 6: [0, 1, 2, 3, 4, 5] })[n] || [0, 1, 2, 3, 4, 5, 6]; it.notes.push(`haftada ${n} kez`); }
  // "her salı ve perşembe" / "salı ve perşembe günleri"
  const dayList = [];
  const dayAny = DAYS.map((_, i) => dayRe(i)).sort((a, b) => b.length - a.length).join("|");
  m = cut(new RegExp(`${B}her\\s+((?:(?:${dayAny})(?:[a-zçğıöşü']*)?(?:\\s*(?:,|ve|ile)\\s*)?)+)(?:\\s+günleri)?${E}`));
  if (!m) m = cut(new RegExp(`${B}((?:(?:${dayAny})[a-zçğıöşü']*(?:\\s*(?:,|ve|ile)\\s*)?){2,})\\s*günleri${E}|${B}((?:${dayAny}))[a-zçğıöşü']*\\s+günleri${E}`));
  if (m) {
    const txt = m[1] || m[2] || "";
    const toks = txt.split(/\s*(?:,|ve|ile|\s)\s*/).filter(Boolean);
    for (const tk of toks) { const i = DAYS.findIndex((v) => v.some((n) => tk.startsWith(n) && !(n === "pazar" && tk.startsWith("pazartesi")) && !(n === "cuma" && tk.startsWith("cumartesi")))); if (i >= 0 && !dayList.includes(i)) dayList.push(i); }
    if (dayList.length) { it.type = dayList.length === 7 ? "daily" : "weekly"; it.days = dayList.sort(); }
  }

  // son tarih: "... (y)a kadar"
  const exam = (pre) => {
    if (!ctx.exams?.length) return null;
    const kind = /final/.test(pre) ? "final" : /vize|ara\s*sınav/.test(pre) ? "vize" : /büt/.test(pre) ? "but" : null;
    const cands = ctx.exams.filter((e) => (!kind || e.kind === kind) && e.date >= today);
    const named = cands.filter((e) => e.keys.some((k) => pre.includes(k)));
    const extra = pre.replace(/(final|vize|büt|ara\s*sınav|sınav)[a-zçğıöşü']*|kadar|öncesi(ne)?|önce(sine)?|[^a-zçğıöşü ]/g, " ").trim();
    const pick = (named.length ? named : cands).sort((a, b) => a.date.localeCompare(b.date))[0] || null;
    if (pick && !named.length && extra.length >= 3) pick.unsure = true;
    return pick;
  };
  m = cut(new RegExp(`${B}([a-zçğıöşü0-9 ]{0,24}?)(final|vize|büt[a-zçğıöşü]*|ara\\s*sınav|sınav)[a-zçğıöşü']*\\s+(?:kadar|öncesi(?:ne)?|önce(?:sine)?)${E}`));
  if (m) {
    const e = exam(low(m[0]));
    if (e) { it.due = addK(e.date, -1); it.examId = e.id; it.examLabel = e.label; it.notes.push(e.unsure ? `"${m[0].trim()}" için ${e.label} seçtim, emin değilim` : `${e.label} öncesine kadar`); if (e.unsure) { it.unknown = true; delete e.unsure; } }
    else { it.notes.push("Sınavı Okul'da bulamadım, tarihi elle seç"); it.unknown = true; }
  }
  const dateOf = (txt) => {
    txt = low(txt.trim());
    if (/^bugün/.test(txt)) return today;
    if (/^yarından\s+sonra|^öbür\s*gün/.test(txt)) return addK(today, 2);
    if (/^yarın/.test(txt)) return addK(today, 1);
    if (/^haftaya/.test(txt)) return addK(today, 7);
    if (/^ay\s*sonu/.test(txt)) { const d = parse(today); return keyOf(new Date(d.getFullYear(), d.getMonth() + 1, 0)); }
    if (/^hafta\s*sonu/.test(txt)) { let k = today; while (wd(k) !== 5) k = addK(k, 1); return k; }
    let mm = txt.match(/^(\d+)\s*gün\s*sonra/); if (mm) return addK(today, +mm[1]);
    mm = txt.match(/^(\d{1,2})\s*(ocak|şubat|mart|nisan|mayıs|haziran|temmuz|ağustos|eylül|ekim|kasım|aralık)/);
    if (mm) { const d = parse(today); let y = d.getFullYear(); const mo = MONTHS.indexOf(mm[2]); let k = `${y}-${pad(mo + 1)}-${pad(+mm[1])}`; if (k < today) k = `${y + 1}-${pad(mo + 1)}-${pad(+mm[1])}`; return k; }
    mm = txt.match(/^(\d{1,2})[./](\d{1,2})(?:[./](\d{2,4}))?/);
    if (mm) { const d = parse(today); let y = mm[3] ? (+mm[3] < 100 ? 2000 + +mm[3] : +mm[3]) : d.getFullYear(); let k = `${y}-${pad(+mm[2])}-${pad(+mm[1])}`; if (!mm[3] && k < today) k = `${y + 1}-${pad(+mm[2])}-${pad(+mm[1])}`; return k; }
    for (let i = 0; i < 7; i++) for (const n of DAYS[i]) {
      if (txt.startsWith(n) && !(n === "pazar" && txt.startsWith("pazartesi")) && !(n === "cuma" && txt.startsWith("cumartesi"))) {
        let k = today, guard = 0; while (wd(k) !== i && guard++ < 8) k = addK(k, 1);
        if (/^haftaya/.test(txt)) k = addK(k, 7);
        return k;
      }
    }
    return null;
  };
  const DATE_TOK = `(?:bugün|yarından\\s+sonra|öbür\\s*gün|yarın|haftaya(?:\\s+(?:${dayAny})[a-zçğıöşü']*)?|ay\\s*sonu|hafta\\s*sonu|\\d+\\s*gün\\s*sonra|\\d{1,2}\\s*(?:${MONTHS.join("|")})|\\d{1,2}[./]\\d{1,2}(?:[./]\\d{2,4})?|(?:${dayAny}))[a-zçğıöşü']*`;
  m = cut(new RegExp(`${B}(${DATE_TOK})\\s+(?:kadar|akşamına\\s+kadar|sonuna\\s+kadar)${E}`));
  if (m && !it.due) { const d = dateOf(m[1].replace(/^haftaya\s+/, "haftaya ")); if (d) it.due = d; }
  if (it.type === "once") {
    m = cut(new RegExp(`${B}(${DATE_TOK})(?:\\s+günü)?${E}`));
    if (m) { const d = dateOf(m[1]); if (d) { it.date = d; it.dateSet = true; } }
  }

  // saat
  const part = (txt) => (/akşam|gece/.test(txt) ? "pm" : /öğle(den)?\s*sonra|öğleden sonra/.test(txt) ? "pm" : /sabah/.test(txt) ? "am" : /öğle/.test(txt) ? "noon" : "");
  m = cut(new RegExp(`${B}(?:(sabah|öğleden\\s+sonra|öğle(?:n|yin)?|akşam|gece)\\s+)?(?:saat\\s+)?(\\d{1,2})[:.](\\d{2})(?:'?[dt][ae])?${E}`));
  if (m) { let h = +m[2]; const p = part(m[1] || ""); if (p === "pm" && h < 12) h += 12; it.time = `${pad(h)}:${m[3]}`; }
  else {
    m = cut(new RegExp(`${B}(?:(sabah|öğleden\\s+sonra|öğle(?:n|yin)?|akşam|gece)\\s+)?saat\\s+(\\d{1,2})(?:'?[dt][ae]|'?(?:y?[ae]))?${E}|${B}(sabah|öğleden\\s+sonra|akşam|gece)\\s+(\\d{1,2})(?:'?[dt][ae]|'?(?:y?[ae]))?${E}`));
    if (m) { let h = +(m[2] || m[4]); const p = part(m[1] || m[3] || ""); if ((p === "pm" || (!p && h < 8)) && h < 12) h += 12; if (h <= 24) it.time = `${pad(h % 24)}:00`; }
    else {
      m = cut(new RegExp(`${B}(\\d{1,2})'([dt][ae])${E}`));
      if (m && +m[1] <= 23) { let h = +m[1]; if (h < 8) h += 12; it.time = `${pad(h)}:00`; }
      else if ((m = cut(new RegExp(`${B}(sabah(?:ları)?|öğlen|akşam(?:ları)?|gece(?:leri)?)${E}`)))) it.time = /sabah/.test(m[1]) ? "09:00" : /öğlen/.test(m[1]) ? "13:00" : /akşam/.test(m[1]) ? "20:00" : "22:00";
    }
  }

  // her biri X / adet + birim
  m = cut(new RegExp(`${B}(?:her\\s*biri(?:ne)?|tanesi|her\\s+(?:konu|ünite|bölüm|deneme|parça)(?:ya|ye)?)\\s+${NUM}\\s*(saat|sa|dakika|dk|dak)[a-zçğıöşü]*${E}`));
  if (m) { const v = numOf(m[1]); it.perMin = Math.round(/sa/.test(m[2]) ? v * 60 : v); }
  m = cut(new RegExp(`${B}${NUM}\\s*(konu|ünite|bölüm|deneme|test|parça|şarkı|ödev|soru\\s*seti|föy|slayt|hafta(?:lık)?\\s*konu|ders)[a-zçğıöşü]*${E}`));
  if (m) { it.qty = Math.round(numOf(m[1])); it.unit = m[2].replace(/\s+/g, " "); }
  // süre
  m = cut(new RegExp(`${B}${NUM}\\s*(saat|sa|dakika|dk|dak)[a-zçğıöşü']*${E}|${B}(yarım)\\s+saat[a-zçğıöşü']*${E}`));
  if (m) { if (m[3]) it.min = 30; else { const v = numOf(m[1]); it.min = Math.round(/sa/.test(m[2]) ? v * 60 : v); } }

  // başlık temizliği
  let title = s.replace(/\s+(var|lazım|gerek(iyor)?|yapmam\s+gerek(iyor)?|olmalı|şart)\s*$/i, " ")
    .replace(/^\s*(ve|ile|bir de|ayrıca|bu hafta|bugünlerde)\s+/i, " ")
    .replace(/\s*,\s*,+/g, ",").replace(/\s{2,}/g, " ").replace(/^[\s,:-]+|[\s,:-]+$/g, "");
  if (it.qty && !title.toLocaleLowerCase("tr").includes(it.unit)) title = `${title} (${it.qty} ${it.unit})`.trim();
  if (!title || title.length < 3 || /^(ve|bir|da|de)$/i.test(title)) { it.unknown = true; title = raw.trim(); it.notes.push("Ne yapılacağını tam çıkaramadım"); }
  it.title = title.charAt(0).toLocaleUpperCase("tr") + title.slice(1);

  // tür kararı
  if (it.qty >= 2 && (it.perMin || it.due)) {
    it.kind = "goal";
    it.perMin ||= it.min || 60;
    const verb = title.replace(/\(.*\)/, "").trim();
    const U = it.unit.charAt(0).toLocaleUpperCase("tr") + it.unit.slice(1);
    it.title = it.examLabel ? `${it.examLabel} hazırlığı (${it.qty} ${it.unit})` : (/^(var|çalış|çöz|bitir|yap)?$/i.test(verb) ? `${it.qty} ${it.unit}` : it.title);
    const v = /çöz/.test(low(raw)) ? "çöz" : /oku/.test(low(raw)) ? "oku" : /yaz/.test(low(raw)) ? "yaz" : it.unit === "parça" || it.unit === "şarkı" ? "bitir" : "çalış";
    it.steps = Array.from({ length: it.qty }, (_, i) => `${U} ${i + 1}: ${v}`);
  } else {
    it.kind = "task";
    if (it.type === "once") {
      if (it.due && !it.date) it.date = today; // bugünden başla, son tarihe kadar
      if (!it.date) it.date = today;
    }
    if (!it.min && it.perMin) it.min = it.perMin;
  }
  Object.assign(it, guessCat(raw));
  it.diff = !it.min ? 2 : it.min <= 20 ? 1 : it.min <= 60 ? 2 : 3;
  return it;
}

export function parsePlan(text, ctx) {
  const out = [];
  for (const p of splitText(text)) {
    const it = parseOne(p.text, ctx);
    const prev = out[out.length - 1];
    // "cumartesi beat yap sonra mix'e bak": aynı cümledeki devam parçası önceki tarihi/saati devralır
    if (p.cont && prev && it.kind === "task" && it.type === "once" && !it.dateSet && prev.type === "once") { it.date = prev.date; it.dateSet = prev.dateSet; if (prev.due && !it.due) it.due = prev.due; }
    out.push(it);
  }
  return out;
}

export const SAMPLE = "Cumaya kadar burs başvurusunu bitir, önemli.\nHer salı ve perşembe akşam 8'de 1 saat EP vokal çalış.\nEMT finaline kadar 6 konu var, her biri 2 saat.\nYarın sabah 10'da diş randevusu.\nHaftada 3 kez 30 dk koşu.";
