"use strict";
/* ऑडियो इंजन का मैनेजर: हर लाइन के टुकड़े पीछे से बनाना, कौन बना और कौन बाकी, सुनना, बदलना, हटाना, डाउनलोड। */

/* ---------- लाइनों की आवाज़: पीछे पीछे तैयार और सेव ---------- */
const warm = {t:0, on:false, sid:"", bad:0};
function warmSoon(){ clearTimeout(warm.t); if (set.warmvoice === false || !set.sound) return; const first = warm.sid !== sid; warm.t = setTimeout(warmNow, first ? 400 : 1800); }
async function warmNow(){
  if (warm.on || mode !== "idle" || document.hidden || !T) return warm.on || mode === "idle" ? undefined : warmSoon(); warm.on = true; warm.sid = sid; const story = sid; let n = 0, fresh = 0;
  try {
    const todo = () => pending(); await AudioEngine.restore(todo().map(voiceOf)); if (sid !== story) return; const left = todo(); n = left.length;
    if (T.beats.some(b => b.say && !b.clip && b.item && clipOf(b.item)) && mode === "idle") build(true);
    // मॉडल पहले से आया हो तभी; बहुत लंबी कहानी में पीछे से सब नहीं बनाते, वरना फ़ोन गर्म होगा
    if (!n || n > 60 || warm.bad > 2) return; const ok = {}; for (const v of new Set(left.filter(b => !b.rec).map(b => voiceOf(b).voice))) ok[v] = await AudioEngine.have(v);
    for (const b of left){ if (mode !== "idle" || sid !== story || document.hidden) break; const s = voiceOf(b); if (!s.rec && (!ok[s.voice] || hushed.has(AudioEngine.keyOf(s)))) continue; if (!flat.includes(b)) break; await AudioEngine.make(s, () => {}); fresh++; }
    if (fresh && mode === "idle" && sid === story) build(true);
  } catch (e){ console.warn(e); warm.bad++; } finally { warm.on = false; if (sid !== story) warmSoon(); }
}
// बहुत सारी फ़ाइलें एक ZIP में, बिना दबाए
function zip(files){
  const tab1 = zip.t ||= Uint32Array.from({length:256}, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n; }), parts = [], ends = []; let at = 0;
  for (const [name, a] of files){ let crc = -1; for (let i = 0; i < a.length; i++) crc = tab1[(crc ^ a[i]) & 255] ^ (crc >>> 8); crc = (crc ^ -1) >>> 0; const nm = new TextEncoder().encode(name), h = new DataView(new ArrayBuffer(30)), e = new DataView(new ArrayBuffer(46));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x800, true); h.setUint32(14, crc, true); h.setUint32(18, a.length, true); h.setUint32(22, a.length, true); h.setUint16(26, nm.length, true);
    e.setUint32(0, 0x02014b50, true); e.setUint16(4, 20, true); e.setUint16(6, 20, true); e.setUint16(8, 0x800, true); e.setUint32(16, crc, true); e.setUint32(20, a.length, true); e.setUint32(24, a.length, true); e.setUint16(28, nm.length, true); e.setUint32(42, at, true); parts.push(h, nm, a); ends.push(e, nm); at += 30 + nm.length + a.length; }
  const size = ends.reduce((n, x) => n + (x.byteLength ?? x.length), 0), z = new DataView(new ArrayBuffer(22)); z.setUint32(0, 0x06054b50, true); z.setUint16(8, files.length, true); z.setUint16(10, files.length, true); z.setUint32(12, size, true); z.setUint32(16, at, true); return new Blob([...parts, ...ends, z], {type:"application/zip"});
}
const num = i => String(i + 1).padStart(3, "0"), hushed = new Set(); // हटाई हुई आवाज़ पीछे से अपने आप वापस न बने
/* ---------- ऑडियो टैब: इसी वीडियो के सारे टुकड़े ---------- */
const clipsView = {show:"all", most:120, state:new Map(), t:0};
function clipsBox(){
  const list = el("ol", {className:"clips"}), big = el("b"), left = el("span"), bar = el("progress", {max:1, value:0}), note = el("p", {className:"hint"}), filter = el("div", {className:"seg"}), make1 = el("button", {className:"main"}), all = el("button", {textContent:"सब डाउनलोड (ZIP)"}), wipe = el("button", {textContent:"सब हटाओ"}), box = el("div", {className:"audio"}, el("p", {className:"which"}, "वीडियो: ", el("b", {textContent:$("title").value})), el("div", {className:"tally"}, big, left), bar, note, el("div", {className:"chips"}, make1, all, wipe), filter, list); bar.setAttribute("aria-label", "कितनी आवाज़ें तैयार");
  let sure = 0, again = false, on = false; const working = () => ["voice", "movie"].includes(mode);
  async function paint(){
    if (on){ again = true; return; } on = true;
    try {
      const l = spoken(), specs = l.map(voiceOf), ok = []; for (const s of specs) ok.push(await AudioEngine.saved(s)); if (!box.isConnected) return;
      const done = ok.filter(Boolean).length, busy = working(), now1 = specs.map(s => AudioEngine.busyWith(s)), top = list.scrollTop;
      big.textContent = `${done} / ${l.length} तैयार`; left.textContent = l.length - done ? `${l.length - done} बाकी` : l.length ? "सब हो गया" : ""; bar.value = l.length ? done / l.length : 0; bar.hidden = !l.length;
      note.textContent = !l.length ? "इस वीडियो में अभी कोई डायलॉग नहीं है। पहले कहानी लिखो।" : !set.sound ? "आवाज़ बंद है। ऊपर \"आवाज़ और म्यूज़िक\" में \"किरदार बोलें\" चालू करो।" : busy ? $("status").textContent || "आवाज़ बन रही है…" : "लाइन बदलोगे तो सिर्फ़ बदला हुआ वाक्य दोबारा बनेगा, बाकी यही चलेंगे।";
      make1.textContent = mode === "voice" ? "रोको" : `बाकी ${l.length - done} बनाओ`; make1.hidden = !(mode === "voice" || l.length - done && !busy && set.sound); all.hidden = wipe.hidden = !done; all.disabled = wipe.disabled = busy; if (!sure) wipe.textContent = "सब हटाओ";
      filter.replaceChildren(...[["all", `सब ${l.length}`], ["ok", `तैयार ${done}`], ["left", `बाकी ${l.length - done}`]].map(([v, t]) => { const b = el("button", {textContent:t, onclick:() => { clipsView.show = v; clipsView.most = 120; paint(); }}); b.setAttribute("aria-pressed", clipsView.show === v); return b; })); filter.hidden = !l.length;
      const rows1 = l.map((b, i) => ({b, i, s:specs[i], ok:ok[i], now:now1[i]})).filter(r => clipsView.show === "all" || (clipsView.show === "ok") === !!r.ok), part = rows1.slice(0, clipsView.most);
      list.replaceChildren(...part.map(r => rowOf(r, busy)), ...(rows1.length > part.length ? [el("li", {}, el("button", {textContent:`और ${rows1.length - part.length} दिखाओ`, onclick:() => { clipsView.most += 200; paint(); }}))] : [])); list.scrollTop = top;
    } finally { on = false; if (again){ again = false; paint(); } }
  }
  function rowOf({b, i, s, ok, now}, busy){
    const at = flat.indexOf(b), go = async e => { AudioEngine.unlock(); const x = e.currentTarget; x.disabled = true; try { hushed.delete(AudioEngine.keyOf(s)); const c = await AudioEngine.make(s, t => { note.textContent = t; }); if (c){ if (mode === "idle") build(true); AudioEngine.preview(c.buffer); } } catch (er){ note.textContent = explain(er); return; } finally { x.disabled = false; } paint(); };
    const play1 = el("button", {className:"ic", title:ok ? "सुनो" : "बनाओ और सुनो", disabled:busy && !ok, onclick:go}, icon("play")), ed = el("button", {className:"ic", title:"बदलो", disabled:busy, onclick:() => clipEdit(at, paint)}, icon("edit")), del = el("button", {className:"ic", title:"ये आवाज़ हटाओ", disabled:busy || !ok, onclick:() => dropClips([{b, s}], paint)}, icon("del")); for (const x of [play1, ed, del]) x.setAttribute("aria-label", `लाइन ${i + 1}: ${x.title}`);
    return el("li", {className:ok ? "ok" : now ? "now" : ""}, el("b", {textContent:num(i)}), avatar(b.who), el("span", {}, el("strong", {textContent:b.who || "कहानी"}), el("em", {textContent:b.say || "अपनी रिकॉर्डिंग"}), el("small", {textContent:now ? "अभी बन रही है…" : ok ? (s.rec ? "✓ अपनी आवाज़" : "✓ तैयार") + (clipOf(b) ? `, ${clipOf(b).dur.toFixed(1)} सेकंड` : "") : "बाकी"})), play1, ed, del);
  }
  make1.onclick = async () => { if (mode === "voice") return make(); hushed.clear(); await voices(); paint(); };
  wipe.onclick = () => { if (!sure){ sure = setTimeout(() => { sure = 0; wipe.textContent = "सब हटाओ"; }, 4000); wipe.textContent = "पक्का? फिर से दबाओ"; return; } clearTimeout(sure); sure = 0; dropClips(spoken().filter(b => !b.rec).map(b => ({b, s:voiceOf(b)})), paint); };
  all.onclick = async () => { all.disabled = true; try { const l = spoken(), files = []; await AudioEngine.restore(l.map(voiceOf)); for (const [i, b] of l.entries()){ const c = clipOf(b) || b.rec && await AudioEngine.make(voiceOf(b), () => {}); if (c) files.push([`${num(i)} ${(b.who || "कहानी").replace(/[^\p{L}\p{M}\p{N} -]/gu, "")}.wav`, new Uint8Array(await AudioEngine.waveOf(c).arrayBuffer())]); } save(zip(files), fileName("zip")); } finally { all.disabled = false; } };
  clipsView.paint = () => { if (box.isConnected) paint(); }; setTimeout(paint); return box;
}
// एक साथ बहुत सारे बनें तो हर बार नहीं, थोड़ी थोड़ी देर में ताज़ा हो
const clipsSoon = () => { if (tabNow !== "sound" || clipsView.t) return; clipsView.t = setTimeout(() => { clipsView.t = 0; clipsView.paint?.(); }, 250); }; AudioEngine.saved1 = clipsSoon;
async function dropClips(list, then){
  halt(); const l = spoken().map(voiceOf), gone = new Set(list.map(x => AudioEngine.keyOf(x.s))), stay = l.filter(o => !gone.has(AudioEngine.keyOf(o)));
  for (const {s} of list){ await AudioEngine.drop(s, stay); hushed.add(AudioEngine.keyOf(s)); } for (const o of stay) if (!await AudioEngine.saved(o)){ hushed.add(AudioEngine.keyOf(o)); AudioEngine.forget([o]); }
  build(true); then(); toast(list.length > 1 ? `${list.length} आवाज़ें हटा दीं। वीडियो बनाते समय फिर बन जाएँगी।` : "आवाज़ हटा दी। वीडियो बनाते समय या ▶ दबाने पर फिर बन जाएगी।");
}
function clipEdit(i, then){
  const it = items[i], who = it.who, say1 = el("textarea", {rows:3, value:it.say, spellcheck:false}), tone = el("select", {}, el("option", {value:"", textContent:"ऑटोमेटिक"}), ...Story.LINE.tone[1].map(([v, t]) => el("option", {value:v, textContent:t, selected:it.tone === v}))), rate = el("input", {type:"range", min:.6, max:1.6, step:.05, value:it.rate || 1}), out = el("output", {textContent:it.rate || 1}), note = el("p", {className:"hint"}), shutUp = () => $("panel").close(); rate.oninput = () => { out.textContent = rate.value; }; note.setAttribute("role", "status");
  const take = () => { it.say = say1.value.replace(/\s+/g, " ").trim(); put(it, "tone", tone.value); put(it, "rate", +rate.value === 1 ? "" : +rate.value); build(true); }, hear = async () => { AudioEngine.unlock(); const b = flat[i]; if (!speaks(b)){ note.textContent = "पहले कुछ लिखो।"; return; } note.textContent = "आवाज़ बन रही है…"; try { hushed.delete(AudioEngine.keyOf(voiceOf(b))); const c = await AudioEngine.make(voiceOf(b), t => { note.textContent = t; }); build(true); if (c) AudioEngine.preview(c.buffer); note.textContent = "सेव हो गई।"; } catch (e){ note.textContent = explain(e); } then(); };
  const rec1 = el("button", {onclick:async () => { if (mic){ rec1.lastChild.textContent = "अपनी आवाज़ में"; mic.r.addEventListener("stop", () => setTimeout(then, 600)); return record(it); } take(); await record(it); if (mic){ rec1.lastChild.textContent = "रिकॉर्डिंग रोको"; note.textContent = "बोलो, फिर \"रिकॉर्डिंग रोको\" दबाओ।"; } else note.textContent = "माइक की इजाज़त नहीं मिली।"; }}, icon("mic"), el("span", {textContent:"अपनी आवाज़ में"}));
  $("panel").addEventListener("close", () => { if (mic && mic.it === it) mic.r.stop(); }, {once:true});
  panel(`आवाज़ बदलो: ${who || "कहानी सुनाने वाला"}`, [el("label", {className:"f"}, "क्या बोले", say1), it.rec ? el("p", {className:"hint", textContent:"इस लाइन पर अभी आपकी रिकॉर्डिंग लगी है।"}) : "", el("label", {className:"f"}, "लहजा", tone), el("label", {className:"f"}, el("span", {}, "रफ़्तार: ", out), rate), note, el("div", {className:"chips"}, el("button", {className:"main", textContent:"सेव करो और सुनो", onclick:() => { take(); hear(); }}), it.rec ? el("button", {textContent:"रिकॉर्डिंग हटाओ", onclick:() => { delete it.rec; delete it.mask; build(true); shutUp(); then(); }}) : el("button", {title:"वही शब्द, बोलने का ढंग थोड़ा अलग", onclick:() => { take(); it.take = (it.take || 1) % 6 + 1; if (it.take === 1) delete it.take; build(true); hear(); }}, icon("dice"), "दूसरे ढंग से बोलो"), rec1, el("button", {textContent:"ऑडियो फ़ाइल लगाओ", onclick:async () => { const f = await choose("audio/*"); if (f){ take(); await attach(it, f); shutUp(); then(); } }}), who ? el("button", {textContent:`${who} की आवाज़ बदलो`, onclick:() => { shutUp(); CharacterPage.open(CharacterEngine.get(who)?.id, who); setTimeout(() => $("g-voice")?.scrollIntoView(), 200); }}) : null)]);
}

