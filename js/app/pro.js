"use strict";
/* Stickman v32 Studio Pro: 1,084-item Hub, Live SFX Soundboard, Visual Director Bar,
   Side-by-Side Split Mode, Playback Speed/Skip, Story Analyzer, Storage Dashboard,
   Snapshots, VTT/CSV/Screenplay Exporters, and Live Rail Badges. */
const StudioPro = (() => {
  const PREF_KEY = "stickman-pro-prefs";
  const SNAP_KEY = "stickman-pro-snaps";
  const RECENT_KEY = "stickman-pro-recent";
  const DEF_PREF = {zen:false, split:false, uiscale:1, contrast:false, slim:false, dense:false, calm:false, speed:1, accent:null};
  const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];
  const SAFES = ["none", "thirds", "shorts", "reels", "yt", "tv"];
  const SAFE_LABEL = {none:"गाइड बंद", thirds:"3×3 ग्रिड", shorts:"Shorts", reels:"Reels", yt:"YouTube", tv:"TV Safe"};

  let prefs = {...DEF_PREF, ...(load(PREF_KEY, {}) || {})};
  let hubCat = "all";
  let hubQuery = "";
  let hubLimit = 120;
  let attachSound = false;

  const savePrefs = () => keep(PREF_KEY, JSON.stringify(prefs));
  const getRecent = () => { const r = load(RECENT_KEY, []); return Array.isArray(r) ? r : []; };
  const addRecent = id => {
    const r = [id, ...getRecent().filter(x => x !== id)].slice(0, 24);
    keep(RECENT_KEY, JSON.stringify(r));
  };

  function setCustomAccent(skin, mark, soft){
    if (skin) document.documentElement.dataset.skin = skin;
    const root = document.documentElement.style;
    if (mark){ root.setProperty("--mark", mark); prefs.accent = {skin, mark, soft}; }
    if (soft && !document.documentElement.classList.contains("dark")) root.setProperty("--mark-soft", soft);
    else if (document.documentElement.classList.contains("dark")) root.removeProperty("--mark-soft");
    savePrefs();
  }

  function applyPrefs(d = {}){
    for (const k of ["zen", "split", "uiscale", "contrast", "slim", "dense", "calm", "speed"]){
      if (d[k] !== undefined) prefs[k] = d[k];
    }
    const h = document.documentElement, appEl = $("app");
    h.classList.toggle("zen", !!prefs.zen);
    h.classList.toggle("contrast", !!prefs.contrast);
    h.classList.toggle("slim", !!prefs.slim);
    h.classList.toggle("dense", !!prefs.dense);
    h.classList.toggle("calm", !!prefs.calm);
    const sc = Math.max(0.85, Math.min(1.4, +prefs.uiscale || 1));
    h.style.setProperty("--pro-scale", String(sc));
    h.classList.toggle("pro-scaled", Math.abs(sc - 1) > 0.01);
    if (appEl) appEl.classList.toggle("split", !!prefs.split);
    const sb = $("pro-split");
    if (sb) sb.setAttribute("aria-pressed", String(!!prefs.split));
    const spb = $("pro-speed");
    if (spb){ spb.textContent = prefs.speed + "×"; spb.classList.toggle("on", prefs.speed !== 1); }
    const szb = $("pro-safe");
    if (szb){ const z = set.safezone || "none"; szb.textContent = "⊞ " + (SAFE_LABEL[z] || z); szb.classList.toggle("on", z !== "none"); }
    if (prefs.accent && prefs.accent.skin === set.skin){
      h.style.setProperty("--mark", prefs.accent.mark);
      if (!set.dark && prefs.accent.soft) h.style.setProperty("--mark-soft", prefs.accent.soft);
      else h.style.removeProperty("--mark-soft");
    } else if (!set.dark){
      h.style.removeProperty("--mark");
      h.style.removeProperty("--mark-soft");
    }
    savePrefs();
    syncDirector();
  }

  function closeWide(){
    const p = $("panel");
    if (p) p.classList.remove("pro-wide");
  }

  function seekTo(t){
    if (!T || (mode !== "idle" && mode !== "play")) return;
    halt();
    now = Math.max(0, Math.min(T.total, t));
    draw();
  }

  function cycleSpeed(){
    const idx = SPEEDS.indexOf(+prefs.speed);
    prefs.speed = SPEEDS[(idx + 1) % SPEEDS.length];
    applyPrefs({speed:prefs.speed});
    if (mode === "play"){ const at = now; halt(); now = at; play(); }
    toast(`प्लेबैक स्पीड: ${prefs.speed}×`);
  }

  function cycleSafe(){
    const idx = SAFES.indexOf(set.safezone || "none");
    set.safezone = SAFES[(idx + 1) % SAFES.length];
    store(); applyPrefs(); draw();
    toast(`सेफ़-ज़ोन: ${SAFE_LABEL[set.safezone]}`);
  }

  function toggleSplit(){
    applyPrefs({split:!prefs.split});
    if (prefs.split && tabNow === "video") tab("story");
    draw();
    toast(prefs.split ? "साइड-बाय-साइड लाइव प्रीव्यू चालू" : "फ़ुल-विड्थ टैब मोड");
  }

  /* ---- 1,084-Item Studio Pro Hub ---- */
  function openHub(cat){
    if (typeof StudioCatalog === "undefined") return toast("कैटलॉग लोड नहीं हुआ।");
    if (cat) hubCat = cat;
    hubLimit = 120;
    const p = $("panel");
    if (p) p.classList.add("pro-wide");

    const search = el("input", {type:"text", className:"pro-search", value:hubQuery, placeholder:"1,084 फीचर्स खोजो… (जैसे: भांगड़ा, noir, shorts, slap, lofi, #tag)"}); search.setAttribute("aria-label", "Studio Pro फीचर्स खोजो");
    const meta = el("span", {className:"pro-meta"});
    const catBar = el("div", {className:"pro-cats"});
    const grid = el("div", {className:"pro-grid"});
    const moreBtn = el("button", {className:"pro-more", textContent:"और दिखाओ…", hidden:true});

    const catList = [["all", "सब", StudioCatalog.ALL.length], ["recent", "हाल के", getRecent().length], ...StudioCatalog.CATS.map(([k, n]) => [k, n, (StudioCatalog.BY_CAT[k] || []).length])];

    function renderGrid(){
      const q = hubQuery.trim().toLowerCase();
      let list;
      if (hubCat === "recent"){
        const map = new Map(StudioCatalog.ALL.map(x => [x.id, x]));
        list = getRecent().map(id => map.get(id)).filter(Boolean);
      } else {
        list = hubCat === "all" ? StudioCatalog.ALL : (StudioCatalog.BY_CAT[hubCat] || []);
      }
      if (q){
        list = list.filter(x => (x.name + " " + (x.desc || "") + " " + x.id + " " + x.kind).toLowerCase().includes(q));
      }
      meta.textContent = `${list.length} / ${StudioCatalog.ALL.length}`;
      const show = list.slice(0, hubLimit);
      grid.replaceChildren(...(show.length ? show.map(item => {
        const cls = item.kind === "theme" && item.data?.mark ? "pro-card swatch" : "pro-card";
        const btn = el("button", {className:cls, onclick:() => {
          addRecent(item.id);
          StudioCatalog.apply(item);
          if (item.kind === "cmd") return;
          if (item.kind === "grade" || item.kind === "workspace") syncDirector();
          updateBadges();
        }},
          el("b", {textContent:item.name}),
          el("span", {textContent:item.desc || ""}),
          el("span", {className:"pro-tag", textContent:item.kind})
        );
        if (item.kind === "theme" && item.data?.mark) btn.style.setProperty("--sw", item.data.mark);
        return btn;
      }) : [el("p", {className:"hint", textContent:"कोई मैच नहीं मिला। दूसरा शब्द लिखो।"})]));
      moreBtn.hidden = list.length <= hubLimit;
      moreBtn.textContent = `और दिखाओ (${list.length - hubLimit} बाकी)`;
    }

    function renderCats(){
      catBar.replaceChildren(...catList.map(([k, label, cnt]) => {
        const b = el("button", {className:"pro-cat", onclick:() => { hubCat = k; hubLimit = 120; renderCats(); renderGrid(); }}, label, el("small", {textContent:String(k === "recent" ? getRecent().length : cnt)}));
        b.setAttribute("aria-pressed", String(hubCat === k));
        return b;
      }));
    }

    search.oninput = () => { hubQuery = search.value; hubLimit = 120; renderGrid(); };
    moreBtn.onclick = () => { hubLimit += 120; renderGrid(); };

    const tools = el("div", {className:"chips"},
      el("button", {className:"main", textContent:"🔊 साउंडबोर्ड", onclick:soundboard}),
      el("button", {textContent:"📊 एनालाइज़र", onclick:analyzer}),
      el("button", {textContent:"💾 स्टोरेज", onclick:storagePanel}),
      el("button", {textContent:"🕒 स्नैपशॉट", onclick:snapshotsPanel})
    );

    renderCats(); renderGrid();
    panel(`Studio Pro Hub (${StudioCatalog.count()} फीचर्स)`, [
      el("div", {className:"pro-top"}, search, meta),
      tools,
      catBar,
      grid,
      moreBtn,
    ]);
    setTimeout(() => search.focus(), 40);
  }

  /* ---- Live SFX / Music / Ambience Soundboard ---- */
  function soundboard(){
    const p = $("panel");
    if (p) p.classList.add("pro-wide");
    const sfxNames = (typeof StudioCatalog !== "undefined" && StudioCatalog.SFX_NAMES) || {};
    const tuneNames = (typeof StudioCatalog !== "undefined" && StudioCatalog.TUNE_NAMES) || {};
    const ambNames = (typeof StudioCatalog !== "undefined" && StudioCatalog.AMB_NAMES) || {};

    const attachCb = el("input", {type:"checkbox", checked:attachSound, onchange:e => { attachSound = e.target.checked; }});
    const stopBtn = el("button", {className:"main", textContent:"⏹ बंद करो", onclick:() => { AudioEngine.stop(); toast("ऑडियो रुक गया।"); }});

    const playSfx = id => {
      AudioEngine.unlock();
      AudioEngine.sound(id).then(b => AudioEngine.preview(b)).catch(e => toast(e.message));
      if (attachSound && active >= 0 && items[active]?.type === "line"){
        items[active].sfx = id; change(active); toast(`लाइन ${active + 1} पर लगा: ${sfxNames[id] || id}`);
      }
    };
    const playTune = id => {
      AudioEngine.unlock();
      AudioEngine.tune(id).then(b => AudioEngine.preview(b)).catch(e => toast(e.message));
      toast(`म्यूज़िक प्रीव्यू: ${tuneNames[id] || id}`);
    };
    const playAmb = id => {
      AudioEngine.unlock();
      AudioEngine.sound("amb:" + id).then(b => AudioEngine.preview(b)).catch(e => toast(e.message));
      toast(`एम्बिएंस प्रीव्यू: ${ambNames[id] || id}`);
    };

    const sfxKeys = Object.keys(AudioEngine.SOUNDS || {});
    const tuneKeys = Object.keys(AudioEngine.TUNES || {});
    const ambKeys = Object.keys(AudioEngine.AMBIENT || {});

    panel("लाइव SFX और म्यूज़िक साउंडबोर्ड", [
      el("div", {className:"chips"},
        stopBtn,
        el("label", {className:"check"}, attachCb, el("span", {textContent:"क्लिक करने पर चुनी लाइन पर SFX लगाओ"})),
        el("button", {textContent:"← Hub", onclick:() => openHub("audio")})
      ),
      el("div", {className:"pro-sb-sec", textContent:`साउंड इफ़ेक्ट्स (${sfxKeys.length})`}),
      el("div", {className:"pro-pads"}, ...sfxKeys.map(k => el("button", {className:"pro-pad", onclick:() => playSfx(k)}, el("span", {textContent:sfxNames[k] || k}), el("small", {textContent:k})))),
      el("div", {className:"pro-sb-sec", textContent:`बैकग्राउंड म्यूज़िक लूप्स (${tuneKeys.length})`}),
      el("div", {className:"pro-pads"}, ...tuneKeys.map(k => el("button", {className:"pro-pad", onclick:() => playTune(k)}, el("span", {textContent:tuneNames[k] || k}), el("small", {textContent:"म्यूज़िक • " + k})))),
      el("div", {className:"pro-sb-sec", textContent:`जगह का माहौल / एम्बिएंस (${ambKeys.length})`}),
      el("div", {className:"pro-pads"}, ...ambKeys.map(k => el("button", {className:"pro-pad", onclick:() => playAmb(k)}, el("span", {textContent:ambNames[k] || k}), el("small", {textContent:"माहौल • " + k})))),
    ]);
  }

  /* ---- Story Retention & Balance Analyzer ---- */
  function analyzer(){
    const p = $("panel");
    if (p) p.classList.add("pro-wide");
    const lines = items.filter(x => x.type === "line");
    const scenes = items.filter(x => x.type === "scene");
    const words = lines.reduce((n, l) => n + (l.say || "").trim().split(/\s+/).filter(Boolean).length, 0);
    const speakers = new Map();
    const actSet = new Set();
    let longLines = [];
    for (const b of T.beats || []){
      if (b.card) continue;
      const who = b.who || "सूत्रधार";
      speakers.set(who, (speakers.get(who) || 0) + (b.dur || 0));
      if (b.action) actSet.add(b.action);
      if (b.dur > 18 && b.say) longLines.push({i:b.index, who, dur:b.dur, say:b.say.slice(0, 60)});
    }
    const maxDur = Math.max(1, ...speakers.values());
    const unknowns = [...new Set(items.filter(x => x.unknown).map(x => x.unknown))];
    const firstHook = T.beats?.[0]?.say || "";
    const hookOk = firstHook.length >= 10 && /[?!।!]|क्या|कैसे|अरे|सुनो|कभी|एक बार/i.test(firstHook);
    const actVariety = Math.min(100, Math.round((actSet.size / Math.max(1, Math.min(10, lines.length))) * 100));

    const tips = [];
    if (!scenes.length) tips.push("कहानी में अभी कोई सीन टैग नहीं है। 'सीन: घर' जोड़ने से विज़ुअल बेहतर होंगे।");
    if (!hookOk) tips.push("ओपनिंग हुक कमज़ोर है: पहली लाइन में सवाल, चौंक या ताक़तवर डायलॉग रखो।");
    if (longLines.length) tips.push(`${longLines.length} लाइनें 18 सेकंड से लंबी हैं। इन्हें तोड़ने से दर्शक जुड़े रहेंगे।`);
    if (actVariety < 40 && lines.length >= 4) tips.push("एक्शन वैरायटी कम है। 'एक्शन अपने आप' या Studio Pro Hub से नए पोज़ जोड़ो।");
    if (unknowns.length) tips.push(`${unknowns.length} शब्द समझ नहीं आए: ${unknowns.slice(0, 6).join(", ")}`);
    if (!tips.length) tips.push("बढ़िया! आपकी कहानी की पेसिंग, हुक और विविधता संतुलित दिख रही है।");

    panel("स्टोरी रिटेंशन और बैलेंस एनालाइज़र", [
      el("div", {className:"pro-kpis"},
        el("div", {className:"pro-kpi"}, el("strong", {textContent:String(lines.length)}), el("small", {textContent:"डायलॉग लाइनें"})),
        el("div", {className:"pro-kpi"}, el("strong", {textContent:String(words)}), el("small", {textContent:"कुल शब्द"})),
        el("div", {className:"pro-kpi"}, el("strong", {textContent:String(scenes.length)}), el("small", {textContent:"सीन बदलाव"})),
        el("div", {className:"pro-kpi"}, el("strong", {textContent:clock(T.total || 0)}), el("small", {textContent:"अनुमानित लंबाई"})),
        el("div", {className:"pro-kpi"}, el("strong", {textContent:actVariety + "%"}), el("small", {textContent:"एक्शन वैरायटी"})),
        el("div", {className:"pro-kpi"}, el("strong", {textContent:hookOk ? "✓ अच्छा" : "सुधारो"}), el("small", {textContent:"ओपनिंग हुक"}))
      ),
      el("h3", {textContent:"किरदारों का स्क्रीन टाइम"}),
      ...[...speakers.entries()].sort((a, b) => b[1] - a[1]).map(([who, dur]) =>
        el("div", {className:"pro-bar-row"},
          el("b", {textContent:who}),
          el("div", {className:"pro-bar-track"}, el("div", {className:"pro-bar-fill", style:`width:${Math.round(dur / maxDur * 100)}%`})),
          el("span", {textContent:mmss(dur)})
        )
      ),
      el("h3", {textContent:"सुझाव और रिटेंशन चेक"}),
      ...tips.map(t => el("div", {className:"pro-warn-box", textContent:t})),
      ...(longLines.length ? [
        el("h3", {textContent:"लंबी लाइनें (>18 सेकंड)"}),
        el("div", {className:"pro-list"}, ...longLines.map(x => el("div", {className:"pro-row"},
          el("div", {className:"pro-rinfo"}, el("b", {textContent:`${x.who} (${Math.round(x.dur)}s)`}), el("small", {textContent:x.say + "…"})),
          el("button", {textContent:"लाइन खोलो", onclick:() => { closeWide(); $("panel").close(); tab("story"); peek(x.i); }})
        )))
      ] : []),
      el("div", {className:"chips"},
        el("button", {className:"main", textContent:"← Hub", onclick:() => openHub("story")}),
        el("button", {textContent:"CSV शॉट शीट", onclick:exportCSV}),
        el("button", {textContent:"प्रिंटेबल स्क्रीनप्ले", onclick:exportScreenplay})
      )
    ]);
  }

  /* ---- Storage & Diagnostics Dashboard ---- */
  async function storagePanel(){
    const p = $("panel");
    if (p) p.classList.add("pro-wide");
    let est = {usage:0, quota:0}, keys = [], vids = [];
    try { est = await navigator.storage?.estimate?.() || est; } catch {}
    try { keys = await Assets.keys(); } catch {}
    try { vids = await Videos.all(); } catch {}
    const mb = b => (b / 1048576).toFixed(1) + " MB";
    const pct = est.quota ? Math.min(100, Math.round(est.usage / est.quota * 100)) : 0;
    const buckets = {voices:0, clips:0, thumbs:0, media:0, other:0};
    for (const k of keys){
      if (k.startsWith("voices/") || k.startsWith("https://")) buckets.voices++;
      else if (k.startsWith("clip:")) buckets.clips++;
      else if (k.startsWith("thumb:")) buckets.thumbs++;
      else if (/^[a-z0-9]+$/.test(k)) buckets.media++;
      else buckets.other++;
    }
    panel("स्टोरेज और डायग्नोस्टिक्स डैशबोर्ड", [
      el("div", {className:"pro-kpis"},
        el("div", {className:"pro-kpi"}, el("strong", {textContent:mb(est.usage || 0)}), el("small", {textContent:"उपयोग की गई जगह"})),
        el("div", {className:"pro-kpi"}, el("strong", {textContent:est.quota ? mb(est.quota) : "—"}), el("small", {textContent:"कुल कोटा"})),
        el("div", {className:"pro-kpi"}, el("strong", {textContent:String(keys.length)}), el("small", {textContent:"IndexedDB फ़ाइलें"})),
        el("div", {className:"pro-kpi"}, el("strong", {textContent:String(vids.length)}), el("small", {textContent:"बने हुए वीडियो"}))
      ),
      el("div", {className:"pro-bar-row"},
        el("b", {textContent:"डिस्क उपयोग"}),
        el("div", {className:"pro-bar-track"}, el("div", {className:"pro-bar-fill", style:`width:${pct}%`})),
        el("span", {textContent:pct + "%"})
      ),
      el("div", {className:"pro-list"},
        el("div", {className:"pro-row"}, el("div", {className:"pro-rinfo"}, el("b", {textContent:"वॉइस क्लिप कैश"}), el("small", {textContent:`${buckets.clips} डायलॉग क्लिप्स`}))),
        el("div", {className:"pro-row"}, el("div", {className:"pro-rinfo"}, el("b", {textContent:"यूज़र मीडिया (फ़ोटो/ऑडियो/वीडियो)"}), el("small", {textContent:`${buckets.media} फ़ाइलें`}))),
        el("div", {className:"pro-row"}, el("div", {className:"pro-rinfo"}, el("b", {textContent:"वीडियो थंबनेल्स"}), el("small", {textContent:`${buckets.thumbs} तस्वीरें`}))),
        el("div", {className:"pro-row"}, el("div", {className:"pro-rinfo"}, el("b", {textContent:"मॉडल / अन्य कैश"}), el("small", {textContent:`${buckets.voices + buckets.other} आइटम`})))
      ),
      el("div", {className:"chips"},
        el("button", {className:"main", textContent:"पुरानी वॉइस फ़ाइलें साफ़ करो", onclick:async () => { await AudioEngine.tidy(); toast("पुरानी वॉइस फ़ाइलें साफ़ हो गईं।"); storagePanel(); }}),
        el("button", {textContent:"← Hub", onclick:() => openHub("export")})
      )
    ]);
  }

  /* ---- Version Snapshots (up to 12 per story) ---- */
  function readSnaps(){ const o = load(SNAP_KEY, {}); return o && typeof o === "object" ? o : {}; }
  function saveSnapshot(label){
    const all = readSnaps(), list = Array.isArray(all[sid]) ? all[sid] : [];
    const snap = {id:uid(), at:Date.now(), label:label || `ड्राफ़्ट ${list.length + 1}`, count:items.length, preview:(items.find(x => x.type === "line")?.say || "").slice(0, 60), items:copy(items)};
    all[sid] = [snap, ...list].slice(0, 12);
    if (!keep(SNAP_KEY, JSON.stringify(all))) return toast("स्टोरेज भर गया है, कुछ पुराने स्नैपशॉट हटाओ।");
    toast(`स्नैपशॉट सेव हो गया (${snap.count} लाइनें)।`);
  }
  function snapshotsPanel(){
    const all = readSnaps(), list = Array.isArray(all[sid]) ? all[sid] : [];
    panel("कहानी के वर्ज़न स्नैपशॉट", [
      el("div", {className:"chips"},
        el("button", {className:"main", textContent:"+ अभी का स्नैपशॉट सेव करो", onclick:() => { saveSnapshot(); snapshotsPanel(); }}),
        el("button", {textContent:"← Hub", onclick:() => openHub("export")})
      ),
      el("div", {className:"pro-list"}, ...(list.length ? list.map(s =>
        el("div", {className:"pro-row"},
          el("div", {className:"pro-rinfo"},
            el("b", {textContent:`${s.label} — ${s.count} लाइनें`}),
            el("small", {textContent:`${new Date(s.at).toLocaleString("hi-IN")} • ${s.preview || "…"}`})
          ),
          el("div", {className:"chips"},
            el("button", {className:"main", textContent:"वापस लाओ", onclick:() => { items = copy(s.items); active = -1; refresh(); closeWide(); $("panel").close(); toast("स्नैपशॉट वापस आ गया।", undo); }}),
            el("button", {textContent:"हटाओ", onclick:() => { const a = readSnaps(); a[sid] = (a[sid] || []).filter(x => x.id !== s.id); keep(SNAP_KEY, JSON.stringify(a)); snapshotsPanel(); }})
          )
        )
      ) : [el("p", {className:"hint", textContent:"अभी कोई स्नैपशॉट सेव नहीं है। बदलाव करने से पहले ऊपर बटन दबाकर एक कॉपी रख सकते हो।"})]))
    ]);
  }

  /* ---- Multi-Format Exporters (VTT, CSV, Screenplay) ---- */
  function vttStamp(s){
    const h = String(Math.floor(s / 3600)).padStart(2, "0");
    const m = String(Math.floor(s / 60) % 60).padStart(2, "0");
    const sec = String(Math.floor(s % 60)).padStart(2, "0");
    const ms = String(Math.floor((s % 1) * 1000)).padStart(3, "0");
    return `${h}:${m}:${sec}.${ms}`;
  }
  function exportVTT(){
    const body = (T.beats || []).filter(b => b.say).map((b, i) => `${i + 1}\n${vttStamp(b.t0 + Story.LEAD)} --> ${vttStamp(b.t0 + Story.LEAD + b.talk)}\n${b.who ? `<v ${b.who}>` : ""}${b.say}\n`).join("\n");
    save(new Blob(["WEBVTT\n\n" + body], {type:"text/vtt;charset=utf-8"}), fileName("vtt"));
    toast("WebVTT सबटाइटल डाउनलोड हो गया।");
  }
  function exportCSV(){
    const esc = v => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const rows = [["#", "Start(s)", "Duration(s)", "Scene", "Speaker", "Action", "Mood", "SFX", "Dialogue"]];
    (T.beats || []).forEach((b, i) => rows.push([i + 1, b.t0.toFixed(2), b.dur.toFixed(2), b.place?.scene || "", b.who || "", b.action || "", b.item?.mood || "", b.item?.sfx || "", b.say || ""]));
    save(new Blob(["\uFEFF" + rows.map(r => r.map(esc).join(",")).join("\n")], {type:"text/csv;charset=utf-8"}), fileName("csv"));
    toast("CSV शॉट शीट डाउनलोड हो गई।");
  }
  function exportScreenplay(){
    const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
    const title = stories.find(x => x.id === sid)?.name || "Stickman Screenplay";
    let html = `<!doctype html><html lang="hi"><head><meta charset="utf-8"><title>${esc(title)}</title><style>body{font-family:Mukta,system-ui,sans-serif;max-width:760px;margin:40px auto;padding:0 20px;line-height:1.6;color:#15181f}h1{border-bottom:3px solid #ffd23f;padding-bottom:8px}.scene{margin:26px 0 8px;font-weight:700;text-transform:uppercase;background:#f4f5f9;padding:6px 12px;border-left:4px solid #15181f}.line{margin:10px 0 10px 24px}.who{font-weight:700;color:#b3261e}.meta{color:#555e6d;font-size:13px}@media print{button{display:none}}</style></head><body><button onclick="print()">Print / Save PDF</button><h1>${esc(title)}</h1><p class="meta">अनुमानित समय: ${clock(T.total || 0)} • किरदार: ${esc((T.names || []).join(", "))}</p>`;
    for (const it of items){
      if (it.type === "scene") html += `<div class="scene">सीन: ${esc(Story.label?.(Story.SCENES, it.scene) || it.scene)}${it.light ? " — " + esc(it.light) : ""}${it.weather ? " • " + esc(it.weather) : ""}</div>`;
      else if (it.type === "line") html += `<div class="line">${it.who ? `<span class="who">${esc(it.who)}:</span> ` : ""}${esc(it.say)}${it.action || it.sfx ? ` <span class="meta">[${esc([it.action, it.sfx].filter(Boolean).join(", "))}]</span>` : ""}</div>`;
    }
    html += `</body></html>`;
    save(new Blob([html], {type:"text/html;charset=utf-8"}), fileName("html"));
    toast("प्रिंटेबल स्क्रीनप्ले डाउनलोड हो गया।");
  }

  /* ---- Visual Director Bar ---- */
  function syncDirector(){
    const g = $("pro-grade"), lb = $("pro-lb"), vg = $("pro-vig"), gr = $("pro-grain"), sz = $("pro-sz");
    if (g) g.value = set.grade || "none";
    if (lb) lb.setAttribute("aria-pressed", String(!!set.letterbox));
    if (vg) vg.value = String(+(set.vignette || 0));
    if (gr) gr.value = String(+(set.grain || 0));
    if (sz) sz.value = set.safezone || "none";
  }

  function mountDirectorBar(){
    const player = $("player");
    if (!player || $("pro-director")) return;
    const grades = (typeof StudioCatalog !== "undefined" && StudioCatalog.GRADE_CSS) ? Object.keys(StudioCatalog.GRADE_CSS) : ["none"];
    const gradeLabels = Object.fromEntries(((typeof StudioCatalog !== "undefined" && StudioCatalog.BY_CAT?.grades) || []).filter(x => x.kind === "grade").map(x => [x.data.grade, x.name]));

    const gSel = el("select", {id:"pro-grade", onchange:e => { set.grade = e.target.value; store(); draw(); }},
      ...grades.map(k => el("option", {value:k, textContent:gradeLabels[k] || k}))
    ); gSel.setAttribute("aria-label", "फ़िल्म ग्रेड");
    const lbBtn = el("button", {id:"pro-lb", className:"pro-dbtn", textContent:"2.39:1", title:"सिनेमास्कोप लेटरबॉक्स", onclick:() => { set.letterbox = !set.letterbox; store(); syncDirector(); draw(); }});
    const vig = el("input", {id:"pro-vig", type:"range", min:0, max:0.9, step:0.05, value:+(set.vignette || 0), oninput:e => { set.vignette = +e.target.value; store(); draw(); }}); vig.setAttribute("aria-label", "विगनेट");
    const grn = el("input", {id:"pro-grain", type:"range", min:0, max:0.5, step:0.05, value:+(set.grain || 0), oninput:e => { set.grain = +e.target.value; store(); draw(); }}); grn.setAttribute("aria-label", "फ़िल्म ग्रेन");
    const szSel = el("select", {id:"pro-sz", onchange:e => { set.safezone = e.target.value; store(); applyPrefs(); draw(); }},
      ...SAFES.map(k => el("option", {value:k, textContent:SAFE_LABEL[k]}))
    ); szSel.setAttribute("aria-label", "सेफ़-ज़ोन गाइड");
    const bar = el("div", {id:"pro-director", className:"pro-director"},
      el("label", {}, "ग्रेड", gSel),
      lbBtn,
      el("label", {}, "विगनेट", vig),
      el("label", {}, "ग्रेन", grn),
      el("label", {}, "गाइड", szSel),
      el("span", {className:"pro-spacer"}),
      el("button", {className:"pro-dbtn", textContent:"🔊 साउंडबोर्ड", onclick:soundboard}),
      el("button", {className:"pro-dbtn", textContent:"⚡ Hub", onclick:() => openHub("grades")})
    );
    player.append(bar);
    syncDirector();
  }

  /* ---- Live Rail Badges ---- */
  function updateBadges(){
    const rail = $("rail");
    if (!rail) return;
    const ensure = (tabId) => {
      const btn = [...rail.children].find(b => b.dataset.t === tabId);
      if (!btn) return null;
      let bd = btn.querySelector(".rbadge");
      if (!bd){ bd = el("i", {className:"rbadge", hidden:true}); btn.append(bd); }
      return bd;
    };
    const bStory = ensure("story");
    if (bStory && Array.isArray(items)){
      const unk = items.filter(x => x.unknown).length + (check?.left?.length || 0);
      bStory.hidden = !unk;
      bStory.textContent = unk > 99 ? "99+" : String(unk);
      bStory.className = "rbadge warn";
    }
    const bSound = ensure("sound");
    if (bSound && typeof spoken === "function" && typeof clipOf === "function"){
      const sp = spoken();
      if (!sp.length){ bSound.hidden = true; }
      else {
        const pct = Math.round(sp.filter(clipOf).length / sp.length * 100);
        bSound.hidden = false;
        bSound.textContent = pct + "%";
        bSound.className = pct === 100 ? "rbadge ok" : "rbadge";
      }
    }
  }

  /* ---- Command Dispatcher for StudioCatalog ---- */
  function runCmd(act){
    closeWide();
    const shut = () => { if ($("panel")?.open) $("panel").close(); };
    switch (act){
      case "make": shut(); return typeof make === "function" && make();
      case "draft": shut(); return typeof draftMovie === "function" && draftMovie();
      case "vtt": return exportVTT();
      case "srt": save(new Blob([subtitles()], {type:"text/plain;charset=utf-8"}), fileName("srt")); return toast("SRT सबटाइटल डाउनलोड हो गया।");
      case "csv": return exportCSV();
      case "screenplay": return exportScreenplay();
      case "txt": save(new Blob([Story.stringify(items)], {type:"text/plain;charset=utf-8"}), fileName("txt")); return toast("कहानी टेक्स्ट डाउनलोड हो गई।");
      case "storyjson": return exportStory();
      case "png": return cv.toBlob(b => { if (b){ save(b, fileName("png")); toast("फ़्रेम PNG डाउनलोड हो गया।"); } }, "image/png");
      case "wav":
        toast("WAV ऑडियो बन रहा है…");
        return AudioEngine.prepare(T, eff).then(p => AudioEngine.wav(T, p)).then(b => { save(b, fileName("wav")); toast("WAV डाउनलोड हो गया।"); }).catch(e => toast(e.message));
      case "soundtab": shut(); return tab("sound");
      case "analyzer": return analyzer();
      case "storage": return storagePanel();
      case "snapshot": return saveSnapshot();
      case "snapshots": return snapshotsPanel();
      case "shorts": return typeof shortsPanel === "function" && shortsPanel();
      case "youtube": return typeof youtubePanel === "function" && youtubePanel();
      case "thumbs": return typeof thumbsPanel === "function" && thumbsPanel();
      case "rights": return typeof rightsPanel === "function" && rightsPanel();
      case "storyboard": return typeof storyboard === "function" && storyboard();
      case "checkstory": return typeof checkStory === "function" && checkStory();
      case "queue": return typeof queuePanel === "function" && queuePanel();
      case "ideas": return panel("AI से 10 ताज़ा आइडिया", [el("div", {id:"pro-ideas"})]), typeof tenIdeas === "function" && tenIdeas($("pro-ideas"), txt => { $("panel").close(); items.push(...Story.parse(txt)); change(); toast("आइडिया जुड़ गया।"); });
      case "nextep": return typeof nextEpisode === "function" && nextEpisode();
      case "translate": return typeof translateStory === "function" && translateStory();
      case "backup": return typeof Cloud !== "undefined" && Cloud.backup ? Cloud.backup().then(b => { save(b, "stickman-backup.json"); toast("पूरा ऐप बैकअप डाउनलोड हो गया।"); }).catch(e => toast(e.message)) : exportStory();
      case "palette": shut(); return typeof commandPalette === "function" && commandPalette();
      case "soundboard": return soundboard();
      case "guide": shut(); return typeof guide === "function" && guide();
      case "help": return typeof help === "function" && help();
      default: return toast("कमांड: " + act);
    }
  }

  /* ---- Wire DOM on Boot ---- */
  function boot(){
    const bar = document.querySelector(".bar");
    if (bar && !$("pro-hub")){
      const splitBtn = el("button", {id:"pro-split", className:"ic pro-split-btn", title:"साइड-बाय-साइड प्रीव्यू (Desktop)", onclick:toggleSplit}, "◫"); splitBtn.setAttribute("aria-label", "साइड-बाय-साइड प्रीव्यू");
      const hubBtn = el("button", {id:"pro-hub", className:"pro-btn", title:"Studio Pro Hub (Ctrl+Shift+P)", onclick:() => openHub()},
        "⚡", el("span", {className:"pro-txt", textContent:"Pro"}), el("span", {className:"pro-cnt", textContent:String(typeof StudioCatalog !== "undefined" ? StudioCatalog.count() : "1000+")})
      ); hubBtn.setAttribute("aria-label", "Studio Pro Hub");
      const anchor = $("ai-make") || $("make");
      if (anchor){ bar.insertBefore(splitBtn, anchor); bar.insertBefore(hubBtn, anchor); }
      else bar.append(splitBtn, hubBtn);
    }
    const ctl = document.querySelector(".ctl");
    if (ctl && !$("pro-speed")){
      const back5 = el("button", {className:"pro-skip", title:"5 सेकंड पीछे", textContent:"−5s", onclick:() => seekTo(now - 5)}); back5.setAttribute("aria-label", "5 सेकंड पीछे");
      const fwd5 = el("button", {className:"pro-skip", title:"5 सेकंड आगे", textContent:"+5s", onclick:() => seekTo(now + 5)}); fwd5.setAttribute("aria-label", "5 सेकंड आगे");
      const spdBtn = el("button", {id:"pro-speed", className:"pro-pill", title:"प्लेबैक स्पीड बदलो", textContent:prefs.speed + "×", onclick:cycleSpeed});
      const safeBtn = el("button", {id:"pro-safe", className:"pro-pill", title:"सेफ़-ज़ोन गाइड बदलो", textContent:"⊞ गाइड बंद", onclick:cycleSafe});
      const loopBtn = $("loop");
      if (loopBtn){ ctl.insertBefore(back5, loopBtn); ctl.insertBefore(fwd5, loopBtn); ctl.insertBefore(spdBtn, loopBtn); ctl.insertBefore(safeBtn, loopBtn); }
      else ctl.append(back5, fwd5, spdBtn, safeBtn);
    }
    mountDirectorBar();
    $("panel")?.addEventListener("close", closeWide);
    addEventListener("keydown", e => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "p"){ e.preventDefault(); openHub(); }
    });
    // Refresh badges whenever story/stats change (lightweight observer, no busy polling)
    const obsTarget = $("stats");
    if (obsTarget && typeof MutationObserver !== "undefined"){
      new MutationObserver(() => updateBadges()).observe(obsTarget, {childList:true, characterData:true, subtree:true});
    }
    applyPrefs();
    updateBadges();
  }

  const api = {
    get speed(){ return +prefs.speed || 1; },
    prefs, applyPrefs, setCustomAccent,
    openHub, soundboard, analyzer, storagePanel, saveSnapshot, snapshotsPanel,
    exportVTT, exportCSV, exportScreenplay, syncDirector, updateBadges,
    cycleSpeed, cycleSafe, toggleSplit, runCmd, boot,
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else setTimeout(boot, 0);
  return api;
})();
