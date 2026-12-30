"use strict";
/* निर्देशक: सुनाने वाले की लाइन पढ़कर तय करता है कि कौन क्या करे, और आने वाले कल की बात पर अभी कुछ न हो।
   AI के बिना चलता है; AI ने पहले ही तय किया हो तो उसे नहीं बदलता। */
const Director = (() => {
  const nfc = s => String(s || "").normalize("NFC"), rg = (s, f) => new RegExp(nfc(s), f), esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const END = "(?=[\\s।,!?;\"'”’]|$)", START = "(?:^|[\\s\"'“‘(])";
  const FUTURE = rg("(?:ऊँगा|ऊँगी|ूँगा|ूँगी|ूंगा|ूंगी|एंगे|एँगे|ेंगे|ेंगी|एगा|एगी|ेगा|ेगी|ओगे|ओगी|लूँ|लूं)" + END);
  const PROPOSAL = rg(START + "(?:चलो|आओ|चलें|अभी|देखो)" + END);
  const NEG = rg(START + "(?:नहीं|मत|न|अगर|यदि)" + END);
  // आगे की बात वाले हिस्से खाली कर देते हैं (लंबाई वही रहती है, ताकि जगहें न खिसकें)
  const now = text => nfc(text).replace(/[^।,!?;]+[।,!?;]*/g, c => { const bare = c.replace(/[।,!?;\s]+$/, ""); return FUTURE.test(bare) && !PROPOSAL.test(c) ? " ".repeat(c.length) : c; });

  const GO = "(?:ा|ी|े|ता|ती|ते|ने|कर|\\s+(?:रहा|रही|रहे|पड़ा|पड़ी|पड़े|गया|गई|गए|लगा|लगी|लगे))";
  const VERBS = [
    ["far", "(?:चला\\s+गया|चली\\s+गई|चले\\s+गए)"], ["near", "(?:पास\\s+(?:आया|आई|आए|गया|गई|गए|पहुँचा|पहुँची|पहुँचे))"],
    ["run", "(?:दौड़|भाग)" + GO], ["dance", "नाच" + GO], ["cry", "(?:रोया|रोई|रोए|रोता|रोती|रोते|रोने|रोकर|रो\\s+(?:पड़ा|पड़ी|पड़े|रहा|रही|रहे))"],
    ["laugh", "(?:हँस|हंस)" + GO], ["walk", "(?:(?:टहल|घूम)" + GO + "|चल\\s+(?:पड़ा|पड़ी|पड़े|रहा|रही|रहे)|चलने\\s+(?:लगा|लगी|लगे))"],
    ["sit", "बैठ(?:ा|ी|े|कर|\\s+(?:गया|गई|गए))"], ["stand", "खड़(?:ा|ी|े)\\s+(?:हो\\s+)?(?:गया|गई|गए|हुआ|हुई|हुए)"],
    ["sleep", "सो\\s+(?:गया|गई|गए|रहा|रही|रहे)"], ["jump", "(?:कूद|उछल)" + GO], ["clap", "तालि?(?:याँ|यां|ी)\\s+बजा"], ["wave", "हाथ\\s+हिला"],
    ["namaste", "(?:नमस्ते|प्रणाम)\\s+(?:किया|की)"], ["sing", "(?:गाना\\s+गा|गाने\\s+(?:लगा|लगी|लगे))"], ["eat", "(?:खाया|खाई|खाने\\s+(?:लगा|लगी|लगे)|खा\\s+(?:रहा|रही|रहे))"],
    ["read", "पढ़(?:ा|ी|ने|\\s+(?:रहा|रही|रहे))"], ["think", "(?:सोचने\\s+(?:लगा|लगी|लगे)|सोच\\s+(?:रहा|रही|रहे)|सोच\\s+में)"],
    ["scared", "(?:डर\\s+(?:गया|गई|गए)|डरने\\s+(?:लगा|लगी|लगे)|काँप)"], ["surprise", "(?:चौंक|हैरान\\s+(?:हो|रह))"], ["angry", "(?:गुस्सा\\s+हो|गुस्से\\s+(?:में|से))"],
    ["fall", "गिर\\s+(?:गया|गई|गए|पड़)"], ["point", "इशारा\\s+किया"], ["hug", "गले\\s+(?:लग|मिल)"],
  ].map(([a, x]) => [a, rg(START + "(?:" + x + ")")]);

  // नाम तभी करने वाला है जब उसके बाद को/से/का… न लगा हो
  const subjects = (clause, cast) => cast.filter(n => rg(START + esc(nfc(n)) + "(?!\\s+(?:को|से|का|की|के|पर|में)" + END + ")" + END).test(clause));
  const ALL = rg(START + "(?:दोनों|सब|सभी|तीनों|चारों|सारे)" + END), SAME = rg(START + "(?:वह|वो|वे|उसने|उन्होंने|और|फिर)" + END);

  // लौटाता है [{who, action, after}]; after = वो शब्द जिस पर हरकत शुरू हो
  function narrate(text, cast, known){
    const out = []; let last = [], line = now(text);
    // "राजू और मीना" एक साथ करने वाले हैं, इन्हें अलग हिस्सों में नहीं बाँटना
    for (const a of cast) for (const b of cast) if (a !== b) line = line.replace(rg(START + "(" + esc(nfc(a)) + ")\\s+(?:और|तथा)\\s+(?=" + esc(nfc(b)) + END + ")", "g"), (m, n) => m.slice(0, m.indexOf(n) + n.length) + " ");
    for (const clause of line.split(rg("[।!?;,]|" + START + "(?:और|फिर|लेकिन|मगर|तो)" + END))){
      const c = clause.trim(); if (!c) continue;
      const named = subjects(c, cast), who = ALL.test(c) ? cast : named.length ? named : last;
      if (NEG.test(c)){ if (named.length) last = named; continue; }
      for (const [action, x] of VERBS){
        const m = x.exec(c); if (!m || !known.includes(action)) continue;
        for (const w of who) if (!out.some(o => o.who === w)) out.push({who:w, action, after:m[0].replace(/^["'“‘(\s]+/, "").split(/\s+/)[0]});
        break;
      }
      if (named.length) last = named; else if (!SAME.test(c) && ALL.test(c)) last = cast;
    }
    return out;
  }
  // भरी हुई कहानी के हर सीन में सुनाने वाली लाइनों पर हरकत जोड़ो
  function direct(list, known){
    let cast = [];
    list.forEach((it, i) => {
      if (i === 0 || it.type === "scene"){ const s = new Set(); for (let k = it.type === "scene" ? i + 1 : i; k < list.length && list[k].type !== "scene"; k++){ const l = list[k]; if (l.who) s.add(l.who); for (const n of l.names || []) s.add(n); } cast = [...s]; }
      if (it.type !== "line" || it.who || it.mute || !it.say || it.action === "none") return;
      const busy = new Set([...(it.also || []).map(o => o.who), ...Object.keys(it.goals || {})]);
      const more = narrate(it.say, cast, known).filter(o => !busy.has(o.who));
      if (more.length) it.also = [...(it.also || []), ...more];
    });
    return list;
  }
  return {now, narrate, direct};
})();
