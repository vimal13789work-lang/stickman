"use strict";
/* कहानी: टेक्स्ट को लाइनों में पढ़ना, और हर लाइन का समय और जगह तय करना। */
const Story = (() => {
  // क्रम मायने रखता है: ज़्यादा खास शब्द पहले।
  const ACTIONS = [
    ["sneak",  "दबे पाँव चलो", /दबे|चुपके|sneak/i],
    ["shake",  "हाथ मिलाओ",  /हाथ\s*मिला|handshake/i],
    ["yes",    "हाँ में सिर हिलाओ", /^हाँ|^हां|nod|^yes/i],
    ["no",     "ना में सिर हिलाओ", /^ना(\s|$)|^नहीं|^no$/i],
    ["hug",    "गले लगो",    /गले|hug/i],
    ["run",    "दौड़ो",       /दौड़|भाग|run/i],
    ["fly",    "उड़ो",        /उड़|fly/i],
    ["fall",   "गिर जाओ",    /गिर|fall/i],
    ["sleep",  "सो जाओ",     /^सो(\s|ना|ओ|$)|नींद|sleep/i],
    ["kick",   "लात मारो",   /लात|किक|kick/i],
    ["punch",  "मुक्का मारो", /मुक्क|punch/i],
    ["sing",   "गाना गाओ",   /गाना|^गा|sing/i],
    ["phone",  "फ़ोन करो",    /फ़ोन|फोन|phone/i],
    ["read",   "पढ़ो",        /पढ़|read/i],
    ["eat",    "खाओ",        /^खा|खाना|eat/i],
    ["drink",  "पियो",       /^पी|पिय|drink/i],
    ["salute", "सलाम करो",   /सलाम|सैल्यूट|salute/i],
    ["bow",    "झुको",       /झुक|bow/i],
    ["shrug",  "कंधे उचकाओ", /कंधे|shrug/i],
    ["surprise","चौंको",     /चौंक|हैरान|surprise/i],
    ["scared", "डरो",        /^डर|scared/i],
    ["shy",    "शरमाओ",      /शरम|शर्म|shy/i],
    ["spin",   "गोल घूमो",   /घूम|spin/i],
    ["yoga",   "योग करो",    /योग|yoga/i],
    ["squat",  "कसरत करो",   /कसरत|व्यायाम|exercise/i],
    ["selfie", "सेल्फ़ी लो",   /सेल्फ|selfie/i],
    ["bat",    "बल्ला चलाओ", /बल्ला|बैटिंग|\bbat/i],
    ["drum",   "ढोल बजाओ",   /ढोल|drum/i],
    ["victory","जीत मनाओ",   /जीत|victory/i],
    ["search", "इधर उधर देखो", /इधर|ढूँढ|ढूंढ|search/i],
    ["wave",   "हाथ हिलाओ",  /हाथ\s*हिला|wave/i],
    ["namaste","नमस्ते",     /नमस्ते|प्रणाम|हाथ\s*जोड़|namaste/i],
    ["enter",  "अंदर आओ",   /अंदर|अन्दर|enter/i],
    ["exit",   "बाहर जाओ",  /बाहर|exit/i],
    ["near",   "पास आओ",    /पास|near/i],
    ["far",    "दूर जाओ",   /दूर|far/i],
    ["jump",   "कूदो",      /कूद|उछल|jump/i],
    ["sit",    "बैठो",      /बैठ|sit/i],
    ["stand",  "खड़े हो",    /खड़|उठ|stand/i],
    ["dance",  "नाचो",      /नाच|डांस|डाँस|dance/i],
    ["clap",   "ताली बजाओ", /ताली|clap/i],
    ["think",  "सोचो",      /सोच|think/i],
    ["laugh",  "हँसो",      /हँस|हंस|laugh/i],
    ["cry",    "रोओ",       /^रो|रोना|दुखी|उदास|cry|sad/i],
    ["angry",  "गुस्सा",     /गुस्स|ग़ुस्स|angry/i],
    ["point",  "इशारा करो",  /इशारा|point/i],
    ["walk",   "चलो",       /चल|walk/i],
  ];
  const SCENES = [
    ["school","स्कूल",  /स्कूल|क्लास|school/i],
    ["temple","मंदिर",  /मंदिर|मन्दिर|temple/i],
    ["market","बाज़ार", /बाज़ार|बाजार|दुकान|market/i],
    ["beach","समुद्र",  /समुद्र|बीच|beach|sea/i],
    ["hills","पहाड़",   /पहाड़|hill|mountain/i],
    ["village","गाँव",  /गाँव|गांव|खेत|village/i],
    ["office","ऑफ़िस",  /ऑफ़िस|ऑफिस|दफ़्तर|दफ्तर|office/i],
    ["hospital","अस्पताल", /अस्पताल|hospital/i],
    ["ground","मैदान",  /मैदान|स्टेडियम|ground/i],
    ["station","रेलवे स्टेशन", /स्टेशन|रेल|station/i],
    ["kitchen","रसोई",  /रसोई|किचन|kitchen/i],
    ["desert","रेगिस्तान", /रेगिस्तान|desert/i],
    ["space","अंतरिक्ष", /अंतरिक्ष|चाँद पर|space/i],
    ["stage","स्टेज",   /स्टेज|मंच|stage/i],
    ["park", "पार्क", /पार्क|बाग|जंगल|park/i],
    ["home", "घर",   /घर|कमरा|room|home/i],
    ["road", "सड़क",  /सड़क|रोड|शहर|road/i],
    ["night","रात",  /रात|night/i],
    ["plain","सादा", /सादा|खाली|plain/i],
  ];
  // मान = चलने की रफ़्तार
  const MOVES = {walk:230, near:230, far:230, enter:230, exit:230, run:520, sneak:110, hug:230};
  // हर लाइन और जगह की बाकी सेटिंग। टेक्स्ट में ऐसे लिखी जाती हैं: [भाव: खुश] [रुको: 1]
  const LINE = {
    mood: ["भाव", [["happy","खुश"],["sad","उदास"],["angry","गुस्सा"],["surprise","हैरान"],["scared","डरा हुआ"],["shy","शरमाया"],["love","प्यार"],["sleep","नींद"],["wink","आँख मारना"]]],
    cam:  ["कैमरा", [["in","पास"],["face","चेहरे पर"],["out","धीरे धीरे पास"],["pan","एक तरफ़ से दूसरी"],["shake","हिलता हुआ"],["tilt","तिरछा"],["still","स्थिर"]]],
    mark: ["निशान", [["q","सवाल"],["ex","चौंकना"],["idea","आइडिया"],["heart","दिल"],["note","संगीत"],["zzz","खर्राटे"],["anger","गुस्से का"],["sweat","पसीना"]]],
    fx:   ["असर", [["confetti","कंफ़ेटी"],["fireworks","आतिशबाज़ी"],["hearts","दिलों की बारिश"],["boom","धमाका"],["speed","रफ़्तार की लकीरें"],["flash","फ़्लैश"]]],
    sfx:  ["साउंड", [["ding","घंटी"],["clap","तालियाँ"],["boing","उछाल"],["boom","धमाका"],["horn","हॉर्न"],["whistle","सीटी"],["roll","ड्रम रोल"],["pop","पॉप"],["knock","दस्तक"],["bird","चिड़िया"],["ring","फ़ोन की घंटी"],["thunder","बिजली"],["fail","हार की धुन"],["tada","जीत की धुन"],["whoosh","सर्र"],["heart","धड़कन"]]],
    pause:["रुको", "num", 0, 5], rate:["रफ़्तार", "num", .5, 2], vol:["ज़ोर", "num", 0, 2],
    mute: ["बंद", [["1","हाँ"]]],
  };
  const PLACE = {
    weather:["मौसम", [["rain","बारिश"],["storm","तूफ़ान"],["snow","बर्फ़"],["leaves","पत्ते"],["fog","कोहरा"],["petals","फूल"]]],
    light:  ["रोशनी", [["morning","सुबह"],["evening","शाम"],["dark","अँधेरा"]]],
    trans:  ["बदलाव", [["fade","धीरे से"],["iris","गोल घेरा"],["slide","पर्दा"],["white","सफ़ेद चमक"]]],
  };
  const LEAD = .12; // लाइन शुरू होने के कितनी देर बाद बोलना शुरू हो

  // "ड़" दो तरह से टाइप होता है; NFC दोनों को एक जैसा कर देता है।
  const nfc = s => String(s).normalize("NFC");
  for (const l of [ACTIONS, SCENES]) for (const a of l) a[2] = new RegExp(nfc(a[2].source), "i");
  const find = (list, text) => list.find(a => a[2].test(nfc(text)));
  const label = (list, id) => (list.find(a => a[0] === id) || [])[1];

  // [भाव: खुश] जैसी सेटिंग निकालकर अलग करता है
  function takeExtras(line, spec, out){
    return line.replace(/\[\s*([^\]:：]+)[:：]\s*([^\]]+)\]/g, (all, k, v) => {
      const e = Object.entries(spec).find(([, d]) => nfc(d[0]) === k.trim()); if (!e) return all;
      const [key, d] = e; v = v.trim();
      if (d[1] === "num"){ const n = parseFloat(v); if (n >= d[2] && n <= d[3]) out[key] = n; else out.unknown = v; }
      else { const o = d[1].find(x => nfc(x[1]) === v || x[0] === v); if (o) out[key] = o[0]; else out.unknown = v; }
      return " ";
    });
  }
  const putExtras = (it, spec) => Object.entries(spec).map(([k, d]) => it[k] === undefined || it[k] === "" ? "" : ` [${d[0]}: ${d[1] === "num" ? it[k] : label(d[1], it[k])}]`).join("");
  // WhatsApp से कॉपी की हुई चैट में हर लाइन के आगे तारीख और समय होता है
  const chat = l => l.replace(/^\[?\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4},?\s+\d{1,2}:\d{2}(?::\d{2})?\s*(?:[ap]\.?m\.?)?\]?\s*(?:-\s*)?(?=[^:]{1,24}:)/i, "");
  // राजू ने कहा, "नमस्ते" जैसी सादी कहानी
  function prose(l){
    const m = l.match(/^(.*?)["“]([^"”]+)["”]\s*(.*)$/); if (!m) return null;
    const w = m[1].match(/([^\s,।]+)\s+(?:ने\s+(?:\S+\s+(?:से|को)\s+)?|\S+\s+से\s+)?(?:कहा|बोला|बोली|बोले|पूछा|चिल्लाया|चिल्लाई|जवाब दिया)\s*(?:कि)?\s*[,:：-]?\s*$/);
    if (!w) return null;
    const out = [], rest = m[1].slice(0, w.index).trim();
    if (rest) out.push({type:"line", who:"", say:rest, action:""});
    out.push({type:"line", who:w[1], say:m[2].trim(), action:""});
    const tail = m[3].replace(/^[।,.\s]+/, ""); if (tail) out.push(...(prose(tail) || [{type:"line", who:"", say:tail, action:""}]));
    return out;
  }

  // AI के जवाब में कोड ब्लॉक, बोल्ड, नंबर और "राजू (हँसते हुए):" जैसी चीज़ें आ जाती हैं
  function tidy(text){
    const block = [...text.matchAll(/```[^\n]*\n([\s\S]*?)(?:```|$)/g)].map(m => m[1]).join("\n");
    return (block.trim() ? block : text).split(/\r?\n/).map(l => l.replace(/\*\*|__|`/g, "").replace(/^\s*(?:#{1,6}\s+|>\s*|[-*•]\s+|\d{1,3}[.)]\s+)+/, "").replace(/^\s*([^:：\[\]()]{1,24}?)\s*\(([^)]{1,40})\)\s*[:：]\s*(.*)$/, (all, n, how, rest) => { const a = !/\[/.test(rest) && find(ACTIONS, how); return `${n}: ${rest}${a ? ` [${a[1]}]` : ""}`; }))
      .filter(l => !/^\s*(?:-{3,}|={3,})\s*$/.test(l) && !/^\s*(?:शीर्षक|टाइटल|title|म्यूज़िक|रूप)\s*[:：]/i.test(nfc(l)) && !/^\s*[\[(]?\s*(?:भाग|part)\s*[\d०-९]+\s*[\])]?\s*(?:[:：-].*)?$/i.test(l)).join("\n");
  }

  // लाइन के तीन प्रकार: {type:"scene"}, {type:"cast"} (चुपचाप खड़े किरदार), {type:"line"}
  function parse(text){
    const items = [];
    for (const raw of tidy(nfc(text)).split(/\r?\n/)){
      let line = chat(raw.trim()); if (!line) continue;
      const story = prose(line); if (story){ items.push(...story); continue; }
      const place = {}, l0 = takeExtras(line, PLACE, place).trim();
      const sc = l0.match(/^\[?\s*(?:सीन|दृश्य|scene)\s*(?:\d+|[०-९]+)?\s*[:：-]\s*([^\]]+)\]?$/i);
      if (sc){ const f = find(SCENES, sc[1]); items.push({type:"scene", scene:f ? f[0] : "plain", ...(f ? {} : {unknown:sc[1].trim()}), ...place}); continue; }
      const ca = line.match(/^(?:किरदार|cast)\s*[:：]\s*(.+)$/i);
      if (ca){ items.push({type:"cast", names:ca[1].split(/[,،]/).map(s => s.trim()).filter(Boolean)}); continue; }
      let who = "";
      const m = line.match(/^([^:：\[\]|।!?]{1,24})[:：]\s*(.*)$/);
      if (m && !(/\d\s*$/.test(m[1]) && /^\d/.test(m[2]))) { who = m[1].trim(); line = m[2]; }
      const acts = [], more = {}; line = takeExtras(line, LINE, more);
      line = line.replace(/\[([^\]]*)\]/g, (_, a) => { acts.push(a); return " "; });
      const bar = line.indexOf("|");
      if (bar >= 0){ acts.push(line.slice(bar + 1)); line = line.slice(0, bar); }
      const it = {type:"line", who, say:line.replace(/\s+/g, " ").trim(), action:"", ...more};
      for (const a of acts) if (a.trim()){
        const f = find(ACTIONS, a.trim());
        if (f) it.action = it.action || f[0]; else it.unknown = a.trim();
      }
      items.push(it);
    }
    return items;
  }
  function stringify(items){
    return items.map(it => {
      if (it.type === "scene") return "सीन: " + (it.unknown || label(SCENES, it.scene)) + putExtras(it, PLACE);
      if (it.type === "cast") return "किरदार: " + it.names.join(", ");
      const act = it.action ? label(ACTIONS, it.action) : it.unknown;
      return (it.who ? it.who + ": " : "") + it.say + (act ? ` [${act}]` : "") + putExtras(it, LINE);
    }).join("\n");
  }
  const names = items => {
    const out = new Set();
    for (const it of items) if (it.type === "line" && it.who) out.add(it.who);
    for (const it of items) if (it.type === "cast") it.names.forEach(n => out.add(n));
    return [...out];
  };

  // clipOf(item) आवाज़ लौटाता है ({dur, env, buffer}) या null; आवाज़ हो तो समय उसी से तय होता है।
  // हर सीन में सिर्फ़ वही किरदार दिखते हैं जो उसमें बोलते हैं या "किरदार:" लाइन में हैं।
  // पहले सीन से ऊपर लिखी "किरदार:" लाइन वाले पूरी कहानी में रहते हैं।
  function timeline(items, {W, H, cast, clipOf, speed = 1, intro = 0, outro = 0, tail = .5}){
    const all = names(items), u = Math.min(W / 1280, 1), lo = 90, hi = W - 90, off = 160;
    const start = items.findIndex(b => b.type === "scene"), always = start > 0 ? names(items.slice(0, start).filter(b => b.type === "cast")) : [];
    let t = intro, place = {scene:"plain"}, fresh = true, who = [], st = {}, size = 1, home; const beats = [];
    const enter = from => {
      let to = items.findIndex((b, i) => i > from && b.type === "scene"); if (to < 0) to = items.length;
      const here = items.slice(from < 0 ? 0 : from, to); who = [...new Set([...names(here), ...always])];
      const n = who.length, gap = Math.min(W / (n + .4), 420 * Math.max(u, .75));
      size = (H > W ? 1.05 : 1.25) * (n > 3 ? .8 : 1) * (n > 5 ? .8 : 1); home = i => W / 2 + (i - (n - 1) / 2) * gap; st = {};
      who.forEach((k, i) => {
        const first = here.find(b => b.type === "line" && b.who === k && !b.mute), right = home(i) >= W / 2 && n > 1;
        st[k] = {x: first && first.action === "enter" ? (right ? W + off : -off) : home(i), sit:false};
      });
    };
    if (start !== 0) enter(-1);
    items.forEach((b, index) => {
      if (b.type === "scene"){ place = b; fresh = true; enter(index); }
      if (b.type !== "line" || !(b.who || b.say) || b.mute) return;
      const clip = b.say && clipOf ? clipOf(b) : null;
      const talk = !b.say ? 0 : clip ? clip.dur : Math.max(1.3, [...b.say].length * .085 / (speed * (b.rate || 1)));
      const from = {}, sit0 = {}, act0 = b.who ? b.action : "";
      who.forEach(k => { from[k] = st[k].x; sit0[k] = st[k].sit; });
      if (b.who){
        const me = st[b.who], i = who.indexOf(b.who);
        const others = who.filter(k => k !== b.who && st[k].x > 0 && st[k].x < W);
        const near = others.sort((p, q) => Math.abs(st[p].x - me.x) - Math.abs(st[q].x - me.x))[0];
        const side = near ? Math.sign(st[near].x - me.x) || 1 : (me.x > W / 2 ? -1 : 1);
        const minGap = 150 * size, step = 260 * Math.max(u, .7);
        if (act0 === "hug" && near) me.x = st[near].x - side * 52 * size;
        else if (act0 === "near" && near) me.x = st[near].x - side * minGap;
        else if (act0 === "far") me.x -= side * step;
        else if (act0 === "exit") me.x = me.x < W / 2 ? -off : W + off;
        else if (act0 === "enter") me.x = home(i);
        else if (["walk", "near", "run", "sneak"].includes(act0)){
          const room = near ? Math.abs(st[near].x - me.x) - minGap : 1e9;
          me.x += room >= step ? side * step : -side * step;
        }
        if (act0 && act0 !== "exit" && MOVES[act0]) me.x = Math.max(lo, Math.min(hi, me.x));
        if (act0 === "sit") me.sit = true;
        else if (["stand", "jump", "dance", "kick", "fall", "sleep", "fly", "spin", "yoga", "squat", "victory"].includes(act0) || MOVES[act0]) me.sit = false;
      }
      const dist = b.who ? Math.abs(st[b.who].x - from[b.who]) : 0;
      const act = act0 ? (MOVES[act0] ? Math.max(.6, dist / MOVES[act0]) : 2) : 0;
      const dur = Math.max(talk + LEAD, act + (act0 === "hug" ? 1 : 0)) + .45 + (b.pause || 0), to = {}, sit1 = {};
      who.forEach(k => { to[k] = st[k].x; sit1[k] = st[k].sit; });
      beats.push({index, who:b.who, say:b.say, action:act0, item:b, place, first:fresh, size, clip, t0:t, dur, talk, act, from, to, sit0, sit1});
      t += dur; fresh = false;
    });
    return {beats, names:all, cast:all.map((k, i) => cast(k, i)), intro, end:t, total:beats.length ? t + tail + outro : 0, W, H};
  }
  return {LINE, PLACE, ACTIONS, SCENES, MOVES, LEAD, nfc, label, parse, stringify, names, timeline};
})();
