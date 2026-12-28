"use strict";
/* पेज: तीनों इंजन को आपस में जोड़ता है। */
const $ = id => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const icon = d => { const s = document.createElement("span"); s.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`; return s.firstChild; };
const ICON = {edit:"M4 20l1-5L16 4l4 4L9 19z", del:"M6 6l12 12M18 6L6 18"};
const SAMPLE = `सीन: पार्क
राजू और मोहित बहुत दिनों बाद पार्क में मिले।
राजू: नमस्ते मोहित! [हाथ हिलाओ]
मोहित: अरे राजू, कैसे हो? [पास आओ]
राजू: बढ़िया! मेरी नौकरी लग गई। [कूदो]
मोहित: वाह, मज़ा आ गया! [ताली बजाओ]
राजू: चलो, इसी बात पर नाचते हैं। [नाचो]
मोहित: हा हा हा, तुम नहीं सुधरोगे! [हँसो]`;

const cv = $("cv"), ctx = cv.getContext("2d");
const keep = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { return null; } };
const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

let items, active = -1, T, now = 0, mode = "idle"; // idle | voice | play | rec
let run = null, rec = null, url = null, job = 0;
const HAS_AUDIO = AudioEngine.VOICES.length > 0;
const set = Object.assign({shape:"wide", speed:"1", narrator:"hi_IN-priyamvada-medium", sound:true, names:true, captions:true}, (() => { try { return JSON.parse(keep("stickman-settings")); } catch { return null; } })());

/* ---------- कहानी और चित्र ---------- */
const voiceOf = b => {
  const c = b.who ? CharacterEngine.resolve(b.who, Story.names(items).indexOf(b.who)) : {voice:set.narrator, pitch:1};
  return {voice:c.voice, pitch:c.pitch, speed:+set.speed, text:b.say.trim()};
};
const spoken = () => items.filter(b => b.type === "line" && /[\p{L}\p{N}]/u.test(b.say));
const clipOf = b => set.sound ? AudioEngine.clip(voiceOf(b)) : null;
const pending = () => set.sound ? spoken().filter(b => !clipOf(b)) : [];

function draw(){
  GraphicsEngine.render(ctx, T, now, set);
  $("seek").value = T.total ? now / T.total * 1000 : 0;
  $("time").textContent = `${mmss(now)} / ${mmss(T.total)}`;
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
      if (b.clip){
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
function build(quiet){
  const tall = set.shape === "tall", W = tall ? 720 : 1280, H = tall ? 1280 : 720;
  if (cv.width !== W){ cv.width = W; cv.height = H; }
  $("stage").classList.toggle("tall", tall);
  T = Story.timeline(items, {W, H, cast:CharacterEngine.resolve, clipOf, speed:+set.speed});
  now = Math.min(now, T.total);
  keep("stickman-items", JSON.stringify(items));
  lanes(); warn(); ui();
  if (!quiet && mode === "idle") say(T.total ? "" : "पहली लाइन लिखो या कोई किरदार चुनो।");
  draw();
}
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
  const busy = mode === "rec" || mode === "voice";
  document.body.classList.toggle("rec", busy);
  $("make").textContent = busy ? "रद्द करो" : "वीडियो बनाओ";
  $("make").disabled = !T.total;
  $("play").textContent = mode === "play" ? "रोको" : "चलाओ";
  $("play").disabled = busy || !T.total;
  for (const id of ["seek", "shape", "speed", "narrator", "sound", "names", "captions", "fresh"]) $(id).disabled = busy;
}

/* ---------- लाइनें ---------- */
const options = (list, value) => list.map(([v, t]) => el("option", {value:v, textContent:t, selected:v === value}));
const grow = t => { t.style.height = "auto"; t.style.height = t.scrollHeight + 2 + "px"; };
function change(focus){ rows(); build(); if (focus !== undefined){ active = focus; const t = $("rows").children[focus]?.querySelector(".say, select"); t && t.focus(); $("rows").children[focus]?.scrollIntoView({block:"nearest"}); } }
function removeAt(i){ const old = items.slice(); items.splice(i, 1); if (active >= i) active--; change(); toast("लाइन हटा दी।", () => { items = old; change(); }); }
function rows(){
  const box = $("rows"), top = box.scrollTop; box.textContent = "";
  const all = [...new Set([...CharacterEngine.list().map(c => c.name), ...Story.names(items)])];
  items.forEach((it, i) => {
    const li = el("li"); li.dataset.i = i;
    const grip = el("button", {className:"grip", title:"खींचकर ऊपर नीचे करो", tabIndex:-1});
    grip.setAttribute("aria-label", "लाइन खिसकाओ");
    grip.innerHTML = '<svg viewBox="0 0 10 18" aria-hidden="true"><circle cx="2" cy="3" r="1.6"/><circle cx="8" cy="3" r="1.6"/><circle cx="2" cy="9" r="1.6"/><circle cx="8" cy="9" r="1.6"/><circle cx="2" cy="15" r="1.6"/><circle cx="8" cy="15" r="1.6"/></svg>';
    grip.onpointerdown = e => drag(e, {row:i}, null);
    const del = el("button", {className:"del", onclick:() => removeAt(i)}, icon(ICON.del));
    del.setAttribute("aria-label", "ये लाइन हटाओ");
    li.append(grip);
    if (it.type === "scene"){
      li.className = "sc";
      const s = el("select", {onchange:() => { it.scene = s.value; delete it.unknown; build(); }}, ...options(Story.SCENES, it.scene));
      li.append(el("label", {}, "जगह", s), del);
    } else if (it.type === "cast"){
      li.className = "sc";
      const c = el("div", {className:"chips"}, el("b", {textContent:"बिना बोले खड़े:"}));
      it.names.forEach((n, k) => { const b = el("button", {textContent:n + " ✕", onclick:() => { it.names.splice(k, 1); if (!it.names.length) items.splice(i, 1); change(); }}); b.setAttribute("aria-label", n + " को हटाओ"); c.append(b); });
      li.append(c, del);
    } else {
      const face = el("canvas", {className:"face", width:88, height:104});
      const paint = () => { if (it.who) CharacterEngine.portrait(face, CharacterEngine.resolve(it.who, Story.names(items).indexOf(it.who)), {bust:true}); else { const c = face.getContext("2d"); c.clearRect(0, 0, 88, 104); c.strokeStyle = "#56616b"; c.lineWidth = 4; c.lineCap = "round"; for (const [y, w] of [[36, 48], [52, 48], [68, 30]]){ c.beginPath(); c.moveTo(20, y); c.lineTo(20 + w, y); c.stroke(); } } };
      paint();
      const who = el("select", {onchange:() => { it.who = who.value; act.hidden = !it.who; paint(); build(); }}, ...options([["", "कहानी सुनाने वाला"], ...all.map(n => [n, n])], it.who));
      who.setAttribute("aria-label", "कौन बोलेगा");
      const act = el("select", {onchange:() => { it.action = act.value; delete it.unknown; build(); }}, ...options([["", "कोई एक्शन नहीं"], ...Story.ACTIONS], it.action));
      act.setAttribute("aria-label", "एक्शन"); act.hidden = !it.who;
      const t = el("textarea", {className:"say", rows:1, value:it.say, placeholder:it.who ? "क्या बोलेगा?" : "कहानी की बात लिखो", spellcheck:false});
      t.setAttribute("aria-label", "डायलॉग");
      t.oninput = () => { it.say = t.value; grow(t); build(); };
      t.onfocus = () => { active = i; };
      t.onkeydown = e => {
        if (e.key === "Enter" && !e.isComposing){ e.preventDefault(); const prev = items.slice(0, i).reverse().find(x => x.type === "line" && x.who && x.who !== it.who); items.splice(i + 1, 0, {type:"line", who:it.who && prev ? prev.who : it.who, say:"", action:""}); change(i + 1); }
        if (e.key === "Backspace" && !t.value && items.length > 1){ e.preventDefault(); items.splice(i, 1); change(Math.max(0, i - 1)); }
      };
      t.onpaste = e => {
        const s = e.clipboardData.getData("text"); if (!/\n/.test(s.trim())) return;
        e.preventDefault(); const more = Story.parse(s); if (!more.length) return;
        items.splice(it.say.trim() ? i + 1 : i, it.say.trim() ? 0 : 1, ...more); change();
      };
      li.append(face, el("div", {className:"who"}, who, act), del, t);
    }
    box.append(li);
  });
  box.querySelectorAll(".say").forEach(grow);
  box.scrollTop = top;
}
function addLine(who, at = active >= 0 && active < items.length ? active + 1 : items.length){ items.splice(at, 0, {type:"line", who, say:"", action:""}); change(at); }

/* ---------- लाइब्रेरी ---------- */
function cards(){
  const box = $("cards"); box.textContent = "";
  for (const c of CharacterEngine.list()){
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
  const move = ev => {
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
    removeEventListener("pointermove", move); removeEventListener("pointerup", end); removeEventListener("pointercancel", end);
    if (!ghost) return;
    ghost.remove(); document.body.classList.remove("dragging");
    const s = spot; clear(); src.dragged = true; setTimeout(() => { src.dragged = false; }, 0);
    if (!s || ev.type === "pointercancel") return;
    if (what.who){
      if (s.give !== undefined){ items[s.give].who = what.who; change(); }
      else if (s.stage){
        if (Story.names(items).includes(what.who)) return toast(`${what.who} पहले से कहानी में है।`);
        const c = items.find(x => x.type === "cast"); if (c) c.names.push(what.who); else items.unshift({type:"cast", names:[what.who]});
        change();
      } else addLine(what.who, s.before);
    } else if (s.before !== undefined){ const [m] = items.splice(what.row, 1); items.splice(s.before > what.row ? s.before - 1 : s.before, 0, m); active = -1; change(); }
  };
  addEventListener("pointermove", move); addEventListener("pointerup", end); addEventListener("pointercancel", end);
}
function toast(text, undo){
  const t = $("toast"), b = t.querySelector("button"); t.querySelector("span").textContent = text;
  b.hidden = !undo; b.textContent = "वापस लाओ"; b.onclick = () => { t.hidden = true; undo(); };
  t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, 7000);
}

/* ---------- किरदार बनाना और बदलना ---------- */
const FIELDS = [["size", "कद"], ["body", "शरीर"], ["hair", "बाल"], ["hairColor", "बालों का रंग"], ["hat", "सिर पर"], ["glasses", "चश्मा"], ["beard", "दाढ़ी मूँछ"], ["outfit", "कपड़े"]];
let ed = null;
function edit(c, isNew){
  ed = {look:CharacterEngine.complete({...c, id:c.id || undefined}), isNew, old:c.name};
  $("ed-title").textContent = isNew ? "नया किरदार" : c.name;
  $("eddel").hidden = $("edcopy").hidden = !!isNew; $("eddel").textContent = "हटाओ"; $("ederr").textContent = "";
  fields(); $("editor").showModal(); requestAnimationFrame(edTick);
}
function fields(){
  const f = $("fields"), L = ed.look; f.textContent = "";
  const put = (label, input, cls = "") => f.append(el("label", {className:cls}, label, input));
  put("नाम", el("input", {type:"text", value:L.name || "", maxLength:20, oninput:e => { L.name = e.target.value; $("ederr").textContent = ""; }}), "full");
  for (const [k, t] of FIELDS) put(t, el("select", {onchange:e => { L[k] = e.target.value; }}, ...options(CharacterEngine.OPTIONS[k], L[k])));
  put("कपड़ों और नाम का रंग", el("input", {type:"color", value:L.color, oninput:e => { L.color = e.target.value; }}));
  if (HAS_AUDIO){
    put("आवाज़", el("select", {onchange:e => { L.voice = e.target.value; }}, ...options(AudioEngine.VOICES, L.voice)));
    put("आवाज़ भारी या पतली", el("input", {type:"range", min:.75, max:1.4, step:.01, value:L.pitch, oninput:e => { L.pitch = +e.target.value; }}));
    const b = el("button", {type:"button", textContent:"आवाज़ सुनो"});
    b.onclick = async () => {
      AudioEngine.unlock(); b.disabled = true;
      try { const c = await AudioEngine.make({voice:L.voice, pitch:L.pitch, speed:1, text:`नमस्ते, मेरा नाम ${L.name || "स्टिकमैन"} है।`}, t => { b.textContent = t; }); if (c && $("editor").open) AudioEngine.preview(c); }
      catch (e){ $("ederr").textContent = explain(e); }
      b.disabled = false; b.textContent = "आवाज़ सुनो";
    };
    f.append(b); b.style.alignSelf = "end";
  }
}
function edTick(ts){ if (!$("editor").open) return; const t = ts / 1000; CharacterEngine.portrait($("edcv"), ed.look, {t, wave:t % 5 < 2.2}); requestAnimationFrame(edTick); }
function saveChar(e){
  e && e.preventDefault();
  const L = ed.look; L.name = Story.nfc(L.name || "").trim();
  const err = CharacterEngine.nameError(L.name, L.id); if (err){ $("ederr").textContent = err; return; }
  if (!CharacterEngine.put(L)) toast("ब्राउज़र ने सेव नहीं करने दिया। पेज बंद करने पर ये किरदार हट जाएगा।");
  if (!ed.isNew && ed.old !== L.name) for (const it of items){ if (it.who === ed.old) it.who = L.name; if (it.names) it.names = it.names.map(n => n === ed.old ? L.name : n); }
  $("editor").close(); cards(); change();
}
$("edform").onsubmit = saveChar;
$("edcancel").onclick = () => $("editor").close();
$("edrand").onclick = () => { Object.assign(ed.look, CharacterEngine.random()); fields(); };
$("edcopy").onclick = () => edCopy();
function edCopy(){ const c = {...ed.look, id:null, name:""}; $("editor").close(); edit(c, true); $("fields").querySelector("input").focus(); }
$("eddel").onclick = () => { const name = ed.old, undo = CharacterEngine.remove(ed.look.id); $("editor").close(); cards(); change(); toast(`${name} को लाइब्रेरी से हटा दिया।`, () => { undo(); cards(); change(); }); };
$("newchar").onclick = () => { edit({name:"", ...CharacterEngine.random()}, true); $("fields").querySelector("input").focus(); };

/* ---------- चलाना और वीडियो बनाना ---------- */
const explain = e => /[\u0900-\u097f]/.test(e.message) ? e.message : "आवाज़ नहीं बन पाई। पेज फिर से खोलकर कोशिश करो, या आवाज़ बंद करके वीडियो बनाओ।";
async function voices(){
  const todo = pending(); if (!todo.length) return true;
  const me = ++job; mode = "voice"; ui();
  try {
    for (let i = 0; i < todo.length; i++){
      const head = `आवाज़ बन रही है: ${i + 1} / ${todo.length}`; say(head);
      await AudioEngine.make(voiceOf(todo[i]), t => me === job && say(t));
      if (me !== job) return false;
    }
  } catch (e){ console.error(e); if (me === job){ mode = "idle"; build(true); say(explain(e), true); } return false; }
  mode = "idle"; build(true); say(""); return true;
}
function halt(){ if (mode === "play"){ mode = "idle"; AudioEngine.stop(); ui(); } }
function silentClock(from){ let t = from, last = performance.now(); return {clock:() => { const n = performance.now(); t += Math.min(.1, (n - last) / 1000); last = n; return t; }, track:null, pause(){}, resume(){ last = performance.now(); }}; }
function begin(m){
  run = T.beats.some(b => b.clip) ? AudioEngine.start(T, now, m === "rec") : silentClock(now);
  mode = m; ui(); requestAnimationFrame(tick);
}
function tick(){
  if (mode !== "play" && mode !== "rec") return;
  now = Math.min(T.total, run.clock()); draw();
  if (now >= T.total){
    if (mode === "rec"){ mode = "ending"; setTimeout(() => rec.state !== "inactive" && rec.stop(), 200); }
    else { mode = "idle"; ui(); }
    return;
  }
  if (mode === "rec") say(`वीडियो बन रहा है: ${mmss(now)} / ${mmss(T.total)}। ये टैब खुला रखो।`);
  requestAnimationFrame(tick);
}
async function play(){
  if (mode === "play") return halt();
  if (set.sound) AudioEngine.unlock();
  if (!await voices()) return;
  if (now >= T.total - .05) now = 0;
  begin("play");
}
async function make(){
  if (mode === "voice"){ job++; mode = "idle"; build(true); say("रद्द कर दिया।"); return; }
  if (mode === "rec"){ rec.cancelled = true; mode = "ending"; rec.stop(); return; }
  if (mode === "ending") return;
  halt();
  const types = ["video/mp4;codecs=avc1.42E01F,mp4a.40.2", "video/mp4;codecs=avc1.4D0028,mp4a.40.2", "video/webm;codecs=vp9,opus", "video/webm"];
  const quiet = ["video/mp4;codecs=avc1.42E01F", "video/mp4", "video/webm;codecs=vp9", "video/webm"];
  if (set.sound) AudioEngine.unlock();
  if (!await voices()) return;
  const loud = T.beats.some(b => b.clip);
  const type = window.MediaRecorder && cv.captureStream && (loud ? types : quiet).find(x => MediaRecorder.isTypeSupported(x));
  if (!type) return say("इस ब्राउज़र में वीडियो नहीं बन सकता। Chrome या Edge में खोलो।", true);
  now = 0; draw(); $("dl").hidden = true;
  begin("rec");
  const stream = cv.captureStream(30), parts = []; if (run.track) stream.addTrack(run.track);
  const r = rec = new MediaRecorder(stream, {mimeType:type, videoBitsPerSecond:6e6, audioBitsPerSecond:128e3});
  r.ondataavailable = e => e.data.size && parts.push(e.data);
  r.onerror = () => { r.cancelled = true; };
  r.onstop = () => {
    stream.getTracks().forEach(x => x.stop()); AudioEngine.stop(); mode = "idle"; build(true);
    if (r.cancelled || !parts.length) return say("वीडियो नहीं बना। फिर से बनाने के लिए बटन दबाओ।");
    if (url) URL.revokeObjectURL(url);
    url = URL.createObjectURL(new Blob(parts, {type:type.split(";")[0]}));
    const a = $("dl"); a.href = url; a.download = "stickman." + (type.includes("mp4") ? "mp4" : "webm"); a.hidden = false; a.click();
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

/* ---------- बटन ---------- */
function view(v){
  const text = v === "text"; if (text !== $("textbox").hidden) return;
  $("textbox").hidden = !text; $("rowsbox").hidden = text;
  $("m-rows").setAttribute("aria-pressed", !text); $("m-text").setAttribute("aria-pressed", text);
  if (text) $("story").value = Story.stringify(items); else { rows(); draw(); }
}
$("m-rows").onclick = () => view("rows"); $("m-text").onclick = () => view("text");
$("story").oninput = e => { items = Story.parse(e.target.value); active = -1; rows(); build(); };
$("addline").onclick = () => { const l = items.filter(x => x.type === "line" && x.who), last = l[l.length - 1], other = l.reverse().find(x => x.who !== last.who); addLine(other ? other.who : last ? last.who : "", items.length); };
$("addscene").onclick = () => { const at = active >= 0 && active < items.length ? active + 1 : items.length; items.splice(at, 0, {type:"scene", scene:"home"}); change(at); };
$("fresh").onclick = () => { halt(); const old = items; items = []; active = -1; now = 0; if (!$("textbox").hidden) $("story").value = ""; change(); toast("नई कहानी शुरू।", () => { items = old; if (!$("textbox").hidden) $("story").value = Story.stringify(items); change(); }); };
$("narrator").append(...options(AudioEngine.VOICES, set.narrator));
for (const k of Object.keys(set)){
  const x = $(k), box = x.type === "checkbox"; box ? x.checked = set[k] : x.value = set[k];
  x.onchange = () => { halt(); set[k] = box ? x.checked : x.value; keep("stickman-settings", JSON.stringify(set)); build(); };
}
$("seek").oninput = e => { halt(); now = e.target.value / 1000 * T.total; draw(); };
$("play").onclick = play; $("make").onclick = make;
if (!HAS_AUDIO){ document.querySelectorAll(".audio").forEach(x => { x.hidden = true; }); set.sound = false; }

try { items = JSON.parse(keep("stickman-items")); if (!Array.isArray(items)) throw 0; } catch { items = Story.parse(keep("stickman-story") || SAMPLE); }
cards(); rows(); build();
addEventListener("resize", () => document.querySelectorAll(".say").forEach(grow));
if (document.fonts) Promise.all([400, 700].map(w => document.fonts.load(`${w} 24px Kalam`, "राजू"))).then(() => mode === "idle" && draw()).catch(() => {});
