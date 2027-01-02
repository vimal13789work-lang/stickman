"use strict";
/* इस ब्राउज़र में रखी फ़ाइलें: आवाज़ के मॉडल, अपनी रिकॉर्डिंग, फ़ोटो, म्यूज़िक। */
const Assets = (() => {
  const db = new Promise(res => {
    try {
      const r = indexedDB.open("stickman-voices", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("files");
      r.onsuccess = () => res(r.result); r.onerror = () => res(null);
    } catch { res(null); }
  });
  const store = async (mode, f) => {
    const d = await db; if (!d) return null;
    return new Promise(res => { try { const tx = d.transaction("files", mode), q = f(tx.objectStore("files")); q.onsuccess = () => res(q.result ?? true); q.onerror = tx.onabort = () => res(null); } catch { res(null); } });
  };
  const memory = new Map(), images = new Map();
  const touchMap = (m, k, v, max, close) => { if (m.has(k)) m.delete(k); m.set(k, v); while (m.size > max){ const [oldK, oldV] = m.entries().next().value; m.delete(oldK); close?.(oldV); } };
  async function get(key){ if (memory.has(key)) return memory.get(key); const b = await store("readonly", s => s.get(key)); return b instanceof Blob ? b : null; }
  async function put(key, blob){ memory.set(key, blob); const ok = await store("readwrite", s => s.put(blob, key)); if (ok) memory.delete(key); return !!ok; }
  async function add(blob, id = Math.random().toString(36).slice(2, 12)){ await put("asset:" + id, blob); return id; }
  const keys = async prefix => [...new Set([...memory.keys(), ...(await store("readonly", s => s.getAllKeys()) || [])])].filter(k => String(k).startsWith(prefix));
  async function del(key){ memory.delete(key); await store("readwrite", s => s.delete(key)); }
  const read = id => get("asset:" + id);
  // चित्र तुरंत चाहिए होता है: तैयार हो तो मिलेगा, नहीं तो लोड होकर onready बुलाएगा
  function image(id){
    if (!id) return null;
    if (images.has(id)){ const v = images.get(id); if (v){ images.delete(id); images.set(id, v); } return v; }
    images.set(id, null);
    read(id).then(b => b && createImageBitmap(b)).then(i => { if (i){ touchMap(images, id, i, 30, b => b?.close?.()); api.onready(); } else images.delete(id); }).catch(() => { images.delete(id); });
    return null;
  }
  /* छोटा वीडियो बैकग्राउंड में: पहले 6 सेकंड के फ़्रेम एक बार निकालकर रखते हैं, फिर आगे पीछे चलाते हैं */
  const films = new Map();
  function frames(id){ if (!id) return null; if (films.has(id)){ const v = films.get(id); if (v){ films.delete(id); films.set(id, v); } return v; } films.set(id, null); grab(id); return null; }
  const jobs = new Map(); const grab = id => { if (!jobs.has(id)) jobs.set(id, (async () => {
    const b = await read(id); if (!b){ films.delete(id); return; } const v = document.createElement("video"), u = URL.createObjectURL(b); v.muted = true; v.playsInline = true; v.preload = "auto"; v.src = u;
    try {
      await new Promise((ok, no) => { const t = setTimeout(() => no(new Error("timeout")), 8000); v.onloadeddata = () => { clearTimeout(t); ok(); }; v.onerror = () => { clearTimeout(t); no(new Error("video")); }; }); const n = Math.max(1, Math.min(60, Math.floor(Math.min(6, v.duration || 6) * 10))), k = Math.min(1, 854 / (v.videoWidth || 854)), l = [];
      for (let i = 0; i < n; i++){ await new Promise(ok => { const t = setTimeout(ok, 1500); v.onseeked = () => { clearTimeout(t); ok(); }; v.currentTime = i / 10 + .01; }); l.push(await createImageBitmap(v, {resizeWidth:Math.round((v.videoWidth || 854) * k), resizeHeight:Math.round((v.videoHeight || 480) * k)})); }
      touchMap(films, id, l, 3, arr => arr?.forEach(x => x?.close?.())); api.onready();
    } catch (e){ films.delete(id); throw e; } finally { jobs.delete(id); URL.revokeObjectURL(u); }
  })().catch(() => {})); return jobs.get(id); };
  // मूवी बनाते समय चित्र पहले से तैयार चाहिए, नहीं तो शुरू के फ़्रेम खाली आएँगे
  async function ready(id){ if (!id || images.get(id) || films.get(id)) return; const b = await read(id); if (b && /^video/.test(b.type)) return grab(id); if (b) try { touchMap(images, id, await createImageBitmap(b), 30, x => x?.close?.()); } catch {} }
  const toURL = b => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(b); });
  function fromURL(u){ const [h, d] = u.split(","), s = atob(d), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return new Blob([a], {type:(h.match(/data:([^;]+)/) || [])[1] || ""}); }
  const api = {get, put, keys, del, add, read, image, frames, ready, toURL, fromURL, onready(){}};
  return api;
})();
