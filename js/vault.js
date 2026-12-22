// Bir Ben · Özgürlük verisini buluta gitmeden önce telefonda şifreler (AES-GCM, anahtar PIN'den PBKDF2 ile).
// Anahtar sadece bu cihazda durur; PIN'i bilmeyen (sunucu dahil) bulut kopyasını okuyamaz.
const KEY_LS = "birben-fk";
const b64 = (u8) => btoa(String.fromCharCode(...new Uint8Array(u8)));
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
let _key = null;
export async function deriveKey(pin, saltB64) {
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(String(pin)), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", salt: unb64(saltB64), iterations: 210000, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, true, ["encrypt", "decrypt"]);
}
export const newSalt = () => b64(crypto.getRandomValues(new Uint8Array(16)));
export async function remember(key, saltB64) {
  _key = { key, salt: saltB64 };
  try { localStorage.setItem(KEY_LS, JSON.stringify({ salt: saltB64, k: b64(await crypto.subtle.exportKey("raw", key)) })); } catch {}
}
export async function loadKey() {
  if (_key) return _key;
  try {
    const j = JSON.parse(localStorage.getItem(KEY_LS) || "null"); if (!j) return null;
    _key = { salt: j.salt, key: await crypto.subtle.importKey("raw", unb64(j.k), "AES-GCM", true, ["encrypt", "decrypt"]) };
    return _key;
  } catch { return null; }
}
export function forget() { _key = null; try { localStorage.removeItem(KEY_LS); } catch {} }
export async function seal(obj, k) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, k.key, new TextEncoder().encode(JSON.stringify(obj)));
  return { __enc: 1, salt: k.salt, iv: b64(iv), ct: b64(ct) };
}
export async function open(blob, key) {
  const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(blob.iv) }, key, unb64(blob.ct));
  return JSON.parse(new TextDecoder().decode(pt));
}
