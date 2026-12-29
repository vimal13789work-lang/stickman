"use strict";
/* ऑटोमेटिक: जो आपने खुद नहीं चुना, वो कहानी पढ़कर अपने आप तय होता है: एक्शन, भाव, लहजा, असर, रोशनी, मौसम, सजावट, भीड़, म्यूज़िक।
   असली कहानी में कुछ नहीं लिखा जाता, इसलिए बाद में मैनुअल करो तो सब वैसा ही मिलता है जैसा आपने रखा था।
   खाली = ऑटोमेटिक, "none" = जानबूझकर कुछ नहीं, बाकी = आपकी पसंद। */
const Auto = (() => {
  const N = l => l.map(([k, x]) => [k, new RegExp(x.source.normalize("NFC"), "i")]), hit = (l, s) => (l.find(x => x[1].test(s)) || [])[0] || "";
  const ACT = N([["namaste", /नमस्ते|प्रणाम|राम राम|जय श्री/], ["laugh", /हा\s*हा|ही\s*ही|मज़ाक|हँसी/], ["clap", /वाह|शाबाश|बधाई|मुबारक/], ["scared", /बचाओ|डर लग|भूत/], ["cry", /रोना|दुख|मर गय|माफ़ कर|काश/], ["surprise", /हे भगवान|क्या\s*[!?]{2}|बाप रे|सच में\s*[!?]|अरे\s*[!,]/], ["angry", /चुप कर|चुप रह|गुस्सा|निकल जा|बदतमीज़|तेरी हिम्मत/], ["phone", /हेलो|हैलो|फ़ोन पर/], ["victory", /जीत गय|हम जीत|कर दिखाया/], ["dance", /नाच|पार्टी/], ["run", /भागो|जल्दी चलो|दौड़ो/], ["wave", /बाय|अलविदा|फिर मिलेंगे/], ["thumbs", /बहुत बढ़िया|बहुत अच्छ|मज़ा आ/], ["beckon", /इधर आ|यहाँ आ|आओ ना/], ["stop", /^(?:रुको|ठहरो|रुक जा)/], ["pray", /हे प्रभु|भगवान से|दुआ/], ["ache", /भूख लगी|पेट में|दर्द हो/], ["tired", /थक गय/], ["shiver", /ठंड लग|बहुत ठंड/], ["eat", /खा लो|खाना खा|स्वाद/], ["read", /चिट्ठी|किताब में|लिखा है/], ["think", /सोच|शायद|पता नहीं|समझ नहीं/], ["give", /ये लो|यह लो|ले लो/], ["yes", /^(?:हाँ|जी हाँ|ठीक है|बिल्कुल)/], ["no", /^(?:नहीं|ना)(?:\s|,|।|$)|कभी नहीं/], ["point", /वो देख|वहाँ देख|उधर|वो रहा/], ["shrug", /\?\s*$/]]);
  const MOOD = N([["cry", /रोते|आँसू|मर गय|छोड़कर चल/], ["scared", /डर|भूत|बचाओ|काँप/], ["angry", /गुस्स|चुप कर|निकल जा|धोखा|झूठ बोल/], ["sad", /दुख|उदास|अकेल|काश|माफ़ कर|गरीब/], ["love", /प्यार करत|आई लव|दिल से/], ["surprise", /बाप रे|हे भगवान|क्या\s*[!?]{2}/], ["laugh", /हा\s*हा|मज़ाक/], ["happy", /वाह|बधाई|शुक्रिया|धन्यवाद|मज़ा|खुश|बढ़िया|नमस्ते/]]);
  const TONE = N([["shout", /[!！]{2,}|बचाओ|सुनो सब/], ["whisper", /धीरे बोल|चुपचाप सुन|श्श|किसी को मत बताना/]]);
  const FX = N([["confetti", /जीत गय|बधाई|मुबारक|जश्न/], ["fireworks", /आतिशबाज़ी|पटाख/], ["hearts", /प्यार करत|आई लव/], ["boom", /धमाक|बम फट|धड़ाम/], ["sparkle", /जादू|चमत्कार/]]), SFX = N([["knock", /दरवाज़ा खट|कोई आया है|दस्तक/], ["ring", /फ़ोन बज|फोन बज/], ["ding", /घंटी/], ["bird", /चिड़िया|कोयल/], ["thunder", /बिजली कड़क/]]);
  const LIGHT = N([["night", /रात|आधी रात|चाँदनी|तारे/], ["evening", /शाम|सूरज ढल|सूर्यास्त/], ["morning", /सुबह|सवेर|भोर/], ["noon", /दोपहर|तेज़ धूप/]]), WEATHER = N([["storm", /तूफ़ान|आँधी|बिजली कड़क/], ["rain", /बारिश|बरसात|भीग/], ["snow", /बर्फ़ गिर|बर्फबारी|बर्फ़बारी/], ["fog", /कोहर|धुंध/]]);
  const DECOR = N([["diwali", /दिवाली|दीपावली/], ["holi", /होली/], ["wedding", /शादी|दूल्हा|दुल्हन|बारात/], ["birthday", /जन्मदिन|जन्म दिन|बर्थडे/], ["freedom", /स्वतंत्रता दिवस|गणतंत्र|पंद्रह अगस्त|15 अगस्त|तिरंगा/], ["xmas", /क्रिसमस|सांता/]]), LOOK = N([["old", /खंडहर|पुराना घर|पुराने घर|पुरानी हवेली|सुनसान|टूटा फूटा/], ["rich", /अमीर|सेठ|करोड़पति|राजा|रानी|महल|बंगल/], ["rural", /गरीब|झोपड़|किसान|गाँव/]]);
  const TUNE = N([["scary", /भूत|चुड़ैल|डर|डरावन|सुनसान|साया/], ["sad", /दुख|उदास|आँसू|मर गय|अकेल|बिछड़|रोत/], ["thrill", /चोर|पुलिस|भागो|खज़ाना|ख़तरा|खतरा|जासूस|सुराग|लड़ाई|हमला|राक्षस|बचाओ/], ["funny", /हा\s*हा|मज़ाक|चुटकुल|उल्लू|पागल|मज़ेदार/], ["happy", /बधाई|जीत|खुश|मज़ा|नाच|शादी|जन्मदिन|वाह/]]);
  const CROWD = {market:9, fair:12, ground:8, station:8, stage:0, court:7, airport:5}, OUT = s => !ScenesEngine.IN.has(s) && !["cave", "space"].includes(s);
  // किसी लिखाई में कौन सा मूड कितनी बार
  const tuneOf = s => { let best = "", top = 0; for (const [k, x] of TUNE){ const n = (s.match(new RegExp(x.source, "gi")) || []).length * (k === "scary" || k === "sad" ? 1.3 : 1); if (n > top){ top = n; best = k; } } return [best, top]; };
  const clean = it => { for (const k in it) if (it[k] === "none" && k !== "music") delete it[k]; if (it.type === "line" && !it.action) it.action = ""; return it; };
  function fill(items, set, music){
    const out = items.map(it => ({...it})), on = set.autofill !== false; if (!on) return out.map(clean);
    const all = Story.nfc(out.map(i => i.say || "").join(" ")), [main, sure] = tuneOf(all), tune = main && sure >= 1 ? main : "calm"; let light = "", lastPlace = null;
    for (let a = 0; a < out.length; a++){
      const p = out[a]; if (p.type !== "scene") continue; let b = a + 1; while (b < out.length && out[b].type !== "scene") b++;
      const say = out.slice(a + 1, b).filter(i => i.type === "line"), text = Story.nfc(say.map(i => i.say).join(" ")), told = Story.nfc(say.filter(i => !i.who).map(i => i.say).join(" ")) + " " + Story.nfc(say.slice(0, 2).map(i => i.say).join(" ")), who = Story.nfc(say.map(i => i.who).join(" "));
      if (!p.light && p.scene !== "night"){ const l = hit(LIGHT, told); p.light = l || (p.scene === lastPlace ? light : "") || (p.scene === "haunted" ? "night" : ""); } light = p.light === "none" ? "" : p.light; lastPlace = p.scene;
      if (!p.weather && OUT(p.scene)) p.weather = hit(WEATHER, text); if (!p.decor) p.decor = hit(DECOR, text); if (!p.look && !p.bg) p.look = hit(LOOK, told + " " + who);
      if (p.crowd === undefined || p.crowd === "") p.crowd = CROWD[p.scene] || (/भीड़|सब लोग|मेहमान/.test(text) ? 9 : 0) || (p.decor === "wedding" ? 7 : 0); if (!p.trans && a > 0) p.trans = "fade";
      if (!p.music && set.automusic && !music){ const [k, n] = tuneOf(text); p.music = n >= 2 || n >= 1 && ["scary", "sad", "thrill"].includes(k) ? k : tune; }
      for (const k of ["light", "weather", "decor", "look", "crowd"]) if (!p[k]) delete p[k];
    }
    let was = "", fx = 0;
    for (const it of out){
      if (it.type === "scene"){ fx = 0; was = ""; continue; } if (it.type !== "line" || it.mute) continue; const s = Story.nfc(it.say || "");
      if (it.who){ if (!it.action){ const k = hit(ACT, s); it.action = k && k !== was && !(k === "run" && it.mount) ? k : ""; } was = it.action; if (!it.mood) it.mood = hit(MOOD, s); if (!it.tone) it.tone = hit(TONE, s); }
      if (!it.fx && !fx) it.fx = hit(FX, s); if (it.fx && it.fx !== "none") fx = 1; if (!it.sfx) it.sfx = hit(SFX, s); for (const k of ["mood", "tone", "fx", "sfx"]) if (!it[k]) delete it[k];
    }
    return out.map(clean);
  }
  // पूरी कहानी के हिसाब से: सुनाने वाले की आवाज़, बोलने की रफ़्तार, लिखावट का साइज़
  function settings(set, items){
    const [k, n] = tuneOf(Story.nfc(items.map(i => i.say || "").join(" "))), m = n >= 1 ? k : "", r = {...set};
    if (set.narrator === "auto") r.narrator = m === "scary" || m === "thrill" ? "kokoro-hm_omega" : m === "funny" ? "kokoro-hf_alpha" : "kokoro-hf_beta";
    if (set.speed === "auto") r.speed = {scary:"0.93", sad:"0.92", funny:"1.05", thrill:"1.04"}[m] || "1"; if (set.capsize === "auto") r.capsize = ["tall", "post"].includes(set.shape) ? "1.25" : "1"; return r;
  }
  return {fill, settings};
})();
