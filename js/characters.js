"use strict";
/* कैरेक्टर इंजन: किरदारों की लाइब्रेरी, उनका रूप, उनके पोज़, और उन्हें बनाना। */
const CharacterEngine = (() => {
  const INK = "#15181f";
  const OPTIONS = {
    size:   [["kid", "बच्चा"], ["normal", "सामान्य"], ["tall", "लंबा"]],
    body:   [["thin", "पतला"], ["normal", "सामान्य"], ["heavy", "मोटा"]],
    hair:   [["none", "बिना बाल"], ["spikes", "खड़े बाल"], ["short", "छोटे बाल"], ["curly", "घुंघराले"], ["pony", "चोटी"], ["long", "लंबे बाल"], ["bun", "जूड़ा"], ["sides", "गंजा, किनारे बाल"], ["mohawk", "मोहॉक"], ["braids", "दो चोटी"], ["afro", "फूले हुए"]],
    hairColor: [["#15181f", "काले"], ["#6b4226", "भूरे"], ["#a4abb3", "सफ़ेद"], ["#a8331c", "मेहंदी"], ["#c99a1e", "सुनहरे"]],
    hat:    [["none", "कुछ नहीं"], ["cap", "कैप"], ["topi", "टोपी"], ["pagdi", "पगड़ी"], ["hat", "हैट"], ["police", "पुलिस टोपी"], ["crown", "मुकुट"], ["helmet", "हेलमेट"], ["party", "पार्टी टोपी"], ["chef", "शेफ़ टोपी"], ["grad", "डिग्री वाली टोपी"], ["phones", "हेडफ़ोन"], ["horns", "सींग"], ["ribbon", "रिबन"], ["santa", "सांता टोपी"], ["nurse", "नर्स की टोपी"]],
    glasses:[["none", "कुछ नहीं"], ["clear", "चश्मा"], ["dark", "काला चश्मा"], ["round", "गोल चश्मा"], ["bandit", "चोर वाला मास्क"], ["surgical", "डॉक्टर वाला मास्क"]],
    beard:  [["none", "कुछ नहीं"], ["mustache", "मूँछ"], ["beard", "दाढ़ी"], ["both", "दाढ़ी और मूँछ"]],
    outfit: [["none", "कुछ नहीं"], ["shirt", "शर्ट"], ["kurta", "कुर्ता"], ["frock", "फ्रॉक"], ["tie", "टाई"], ["gamcha", "गमछा"], ["cape", "केप"], ["saree", "साड़ी"], ["suit", "सूट"], ["coat", "डॉक्टर कोट"], ["jersey", "जर्सी"], ["apron", "एप्रन"]],
    head:   [["round", "गोल"], ["robot", "रोबोट"], ["cat", "बिल्ली"], ["dog", "कुत्ता"], ["rabbit", "खरगोश"]],
    skin:   [["#ffffff", "सफ़ेद"], ["#f6d9bd", "गोरा"], ["#d9a877", "गेहुँआ"], ["#a8754a", "साँवला"], ["#a9d6a0", "हरा"], ["#b9cbe6", "नीला"]],
    ink:    [["#15181f", "काली"], ["#1746d1", "नीली"], ["#a8281a", "लाल"], ["#227046", "हरी"]],
    shoes:  [["none", "नहीं"], ["yes", "हाँ"]],
    held:   [["none", "कुछ नहीं"], ["phone", "मोबाइल"], ["book", "किताब"], ["umbrella", "छाता"], ["flower", "फूल"], ["balloon", "गुब्बारा"], ["bat", "बल्ला"], ["stick", "लाठी"], ["mic", "माइक"], ["cup", "चाय"], ["bag", "झोला"], ["sword", "तलवार"]],
    vfx:    [["none", "सामान्य"], ["phone", "फ़ोन जैसी"], ["echo", "गूँज"], ["robot", "रोबोट जैसी"], ["whisper", "दबी हुई"]],
  };
  const BASE = {size:"normal", body:"normal", hair:"none", hairColor:INK, hat:"none", glasses:"none", beard:"none", outfit:"none", head:"round", skin:"#ffffff", ink:INK, shoes:"none", held:"none", vfx:"none", photo:"", photoSize:1, color:"#1746d1", voice:"hi_IN-pratham-medium", pitch:1};
  const F = "hi_IN-priyamvada-medium", M = "hi_IN-pratham-medium", M2 = "hi_IN-rohan-medium";
  const PRESETS = [
    {name:"राजू", color:"#1746d1", voice:M},
    {name:"मोहित", hair:"spikes", outfit:"shirt", color:"#b3401f", voice:M2},
    {name:"श्याम", hat:"cap", color:"#227046", voice:M, pitch:.92},
    {name:"मीना", hair:"long", outfit:"frock", color:"#a02a6d", voice:F},
    {name:"प्रिया", hair:"pony", glasses:"clear", outfit:"shirt", color:"#7a3a9c", voice:F, pitch:1.06},
    {name:"गुड़िया", size:"kid", hair:"pony", outfit:"frock", color:"#c2452d", voice:F, pitch:1.25},
    {name:"छोटू", size:"kid", hair:"curly", outfit:"shirt", color:"#8a6100", voice:F, pitch:1.18},
    {name:"दादाजी", hair:"sides", hairColor:"#a4abb3", glasses:"clear", beard:"mustache", outfit:"kurta", color:"#4d6272", voice:M2, pitch:.88},
    {name:"दादी", hair:"bun", hairColor:"#a4abb3", glasses:"clear", outfit:"frock", color:"#7b5a86", voice:F, pitch:.9},
    {name:"चाचा", hat:"pagdi", beard:"both", outfit:"kurta", body:"heavy", color:"#b25a00", voice:M2, pitch:.94},
    {name:"पुलिस", hat:"police", glasses:"dark", beard:"mustache", outfit:"shirt", size:"tall", color:"#7a6235", voice:M, pitch:.86},
    {name:"राजा", hat:"crown", beard:"beard", outfit:"cape", color:"#8e1f2f", voice:M2, pitch:.84},
  ];
  // दूसरे वर्ज़न में जुड़े किरदार; पुरानी लाइब्रेरी में एक बार अपने आप जुड़ते हैं
  const MORE = [
    {name:"डॉक्टर", hair:"short", outfit:"coat", glasses:"round", color:"#0f6b75", voice:F, pitch:.97},
    {name:"टीचर", hair:"bun", outfit:"saree", glasses:"clear", held:"book", color:"#227046", voice:F, pitch:.95},
    {name:"किसान", hat:"pagdi", beard:"mustache", outfit:"kurta", held:"stick", color:"#8a6100", voice:M2, pitch:.92},
    {name:"शेफ़", hat:"chef", outfit:"apron", body:"heavy", beard:"mustache", color:"#b3401f", voice:M, pitch:.95},
    {name:"खिलाड़ी", hat:"helmet", outfit:"jersey", held:"bat", shoes:"yes", color:"#1746d1", voice:M, pitch:1.05},
    {name:"चोर", glasses:"bandit", outfit:"jersey", held:"bag", color:"#3a424b", voice:M2, pitch:.9},
    {name:"हीरो", hair:"short", glasses:"bandit", outfit:"cape", body:"heavy", color:"#a8281a", voice:M, pitch:.88},
    {name:"रोबोट", head:"robot", skin:"#b9cbe6", vfx:"robot", color:"#56616b", voice:M, pitch:1},
    {name:"बिल्ली", head:"cat", size:"kid", color:"#b25a00", voice:F, pitch:1.35},
    {name:"शेरू", head:"dog", size:"kid", skin:"#d9a877", color:"#6b4226", voice:M, pitch:1.2},
    {name:"एलियन", skin:"#a9d6a0", hat:"horns", size:"kid", vfx:"echo", color:"#227046", voice:M2, pitch:1.3},
    {name:"बॉस", hair:"sides", outfit:"suit", glasses:"clear", held:"cup", color:"#2d3947", voice:M2, pitch:.86},
  ];
  const KEY = "stickman-library";
  const uid = () => Math.random().toString(36).slice(2, 10);
  const complete = c => {
    const o = {...BASE, ...c, id:c.id || uid()};
    for (const k in OPTIONS) if (!OPTIONS[k].some(v => v[0] === o[k])) o[k] = BASE[k];
    if (!/^data:image\/(webp|png|jpeg);base64,/.test(o.photo)) o.photo = "";
    o.photoSize = Math.max(.6, Math.min(2, +o.photoSize || 1));
    if (!/^#[0-9a-f]{6}$/i.test(o.color)) o.color = BASE.color;
    o.pitch = Math.max(.75, Math.min(1.4, +o.pitch || 1));
    return o;
  };
  let lib;
  try { lib = JSON.parse(localStorage.getItem(KEY)).map(complete); } catch { lib = null; }
  if (!lib) lib = PRESETS.map(complete);
  const same = (a, b) => Story.nfc(a).trim().toLowerCase() === Story.nfc(b).trim().toLowerCase();
  try { if (localStorage.getItem(KEY + "-v") !== "2") for (const c of MORE) if (!lib.some(x => same(x.name, c.name))) lib.push(complete(c)); } catch { lib.push(...MORE.map(complete)); }
  // दूसरे टैब में किरदार बदले तो यहाँ भी दिखे
  const reload = () => { try { lib = JSON.parse(localStorage.getItem(KEY)).map(complete); } catch {} };
  const photos = new Map();
  function photoOf(src){
    if (!src) return null; const old = photos.get(src); if (old) return old.ok ? old.img : null;
    const e = {img:new Image(), ok:false}; photos.set(src, e); e.wait = e.img.decode ? (e.img.src = src, e.img.decode().then(() => { e.ok = true; Assets.onready(); }, () => {})) : Promise.resolve(); return null;
  }
  const photosReady = looks => Promise.all(looks.filter(l => l.photo).map(l => { photoOf(l.photo); return photos.get(l.photo).wait; }));
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(lib)); localStorage.setItem(KEY + "-v", "2"); return true; } catch { return false; } };
  save();
  const get = name => lib.find(c => same(c.name, name));
  // कहानी में ऐसा नाम हो जो लाइब्रेरी में नहीं है, तो उसे भी अपना एक रूप मिलता है।
  const resolve = (name, i = 0) => get(name) || complete({...PRESETS[i % 5], id:"auto-" + name, name, auto:true});
  function put(c){
    c = complete(c); delete c.auto;
    const i = lib.findIndex(x => x.id === c.id);
    if (i < 0) lib.push(c); else lib[i] = c;
    return save();
  }
  function remove(id){ const i = lib.findIndex(c => c.id === id); if (i < 0) return () => {}; const [c] = lib.splice(i, 1); save(); return () => { lib.splice(i, 0, c); save(); }; }
  const nameError = (name, id) => {
    if (!name) return "नाम लिखो।";
    if ([...name].length > 20) return "नाम 20 अक्षर से छोटा रखो।";
    if (/[:：\[\]|।!?,،]/.test(name)) return "नाम में सिर्फ़ अक्षर और नंबर रखो।";
    if (/^(सीन|दृश्य|scene|किरदार|cast|रूप|शीर्षक|म्यूज़िक)$/i.test(Story.nfc(name))) return "ये नाम कहानी में खास काम के लिए है। दूसरा नाम रखो।";
    if (lib.some(c => c.id !== id && same(c.name, name))) return "इस नाम का किरदार पहले से है।";
    return "";
  };
  // किस टाइप का किरदार: जो यहाँ लिखा है उसी में से चुनता है, बाकी चीज़ें सादी रहती हैं
  const MALE = {voice:[M, M2]}, FEM = {voice:[F], beard:["none"]};
  const TYPES = [
    ["any", "कोई भी", null],
    ["man", "आम आदमी", {...MALE, hair:["short", "spikes", "sides", "curly"], beard:["none", "mustache", "beard", "none"], outfit:["shirt", "kurta", "jersey"], glasses:["none", "none", "clear"], body:["normal", "heavy", "thin"], shoes:["yes", "none"]}],
    ["woman", "आम औरत", {...FEM, hair:["long", "bun", "braids", "pony"], outfit:["saree", "frock", "kurta"], glasses:["none", "none", "round"], held:["none", "none", "bag"]}],
    ["girl", "लड़की", {...FEM, hair:["long", "pony", "braids", "curly"], hat:["none", "ribbon", "none"], outfit:["frock", "shirt"], held:["none", "phone", "book", "flower"], pitch:[1.06, 1.12]}],
    ["boy", "लड़का", {...MALE, hair:["spikes", "short", "curly", "mohawk"], hat:["none", "cap", "phones"], outfit:["shirt", "jersey"], held:["none", "phone", "none"], shoes:["yes"], pitch:[1.05, 1.1]}],
    ["kid", "बच्चा", {voice:[F], size:["kid"], hair:["curly", "spikes", "pony", "braids"], outfit:["shirt", "frock", "jersey"], hat:["none", "party", "cap"], held:["none", "balloon", "book"], pitch:[1.2, 1.3]}],
    ["old", "बुज़ुर्ग", {...MALE, hair:["sides", "none"], hairColor:["#a4abb3"], beard:["mustache", "beard", "both"], glasses:["clear", "round"], outfit:["kurta"], held:["stick", "none"], pitch:[.86, .92]}],
    ["thief", "चोर", {...MALE, hat:["none", "cap"], hair:["none", "short"], glasses:["bandit"], outfit:["jersey"], color:["#3a424b", "#15181f"], held:["bag"], beard:["none", "beard"], pitch:[.88, .95]}],
    ["nurse", "नर्स", {...FEM, hat:["nurse"], hair:["bun", "short", "pony"], outfit:["frock"], color:["#5fa8b8", "#8fb7d6"], glasses:["none", "surgical", "none"], shoes:["yes"]}],
    ["doctor", "डॉक्टर", {voice:[F, M], outfit:["coat"], hair:["short", "bun", "sides"], glasses:["clear", "round", "surgical"], color:["#0f6b75", "#1746d1"], shoes:["yes"]}],
    ["teacher", "टीचर", {...FEM, outfit:["saree", "suit"], hair:["bun", "long"], glasses:["clear", "round"], held:["book", "stick"]}],
    ["police", "पुलिस", {...MALE, hat:["police"], outfit:["shirt"], color:["#7a6235"], beard:["mustache", "none"], glasses:["dark", "none"], size:["tall"], held:["stick", "none"], shoes:["yes"], pitch:[.85, .92]}],
    ["farmer", "किसान", {...MALE, hat:["pagdi"], outfit:["kurta"], beard:["mustache", "both"], held:["stick"], color:["#8a6100", "#b25a00", "#227046"]}],
    ["boss", "बॉस", {...MALE, outfit:["suit"], hair:["sides", "short"], glasses:["clear", "none"], held:["cup", "phone", "none"], body:["normal", "heavy"], color:["#2d3947", "#4d3a52"], pitch:[.84, .9]}],
    ["hero", "हीरो", {...MALE, outfit:["cape"], glasses:["bandit"], hair:["short", "spikes"], body:["heavy", "normal"], color:["#a8281a", "#1746d1", "#227046"], pitch:[.88, .95]}],
    ["king", "राजा या रानी", {voice:[M2, F], hat:["crown"], outfit:["cape"], hair:["none", "long"], beard:["beard", "none"], held:["sword", "none"], color:["#8e1f2f", "#5b2a86"]}],
    ["player", "खिलाड़ी", {...MALE, outfit:["jersey"], hat:["helmet", "cap"], held:["bat"], shoes:["yes"], hair:["short", "spikes"]}],
    ["chef", "शेफ़", {...MALE, hat:["chef"], outfit:["apron"], beard:["mustache", "none"], body:["heavy", "normal"]}],
    ["robot", "रोबोट", {voice:[M, F], head:["robot"], skin:["#b9cbe6", "#ffffff"], vfx:["robot"], outfit:["none", "tie"], hat:["none", "phones"]}],
    ["animal", "जानवर", {voice:[F, M], head:["cat", "dog", "rabbit"], size:["kid"], skin:["#ffffff", "#d9a877", "#f6d9bd"], outfit:["none", "gamcha"], hat:["none", "ribbon"], pitch:[1.2, 1.35]}],
    ["alien", "एलियन", {voice:[M2], skin:["#a9d6a0", "#b9cbe6"], hat:["horns", "none"], size:["kid", "tall"], vfx:["echo", "robot"], pitch:[1.15, 1.35], outfit:["none", "cape"]}],
  ];
  const COLORS = ["#1746d1", "#b3401f", "#227046", "#a02a6d", "#7a3a9c", "#8a6100", "#0f6b75"];
  function randomOf(type){
    const spec = (TYPES.find(t => t[0] === type) || [])[2]; if (!spec) return {...random(), photo:""};
    const o = {...BASE, id:undefined, color:COLORS[Math.floor(Math.random() * COLORS.length)]};
    for (const k in spec) o[k] = spec[k][Math.floor(Math.random() * spec[k].length)];
    if (o.hair === "none" && !spec.hair) o.hair = "none"; delete o.id; return o;
  }
  const random = () => { const o = {}; for (const k in OPTIONS){ if (["skin", "ink", "vfx", "head", "held"].includes(k) && Math.random() < .75){ o[k] = BASE[k]; continue; } const v = OPTIONS[k]; o[k] = v[Math.floor(Math.random() * v.length)][0]; } o.color = ["#1746d1","#b3401f","#227046","#a02a6d","#7a3a9c","#8a6100","#0f6b75"][Math.floor(Math.random() * 7)]; return o; };
  // सफ़ेद पर पढ़ने लायक गहरा रंग
  function textColor(hex){
    let c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
    const lum = a => a.map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
    while (lum(c) > .17) c = c.map(v => v * .92);
    return `rgb(${c.map(Math.round).join()})`;
  }

  /* ---- पोज़ ---- */
  // कोण रेडियन में: 0 = नीचे, धनात्मक = सामने की ओर। [ऊपरी हिस्सा, जोड़ का मोड़]
  const pose = (aL, aR, lL, lR, lean = 0, dy = 0, nod = 0, rot = 0, lift = 0) => [...aL, ...aR, ...lL, ...lR, lean, dy, nod, rot, lift];
  const mix = (a, b, w) => a.map((x, i) => x + (b[i] - x) * w);
  const S = Math.sin, ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  const idle = (t, k) => pose([-.28 + S(t * 1.7 + k) * .03, .15], [.28 + S(t * 1.7 + k) * .03, .15], [-.16, 0], [.16, 0], 0, 0, S(t * 1.3 + k) * .02);
  const seat = t => pose([.35, .75], [.5, .75], [1.45, -1.45], [1.55, -1.5], 0, 0, S(t * 1.3) * .02);
  // e = आवाज़ का ज़ोर (0 से 1): ज़ोर से बोलने पर हाथ और सिर ज़्यादा हिलते हैं
  const talk = (t, e) => pose([-.3, .2], [.45 + e * .4 + S(t * 3.1) * .22, .95 + e * .45 + S(t * 4.3) * .3], [-.16, 0], [.16, 0], .02, 0, (e - .5) * .1 + S(t * 4) * .03);
  const walk = ph => { const s = S(ph), c = Math.cos(ph); return pose([-s * .55, .35], [s * .55, .35], [s * .5, -.1 - Math.max(0, c) * .75], [-s * .5, -.1 - Math.max(0, -c) * .75], .06); };
  function action(a, t){
    switch (a){
      case "wave":   return pose([-.28, .15], [2.5, .35 + S(t * 11) * .45], [-.16, 0], [.16, 0]);
      case "namaste":return pose([.55, 1.75], [.5, 1.8], [-.1, 0], [.1, 0], .14 * ease(t * 2), 0, .12);
      case "point":  return pose([-.28, .15], [1.5, .06 + S(t * 6) * .05], [-.2, 0], [.24, 0], .06);
      case "think":  return pose([.55, 1.1], [.45, 2.25], [-.12, 0], [.12, 0], 0, 0, .12 + S(t * 2) * .04);
      case "clap":   { const c = Math.abs(S(t * 9)) * .4; return pose([1.05 + c, .75], [1.05 - c, .75], [-.16, 0], [.16, 0]); }
      case "dance":  return pose([-1.9 + S(t * 7) * .6, -.7], [1.9 + S(t * 7) * .6, .7], [-.28 + S(t * 7) * .2, -.2], [.28 + S(t * 7) * .2, -.2], S(t * 7) * .14, Math.abs(S(t * 7)) * 12);
      case "laugh":  return pose([.5, 1.35], [.6, 1.35], [-.18, 0], [.18, 0], -.1 + S(t * 16) * .03, Math.abs(S(t * 13)) * 3, -.16);
      case "cry":    return pose([.55, 2.3], [.6, 2.3], [-.1, 0], [.1, 0], .16, 0, .25 + S(t * 9) * .03);
      case "angry":  return pose([-.75, 1.45], [.8, -1.45], [-.24, 0], [.24, 0], .08 + S(t * 20) * .012);
      case "run":    { const p = walk(t * 15); p[8] = .24; p[1] = p[3] = 1.3; return p; }
      case "sneak":  return pose([.8, 1.2], [.9, 1.3], [-.1, -.7], [.5, -.9], .4 + S(t * 4) * .04, 0, .1);
      case "hug":    return pose([1.25, .35], [1.4, .3], [-.14, 0], [.14, 0], .1);
      case "shake":  return pose([-.28, .15], [1.15 + S(t * 12) * .14, .25], [-.16, 0], [.16, 0], .05);
      case "yes":    return pose([-.28, .15], [.28, .15], [-.16, 0], [.16, 0], 0, 0, .1 + S(t * 8) * .2);
      case "no":     return pose([-.28, .15], [.9, 1.4 + S(t * 9) * .3], [-.16, 0], [.16, 0]);
      case "fly":    return pose([2.7, .1], [2.95, 0], [-.05, -.1], [.12, -.1], 0, 0, -.5, 1.05, 170 + S(t * 3) * 14);
      case "fall":   return pose([-.3, 0], [2.6, .3], [-.12, 0], [.5, -.4], 0, 0, 0, -ease(t * 2.6) * 1.52, 7);
      case "sleep":  return pose([.3, .3], [.4, .5], [-.05, 0], [.12, -.2], 0, 0, 0, -1.52, 9 + S(t * 2) * 1.5);
      case "kick":   { const k = Math.max(0, S(t * 5.5)); return pose([-.9, -.3], [.9, .3], [-.14, 0], [.2 + k * 1.35, -.9 + k * .9], -.2 * k); }
      case "punch":  { const k = Math.max(0, S(t * 9)); return pose([.9, 1.6], [.7 + k * .85, 1.5 - k * 1.5], [-.35, 0], [.35, -.15], .12 * k); }
      case "sing":   return pose([-1.1 + S(t * 3) * .5, -.6], [.75, 1.95], [-.18, 0], [.18, 0], S(t * 3) * .07, 0, -.08);
      case "phone":  return pose([-.28, .15], [.55, 2.35], [-.16, 0], [.16, 0], 0, 0, .05);
      case "read":   return pose([.65, 1.05], [.75, 1.0], [-.14, 0], [.14, 0], 0, 0, .22);
      case "eat":    return pose([.5, 1.1], [.7, 1.5 + Math.max(0, S(t * 5)) * .6], [-.14, 0], [.14, 0], 0, 0, .08);
      case "drink":  return pose([-.28, .15], [.95, 1.75], [-.14, 0], [.14, 0], -.05, 0, -.2);
      case "salute": return pose([-.1, 0], [1.9, 1.5], [-.06, 0], [.06, 0], -.02);
      case "bow":    return pose([.5, .2], [.6, .2], [-.1, 0], [.1, 0], .95 * ease(t * 1.8) * ease((2.1 - t) * 2), 0, .2);
      case "shrug":  return pose([-.55, -1.35], [.55, 1.35], [-.16, 0], [.16, 0], 0, Math.abs(S(t * 3)) * 4, .08);
      case "surprise":return pose([-2.1, -.5], [2.1, .5], [-.25, 0], [.25, 0], -.12, t < .4 ? S(t / .4 * Math.PI) * 26 : 0, -.1);
      case "scared": return pose([.7, 2.1], [.8, 2.1], [-.08, -.25], [.2, -.3], .1 + S(t * 38) * .02, 0, .1);
      case "shy":    return pose([.1, .3], [.5, 2.3], [-.04, 0], [.14, -.1], .08 + S(t * 2.4) * .06, 0, .25);
      case "spin":   return pose([-1.5, 0], [1.5, 0], [-.12, 0], [.12, 0]);
      case "yoga":   return pose([-2.85, .1], [2.85, -.1], [.02, 0], [1.0, -2.1], 0, 0, 0);
      case "squat":  { const k = .5 - .5 * Math.cos(t * 5); return pose([1.5, 0], [1.55, 0], [1.1 * k - .1, -1.75 * k], [1.2 * k + .1, -1.8 * k], .3 * k); }
      case "selfie": return pose([-.7, -1.2], [2.0, .05], [-.16, 0], [.16, 0], -.06, 0, -.12);
      case "bat":    { const k = ease((S(t * 4 - 1.4) + 1) / 2); return pose([-.5 + k * 1.9, .3], [-.3 + k * 1.9, .3], [-.35, 0], [.35, -.1], .15); }
      case "drum":   return pose([.75, .5 + S(t * 14) * .35], [.95, .5 - S(t * 14) * .35], [-.16, 0], [.16, 0], S(t * 7) * .04, Math.abs(S(t * 7)) * 5);
      case "victory":return pose([-2.6, .1], [2.6, -.1], [-.2, 0], [.2, 0], 0, Math.abs(S(t * 6)) * 24, -.12);
      case "search": return pose([-.28, .15], [1.9, 1.5], [-.16, 0], [.16, 0], .08 + S(t * 2) * .08);
      case "jump":   {
        const p = t % 1, up = p > .22 && p < .8 ? S((p - .22) / .58 * Math.PI) : 0, sq = up ? 0 : .55;
        return pose([-1 - up * 1.3, 0], [1 + up * 1.3, 0], [-.1 + sq, -sq * 1.7], [.2 + sq, -sq * 1.7], sq * .2, up * 105);
      }
    }
    return null;
  }

  /* ---- बनाना ---- */
  const SIZE = {kid:.7, normal:1, tall:1.12}, WEIGHT = {thin:4.5, normal:6.5, heavy:9.5};
  const HATTOP = {none:0, cap:8, topi:10, pagdi:16, hat:22, police:18, crown:22, helmet:8, party:32, chef:28, grad:16, phones:6, horns:16, ribbon:12, santa:24, nurse:14};
  const HEADTOP = {robot:20, cat:14, dog:2, rabbit:40};

  // हाथ में पकड़ी चीज़ें; (x, y) = हथेली
  function prop(c, kind, x, y, col, t){
    const P = (...a) => { c.beginPath(); for (let i = 0; i < a.length; i += 2) i ? c.lineTo(a[i], a[i + 1]) : c.moveTo(a[i], a[i + 1]); };
    c.save(); c.translate(x, y); c.lineWidth = 3; c.fillStyle = "#fff";
    const box = (a, b, w, h, f) => { c.fillStyle = f; c.fillRect(a, b, w, h); c.strokeRect(a, b, w, h); };
    switch (kind){
      case "phone": box(-6, -13, 12, 22, "#2d3947"); break;
      case "book": P(-16, -10, 0, -5, 16, -10, 16, 10, 0, 15, -16, 10); c.closePath(); c.fillStyle = "#fff"; c.fill(); c.stroke(); P(0, -5, 0, 15); c.stroke(); break;
      case "umbrella": P(0, 6, 0, -112); c.stroke(); c.fillStyle = col; c.beginPath(); c.arc(0, -108, 66, Math.PI, 0); c.quadraticCurveTo(48, -118, 33, -108); c.quadraticCurveTo(16, -118, 0, -108); c.quadraticCurveTo(-16, -118, -33, -108); c.quadraticCurveTo(-48, -118, -66, -108); c.fill(); c.stroke(); break;
      case "flower": c.strokeStyle = "#227046"; P(0, 10, 2, -26); c.stroke(); c.fillStyle = "#d6336c"; for (let i = 0; i < 5; i++){ c.beginPath(); c.arc(2 + S(i * 1.257) * 8, -32 + Math.cos(i * 1.257) * 8, 6, 0, 7); c.fill(); } c.fillStyle = "#f2c230"; c.beginPath(); c.arc(2, -32, 5, 0, 7); c.fill(); break;
      case "balloon": { const s = S(t * 1.8) * 8; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(s * -.5, -50, s, -92); c.stroke(); c.lineWidth = 3; c.fillStyle = "#d6336c"; c.beginPath(); c.ellipse(s, -120, 23, 28, 0, 0, 7); c.fill(); c.stroke(); break; }
      case "bat": c.rotate(-.5); box(-3, -14, 6, 24, "#6b4226"); box(-7, -72, 14, 58, "#e0b66f"); break;
      case "stick": c.strokeStyle = "#6b4226"; c.lineWidth = 6; P(2, -64, 0, 62); c.stroke(); break;
      case "mic": box(-3, -6, 6, 20, "#2d3947"); c.fillStyle = "#8b96a0"; c.beginPath(); c.arc(0, -11, 8, 0, 7); c.fill(); c.stroke(); break;
      case "cup": box(-8, -12, 17, 17, "#fff"); c.beginPath(); c.arc(12, -4, 5, -1.4, 1.4); c.stroke(); c.lineWidth = 2; c.strokeStyle = "#8b96a0"; c.beginPath(); c.moveTo(0, -17); c.quadraticCurveTo(5, -24, S(t * 3) * 3, -31); c.stroke(); break;
      case "bag": c.beginPath(); c.arc(0, 8, 9, Math.PI, 0); c.stroke(); box(-17, 8, 34, 30, col); break;
      case "sword": c.rotate(.25); box(-3, -78, 6, 68, "#d7dee4"); box(-13, -12, 26, 5, "#f2c230"); box(-3, -7, 6, 15, "#6b4226"); break;
      case "food": c.fillStyle = "#e0b66f"; c.beginPath(); c.arc(4, -6, 10, 0, 7); c.fill(); c.stroke(); break;
    }
    c.restore();
  }
  function draw(c, {x, ground, z, dir = 1, pose:v, face, look, name, font}){
    const INK = look.ink;
    const L = {torso:92, up:46, low:44, thigh:52, shin:54, neck:9, head:30}, lw = WEIGHT[look.body];
    const at = (p, len, ang) => [p[0] + S(ang) * len, p[1] + Math.cos(ang) * len];
    const leg = i => { const k = at([0, 0], L.thigh, v[i]); return [k, at(k, L.shin, v[i] + v[i + 1])]; };
    const l1 = leg(4), l2 = leg(6);
    const hip = [0, -Math.max(l1[1][1], l2[1][1]) - v[9]];
    const sh = at(hip, L.torso, Math.PI - v[8]);
    const hd = at(sh, L.neck + L.head, Math.PI - v[8] - v[10]);
    const root = at(hip, L.torso - 9, Math.PI - v[8]);
    const arm = i => { const e = at(root, L.up, v[i]); return [e, at(e, L.low, v[i] + v[i + 1])]; };
    const path = p => { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); };
    const line = (...p) => { path(p); c.stroke(); };
    const shape = (fill, ...p) => { path(p); c.closePath(); c.fillStyle = fill; c.fill(); c.stroke(); };
    const add = q => [q[0] + hip[0], q[1] + hip[1]];
    const torso = f => { c.save(); c.translate(hip[0], hip[1]); c.rotate(v[8]); f(); c.restore(); };
    c.save();
    c.translate(x, ground); c.scale(z * SIZE[look.size], z * SIZE[look.size]);
    const rot = v[11] || 0, lift = v[12] || 0;
    c.fillStyle = "rgba(20,25,35,.10)";
    c.beginPath(); c.ellipse(0, 3, (Math.abs(rot) > .8 ? 90 : 44) - Math.min(22, (v[9] + lift) * .2), 6, 0, 0, 7); c.fill();
    const turn = face.turn ? (Math.cos(face.turn) < 0 ? -1 : 1) * Math.max(.12, Math.abs(Math.cos(face.turn))) : 1;
    c.translate(0, -lift); c.scale(dir * turn, 1); if (rot) { c.translate(0, 0); c.rotate(rot); }
    c.lineCap = c.lineJoin = "round"; c.strokeStyle = INK; c.lineWidth = lw;
    if (face.stool > .5){ c.lineWidth = 4; const y = hip[1] + 5; line([-24, y], [22, y]); line([-18, y], [-22, 0]); line([16, y], [20, 0]); c.lineWidth = lw; }
    if (look.outfit === "cape") torso(() => { c.lineWidth = 3.5; shape(look.color, [-2, -90], [-30, -60], [-46 - S(face.t * 3) * 5, 34], [-8, 30]); c.lineWidth = lw; });
    const a1 = arm(0), a2 = arm(2);
    line(root, ...a1);
    line(hip, add(l1[0]), add(l1[1])); line(hip, add(l2[0]), add(l2[1]));
    if (look.shoes === "yes") for (const q of [add(l1[1]), add(l2[1])]){ c.fillStyle = INK; c.beginPath(); c.ellipse(q[0] + 6, q[1] - 2, 12, 6, 0, 0, 7); c.fill(); }
    line(hip, [hd[0], hd[1] + L.head]);
    // कपड़े
    c.lineWidth = 3.5;
    const wide = look.body === "heavy" ? 8 : 0;
    if (look.outfit === "shirt") torso(() => shape(look.color, [-9, -86], [9, -86], [15 + wide, -2], [-15 - wide, -2]));
    if (look.outfit === "kurta"){
      const drop = face.stool > .5 ? 8 : 34;
      torso(() => shape(look.color, [-9, -86], [9, -86], [21 + wide, drop], [-21 - wide, drop]));
    }
    if (look.outfit === "jersey") torso(() => { shape("#fff", [-10, -86], [10, -86], [15 + wide, -2], [-15 - wide, -2]); c.strokeStyle = look.color; c.lineWidth = 7; for (const y of [-70, -48, -26]) line([-9, y], [9, y]); c.strokeStyle = INK; });
    if (look.outfit === "suit") torso(() => { shape(look.color, [-11, -87], [11, -87], [16 + wide, 6], [-16 - wide, 6]); c.lineWidth = 2; shape("#fff", [1, -86], [11, -86], [7, -52]); c.lineWidth = 3; c.strokeStyle = "#a8281a"; line([7, -84], [7, -60]); c.strokeStyle = INK; });
    if (look.outfit === "coat") torso(() => { shape("#fff", [-11, -87], [11, -87], [19 + wide, 26], [-19 - wide, 26]); c.lineWidth = 2; line([5, -86], [7, 26]); c.strokeStyle = look.color; c.lineWidth = 3; c.beginPath(); c.moveTo(-3, -86); c.quadraticCurveTo(-2, -50, 10, -54); c.stroke(); c.strokeStyle = INK; });
    if (look.outfit === "apron") torso(() => { shape("#fff", [-4, -80], [11, -80], [18 + wide, 22], [-12 - wide, 22]); c.strokeStyle = look.color; line([-14 - wide, -34], [16 + wide, -34]); c.strokeStyle = INK; });
    if (look.outfit === "frock" || look.outfit === "saree"){
      const k1 = add(l1[0]), k2 = add(l2[0]), y = Math.max(k1[1], k2[1], hip[1] + 14) + (look.outfit === "saree" && face.stool < .5 ? 38 : 0);
      const w = at(hip, 34, Math.PI - v[8]), n = at(hip, 86, Math.PI - v[8]);
      shape(look.color, [n[0] - 8, n[1]], [n[0] + 8, n[1]], [w[0] + 10, w[1]], [Math.max(k1[0], k2[0], 12) + 13, y], [Math.min(k1[0], k2[0], -12) - 13, y], [w[0] - 10, w[1]]);
      if (look.outfit === "saree"){ c.strokeStyle = "#f2c230"; c.lineWidth = 5; line([n[0] - 6, n[1] + 4], [w[0] + 11, w[1] + 6]); line([Math.min(k1[0], k2[0], -12) - 11, y - 4], [Math.max(k1[0], k2[0], 12) + 11, y - 4]); c.strokeStyle = INK; c.lineWidth = 3.5; }
    }
    if (look.outfit === "tie") torso(() => { shape(look.color, [1, -88], [9, -80], [10, -40], [5, -30], [0, -40]); });
    if (look.outfit === "gamcha") torso(() => { c.strokeStyle = look.color; c.lineWidth = 11; line([-9, -88], [9, -86]); line([8, -86], [13 + S(face.t * 2.4) * 2, -42]); c.strokeStyle = INK; });

    /* सिर */
    const hc = look.hairColor, top = look.hat === "none";
    c.save(); c.translate(hd[0], hd[1]);
    c.lineWidth = 3.5;
    const photo = photoOf(look.photo);
    if (photo){
      // फ़ोटो काटी नहीं जाती: पूरी चौड़ाई और ऊँचाई रहती है, ठोड़ी गर्दन पर टिकती है
      const hh = 86 * look.photoSize, ww = hh * photo.width / photo.height, talk = face.open || 0;
      c.save(); c.translate(0, L.head + 4); c.rotate(talk * .05); c.scale(1 - talk * .03, 1 + talk * .07); c.imageSmoothingQuality = "high"; c.drawImage(photo, -ww / 2, -hh, ww, hh); c.restore();
      c.translate(0, 72 - hh * .9);
    } else {
    if (look.hair === "long"){ c.fillStyle = hc; c.beginPath(); c.moveTo(8, -33); c.quadraticCurveTo(-46, -34, -40, 26); c.lineTo(-36, 50); c.quadraticCurveTo(-18, 48, -10, 24); c.closePath(); c.fill(); }
    if (look.hair === "pony"){ c.strokeStyle = hc; c.lineWidth = 9; c.beginPath(); c.moveTo(-26, -14); c.quadraticCurveTo(-52, -14, -46 + S(face.t * 2.6) * 3, 26); c.stroke(); c.strokeStyle = INK; }
    if (look.hair === "afro"){ c.fillStyle = hc; for (let i = 0; i < 11; i++){ const a = Math.PI * (.85 + i * .125); c.beginPath(); c.arc(Math.cos(a) * 32, S(a) * 32 - 4, 16, 0, 7); c.fill(); } }
    if (look.hair === "braids"){ c.strokeStyle = hc; c.lineWidth = 9; for (const q of [[-26, -40], [-14, -30]]){ c.beginPath(); c.moveTo(q[0], 4); c.quadraticCurveTo(q[1] - 4, 24, q[1] + S(face.t * 2.6) * 3, 48); c.stroke(); } c.strokeStyle = INK; }
    if (look.hair === "bun" ){ c.fillStyle = hc; c.beginPath(); c.arc(-26, -26, 13, 0, 7); c.fill(); }
    c.lineWidth = lw; c.fillStyle = look.skin;
    const H = look.head;
    if (H === "cat"){ shape(look.skin, [-27, -10], [-25, -44], [-4, -27]); shape(look.skin, [4, -27], [24, -44], [28, -10]); }
    if (H === "rabbit") for (const q of [-12, 10]){ c.beginPath(); c.ellipse(q, -46, 8, 24, q * .012, 0, 7); c.fill(); c.stroke(); }
    c.fillStyle = look.skin; c.beginPath(); H === "robot" ? c.rect(-29, -28, 58, 56) : c.arc(0, 0, L.head, 0, 7); c.fill(); c.stroke();
    if (H === "robot"){ line([0, -28], [0, -42]); c.fillStyle = "#a8281a"; c.beginPath(); c.arc(0, -46, 6, 0, 7); c.fill(); }
    if (H === "dog"){ c.fillStyle = look.color; c.beginPath(); c.ellipse(-24, -4, 9, 21, .25, 0, 7); c.fill(); c.lineWidth = 3; c.stroke(); }
    if (H === "cat" || H === "rabbit" || H === "dog"){ c.fillStyle = INK; c.beginPath(); c.ellipse(13, 3, 4, 3, 0, 0, 7); c.fill(); if (H !== "dog"){ c.lineWidth = 2; line([22, 4], [38, 0]); line([22, 8], [38, 10]); line([-2, 4], [-16, 1]); line([-2, 8], [-16, 11]); } }
    if (look.beard === "beard" || look.beard === "both"){
      c.fillStyle = hc; c.beginPath(); c.moveTo(-24, 14); c.quadraticCurveTo(4, 34, 30, 6); c.quadraticCurveTo(32, 46, 8, 48); c.quadraticCurveTo(-18, 46, -24, 14); c.fill();
    }
    c.lineWidth = 5; c.strokeStyle = hc;
    if (top && look.hair === "spikes"){ line([-14, -28], [-20, -42]); line([-3, -31], [-4, -47]); line([9, -30], [14, -44]); }
    if (["short", "long", "pony", "bun", "braids"].includes(look.hair)){ c.fillStyle = hc; c.beginPath(); c.arc(0, 0, 32, Math.PI * .98, Math.PI * 1.88); c.quadraticCurveTo(6, -14, -14, -16); c.quadraticCurveTo(-26, -14, -32, 2); c.fill(); }
    if (top && look.hair === "mohawk"){ c.fillStyle = hc; path([[-24, -18], [-30, -44], [-14, -38], [-8, -54], [4, -40], [16, -52], [18, -26]]); c.closePath(); c.fill(); }
    if (look.hair === "curly"){ c.fillStyle = hc; for (let i = 0; i < 7; i++){ const a = Math.PI * (.98 + i * .13); c.beginPath(); c.arc(Math.cos(a) * 29, S(a) * 29, 9, 0, 7); c.fill(); } }
    if (look.hair === "sides"){ line([-29, -10], [-35, -2]); line([-30, -2], [-36, 7]); line([-28, 7], [-33, 14]); }
    }
    c.strokeStyle = INK; c.lineWidth = 3.5;
    if (look.hat === "cap"){ c.fillStyle = look.color; c.beginPath(); c.arc(0, -15, 28, Math.PI, 0); c.closePath(); c.fill(); c.stroke(); c.lineWidth = 6; line([8, -15], [46, -15]); }
    if (look.hat === "topi") shape("#fff", [-29, -13], [28, -17], [20, -39], [-22, -38]);
    if (look.hat === "pagdi"){ c.fillStyle = look.color; c.beginPath(); c.ellipse(-1, -25, 35, 19, -.08, 0, 7); c.fill(); c.stroke(); c.lineWidth = 2.5; c.beginPath(); c.moveTo(-30, -18); c.quadraticCurveTo(4, -44, 31, -30); c.moveTo(-22, -12); c.quadraticCurveTo(14, -30, 33, -22); c.stroke(); }
    if (look.hat === "hat"){ shape(look.color, [-20, -20], [20, -20], [16, -50], [-16, -50]); c.lineWidth = 6; line([-38, -19], [38, -19]); }
    if (look.hat === "police"){ shape(look.color, [-27, -18], [27, -18], [34, -36], [4, -46], [-32, -34]); c.lineWidth = 6; line([4, -16], [40, -13]); c.fillStyle = "#f2c230"; c.beginPath(); c.arc(12, -29, 5, 0, 7); c.fill(); }
    if (look.hat === "crown") shape("#f2c230", [-25, -17], [25, -17], [29, -48], [13, -33], [0, -52], [-13, -33], [-29, -48]);
    if (look.hat === "helmet"){ c.fillStyle = look.color; c.beginPath(); c.arc(0, -6, 33, Math.PI * .95, Math.PI * 1.98); c.closePath(); c.fill(); c.stroke(); c.lineWidth = 6; line([10, -13], [42, -13]); c.lineWidth = 2.5; for (const y of [-2, 6, 14]) line([18, y], [36, y]); line([36, -10], [36, 16]); }
    if (look.hat === "party"){ shape(look.color, [-20, -24], [20, -24], [0, -68]); c.fillStyle = "#f2c230"; c.beginPath(); c.arc(0, -70, 7, 0, 7); c.fill(); c.strokeStyle = "#fff"; line([-13, -36], [11, -31]); line([-8, -48], [6, -44]); c.strokeStyle = INK; }
    if (look.hat === "chef"){ c.fillStyle = "#fff"; for (const q of [[-17, -46], [17, -46], [0, -53]]){ c.beginPath(); c.arc(q[0], q[1], 15, 0, 7); c.fill(); c.stroke(); } shape("#fff", [-24, -18], [24, -18], [22, -42], [-22, -42]); }
    if (look.hat === "grad"){ shape("#2d3947", [-22, -14], [22, -14], [20, -32], [-20, -32]); shape("#2d3947", [-40, -34], [0, -48], [40, -34], [0, -22]); c.strokeStyle = "#f2c230"; line([0, -35], [32, -30], [33, -12]); c.strokeStyle = INK; }
    if (look.hat === "phones"){ c.lineWidth = 6; c.beginPath(); c.arc(-2, -2, 35, Math.PI, Math.PI * 1.9); c.stroke(); c.fillStyle = look.color; c.beginPath(); c.ellipse(-12, 2, 10, 14, 0, 0, 7); c.fill(); c.lineWidth = 3; c.stroke(); }
    if (look.hat === "horns"){ c.fillStyle = "#a8281a"; for (const q of [-1, 1]){ c.beginPath(); c.moveTo(q * 8, -28); c.quadraticCurveTo(q * 14, -44, q * 28, -50); c.quadraticCurveTo(q * 30, -30, q * 20, -21); c.closePath(); c.fill(); c.stroke(); } }
    if (look.hat === "ribbon"){ shape(look.color, [-8, -32], [-30, -46], [-28, -22]); shape(look.color, [-8, -32], [12, -48], [12, -24]); }
    if (look.hat === "santa"){ c.fillStyle = "#a8281a"; c.beginPath(); c.moveTo(-27, -18); c.quadraticCurveTo(-10, -62, -46, -46); c.quadraticCurveTo(0, -86, 27, -18); c.closePath(); c.fill(); c.stroke(); c.lineWidth = 11; c.strokeStyle = "#fff"; line([-26, -17], [26, -17]); c.fillStyle = "#fff"; c.beginPath(); c.arc(-46, -44, 8, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); }
    if (look.hat === "nurse"){ shape("#fff", [-24, -20], [24, -20], [29, -42], [-29, -42]); c.strokeStyle = "#c2301f"; c.lineWidth = 5; line([0, -37], [0, -25]); line([-6, -31], [6, -31]); c.strokeStyle = INK; c.lineWidth = 3.5; }
    /* चेहरा */
    if (!photo){
    c.translate(face.shift || 0, 0);
    const m = face.mood; c.fillStyle = INK; c.lineWidth = 3.5;
    if (look.glasses === "dark"){ c.fillRect(-3, -13, 15, 12); c.fillRect(15, -13, 13, 12); line([-3, -11], [28, -11]); line([0, -10], [-28, -8]); }
    else if (m === "love") for (const ex of [4, 20]){ c.fillStyle = "#d6336c"; c.beginPath(); c.moveTo(ex, 2); c.bezierCurveTo(ex - 13, -8, ex - 5, -17, ex, -10); c.bezierCurveTo(ex + 5, -17, ex + 13, -8, ex, 2); c.fill(); c.fillStyle = INK; }
    else if (m === "surprise" || m === "scared") for (const ex of [4, 21]){ c.fillStyle = "#fff"; c.lineWidth = 2.5; c.beginPath(); c.arc(ex, -7, 7.5, 0, 7); c.fill(); c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(ex, -7, 2.4, 0, 7); c.fill(); }
    else if (m === "wink"){ line([1, -6], [9, -4]); c.beginPath(); c.ellipse(20, -6, 3.2, 4.2, 0, 0, 7); c.fill(); }
    else if (m === "laugh" || m === "cry" || m === "sleep" || m === "shy"){
      for (const ex of [5, 19]){ c.beginPath(); m === "laugh" || m === "shy" ? c.arc(ex, -3, 5, Math.PI, 0) : c.arc(ex, -7, 5, 0, Math.PI); c.stroke(); }
    } else for (const ex of [5, 19]){ c.beginPath(); c.ellipse(ex, -6, 3.2, face.blink ? .8 : 4.2, 0, 0, 7); c.fill(); }
    if (m === "shy"){ c.fillStyle = "rgba(214,51,108,.4)"; c.beginPath(); c.arc(-3, 7, 6, 0, 7); c.arc(26, 6, 5, 0, 7); c.fill(); c.fillStyle = INK; }
    if (m === "scared" || m === "sad"){ c.lineWidth = 3; line([-2, -15], [7, -20]); line([26, -15], [18, -20]); c.lineWidth = 3.5; }
    if (look.glasses === "bandit"){ c.save(); c.globalCompositeOperation = "destination-over"; c.restore(); c.fillStyle = look.outfit === "cape" ? look.color : "#2d3947"; c.beginPath(); c.rect(-29, -14, 58, 15); c.arc(5, -6, 5, 0, 7, true); c.arc(20, -6, 5, 0, 7, true); c.fill("evenodd"); c.fillStyle = INK; for (const ex of [5, 20]){ c.beginPath(); c.arc(ex, -6, 2.2, 0, 7); c.fill(); } }
    if (look.glasses === "round"){ c.lineWidth = 2.8; for (const ex of [4, 21]){ c.beginPath(); c.arc(ex, -6, 8, 0, 7); c.stroke(); } line([-4, -7], [-28, -9]); c.lineWidth = 3.5; }
    if (look.glasses === "clear"){ c.lineWidth = 2.8; c.strokeRect(-3, -13, 14, 14); c.strokeRect(14, -13, 13, 14); line([-3, -7], [-28, -9]); c.lineWidth = 3.5; }
    if (m === "angry"){ line([-1, -19], [9, -14]); line([25, -19], [16, -14]); }
    if (m === "cry"){ c.strokeStyle = "#2f7fd0"; const d = face.t * 26 % 16; line([5, 2 + d], [5, 6 + d]); line([20, 2 + d], [20, 6 + d]); c.strokeStyle = INK; }
    if (face.open > .08){ c.beginPath(); c.ellipse(12, 13, 5.5 + face.open * 2, 1.5 + face.open * 7, 0, 0, 7); c.fill(); }
    else if (m === "surprise" || m === "scared"){ c.beginPath(); c.ellipse(12, 14, 5, 6, 0, 0, 7); c.fill(); }
    else if (m === "happy" || m === "love"){ c.beginPath(); c.arc(12, 6, 11, .1 * Math.PI, .9 * Math.PI); c.closePath(); c.fillStyle = "#fff"; c.fill(); c.stroke(); }
    else { c.beginPath(); m === "cry" || m === "angry" || m === "sad" ? c.arc(12, 19, 7, Math.PI * 1.15, Math.PI * 1.85) : c.arc(12, 8, 8, .25 * Math.PI, .75 * Math.PI); c.stroke(); }
    if (look.beard === "mustache" || look.beard === "both"){ c.strokeStyle = hc; c.lineWidth = 5; c.beginPath(); c.moveTo(-2, 8); c.quadraticCurveTo(6, 1, 12, 5); c.quadraticCurveTo(18, 1, 26, 7); c.stroke(); c.strokeStyle = INK; }
    if (look.glasses === "surgical"){ c.lineWidth = 2; shape("#bfe3e6", [-10, 3], [27, 1], [24, 22], [6, 28], [-8, 20]); line([-10, 5], [-28, -2]); }
    }
    c.restore();
    const hold = face.prop || (look.held !== "none" ? look.held : "");
    if (face.prop === "dhol") torso(() => { c.fillStyle = "#b3401f"; c.lineWidth = 3; c.beginPath(); c.ellipse(24, -30, 26, 19, 0, 0, 7); c.fill(); c.stroke(); line([8, -44], [16, -16]); line([22, -48], [28, -12]); });
    else if (hold) prop(c, hold, a2[1][0], a2[1][1], look.color, face.t);
    c.strokeStyle = INK; c.lineWidth = lw; line(root, ...a2);
    // सिर की जगह, ताकि बुलबुला और निशान सही जगह बनें
    const mt = new DOMMatrix().scale(dir * turn, 1).rotate(rot * 180 / Math.PI).transformPoint({x:hd[0], y:hd[1]});
    const zz = z * SIZE[look.size], headAt = {x:x + mt.x * zz, y:ground + (mt.y - lift) * zz, r:(L.head + 6) * zz};
    if (name){
      if (rot) c.rotate(-rot); c.scale(1 / (dir * turn), 1);
      const nx = mt.x, ny = mt.y;
      const k = 1 / SIZE[look.size];
      c.font = `700 ${24 * k}px ${font}`; c.textAlign = "center"; c.lineWidth = 6 * k; c.strokeStyle = "rgba(255,255,255,.92)"; c.fillStyle = textColor(look.color);
      const y = ny - 54 - (photo ? Math.max(0, 86 * look.photoSize - 60) : 0) - Math.max(HATTOP[look.hat] || 0, HEADTOP[look.head] || 0, look.hat === "none" ? ({spikes:8, mohawk:14, afro:14}[look.hair] || 0) : 0);
      c.strokeText(name, nx, y); c.fillText(name, nx, y);
      headAt.top = ground + (y - lift - 24 * k) * zz;
    } else headAt.top = headAt.y - headAt.r - 16 * zz;
    c.restore();
    return headAt;
  }
  // लाइब्रेरी और लाइनों में दिखने वाली छोटी तस्वीर
  function portrait(cv, look, {t = 0, wave = false, bust = false, act = "", mood = null, prop = null} = {}){
    const c = cv.getContext("2d"), W = cv.width, H = cv.height;
    c.clearRect(0, 0, W, H);
    const going = /^(walk|near|far|enter|exit)$/.test(act), v = wave ? action("wave", t) : going ? walk(t * 8.2) : act === "sit" ? seat(t) : (act && action(act, t % 2.2)) || idle(t, 0);
    const opt = {pose:v, face:{open:0, t, blink:t % 3.4 > 3.28, stool:act === "sit" ? 1 : 0, mood, prop, turn:act === "spin" ? t * 6 : 0, shift:act === "no" ? S(t * 9) * 7 : act === "search" ? S(t * 2.4) * 7 : 0}, look};
    if (bust){ const z = W / (look.photo ? 128 * look.photoSize : 92) / SIZE[look.size]; draw(c, {...opt, x:W / 2 - z * 4, ground:H * .6 + z * SIZE[look.size] * (look.photo ? 252 : 236), z}); }
    else draw(c, {...opt, x:W / 2, ground:H * .95, z:H / 372});
  }
  return {TYPES, randomOf, reload, photosReady, BASE, COLORS, sizeOf:look => SIZE[look.size], OPTIONS, INK, list:() => lib, get, resolve, put, remove, nameError, random, complete, textColor, portrait, draw, poses:{idle, seat, talk, walk, action, mix, ease}};
})();
