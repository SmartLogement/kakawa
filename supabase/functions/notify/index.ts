// Kakawa Family "notify" function: sends phone notifications (web push).
// The app calls it right after:
//   notice   -> an admin posted a notice: everyone approved
//   meeting  -> an admin posted or cancelled a meeting: everyone approved
//   joined   -> someone new filled in their details: the admins
//   approved -> an admin approved someone: that person
// The notification keys are made here on first use and kept in a table no app user can read.
// Uses only built-in web features, no libraries.

const env = (k: string) => Deno.env.get(k) ?? "";
const URL_ = env("SUPABASE_URL");
function pickKey(json: string, legacy: string) {
  try { const o = JSON.parse(env(json)); return o.default ?? Object.values(o)[0] ?? env(legacy); } catch { return env(legacy); }
}
const SECRET = pickKey("SUPABASE_SECRET_KEYS", "SUPABASE_SERVICE_ROLE_KEY");
const PUBLISHABLE = pickKey("SUPABASE_PUBLISHABLE_KEYS", "SUPABASE_ANON_KEY");
const APP = env("APP_URL") || "https://smartlogement.github.io/kakawa/";
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};
const enc = new TextEncoder();
const b64u = (b: ArrayBuffer | Uint8Array) => {
  const u = b instanceof Uint8Array ? b : new Uint8Array(b);
  let s = ""; for (const x of u) s += String.fromCharCode(x);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
const unb64u = (s: string) => {
  const t = s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4);
  return Uint8Array.from(atob(t), (c) => c.charCodeAt(0));
};
const cat = (...a: Uint8Array[]) => {
  const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0;
  for (const x of a) { o.set(x, i); i += x.length; } return o;
};
async function hmac(key: Uint8Array, data: Uint8Array) {
  const k = await crypto.subtle.importKey("raw", key, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", k, data));
}

// Encrypts a message for one phone (RFC 8291, aes128gcm).
export async function encryptPush(payload: Uint8Array, p256dh: string, authSecret: string, salt = crypto.getRandomValues(new Uint8Array(16))) {
  const ua = unb64u(p256dh), auth = unb64u(authSecret);
  const uaKey = await crypto.subtle.importKey("raw", ua, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const as = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const asPub = new Uint8Array(await crypto.subtle.exportKey("raw", as.publicKey));
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: uaKey }, as.privateKey, 256));
  const prkKey = await hmac(auth, shared);
  const ikm = await hmac(prkKey, cat(enc.encode("WebPush: info\0"), ua, asPub, new Uint8Array([1])));
  const prk = await hmac(salt, ikm);
  const cek = (await hmac(prk, cat(enc.encode("Content-Encoding: aes128gcm\0"), new Uint8Array([1])))).slice(0, 16);
  const nonce = (await hmac(prk, cat(enc.encode("Content-Encoding: nonce\0"), new Uint8Array([1])))).slice(0, 12);
  const key = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, key, cat(payload, new Uint8Array([2]))));
  const header = cat(salt, new Uint8Array([0, 0, 16, 0]), new Uint8Array([asPub.length]), asPub);
  return cat(header, ct);
}

// Signs the "it's really us" header that push services ask for (VAPID).
export async function vapidHeader(endpoint: string, pub: string, privJwk: string) {
  const aud = new URL(endpoint).origin;
  const h = b64u(enc.encode(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const c = b64u(enc.encode(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: APP })));
  const k = await crypto.subtle.importKey("jwk", JSON.parse(privJwk), { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, k, enc.encode(h + "." + c));
  return `vapid t=${h}.${c}.${b64u(sig)}, k=${pub}`;
}

function rest(path: string, init: RequestInit = {}) {
  const headers: Record<string, string> = { apikey: SECRET, "Content-Type": "application/json" };
  if (SECRET.split(".").length === 3) headers.Authorization = "Bearer " + SECRET;
  return fetch(`${URL_}/rest/v1/${path}`, { ...init, headers: { ...headers, ...(init.headers as Record<string, string> ?? {}) } });
}
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...CORS, "Content-Type": "application/json" } });
const q = encodeURIComponent;
const recent = (t?: string | null, mins = 10) => !!t && Date.now() - Date.parse(t) < mins * 60 * 1000;
type Msg = { title: string; body: string; url: string };

// The notification keys: read them, or make them the first time.
let keys: { pub: string; priv: string } | null = null;
async function getKeys() {
  if (keys) return keys;
  const rows = await (await rest("private_push_keys?id=eq.1&select=public_key,private_jwk")).json();
  if (Array.isArray(rows) && rows[0]) return (keys = { pub: rows[0].public_key, priv: rows[0].private_jwk });
  const k = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
  const pub = b64u(await crypto.subtle.exportKey("raw", k.publicKey));
  const priv = JSON.stringify(await crypto.subtle.exportKey("jwk", k.privateKey));
  const r = await rest("private_push_keys", { method: "POST", headers: { Prefer: "resolution=ignore-duplicates" }, body: JSON.stringify({ id: 1, public_key: pub, private_jwk: priv }) });
  if (!r.ok) throw new Error("could not save keys: " + r.status);
  keys = null; return await getKeys();
}

async function sendTo(ids: string[], m: Msg) {
  if (!ids.length) return 0;
  const { pub, priv } = await getKeys();
  const subs = await (await rest(`push_subscriptions?user_id=in.(${ids.map(q).join(",")})&select=id,endpoint,p256dh,auth`)).json();
  const payload = enc.encode(JSON.stringify({ title: String(m.title).slice(0, 120), body: String(m.body).slice(0, 300), url: m.url }));
  let sent = 0;
  await Promise.all((subs as { id: string; endpoint: string; p256dh: string; auth: string }[]).map(async (s) => {
    try {
      const r = await fetch(s.endpoint, {
        method: "POST",
        headers: { Authorization: await vapidHeader(s.endpoint, pub, priv), "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream", TTL: "86400", Urgency: "high" },
        body: await encryptPush(payload, s.p256dh, s.auth),
      });
      if (r.status === 404 || r.status === 410) await rest(`push_subscriptions?id=eq.${q(s.id)}`, { method: "DELETE" });
      else if (r.ok) sent++;
      else console.log("push failed", r.status, await r.text());
    } catch (e) { console.log("push error", String(e)); }
  }));
  return sent;
}
const accounts = async (filter: string, not?: string) =>
  ((await (await rest(`accounts?${filter}&select=user_id`)).json()) as { user_id: string }[]).map((a) => a.user_id).filter((x) => x !== not);
const when = (iso: string) => new Date(iso).toLocaleString("en-GB", { timeZone: "Africa/Lagos", weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

export async function handler(req: Request) {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    if (req.method === "GET") return json({ vapid: (await getKeys()).pub });
    if (req.method !== "POST") return json({ error: "POST only" }, 405);
    let body: { kind?: string; id?: string };
    try { body = await req.json(); } catch { return json({ error: "bad request" }, 400); }
    const who = await fetch(`${URL_}/auth/v1/user`, { headers: { apikey: PUBLISHABLE, Authorization: req.headers.get("Authorization") ?? "" } });
    if (!who.ok) return json({ error: "sign in first" }, 401);
    const uid = (await who.json()).id as string;
    const me = (await (await rest(`accounts?user_id=eq.${q(uid)}&select=role,approved,joined_at,person_id`)).json())?.[0];
    if (!me) return json({ error: "join first" }, 403);
    const admin = me.approved && me.role === "admin";
    const id = body.id ?? "";
    if (body.kind === "notice" || body.kind === "meeting") {
      if (!admin || !/^[0-9a-f-]{36}$/.test(id)) return json({ error: "not allowed" }, 403);
      const row = (await (await rest(`${body.kind === "notice" ? "notices" : "meetings"}?id=eq.${q(id)}&select=*`)).json())?.[0];
      if (!row || row.posted_by !== uid || !recent(row.posted_at, body.kind === "meeting" ? 60 * 24 * 60 : 10)) return json({ error: "not yours" }, 403);
      const ids = await accounts("approved=is.true", uid);
      const m: Msg = body.kind === "notice"
        ? { title: row.category === "urgent" ? "Urgent: " + row.title : row.title, body: row.body ?? "New family notice", url: APP + "#home" }
        : row.cancelled
          ? { title: "Cancelled: " + row.title, body: when(row.starts_at), url: APP + "#home" }
          : { title: "Family meeting: " + row.title, body: when(row.starts_at) + (row.place ? " · " + row.place : ""), url: APP + "#home" };
      return json({ sent: await sendTo(ids, m) });
    }
    if (body.kind === "joined") {
      if (me.approved || !me.person_id) return json({ sent: 0 });
      const person = (await (await rest(`people?id=eq.${q(me.person_id)}&select=full_name,created_at`)).json())?.[0];
      if (!person || !recent(person.created_at, 10)) return json({ sent: 0 });
      const ids = await accounts("approved=is.true&role=eq.admin", uid);
      return json({ sent: await sendTo(ids, { title: "Someone is waiting to join", body: (person?.full_name ?? "A relative") + " asked to join the family app.", url: APP + "#me" }) });
    }
    if (body.kind === "approved") {
      if (!admin || !/^[0-9a-f-]{36}$/.test(id)) return json({ error: "not allowed" }, 403);
      const a = (await (await rest(`accounts?user_id=eq.${q(id)}&approved=is.true&select=user_id`)).json())?.[0];
      if (!a) return json({ sent: 0 });
      return json({ sent: await sendTo([a.user_id], { title: "Welcome to the family app", body: "You've been approved. Tap to open.", url: APP }) });
    }
    return json({ error: "bad request" }, 400);
  } catch (e) {
    console.log("notify error", String(e));
    return json({ error: String((e as Error).message ?? e) }, 500);
  }
}

Deno.serve(handler);
