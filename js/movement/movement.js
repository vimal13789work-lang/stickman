"use strict";
/* मूवमेंट इंजन: किरदार कैसे हिलते हैं। हर एक्शन का पोज़, चलने का ढंग, कितनी तेज़ चलते हैं, मार लगने पर क्या होता है,
   और किसी पल में कौन कहाँ है। रूप (कपड़े, चेहरा) किरदार इंजन में है, यहाँ सिर्फ़ हरकत है।
   नया एक्शन जोड़ना हो तो: यहाँ action() में पोज़ लिखो, और कहानी इंजन की ACTIONS लिस्ट में उसका नाम। */
const MovementEngine = (() => {
  // एक सेकंड में कितना चलते हैं
  const MOVES = {goto:230, board:230, ride:130, walk:230, near:230, far:230, enter:230, exit:230, run:520, sneak:110, hug:230, cycle:330, drive:430, crawl:70, limp:110, swim:150, bike:430, row:130, skate:330};
  // किस वार पर सामने वाला क्या करे
  const HIT = {punch:"hurt", kick:"hurt", attack:"hurt", swordfight:"hurt", arrow:"fall", push:"hurt"};
  const GAIT = {proud:"swagger", brave:"swagger", lazy:"slow", sad:"slow", happy:"bouncy", funny:"bouncy", naughty:"bouncy", shy:"shy", coward:"shy", nervous:"shy", romantic:"sway"};

  /* ---- पोज़ ---- */
  // कोण रेडियन में: 0 = नीचे, धनात्मक = सामने की ओर। [ऊपरी हिस्सा, जोड़ का मोड़]
  const pose = (aL, aR, lL, lR, lean = 0, dy = 0, nod = 0, rot = 0, lift = 0) => [...aL, ...aR, ...lL, ...lR, lean, dy, nod, rot, lift];
  const mix = (a, b, w) => a.map((x, i) => x + (b[i] - x) * w);
  const S = Math.sin, C = Math.cos, ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  // स्वभाव के हिसाब से चुपचाप खड़े रहने का ढंग
  const LONG = new Set(["staff", "trident", "gada", "bow", "axe", "spear", "club", "torch", "scythe", "sword", "broom", "lotus", "wand", "mic", "flower", "umbrella", "balloon", "stick", "bat"]);
  function stand(t, k, trait, held){
    const P = manner(t, k, trait); if (LONG.has(held)){ P[2] = .62 + S(t * 1.7 + k) * .03; P[3] = .72; } return P; // हथियार चेहरे के आगे न आए
  }
  function manner(t, k, trait){
    const P = idle(t, k), R = CharacterEngine.TRAIT[trait]; if (!R) return P;
    if (R.stand){ const [a, b, lean, nod] = R.stand, j = (R.shake || 0) * S(t * 34) * .03; P[0] = a[0]; P[1] = a[1]; P[2] = b[0] + S(t * 1.7 + k) * .03; P[3] = b[1]; P[8] = lean + j; P[10] += nod; }
    if (R.sway){ P[8] += S(t * 1.6 + k) * R.sway * .3; } return P;
  }
  // साँस लेना, वज़न एक पैर से दूसरे पर डालना, और बीच बीच में सिर हिलाना
  const idle = (t, k) => { const b = S(t * 1.9 + k), w = S(t * .55 + k * 2.1) * .3; return pose([-.28 + b * .035 - w * .03, .15 + b * .03], [.28 + b * .035 - w * .03, .15 + b * .03], [-.16 - w * .03, -Math.max(0, w) * .05], [.16 - w * .03, -Math.max(0, -w) * .05], w * .028, (1 + b) * 1.1, S(t * .8 + k) * .035 - w * .03); };
  const seat = t => pose([.35, .75], [.5, .75], [1.45, -1.45], [1.55, -1.5], 0, 0, S(t * 1.3) * .02);
  // e = आवाज़ का ज़ोर (0 से 1): ज़ोर से बोलने पर हाथ और सिर ज़्यादा हिलते हैं
  const talk = (t, e) => pose([-.3, .2], [.45 + e * .4 + S(t * 3.1) * .22, .95 + e * .45 + S(t * 4.3) * .3], [-.16, 0], [.16, 0], .02, 0, (e - .5) * .1 + S(t * 4) * .03);
  /* असली इंसान की चाल: कूल्हा आगे पीछे, एड़ी टिकने पर घुटना हल्का मुड़े, पैर उठाकर लाते समय पूरा मुड़े, हाथ उल्टे पैर के साथ।
     p = चक्र में कहाँ (0 = एड़ी अभी टिकी, .5 = दूसरी एड़ी) */
  const bump = (p, at, wide) => { let d = Math.abs(((p - at) % 1 + 1.5) % 1 - .5); d /= wide; return Math.exp(-d * d); };
  const GAITS = {walk:{hip:p => .08 + .43 * C(p * 6.2832) - .03 * C(p * 12.566), knee:p => -(.05 + .2 * bump(p, .13, .09) + .98 * bump(p, .73, .135)), arm:p => .04 - .42 * C(p * 6.2832), elbow:p => .3 - .16 * C(p * 6.2832), lean:.045, up:0},
    run:{hip:p => .3 + .68 * C(p * 6.2832 - .25), knee:p => -(.28 + .3 * bump(p, .1, .1) + 1.45 * bump(p, .68, .16)), arm:p => -.05 - .85 * C(p * 6.2832), elbow:p => 1.5 - .25 * C(p * 6.2832), lean:.2, up:11}};
  function gait(kind, ph){ const g = GAITS[kind], p = ph / 6.2832 - .25, q = p + .5; return pose([g.arm(p), g.elbow(p)], [g.arm(q), g.elbow(q)], [g.hip(p), g.knee(p)], [g.hip(q), g.knee(q)], g.lean + S(ph * 2) * .012, g.up * Math.max(0, C(ph * 2 - .6)), -g.lean * .5); }
  const walk = ph => gait("walk", ph);
  const POSES = {};
  function addPose(name, fn){ if (name && typeof fn === "function") POSES[name] = fn; }
  function action(a, t){
    if (POSES[a]) return POSES[a](t, pose, S, C, ease);
    switch (a){
      case "wave":   return pose([-.28, .15], [2.5, .35 + S(t * 11) * .45], [-.16, 0], [.16, 0]);
      case "namaste":return pose([.55, 1.75], [.5, 1.8], [-.1, 0], [.1, 0], .14 * ease(t * 2), 0, .12);
      case "point":  return pose([-.28, .15], [1.5, .06 + S(t * 6) * .05], [-.2, 0], [.24, 0], .06);
      case "think":  return pose([.55, 1.1], [.45, 2.25], [-.12, 0], [.12, 0], 0, 0, .12 + S(t * 2) * .04);
      case "transform": { const k = Math.min(1, t * 2); return pose([-2.3 * k, -.3 + S(t * 22) * .08], [2.3 * k, .3 + S(t * 22) * .08], [-.3, 0], [.3, 0], 0, 0, -.25 * k, 0, S(Math.min(1, t / 1.8) * Math.PI) * 34); }
      case "hurt":   { const k = ease(t * 6) * (1 - ease((t - 1.1) / .6)); return pose([-.3 - k * 1.1, .15 + k * .5], [.3 + k * 1.3, .15 + k * .5], [-.16 - k * .3, 0], [.16 + k * .25, -k * .3], -.42 * k, 0, -.35 * k); }
      case "clap":   { const c = Math.abs(S(t * 9)) * .4; return pose([1.05 + c, .75], [1.05 - c, .75], [-.16, 0], [.16, 0]); }
      case "dance":  return pose([-1.9 + S(t * 7) * .6, -.7], [1.9 + S(t * 7) * .6, .7], [-.28 + S(t * 7) * .2, -.2], [.28 + S(t * 7) * .2, -.2], S(t * 7) * .14, Math.abs(S(t * 7)) * 12);
      case "laugh":  return pose([.5, 1.35], [.6, 1.35], [-.18, 0], [.18, 0], -.1 + S(t * 16) * .03, Math.abs(S(t * 13)) * 3, -.16);
      case "cry":    return pose([.55, 2.3], [.6, 2.3], [-.1, 0], [.1, 0], .16, 0, .25 + S(t * 9) * .03);
      case "angry":  return pose([-.75, 1.45], [.8, -1.45], [-.24, 0], [.24, 0], .08 + S(t * 20) * .012);
      case "run":    return gait("run", t * 15);
      case "sneak":  return pose([.8, 1.2], [.9, 1.3], [-.1, -.7], [.5, -.9], .4 + S(t * 4) * .04, 0, .1);
      case "hug":    return pose([1.25, .35], [1.4, .3], [-.14, 0], [.14, 0], .1);
      case "shake":  return pose([-.28, .15], [1.15 + S(t * 12) * .14, .25], [-.16, 0], [.16, 0], .05);
      case "yes":    return pose([-.28, .15], [.28, .15], [-.16, 0], [.16, 0], 0, 0, .1 + S(t * 8) * .2);
      case "no":     return pose([-.28, .15], [.9, 1.4 + S(t * 9) * .3], [-.16, 0], [.16, 0]);
      case "fly":    return pose([2.7, .1], [2.95, 0], [-.05, -.1], [.12, -.1], 0, 0, -.5, 1.05, 170 + S(t * 3) * 14);
      case "fall":   return pose([-.3, 0], [2.6, .3], [-.12, 0], [.5, -.4], 0, 0, 0, -ease(t * 2.6) * 1.52, 7);
      case "sleep":  return pose([.3, .3], [.4, .5], [-.05, 0], [.12, -.2], 0, 0, 0, -1.52, 9 + S(t * 2) * 1.5);
      case "kick":   { const k = Math.max(0, S(t * 5.5)); return pose([-.9, -.3], [.9, .3], [-.14, 0], [.2 + k * 1.35, -.9 + k * .9], -.2 * k); }
      case "punch":  { const k = Math.max(0, S(t * 9)); return pose([.9, 1.6], [.7 + k * .85, 1.5 - k * 1.5], [-.35, 0], [.35, -.15], .12 * k); }
      case "sing":   return pose([-1.1 + S(t * 3) * .5, -.6], [.75, 1.95], [-.18, 0], [.18, 0], S(t * 3) * .07, 0, -.08);
      case "phone":  return pose([-.28, .15], [.55, 2.35], [-.16, 0], [.16, 0], 0, 0, .05);
      case "read":   return pose([.65, 1.05], [.75, 1.0], [-.14, 0], [.14, 0], 0, 0, .22);
      case "eat":    return pose([.5, 1.1], [.7, 1.5 + Math.max(0, S(t * 5)) * .6], [-.14, 0], [.14, 0], 0, 0, .08);
      case "drink":  return pose([-.28, .15], [.95, 1.75], [-.14, 0], [.14, 0], -.05, 0, -.2);
      case "salute": return pose([-.1, 0], [1.9, 1.5], [-.06, 0], [.06, 0], -.02);
      case "bow":    return pose([.5, .2], [.6, .2], [-.1, 0], [.1, 0], .95 * ease(t * 1.8) * ease((2.1 - t) * 2), 0, .2);
      case "shrug":  return pose([-.55, -1.35], [.55, 1.35], [-.16, 0], [.16, 0], 0, Math.abs(S(t * 3)) * 4, .08);
      case "surprise":return pose([-2.1, -.5], [2.1, .5], [-.25, 0], [.25, 0], -.12, t < .4 ? S(t / .4 * Math.PI) * 26 : 0, -.1);
      case "scared": return pose([.7, 2.1], [.8, 2.1], [-.08, -.25], [.2, -.3], .1 + S(t * 38) * .02, 0, .1);
      case "shy":    return pose([.1, .3], [.5, 2.3], [-.04, 0], [.14, -.1], .08 + S(t * 2.4) * .06, 0, .25);
      case "spin":   return pose([-1.5, 0], [1.5, 0], [-.12, 0], [.12, 0]);
      case "yoga":   return pose([-2.85, .1], [2.85, -.1], [.02, 0], [1.0, -2.1], 0, 0, 0);
      case "squat":  { const k = .5 - .5 * Math.cos(t * 5); return pose([1.5, 0], [1.55, 0], [1.1 * k - .1, -1.75 * k], [1.2 * k + .1, -1.8 * k], .3 * k); }
      case "selfie": return pose([-.7, -1.2], [2.0, .05], [-.16, 0], [.16, 0], -.06, 0, -.12);
      case "bat":    { const k = ease((S(t * 4 - 1.4) + 1) / 2); return pose([-.5 + k * 1.9, .3], [-.3 + k * 1.9, .3], [-.35, 0], [.35, -.1], .15); }
      case "drum":   return pose([.75, .5 + S(t * 14) * .35], [.95, .5 - S(t * 14) * .35], [-.16, 0], [.16, 0], S(t * 7) * .04, Math.abs(S(t * 7)) * 5);
      case "victory":return pose([-2.6, .1], [2.6, -.1], [-.2, 0], [.2, 0], 0, Math.abs(S(t * 6)) * 24, -.12);
      case "search": return pose([-.28, .15], [1.9, 1.5], [-.16, 0], [.16, 0], .08 + S(t * 2) * .08);
      case "magic":  return pose([-.7, -.4], [1.5 + S(t * 6) * .4, .2 + C(t * 6) * .3], [-.2, 0], [.2, 0], -.04, 0, -.06);
      case "bless":  return pose([-.28, .15], [1.75, .75 + S(t * 2) * .04], [-.12, 0], [.12, 0], 0, 0, .06);
      case "arrow":  { const p = t % 1.3, k = p < .8 ? Math.min(1, p / .6) : 0; return pose([1.35 - k * .1, 1.5 + k * .9], [1.57, .02], [-.35, 0], [.35, -.08], -.05); }
      case "swordfight":{ const k = S(t * 8); return pose([-.9, -.4], [1.5 + k * .95, .25 - k * .2], [-.45 + k * .1, 0], [.5 + k * .1, -.35], .14 + k * .12); }
      case "roar": case "firebreath": return pose([-1.5, .9], [1.5, -.9], [-.3, 0], [.3, 0], .05 + S(t * 24) * .015, 0, -.24);
      case "attack": { const k = Math.max(0, S(t * 6)); return pose([.8 + k * .9, .7 - k * .5], [1.1 + k * .9, .6 - k * .4], [-.4, 0], [.5, -.4], .15 + k * .25, k * 14); }
      case "wag":    return pose([-.5, .3], [.5, .3], [-.16, 0], [.16, 0], S(t * 12) * .06, Math.abs(S(t * 12)) * 3, 0);
      case "vanish": return pose([-1.9, -.3], [1.9, .3], [-.12, 0], [.12, 0], 0, 4, -.1);
      case "write":  return pose([.6, 1.15], [.62 + S(t * 9) * .05, 1.2 + S(t * 13) * .08], [-.14, 0], [.14, 0], .05, 0, .24);
      case "cook":   return pose([.9, .5], [.95 + S(t * 6) * .16, .55 + C(t * 6) * .16], [-.16, 0], [.16, 0], .08, 0, .16);
      case "sweep":  return pose([.75 + S(t * 5) * .3, .5], [.95 + S(t * 5) * .3, .35], [-.3, 0], [.35, -.2], .42, 0, .2);
      case "drive":  return pose([1.15, .4], [1.25 + S(t * 4) * .06, .35], [1.4, -1.2], [1.45, -1.25], 0, Math.abs(S(t * 13)) * 2);
      case "cycle":  { const p = t * 9; return pose([1.05, .35], [1.15, .3], [.75 + S(p) * .38, -1.05 - C(p) * .3], [.75 - S(p) * .38, -1.05 + C(p) * .3], .26, 26, -.1); }
      case "type":   return pose([.75, .8 + Math.abs(S(t * 11)) * .1], [.8, .8 + Math.abs(C(t * 12)) * .1], [-.14, 0], [.14, 0], .06, 0, .14);
      case "photo":  return pose([.95, 1.45], [1.0, 1.4], [-.16, 0], [.2, 0], .04);
      case "guitar": return pose([.95, .75], [.35 + S(t * 12) * .14, 1.2], [-.2, 0], [.2, 0], S(t * 4) * .05, Math.abs(S(t * 4)) * 4, S(t * 4) * .08);
      case "flute":  return pose([.95, 1.75], [1.15, 1.45], [-.14, 0], [.14, 0], S(t * 2.4) * .06, 0, .05);
      case "football": { const p = t % 1.1, k = p < .34 ? S(p / .34 * Math.PI) : 0, j = k ? 0 : Math.abs(S(p * 9)); return pose([-.5 - k * .5, .5], [.6 + k * .4, .6], [-.14 - k * .12, -j * .3], [.2 + k * .85, -.25 * (1 - k) - j * .2], -.12 * k + .05, j * 5); }
      case "dribble": { const k = Math.abs(C(t * 6)); return pose([-.5, .6], [.75 + k * .3, .75 - k * .55], [-.22, -.18], [.32, -.3], .16, 0, .1); }
      case "bike":   return pose([1.12, .3], [1.2, .25], [1.0, -1.25], [1.05, -1.3], .2, 30 + Math.abs(S(t * 17)) * 1.5, -.1);
      case "row":    { const s = S(t * 3.2); return pose([.95 + s * .4, .5 - s * .3], [1.05 + s * .4, .5 - s * .3], [1.42, -1.2], [1.48, -1.25], .1 + s * .22, 16 + S(t * 1.6) * 3); }
      case "skate":  return pose([-1.15 + S(t * 3) * .14, -.3], [1.0 + S(t * 3) * .14, .4], [-.42, -.2], [.5, -.42], .1 + S(t * 3) * .05, 27);
      case "swim":   { const p = t * 5; return pose([p % 6.283, .1], [(p + Math.PI) % 6.283, .1], [-.12 + S(t * 13) * .22, -.1], [.08 - S(t * 13) * .22, -.1], 0, 0, -.45, 1.36, 4 + S(t * 3) * 4); }
      case "climb":  { const s = S(t * 5); return pose([2.35 + s * .35, .35], [2.35 - s * .35, .35], [.65 + s * .5, -1.1 - s * .4], [.65 - s * .5, -1.1 + s * .4], .1, 0, -.2, 0, 28 + ease(t / 2) * 60); }
      case "crawl":  { const s = S(t * 6) * .3; return pose([.35 + s, .05], [.35 - s, .05], [.1 + s, -1.5], [.1 - s, -1.5], 1.25, 0, -.75); }
      case "kneel":  return pose([.75, 1.35], [.8, 1.35], [.05, -1.5], [1.45, -1.45], .06, 0, .1);
      case "limp":   { const p = walk(t * 6); p[8] = .22; p[4] = .1; p[5] = -.1; p[9] = Math.max(0, S(t * 6)) * 8; return p; }
      case "comfort":return pose([-.28, .15], [1.5 + S(t * 5) * .06, .1], [-.16, 0], [.18, 0], .1, 0, .06);
      case "thumbs": return pose([-.28, .15], [1.25, .75 + Math.abs(S(t * 4)) * .1], [-.16, 0], [.16, 0], 0, 0, S(t * 5) * .06);
      case "facepalm":return pose([-.3, .2], [.62, 2.35], [-.14, 0], [.14, 0], .1, 0, .26 + S(t * 6) * .04);
      case "ache":   return pose([.4, 1.5], [.45, 1.5], [-.1, -.25], [.2, -.35], .42 + S(t * 5) * .05, 0, .2);
      case "cough":  { const k = Math.max(0, S(t * 9)); return pose([-.2, .3], [.75, 2.1], [-.14, 0], [.14, 0], .12 + k * .16, 0, .1 + k * .15); }
      case "sneeze": { const p = t % 1.3, k = p < .8 ? -ease(p / .8) * .25 : .55 * ease((1.3 - p) * 2); return pose([-.3, .4], [.75, 2.1], [-.16, 0], [.16, 0], k, 0, k * .7); }
      case "dizzy":  return pose([-.6 + S(t * 3) * .3, -.4], [.6 + S(t * 3) * .3, .4], [-.25, 0], [.25, 0], S(t * 3) * .2, 0, S(t * 3 + 1) * .25);
      case "tired":  return pose([.35, .2], [.4, .2], [-.1, -.2], [.25, -.3], .55 + S(t * 6) * .05, 0, .15);
      case "shiver": return pose([.5, 1.75], [.55, 1.75], [-.05, -.12], [.08, -.15], .1 + S(t * 46) * .025, 0, .1 + S(t * 40) * .03);
      case "stretch":{ const k = ease(t * 1.4); return pose([-.3 - 2.5 * k, .15], [.3 + 2.5 * k, -.15], [-.16, 0], [.16, 0], -.12 * k, 6 * k, -.25 * k); }
      case "knock":  return pose([-.28, .15], [1.25, .55 + Math.max(0, S(t * 14)) * .35], [-.16, 0], [.16, 0], .05);
      case "shout":  return pose([.95, 1.7], [1.05, 1.7], [-.25, 0], [.25, 0], -.06 + S(t * 16) * .012, 0, -.18);
      case "whisper":return pose([-.2, .2], [1.0, 1.75], [-.14, 0], [.2, 0], .3, 0, .06);
      case "beckon": return pose([-.28, .15], [1.45, .5 + S(t * 8) * .45], [-.16, 0], [.16, 0]);
      case "stop":   return pose([-.35, .15], [1.55, .02], [-.2, 0], [.22, 0], -.05);
      case "pray":   return pose([.6, 1.9], [.58, 1.92], [-.06, 0], [.06, 0], .05, 0, .22 + S(t * 1.6) * .03);
      case "proud":  return pose([-.8, 1.5], [.8, -1.5], [-.26, 0], [.26, 0], -.14, 0, -.16);
      case "akimbo": return pose([-.8, 1.5], [.8, -1.5], [-.2, 0], [.2, 0], S(t * 2) * .03);
      case "fold":   return pose([.55, 1.55], [.5, 1.7], [-.14, 0], [.14, 0], -.03);
      case "tease":  return pose([-1.4, -1.75], [1.4, 1.75], [-.2, 0], [.2, 0], S(t * 7) * .12, 0, .06);
      case "hide":   return pose([.75, 2.0], [.8, 2.0], [1.0, -1.9], [1.1, -2.0], .5, 0, .25);
      case "dig":    { const k = ease((S(t * 4.5) + 1) / 2); return pose([.6 + k * .7, .3], [.45 + k * .8, .55], [-.35, 0], [.4, -.3], .5 - k * .35, 0, .1); }
      case "push":   return pose([1.5, .05], [1.55, .08], [-.75 + S(t * 6) * .1, 0], [.35 + S(t * 6) * .1, -.35], .42);
      case "pull":   return pose([1.3 + S(t * 4) * .12, .15], [1.4 + S(t * 4) * .12, .1], [.35, -.25], [.6, -.3], -.4 + S(t * 4) * .05);
      case "throw":  { const p = t % 1.2, k = p < .55 ? -ease(p / .55) : -1 + 2 * ease((p - .55) / .2); return pose([.6 * -k, .2], [1.4 + 1.2 * -k, .3 - k * .2], [-.3, 0], [.35, -.1], .16 * k); }
      case "catch":  { const k = ease((S(t * 5) + 1) / 2); return pose([1.6 + k * .5, .3 + k * .4], [1.7 + k * .5, .3 + k * .4], [-.25, 0], [.3, -.15], .05, k * 10, -.1); }
      case "lift":   { const k = ease(t * 1.3); return pose([.6 + 2.2 * k, .1], [.7 + 2.2 * k, -.1], [-.2 + (1 - k) * .9, -(1 - k) * 1.6], [.2 + (1 - k) * .9, -(1 - k) * 1.6], .4 * (1 - k)); }
      case "give":   return pose([-.28, .15], [1.25 + S(t * 3) * .05, .25], [-.16, 0], [.18, 0], .1, 0, .06);
      case "smile":  return pose([-.35, .2], [.4, .3], [-.16, 0], [.16, 0], S(t * 2.4) * .03, 0, S(t * 2.4) * .06);
      case "lookup": return pose([-.28, .15], [1.75, 1.45], [-.16, 0], [.16, 0], -.12, 0, -.35);
      case "lookdown":return pose([-.1, .1], [.12, .1], [-.1, 0], [.1, 0], .1, 0, .42);
      case "jump":   {
        const p = t % 1, up = p > .22 && p < .8 ? S((p - .22) / .58 * Math.PI) : 0, sq = up ? 0 : .55;
        return pose([-1 - up * 1.3, 0], [1 + up * 1.3, 0], [-.1 + sq, -sq * 1.7], [.2 + sq, -sq * 1.7], sq * .2, up * 105);
      }
    }
    return null;
  }

  // खड़े होने और चलने का अपना ढंग
  function carry(v, look, face){
    const g = look.gait && look.gait !== "auto" ? look.gait : GAIT[look.trait] || "normal", w = v.slice(), ph = face.moving ? (face.dist || 0) * .0446 : null;
    if (look.posture === "stoop"){ w[8] += .24; w[10] += .1; } if (look.posture === "proud"){ w[8] -= .08; w[10] -= .06; }
    if (ph !== null && !face.ride){ const s = S(ph);
      if (g === "swagger"){ w[0] -= .28; w[2] += .28; w[8] += s * .07 - .08; } if (g === "sway"){ w[8] += s * .13; w[2] += .25; w[3] += .5; w[10] -= s * .1; } if (g === "slow"){ w[8] += .1; w[10] += .16; for (const i of [0, 2, 4, 6]) w[i] *= .75; } if (g === "bouncy") w[9] += Math.abs(s) * 9; if (g === "shy"){ w[0] = .3; w[1] = .9; w[2] = .4; w[3] = .95; w[10] += .12; } }
    if (look.aid === "wheelchair" && !w[11] && !w[12]){ w[4] = 1.4; w[5] = -1.35; w[6] = 1.5; w[7] = -1.45; w[9] = 0; w[8] = Math.max(-.1, Math.min(.12, w[8])); if (face.moving){ const s = S((face.dist || 0) * .05); w[0] = .2 + s * .5; w[1] = .6; w[2] = .3 + s * .5; w[3] = .6; } }
    if (look.aid === "crutch" && !w[11] && !w[12]){ w[8] += .14; w[10] += .06; if (face.moving){ const s = S((face.dist || 0) * .045); w[0] = .42 + s * .28; w[1] = .55; w[2] = .48 - s * .28; w[3] = .55; w[4] = .18 + Math.max(0, s) * .22; w[5] = -.18; w[6] = -.08 - Math.max(0, -s) * .12; w[7] = -.28; w[9] += Math.max(0, s) * 7; } else { w[0] = .32; w[1] = .5; w[2] = .36; w[3] = .5; w[6] = .12; w[7] = -.18; } }
    return w;
  }


  /* ---- कौन कब कहाँ ---- */
  // धीरे शुरू, बीच में बराबर रफ़्तार, धीरे रुकना
  function glide(q, len){ const r = Math.min(.38, len / 2), v = 1 / (len - r); return q <= 0 ? 0 : q >= len ? 1 : q < r ? v * q * q / (2 * r) : q < len - r ? v * (q - r / 2) : 1 - v * (len - q) ** 2 / (2 * r); }
  // किसी पल में किरदार कहाँ है, और कौन सा एक्शन चल रहा है
  function xAt(b, k, q){ let x = b.from[k]; for (const s of b.segs[k] || []){ if (q < s.t) break; x = s.from + (s.to - s.from) * (MOVES[s.a] || s.push ? glide(q - s.t, s.len) : 1); } return x; }
  function segAt(b, k, q){ let r = null; for (const s of b.segs[k] || []) if (q >= s.t) r = s; return r; }
  return {gait, MOVES, HIT, POSES, addPose, pose, idle, stand, seat, talk, walk, action, mix, ease, carry, glide, xAt, segAt};
})();
