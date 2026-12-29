"use strict";
/* ऑटोमेटिक: जो आपने खुद नहीं चुना, वो कहानी पढ़कर अपने आप तय होता है: एक्शन, भाव, लहजा, असर, रोशनी, मौसम, सजावट, भीड़, म्यूज़िक।
   असली कहानी में कुछ नहीं लिखा जाता, इसलिए बाद में मैनुअल करो तो सब वैसा ही मिलता है जैसा आपने रखा था।
   खाली = ऑटोमेटिक, "none" = जानबूझकर कुछ नहीं, बाकी = आपकी पसंद। */
const Auto = (() => {
  const N = l => l.map(([k, x]) => [k, new RegExp(x.source.normalize("NFC"), "i")]), hit = (l, s) => (l.find(x => x[1].test(s)) || [])[0] || "";
  const ACT = N([["football", /फ[ु]?़?ु?टबॉल.{0,14}खेल|गोल मार|गोल कर/], ["dribble", /बास्केटबॉल.{0,14}खेल/], ["bat", /क्रिकेट.{0,14}खेल|छक्का मार|चौका मार/], ["bike", /(?:बाइक|मोटरसाइकिल|स्कूटर) (?:चला|पर (?:जा|बैठ))/], ["row", /नाव (?:चला|खे)/], ["skate", /स्केट/], ["namaste", /नमस्ते|प्रणाम|राम राम|जय श्री/], ["laugh", /हा\s*हा|ही\s*ही|मज़ाक|हँसी/], ["clap", /वाह|शाबाश|बधाई|मुबारक/], ["scared", /बचाओ|डर लग|भूत/], ["cry", /रोना|दुख|मर गय|माफ़ कर|काश/], ["surprise", /हे भगवान|क्या\s*[!?]{2}|बाप रे|सच में\s*[!?]|अरे\s*[!,]/], ["angry", /चुप कर|चुप रह|गुस्सा|निकल जा|बदतमीज़|तेरी हिम्मत/], ["phone", /हेलो|हैलो|फ़ोन पर/], ["victory", /जीत गय|हम जीत|कर दिखाया/], ["dance", /नाच|पार्टी/], ["run", /भागो|जल्दी चलो|दौड़ो/], ["wave", /बाय|अलविदा|फिर मिलेंगे/], ["thumbs", /बहुत बढ़िया|बहुत अच्छ|मज़ा आ/], ["beckon", /इधर आ|यहाँ आ|आओ ना/], ["stop", /^(?:रुको|ठहरो|रुक जा)/], ["pray", /हे प्रभु|भगवान से|दुआ/], ["ache", /भूख लगी|पेट में|दर्द हो/], ["tired", /थक गय/], ["shiver", /ठंड लग|बहुत ठंड/], ["eat", /खा लो|खाना खा|स्वाद/], ["read", /चिट्ठी|किताब में|लिखा है/], ["think", /सोच|शायद|पता नहीं|समझ नहीं/], ["give", /ये लो|यह लो|ले लो/], ["yes", /^(?:हाँ|जी हाँ|ठीक है|बिल्कुल)/], ["no", /^(?:नहीं|ना)(?:\s|,|।|$)|कभी नहीं/], ["point", /वो देख|वहाँ देख|उधर|वो रहा/], ["shrug", /\?\s*$/]]);
  const MOOD = N([["cry", /रोते|आँसू|मर गय|छोड़कर चल/], ["scared", /डर|भूत|बचाओ|काँप/], ["angry", /गुस्स|चुप कर|निकल जा|धोखा|झूठ बोल/], ["sad", /दुख|उदास|अकेल|काश|माफ़ कर|गरीब/], ["love", /प्यार करत|आई लव|दिल से/], ["surprise", /बाप रे|हे भगवान|क्या\s*[!?]{2}/], ["laugh", /हा\s*हा|मज़ाक/], ["happy", /वाह|बधाई|शुक्रिया|धन्यवाद|मज़ा|खुश|बढ़िया|नमस्ते/]]);
  const TONE = N([["shout", /[!！]{2,}|बचाओ|सुनो सब/], ["whisper", /धीरे बोल|चुपचाप सुन|श्श|किसी को मत बताना/]]);
  const FX = N([["confetti", /जीत गय|बधाई|मुबारक|जश्न/], ["fireworks", /आतिशबाज़ी|पटाख/], ["hearts", /प्यार करत|आई लव/], ["boom", /धमाक|बम फट|धड़ाम/], ["sparkle", /जादू|चमत्कार/]]), SFX = N([["knock", /दरवाज़ा खट|कोई आया है|दस्तक/], ["ring", /फ़ोन बज|फोन बज/], ["ding", /घंटी/], ["bird", /चिड़िया|कोयल/], ["thunder", /बिजली कड़क/]]);
  const LIGHT = N([["night", /रात|आधी रात|चाँदनी|तारे/], ["evening", /शाम|सूरज ढल|सूर्यास्त/], ["morning", /सुबह|सवेर|भोर/], ["noon", /दोपहर|तेज़ धूप/]]), WEATHER = N([["storm", /तूफ़ान|आँधी|बिजली कड़क/], ["rain", /बारिश|बरसात|भीग/], ["snow", /बर्फ़ गिर|बर्फबारी|बर्फ़बारी/], ["fog", /कोहर|धुंध/]]);
  const DECOR = N([["diwali", /दिवाली|दीपावली/], ["holi", /होली/], ["wedding", /शादी|दूल्हा|दुल्हन|बारात/], ["birthday", /जन्मदिन|जन्म दिन|बर्थडे/], ["freedom", /स्वतंत्रता दिवस|गणतंत्र|पंद्रह अगस्त|15 अगस्त|तिरंगा/], ["xmas", /क्रिसमस|सांता/]]), LOOK = N([["old", /खंडहर|पुराना घर|पुराने घर|पुरानी हवेली|सुनसान|टूटा फूटा/], ["rich", /अमीर|सेठ|करोड़पति|राजा|रानी|महल|बंगल/], ["rural", /गरीब|झोपड़|किसान|गाँव/]]);
  const TUNE = N([["scary", /भूत|चुड़ैल|डर|डरावन|सुनसान|साया/], ["sad", /दुख|उदास|आँसू|मर गय|अकेल|बिछड़|रोत/], ["thrill", /चोर|पुलिस|भागो|खज़ाना|ख़तरा|खतरा|जासूस|सुराग|लड़ाई|हमला|राक्षस|बचाओ/], ["funny", /हा\s*हा|मज़ाक|चुटकुल|उल्लू|पागल|मज़ेदार/], ["happy", /बधाई|जीत|खुश|मज़ा|नाच|शादी|जन्मदिन|वाह/]]);
  /* कहानी में "कार", "ट्रेन", "सेब" जैसा नाम आए तो वो चीज़ सीन में अपने आप रखी जाती है: सीन में ज़्यादा से ज़्यादा दो, और छोटी चीज़ें मेज़ पर */
  const UNSURE = new Set(["motorbus", "fruit~3", "water~4"]), SURE = N([["fruit~3", /पके आम|मीठे आम|आम खा|आमों /], ["motorbus", /बस में (?:बैठ|चढ़|चल)|बस से (?:जा|आ|उतर)|बस आ (?:रह|ग)/]]);
  const HAVE = {station:["rail"], airport:["plane"], bus:["motorbus"], river:["boat"], road:["street"], gym:["gymkit"], cafe:["drinks"], dhaba:["meal"], kitchen:["kitchen"], playground:["playset"], haunted:["light"], temple:["puja"]};
  const RIDES = {bike:"bike", row:"boat", skate:"skate", drive:"motor", eat:"", read:""};
  function things(text, scene, inside){
    const l = Objects.find(text, o => o.auto && !UNSURE.has(o.id) && !(HAVE[scene] || []).includes(o.base)), k = hit(SURE, text); if (k && !(HAVE[scene] || []).includes(Objects.get(k).base)) l.push(Objects.get(k));
    const said = o => { const m = o.x.exec(text.normalize("NFC")); return !m || !/^(?:\s+\S+){0,3}\s+(?:नहीं|मत)(?:\s|।|$)/.test(text.normalize("NFC").slice(m.index + m[0].length)); };
    return l.filter(o => said(o) && !(inside && (o.w > (o.own ? 110 : 62) || o.h > (o.own ? 190 : 130) || o.air))).sort((m, n) => (n.own || 0) - (m.own || 0)).slice(0, 2);
  }
  const CROWD = {market:9, fair:12, ground:8, station:8, stage:0, court:7, airport:5}, OUT = s => !ScenesEngine.IN.has(s) && !["cave", "space"].includes(s);
  const SEASON = N([["autumn", /पतझड़|सूखे पत्त/], ["spring", /बसंत|फूल खिल/], ["winter", /कड़ाके की ठंड|सर्दियों|जाड़े/], ["summer", /भीषण गर्मी|गर्मियों|लू चल/]]), CITY = N([["banaras", /बनारस|काशी|वाराणसी/], ["jaipur", /जयपुर/], ["mumbai", /मुंबई|बंबई/], ["rishikesh", /ऋषिकेश|लक्ष्मण झूला/], ["delhi", /दिल्ली/], ["agra", /आगरा|ताजमहल/], ["kolkata", /कोलकाता|कलकत्ता/], ["amritsar", /अमृतसर|स्वर्ण मंदिर/]]), SKYX = N([["rainbow", /इंद्रधनुष/], ["kites", /पतंग/], ["meteor", /टूटता तारा|टूटते तारे|उल्का/], ["balloons", /हवाई गुब्बार/]]), PETX = N([["dog", /कुत्ता|कुत्ते/], ["cat", /बिल्ली/], ["cow", /गाय/], ["goat", /बकरी/], ["hen", /मुर्गी/], ["monkey", /बंदर/], ["peacock", /मोर\s/]]), HUEX = {scary:"dark", sad:"cold"};
  // "फिर से सोचो": हर बार थोड़ा अलग चुनाव
  const ALT = {clap:["thumbs", "victory", "jump"], laugh:["clap", "dance"], surprise:["facepalm", "shrug"], think:["search", "akimbo"], yes:["thumbs", "smile"], no:["stop", "fold"], point:["beckon", "lookup"], namaste:["wave", "bow"], angry:["fold", "shout"], cry:["ache", "lookdown"], scared:["shiver", "hide"], shrug:["think", "akimbo"], thumbs:["clap", "smile"], wave:["namaste", "smile"]};
  const hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.codePointAt(0)) >>> 0; return h; };
  // AI ने पूरी कहानी पढ़कर जो बताया, वो यहाँ लाइन के शब्दों के हिसाब से रहता है
  const keyOf = it => hash(Story.nfc((it.who || "") + "|" + (it.say || "")).trim()).toString(36);
  // किसी लिखाई में कौन सा मूड कितनी बार
  const tuneOf = s => { let best = "", top = 0; for (const [k, x] of TUNE){ const n = (s.match(new RegExp(x.source, "gi")) || []).length * (k === "scary" || k === "sad" ? 1.3 : 1); if (n > top){ top = n; best = k; } } return [best, top]; };
  const clean = it => { for (const k in it) if (it[k] === "none" && k !== "music") delete it[k]; if (it.type === "line" && !it.action) it.action = ""; return it; };
  /* खास शब्द और हेडिंग: "अगले दिन", "10 लाख रुपये", "सावधान!" जैसी बात पूरी स्क्रीन पर */
  const EDGE = "(?=[\\s!！?।,.:]|$)", rx = s => new RegExp(s.normalize("NFC"), "u");
  const HEAD = [rx("^(?:(?:भाग|अध्याय|एपिसोड|कड़ी|नियम|कदम|स्टेप)\\s+[\\d०-९\\p{L}\\p{M}]+|(?:पहला|दूसरा|तीसरा|चौथा|पाँचवाँ|आख़िरी|आखिरी)\\s+(?:नियम|कदम|दिन|सवाल|राज़|मौका|तरीका|तरीक़ा|भाग))" + EDGE), rx("^(?:अगले दिन|अगली सुबह|उसी रात|उसी शाम|कुछ (?:दिन|साल|महीने|देर|घंटे) बाद|[\\d०-९\\p{L}\\p{M}]+ (?:दिन|साल|महीने|घंटे|हफ़्ते) बाद|कई साल पहले|बहुत समय पहले)" + EDGE)];
  const MORAL = rx("^(?:कहानी की\\s+)?(?:सीख|शिक्षा|सबक)\\s*[:,-]\\s*(.{4,40}?)[।.!]?$"), QUOTE = /["“‘]([^"”’]{2,24})["”’]/, MONEY = rx("[\\d०-९\\p{L}\\p{M}]+\\s+(?:लाख|करोड़|हज़ार)(?:\\s+रुपये|\\s+रुपए)?" + EDGE), LOUD = rx("(?:^|\\s)(सावधान|ख़बरदार|खबरदार|धमाका|बधाई हो|मुबारक हो|जीत गए|हम जीत गए|हार गए|खज़ाना|ख़ज़ाना|गिरफ़्तार|चमत्कार|इनाम|आग लग गई|भूकंप|बचाओ|भागो|शाबाश)" + EDGE), PLAIN = rx("^(?:नमस्ते|अरे|हाँ|नहीं|वाह|अच्छा|ठीक है|जी|हा हा|ओह|भाई|सुनो|राम राम|प्रणाम|ये लो|लो|म्याऊँ|भौं|आओ|चलो|रुको)");
  function headline(it){
    const s = Story.nfc(it.say || "").trim(); let m; if (!s) return ""; if (!it.who) for (const x of HEAD) if (m = s.match(x)) return m[0].trim(); if (m = s.match(MORAL)) return m[1].trim(); if (m = s.match(QUOTE)) return m[1].trim(); if (m = s.match(MONEY)) return m[0].trim(); if (m = s.match(LOUD)) return m[1] + "!"; return it.who && /[!！]$/.test(s) && s.split(/\s+/).length <= 2 && s.length > 3 && !PLAIN.test(s) ? s.replace(/[!！]+$/, "!") : "";
  }
  function bigWords(out, set){ if (set.bigwords === "none") return; let gap = 9; for (const i of out){ if (i.type !== "line") continue; gap++; if (i.big){ gap = 0; continue; } if (i.mute) continue; const w = headline(i); if (w && (gap >= 4 || !i.who && gap >= 2)){ i.big = w; gap = 0; } } }
  function fill(items, set, music, more = {}){
    const {seed = 0, brain = null} = more;
    const out = items.map(it => ({...it})), on = set.autofill !== false; if (!on) return out.map(clean);
    const all = Story.nfc(out.map(i => i.say || "").join(" ")), [main, sure] = tuneOf(all), tune = main && sure >= 1 ? main : "calm"; let light = "", lastPlace = null;
    const first = {}, house = hash(all.slice(0, 40)) % 5; let sceneNo = -1;
    if (brain) for (const it of out){ if (it.type === "line"){ const h = brain.lines?.[keyOf(it)]; if (h) for (const k in h) if (it[k] === undefined || it[k] === "") it[k] = h[k]; } else if (it.type === "scene"){ const h = brain.scenes?.[++sceneNo]; if (h && h.scene === it.scene) for (const k in h) if (k !== "scene" && !it[k]) it[k] = h[k]; } }
    for (let a = 0; a < out.length; a++){
      const p = out[a]; if (p.type !== "scene") continue; let b = a + 1; while (b < out.length && out[b].type !== "scene") b++;
      const say = out.slice(a + 1, b).filter(i => i.type === "line"), text = Story.nfc(say.map(i => i.say).join(" ")), told = Story.nfc(say.filter(i => !i.who).map(i => i.say).join(" ")) + " " + Story.nfc(say.slice(0, 2).map(i => i.say).join(" ")), who = Story.nfc(say.map(i => i.who).join(" "));
      if (!p.light && p.scene !== "night"){ const l = hit(LIGHT, told); p.light = l || (p.scene === lastPlace ? light : "") || (p.scene === "haunted" ? "night" : ""); } light = p.light === "none" ? "" : p.light; lastPlace = p.scene;
      if (!p.weather && OUT(p.scene)) p.weather = hit(WEATHER, text); if (!p.decor) p.decor = hit(DECOR, text); if (!p.look && !p.bg) p.look = hit(LOOK, told + " " + who);
      if (p.crowd === undefined || p.crowd === "") p.crowd = CROWD[p.scene] || (/भीड़|सब लोग|मेहमान/.test(text) ? 9 : 0) || (p.decor === "wedding" ? 7 : 0); if (!p.trans && a > 0) p.trans = "fade";
      if (!p.season) p.season = hit(SEASON, all); if (p.season && !OUT(p.scene)) p.season = ""; if (!p.city && OUT(p.scene)) p.city = hit(CITY, all); if (!p.sky && OUT(p.scene)) p.sky = hit(SKYX, text); if (!p.pet) p.pet = hit(PETX, told); if (!p.till && /(?:रात|शाम) हो ग|दिन ढल/.test(text) && !/रात|शाम/.test(told)) p.till = /रात हो/.test(text) ? "night" : "evening";
      if (!p.hue && !p.bg){ const [k, n] = tuneOf(text); if (n >= 3 && HUEX[k]) p.hue = HUEX[k]; if (p.memory) p.hue = "retro"; if (seed && !p.hue) p.hue = ["", "warm", "", "cold", "candy", ""][(seed + a) % 6]; }
      if (ScenesEngine.HOUSE.includes(p.scene)){ p.house = (house + seed) % 5; if (a > 0 && (p.trans === "fade" || !p.trans) && !items[a].trans){ const q = out.slice(0, a).filter(i => i.type === "scene").pop(); if (q && ScenesEngine.HOUSE.includes(q.scene) && q.scene !== p.scene && !p.card) p.trans = "room"; } }
      { // वही जगह दोबारा आए तो सामान, बोर्ड और ढंग वही रहे
        const w = first[p.scene]; if (w) for (const k of ["props", "sign", "look", "city", "season", "pet", "art"]) if (!p[k] && w[k]) p[k] = w[k]; if (!w) first[p.scene] = p; }
      { // खेल: एक फुटबॉल खेले तो बाकी भी साथ खेलें, और पीछे गोल पोस्ट हो
        const l = out.slice(a + 1, b), cast = [...new Set(l.flatMap(i => i.type === "line" ? [i.who] : i.names || []).filter(Boolean))].filter(n => { const c = CharacterEngine.get(n) || CharacterEngine.resolve(n); return !c || c.beast === "none"; }); let game = "";
        for (const i of l){ if (i.type !== "line" || i.mute) continue; const k = i.action && i.action !== "none" ? i.action : i.action === "none" ? "" : hit(ACT, Story.nfc(i.say || "")); if (!["football", "dribble"].includes(k)) continue; game = k; if (i.also === undefined && k === "football"){ const mates = cast.filter(n => n !== i.who).slice(0, 5); if (mates.length) i.also = mates.map(who => ({who, action:k})); } }
        if (!p.props && !p.bg && set.autoprops !== false){ const inside = !OUT(p.scene), got = game && !inside ? [{k:game === "football" ? "goal" : "goal~2", x:89, d:-7}] : [], more = things(text, p.scene, inside).filter(o => !(game && ["football", "goal"].includes(o.base)) && !l.some(i => RIDES[i.action || hit(ACT, Story.nfc(i.say || ""))] === o.base)).slice(0, 2 - got.length); let side = got.length ? 0 : (hash(text) % 2);
          for (const o of more){ const flat = o.small && !o.bounce && !o.air; const x = o.air ? 30 : side++ % 2 ? (flat ? 8 : 15) : (flat ? 92 : 85); got.push({k:o.id, x, d:flat ? -3 : -7, ...(flat ? {on:1} : {}), ...(!o.air && o.go && !inside && /चल|जा रह|आ रह|आई|आया|दौड़|भाग|निकल/.test(text) ? {go:x < 50 ? "right" : "left"} : {})}); }
          if (got.length) p.props = got; } }
      if (set.autowear !== false && !p.bg){ const names = [...new Set(out.slice(a + 1, b).flatMap(i => i.type === "line" ? [i.who] : i.names || []).filter(Boolean))]; const dress = p.weather === "snow" || p.season === "winter" && OUT(p.scene) ? "sweater" : p.scene === "bedroom" && ["night", "dark"].includes(p.light) ? "nightsuit" : p.scene === "bathroom" ? "" : "";
        for (const n of names){ const l = CharacterEngine.get(n) || CharacterEngine.resolve(n); if (!l || l.beast !== "none") continue; if (dress && ["shirt", "none", "tshirt", "tie", "kurta", "jersey"].includes(l.outfit) && !p.wear?.[n]) p.wear = {...(p.wear || {}), [n]:dress}; if (["rain", "storm"].includes(p.weather) && OUT(p.scene) && !p.state?.[n]){ if (hash(n) % 2) p.hold = {...(p.hold || {}), [n]:"umbrella"}; else p.state = {...(p.state || {}), [n]:"wet"}; } } }
      if (!p.music && set.automusic && !music){ const [k, n] = tuneOf(text); p.music = n >= 2 || n >= 1 && ["scary", "sad", "thrill"].includes(k) ? k : tune; }
      for (const k of ["light", "weather", "decor", "look", "crowd", "season", "city", "sky", "pet", "till", "hue"]) if (!p[k]) delete p[k];
    }
    let was = "", fx = 0;
    for (const it of out){
      if (it.type === "scene"){ fx = 0; was = ""; continue; } if (it.type !== "line" || it.mute) continue; const s = Story.nfc(it.say || "");
      if (it.who){ if (!it.action){ const k = hit(ACT, s); it.action = k && k !== was && !(k === "run" && it.mount) ? k : ""; if (seed && it.action && ALT[it.action] && hash(s + seed) % 3) it.action = ALT[it.action][hash(s + seed) % ALT[it.action].length]; } was = it.action; if (!it.mood) it.mood = hit(MOOD, s); if (!it.tone) it.tone = hit(TONE, s); }
      if (!it.fx && !fx) it.fx = hit(FX, s); if (it.fx && it.fx !== "none") fx = 1; if (!it.sfx) it.sfx = hit(SFX, s); for (const k of ["mood", "tone", "fx", "sfx"]) if (!it[k]) delete it[k];
    }
    // खुले में अकेला चलता किरदार: सड़क साथ साथ सरके
    for (let a = 0; a < out.length; a++){ const p = out[a]; if (p.type !== "scene" || !OUT(p.scene) || p.bg) continue; let b = a + 1; while (b < out.length && out[b].type !== "scene") b++; const l = out.slice(a + 1, b), who = new Set(l.flatMap(i => i.type === "line" ? [i.who] : i.names || []).filter(Boolean)); if (who.size === 1) for (const i of l) if (i.type === "line" && !i.cam && ["walk", "run", "cycle", "drive", "bike", "skate"].includes(i.action)) i.cam = "track"; }
    bigWords(out, set);
    if (set.autocam !== "none") CameraEngine.choose(out, set.spin, hash, seed);
    return out.map(clean);
  }
  // पूरी कहानी के हिसाब से: सुनाने वाले की आवाज़, बोलने की रफ़्तार, लिखावट का साइज़
  function settings(set, items){
    const [k, n] = tuneOf(Story.nfc(items.map(i => i.say || "").join(" "))), m = n >= 1 ? k : "", r = {...set};
    if (set.narrator === "auto") r.narrator = m === "scary" || m === "thrill" ? "kokoro-hm_omega" : m === "funny" ? "kokoro-hf_alpha" : "kokoro-hf_beta";
    if (set.speed === "auto") r.speed = {scary:"0.93", sad:"0.92", funny:"1.05", thrill:"1.04"}[m] || "1"; if (set.capsize === "auto") r.capsize = ["tall", "post"].includes(set.shape) ? "1.25" : "1"; return r;
  }
  return {fill, settings, keyOf};
})();
