/* सेंट्रल लाइब्रेरी: किरदार Cloudflare D1 में। अपलोड कोई भी कर सकता है, पर नया किरदार पहले "बाकी" में जाता है।
   एडमिन मंज़ूर करे तभी वो सबको दिखता है। हर कोई "user" है। D1 की admins तालिका में एक "owner" है, जो किसी को भी
   "admin" बना या हटा सकता है। owner की लाइन ऐप से नहीं बदलती, सिर्फ़ Cloudflare में D1 से। */
const MAX = 1500000, PER_HOUR = 10, WAITING = 300, json = (d, status = 200, cache = "no-store") => new Response(JSON.stringify(d), {status, headers:{"content-type":"application/json; charset=utf-8", "cache-control":cache, "x-content-type-options":"nosniff"}});
let ready = null;
const setup = db => ready ||= (async () => {
  await db.batch([
    db.prepare("CREATE TABLE IF NOT EXISTS characters (id TEXT PRIMARY KEY, name TEXT NOT NULL, kind TEXT NOT NULL, thumb TEXT NOT NULL, data TEXT NOT NULL, at INTEGER NOT NULL)"),
    db.prepare("CREATE TABLE IF NOT EXISTS counts (what TEXT NOT NULL, hour INTEGER NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (what, hour))"),
    db.prepare("CREATE TABLE IF NOT EXISTS options (name TEXT PRIMARY KEY, value TEXT NOT NULL)"),
    db.prepare("CREATE TABLE IF NOT EXISTS admins (id TEXT PRIMARY KEY, email TEXT NOT NULL, role TEXT NOT NULL, at INTEGER NOT NULL)"),
  ]);
  const {results} = await db.prepare("PRAGMA table_info(characters)").all(); if (!results.some(c => c.name === "ok")) await db.prepare("ALTER TABLE characters ADD COLUMN ok INTEGER NOT NULL DEFAULT 0").run().catch(e => { if (!/duplicate/i.test(e.message)) throw e; });
  await db.prepare("CREATE INDEX IF NOT EXISTS characters_ok_at ON characters (ok, at DESC)").run();
})().catch(e => { ready = null; throw e; });
const digest = async s => new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s))), hour = () => Math.floor(Date.now() / 3600000);
const count = async (env, what) => (await env.DB.prepare("SELECT n FROM counts WHERE what = ? AND hour = ?").bind(what, hour()).first())?.n || 0;
const add = env => what => env.DB.batch([env.DB.prepare("INSERT INTO counts (what, hour, n) VALUES (?, ?, 1) ON CONFLICT(what, hour) DO UPDATE SET n = n + 1").bind(what, hour()), env.DB.prepare("DELETE FROM counts WHERE hour < ?").bind(hour() - 2)]);
/* ---- कौन है: Google की id_token से। Google के हस्ताक्षर, हमारी Client ID, समय और पक्की ईमेल, चारों जाँचते हैं ---- */
const b64 = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0)), part = s => JSON.parse(new TextDecoder().decode(b64(s)));
// Gmail में नाम के बीच की बिंदी मायने नहीं रखती
const mail = e => { const [n, d] = String(e || "").trim().toLowerCase().split("@"); return /^(gmail|googlemail)\.com$/.test(d) ? n.split("+")[0].replace(/\./g, "") + "@gmail.com" : `${n}@${d}`; };
let keys = [], keysAt = 0, clientId = null;
// TEST_KEYS सिर्फ़ जाँच के लिए है; Cloudflare में इसे कभी मत बनाना
async function google(env, kid){ if (env.TEST_KEYS) return JSON.parse(env.TEST_KEYS).find(k => k.kid === kid); const find = () => keys.find(k => k.kid === kid), age = Date.now() - keysAt; if (age > 3600000 || (!find() && age > 60000)){ const r = await fetch("https://www.googleapis.com/oauth2/v3/certs"); if (!r.ok) throw new Error("google certs " + r.status); keys = (await r.json()).keys; keysAt = Date.now(); } return find(); }
// Client ID एक ही जगह रखी है: js/config.js
const client = async (env, u) => clientId ??= ((await (await env.ASSETS.fetch(new URL("/js/config.js", u))).text()).match(/googleClientId:\s*"([^"]*)"/) || [])[1] || "";
async function person(req, env, u){
  const t = (req.headers.get("authorization") || "").match(/^Bearer ([\w-]+)\.([\w-]+)\.([\w-]+)$/), id = t && await client(env, u); if (!id) return null; let head, d, sign; try { head = part(t[1]); d = part(t[2]); sign = b64(t[3]); } catch { return null; }
  if (head.alg !== "RS256" || d.aud !== id || !["accounts.google.com", "https://accounts.google.com"].includes(d.iss) || !(d.exp * 1000 > Date.now()) || d.email_verified !== true || !d.email) return null;
  const k = await google(env, head.kid); if (!k) return null; const key = await crypto.subtle.importKey("jwk", {kty:k.kty, n:k.n, e:k.e}, {name:"RSASSA-PKCS1-v1_5", hash:"SHA-256"}, false, ["verify"]);
  if (!await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, sign, new TextEncoder().encode(`${t[1]}.${t[2]}`))) return null;
  const r = await env.DB.prepare("SELECT role FROM admins WHERE id = ?").bind(mail(d.email)).first(); return {email:d.email, role:r?.role === "owner" ? "owner" : r ? "admin" : "user"};
}
// कौन भेज रहा है: IP नहीं रखते, सिर्फ़ इस घंटे का एक निशान, जो दो घंटे में मिट जाता है
const visitor = async (req, salt = "") => [...(await digest(`${salt}|${hour()}|${req.headers.get("cf-connecting-ip") || ""}`)).slice(0, 9)].map(x => x.toString(16).padStart(2, "0")).join("");
const pic = s => typeof s === "string" && /^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(s), closed = async env => (await env.DB.prepare("SELECT value FROM options WHERE name = 'closed'").first())?.value === "1";
export default {
  async fetch(req, env){
    const u = new URL(req.url), P = u.pathname; if (!P.startsWith("/api/")) return env.ASSETS.fetch(req);
    try {
      const from = req.headers.get("origin"); if (req.method !== "GET" && from && from !== u.origin) return json({error:"ये काम सिर्फ़ साइट से हो सकता है।"}, 403);
      await setup(env.DB); const id = (P.match(/^\/api\/characters\/([a-z0-9]{6,20})$/) || [])[1], list = P === "/api/characters", body = async () => { if (+req.headers.get("content-length") > MAX) return null; const t = await req.text(); if (t.length > MAX) return null; try { return JSON.parse(t); } catch { return undefined; } };
      if (req.method === "GET" && list){
        const q = (u.searchParams.get("q") || "").normalize("NFC").slice(0, 30).replace(/[\\%_]/g, "\\$&"), before = +u.searchParams.get("before") || 9e15;
        const {results} = await env.DB.prepare("SELECT id, name, kind, thumb, at FROM characters WHERE ok = 1 AND at < ? AND name LIKE ? ESCAPE '\\' ORDER BY at DESC LIMIT 40").bind(before, `%${q}%`).all(); return json({list:results, more:results.length === 40, closed:await closed(env)}, 200, "public, max-age=10");
      }
      if (req.method === "GET" && id){ const r = await env.DB.prepare("SELECT data FROM characters WHERE id = ? AND ok = 1").bind(id).first(); return r ? json(JSON.parse(r.data), 200, "public, max-age=120") : json({error:"ये किरदार अब लाइब्रेरी में नहीं है।"}, 404); }
      if (req.method === "POST" && list){
        const me = await person(req, env, u), boss = !!me && me.role !== "user";
        const who = "up:" + await visitor(req); if (!boss){ if (await closed(env)) return json({error:"अभी नए किरदार लेना बंद है।", code:"closed"}, 403); if (await count(env, who) >= PER_HOUR) return json({error:`एक घंटे में ${PER_HOUR} किरदार ही भेज सकते हो। थोड़ी देर बाद भेजो।`}, 429); if ((await env.DB.prepare("SELECT COUNT(*) n FROM characters WHERE ok = 0").first()).n >= WAITING) return json({error:"अभी बहुत सारे किरदार मंज़ूरी के इंतज़ार में हैं। बाद में भेजना।"}, 429); }
        const d = await body(); if (d === null) return json({error:"ये किरदार बहुत बड़ा है।"}, 413); const name = String(d?.look?.name || "").normalize("NFC").trim();
        if (!name || [...name].length > 20 || !pic(d.thumb) || d.thumb.length > 60000 || (d.image && !pic(d.image)) || (d.look.photo && !pic(d.look.photo))) return json({error:"किरदार की जानकारी अधूरी है।"}, 400);
        const key = crypto.randomUUID().replace(/-/g, "").slice(0, 12), kind = d.look.puppet ? "photo" : d.look.beast && d.look.beast !== "none" ? "beast" : "stick"; if (!boss) await add(env)(who);
        await env.DB.prepare("INSERT INTO characters (id, name, kind, thumb, data, at, ok) VALUES (?, ?, ?, ?, ?, ?, ?)").bind(key, name, kind, d.thumb, JSON.stringify({look:{...d.look, name}, image:d.image || ""}), Date.now(), boss ? 1 : 0).run(); return json({id:key, waiting:!boss});
      }
      // यहाँ से नीचे सब एडमिन का
      if (P === "/api/me" || P === "/api/admin" || P === "/api/admins" || id){ const me = await person(req, env, u); if (!me) return json({error:"पहले Google से लॉगिन करो।", code:"login"}, 401); if (P === "/api/me") return json(me); if (me.role === "user") return json({error:"ये काम सिर्फ़ एडमिन कर सकता है।", code:"user"}, 403);
        if (P === "/api/admins"){ if (me.role !== "owner") return json({error:"एडमिन बनाना और हटाना सिर्फ़ मालिक कर सकता है।"}, 403);
          if (req.method === "POST" || req.method === "DELETE"){ const e = String((await body())?.email || "").trim().toLowerCase(); if (!/^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/.test(e) || e.length > 120) return json({error:"ईमेल सही नहीं है।"}, 400);
            if (req.method === "POST") await env.DB.prepare("INSERT INTO admins (id, email, role, at) VALUES (?, ?, 'admin', ?) ON CONFLICT(id) DO NOTHING").bind(mail(e), e, Date.now()).run(); else await env.DB.prepare("DELETE FROM admins WHERE id = ? AND role <> 'owner'").bind(mail(e)).run(); }
          return json({list:(await env.DB.prepare("SELECT email, role FROM admins ORDER BY role DESC, at").all()).results}); }
        if (P === "/api/admin" && req.method === "GET"){ const n = (await env.DB.prepare("SELECT COUNT(*) n FROM characters WHERE ok = 0").first()).n, few = u.searchParams.has("count") ? [] : (await env.DB.prepare("SELECT id, name, at, data FROM characters WHERE ok = 0 ORDER BY at LIMIT 6").all()).results; return json({waiting:n, closed:await closed(env), list:few.map(({data, ...r}) => ({...r, ...JSON.parse(data)}))}); }
        if (P === "/api/admin" && req.method === "POST"){ const d = await body(); await env.DB.prepare("INSERT INTO options (name, value) VALUES ('closed', ?) ON CONFLICT(name) DO UPDATE SET value = excluded.value").bind(d?.closed ? "1" : "0").run(); return json({closed:!!d?.closed}); }
        if (id && req.method === "PATCH"){ const d = await body(); if (!pic(d?.thumb) || d.thumb.length > 60000) return json({error:"तस्वीर सही नहीं है।"}, 400); const r = await env.DB.prepare("UPDATE characters SET ok = 1, thumb = ?, at = ? WHERE id = ?").bind(d.thumb, Date.now(), id).run(); return r.meta.changes ? json({ok:true}) : json({error:"ये किरदार नहीं मिला।"}, 404); }
        if (id && req.method === "DELETE"){ await env.DB.prepare("DELETE FROM characters WHERE id = ?").bind(id).run(); return json({ok:true}); }
      }
      return json({error:"ये पता नहीं मिला।"}, 404);
    } catch (e){ console.error(e); return json({error:"लाइब्रेरी में गड़बड़ हुई। थोड़ी देर बाद कोशिश करो।"}, 500); }
  },
};
