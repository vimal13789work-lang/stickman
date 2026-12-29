"use strict";
/* असली जैसे किरदार: चाल स्टिकमैन वाली (मूवमेंट इंजन के वही पोज़), रूप 3D मॉडल से बने टुकड़ों का।
   इंसान: puppet.js का ढाँचा चलाता है। हर टुकड़ा cast/ की एक चादर में है, और चेहरे के नौ भाव अलग से।
   मॉडल: Microsoft Rocketbox (MIT)। बनाने का औज़ार tools/cast में, जोड़ और नाप real-data.js में। */
const RealCast = (() => {
  const SITE = "https://stickman.privacy360.online/", P = {view:"side", mouth:false, real:true, breath:1}, rigs = new Map(), sheets = new Map(), jobs = new Map(), PEOPLE = RealData.people;
  const has = id => Object.hasOwn(PEOPLE, id);
  const url = f => /^http/.test(location.protocol) ? "cast/" + f : SITE + "cast/" + f;
  function sheet(f){ // चादर एक बार आती है, फिर याद में रहती है
    if (sheets.has(f)) return Promise.resolve(sheets.get(f)); if (jobs.has(f)) return jobs.get(f);
    const j = (async () => { for (let n = 0; n < 2; n++) try { const r = await fetch(url(f + ".webp")); if (r.ok){ const b = await createImageBitmap(await r.blob()); sheets.set(f, b); Assets.onready(); return b; } } catch {} throw new Error("cast " + f); })(); jobs.set(f, j); j.catch(() => {}).finally(() => setTimeout(() => jobs.delete(f), sheets.has(f) ? 0 : 15000)); return j; }
  const crop = (b, [x, y, w, h]) => { const c = document.createElement("canvas"); c.width = w; c.height = h; c.getContext("2d").drawImage(b, x, y, w, h, 0, 0, w, h); return c; };
  function build(id, b){ const m = PEOPLE[id], q = {}, parts = {}; for (const n in m.j) q[n] = m.j[n]; q.mid = [(q.pl[0] + q.pr[0]) / 2, (q.pl[1] + q.pr[1]) / 2]; for (const n in m.parts){ const a = m.parts[n]; parts[n] = {cv:crop(b, a), x:a[4], y:a[5]}; }
    const foot = Math.max(q.fl[1], q.fr[1]), k = 236 / (foot - q.top[1]), ang = (a, b) => Math.atan2(q[b][0] - q[a][0], q[b][1] - q[a][1]), len = (a, b) => Math.hypot(q[b][0] - q[a][0], q[b][1] - q[a][1]) * k; return {parts, q, k, foot, ang, len, head:(q.neck[1] - q.top[1]) * k, lids:null}; }
  function rig(look){ const id = look.real; if (!has(id)) return null; let r = rigs.get(id); if (r) return r; const b = sheets.get(id); if (!b){ sheet(id).catch(() => {}); return null; } r = build(id, b); rigs.set(id, r); if (rigs.size > 14) rigs.delete(rigs.keys().next().value); return r; }
  // इस पल का चेहरा: पलक, बोलना, फिर भाव
  const FACE = {happy:"happy", love:"happy", wink:"happy", shy:"happy", laugh:"laugh", sad:"sad", cry:"sad", angry:"angry", scared:"surprise", surprise:"surprise", sleep:"blink"};
  function head(R, face){ const h = n => R.parts["head_" + n] ? "head_" + n : "head"; if (face.blink || face.mood === "sleep") return h("blink"); const o = face.open || 0; if (o > .12){ if (face.mood === "laugh" || face.mood === "happy") return o > .3 ? h("laugh") : h("happy"); const lip = face.lips ? face.lips[1] || 0 : 0; return o > .42 && lip > -.2 ? h("open") : h("oh"); } return FACE[face.mood] ? h(FACE[face.mood]) : "head"; }
  const ready = look => look.real && has(look.real) ? sheet(look.real).catch(() => {}) : null;
  return {P, PEOPLE, has, rig, head, ready};
})();
