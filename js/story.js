"use strict";
/* कहानी: टेक्स्ट को लाइनों में पढ़ना, और हर लाइन का समय और जगह तय करना। */
const Story = (() => {
  // क्रम मायने रखता है: ज़्यादा खास शब्द पहले।
  const ACTIONS = [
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
    ["park", "पार्क", /पार्क|बाग|जंगल|गाँव|गांव|park/i],
    ["home", "घर",   /घर|कमरा|room|home/i],
    ["road", "सड़क",  /सड़क|रोड|शहर|बाज़ार|road/i],
    ["night","रात",  /रात|night/i],
    ["plain","सादा", /सादा|खाली|plain/i],
  ];
  const MOVES = {walk:1, near:1, far:1, enter:1, exit:1};
  const LEAD = .12; // लाइन शुरू होने के कितनी देर बाद बोलना शुरू हो

  // "ड़" दो तरह से टाइप होता है; NFC दोनों को एक जैसा कर देता है।
  const nfc = s => String(s).normalize("NFC");
  for (const l of [ACTIONS, SCENES]) for (const a of l) a[2] = new RegExp(nfc(a[2].source), "i");
  const find = (list, text) => list.find(a => a[2].test(nfc(text)));
  const label = (list, id) => (list.find(a => a[0] === id) || [])[1];

  // लाइन के तीन प्रकार: {type:"scene"}, {type:"cast"} (चुपचाप खड़े किरदार), {type:"line"}
  function parse(text){
    const items = [];
    for (const raw of nfc(text).split(/\r?\n/)){
      let line = raw.trim(); if (!line) continue;
      const sc = line.match(/^\[?\s*(?:सीन|दृश्य|scene)\s*[:：-]\s*([^\]]+)\]?$/i);
      if (sc){ const f = find(SCENES, sc[1]); items.push(f ? {type:"scene", scene:f[0]} : {type:"scene", scene:"plain", unknown:sc[1].trim()}); continue; }
      const ca = line.match(/^(?:किरदार|cast)\s*[:：]\s*(.+)$/i);
      if (ca){ items.push({type:"cast", names:ca[1].split(/[,،]/).map(s => s.trim()).filter(Boolean)}); continue; }
      let who = "";
      const m = line.match(/^([^:：\[\]|।!?]{1,24})[:：]\s*(.*)$/);
      if (m && !(/\d\s*$/.test(m[1]) && /^\d/.test(m[2]))) { who = m[1].trim(); line = m[2]; }
      const acts = [];
      line = line.replace(/\[([^\]]*)\]/g, (_, a) => { acts.push(a); return " "; });
      const bar = line.indexOf("|");
      if (bar >= 0){ acts.push(line.slice(bar + 1)); line = line.slice(0, bar); }
      const it = {type:"line", who, say:line.replace(/\s+/g, " ").trim(), action:""};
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
      if (it.type === "scene") return "सीन: " + (it.unknown || label(SCENES, it.scene));
      if (it.type === "cast") return "किरदार: " + it.names.join(", ");
      const act = it.action ? label(ACTIONS, it.action) : it.unknown;
      return (it.who ? it.who + ": " : "") + it.say + (act ? ` [${act}]` : "");
    }).join("\n");
  }
  const names = items => {
    const out = new Set();
    for (const it of items) if (it.type === "line" && it.who) out.add(it.who);
    for (const it of items) if (it.type === "cast") it.names.forEach(n => out.add(n));
    return [...out];
  };

  // clipOf(item) आवाज़ लौटाता है ({dur, env, buffer}) या null; आवाज़ हो तो समय उसी से तय होता है।
  function timeline(items, {W, H, cast, clipOf, speed = 1}){
    const who = names(items), n = who.length, u = Math.min(W / 1280, 1);
    const size = (H > W ? 1.05 : 1.25) * (n > 3 ? .8 : 1) * (n > 5 ? .8 : 1);
    const gap = Math.min(W / (n + .4), 420 * Math.max(u, .75));
    const home = i => W / 2 + (i - (n - 1) / 2) * gap;
    const lo = 90, hi = W - 90, off = 160, st = {};
    who.forEach((k, i) => {
      const first = items.find(b => b.type === "line" && b.who === k);
      const right = home(i) >= W / 2 && n > 1;
      st[k] = {x: first && first.action === "enter" ? (right ? W + off : -off) : home(i), sit:false};
    });
    let t = 0, scene = "plain"; const beats = [];
    items.forEach((b, index) => {
      if (b.type === "scene"){
        scene = b.scene;
        who.forEach((k, i) => { st[k].sit = false; if (st[k].x > 0 && st[k].x < W) st[k].x = home(i); });
      }
      if (b.type !== "line" || !(b.who || b.say)) return;
      const clip = b.say && clipOf ? clipOf(b) : null;
      const talk = !b.say ? 0 : clip ? clip.dur : Math.max(1.3, [...b.say].length * .085 / speed);
      const from = {}, sit0 = {}, act0 = b.who ? b.action : "";
      who.forEach(k => { from[k] = st[k].x; sit0[k] = st[k].sit; });
      if (b.who){
        const me = st[b.who], i = who.indexOf(b.who);
        const others = who.filter(k => k !== b.who && st[k].x > 0 && st[k].x < W);
        const near = others.sort((p, q) => Math.abs(st[p].x - me.x) - Math.abs(st[q].x - me.x))[0];
        const side = near ? Math.sign(st[near].x - me.x) || 1 : (me.x > W / 2 ? -1 : 1);
        const minGap = 150 * size, step = 260 * Math.max(u, .7);
        if (act0 === "near" && near) me.x = st[near].x - side * minGap;
        else if (act0 === "far") me.x -= side * step;
        else if (act0 === "exit") me.x = me.x < W / 2 ? -off : W + off;
        else if (act0 === "enter") me.x = home(i);
        else if (act0 === "walk" || act0 === "near"){
          const room = near ? Math.abs(st[near].x - me.x) - minGap : 1e9;
          me.x += room >= step ? side * step : -side * step;
        }
        if (act0 && act0 !== "exit" && MOVES[act0]) me.x = Math.max(lo, Math.min(hi, me.x));
        if (act0 === "sit") me.sit = true;
        else if (["stand", "jump", "dance"].includes(act0) || MOVES[act0]) me.sit = false;
      }
      const dist = b.who ? Math.abs(st[b.who].x - from[b.who]) : 0;
      const act = act0 ? (MOVES[act0] ? Math.max(.6, dist / 230) : 2) : 0;
      const dur = Math.max(talk + LEAD, act) + .45, to = {}, sit1 = {};
      who.forEach(k => { to[k] = st[k].x; sit1[k] = st[k].sit; });
      beats.push({index, who:b.who, say:b.say, action:act0, scene, clip, t0:t, dur, talk, act, from, to, sit0, sit1});
      t += dur;
    });
    return {beats, names:who, cast:who.map((k, i) => cast(k, i)), total:beats.length ? t + .5 : 0, size, W, H};
  }
  return {ACTIONS, SCENES, MOVES, LEAD, nfc, label, parse, stringify, names, timeline};
})();
