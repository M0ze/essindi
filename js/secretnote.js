// One-off secret notes. All local: PBKDF2-SHA256 key derivation + AES-GCM 256.
// Standard WebCrypto primitives only — no custom crypto, ever.

const te = new TextEncoder();
const td = new TextDecoder();

// Test hook: ?selftest=1&iter=1000 keeps the headless suite fast. Real use is always 310k.
const params =
  typeof location !== "undefined" ? new URLSearchParams(location.search) : new URLSearchParams();
const ITER =
  params.get("selftest") && params.get("iter") ? Number(params.get("iter")) : 310000;

function b64url(bytes) {
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let s = "";
  for (let i = 0; i < arr.length; i++) s += String.fromCharCode(arr[i]);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function unb64url(s) {
  let t = s.replace(/-/g, "+").replace(/_/g, "/");
  while (t.length % 4) t += "=";
  const bin = atob(t);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function keyFor(passphrase, salt) {
  const base = await crypto.subtle.importKey(
    "raw",
    te.encode(passphrase),
    "PBKDF2",
    false,
    ["deriveKey"]
  );
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: ITER, hash: "SHA-256" },
    base,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

export async function encryptNote(passphrase, text) {
  if (!crypto.subtle) throw new Error("Encryption needs a secure page (https or localhost).");
  if (!passphrase) throw new Error("Add a passphrase first.");
  if (!text) throw new Error("Add some text first.");

  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await keyFor(passphrase, salt);
  const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, te.encode(text));
  return `ESS1.${b64url(salt)}.${b64url(iv)}.${b64url(ct)}`;
}

export async function decryptNote(blob, passphrase) {
  if (!crypto.subtle) throw new Error("Encryption needs a secure page (https or localhost).");
  if (!passphrase) throw new Error("Add the passphrase first.");

  const parts = String(blob || "").trim().split(".");
  if (parts.length !== 4 || parts[0] !== "ESS1") {
    throw new Error("That is not an Essindi note. Copy the whole string, starting with ESS1.");
  }

  const salt = unb64url(parts[1]);
  const iv = unb64url(parts[2]);
  const ct = unb64url(parts[3]);
  const key = await keyFor(passphrase, salt);

  try {
    const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, ct);
    return td.decode(plain);
  } catch (e) {
    throw new Error("Could not decrypt. Wrong passphrase, or the text was changed.");
  }
}