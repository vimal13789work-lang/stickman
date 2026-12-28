"use strict";
/* पेज: सारे इंजन को आपस में जोड़ता है। */
const $ = id => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const icon = d => { const s = document.createElement("span"); s.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`; return s.firstChild; };
const ICON = {edit:"M4 20l1-5L16 4l4 4L9 19z", del:"M6 6l12 12M18 6L6 18", more:"M5 12h.01M12 12h.01M19 12h.01"};
const cv = $("cv"), ctx = cv.getContext("2d");
const keep = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); return true; } catch { return null; } };
const load = (k, d) => { try { return JSON.parse(keep(k)) ?? d; } catch { return d; } };
const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const uid = () => Math.random().toString(36).slice(2, 10);
const copy = x => JSON.parse(JSON.stringify(x));

/* ---------- सेटिंग ---------- */
const SHAPES = {wide:[1280, 720], tall:[720, 1280], square:[1000, 1000], post:[864, 1080]};
const SETTINGS = [
  ["वीडियो", [
    ["shape", "आकार", [["wide", "चौड़ा, YouTube"], ["tall", "खड़ा, Reels"], ["square", "चौकोर, पोस्ट"], ["post", "4:5, Instagram"]]],
    ["quality", "क्वालिटी", [["1", "HD (720p)"], ["1.5", "Full HD (1080p)"]]],
    ["part", "लंबी मूवी के हिस्से", [["5", "5 मिनट के"], ["10", "10 मिनट के"], ["15", "15 मिनट के"]]],
    ["fps", "एक सेकंड में फ़्रेम", [["24", "24, फ़िल्म जैसा"], ["30", "30"], ["60", "60, बहुत स्मूद"]]],
    ["theme", "कागज़ का रंग", [["white", "सफ़ेद बोर्ड"], ["black", "ब्लैकबोर्ड"], ["copy", "कॉपी का पन्ना"], ["old", "पुरानी फ़िल्म"], ["bw", "ब्लैक एंड व्हाइट"]]],
    ["autocam", "बोलने वाले पर कैमरा", [["none", "मत ले जाओ"], ["soft", "थोड़ा पास"], ["close", "क्लोज़अप"]]],
    ["react", "सुनने वाले सिर हिलाएँ", true],
    ["automark", "एक्शन के साथ निशान अपने आप दिखें", true],
  ]],
  ["लिखाई", [
    ["captions", "डायलॉग कहाँ दिखे", [["bottom", "नीचे"], ["top", "ऊपर"], ["bubble", "बुलबुले में"], ["none", "मत दिखाओ"]]],
    ["capsize", "लिखाई का साइज़", [["0.8", "छोटा"], ["1", "सामान्य"], ["1.3", "बड़ा"]]],
    ["font", "फ़ॉन्ट", [["hand", "हाथ की लिखाई"], ["plain", "सादा"], ["heavy", "मोटा"]]],
    ["karaoke", "बोलते समय शब्द रंगते जाएँ", true], ["capbox", "लिखाई के पीछे डिब्बा", true], ["names", "किरदारों के नाम", true],
  ]],
  ["शुरुआत और अंत", [
    ["title", "शुरू में बड़ा टाइटल", "", "खाली छोड़ो तो नहीं दिखेगा"], ["subtitle", "टाइटल के नीचे", "", "जैसे: एक मज़ेदार कहानी"], ["outro", "आख़िर में लिखा आए", "", "जैसे: लाइक और सब्सक्राइब करो"],
    ["watermark", "कोने में चैनल का नाम", "", "जैसे: @mychannel"], ["logo", "लोगो", "image"], ["bar", "नीचे प्रोग्रेस की लाइन", true],
  ]],
  ["आवाज़", [
    ["sound", "किरदारों की आवाज़", true], ["voiceq", "आवाज़ की क्वालिटी", [["light", "हल्की, जल्दी डाउनलोड"], ["good", "अच्छी, बड़ी फ़ाइल"]]], ["narrator", "कहानी सुनाने वाला", AudioEngine.VOICES], ["speed", "बोलने की रफ़्तार", [["0.85", "धीमी"], ["1", "सामान्य"], ["1.2", "तेज़"]]],
    ["music", "पीछे का म्यूज़िक", AudioEngine.MUSIC], ["musicfile", "अपनी म्यूज़िक फ़ाइल", "audio"], ["musicvol", "म्यूज़िक का वॉल्यूम", [0, 1]], ["duck", "बोलते समय म्यूज़िक धीमा", true],
    ["autosfx", "एक्शन और बारिश की साउंड अपने आप", true], ["sfxvol", "साउंड का वॉल्यूम", [0, 1]],
  ]],
  ["पेज", [["loop", "वीडियो बार बार चले", true], ["dark", "गहरे रंग का पेज", true]]],
];
const DEF = {shape:"wide", quality:"1", fps:"30", part:"10", theme:"white", autocam:"none", react:true, automark:true, captions:"bottom", capsize:"1", font:"hand", karaoke:false, capbox:false, names:true,
  title:"", subtitle:"", outro:"", watermark:"", logo:"", bar:false, sound:true, voiceq:"light", narrator:"hi_IN-priyamvada-medium", speed:"1", music:"none", musicfile:"", musicvol:.3, duck:true, autosfx:true, sfxvol:.6, loop:false, dark:false};
const set = {...DEF, ...load("stickman-settings", {})};
if (typeof set.autocam === "boolean") set.autocam = set.autocam ? "soft" : "none";
if (typeof set.captions === "boolean") set.captions = set.captions ? "bottom" : "none";

/* ---------- हालत ---------- */
let items, active = -1, openRow = -1, T, P = null, now = 0, stopAt = null, mode = "idle"; // idle | voice | play | rec | ending
let run = null, rec = null, url = null, job = 0, mic = null;
let stories = load("stickman-stories", null), sid;
let past = [], future = [], lastJSON = "", lastPush = 0;

const voiceOf = b => {
  if (b.rec) return {rec:b.rec};
  const c = b.who ? CharacterEngine.get(b.who) || CharacterEngine.resolve(b.who, Story.names(items).indexOf(b.who)) : {voice:set.narrator, pitch:1};
  return {q:set.voiceq, voice:c.voice, pitch:c.pitch, speed:+(+set.speed * (b.rate || 1)).toFixed(3), text:b.say.trim()};
};
const speaks = b => b.type === "line" && !b.mute && !!(b.rec || /[\p{L}\p{N}]/u.test(b.say));
const spoken = () => items.filter(speaks);
const faceOf = n => CharacterEngine.get(n) || CharacterEngine.resolve(n, Story.names(items).indexOf(n));
const clipOf = b => set.sound ? AudioEngine.clip(voiceOf(b)) : null;
const pending = () => set.sound ? spoken().filter(b => !clipOf(b)) : [];

function draw(){
  // रुके हुए पेज पर टाइटल पूरा दिखे, खाली नहीं
  GraphicsEngine.render(ctx, T, mode === "idle" && now === 0 && T.intro ? 1 : now, set);
  $("seek").value = T.total ? now / T.total * 1000 : 0;
  $("time").textContent = `${clock(now)} / ${clock(T.total)}`;
  const box = $("lanes"), f = T.total ? now / T.total : 0;
  $("head").style.left = `calc(86px + (100% - 96px) * ${f})`;
  const b = T.beats.find(q => now < q.t0 + q.dur) || T.beats[T.beats.length - 1], i = b ? b.index : -1;
  if (box.dataset.now !== String(i)){
    box.dataset.now = i;
    box.querySelectorAll(".clip").forEach(x => x.classList.toggle("now", +x.dataset.i === i));
    [...$("rows").children].forEach((x, k) => x.classList.toggle("now", k === i));
  }
}
function lanes(){
  const box = $("lanes"); box.textContent = ""; delete box.dataset.now;
  const add = (name, color, list) => {
    const lane = el("div");
    for (const b of list){
      const d = el("button", {className:"clip", title:b.say || Story.label(Story.ACTIONS, b.action) || "", tabIndex:-1});
      d.dataset.i = b.index; d.style.setProperty("--c", color);
      d.style.left = b.t0 / T.total * 100 + "%"; d.style.width = Math.max(.3, b.dur / T.total * 100 - .25) + "%";
      if (b.clip && T.beats.length < 300){
        const e = b.clip.env, n = Math.min(90, e.length), off = Story.LEAD / b.dur * 100, w = b.clip.dur / b.dur * 100; let p = "";
        for (let i = 0; i < n; i++){ const h = Math.max(.6, e[Math.floor(i / n * e.length)] * 9); p += `M${(off + i / n * w).toFixed(2)} ${(10 - h).toFixed(1)}h${(w / n * .6).toFixed(2)}v${(h * 2).toFixed(1)}h-${(w / n * .6).toFixed(2)}z`; }
        d.innerHTML = `<svg viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><path d="${p}"/></svg>`;
      }
      d.onclick = () => { if (mode === "rec") return; halt(); now = b.t0 + Math.min(.5, b.dur / 2); draw(); $("rows").children[b.index]?.scrollIntoView({block:"nearest"}); };
      lane.append(d);
    }
    box.append(el("div", {className:"lane"}, el("b", {textContent:name, title:name}), lane));
  };
  const nar = T.beats.filter(b => !b.who);
  if (nar.length) add("कहानी", "#4b5560", nar);
  T.names.forEach((n, i) => add(n, CharacterEngine.textColor(T.cast[i].color), T.beats.filter(b => b.who === n)));
}
function say(text, bad){ $("status").textContent = text; $("status").classList.toggle("bad", !!bad); }
function remember(json){
  if (json === lastJSON) return;
  if (lastJSON){ const t = Date.now(), small = Math.abs(json.length - lastJSON.length) < 12; if (!(small && t - lastPush < 900)){ past.push(lastJSON); while (past.length > 200 || past.length * lastJSON.length > 2e7) past.shift(); } lastPush = t; future = []; }
  lastJSON = json;
}
function build(quiet){
  const [W, H] = SHAPES[set.shape], q = +set.quality;
  if (cv.width !== W * q || cv.height !== H * q){ cv.width = W * q; cv.height = H * q; }
  $("stage").classList.toggle("tall", H > W);
  T = Story.timeline(items, {W, H, cast:CharacterEngine.resolve, clipOf, speed:+set.speed, intro:set.title ? 2.4 : 0, outro:set.outro ? 2.6 : 0});
  now = Math.min(now, T.total);
  const json = JSON.stringify(items); remember(json);
  const s = stories.find(x => x.id === sid); if (s && JSON.stringify(s.items) !== json){ s.items = copy(items); s.at = Date.now(); saveStories(); }
  lanes(); warn(); ui(); stats();
  if (!quiet && mode === "idle") say(T.total ? "" : "पहली लाइन लिखो या कोई किरदार चुनो।");
  draw();
}
function saveStories(){ if (!keep("stickman-stories", JSON.stringify(stories))) toast("ब्राउज़र ने सेव नहीं करने दिया। पेज बंद करने से पहले कहानी एक्सपोर्ट कर लो।"); keep("stickman-current", sid); }
function stats(){ const w = items.filter(b => b.type === "line").map(b => b.say).join(" ").split(/\s+/).filter(Boolean).length; $("stats").textContent = w ? `${T.beats.length} लाइनें, ${w} शब्द, ${T.names.length} किरदार, वीडियो ${set.sound && T.beats.some(b => b.say && !b.clip) ? "लगभग " : ""}${clock(T.total)}` : ""; }
function warn(){
  const w = $("warn"), bad = [...new Set(items.filter(i => i.unknown).map(i => i.unknown))];
  const extra = T.names.filter(n => !CharacterEngine.get(n));
  w.textContent = ""; w.hidden = !bad.length && !extra.length;
  if (bad.length) w.append(el("div", {textContent:`ये एक्शन या जगह समझ नहीं आई: ${bad.join(", ")}`}));
  if (extra.length){
    w.append(el("div", {textContent:"ये नाम लाइब्रेरी में नहीं हैं, इसलिए इनका रूप अपने आप चुना गया है:"}));
    for (const n of extra) w.append(el("button", {textContent:`${n} को बनाओ`, onclick:() => edit({...CharacterEngine.resolve(n, T.names.indexOf(n)), id:null}, true)}));
  }
}
function ui(){
  const busy = ["rec", "voice", "ending", "movie"].includes(mode);
  document.body.classList.toggle("rec", busy);
  $("make").textContent = busy ? "रद्द करो" : "वीडियो बनाओ";
  $("make").disabled = !T.total;
  $("play").textContent = mode === "play" ? "रोको" : "चलाओ";
  $("play").disabled = busy || !T.total;
  $("make").disabled ||= mode === "ending";
  for (const id of ["seek", "back", "ahead", "b-set", "b-prompt", "b-stories", "b-save", "title"]) $(id).disabled = busy;
  $("quick").querySelectorAll("select,input").forEach(x => { x.disabled = busy; });
  $("undo").disabled = busy || !past.length; $("redo").disabled = busy || !future.length;
  document.documentElement.classList.toggle("dark", set.dark);
}
function step(from, to){
  if (!from.length || mode === "rec" || mode === "voice") return;
  halt(); to.push(lastJSON); lastJSON = from.pop(); items = JSON.parse(lastJSON); active = openRow = -1; refresh();
}
const undo = () => step(past, future), redo = () => step(future, past);
function refresh(){ if (!$("textbox").hidden) $("story").value = Story.stringify(items); rows(); build(); }

/* ---------- लाइनें ---------- */
// बहुत लंबी कहानी में हर अक्षर पर पूरा हिसाब नहीं लगाते
let soon; const buildSoon = () => { if (items.length < 150) return build(); clearTimeout(soon); soon = setTimeout(build, 350); };
const options = (list, value) => list.map(([v, t]) => el("option", {value:v, textContent:t, selected:v === value}));
const FITS = CSS.supports("field-sizing", "content"), grow = t => { if (FITS) return; t.style.height = "auto"; t.style.height = t.scrollHeight + 2 + "px"; };
function change(focus){ rows(); build(); if (focus !== undefined){ active = focus; const li = $("rows").children[focus], t = li && (li.querySelector(".say") || li.querySelector("select")); t && t.focus(); $("rows").children[focus]?.scrollIntoView({block:"nearest"}); } }
function removeAt(i){ items.splice(i, 1); if (active >= i) active--; openRow = -1; change(); toast("लाइन हटा दी।", undo); }
const summary = (it, spec) => Object.entries(spec).filter(([k]) => it[k] !== undefined && it[k] !== "").map(([k, d]) => `${d[0]}: ${d[1] === "num" ? it[k] : Story.label(d[1], it[k])}`).concat(it.rec ? ["अपनी रिकॉर्डिंग"] : [], it.bg ? ["अपनी फ़ोटो"] : []).join(", ");
const put = (it, k, v) => { if (v === "" || v === undefined) delete it[k]; else it[k] = v; };
const move = (i, d) => { const j = i + d; if (j < 0 || j >= items.length) return; [items[i], items[j]] = [items[j], items[i]]; openRow = openRow === i ? j : openRow; change(j); };
const duplicate = i => { items.splice(i + 1, 0, copy(items[i])); openRow = -1; change(i + 1); };

function details(it, i, sum){
  const spec = it.type === "scene" ? Story.PLACE : Story.LINE, box = el("div", {className:"more"});
  const done = () => { sum.textContent = summary(it, spec); build(); };
  for (const [k, d] of Object.entries(spec)){
    if (k === "mute") continue;
    if (d[1] === "num"){
      const def = k === "pause" ? 0 : 1, out = el("output", {textContent:it[k] ?? def});
      const r = el("input", {type:"range", min:d[2], max:d[3], step:k === "pause" ? .25 : .05, value:it[k] ?? def, oninput:() => { out.textContent = r.value; put(it, k, +r.value === def ? "" : +r.value); done(); }});
      box.append(el("label", {}, el("span", {}, {pause:"बाद में रुको (सेकंड): ", rate:"इस लाइन की रफ़्तार: ", vol:"इस लाइन का वॉल्यूम: "}[k], out), r));
    } else {
      const s = el("select", {onchange:async () => { put(it, k, s.value); done(); if (k === "sfx" && s.value){ AudioEngine.unlock(); AudioEngine.preview(await AudioEngine.sound(s.value)); } }}, ...options([["", "अपने आप"], ...d[1]], it[k] || ""));
      box.append(el("label", {}, d[0], s));
    }
  }
  const acts = el("div", {className:"acts"}), b = (t, f) => { const x = el("button", {textContent:t, onclick:f}); acts.append(x); return x; };
  if (it.type === "line"){
    b("यहाँ से चलाओ", () => playFrom(i)); b("सिर्फ़ ये लाइन", () => playFrom(i, true));
    const m = b(mic && mic.it === it ? "रिकॉर्डिंग रोको" : "अपनी आवाज़ रिकॉर्ड करो", () => record(it));
    if (mic && mic.it === it) m.classList.add("live");
    b("ऑडियो फ़ाइल लगाओ", async () => { const f = await choose("audio/*"); if (f) attach(it, f); });
    if (it.rec) b("रिकॉर्डिंग हटाओ", () => { delete it.rec; change(); });
    b(it.mute ? "लाइन चालू करो" : "लाइन बंद करो", () => { put(it, "mute", it.mute ? "" : "1"); change(); });
  } else {
    b("अपनी फ़ोटो लगाओ", async () => { const f = await choose("image/*"); if (f) background(it, f); });
    if (it.bg) b("फ़ोटो हटाओ", () => { delete it.bg; change(); });
  }
  b("ऊपर", () => move(i, -1)); b("नीचे", () => move(i, 1)); b("नकल बनाओ", () => duplicate(i));
  box.append(acts); return box;
}
function rows(){
  const box = $("rows"), top = box.scrollTop; box.textContent = "";
  const all = [...new Set([...CharacterEngine.list().map(c => c.name), ...Story.names(items)])];
  items.forEach((it, i) => {
    const li = el("li"); li.dataset.i = i; if (it.mute) li.classList.add("muted");
    const grip = el("button", {className:"grip", title:"खींचकर ऊपर नीचे करो", tabIndex:-1});
    grip.setAttribute("aria-label", "लाइन खिसकाओ");
    grip.innerHTML = '<svg viewBox="0 0 10 18" aria-hidden="true"><circle cx="2" cy="3" r="1.6"/><circle cx="8" cy="3" r="1.6"/><circle cx="2" cy="9" r="1.6"/><circle cx="8" cy="9" r="1.6"/><circle cx="2" cy="15" r="1.6"/><circle cx="8" cy="15" r="1.6"/></svg>';
    grip.onpointerdown = e => drag(e, {row:i}, null);
    const del = el("button", {className:"del", onclick:() => removeAt(i)}, icon(ICON.del)); del.setAttribute("aria-label", "ये लाइन हटाओ");
    const more = el("button", {className:"del", title:"और सेटिंग", onclick:() => { openRow = openRow === i ? -1 : i; rows(); }}, icon(ICON.more)); more.setAttribute("aria-label", "और सेटिंग"); more.setAttribute("aria-expanded", openRow === i);
    const sum = el("div", {className:"sum"}), tools = el("div", {className:"tools"}, more, del);
    li.append(grip);
    if (it.type === "scene"){
      li.className = "sc"; sum.textContent = summary(it, Story.PLACE);
      const s = el("select", {onchange:() => { it.scene = s.value; delete it.unknown; build(); }}, ...options(Story.SCENES, it.scene));
      li.append(el("label", {}, "जगह", s), tools, sum); if (openRow === i) li.append(details(it, i, sum));
    } else if (it.type === "cast"){
      li.className = "sc"; more.hidden = true;
      const c = el("div", {className:"chips"}, el("b", {textContent:"बिना बोले खड़े:"}));
      it.names.forEach((n, k) => { const b = el("button", {textContent:n + " ✕", onclick:() => { it.names.splice(k, 1); if (!it.names.length) items.splice(i, 1); change(); }}); b.setAttribute("aria-label", n + " को हटाओ"); c.append(b); });
      li.append(c, tools);
    } else {
      sum.textContent = summary(it, Story.LINE);
      const face = el("canvas", {className:"face", width:88, height:104});
      const paint = () => { if (it.who) CharacterEngine.portrait(face, faceOf(it.who), {bust:true}); else { const c = face.getContext("2d"); c.clearRect(0, 0, 88, 104); c.strokeStyle = "#7b8791"; c.lineWidth = 4; c.lineCap = "round"; for (const [y, w] of [[36, 48], [52, 48], [68, 30]]){ c.beginPath(); c.moveTo(20, y); c.lineTo(20 + w, y); c.stroke(); } } };
      paint();
      const who = el("select", {onchange:() => { it.who = who.value; act.hidden = !it.who; paint(); build(); }}, ...options([["", "कहानी सुनाने वाला"], ...all.map(n => [n, n])], it.who));
      who.setAttribute("aria-label", "कौन बोलेगा");
      const act = el("select", {onchange:() => { it.action = act.value; delete it.unknown; build(); }}, ...options([["", "कोई एक्शन नहीं"], ...ACTION_ORDER], it.action));
      act.setAttribute("aria-label", "एक्शन"); act.hidden = !it.who;
      const t = el("textarea", {className:"say", rows:1, value:it.say, placeholder:it.who ? "क्या बोलेगा?" : "कहानी की बात लिखो", spellcheck:false});
      t.setAttribute("aria-label", "डायलॉग");
      t.oninput = () => { it.say = t.value; grow(t); buildSoon(); };
      t.onfocus = () => { active = i; };
      t.onkeydown = e => {
        if (e.key === "Enter" && !e.isComposing && !e.ctrlKey){ e.preventDefault(); const prev = items.slice(0, i).reverse().find(x => x.type === "line" && x.who && x.who !== it.who); openRow = -1; items.splice(i + 1, 0, {type:"line", who:it.who && prev ? prev.who : it.who, say:"", action:""}); change(i + 1); }
        if (e.key === "Backspace" && !t.value && items.length > 1){ e.preventDefault(); items.splice(i, 1); openRow = -1; change(Math.max(0, i - 1)); }
      };
      t.onpaste = e => {
        const s = e.clipboardData.getData("text"); if (!/\n/.test(s.trim())) return;
        e.preventDefault(); const more = Story.parse(s); if (!more.length) return;
        items.splice(it.say.trim() ? i + 1 : i, it.say.trim() ? 0 : 1, ...more); change();
      };
      li.append(face, el("div", {className:"who"}, who, act), tools, t, sum); if (openRow === i) li.append(details(it, i, sum));
    }
    box.append(li);
  });
  box.querySelectorAll(".say").forEach(grow);
  box.scrollTop = top;
}
const ACTION_ORDER = Story.ACTIONS.slice().sort((a, b) => a[1].localeCompare(b[1], "hi"));
function addLine(who, at = active >= 0 && active < items.length ? active + 1 : items.length){ openRow = -1; items.splice(at, 0, {type:"line", who, say:"", action:""}); change(at); }
// बात पढ़कर खाली एक्शन भरता है
const GUESS = [["namaste", /नमस्ते|प्रणाम|राम राम/], ["laugh", /हा\s*हा|ही\s*ही|मज़ाक/], ["clap", /वाह|शाबाश|बधाई|मुबारक/], ["cry", /रोना|दुख|मर गया|माफ़ कर/], ["surprise", /अरे|हे भगवान|क्या\s*[!?]|बाप रे/], ["scared", /बचाओ|डर|भूत/], ["angry", /चुप|गुस्सा|निकल जा|बदतमीज़/], ["phone", /हेलो|हैलो|फ़ोन|फोन/], ["dance", /नाच|पार्टी/], ["wave", /बाय|अलविदा|फिर मिलेंगे/], ["think", /सोच|शायद|पता नहीं/], ["run", /भाग|दौड़/], ["yes", /^(हाँ|जी हाँ|ठीक है)/], ["no", /^(नहीं|ना)(\s|,|।|$)/], ["shrug", /\?\s*$/], ["point", /वो देख|वहाँ|तुम|इधर/]];
function autoActions(){ let n = 0; for (const it of items) if (it.type === "line" && it.who && !it.action){ const g = GUESS.find(x => new RegExp(x[1].source.normalize("NFC")).test(Story.nfc(it.say))); if (g){ it.action = g[0]; n++; } } refresh(); toast(n ? `${n} लाइनों में एक्शन डाल दिए।` : "कोई नई लाइन नहीं मिली जिसमें एक्शन डाला जा सके।", n ? undo : null); }

/* ---------- अपनी आवाज़, फ़ोटो, फ़ाइलें ---------- */
function choose(accept){ return new Promise(res => { const f = $("file"); f.value = ""; f.accept = accept; f.onchange = () => res(f.files[0]); f.oncancel = () => res(null); f.click(); }); }
async function attach(it, blob){ try { await AudioEngine.decode(blob); it.rec = await Assets.add(blob); await AudioEngine.make({rec:it.rec}, () => {}); change(); toast("इस लाइन पर अब आपकी आवाज़ चलेगी।"); } catch (e){ say(explain(e), true); } }
async function background(it, blob){ try { (await createImageBitmap(blob)).close(); } catch { return say("ये फ़ोटो नहीं खुली। JPG या PNG चुनो।", true); } it.bg = await Assets.add(blob); change(); }
async function record(it){
  if (mic){ mic.r.stop(); return; }
  let s; try { s = await navigator.mediaDevices.getUserMedia({audio:true}); } catch { return say("माइक नहीं खुला। ब्राउज़र में माइक की इजाज़त दो।", true); }
  const parts = [], r = new MediaRecorder(s); mic = {it, r};
  r.ondataavailable = e => parts.push(e.data);
  r.onstop = () => { s.getTracks().forEach(t => t.stop()); mic = null; attach(it, new Blob(parts, {type:r.mimeType})).then(rows); };
  r.start(); rows(); say("रिकॉर्ड हो रहा है। बोलकर \"रिकॉर्डिंग रोको\" दबाओ।");
}

/* ---------- लाइब्रेरी ---------- */
function cards(){
  const box = $("cards"), find = Story.nfc($("find").value).trim(); box.textContent = "";
  const list = CharacterEngine.list().filter(c => Story.nfc(c.name).includes(find));
  if (!list.length) box.append(el("li", {className:"hint", textContent:"इस नाम का कोई किरदार नहीं है।"}));
  for (const c of list){
    const pic = el("canvas", {width:196, height:224}); CharacterEngine.portrait(pic, c);
    const b = el("button", {className:"card", title:`${c.name} की नई लाइन जोड़ो`}, pic, el("span", {textContent:c.name}));
    b.onpointerdown = e => { if (e.pointerType !== "touch") drag(e, {who:c.name}, pic); };
    b.onclick = () => { if (b.dragged) { b.dragged = false; return; } view("rows"); addLine(c.name); };
    const e = el("button", {className:"edit", title:"बदलो", onclick:() => edit(c)}, icon(ICON.edit)); e.setAttribute("aria-label", c.name + " को बदलो");
    box.append(el("li", {}, b, e));
  }
}
/* किरदार को लाइन या चित्र पर छोड़ना, और लाइन को ऊपर-नीचे खिसकाना */
function drag(e, what, pic){
  if (e.button) return;
  const src = e.currentTarget, x0 = e.clientX, y0 = e.clientY; let ghost = null, spot = null;
  const clear = () => { document.querySelectorAll(".drop,.before").forEach(x => x.classList.remove("drop", "before")); spot = null; };
  const onmove = ev => {
    if (!ghost){
      if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < 6) return;
      ghost = el("div", {className:"ghost"});
      if (pic){ const g = el("canvas", {width:pic.width, height:pic.height}); g.getContext("2d").drawImage(pic, 0, 0); ghost.append(g); } else ghost.textContent = "लाइन";
      document.body.append(ghost); document.body.classList.add("dragging");
      if (what.who) view("rows");
    }
    ev.preventDefault();
    ghost.style.left = ev.clientX + 10 + "px"; ghost.style.top = ev.clientY + 10 + "px";
    clear();
    const under = document.elementFromPoint(ev.clientX, ev.clientY); if (!under) return;
    const li = under.closest("#rows li"), st = under.closest("#stage"), list = $("rows"), box = list.getBoundingClientRect();
    if (ev.clientX > box.left && ev.clientX < box.right){ if (ev.clientY > box.bottom - 30) list.scrollTop += 10; if (ev.clientY < box.top + 30) list.scrollTop -= 10; }
    if (li){
      const i = +li.dataset.i;
      if (what.who && items[i].type === "line"){ li.classList.add("drop"); spot = {give:i}; }
      else { li.classList.add("before"); spot = {before:i}; }
    } else if (under.closest(".script")) spot = {before:items.length};
    else if (st && what.who){ st.classList.add("drop"); spot = {stage:1}; }
  };
  const end = ev => {
    removeEventListener("pointermove", onmove); removeEventListener("pointerup", end); removeEventListener("pointercancel", end);
    if (!ghost) return;
    ghost.remove(); document.body.classList.remove("dragging");
    const s = spot; clear(); src.dragged = true; setTimeout(() => { src.dragged = false; }, 0);
    if (!s || ev.type === "pointercancel") return;
    if (what.who){
      if (s.give !== undefined){ items[s.give].who = what.who; change(); }
      else if (s.stage){
        const seen = T.beats.find(q => now < q.t0 + q.dur) || T.beats[T.beats.length - 1]; if (seen && what.who in seen.from) return toast(`${what.who} इस सीन में पहले से है।`);
        // जो सीन अभी चित्र में है, किरदार उसी में खड़ा होगा
        const b = T.beats.find(q => now < q.t0 + q.dur) || T.beats[T.beats.length - 1]; let at = b ? items.indexOf(b.place) : -1; if (at < 0) at = items.findIndex(x => x.type === "scene");
        const c = items[at + 1]; if (c && c.type === "cast") c.names.push(what.who); else items.splice(at + 1, 0, {type:"cast", names:[what.who]});
        change();
      } else addLine(what.who, s.before);
    } else if (s.before !== undefined){ const [m] = items.splice(what.row, 1); items.splice(s.before > what.row ? s.before - 1 : s.before, 0, m); active = openRow = -1; change(); }
  };
  addEventListener("pointermove", onmove); addEventListener("pointerup", end); addEventListener("pointercancel", end);
}
function toast(text, back){
  const t = $("toast"), b = t.querySelector("button"); t.querySelector("span").textContent = text;
  b.hidden = !back; b.textContent = "वापस लाओ"; b.onclick = () => { t.hidden = true; back(); };
  t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, 7000);
}

/* ---------- किरदार बनाना और बदलना ---------- */
const FIELDS = [["head", "सिर"], ["size", "कद"], ["body", "शरीर"], ["skin", "चेहरे का रंग"], ["hair", "बाल"], ["hairColor", "बालों का रंग"], ["hat", "सिर पर"], ["glasses", "चश्मा या मास्क"], ["beard", "दाढ़ी मूँछ"], ["outfit", "कपड़े"], ["held", "हाथ में"], ["shoes", "जूते"], ["ink", "लाइन का रंग"]];
let ed = null;
function edit(c, isNew){
  ed = {look:CharacterEngine.complete({...c, id:c.id || undefined}), isNew, old:c.name};
  $("ed-title").textContent = isNew ? "नया किरदार" : c.name;
  $("eddel").hidden = $("edcopy").hidden = !!isNew; $("ederr").textContent = "";
  fields(); $("editor").showModal(); requestAnimationFrame(edTick);
}
function fields(){
  const f = $("fields"), L = ed.look; f.textContent = "";
  const add = (label, input, cls = "") => f.append(el("label", {className:cls}, label, input));
  add("नाम", el("input", {type:"text", value:L.name || "", maxLength:20, oninput:e => { L.name = e.target.value; $("ederr").textContent = ""; }}), "full");
  for (const [k, t] of FIELDS) add(t, el("select", {onchange:e => { L[k] = e.target.value; }}, ...options(CharacterEngine.OPTIONS[k], L[k])));
  add("कपड़ों और नाम का रंग", el("input", {type:"color", value:L.color, oninput:e => { L.color = e.target.value; }}));
  add("आवाज़", el("select", {onchange:e => { L.voice = e.target.value; }}, ...options(AudioEngine.VOICES, L.voice)));
  add("आवाज़ का असर", el("select", {onchange:e => { L.vfx = e.target.value; }}, ...options(CharacterEngine.OPTIONS.vfx, L.vfx)));
  add("आवाज़ भारी या पतली", el("input", {type:"range", min:.75, max:1.4, step:.01, value:L.pitch, oninput:e => { L.pitch = +e.target.value; }}));
  const b = el("button", {type:"button", textContent:"आवाज़ सुनो"});
  b.onclick = async () => {
    AudioEngine.unlock(); b.disabled = true;
    try { const c = await AudioEngine.make({q:set.voiceq, voice:L.voice, pitch:L.pitch, speed:1, text:`नमस्ते, मेरा नाम ${L.name || "स्टिकमैन"} है।`}, t => { b.textContent = t; }); if (c && $("editor").open) AudioEngine.preview(c.buffer); }
    catch (e){ $("ederr").textContent = explain(e); }
    b.disabled = false; b.textContent = "आवाज़ सुनो";
  };
  b.style.alignSelf = "end"; f.append(b);
}
function edTick(ts){ if (!$("editor").open) return; const t = ts / 1000; CharacterEngine.portrait($("edcv"), ed.look, {t, wave:t % 5 < 2.2}); requestAnimationFrame(edTick); }
$("edform").onsubmit = e => {
  e.preventDefault();
  const L = ed.look; L.name = Story.nfc(L.name || "").trim();
  const err = CharacterEngine.nameError(L.name, L.id); if (err){ $("ederr").textContent = err; return; }
  if (!CharacterEngine.put(L)) toast("ब्राउज़र ने सेव नहीं करने दिया। पेज बंद करने पर ये किरदार हट जाएगा।");
  if (!ed.isNew && ed.old !== L.name) for (const it of items){ if (it.who === ed.old) it.who = L.name; if (it.names) it.names = it.names.map(n => n === ed.old ? L.name : n); }
  $("editor").close(); cards(); refresh();
};
$("edcancel").onclick = () => $("editor").close();
$("edrand").onclick = () => { Object.assign(ed.look, CharacterEngine.random()); fields(); };
$("edcopy").onclick = () => { const c = {...ed.look, id:null, name:""}; $("editor").close(); edit(c, true); $("fields").querySelector("input").focus(); };
$("edpng").onclick = () => { const c = el("canvas", {width:900, height:1300}); CharacterEngine.portrait(c, ed.look); c.toBlob(b => save(b, (ed.look.name || "stickman") + ".png")); };
$("eddel").onclick = () => { const name = ed.old, back = CharacterEngine.remove(ed.look.id); $("editor").close(); cards(); refresh(); toast(`${name} को लाइब्रेरी से हटा दिया।`, () => { back(); cards(); refresh(); }); };
$("newchar").onclick = () => { edit({name:"", ...CharacterEngine.random()}, true); $("fields").querySelector("input").focus(); };
$("find").oninput = cards;

/* ---------- चलाना और वीडियो बनाना ---------- */
const explain = e => /[\u0900-\u097f]/.test(e.message) ? e.message : "आवाज़ नहीं बन पाई। पेज फिर से खोलकर कोशिश करो, या सेटिंग में आवाज़ बंद करके वीडियो बनाओ।";
async function voices(only){
  const todo = pending().filter(b => !only || (only instanceof Set ? only.has(b) : b === only)), me = ++job; mode = "voice"; ui();
  try {
    if (todo.length) await AudioEngine.fetchFiles(todo.map(voiceOf), t => me === job && say(t));
    if (me !== job) return false;
    for (let i = 0; i < todo.length; i++){
      say(`आवाज़ बन रही है: ${i + 1} / ${todo.length}`);
      await AudioEngine.make(voiceOf(todo[i]), t => me === job && say(t));
      if (me !== job) return false;
    }
    mode = "idle"; if (todo.length) build(true); mode = "voice";
    P = await AudioEngine.prepare(T, set); if (me !== job) return false;
  } catch (e){ console.error(e); if (me === job){ mode = "idle"; build(true); say(explain(e), true); } return false; }
  mode = "idle"; ui(); say(""); return true;
}
function halt(){ stopAt = null; if (mode === "play"){ mode = "idle"; AudioEngine.stop(); ui(); } }
function silentClock(from){ let t = from, last = performance.now(); return {clock:() => { const n = performance.now(); t += Math.min(.1, (n - last) / 1000); last = n; return t; }, track:null, pause(){}, resume(){ last = performance.now(); }}; }
function begin(m){
  run = P.any ? AudioEngine.start(T, P, now, m === "rec") : silentClock(now);
  mode = m; ui(); requestAnimationFrame(tick);
}
function tick(){
  if (mode !== "play" && mode !== "rec") return;
  const end = mode === "play" && stopAt !== null ? stopAt : T.total;
  now = Math.min(end, run.clock()); draw();
  if (now >= end){
    if (mode === "rec"){ mode = "ending"; setTimeout(() => rec.state !== "inactive" && rec.stop(), 200); }
    else if (set.loop && stopAt === null){ now = 0; begin("play"); }
    else halt();
    return;
  }
  if (mode === "rec") say(`वीडियो बन रहा है: ${mmss(now)} / ${mmss(T.total)}। ये टैब खुला रखो।`);
  requestAnimationFrame(tick);
}
async function play(){
  if (mode === "play") return halt();
  if (mode !== "idle" || !T.total) return;
  AudioEngine.unlock();
  if (now >= T.total - .05) now = 0;
  // डेढ़ घंटे की कहानी देखने से पहले सारी आवाज़ें बनाने में बहुत देर लगती, इसलिए आगे के दो मिनट ही
  if (pending().length > 45){
    const b0 = T.beats.find(q => now < q.t0 + q.dur), i = T.beats.indexOf(b0), stop = T.beats.findIndex((q, k) => k > i && q.t0 > b0.t0 + 120), last = stop < 0 ? T.beats.length - 1 : stop - 1;
    if (!await voices(new Set(T.beats.slice(i, last + 1).map(q => q.item)))) return;
    now = T.beats[i].t0; begin("play"); stopAt = stop < 0 ? null : T.beats[last].t0 + T.beats[last].dur - .02;
    if (stop > 0) toast("लंबी कहानी है, इसलिए यहाँ से दो मिनट दिखा रहा हूँ।");
    return;
  }
  if (!await voices()) return;
  begin("play");
}
async function playFrom(i, single){
  halt(); if (mode !== "idle") return; AudioEngine.unlock();
  if (!await voices(single ? items[i] : null)) return;
  const b = T.beats.find(x => x.index >= i); if (!b) return;
  now = b.t0; stopAt = single ? b.t0 + b.dur - .02 : null; begin("play");
}
function save(blob, name){ const u = URL.createObjectURL(blob), a = el("a", {href:u, download:name}); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); }
const fileName = ext => (stories.find(x => x.id === sid)?.name || "stickman").replace(/[^\p{L}\p{M}\p{N} _-]/gu, "").trim().slice(0, 50) + "." + ext;
/* वीडियो बनाना: नया तरीका फ़्रेम सीधे बनाता है; जिस ब्राउज़र में वो न चले वहाँ पुराना रिकॉर्डिंग वाला चलता है */
let movie = null, lastMovie = null;
const clock = s => s >= 3600 ? `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}` : mmss(s);
const about = s => s < 90 ? "एक मिनट से कम" : s < 5400 ? `करीब ${Math.round(s / 60)} मिनट` : `करीब ${(s / 3600).toFixed(1)} घंटे`;
const share = s => s.parts.reduce((n, p) => n + p.frac * p.est, 0) / s.parts.reduce((n, p) => n + p.est, 0);
function moviePanel(s){
  let box = $("p-body").querySelector(".movie");
  if (!box || !$("panel").open){
    box = el("div", {className:"movie"}, el("p", {className:"now"}), el("progress", {max:1}), el("p", {className:"hint eta"}), el("ol"), el("p", {className:"hint", textContent:"हर हिस्सा बनते ही इस ब्राउज़र में सेव हो जाता है। बीच में रुक जाए, तो वही कहानी खोलकर फिर से \"वीडियो बनाओ\" दबाना, बने हुए हिस्से दोबारा नहीं बनेंगे। दूसरे टैब में काम कर सकते हो, बस ये टैब बंद मत करना और लैपटॉप को सोने मत देना।"}), el("div", {className:"chips"}));
    for (let i = 0; i < s.n; i++) box.querySelector("ol").append(el("li", {}, el("b", {textContent:`हिस्सा ${i + 1}`}), el("span")));
    box.querySelector(".chips").append(el("button", {textContent:"रद्द करो", onclick:() => { cancelMovie(); }}));
    panel("मूवी बन रही है", [box]);
  }
  const f = share(s); box.querySelector(".now").textContent = s.joining !== undefined ? `सारे हिस्से जुड़ रहे हैं: ${Math.round(s.joining * 100)}%` : `${s.n} में से ${s.parts.filter(p => p.state === "done").length} हिस्से तैयार, कुल ${Math.floor(f * 100)}%`;
  box.querySelector("progress").value = f;
  const run = f - movie.f0, gone = (performance.now() - movie.t0) / 1000; box.querySelector(".eta").textContent = run > .01 && gone > 8 && f < 1 ? `बचा समय: ${about(gone / run * (1 - f))}` : "";
  s.parts.forEach((p, i) => { const li = box.querySelector("ol").children[i]; li.className = p.state; li.lastChild.textContent = p.state === "done" ? `तैयार, ${mmss(p.made.dur)}` : p.state === "wait" ? `बाकी, लगभग ${mmss(p.est)}` : p.state === "voice" ? p.note || "आवाज़ बन रही है" : `वीडियो बन रहा है: ${Math.round((p.frac - .5) * 200)}%`; });
}
function cancelMovie(){ if (movie){ movie.ctl.abort(); AudioEngine.cancel(); say("रद्द हो रहा है…"); } }
async function makeMovie(){
  const [W, H] = SHAPES[set.shape], ctl = new AbortController(); let lock = null;
  movie = {ctl, t0:performance.now(), f0:0}; mode = "movie"; ui(); $("dl").hidden = true; say("तैयारी हो रही है…");
  try { lock = await navigator.wakeLock.request("screen"); } catch {}
  let r = null, err = null, first = true;
  try {
    r = await MovieEngine.run({items:copy(items), set:{...set}, W, H, minutes:+set.part, voiceOf, speaks, signal:ctl.signal,
      looksOf:list => Story.names(list).map(faceOf),
      on(s){
        if (ctl.signal.aborted) return;
        if (first){ movie.f0 = share(s); first = false; }
        if (s.frame){ ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(s.frame, 0, 0, cv.width, cv.height); }
        const p = s.parts.find(p => p.state === "voice" || p.state === "draw");
        say(s.joining !== undefined ? "वीडियो तैयार हो रहा है…" : p && p.state === "voice" ? p.note || "आवाज़ बन रही है…" : `वीडियो बन रहा है: ${Math.floor(share(s) * 100)}%`);
        if (s.n > 1) moviePanel(s);
      }});
  } catch (e){ if (!ctl.signal.aborted){ console.error(e); err = e; } }
  try { lock && lock.release(); } catch {}
  movie = null; mode = "idle"; build(true); if ($("p-title").textContent === "मूवी बन रही है") $("panel").close();
  if (ctl.signal.aborted) return say("रद्द कर दिया।");
  if (r && r.unsupported) return makeOld();
  if (err) return say(/[\u0900-\u097f]/.test(err.message) ? err.message : "वीडियो बीच में रुक गया। फिर से \"वीडियो बनाओ\" दबाओ, बने हुए हिस्से दोबारा नहीं बनेंगे।", true);
  if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(r.blob);
  const a = $("dl"); a.href = url; a.download = fileName("mp4"); a.hidden = false; a.click(); lastMovie = r.parts.length > 1 ? r : null;
  say("वीडियो तैयार है और डाउनलोड हो गया।"); if (lastMovie) movieDone(r);
}
function movieDone(r){
  const cues = r.cues.map(([a, b, w, s], i) => `${i + 1}\n${stamp(a, ",")} --> ${stamp(b, ",")}\n${w ? w + ": " : ""}${s}\n`).join("\n"), size = r.blob.size > 1e9 ? (r.blob.size / 1e9).toFixed(1) + " GB" : Math.round(r.blob.size / 1e6) + " MB";
  const list = el("ol"); r.parts.forEach((p, i) => list.append(el("li", {className:"done"}, el("b", {textContent:`हिस्सा ${i + 1}`}), el("span", {textContent:mmss(p.made.dur)}), el("button", {textContent:"डाउनलोड", onclick:async e => { e.target.disabled = true; save(await MovieEngine.single(p, r.conf), fileName("mp4").replace(/\.mp4$/, ` ${i + 1}.mp4`)); e.target.disabled = false; }}))));
  panel("मूवी तैयार है", [el("div", {className:"movie"}, el("p", {className:"now", textContent:`${r.parts.length} हिस्से जुड़कर एक मूवी बनी: ${clock(r.dur)}, ${size}। डाउनलोड शुरू हो गया है।`}),
    el("div", {className:"chips"}, el("a", {className:"btn", href:url, download:fileName("mp4"), textContent:"मूवी फिर से डाउनलोड करो"}), el("button", {textContent:"सबटाइटल (SRT)", onclick:() => save(new Blob(["\ufeff" + cues], {type:"text/plain"}), fileName("srt"))}),
      el("button", {textContent:"ब्राउज़र से हिस्से हटाओ", onclick:async e => { await MovieEngine.clear(); lastMovie = null; $("panel").close(); toast("हिस्से हटा दिए, जगह खाली हो गई।"); }})),
    el("p", {className:"hint", textContent:"हिस्से ब्राउज़र में रखे हैं। कहानी में थोड़ा बदलाव करके फिर से बनाओगे, तो सिर्फ़ बदले हुए हिस्से बनेंगे।"}), list)]);
}
addEventListener("beforeunload", e => { if (mode === "movie") e.preventDefault(); });
function make(){
  if (mode === "movie") return cancelMovie();
  if (mode !== "idle" && mode !== "play") return makeOld();
  halt(); AudioEngine.unlock(); return MovieEngine.supported() ? makeMovie() : makeOld();
}
async function makeOld(){
  if (mode === "voice"){ job++; AudioEngine.cancel(); mode = "idle"; build(true); say("रद्द कर दिया।"); return; }
  if (mode === "rec"){ rec.cancelled = true; mode = "ending"; rec.stop(); return; }
  if (mode === "ending") return;
  halt(); AudioEngine.unlock();
  if (!await voices()) return;
  const types = P.any ? ["video/mp4;codecs=avc1.42E01F,mp4a.40.2", "video/mp4;codecs=avc1.4D0028,mp4a.40.2", "video/webm;codecs=vp9,opus", "video/webm"] : ["video/mp4;codecs=avc1.42E01F", "video/mp4", "video/webm;codecs=vp9", "video/webm"];
  if (+set.quality > 1 || set.fps === "60") types.unshift(P.any ? "video/mp4;codecs=avc1.64002A,mp4a.40.2" : "video/mp4;codecs=avc1.64002A");
  const type = window.MediaRecorder && cv.captureStream && types.find(x => MediaRecorder.isTypeSupported(x));
  if (!type) return say("इस ब्राउज़र में वीडियो नहीं बन सकता। Chrome या Edge में खोलो।", true);
  now = 0; draw(); $("dl").hidden = true;
  begin("rec");
  const stream = cv.captureStream(+set.fps), parts = []; if (run.track) stream.addTrack(run.track);
  const r = rec = new MediaRecorder(stream, {mimeType:type, videoBitsPerSecond:+set.quality > 1 ? 12e6 : 6e6, audioBitsPerSecond:128e3});
  r.ondataavailable = e => e.data.size && parts.push(e.data);
  r.onerror = () => { r.cancelled = true; };
  r.onstop = () => {
    stream.getTracks().forEach(x => x.stop()); AudioEngine.stop(); mode = "idle"; build(true);
    if (r.cancelled || !parts.length) return say("वीडियो नहीं बना। फिर से बनाने के लिए बटन दबाओ।");
    if (url) URL.revokeObjectURL(url);
    url = URL.createObjectURL(new Blob(parts, {type:type.split(";")[0]}));
    const a = $("dl"); a.href = url; a.download = fileName(type.includes("mp4") ? "mp4" : "webm"); a.hidden = false; a.click();
    say("वीडियो तैयार है और डाउनलोड हो गया।");
  };
  r.start(1000);
}
// टैब छुपने पर ब्राउज़र चित्र बनाना रोक देता है, इसलिए रिकॉर्डिंग और आवाज़ भी रोकनी पड़ती है।
document.addEventListener("visibilitychange", () => {
  if (mode !== "rec") return;
  if (document.hidden && rec.state === "recording"){ rec.pause(); run.pause(); }
  else if (!document.hidden && rec.state === "paused"){ run.resume(); rec.resume(); }
});

/* ---------- खिड़कियाँ: सेटिंग, कहानियाँ, एक्सपोर्ट, मदद ---------- */
function panel(title, body){ $("p-title").textContent = title; $("p-body").replaceChildren(...body); if (!$("panel").open) $("panel").showModal(); }
$("p-close").onclick = () => $("panel").close();
for (const d of [$("panel"), $("editor")]) d.addEventListener("click", e => { if (e.target === d && d.id === "panel") d.close(); });
function control(key, label, kind, hint){
  const apply = v => { halt(); set[key] = v; keep("stickman-settings", JSON.stringify(set)); build(); quick(); };
  if (kind === true) return el("label", {className:"check"}, el("input", {type:"checkbox", checked:set[key], onchange:e => apply(e.target.checked)}), " " + label);
  let x;
  if (kind === "") x = el("input", {type:"text", value:set[key], placeholder:hint || "", maxLength:80, oninput:e => apply(e.target.value)});
  else if (kind === "image" || kind === "audio"){
    x = el("span", {className:"pick"}); const b = el("button", {textContent:set[key] ? "दूसरी फ़ाइल चुनो" : "फ़ाइल चुनो", onclick:async () => {
      const f = await choose(kind + "/*"); if (!f) return;
      try { kind === "image" ? (await createImageBitmap(f)).close() : await AudioEngine.decode(f); } catch { return say("ये फ़ाइल नहीं खुली। दूसरी चुनो।", true); }
      apply(await Assets.add(f)); if (key === "musicfile") apply2("music", "own"); settings();
    }}); x.append(b); if (set[key]) x.append(el("button", {textContent:"हटाओ", onclick:() => { if (key === "musicfile" && set.music === "own") apply2("music", "none"); apply(""); settings(); }}));
    return el("div", {className:"f"}, label, x);
  } else if (typeof kind[0] === "number") x = el("input", {type:"range", min:kind[0], max:kind[1], step:.05, value:set[key], oninput:e => apply(+e.target.value)});
  else x = el("select", {onchange:async e => { apply(e.target.value); if (key === "music" && !["none", "own"].includes(set.music)){ AudioEngine.unlock(); const b = await AudioEngine.tune(set.music); if ($("panel").open) AudioEngine.preview(b); } }}, ...options(kind, String(set[key])));
  return el("label", {className:"f"}, label, x);
}
const apply2 = (k, v) => { set[k] = v; keep("stickman-settings", JSON.stringify(set)); };
function settings(){
  const out = SETTINGS.map(([h, list]) => el("section", {}, el("h3", {textContent:h}), el("div", {className:"fields"}, ...list.map(a => control(...a)))));
  out.push(el("button", {textContent:"सारी सेटिंग पहले जैसी करो", onclick:() => { Object.assign(set, DEF); keep("stickman-settings", JSON.stringify(set)); build(); quick(); settings(); }}));
  panel("सेटिंग", out);
}
$("panel").addEventListener("close", () => { if (mode === "idle") AudioEngine.stop(); });
function quick(){ const f = k => SETTINGS.flatMap(g => g[1]).find(a => a[0] === k); $("quick").replaceChildren(...["shape", "autocam", "captions", "music", "sound", "voiceq"].map(k => control(...f(k)))); }

function openStory(s){ halt(); sid = s.id; items = copy(s.items); past = []; future = []; lastJSON = ""; active = openRow = -1; now = 0; $("title").value = s.name; keep("stickman-current", sid); cards(); refresh(); }
function newStory(name, list){ const s = {id:uid(), name, items:list, at:Date.now()}; stories.unshift(s); openStory(s); saveStories(); return s; }
function storiesPanel(){
  const list = el("ul", {className:"stories"});
  for (const s of stories.slice().sort((a, b) => b.at - a.at)) list.append(el("li", {}, el("button", {className:"open" + (s.id === sid ? " on" : ""), onclick:() => { openStory(s); $("panel").close(); }}, el("b", {textContent:s.name}), el("span", {textContent:`${s.items.filter(i => i.type === "line").length} लाइनें, ${new Date(s.at).toLocaleDateString("hi-IN", {day:"numeric", month:"short"})}`})),
    el("button", {textContent:"नकल", onclick:() => { newStory(s.name + " 2", copy(s.items)); storiesPanel(); }}),
    el("button", {textContent:"हटाओ", onclick:() => { const i = stories.indexOf(s); stories.splice(i, 1); if (!stories.length) newStory("नई कहानी", []); else if (s.id === sid) openStory(stories[0]); saveStories(); storiesPanel(); $("panel").close(); toast(`"${s.name}" हटा दी।`, () => { stories.splice(i, 0, s); saveStories(); openStory(s); }); }})));
  const t = el("div", {className:"chips"}); for (const [n, text] of TEMPLATES) t.append(el("button", {textContent:n, onclick:() => { newStory(n, Story.parse(text)); $("panel").close(); }}));
  panel("कहानियाँ", [el("button", {className:"main", textContent:"खाली कहानी शुरू करो", onclick:() => { newStory("नई कहानी", []); $("panel").close(); $("title").select(); }}), el("h3", {textContent:"मेरी कहानियाँ"}), list, el("h3", {textContent:"तैयार कहानी से शुरू करो"}), t]);
}
/* AI से कहानी: प्रॉम्प्ट कॉपी करो, जवाब यहीं पेस्ट करो */
const ask = {type:0, topic:"", count:"17", ...load("stickman-prompt", {})}; if (!Prompts.TYPES[ask.type]) ask.type = 0;
async function copyText(text, from){ try { await navigator.clipboard.writeText(text); return true; } catch { from.focus(); from.select(); return document.execCommand("copy"); } }
function promptPanel(){
  const out = el("textarea", {className:"prompt", readOnly:true, spellcheck:false}), chips = el("div", {className:"chips"});
  const show = () => { out.value = Prompts.make(ask.type, ask.topic, ask.count, CharacterEngine.list().map(c => c.name)); const n = Prompts.partsOf(ask.count); tip.textContent = n > 1 ? `AI इतनी लंबी स्क्रिप्ट एक बार में नहीं दे पाता, इसलिए वो इसे ${n} भागों में देगा। पहला भाग नीचे पेस्ट करके "इससे कहानी बनाओ" दबाओ। फिर AI में "अगला" लिखो, और हर नया भाग "इसी कहानी में आगे जोड़ो" से जोड़ते जाओ।` : ""; topic.placeholder = "जैसे: " + Prompts.TYPES[ask.type][2]; keep("stickman-prompt", JSON.stringify(ask)); [...chips.children].forEach((b, i) => b.setAttribute("aria-pressed", i === ask.type)); };
  const topic = el("textarea", {rows:2, value:ask.topic, oninput:() => { ask.topic = topic.value; show(); }});
  Prompts.TYPES.forEach((t, i) => chips.append(el("button", {textContent:t[0], onclick:() => { ask.type = i; show(); }})));
  const len = el("select", {onchange:() => { ask.count = len.value; show(); }}, ...options(Prompts.LENGTHS, ask.count));
  const tip = el("p", {className:"hint"}), done = el("span", {className:"hint"}), back = el("textarea", {rows:4, placeholder:"ChatGPT, Gemini या Claude का जवाब यहाँ पेस्ट करो", spellcheck:false}), err = el("p", {className:"bad"});
  const site = (n, u) => el("a", {className:"btn", href:u, target:"_blank", rel:"noopener", textContent:n + " खोलो"});
  panel("AI से कहानी", [
    el("h3", {textContent:"1. कैसी कहानी चाहिए"}), chips,
    el("div", {className:"askrow"}, el("label", {className:"f"}, "किस बारे में", topic), el("label", {className:"f"}, "लंबाई", len)),
    el("h3", {textContent:"2. प्रॉम्प्ट कॉपी करके AI को दो"}), out,
    el("div", {className:"chips"}, el("button", {className:"main", textContent:"प्रॉम्प्ट कॉपी करो", onclick:async () => { done.textContent = await copyText(out.value, out) ? "कॉपी हो गया।" : "कॉपी नहीं हुआ। ऊपर का टेक्स्ट चुनकर Ctrl+C दबाओ।"; }}), site("ChatGPT", "https://chatgpt.com/"), site("Gemini", "https://gemini.google.com/app"), site("Claude", "https://claude.ai/new"), done),
    el("h3", {textContent:"3. जो जवाब आए, उसे यहाँ पेस्ट करो"}), tip, back, err,
    el("div", {className:"chips"}, ...[["इससे कहानी बनाओ", false], ["इसी कहानी में आगे जोड़ो", true]].map(([label, more]) => el("button", {className:more ? "" : "main", textContent:label, onclick:() => {
      if (back.value.includes("फ़ॉर्मेट के नियम:")){ err.textContent = "ये तो प्रॉम्प्ट है। इसे AI को दो, और उसका जवाब यहाँ पेस्ट करो।"; return; }
      const l = Story.parse(back.value); if (!l.some(x => x.type === "line")){ err.textContent = "इसमें कोई डायलॉग नहीं मिला। AI का पूरा जवाब पेस्ट करो।"; return; }
      if (more){ items.push(...l); active = openRow = -1; view("rows"); change(); back.value = ""; err.textContent = ""; $("rows").scrollTop = 1e9; return toast(`आगे जुड़ गया। अब कुल ${T.beats.length} लाइनें, लगभग ${clock(T.total)}।`); }
      newStory((ask.topic.trim().split("\n")[0] || Prompts.TYPES[ask.type][0]).slice(0, 40), l); view("rows"); back.value = ""; if (Prompts.partsOf(ask.count) === 1) $("panel").close(); toast(`कहानी बन गई: ${l.filter(x => x.type === "line").length} लाइनें।`);
    }}))),
  ]);
  show();
}
$("b-prompt").onclick = promptPanel;
const usedAssets = (list, withSet) => [...new Set(list.flatMap(i => [i.rec, i.bg]).concat(withSet ? [set.logo, set.musicfile] : []).filter(Boolean))];
async function exportStory(){
  const s = stories.find(x => x.id === sid), assets = {};
  for (const id of usedAssets(items, true)){ const b = await Assets.read(id); if (b) assets[id] = await Assets.toURL(b); }
  save(new Blob([JSON.stringify({app:"stickman", v:2, name:s.name, items, settings:set, characters:Story.names(items).map(n => CharacterEngine.get(n)).filter(Boolean), assets})], {type:"application/json"}), fileName("json"));
}
async function importFile(f){
  if (!f) return;
  if (/^image\//.test(f.type)){ let s = items.slice(0, active + 1).reverse().find(x => x.type === "scene") || items.find(x => x.type === "scene"); if (!s){ s = {type:"scene", scene:"plain"}; items.unshift(s); } return background(s, f); }
  if (/^audio\//.test(f.type)){ const it = items[active]; return it && it.type === "line" ? attach(it, f) : say("पहले वो लाइन चुनो जिस पर ये ऑडियो लगाना है।", true); }
  const text = await f.text();
  let d = null; try { d = JSON.parse(text); } catch {}
  if (d === null){ const l = Story.parse(text); if (!l.length) return say("इस फ़ाइल में कहानी नहीं मिली।", true); newStory(f.name.replace(/\.[^.]+$/, ""), l); return toast("कहानी खुल गई।"); }
  if (d.app !== "stickman") return say("ये स्टिकमैन की फ़ाइल नहीं है।", true);
  for (const c of d.characters || []) if (c && typeof c.name === "string" && !CharacterEngine.get(c.name) && !CharacterEngine.nameError(c.name)) CharacterEngine.put({...c, id:undefined});
  for (const [id, u] of Object.entries(d.assets || {})) if (/^[a-z0-9]+$/.test(id) && /^data:/.test(u)) await Assets.add(Assets.fromURL(u), id);
  if (Array.isArray(d.items)){
    if (d.settings) for (const k in DEF) if (typeof d.settings[k] === typeof DEF[k]) set[k] = d.settings[k];
    keep("stickman-settings", JSON.stringify(set)); quick();
    newStory(String(d.name || "कहानी"), d.items.filter(i => i && ((i.type === "line" && typeof i.say === "string") || (i.type === "scene" && Story.label(Story.SCENES, i.scene)) || (i.type === "cast" && Array.isArray(i.names)))));
  }
  cards(); toast(d.items ? "कहानी खुल गई।" : "किरदार जुड़ गए।");
}
const stamp = (s, c) => `${String(Math.floor(s / 3600)).padStart(2, "0")}:${String(Math.floor(s / 60) % 60).padStart(2, "0")}:${String(Math.floor(s) % 60).padStart(2, "0")}${c}${String(Math.floor(s % 1 * 1000)).padStart(3, "0")}`;
const subtitles = () => T.beats.filter(b => b.say).map((b, i) => `${i + 1}\n${stamp(b.t0 + Story.LEAD, ",")} --> ${stamp(b.t0 + Story.LEAD + b.talk, ",")}\n${b.who ? b.who + ": " : ""}${b.say}\n`).join("\n");
function exportPanel(){
  const b = (t, hint, f) => el("div", {className:"ex"}, el("button", {textContent:t, onclick:async () => { try { await f(); } catch (e){ console.error(e); say(explain(e), true); } }}), el("span", {className:"hint", textContent:hint}));
  panel("सेव और एक्सपोर्ट", [
    el("h3", {textContent:"इस वीडियो से"}),
    b("इस पल की फ़ोटो", "PNG, थंबनेल के लिए। पहले वीडियो को सही जगह रोको।", () => new Promise(r => cv.toBlob(x => { save(x, fileName("png")); r(); }))),
    b("सिर्फ़ ऑडियो", "WAV, आवाज़ और म्यूज़िक साथ में।", async () => { $("panel").close(); AudioEngine.unlock(); if (await voices()){ if (!P.any) return say("इस वीडियो में कोई आवाज़ नहीं है।", true); save(await AudioEngine.wav(T, P), fileName("wav")); say("ऑडियो डाउनलोड हो गया।"); } }),
    b("सबटाइटल", "SRT, YouTube पर अलग से लगाने के लिए।", async () => { $("panel").close(); if (await voices()) save(new Blob(["\ufeff" + subtitles()], {type:"text/plain"}), fileName("srt")); }),
    b("कहानी का टेक्स्ट", "TXT फ़ाइल।", () => save(new Blob([Story.stringify(items)], {type:"text/plain"}), fileName("txt"))),
    b("टेक्स्ट कॉपी करो", "कहीं भी पेस्ट करने के लिए।", async () => { await navigator.clipboard.writeText(Story.stringify(items)).then(() => toast("कॉपी हो गया।"), () => toast("ब्राउज़र ने कॉपी नहीं करने दिया।")); }),
    el("h3", {textContent:"दूसरे कंप्यूटर पर ले जाओ"}),
    b("पूरी कहानी की फ़ाइल", "किरदार, रिकॉर्डिंग, फ़ोटो और सेटिंग के साथ।", exportStory),
    b("किरदारों की फ़ाइल", "पूरी लाइब्रेरी।", () => save(new Blob([JSON.stringify({app:"stickman", v:2, characters:CharacterEngine.list()})], {type:"application/json"}), "stickman-characters.json")),
    b("फ़ाइल खोलो", "ऊपर वाली फ़ाइलें या कोई TXT। फ़ाइल को पेज पर खींचकर भी छोड़ सकते हो।", async () => { const f = await choose(".json,.txt,text/plain,application/json"); if (f){ $("panel").close(); await importFile(f); } }),
  ]);
}
const KEYS = [["Space", "चलाओ या रोको"], ["← →", "एक सेकंड आगे पीछे"], ["Shift + ← →", "एक फ़्रेम आगे पीछे"], ["Home, End", "शुरू या आख़िर में जाओ"], ["F", "पूरी स्क्रीन"], ["Ctrl + Z, Ctrl + Y", "बदलाव हटाओ या वापस लाओ"], ["Ctrl + S", "कहानी की फ़ाइल सेव करो"], ["Enter", "नई लाइन, सामने वाले किरदार की"], ["Ctrl + Enter", "इसी लाइन से चलाओ"], ["Ctrl + D", "लाइन की नकल"], ["Alt + ↑ ↓", "लाइन ऊपर नीचे करो"], ["खाली लाइन में Backspace", "लाइन हटाओ"]];
function help(){ panel("मदद और शॉर्टकट", [el("table", {}, ...KEYS.map(([k, t]) => el("tr", {}, el("th", {textContent:k}), el("td", {textContent:t})))), el("p", {className:"hint", textContent:"लाइन के आगे तीन बिंदु वाले बटन में भाव, कैमरा, साउंड, असर और रिकॉर्डिंग है। जगह वाली लाइन के तीन बिंदु में मौसम, रोशनी और अपनी फ़ोटो है।"}), el("p", {className:"hint", textContent:"प्रियंवदा और प्रथम की आवाज़ का लाइसेंस कमाई वाले काम की इजाज़त नहीं देता। ऐसे वीडियो के लिए अपनी आवाज़ रिकॉर्ड करो। म्यूज़िक और साउंड इसी पेज पर बनते हैं।"})]); }
addEventListener("keydown", e => {
  if ($("panel").open || $("editor").open) return;
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && e.target.type !== "range" && e.target.type !== "checkbox", ctrl = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
  const line = e.target.closest && e.target.closest("#rows li"), i = line ? +line.dataset.i : active, go = f => { e.preventDefault(); f(); };
  const seek = t => { if (mode === "rec" || mode === "voice") return; halt(); now = Math.max(0, Math.min(T.total, t)); draw(); };
  if (ctrl && k === "z" && e.target.id !== "story") return go(e.shiftKey ? redo : undo);
  if (ctrl && k === "y" && e.target.id !== "story") return go(redo);
  if (ctrl && k === "s") return go(exportStory);
  if (ctrl && k === "enter" && i >= 0) return go(() => playFrom(i));
  if (ctrl && k === "d" && line) return go(() => duplicate(i));
  if (e.altKey && line && (k === "arrowup" || k === "arrowdown")) return go(() => move(i, k === "arrowup" ? -1 : 1));
  if (typing || ctrl || e.altKey) return;
  if (k === " " && e.target.tagName !== "BUTTON") go(play);
  else if (k === "arrowleft" || k === "arrowright") go(() => seek(now + (k === "arrowleft" ? -1 : 1) * (e.shiftKey ? 1 / 30 : 1)));
  else if (k === "home") go(() => seek(0)); else if (k === "end") go(() => seek(T.total));
  else if (k === "f") go(full); else if (k === "?") go(help);
});
const full = () => document.fullscreenElement ? document.exitFullscreen() : $("stage").requestFullscreen().catch(() => say("पूरी स्क्रीन नहीं खुली।", true));
addEventListener("dragover", e => { if (e.dataTransfer?.types.includes("Files")) e.preventDefault(); });
addEventListener("drop", e => { if (e.dataTransfer?.files.length){ e.preventDefault(); importFile(e.dataTransfer.files[0]); } });

/* ---------- बटन ---------- */
function view(v){
  const text = v === "text"; if (text !== $("textbox").hidden) return;
  $("textbox").hidden = !text; $("rowsbox").hidden = text;
  $("m-rows").setAttribute("aria-pressed", !text); $("m-text").setAttribute("aria-pressed", text);
  if (text) $("story").value = Story.stringify(items); else { rows(); draw(); }
}
$("m-rows").onclick = () => view("rows"); $("m-text").onclick = () => view("text");
$("story").oninput = e => {
  // टेक्स्ट में रिकॉर्डिंग और फ़ोटो नहीं दिखतीं, इसलिए वही लाइन मिलने पर उन्हें वापस जोड़ते हैं
  const old = items.slice(); items = Story.parse(e.target.value);
  for (const it of items){ const m = it.type === "line" ? old.find(o => o.rec && o.who === it.who && o.say === it.say) : it.type === "scene" ? old.find(o => o.bg && o.type === "scene" && o.scene === it.scene) : null; if (m){ if (m.rec) it.rec = m.rec; if (m.bg) it.bg = m.bg; } }
  active = openRow = -1; rows(); build();
};
$("addline").onclick = () => { const l = items.filter(x => x.type === "line" && x.who), last = l[l.length - 1], other = l.reverse().find(x => x.who !== last.who); addLine(other ? other.who : last ? last.who : "", items.length); };
$("addscene").onclick = () => { const at = active >= 0 && active < items.length ? active + 1 : items.length; items.splice(at, 0, {type:"scene", scene:"home"}); openRow = -1; change(at); };
$("autoact").onclick = autoActions; $("undo").onclick = undo; $("redo").onclick = redo;
$("title").oninput = e => { const s = stories.find(x => x.id === sid); s.name = e.target.value.trim() || "बिना नाम"; saveStories(); };
$("b-stories").onclick = storiesPanel; $("b-save").onclick = exportPanel; $("b-set").onclick = settings; $("b-help").onclick = help;
$("back").onclick = () => { halt(); now = Math.max(0, now - 1); draw(); }; $("ahead").onclick = () => { halt(); now = Math.min(T.total, now + 1); draw(); };
$("seek").oninput = e => { halt(); now = e.target.value / 1000 * T.total; draw(); };
$("play").onclick = play; $("make").onclick = make; $("full").onclick = full;
Assets.onready = () => mode === "idle" && T && draw();

if (!Array.isArray(stories) || !stories.length){
  const old = load("stickman-items", null), text = keep("stickman-story");
  stories = [{id:uid(), name:old || text ? "मेरी कहानी" : TEMPLATES[0][0], items:Array.isArray(old) ? old : Story.parse(text || TEMPLATES[0][1]), at:Date.now()}];
}
quick(); openStory(stories.find(s => s.id === keep("stickman-current")) || stories[0]);
addEventListener("resize", () => document.querySelectorAll(".say").forEach(grow));
if (document.fonts) Promise.all(["400 24px Kalam", "700 24px Kalam", '700 24px "Baloo 2"', "700 24px Mukta"].map(w => document.fonts.load(w, "राजू"))).then(() => mode === "idle" && draw()).catch(() => {});
