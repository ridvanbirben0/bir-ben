import { mergeStates } from "./merge.js";
// Bulut senkronu (Supabase). Tüm uygulama durumu tek bir JSON satırı olarak saklanır.
const SB_URL = "https://nptioymnhqhjahztagzz.supabase.co";
const SB_KEY = "sb_publishable_Bx7dHXwB_SJNhTjn1IX_ng_sx0pWFBy"; // herkese açık anahtar; veriyi RLS korur

export const sb = window.supabase
  ? window.supabase.createClient(SB_URL, SB_KEY, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storageKey: "birben-auth" },
    })
  : null;

export const FN = SB_URL + "/functions/v1/birben";
export async function fn(a, body = null, needAuth = true) {
  const headers = { "Content-Type": "application/json" };
  if (needAuth) {
    const { data } = await sb.auth.getSession();
    const tok = data.session?.access_token;
    if (!tok) throw new Error("Önce buluta giriş yap");
    headers.Authorization = "Bearer " + tok;
  }
  let r;
  try {
    r = await fetch(`${FN}?a=${a}`, { method: body ? "POST" : "GET", headers, body: body ? JSON.stringify(body) : undefined });
  } catch { throw new Error("Sunucuya ulaşılamadı (fonksiyon kurulu mu?)"); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || j.msg || "Sunucu hatası " + r.status);
  return j;
}

export const cloud = { user: null, busy: false, lastSync: 0, error: "", ready: false };
let H = null; // { get, apply, onChange }
let timer = null;

const TR = {
  "Invalid login credentials": "E-posta ya da şifre yanlış",
  "User already registered": "Bu e-postayla zaten hesap var, giriş yap",
  "Email not confirmed": "E-posta henüz onaylanmamış (onay linkine tıkla)",
  "Password should be at least 6 characters.": "Şifre en az 6 karakter olmalı",
  "Failed to fetch": "İnternet bağlantısı yok",
};
const tr = (m) => TR[m] || m;

export function initCloud(handlers) {
  H = handlers;
  if (!sb) { cloud.ready = true; return; }
  sb.auth.getSession().then(({ data }) => {
    cloud.user = data.session?.user || null;
    cloud.ready = true;
    H.onChange();
    if (cloud.user) pull();
  });
  sb.auth.onAuthStateChange((_e, session) => {
    const was = cloud.user?.id;
    cloud.user = session?.user || null;
    if (cloud.user && cloud.user.id !== was) pull();
    H.onChange();
  });
  addEventListener("online", () => cloud.user && pull());
  document.addEventListener("visibilitychange", () => {
    if (!cloud.user) return;
    if (document.hidden) flush();
    else pull();
  });
}

export async function pull() {
  if (!sb || !cloud.user || cloud.busy) return;
  cloud.busy = true;
  try {
    const { data, error } = await sb.from("user_state").select("data, updated_at").eq("user_id", cloud.user.id).maybeSingle();
    if (error) throw error;
    const local = H.get();
    const localMs = local.meta?.updatedAt || 0;
    if (!data) {
      cloud.busy = false;
      if (local.onboarded) await push();
      return;
    }
    const remoteMs = Date.parse(data.updated_at);
    if (H.inbound) data.data = await H.inbound(data.data);
    const firstTimeHere = local.meta?.syncedUser !== cloud.user.id;
    if (firstTimeHere && local.onboarded && remoteMs !== localMs) {
      const useCloud = confirm(
        `Bulutta kayıtlı verilerin var (son güncelleme: ${new Date(remoteMs).toLocaleString("tr-TR")}).\n\n` +
        `TAMAM: buluttaki verileri kullan\nİPTAL: bu telefondaki verileri buluta yükle`
      );
      cloud.busy = false;
      if (useCloud) H.apply(data.data, cloud.user.id);
      else await push();
    } else if (local.onboarded && local.meta?.syncedAt && localMs > local.meta.syncedAt && remoteMs > local.meta.syncedAt && remoteMs !== localMs) {
      // İki cihaz da son senkrondan beri değişmiş: birleştir
      const merged = localMs > remoteMs ? mergeStates(local, data.data) : mergeStates(data.data, local);
      merged.meta = { ...(merged.meta || {}), updatedAt: Date.now(), syncedAt: remoteMs };
      H.apply(merged, cloud.user.id, "merge");
      cloud.busy = false;
      await push();
    } else if (!local.onboarded || remoteMs > localMs) {
      data.data.meta = { ...(data.data.meta || {}), syncedAt: remoteMs };
      H.apply(data.data, cloud.user.id);
      cloud.busy = false;
    } else if (localMs > remoteMs) {
      cloud.busy = false;
      await push();
    } else {
      cloud.busy = false;
    }
    cloud.lastSync = Date.now();
    cloud.error = "";
  } catch (e) {
    cloud.busy = false;
    cloud.error = tr(e.message || String(e));
  }
  H.onChange();
}

export async function push() {
  clearTimeout(timer);
  timer = null;
  if (!sb || !cloud.user) return;
  const st = H.get();
  if (!st.onboarded) return;
  try {
    st.meta.syncedUser = cloud.user.id;
    const body = H.outbound ? await H.outbound(st) : st;
    const { error } = await sb.from("user_state").upsert({
      user_id: cloud.user.id,
      data: body,
      updated_at: new Date(st.meta.updatedAt || Date.now()).toISOString(),
    });
    if (error) throw error;
    st.meta.syncedAt = st.meta.updatedAt || Date.now();
    H.persist?.();
    cloud.lastSync = Date.now();
    cloud.error = "";
  } catch (e) {
    cloud.error = tr(e.message || String(e));
  }
  H.onChange();
}

export function schedulePush() {
  if (!cloud.user) return;
  clearTimeout(timer);
  timer = setTimeout(push, 1500);
}
const flush = () => { if (timer) push(); };

export async function signIn(email, password) {
  const { error } = await sb.auth.signInWithPassword({ email, password });
  if (error) throw new Error(tr(error.message));
}
export async function signUp(email, password) {
  const { data, error } = await sb.auth.signUp({ email, password });
  if (error) throw new Error(tr(error.message));
  return !!data.session; // false => e-posta onayı bekleniyor
}
export async function signOut() {
  await flush();
  await sb.auth.signOut();
}

// Haftalık otomatik bulut yedeği (user_backups tablosu, son 8 kopya)
export const backups = { list: [], error: "", loaded: false };
const noTable = (e) => /user_backups|relation|schema cache/i.test(e?.message || "");
export async function backupIfDue(st, force = false) {
  if (!sb || !cloud.user || !st.onboarded) return false;
  const last = st.meta?.backupAt || 0;
  if (!force && Date.now() - last < 7 * 864e5) return false;
  const d = new Date(), day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  try {
    const { error } = await sb.from("user_backups").upsert({ user_id: cloud.user.id, day, data: H.outbound ? await H.outbound(st) : st });
    if (error) throw error;
    st.meta.backupAt = Date.now(); H.persist?.();
    const { data } = await sb.from("user_backups").select("day").eq("user_id", cloud.user.id).order("day", { ascending: false });
    const old = (data || []).slice(8).map((x) => x.day);
    if (old.length) await sb.from("user_backups").delete().eq("user_id", cloud.user.id).in("day", old);
    backups.error = "";
    return true;
  } catch (e) {
    backups.error = noTable(e) ? "Yedek tablosu yok: Supabase'te step4.sql'i çalıştır" : tr(e.message || String(e));
    return false;
  }
}
export async function listBackups() {
  if (!sb || !cloud.user) return [];
  const { data, error } = await sb.from("user_backups").select("day, created_at").eq("user_id", cloud.user.id).order("day", { ascending: false });
  backups.loaded = true;
  if (error) { backups.error = noTable(error) ? "Yedek tablosu yok: Supabase'te step4.sql'i çalıştır" : tr(error.message); backups.list = []; }
  else { backups.error = ""; backups.list = data || []; }
  return backups.list;
}
export async function fetchBackup(day) {
  const { data, error } = await sb.from("user_backups").select("data").eq("user_id", cloud.user.id).eq("day", day).maybeSingle();
  if (error) throw new Error(tr(error.message));
  return data?.data ? (H.inbound ? await H.inbound(data.data) : data.data) : null;
}
