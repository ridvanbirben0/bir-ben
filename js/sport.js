// Bir Ben · Spor 3.0: öz-değerlendirmeyle program, ekipmana göre hareket seçimi,
// vücut ağırlığı ilerleme basamakları, antrenman sonrası değerlendirmeyle revizyon, hareket bilgisi.
import { EX, GOALS, AVOID } from "./fitness.js";
export { EX };

export const MUSCLES = {
  gogus: "Göğüs", on_omuz: "Ön omuz", yan_omuz: "Yan omuz", arka_omuz: "Arka omuz", trapez: "Trapez",
  biceps: "Pazı (biceps)", triceps: "Arka kol (triceps)", onkol: "Ön kol", sirt: "Sırt (kanat)", bel: "Bel",
  karin: "Karın", yan_karin: "Yan karın", kalca: "Kalça", on_bacak: "Ön bacak", arka_bacak: "Arka bacak", baldir: "Baldır",
};
const M = (p, s = []) => ({ p, s });
// Mevcut hareketlere bilgi ekle, yenilerini tanımla. eq: bw (vücut ağırlığı), db (dambıl), bar (Z bar/halter), pull (barfiks barı), chair (sağlam sandalye/sehpa)
const INFO = {
  pushup: { eq: "bw", en: "push up", m: M(["gogus", "triceps"], ["on_omuz", "karin"]),
    steps: ["Eller omuz genişliğinden biraz açık, vücut başından topuğuna düz bir çizgi.", "Karnını ve kalçanı sık, dirsekleri gövdeye 45° açıyla bük.", "Göğsün yere bir yumruk kalana kadar in.", "Yeri iterek kalk, dirsekleri tam kilitleme."],
    errs: ["Kalçanın düşmesi ya da havaya kalkması", "Dirsekleri tamamen yana açmak (omzu zorlar)", "Yarım tekrar: yeterince inmemek"] },
  db_floor: { eq: "db", en: "dumbbell floor press", m: M(["gogus", "triceps"], ["on_omuz"]),
    steps: ["Sırt üstü yat, dizler bükük, dambıllar göğüs hizasında.", "Dirsekler gövdeye 45° açıyla, kol üst kısmı yere değene kadar in.", "Bir an dur, dambılları yukarı it."], errs: ["Dirseği yere çarpmak", "Bileği geriye kırmak"] },
  db_ohp: { eq: "db", en: "dumbbell shoulder press", m: M(["on_omuz", "yan_omuz", "triceps"], ["trapez", "karin"]),
    steps: ["Dambıllar omuz hizasında, avuçlar öne bakar.", "Karnını sık, belini boşluk yaratacak kadar bükme.", "Dambılları başının üstüne it, en üstte kollar neredeyse düz.", "Kontrollü omuz hizasına indir."], errs: ["Beli aşırı bükmek", "Dambılları öne doğru itmek"] },
  db_lateral: { eq: "db", en: "dumbbell lateral raise", m: M(["yan_omuz"], ["trapez"]),
    steps: ["Ayakta, dambıllar yanında, dirsekler hafif bükük.", "Kolları yana, omuz hizasına kadar kaldır.", "Yavaşça indir."], errs: ["Ağırlığı savurmak", "Omuzları kulağa doğru kaldırmak"] },
  ez_skull: { eq: "bar", en: "ez bar skull crusher", m: M(["triceps"]),
    steps: ["Sırt üstü yat, barı göğüs üstünde düz kolla tut.", "Dirsekleri sabit tutarak barı alnına doğru indir.", "Dirseklerden açarak geri kaldır."], errs: ["Dirsekleri yana açmak", "Barı göğse indirip press yapmak"] },
  db_row: { eq: "db", en: "one arm dumbbell row", m: M(["sirt"], ["biceps", "arka_omuz"]),
    steps: ["Bir el ve diz sandalyede/yatakta, sırt düz.", "Dambılı dirsek kalçana doğru gidecek şekilde çek.", "Kürek kemiğini sık, yavaşça indir."], errs: ["Gövdeyi döndürmek", "Sırtı kamburlaştırmak"] },
  ez_row: { eq: "bar", en: "ez bar bent over row", m: M(["sirt"], ["biceps", "arka_omuz", "bel"]),
    steps: ["Dizler hafif bükük, kalçadan öne eğil, sırt düz.", "Barı göbeğine doğru çek, kürek kemiklerini sık.", "Kontrollü indir."], errs: ["Sırtı yuvarlamak", "Gövdeyle sallanmak"] },
  ez_curl: { eq: "bar", en: "ez bar curl", m: M(["biceps"], ["onkol"]),
    steps: ["Ayakta, bar avuçlar öne bakacak şekilde.", "Dirsekler gövdeye yakın, barı göğse kaldır.", "Yavaşça indir."], errs: ["Gövdeyle sallanmak", "Dirsekleri öne kaçırmak"] },
  db_hammer: { eq: "db", en: "hammer curl", m: M(["biceps", "onkol"]),
    steps: ["Avuçlar birbirine bakar.", "Dirsek sabit, dambılı omza doğru kaldır.", "Kontrollü indir."], errs: ["Savurmak"] },
  db_reardelt: { eq: "db", en: "dumbbell rear delt fly", m: M(["arka_omuz"], ["trapez", "sirt"]),
    steps: ["Kalçadan öne eğil, sırt düz.", "Kolları yana aç, dirsekler hafif bükük.", "Kürek kemiklerini sık, yavaşça indir."], errs: ["Ağır seçip savurmak"] },
  goblet: { eq: "db", en: "goblet squat", m: M(["on_bacak", "kalca"], ["karin", "arka_bacak"]),
    steps: ["Tek dambılı göğsünde dik tut, ayaklar omuz genişliğinde.", "Kalçayı geri ve aşağı it, dizler ayak uçları yönünde.", "Kalça diz hizasına ya da altına insin.", "Topuklardan iterek kalk."], errs: ["Dizlerin içe çökmesi", "Topukların kalkması", "Sırtın yuvarlanması"] },
  db_rdl: { eq: "db", en: "dumbbell romanian deadlift", m: M(["arka_bacak", "kalca"], ["bel"]),
    steps: ["Dambıllar önünde, dizler hafif bükük.", "Kalçanı geri iterek öne eğil, dambıllar bacaklarına yakın.", "Arka bacakta gerilme hissedince dur.", "Kalçayı öne iterek doğrul."], errs: ["Sırtı yuvarlamak", "Squat'a çevirmek (dizleri çok bükmek)"] },
  lunge: { eq: "db", en: "dumbbell lunge", m: M(["on_bacak", "kalca"], ["arka_bacak"]),
    steps: ["Dambıllar yanında, dik dur.", "Bir adım öne at, iki diz de 90° olana kadar in.", "Öndeki ayaktan iterek başa dön."], errs: ["Öndeki dizin içe çökmesi", "Gövdenin öne düşmesi"] },
  split_squat: { eq: "db", en: "dumbbell bulgarian split squat", m: M(["on_bacak", "kalca"], ["arka_bacak"]),
    steps: ["Arka ayak sandalyede, öndeki ayak bir adım ileride.", "Dik inerek arka dizi yere yaklaştır.", "Öndeki topuktan iterek kalk."], errs: ["Öndeki ayağı çok yakına koymak", "Dengeyi kollarla aramak"] },
  calf: { eq: "db", en: "dumbbell calf raise", m: M(["baldir"]),
    steps: ["Parmak uçların bir basamakta ya da yerde.", "Parmak ucuna yüksel, 1 sn tut.", "Yavaşça topuğu indir."], errs: ["Zıplayarak yapmak"] },
  glute_bridge: { eq: "db", en: "dumbbell glute bridge", m: M(["kalca"], ["arka_bacak"]),
    steps: ["Sırt üstü yat, dambılı kalçana koy, dizler bükük.", "Kalçayı sıkarak yukarı kaldır, gövde dizden omza düz.", "Yavaşça indir."], errs: ["Beli aşırı bükmek"] },
  plank: { eq: "bw", en: "plank", m: M(["karin"], ["yan_karin", "on_omuz"]),
    steps: ["Dirsekler omuz altında, vücut düz.", "Karnını ve kalçanı sık, nefes almaya devam et.", "Süre boyunca pozisyonu koru."], errs: ["Kalçanın düşmesi", "Nefesi tutmak"] },
  deadbug: { eq: "bw", en: "dead bug", m: M(["karin"], ["yan_karin"]),
    steps: ["Sırt üstü, kollar tavana, dizler 90°.", "Belini yere bastır.", "Karşı kol ve bacağı yavaşça uzat, geri getir. Tekrar = her taraf."], errs: ["Belin yerden kalkması", "Hızlı yapmak"] },
  hollow: { eq: "bw", en: "hollow body hold", m: M(["karin"]),
    steps: ["Sırt üstü, bel yere yapışık.", "Kolları ve bacakları yerden kaldır.", "Pozisyonu koru; zorsa dizleri bük."], errs: ["Belin kalkması"] },
  jj: { eq: "bw", en: "jumping jacks", m: M(["baldir", "on_omuz"]), steps: ["Zıplayarak bacakları aç, kolları başın üstünde birleştir.", "Tekrar kapat. Tempo yüksek."], errs: [] },
  climber: { eq: "bw", en: "mountain climbers", m: M(["karin"], ["on_bacak", "on_omuz"]), steps: ["Şınav pozisyonu.", "Dizleri sırayla hızlıca göğse çek."], errs: ["Kalçayı çok kaldırmak"] },
  burpee: { eq: "bw", en: "burpee", m: M(["on_bacak", "gogus"], ["karin", "on_omuz"]), steps: ["Çömel, elleri yere koy.", "Ayakları geri at, şınav pozisyonu.", "Ayakları geri getir, zıpla."], errs: ["Formu bozacak kadar hızlanmak"] },
};
const NEW = {
  wall_pushup: { name: "Duvar şınavı", load: "bw", eq: "bw", en: "wall push up", tip: "Duvara bir kol boyu uzakta dur, göğsünü duvara yaklaştır.", m: M(["gogus", "triceps"], ["on_omuz"]),
    steps: ["Duvara karşı, kolların omuz hizasında ve düz.", "Vücudun düz bir çizgi, göğsünü duvara yaklaştır.", "Duvarı iterek geri dön."], errs: ["Kalçayı geri çıkarmak"] },
  knee_pushup: { name: "Dizüstü şınav", load: "bw", eq: "bw", en: "knee push up", tip: "Dizlerden başa düz çizgi.", m: M(["gogus", "triceps"], ["on_omuz", "karin"]),
    steps: ["Dizler yerde, eller omuz genişliğinden biraz açık.", "Dizden başa düz çizgi, karın sıkı.", "Göğsü yere yaklaştır, iterek kalk."], errs: ["Kalçayı kırmak"] },
  decline_pushup: { name: "Ayaklar yüksekte şınav", load: "bw", eq: "chair", en: "decline push up", tip: "Ayaklar sandalye/yatakta, gövde düz.", m: M(["gogus", "on_omuz"], ["triceps"]),
    steps: ["Ayaklarını sandalyeye ya da yatağa koy.", "Gövde düz, normal şınav gibi in ve kalk."], errs: ["Kalçanın düşmesi"] },
  diamond_pushup: { name: "Elmas şınav", load: "bw", eq: "bw", en: "diamond push up", tip: "Eller göğüs altında, baş ve işaret parmakları birleşik.", m: M(["triceps"], ["gogus"]),
    steps: ["Ellerini göğsünün altında elmas şeklinde birleştir.", "Dirsekleri gövdeye yakın tutarak in.", "İterek kalk. Zorsa dizüstü yap."], errs: ["Dirsekleri yana açmak"] },
  pike_pushup: { name: "Pike şınav", load: "bw", eq: "bw", en: "pike push up", tip: "Kalça yukarıda, baş ellerin arasına iner.", m: M(["on_omuz", "triceps"], ["yan_omuz"]),
    steps: ["Şınav pozisyonundan kalçanı yukarı kaldır (ters V).", "Başını ellerin arasına doğru indir.", "İterek geri kalk."], errs: ["Göğse doğru inmek (normal şınava döner)"] },
  chair_dip: { name: "Sandalye dip", load: "bw", eq: "chair", en: "chair dips", tip: "Sırtın sandalyeye yakın, dirsekler geriye.", m: M(["triceps"], ["gogus", "on_omuz"]),
    steps: ["Sandalyenin kenarına ellerinle tutun, kalçan önde.", "Dirsekleri geriye bükerek in (90°'den fazla değil).", "Ellerinden iterek kalk. Dizler bükükse daha kolay."], errs: ["Çok derin inip omzu zorlamak", "Dirsekleri yana açmak"] },
  superman: { name: "Superman", load: "bw", eq: "bw", en: "superman exercise", tip: "Yüzüstü, kol ve bacakları birlikte kaldır, 2 sn tut.", m: M(["bel", "kalca"], ["sirt", "arka_omuz"]),
    steps: ["Yüzüstü uzan, kollar önde.", "Kolları, göğsü ve bacakları aynı anda hafifçe kaldır.", "2 sn tut, yavaşça indir."], errs: ["Boynu geriye kırmak"] },
  snow_angel: { name: "Yüzüstü kar meleği", load: "bw", eq: "bw", en: "prone reverse snow angel", tip: "Yüzüstü, kolları yerden kaldırıp yanlara doğru yay çiz.", m: M(["arka_omuz", "trapez"], ["sirt"]),
    steps: ["Yüzüstü, alın yerde, kollar yanında havada.", "Kolları yerden kaldırarak yanlardan başının üstüne getir.", "Aynı yoldan geri dön, kürek kemikleri sıkı."], errs: ["Kolları yere değdirmek"] },
  dead_hang: { name: "Barda asılma", load: "time", eq: "pull", en: "dead hang", tip: "Omuzlar aktif, sallanmadan asıl.", m: M(["onkol", "sirt"], ["arka_omuz"]),
    steps: ["Barı omuz genişliğinde, avuçlar öne bakacak şekilde tut.", "Ayaklarını yerden kes, sallanmadan asıl.", "Omuzlarını hafifçe aşağı çek (kulağa değmesin)."], errs: ["Sallanmak"] },
  neg_pullup: { name: "Negatif barfiks", load: "bw", eq: "pull", en: "negative pull up", tip: "Sandalyeden zıplayıp en üstte başla, 3-5 sn'de in.", m: M(["sirt", "biceps"], ["arka_omuz", "onkol"]),
    steps: ["Sandalyeye çık, çenen barın üstünde olacak şekilde tutun.", "Ayaklarını kaldır ve 3-5 saniyede yavaşça in.", "Kollar düzleşince bırak, tekrar çık."], errs: ["Hızlı düşmek"] },
  pullup: { name: "Barfiks", load: "bw", eq: "pull", en: "pull up", tip: "Göğsü bara doğru çek, sallanma.", m: M(["sirt", "biceps"], ["arka_omuz", "onkol"]),
    steps: ["Barı omuzdan biraz geniş, avuçlar öne bakacak şekilde tut.", "Kürek kemiklerini aşağı çekerek başla, çenen barı geçene kadar çek.", "Kontrollü tam aşağı in."], errs: ["Bacaklarla sallanarak çıkmak", "Yarım tekrar"] },
  hang_knee: { name: "Barda diz çekme", load: "bw", eq: "pull", en: "hanging knee raise", tip: "Asılıyken dizleri göğse çek, sallanma.", m: M(["karin"], ["yan_karin", "onkol"]),
    steps: ["Bara asıl.", "Dizlerini göğsüne doğru çek, karnını sık.", "Yavaşça indir, sallanma."], errs: ["Savrularak yapmak"] },
  chair_squat: { name: "Sandalyeye otur-kalk", load: "bw", eq: "bw", en: "chair squat", tip: "Sandalyeye dokun, oturmadan kalk.", m: M(["on_bacak", "kalca"]),
    steps: ["Sandalyenin önünde, ayaklar omuz genişliğinde.", "Kalçayı geri iterek sandalyeye dokunana kadar in.", "Oturmadan topuklardan iterek kalk."], errs: ["Dizlerin içe çökmesi"] },
  bw_squat: { name: "Squat (vücut ağırlığı)", load: "bw", eq: "bw", en: "bodyweight squat", tip: "Kalça diz hizasına insin, topuklar yerde.", m: M(["on_bacak", "kalca"], ["arka_bacak"]),
    steps: ["Ayaklar omuz genişliğinde, kollar önde.", "Kalçayı geri ve aşağı it, kalça diz hizasına insin.", "Topuklardan iterek kalk."], errs: ["Topukların kalkması", "Dizlerin içe çökmesi"] },
  bss_bw: { name: "Bulgarian split squat (vücut ağırlığı)", load: "bw", eq: "chair", en: "bodyweight bulgarian split squat", tip: "Arka ayak sandalyede. Tekrar = her bacak.", m: M(["on_bacak", "kalca"], ["arka_bacak"]),
    steps: ["Arka ayağını sandalyeye koy, öndeki ayak bir adım ileride.", "Dik inerek arka dizi yere yaklaştır.", "Öndeki topuktan iterek kalk."], errs: ["Öndeki dizin içe kaçması"] },
  rev_lunge: { name: "Geri lunge", load: "bw", eq: "bw", en: "reverse lunge", tip: "Geriye adım at, iki diz 90°. Tekrar = her bacak.", m: M(["on_bacak", "kalca"], ["arka_bacak"]),
    steps: ["Dik dur, bir ayağınla geriye adım at.", "İki diz 90° olana kadar in.", "Öndeki ayaktan iterek başa dön."], errs: ["Gövdeyi öne düşürmek"] },
  bw_bridge: { name: "Glute bridge (vücut ağırlığı)", load: "bw", eq: "bw", en: "glute bridge", tip: "Kalçayı sıkarak kaldır, 1 sn tut.", m: M(["kalca"], ["arka_bacak"]),
    steps: ["Sırt üstü, dizler bükük, ayaklar kalçaya yakın.", "Kalçayı sıkarak kaldır, dizden omza düz çizgi.", "1 sn tut, yavaşça indir."], errs: ["Belden kaldırmak"] },
  sl_bridge: { name: "Tek bacak glute bridge", load: "bw", eq: "bw", en: "single leg glute bridge", tip: "Bir bacak havada. Tekrar = her bacak.", m: M(["kalca"], ["arka_bacak", "karin"]),
    steps: ["Glute bridge pozisyonunda bir bacağını uzat.", "Yerdeki topuktan iterek kalçayı kaldır.", "Kalça yana yatmasın."], errs: ["Kalçanın bir yana düşmesi"] },
  bw_calf: { name: "Calf raise (vücut ağırlığı)", load: "bw", eq: "bw", en: "calf raise", tip: "Basamakta yaparsan daha etkili.", m: M(["baldir"]),
    steps: ["Parmak uçların basamakta, bir yere tutun.", "Parmak ucuna yüksel, 1 sn tut.", "Topukları basamaktan aşağı indir."], errs: ["Zıplamak"] },
  side_plank: { name: "Yan plank", load: "time", eq: "bw", en: "side plank", tip: "Dirsek omuz altında, kalça düşmesin. Süre = her taraf.", m: M(["yan_karin"], ["karin", "kalca"]),
    steps: ["Yan yat, dirsek omuz altında.", "Kalçayı kaldır, başından ayağına düz çizgi.", "Süre bitince diğer tarafa geç. Zorsa dizler yerde."], errs: ["Kalçanın sarkması"] },
  bird_dog: { name: "Bird dog", load: "bw", eq: "bw", en: "bird dog exercise", tip: "Karşı kol ve bacak uzanır, bel sabit. Tekrar = her taraf.", m: M(["karin", "bel"], ["kalca"]),
    steps: ["Dört ayak pozisyonu, eller omuz altında.", "Karşı kol ve bacağı uzat, 2 sn tut.", "Geri getir, diğer tarafa geç."], errs: ["Belin çukurlaşması"] },
};
Object.assign(EX, NEW);
for (const [k, v] of Object.entries(INFO)) if (EX[k]) Object.assign(EX[k], v);
EX.wall_sit = { name: "Duvarda oturma", load: "time", eq: "bw", en: "wall sit", tip: "Sırt duvarda, dizler 90°.", m: M(["on_bacak"], ["kalca"]), steps: ["Sırtını duvara daya, dizler 90° olana kadar kay.", "Süre boyunca tut."], errs: ["Dizlerin ayak ucunu çok geçmesi"] };

// Vücut ağırlığı ilerleme basamakları: kolaydan zora
export const LADDERS = {
  push: ["wall_pushup", "knee_pushup", "pushup", "decline_pushup"],
  squat: ["chair_squat", "bw_squat", "bss_bw"],
  pull: ["dead_hang", "neg_pullup", "pullup"],
  bridge: ["bw_bridge", "sl_bridge"],
  tri: ["chair_dip", "diamond_pushup"],
  lungebw: ["rev_lunge", "bss_bw"],
  pike: ["snow_angel", "pike_pushup"],
};
export const ladderOf = (key) => Object.entries(LADDERS).find(([, l]) => l.includes(key))?.[0] || null;
export const easier = (key) => { const l = LADDERS[ladderOf(key)]; const i = l ? l.indexOf(key) : -1; return i > 0 ? l[i - 1] : null; };
export const harder = (key) => { const l = LADDERS[ladderOf(key)]; const i = l ? l.indexOf(key) : -1; return l && i < l.length - 1 ? l[i + 1] : null; };

// Hareket yuvaları: ekipmana göre ilk uygun aday seçilir ("L:x" = basamak)
const SLOTS = {
  push_h: ["db_floor", "L:push"], push_h2: ["L:push", "db_floor"], push_v: ["db_ohp", "L:pike"],
  pull_h: ["db_row", "ez_row", "L:pull", "snow_angel"], pull_h2: ["ez_row", "db_row", "superman"], pull_v: ["L:pull", "db_reardelt", "snow_angel"],
  squat: ["goblet", "L:squat"], lunge: ["lunge", "split_squat", "L:lungebw"], hinge: ["db_rdl", "L:bridge"], bridge: ["glute_bridge", "L:bridge"],
  calf: ["calf", "bw_calf"], shoulder: ["db_lateral", "L:pike"], rear: ["db_reardelt", "snow_angel"],
  bi: ["ez_curl", "db_hammer"], bi2: ["db_hammer", "ez_curl"], tri: ["ez_skull", "L:tri"],
  core: ["plank", "deadbug"], core2: ["deadbug", "hang_knee", "hollow"], core3: ["side_plank", "bird_dog"], back: ["superman", "bird_dog"],
};
const SPLITS3 = {
  2: [["Tüm vücut A", ["squat", "push_h", "pull_h", "hinge", "shoulder", "core"]], ["Tüm vücut B", ["lunge", "push_v", "pull_v", "bridge", "bi", "tri", "core2"]]],
  3: [["Tüm vücut A", ["squat", "push_h", "pull_h", "hinge", "shoulder", "core"]], ["Tüm vücut B", ["lunge", "push_v", "pull_v", "bridge", "bi", "tri", "core2"]], ["Tüm vücut C", ["squat", "push_h2", "pull_h2", "hinge", "rear", "core3"]]],
  4: [["Üst vücut A", ["push_h", "pull_h", "push_v", "bi", "tri"]], ["Alt vücut A", ["squat", "hinge", "lunge", "calf", "core"]], ["Üst vücut B", ["push_h2", "pull_v", "shoulder", "rear", "bi2"]], ["Alt vücut B", ["lunge", "bridge", "squat", "calf", "core2"]]],
  5: [["İtiş günü", ["push_h", "push_v", "push_h2", "shoulder", "tri"]], ["Çekiş günü", ["pull_h", "pull_v", "rear", "bi", "back"]], ["Bacak günü", ["squat", "hinge", "lunge", "calf", "core"]], ["Üst vücut", ["push_h2", "pull_h2", "push_v", "bi2", "tri"]], ["Alt vücut + karın", ["lunge", "bridge", "squat", "calf", "core2", "core3"]]],
};
const AVOID3 = {
  omuz: ["db_ohp", "db_lateral", "ez_skull", "pike_pushup", "chair_dip", "decline_pushup", "pullup", "neg_pullup"], dirsek: ["ez_skull", "ez_curl", "chair_dip", "diamond_pushup"],
  bilek: ["pushup", "knee_pushup", "decline_pushup", "diamond_pushup", "ez_curl", "pike_pushup", "climber", "burpee"], boyun: [],
  bel: ["db_rdl", "ez_row", "burpee", "superman"], kalca: ["lunge", "split_squat", "bss_bw", "rev_lunge"],
  diz: ["lunge", "split_squat", "bss_bw", "rev_lunge", "goblet", "bw_squat", "jj", "burpee", "wall_sit"], ayak: ["calf", "bw_calf", "jj", "burpee"],
};
for (const [r, l] of Object.entries(AVOID3)) AVOID[r] = [...new Set([...(AVOID[r] || []), ...l])];
export const avoidKeys = (inj = {}) => new Set(Object.keys(inj).flatMap((r) => AVOID3[r] || []));
const hasEq = (eq, key) => { const e = EX[key]?.eq || "bw"; return e === "bw" || !!eq[e]; };
const MIN_EX3 = { 20: 3, 30: 4, 45: 5, 60: 6 };
const round05 = (x) => Math.round(x * 2) / 2;
export const EXP = ["Hiç ya da çok uzun süredir yapmadım", "Ara sıra yapıyorum", "Düzenli yapıyorum (3+ ay)", "Uzun süredir düzenli (1+ yıl)"];
export const STR = ["Zorlanırım", "Normal", "Rahatım"];
export const CARDIO = ["Çabuk nefes nefese kalırım", "Orta", "Rahatım"];

function startRung(lad, pr) {
  const L = LADDERS[lad], s = pr.str, x = pr.exp;
  let i = { push: [0, 1, 2][s] + (x >= 2 ? 1 : 0), squat: [0, 1, 1][s] + (x >= 2 && s >= 1 ? 1 : 0), pull: [0, 0, 1][s] + (x >= 3 && s === 2 ? 1 : 0), bridge: s === 2 ? 1 : 0, tri: s === 2 && x >= 2 ? 1 : 0, lungebw: s === 2 && x >= 2 ? 1 : 0, pike: s >= 1 || x >= 2 ? 1 : 0 }[lad] ?? 0;
  if (lad === "push" && i === 3 && !pr.eq.chair) i = 2;
  return L[Math.min(L.length - 1, Math.max(0, i))];
}
function pick(slot, pr, used, av) {
  for (const c of SLOTS[slot]) {
    const key = c.startsWith("L:") ? startRung(c.slice(2), pr) : c;
    const tries = c.startsWith("L:") ? [key, ...LADDERS[c.slice(2)].filter((k) => k !== key)] : [key];
    for (const k of tries) if (hasEq(pr.eq, k) && !av.has(k) && !used.includes(k)) return k;
  }
  return null;
}
function startWeight(key, pr) {
  // Kendi değerlendirmesinden kabaca başlangıç; ilk antrenmanda ayarlanır ve uygulama öğrenir.
  const press = [5, 8, 12][pr.str] + (pr.exp >= 2 ? 2 : 0), row = [7, 11, 16][pr.str] + (pr.exp >= 2 ? 3 : 0), bar = pr.barW || 7;
  const db = (x) => Math.max(1, round05(x)), bb = (x) => Math.max(bar, round05(x));
  return { db_floor: db(press * 1.3), db_ohp: db(press), db_lateral: db(press * 0.35), ez_skull: bb(press * 1.4), db_row: db(row), ez_row: bb(row * 1.8),
    ez_curl: bb(row * 1.1), db_hammer: db(row * 0.55), db_reardelt: db(row * 0.3), goblet: db(row * 1.2), db_rdl: db(row), lunge: db(row * 0.5),
    split_squat: db(row * 0.4), calf: db(row * 0.7), glute_bridge: db(row * 1.1) }[key] || 0;
}
export function planEntry(key, pr, goal) {
  const g = GOALS[goal] || GOALS.kas, ex = EX[key], sets = pr.exp === 0 ? 2 : pr.exp >= 3 ? 4 : 3;
  if (ex.load === "time") {
    const base = key === "dead_hang" ? [15, 20, 30][pr.str] : key === "side_plank" ? [15, 25, 35][pr.str] : [20, 30, 45][Math.max(pr.str, pr.cardio)];
    return { key, sets: Math.min(3, sets), target: base, rest: 45 };
  }
  if (ex.load === "bw") {
    const each = ["deadbug", "bird_dog", "rev_lunge", "bss_bw", "sl_bridge"].includes(key);
    const lo = key === "neg_pullup" ? 3 : key === "pullup" ? 3 : each ? 6 : 8, hi = key === "neg_pullup" ? 5 : key === "pullup" ? 6 : each ? 10 : 12;
    return { key, sets, repMin: lo, repMax: hi, rest: Math.max(45, g.rest - 15) };
  }
  const iso = ["calf", "db_lateral", "db_reardelt"].includes(key);
  return { key, sets, repMin: iso ? 12 : g.repMin, repMax: iso ? 15 : g.repMax, weight: startWeight(key, pr), rest: g.rest };
}
// pr: { goal, exp 0-3, str 0-2, cardio 0-2, eq:{db,bar,pull,chair}, days:[...], minutes, injuries:{}, barW }
export function generateProgram3(pr) {
  const n = Math.min(5, Math.max(2, pr.days.length)), av = avoidKeys(pr.injuries);
  const cap = MIN_EX3[pr.minutes] || 5, g = GOALS[pr.goal] || GOALS.kas;
  const workouts = SPLITS3[n].map(([name, slots], i) => {
    const used = [];
    for (const s of slots) { if (used.length >= cap) break; const k = pick(s, pr, used, av); if (k) used.push(k); }
    const exercises = used.map((k) => planEntry(k, pr, pr.goal));
    if (g.finisher && pr.minutes >= 30) {
      const fin = [["jj", "climber", "burpee"][pr.cardio], "jj", "climber"].find((k) => !av.has(k));
      if (fin) exercises.push({ key: fin, sets: 3, target: [20, 30, 40][pr.cardio], rest: 20 });
    }
    return { id: "w" + i, name, exercises };
  });
  return { v: 3, createdAt: Date.now(), goal: pr.goal, level: pr.exp >= 3 ? 2 : pr.exp >= 2 ? 1 : 0, days: [...pr.days].sort(), next: 0, workouts, minutes: pr.minutes, injuries: pr.injuries || {}, eq: pr.eq };
}

// Değerlendirme: kolay | tam | zor | yok
export const RATES = { kolay: "😎 Kolaydı", tam: "👌 Tam kıvamında", zor: "😮‍💨 Zordu", yok: "🙅 Yapamadım" };
export const OVERALL = { kolay: "Çok kolaydı", iyi: "İyiydi", zor: "Zorladı", agir: "Fazla ağırdı" };
export function guessRate(plan, sets) {
  const done = sets.filter((s) => s.done);
  if (!done.length) return "yok";
  const load = EX[plan.key].load;
  if (load === "time") { if (done.length < plan.sets) return "zor"; return done.every((s) => (+s.r || 0) >= plan.target) ? "tam" : "zor"; }
  if (done.length < plan.sets || done.some((s) => (+s.r || 0) < plan.repMin)) return done.some((s) => (+s.r || 0) >= plan.repMin) ? "zor" : "yok";
  return "tam";
}
export function revise(program, workoutId, logs, rates = {}, overall = "iyi") {
  const changes = [], name = (k) => EX[k]?.name || k;
  const all = (key) => program.workouts.flatMap((w) => w.exercises.filter((e) => e.key === key));
  for (const log of logs) {
    const key = log.key, r = rates[key]; if (!r) continue;
    const targets = all(key); const e = targets[0]; if (!e) continue;
    const done = log.sets.filter((s) => s.done), load = EX[key].load;
    const hitTop = done.length >= e.sets && done.every((s) => (+s.r || 0) >= (load === "time" ? e.target : e.repMax));
    if (load === "time") {
      const d = r === "kolay" ? 10 : r === "tam" && hitTop ? 5 : r === "yok" ? -10 : 0;
      const up = harder(key);
      if (up && r === "kolay" && e.target >= 40) { targets.forEach((t) => Object.assign(t, planEntry(up, { str: 0, exp: 1, cardio: 0, eq: {} }, program.goal), { sets: t.sets })); changes.push(`${name(key)} → ${name(up)} (bir basamak zor)`); continue; }
      if (d) { const nt = Math.max(10, e.target + d); targets.forEach((t) => (t.target = nt)); changes.push(`${name(key)}: ${e.target} → ${nt} sn`); }
      continue;
    }
    if (load === "bw") {
      const up = harder(key), down = easier(key);
      if ((r === "kolay" || (r === "tam" && hitTop)) && e.repMax >= 15 && up) {
        targets.forEach((t) => Object.assign(t, { key: up, repMin: 6, repMax: 10 })); changes.push(`${name(key)} → ${name(up)} (bir basamak zor, 6-10 tekrar)`); continue;
      }
      if (r === "yok" && down) { targets.forEach((t) => Object.assign(t, { key: down, repMin: 8, repMax: 12 })); changes.push(`${name(key)} → ${name(down)} (bir basamak kolay)`); continue; }
      if (r === "kolay") { targets.forEach((t) => { t.repMin += 2; t.repMax += 2; }); changes.push(`${name(key)}: hedef ${e.repMin}-${e.repMax} tekrar`); }
      else if (r === "tam" && hitTop) { targets.forEach((t) => { t.repMin += 1; t.repMax += 2; }); changes.push(`${name(key)}: hedef ${e.repMin}-${e.repMax} tekrar`); }
      else if (r === "yok") { targets.forEach((t) => { t.repMin = Math.max(3, t.repMin - 2); t.repMax = Math.max(t.repMin + 2, t.repMax - 2); }); changes.push(`${name(key)}: hedef ${e.repMin}-${e.repMax} tekrar`); }
      continue;
    }
    const usedW = Math.max(0, ...done.map((s) => +s.w || 0)) || e.weight || 0;
    const step = load === "bar" ? 2.5 : usedW < 10 ? 1 : 2;
    let nw = usedW;
    if (r === "kolay") nw = usedW + step * (hitTop ? 2 : 1);
    else if (r === "tam" && hitTop) nw = usedW + step;
    else if (r === "yok") nw = Math.max(1, usedW * 0.85);
    nw = round05(nw);
    const was = e.weight || usedW;
    if (nw !== e.weight) { targets.forEach((t) => (t.weight = nw)); if (nw !== was) changes.push(`${name(key)}: ${was} → ${nw} kg`); }
  }
  const wk = program.workouts.find((w) => w.id === workoutId);
  if (wk && overall === "agir") { wk.exercises.forEach((e) => (e.sets = Math.max(2, e.sets - 1))); changes.push(`${wk.name}: setler 1 azaldı (fazla ağırdı)`); }
  if (wk && overall === "kolay") { wk.exercises.slice(0, 2).forEach((e) => (e.sets = Math.min(5, e.sets + 1))); changes.push(`${wk.name}: ilk iki harekete +1 set`); }
  return changes;
}
export const videoUrl = (key) => `https://www.youtube.com/results?search_query=${encodeURIComponent((EX[key]?.en || EX[key]?.name || key) + " proper form")}`;

// Basit kas haritası (ön + arka). Kendi çizimimiz.
export function muscleMap(p = [], s = []) {
  const col = (m) => (p.includes(m) ? "var(--acc)" : s.includes(m) ? "rgba(255,176,59,.45)" : "var(--line2)");
  const base = "var(--card2, #2a3142)";
  const body = (x) => `<g transform="translate(${x},0)"><circle cx="60" cy="18" r="13" fill="${base}"/><rect x="54" y="30" width="12" height="8" fill="${base}"/>
    <rect x="38" y="38" width="44" height="74" rx="12" fill="${base}"/><rect x="20" y="44" width="16" height="70" rx="8" fill="${base}"/><rect x="84" y="44" width="16" height="70" rx="8" fill="${base}"/>
    <rect x="40" y="110" width="19" height="104" rx="9" fill="${base}"/><rect x="61" y="110" width="19" height="104" rx="9" fill="${base}"/></g>`;
  const E = (cx, cy, rx, ry, m) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${col(m)}"><title>${MUSCLES[m]}</title></ellipse>`;
  const front = [E(34, 50, 8, 8, "on_omuz"), E(86, 50, 8, 8, "on_omuz"), E(27, 54, 5, 7, "yan_omuz"), E(93, 54, 5, 7, "yan_omuz"), E(50, 60, 11, 9, "gogus"), E(70, 60, 11, 9, "gogus"),
    E(28, 76, 6, 11, "biceps"), E(92, 76, 6, 11, "biceps"), E(27, 100, 5, 12, "onkol"), E(93, 100, 5, 12, "onkol"), `<rect x="51" y="72" width="18" height="36" rx="6" fill="${col("karin")}"><title>Karın</title></rect>`,
    E(45, 88, 4, 14, "yan_karin"), E(75, 88, 4, 14, "yan_karin"), E(49, 145, 9, 26, "on_bacak"), E(71, 145, 9, 26, "on_bacak"), E(49, 192, 6, 14, "baldir"), E(71, 192, 6, 14, "baldir")].join("");
  const back = [`<polygon points="48,34 72,34 80,48 40,48" fill="${col("trapez")}"><title>Trapez</title></polygon>`, E(34, 52, 8, 8, "arka_omuz"), E(86, 52, 8, 8, "arka_omuz"), E(27, 55, 5, 7, "yan_omuz"), E(93, 55, 5, 7, "yan_omuz"),
    E(48, 74, 10, 18, "sirt"), E(72, 74, 10, 18, "sirt"), E(28, 76, 6, 12, "triceps"), E(92, 76, 6, 12, "triceps"), E(27, 100, 5, 12, "onkol"), E(93, 100, 5, 12, "onkol"),
    `<rect x="52" y="94" width="16" height="16" rx="5" fill="${col("bel")}"><title>Bel</title></rect>`, E(49, 122, 11, 10, "kalca"), E(71, 122, 11, 10, "kalca"),
    E(49, 156, 9, 22, "arka_bacak"), E(71, 156, 9, 22, "arka_bacak"), E(49, 194, 7, 15, "baldir"), E(71, 194, 7, 15, "baldir")].join("");
  return `<svg viewBox="0 0 250 222" width="100%" style="max-width:320px;display:block;margin:0 auto" role="img" aria-label="Çalışan kaslar">
    ${body(0)}<g>${front}</g>${body(130)}<g transform="translate(130,0)">${back}</g>
    <text x="60" y="221" text-anchor="middle" font-size="10" fill="var(--muted)">Ön</text><text x="190" y="221" text-anchor="middle" font-size="10" fill="var(--muted)">Arka</text></svg>`;
}
