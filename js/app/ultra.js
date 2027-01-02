"use strict";
/* Stickman v33 Ultra UI/UX Suite:
   - Unified Ultra Hub (2,144+ searchable live items across UltraCatalog + StudioCatalog)
   - Live Beat Minimap / Story Outliner
   - FX & Overlays Bar (particles, frames, HUDs, ticker text)
   - Pose Studio (60fps live previewer for all 24 new procedural poses)
   - Live Teleprompter / Table-Read Mode
   - Multi-Track Audio Mixer Panel
   - Bulk Script Studio (Find & Replace + batch tag editor)
   - Render Quality & Size Calculator
   - Markdown / Fountain / Teleprompter TXT / Cast CSV exporters
   - Floating Desktop Quick Action Dock */
const StudioUltra = (() => {
  const UI_KEY = "stickman-ultra-ui";
  let uiPrefs = {minimap:true, dock:true, ...(load(UI_KEY, {}) || {})};
  const saveUi = () => keep(UI_KEY, JSON.stringify(uiPrefs));

  let hubScope = "ultra"; // "ultra" | "pro" | "all"
  let hubCat = "all";
  let hubQuery = "";
  let hubLimit = 120;
  let poseRaf = 0;

  const totalCount = () => ((typeof UltraCatalog !== "undefined" ? UltraCatalog.count() : 0) + (typeof StudioCatalog !== "undefined" ? StudioCatalog.count() : 0));

  function stopPoseLoop(){ if (poseRaf){ cancelAnimationFrame(poseRaf); poseRaf = 0; } }

  /* ---- Unified Ultra Hub (2,144+ items) ---- */
  function openHub(cat, scope){
    stopPoseLoop();
    if (typeof UltraCatalog === "undefined") return toast("UltraCatalog लोड नहीं हुआ।");
    if (scope) hubScope = scope;
    if (cat) hubCat = cat;
    hubLimit = 120;
    const p = $("panel"); if (p) p.classList.add("pro-wide");

    const search = el("input", {type:"text", className:"pro-search", value:hubQuery, placeholder:"2,144+ फ़ीचर्स खोजो… (भांगड़ा, vhs, petals, matrix, retro8bit, #tag)"});
    search.setAttribute("aria-label", "Ultra फ़ीचर्स खोजो");
    const meta = el("span", {className:"pro-meta"});
    const scopeBar = el("div", {className:"u-scopes"});
    const catBar = el("div", {className:"pro-cats"});
    const grid = el("div", {className:"pro-grid"});
    const moreBtn = el("button", {className:"pro-more", textContent:"और दिखाओ…", hidden:true});

    const getPool = () => {
      const u = typeof UltraCatalog !== "undefined" ? UltraCatalog.ALL : [];
      const s = typeof StudioCatalog !== "undefined" ? StudioCatalog.ALL : [];
      if (hubScope === "pro") return s;
      if (hubScope === "all") return [...u, ...s];
      return u;
    };
    const getCats = () => {
      if (hubScope === "pro") return StudioCatalog?.CATS || [];
      if (hubScope === "all") return [...(UltraCatalog?.CATS || []), ...(StudioCatalog?.CATS || [])];
      return UltraCatalog?.CATS || [];
    };

    function renderGrid(){
      const pool = getPool(), q = hubQuery.trim().toLowerCase();
      let list = hubCat === "all" ? pool : pool.filter(x => x.cat === hubCat);
      if (q) list = list.filter(x => (x.name + " " + (x.desc || "") + " " + x.id + " " + x.kind).toLowerCase().includes(q));
      meta.textContent = `${list.length} / ${pool.length}`;
      const show = list.slice(0, hubLimit);
      grid.replaceChildren(...(show.length ? show.map(item =>
        el("button", {className:"pro-card", onclick:() => {
          if (item.id.startsWith("u:")) UltraCatalog.apply(item);
          else if (typeof StudioCatalog !== "undefined") StudioCatalog.apply(item);
          syncFxBar();
          if (typeof StudioPro !== "undefined") StudioPro.syncDirector();
          renderMinimap();
        }},
          el("b", {textContent:item.name}),
          el("span", {textContent:item.desc || ""}),
          el("span", {className:"pro-tag", textContent:item.kind})
        )
      ) : [el("p", {className:"hint", textContent:"कोई मैच नहीं मिला। दूसरा शब्द लिखो।"})]));
      moreBtn.hidden = list.length <= hubLimit;
      moreBtn.textContent = `और दिखाओ (${list.length - hubLimit} बाकी)`;
    }

    function renderCats(){
      const pool = getPool(), cats = getCats();
      const items2 = [["all", "सब", pool.length], ...cats.map(([k, n]) => [k, n, pool.filter(x => x.cat === k).length])];
      catBar.replaceChildren(...items2.map(([k, label, cnt]) => {
        const b = el("button", {className:"pro-cat", onclick:() => { hubCat = k; hubLimit = 120; renderCats(); renderGrid(); }}, label, el("small", {textContent:String(cnt)}));
        b.setAttribute("aria-pressed", String(hubCat === k));
        return b;
      }));
    }

    function renderScopes(){
      const uLen = typeof UltraCatalog !== "undefined" ? UltraCatalog.count() : 0;
      const pLen = typeof StudioCatalog !== "undefined" ? StudioCatalog.count() : 0;
      scopeBar.replaceChildren(...[
        ["ultra", `🚀 Ultra नया (${uLen})`],
        ["pro", `⚡ v32 Pro (${pLen})`],
        ["all", `🌐 सब एक साथ (${uLen + pLen})`],
      ].map(([sk, lbl]) => {
        const b = el("button", {className:"u-scope", textContent:lbl, onclick:() => { hubScope = sk; hubCat = "all"; hubLimit = 120; renderScopes(); renderCats(); renderGrid(); }});
        b.setAttribute("aria-pressed", String(hubScope === sk));
        return b;
      }));
    }

    const tools = el("div", {className:"chips"},
      el("button", {className:"main", textContent:"🕺 पोज़ स्टूडियो", onclick:poseStudio}),
      el("button", {textContent:"📜 टेलीप्रॉम्प्टर", onclick:teleprompter}),
      el("button", {textContent:"🎚️ मिक्सर", onclick:mixerPanel}),
      el("button", {textContent:"🛠️ बल्क एडिट", onclick:bulkPanel}),
      el("button", {textContent:"🧮 रेंडर कैल्क", onclick:renderCalc})
    );

    search.oninput = () => { hubQuery = search.value; hubLimit = 120; renderGrid(); };
    moreBtn.onclick = () => { hubLimit += 120; renderGrid(); };
    renderScopes(); renderCats(); renderGrid();
    panel(`Stickman Ultra Hub (${totalCount()} कुल लाइव फ़ीचर्स)`, [
      el("div", {className:"pro-top"}, search, meta),
      scopeBar, tools, catBar, grid, moreBtn,
    ]);
    setTimeout(() => search.focus(), 40);
  }

  /* ---- Live FX & Overlays Bar ---- */
  function syncFxBar(){
    const pt = $("u-particles"), fr = $("u-frame"), ov = $("u-overlay"), tx = $("u-lowertxt");
    if (pt) pt.value = set.particles || "none";
    if (fr) fr.value = set.frame || "none";
    if (ov) ov.value = set.overlay || "none";
    if (tx && document.activeElement !== tx) tx.value = set.lowertext || "";
  }

  function mountFxBar(){
    const player = $("player");
    if (!player || $("u-fxbar") || typeof OverlayEngine === "undefined") return;
    const mkSel = (id, label, list, key) => {
      const s = el("select", {id, onchange:e => { set[key] = e.target.value; store(); draw(); }},
        ...list.map(([v, n]) => el("option", {value:v, textContent:n}))
      );
      s.setAttribute("aria-label", label);
      return el("label", {}, label, s);
    };
    const ltxt = el("input", {id:"u-lowertxt", type:"text", placeholder:"टिकर टेक्स्ट…", value:set.lowertext || "", oninput:e => { set.lowertext = e.target.value; store(); draw(); }});
    ltxt.setAttribute("aria-label", "टिकर टेक्स्ट");
    const clr = el("button", {className:"u-mini", textContent:"साफ़", title:"पार्टिकल, फ़्रेम, HUD बंद करो", onclick:() => { set.particles = "none"; set.frame = "none"; set.overlay = "none"; store(); syncFxBar(); draw(); toast("सब ओवरले बंद।"); }});
    const bar = el("div", {id:"u-fxbar", className:"u-fxbar"},
      mkSel("u-particles", "पार्टिकल", OverlayEngine.PARTICLES, "particles"),
      mkSel("u-frame", "फ़्रेम", OverlayEngine.FRAMES, "frame"),
      mkSel("u-overlay", "HUD", OverlayEngine.OVERLAYS, "overlay"),
      ltxt,
      clr
    );
    player.append(bar);
    syncFxBar();
  }

  /* ---- Live Beat Minimap / Story Outliner ---- */
  function renderMinimap(){
    const box = $("u-minimap");
    if (!box) return;
    box.hidden = !uiPrefs.minimap || !Array.isArray(items) || !items.length;
    if (box.hidden) return;
    box.replaceChildren(...items.map((it, i) => {
      const kind = it.type === "scene" ? "scene" : it.who ? "line" : "narr";
      const label = it.type === "scene" ? `सीन: ${it.scene}` : `${it.who || "सूत्रधार"}: ${(it.say || "").slice(0, 32)}`;
      return el("button", {
        className:`u-mm-dot ${kind}${i === active ? " active" : ""}`,
        title:`#${i + 1} ${label}`,
        onclick:() => {
          tab("story");
          if (typeof selectRow === "function") selectRow(i, true);
          if (it.type === "line" && typeof peek === "function") peek(i);
          renderMinimap();
        }
      });
    }));
  }

  function mountMinimap(){
    const rowsbox = $("rowsbox");
    if (!rowsbox || $("u-minimap")) return;
    const mm = el("div", {id:"u-minimap", className:"u-minimap"});
    mm.setAttribute("aria-label", "कहानी बीट मिनीमैप");
    rowsbox.insertBefore(mm, rowsbox.firstChild);
    renderMinimap();
  }

  /* ---- Pose Studio (60fps live preview of 24 new poses) ---- */
  function poseStudio(){
    stopPoseLoop();
    const list = typeof UltraPoses !== "undefined" ? UltraPoses.DEFS : [];
    if (!list.length) return toast("UltraPoses लोड नहीं हुआ।");
    let sel = list[0][0], spd = 1;
    const p = $("panel"); if (p) p.classList.add("pro-wide");
    const c = el("canvas", {width:280, height:320, className:"u-pose-cv"});
    const nameOut = el("b", {textContent:list[0][1]});
    const grid = el("div", {className:"u-pose-grid"});
    const renderBtns = () => grid.replaceChildren(...list.map(([id, n]) => {
      const b = el("button", {className:"u-pose-btn", textContent:n, onclick:() => { sel = id; nameOut.textContent = n; renderBtns(); }});
      b.setAttribute("aria-pressed", String(sel === id));
      return b;
    }));
    const spdRng = el("input", {type:"range", min:0.3, max:2, step:0.1, value:1, oninput:e => { spd = +e.target.value; }});
    spdRng.setAttribute("aria-label", "एनीमेशन स्पीड");
    const applyBtn = el("button", {className:"main", textContent:"चुनी लाइन पर लागू करो", onclick:() => {
      const at = active >= 0 && items[active]?.type === "line" ? active : items.findIndex(x => x.type === "line" && x.who);
      if (at < 0) return toast("पहले कोई किरदार वाली लाइन चुनो।");
      items[at].action = sel; items[at].hand = 1;
      change(at); peek(at); toast(`नई पोज़ लगी: ${nameOut.textContent}`);
    }});
    renderBtns();
    panel("पोज़ स्टूडियो — 24 नए प्रोसीजरल पोज़", [
      el("div", {className:"chips"}, nameOut, applyBtn, el("label", {className:"check"}, el("span", {textContent:"रफ़्तार"}), spdRng), el("button", {textContent:"← Ultra Hub", onclick:() => { stopPoseLoop(); openHub("poses"); }})),
      el("div", {className:"u-pose-wrap"}, c, grid),
    ]);
    const g = c.getContext("2d");
    const look = (T?.cast?.[0]) || (typeof CharacterEngine !== "undefined" ? CharacterEngine.BASE : {});
    let t0 = performance.now();
    const frame = nowMs => {
      if (!$("panel")?.open || !c.isConnected){ stopPoseLoop(); return; }
      const t = ((nowMs - t0) / 1000) * spd;
      g.clearRect(0, 0, c.width, c.height);
      g.fillStyle = "#f7f8fc"; g.fillRect(0, 0, c.width, c.height);
      g.strokeStyle = "#d5d9e3"; g.beginPath(); g.moveTo(24, 276); g.lineTo(256, 276); g.stroke();
      const pose = MovementEngine.action(sel, t) || MovementEngine.idle(t, 0);
      try {
        CharacterEngine.draw(g, {x:140, ground:276, z:0.9, dir:1, pose, look, name:"", font:"Mukta,sans-serif", face:{mood:"happy", open:.2, t, q:t, act:sel, moving:false, dist:0, blink:(t % 3.2) < .12}});
      } catch {}
      poseRaf = requestAnimationFrame(frame);
    };
    poseRaf = requestAnimationFrame(frame);
  }

  /* ---- Live Teleprompter / Table-Read Mode ---- */
  function teleprompter(){
    stopPoseLoop();
    if ($("panel")?.open) $("panel").close();
    $("u-prompter")?.remove();
    let playing = false, wpm = 120, fsz = 38, raf = 0, last = 0;
    const scroller = el("div", {className:"u-tp-scroll"});
    for (const it of items){
      if (it.type === "scene") scroller.append(el("div", {className:"u-tp-scene", textContent:`सीन: ${Story.label?.(Story.SCENES, it.scene) || it.scene}`}));
      else if (it.type === "line") scroller.append(el("p", {className:"u-tp-line"}, it.who ? el("span", {className:"u-tp-who", textContent:it.who}) : null, it.say || ""));
    }
    const playBtn = el("button", {className:"main", textContent:"▶ चलाओ", onclick:() => {
      playing = !playing; playBtn.textContent = playing ? "⏸ रोको" : "▶ चलाओ";
      if (playing){ last = performance.now(); raf = requestAnimationFrame(step); } else cancelAnimationFrame(raf);
    }});
    const wpmOut = el("span", {textContent:`${wpm} WPM`});
    const wpmIn = el("input", {type:"range", min:40, max:260, step:10, value:wpm, oninput:e => { wpm = +e.target.value; wpmOut.textContent = `${wpm} WPM`; }});
    const fszIn = el("input", {type:"range", min:24, max:64, step:2, value:fsz, oninput:e => { fsz = +e.target.value; wrap.style.setProperty("--tp-size", fsz + "px"); }});
    const mirBtn = el("button", {textContent:"↔ मिरर", onclick:() => wrap.classList.toggle("mirror")});
    const closeBtn = el("button", {textContent:"✕ बंद करो", onclick:() => { cancelAnimationFrame(raf); wrap.remove(); }});
    const wrap = el("div", {id:"u-prompter"},
      el("div", {className:"u-tp-bar"}, playBtn, el("label", {}, wpmOut, wpmIn), el("label", {}, "फ़ॉन्ट", fszIn), mirBtn, el("button", {textContent:"↑ ऊपर", onclick:() => { scroller.scrollTop = 0; }}), closeBtn),
      el("div", {className:"u-tp-guide"}),
      scroller
    );
    const step = ts => {
      if (!playing || !wrap.isConnected) return;
      const dt = (ts - last) / 1000; last = ts;
      scroller.scrollTop += dt * (wpm * 0.46) * (fsz / 38);
      raf = requestAnimationFrame(step);
    };
    document.body.append(wrap);
  }

  /* ---- Multi-Track Audio Mixer Panel ---- */
  function mixerPanel(){
    stopPoseLoop();
    const mk = (lbl, key, max = 1) => {
      const out = el("span", {textContent:Math.round((+(set[key] ?? .5)) * 100) + "%"});
      const r = el("input", {type:"range", min:0, max, step:0.05, value:+(set[key] ?? .5), oninput:e => { set[key] = +e.target.value; out.textContent = Math.round(set[key] * 100) + "%"; store(); }});
      return el("div", {className:"u-mixer-row"}, el("b", {textContent:lbl}), r, out);
    };
    const tg = (lbl, key) => {
      const cb = el("input", {type:"checkbox", checked:set[key] !== false, onchange:e => { set[key] = e.target.checked; store(); }});
      return el("label", {className:"check"}, cb, el("span", {textContent:lbl}));
    };
    const sfxSample = Object.keys((typeof UltraCatalog !== "undefined" && UltraCatalog.SFX2) || {});
    panel("मल्टी-ट्रैक ऑडियो मिक्सर", [
      mk("🎵 म्यूज़िक वॉल्यूम", "musicvol", 1),
      mk("🔊 SFX वॉल्यूम", "sfxvol", 1.2),
      mk("🌧️ एम्बिएंस वॉल्यूम", "ambvol", 1),
      el("div", {className:"chips"}, tg("बोलते समय डक करो", "duck"), tg("स्टीरियो पैन", "stereo"), tg("YouTube -14 LUFS", "loudness"), tg("ऑटो SFX", "autosfx"), tg("एम्बिएंस चालू", "ambience")),
      el("div", {className:"pro-sb-sec", textContent:"नए v33 साउंड तुरंत टेस्ट करो"}),
      el("div", {className:"pro-pads"}, ...sfxSample.slice(0, 12).map(k => el("button", {className:"pro-pad", onclick:() => { AudioEngine.unlock(); AudioEngine.sound(k).then(b => AudioEngine.preview(b)); }}, el("span", {textContent:UltraCatalog.SFX2[k]}), el("small", {textContent:k})))),
      el("div", {className:"chips"}, el("button", {className:"main", textContent:"⏹ बंद", onclick:() => AudioEngine.stop()}), el("button", {textContent:"← Ultra Hub", onclick:() => openHub("audio2")}))
    ]);
  }

  /* ---- Bulk Script Studio ---- */
  function bulkPanel(){
    stopPoseLoop();
    const findIn = el("input", {type:"text", placeholder:"खोजें (शब्द या नाम)"});
    const repIn = el("input", {type:"text", placeholder:"इस से बदलें"});
    const fieldSel = el("select", {}, ...[["action", "एक्शन"], ["mood", "भाव"], ["sfx", "SFX"], ["tone", "लहजा"], ["cam", "कैमरा"]].map(([v, n]) => el("option", {value:v, textContent:n})));
    const valIn = el("input", {type:"text", placeholder:"जैसे: bhangra / happy / rimshot"});
    const scopeSel = el("select", {}, ...[["all", "सभी लाइनें"], ["first3", "पहली 3 लाइनें"], ["last3", "आख़िरी 3 लाइनें"], ["odd", "विषम लाइनें"], ["even", "सम लाइनें"]].map(([v, n]) => el("option", {value:v, textContent:n})));

    panel("बल्क स्क्रिप्ट स्टूडियो", [
      el("h3", {textContent:"Find & Replace (सभी लाइनें)"}),
      el("div", {className:"u-form-grid"}, el("label", {}, "खोजो", findIn), el("label", {}, "बदलो", repIn)),
      el("button", {className:"main", textContent:"सभी जगह बदलो", onclick:() => {
        const f = findIn.value; if (!f) return toast("खोजने वाला शब्द लिखो।");
        let n = 0; for (const it of items) if (it.type === "line" && it.say?.includes(f)){ it.say = it.say.split(f).join(repIn.value); n++; }
        if (n){ refresh(); toast(`${n} लाइनों में बदल दिया।`, undo); } else toast("कोई मैच नहीं मिला।");
      }}),
      el("h3", {textContent:"बैच टैग लगाओ"}),
      el("div", {className:"u-form-grid"}, el("label", {}, "फ़ील्ड", fieldSel), el("label", {}, "मान", valIn), el("label", {}, "रेंज", scopeSel)),
      el("div", {className:"chips"},
        el("button", {className:"main", textContent:"लागू करो", onclick:() => {
          const val = valIn.value.trim(); if (!val) return toast("मान लिखो।");
          applyBulk(fieldSel.value, val, scopeSel.value);
        }}),
        el("button", {textContent:"← Ultra Hub", onclick:() => openHub("workflows")})
      )
    ]);
  }

  function applyBulk(field, val, scope){
    const lineIdxs = items.map((x, i) => x.type === "line" ? i : -1).filter(i => i >= 0);
    let pick = lineIdxs;
    if (scope === "first3" || scope === "0") pick = lineIdxs.slice(0, 3);
    else if (scope === "last3" || scope === "1") pick = lineIdxs.slice(-3);
    else if (scope === "odd" || scope === "2") pick = lineIdxs.filter((_, k) => k % 2 === 0);
    else if (scope === "even" || scope === "3") pick = lineIdxs.filter((_, k) => k % 2 === 1);
    for (const i of pick){ items[i][field] = val; if (field === "action") items[i].hand = 1; }
    refresh(); toast(`${pick.length} लाइनों पर ${field}=${val} लागू।`, undo);
  }

  /* ---- Render Quality & Size Calculator ---- */
  function renderCalc(){
    stopPoseLoop();
    const dur = Math.max(1, +(T?.total || 60));
    const [w0, h0] = SHAPES[set.shape] || [1280, 720];
    const q = +set.quality || 1, fps = +set.fps || 30;
    const w = Math.round(w0 * q), h = Math.round(h0 * q), frames = Math.round(dur * fps);
    const bps = q > 1 ? 12e6 : q < 0.7 ? 2.5e6 : 6e6;
    const mb = (((bps + 128e3) / 8) * dur / 1048576).toFixed(1);
    const estSec = Math.max(4, Math.round(frames / 55));
    panel("रेंडर साइज़ व समय कैलकुलेटर", [
      el("div", {className:"pro-kpis"},
        el("div", {className:"pro-kpi"}, el("strong", {textContent:`${w}×${h}`}), el("small", {textContent:"आउटपुट रिज़ॉल्यूशन"})),
        el("div", {className:"pro-kpi"}, el("strong", {textContent:`${fps} fps`}), el("small", {textContent:"फ़्रेम रेट"})),
        el("div", {className:"pro-kpi"}, el("strong", {textContent:String(frames)}), el("small", {textContent:"कुल फ़्रेम्स"})),
        el("div", {className:"pro-kpi"}, el("strong", {textContent:`~${mb} MB`}), el("small", {textContent:"अनुमानित फ़ाइल साइज़"})),
        el("div", {className:"pro-kpi"}, el("strong", {textContent:`~${mmss(estSec)}`}), el("small", {textContent:"अनुमानित समय"}))
      ),
      el("p", {className:"hint", textContent:"असली साइज़ और समय आपके ब्राउज़र व CPU/GPU स्पीड पर निर्भर करता है। 0.5x ड्राफ़्ट से तेज़ टेस्ट करें।"}),
      el("div", {className:"chips"},
        el("button", {className:"main", textContent:"अभी वीडियो बनाओ", onclick:() => { $("panel").close(); make(); }}),
        el("button", {textContent:"ड्राफ़्ट टेस्ट", onclick:() => { $("panel").close(); draftMovie(); }}),
        el("button", {textContent:"← Ultra Hub", onclick:() => openHub("exports2")})
      )
    ]);
  }

  /* ---- Extra Exporters ---- */
  function exportMD(){
    const title = stories.find(x => x.id === sid)?.name || "Stickman Story";
    const lines = [`# ${title}`, "", `> Duration: ${clock(T.total || 0)} | Cast: ${(T.names || []).join(", ")}`, ""];
    for (const it of items){
      if (it.type === "scene") lines.push(`## सीन: ${Story.label?.(Story.SCENES, it.scene) || it.scene}`);
      else if (it.type === "line") lines.push(`- **${it.who || "सूत्रधार"}**: ${it.say}${it.action ? ` _[${it.action}]_` : ""}`);
    }
    save(new Blob([lines.join("\n")], {type:"text/markdown;charset=utf-8"}), fileName("md"));
    toast("Markdown स्क्रिप्ट डाउनलोड हो गई।");
  }
  function exportFountain(){
    const title = stories.find(x => x.id === sid)?.name || "Stickman Story";
    const lines = [`Title: ${title}`, "Credit: Created with Stickman Studio Ultra", ""];
    for (const it of items){
      if (it.type === "scene") lines.push("", `INT./EXT. ${String(it.scene || "SCENE").toUpperCase()} - ${String(it.light || "DAY").toUpperCase()}`, "");
      else if (it.type === "line") lines.push(it.who ? `${it.who.toUpperCase()}\n${it.say}\n` : `${it.say}\n`);
    }
    save(new Blob([lines.join("\n")], {type:"text/plain;charset=utf-8"}), fileName("fountain"));
    toast("Fountain स्क्रीनप्ले डाउनलोड हो गई।");
  }
  function exportPrompter(){
    const lines = items.filter(x => x.type === "line").map(x => `${x.who ? x.who + ": " : ""}${x.say}`);
    save(new Blob([lines.join("\n\n")], {type:"text/plain;charset=utf-8"}), fileName("txt").replace(/\.txt$/, "-teleprompter.txt"));
    toast("टेलीप्रॉम्प्टर टेक्स्ट डाउनलोड हो गया।");
  }
  function exportCastCSV(){
    const esc = v => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const rows = [["Name", "Role", "Voice", "VoiceFX", "Outfit", "Color"]];
    for (const n of T.names || []){
      const c = CharacterEngine.get(n) || {};
      rows.push([n, c.role || "", c.voice || "", c.vfx || "", c.outfit || "", c.color || ""]);
    }
    save(new Blob(["\uFEFF" + rows.map(r => r.map(esc).join(",")).join("\n")], {type:"text/csv;charset=utf-8"}), fileName("csv").replace(/\.csv$/, "-cast.csv"));
    toast("कास्ट रोस्टर CSV डाउनलोड हो गई।");
  }

  /* ---- Floating Desktop Quick Action Dock ---- */
  function mountDock(){
    if ($("u-dock")) return;
    const dock = el("div", {id:"u-dock", hidden:!uiPrefs.dock},
      el("button", {textContent:"🚀", title:"Ultra Hub (Ctrl+Shift+U)", onclick:() => openHub()}),
      el("button", {textContent:"🕺", title:"पोज़ स्टूडियो", onclick:poseStudio}),
      el("button", {textContent:"📜", title:"टेलीप्रॉम्प्टर", onclick:teleprompter}),
      el("button", {textContent:"🎚️", title:"ऑडियो मिक्सर", onclick:mixerPanel}),
      el("button", {textContent:"🛠️", title:"बल्क एडिट", onclick:bulkPanel}),
      el("button", {textContent:"🧮", title:"रेंडर कैल्क", onclick:renderCalc}),
      el("button", {textContent:"✕", title:"डॉक छुपाओ", onclick:() => { uiPrefs.dock = false; saveUi(); dock.hidden = true; toast("Ultra Hub से वापस चालू कर सकते हो।"); }})
    );
    document.body.append(dock);
  }

  /* ---- Command Dispatcher for UltraCatalog ---- */
  function runCmd(act){
    if (act === "poseStudio") return poseStudio();
    if (act === "teleprompter") return teleprompter();
    if (act === "mixer") return mixerPanel();
    if (act === "bulk") return bulkPanel();
    if (act === "renderCalc") return renderCalc();
    if (act === "toggleMinimap"){ uiPrefs.minimap = !uiPrefs.minimap; saveUi(); renderMinimap(); return toast(uiPrefs.minimap ? "बीट मिनीमैप चालू" : "बीट मिनीमैप बंद"); }
    if (act === "toggleDock"){ uiPrefs.dock = !uiPrefs.dock; saveUi(); const d = $("u-dock"); if (d) d.hidden = !uiPrefs.dock; return toast(uiPrefs.dock ? "क्विक डॉक चालू" : "क्विक डॉक बंद"); }
    if (act === "exportMD") return exportMD();
    if (act === "exportFountain") return exportFountain();
    if (act === "exportPrompter") return exportPrompter();
    if (act === "exportCastCSV") return exportCastCSV();
    if (act === "openAll") return openHub("all", "all");
    if (act === "trimSpaces"){ for (const it of items) if (it.type === "line" && it.say) it.say = it.say.replace(/\s+/g, " ").trim(); refresh(); return toast("एक्स्ट्रा स्पेस साफ़ हो गए।", undo); }
    if (act === "autoCamMix"){
      const cams = ["wide", "medium", "close", "over", "zoomin", "pan"];
      let k = 0; for (const it of items) if (it.type === "line") it.cam = cams[k++ % cams.length];
      refresh(); return toast("हर लाइन पर अलग कैमरा एंगल लग गया।", undo);
    }
    if (act.startsWith("batchMood:")) return applyBulk("mood", act.split(":")[1], "all");
    if (act.startsWith("clearAll:")){ const f = act.split(":")[1]; for (const it of items) if (it.type === "line") delete it[f]; refresh(); return toast(`सब लाइनों से ${f} हटा दिया।`, undo); }
    if (act.startsWith("bulk:")){ const [, field, val, sc] = act.split(":"); return applyBulk(field, val, sc); }
    return toast("Ultra कमांड: " + act);
  }

  function boot(){
    const bar = document.querySelector(".bar");
    if (bar && !$("u-hub")){
      const btn = el("button", {id:"u-hub", className:"u-btn", title:"Stickman Ultra Hub (Ctrl+Shift+U)", onclick:() => openHub("all", "all")},
        "🚀", el("span", {className:"u-txt", textContent:"Ultra"}), el("span", {className:"u-cnt", textContent:String(totalCount())})
      ); btn.setAttribute("aria-label", "Stickman Ultra Hub");
      const anchor = $("pro-hub") || $("ai-make") || $("make");
      if (anchor) bar.insertBefore(btn, anchor); else bar.append(btn);
    }
    mountFxBar();
    mountMinimap();
    mountDock();
    $("panel")?.addEventListener("close", stopPoseLoop);
    addEventListener("keydown", e => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "u"){ e.preventDefault(); openHub("all", "all"); }
    });
    const obsTarget = $("stats");
    if (obsTarget && typeof MutationObserver !== "undefined"){
      new MutationObserver(() => renderMinimap()).observe(obsTarget, {childList:true, characterData:true, subtree:true});
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else setTimeout(boot, 0);

  return {openHub, poseStudio, teleprompter, mixerPanel, bulkPanel, renderCalc, syncFxBar, renderMinimap, exportMD, exportFountain, exportPrompter, exportCastCSV, runCmd, totalCount, boot};
})();
