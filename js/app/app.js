"use strict";
/* कहानी की हालत, चलाना, वीडियो बनाना और फ़ाइलें। दिखने वाला हिस्सा ui.js में है। */
const cv = $("cv"), ctx = cv.getContext("2d");
const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const SHAPES = {wide:[1280, 720], tall:[720, 1280], square:[1000, 1000], post:[864, 1080]};
const DEF = {shape:"wide", quality:"1", fps:"30", part:"10", theme:"white", autocam:"auto", spin:"auto", bigwords:"auto", react:true, automark:true, captions:"bottom", capsize:"auto", font:"hand", karaoke:false, capbox:false, names:true,
  title:"", subtitle:"", outro:"", watermark:"", logo:"", bar:false, sound:true, narrator:"auto", speed:"auto", autofill:true, autoprops:true, autonature:true, autofix:true, aithings:true, toons:false, aiwords:true, music:"none", automusic:true, musicfile:"", musicvol:.3, duck:true, autosfx:true, steps:true, ambience:true, ambvol:.5, stereo:true, loudness:true, introvid:"", outrovid:"", sfxvol:.6, loop:false, dark:false, tl:false, bgstyle:"color", depth:true, blur:true, life:true, front:true, body:"cartoon", eyes:"big", hands:"fingers", brows:"thin", ink:"normal", shade:true, shadow:true, art:"real", cast:"auto", wash:true, autowear:true, skin:"yellow", aiauto:true, warmvoice:true, grade:"none", letterbox:false, vignette:0, grain:0, safezone:"none", particles:"none", frame:"none", overlay:"none", lowertext:"", lens:"none", lensamt:.65, namecard:"none", v:7};
const old = load("stickman-settings", {}), set = {...DEF, ...old};
if (Object.keys(old).length && !(old.v >= 7) && !old.art) set.art = "real"; // नया ढंग सबको एक बार दिखे; "साफ़ कार्टून" वापस चुन सकते हैं
if (typeof set.captions === "boolean") set.captions = set.captions ? "bottom" : "none";
if (old.automusic === undefined && old.music && old.music !== "none") set.automusic = false; // पहले से खुद चुना हुआ म्यूज़िक वैसा ही रहे
if (set.narrator !== "auto") set.narrator = CharacterEngine.voiceNow(set.narrator, .9); delete set.voiceq; delete set.kokoro; // लाइसेंस वाली पुरानी आवाज़ें हट गईं
if (!(old.v >= 6)){ if (set.narrator === "kokoro-hf_beta") set.narrator = "auto"; if (set.speed === "1") set.speed = "auto"; if (set.capsize === "1") set.capsize = "auto"; } // जो बदला नहीं था वो अब ऑटोमेटिक
if (!(old.v >= 5)){ set.autocam = "auto"; set.fps = "30"; } set.v = 7; // कैमरा और 30 फ़्रेम अब पहले से चुने रहते हैं

/* ---------- हालत ---------- */
// flat = वही कहानी, पर जो खुद नहीं चुना वो ऑटोमेटिक भरा हुआ; eff = सेटिंग, जिसमें "auto" की जगह असली मान
let flat = [], eff = {...set}, check = {left:[], fixed:0}; // check: बची गड़बड़ियाँ, और कितनी ऐप ने खुद ठीक कीं
const storyMusic = () => stories?.find(s => s.id === sid)?.music || "", nowFlat = () => { flat = Auto.fill(items, set, storyMusic() || (!set.automusic ? "own" : ""), {seed:storyNow()?.mix || 0, brain:storyNow()?.brain}); eff = Auto.settings(set, items); const auto = set.autofill !== false && set.autofix !== false; try { check = Checker.heal(flat, items, ...SHAPES[set.shape], {fix:auto}); flat = check.list; } catch (e){ console.warn(e); check = {left:[], fixed:0}; } Story.tie(flat); dressAll(); };
const dressAll = () => (RealCast.style.cast = set.cast) && Object.assign(Wardrobe.style, {build:set.body, eyes:set.eyes, hands:set.hands, brows:set.brows, stroke:set.ink, shade:set.shade});
let items, active = -1, T, P = null, now = 0, stopAt = null, mode = "idle"; // idle | voice | play | rec | ending
let run = null, rec = null, url = null, job = 0, mic = null;
let stories = load("stickman-stories", null), sid;
let past = [], future = [], lastJSON = "", lastPush = 0;

/* उच्चारण की डिक्शनरी: [लिखा हुआ, जैसे बोलना है]। लिखावट वही रहती है, सिर्फ़ आवाज़ बदलती है */
let says = load("stickman-says", []);
const spell = text => { let t = Story.nfc(text); for (const [a, b] of says) if (a && b) t = t.replace(new RegExp("(?<![\\p{L}\\p{M}])" + Story.nfc(a).replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![\\p{L}\\p{M}])", "giu"), b); return t; };
const voiceOf = b => {
  if (b.rec) return {rec:b.rec, ...(b.mask ? {mask:b.mask} : {})};
  const tone = Story.TONE[b.tone] || {}, age = b.who && Story.placeOf(b)?.age?.[b.who]; let c = b.who ? CharacterEngine.get(b.who) || CharacterEngine.resolve(b.who, Story.names(items).indexOf(b.who)) : {voice:eff.narrator, pitch:1}; if (age) c = CharacterEngine.dressed(c, "", age);
  return {voice:c.voice, pitch:+Math.max(.6, Math.min(1.6, c.pitch * (tone.pitch || 1))).toFixed(3), speed:+(+eff.speed * (b.rate || 1) * (tone.rate || 1) * (CharacterEngine.TRAIT[c.trait]?.rate || 1)).toFixed(3), text:spell(b.say.trim()), ...(b.take > 1 ? {take:b.take} : {})};
};
const speaks = b => b.type === "line" && !b.mute && !!(b.rec || /[\p{L}\p{N}]/u.test(b.say));
const spoken = () => flat.filter(speaks);
const faceOf = n => CharacterEngine.get(n) || CharacterEngine.resolve(n, Story.names(items).indexOf(n));
const clipOf = b => set.sound ? AudioEngine.clip(voiceOf(b)) : null;
const pending = () => set.sound ? spoken().filter(b => !clipOf(b)) : [];

function draw(){
  // रुके हुए पेज पर टाइटल पूरा दिखे, खाली नहीं
  GraphicsEngine.render(ctx, T, mode === "idle" && now === 0 && T.intro ? 1 : now, eff);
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
      if (b.card) continue; const d = el("button", {className:"clip", title:b.say || Story.label(Story.ACTIONS, b.action) || "", tabIndex:-1});
      d.dataset.i = b.index; d.style.setProperty("--c", color);
      d.style.left = b.t0 / T.total * 100 + "%"; d.style.width = Math.max(.3, b.dur / T.total * 100 - .25) + "%";
      if (b.clip && T.beats.length < 300){
        const e = b.clip.env, n = Math.min(90, e.length), off = Story.LEAD / b.dur * 100, w = b.clip.dur / b.dur * 100; let p = "";
        for (let i = 0; i < n; i++){ const h = Math.max(.6, e[Math.floor(i / n * e.length)] * 9); p += `M${(off + i / n * w).toFixed(2)} ${(10 - h).toFixed(1)}h${(w / n * .6).toFixed(2)}v${(h * 2).toFixed(1)}h-${(w / n * .6).toFixed(2)}z`; }
        d.insertAdjacentHTML("afterbegin", `<svg viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><path d="${p}"/></svg>`);
      }
      d.onclick = () => { if (mode === "rec") return; halt(); now = b.t0 + Math.min(.5, b.dur / 2); draw(); }; d.ondblclick = () => { tab("story"); selectRow(b.index); };
      // दायाँ सिरा खींचकर लाइन के बाद का रुकना घटाओ बढ़ाओ
      const pull = el("i", {className:"pull", title:"खींचकर समय बदलो"}); pull.onpointerdown = e => { if (mode !== "idle") return; e.preventDefault(); e.stopPropagation(); const x0 = e.clientX, w = lane.clientWidth, was = items[b.index].pause || 0, per = T.total / w, d0 = d.offsetWidth; let v = was;
        const mv = q => { v = Math.max(0, Math.min(5, was + (q.clientX - x0) * per)); d.style.width = d0 + (v - was) / per + "px"; say(`इस लाइन के बाद ${v.toFixed(1)} सेकंड रुकेगा`); }, up = () => { removeEventListener("pointermove", mv); removeEventListener("pointerup", up); say(""); v = Math.round(v * 10) / 10; if (v) items[b.index].pause = v; else delete items[b.index].pause; build(); }; addEventListener("pointermove", mv); addEventListener("pointerup", up); }; pull.onclick = e => e.stopPropagation(); d.append(pull);
      lane.append(d);
    }
    box.append(el("div", {className:"lane"}, el("b", {textContent:name, title:name}), lane));
  };
  const nar = T.beats.filter(b => !b.who);
  if (nar.length) add("कहानी", "#4b5560", nar);
  T.names.forEach((n, i) => add(n, CharacterEngine.textColor(T.cast[i].color), T.beats.filter(b => b.who === n)));
}
function say(text, bad){ $("status").textContent = text; $("status").classList.toggle("bad", !!bad); clearTimeout(say.t); if (text && matchMedia("(max-width:860px)").matches) say.t = setTimeout(() => { if (mode === "idle") $("status").textContent = ""; }, 6000); }
function remember(json){
  if (json === lastJSON) return;
  if (lastJSON){ const t = Date.now(), small = Math.abs(json.length - lastJSON.length) < 12; if (!(small && t - lastPush < 900)){ past.push(lastJSON); while (past.length > 200 || past.length * lastJSON.length > 2e7) past.shift(); } lastPush = t; future = []; }
  lastJSON = json;
}
function build(quiet){
  const [W, H] = SHAPES[set.shape], q = +set.quality;
  if (cv.width !== W * q || cv.height !== H * q){ cv.width = W * q; cv.height = H * q; }
  $("stage").classList.toggle("tall", H > W);
  nowFlat(); T = Story.timeline(flat, {W, H, cast:CharacterEngine.resolve, clipOf, speed:+eff.speed, intro:set.title ? 2.4 : 0, outro:set.outro ? 2.6 : 0});
  now = Math.min(now, T.total); SceneEngine.warm(flat, eff);
  const json = JSON.stringify(items); remember(json);
  const s = stories.find(x => x.id === sid); if (s && JSON.stringify(s.items) !== json){ s.items = copy(items); s.at = Date.now(); delete s.seed; saveStories(); }
  lanes(); warn(); ui(); stats();
  if (!quiet){ warmSoon(); Words.soon(); }
  if (!quiet && mode === "idle") say(T.total ? "" : "पहली लाइन लिखो या कोई किरदार चुनो।");
  draw();
}
function saveStories(){ if (!keep("stickman-stories", JSON.stringify(stories))) toast("ब्राउज़र ने सेव नहीं करने दिया। पेज बंद करने से पहले कहानी एक्सपोर्ट कर लो।"); keep("stickman-current", sid); }
function stats(){ const w = items.filter(b => b.type === "line").map(b => b.say).join(" ").split(/\s+/).filter(Boolean).length; $("stats").textContent = w ? `${T.beats.length} लाइनें, ${w} शब्द, ${T.names.length} किरदार, वीडियो ${set.sound && T.beats.some(b => b.say && !b.clip) ? "लगभग " : ""}${clock(T.total)}${check.fixed ? `, ${check.fixed} गड़बड़ियाँ ऐप ने खुद ठीक कीं` : ""}` : ""; }
function step(from, to){
  if (!from.length || mode === "rec" || mode === "voice") return;
  halt(); to.push(lastJSON); lastJSON = from.pop(); items = JSON.parse(lastJSON); active = -1; refresh();
}
const undo = () => step(past, future), redo = () => step(future, past);
function refresh(){ if (!$("textbox").hidden) $("story").value = Story.stringify(items); rows(); build(); }

/* ---------- अपनी आवाज़, फ़ोटो, फ़ाइलें ---------- */
async function attach(it, blob){ try { await AudioEngine.decode(blob); it.rec = await Assets.add(blob); await AudioEngine.make({rec:it.rec}, () => {}); change(); toast("इस लाइन पर अब आपकी आवाज़ चलेगी।"); } catch (e){ say(explain(e), true); } }
async function background(it, blob){ // फ़ोटो या छोटा वीडियो
  const film = /^video\//.test(blob.type); if (!film) try { (await createImageBitmap(blob)).close(); } catch { return say("ये फ़ोटो नहीं खुली। JPG या PNG चुनो।", true); }
  it.bg = await Assets.add(blob); if (film){ it.vid = 1; toast("इस सीन के पीछे वीडियो चलेगा। इससे वीडियो बनने का समय बढ़ेगा।"); } else delete it.vid; await Assets.ready(it.bg); change(); }
async function record(it){
  if (mic){ mic.r.stop(); return; }
  let s; try { s = await navigator.mediaDevices.getUserMedia({audio:true}); } catch { return say("माइक नहीं खुला। ब्राउज़र में माइक की इजाज़त दो।", true); }
  const parts = [], r = new MediaRecorder(s); mic = {it, r};
  r.ondataavailable = e => parts.push(e.data);
  r.onstop = () => { s.getTracks().forEach(t => t.stop()); mic = null; attach(it, new Blob(parts, {type:r.mimeType})).then(rows); };
  r.start(); rows(); say("रिकॉर्ड हो रहा है। बोलकर \"रिकॉर्डिंग रोको\" दबाओ।");
}

/* ---------- चलाना और वीडियो बनाना ---------- */
async function voices(only){
  const todo = pending().filter(b => !only || (only instanceof Set ? only.has(b) : b === only)), me = ++job; mode = "voice"; ui();
  try {
    if (todo.length){ await AudioEngine.restore(todo.map(voiceOf)); if (me !== job) return false; }
    if (todo.some(b => !AudioEngine.clip(voiceOf(b)))) await AudioEngine.fetchFiles(todo.map(voiceOf).filter(s => !AudioEngine.clip(s)), t => me === job && say(t));
    if (me !== job) return false;
    for (let i = 0; i < todo.length; i++){
      if (clipOf(todo[i])) continue; const ready = spoken().filter(clipOf).length; say(`आवाज़ बन रही है: ${i + 1} / ${todo.length}${ready ? `, ${ready} पहले से सेव हैं` : ""}`);
      await AudioEngine.make(voiceOf(todo[i]), t => me === job && say(t));
      if (me !== job) return false;
    }
    mode = "idle"; if (todo.length) build(true); mode = "voice";
    P = await AudioEngine.prepare(T, eff); if (me !== job) return false;
  } catch (e){ console.error(e); if (me === job){ mode = "idle"; build(true); say(explain(e), true); } return false; }
  mode = "idle"; ui(); say(""); return true;
}
function halt(){ stopAt = null; if (mode === "play"){ mode = "idle"; AudioEngine.stop(); ui(); } }
function silentClock(from){ let t = from, last = performance.now(); return {clock:() => { const n = performance.now(), spd = mode === "rec" ? 1 : (typeof StudioPro !== "undefined" && StudioPro.speed) || 1; t += Math.min(.1, (n - last) / 1000) * spd; last = n; return t; }, track:null, pause(){}, resume(){ last = performance.now(); }}; }
function begin(m, quiet){
  run = !quiet && P.any ? AudioEngine.start(T, P, now, m === "rec") : silentClock(now);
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
// चुना हुआ एक्शन या असर तुरंत दिखे: बिना आवाज़ के सिर्फ़ वही लाइन
function peek(i){
  halt(); if (mode !== "idle") return; const b = T.beats.find(x => x.index >= i); if (!b) return;
  if (tabNow !== "video" && !inline()){ now = b.t0 + Math.min(.7, b.dur * .5); return draw(); }
  now = b.t0; stopAt = b.t0 + b.dur - .02; begin("play", true);
}
async function playFrom(i, single){
  halt(); if (mode !== "idle") return; AudioEngine.unlock(); seeVideo();
  if (!await voices(single ? flat[i] : null)) return;
  const b = T.beats.find(x => x.index >= i); if (!b) return;
  now = b.t0; stopAt = single ? b.t0 + b.dur - .02 : null; begin("play");
}
const fileName = ext => (stories.find(x => x.id === sid)?.name || "stickman").replace(/[^\p{L}\p{M}\p{N} _-]/gu, "").trim().slice(0, 50) + "." + ext;
/* वीडियो बनाना: नया तरीका फ़्रेम सीधे बनाता है; जिस ब्राउज़र में वो न चले वहाँ पुराना रिकॉर्डिंग वाला चलता है */
let movie = null, lastMovie = null;
const clock = s => s >= 3600 ? `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}` : mmss(s);
const about = s => s < 90 ? "एक मिनट से कम" : s < 5400 ? `करीब ${Math.round(s / 60)} मिनट` : `करीब ${(s / 3600).toFixed(1)} घंटे`;
const share = s => s.parts.reduce((n, p) => n + p.frac * p.est, 0) / s.parts.reduce((n, p) => n + p.est, 0);
function moviePanel(s){
  if (movie.quiet) return;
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
  s.parts.forEach((p, i) => { const li = box.querySelector("ol").children[i]; li.className = p.state; li.lastChild.textContent = p.state === "draw" && p.segs ? `5 सेकंड वाले टुकड़े: ${p.segs[0]} / ${p.segs[1]}` : p.state === "done" ? `तैयार, ${mmss(p.made.dur)}` : p.state === "wait" ? `बाकी, लगभग ${mmss(p.est)}` : p.state === "voice" ? p.note || "आवाज़ बन रही है" : `वीडियो बन रहा है: ${Math.round((p.frac - .5) * 200)}%`; });
}
function cancelMovie(){ if (aiStop) return aiStop(); if (movie){ movie.ctl.abort(); AudioEngine.cancel(); say("रद्द हो रहा है…"); } }
// auto: AI वाले पॉपअप या लाइन से चला हो तो {rec: वीडियो का हिसाब, on(हालत)}; draft: छोटी क्वालिटी में जल्दी वाला
async function draftMovie(){
  if (mode !== "idle" && mode !== "play") return; halt(); if (!MovieEngine.supported()) return say("ड्राफ़्ट इस ब्राउज़र में नहीं बनता। Chrome या Edge में खोलो।", true); AudioEngine.unlock(); showVideo();
  for (const v of await Videos.all()) if (v.draft) await Videos.del(v); const was = [set.quality, set.fps]; set.quality = ".5"; set.fps = "15"; build(true); try { return await makeMovie(null, true); } finally { [set.quality, set.fps] = was; build(true); }
}
let aiStop = null; // वीडियो से पहले वाला AI का काम रोकने के लिए
async function makeMovie(auto, draft){
  const brainy = !auto && brainNeeded(), draws = Things.needed();
  if (!draft && mode === "idle" && (brainy || draws)){ // दोनों काम साथ साथ; AI देर करे या न चले तो वीडियो उसके बिना बनता है
    mode = "voice"; ui(); const what = draws ? "AI देख रहा है कि कहानी की कौन सी चीज़ का चित्र बनाना है…" : "AI कहानी पढ़कर एक्शन चुन रहा है…"; say(what); auto?.note?.(what); const c = new AbortController(), off = () => c.abort(), t = setTimeout(off, draws ? 100000 : 45000); aiStop = () => { mode = "idle"; c.abort(); ui(); say(""); };
    const [, got] = await Promise.allSettled([brainy ? think(c.signal) : 0, draws ? Things.fromStory(c.signal) : []]); clearTimeout(t); aiStop = null; if (got.reason) console.warn(got.reason); if (mode !== "voice") return null; mode = "idle"; refresh(); if (got.value?.length) toast(Things.said(got.value)); }
  const quiet = !!auto, v = draft ? Videos.make({story:sid, draft:true}) : auto ? auto.rec : await Videos.forStory(sid) || Videos.make({story:sid}); let steps = "", keys = [];
  if (mode !== "idle") return null;
  navigator.storage?.persist?.().catch(() => {}); Object.assign(v, {name:$("title").value + (draft ? " (ड्राफ़्ट)" : ""), items:copy(items), status:"making", frac:0, shape:set.shape}); Videos.live = v.id; await Videos.save(v);
  const [W, H] = SHAPES[set.shape], ctl = new AbortController(); let lock = null;
  movie = {ctl, t0:performance.now(), f0:0, quiet}; mode = "movie"; ui(); $("dl").hidden = true; say("तैयारी हो रही है…");
  try { lock = await navigator.wakeLock.request("screen"); } catch {}
  let r = null, err = null, first = true;
  try {
    r = await MovieEngine.run({items:copy(flat), set:{...eff, safezone:"none"}, W, H, minutes:+set.part, salt:JSON.stringify(says), voiceOf, speaks, signal:ctl.signal,
      looksOf:list => Story.names(list).map(faceOf),
      on(s){
        if (ctl.signal.aborted) return;
        if (first){ movie.f0 = share(s); first = false; keys = s.parts.map(p => p.key); v.keys = [...new Set([...(v.keys || []), ...keys])]; }
        const at = s.parts.map(p => p.state === "done" ? "x" : p.segs ? p.segs[0] : "").join(); if (at !== steps){ steps = at; v.frac = share(s); Videos.save(v); } // हर टुकड़े पर हिसाब सेव
        if (auto) auto.on(s, share(s));
        if (s.frame){ ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(s.frame, 0, 0, cv.width, cv.height); }
        const p = s.parts.find(p => p.state === "voice" || p.state === "draw");
        say(s.joining !== undefined ? s.film !== undefined ? `इंट्रो/आउट्रो जोड़ रहे हैं: ${Math.round(s.film * 100)}%` : "वीडियो तैयार हो रहा है…" : p && p.state === "voice" ? p.note || "आवाज़ बन रही है…" : `वीडियो बन रहा है: ${Math.floor(share(s) * 100)}%`);
        if (s.n > 1) moviePanel(s);
      }});
  } catch (e){ if (!ctl.signal.aborted){ console.error(e); err = e; } }
  try { lock && lock.release(); } catch {}
  if (r && r.blob){ const same = r.parts.every(p => !p.unsaved); Object.assign(v, {status:"done", frac:1, keys:r.keys, marks:r.marks, conf:r.conf, dur:r.dur, size:r.blob.size, kept:same, done:Date.now()}); } else v.status = "stopped";
  await Videos.save(v); if (r && r.blob) await Videos.sweep(); Videos.live = "";
  let pic = null; if (r && r.blob){ mode = "idle"; build(true); try { await Promise.all([CharacterEngine.photosReady(T.cast), ...items.map(b => Assets.ready(b.bg))]); pic = await new Promise(ok => GraphicsEngine.thumb(T, eff, v.name).toBlob(ok, "image/jpeg", .92)); await Assets.put("thumb:" + v.id, pic); } catch (e){ console.error(e); } }
  movie = null; mode = "idle"; build(true); if (r) r.pic = pic; if ($("p-title").textContent === "मूवी बन रही है") $("panel").close();
  if (ctl.signal.aborted) return say("रद्द कर दिया।");
  if (r && r.unsupported) return makeOld();
  if (err) return say(/[\u0900-\u097f]/.test(err.message) ? err.message : "वीडियो बीच में रुक गया। फिर से \"वीडियो बनाओ\" दबाओ, बने हुए हिस्से दोबारा नहीं बनेंगे।", true);
  if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(r.blob);
  const a = $("dl"); a.href = url; a.download = fileName("mp4"); a.hidden = false; a.click(); lastMovie = r.parts.length > 1 ? r : null;
  say("वीडियो तैयार है और डाउनलोड हो गया।"); if (!quiet){ if (lastMovie) movieDone(r); else showMade(v, url, r); } return r;
}
function movieDone(r){
  const cues = r.cues.map(([a, b, w, s], i) => `${i + 1}\n${stamp(a, ",")} --> ${stamp(b, ",")}\n${w ? w + ": " : ""}${s}\n`).join("\n"), size = r.blob.size > 1e9 ? (r.blob.size / 1e9).toFixed(1) + " GB" : Math.round(r.blob.size / 1e6) + " MB";
  const list = el("ol"); r.parts.forEach((p, i) => list.append(el("li", {className:"done"}, el("b", {textContent:`हिस्सा ${i + 1}`}), el("span", {textContent:mmss(p.made.dur)}), el("button", {textContent:"डाउनलोड", onclick:async e => { e.target.disabled = true; save(await MovieEngine.single(p, r.conf), fileName("mp4").replace(/\.mp4$/, ` ${i + 1}.mp4`)); e.target.disabled = false; }}))));
  panel("मूवी तैयार है", [el("div", {className:"movie"}, el("p", {className:"now", textContent:`${r.parts.length} हिस्से जुड़कर एक मूवी बनी: ${clock(r.dur)}, ${size}। डाउनलोड शुरू हो गया है।`}),
    el("div", {className:"chips"}, el("a", {className:"btn", href:url, download:fileName("mp4"), textContent:"मूवी फिर से डाउनलोड करो"}), el("button", {textContent:"सबटाइटल (SRT)", onclick:() => save(new Blob(["\ufeff" + cues], {type:"text/plain"}), fileName("srt"))}),
      el("button", {textContent:"मेरे वीडियो देखो", onclick:() => { $("panel").close(); tab("files"); }})),
    el("p", {className:"hint", textContent:"हिस्से ब्राउज़र में रखे हैं। कहानी में थोड़ा बदलाव करके फिर से बनाओगे, तो सिर्फ़ बदले हुए हिस्से बनेंगे।"}), list)]);
}
addEventListener("beforeunload", e => { if (mode === "movie") e.preventDefault(); });
function make(){
  if (mode === "movie" || aiStop) return cancelMovie();
  if (mode !== "idle" && mode !== "play") return makeOld();
  halt(); AudioEngine.unlock(); showVideo(); return MovieEngine.supported() ? makeMovie() : makeOld();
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

const usedAssets = (list, withSet) => [...new Set(list.flatMap(i => [i.rec, i.bg, /^own:/.test(i.sfx || "") ? i.sfx.slice(4) : null]).concat(withSet ? [set.logo, set.musicfile, set.introvid, set.outrovid] : []).filter(Boolean))];
async function exportStory(){
  const s = stories.find(x => x.id === sid), assets = {};
  for (const id of [...usedAssets(items, true), ...Story.names(items).map(n => CharacterEngine.get(n)?.puppet?.img).filter(Boolean)]){ const b = await Assets.read(id); if (b) assets[id] = await Assets.toURL(b); }
  save(new Blob([JSON.stringify({app:"stickman", v:2, name:s.name, items, settings:set, characters:Story.names(items).map(n => CharacterEngine.get(n)).filter(Boolean), assets})], {type:"application/json"}), fileName("json"));
}
async function importFile(f){
  if (!f) return;
  if (/^(image|video)\//.test(f.type)){ let s = items.slice(0, active + 1).reverse().find(x => x.type === "scene") || items.find(x => x.type === "scene"); if (!s){ s = {type:"scene", scene:"plain"}; items.unshift(s); } return background(s, f); }
  if (/^audio\//.test(f.type)){ const it = items[active]; return it && it.type === "line" ? attach(it, f) : say("पहले वो लाइन चुनो जिस पर ये ऑडियो लगाना है।", true); }
  const text = await f.text();
  let d = null; try { d = JSON.parse(text); } catch {}
  if (d === null){ const l = Story.parse(text); if (!l.length) return say("इस फ़ाइल में कहानी नहीं मिली।", true); const m = extras(text); newStory(m.title || f.name.replace(/\.[^.]+$/, ""), Auto.stage(l), m.music); return toast("कहानी खुल गई।"); }
  if (d.app === "stickman" && d.backup){ await Cloud.restore(d); return toast("बैकअप वापस आ गया। पुराना काम भी वैसा ही है।"); }
  if (d.app !== "stickman") return say("ये स्टिकमैन की फ़ाइल नहीं है।", true);
  for (const c of d.characters || []) if (c && typeof c.name === "string" && !CharacterEngine.get(c.name) && !CharacterEngine.nameError(c.name)) CharacterEngine.put({...c, id:undefined});
  for (const [id, u] of Object.entries(d.assets || {})) if (/^[a-z0-9]+$/.test(id) && /^data:/.test(u)) await Assets.add(Assets.fromURL(u), id);
  if (Array.isArray(d.items)){
    if (d.settings) for (const k in DEF) if (typeof d.settings[k] === typeof DEF[k]) set[k] = d.settings[k];
    if (d.settings && d.settings.automusic === undefined) set.automusic = !set.music || set.music === "none";
    if (set.narrator !== "auto") set.narrator = CharacterEngine.voiceNow(set.narrator, .9); keep("stickman-settings", JSON.stringify(set)); if (tabNow !== "story") tab(tabNow);
    newStory(String(d.name || "कहानी"), d.items.filter(i => i && ((i.type === "line" && typeof i.say === "string") || (i.type === "scene" && Story.label(Story.SCENES, i.scene)) || (i.type === "cast" && Array.isArray(i.names)))), set.music);
  }
  cards(); toast(d.items ? "कहानी खुल गई।" : "किरदार जुड़ गए।");
}
const stamp = (s, c) => `${String(Math.floor(s / 3600)).padStart(2, "0")}:${String(Math.floor(s / 60) % 60).padStart(2, "0")}:${String(Math.floor(s) % 60).padStart(2, "0")}${c}${String(Math.floor(s % 1 * 1000)).padStart(3, "0")}`;
const subtitles = () => T.beats.filter(b => b.say).map((b, i) => `${i + 1}\n${stamp(b.t0 + Story.LEAD, ",")} --> ${stamp(b.t0 + Story.LEAD + b.talk, ",")}\n${b.who ? b.who + ": " : ""}${b.say}\n`).join("\n");
