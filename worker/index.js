/* सेंट्रल लाइब्रेरी: किरदार Cloudflare D1 में। देखना और लेना सबके लिए खुला; अपलोड और हटाना सिर्फ़ पासवर्ड से।
   पासवर्ड कोड में नहीं है: Cloudflare में Workers > stickman > Settings > Variables and Secrets में UPLOAD_KEY नाम का Secret बनाओ। */
const MAX = 1500000, json = (d, status = 200, cache = "no-store") => new Response(JSON.stringify(d), {status, headers:{"content-type":"application/json; charset=utf-8", "cache-control":cache, "x-content-type-options":"nosniff"}});
let ready = null;
const setup = db => ready ||= db.batch([
  db.prepare("CREATE TABLE IF NOT EXISTS characters (id TEXT PRIMARY KEY, name TEXT NOT NULL, kind TEXT NOT NULL, thumb TEXT NOT NULL, data TEXT NOT NULL, at INTEGER NOT NULL)"),
  db.prepare("CREATE INDEX IF NOT EXISTS characters_at ON characters (at DESC)"),
  db.prepare("CREATE TABLE IF NOT EXISTS tries (hour INTEGER PRIMARY KEY, n INTEGER NOT NULL)"),
]).catch(e => { ready = null; throw e; });
const digest = async s => new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
// गलत पासवर्ड बार बार आए तो एक घंटे के लिए दरवाज़ा बंद
async function allowed(req, env){
  if (!env.UPLOAD_KEY) return json({error:"अपलोड का पासवर्ड अभी Cloudflare में नहीं रखा गया है।", code:"setup"}, 503);
  const hour = Math.floor(Date.now() / 3600000), row = await env.DB.prepare("SELECT n FROM tries WHERE hour = ?").bind(hour).first(); if (row && row.n >= 20) return json({error:"गलत पासवर्ड बहुत बार आया। एक घंटे बाद कोशिश करो।"}, 429);
  const [a, b] = await Promise.all([digest(decodeURIComponent(req.headers.get("x-upload-key") || "")), digest(env.UPLOAD_KEY)]); let bad = 0; for (let i = 0; i < a.length; i++) bad |= a[i] ^ b[i]; if (!bad) return null;
  await env.DB.prepare("INSERT INTO tries (hour, n) VALUES (?, 1) ON CONFLICT(hour) DO UPDATE SET n = n + 1").bind(hour).run(); return json({error:"पासवर्ड गलत है।", code:"key"}, 401);
}
const pic = s => typeof s === "string" && /^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(s);
export default {
  async fetch(req, env){
    const u = new URL(req.url); if (!u.pathname.startsWith("/api/")) return env.ASSETS.fetch(req);
    try {
      await setup(env.DB); const id = (u.pathname.match(/^\/api\/characters\/([a-z0-9]{6,20})$/) || [])[1], list = u.pathname === "/api/characters";
      if (req.method === "GET" && list){
        const q = (u.searchParams.get("q") || "").normalize("NFC").slice(0, 30).replace(/[\\%_]/g, "\\$&"), before = +u.searchParams.get("before") || 9e15;
        const {results} = await env.DB.prepare("SELECT id, name, kind, thumb, at FROM characters WHERE at < ? AND name LIKE ? ESCAPE '\\' ORDER BY at DESC LIMIT 40").bind(before, `%${q}%`).all(); return json({list:results, more:results.length === 40}, 200, "public, max-age=15");
      }
      if (req.method === "GET" && id){ const r = await env.DB.prepare("SELECT data FROM characters WHERE id = ?").bind(id).first(); return r ? json(JSON.parse(r.data), 200, "public, max-age=300") : json({error:"ये किरदार अब लाइब्रेरी में नहीं है।"}, 404); }
      if (req.method === "POST" && list){
        const no = await allowed(req, env); if (no) return no; if (+req.headers.get("content-length") > MAX) return json({error:"ये किरदार बहुत बड़ा है।"}, 413); const text = await req.text(); if (text.length > MAX) return json({error:"ये किरदार बहुत बड़ा है।"}, 413);
        let d; try { d = JSON.parse(text); } catch { return json({error:"फ़ाइल सही नहीं है।"}, 400); } const name = String(d?.look?.name || "").normalize("NFC").trim();
        if (!name || [...name].length > 20 || !pic(d.thumb) || d.thumb.length > 60000 || (d.image && !pic(d.image)) || (d.look.photo && !pic(d.look.photo))) return json({error:"किरदार की जानकारी अधूरी है।"}, 400);
        // उसी नाम का पहले से हो तो वही बदल जाता है
        const old = await env.DB.prepare("SELECT id FROM characters WHERE name = ?").bind(name).first(), key = old?.id || crypto.randomUUID().replace(/-/g, "").slice(0, 12), kind = d.look.puppet ? "photo" : d.look.beast && d.look.beast !== "none" ? "beast" : "stick";
        await env.DB.prepare("INSERT INTO characters (id, name, kind, thumb, data, at) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET kind = excluded.kind, thumb = excluded.thumb, data = excluded.data, at = excluded.at").bind(key, name, kind, d.thumb, JSON.stringify({look:{...d.look, name}, image:d.image || ""}), Date.now()).run(); return json({id:key, replaced:!!old});
      }
      if (req.method === "DELETE" && id){ const no = await allowed(req, env); if (no) return no; await env.DB.prepare("DELETE FROM characters WHERE id = ?").bind(id).run(); return json({ok:true}); }
      return json({error:"ये पता नहीं मिला।"}, 404);
    } catch (e){ console.error(e); return json({error:"लाइब्रेरी में गड़बड़ हुई। थोड़ी देर बाद कोशिश करो।"}, 500); }
  },
};
