"use strict";
/* घूमने वाला कैमरा। चित्र 2D है, इसलिए किरदार एक गोल चक्कर पर रखे जाते हैं और पीछे की दुनिया उसी हिसाब से सरकती है।
   180 डिग्री पर दुनिया उलटी (आईने जैसी) दिखती है, यानी जैसे पीछे से देख रहे हों; 360 पर वहीं लौट आती है। */
const CameraEngine = (() => {
  const S = Math.sin, C = Math.cos, PI = Math.PI, SPIN = {sway:20, arc:60, half:180, orbit:360}, LEAST = {arc:2.6, half:4.6, orbit:5};
  const slow = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
  /* u = लाइन कितनी बीती (0 से 1); side = किस तरफ़ घूमे (बोलने वाला बीच रास्ते में सामने रहे, पीछे नहीं)
     360 पूरा चक्कर लगाकर वहीं आता है; बाकी सब जाकर वापस आते हैं, ताकि अगली लाइन में दाएँ वाला अचानक बाएँ न दिखे। */
  function angle(cam, u, side = 1, many = false){ const a = (SPIN[cam] || 0) * PI / 180 * side * (many && cam === "arc" ? .6 : 1); u = Math.max(0, Math.min(1, u)); if (cam === "orbit") return a * slow(u / .94); if (cam === "half") return a * (u < .5 ? slow(u / .42) : slow((1 - u) / .42)); return a * (1 - C(2 * PI * u)) / 2; }
  // चक्कर पर कोई चीज़ कहाँ दिखे: x, कितनी बड़ी, कितनी आगे, और कितनी मुड़ी हुई
  function spot(x, z, a, mid, W){ const d = x - mid, nz = d * S(a) + z * C(a), k = C(a), turn = Math.acos((k < 0 ? -1 : 1) * Math.max(.34, Math.abs(k))); return {x:mid + d * C(a) - z * S(a), s:Math.max(.72, Math.min(1.3, 1 + (nz - z) / (W * 1.05))), z:nz, dy:(nz - z) * .07, turn}; }
  // पीछे की दुनिया कितनी सरके (दो चौड़ाई = पूरा चक्कर)
  const sweep = (a, W) => -a / PI * W;
  // बोर्ड वाली जगहों पर अपने आप 180 नहीं, वरना लिखाई उलटी दिखेगी
  const SIGNS = new Set(["thana", "bank", "dhaba", "station", "market", "metro", "cafe", "kirana", "chemist", "salon", "petrol", "zoo", "highway", "school", "lab", "court", "bus", "mall"]);
  const BIG = new Set(["victory", "dance", "transform", "magic", "clap", "surprise"]), TENSE = new Set(["angry", "scared", "surprise", "cry"]);
  /* ऑटोमेटिक, फ़िल्म वाले नियम से: दो लोग बात कर रहे हों तो कैमरा उनकी एक ही तरफ़ रहता है (सिर्फ़ हल्का घूमना, 20 या करीब 35 डिग्री),
     वरना दाएँ वाला बाएँ दिखने लगता है। पूरा 360 तभी जब सीन में किरदार अकेला हो।
     "auto" में बातचीत के समय कैमरा बिल्कुल नहीं घूमता: घूमने पर खड़े लोग भी आगे पीछे सरकते लगते थे। "more" चुनो तभी। */
  function choose(list, how, hash, seed){
    if (how === "none") return; const more = how === "more", still = i => i.cam || i.mute || i.mount || i.become || i.then || i.also || Story.MOVES[i.action] || ["give", "enter", "exit", "hug", "vanish"].includes(i.action); let place = {}, gap = 9, orbit = 0, best = null, large = 0, count = 0, people = 0;
    list.forEach((i, n) => {
      if (i.type === "scene"){ place = i; orbit = 0; gap = Math.max(gap, 2); const who = new Set(); for (let k = n + 1; k < list.length && list[k].type !== "scene"; k++) (list[k].type === "line" ? [list[k].who] : list[k].names || []).forEach(x => x && who.add(x)); people = who.size; return; }
      if (i.type !== "line") return; count++; gap++; if (still(i) || place.bg || place.split) return; const len = [...(i.say || "")].length, h = hash((i.say || "") + seed), calm = people === 1;
      if (calm && len >= 24 && (!best || len > best.len)) best = {i, len}; 
      if (calm && !orbit && gap >= (more ? 2 : 3) && len >= (more ? 22 : 30) && (BIG.has(i.action) || ["confetti", "fireworks"].includes(i.fx) )){ i.cam = "orbit"; orbit = 1; gap = 0; large++; }
      else if (!more) return; else if (gap >= (more ? 1 : 2) && len >= 18 && h % (more ? 2 : 3) === 0 && !(people > 3)){ i.cam = "arc"; gap = 0; }
      else if (i.who && len >= 10 && h % 2 === 0) i.cam = "sway";
    });
    if (more && !large && count >= 5 && best && best.i.cam !== "arc") best.i.cam = "orbit";
  }
  return {SIGNS, SPIN, LEAST, angle, spot, sweep, choose};
})();
