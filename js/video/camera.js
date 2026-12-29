"use strict";
/* घूमने वाला कैमरा। चित्र 2D है, इसलिए किरदार एक गोल चक्कर पर रखे जाते हैं और पीछे की दुनिया उसी हिसाब से सरकती है।
   180 डिग्री पर दुनिया उलटी (आईने जैसी) दिखती है, यानी जैसे पीछे से देख रहे हों; 360 पर वहीं लौट आती है। */
const CameraEngine = (() => {
  const S = Math.sin, C = Math.cos, PI = Math.PI, SPIN = {sway:20, arc:60, half:180, orbit:360}, LEAST = {arc:2.6, half:3.4, orbit:5};
  const slow = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
  // u = लाइन कितनी बीती (0 से 1); n = कौन सी लाइन, ताकि कभी दाएँ घूमे कभी बाएँ
  function angle(cam, u, n = 0){ const a = (SPIN[cam] || 0) * PI / 180 * (n % 2 ? -1 : 1); return SPIN[cam] > 90 ? a * slow(u / .94) : a * (1 - C(2 * PI * Math.max(0, Math.min(1, u)))) / 2; }
  // चक्कर पर कोई चीज़ कहाँ दिखे: x, कितनी बड़ी, कितनी आगे, और कितनी मुड़ी हुई
  function spot(x, z, a, mid, W){ const d = x - mid, nz = d * S(a) + z * C(a), k = C(a), turn = Math.acos((k < 0 ? -1 : 1) * Math.max(.34, Math.abs(k))); return {x:mid + d * C(a) - z * S(a), s:Math.max(.72, Math.min(1.3, 1 + (nz - z) / (W * 1.05))), z:nz, dy:(nz - z) * .07, turn}; }
  // पीछे की दुनिया कितनी सरके (दो चौड़ाई = पूरा चक्कर)
  const sweep = (a, W) => -a / PI * W;
  // बोर्ड वाली जगहों पर अपने आप 180 नहीं, वरना लिखाई उलटी दिखेगी
  const SIGNS = new Set(["thana", "bank", "dhaba", "station", "market", "metro", "cafe", "kirana", "chemist", "salon", "petrol", "zoo", "highway", "school", "lab", "court", "bus", "mall"]);
  const BIG = new Set(["victory", "dance", "transform", "magic", "clap", "surprise"]), TENSE = new Set(["angry", "scared", "surprise", "cry"]);
  /* ऑटोमेटिक: ज़्यादातर हल्का घूमना, कभी 60, तनाव में 180, और बड़े पल पर एक बार पूरा 360 */
  function choose(list, how, hash, seed){
    if (how === "none") return; const more = how === "more", still = i => i.cam || i.mute || i.mount || i.become || i.then || i.also || Story.MOVES[i.action] || ["give", "enter", "exit", "hug", "vanish"].includes(i.action); let place = {}, gap = 9, orbit = 0, best = null, large = 0, count = 0;
    for (const i of list){
      if (i.type === "scene"){ place = i; orbit = 0; gap = Math.max(gap, 2); continue; } if (i.type !== "line") continue; count++; gap++; if (still(i) || place.bg || place.split || !i.who) continue;
      const len = [...(i.say || "")].length, h = hash((i.say || "") + seed), sign = SIGNS.has(place.scene) || place.sign; if (len >= 24 && (!best || len > best.len)) best = {i, len, sign};
      if (!orbit && gap >= (more ? 2 : 3) && len >= (more ? 22 : 30) && (BIG.has(i.action) || ["confetti", "fireworks"].includes(i.fx))){ i.cam = "orbit"; orbit = 1; gap = 0; large++; }
      else if (!sign && gap >= (more ? 2 : 4) && len >= (more ? 18 : 24) && TENSE.has(i.mood)){ i.cam = "half"; gap = 0; large++; }
      else if (gap >= (more ? 1 : 2) && len >= 18 && h % (more ? 2 : 3) === 0){ i.cam = "arc"; gap = 0; }
      else if (len >= 10 && h % 2 === 0) i.cam = "sway";
    }
    // छोटी कहानी में भी एक बार बड़ा चक्कर ज़रूर दिखे
    if (!large && count >= 5 && best && !["arc"].includes(best.i.cam)) best.i.cam = best.sign || hash(best.i.say + seed) % 2 ? "orbit" : "half";
  }
  return {SPIN, LEAST, angle, spot, sweep, choose};
})();
