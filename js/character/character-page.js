"use strict";
/* किरदार बनाने का फ़ॉर्म: इसी पेज के अंदर, बाईं पट्टी के बगल में खुलता है। चुनने के लिए ड्रॉपडाउन की जगह तस्वीरें। */
const CharacterPage = (() => {
  let now = null; // खुला हुआ फ़ॉर्म: {L, saved, from, dirty(), paint}
  const open = (id, name, auto1) => { CharacterEngine.reload(); const c = id && CharacterEngine.list().find(x => x.id === id); start(c ? {...c} : {...CharacterEngine.randomOf("man"), name:name || "", id:undefined}, c ? c.name : null, false, auto1); };
  const hide = () => { $("app").classList.remove("making"); $("charpage").hidden = true; $("charpage").replaceChildren(); now = null; };
  const back = () => { const {from} = now; leave(); tab(from); };
  // बिना सेव किए निकलो, तो काम खोता नहीं: "वापस लाओ" से फ़ॉर्म वैसा ही खुल जाता है
  function leave(){ if (!now) return; $("charpage").classList.remove("puppet"); const {L, saved, from, dirty} = now, lost = dirty(); hide(); if (lost) toast("किरदार सेव नहीं किया था।", () => { start(L, saved, true); now.from = from; }); }
  addEventListener("beforeunload", e => { if (now && now.dirty()) e.preventDefault(); });
  const GROUPS = [
    ["beast", "जीव", [["beast", "इंसान या कोई जीव", "full"]]],
    ["head", "सिर", [["head", "सिर कैसा हो", "bust"], ["skin", "चेहरे का रंग", "color"]]],
    ["hair", "बाल", [["hair", "बाल", "bust"], ["hairColor", "बालों का रंग", "color"]]],
    ["eye", "आँख और नाक", [["face", "चेहरे का आकार", "bust"], ["eyes", "आँखें", "bust"], ["brows", "भौंहें", "bust"], ["nose", "नाक", "bust"], ["ears", "कान", "bust"], ["cheeks", "गाल", "bust"]]],
    ["face", "चेहरा", [["beard", "दाढ़ी मूँछ", "bust"], ["glasses", "चश्मा या मास्क", "bust"], ["tilak", "माथे पर", "bust"], ["jewel", "गहने", "bust"]]],
    ["hat", "टोपी", [["hat", "सिर पर", "bust"]]],
    ["dress", "कपड़े", [["outfit", "कपड़े", "full"], ["color", "कपड़ों और नाम का रंग", "free"], ["pattern", "कपड़े का डिज़ाइन", "full"], ["bottom", "नीचे क्या पहने", "full"], ["bottomColor", "नीचे का रंग", "color"], ["shoes", "जूते", "full"]]],
    ["body", "शरीर", [["size", "कद", "full"], ["body", "बनावट", "full"], ["build", "हाथ पैर", "full"], ["hands", "हथेली", "full"], ["belly", "पेट", "full"], ["posture", "कमर", "full"], ["gait", "चाल", "full"], ["aid", "सहारा", "full"], ["stroke", "लाइन का ढंग", "full"], ["ink", "लाइन का रंग", "color"]]],
    ["extra", "पंख और जादू", [["back", "पीठ पर", "full"], ["aura", "चमक", "full"], ["legs", "पैर या पूँछ", "full"], ["arms", "हाथ", "full"]]],
    ["held", "हाथ में", [["held", "हाथ में", "full"]]],
    ["trait", "स्वभाव", [["trait", "स्वभाव कैसा हो", "full"]]],
  ];
  function start(look, saved, dirty = false, auto1 = ""){
    const root = $("charpage"), from = tabNow, thumbs = []; halt(); tab("cast"); // पट्टी में "किरदार" चुना दिखे
    const L = CharacterEngine.complete(look);
    now = {L, saved, from, dirty:() => dirty, paint:() => paint()}; root.hidden = false; $("app").classList.add("making");
    const big = el("canvas", {width:520, height:720, className:"big"}), err = el("p", {className:"bad", role:"alert"}), name = el("input", {type:"text", value:L.name || "", maxLength:20, placeholder:"जैसे: राजू", oninput:() => { L.name = name.value; err.textContent = ""; dirty = true; if (byName) fromName(); }});
    // नया किरदार: नाम लिखते ही रूप और आवाज़ अपने आप। कुछ खुद चुना तो ऑटोमेटिक रुक जाता है
    let byName = saved === null; const fromName = () => { const n = name.value.trim(); if (!n) return; const {name:_, id:__, at:___, auto:____, photo:_____, ...o} = CharacterEngine.guess(n); Object.assign(L, o); dirty = true; paint(); voice(); }, seal = () => { autoBtn.setAttribute("aria-pressed", byName); handBtn.setAttribute("aria-pressed", !byName); };
    const autoBtn = el("button", {textContent:"ऑटोमेटिक (नाम से)", onclick:() => { byName = true; seal(); fromName(); }}), handBtn = el("button", {textContent:"मैनुअल", onclick:() => { byName = false; seal(); }});
    const cartoon = el("button", {onclick:async () => { const f = await choose("image/*"); if (!f) return; cartoon.disabled = true; err.textContent = ""; try { const r = await fromPhoto(f, t => { cartoon.lastChild.textContent = t; }); const {name:_, ...o} = r.o; change(o); voice(); toast(r.ai ? "फ़ोटो देखकर रूप बन गया। जो ठीक न लगे वो बदल लो।" : "फ़ोटो से रंग ले लिए। पूरा रूप चाहिए तो सेटिंग में Gemini की मुफ़्त key जोड़ो।"); } catch (e){ err.textContent = explainAI(e); } cartoon.disabled = false; cartoon.lastChild.textContent = "फ़ोटो से कार्टून बनाओ"; }}, icon("photo"), el("span", {textContent:"फ़ोटो से कार्टून बनाओ"})); cartoon.title = "फ़ोटो सिर्फ़ उसी AI को जाती है जिसकी key आपने जोड़ी है";
    // पूरी फ़ोटो चलने वाला किरदार बन जाती है: हाथ, पैर, सिर अलग अलग हिलते हैं
    const rigBox = el("div", {className:"chips"}), usePuppet = p => { change({puppet:p, beast:"none", photo:""}); rigUI(); if (!name.value.trim()) name.focus(); }, rigUI = () => { root.classList.toggle("puppet", !!L.puppet); rigBox.replaceChildren(...[el("button", {className:L.puppet ? "" : "main2", onclick:() => PuppetPage.open(L, usePuppet)}, icon("photo"), L.puppet ? "दूसरी फ़ोटो" : "फ़ोटो को ही चलता किरदार बनाओ"), L.puppet ? el("button", {textContent:"जोड़ ठीक करो", onclick:() => PuppetPage.again(L, usePuppet)}) : null, L.puppet ? el("button", {textContent:"फ़ोटो हटाओ", onclick:() => { delete L.puppet; change({}); rigUI(); }}) : null].filter(Boolean));
      if (L.puppet){ const seg = el("div", {className:"seg"}), box = el("div", {className:"line grade"}, "फ़ोटो की क्वालिटी", seg), now = L.puppet.q || "high"; for (const [k, g] of Object.entries(Puppet.GRADES)){ const b = el("button", {textContent:g[0], title:`${g[2]} KB तक`, onclick:async () => { if (b.getAttribute("aria-pressed") === "true") return; [...seg.children].forEach(x => { x.disabled = true; }); try { const p = await Puppet.regrade(L.puppet, k), f = await Assets.read(p.img); change({puppet:p}); rigUI(); toast(`${g[0]} क्वालिटी: ${Math.round((f?.size || 0) / 1024)} KB। "सेव करो" दबाओ, फिर वीडियो में देखो।`); } catch (e){ err.textContent = explainAI(e); rigUI(); } }}); b.setAttribute("aria-pressed", k === now); seg.append(b); } rigBox.append(box); } };
    const type = el("select", {}, ...CharacterEngine.TYPES.map(([v, t]) => el("option", {value:v, textContent:t})));
    const change = patch => { byName = false; seal(); Object.assign(L, patch); dirty = true; paint(); };
    const roll = () => { const {name:_, id:__, ...o} = CharacterEngine.randomOf(type.value); delete L.puppet; change(o); rigUI(); voice(); };
    const saveBtn = el("button", {className:"main", textContent:"सेव करो", onclick:() => {
      L.name = Story.nfc(name.value).trim(); const e = CharacterEngine.nameError(L.name, L.id); if (e){ err.textContent = e; name.focus(); return; }
      if (!CharacterEngine.put(L)){ err.textContent = "ब्राउज़र में जगह भर गई, सेव नहीं हुआ। फ़ोटो वाला कोई पुराना किरदार हटाकर फिर कोशिश करो।"; return; }
      const was = saved && saved !== L.name ? [saved, L.name] : null; if (was) keep("stickman-rename", JSON.stringify([...was, Date.now()]));
      dirty = false; back(); charactersChanged(was); toast(`${L.name} सेव हो गया।`);
    }});
    const delBtn = el("button", {textContent:"हटाओ", hidden:saved === null, onclick:() => { const undo = CharacterEngine.remove(L.id); dirty = false; back(); charactersChanged(); toast(`${saved} को हटा दिया।`, () => { undo(); charactersChanged(); }); }});
    const backBtn = el("button", {className:"ic", title:"वापस", onclick:() => back()}, icon("back")); backBtn.setAttribute("aria-label", "वापस");

    // दिख रही तस्वीरें ही बनाते हैं, बाकी पास आने पर
    const seen = new IntersectionObserver(es => es.forEach(e => { const c = e.target; c.near = e.isIntersecting; if (c.near && c.old !== false) c.paint(); }), {rootMargin:"300px"});
    const pick = (k, mode, list) => {
      const g = el("div", {className:"tiles " + mode});
      for (const [v, t] of list){
        const b = el("button", {className:"tile", onclick:() => change({[k]:v, ...(k === "head" ? {photo:""} : {}), ...(k === "beast" && v !== "none" ? {skin:CharacterEngine.BASE.skin} : {})})}); b.dataset.k = k; b.dataset.v = v;
        if (mode === "color") b.append(el("i", {className:"dot", style:`background:${v}`}), el("span", {textContent:t}));
        else { const cv = el("canvas", mode === "bust" ? {width:150, height:150} : {width:130, height:170}); thumbs.push(cv); seen.observe(cv); cv.paint = () => { cv.old = false; CharacterEngine.portrait(cv, {...L, [k]:v, ...(k === "beast" && v !== "none" ? {skin:CharacterEngine.BASE.skin} : {}), ...(k === "head" ? {photo:""} : {}), ...(k === "hair" || k === "glasses" || k === "beard" ? {hat:"none"} : {}), ...(k === "head" ? {hat:"none", glasses:"none"} : {}), ...(k === "beard" ? {glasses:"none"} : {})}, {bust:mode === "bust", act:k === "gait" ? "walk" : ""}); }; b.append(cv, el("span", {textContent:t})); }
        g.append(b);
      }
      return g;
    };
    /* फ़ोटो वाला सिर */
    const photoBox = el("div", {className:"photo"});
    let src = null, box = null, tol = 40, clean = true;
    const cut = el("canvas", {className:"cut"});
    async function setPhoto(f){ if (!f) return; try { src = await createImageBitmap(f); } catch { err.textContent = "ये फ़ोटो नहीं खुली। JPG या PNG चुनो।"; return; } box = null; clean = true; apply(); photoUI(); }
    function apply(){
      if (!src) return;
      const b = box || [0, 0, 1, 1], sw = Math.max(1, b[2] * src.width), sh = Math.max(1, b[3] * src.height), k = Math.min(1, 260 / Math.max(sw, sh)), w = Math.max(1, Math.round(sw * k)), h = Math.max(1, Math.round(sh * k));
      const c = el("canvas", {width:w, height:h}), x = c.getContext("2d", {willReadFrequently:true}); x.imageSmoothingQuality = "high"; x.drawImage(src, b[0] * src.width, b[1] * src.height, sw, sh, 0, 0, w, h);
      const d = x.getImageData(0, 0, w, h), a = d.data;
      if (clean){ // किनारों से शुरू करके एक जैसे रंग वाला पिछला हिस्सा हटाता है; बीच का चेहरा नहीं छूता
        const seen = new Uint8Array(w * h), q = [], near = (i, j) => Math.hypot(a[i] - a[j], a[i + 1] - a[j + 1], a[i + 2] - a[j + 2]);
        for (let i = 0; i < w; i++) q.push([i, i]); for (let y = 0; y < h * .75; y++) q.push([y * w, y * w], [y * w + w - 1, y * w + w - 1]);
        while (q.length){ const [p, from] = q.pop(); if (seen[p]) continue; if (a[p * 4 + 3] > 8 && (near(p * 4, from * 4) > tol * .5 || near(p * 4, 0) > tol * 2.2 && near(p * 4, (w - 1) * 4) > tol * 2.2)) continue; seen[p] = 1; const X = p % w; if (X) q.push([p - 1, p]); if (X < w - 1) q.push([p + 1, p]); if (p >= w) q.push([p - w, p]); if (p < w * (h - 1)) q.push([p + w, p]); }
        for (let p = 0; p < w * h; p++) if (seen[p]) a[p * 4 + 3] = 0;
      }
      let x0 = w, x1 = -1, y0 = h, y1 = -1; for (let y = 0; y < h; y++) for (let X = 0; X < w; X++) if (a[(y * w + X) * 4 + 3] > 20){ x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      if (x1 < 0){ clean = false; return apply(); }
      x.putImageData(d, 0, 0); const o = el("canvas", {width:x1 - x0 + 1, height:y1 - y0 + 1}); o.getContext("2d").drawImage(c, -x0, -y0);
      const u = o.toDataURL("image/webp", .82); change({photo:u.startsWith("data:image/webp") ? u : o.toDataURL("image/png")}); setTimeout(paint, 120);
    }
    function showCut(){ const k = Math.min(1, 300 / Math.max(src.width, src.height)); cut.width = Math.round(src.width * k); cut.height = Math.round(src.height * k); const x = cut.getContext("2d"); x.drawImage(src, 0, 0, cut.width, cut.height); if (box){ x.fillStyle = "rgba(21,24,31,.55)"; const [a, b, w, h] = [box[0] * cut.width, box[1] * cut.height, box[2] * cut.width, box[3] * cut.height]; x.beginPath(); x.rect(0, 0, cut.width, cut.height); x.rect(a, b, w, h); x.fill("evenodd"); x.strokeStyle = "#ffd23f"; x.lineWidth = 3; x.strokeRect(a, b, w, h); } }
    cut.onpointerdown = e => { cut.setPointerCapture(e.pointerId); const r = cut.getBoundingClientRect(), at = ev => [Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)), Math.max(0, Math.min(1, (ev.clientY - r.top) / r.height))], [x, y] = at(e); cut.onpointermove = ev => { const [a, b] = at(ev); box = [Math.min(a, x), Math.min(b, y), Math.abs(a - x), Math.abs(b - y)]; showCut(); }; cut.onpointerup = () => { cut.onpointermove = null; if (box && (box[2] < .05 || box[3] < .05)) box = null; showCut(); apply(); }; };
    function photoUI(){
      photoBox.replaceChildren(el("div", {className:"chips"}, el("button", {onclick:async () => setPhoto(await choose("image/*"))}, icon("photo"), L.photo || src ? "दूसरी फ़ोटो चुनो" : "सिर की जगह फ़ोटो लगाओ"), L.photo ? el("button", {textContent:"फ़ोटो हटाओ", onclick:() => { src = null; change({photo:""}); photoUI(); }}) : null), el("p", {className:"hint", textContent:"फ़ोटो काटी नहीं जाती, पूरा सिर दिखता है। वो इसी ब्राउज़र में रहती है, कहीं अपलोड नहीं होती।"}));
      if (src){ showCut(); photoBox.append(cut, el("p", {className:"hint", textContent:"फ़ोटो में और चीज़ें हों, तो माउस से खींचकर सिर्फ़ सिर वाला हिस्सा चुनो, बाल और टोपी समेत।"}), el("label", {className:"check"}, el("input", {type:"checkbox", checked:clean, onchange:e => { clean = e.target.checked; apply(); }}), "फ़ोटो के पीछे का रंग हटाओ"), el("label", {className:"f"}, "कितना हटाना है", el("input", {type:"range", min:10, max:110, value:tol, oninput:e => { tol = +e.target.value; apply(); }}))); }
      if (L.photo) photoBox.append(el("label", {className:"f"}, "सिर का साइज़", el("input", {type:"range", min:.6, max:2, step:.05, value:L.photoSize, oninput:e => change({photoSize:+e.target.value})})));
    }
    /* आवाज़ */
    const voiceBox = el("div");
    function voice(){
      const seg = (k, list) => { const s = el("div", {className:"chips"}); for (const [v, t] of list) s.append(el("button", {textContent:t, onclick:() => { L[k] = v; dirty = true; voice(); }})), s.lastChild.setAttribute("aria-pressed", L[k] === v); return s; };
      const kinds = el("div", {className:"chips"}); for (const [v, t] of CharacterEngine.VOICE_TYPES){ const on = L.voice === v.voice && Math.abs(L.pitch - v.pitch) < .005 && L.vfx === (v.vfx || "none"), k = el("button", {textContent:t, onclick:() => { Object.assign(L, {vfx:"none", ...v}); dirty = true; voice(); }}); k.setAttribute("aria-pressed", on); kinds.append(k); }
      const hear = el("button", {textContent:"आवाज़ सुनो", onclick:async () => {
        AudioEngine.unlock(); hear.disabled = true;
        try { const c = await AudioEngine.make({voice:L.voice, pitch:L.pitch, speed:1, text:`नमस्ते, मेरा नाम ${name.value.trim() || "स्टिकमैन"} है।`}, t => { hear.textContent = t; }); if (c) AudioEngine.preview(c.buffer); } catch (e){ err.textContent = explain(e); }
        hear.disabled = false; hear.textContent = "आवाज़ सुनो";
      }}, icon("play"));
      voiceBox.replaceChildren(el("h3", {textContent:"तैयार आवाज़ें"}), kinds, el("h3", {textContent:"किसकी आवाज़"}), seg("voice", AudioEngine.VOICES), el("label", {className:"f"}, "भारी या पतली", el("input", {type:"range", min:.65, max:1.5, step:.01, value:L.pitch, oninput:e => { L.pitch = +e.target.value; dirty = true; }})), el("h3", {textContent:"असर"}), seg("vfx", CharacterEngine.OPTIONS.vfx), el("div", {className:"chips"}, hear));
    }
    const jump = el("nav", {className:"jump"}), list = el("div", {className:"groups"});
    for (const [id, title, rows] of GROUPS){
      const s = el("section", {id:"g-" + id}, el("h2", {textContent:title}));
      if (id === "head") s.append(photoBox);
      for (const [k, t, mode] of rows){ if (rows.length > 1) s.append(el("h3", {textContent:t})); s.append(mode === "free" ? pick(k, "color", CharacterEngine.COLORS.map(c => [c, ""]).concat([["#2d3947", ""], ["#c2452d", ""], ["#d6336c", ""], ["#b25a00", ""]])) : pick(k, mode, CharacterEngine.OPTIONS[k])); if (mode === "free") s.append(el("label", {className:"f"}, "या अपना रंग", el("input", {type:"color", value:L.color, oninput:e => change({color:e.target.value})}))); }
      list.append(s); jump.append(el("button", {textContent:title, onclick:() => s.scrollIntoView({behavior:"smooth", block:"start"})}));
    }
    const vs = el("section", {id:"g-voice"}, el("h2", {textContent:"आवाज़"}), voiceBox); list.append(vs); jump.append(el("button", {textContent:"आवाज़", onclick:() => vs.scrollIntoView({behavior:"smooth"})}));
    let due = 0; function paint(){ cancelAnimationFrame(due); due = requestAnimationFrame(() => { thumbs.forEach(c => { c.old = true; if (c.near) c.paint(); }); root.querySelectorAll(".tile").forEach(b => b.setAttribute("aria-pressed", String(L[b.dataset.k]).toLowerCase() === b.dataset.v.toLowerCase() && !(b.dataset.k === "head" && L.photo))); }); }
    root.replaceChildren(el("div", {className:"me"}, el("div", {className:"head"}, backBtn, el("h2", {textContent:saved === null ? "नया किरदार" : "किरदार बदलो"})), big, el("label", {className:"f"}, "नाम", name), el("div", {className:"seg mode"}, autoBtn, handBtn), el("div", {className:"roll"}, el("label", {className:"f"}, "किस टाइप का", type), el("button", {onclick:roll}, icon("dice"), "रैंडम बनाओ")), rigBox, cartoon, err, el("div", {className:"chips"}, saveBtn, delBtn, saved === null ? null : el("button", {textContent:"लाइब्रेरी में अपलोड", onclick:() => { if (dirty) return void (err.textContent = "पहले सेव करो, फिर अपलोड करो।"); Library.upload(L.id); }}), el("button", {textContent:"फ़ोटो डाउनलोड", onclick:() => { const c = el("canvas", {width:900, height:1300}); CharacterEngine.portrait(c, L); c.toBlob(b => save(b, (name.value.trim() || "stickman") + ".png")); }}))), el("div", {className:"make"}, jump, list));
    photoUI(); rigUI(); voice(); paint(); seal(); if (look.puppet) CharacterEngine.photosReady([look]).then(() => now && paint()); if (auto1 === "photo") PuppetPage.open(L, usePuppet); Live(big, t => CharacterEngine.portrait(big, L, {t, wave:t % 5 < 2.2}));
    if (saved === null) name.focus();
  }
  return {open, leave, repaint:() => { if (now) now.paint(); }};
})();
