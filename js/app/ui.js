"use strict";
/* पेज का दिखने वाला हिस्सा: बाईं पट्टी के आठ हिस्से, कहानी की लाइनें, और तस्वीरों से चुनने वाली खिड़की। */

/* ---------- पट्टी और पैनल ---------- */
const TABS = [["story", "कहानी"], ["cast", "किरदार"], ["video", "वीडियो"], ["sound", "ऑडियो"], ["look", "दिखावट"], ["tools", "टूल"], ["files", "फ़ाइलें"], ["ai", "सेटिंग"]];
let tabNow = "story", subBack = null;
const PAINT = {story(){ rows(); }, cast:cards, look:lookTab, sound:soundTab, video(){ draw(); }, files:filesTab, ai:aiTab, tools:toolsTab};
function tab(id){
  if (["rec", "voice", "ending", "movie"].includes(mode) && !["sound", "video"].includes(id)) return; // वीडियो बनते समय सिर्फ़ वीडियो और ऑडियो देख सकते हैं
  CharacterPage.leave();
  if (id !== "video") halt(); // वीडियो सिर्फ़ अपने हिस्से में दिखता है
  tabNow = id; closeSub(true); $("app").classList.toggle("video", id === "video"); $("app").classList.toggle("write", id === "story"); $("app").classList.toggle("hearing", id === "sound"); $("moretab").setAttribute("aria-pressed", REST.includes(id));
  for (const [k] of TABS) $("tab-" + k).hidden = k !== id;
  [...$("rail").children].forEach(b => { if (b.dataset.t) b.setAttribute("aria-pressed", b.dataset.t === id); });
  PAINT[id](); if (T) ui();
}
/* फ़ोन पर कहानी वाले पन्ने के ऊपर ही वीडियो दिखता है; नीचे पाँच टैब, बाकी "और" में */
const phone = matchMedia("(max-width:860px)"), inline = () => phone.matches && tabNow === "story", seeVideo = () => { if (!inline()) showVideo(); }, REST = ["tools", "files", "ai"];
phone.addEventListener("change", () => { if (T) tab(tabNow); });
const jobRow = (ic, name, hint, f, on) => { const b = el("button", {className:"job", onclick:f}, el("i", {className:"ji"}, icon(ic)), el("b", {textContent:name}), el("span", {textContent:hint})); if (on) b.setAttribute("aria-pressed", true); return b; };
const sheet = (title, rows) => panel(title, [el("div", {className:"jobs rows"}, ...rows)]), shut = f => () => { $("panel").close(); f(); };
const moreSheet = () => sheet("और", [["tools", "tools", "टूल", "स्टोरीबोर्ड, Shorts, YouTube"], ["files", "files", "फ़ाइलें", "मेरे वीडियो और कहानियाँ"], ["ai", "ai2", "सेटिंग", "Google लॉगिन, रंग और AI की key"]].map(([t, i, n, h]) => jobRow(i, n, h, shut(() => tab(t)), tabNow === t)).concat(appFull.can() ? jobRow("full", document.fullscreenElement ? "फ़ुल स्क्रीन से बाहर" : "फ़ुल स्क्रीन", "ब्राउज़र की पट्टियाँ हटाओ", shut(fullApp)) : []).concat(jobRow("help", "30 सेकंड का गाइड", "ऐप कैसे चलता है", shut(guide))));
const startSheet = () => sheet("नई कहानी कैसे बनाएँ", [jobRow("ai", "AI से पूरा वीडियो", "थीम लिखो, बाकी सब अपने आप", shut(autoPanel)), jobRow("story", "AI से सिर्फ़ कहानी", "पढ़कर बदलो, फिर वीडियो बनाओ", shut(promptPanel)), jobRow("paste", "कहानी पेस्ट करो", "लिखी हुई कहानी या WhatsApp की चैट", shut(() => view("text"))), jobRow("book", "तैयार कहानी", "दस कहानियाँ, खोलो और बदलो", shut(ready)), jobRow("mic", "ऑडियो से", "रिकॉर्डिंग डालो, किरदार उसी पर बोलें", shut(audioPanel)), jobRow("mic", "बोलकर लिखो", "आप बोलो, लाइनें बनती जाएँगी", shut(dictate)), jobRow("plus", "खाली कहानी", "शुरू से खुद लिखो", shut(() => { newStory("नई कहानी", []); tab("story"); }))]);
const showVideo = () => { if (tabNow !== "video") tab("video"); };
// पैनल के अंदर ही खुलने वाला पन्ना, ऊपर "वापस" के साथ
function sub(title, nodes, back){
  subBack = back || null; for (const [k] of TABS) $("tab-" + k).hidden = true;
  $("sub").replaceChildren(el("div", {className:"head"}, el("button", {className:"ic", title:"वापस", onclick:() => closeSub()}, icon("back")), el("h2", {textContent:title})), ...nodes); $("sub").firstChild.firstChild.setAttribute("aria-label", "वापस");
  $("sub").hidden = false; $("side").scrollTop = 0; $("sub").scrollTop = 0;
}
function closeSub(quiet){ if ($("sub").hidden) return; $("sub").hidden = true; $("sub").replaceChildren(); $("tab-" + tabNow).hidden = false; if (subBack && !quiet) subBack(); subBack = null; }
function panel(title, body){ $("p-title").textContent = title; $("p-body").replaceChildren(...body); if (!$("panel").open) $("panel").showModal(); }
$("p-close").onclick = () => { if (movie) movie.quiet = true; $("panel").close(); };
$("panel").addEventListener("cancel", () => { if (movie) movie.quiet = true; });

function ui(){
  const busy = ["rec", "voice", "ending", "movie"].includes(mode), playing = mode === "play";
  document.body.classList.toggle("busy", busy);
  $("side").inert = busy && tabNow !== "sound"; $("charpage").inert = busy; for (const b of $("rail").children) b.disabled = busy && !["sound", "video"].includes(b.dataset.t); if (ui.was !== mode){ ui.was = mode; if (tabNow === "sound") busy && soundTab.view === "set" ? soundTab() : clipsSoon(); }
  $("ai-make").lastChild.textContent = auto.busy ? `AI वीडियो: ${Math.floor(auto.frac * 100)}%` : "AI से वीडियो बनाओ"; $("aibar").hidden = !auto.busy; $("ai-make").disabled = busy && !auto.busy; $("make").hidden = auto.busy && mode !== "movie";
  $("make").textContent = busy ? "रद्द करो" : "वीडियो बनाओ"; $("ai-make").classList.toggle("wide", auto.busy); $("make").disabled = !T.total || mode === "ending";
  $("play").replaceChildren(icon(playing ? "pause" : "play")); $("play").setAttribute("aria-label", playing ? "रोको" : "चलाओ"); $("play").title = playing ? "रोको (Space)" : "चलाओ (Space)";
  $("play").disabled = $("seek").disabled = $("title").disabled = busy; if (!T.total) $("play").disabled = true;
  $("undo").disabled = busy || !past.length; $("redo").disabled = busy || !future.length;
  $("loop").setAttribute("aria-pressed", set.loop);
  $("tracks").hidden = !set.tl; $("tlbtn").setAttribute("aria-expanded", set.tl); $("tlbtn").textContent = set.tl ? "टाइमलाइन छुपाओ" : "टाइमलाइन दिखाओ";
  document.documentElement.classList.toggle("dark", set.dark); document.documentElement.dataset.skin = set.skin;
}
function warn(){
  markFlaws();
  const w = $("warn"), bad = [...new Set(items.filter(i => i.unknown).map(i => i.unknown))], extra = T.names.filter(n => !CharacterEngine.get(n));
  w.textContent = ""; w.hidden = !bad.length && !extra.length;
  // न समझे शब्द: एक बार बता दो कि इसका मतलब क्या है, आगे से ऐप खुद समझ लेगा
  if (bad.length) w.append(el("div", {textContent:"ये शब्द समझ नहीं आए। इनका मतलब चुन दो, आगे से ऐप याद रखेगा:"}), ...bad.map(word => {
    const scene = items.some(i => i.unknown === word && i.type === "scene"), set = (t, k, l) => { const g = el("optgroup", {label:t}); for (const [v, n] of l) g.append(el("option", {value:k + "|" + v, textContent:n})); return g; }, S = Story;
    const s = el("select", {onchange:() => { if (!s.value) return; const [k, v] = s.value.split("|"); teachWord(word, k, v); }}, el("option", {value:"", textContent:`${word} = ?`}), el("option", {value:"skip|", textContent:"इसे छोड़ दो"}), ...(scene ? [set("जगह", "scene", S.SCENES), set("समय", "light", S.PLACE.light[1]), set("मौसम", "weather", S.PLACE.weather[1])] : [set("एक्शन", "action", S.ACTIONS), set("भाव", "mood", S.LINE.mood[1]), set("लहजा", "tone", S.LINE.tone[1]), set("साउंड", "sfx", S.LINE.sfx[1])])); s.setAttribute("aria-label", word + " का मतलब"); return s; }));
  if (extra.length) w.append(el("div", {textContent:"ये नाम किरदारों में नहीं हैं, इनका रूप अपने आप चुना गया है:"}), ...extra.map(n => el("button", {textContent:`${n} को बनाओ`, onclick:() => CharacterPage.open(null, n)})));
}

function teachWord(word, k, v){
  let n = 0; if (k !== "skip") Story.teach(word, k, v);
  for (const it of items) if (it.unknown === word){ delete it.unknown; n++; if (k !== "skip" && (k !== "action" || !it.action)) it[k] = v; }
  refresh(); toast(k === "skip" ? "छोड़ दिया।" : `याद रख लिया। ${n} जगह ठीक कर दिया।`, undo);
}

/* ---------- छोटी तस्वीरें ---------- */
const faces = new Map();
function faceURL(look){
  const k = JSON.stringify(look); if (faces.has(k)) return faces.get(k);
  const c = el("canvas", {width:104, height:104}), u = (CharacterEngine.portrait(c, look, {bust:true}), c.toDataURL());
  if (faces.size > 200) faces.clear(); faces.set(k, u); return u;
}
const avatar = name => name ? el("img", {className:"av", src:faceURL(faceOf(name)), alt:""}) : el("span", {className:"av nar"}, icon("lines"));
// कहानी का एक छोटा सा टुकड़ा असली इंजन से बनाकर दिखाता है
function shot(cv, text, over = {}, at = null){
  const base = Auto.settings({...DEF, art:set.art, shape:"wide", autocam:"none", names:false, captions:"none", ...over}, []), [W, H] = SHAPES[base.shape], q = cv.width / W; base.quality = q; cv.height = Math.round(H * q);
  const tl = Story.timeline(typeof text === "string" ? Story.parse(text) : text, {W, H, cast:CharacterEngine.resolve, clipOf:null}), b = tl.beats[tl.beats.length - 1], c = cv.getContext("2d");
  let last = null; const paint = t => { last = t; GraphicsEngine.render(c, tl, b.t0 + (at !== null ? at : .15 + t % Math.max(.6, b.dur - .4)), base); };
  SceneEngine.ready(tl.beats.map(x => x.place), base, true).then(n => { if (n && last !== null) paint(last); }); // असली जैसा चित्र आते ही दोबारा
  return paint;
}
const tile = (label, pic, on, click) => { const b = el("button", {className:"tile", onclick:click}, pic, el("span", {textContent:label})); b.setAttribute("aria-pressed", !!on); return b; };

/* ---------- तस्वीरों से चुनो ---------- */
const AUTOS = {"कोई एक्शन नहीं":"कोई एक्शन नहीं", "अपने आप":"कुछ नहीं", "सामान्य":"सामान्य", "साफ़":"साफ़", "कुछ नहीं":"कुछ नहीं", "सीधे":"सीधे कट"}; // पहले वाला नाम: "कुछ नहीं" वाले डिब्बे का नाम
function picker(title, list, value, make, choose, i, none = "कुछ नहीं"){
  const grid = el("div", {className:"tiles"}), find = el("input", {type:"text", placeholder:"खोजो", oninput:() => { const q = Story.nfc(find.value).trim(); [...grid.children].forEach(b => { b.hidden = q && !Story.nfc(b.textContent).includes(q); }); }}); find.setAttribute("aria-label", "खोजो");
  const done = v => { choose(v); closeSub(); if (i !== undefined) peek(i); };
  if (none && AUTOS[none]){ grid.append(tile("ऑटोमेटिक", el("span", {className:"none auto"}, icon("ai")), !value, () => done("")), tile(AUTOS[none], el("span", {className:"none"}), value === "none", () => done("none"))); }
  else if (none) grid.append(tile(none, el("span", {className:"none"}), !value, () => done("")));
  for (const [v, t] of list) grid.append(tile(t, make(v, t), v === value, () => done(v)));
  sub(title, [...(list.length > 12 ? [find] : []), grid], () => rows());
}
const scenePic = p => { const c = small(220, 124); shot(c, [{type:"scene", ...p}, {type:"line", who:"", say:"क", action:""}], {}, .3)(0); return c; };
const small = (w, h) => el("canvas", {width:w, height:h});
const lookOf = it => it.who ? faceOf(it.who) : CharacterEngine.resolve("राजू");
const PICK = {
  action:(it, i) => picker("एक्शन चुनो", ACTION_ORDER, it.action, v => { const c = small(150, 170), l = lookOf(it); return Live(c, t => CharacterEngine.portrait(c, l, {t, act:v, mood:GraphicsEngine.MOOD[v], prop:GraphicsEngine.PROP[v], ride:GraphicsEngine.RIDE[v]})); }, v => { it.action = v; it.hand = 1; delete it.unknown; build(); }, i, "कोई एक्शन नहीं"),
  mood:(it, i) => picker("चेहरे का भाव", Story.LINE.mood[1], it.mood, v => { const c = small(140, 140), l = lookOf(it); return Live(c, t => CharacterEngine.portrait(c, l, {t, bust:true, mood:v})); }, v => { put(it, "mood", v); build(); }, i, "अपने आप"),
  tone:(it, i) => picker("कैसे बोला", Story.LINE.tone[1], it.tone, v => { const c = small(140, 140), l = lookOf(it); return Live(c, t => CharacterEngine.portrait(c, l, {t, bust:true, mood:Story.TONE[v].mood || (v === "shout" ? "angry" : null)})); }, v => { put(it, "tone", v); build(); }, i, "सामान्य"),
  cam:(it, i) => picker("कैमरा", Story.LINE.cam[1], it.cam, (v, t) => { const c = small(220, 124); return Live(c, shot(c, `राजू: क\nमोहित: आज का दिन अच्छा है [कैमरा: ${t}]`)); }, v => { put(it, "cam", v); build(); }, i, "अपने आप"),
  mark:(it, i) => picker("सिर के पास निशान", Story.LINE.mark[1], it.mark, (v, t) => { const c = small(200, 113); return Live(c, shot(c, `राजू: आज का दिन अच्छा है [निशान: ${t}] [कैमरा: चेहरे पर]`)); }, v => { put(it, "mark", v); build(); }, i, "अपने आप"),
  fx:(it, i) => picker("असर", Story.LINE.fx[1], it.fx, (v, t) => { const c = small(220, 124); return Live(c, shot(c, `राजू: क\nमोहित: आज का दिन अच्छा है [असर: ${t}]`)); }, v => { put(it, "fx", v); build(); }, i),
  sfx(it, i){
    const list = el("div", {className:"list"}), mk = (v, t) => { const b = el("button", {className:"pickrow", onclick:() => { put(it, "sfx", v); build(); closeSub(); }}, el("span", {textContent:t})); b.setAttribute("aria-pressed", (it.sfx || "") === v); return el("div", {}, v ? el("button", {className:"ic", title:"सुनो", onclick:async () => { AudioEngine.unlock(); AudioEngine.preview(await AudioEngine.sound(v)); }}, icon("play")) : el("span", {className:"ic"}), b); };
    list.append(mk("", "अपने आप"), ...Story.LINE.sfx[1].map(([v, t]) => mk(v, t))); sub("साउंड चुनो", [el("div", {className:"chips"}, el("button", {textContent:"अपनी साउंड फ़ाइल जोड़ो", onclick:() => addSound(v => { put(it, "sfx", v); build(); closeSub(); })})), list], () => rows());
  },
  who(it, i){
    const names = [...new Set([...Story.names(items), ...CharacterEngine.list().map(c => c.name)])];
    picker("कौन बोलेगा", names.map(n => [n, n]), it.who, v => el("img", {src:faceURL(faceOf(v)), alt:""}), v => { it.who = v; if (!v) it.action = ""; build(); }, undefined, "कहानी सुनाने वाला");
  },
  mount:(it, i) => picker("किस पर सवार", Story.LINE.mount[1].filter(x => x[0] !== "off" || T.beats.some(b => b.index === i && b.mount[it.who])), it.mount, v => { const c = small(150, 130); return v === "off" ? el("span", {className:"none"}) : Live(c, t => CharacterEngine.portrait(c, {...CharacterEngine.BASE, beast:v}, {t, act:"walk"})); }, v => { put(it, "mount", v); build(); }, i, "जैसा है"),
  look:(it, i) => picker("जगह का ढंग", Story.PLACE.look[1], it.look, v => scenePic({scene:it.scene, look:v}), v => { put(it, "look", v); build(); }, i, "सामान्य"),
  decor:(it, i) => picker("सजावट", Story.PLACE.decor[1], it.decor, v => { const c = small(220, 124); return Live(c, shot(c, [{type:"scene", scene:it.scene, decor:v}, {type:"line", who:"", say:"क", action:""}])); }, v => { put(it, "decor", v); build(); }, i),
  split:(it, i) => picker("दूसरी तरफ़ कौन सी जगह", Story.SCENES, it.split, v => scenePic({scene:v}), v => { put(it, "split", v); build(); }, i, "एक ही जगह"),
  music(it, i){ const l = el("div", {className:"list"}); for (const [v, t] of [["", "ऑटोमेटिक (सीन के मूड से)"], ...Story.PLACE.music[1]]){ const b = el("button", {className:"pickrow", onclick:() => { put(it, "music", v); build(); closeSub(); }}, el("span", {textContent:t})); b.setAttribute("aria-pressed", (it.music || "") === v); l.append(el("div", {}, v && v !== "none" ? el("button", {className:"ic", title:t + " सुनो", onclick:async () => { AudioEngine.unlock(); AudioEngine.preview(await AudioEngine.tune(v)); }}, icon("play")) : el("span", {className:"ic"}), b)); } sub("इस सीन का म्यूज़िक", [l], () => rows()); },
  scene:(it, i) => picker("जगह चुनो", Story.SCENES, it.bg ? "" : it.scene, v => { const c = small(220, 124); shot(c, [{type:"scene", scene:v}, {type:"line", who:"", say:"क", action:""}], {}, .3)(0); return c; }, v => { it.scene = v; delete it.unknown; delete it.bg; delete it.bg0; delete it.vid; build(); }, i, null),
  weather:(it, i) => picker("मौसम", Story.PLACE.weather[1], it.weather, v => { const c = small(220, 124); return Live(c, shot(c, [{type:"scene", scene:"park", weather:v}, {type:"line", who:"राजू", say:"आज मौसम अच्छा है", action:""}])); }, v => { put(it, "weather", v); build(); }, i, "साफ़"),
  light:(it, i) => picker("रोशनी", Story.PLACE.light[1], it.light, v => { const c = small(220, 124); shot(c, [{type:"scene", scene:"village", light:v}, {type:"line", who:"राजू", say:"क", action:""}], {}, .3)(0); return c; }, v => { put(it, "light", v); build(); }, i, "सामान्य"),
  trans:(it, i) => picker("सीन कैसे बदले", Story.PLACE.trans[1], it.trans, v => { const c = small(220, 124), two = [{type:"scene", scene:"home"}, {type:"line", who:"राजू", say:"क", action:""}, {type:"scene", scene:"park", trans:v}, {type:"line", who:"मोहित", say:"क", action:""}]; const tl = Story.timeline(two, {W:1280, H:720, cast:CharacterEngine.resolve, clipOf:null}); return Live(c, t => GraphicsEngine.render(c.getContext("2d"), tl, tl.beats[1].t0 - .8 + t % 1.6, {...DEF, autocam:"none", names:false, captions:"none", quality:220 / 1280})); }, v => { put(it, "trans", v); build(); }, undefined, "सीधे"),
};

/* ---------- कहानी की लाइनें ---------- */
const FITS = CSS.supports("field-sizing", "content"), grow = t => { if (FITS) return; t.style.height = "auto"; t.style.height = t.scrollHeight + 2 + "px"; };
let soon; const buildSoon = () => { if (items.length < 150) return build(); clearTimeout(soon); soon = setTimeout(build, 350); };
const put = (it, k, v) => { if (v === "" || v === undefined) delete it[k]; else it[k] = v; };
const ACTION_ORDER = (() => { const top = ["wave", "namaste", "walk", "near", "sit", "jump", "dance", "clap", "laugh", "cry", "angry", "think", "point", "surprise", "run"], a = Story.ACTIONS; return [...top.map(k => a.find(x => x[0] === k)), ...a.filter(x => !top.includes(x[0]))]; })();
function change(focus){ rows(); build(); if (focus !== undefined) selectRow(focus, true); }
function selectRow(i, focus){
  const was = active; active = i; if (tabNow !== "story") return;
  if (was !== i) rows();
  // वीडियो खोलो तो चुनी हुई लाइन पर मिले
  if (mode === "idle"){ const b = T.beats.find(x => x.index >= i); if (b && was !== i){ now = b.t0 + Math.min(.7, b.dur * .5); draw(); } }
  const li = $("rows").children[i]; if (!li) return; li.scrollIntoView({block:"nearest"}); if (focus){ const t = li.querySelector(".say"); t && t.focus(); }
}
function removeAt(i){ items.splice(i, 1); active = -1; change(); toast("हटा दिया।", undo); }
const move = (i, d) => { const j = i + d; if (j < 0 || j >= items.length) return; [items[i], items[j]] = [items[j], items[i]]; active = -1; change(j); };
const duplicate = i => { items.splice(i + 1, 0, copy(items[i])); active = -1; change(i + 1); };
const labelOf = (spec, it, k) => Story.label(spec[k][1], it[k]);
function bits(it){ // बंद लाइन पर दिखने वाली छोटी चिट्ठियाँ
  const S = Story.LINE, P = Story.PLACE, out = [];
  if (it.action) out.push(Story.label(Story.ACTIONS, it.action)); if (it.unknown) out.push("? " + it.unknown);
  for (const a of it.then || []) out.push("फिर " + Story.label(Story.ACTIONS, a)); for (const o of it.also || []) out.push(`${o.who} ${Story.label(Story.ACTIONS, o.action)}`);
  for (const k of ["mood", "tone", "cam", "mark", "fx", "sfx", "mount"]) if (it[k]) out.push(labelOf(S, it, k)); if (it.slow) out.push("धीमी चाल");
  if (it.big && it.big !== "none") out.push("पूरी स्क्रीन: " + it.big); if (it.become) out.push("बन जाए: " + it.become); if (it.sign) out.push("बोर्ड: " + it.sign);
  for (const k of ["weather", "light", "look", "decor", "trans", "season", "city", "sky", "hue", "art", "view", "till", "pet"]) if (it[k]) out.push(labelOf(P, it, k)); if (it.music) out.push("म्यूज़िक: " + labelOf(P, it, "music")); if (it.card) out.push(`कार्ड: ${it.card}`); if (it.crowd) out.push(`भीड़ ${it.crowd}`); if (it.memory) out.push("फ़्लैशबैक"); if (it.split) out.push("दूसरी तरफ़ " + Story.label(Story.SCENES, it.split)); if (it.props) out.push(Array.isArray(it.props) ? `सामान ${it.props.length}` : "सामान नहीं"); if (it.wear || it.age) out.push("अलग रूप");
  if (it.pause) out.push(`${it.pause} सेकंड रुको`); if (it.rate) out.push(`रफ़्तार ${it.rate}`); if (it.vol !== undefined) out.push(`वॉल्यूम ${it.vol}`); if (it.rec) out.push("अपनी आवाज़"); if (it.mute) out.push("बंद है"); if (it.bg) out.push("अपनी फ़ोटो");
  return out;
}
function tools(it, i){
  const S = Story.LINE, box = el("div", {className:"tools"}), P = Story.PLACE;
  // हर डिब्बे में अभी का असली मान; खुद चुना हो तो पीला, ऑटोमेटिक हो तो तारे के साथ
  const now1 = flat[i] || it, b = (k, name, val, none, plain) => { const own = it[k] !== undefined && it[k] !== "" , x = el("button", {className:"tool" + (own && k !== "scene" ? " set" : ""), onclick:() => PICK[k](it, i)}, el("small", {}, own || plain || set.autofill === false ? "" : icon("ai"), name), el("b", {textContent:val || none})); box.append(x); };
  if (it.type === "scene"){ b("scene", "जगह", it.mine || it.bg ? it.mine || "अपनी फ़ोटो" : Story.label(Story.SCENES, it.scene), "", true); b("light", "रोशनी", labelOf(P, now1, "light"), "दिन"); b("weather", "मौसम", labelOf(P, now1, "weather"), "साफ़"); b("look", "ढंग", labelOf(P, now1, "look"), "सामान्य"); b("decor", "सजावट", labelOf(P, now1, "decor"), "कुछ नहीं"); b("music", "म्यूज़िक", labelOf(P, now1, "music"), "वही"); b("trans", "बदलाव", labelOf(P, now1, "trans"), "सीधे"); b("split", "दूसरी तरफ़", it.split && Story.label(Story.SCENES, it.split), "नहीं", true); for (const [k, t, none] of moreScene) b(k, t, labelOf(P, now1, k), none, k === "art"); }
  else {
    if (it.who){ b("action", "एक्शन", Story.label(Story.ACTIONS, now1.action), "कोई नहीं"); b("mood", "भाव", labelOf(S, now1, "mood"), "सादा"); b("tone", "लहजा", labelOf(S, now1, "tone"), "सामान्य"); }
    b("cam", "कैमरा", labelOf(S, now1, "cam"), "बोलने वाले पर"); b("sfx", "साउंड", labelOf(S, now1, "sfx"), "एक्शन की"); b("fx", "असर", labelOf(S, now1, "fx"), "कुछ नहीं"); b("big", "पूरी स्क्रीन पर", now1.big === "none" ? "" : now1.big, "कुछ नहीं"); if (it.who){ b("mark", "निशान", labelOf(S, now1, "mark"), "एक्शन का"); b("mount", "सवारी", labelOf(S, now1, "mount"), "नहीं", true); b("become", "रूप बदलना", it.become, "नहीं", true); }
  }
  const more = el("details", {className:"more"}, el("summary", {textContent:"और"})), acts = el("div", {className:"chips"}), a = (t, f, cls = "") => { const x = el("button", {textContent:t, className:cls, onclick:() => { if (phone.matches && $("panel").open) $("panel").close(); f(); }}); acts.append(x); };
  if (more) more.open = tools.open; more.ontoggle = () => { tools.open = more.open; };
  if (it.type === "line"){
    for (const [k, t] of [["pause", "बाद में रुको (सेकंड)"], ["rate", "बोलने की रफ़्तार"], ["vol", "वॉल्यूम"]]){ const d = S[k], def = k === "pause" ? 0 : 1, out = el("output", {textContent:it[k] ?? def}), r = el("input", {type:"range", min:d[2], max:d[3], step:k === "pause" ? .25 : .05, value:it[k] ?? def, oninput:() => { out.textContent = r.value; put(it, k, +r.value === def ? "" : +r.value); buildSoon(); }}); more.append(el("label", {className:"f"}, el("span", {}, t + ": ", out), r)); }
    a(mic && mic.it === it ? "रिकॉर्डिंग रोको" : "अपनी आवाज़ रिकॉर्ड करो", () => record(it), mic && mic.it === it ? "live" : "");
    a("ऑडियो फ़ाइल लगाओ", async () => { const f = await choose("audio/*"); if (f) attach(it, f); }); if (it.rec) a("रिकॉर्डिंग हटाओ", () => { delete it.rec; change(); });
    if (it.rec){ const s = el("select", {onchange:async () => { put(it, "mask", s.value); build(); if (s.value) try { await AudioEngine.make(voiceOf(it), () => {}); build(); } catch (e){ say(explain(e), true); } }}, ...[["", "असली"], ["deep", "भारी"], ["other", "थोड़ी भारी"], ["thin", "पतली"], ["kid", "बच्चे जैसी"]].map(([v, t]) => el("option", {value:v, textContent:t, selected:(it.mask || "") === v}))); more.append(el("label", {className:"f"}, "रिकॉर्डिंग की आवाज़ बदलो (पहचान कम होती है, पूरी तरह छुपती नहीं)", s)); }
    if (it.who){ a("एक के बाद एक एक्शन", () => thenPanel(it, i)); a("बाकी किरदार साथ में क्या करें", () => alsoPanel(it, i)); a(it.slow ? "सामान्य चाल" : "धीमी चाल में", () => { put(it, "slow", it.slow ? "" : "1"); change(); }); }
    a("यहाँ से चलाओ", () => playFrom(i)); a(it.mute ? "लाइन चालू करो" : "लाइन बंद करो", () => { put(it, "mute", it.mute ? "" : "1"); change(); });
    if (mic && mic.it === it) more.open = true;
  } else {
    const card = el("input", {type:"text", value:it.card || "", maxLength:60, placeholder:"जैसे: 5 साल बाद", oninput:() => { put(it, "card", card.value.trim()); buildSoon(); }}), num = el("output", {textContent:now1.crowd || 0}), many = el("input", {type:"range", min:0, max:20, step:1, value:now1.crowd || 0, oninput:() => { num.textContent = many.value; it.crowd = +many.value; buildSoon(); }});
    const sign = el("input", {type:"text", value:it.sign || "", maxLength:24, placeholder:"जैसे: राजू किराना स्टोर", oninput:() => { put(it, "sign", sign.value.replace(/[\[\]]/g, "").trim()); buildSoon(); }});
    more.append(el("label", {className:"f"}, "सीन से पहले काला कार्ड", card), el("label", {className:"f"}, "जगह के बोर्ड पर क्या लिखा हो", sign), el("label", {className:"f"}, el("span", {}, "पीछे भीड़: ", num), many));
    a("सीन सजाओ", () => decorate(i), "main"); a("इस जगह को नाम से सेव करो", () => savePlace(it)); a("कपड़े और उम्र", () => wearPanel(i)); a(it.memory ? "फ़्लैशबैक हटाओ" : "फ़्लैशबैक बनाओ", () => { put(it, "memory", it.memory ? "" : "1"); change(); }); a("AI से बदलो", () => rewrite(i));
    a("अपनी फ़ोटो या वीडियो लगाओ", async () => { const f = await choose("image/*,video/*"); if (f){ delete it.bg0; background(it, f); } }); a("AI की तस्वीर", () => aiPicture(it));
    if (it.bg){ a("फ़ोटो हटाओ", () => { delete it.bg; delete it.bg0; delete it.vid; delete it.zoom; change(); }); if (!it.vid){ a("कार्टून जैसी", () => restyle(it, "cartoon")); a("स्केच जैसी", () => restyle(it, "sketch")); if (it.bg0) a("असली फ़ोटो", () => restyle(it, "none")); } a(it.zoom ? "ज़ूम बंद करो" : "धीमा ज़ूम", () => { put(it, "zoom", it.zoom ? "" : 1); change(); }); }
    a("इस सीन में किरदार खड़ा करो", () => stand(i)); }
  a("ऊपर ले जाओ", () => move(i, -1)); a("नीचे ले जाओ", () => move(i, 1)); a("नकल बनाओ", () => duplicate(i));
  more.append(acts); const own = Object.keys(it).filter(k => ["action", "mood", "tone", "mark", "cam", "sfx", "fx", "light", "weather", "look", "decor", "music", "trans", "season", "city", "sky", "hue", "till", "pet"].includes(k) && it[k]); if (own.length) a("सब ऑटोमेटिक करो", () => { for (const k of own) k === "action" ? it.action = "" : delete it[k]; change(); });
  if (phone.matches){ box.append(el("button", {className:"tool", onclick:() => { more.open = true; panel(it.type === "scene" ? "सीन के बाकी विकल्प" : "लाइन के बाकी विकल्प", [more]); more.querySelector("summary").hidden = true; }}, el("small", {textContent:"बाकी"}), el("b", {textContent:"और विकल्प"}))); return el("div", {className:"open"}, box); }
  return el("div", {className:"open"}, box, more);
}
function stand(i){ // बिना बोले खड़ा किरदार
  picker("कौन खड़ा रहेगा", CharacterEngine.list().map(c => [c.name, c.name]), "", v => el("img", {src:faceURL(faceOf(v)), alt:""}), v => { const c = items[i + 1]; if (c && c.type === "cast"){ if (!c.names.includes(v)) c.names.push(v); } else items.splice(i + 1, 0, {type:"cast", names:[v]}); active = -1; change(); }, undefined, null);
}
function row(it, i, nth){
  const li = el("li", {className:it.type + (i === active ? " on" : "") + (it.mute ? " muted" : "")}); li.dataset.i = i;
  const grip = el("button", {className:"grip", title:"खींचकर ऊपर नीचे करो", tabIndex:-1}); grip.setAttribute("aria-label", "खिसकाओ"); grip.innerHTML = '<svg viewBox="0 0 10 18" aria-hidden="true"><circle cx="2" cy="3" r="1.6"/><circle cx="8" cy="3" r="1.6"/><circle cx="2" cy="9" r="1.6"/><circle cx="8" cy="9" r="1.6"/><circle cx="2" cy="15" r="1.6"/><circle cx="8" cy="15" r="1.6"/></svg>';
  grip.onpointerdown = e => drag(e, {row:i}, null);
  const del = el("button", {className:"ic del", title:"हटाओ", onclick:e => { e.stopPropagation(); removeAt(i); }}, icon("del")); del.setAttribute("aria-label", "हटाओ");
  const chips = () => { const b = i === active ? [] : bits(it); return el("div", {className:"bits"}, ...b.map(t => el("span", {textContent:t}))); };
  if (it.type === "scene"){
    const pic = el("canvas", {width:320, height:180, className:"pic"}); shot(pic, [{...(flat[i]?.type === "scene" ? flat[i] : it), card:undefined, trans:undefined}, {type:"line", who:"", say:"क", action:""}], {}, .3)(0);
    li.append(grip, pic, el("button", {className:"name", onclick:() => selectRow(i)}, `सीन ${nth}: ${it.mine || (it.bg ? "अपनी फ़ोटो" : Story.label(Story.SCENES, it.scene))}`), del, chips()); if (i === active) li.append(tools(it, i));
  } else if (it.type === "cast"){
    const c = el("div", {className:"chips who"}, el("span", {textContent:"बिना बोले खड़े:"})); it.names.forEach((n, k) => { const b = el("button", {onclick:() => { it.names.splice(k, 1); if (!it.names.length) items.splice(i, 1); active = -1; change(); }}, avatar(n), n, icon("del")); b.setAttribute("aria-label", n + " को हटाओ"); c.append(b); }); li.append(grip, c, del);
  } else {
    const face = el("button", {className:"face", title:"बोलने वाला बदलो", onclick:() => { active = i; PICK.who(it, i); }}, avatar(it.who)); face.setAttribute("aria-label", "बोलने वाला बदलो");
    const t = el("textarea", {className:"say", rows:1, value:it.say, placeholder:it.who ? "क्या बोलेगा?" : "कहानी की बात लिखो", spellcheck:false}); t.setAttribute("aria-label", "डायलॉग");
    t.oninput = () => { it.say = t.value; grow(t); buildSoon(); };
    t.onfocus = () => { if (active !== i){ const p = t.selectionStart; selectRow(i, true); const n = $("rows").children[i]?.querySelector(".say"); n && n.setSelectionRange(p, p); } };
    t.onkeydown = e => {
      if (e.key === "Enter" && !e.isComposing && !e.ctrlKey){ e.preventDefault(); const prev = items.slice(0, i).reverse().find(x => x.type === "line" && x.who && x.who !== it.who); items.splice(i + 1, 0, {type:"line", who:it.who && prev ? prev.who : it.who, say:"", action:""}); active = -1; change(i + 1); }
      if (e.key === "Backspace" && !t.value && items.length > 1){ e.preventDefault(); items.splice(i, 1); active = -1; change(Math.max(0, i - 1)); }
    };
    t.onpaste = e => { const s = e.clipboardData.getData("text"); if (!/\n/.test(s.trim())) return; e.preventDefault(); const more = Story.parse(s); if (!more.length) return; items.splice(it.say.trim() ? i + 1 : i, it.say.trim() ? 0 : 1, ...more); active = -1; change(); };
    li.append(grip, face, el("button", {className:"name", onclick:() => selectRow(i)}, it.who || "कहानी सुनाने वाला"), del, t, chips()); if (it.who) li.style.setProperty("--c", CharacterEngine.textColor(faceOf(it.who).color)); if (i === active) li.append(tools(it, i));
  }
  li.append(...flaws(i)); if (phone.matches && it.type !== "cast") swipe(li, i);
  return li;
}
// गड़बड़ी वाली लाइन पर लाल निशान: सिर्फ़ वही, जो हाथ से चुनी चीज़ की वजह से है (बाकी ऐप खुद ठीक कर चुका)
const flawSig = () => check.left.map(x => x.index + x.text).join("|");
function flaws(i){ const l = check.left.filter(x => x.index === i); if (!l.length) return []; const b = el("button", {textContent:"ठीक करो", onclick:e => { e.stopPropagation(); fixFlaw(i); }}); return [el("div", {className:"flaw"}, el("span", {textContent:[...new Set(l.map(x => x.text))].join("। ")}), b)]; }
function fixFlaw(i){ lastPush = 0; const n = Checker.repair(flat, items, ...SHAPES[set.shape], i); refresh(); toast(n ? "ठीक कर दिया।" : "ये अपने आप ठीक नहीं हुआ। किरदार या चीज़ की जगह हाथ से बदलो।", n ? undo : null); }
function markFlaws(){ const s = flawSig(); if (s === markFlaws.sig || tabNow !== "story") return; markFlaws.sig = s; [...$("rows").children].forEach((li, i) => { li.querySelector(":scope > .flaw")?.remove(); if (items[i]) li.append(...flaws(i)); }); }
function rows(){
  if (tabNow !== "story") return; $("tab-story").classList.toggle("blank", !items.some(x => x.type === "line")); modeBar(); const box = $("rows"), top = box.scrollTop, act = document.activeElement, was = act && act.classList.contains("say") ? +act.closest("li").dataset.i : -1, at = was >= 0 ? act.selectionStart : 0; let n = 0;
  box.replaceChildren(...items.map((it, i) => row(it, i, it.type === "scene" ? ++n : 0)));
  if (!items.length) box.append(el("li", {className:"empty"}, el("p", {textContent:"कहानी खाली है। ऊपर से किसी किरदार को दबाओ, या AI से लिखवाओ।"})));
  box.querySelectorAll(".say").forEach(grow); box.scrollTop = top; if (was >= 0 && was === active){ const t = box.children[was]?.querySelector(".say"); if (t){ t.focus({preventScroll:true}); t.setSelectionRange(at, at); } }
  tray();
}
function tray(){
  const used = Story.names(items), list = [...used, ...CharacterEngine.list().map(c => c.name).filter(n => !used.includes(n))].slice(0, 40), sig = list.map(n => JSON.stringify(faceOf(n))).join() + used.length; if (tray.sig === sig) return; tray.sig = sig;
  const extra = (ic, t, f) => el("li", {className:"only"}, el("button", {className:"mini", onclick:f}, el("span", {className:"av nar"}, icon(ic)), el("span", {textContent:t})));
  $("tray").replaceChildren(extra("look", "नया सीन", () => $("addscene").click()), extra("lines", "कहानी", () => addLine("")), ...list.map(n => { const pic = avatar(n), b = el("button", {className:"mini" + (used.includes(n) ? " used" : ""), title:`${n} की नई लाइन`}, pic, el("span", {textContent:n})); b.onpointerdown = e => { if (e.pointerType !== "touch") drag(e, {who:n}, pic); }; b.onclick = () => { if (b.dragged){ b.dragged = false; return; } addLine(n); }; pic.draggable = false; return el("li", {}, b); }),
    el("li", {}, el("button", {className:"mini", onclick:() => CharacterPage.open()}, el("span", {className:"av nar"}, icon("plus")), el("span", {textContent:"नया"}))));
}
function addLine(who, at = active >= 0 && active < items.length ? active + 1 : items.length){ view("rows"); items.splice(at, 0, {type:"line", who, say:"", action:""}); active = -1; change(at); }
const GUESS = [["namaste", /नमस्ते|प्रणाम|राम राम/], ["laugh", /हा\s*हा|ही\s*ही|मज़ाक/], ["clap", /वाह|शाबाश|बधाई|मुबारक/], ["cry", /रोना|दुख|मर गया|माफ़ कर/], ["surprise", /अरे|हे भगवान|क्या\s*[!?]|बाप रे/], ["scared", /बचाओ|डर|भूत/], ["angry", /चुप|गुस्सा|निकल जा|बदतमीज़/], ["thumbs", /बहुत बढ़िया|बहुत अच्छ/], ["shout", /[!！]{2,}|सुनो सब/], ["beckon", /इधर आ|यहाँ आ|आओ ना/], ["stop", /^(रुको|ठहरो|रुक जा)/], ["pray", /हे प्रभु|भगवान से|दुआ/], ["ache", /भूख लगी|पेट में|दर्द हो/], ["tired", /थक गय|थक गई|हाँफ/], ["shiver", /ठंड लग|बहुत ठंड/], ["write", /लिख लो|लिखता|लिखती/], ["cook", /खाना बना|पका रह/], ["lookup", /ऊपर देखो|आसमान/], ["phone", /हेलो|हैलो|फ़ोन|फोन/], ["dance", /नाच|पार्टी/], ["wave", /बाय|अलविदा|फिर मिलेंगे/], ["think", /सोच|शायद|पता नहीं/], ["run", /(?:^|[\s,!])(?:भागो|दौड़ो|भाग चलो|भाग रहा हूँ|भाग रही हूँ)/], ["yes", /^(हाँ|जी हाँ|ठीक है)/], ["no", /^(नहीं|ना)(\s|,|।|$)/], ["shrug", /\?\s*$/], ["point", /वो देख|वहाँ|तुम|इधर/]];
function guessActions(list){ let n = 0; for (const it of list) if (it.type === "line" && it.who && !it.action){ const g = GUESS.find(x => new RegExp(x[1].source.normalize("NFC")).test(Story.nfc(it.say))); if (g){ it.action = g[0]; n++; } } return n; }
function modeBar(){ const on = set.autofill !== false; $("m-auto").setAttribute("aria-pressed", on); $("m-hand").setAttribute("aria-pressed", !on); $("rethink").hidden = $("aithink").hidden = !on; $("autoact").hidden = on; }
function setMode(on){ apply("autofill", on); modeBar(); rows(); toast(on ? "ऑटोमेटिक: एक्शन, भाव, रोशनी, मौसम, म्यूज़िक सब कहानी पढ़कर तय होंगे। जो खुद चुनोगे वो नहीं बदलेगा।" : "मैनुअल: सिर्फ़ वही दिखेगा जो आप खुद चुनोगे।"); }
function autoActions(){ const n = guessActions(items); refresh(); toast(n ? `${n} लाइनों में एक्शन डाल दिए।` : "ऐसी कोई लाइन नहीं मिली जिसमें एक्शन डाला जा सके।", n ? undo : null); }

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
    const li = under.closest("#rows li"), st = under.closest("#stage"), own = $("rows"), list = own.scrollHeight > own.clientHeight + 4 ? own : $("tab-story"), box = list.getBoundingClientRect();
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
        const b = T.beats.find(q => now < q.t0 + q.dur) || T.beats[T.beats.length - 1]; let at = b ? flat.indexOf(b.place) : -1; if (at < 0) at = items.findIndex(x => x.type === "scene");
        const c = items[at + 1]; if (c && c.type === "cast") c.names.push(what.who); else items.splice(at + 1, 0, {type:"cast", names:[what.who]});
        change();
      } else addLine(what.who, s.before);
    } else if (s.before !== undefined){ const [m] = items.splice(what.row, 1); items.splice(s.before > what.row ? s.before - 1 : s.before, 0, m); active = -1; change(); }
  };
  addEventListener("pointermove", onmove); addEventListener("pointerup", end); addEventListener("pointercancel", end);
}

/* ---------- किरदार ---------- */
function cards(){
  const find = Story.nfc($("find").value).trim(), list = CharacterEngine.list().filter(c => Story.nfc(c.name).includes(find)).sort((a, b) => isFav("c:" + b.name) - isFav("c:" + a.name)), box = $("cards");
  box.replaceChildren(...list.map(c => {
    const pic = el("canvas", {width:196, height:224}); CharacterEngine.portrait(pic, c); if (c.photo || c.puppet || RealCast.uses(c)) CharacterEngine.photosReady([c]).then(() => CharacterEngine.portrait(pic, c));
    return el("li", {}, el("button", {className:"card", title:"बदलो", onclick:() => CharacterPage.open(c.id)}, pic, el("span", {textContent:c.name})), star("c:" + c.name), el("button", {className:"small", textContent:"कहानी में डालो", onclick:() => { tab("story"); addLine(c.name); }}));
  }));
  if (!find) Library.badge($("central"), "सेंट्रल लाइब्रेरी");
  if (!list.length) box.append(el("li", {className:"hint", textContent:"इस नाम का कोई किरदार नहीं है।"}));
}

/* ---------- सेटिंग वाले हिस्से ---------- */
const store = () => keep("stickman-settings", JSON.stringify(set));
const apply = (k, v) => { halt(); set[k] = v; keep("stickman-settings-at", String(Date.now())); store(); build(); };
const redraw = () => { const y = $("tab-" + tabNow).scrollTop; PAINT[tabNow](); $("tab-" + tabNow).scrollTop = y; };
const seg = (k, list) => { const s = el("div", {className:"seg"}); for (const [v, t] of list){ const b = el("button", {textContent:t, onclick:() => { apply(k, v); [...s.children].forEach(x => x.setAttribute("aria-pressed", x === b)); }}); b.setAttribute("aria-pressed", String(set[k]) === v); s.append(b); } return s; };
const onoff = (k, label) => el("label", {className:"switch"}, el("span", {textContent:label}), el("input", {type:"checkbox", checked:set[k], onchange:e => apply(k, e.target.checked)}));
const text = (k, label, ph) => el("label", {className:"f"}, label, el("input", {type:"text", value:set[k], placeholder:ph, maxLength:80, oninput:e => apply(k, e.target.value)}));
const slide = (k, label) => el("label", {className:"f"}, label, el("input", {type:"range", min:0, max:1, step:.05, value:set[k], oninput:e => apply(k, +e.target.value)}));
const h3 = t => el("h3", {textContent:t}), grid = (...x) => el("div", {className:"tiles wide"}, ...x);
const pic = (words, over, live) => { const c = small(220, 124), f = shot(c, words, over, live ? null : .9); if (live) return Live(c, f); f(0); return c; };
async function setFile(k, kind){ const f = await choose(kind + "/*"); if (!f) return; try { if (kind === "image") (await createImageBitmap(f)).close(); else if (kind === "audio") await AudioEngine.decode(f); } catch { return say("ये फ़ाइल नहीं खुली। दूसरी चुनो।", true); } const id = await Assets.add(f); if (k === "musicfile"){ set.music = "own"; set.automusic = false; } apply(k, id); redraw(); }
function lookTab(){
  const S = "राजू: आज मज़ा आ गया दोस्त\nमोहित: हाँ भाई, बहुत मज़ा आया", opt = (k, list, make) => grid(...list.map(([v, t]) => tile(t, make(v), String(set[k]) === v, () => { apply(k, v); redraw(); })));
  const B = "सीन: पार्क\n" + S;
  $("tab-look").replaceChildren(el("div", {className:"head"}, el("h2", {textContent:"दिखावट"})), kitsBox(),
    h3("किरदारों का रूप"), opt("cast", [["auto", "जानवर असली जैसे"], ["real", "सब असली जैसे"], ["stick", "सब स्टिकमैन"]], v => { const c = small(220, 160), a = small(110, 160), b = small(110, 160), f = t => { const was = RealCast.style.cast; RealCast.style.cast = v; const x = c.getContext("2d"); x.clearRect(0, 0, 220, 160); [[a, faceOf("राजू"), 0], [b, CharacterEngine.guess("शेर"), 110]].forEach(([k, l, X]) => { CharacterEngine.portrait(k, l, {t}); x.drawImage(k, X, 0); }); RealCast.style.cast = was; }; const was = RealCast.style.cast; RealCast.style.cast = v; const wait = CharacterEngine.photosReady([faceOf("राजू"), CharacterEngine.guess("शेर")]); RealCast.style.cast = was; f(.7); wait.then(() => f(.7)); return c; }), el("p", {className:"hint", textContent:"चाल सबकी स्टिकमैन वाली ही रहती है। गाड़ियाँ भी इसी से बदलती हैं। किसी एक को असली जैसा चाहिए तो: किरदार > तैयार किरदार।"}),
    h3("किरदारों का शरीर"), opt("body", [["cartoon", "मोटे हाथ पैर"], ["line", "लाइन वाला"]], v => { const c = small(220, 160), w = Wardrobe.style, f = t => { const was = w.build; w.build = v; CharacterEngine.portrait(c, faceOf("मीना"), {t, act:"wave"}); w.build = was; }; f(.7); return c; }), el("div", {className:"line"}, "आँखें", seg("eyes", [["big", "बड़ी"], ["lash", "पलकों वाली"], ["dot", "बिंदी"]])), el("div", {className:"line"}, "हाथ", seg("hands", [["fingers", "उंगलियाँ"], ["mitt", "गोल"], ["none", "नहीं"]])), el("div", {className:"line"}, "भौंहें", seg("brows", [["thin", "पतली"], ["thick", "मोटी"], ["none", "नहीं"]])), el("div", {className:"line"}, "लाइन", seg("ink", [["normal", "साफ़"], ["pencil", "पेंसिल"], ["brush", "ब्रश"], ["marker", "मार्कर"]])), onoff("shade", "किरदार पर हल्की छाया"), onoff("shadow", "ज़मीन पर धूप वाली परछाईं"), onoff("autowear", "मौसम के हिसाब से कपड़े और छाता अपने आप"), onoff("autofix", "वीडियो से पहले सीन की गड़बड़ियाँ (कोई छिपा, कोई चढ़ा) खुद ठीक करो"), onoff("aiwords", "जो शब्द समझ न आए उसका मतलब AI से पूछो"), onoff("aithings", "जो चीज़ लाइब्रेरी में नहीं है, वीडियो बनाते समय AI से बनवाओ"), onoff("autonature", "खुले सीन में पेड़, घास, पत्थर, पक्षी अपने आप रखो"), onoff("autoprops", "कहानी में नाम आए तो चीज़ अपने आप रखो (कार, ट्रेन, फुटबॉल…)"), el("p", {className:"hint", textContent:"किसी एक किरदार का ढंग उसके अपने पेज पर अलग रख सकते हो।"}),
    h3("वीडियो का आकार"), el("div", {className:"tiles four"}, ...[["wide", "YouTube"], ["tall", "Reels"], ["square", "चौकोर"], ["post", "Instagram"]].map(([v, t]) => tile(t, el("span", {className:"shape " + v}), set.shape === v, () => { apply("shape", v); redraw(); }))),
    h3("कैमरा"), opt("autocam", [["auto", "अपने आप"], ["soft", "बोलने वाले के थोड़ा पास"], ["close", "हमेशा क्लोज़अप"], ["none", "हिले नहीं"]], v => { const c = small(220, 124), tl = Story.timeline(Story.parse("राजू: क\nमोहित: ये अच्छा है\nराजू: हाँ बहुत अच्छा"), {W:1280, H:720, cast:CharacterEngine.resolve, clipOf:null}); return Live(c, t => GraphicsEngine.render(c.getContext("2d"), tl, t % tl.total, {...DEF, autocam:v, names:false, captions:"none", quality:220 / 1280})); }), el("p", {className:"hint", textContent:"अपने आप: जो बोले उस पर पास जाता है, बीच बीच में पूरा सीन दिखाता है। किसी एक लाइन का कैमरा उसी लाइन पर बदल सकते हो।"}), el("div", {className:"line"}, "कैमरा चारों ओर घूमे", seg("spin", [["auto", "सिर्फ़ खास पल पर"], ["more", "बातचीत में भी"], ["none", "कभी नहीं"]])), el("p", {className:"hint", textContent:"खास पल पर: बातचीत में कैमरा टिका रहता है, सिर्फ़ अकेले किरदार के जश्न या जादू पर 360 डिग्री घूमता है।"}),
    h3("डायलॉग कहाँ दिखे"), opt("captions", [["bottom", "नीचे"], ["top", "ऊपर"], ["bubble", "बुलबुले में"], ["none", "मत दिखाओ"]], v => pic(S, {captions:v, capsize:"1.3"})), el("div", {className:"line"}, "साइज़", seg("capsize", [["auto", "ऑटोमेटिक"], ["0.8", "छोटा"], ["1", "सामान्य"], ["1.3", "बड़ा"]])), el("div", {className:"line"}, "लिखाई", seg("font", [["hand", "हाथ की"], ["plain", "सादी"], ["heavy", "मोटी"]])), onoff("karaoke", "बोलते समय शब्द रंगते जाएँ"), onoff("capbox", "लिखाई के पीछे डिब्बा"), onoff("names", "किरदारों के नाम"),
    el("div", {className:"line"}, "खास शब्द पूरी स्क्रीन पर", seg("bigwords", [["auto", "ऑटोमेटिक"], ["none", "नहीं"]])),
    h3("बैकग्राउंड"), opt("bgstyle", [["color", "रंगीन"], ["line", "पेंसिल जैसा"]], v => pic("सीन: गाँव\n" + S, {bgstyle:v})), set.bgstyle === "line" ? "" : el("div", {}, onoff("depth", "गहराई: दूर की चीज़ें धीरे सरकें"), onoff("blur", "पास जाने पर बैकग्राउंड धुंधला"), onoff("life", "पीछे चलते लोग, गाड़ियाँ और पक्षी"), onoff("front", "सामने घास और पौधे")),
    h3("चित्र का ढंग"), opt("art", [["real", "असली जैसा"], ["", "साफ़ कार्टून"], ["water", "पानी वाले रंग"], ["paper", "कागज़ की कटिंग"], ["comic", "कॉमिक"]], v => pic("सीन: गाँव\n" + S, {art:v})), onoff("toons", "असली जैसे सीन में कार्टून वाली चीज़ें भी आएँ"), onoff("wash", "भाव के साथ पीछे का रंग हल्का बदले"),
    h3("कागज़"), opt("theme", [["white", "सफ़ेद बोर्ड"], ["black", "ब्लैकबोर्ड"], ["copy", "कॉपी का पन्ना"], ["old", "पुरानी फ़िल्म"], ["bw", "ब्लैक एंड व्हाइट"]], v => pic("सीन: पार्क\n" + S, {theme:v})),
    h3("शुरुआत और अंत"), text("title", "शुरू में बड़ा टाइटल", "खाली छोड़ो तो नहीं दिखेगा"), text("subtitle", "टाइटल के नीचे", "जैसे: एक मज़ेदार कहानी"), text("outro", "आख़िर में लिखा आए", "जैसे: लाइक और सब्सक्राइब करो"),
    el("p", {className:"hint", textContent:"अपना इंट्रो या आउट्रो वीडियो हर वीडियो में अपने आप जुड़ेगा (एक मिनट तक)।"}), el("div", {className:"chips"}, ...[["introvid", "इंट्रो वीडियो"], ["outrovid", "आउट्रो वीडियो"]].flatMap(([k, t]) => [el("button", {textContent:set[k] ? `${t} बदलो` : `${t} चुनो`, onclick:() => setFile(k, "video")}), set[k] ? el("button", {textContent:`${t} हटाओ`, onclick:() => { apply(k, ""); redraw(); }}) : null].filter(Boolean))),
    h3("चैनल की पहचान"), text("watermark", "कोने में चैनल का नाम", "जैसे: @mychannel"), el("div", {className:"line"}, "लोगो", el("div", {className:"chips"}, el("button", {textContent:set.logo ? "दूसरा लोगो चुनो" : "लोगो चुनो", onclick:() => setFile("logo", "image")}), set.logo ? el("button", {textContent:"हटाओ", onclick:() => { apply("logo", ""); redraw(); }}) : null)),
    el("details", {className:"more"}, el("summary", {textContent:"क्वालिटी और बाकी सेटिंग"}), el("div", {className:"line"}, "क्वालिटी", seg("quality", [["1", "HD"], ["1.5", "Full HD"]])), el("div", {className:"line"}, "एक सेकंड में फ़्रेम", seg("fps", [["24", "24"], ["30", "30"], ["60", "60"]])), el("div", {className:"line"}, "लंबी मूवी के हिस्से", seg("part", [["5", "5 मिनट"], ["10", "10 मिनट"], ["15", "15 मिनट"]])), onoff("react", "सुनने वाले बात पर चेहरा बनाएँ और सिर हिलाएँ"), onoff("automark", "एक्शन के साथ निशान अपने आप"), onoff("bar", "वीडियो में नीचे प्रोग्रेस की लाइन")));
}
function soundTab(){
  const busy = ["voice", "movie", "rec", "ending"].includes(mode); if (busy) soundTab.view = ""; const pick1 = el("div", {className:"seg"}, ...[["", "टुकड़े"], ["set", "आवाज़ और म्यूज़िक"]].map(([v, t]) => { const b = el("button", {textContent:t, disabled:busy, onclick:() => { soundTab.view = v; soundTab(); $("tab-sound").scrollTop = 0; }}); b.setAttribute("aria-pressed", (soundTab.view || "") === v); return b; })), head = el("div", {className:"head"}, el("h2", {textContent:"ऑडियो"}), pick1);
  if (!soundTab.view) return $("tab-sound").replaceChildren(head, clipsBox());
  const music = el("div", {className:"list"}, ...AudioEngine.MUSIC.map(([v, t]) => { const b = el("button", {className:"pickrow", onclick:() => { if (v === "own" && !set.musicfile) return setFile("musicfile", "audio"); set.automusic = false; apply("music", v); redraw(); }}, el("span", {textContent:v === "own" ? (set.musicfile ? "अपनी फ़ाइल" : "अपनी फ़ाइल चुनो") : t})); b.setAttribute("aria-pressed", !set.automusic && set.music === v); return el("div", {}, v !== "none" && v !== "own" ? el("button", {className:"ic", title:t + " सुनो", onclick:async () => { AudioEngine.unlock(); if (soundTab.on === v){ soundTab.on = ""; return AudioEngine.stop(); } soundTab.on = v; AudioEngine.preview(await AudioEngine.tune(v)); }}, icon("play")) : el("span", {className:"ic"}), b); }));
  { const b = el("button", {className:"pickrow", onclick:() => { set.automusic = true; apply("music", storyMusic() || "none"); redraw(); }}, el("span", {textContent:"ऑटोमेटिक (हर सीन के मूड से)"})); b.setAttribute("aria-pressed", set.automusic); music.prepend(el("div", {}, el("span", {className:"ic"}, icon("ai")), b)); }
  $("tab-sound").replaceChildren(head,
    h3("किरदारों की आवाज़"), onoff("sound", "किरदार बोलें"), el("p", {className:"hint", textContent:"सारी आवाज़ें Kokoro की हैं: मुफ़्त, और कमाई वाले वीडियो में भी चलती हैं (Apache 2.0)। मॉडल करीब 93 MB का है और बस एक बार डाउनलोड होता है। किरदार की आवाज़ उसके अपने पेज पर बदलती है।"}), el("div", {className:"line"}, "रफ़्तार", seg("speed", [["auto", "ऑटोमेटिक"], ["0.85", "धीमी"], ["1", "सामान्य"], ["1.2", "तेज़"]])), el("div", {className:"line"}, "कहानी सुनाने वाला", seg("narrator", [["auto", "ऑटोमेटिक"], ...AudioEngine.VOICES.map(([v, t]) => [v, t.split(" ")[0]])])),
    h3("सेव की हुई आवाज़ें"), el("p", {className:"hint", textContent:"एक बार बनी आवाज़ वाक्य के हिसाब से इसी ब्राउज़र में सेव रहती है। लाइन बदलोगे तो सिर्फ़ बदला हुआ वाक्य बनेगा, बाकी वही चलेंगे।"}), onoff("warmvoice", "लिखते ही आवाज़ पीछे से तैयार होती रहे"),
    h3("पीछे का म्यूज़िक"), music, set.musicfile ? el("div", {className:"chips"}, el("button", {textContent:"दूसरी फ़ाइल चुनो", onclick:() => setFile("musicfile", "audio")})) : null || "", slide("musicvol", "म्यूज़िक का वॉल्यूम"), onoff("duck", "बोलते समय म्यूज़िक धीमा"),
    h3("साउंड"), onoff("autosfx", "एक्शन और बारिश की साउंड अपने आप"), slide("sfxvol", "साउंड का वॉल्यूम"), onoff("steps", "कदमों की आवाज़"), onoff("ambience", "जगह की अपनी आवाज़ (बाज़ार का शोर, लहरें, झींगुर)"), slide("ambvol", "जगह की आवाज़ का वॉल्यूम"), onoff("stereo", "स्टीरियो: आवाज़ किरदार की तरफ़ से आए"), onoff("loudness", "YouTube के हिसाब से बराबर ज़ोर"),
    h3("अपनी साउंड"), el("div", {className:"chips"}, ...load("stickman-sounds", []).map(x => el("button", {textContent:x.name, title:"हटाओ", onclick:() => { if (items.some(q => q.sfx === "own:" + x.id)) return toast("ये साउंड इस कहानी में लगी है, पहले वहाँ से हटाओ।"); keep("stickman-sounds", JSON.stringify(load("stickman-sounds", []).filter(q => q.id !== x.id))); ownSounds(); redraw(); }}, icon("del"))), el("button", {textContent:"फ़ाइल जोड़ो", onclick:() => addSound(() => redraw())})),
    h3("शब्द का सही उच्चारण"), el("p", {className:"hint", textContent:"कोई शब्द गलत बोला जाए तो यहाँ बता दो कि कैसे बोलना है। लिखावट वही रहेगी, और ये हर कहानी में याद रहेगा।"}), saysBox());
}

/* ---------- तैयार किरदार: जानवर, परी, देव, राक्षस, योद्धा ---------- */
// एक किरदार के चार रूप: जो पसंद हो वो चुनो, चाहो तो एक से ज़्यादा
function kinPanel(look, done){
  const list = CharacterEngine.kin(CharacterEngine.complete(look)), g = el("div", {className:"tiles"});
  list.forEach((l, i) => { const c = small(150, 170), b = tile(i ? `रूप ${i + 1}` : "असली रूप", Live(c, t => CharacterEngine.portrait(c, l, {t})), false, () => { let name = look.name, n = 2; while (CharacterEngine.get(name)) name = `${[...look.name].slice(0, 16).join("")} ${n++}`; const {id, auto, ...rest} = l; CharacterEngine.put({...rest, name}); tray.sig = ""; b.setAttribute("aria-pressed", true); toast(`${name} आपके किरदारों में आ गया।`); refresh(); done(); }); g.append(b); });
  panel(look.name, [el("p", {className:"hint", textContent:"कौन सा रूप चाहिए? एक से ज़्यादा भी चुन सकते हो, हर एक अलग नाम से जुड़ेगा।"}), g]);
}
function galleryPanel(){
  const box = el("div"), find = el("input", {type:"text", placeholder:"नाम से खोजो, जैसे: शेर, परी, ड्रैगन", oninput:() => { const q = Story.nfc(find.value).trim(); box.querySelectorAll(".tile").forEach(b => { b.hidden = q && !Story.nfc(b.textContent).includes(q); }); box.querySelectorAll("section").forEach(s => { s.hidden = q && ![...s.querySelectorAll(".tile")].some(b => !b.hidden); }); }}), nav = el("div", {className:"chips"});
  find.setAttribute("aria-label", "तैयार किरदार खोजो");
  for (const [title, list] of CharacterEngine.gallery()){
    const g = el("div", {className:"tiles"}), s = el("section", {}, h3(title), g); nav.append(el("button", {textContent:title, onclick:() => s.scrollIntoView({behavior:"smooth", block:"start"})}));
    for (const look of list){ const c = small(150, 170); let act = ""; const b = tile(look.name, Live(c, t => CharacterEngine.portrait(c, look, {t, act})), !!CharacterEngine.get(look.name), () => kinPanel(look, () => b.setAttribute("aria-pressed", true))); b.onmouseenter = () => { act = look.beast !== "none" ? (Creatures.SPEC[look.beast].fire ? "firebreath" : "jump") : "wave"; }; b.onmouseleave = () => { act = ""; }; g.append(b); }
    box.append(s);
  }
  sub("तैयार किरदार", [el("p", {className:"hint", textContent:"जिसे दबाओगे उसके चार रूप दिखेंगे, पसंद वाला चुन लो। कहानी में सीधे नाम लिख दो, जैसे \"शेर: कौन है वहाँ?\", तो भी यही रूप अपने आप आता है।"}), find, nav, box], () => cards());
}

/* ---------- फ़ाइलें ---------- */
function openStory(s){ halt(); sid = s.id; if (set.automusic){ set.music = s.music || "none"; store(); } items = copy(s.items); Story.heal(items); past = []; future = []; lastJSON = ""; active = -1; now = 0; $("title").value = s.name; keep("stickman-current", sid); refresh(); }
// AI के तय किए नए किरदार लाइब्रेरी में जोड़ता है। जो पहले से हैं उन्हें कभी नहीं बदलता।
function extras(text){
  const m = Prompts.read(text); if (!m.looks.length) return m;
  CharacterEngine.reload(); const colors = ["#1746d1", "#b3401f", "#227046", "#a02a6d", "#7a3a9c", "#0f6b75"]; let n = 0;
  for (const l of m.looks) if (!CharacterEngine.nameError(l.name)){ const p = l.pitch || CharacterEngine.taleOf(l.name)?.pitch || 1; const known = CharacterEngine.taleOf(l.name); CharacterEngine.put({color:colors[n % 6], shoes:"none", ...(known || {}), ...l, // "शेर" लिखा हो तो शेर ही बने
    pitch:p + [0, .06, -.05][n % 3]}); n++; }
  m.made = n; if (n){ tray.sig = ""; if (tabNow === "cast") cards(); } return m;
}
function newStory(name, list, music){ const s = {id:uid(), name, items:list, at:Date.now(), ...(music ? {music} : {})}; stories.unshift(s); openStory(s); saveStories(); return s; }
function filesTab(){
  const films = el("div"); videoList(films);
  const list = el("ul", {className:"stories"});
  for (const s of stories.slice().sort((a, b) => b.at - a.at)){
    const o = el("button", {className:"open", onclick:() => { openStory(s); tab("story"); }}, el("b", {textContent:s.name}), el("span", {textContent:`${s.items.filter(i => i.type === "line").length} लाइनें, ${new Date(s.at).toLocaleDateString("hi-IN", {day:"numeric", month:"long"})}`})); o.setAttribute("aria-pressed", s.id === sid);
    const d = el("button", {className:"ic", title:"हटाओ", onclick:() => { const i = stories.indexOf(s); stories.splice(i, 1); if (!stories.length) newStory("नई कहानी", []); else if (s.id === sid) openStory(stories[0]); saveStories(); filesTab(); toast(`"${s.name}" हटा दी।`, () => { s.at = Date.now(); stories.splice(i, 0, s); saveStories(); openStory(s); filesTab(); }); }}, icon("del")); d.setAttribute("aria-label", s.name + " हटाओ");
    list.append(el("li", {}, o, el("button", {textContent:"नकल", onclick:() => { newStory(s.name + " 2", copy(s.items), s.music); filesTab(); }}), d));
  }
  const b = (t, hint, f) => jobRow({"इस पल की फ़ोटो":"photo", "सिर्फ़ ऑडियो":"sound", "फ़ाइल खोलो":"files", "किरदारों की फ़ाइल":"cast", "टेक्स्ट कॉपी करो":"paste"}[t] || "story", t, hint, async () => { try { await f(); } catch (e){ console.error(e); say(explain(e), true); } }), many = (...x) => el("div", {className:"jobs rows"}, ...x);
  $("tab-files").replaceChildren(el("div", {className:"head"}, el("h2", {textContent:"फ़ाइलें"}), el("button", {className:"main", textContent:"नई कहानी", onclick:() => { newStory("नई कहानी", []); tab("story"); $("title").select(); }})),
    h3("मेरे वीडियो"), el("div", {className:"chips"}, el("button", {textContent:"कई वीडियो एक साथ बनाओ", onclick:queuePanel})), films, h3("मेरी कहानियाँ"), list, el("div", {className:"chips"}, el("button", {textContent:"तैयार कहानी से शुरू करो", onclick:ready})),
    h3("इस वीडियो से"), many(b("इस पल की फ़ोटो", "थंबनेल के लिए। पहले वीडियो वाले हिस्से में उसे सही जगह रोको।", () => new Promise(r => cv.toBlob(x => { save(x, fileName("png")); r(); }))),
    b("सिर्फ़ ऑडियो", "WAV, आवाज़ और म्यूज़िक साथ में।", async () => { AudioEngine.unlock(); if (await voices()){ if (!P.any) return say("इस वीडियो में कोई आवाज़ नहीं है।", true); save(await AudioEngine.wav(T, P), fileName("wav")); say("ऑडियो डाउनलोड हो गया।"); } }),
    b("सबटाइटल", "SRT, YouTube पर अलग से लगाने के लिए।", async () => { if (await voices()) save(new Blob(["\ufeff" + subtitles()], {type:"text/plain"}), fileName("srt")); }),
    b("कहानी का टेक्स्ट", "TXT फ़ाइल।", () => save(new Blob([Story.stringify(items)], {type:"text/plain"}), fileName("txt"))), b("टेक्स्ट कॉपी करो", "कहीं भी पेस्ट करने के लिए।", async () => { toast(await copyText(Story.stringify(items)) ? "कॉपी हो गया।" : "ब्राउज़र ने कॉपी नहीं करने दिया।"); })),
    h3("दूसरे कंप्यूटर पर ले जाओ"), many(b("पूरी कहानी की फ़ाइल", "किरदार, रिकॉर्डिंग, फ़ोटो और सेटिंग के साथ।", exportStory), b("किरदारों की फ़ाइल", "सारे किरदार।", () => save(new Blob([JSON.stringify({app:"stickman", v:2, characters:CharacterEngine.list()})], {type:"application/json"}), "stickman-characters.json")), b("फ़ाइल खोलो", "ऊपर वाली फ़ाइलें या कोई TXT।", async () => { const f = await choose(".json,.txt,text/plain,application/json"); if (f) await importFile(f); filesTab(); })),
    h3("पेज"), onoff("dark", "गहरे रंग का पेज"), el("div", {className:"chips"}, el("button", {textContent:"मदद और शॉर्टकट", onclick:help}), ...legal(), el("button", {textContent:"सारी सेटिंग पहले जैसी करो", onclick:() => { Object.assign(set, DEF); keep("stickman-settings-at", String(Date.now())); store(); build(); redraw(); toast("सेटिंग पहले जैसी हो गई।"); }})));
}
function ready(){ sub("तैयार कहानियाँ", [grid(...TEMPLATES.map(([n, text]) => { const c = small(220, 124); return tile(n, Live(c, shot(c, text.split("\n").slice(0, 3).join("\n"), {names:true})), false, () => { newStory(n, Story.parse(text)); tab("story"); }); }))]); }
async function copyText(text, from){ try { await navigator.clipboard.writeText(text); return true; } catch { const t = from || el("textarea", {value:text}); if (!from) document.body.append(t); t.focus(); t.select(); const ok = document.execCommand("copy"); if (!from) t.remove(); return ok; } }

/* ---------- सेटिंग: AI की key और मॉडल ---------- */
function aiTab(){
  const box = $("tab-ai"), top = box.scrollTop;
  box.replaceChildren(el("div", {className:"head"}, el("h2", {textContent:"सेटिंग"})), Cloud.card(), skinBox(), h3("कहानी लिखने वाला AI"), onoff("aiauto", "वीडियो बनाने से पहले AI एक्शन और भाव चुने (key जुड़ी हो तो)"),
    el("p", {className:"hint", textContent:"\"API key बनाओ\" दबाओ, खुली साइट पर key बनाकर कॉपी करो, और यहाँ पेस्ट करके \"जोड़ो\" दबाओ। एक से ज़्यादा AI भी जोड़ सकते हो।"}),
    ...Object.entries(AI.LIST).map(([id, p]) => aiCard(id, p)),
    el("p", {className:"hint", textContent:"key सिर्फ़ इसी ब्राउज़र में सेव रहती है और सीधे उसी AI को जाती है। कहानी की फ़ाइल में नहीं जाती। किसी और के कंप्यूटर पर काम के बाद उसे हटा देना।"}));
  box.scrollTop = top;
}
function aiCard(id, p){
  const k = AI.st.keys[id], on = AI.st.use === id, err = el("p", {className:"bad"}); err.setAttribute("role", "status");
  const key = el("input", {type:"password", placeholder:k ? "नई key डालनी हो तो यहाँ" : "key यहाँ पेस्ट करो", autocomplete:"off", spellcheck:false, onkeydown:e => { if (e.key === "Enter") add.click(); }}); key.setAttribute("aria-label", p.name + " की API key");
  const add = el("button", {className:k ? "" : "main", textContent:k ? "key बदलो" : "जोड़ो", onclick:async () => {
    add.disabled = true; err.textContent = ""; add.textContent = "जाँच रहे हैं…";
    try { await AI.connect(id, key.value); if (box.isConnected) aiTab(); toast(`${p.name} जुड़ गया।`); }
    catch (e){ console.error(e.message); err.textContent = explainAI(e); add.disabled = false; add.textContent = k ? "key बदलो" : "जोड़ो"; }
  }});
  const model = k && el("select", {onchange:() => { k.model = model.value; AI.save(); }}, ...k.models.map(m => el("option", {value:m.id, textContent:m.name + (m.free && !/free/i.test(m.name) ? " (मुफ़्त)" : ""), selected:m.id === k.model})));
  const box = el("section", {className:"ai" + (on ? " on" : "")},
    el("div", {className:"head"}, el("h3", {textContent:p.name}), el("a", {className:"btn", href:p.keys, target:"_blank", rel:"noopener", textContent:"API key बनाओ"})),
    el("p", {className:"hint", textContent:p.hint}), el("div", {className:"keyrow"}, key, add), err,
    k ? el("label", {className:"f"}, "मॉडल", model) : null,
    k ? el("div", {className:"chips"}, on ? el("b", {textContent:"कहानी इसी से बनेगी"}) : el("button", {textContent:"इसी से कहानी बनाओ", onclick:() => { AI.st.use = id; AI.save(); aiTab(); }}),
      el("button", {textContent:"key हटाओ", onclick:() => { AI.forget(id); aiTab(); toast(`${p.name} की key हटा दी।`); }})) : null);
  return box;
}
const explainAI = e => /[\u0900-\u097f]/.test(e.message) ? e.message : "कुछ गड़बड़ हो गई। फिर से कोशिश करो।";

/* ---------- AI से कहानी ---------- */
// कहानी बनते समय दूसरा पन्ना खोल सकते हैं, इसलिए हालत यहाँ रहती है, पन्ने में नहीं
const gen = {ctrl:null, note:"", err:"", job:null, paint(){}};
async function generate(job){
  const ctrl = gen.ctrl = new AbortController(), tell = t => { gen.note = t; gen.paint(); };
  gen.job = null; gen.err = "";
  try {
    while (job.part < job.total){
      const what = job.total > 1 ? `भाग ${job.part + 1} / ${job.total} लिखा जा रहा है…` : "कहानी लिखी जा रही है…"; tell(what);
      const msgs = job.part ? [...job.msgs, {role:"user", content:`अगला। अब भाग ${job.part + 1} लिखो, उसी फ़ॉर्मेट में, एक ही कोड ब्लॉक में।`}] : job.msgs;
      const text = await AI.chat(msgs, ctrl.signal, t => tell(t || what)), l = Story.parse(text);
      if (!l.some(x => x.type === "line" && x.who)) throw new Error("AI का जवाब कहानी के फ़ॉर्मेट में नहीं था। फिर कोशिश करो, या दूसरा मॉडल चुनो।");
      while (!["idle", "play"].includes(mode)){ await new Promise(r => setTimeout(r, 500)); if (ctrl.signal.aborted) throw new DOMException("", "AbortError"); } // वीडियो बन रहा हो तो रुको
      const m = extras(text); job.made = (job.made || 0) + (m.made || 0);
      if (!job.story) job.story = newStory(m.title || job.name, l, m.music).id;
      else if (job.story === sid){ halt(); items.push(...l); refresh(); }
      else { const s = stories.find(x => x.id === job.story); if (!s) throw new Error("ये कहानी हटा दी गई, इसलिए आगे नहीं लिखा।"); s.items.push(...l); s.at = Date.now(); saveStories(); }
      job.msgs = [...msgs, {role:"assistant", content:text}]; job.part++;
    }
    toast((job.total > 1 ? `पूरी मूवी की कहानी बन गई: ${job.total} भाग।` : "कहानी बन गई।") + (job.made ? ` ${job.made} नए किरदार भी बने।` : ""));
    if (job.home && job.home.isConnected && job.story === sid){ view("rows"); tab("story"); }
  } catch (e){
    if (e.name !== "AbortError"){ console.error(e.message); gen.err = explainAI(e); if (!job.home?.isConnected) toast(gen.err); }
    if (job.part && stories.some(s => s.id === job.story)) gen.job = job;
  }
  gen.ctrl = null; tell("");
}
const ask = {type:0, topic:"", extra:"", count:"17", ...load("stickman-prompt", {})}; if (ask.v !== 2){ ask.type = 0; ask.v = 2; } /* नया टेम्पलेट सबसे ऊपर जुड़ा है */ if (!Prompts.TYPES[ask.type]) ask.type = 0;
function promptPanel(){
  const out = el("textarea", {className:"prompt", spellcheck:false}), chips = el("div", {className:"chips"}), tip = el("p", {className:"hint"}), done = el("p", {className:"hint"}), err = el("p", {className:"bad"}), back = el("textarea", {rows:5, placeholder:"AI का जवाब यहाँ पेस्ट करो", spellcheck:false});
  const topic = el("textarea", {rows:2, value:ask.topic, oninput:() => { ask.topic = topic.value; show(); }}), len = el("select", {onchange:() => { ask.count = len.value; show(); }}, ...Prompts.LENGTHS.map(([v, t]) => el("option", {value:v, textContent:t, selected:v === ask.count})));
  const extra = el("textarea", {rows:2, value:ask.extra, placeholder:"जैसे: एक पुलिस वाला ज़रूर हो, और म्यूज़िक डरावना हो", oninput:() => { ask.extra = extra.value; show(); }});
  const show = () => { out.value = Prompts.make(ask.type, ask.topic, ask.count, CharacterEngine.list().map(c => c.name), ask.extra); const n = Prompts.partsOf(ask.count); tip.textContent = n > 1 ? `AI इतनी लंबी स्क्रिप्ट एक बार में नहीं दे पाता, इसलिए इसे ${n} भागों में देगा। पहला भाग पेस्ट करके "इससे कहानी बनाओ" दबाओ। फिर AI में "अगला" लिखो, और हर नया भाग "आगे जोड़ो" से जोड़ते जाओ।` : ""; topic.placeholder = "जैसे: " + Prompts.TYPES[ask.type][2]; keep("stickman-prompt", JSON.stringify(ask)); [...chips.children].forEach((b, i) => b.setAttribute("aria-pressed", i === ask.type)); };
  Prompts.TYPES.forEach((t, i) => chips.append(el("button", {textContent:t[0], onclick:() => { ask.type = i; show(); }})));
  const site = (n, u) => el("a", {className:"btn", href:u, target:"_blank", rel:"noopener", textContent:n});
  const use = more => {
    if (back.value.includes("फ़ॉर्मेट के नियम:")){ err.textContent = "ये तो प्रॉम्प्ट है। इसे AI को दो, और उसका जवाब यहाँ पेस्ट करो।"; return; }
    const l = Story.parse(back.value), n = l.filter(x => x.type === "line").length; if (!n){ err.textContent = "इसमें कोई डायलॉग नहीं मिला। AI का पूरा जवाब पेस्ट करो।"; return; }
    const m = extras(back.value); back.value = err.textContent = "";
    if (more){ items.push(...Auto.tame(l)); active = -1; build(); toast(`आगे जुड़ गया। अब कुल ${T.beats.length} लाइनें, लगभग ${clock(T.total)}।`); }
    else { newStory(m.title || (ask.topic.trim().split("\n")[0] || Prompts.TYPES[ask.type][0]).slice(0, 40), Auto.tame(Auto.stage(l)), m.music); toast(`कहानी बन गई: ${n} लाइनें।`); }
    if (Prompts.partsOf(ask.count) === 1){ view("rows"); tab("story"); }
  };
  const go = el("button", {className:"main", textContent:"कहानी बनाओ", onclick:() => {
    if (ask.type === Prompts.TYPES.length - 1 && !ask.topic.trim()){ gen.err = "पहले ऊपर अपनी कहानी लिखो या पेस्ट करो।"; return gen.paint(); }
    generate({part:0, total:Prompts.partsOf(ask.count), name:(ask.topic.trim().split("\n")[0] || Prompts.TYPES[ask.type][0]).slice(0, 40), msgs:[{role:"user", content:out.value}], home:auto});
  }}), more = el("button", {onclick:() => { gen.job.home = auto; generate(gen.job); }}), stop = el("button", {textContent:"रोको", onclick:() => gen.ctrl?.abort()});
  const who = el("p", {className:"hint"}), note = el("p", {className:"writing"}), bad = el("p", {className:"bad"}), setup = el("button", {onclick:() => tab("ai")}); note.setAttribute("role", "status");
  const auto = el("div", {}, who, el("div", {className:"chips"}, go, more, stop, setup), note, bad);
  gen.paint = () => {
    const r = AI.ready(), busy = !!gen.ctrl; who.textContent = r ? `${r.name}, मॉडल: ${r.model}` : "सीधे यहीं कहानी बनवाने के लिए पहले किसी AI की key जोड़ो। Gemini की key मुफ़्त बनती है।";
    go.hidden = !r || busy; stop.hidden = !busy; more.hidden = busy || !r || !gen.job; if (gen.job) more.textContent = `भाग ${gen.job.part + 1} से आगे लिखवाओ`;
    setup.hidden = busy; setup.className = r ? "" : "main"; setup.textContent = r ? "AI बदलो" : "सेटिंग में AI जोड़ो"; note.textContent = gen.note; bad.textContent = gen.err;
  };
  const hand = el("details", {className:"more", open:!AI.ready()}, el("summary", {textContent:"या खुद कॉपी पेस्ट करो"}), el("div", {className:"chips"}, el("button", {textContent:"प्रॉम्प्ट कॉपी करो", onclick:async () => { done.textContent = await copyText(out.value) ? "कॉपी हो गया। अब इसे AI में पेस्ट करो।" : "कॉपी नहीं हुआ। ऊपर प्रॉम्प्ट खोलो, टेक्स्ट चुनो और Ctrl+C दबाओ।"; }}), site("ChatGPT", "https://chatgpt.com/"), site("Gemini", "https://gemini.google.com/app"), site("Claude", "https://claude.ai/new")), done, tip, back, err, el("div", {className:"chips"}, el("button", {textContent:"इससे कहानी बनाओ", onclick:() => use(false)}), el("button", {textContent:"इसी कहानी में आगे जोड़ो", onclick:() => use(true)})));
  out.setAttribute("aria-label", "AI को जाने वाला प्रॉम्प्ट");
  const words = el("details", {className:"more"}, el("summary", {textContent:"प्रॉम्प्ट देखो या बदलो"}), out, el("p", {className:"hint", textContent:"यही AI को जाएगा। ऊपर कुछ बदलोगे, तो प्रॉम्प्ट फिर से नया बन जाएगा।"}));
  if (!gen.ctrl) gen.err = "";
  sub("AI से लिखवाओ", [h3("1. कैसी कहानी चाहिए"), chips, el("label", {className:"f"}, "किस बारे में", topic), el("label", {className:"f"}, "अपनी तरफ़ से कुछ तय करना हो (खाली छोड़ो तो सब AI तय करेगा)", extra), el("label", {className:"f"}, "लंबाई", len), words, h3("2. कहानी बनवाओ"), auto, hand], () => rows());
  gen.paint();
  show();
}

/* ---------- AI से वीडियो: पॉपअप में थीम लिखो, बाकी सब अपने आप ---------- */
const auto = {theme:"", count:"17", ...load("stickman-auto", {}), job:null, busy:false, note:"", frac:0, err:"", made:null, paint(){}};
const autoKeep = () => keep("stickman-auto", JSON.stringify({theme:auto.theme, count:auto.count}));
const aborted = () => new DOMException("", "AbortError");
// एक भाग लिखवाता है। जवाब बीच में कट जाए तो वहीं से आगे माँगता है।
async function writePart(j, signal, tell){
  const lines = l => l.filter(x => x.type === "line").length, want = j.count / j.parts, first = {role:"user", content:Prompts.auto({...j, names:CharacterEngine.list().map(c => c.name)})};
  let body = j.draft || "", sum = "";
  for (let hit = 0; hit < 4; hit++){
    const s = Prompts.split(await AI.chat(body ? [first, {role:"assistant", content:body}, {role:"user", content:Prompts.CUT}] : [first], signal, tell)), was = body.trim().split("\n").slice(-4).map(x => x.trim());
    const add = s.body.replace(/^\s*```.*$/gm, "").trim().split("\n"); while (body && add.length && (!add[0].trim() || was.includes(add[0].trim()))) add.shift();
    const now = lines(Story.parse(body + "\n" + add.join("\n"))), cut = !s.sum && (s.open || (s.bare && now < want * .6));
    if (cut && add.length > 1) add.pop(); // आधी रह गई आख़िरी लाइन
    body = (body + "\n" + add.join("\n")).trim(); sum = s.sum; if (!cut || !add.length) break;
    j.draft = body; await Videos.save(j); // आधा आया जवाब भी तुरंत सेव
    tell(`कहानी एक बार में पूरी नहीं आई, आगे का हिस्सा माँगा जा रहा है (अब तक ${now} लाइनें)…`);
  }
  if (!Story.parse(body).some(x => x.type === "line" && x.who)) throw new Error("AI का जवाब कहानी के फ़ॉर्मेट में नहीं था। फिर कोशिश करो, या सेटिंग में दूसरा मॉडल चुनो।");
  return {body, sum};
}
async function autoRun(job){
  if (gen.ctrl || !["idle", "play"].includes(mode)) return;
  const ctrl = gen.ctrl = new AbortController(), {signal} = ctrl, tell = (t, f) => { auto.note = t; if (f !== undefined) auto.frac = f; auto.paint(); $("aibar").value = auto.frac; $("ai-make").lastChild.textContent = `AI वीडियो: ${Math.floor(auto.frac * 100)}%`; };
  const free = async () => { while (!["idle", "play"].includes(mode)){ await new Promise(r => setTimeout(r, 400)); if (signal.aborted) throw aborted(); } };
  Object.assign(auto, {busy:true, err:"", made:null, frac:0, state:null}); AudioEngine.unlock(); ui();
  const n = Prompts.partsOf(auto.count), j = auto.job = job || Videos.make({auto:true, name:auto.theme.trim().split("\n")[0].slice(0, 40), theme:auto.theme, count:+auto.count, parts:n, part:0, plan:"", sum:"", tail:"", items:[], shape:set.shape, ...(auto.prev ? {prev:auto.prev} : {})}); auto.prev = null; auto.last = null;
  // पूरी पट्टी का पहला चौथाई कहानी का, बाकी वीडियो का
  const W = .25, done = () => W * j.part / j.parts; let lock = null; try { lock = await navigator.wakeLock.request("screen"); } catch {} // स्क्रीन बंद होने से कनेक्शन कटता है
  try {
    Videos.live = j.id; await Videos.save(j); if (j.shape && j.shape !== set.shape) apply("shape", j.shape);
    if (j.part < j.parts) j.status = "writing";
    if (j.parts > 1 && !j.plan){ const t = "पूरी मूवी का ढाँचा सोचा जा रहा है…"; tell(t); j.plan = (await AI.chat([{role:"user", content:Prompts.plan(j.prev ? j.theme + "\n\n" + Prompts.before(j.prev) : j.theme, j.count, j.parts)}], signal, x => tell(x || t))).replace(/```/g, "").trim().slice(0, 9000); await Videos.save(j); }
    while (j.part < j.parts){
      const what = j.parts > 1 ? `कहानी का भाग ${j.part + 1} / ${j.parts} लिखा जा रहा है…` : "कहानी लिखी जा रही है…"; tell(what, done());
      const {body, sum} = await writePart(j, signal, t => tell(t || what)); if (signal.aborted) throw aborted(); await free();
      const m = extras(body), l = Auto.tame(j.items.length ? Story.parse(body) : Auto.stage(Story.parse(body))); guessActions(l); j.items.push(...copy(l));
      const s = j.story && stories.find(x => x.id === j.story);
      if (!s){ j.name = j.part ? j.name : m.title || j.name; j.music = j.music || m.music; if (j.prev && !j.name.startsWith(j.prev.name)) j.name = `${j.prev.name} ${j.prev.ep}: ${j.name}`.slice(0, 60); const made = newStory(j.name, copy(j.items), j.music); j.story = made.id; if (j.prev){ made.series = {name:j.prev.name, ep:j.prev.ep, sum:(j.prev.sum + "\n" + j.prev.text).slice(-2500)}; saveStories(); } }
      else if (j.story === sid){ halt(); items.push(...l); refresh(); }
      else { s.items.push(...l); s.at = Date.now(); saveStories(); }
      j.sum = sum || (j.sum ? j.sum + " " : "").slice(-1200) + l.filter(x => x.type === "line").slice(-15).map(x => (x.who ? x.who + ": " : "") + x.say).join(" "); j.tail = Story.stringify(l).trim().split("\n").slice(-8).join("\n"); j.part++; j.draft = ""; await Videos.save(j); // कहानी आते ही सेव, वीडियो बनने का इंतज़ार नहीं
    }
    await free(); openVideoStory(j); if (!set.sound){ set.sound = true; store(); refresh(); }
    halt(); showVideo(); tell("आवाज़ बन रही है…", W);
    if (!MovieEngine.supported()){ $("panel").close(); return makeOld(); }
    const stop = () => cancelMovie(); signal.addEventListener("abort", stop);
    const r = await makeMovie({rec:j, note:t => tell(t, W), on(s, f){ auto.state = s; const p = s.parts.find(p => p.state === "voice" || p.state === "draw"), at = s.n > 1 && p ? `हिस्सा ${s.parts.indexOf(p) + 1} / ${s.n}: ` : ""; tell(s.joining !== undefined ? "सारे टुकड़े जुड़ रहे हैं…" : at + (p && p.state === "draw" ? `वीडियो बन रहा है${p.segs ? `, 5 सेकंड वाले टुकड़े: ${p.segs[0]} / ${p.segs[1]}` : ""}` : p && p.note || "आवाज़ बन रही है…"), W + f * (1 - W)); }});
    signal.removeEventListener("abort", stop);
    if (r && r.blob){ auto.made = {v:j, r, url}; auto.last = j; auto.job = null; if (queue.on) auto.made = null; } else if (!signal.aborted && j.status === "stopped") auto.err = $("status").textContent;
  } catch (e){ j.status = "stopped"; await Videos.save(j); if (e.name !== "AbortError"){ console.error(e.message); auto.err = explainAI(e); } }
  finally { try { lock && lock.release(); } catch {} Videos.live = ""; if (gen.ctrl === ctrl) gen.ctrl = null; auto.busy = false; auto.note = ""; gen.paint(); ui(); if (!queue.on && (auto.made || auto.err || auto.box?.isConnected && $("panel").open)) autoPanel(); }
}
// वीडियो की कहानी खोलता है; हटा दी गई हो तो हिसाब में रखी कॉपी से वापस बनाता है
function openVideoStory(v){ const s = stories.find(x => x.id === v.story); if (s){ if (sid !== s.id) openStory(s); } else { v.story = newStory(v.name || "कहानी", copy(v.items || []), v.music).id; } }
/* वीडियो के हिस्से और हर एक का प्रतिशत। लंबी मूवी में हिस्से 10 मिनट वाले, छोटी में 5 सेकंड वाले टुकड़े;
   टुकड़े बहुत हों तो उन्हें 10 हिस्सों में मिलाकर दिखाते हैं। */
function portions(s){
  if (s.n > 1) return s.parts.map(p => p.state === "done" ? 1 : p.frac);
  const p = s.parts[0], segs = p.segs || [0, Math.max(1, Math.ceil(p.est / 5)), 0], n = Math.min(10, segs[1]), at = p.state === "done" ? segs[1] : segs[0] + segs[2];
  return Array.from({length:n}, (_, i) => { const a = Math.round(i * segs[1] / n), b = Math.round((i + 1) * segs[1] / n); return Math.max(0, Math.min(1, (at - a) / (b - a))); });
}
function steps(){
  const j = auto.job, s = auto.state, wrote = j && j.part >= j.parts, lines = (j?.items || []).filter(i => i.type === "line").length, voiced = s && s.parts.some(p => p.state === "draw" || p.state === "done"), list = el("ol", {className:"steps"});
  const step = (t, info, on, done) => list.append(el("li", {className:done ? "done" : on ? "on" : ""}, el("span", {textContent:t}), el("b", {textContent:done ? info || "हो गया" : on ? info : ""})));
  step(wrote ? "कहानी आ गई और सेव हो गई" : "कहानी आ रही है", wrote ? `${lines} लाइनें` : j && j.parts > 1 ? `${j.part} / ${j.parts} भाग` : "", !wrote, wrote);
  if (!s || s.n === 1) step("आवाज़ें", s && s.parts[0].frac ? Math.round(Math.min(1, s.parts[0].frac * 2) * 100) + "%" : "", wrote && !voiced, voiced);
  step("वीडियो", s && s.joining !== undefined ? "जुड़ रहा है" : "", voiced || s && s.n > 1, false);
  const box = el("div", {className:"portions"}); if (s) portions(s).forEach((f, i) => { const d = el("div", {className:f >= 1 ? "done" : ""}, el("span", {textContent:`हिस्सा ${i + 1}`}), el("b", {textContent:Math.floor(f * 100) + "%"})); d.style.setProperty("--f", f * 100 + "%"); box.append(d); });
  return [list, box];
}
const progress = () => el("div", {}, el("p", {className:"total"}, el("b", {textContent:Math.floor(auto.frac * 100) + "%"}), el("span", {role:"status", textContent:auto.note})), el("progress", {max:1, value:auto.frac}), ...steps(), el("p", {className:"hint", textContent:"हर टुकड़ा बनते ही सेव हो जाता है। पेज बंद हो जाए तो यहीं आकर वहीं से आगे चला सकते हो।"}), el("div", {className:"chips"}, el("button", {textContent:"रोको", onclick:() => gen.ctrl?.abort()}), el("button", {textContent:"पॉपअप बंद करके बनते हुए देखो", onclick:() => $("panel").close()})));
async function autoPanel(){
  const box = auto.box = el("div", {className:"movie"}), r = AI.ready();
  if (auto.busy){ auto.paint = () => { if (auto.box === box) box.replaceChildren(progress()); }; auto.paint(); return panel("वीडियो बन रहा है", [box]); }
  auto.paint = () => {};
  if (gen.ctrl){ box.append(el("p", {textContent:"AI अभी दूसरी कहानी लिख रहा है। वो पूरी हो जाए, फिर ये बटन दबाओ।"})); return panel("AI से वीडियो बनाओ", [box]); }
  if (auto.made){ const m = auto.made; auto.made = null; return showMade(m.v, m.url, m.r); }
  const left = auto.job && auto.job.status !== "done" ? auto.job : (await Videos.all()).find(v => v.auto && v.status !== "done");
  const theme = el("textarea", {rows:6, value:auto.theme, placeholder:"जैसे:\nराजू गाँव में चाय बेचता है।\nएक दिन उसे पैसों से भरा बैग मिलता है।\nदोस्त कहता है रख लो, पर राजू मालिक को ढूँढता है।\nअंत में ईमानदारी का इनाम मिले। थोड़ी कॉमेडी भी हो।", oninput:() => { auto.theme = theme.value; go.disabled = !auto.theme.trim(); autoKeep(); }});
  const info = el("p", {className:"hint"}), tell = () => { const n = Prompts.partsOf(auto.count); info.textContent = r ? `कहानी ${r.name} लिखेगा (${r.model})।` + (n > 1 ? ` लंबी है, इसलिए ${n + 1} बार में लिखी जाएगी।` : "") + " किरदार, आवाज़, जगह, म्यूज़िक और कैमरा अपने आप तय होंगे।" : ""; };
  const len = el("select", {onchange:() => { auto.count = len.value; autoKeep(); tell(); }}, ...Prompts.LENGTHS.map(([v, t]) => el("option", {value:v, textContent:t, selected:v === auto.count})));
  const go = el("button", {className:left ? "" : "main", textContent:"बनाओ", disabled:!auto.theme.trim(), onclick:() => { autoRun(); autoPanel(); }}); tell();
  if (left) box.append(el("div", {className:"ai on"}, el("p", {}, el("b", {textContent:left.name}), el("br"), Videos.note(left)), el("div", {className:"chips"}, el("button", {className:"main", textContent:"वहीं से आगे चलाओ", disabled:!r && left.part < left.parts, onclick:() => { autoRun(left); autoPanel(); }}), el("button", {textContent:"छोड़ दो", onclick:async () => { await Videos.del(left); auto.job = null; auto.err = ""; autoPanel(); }}))));
  box.append(el("p", {className:"bad", role:"alert", textContent:auto.err})); auto.err = "";
  const ideas = el("div", {className:"ideas"});
  if (r) box.append(el("label", {className:"f"}, "कहानी की थीम 5 से 7 लाइन में लिखो", theme), el("div", {className:"two"}, el("label", {className:"f"}, "लंबाई", len), el("div", {className:"f"}, "आकार", seg("shape", [["wide", "YouTube"], ["tall", "Reels"], ["square", "चौकोर"]]))), info, el("div", {className:"chips"}, go, el("button", {textContent:"थीम नहीं सूझ रही? 10 आइडिया दो", onclick:() => tenIdeas(ideas, t => { theme.value = auto.theme = t; go.disabled = false; autoKeep(); theme.focus(); })})), ideas);
  else box.append(el("p", {textContent:"कहानी AI लिखेगा, इसलिए पहले किसी AI की key जोड़ो। Gemini की key मुफ़्त बनती है।"}), el("div", {className:"chips"}, el("button", {className:"main", textContent:"सेटिंग में AI जोड़ो", onclick:() => { $("panel").close(); tab("ai"); }})));
  panel("AI से वीडियो बनाओ", [box]); if (r && !left && !auto.theme) theme.focus();
}
const txtOf = v => save(new Blob([Story.stringify(v.items || [])], {type:"text/plain"}), (v.name || "story").replace(/[^\p{L}\p{M}\p{N} _-]/gu, "").trim() + ".txt");
async function showMade(v, src, r){
  const pic = await Assets.get("thumb:" + v.id), still = pic && URL.createObjectURL(pic), clean = (v.name || "video").replace(/[^\p{L}\p{M}\p{N} _-]/gu, "").trim();
  const film = el("video", {src, controls:true, playsInline:true, className:"made"}); film.setAttribute("aria-label", "तैयार वीडियो");
  panel(v.name || "वीडियो तैयार है", [film, el("p", {className:"hint", textContent:`${clock(v.dur)}, ${Videos.mb(v.size)}।` + (r ? " वीडियो डाउनलोड भी हो गया है।" : "") + " ये फ़ाइलें वाले हिस्से में \"मेरे वीडियो\" में भी रहेगा।"}),
    still ? el("div", {className:"thumb"}, el("img", {src:still, alt:"थंबनेल"}), el("div", {}, el("b", {textContent:"थंबनेल भी तैयार है"}), el("a", {className:"btn", href:still, download:clean + ".jpg", textContent:"थंबनेल डाउनलोड करो"}), el("button", {textContent:"दूसरा थंबनेल चुनो", onclick:() => thumbsPanel(v)}))) : "",
    el("div", {className:"chips"}, el("a", {className:"btn main", href:src, download:(v.name || "video").replace(/[^\p{L}\p{M}\p{N} _-]/gu, "").trim() + ".mp4", textContent:"डाउनलोड करो"}), navigator.canShare ? el("button", {textContent:"शेयर करो", onclick:() => shareVideo(src, clean)}) : "", el("button", {textContent:"YouTube का टाइटल और विवरण", onclick:() => youtubePanel(v)}), el("button", {textContent:"Shorts बनाओ", onclick:() => { openVideoStory(v); shortsPanel(); }}), el("button", {textContent:"अगला एपिसोड", onclick:() => { openVideoStory(v); nextEpisode(); }}), el("button", {textContent:"कहानी में बदलाव करो", onclick:() => { openVideoStory(v); $("panel").close(); view("rows"); tab("story"); }}), el("button", {textContent:"कहानी की TXT", onclick:() => txtOf(v)}), v.auto ? el("button", {textContent:"एक और बनाओ", onclick:autoPanel}) : "")]);
  film.play().catch(() => {}); $("panel").addEventListener("close", () => film.pause(), {once:true});
}
async function videoList(box){
  const list = el("ul", {className:"stories"}), all = await Videos.all(); if (!all.length) return box.replaceChildren(el("p", {className:"hint", textContent:"अभी कोई वीडियो नहीं बना। बनते ही यहाँ दिखेगा, और अधूरा रह जाए तो यहीं से आगे चलेगा।"}));
  for (const v of all){
    const ok = v.status === "done", busy = v.id === Videos.live;
    const o = el("button", {className:"open", disabled:busy, onclick:async () => {
      if (ok){ o.lastChild.textContent = "खुल रहा है…"; const b = await Videos.open(v).catch(() => null); if (!b){ toast("इस वीडियो के टुकड़े ब्राउज़र में नहीं मिले। \"वीडियो बनाओ\" से फिर बनाओ।"); return videoList(box); } o.lastChild.textContent = Videos.note(v); return showMade(v, URL.createObjectURL(b)); }
      if (v.auto){ if (!AI.ready() && v.part < v.parts) return autoPanel(); autoRun(v); return autoPanel(); }
      openVideoStory(v); await Videos.save(v); make();
    }}, el("b", {textContent:v.name || "वीडियो"}), el("span", {textContent:Videos.note(v)}));
    const face = el("img", {className:"mini", alt:""}); face.hidden = true; Assets.get("thumb:" + v.id).then(b => { if (b){ const u = URL.createObjectURL(b); face.onload = face.onerror = () => URL.revokeObjectURL(u); face.src = u; face.hidden = false; } });
    let sure = false; const d = el("button", {className:"ic", title:"हटाओ", disabled:busy, onclick:async () => { if (!sure){ sure = true; d.replaceChildren("पक्का?"); d.classList.remove("ic"); return; } await Videos.del(v); if (auto.job?.id === v.id) auto.job = null; videoList(box); }}, icon("del")); d.setAttribute("aria-label", (v.name || "वीडियो") + " हटाओ");
    list.append(el("li", {}, face, o, el("button", {textContent:ok ? "देखो" : "आगे चलाओ", disabled:busy, onclick:() => o.click()}), el("button", {textContent:"TXT", title:"कहानी की टेक्स्ट फ़ाइल", onclick:() => txtOf(v)}), d));
  }
  box.replaceChildren(list, el("p", {className:"hint", textContent:`ये सब इसी ब्राउज़र में रखे हैं${all.some(v => v.size) ? `, कुल ${Videos.mb(all.reduce((n, v) => n + (v.size || 0), 0))}` : ""}। वीडियो हटाने से उसकी कहानी नहीं हटती।`}));
}

/* ---------- ऑडियो से कहानी ---------- */
const heard = {file:null, script:true, people:2, size:null, text:""};
const speaksText = b => b.type === "line" && !b.mute && /[\p{L}\p{N}]/u.test(b.say);
function audioPanel(){
  const err = el("p", {className:"bad", role:"alert"}), body = el("div"), size = () => heard.script ? heard.size || "base" : "small";
  const paint = () => {
    const chipsOf = (list, v, f) => { const c = el("div", {className:"chips"}); for (const [k, t] of list){ const b = el("button", {textContent:t, onclick:() => { f(k); paint(); }}); b.setAttribute("aria-pressed", k === v); c.append(b); } return c; };
    const parts = [h3("1. ऑडियो"), el("div", {className:"chips"}, el("button", {className:heard.file ? "" : "main", onclick:async () => { const f = await choose("audio/*,video/mp4"); if (f){ heard.file = f; heard.url && URL.revokeObjectURL(heard.url); heard.url = URL.createObjectURL(f); paint(); } }}, icon("mic"), heard.file ? "दूसरी फ़ाइल चुनो" : "ऑडियो फ़ाइल चुनो"))];
    if (heard.file) parts.push(el("p", {textContent:heard.file.name}), el("audio", {controls:true, src:heard.url}));
    parts.push(h3("2. किसने क्या बोला"), chipsOf([[true, "मेरे पास स्क्रिप्ट है"], [false, "स्क्रिप्ट नहीं है"]], heard.script, v => { heard.script = v; }));
    if (heard.script){ const has = items.some(speaksText), t = el("textarea", {rows:6, value:heard.text, spellcheck:false, placeholder:"राजू: नमस्ते मोहित!\nमोहित: अरे राजू, कैसे हो?", oninput:() => { heard.text = t.value; }}); parts.push(el("label", {className:"f"}, has ? "स्क्रिप्ट पेस्ट करो। खाली छोड़ोगे तो अभी खुली कहानी ली जाएगी।" : "स्क्रिप्ट पेस्ट करो", t), el("p", {className:"hint", textContent:"ऐप सुनकर हर लाइन को सही जगह से मिलाएगा। थोड़े बहुत शब्द अलग हों तो भी चलेगा।"})); }
    else parts.push(el("div", {className:"line"}, "कितने लोग बोल रहे हैं", chipsOf([1, 2, 3, 4, 5].map(n => [n, String(n)]), heard.people, v => { heard.people = v; })), el("p", {className:"hint", textContent:"ऐप बोली हुई बात खुद लिखेगा और आवाज़ें अलग करने की कोशिश करेगा। शब्दों और बोलने वाले में गलती हो सकती है, बाद में लाइन पर बदल सकते हो। स्क्रिप्ट हो तो नतीजा कहीं बेहतर आता है।"}));
    if (heard.script) parts.push(el("div", {className:"line"}, "सुनने की क्वालिटी", chipsOf([["base", "हल्की, 80 MB"], ["small", "अच्छी, 250 MB"]], size(), v => { heard.size = v; })));
    parts.push(el("p", {className:"hint", textContent:(heard.script ? "पहले हल्की चलाओ, वो करीब तीन गुना तेज़ है। लाइनें ठीक न बैठें तो अच्छी चुनो। मॉडल" : "250 MB का मॉडल") + " बस पहली बार डाउनलोड होता है। ऑडियो इसी कंप्यूटर पर रहता है, कहीं अपलोड नहीं होता। एक बार में 60 मिनट तक।"}), err, el("div", {className:"chips"}, el("button", {className:"main", textContent:"सुनकर कहानी बनाओ", disabled:!heard.file, onclick:go})));
    body.replaceChildren(...parts);
  };
  async function go(){
    err.textContent = ""; let list = null;
    if (heard.script){ list = heard.text.trim() ? Story.parse(heard.text) : copy(items); if (!list.some(speaksText)){ err.textContent = "स्क्रिप्ट में कोई डायलॉग नहीं है। हर लाइन ऐसे लिखो: राजू: नमस्ते!"; return; } }
    let off = false; const bar = el("progress", {max:1, value:0}), note = el("p", {textContent:"ऑडियो खुल रहा है…"}); subBack = () => { off = true; ListenEngine.stop(); rows(); };
    body.replaceChildren(h3("काम चल रहा है"), note, bar, el("p", {className:"hint", textContent:"इस दौरान ये पन्ना खुला रखो।"}), el("div", {className:"chips"}, el("button", {textContent:"रद्द करो", onclick:() => { off = true; ListenEngine.stop(); paint(); }})));
    const on = (f, t) => { if (!off){ bar.value = f; note.textContent = t; } };
    try {
      const a = await ListenEngine.open(heard.file); if (off) return;
      const segs = await ListenEngine.hear(a, size(), on); if (off) return; on(.9, "लाइनें मिलाई जा रही हैं…");
      if (list){
        const lines = list.filter(speaksText), got = await ListenEngine.align(a, segs, lines); let none = 0, guess = 0;
        for (let i = 0; i < lines.length; i++){
          const g = got[i], l = lines[i]; for (const k of ["rec", "rate", "vol", "pause"]) delete l[k];
          if (g.span){ l.rec = await Assets.add(ListenEngine.cut(a, g.span)); if (g.guessed) guess++; } else none++;
          if (i % 5 === 0) on(.92 + .08 * i / lines.length, `टुकड़े कट रहे हैं: ${i + 1} / ${lines.length}`); if (off) return;
        }
        done(list, `${lines.length - none} लाइनों पर आपका ऑडियो लग गया।` + (ListenEngine.api.sure < .35 ? " पर ऑडियो और स्क्रिप्ट कम मिले, इसलिए सब लाइनें सुनकर देख लो।" : "") + (guess ? ` ${guess} लाइनें अंदाज़े से मिलाई हैं, उन्हें सुनकर देख लेना।` : "") + (none ? ` ${none} लाइनें ऑडियो में नहीं मिलीं, वो ऐप की आवाज़ में बोलेंगी।` : ""));
      } else {
        const u = ListenEngine.units(a, segs); if (!u.length) throw new Error("इस ऑडियो में साफ़ बोली हुई बात नहीं मिली।");
        who(a, u, ListenEngine.voices(a, u, heard.people));
      }
    } catch (e){ if (off || e.message === "cancel") return; console.error(e); paint(); err.textContent = /[\u0900-\u097f]/.test(e.message) ? e.message : "ऑडियो सुनते समय दिक्कत आई। फिर से कोशिश करो, या हल्की क्वालिटी चुनो।"; }
  }
  function who(a, u, v){
    subBack = () => rows(); const all = CharacterEngine.list().map(c => c.name), pool = {true:["मीना", "प्रिया", "गुड़िया", "दादी"], false:["राजू", "मोहित", "श्याम", "चाचा", "दादाजी"]}, used = [];
    const names = v.groups.map(g => { const n = [...pool[g.high], ...all].find(x => all.includes(x) && !used.includes(x)) || ""; used.push(n); return n; });
    const list = el("div", {className:"list"}, ...v.groups.map((g, i) => el("div", {}, el("button", {className:"ic", title:"ये आवाज़ सुनो", onclick:async () => { AudioEngine.unlock(); AudioEngine.preview(await AudioEngine.decode(ListenEngine.cut(a, g.sample))); }}, icon("play")), el("label", {className:"f pickrow"}, `आवाज़ ${i + 1}, ${g.count} बार`, el("select", {onchange:e => { names[i] = e.target.value; }}, el("option", {value:"", textContent:"कहानी सुनाने वाला"}), ...all.map(n => el("option", {value:n, textContent:n, selected:n === names[i]})))))));
    body.replaceChildren(h3("कौन सी आवाज़ किसकी है"), el("p", {className:"hint", textContent:"बटन दबाकर आवाज़ सुनो और किरदार चुनो।"}), list, el("div", {className:"chips"}, el("button", {className:"main", textContent:"कहानी बनाओ", onclick:async e => { e.target.disabled = true; const out = []; for (const x of ListenEngine.join(u, v.of)) out.push({type:"line", who:names[x.of], say:x.text, action:"", rec:await Assets.add(ListenEngine.cut(a, x.span))}); done(out, `${out.length} लाइनें बन गईं। शब्द और बोलने वाले एक बार देख लेना।`); }})));
  }
  function done(list, msg){
    guessActions(list); list = Auto.stage(list); if (!set.sound){ set.sound = true; store(); keep("stickman-settings-at", String(Date.now())); }
    newStory(heard.file.name.replace(/\.[^.]+$/, "").slice(0, 40), list); heard.text = ""; view("rows"); subBack = null; tab("story"); toast(msg); say(msg);
  }
  sub("ऑडियो से बनाओ", [body], () => rows()); paint();
}

/* ---------- कमांड पैलेट (Ctrl+K) ---------- */
function commandPalette(){
  const list = [
    ...TABS.map(([k, t]) => ({g:"हिस्से", t, run:() => tab(k)})),
    {g:"काम", t:"AI से पूरा वीडियो बनाओ", run:autoPanel},
    {g:"काम", t:"AI से कहानी लिखवाओ", run:promptPanel},
    {g:"काम", t:"वीडियो बनाओ (MP4)", run:make},
    {g:"काम", t:"ड्राफ़्ट वीडियो (जल्दी)", run:draftMovie},
    {g:"काम", t:"नया किरदार बनाओ", run:() => CharacterPage.open()},
    {g:"काम", t:"फ़ोटो से चलता किरदार", run:() => CharacterPage.open(null, "", "photo")},
    {g:"काम", t:"ऑडियो से कहानी बनाओ", run:audioPanel},
    {g:"काम", t:"बोलकर कहानी लिखो", run:dictate},
    {g:"काम", t:"कहानी की फ़ाइल एक्सपोर्ट करो", run:exportStory},
    {g:"काम", t:"डार्क / लाइट मोड बदलो", run:() => { apply("dark", !set.dark); redraw(); }},
    {g:"काम", t:"मदद और शॉर्टकट", run:help},
    ...stories.slice(0, 20).map(s => ({g:"कहानियाँ", t:s.name, run:() => { openStory(s); tab("story"); }})),
    ...CharacterEngine.list().slice(0, 30).map(c => ({g:"किरदार", t:c.name, run:() => CharacterPage.open(c.id)})),
  ];
  const q = el("input", {type:"text", placeholder:"क्या करना है? (टैब, कहानी, किरदार, काम खोजो…)", spellcheck:false}), box = el("div", {className:"list"});
  q.setAttribute("aria-label", "कमांड खोजो");
  const drawList = () => {
    const term = Story.nfc(q.value).trim().toLowerCase();
    const hits = list.filter(x => !term || Story.nfc(x.t + " " + x.g).toLowerCase().includes(term)).slice(0, 25);
    box.replaceChildren(...(hits.length ? hits.map(x => el("button", {className:"pickrow", onclick:() => { $("panel").close(); x.run(); }}, el("small", {className:"hint", textContent:x.g + " · "}), el("span", {textContent:x.t}))) : [el("p", {className:"hint", textContent:"कुछ नहीं मिला।"})]));
  };
  q.oninput = drawList;
  q.onkeydown = e => { if (e.key === "Enter"){ const first = box.querySelector("button"); if (first){ e.preventDefault(); first.click(); } } };
  drawList();
  panel("तुरंत खोजो (Ctrl+K)", [q, box]);
  setTimeout(() => q.focus(), 0);
}

/* ---------- मदद, शॉर्टकट और बटन ---------- */
function legal(){ return [["परिचय", "about"], ["प्राइवेसी पॉलिसी", "privacy"], ["नियम", "terms"]].map(([t, p]) => el("a", {href:p + ".html", target:"_blank", rel:"noopener", textContent:t, className:"legal"})); }
const KEYS = [["Ctrl + K", "तुरंत खोजो (कमांड पैलेट)"], ["Space", "चलाओ या रोको"], ["← →", "एक सेकंड आगे पीछे"], ["Shift + ← →", "एक फ़्रेम आगे पीछे"], ["Home, End", "शुरू या आख़िर में जाओ"], ["F", "पूरी स्क्रीन"], ["Ctrl + Z, Ctrl + Y", "बदलाव हटाओ या वापस लाओ"], ["Ctrl + S", "कहानी की फ़ाइल सेव करो"], ["Enter", "नई लाइन, सामने वाले किरदार की"], ["Ctrl + Enter", "इसी लाइन से चलाओ"], ["Ctrl + D", "लाइन की नकल"], ["Alt + ↑ ↓", "लाइन ऊपर नीचे करो"], ["खाली लाइन में Backspace", "लाइन हटाओ"]];
function help(){ panel("मदद और शॉर्टकट", [el("div", {className:"chips"}, el("button", {className:"main", textContent:"30 सेकंड का गाइड", onclick:() => { $("panel").close(); guide(); }})), el("table", {}, ...KEYS.map(([k, t]) => el("tr", {}, el("th", {textContent:k}), el("td", {textContent:t})))), el("p", {className:"hint", textContent:"किसी लाइन को दबाओ, तो उसके नीचे एक्शन, भाव, कैमरा, साउंड और असर के बटन खुलते हैं। \"और\" में रिकॉर्डिंग, रफ़्तार और वॉल्यूम है।"}), el("p", {className:"hint", textContent:"आवाज़ें Kokoro की हैं और कमाई वाले वीडियो में भी चलती हैं। म्यूज़िक और साउंड इसी पेज पर बनते हैं।"})]); }
const full = () => document.fullscreenElement === $("player") ? document.exitFullscreen() : $("player").requestFullscreen().catch(() => say("पूरी स्क्रीन नहीं खुली।", true));
document.addEventListener("fullscreenchange", () => { const on = document.fullscreenElement === $("player"); $("full").replaceChildren(icon(on ? "small" : "full"), el("span", {textContent:on ? "छोटी स्क्रीन" : "पूरी स्क्रीन"})); });
addEventListener("keydown", e => {
  if (!$("charpage").hidden) return; // किरदार वाला फ़ॉर्म खुला हो तो वीडियो के शॉर्टकट बंद
  const ctrl = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
  if (ctrl && k === "k" && !$("app").hidden){ e.preventDefault(); if ($("panel").open) $("panel").close(); else commandPalette(); return; }
  if ($("app").hidden || $("panel").open) return;
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && e.target.type !== "range" && e.target.type !== "checkbox";
  const line = e.target.closest && e.target.closest("#rows li"), i = line ? +line.dataset.i : active, go = f => { e.preventDefault(); f(); };
  const seek = t => { if (mode !== "idle" && mode !== "play") return; halt(); now = Math.max(0, Math.min(T.total, t)); draw(); };
  if (ctrl && k === "z" && !e.target.closest("#story,#sub,input[type=text]")) return go(e.shiftKey ? redo : undo);
  if (ctrl && k === "y" && !e.target.closest("#story,#sub,input[type=text]")) return go(redo);
  if (ctrl && k === "s") return go(exportStory);
  if (ctrl && k === "enter" && i >= 0) return go(() => playFrom(i));
  if (ctrl && k === "d" && line) return go(() => duplicate(i));
  if (e.altKey && line && (k === "arrowup" || k === "arrowdown")) return go(() => move(i, k === "arrowup" ? -1 : 1));
  if (typing || ctrl || e.altKey) return;
  if (k === " " && e.target.tagName !== "BUTTON") go(() => { seeVideo(); play(); });
  else if (k === "arrowleft" || k === "arrowright") go(() => seek(now + (k === "arrowleft" ? -1 : 1) * (e.shiftKey ? 1 / 30 : 1)));
  else if (k === "home") go(() => seek(0)); else if (k === "end") go(() => seek(T.total));
  else if (k === "f") go(() => { showVideo(); full(); }); else if (k === "?") go(help); else if (k === "escape" && !$("sub").hidden) go(() => closeSub());
});
function view(v){
  const t = v === "text"; if (t !== $("textbox").hidden) return;
  $("textbox").hidden = !t; $("rowsbox").hidden = t; $("m-rows").setAttribute("aria-pressed", !t); $("m-text").setAttribute("aria-pressed", t);
  if (t){ $("story").value = Story.stringify(items); $("story").focus(); } else { const l = Auto.stage(items); if (l !== items && set.autofill !== false){ items = l; build(); toast("कहानी से जगह पहचानकर सीन जोड़ दिए।"); } rows(); }
}
// किरदार सेव, हटा या उसका नाम बदला
function charactersChanged(rename){
  if (rename){
    const [a, b] = rename, swapMap = o => { if (!o || !Object.hasOwn(o, a)) return; o[b] = o[a]; delete o[a]; };
    for (const it of items){
      if (it.who === a) it.who = b;
      if (it.names) it.names = it.names.map(n => n === a ? b : n);
      if (Array.isArray(it.also)) for (const o of it.also) if (o.who === a) o.who = b;
      for (const k of ["pos", "wear", "age", "state", "hold", "goals"]) swapMap(it[k]);
    }
  }
  tray.sig = ""; refresh(); if (tabNow === "cast") cards();
}
function boot(){
  $("app").hidden = false;
  for (const [k, t] of TABS){ const b = el("button", {onclick:() => tab(k)}, icon(k === "ai" ? "ai2" : k), el("span", {textContent:t})); b.dataset.t = k; $("rail").append(b); }
  $("rail").append(el("button", {id:"moretab", onclick:moreSheet}, icon("more"), el("span", {textContent:"और"}))); $("moretab").setAttribute("aria-pressed", false); $("m-auto").onclick = () => setMode(true); $("m-hand").onclick = () => setMode(false); $("startnew").append(icon("plus")); $("startnew").onclick = startSheet; $("panel").onclick = e => { if (e.target === $("panel")) $("p-close").click(); };
  $("who").onclick = () => { const b = Cloud.card(); b.classList.add("bare"); panel("आपका खाता", [b]); }; Cloud.face($("who"));
  for (const [id, i, t] of [["undo", "undo"], ["redo", "redo"], ["loop", "loop"], ["ai-make", "ai", "AI से वीडियो बनाओ"], ["b-prompt", "ai", "AI से लिखवाओ"], ["b-paste", "paste", "कहानी पेस्ट करो"], ["b-ready", "book", "तैयार कहानी"], ["b-audio", "mic", "ऑडियो से बनाओ"]]){ $(id).replaceChildren(icon(i)); if (t) $(id).append(el("span", {textContent:t})); }
  $("full").replaceChildren(icon("full"), el("span", {textContent:"पूरी स्क्रीन"}));
  $("m-rows").onclick = () => view("rows"); $("m-text").onclick = $("b-paste").onclick = () => view("text"); $("b-prompt").onclick = promptPanel; $("ai-make").onclick = autoPanel; $("b-ready").onclick = ready; $("b-audio").onclick = audioPanel;
  $("story").oninput = e => { // टेक्स्ट में रिकॉर्डिंग और फ़ोटो नहीं दिखतीं, इसलिए वही लाइन मिलने पर उन्हें वापस जोड़ते हैं
    const was = items.slice(); items = Story.parse(e.target.value);
    for (const it of items){
      const m = it.type === "line" ? was.find(o => o.type === "line" && (o.rec || o.sfx?.startsWith("own:")) && o.who === it.who && o.say === it.say) : it.type === "scene" ? was.find(o => o.type === "scene" && o.scene === it.scene && (o.bg || o.mine || o.pos || o.props || o.wear || o.age || o.state || o.hold)) : null;
      if (!m) continue;
      if (it.type === "line"){ if (m.rec) it.rec = m.rec; if (m.mask) it.mask = m.mask; if (!it.sfx && m.sfx?.startsWith("own:")) it.sfx = m.sfx; }
      else for (const k of ["bg", "bg0", "vid", "zoom", "mine", "pos", "props", "wear", "age", "state", "hold"]) if (it[k] === undefined && m[k] !== undefined) it[k] = m[k];
    }
    active = -1; buildSoon();
  };
  $("story").onpaste = e => { const m = extras(e.clipboardData?.getData("text") || ""), s = stories.find(x => x.id === sid); if (m.music){ s.music = m.music; if (set.automusic){ set.music = m.music; store(); } } };
  $("addline").onclick = () => { const l = items.filter(x => x.type === "line" && x.who), last = l[l.length - 1], other = last && l.slice().reverse().find(x => x.who !== last.who); addLine(other ? other.who : last ? last.who : "", items.length); };
  $("addscene").onclick = () => { const at = active >= 0 && active < items.length ? active + 1 : items.length; items.splice(at, 0, {type:"scene", scene:"home"}); active = -1; change(at); PICK.scene(items[at], at); };
  for (const [id, i, f] of [["rethink", "dice", rethink], ["aithink", "ai", thinkButton], ["dictate", "mic", dictate]]){ $(id).append(icon(i)); $(id).onclick = f; } $("family").onclick = familyPanel; $("fromphoto").onclick = () => CharacterPage.open(null, "", "photo"); $("central").onclick = () => Library.open(); Object.assign(PICK, placePicks(), {scene:scenePick, become:becomePick, big:bigPick}); $("appfull").append(icon("full")); $("appfull").onclick = fullApp; $("appfull").hidden = !appFull.can() || matchMedia("(display-mode: standalone)").matches;
  $("autoact").onclick = autoActions; $("undo").onclick = undo; $("redo").onclick = redo; $("gallery").onclick = galleryPanel; $("newchar").onclick = () => CharacterPage.open(); $("find").oninput = cards;
  $("title").oninput = e => { stories.find(x => x.id === sid).name = e.target.value.trim() || "बिना नाम"; saveStories(); };
  $("seek").oninput = e => { halt(); now = e.target.value / 1000 * T.total; draw(); }; $("play").onclick = play; $("make").onclick = make; $("full").onclick = full; $("stage").ondblclick = full; $("stage").onclick = e => { if (e.detail === 1) stageTap(e); };
  $("loop").onclick = () => { set.loop = !set.loop; store(); ui(); }; $("tlbtn").onclick = () => { set.tl = !set.tl; store(); ui(); };
  Assets.onready = () => { CharacterPage.repaint(); faces.clear(); tray.sig = ""; if (mode === "idle" && T){ draw(); rows(); } };
  addEventListener("storage", e => { // किरदार दूसरे टैब में बदला
    if (e.key === "stickman-rename" && e.newValue) CharacterEngine.reload(), charactersChanged(JSON.parse(e.newValue));
    if (e.key === "stickman-library"){ CharacterEngine.reload(); charactersChanged(); }
  });
  addEventListener("dragover", e => { if (e.dataTransfer?.types.includes("Files")) e.preventDefault(); }); addEventListener("drop", e => { if (e.dataTransfer?.files.length){ e.preventDefault(); importFile(e.dataTransfer.files[0]); } });
  addEventListener("resize", () => document.querySelectorAll(".say").forEach(grow));
  store(); const fresh = !keep("stickman-guide") && (!Array.isArray(stories) || !stories.length) && !navigator.webdriver;
  if (!Array.isArray(stories) || !stories.length){ const was = load("stickman-items", null), txt = keep("stickman-story"); stories = [{id:uid(), name:was || txt ? "मेरी कहानी" : TEMPLATES[0][0], items:Array.isArray(was) ? was : Story.parse(txt || TEMPLATES[0][1]), at:Date.now(), ...(was || txt ? {} : {seed:true})}]; }
  const startTab = new URLSearchParams(location.search).get("tab");
  openStory(stories.find(s => s.id === keep("stickman-current")) || stories[0]); tab(TABS.some(x => x[0] === startTab) ? startTab : "story");
  if (fresh) setTimeout(guide, 700);
  if (document.fonts) Promise.all(["400 24px Kalam", "700 24px Kalam", '700 24px "Baloo 2"', "700 24px Mukta"].map(w => document.fonts.load(w, "राजू"))).then(() => mode === "idle" && draw()).catch(() => {});
}
boot(); AudioEngine.tidy().catch(() => {}); Cloud.start();
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
