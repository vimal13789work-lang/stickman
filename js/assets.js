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
  async function get(key){ if (memory.has(key)) return memory.get(key); const b = await store("readonly", s => s.get(key)); return b instanceof Blob ? b : null; }
  async function put(key, blob){ memory.set(key, blob); const ok = await store("readwrite", s => s.put(blob, key)); if (ok) memory.delete(key); return !!ok; }
  async function add(blob, id = Math.random().toString(36).slice(2, 12)){ await put("asset:" + id, blob); return id; }
  const keys = async prefix => [...new Set([...memory.keys(), ...(await store("readonly", s => s.getAllKeys()) || [])])].filter(k => String(k).startsWith(prefix));
  async function del(key){ memory.delete(key); await store("readwrite", s => s.delete(key)); }
  const read = id => get("asset:" + id);
  // चित्र तुरंत चाहिए होता है: तैयार हो तो मिलेगा, नहीं तो लोड होकर onready बुलाएगा
  function image(id){
    if (!id) return null;
    if (images.has(id)) return images.get(id);
    images.set(id, null);
    read(id).then(b => b && createImageBitmap(b)).then(i => { if (i){ images.set(id, i); api.onready(); } }).catch(() => {});
    return null;
  }
  // मूवी बनाते समय चित्र पहले से तैयार चाहिए, नहीं तो शुरू के फ़्रेम खाली आएँगे
  async function ready(id){ if (!id || images.get(id)) return; const b = await read(id); if (b) try { images.set(id, await createImageBitmap(b)); } catch {} }
  const toURL = b => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(b); });
  function fromURL(u){ const [h, d] = u.split(","), s = atob(d), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return new Blob([a], {type:(h.match(/data:([^;]+)/) || [])[1] || ""}); }
  const api = {get, put, keys, del, add, read, image, ready, toURL, fromURL, onready(){}};
  return api;
})();
