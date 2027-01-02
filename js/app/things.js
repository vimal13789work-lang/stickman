"use strict";
/* जो चीज़ लाइब्रेरी में नहीं है वो AI से उसी वक़्त बनवाना। AI कहानी पढ़कर बताता है कि कौन सी चीज़ें कम हैं और उनका चित्र
   SVG में देता है। उसमें से सिर्फ़ आकार और रंग लिए जाते हैं (कोड, लिंक या तस्वीर नहीं), और वो हमारी कलम से बनते हैं।
   एक बार बनी चीज़ इसी ब्राउज़र में सेव रहती है, और Google से लॉगिन हो तो दूसरे कंप्यूटर पर भी मिलती है। */
const Things = (() => {
  const KEY = "stickman-things", TALL = {"छोटी":50, "मझोली":95, "बड़ी":150, "बहुत बड़ी":220}, MAX = 200, N = s => Story.nfc(s);
  const all = () => Objects.own(), save = () => keep(KEY, JSON.stringify(all())), have = n => ScenesEngine.PROP_LIST.some(p => N(p[1]) === N(n));
  const free = n => { let name = n, i = 2; while (have(name)) name = `${n} रूप ${["दो", "तीन", "चार", "पाँच", "छह", "सात", "आठ", "नौ", "दस"][i++ - 2] || i}`; return name; };
  /* ---- SVG से सिर्फ़ आकार ---- */
  const paint = document.createElement("canvas").getContext("2d");
  const color = v => { if (!v || /^(none|transparent)$/i.test(v) || /url|var|current/i.test(v)) return ""; paint.fillStyle = "#010203"; paint.fillStyle = v; const a = paint.fillStyle; paint.fillStyle = "#040506"; paint.fillStyle = v; const b = paint.fillStyle; if (a !== b) return ""; if (/^#[0-9a-f]{6}$/.test(a)) return a; const m = a.match(/\d+/g); return m ? "#" + m.slice(0, 3).map(x => (+x).toString(16).padStart(2, "0")).join("") : ""; };
  function shapes(svg){
    const doc = new DOMParser().parseFromString(svg.replace(/^[^<]*/, ""), "text/html"), root = doc.querySelector("svg"); if (!root) return []; const out = [];
    for (const e of root.querySelectorAll("path,rect,circle,ellipse,line,polyline,polygon")){
      if (e.closest("defs,clipPath,mask,pattern") || e.closest("[transform]")) continue; const n = (k, d = 0) => { const v = parseFloat(e.getAttribute(k)); return Number.isFinite(v) ? Math.round(v * 10) / 10 : d; }, at = k => { const x = e.closest(`[${k}]`); return x ? x.getAttribute(k) : null; }; let d = "", open = false;
      const oval = (x, y, a, b) => a > 0 && b > 0 ? `M${x - a} ${y}A${a} ${b} 0 1 0 ${x + a} ${y}A${a} ${b} 0 1 0 ${x - a} ${y}Z` : "";
      switch (e.tagName.toLowerCase()){
        case "path": d = e.getAttribute("d") || ""; open = !/z/i.test(d); break; case "circle": d = oval(n("cx"), n("cy"), n("r"), n("r")); break; case "ellipse": d = oval(n("cx"), n("cy"), n("rx"), n("ry")); break;
        case "rect": { const x = n("x"), y = n("y"), w = n("width"), h = n("height"), r = Math.min(n("rx", n("ry")), w / 2, h / 2); if (w > 0 && h > 0) d = r ? `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z` : `M${x} ${y}H${x + w}V${y + h}H${x}Z`; break; }
        case "line": d = `M${n("x1")} ${n("y1")}L${n("x2")} ${n("y2")}`; open = true; break;
        default: { const p = (e.getAttribute("points") || "").match(/-?[\d.]+/g) || []; if (p.length >= 4) d = "M" + p.slice(0, p.length & ~1).map((v, i) => i % 2 ? v + (i < p.length - 2 ? "L" : "") : v + " ").join(""); open = e.tagName.toLowerCase() === "polyline"; if (!open && d) d += "Z"; }
      }
      const f = at("fill"), s = at("stroke"), fill = e.tagName.toLowerCase() === "line" ? "" : f === null ? open ? "" : "#3a404c" : color(f), line = s === null ? fill ? "ink" : "" : color(s) ? fill ? "ink" : color(s) : fill ? "" : "ink", w = Math.max(1, Math.min(30, parseFloat(at("stroke-width")) || 3));
      if (d && (fill || line)) out.push([d.replace(/\s+/g, " ").trim(), fill, line, fill ? 0 : w]);
    }
    return out.slice(0, 90);
  }
  // चित्र कितनी जगह में बना है: उसी से ज़मीन पर टिकाते और साइज़ तय करते हैं
  function fit(list, box, tall){
    const [x0, y0, w, h] = box, k = 240 / Math.max(w, h), c = document.createElement("canvas"); c.width = c.height = 300; const x = c.getContext("2d", {willReadFrequently:true}); x.setTransform(k, 0, 0, k, 30 - x0 * k, 30 - y0 * k);
    for (const [d, f, l, lw] of list) try { const p = new Path2D(d); x.lineWidth = lw || 2; if (f){ x.fillStyle = "#000"; x.fill(p); } if (l) x.stroke(p); } catch { return null; }
    const D = x.getImageData(0, 0, 300, 300).data; let a = 300, b = -1, t = 300, m = -1; for (let i = 0; i < 90000; i++) if (D[i * 4 + 3] > 90){ const X = i % 300, Y = Math.floor(i / 300); if (X < a) a = X; if (X > b) b = X; if (Y < t) t = Y; if (Y > m) m = Y; }
    const bw = (b - a) / k, bh = (m - t) / k; if (b - a < 24 || m - t < 12 && b - a < 60) return null; const s = Math.min(tall / Math.max(bh, bw * .45), 330 / bw);
    return {k:s, cx:x0 + ((a + b) / 2 - 30) / k, by:y0 + (m - 30) / k, w:Math.round(bw * s / 2) + 2, h:Math.round(bh * s) + 2};
  }
  function read(text){
    const out = [], parts = N(text).replace(/```\w*/g, "").split(/^\s*@\s*/m).slice(1);
    for (const p of parts){
      const i = p.indexOf("<svg"), j = p.indexOf("</svg>"); if (i < 0 || j < i) continue; const f = p.slice(0, i).replace(/\n/g, " ").split("|").map(x => x.trim()), svg = p.slice(i, j + 6), tidy = s => (s || "").replace(/[^\p{L}\p{M}\s-]/gu, " ").replace(/\s+/g, " ").trim();
      const name = [...tidy(f[0])].slice(0, 24).join("").trim(); if (name.length < 2) continue; const box = (svg.match(/viewBox\s*=\s*["']([^"']+)/i)?.[1] || "").split(/[\s,]+/).map(Number), list = shapes(svg); if (list.length < 2) continue;
      const size = Object.keys(TALL).sort((a, b) => b.length - a.length).find(k => N(f[2] || "").includes(N(k))) || "मझोली", air = /आसमान/.test(f[3] || ""), m = fit(list, box.length === 4 && box.every(Number.isFinite) && box[2] > 0 && box[3] > 0 ? box : [0, 0, 200, 200], TALL[size]); if (!m) continue;
      out.push({id:"own-" + uid(), name, words:(f[1] || "").split(/[,،]/).map(tidy).filter(x => x.length > 2 && !have(x)).slice(0, 6).join("|"), small:size === "छोटी" && !air ? 1 : 0, air:air ? 330 : 0, go:/चलती|उड़ती/.test(f[4] || "") ? 200 : 0, at:Date.now(), ...m, list});
    }
    return out;
  }
  const RULES = `चित्र के नियम:
- viewBox="0 0 200 200"। चीज़ पूरे डिब्बे में बड़ी बने, नीचे y=195 पर टिकी हो, बगल से या सामने से दिखे, और मुँह दाईं तरफ़ हो।
- सिर्फ़ path, rect, circle, ellipse, line, polygon। transform, g, defs, gradient, text, image, style कुछ नहीं।
- साफ़ कार्टून चित्र: 8 से 30 आकार, पीछे वाला हिस्सा पहले, हर आकार में fill का चटक सादा रंग (#rrggbb)। बाहर की काली लाइन अपने आप लगेगी, इसलिए भरे हुए आकार में stroke मत दो। पतली चीज़ (तार, डंडी) के लिए fill="none" stroke="#रंग" stroke-width="6"।
- पहली नज़र में पहचान आए: उस चीज़ के खास हिस्से ज़रूर बनाओ। कोई कंपनी का निशान, मशहूर कार्टून या किसी असली इंसान का चेहरा नहीं।

जवाब ठीक इस ढंग में, हर चीज़ के लिए:
@ नाम | इसके दूसरे नाम या रूप, कॉमा से | छोटी या मझोली या बड़ी या बहुत बड़ी | ज़मीन या आसमान | खड़ी या चलती
<svg viewBox="0 0 200 200">…</svg>

साइज़: छोटी = हाथ में आ जाए, मझोली = कमर तक, बड़ी = आदमी जितनी, बहुत बड़ी = आदमी से ऊँची।`;
  const missing = text => `नीचे एक हिंदी स्टिकमैन कार्टून की कहानी है। उसमें से वो चीज़ें ढूँढो जो पर्दे पर दिखनी चाहिए पर मेरी लाइब्रेरी में नहीं हैं, और उनका चित्र SVG में बनाओ।

- सिर्फ़ ठोस चीज़ें (जानवर भी चलेंगे) जो कहानी में सच में मौजूद हों। लोग, जगह, मौसम, कपड़े, भाव और मुहावरे वाली चीज़ें नहीं।
- बैकग्राउंड की चीज़ें कभी नहीं: नदी, तालाब, समुद्र, पानी, पेड़, जंगल, घास, पहाड़, सड़क, रास्ता, आसमान, बादल, ज़मीन। ये सीन में पहले से बड़ी बनी होती हैं।
- जो चीज़ मौजूद नहीं है ("मेरे पास ... नहीं है") वो भी नहीं।
- ज़्यादा से ज़्यादा 5, सबसे ज़रूरी पहले। नाम वही लिखो जो कहानी में आया है।
- लाइब्रेरी में वही या लगभग वही चीज़ हो तो छोड़ दो। कुछ भी कम न हो तो सिर्फ़ लिखो: सब है

मेरी लाइब्रेरी में ये पहले से हैं: ${[...new Set([...ScenesEngine.PROP_LIST.map(p => p[1]), ...Objects.LIST.flatMap(o => (o.words || "").split("|")).filter(Boolean), ...CharacterEngine.OPTIONS.beast.slice(1).map(b => b[1])])].join(", ")}

${RULES}

कहानी:
${text}`;
  const one = (name, again) => `"${name}" का चित्र SVG में बनाओ, एक स्टिकमैन कार्टून में रखने के लिए।${again ? " ये पहले भी बन चुका है, इसलिए इस बार अलग रंग और अलग डिज़ाइन का बनाओ।" : ""} सिर्फ़ यही एक चीज़।\n\n${RULES}`;
  function add(list){ const got = []; for (const o of list){ if (all().length >= MAX) break; const c = Objects.learn({...o, name:free(o.name)}); if (c) got.push(c); } if (got.length && !save()) toast("ब्राउज़र में जगह भर गई, नई चीज़ सेव नहीं हुई।"); return got; }
  // कहानी बदली हो तभी पूछते हैं; एक ही कहानी पर दोबारा खर्च नहीं
  const storyText = () => items.filter(i => i.type === "line" && i.say && !i.mute).map(i => (i.who ? i.who + ": " : "") + i.say).join("\n").slice(0, 14000), mark = () => { let h = 7; for (const c of storyText()) h = (h * 31 + c.codePointAt(0)) >>> 0; return h.toString(36); };
  const needed = () => (set.art !== "real" || set.toons) && set.aithings !== false && set.autofill !== false && set.autoprops !== false && !!AI.ready() && storyText().length > 20 && storyNow()?.things !== mark();
  async function fromStory(signal, note = () => {}){ const s = storyNow(), m = mark(), r = await AI.chat([{role:"user", content:missing(storyText())}], signal || new AbortController().signal, note), got = add(read(r).filter(o => !have(o.name)).slice(0, 5)); if (s && (got.length || !/@/.test(r))){ s.things = m; saveStories(); } return got; }
  async function make(name, signal, note = () => {}, again){ const l = read(await AI.chat([{role:"user", content:one(name, again)}], signal || new AbortController().signal, note)).slice(0, 1); if (!l.length) throw new Error("AI का चित्र ठीक से नहीं आया। फिर से कोशिश करो।"); const o = {...l[0], name}; if (again) o.words = [again.words, o.words].filter(Boolean).join("|"); const got = add([o]); if (!got.length) throw new Error(all().length >= MAX ? `${MAX} चीज़ें हो चुकी हैं। पहले कोई पुरानी हटाओ।` : "AI का चित्र ठीक से नहीं आया। फिर से कोशिश करो।"); return got[0]; }
  const remove = id => { Objects.forget(id); save(); };
  function replace(list){ for (const o of all()) Objects.forget(o.id); for (const o of (list || []).slice().sort((a, b) => (a.at || 0) - (b.at || 0)).slice(-MAX)) Objects.learn(o); save(); }
  const said = got => `AI ने ${got.length === 1 ? "एक नई चीज़ बनाई" : `${got.length} नई चीज़ें बनाईं`}: ${got.map(o => o.name).join(", ")}`;
  return {all, needed, fromStory, make, remove, replace, read, said};
})();
