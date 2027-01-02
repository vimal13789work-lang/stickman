"use strict";
/* Stickman v34 Director Max UI/UX Suite:
   - Unified Max Hub (3,224+ unique live features across MaxCatalog + UltraCatalog + StudioCatalog)
   - Live Lens FX & Dynamic Speaker Namecard Bar
   - Director Shot List / Cue Sheet Drawer
   - Cast Matrix & Live Voice FX Grid (all 19 voice FX)
   - Subtitle Style Studio
   - Interactive Hindi Quiz Episode Generator
   - Exporters: ASS (.ass), Cue JSON (.cues.json), Marker CSV (.markers.csv), Speaker Stats CSV, YouTube SEO TXT */
const StudioMax = (() => {
  const ALL_VFX = [
    ["none", "सामान्य"], ["monster", "राक्षस"], ["radio", "रेडियो"], ["hall", "हॉल"],
    ["phone", "फ़ोन"], ["whisper", "फुसफुसाहट"], ["echo", "इको"], ["robot", "रोबोट"],
    ["megaphone", "मेगाफ़ोन"], ["cave", "गुफ़ा"], ["helium", "हीलियम"], ["walkie", "वॉकी-टॉकी"],
    ["deep_villain", "विलेन डीप"], ["chipmunk", "चिपमंक"], ["dreamy", "सपना"], ["ghost_echo", "भूतिया ईको"],
    ["stadium", "स्टेडियम"], ["underwater", "पानी के नीचे"], ["vintage_mic", "विंटेज माइक"], ["tiny_robot", "मिनी रोबोट"],
  ];

  let hubScope = "max"; // "max" | "ultra" | "pro" | "all"
  let hubCat = "all";
  let hubQuery = "";
  let hubLimit = 120;

  const totalCount = () =>
    (typeof MaxCatalog !== "undefined" ? MaxCatalog.count() : 0) +
    (typeof UltraCatalog !== "undefined" ? UltraCatalog.count() : 0) +
    (typeof StudioCatalog !== "undefined" ? StudioCatalog.count() : 0);

  /* ---- Unified Max Hub (3,224+ live features) ---- */
  function openHub(cat, scope){
    if (typeof MaxCatalog === "undefined") return toast("MaxCatalog लोड नहीं हुआ।");
    if (scope) hubScope = scope;
    if (cat) hubCat = cat;
    hubLimit = 120;
    const p = $("panel"); if (p) p.classList.add("pro-wide");

    const search = el("input", {type:"text", className:"pro-search", value:hubQuery, placeholder:"3,224+ फ़ीचर्स खोजो… (salsa, spotlight, namecard, stadium, quiz, #tag)"});
    search.setAttribute("aria-label", "Director Max फ़ीचर्स खोजो");
    const meta = el("span", {className:"pro-meta"});
    const scopeBar = el("div", {className:"u-scopes"});
    const catBar = el("div", {className:"pro-cats"});
    const grid = el("div", {className:"pro-grid"});
    const moreBtn = el("button", {className:"pro-more", textContent:"और दिखाओ…", hidden:true});

    const getPool = () => {
      const m = typeof MaxCatalog !== "undefined" ? MaxCatalog.ALL : [];
      const u = typeof UltraCatalog !== "undefined" ? UltraCatalog.ALL : [];
      const s = typeof StudioCatalog !== "undefined" ? StudioCatalog.ALL : [];
      if (hubScope === "max") return m;
      if (hubScope === "ultra") return u;
      if (hubScope === "pro") return s;
      return [...m, ...u, ...s];
    };
    const getCats = () => {
      if (hubScope === "max") return MaxCatalog?.CATS || [];
      if (hubScope === "ultra") return UltraCatalog?.CATS || [];
      if (hubScope === "pro") return StudioCatalog?.CATS || [];
      return [...(MaxCatalog?.CATS || []), ...(UltraCatalog?.CATS || []), ...(StudioCatalog?.CATS || [])];
    };

    function renderGrid(){
      const pool = getPool(), q = hubQuery.trim().toLowerCase();
      let list = hubCat === "all" ? pool : pool.filter(x => x.cat === hubCat);
      if (q) list = list.filter(x => (x.name + " " + (x.desc || "") + " " + x.id + " " + x.kind).toLowerCase().includes(q));
      meta.textContent = `${list.length} / ${pool.length}`;
      const show = list.slice(0, hubLimit);
      grid.replaceChildren(...(show.length ? show.map(item =>
        el("button", {className:"pro-card", onclick:() => {
          if (item.id.startsWith("m:")) MaxCatalog.apply(item);
          else if (item.id.startsWith("u:") && typeof UltraCatalog !== "undefined") UltraCatalog.apply(item);
          else if (typeof StudioCatalog !== "undefined") StudioCatalog.apply(item);
          syncLensBar();
          if (typeof StudioUltra !== "undefined") StudioUltra.syncFxBar();
          if (typeof StudioPro !== "undefined") StudioPro.syncDirector();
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
      const allCats = [["all", "सब", pool.length], ...cats.map(([k, n]) => [k, n, pool.filter(x => x.cat === k).length])];
      catBar.replaceChildren(...allCats.map(([k, label, cnt]) => {
        const b = el("button", {className:"pro-cat", onclick:() => { hubCat = k; hubLimit = 120; renderCats(); renderGrid(); }}, label, el("small", {textContent:String(cnt)}));
        b.setAttribute("aria-pressed", String(hubCat === k));
        return b;
      }));
    }

    function renderScopes(){
      const mL = typeof MaxCatalog !== "undefined" ? MaxCatalog.count() : 0;
      const uL = typeof UltraCatalog !== "undefined" ? UltraCatalog.count() : 0;
      const pL = typeof StudioCatalog !== "undefined" ? StudioCatalog.count() : 0;
      scopeBar.replaceChildren(...[
        ["max", `💎 Max नया (${mL})`],
        ["ultra", `🚀 v33 Ultra (${uL})`],
        ["pro", `⚡ v32 Pro (${pL})`],
        ["all", `🌐 सब (${mL + uL + pL})`],
      ].map(([sk, lbl]) => {
        const b = el("button", {className:"u-scope", textContent:lbl, onclick:() => { hubScope = sk; hubCat = "all"; hubLimit = 120; renderScopes(); renderCats(); renderGrid(); }});
        b.setAttribute("aria-pressed", String(hubScope === sk));
        return b;
      }));
    }

    const tools = el("div", {className:"chips"},
      el("button", {className:"main", textContent:"🎬 शॉट लिस्ट", onclick:shotList}),
      el("button", {textContent:"🎭 कास्ट मैट्रिक्स", onclick:castMatrix}),
      el("button", {textContent:"💬 सबटाइटल स्टूडियो", onclick:subtitleStudio}),
      el("button", {textContent:"🧠 क्विज़ जनरेटर", onclick:quizGen})
    );

    search.oninput = () => { hubQuery = search.value; hubLimit = 120; renderGrid(); };
    moreBtn.onclick = () => { hubLimit += 120; renderGrid(); };
    renderScopes(); renderCats(); renderGrid();
    panel(`Director Max Hub (${totalCount()} कुल लाइव फ़ीचर्स)`, [
      el("div", {className:"pro-top"}, search, meta),
      scopeBar, tools, catBar, grid, moreBtn,
    ]);
    setTimeout(() => search.focus(), 40);
  }

  /* ---- Live Lens FX & Namecard Bar ---- */
  function syncLensBar(){
    const ln = $("m-lens"), la = $("m-lensamt"), nc = $("m-namecard");
    if (ln) ln.value = set.lens || "none";
    if (la) la.value = String(+(set.lensamt ?? .65));
    if (nc) nc.value = set.namecard || "none";
  }

  function mountLensBar(){
    const player = $("player");
    if (!player || $("m-lensbar") || typeof TransitionEngine === "undefined") return;
    const lSel = el("select", {id:"m-lens", onchange:e => { set.lens = e.target.value; store(); draw(); }},
      ...TransitionEngine.LENS.map(([v, n]) => el("option", {value:v, textContent:n}))
    ); lSel.setAttribute("aria-label", "लेंस FX");
    const lAmt = el("input", {id:"m-lensamt", type:"range", min:.1, max:1, step:.05, value:+(set.lensamt ?? .65), oninput:e => { set.lensamt = +e.target.value; store(); draw(); }});
    lAmt.setAttribute("aria-label", "लेंस ताक़त");
    const ncSel = el("select", {id:"m-namecard", onchange:e => { set.namecard = e.target.value; store(); draw(); }},
      ...TransitionEngine.NAMECARDS.map(([v, n]) => el("option", {value:v, textContent:n}))
    ); ncSel.setAttribute("aria-label", "स्पीकर नेम कार्ड");
    const clr = el("button", {className:"m-mini", textContent:"साफ़", title:"लेंस और नेम कार्ड बंद", onclick:() => { set.lens = "none"; set.namecard = "none"; store(); syncLensBar(); draw(); toast("लेंस व नेम कार्ड बंद।"); }});
    const bar = el("div", {id:"m-lensbar", className:"m-lensbar"},
      el("label", {}, "लेंस", lSel),
      el("label", {}, "ताक़त", lAmt),
      el("label", {}, "नेमकार्ड", ncSel),
      clr
    );
    player.append(bar);
    syncLensBar();
  }

  /* ---- Director Shot List / Cue Sheet Drawer ---- */
  function shotList(){
    const p = $("panel"); if (p) p.classList.add("pro-wide");
    const beats = T?.beats || [];
    const tbody = el("tbody", {}, ...beats.map((b, i) =>
      el("tr", {onclick:() => { $("panel").close(); tab("story"); if (typeof peek === "function") peek(b.index); }},
        el("td", {textContent:String(i + 1)}),
        el("td", {textContent:mmss(b.t0 || 0)}),
        el("td", {textContent:(b.dur || 0).toFixed(1) + "s"}),
        el("td", {textContent:b.place?.scene || "—"}),
        el("td", {textContent:b.who || "सूत्रधार"}),
        el("td", {textContent:b.action || "—"}),
        el("td", {textContent:b.item?.cam || "auto"}),
        el("td", {textContent:(b.say || "").slice(0, 44)})
      )
    ));
    panel(`डायरेक्टर शॉट लिस्ट (${beats.length} शॉट्स)`, [
      el("div", {className:"chips"},
        el("button", {className:"main", textContent:"मार्कर CSV डाउनलोड", onclick:exportMarkers}),
        el("button", {textContent:"Cue JSON डाउनलोड", onclick:exportCuesJSON}),
        el("button", {textContent:"← Max Hub", onclick:() => openHub("tools2")})
      ),
      el("div", {className:"m-table-wrap"},
        el("table", {className:"m-table"},
          el("thead", {}, el("tr", {}, ...["#", "समय", "अवधि", "सीन", "किरदार", "एक्शन", "कैमरा", "डायलॉग"].map(h => el("th", {textContent:h})))),
          tbody
        )
      )
    ]);
  }

  /* ---- Cast Matrix & Live Voice FX Grid ---- */
  function castMatrix(){
    const p = $("panel"); if (p) p.classList.add("pro-wide");
    const names = T?.names || [];
    const durBy = {};
    for (const b of T?.beats || []) if (b.who) durBy[b.who] = (durBy[b.who] || 0) + (b.dur || 0);
    const totalD = Math.max(1, Object.values(durBy).reduce((a, b) => a + b, 0));
    const rows = names.map(name => {
      const c = CharacterEngine.get(name) || CharacterEngine.guess(name);
      const sel = el("select", {onchange:e => {
        const ch = CharacterEngine.get(name) || {...c, name};
        ch.vfx = e.target.value;
        CharacterEngine.put(ch);
        build(true);
        toast(`${name} वॉइस FX: ${e.target.selectedOptions[0].textContent}`);
      }}, ...ALL_VFX.map(([v, n]) => { const o = el("option", {value:v, textContent:n}); if ((c.vfx || "none") === v) o.selected = true; return o; }));
      return el("tr", {},
        el("td", {}, el("span", {className:"m-swatch", style:`background:${c.color || "#ffd23f"}`}), el("b", {textContent:name})),
        el("td", {textContent:c.outfit || "default"}),
        el("td", {textContent:c.voice || "auto"}),
        el("td", {}, sel),
        el("td", {textContent:`${Math.round(((durBy[name] || 0) / totalD) * 100)}% (${mmss(durBy[name] || 0)})`})
      );
    });
    panel(`कास्ट मैट्रिक्स और 19 वॉइस FX (${names.length} किरदार)`, [
      el("div", {className:"chips"},
        el("button", {className:"main", textContent:"स्पीकर आँकड़े CSV", onclick:exportSpeakerCSV}),
        el("button", {textContent:"← Max Hub", onclick:() => openHub("tools2")})
      ),
      el("div", {className:"m-table-wrap"},
        el("table", {className:"m-table"},
          el("thead", {}, el("tr", {}, ...["किरदार", "पहनावा", "आवाज़", "वॉइस FX (लाइव)", "स्क्रीन टाइम"].map(h => el("th", {textContent:h})))),
          el("tbody", {}, ...(rows.length ? rows : [el("tr", {}, el("td", {colSpan:5, textContent:"कहानी में अभी कोई किरदार नहीं मिला।"}))]))
        )
      )
    ]);
  }

  /* ---- Subtitle Style Studio ---- */
  function subtitleStudio(){
    const prev = el("div", {className:"m-sub-prev"});
    const txt = el("span", {className:"m-sub-txt"});
    prev.append(txt);
    const refreshPrev = () => {
      prev.classList.toggle("lb", !!set.letterbox);
      txt.classList.toggle("boxed", !!set.capbox);
      txt.classList.toggle("kar", !!set.karaoke);
      txt.style.fontSize = Math.round(22 * (+set.capsize || 1)) + "px";
      txt.style.fontFamily = set.font === "hand" ? "Kalam,serif" : set.font === "bold" ? "'Baloo 2',sans-serif" : "Mukta,sans-serif";
      txt.replaceChildren(el("span", {textContent:"नमस्ते! "}), "यह सबटाइटल लाइव प्रीव्यू है।");
    };
    const mkSel = (lbl, key, opts) => {
      const s = el("select", {onchange:e => { set[key] = e.target.value; store(); draw(); refreshPrev(); }},
        ...opts.map(([v, n]) => { const o = el("option", {value:v, textContent:n}); if (String(set[key]) === String(v)) o.selected = true; return o; }));
      return el("label", {}, lbl, s);
    };
    const mkCb = (lbl, key) => {
      const c = el("input", {type:"checkbox", checked:!!set[key], onchange:e => { set[key] = e.target.checked; store(); draw(); refreshPrev(); }});
      return el("label", {className:"check"}, c, el("span", {textContent:lbl}));
    };
    refreshPrev();
    panel("सबटाइटल स्टाइल स्टूडियो", [
      prev,
      el("div", {className:"u-form-grid"},
        mkSel("जगह", "captions", [["bottom", "नीचे"], ["top", "ऊपर"], ["bubble", "कॉमिक बबल"], ["none", "बंद"]]),
        mkSel("फ़ॉन्ट", "font", [["hand", "हस्तलिखित (Kalam)"], ["bold", "बोल्ड डिस्प्ले"], ["clean", "साफ़ आधुनिक"]]),
        mkSel("आकार", "capsize", [["auto", "ऑटो (1×)"], ["0.85", "छोटा"], ["1", "सामान्य"], ["1.2", "बड़ा"], ["1.4", "बहुत बड़ा"]])
      ),
      el("div", {className:"chips"},
        mkCb("कराओके हाइलाइट", "karaoke"),
        mkCb("सफ़ेद बॉक्स", "capbox"),
        mkCb("2.39:1 लेटरबॉक्स", "letterbox")
      ),
      el("div", {className:"chips"},
        el("button", {className:"main", textContent:"ASS सबटाइटल एक्सपोर्ट", onclick:exportASS}),
        el("button", {textContent:"← Max Hub", onclick:() => openHub("themes2")})
      )
    ]);
  }

  /* ---- 1-Click Hindi Trivia Quiz Episode Generator ---- */
  function quizGen(){
    const qs = [
      ["भारत की राजधानी क्या है?", "नई दिल्ली"],
      ["सूरज के सबसे पास कौन सा ग्रह है?", "बुध ग्रह"],
      ["ताजमहल किस शहर में स्थित है?", "आगरा"],
      ["भारत का राष्ट्रीय पक्षी कौन सा है?", "मोर"],
      ["एक साल में कितने महीने होते हैं?", "12 महीने"],
    ];
    let script = "सीन: स्कूल [रोशनी: सुबह]\nराजू: दोस्तों, तैयार हो आज के 5 तेज़ जीके सवालों के लिए? [हाथ हिलाओ]\n";
    qs.forEach(([q, a], i) => {
      script += `राजू: सवाल ${i + 1}: ${q} [सोचो]\nमीना: सही जवाब है — ${a}! [ताली बजाओ]\n`;
    });
    script += "राजू: कितने जवाब सही दिए? कमेंट में लिखो और सब्सक्राइब करो! [जीत मनाओ]";
    const parsed = Story.parse(script);
    items.push(...parsed);
    if ($("panel")?.open) $("panel").close();
    tab("story"); refresh();
    toast("5-सवाल हिंदी क्विज़ एपिसोड जुड़ गया!", undo);
  }

  /* ---- Exporters ---- */
  function assStamp(s){
    const h = Math.floor(s / 3600), m = String(Math.floor(s / 60) % 60).padStart(2, "0"), sec = String(Math.floor(s % 60)).padStart(2, "0"), cs = String(Math.floor((s % 1) * 100)).padStart(2, "0");
    return `${h}:${m}:${sec}.${cs}`;
  }
  function exportASS(){
    const title = stories.find(x => x.id === sid)?.name || "Stickman";
    const hdr = `[Script Info]\nTitle: ${title}\nScriptType: v4.00+\nPlayResX: 1280\nPlayResY: 720\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\nStyle: Default,Mukta,46,&H00FFFFFF,&H003FD2FF,&H0015181F,&H80000000,-1,0,0,0,100,100,0,0,1,3,1,2,30,30,36,1\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n`;
    const ev = (T?.beats || []).filter(b => b.say).map(b => `Dialogue: 0,${assStamp(b.t0 + Story.LEAD)},${assStamp(b.t0 + Story.LEAD + b.talk)},Default,${b.who || "Narrator"},0,0,0,,${(b.who ? b.who + ": " : "") + b.say.replace(/\n/g, "\\N")}`).join("\n");
    save(new Blob([hdr + ev], {type:"text/plain;charset=utf-8"}), fileName("ass"));
    toast("ASS सबटाइटल डाउनलोड हो गया।");
  }
  function exportCuesJSON(){
    const data = {app:"stickman", v:34, title:stories.find(x => x.id === sid)?.name || "", duration:+(T?.total || 0).toFixed(2), cues:(T?.beats || []).map((b, i) => ({i:i + 1, t0:+b.t0.toFixed(2), dur:+b.dur.toFixed(2), scene:b.place?.scene || "", who:b.who || "", action:b.action || "", cam:b.item?.cam || "", say:b.say || ""}))};
    save(new Blob([JSON.stringify(data, null, 2)], {type:"application/json;charset=utf-8"}), fileName("cues.json"));
    toast("Cue Sheet JSON डाउनलोड हो गई।");
  }
  function exportMarkers(){
    const esc = v => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const rows = [["Marker Name", "Description", "In", "Duration", "Marker Type"]];
    (T?.beats || []).forEach((b, i) => {
      if (b.first || i === 0) rows.push([`Scene: ${b.place?.scene || "start"}`, (b.say || "").slice(0, 60), mmss(b.t0 || 0), (b.dur || 0).toFixed(2), "Comment"]);
    });
    save(new Blob(["\uFEFF" + rows.map(r => r.map(esc).join(",")).join("\n")], {type:"text/csv;charset=utf-8"}), fileName("markers.csv"));
    toast("मार्कर CSV डाउनलोड हो गई।");
  }
  function exportSpeakerCSV(){
    const esc = v => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const stats = {};
    for (const b of T?.beats || []){
      const k = b.who || "सूत्रधार";
      stats[k] ||= {lines:0, words:0, dur:0};
      stats[k].lines++; stats[k].dur += b.dur || 0; stats[k].words += (b.say || "").trim().split(/\s+/).filter(Boolean).length;
    }
    const rows = [["Speaker", "Lines", "Words", "Duration(s)"]];
    for (const [k, s] of Object.entries(stats)) rows.push([k, s.lines, s.words, s.dur.toFixed(2)]);
    save(new Blob(["\uFEFF" + rows.map(r => r.map(esc).join(",")).join("\n")], {type:"text/csv;charset=utf-8"}), fileName("speakers.csv"));
    toast("स्पीकर आँकड़े CSV डाउनलोड हो गई।");
  }
  function exportSEOPack(){
    const title = stories.find(x => x.id === sid)?.name || "Stickman Hindi Cartoon";
    const chapters = (T?.beats || []).filter((b, i) => i === 0 || b.first).map(b => `${mmss(b.t0 || 0)} ${b.place?.scene || "Intro"}`).join("\n");
    const txt = `TITLE OPTIONS:\n1) ${title} | Hindi Cartoon\n2) जब सबको मिला बड़ा झटका! — ${title} #shorts\n3) आख़िरी तक देखो! ${title}\n\nCHAPTERS:\n${chapters}\n\nHASHTAGS:\n#StickmanAnimation #HindiCartoon #HindiKahaniya #DesiComedy #YouTubeShorts #DirectorMax #MoralStories #IndianAnimation\n`;
    save(new Blob([txt], {type:"text/plain;charset=utf-8"}), fileName("seo.txt"));
    toast("YouTube SEO पैक डाउनलोड हो गया।");
  }

  /* ---- Command Dispatcher ---- */
  function runCmd(act){
    if (act === "shotList") return shotList();
    if (act === "castMatrix") return castMatrix();
    if (act === "subtitleStudio") return subtitleStudio();
    if (act === "quizGen") return quizGen();
    if (act === "exportASS") return exportASS();
    if (act === "exportCuesJSON") return exportCuesJSON();
    if (act === "exportMarkers") return exportMarkers();
    if (act === "exportSpeakerCSV") return exportSpeakerCSV();
    if (act === "exportSEOPack") return exportSEOPack();
    if (act === "openAll") return openHub("all", "all");
    if (act === "clearLens"){ set.lens = "none"; set.namecard = "none"; store(); syncLensBar(); draw(); return toast("लेंस व नेम कार्ड बंद।"); }
    if (act === "toggleNamecard"){ set.namecard = set.namecard === "none" ? "pill" : "none"; store(); syncLensBar(); draw(); return toast(set.namecard === "none" ? "नेम कार्ड बंद" : "नेम कार्ड चालू"); }
    if (act === "dupFirst"){ const i = items.findIndex(x => x.type === "line"); if (i >= 0){ items.splice(i + 1, 0, copy(items[i])); refresh(); toast("पहली लाइन डुप्लीकेट हो गई।", undo); } return; }
    if (act === "countScenes"){ const sc = items.filter(x => x.type === "scene").length, ln = items.filter(x => x.type === "line").length; return toast(`${sc} सीन, ${ln} डायलॉग लाइनें।`); }
    if (act === "cleanNames"){ for (const it of items) if (it.who) it.who = it.who.trim(); refresh(); return toast("किरदार नाम साफ़ किए गए।", undo); }
    if (act === "moodMix"){ const ms = ["happy", "laugh", "surprise", "proud", "sad", "think"]; let k = 0; for (const it of items) if (it.type === "line") it.mood = ms[k++ % ms.length]; refresh(); return toast("डायनामिक मूड मिक्स लागू!", undo); }
    if (act === "sfxSprinkle"){ const sx = ["pop", "ding", "rimshot", "sparkle_hi", "cash_reg"]; let k = 0; for (const it of items) if (it.type === "line" && k++ % 3 === 0) it.sfx = sx[k % sx.length]; refresh(); return toast("चुनिंदा लाइनों पर हल्के SFX लगाए!", undo); }
    if (act.startsWith("stripField:")){ const f = act.split(":")[1]; for (const it of items) if (it.type === "line") delete it[f]; refresh(); return toast(`सब लाइनों से ${f} हटाया।`, undo); }
    if (act.startsWith("proxyPro:") && typeof StudioPro !== "undefined") return StudioPro.runCmd(act.split(":")[1]);
    if (act.startsWith("proxyUltra:") && typeof StudioUltra !== "undefined") return StudioUltra.runCmd(act.split(":")[1]);
    if (act.startsWith("bulk:") && typeof StudioUltra !== "undefined") return StudioUltra.runCmd(act);
    return toast("Max कमांड: " + act);
  }

  function boot(){
    const bar = document.querySelector(".bar");
    if (bar && !$("m-hub")){
      const btn = el("button", {id:"m-hub", className:"m-btn", title:"Director Max Hub (Ctrl+Shift+M)", onclick:() => openHub("all", "all")},
        "💎", el("span", {className:"m-txt", textContent:"Max"}), el("span", {className:"m-cnt", textContent:String(totalCount())})
      ); btn.setAttribute("aria-label", "Director Max Hub");
      const anchor = $("u-hub") || $("pro-hub") || $("ai-make") || $("make");
      if (anchor) bar.insertBefore(btn, anchor); else bar.append(btn);
    }
    mountLensBar();
    const dock = $("u-dock");
    if (dock && !$("m-dock-shot")){
      dock.insertBefore(el("button", {id:"m-dock-shot", textContent:"🎬", title:"शॉट लिस्ट", onclick:shotList}), dock.lastChild);
      dock.insertBefore(el("button", {id:"m-dock-cast", textContent:"🎭", title:"कास्ट मैट्रिक्स", onclick:castMatrix}), dock.lastChild);
    }
    addEventListener("keydown", e => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "m"){ e.preventDefault(); openHub("all", "all"); }
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else setTimeout(boot, 20);

  return {openHub, shotList, castMatrix, subtitleStudio, quizGen, syncLensBar, exportASS, exportCuesJSON, exportMarkers, exportSpeakerCSV, exportSEOPack, runCmd, totalCount, ALL_VFX, boot};
})();
