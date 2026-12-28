"use strict";
/* कैरेक्टर इंजन: किरदारों की लाइब्रेरी, उनका रूप, उनके पोज़, और उन्हें बनाना। */
const CharacterEngine = (() => {
  const INK = "#15181f";
  const OPTIONS = {
    size:   [["kid", "बच्चा"], ["normal", "सामान्य"], ["tall", "लंबा"]],
    body:   [["thin", "पतला"], ["normal", "सामान्य"], ["heavy", "मोटा"]],
    hair:   [["none", "बिना बाल"], ["spikes", "खड़े बाल"], ["short", "छोटे बाल"], ["curly", "घुंघराले"], ["pony", "चोटी"], ["long", "लंबे बाल"], ["bun", "जूड़ा"], ["sides", "गंजा, किनारे बाल"]],
    hairColor: [["#15181f", "काले"], ["#6b4226", "भूरे"], ["#a4abb3", "सफ़ेद"]],
    hat:    [["none", "कुछ नहीं"], ["cap", "कैप"], ["topi", "टोपी"], ["pagdi", "पगड़ी"], ["hat", "हैट"], ["police", "पुलिस टोपी"], ["crown", "मुकुट"]],
    glasses:[["none", "कुछ नहीं"], ["clear", "चश्मा"], ["dark", "काला चश्मा"]],
    beard:  [["none", "कुछ नहीं"], ["mustache", "मूँछ"], ["beard", "दाढ़ी"], ["both", "दाढ़ी और मूँछ"]],
    outfit: [["none", "कुछ नहीं"], ["shirt", "शर्ट"], ["kurta", "कुर्ता"], ["frock", "फ्रॉक"], ["tie", "टाई"], ["gamcha", "गमछा"], ["cape", "केप"]],
  };
  const BASE = {size:"normal", body:"normal", hair:"none", hairColor:INK, hat:"none", glasses:"none", beard:"none", outfit:"none", color:"#1746d1", voice:"hi_IN-pratham-medium", pitch:1};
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
  const KEY = "stickman-library";
  const uid = () => Math.random().toString(36).slice(2, 10);
  const complete = c => {
    const o = {...BASE, ...c, id:c.id || uid()};
    for (const k in OPTIONS) if (!OPTIONS[k].some(v => v[0] === o[k])) o[k] = BASE[k];
    if (!/^#[0-9a-f]{6}$/i.test(o.color)) o.color = BASE.color;
    o.pitch = Math.max(.75, Math.min(1.4, +o.pitch || 1));
    return o;
  };
  let lib;
  try { lib = JSON.parse(localStorage.getItem(KEY)).map(complete); } catch { lib = null; }
  if (!lib) lib = PRESETS.map(complete);
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(lib)); return true; } catch { return false; } };
  const same = (a, b) => Story.nfc(a).trim().toLowerCase() === Story.nfc(b).trim().toLowerCase();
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
    if (/^(सीन|दृश्य|scene|किरदार|cast)$/i.test(name)) return "ये नाम कहानी में खास काम के लिए है। दूसरा नाम रखो।";
    if (lib.some(c => c.id !== id && same(c.name, name))) return "इस नाम का किरदार पहले से है।";
    return "";
  };
  const random = () => { const o = {}; for (const k in OPTIONS){ const v = OPTIONS[k]; o[k] = v[Math.floor(Math.random() * v.length)][0]; } o.color = ["#1746d1","#b3401f","#227046","#a02a6d","#7a3a9c","#8a6100","#0f6b75"][Math.floor(Math.random() * 7)]; return o; };
  // सफ़ेद पर पढ़ने लायक गहरा रंग
  function textColor(hex){
    let c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
    const lum = a => a.map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
    while (lum(c) > .17) c = c.map(v => v * .92);
    return `rgb(${c.map(Math.round).join()})`;
  }

  /* ---- पोज़ ---- */
  // कोण रेडियन में: 0 = नीचे, धनात्मक = सामने की ओर। [ऊपरी हिस्सा, जोड़ का मोड़]
  const pose = (aL, aR, lL, lR, lean = 0, dy = 0, nod = 0) => [...aL, ...aR, ...lL, ...lR, lean, dy, nod];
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
      case "jump":   {
        const p = t % 1, up = p > .22 && p < .8 ? S((p - .22) / .58 * Math.PI) : 0, sq = up ? 0 : .55;
        return pose([-1 - up * 1.3, 0], [1 + up * 1.3, 0], [-.1 + sq, -sq * 1.7], [.2 + sq, -sq * 1.7], sq * .2, up * 105);
      }
    }
    return null;
  }

  /* ---- बनाना ---- */
  const SIZE = {kid:.7, normal:1, tall:1.12}, WEIGHT = {thin:4.5, normal:6.5, heavy:9.5};
  const HATTOP = {none:0, cap:8, topi:10, pagdi:16, hat:22, police:18, crown:22};
  function draw(c, {x, ground, z, dir = 1, pose:v, face, look, name, font}){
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
    c.fillStyle = "rgba(20,25,35,.10)";
    c.beginPath(); c.ellipse(0, 3, 44 - Math.min(22, v[9] * .2), 6, 0, 0, 7); c.fill();
    c.scale(dir, 1);
    c.lineCap = c.lineJoin = "round"; c.strokeStyle = INK; c.lineWidth = lw;
    if (face.stool > .5){ c.lineWidth = 4; const y = hip[1] + 5; line([-24, y], [22, y]); line([-18, y], [-22, 0]); line([16, y], [20, 0]); c.lineWidth = lw; }
    if (look.outfit === "cape") torso(() => { c.lineWidth = 3.5; shape(look.color, [-2, -90], [-30, -60], [-46 - S(face.t * 3) * 5, 34], [-8, 30]); c.lineWidth = lw; });
    const a1 = arm(0), a2 = arm(2);
    line(root, ...a1);
    line(hip, add(l1[0]), add(l1[1])); line(hip, add(l2[0]), add(l2[1]));
    line(hip, [hd[0], hd[1] + L.head]);
    // कपड़े
    c.lineWidth = 3.5;
    const wide = look.body === "heavy" ? 8 : 0;
    if (look.outfit === "shirt") torso(() => shape(look.color, [-9, -86], [9, -86], [15 + wide, -2], [-15 - wide, -2]));
    if (look.outfit === "kurta"){
      const drop = face.stool > .5 ? 8 : 34;
      torso(() => shape(look.color, [-9, -86], [9, -86], [21 + wide, drop], [-21 - wide, drop]));
    }
    if (look.outfit === "frock"){
      const k1 = add(l1[0]), k2 = add(l2[0]), y = Math.max(k1[1], k2[1], hip[1] + 14);
      const w = at(hip, 34, Math.PI - v[8]), n = at(hip, 86, Math.PI - v[8]);
      shape(look.color, [n[0] - 8, n[1]], [n[0] + 8, n[1]], [w[0] + 10, w[1]], [Math.max(k1[0], k2[0], 12) + 13, y], [Math.min(k1[0], k2[0], -12) - 13, y], [w[0] - 10, w[1]]);
    }
    if (look.outfit === "tie") torso(() => { shape(look.color, [1, -88], [9, -80], [10, -40], [5, -30], [0, -40]); });
    if (look.outfit === "gamcha") torso(() => { c.strokeStyle = look.color; c.lineWidth = 11; line([-9, -88], [9, -86]); line([8, -86], [13 + S(face.t * 2.4) * 2, -42]); c.strokeStyle = INK; });

    /* सिर */
    const hc = look.hairColor, top = look.hat === "none";
    c.save(); c.translate(hd[0], hd[1]);
    c.lineWidth = 3.5;
    if (look.hair === "long"){ c.fillStyle = hc; c.beginPath(); c.moveTo(8, -33); c.quadraticCurveTo(-46, -34, -40, 26); c.lineTo(-36, 50); c.quadraticCurveTo(-18, 48, -10, 24); c.closePath(); c.fill(); }
    if (look.hair === "pony"){ c.strokeStyle = hc; c.lineWidth = 9; c.beginPath(); c.moveTo(-26, -14); c.quadraticCurveTo(-52, -14, -46 + S(face.t * 2.6) * 3, 26); c.stroke(); c.strokeStyle = INK; }
    if (look.hair === "bun" ){ c.fillStyle = hc; c.beginPath(); c.arc(-26, -26, 13, 0, 7); c.fill(); }
    c.lineWidth = lw; c.fillStyle = "#fff"; c.beginPath(); c.arc(0, 0, L.head, 0, 7); c.fill(); c.stroke();
    if (look.beard === "beard" || look.beard === "both"){
      c.fillStyle = hc; c.beginPath(); c.moveTo(-24, 14); c.quadraticCurveTo(4, 34, 30, 6); c.quadraticCurveTo(32, 46, 8, 48); c.quadraticCurveTo(-18, 46, -24, 14); c.fill();
    }
    c.lineWidth = 5; c.strokeStyle = hc;
    if (top && look.hair === "spikes"){ line([-14, -28], [-20, -42]); line([-3, -31], [-4, -47]); line([9, -30], [14, -44]); }
    if (["short", "long", "pony", "bun"].includes(look.hair)){ c.fillStyle = hc; c.beginPath(); c.arc(0, 0, 32, Math.PI * .98, Math.PI * 1.88); c.quadraticCurveTo(6, -14, -14, -16); c.quadraticCurveTo(-26, -14, -32, 2); c.fill(); }
    if (look.hair === "curly"){ c.fillStyle = hc; for (let i = 0; i < 7; i++){ const a = Math.PI * (.98 + i * .13); c.beginPath(); c.arc(Math.cos(a) * 29, S(a) * 29, 9, 0, 7); c.fill(); } }
    if (look.hair === "sides"){ line([-29, -10], [-35, -2]); line([-30, -2], [-36, 7]); line([-28, 7], [-33, 14]); }
    c.strokeStyle = INK; c.lineWidth = 3.5;
    if (look.hat === "cap"){ c.fillStyle = look.color; c.beginPath(); c.arc(0, -15, 28, Math.PI, 0); c.closePath(); c.fill(); c.stroke(); c.lineWidth = 6; line([8, -15], [46, -15]); }
    if (look.hat === "topi") shape("#fff", [-29, -13], [28, -17], [20, -39], [-22, -38]);
    if (look.hat === "pagdi"){ c.fillStyle = look.color; c.beginPath(); c.ellipse(-1, -25, 35, 19, -.08, 0, 7); c.fill(); c.stroke(); c.lineWidth = 2.5; c.beginPath(); c.moveTo(-30, -18); c.quadraticCurveTo(4, -44, 31, -30); c.moveTo(-22, -12); c.quadraticCurveTo(14, -30, 33, -22); c.stroke(); }
    if (look.hat === "hat"){ shape(look.color, [-20, -20], [20, -20], [16, -50], [-16, -50]); c.lineWidth = 6; line([-38, -19], [38, -19]); }
    if (look.hat === "police"){ shape(look.color, [-27, -18], [27, -18], [34, -36], [4, -46], [-32, -34]); c.lineWidth = 6; line([4, -16], [40, -13]); c.fillStyle = "#f2c230"; c.beginPath(); c.arc(12, -29, 5, 0, 7); c.fill(); }
    if (look.hat === "crown") shape("#f2c230", [-25, -17], [25, -17], [29, -48], [13, -33], [0, -52], [-13, -33], [-29, -48]);
    /* चेहरा */
    const m = face.mood; c.fillStyle = INK; c.lineWidth = 3.5;
    if (look.glasses === "dark"){ c.fillRect(-3, -13, 15, 12); c.fillRect(15, -13, 13, 12); line([-3, -11], [28, -11]); line([0, -10], [-28, -8]); }
    else if (m === "laugh" || m === "cry"){
      for (const ex of [5, 19]){ c.beginPath(); m === "laugh" ? c.arc(ex, -3, 5, Math.PI, 0) : c.arc(ex, -7, 5, 0, Math.PI); c.stroke(); }
    } else for (const ex of [5, 19]){ c.beginPath(); c.ellipse(ex, -6, 3.2, face.blink ? .8 : 4.2, 0, 0, 7); c.fill(); }
    if (look.glasses === "clear"){ c.lineWidth = 2.8; c.strokeRect(-3, -13, 14, 14); c.strokeRect(14, -13, 13, 14); line([-3, -7], [-28, -9]); c.lineWidth = 3.5; }
    if (m === "angry"){ line([-1, -19], [9, -14]); line([25, -19], [16, -14]); }
    if (m === "cry"){ c.strokeStyle = "#2f7fd0"; const d = face.t * 26 % 16; line([5, 2 + d], [5, 6 + d]); line([20, 2 + d], [20, 6 + d]); c.strokeStyle = INK; }
    if (face.open > .08){ c.beginPath(); c.ellipse(12, 13, 5.5 + face.open * 2, 1.5 + face.open * 7, 0, 0, 7); c.fill(); }
    else { c.beginPath(); m === "cry" || m === "angry" ? c.arc(12, 19, 7, Math.PI * 1.15, Math.PI * 1.85) : c.arc(12, 8, 8, .25 * Math.PI, .75 * Math.PI); c.stroke(); }
    if (look.beard === "mustache" || look.beard === "both"){ c.strokeStyle = hc; c.lineWidth = 5; c.beginPath(); c.moveTo(-2, 8); c.quadraticCurveTo(6, 1, 12, 5); c.quadraticCurveTo(18, 1, 26, 7); c.stroke(); c.strokeStyle = INK; }
    c.restore();
    c.lineWidth = lw; line(root, ...a2);
    if (name){
      c.scale(dir, 1);
      const k = 1 / SIZE[look.size];
      c.font = `700 ${24 * k}px ${font}`; c.textAlign = "center"; c.lineWidth = 6 * k; c.strokeStyle = "rgba(255,255,255,.92)"; c.fillStyle = textColor(look.color);
      const y = hd[1] - 54 - (HATTOP[look.hat] || (look.hair === "spikes" ? 8 : 0));
      c.strokeText(name, hd[0] * dir, y); c.fillText(name, hd[0] * dir, y);
    }
    c.restore();
  }
  // लाइब्रेरी और लाइनों में दिखने वाली छोटी तस्वीर
  function portrait(cv, look, {t = 0, wave = false, bust = false} = {}){
    const c = cv.getContext("2d"), W = cv.width, H = cv.height;
    c.clearRect(0, 0, W, H);
    const v = wave ? action("wave", t) : idle(t, 0);
    const opt = {pose:v, face:{open:0, t, blink:t % 3.4 > 3.28, stool:0}, look};
    if (bust){ const z = W / 92; draw(c, {...opt, x:W / 2 - z * 4, ground:H * .6 + z * SIZE[look.size] * 236, z}); }
    else draw(c, {...opt, x:W / 2, ground:H * .95, z:H / 345});
  }
  return {OPTIONS, INK, list:() => lib, get, resolve, put, remove, nameError, random, complete, textColor, portrait, draw, poses:{idle, seat, talk, walk, action, mix, ease}};
})();
