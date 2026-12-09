// Bir Ben · Engel analizi: söylenen sebep gerçekten engel mi, verilerle karşılaştır (COM-B), sonra eğer–o zaman planı (WOOP)
export const COMB = {
  vakit: { tag: "Fırsat · zaman", color: "var(--info)" },
  telefon: { tag: "Fırsat · ortam", color: "var(--info)" },
  enerji: { tag: "Kapasite · beden", color: "var(--ok)" },
  unutma: { tag: "Kapasite · hafıza", color: "var(--ok)" },
  baslama: { tag: "Motivasyon · alışkanlık", color: "var(--acc)" },
  mukemmel: { tag: "Motivasyon · kaygı", color: "var(--acc)" },
  motivasyon: { tag: "Motivasyon · istek", color: "var(--acc)" },
};
// Gerçek engele göre strateji
export const STRATEGY = {
  vakit: "Vakit gerçekten azsa: işi 10–15 dakikalık bir parçaya indir ve haftada 2 sabit boşluğa bağla.",
  telefon: "Telefonu başka odaya bırak ya da işe başlamadan Odak modunu aç. Ortamı değiştirmek, iradeden daha güçlüdür.",
  enerji: "Bu işi enerjinin yüksek olduğu saate koy; yorgun saatlere sadece 5 dakikalık hazırlık bırak.",
  unutma: "Belirli bir gün ve saate bağla; o saatte bildirim gelsin.",
  baslama: "İlk adımı gülünç derecede küçült (5–10 dk). Başlamak, devam etmekten zordur.",
  mukemmel: "'Kötü ama bitmiş' ilk versiyonu hedefle. Bitmiş bir taslak, mükemmel bir plandan değerlidir.",
  motivasyon: "Bunu neden istediğini tek cümleyle yaz ve plana bağla. Hâlâ anlamlı gelmiyorsa listeden çıkarmak da bir karardır.",
};
export const SITUATIONS = ["Eve gelince", "Akşam yemeğinden sonra", "Dersten çıkınca", "Kahvaltıdan sonra", "Yatmadan 1 saat önce"];

const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
const h1 = (m) => (m / 60).toFixed(1).replace(".", ",");
// ctx: { tasks: {plan, done} | null, evenings: {free, total, freeMin}, social: dk|null, sleep: dk|null, sleepGoal: sa }
export function evidence(blocker, ctx) {
  const facts = [], t = ctx.tasks;
  let verdict = "unknown", question = "", options = [];
  const taskFact = () => { if (t && t.plan) facts.push(`Son 14 günde bu iş için ${t.plan} planlı günün vardı, ${t.done} tanesinde yaptın (%${pct(t.done, t.plan)}).`); };
  if (blocker === "vakit") {
    if (ctx.evenings) facts.push(`Önümüzdeki 7 akşamın ${ctx.evenings.free} tanesinde 18:00–23:00 arası en az 1,5 saat boşluk görünüyor (toplam ~${h1(ctx.evenings.freeMin)} saat).`);
    if (ctx.social != null) facts.push(`Sosyal medyada günde ortalama ${Math.round(ctx.social)} dakika geçiriyorsun.`);
    taskFact();
    const roomy = (ctx.evenings?.free || 0) >= 3 || (ctx.social || 0) >= 60;
    verdict = ctx.evenings ? (roomy ? "doubt" : "real") : "unknown";
    question = verdict === "doubt" ? "Takvimin bu hafta birkaç akşam boş gösteriyor. Gerçekten vakit mi yok, yoksa bu işe başlamak mı zor geliyor?"
      : verdict === "real" ? "Akşamların gerçekten dolu görünüyor. Bu işi küçültüp haftada bir iki kısa boşluğa sığdırmayı denesek?"
      : "Takvimine ders ve rutin işlerini ekledikçe bunu daha net görebilirim. Şimdilik sen ne dersin, gerçekten vakit mi?";
    options = [["vakit", "Evet, gerçekten vaktim yok"], ["baslama", "Aslında başlamak zor"], ["enerji", "O saatlerde çok yorgunum"], ["motivasyon", "Çok da istemiyorum aslında"]];
  } else if (blocker === "enerji") {
    if (ctx.sleep != null) facts.push(`Son gecelerde ortalama ${h1(ctx.sleep)} saat uyumuşsun; hedefin ${String(ctx.sleepGoal).replace(".", ",")} saat.`);
    taskFact();
    if (ctx.sleep == null) { verdict = "unknown"; question = "Henüz uyku kaydın yok. Birkaç gece 'Yatıyorum / Uyandım' dersen enerjinin gerçekten düşük olup olmadığını birlikte görürüz. Şimdilik: yorgunluk belli saatlerde mi oluyor?"; }
    else if (ctx.sleep >= ctx.sleepGoal * 60 - 30) { verdict = "doubt"; question = "Uykun hedefine yakın görünüyor. Yorgunluk günün belli saatlerinde mi oluyor, yoksa bu iş sana ağır mı geliyor?"; }
    else { verdict = "real"; question = "Uykun hedefinin altında; enerji eksikliği gerçek bir engel olabilir. Önce uykuyu toparlamak bu işi de kolaylaştırır. Bu işi yine de sabah gibi daha dinç bir saate almak ister misin?"; }
    options = [["enerji", "Evet, gerçekten enerjim yok"], ["baslama", "Ağır geliyor, başlayamıyorum"], ["vakit", "Enerji değil, zamanlama"], ["motivasyon", "Canım istemiyor aslında"]];
  } else if (blocker === "baslama" || blocker === "mukemmel") {
    taskFact();
    if (!t || !t.plan) { verdict = "doubt"; facts.push("Bu iş için takviminde ayrılmış belirli bir gün ya da saat yok."); question = "Belki sorun başlamak değil de ne zaman yapacağının belli olmaması? Belirli bir gün ve saate bağlasak başlar mısın?"; }
    else if (t.done / t.plan >= 0.5) { verdict = "doubt"; question = `Aslında başlıyorsun: planlı günlerin yarısından fazlasında yaptın. Belki engel başlamak değil, sürdürmek. Ne dersin?`; }
    else { verdict = "real"; question = blocker === "mukemmel" ? "Bu işin 'kötü ama bitmiş' ilk hali nasıl olurdu? 15 dakikada yapılabilecek en basit versiyonu?" : "Başlamak gerçekten zor görünüyor. İlk adım fazla büyük olabilir mi?"; }
    options = [[blocker, blocker === "mukemmel" ? "Evet, mükemmel olmayınca başlamıyorum" : "Evet, ilk adım çok büyük geliyor"], ["unutma", "Ne zaman yapacağım belli değil"], ["vakit", "O günler uymuyor"], ["motivasyon", "Çok istemiyorum aslında"]];
  } else if (blocker === "telefon") {
    if (ctx.social != null) facts.push(`Sosyal medyada günde ortalama ${Math.round(ctx.social)} dakika geçiriyorsun.`);
    taskFact();
    verdict = ctx.social == null ? "unknown" : ctx.social >= 60 ? "real" : "doubt";
    question = verdict === "real" ? "Telefon gerçekten zaman alıyor görünüyor. Bu işe başlarken telefonu başka odaya bırakmayı dener misin?"
      : verdict === "doubt" ? "Sosyal medya süren düşük görünüyor. Dikkatini dağıtan telefon mu, yoksa işin kendisi mi sıkıcı geliyor?"
      : "Özgürlük bölümünde sosyal medyayı takip edersen bunu verilerle görürüz. Şimdilik: telefon mu, işin kendisi mi?";
    options = [["telefon", "Evet, telefon dağıtıyor"], ["baslama", "İşin kendisi başlaması zor"], ["motivasyon", "Çok istemiyorum aslında"]];
  } else if (blocker === "unutma") {
    taskFact();
    verdict = t && t.time ? "doubt" : "real";
    question = verdict === "real" ? "Bu işin belirli bir saati yok; unutman çok doğal. Bir gün ve saate bağlayıp bildirim kuralım mı?"
      : "Saatli bir hatırlatman zaten var. Bildirim geldiğinde ne oluyor; görüyor ama erteliyor musun?";
    options = [["unutma", "Evet, gerçekten unutuyorum"], ["baslama", "Görüyorum ama erteliyorum"], ["motivasyon", "Çok istemiyorum aslında"]];
  } else {
    taskFact();
    verdict = "unknown";
    question = "Bu hâlâ gerçekten istediğin bir şey mi, yoksa 'yapmalıyım' dediğin bir şey mi?";
    options = [["motivasyon", "İstiyorum ama heves gelmiyor"], ["baslama", "İstiyorum, başlamak zor"], ["birak", "Aslında istemiyorum, listeden çıkar"]];
  }
  return { facts, verdict, question, options };
}
export function planSentence(p, title) {
  const when = p.mode === "durum" ? (p.situation || "").toLocaleLowerCase("tr") : `${p.daysTxt || ""}${p.time ? " " + p.time + "'de" : ""}`;
  return `Eğer ${when.trim() || "…"}${p.mode === "durum" ? "" : ""}, o zaman ${p.step || title} (${p.min || 10} dk).`;
}
