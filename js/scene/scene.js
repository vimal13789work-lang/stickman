"use strict";
/* सीन इंजन: असली जैसे बैकग्राउंड। चित्र scenery/ में रखे हैं (हमारे अपने 3D सीन से बने, बनाने का औज़ार tools/scenery में)।
   हर जगह के तीन नज़ारे हैं। आसमान अलग परत है, इसलिए एक ही जगह सुबह, शाम, रात और बादल में अलग दिखती है,
   बादल धीरे धीरे सरकते हैं, पेड़ हवा में हल्के हिलते हैं और पानी झिलमिलाता है।
   जिस जगह का चित्र यहाँ नहीं है, या लोड नहीं हुआ, वहाँ js/video/scenes.js वाला कार्टून बैकग्राउंड बनता है। */
const SceneEngine = (() => {
  const S = Math.sin, VIEWS = 3, PAD = 26, HORIZON = .44, FEET = .74, SITE = "https://stickman.privacy360.online/";
  // कहानी की जगह -> [चित्र, उसके कौन से नज़ारे]
  const MAP = {park:["park"], night:["park"], jungle:["jungle"], village:["village"], road:["street"], market:["street", [1, 2, 0]], hills:["hills"], river:["river", [0, 2, 1]], lake:["river", [1, 2, 0]], beach:["beach"], desert:["desert"], farm:["farm"], home:["room", [0, 2]], bedroom:["room", [1]], school:["classroom"]};
  const INSIDE = new Set(["room", "classroom"]), SWAY = {park:3, jungle:3, village:1.6, hills:2, river:2.6, farm:2.2, beach:3.4}, WATER = {river:[[.505, .67], [.45, .67], [.485, .67]], beach:[[.445, .6], [.445, .6], [.445, .6]]};
  /* रात में जलने वाली रोशनियाँ: [x मीटर, ऊँचाई, दूरी, कितनी बड़ी] */
  const row = (y, z, s, ...xs) => xs.map(x => [x, y, z, s]);
  const LAMPS = {
    park:[[[.93, 3.36, 9, 1], [.35, 3.4, 22, .6], [3.92, 3.4, 38, .4]], [[-4.45, 3.36, 9, 1], [-7.96, 3.4, 22, .6], [-9.88, 3.4, 38, .4]], [[4.58, 3.36, 9, 1], [.94, 3.4, 22, .6], [-3.54, 3.4, 38, .4]]],
    street:[0, 1, 2].map(() => row(1.7, 12.4, 1.5, -8, -3, 2.4, 7.5)), village:[[[-6, 1.4, 11.4, .9], [1.2, 1.4, 18.3, .7], [7.6, 1.4, 13, .9]], [[5.6, 1.4, 11, .9], [-2.7, 1.4, 19.3, .7], [-9, 1.4, 13.5, .8]], [[-7, 1.4, 11, .9], [6.6, 1.4, 11.6, .9], [-1.2, 1.4, 25.3, .6]]],
    room:[[[-3.1, 1.6, 9.4, 1.6]], [[-1.3, 1.6, 9.7, 1.6]], [[-6.6, 1.6, 9.6, 1.6]]]
  };
  const spotOf = ([x, y, z, s]) => ({x:.5 + x / (z * 1.294), y:HORIZON - (y - 1.6) / (z * .728), r:s * 1.9 / Math.sqrt(z / 9)});

  const has = scene => Object.hasOwn(MAP, scene), wants = (place, art) => (place.art || art) === "real" && has(place.scene) && !place.bg && !(place.city && !INSIDE.has(MAP[place.scene][0]));
  const viewsOf = scene => has(scene) ? (MAP[scene][1] || [0, 1, 2]).length : 0;
  function skyOf(place, v){ const L = place.light || (place.scene === "night" ? "night" : ""); if (["night", "dark"].includes(L)) return "night"; if (["rain", "storm", "fog", "snow"].includes(place.weather)) return "cloudy"; if (L === "evening") return v % 2 ? "evening2" : "evening1"; if (L === "morning") return "morning"; return v % 2 ? "day2" : "day1"; }
  function pick(place){ const [name, l = [0, 1, 2]] = MAP[place.scene], n = l[((+place.view || 1) - 1) % l.length], sky = skyOf(place, n); return {name, v:n, sky, inside:INSIDE.has(name), files:["sky-" + sky, `${name}-${n}`, ...(INSIDE.has(name) ? ["park-" + n] : [])]}; }

  /* ---- चित्र लाना और रखना: छोटी तस्वीरों के लिए छोटी फ़ाइल, वीडियो के लिए पूरी ---- */
  const pics = new Map(), jobs = new Map(); let pinned = new Set();
  const idOf = (f, small) => (small ? "small/" : "") + f;
  async function load(id){
    if (pics.has(id)) return pics.get(id); if (jobs.has(id)) return jobs.get(id);
    const job = (async () => { const web = /^http/.test(location.protocol); for (const u of web ? ["scenery/", "scenery/", SITE + "scenery/"] : [SITE + "scenery/"]) try { const r = await fetch(u + id + ".webp"); if (!r.ok) continue; const b = await createImageBitmap(await r.blob()); pics.set(id, b); trim(); return b; } catch {} throw new Error("scenery " + id); })();
    jobs.set(id, job); job.catch(() => {}).finally(() => setTimeout(() => jobs.delete(id), pics.has(id) ? 0 : 15000)); return job; // न मिले तो 15 सेकंड बाद ही दोबारा कोशिश
  }
  function trim(){ let big = [...pics.keys()].filter(k => !k.startsWith("small/") && !pinned.has(k)); while (big.length > 6){ const k = big.shift(); pics.get(k).close?.(); pics.delete(k); } }
  function got(files, small){ const l = files.map(f => pics.get(idOf(f, small))); if (l.every(Boolean)){ files.forEach(f => { const k = idOf(f, small), b = pics.get(k); pics.delete(k); pics.set(k, b); }); return l; } return null; }
  // तैयार हो तो चुना हुआ नज़ारा, नहीं तो null (और पीछे से लोड होकर चित्र दोबारा बनता है)
  function want(place, small){ const p = pick(place), l = got(p.files, small); if (l) return {...p, l, small}; if (!p.files.some(f => jobs.has(idOf(f, small)))) Promise.all(p.files.map(f => load(idOf(f, small)))).then(() => Assets.onready(), () => {}); return null; }
  const allOf = (items, set) => { const out = new Set(); for (const i of items) if (i && i.scene && set.bgstyle !== "line") for (const p of [i, ...(i.split ? [{...i, scene:i.split}] : []), ...(i.till ? [{...i, light:i.till}] : [])]) if (wants(p, set.art)) pick(p).files.forEach(f => out.add(f)); return [...out]; };
  /* वीडियो बनाने से पहले: इस हिस्से के सारे चित्र लाकर पकड़े रखो, ताकि बीच में कार्टून वाला न आ जाए */
  async function ready(items, set, small = false){ const l = allOf(items, set).map(f => idOf(f, small)); if (!small) pinned = new Set(l); const r = await Promise.allSettled(l.map(load)); trim(); return l.length > 0 && r.every(x => x.status === "fulfilled"); }
  // देखते समय: पहले कुछ सीन के चित्र पहले से मँगा लो
  function warm(items, set){ allOf(items, set).slice(0, 5).forEach(f => load(f).catch(() => {})); }

  /* ---- रोशनी, ऋतु और मूड: एक ही चित्र पर रंग की परत ---- */
  const LIGHT = {morning:["#ffe6c8", "saturate(.95)"], noon:["#fffdf4", "contrast(1.05)"], evening:["#f7b98c", "saturate(.9) brightness(.92)"], night:["#5a72b4", "saturate(.5) brightness(.62)"], dark:["#46568c", "saturate(.35) brightness(.48)"]};
  const ROOM = {morning:["#fff1dc", ""], evening:["#ffd9b0", "brightness(.94)"], night:["#e8c79a", "brightness(.78)"], dark:["#5c6a96", "saturate(.5) brightness(.5)"]};
  const HUE = {warm:["#ffe9cf", "sepia(.15)"], cold:["#d3e4ff", "saturate(.85)"], retro:["#fff0d6", "sepia(.6)"], dream:["#ffe3f8", "brightness(1.06) saturate(1.1)"], dark:["#93a3ac", "saturate(.7)"], candy:["#ffffff", "saturate(1.45)"]};
  const SEASON = {summer:["#fff1d2", "saturate(.88)"], spring:["#ffffff", "saturate(1.12)"], autumn:["#ffe2b8", "hue-rotate(-38deg) saturate(1.05)"], winter:["#e6eefb", "saturate(.65)"]};
  function stamp(c, img, box, grades){ // c = पूरी परत का canvas; रंग सिर्फ़ चित्र पर, खाली आसमान पर नहीं
    const cv = c.canvas, f = grades.map(g => g[1]).filter(Boolean).join(" "); c.save(); c.imageSmoothingQuality = "high"; c.filter = f || "none"; c.drawImage(img, ...box); c.filter = "none"; c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = "multiply"; for (const [k] of grades) if (k !== "#ffffff"){ c.fillStyle = k; c.fillRect(0, 0, cv.width, cv.height); } c.restore(); c.save(); c.globalCompositeOperation = "destination-in"; c.drawImage(img, ...box); c.restore(); }

  /* F = दूर की परत (आसमान), M = बीच की परत (ज़मीन, पेड़, मकान); add = हर फ़्रेम हिलने वाली चीज़ */
  function paint(shot, place, e){
    const {F, M, W, H, g, add, L, lit, dim, newCanvas, ctxOf, halo, q} = e, {name, v, inside, l:[sky, land, yard]} = shot, k = Math.max((W + PAD * 2) / land.width, (H + PAD * 2) / land.height), iw = land.width * k, ih = land.height * k, x0 = (W - iw) / 2, y0 = Math.max(H + PAD - ih, Math.min(-PAD, g - FEET * ih)), box = [x0, y0, iw, ih], hy = y0 + ih * HORIZON;
    const hue = HUE[place.hue] ? [HUE[place.hue]] : [], cloudy = !dim && ["rain", "storm", "fog", "snow"].includes(place.weather), snow = place.weather === "snow", tone = [...(inside ? ROOM[L] ? [ROOM[L]] : [] : LIGHT[L] ? [LIGHT[L]] : []), ...(cloudy && !inside ? [["#d5dbe3", place.weather === "storm" ? "saturate(.6) brightness(.8)" : "saturate(.7) brightness(.94)"]] : []), ...(!inside && !snow && SEASON[place.season] ? [SEASON[place.season]] : []), ...(snow && !inside ? [["#ffffff", "saturate(.22) brightness(1.18)"]] : []), ...hue];
    // आसमान चौड़ा खींचकर रखते हैं, ताकि बादल सरकें तो किनारा न दिखे
    const kx = 1.2, sw = (W + PAD * 2) * kx, sh = Math.max(ih, sw * sky.height / sky.width), sw2 = sh * sky.width / sky.height, air = newCanvas(Math.min(sw2, sw * 1.3) * q, (hy + PAD + 60) * q), ac = ctxOf(air), aw = air.width / q, far = [-(sw2 - aw) / 2, hy + PAD - sh * HORIZON, sw2, sh]; ac.scale(q, q); ac.imageSmoothingQuality = "high"; ac.filter = hue.map(h => h[1]).filter(Boolean).join(" ") || "none"; ac.drawImage(sky, ...far); ac.filter = "none"; for (const [c] of hue) if (c !== "#ffffff"){ ac.globalCompositeOperation = "multiply"; ac.fillStyle = c; ac.fillRect(0, 0, aw, air.height / q); }
    const drift = (c, t) => c.drawImage(air, -PAD - (aw - W - PAD * 2) / 2 + S(t * .021) * (aw - W - PAD * 2) * .48, -PAD, aw, air.height / q);
    drift(F.c, 0);
    if (inside){ // खिड़की से बाहर का धुंधला बाग
      const yd = newCanvas((W + PAD * 2) * q / 3, (H + PAD * 2) * q / 3), yc = ctxOf(yd); yc.setTransform(q / 3, 0, 0, q / 3, PAD * q / 3, PAD * q / 3); stamp(yc, yard, [x0, y0, iw, ih], LIGHT[L] ? [LIGHT[L]] : []); F.c.save(); F.c.filter = `blur(${2.2 * q}px)`; F.c.drawImage(yd, -PAD, -PAD, W + PAD * 2, H + PAD * 2); F.c.restore();
    } else add("F", (p, t) => drift(p.c, t));
    const calm = shot.small || inside, amp = calm ? 0 : SWAY[name] || 0, cut = y0 + ih * .43, layer = amp ? ctxOf(newCanvas(M.c.canvas.width, M.c.canvas.height)) : M.c; if (amp) layer.setTransform(M.c.getTransform()); stamp(layer, land, box, tone);
    if (snow && !inside){ const c = layer, gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "rgba(243,248,255,.24)"); gr.addColorStop(HORIZON, "rgba(243,248,255,.34)"); gr.addColorStop(1, "rgba(248,251,255,.72)"); c.save(); c.globalCompositeOperation = "source-atop"; c.fillStyle = gr; c.fillRect(-PAD, -PAD, W + PAD * 2, H + PAD * 2); c.restore(); }
    if (amp){ // ऊपर का हिस्सा (पेड़ की डालियाँ) पट्टियों में बनता है: जितना ऊपर, उतना ज़्यादा हिले
      const src = layer.canvas, full = W + PAD * 2, cy = Math.round((cut + PAD) * q); M.c.save(); M.c.setTransform(1, 0, 0, 1, 0, 0); M.c.drawImage(src, 0, cy - 3, src.width, src.height - cy + 3, 0, cy - 3, src.width, src.height - cy + 3); /* 3 पिक्सेल ऊपर तक, ताकि जोड़ न दिखे */ M.c.restore(); const step = Math.max(2, Math.round(7 * q));
      add("M", (p, t) => { for (let y = 0; y < cy; y += step){ const h = Math.min(step, cy - y), u = 1 - y / cy; p.c.drawImage(src, 0, y, src.width, h, -PAD + (S(t * 1.05 + u * 1.3) * .7 + S(t * 2.3 + u * 4) * .3) * amp * Math.pow(u, 1.4), y / q - PAD, full, h / q + (y + h < cy ? .35 : 0)); } });
    }
    const wet = WATER[name]?.[v]; if (wet && !calm){ // लहरें: पानी वाली पट्टियाँ हल्की सी दाएँ बाएँ
      const a = Math.round((y0 + ih * wet[0] + PAD) * q), b = Math.round((y0 + ih * wet[1] + PAD) * q), cv = M.c.canvas, keep = newCanvas(cv.width, b - a), kc = ctxOf(keep), step = Math.max(1, Math.round(2.5 * q)); kc.drawImage(cv, 0, -a);
      add("M", (p, t) => { for (let y = 0; y < b - a; y += step){ const h = Math.min(step, b - a - y), u = y / (b - a), k2 = Math.min(1, u * 5) * Math.min(1, (1 - u) * 4); if (k2 > .02) p.c.drawImage(keep, 0, y, keep.width, h, -PAD + S(t * 1.8 + y / q * .55) * 2.6 * k2 * (.35 + u), (a + y) / q - PAD, W + PAD * 2, h / q); } });
    }
    if (lit) for (const s of (LAMPS[name]?.[v] || []).map(spotOf)){ const x = x0 + s.x * iw, y = y0 + s.y * ih, r = s.r * H * .11; if (x < -r || x > W + r) continue; halo(M.c, x, y, r * 1.6, dim ? .5 : .3, "255,196,110"); halo(M.c, x, y, r * .55, dim ? .85 : .5, "255,232,180"); if (amp) add("M", p => { halo(p.c, x, y, r * 1.1, dim ? .55 : .3, "255,205,125"); halo(p.c, x, y, r * .35, dim ? .8 : .45, "255,240,205"); }); }
  }
  return {MAP, VIEWS, has, wants, viewsOf, pick, want, ready, warm, paint};
})();
