"use strict";
/* जो शब्द ऐप को समझ न आए (जैसे [ठिठक कर] या "सीन: पनघट"), उसका मतलब AI से पूछना। AI सिर्फ़ हमारी लिस्ट में से चुन सकता है;
   लिस्ट से बाहर का जवाब छोड़ दिया जाता है। मतलब याद रहता है, इसलिए एक शब्द पर एक ही बार पूछते हैं। */
const Words = (() => {
  const asked = new Set(); let wait = 0, busy = false;
  const kinds = scene => scene ? [["scene", "जगह", Story.SCENES], ["light", "समय", Story.PLACE.light[1]], ["weather", "मौसम", Story.PLACE.weather[1]]] : [["action", "एक्शन", Story.ACTIONS], ["mood", "भाव", Story.LINE.mood[1]], ["tone", "लहजा", Story.LINE.tone[1]], ["sfx", "साउंड", Story.LINE.sfx[1]], ["cam", "कैमरा", Story.LINE.cam[1]]];
  const missing = () => { const out = []; for (const it of items) if (it.unknown && !asked.has(it.unknown) && !out.some(o => o.word === it.unknown)) out.push({word:it.unknown, scene:it.type === "scene", say:it.say || ""}); return out.slice(0, 20); };
  const ask = l => { const list = scene => kinds(scene).map(([, n, v]) => `${n}: ${v.map(x => x[1]).filter(Boolean).join(", ")}`).join("\n"); return `एक हिंदी स्टिकमैन कार्टून ऐप को नीचे के शब्द समझ नहीं आए। हर शब्द के लिए ऐप की लिस्ट में से सबसे नज़दीकी मतलब चुनो।
${l.some(o => o.scene) ? `\nजगह वाले शब्द के लिए लिस्ट:\n${list(true)}\n` : ""}${l.some(o => !o.scene) ? `\nलाइन वाले शब्द के लिए लिस्ट:\n${list(false)}\n` : ""}
शब्द:
${l.map((o, i) => `${i + 1}. "${o.word.replace(/["\n]/g, " ").slice(0, 60)}" (${o.scene ? "जगह वाला" : "लाइन वाला"}${o.say ? `, लाइन: ${o.say.replace(/\n/g, " ").slice(0, 120)}` : ""})`).join("\n")}

जवाब सिर्फ़ इस ढंग में, हर शब्द की एक लाइन, नाम हूबहू लिस्ट वाला:
नंबर | किस्म | नाम
कोई भी नज़दीकी न हो तो: नंबर | नहीं`; };
  function read(text, l){
    const out = [], N = s => Story.nfc(s || "").trim(); for (const row of N(text).split("\n")){ const f = row.replace(/[*`"]/g, "").split("|").map(N), o = l[parseInt(f[0], 10) - 1]; if (!o || out.some(x => x.word === o.word)) continue;
      const kind = kinds(o.scene).find(k => N(k[1]) === f[1]), v = kind && kind[2].find(x => x[0] && N(x[1]) === f[2]); if (v) out.push({word:o.word, k:kind[0], v:v[0], name:v[1]}); }
    return out;
  }
  const on = () => set.aiwords !== false && set.autofill !== false && !!AI.ready();
  async function run(){
    const l = missing(); if (busy || !l.length || !on() || mode !== "idle") return; busy = true; const own = sid, c = new AbortController(), t = setTimeout(() => c.abort(), 40000);
    try {
      const got = read(await AI.chat([{role:"user", content:ask(l)}], c.signal, () => {}), l); l.forEach(o => asked.add(o.word)); if (!got.length) return;
      const here = own === sid && mode === "idle"; got.forEach(g => Story.teach(g.word, g.k, g.v)); if (!here) return;
      for (const g of got) for (const it of items) if (it.unknown === g.word){ delete it.unknown; if (g.k === "scene" || !it[g.k]) it[g.k] = g.v; }
      refresh(); toast(`AI से मतलब पूछा: ${got.map(g => `${g.word} = ${g.name}`).join(", ")}`, () => { got.forEach(g => Story.unteach(g.word)); undo(); });
    } catch (e){ console.info("words", e.message); } finally { clearTimeout(t); busy = false; }
  }
  // लिखते समय हर अक्षर पर नहीं: थोड़ा रुकने पर
  const soon = () => { clearTimeout(wait); if (on() && missing().length) wait = setTimeout(run, 1500); };
  return {soon, run, read, ask};
})();
