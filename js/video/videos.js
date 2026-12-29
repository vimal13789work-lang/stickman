"use strict";
/* हर वीडियो का हिसाब, इसी ब्राउज़र के डेटाबेस (IndexedDB) में: किस कहानी का है, कितना बना, कौन से हिस्से तैयार हैं।
   वीडियो के टुकड़े भी वहीं रहते हैं, इसलिए पेज बंद हो जाए तो भी काम वहीं से आगे चलता है। मोबाइल पर भी यही चलता है।
   हिसाब: {id, story, name, auto, status: writing|making|done|stopped, at, items, keys, conf, dur, size, frac, segs, shape, और AI वाले में theme, count, parts, part, plan, sum, tail} */
const Videos = (() => {
  const PRE = "video:"; let live = ""; // live: जो अभी बन रहा है
  async function read(k){ try { return JSON.parse(await (await Assets.get(k)).text()); } catch { return null; } }
  const all = async () => (await Promise.all((await Assets.keys(PRE)).map(read))).filter(Boolean).sort((a, b) => b.at - a.at);
  async function save(v, same){ if (!same) v.at = Date.now(); return Assets.put(PRE + v.id, new Blob([JSON.stringify(v)], {type:"application/json"})); }
  const make = o => ({id:uid(), story:"", name:"", auto:false, status:"writing", keys:[], ...o});
  const forStory = async id => (await all()).find(v => v.story === id && !v.draft) || null;
  // जो टुकड़े किसी वीडियो के काम के नहीं, उन्हें हटाकर जगह खाली करता है
  const sweep = async () => MovieEngine.clear((await all()).flatMap(v => v.keys || []));
  async function del(v){ await Assets.del(PRE + v.id); await Assets.del("thumb:" + v.id); await sweep(); }
  const open = (v, on) => MovieEngine.rejoin(v.keys, v.conf, on);
  const mb = n => n > 1e9 ? (n / 1e9).toFixed(1) + " GB" : Math.max(1, Math.round(n / 1e6)) + " MB";
  const note = v => v.id === live ? "अभी बन रहा है" : v.status === "done" ? `तैयार, ${clock(v.dur)}, ${mb(v.size)}` : v.auto && v.part < v.parts ? `अधूरा: कहानी ${v.part} / ${v.parts} भाग तक लिखी गई` : `अधूरा: ${Math.floor((v.frac || 0) * 100)}% वीडियो बना`;
  return {all, save, make, forStory, sweep, del, open, note, mb, get live(){ return live; }, set live(x){ live = x; }};
})();
