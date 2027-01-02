"use strict";
/* ग्राफ़िक इंजन: जगह, मौसम, कैमरा, किरदार और लिखे हुए डायलॉग मिलाकर किसी भी पल का चित्र बनाता है। */
const GraphicsEngine = (() => {
  const S = Math.sin, C = Math.cos, TAU = Math.PI * 2;
  const {INK, textColor} = CharacterEngine, {idle, stand, seat, talk, walk, action, mix, ease} = MovementEngine;
  const FONTS = {hand:'Kalam,"Nirmala UI","Noto Sans Devanagari",sans-serif', plain:'Mukta,"Nirmala UI","Noto Sans Devanagari",sans-serif', heavy:'"Baloo 2","Nirmala UI","Noto Sans Devanagari",sans-serif'};
  const rnd = i => { const x = S(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const MOOD = {football:"happy", dribble:"happy", bike:"happy", row:"happy", skate:"happy", laugh:"laugh", cry:"cry", angry:"angry", dance:"laugh", surprise:"surprise", scared:"scared", shy:"shy", sleep:"sleep", victory:"laugh", selfie:"happy", fall:"surprise", hug:"love", kick:"angry", punch:"angry", sing:"happy", cook:"happy", cycle:"happy", tired:"sad", ache:"sad", shiver:"scared", hide:"scared", shout:"angry", push:"angry", thumbs:"happy", comfort:"happy", smile:"happy", pray:"sleep", tease:"wink", dizzy:"surprise", sneeze:"sleep", cough:"sad", facepalm:"sad", proud:"happy", guitar:"happy", flute:"sleep", stretch:"sleep", beckon:"happy", lookdown:"sad", swim:"happy", limp:"sad", give:"happy", photo:"wink", roar:"angry", attack:"angry", firebreath:"angry", swordfight:"angry", arrow:"angry", hurt:"cry", transform:"surprise", bless:"happy", magic:"happy", wag:"happy"};
  const PROP = {phone:"phone", selfie:"phone", read:"book", drink:"cup", eat:"food", bat:"bat", sing:"mic", drum:"dhol", write:"pen", cook:"ladle", sweep:"broom", photo:"camera", flute:"flute", guitar:"guitar", dig:"shovel", throw:"ball", catch:"ball", lift:"box", give:"gift", limp:"stick", magic:"wand", swordfight:"sword", arrow:"bow"};
  const RIDE = {cycle:"cycle", drive:"car", knock:"door", cook:"stove", type:"desk", climb:"ladder", push:"crate", pull:"rope", swim:"water", hide:"bush", football:"football", dribble:"basketball", bike:"bike", row:"boat", skate:"skateboard"};
  const OLD = new Set("bedroom thana airport roof dhaba bank library court jail haunted palace jungle river farm cave fair gym bus school temple market beach hills village office hospital ground station kitchen desert space stage park home road night plain".split(" ")); // पेंसिल वाले रूप में बनी जगहें
  // घर के बाहर वाली जगहें: रात में चाँद तारे और दोपहर में धूप यहीं दिखती है
  const OPEN = new Set(["park", "road", "market", "beach", "hills", "village", "ground", "desert", "jungle", "river", "farm", "roof", "fair", "bus", "haunted", "temple", "dhaba", "plain", "night"]);
  const BIG = {football:1, dribble:1, transform:1, jump:1, fly:1, fall:1, dance:1, spin:1, bat:1, kick:1, punch:1, drum:1, victory:1, squat:1, yoga:1, sleep:1, sit:1, salute:1, bow:1, climb:1, sweep:1, dig:1, lift:1, throw:1, catch:1, cook:1, knock:1, type:1, push:1, pull:1, kneel:1, hide:1, stretch:1, guitar:1, roar:1, firebreath:1, attack:1, swordfight:1, arrow:1, magic:1, bless:1, vanish:1};
  const MARK = {sleep:"zzz", sing:"note", think:"idea", surprise:"ex", hug:"heart", dizzy:"q", tired:"sweat", shout:"anger", guitar:"note", flute:"note", stretch:"zzz", ache:"sweat", push:"sweat", pull:"sweat"};

  /* ---- जगहें ---- */
  function backdrop(c, place, W, H, g, t){
    const scene = place.scene, night = scene === "night" || scene === "space", bg = night ? "#dfe4f1" : "#fff";
    c.fillStyle = bg; c.fillRect(-W, -H, W * 3, H * 3);
    const img = Assets.image(place.bg);
    if (img){ const k = Math.max(W / img.width, H / img.height); c.drawImage(img, (W - img.width * k) / 2, (H - img.height * k) / 2, img.width * k, img.height * k); return; }
    c.strokeStyle = c.fillStyle = "#a3acb8"; c.lineWidth = 3.5; c.lineCap = c.lineJoin = "round";
    const ln = (...p) => { c.beginPath(); for (let i = 0; i < p.length; i += 2) i ? c.lineTo(p[i], p[i + 1]) : c.moveTo(p[i], p[i + 1]); c.stroke(); };
    const circ = (x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); };
    const box = (x, y, w, h) => { c.fillStyle = bg; c.fillRect(x, y, w, h); c.strokeRect(x, y, w, h); };
    const poly = (...p) => { c.beginPath(); for (let i = 0; i < p.length; i += 2) i ? c.lineTo(p[i], p[i + 1]) : c.moveTo(p[i], p[i + 1]); c.closePath(); c.fillStyle = bg; c.fill(); c.stroke(); };
    const text = (s, x, y, z) => { c.fillStyle = "#8b96a0"; c.font = `700 ${z}px ${FONTS.hand}`; c.textAlign = "center"; c.fillText(s, x, y); };
    const sun = () => { if (place.light === "night" || place.light === "noon") return; circ(W * .86, H * .13, 34); for (let i = 0; i < 8; i++){ const a = i * Math.PI / 4 + t * .15; ln(W * .86 + S(a) * 46, H * .13 + C(a) * 46, W * .86 + S(a) * 62, H * .13 + C(a) * 62); } };
    const cloud = (x, y, s) => { x = (x + t * 7) % (W + 300) - 100; c.beginPath(); c.arc(x, y, 20 * s, Math.PI * .5, Math.PI * 1.5); c.arc(x + 24 * s, y - 20 * s, 24 * s, Math.PI, TAU); c.arc(x + 58 * s, y, 20 * s, Math.PI * 1.5, Math.PI * .5); c.closePath(); c.stroke(); };
    const tree = (x, s) => {
      ln(x - 9 * s, g, x - 7 * s, g - 110 * s); ln(x + 9 * s, g, x + 7 * s, g - 110 * s);
      c.beginPath();
      for (let i = 0; i <= 8; i++){ const a = i / 8 * TAU, X = x + S(a) * 48 * s, Y = g - 165 * s + C(a) * 42 * s; c.moveTo(X + 26 * s, Y); c.arc(X, Y, 26 * s, 0, 7); }
      c.stroke(); c.fillStyle = bg; c.beginPath(); c.ellipse(x, g - 165 * s, 62 * s, 56 * s, 0, 0, 7); c.fill();
    };
    const grass = () => { for (let x = 30; x < W; x += 95) ln(x, g + 22, x + 5, g + 10, x + 10, g + 22, x + 16, g + 12); };
    const stars = () => { for (let i = 0; i < 22; i++){ const x = (i * 397 + 60) % W, y = (i * 83 + 30) % (H * .4), r = 3 + 3 * Math.abs(S(t * 1.5 + i)); if (Math.abs(x - W * .85) > 70){ ln(x - r, y, x + r, y); ln(x, y - r, x, y + r); } } };
    const window_ = (x, y, w, h) => { box(x, y, w, h); ln(x + w / 2, y, x + w / 2, y + h); ln(x, y + h / 2, x + w, y + h / 2); };
    ln(-W, g, W * 2, g);
    const door = (x, w, h) => { box(x, g - h, w, h); circ(x + w - 14, g - h * .48, 5); }, bars = (x, y, w, h, n) => { for (let i = 0; i <= n; i++) ln(x + w * i / n, y, x + w * i / n, y + h); };
    switch (scene){
      case "jungle": for (const [x, s] of [[.05, 1.9], [.2, 1.3], [.8, 1.4], [.95, 2]]) tree(W * x, s); for (let i = 0; i < 5; i++){ const x = W * (.12 + i * .19); c.beginPath(); c.moveTo(x, -10); c.quadraticCurveTo(x + S(t * .9 + i) * 16, H * .1, x + 10, H * (.16 + (i % 2) * .07)); c.stroke(); } grass(); break;
      case "river": { sun(); cloud(W * .2, H * .15, 1); tree(W * .07, 1.4); for (let q = 0; q < 4; q++){ c.beginPath(); for (let x = 0; x <= W; x += 12){ const y = g - 74 + q * 18 + S(x * .035 + t * 1.8 + q * 2) * 4; x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); } ln(0, g - 94, W, g - 94); const x = W * .72 + S(t * .4) * 26; poly(x - 70, g - 74, x + 70, g - 74, x + 48, g - 46, x - 48, g - 46); ln(x, g - 74, x, g - 150); poly(x, g - 150, x + 46, g - 86, x, g - 86); break; }
      case "farm": sun(); cloud(W * .35, H * .16, 1); for (let q = 0; q < 3; q++) for (let x = 20 + q * 22; x < W; x += 66){ const y = g - 18 - q * 34, s = S(t * 1.6 + x) * 5; ln(x, y, x + s, y - 44); ln(x + s * .5, y - 22, x - 10, y - 36); ln(x + s * .5, y - 22, x + 13, y - 36); } ln(W * .5, g - 110, W * .5, g - 270); ln(W * .5 - 56, g - 220, W * .5 + 56, g - 220); circ(W * .5, g - 292, 22); break;
      case "dhaba": { const x = W * .5, w = Math.min(560, W * .7); box(x - w / 2, g - 260, w, 260); poly(x - w / 2 - 26, g - 260, x + w / 2 + 26, g - 260, x + w / 2, g - 316, x - w / 2, g - 316); text("ढाबा", x, g - 276, 38); ln(x - w / 2, g - 96, x + w / 2, g - 96); for (let i = 0; i < 4; i++){ const X = x - w * .36 + i * w * .24; box(X - 14, g - 124, 28, 28); c.beginPath(); c.moveTo(X, g - 132); c.quadraticCurveTo(X + 8, g - 148, X + S(t * 2 + i) * 6, g - 166); c.stroke(); } break; }
      case "bus": { const x = W * .5, w = Math.min(520, W * .66); box(x - w / 2, g - 220, w, 176); for (let i = 0; i < 5; i++) box(x - w / 2 + 18 + i * (w - 110) / 5, g - 200, (w - 110) / 5 - 12, 62); box(x + w / 2 - 72, g - 200, 52, 150); for (const q of [-.3, .28]){ c.fillStyle = bg; c.beginPath(); c.arc(x + w * q, g - 40, 36, 0, 7); c.fill(); circ(x + w * q, g - 40, 36); circ(x + w * q, g - 40, 13); } ln(W * .06, g, W * .06, g - 270); box(W * .06 - 40, g - 316, 80, 48); text("BUS", W * .06, g - 283, 28); break; }
      case "jail": bars(W * .06, g - 420, W * .5, 420, 9); ln(W * .06, g - 420, W * .56, g - 420); ln(W * .06, g - 210, W * .56, g - 210); box(W * .7, g - 400, W * .16, 110); bars(W * .7, g - 400, W * .16, 110, 5); ln(W * .64, g - 70, W * .94, g - 70); ln(W * .64, g - 120, W * .64, g); ln(W * .94, g - 70, W * .94, g); break;
      case "thana": box(W * .08, g - 420, W * .34, 78); text("पुलिस थाना", W * .25, g - 368, Math.min(40, W * .033)); door(W * .16, W * .13, 280); bars(W * .56, g - 380, W * .36, 380, 7); ln(W * .56, g - 380, W * .92, g - 380); break;
      case "court": { const x = W * .5, w = Math.min(430, W * .5); box(x - w / 2, g - 170, w, 170); ln(x - w / 2, g - 140, x + w / 2, g - 140); ln(x, g - 420, x, g - 300); ln(x - 80, g - 400, x + 80, g - 400); for (const q of [-80, 80]){ ln(x + q, g - 400, x + q - 26, g - 346, x + q + 26, g - 346, x + q, g - 400); c.beginPath(); c.arc(x + q, g - 346, 26, 0, Math.PI); c.stroke(); } text("न्याय", x, g - 250, 32); for (const q of [.06, .94]) ln(W * q, 0, W * q, g); break; }
      case "library": for (let q = 0; q < 3; q++){ const X = W * (.05 + q * .32), w = W * .26; box(X, g - 420, w, 420); for (let y = 1; y < 5; y++){ ln(X, g - 420 + y * 84, X + w, g - 420 + y * 84); for (let i = 0; i < w / 17 - 1; i++){ const h = 42 + rnd(i + y * 9 + q * 50) * 28; c.strokeRect(X + 6 + i * 17, g - 420 + y * 84 - h, 12, h); } } } break;
      case "palace": for (const q of [.05, .3, .7, .95]){ box(W * q - 24, g - 440, 48, 440); box(W * q - 36, g - 456, 72, 20); box(W * q - 36, g - 20, 72, 20); } for (const [a, b] of [[.05, .3], [.3, .7], [.7, .95]]){ c.beginPath(); c.moveTo(W * a + 24, g - 380); c.quadraticCurveTo(W * (a + b) / 2, g - 520, W * b - 24, g - 380); c.stroke(); } { const x = W * .5; poly(x - 62, g, x - 62, g - 210, x - 40, g - 270, x, g - 300, x + 40, g - 270, x + 62, g - 210, x + 62, g); ln(x - 62, g - 80, x + 62, g - 80); } break;
      case "haunted": { const x = W * .5; box(x - 170, g - 260, 340, 260); poly(x - 196, g - 260, x, g - 400, x + 196, g - 260); door(x - 36, 72, 130); for (const q of [-110, 66]){ window_(x + q, g - 210, 46, 60); } ln(x - 20, g - 230, x + 6, g - 200, x - 8, g - 176, x + 16, g - 150); for (let i = 0; i < 4; i++){ const X = (W * (.12 + i * .25) + t * 34) % W, Y = H * (.12 + .06 * (i % 3)), f = S(t * 9 + i) * 9; ln(X - 24, Y - f, X - 10, Y - 6, X, Y + 2, X + 10, Y - 6, X + 24, Y - f); } for (const q of [.08, .92]){ ln(W * q, g, W * q - 6, g - 190); ln(W * q - 3, g - 100, W * q - 50, g - 170); ln(W * q - 4, g - 130, W * q + 44, g - 200); ln(W * q - 5, g - 160, W * q - 30, g - 230); } break; }
      case "roof": for (let i = 0; i < 6; i++){ const h = [120, 190, 90, 220, 140, 170][i], bw = W / 6; c.strokeRect(i * bw + 10, g - 80 - h, bw - 20, h); } box(-10, g - 84, W + 20, 84); for (let x = 20; x < W; x += 54) ln(x, g - 84, x, g); ln(W * .1, g - 84, W * .1, g - 260); ln(W * .44, g - 84, W * .44, g - 260); c.beginPath(); c.moveTo(W * .1, g - 250); c.quadraticCurveTo(W * .27, g - 214, W * .44, g - 250); c.stroke(); for (const q of [.17, .26, .35]) poly(W * q - 22, g - 232, W * q + 22, g - 232, W * q + 17 + S(t * 2 + q * 9) * 5, g - 176, W * q - 17 + S(t * 2 + q * 9) * 5, g - 176); break;
      case "bank": box(W * .1, g - 430, W * .8, 70); text("बैंक", W * .5, g - 380, 44); for (let i = 0; i < 4; i++){ const X = W * (.12 + i * .2), w = W * .16; box(X, g - 250, w, 250); ln(X, g - 110, X + w, g - 110); c.beginPath(); c.arc(X + w / 2, g - 118, w * .22, Math.PI, 0); c.stroke(); text(String(i + 1), X + w / 2, g - 268, 26); } break;
      case "airport": window_(W * .04, g - 420, W * .92, 330); { const x = ((t * 46) % (W * .9)) + W * .04, y = g - 280; c.save(); c.beginPath(); c.rect(W * .04, g - 420, W * .92, 330); c.clip(); poly(x - 80, y, x + 60, y - 6, x + 92, y + 8, x + 60, y + 22, x - 74, y + 20, x - 100, y - 36, x - 84, y - 36); poly(x - 10, y + 10, x - 50, y + 58, x - 26, y + 58, x + 26, y + 10); c.restore(); } for (let i = 0; i < 6; i++){ const X = W * (.1 + i * .15); c.strokeRect(X, g - 62, W * .11, 24); ln(X + 8, g - 38, X + 8, g); ln(X + W * .11 - 8, g - 38, X + W * .11 - 8, g); } break;
      case "gym": ln(W * .08, g - 160, W * .34, g - 160); for (const q of [.09, .115, .305, .33]) box(W * q - 7, g - 206, 14, 92); ln(W * .14, g - 160, W * .14, g); ln(W * .28, g - 160, W * .28, g); box(W * .66, g - 26, W * .24, 26); ln(W * .86, g - 26, W * .9, g - 210); ln(W * .8, g - 200, W * .91, g - 200); ln(W * .5, 0, W * .5, H * .16); c.beginPath(); c.roundRect(W * .5 - 34, H * .16, 68, 190, 26); c.fillStyle = bg; c.fill(); c.stroke(); break;
      case "cave": c.beginPath(); c.moveTo(-10, g); c.lineTo(-10, -10); c.lineTo(W + 10, -10); c.lineTo(W + 10, g); c.lineTo(W * .93, g); c.quadraticCurveTo(W * .95, g * .3, W * .72, g * .22); c.quadraticCurveTo(W * .5, g * .08, W * .28, g * .2); c.quadraticCurveTo(W * .05, g * .3, W * .07, g); c.closePath(); c.save(); c.fillStyle = "#d3d9e2"; c.fill(); c.restore(); c.stroke(); for (let i = 0; i < 7; i++){ const x = W * (.2 + i * .1), y = g * (.24 - .1 * S((i + .5) / 7 * Math.PI)); poly(x - 14, y, x + 14, y, x, y + 46 + (i % 3) * 20); } break;
      case "fair": { sun(); const x = W * .24, y = g - 230, R = 150; ln(x, y, x - 74, g); ln(x, y, x + 74, g); circ(x, y, R); circ(x, y, 14); for (let i = 0; i < 8; i++){ const a = t * .5 + i * Math.PI / 4, X = x + S(a) * R, Y = y + C(a) * R; ln(x, y, X, Y); poly(X - 15, Y + 6, X + 15, Y + 6, X + 11, Y + 26, X - 11, Y + 26); } const X = W * .74; poly(X - 150, g - 150, X, g - 300, X + 150, g - 150); box(X - 134, g - 150, 268, 150); poly(X - 30, g, X, g - 116, X + 30, g); poly(X, g - 300, X, g - 344, X + 40 + S(t * 4) * 5, g - 328); break; }
      case "bedroom": { const w = Math.min(420, W * .42), x = W * .54; window_(W * .1, g - 390, Math.min(200, W * .22), 160); box(x, g - 66, w, 44); box(x - 14, g - 190, 18, 190); box(x + w - 4, g - 100, 18, 100); c.beginPath(); c.roundRect(x + 14, g - 92, 90, 28, 12); c.fillStyle = bg; c.fill(); c.stroke(); box(W * .36, g - 90, 70, 90); ln(W * .36 + 35, g - 90, W * .36 + 35, g - 130); poly(W * .36 + 8, g - 130, W * .36 + 62, g - 130, W * .36 + 50, g - 172, W * .36 + 20, g - 172); break; }
      case "park": sun(); cloud(W * .3, H * .16, 1.1); tree(W * .1, 1.5); tree(W * .92, 1.15); grass(); break;
      case "home": { const w = Math.min(210, W * .24); window_(W * .12, g - 390, w, 170); c.strokeRect(W * .78, g - 310, w * .72, 310); circ(W * .78 + 18, g - 150, 5); break; }
      case "road": { const bw = W / 6; for (let i = 0; i < 6; i++){ const h = [230, 330, 190, 370, 260, 310][i]; c.strokeRect(i * bw + 8, g - h, bw - 16, h); for (let y = g - h + 26; y < g - 60; y += 52) for (let k = 0; k < 3; k++) c.strokeRect(i * bw + bw * (.2 + k * .23), y, bw * .12, 22); } c.setLineDash([46, 34]); ln(0, g + 34, W, g + 34); c.setLineDash([]); break; }
      case "night": c.fillStyle = "#fff"; c.beginPath(); c.arc(W * .85, H * .13, 38, 0, 7); c.fill(); c.stroke(); stars(); tree(W * .09, 1.4); break;
      case "school": box(W * .24, g - 420, W * .52, 190); text("अ आ इ ई   1 2 3", W * .5, g - 310, Math.min(46, W * .04)); ln(W * .24, g - 222, W * .76, g - 222); for (const x of [.06, .84]){ box(W * x, g - 96, W * .11, 16); ln(W * (x + .01), g - 80, W * (x + .01), g); ln(W * (x + .1), g - 80, W * (x + .1), g); } break;
      case "temple": { const x = W * .5, w = Math.min(330, W * .4); box(x - w / 2, g - 210, w, 210); poly(x - w * .4, g - 210, x - w * .1, g - 440, x + w * .1, g - 440, x + w * .4, g - 210); ln(x, g - 440, x, g - 500); poly(x, g - 500, x + 46, g - 486, x, g - 470); c.beginPath(); c.moveTo(x - 40, g); c.lineTo(x - 40, g - 90); c.arc(x, g - 90, 40, Math.PI, 0); c.lineTo(x + 40, g); c.stroke(); circ(x, g - 165, 9); ln(x, g - 210, x, g - 174); for (const k of [-.36, .36]) ln(x + w * k, g, x + w * k, g - 210); break; }
      case "market": { const w = W / 4; for (let i = 0; i < 4; i++){ const x = i * w + 14, ww = w - 28; box(x, g - 190, ww, 190); ln(x, g - 74, x + ww, g - 74); poly(x - 10, g - 190, x + 14, g - 262, x + ww - 14, g - 262, x + ww + 10, g - 190); for (let k = 1; k < 5; k++) ln(x - 10 + k * (ww + 20) / 5, g - 190, x + 14 + k * (ww - 28) / 5, g - 262); text(["फल", "चाय", "कपड़े", "मिठाई"][i], x + ww / 2, g - 280, 26); for (let k = 0; k < 4; k++) circ(x + ww * (.2 + k * .2), g - 88, 12); } break; }
      case "beach": sun(); cloud(W * .1, H * .15, 1); for (let r = 0; r < 3; r++){ c.beginPath(); for (let x = 0; x <= W; x += 10){ const y = g - 96 + r * 28 + S(x * .03 + t * 1.6 + r * 2) * 7; x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); } poly(W * .62, g - 130, W * .74, g - 130, W * .71, g - 104, W * .65, g - 104); poly(W * .68, g - 134, W * .68, g - 230, W * .73, g - 146); ln(W * .08, g, W * .11, g - 210); for (let i = 0; i < 6; i++){ const a = -2.7 + i * .5; c.beginPath(); c.moveTo(W * .11, g - 210); c.quadraticCurveTo(W * .11 + C(a) * 60, g - 250 + S(a) * 26, W * .11 + C(a) * 105, g - 196 + S(a) * 30); c.stroke(); } break;
      case "hills": sun(); poly(-20, g, W * .2, g - 330, W * .42, g); poly(W * .28, g, W * .56, g - 420, W * .84, g); poly(W * .66, g, W * .88, g - 280, W * 1.1, g); ln(W * .5, g - 330, W * .53, g - 300, W * .56, g - 335, W * .59, g - 305, W * .62, g - 330); ln(W * .155, g - 256, W * .19, g - 236, W * .22, g - 262, W * .245, g - 254); cloud(W * .55, H * .14, 1); grass(); break;
      case "village": { sun(); const x = W * .8; box(x - 85, g - 130, 170, 130); poly(x - 112, g - 124, x, g - 226, x + 112, g - 124); box(x - 22, g - 80, 44, 80); for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++){ const X = W * (.03 + i * .045) + r * 10, y = g - 14 - r * 30; ln(X, y, X, y - 30); ln(X, y - 14, X - 8, y - 26); ln(X, y - 14, X + 8, y - 26); } cloud(W * .35, H * .17, 1); break; }
      case "office": window_(W * .06, g - 400, W * .2, 160); window_(W * .74, g - 400, W * .2, 160); circ(W * .5, g - 360, 36); ln(W * .5, g - 360, W * .5, g - 384); ln(W * .5, g - 360, W * .5 + 16, g - 350); box(W * .38, g - 104, W * .24, 14); ln(W * .39, g - 90, W * .39, g); ln(W * .61, g - 90, W * .61, g); box(W * .46, g - 172, W * .08, 54); ln(W * .5, g - 118, W * .5, g - 104); break;
      case "hospital": box(W * .06, g - 72, W * .24, 26); ln(W * .06, g - 130, W * .06, g); ln(W * .3, g - 100, W * .3, g); box(W * .07, g - 92, W * .06, 20); ln(W * .34, g, W * .34, g - 220, W * .37, g - 220); box(W * .36, g - 216, 24, 38); window_(W * .72, g - 390, W * .18, 150); c.strokeStyle = "#d58b86"; c.lineWidth = 12; ln(W * .5, g - 390, W * .5, g - 320); ln(W * .5 - 35, g - 355, W * .5 + 35, g - 355); break;
      case "ground": for (let i = 0; i < 3; i++) ln(0, g - 90 - i * 34, W, g - 90 - i * 34); for (let i = 0; i < W / 26; i++) for (let r = 0; r < 3; r++) circ(i * 26 + r * 9 + 8, g - 103 - r * 34 - Math.abs(S(t * 4 + i * 1.7 + r)) * 5, 7); for (const x of [.1, .9]){ ln(W * x, g - 90, W * x, g - 380); box(W * x - 40, g - 420, 80, 42); } for (const k of [-10, 0, 10]) ln(W * .5 + k, g, W * .5 + k, g - 66); grass(); break;
      case "station": { ln(0, g + 26, W, g + 26); for (let x = 0; x < W; x += 60) ln(x, g + 26, x - 16, g + 46); const x = W * .5; for (let i = -1; i < 3; i++){ const X = i * W * .36 + 10; box(X, g - 250, W * .34, 210); for (let k = 0; k < 4; k++) c.strokeRect(X + W * (.02 + k * .08), g - 214, W * .055, 62); circ(X + W * .07, g - 24, 18); circ(X + W * .27, g - 24, 18); } box(x - 95, g - 396, 190, 62); text("स्टेशन", x, g - 354, 34); break; }
      case "kitchen": box(W * .04, g - 120, W * .4, 120); for (let i = 1; i < 4; i++) ln(W * (.04 + i * .1), g - 120, W * (.04 + i * .1), g); box(W * .1, g - 138, W * .13, 18); box(W * .13, g - 184, W * .07, 44); for (let i = 0; i < 3; i++){ c.beginPath(); c.moveTo(W * (.145 + i * .02), g - 194); c.quadraticCurveTo(W * (.145 + i * .02) + 10, g - 212, W * (.145 + i * .02) + S(t * 3 + i) * 5, g - 234); c.stroke(); } box(W * .05, g - 400, W * .38, 90); box(W * .82, g - 320, W * .13, 320); ln(W * .82, g - 200, W * .95, g - 200); break;
      case "desert": sun(); c.beginPath(); c.moveTo(-20, g - 40); c.quadraticCurveTo(W * .22, g - 190, W * .5, g - 50); c.quadraticCurveTo(W * .75, g - 200, W + 20, g - 60); c.stroke(); for (const [x, s] of [[W * .1, 1.2], [W * .9, .9]]){ c.lineWidth = 20 * s; c.beginPath(); c.moveTo(x, g); c.lineTo(x, g - 150 * s); c.moveTo(x, g - 70 * s); c.lineTo(x + 40 * s, g - 70 * s); c.lineTo(x + 40 * s, g - 116 * s); c.moveTo(x, g - 50 * s); c.lineTo(x - 36 * s, g - 50 * s); c.lineTo(x - 36 * s, g - 90 * s); c.stroke(); c.lineWidth = 3.5; } break;
      case "space": stars(); c.fillStyle = "#fff"; c.beginPath(); c.arc(W * .8, H * .18, 58, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.ellipse(W * .8, H * .18, 98, 18, -.3, 0, 7); c.stroke(); for (const [x, r] of [[.12, 40], [.36, 24], [.66, 34], [.9, 22]]){ c.beginPath(); c.ellipse(W * x, g + 26, r, r * .28, 0, 0, 7); c.stroke(); } { const y = H * .2 + S(t) * 12, x = W * .18; poly(x - 20, y + 50, x - 20, y - 10, x, y - 48, x + 20, y - 10, x + 20, y + 50); circ(x, y, 9); poly(x - 20, y + 30, x - 38, y + 60, x - 20, y + 50); poly(x + 20, y + 30, x + 38, y + 60, x + 20, y + 50); } break;
      case "stage": for (const s of [-1, 1]) for (let i = 0; i < 4; i++){ const x = W * .5 + s * (W * .5 - i * W * .035); c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x - s * 26, g * .5, x, g); c.stroke(); } for (let i = 0; i < 9; i++){ c.beginPath(); c.arc(W * (i + .5) / 9, 0, W / 18, 0, Math.PI); c.stroke(); } c.fillStyle = "rgba(242,194,48,.16)"; for (const x of [.3, .7]){ const a = S(t * .8 + x * 9) * .06; c.beginPath(); c.moveTo(W * x, 0); c.lineTo(W * (x + a - .13), g); c.lineTo(W * (x + a + .13), g); c.fill(); } ln(0, g + 40, W, g + 40); break;
    }
  }

  /* ---- मौसम, रोशनी और असर ---- */
  function weather(c, kind, W, H, t){
    c.save(); c.lineCap = "round";
    const each = (n, f) => { for (let i = 0; i < n; i++) f(i, rnd(i), rnd(i + 500)); };
    if (kind === "rain" || kind === "storm"){
      const wind = kind === "storm" ? .5 : .12; c.strokeStyle = "rgba(47,127,208,.5)"; c.lineWidth = 2.5;
      each(kind === "storm" ? 190 : 120, (i, a, b) => { const y = ((b + t * (1.2 + a * .5)) % 1) * (H + 60) - 30, x = ((a * 1.3 - .1) * W + y * -wind + W * 1.3) % (W * 1.2); c.beginPath(); c.moveTo(x, y); c.lineTo(x - 26 * wind, y + 26); c.stroke(); });
      if (kind === "storm" && t % 4.2 < .16){ c.fillStyle = "rgba(255,255,255,.75)"; c.fillRect(0, 0, W, H); c.strokeStyle = "#f2c230"; c.lineWidth = 7; c.beginPath(); c.moveTo(W * .3, 0); c.lineTo(W * .26, H * .16); c.lineTo(W * .32, H * .18); c.lineTo(W * .25, H * .42); c.stroke(); }
    }
    if (kind === "snow"){ c.fillStyle = "#fff"; c.strokeStyle = "#8fb0d0"; c.lineWidth = 1.5; each(90, (i, a, b) => { const y = ((b + t * (.09 + a * .07)) % 1) * (H + 20) - 10, x = a * W + S(t + i) * 22; c.beginPath(); c.arc(x, y, 3 + a * 4, 0, 7); c.fill(); c.stroke(); }); }
    if (kind === "leaves" || kind === "petals") each(34, (i, a, b) => { const y = ((b + t * (.1 + a * .06)) % 1) * (H + 40) - 20, x = ((a + t * .03) % 1) * W + S(t * 1.4 + i) * 40; c.save(); c.translate(x, y); c.rotate(t * 1.5 + i); c.fillStyle = kind === "leaves" ? ["#c2702d", "#d9a03a", "#8a9a3a"][i % 3] : ["#e58ab0", "#f2c230", "#f0a0a0"][i % 3]; c.beginPath(); c.ellipse(0, 0, 11, 5, 0, 0, 7); c.fill(); c.restore(); });
    if (kind === "fog") { const m = ScenesEngine.blob("228,233,238"); for (let i = 0; i < 6; i++){ const x = ((i * .23 + t * .02) % 1.4 - .2) * W, y = H * (.4 + (i % 3) * .15); c.globalAlpha = .62; c.drawImage(m, x - W * .36, y - H * .24, W * .72, H * .48); } }
    c.restore();
  }
  function light(c, kind, W, H, scene, t){
    if (!kind) return; c.save(); const out = OPEN.has(scene);
    if (kind === "noon"){ // तेज़ धूप: ऊपर से रोशनी, और बाहर सूरज की किरणें
      const s = c.createLinearGradient(0, 0, 0, H); s.addColorStop(0, "rgba(255,214,90,.42)"); s.addColorStop(.6, "rgba(255,236,170,.14)"); s.addColorStop(1, "rgba(255,236,170,.05)"); c.globalCompositeOperation = "multiply"; c.fillStyle = s; c.fillRect(0, 0, W, H);
      if (out){ c.globalCompositeOperation = "source-over"; const x = W * .5, y = H * .1; c.strokeStyle = "rgba(242,180,20,.75)"; c.lineWidth = 6; c.lineCap = "round"; for (let i = 0; i < 12; i++){ const a = i * Math.PI / 6 + t * .2, q = 62 + S(t * 3 + i) * 5; c.beginPath(); c.moveTo(x + C(a) * 50, y + S(a) * 50); c.lineTo(x + C(a) * q * 1.25, y + S(a) * q * 1.25); c.stroke(); } c.fillStyle = "#ffd23f"; c.beginPath(); c.arc(x, y, 38, 0, 7); c.fill(); }
      c.restore(); return;
    }
    if (kind === "night"){
      c.globalCompositeOperation = "multiply"; c.fillStyle = "#8794c8"; c.fillRect(0, 0, W, H);
      if (out && scene !== "night"){ c.globalCompositeOperation = "source-over"; c.fillStyle = "#fff8d6"; c.beginPath(); c.arc(W * .14, H * .13, 34, 0, 7); c.fill(); for (let i = 0; i < 26; i++){ const x = rnd(i + 3) * W, y = rnd(i + 60) * H * .36; if (Math.hypot(x - W * .14, y - H * .13) < 60) continue; c.globalAlpha = .55 + .45 * S(t * 2 + i); c.beginPath(); c.arc(x, y, 2.6, 0, 7); c.fill(); } }
      c.restore(); return;
    } c.globalCompositeOperation = "multiply";
    c.fillStyle = {morning:"#fff3d6", evening:"#ffd0a3", dark:"#8f9bc4"}[kind]; c.fillRect(0, 0, W, H); c.restore();
  }
  const heart = (c, x, y, r) => { c.beginPath(); c.moveTo(x, y + r); c.bezierCurveTo(x - r * 1.6, y - r * .2, x - r * .7, y - r * 1.3, x, y - r * .4); c.bezierCurveTo(x + r * .7, y - r * 1.3, x + r * 1.6, y - r * .2, x, y + r); c.fill(); };
  const COL = ["#1746d1", "#d6336c", "#f2c230", "#227046", "#b3401f", "#7a3a9c"];
  function effect(c, kind, q, dur, W, H, at){
    c.save(); if (["blaze", "quake", "flood"].includes(kind)) c.setTransform(c.canvas.width / W, 0, 0, c.canvas.width / W, 0, 0); // ये पूरे पर्दे पर, कैमरे से अलग
    if (kind === "confetti") for (let i = 0; i < 110; i++){ const a = rnd(i), y = -40 + q * (190 + rnd(i + 9) * 240) - rnd(i + 70) * 220; if (y > H) continue; c.save(); c.translate(a * W + S(q * 3 + i) * 22, y); c.rotate(q * 4 + i); c.fillStyle = COL[i % 6]; c.fillRect(-6, -4, 12, 8); c.restore(); }
    if (kind === "hearts") for (let i = 0; i < 26; i++){ const y = H + 30 - q * (170 + rnd(i) * 200) + rnd(i + 40) * 260; c.globalAlpha = .85; c.fillStyle = i % 3 ? "#d6336c" : "#e58ab0"; heart(c, rnd(i + 5) * W + S(q * 2 + i) * 18, y, 9 + rnd(i + 8) * 12); }
    if (kind === "fireworks") for (let k = 0; k < 6; k++){ const s = q - k * .45; if (s < 0 || s > 1.3) continue; const x = W * (.15 + rnd(k + 3) * .7), y = H * (.12 + rnd(k + 23) * .24), r = ease(s / .9) * 120; c.globalAlpha = 1 - s / 1.3; c.strokeStyle = COL[k % 6]; c.lineWidth = 5; c.lineCap = "round"; for (let i = 0; i < 14; i++){ const a = i / 14 * TAU; c.beginPath(); c.moveTo(x + C(a) * r * .65, y + S(a) * r * .65 + s * s * 26); c.lineTo(x + C(a) * r, y + S(a) * r + s * s * 30); c.stroke(); } }
    if (kind === "boom" && q < 1.1){ const k = ease(q / .18), {x, y} = at || {x:W / 2, y:H * .4}; c.globalAlpha = Math.min(1, (1.1 - q) * 3); c.translate(x, y - 40); c.scale(k, k); const star = (r1, r2, f) => { c.beginPath(); for (let i = 0; i < 24; i++){ const r = i % 2 ? r2 : r1 * (.85 + rnd(i) * .3), a = i / 24 * TAU; c.lineTo(C(a) * r, S(a) * r); } c.closePath(); c.fillStyle = f; c.fill(); }; star(200, 120, "#a8281a"); star(160, 95, "#f2c230"); c.fillStyle = INK; c.font = `700 58px ${FONTS.hand}`; c.textAlign = "center"; c.fillText("धड़ाम!", 0, 20); }
    if (kind === "speed"){ c.strokeStyle = "rgba(21,24,31,.45)"; for (let i = 0; i < 46; i++){ const a = i / 46 * TAU + rnd(i + Math.floor(q * 14)) * .1, r = Math.max(W, H) * (.42 + rnd(i * 3 + Math.floor(q * 14)) * .12); c.lineWidth = 2 + rnd(i) * 5; c.beginPath(); c.moveTo(W / 2 + C(a) * r, H * .45 + S(a) * r * .75); c.lineTo(W / 2 + C(a) * W, H * .45 + S(a) * W); c.stroke(); } }
    if (kind === "sparkle"){ const {x, y} = at || {x:W / 2, y:H * .4}; for (let i = 0; i < 34; i++){ const u = (q * .9 + rnd(i)) % 1, a = rnd(i + 9) * TAU, r = 30 + u * 210, X = x + C(a) * r, Y = y + 50 + S(a) * r * .8 - u * 40, z = (1 - u) * (7 + rnd(i + 3) * 9); c.globalAlpha = Math.min(1, (1 - u) * 1.6); c.fillStyle = ["#f2c230", "#fff3b0", "#d86bd0", "#7db8ea"][i % 4]; c.beginPath(); for (let k = 0; k < 8; k++){ const b = k * Math.PI / 4 + q, m = k % 2 ? z * .35 : z; c.lineTo(X + C(b) * m, Y + S(b) * m); } c.closePath(); c.fill(); } }
    if (kind === "smoke") for (let i = 0; i < 20; i++){ const {x, y} = at || {x:W / 2, y:H * .4}, u = (q * .55 + rnd(i)) % 1; c.globalAlpha = (1 - u) * .55; c.fillStyle = i % 2 ? "#c3c8d2" : "#e2e5ec"; c.beginPath(); c.arc(x + (rnd(i + 5) - .5) * 200 + S(q * 2 + i) * 14, y + 150 - u * 260, 20 + u * 46, 0, 7); c.fill(); }
    if (kind === "blaze"){ const n = Math.ceil(W / 46), up = ease(q / .8); for (const [col, s, o] of [["#d8402f", 1, 0], ["#f08a24", .72, 9], ["#ffd84d", .42, 21]]){ c.fillStyle = col; c.globalAlpha = .86; c.beginPath(); c.moveTo(-10, H); for (let i = 0; i <= n; i++){ const x = i * 46, h = (70 + rnd(i + o) * 120) * s * up * (.8 + .2 * S(q * 11 + i * 2 + o)); c.quadraticCurveTo(x - 30, H * .97 - h * .4, x - 16 + S(q * 9 + i) * 8, H * .95 - h); c.quadraticCurveTo(x - 4, H * .97 - h * .3, x + 8, H * .96); } c.lineTo(W + 10, H); c.fill(); } for (let i = 0; i < 26; i++){ const u = (q * .7 + rnd(i)) % 1; c.globalAlpha = 1 - u; c.fillStyle = "#ffb52e"; c.beginPath(); c.arc(rnd(i + 5) * W + S(q * 3 + i) * 20, H - u * H * .8, 3.4 - u * 2, 0, 7); c.fill(); } }
    if (kind === "quake"){ c.strokeStyle = "#2b2430"; c.lineWidth = 5; c.lineJoin = "round"; for (let i = 0; i < 4; i++){ let x = W * (.15 + i * .24), y = H * .77; c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 5; j++){ if (j / 5 > q) break; x += (rnd(i * 7 + j) - .5) * 70; y += H * .04; c.lineTo(x, y); } c.stroke(); } for (let i = 0; i < 24; i++){ const u = (q * .8 + rnd(i)) % 1, r = 6 + rnd(i + 3) * 17; c.fillStyle = i % 2 ? "#8d8f98" : "#b0a08c"; c.strokeStyle = INK; c.lineWidth = 2.5; c.save(); c.translate(rnd(i + 9) * W, -30 + u * u * H * .86); c.rotate(q * 4 + i); c.beginPath(); c.moveTo(-r, -r * .5); c.lineTo(r * .4, -r); c.lineTo(r, r * .3); c.lineTo(-r * .3, r); c.closePath(); c.fill(); c.stroke(); c.restore(); } for (let i = 0; i < 6; i++){ c.globalAlpha = .35; c.fillStyle = "#c9b89a"; c.beginPath(); c.arc(W * (i + .5) / 6 + S(q * 2 + i) * 20, H * .8, 60 + q * 16, 0, 7); c.fill(); } }
    if (kind === "flood"){ const y0 = H - ease(q / 1.8) * H * .34; for (const [col, d, v] of [["rgba(70,130,190,.5)", -14, 1.4], ["rgba(90,160,215,.55)", 6, 2]]){ c.fillStyle = col; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 14) c.lineTo(x, y0 + d + S(x * .02 + q * v * 2) * 9); c.lineTo(W, H); c.fill(); } c.strokeStyle = "rgba(255,255,255,.8)"; c.lineWidth = 3; for (let i = 0; i < 9; i++){ const x = (rnd(i) * W + q * 60) % W; c.beginPath(); c.moveTo(x, y0 + 26 + rnd(i + 4) * 60); c.quadraticCurveTo(x + 14, y0 + 20 + rnd(i + 4) * 60, x + 30, y0 + 26 + rnd(i + 4) * 60); c.stroke(); } }
    if (kind === "flash" && q < .5){ c.globalAlpha = 1 - q * 2; c.fillStyle = "#fff"; c.fillRect(0, 0, W, H); }
    c.restore();
  }
  function mark(c, kind, h, q, side){
    const r = h.r, x = h.x + side * r * 1.35, y = h.y - r * 1.05, k = ease(q / .2); c.save(); c.translate(x, y); c.scale(k * r / 34, k * r / 34); c.lineCap = c.lineJoin = "round"; c.textAlign = "center";
    const big = (s, col) => { c.font = `700 58px ${FONTS.hand}`; c.lineWidth = 8; c.strokeStyle = "#fff"; c.fillStyle = col; c.strokeText(s, 0, 12); c.fillText(s, 0, 12); };
    c.rotate(S(q * 5) * .08);
    if (kind === "q") big("?", "#1746d1"); if (kind === "ex") big("!", "#a8281a");
    if (kind === "heart"){ c.fillStyle = "#d6336c"; heart(c, 0, -4, 17 + S(q * 8) * 3); }
    if (kind === "note") for (const [d, o] of [[0, 0], [30, 1.6]]){ const u = (q * .8 + o) % 2; c.globalAlpha = Math.max(0, 1 - u / 2); c.fillStyle = c.strokeStyle = "#7a3a9c"; c.lineWidth = 4; c.beginPath(); c.ellipse(d, 4 - u * 30, 8, 6, -.3, 0, 7); c.fill(); c.beginPath(); c.moveTo(d + 7, 2 - u * 30); c.lineTo(d + 7, -26 - u * 30); c.lineTo(d + 18, -20 - u * 30); c.stroke(); }
    if (kind === "zzz") for (let i = 0; i < 3; i++){ const u = (q * .6 + i / 3) % 1; c.globalAlpha = 1 - u; c.font = `700 ${22 + u * 26}px ${FONTS.plain}`; c.fillStyle = "#1746d1"; c.fillText("Z", u * 38, -u * 62); }
    if (kind === "idea"){ c.fillStyle = "#f2c230"; c.strokeStyle = INK; c.lineWidth = 3.5; c.beginPath(); c.arc(0, -12, 17, 0, 7); c.fill(); c.stroke(); c.strokeRect(-7, 6, 14, 10); for (let i = 0; i < 5; i++){ const a = -2.7 + i * .57; c.beginPath(); c.moveTo(C(a) * 25, -12 + S(a) * 25); c.lineTo(C(a) * 34, -12 + S(a) * 34); c.stroke(); } }
    if (kind === "anger"){ c.strokeStyle = "#a8281a"; c.lineWidth = 6; for (let i = 0; i < 4; i++){ c.save(); c.rotate(i * Math.PI / 2); c.beginPath(); c.moveTo(5, -18); c.quadraticCurveTo(5, -5, 18, -5); c.stroke(); c.restore(); } }
    if (kind === "sweat"){ c.fillStyle = "#7db8ea"; c.strokeStyle = "#2f7fd0"; c.lineWidth = 3; const d = q * 16 % 14; c.beginPath(); c.moveTo(0, -14 + d); c.quadraticCurveTo(13, 6 + d, 0, 12 + d); c.quadraticCurveTo(-13, 6 + d, 0, -14 + d); c.fill(); c.stroke(); }
    c.restore();
  }

  /* ---- लिखे हुए डायलॉग ---- */
  function wrap(c, text, max){
    const rows = []; let row = "";
    for (const w of text.split(" ")){ const s = row ? row + " " + w : w; if (row && c.measureText(s).width > max){ rows.push(row); row = w; } else row = s; }
    rows.push(row); return rows;
  }
  // done: 0 से 1, कितना बोला जा चुका है (शब्द साथ साथ रंगने के लिए)
  function lines(c, rows, x, y, lh, color, done, halo){
    const total = Math.max(1, rows.reduce((s, r) => s + r.length, 0)); let n = 0; c.textAlign = "left"; c.lineJoin = "round";
    for (const r of rows){
      let X = x - c.measureText(r).width / 2;
      if (done >= 1){ if (halo){ c.lineWidth = halo; c.strokeStyle = "#fff"; c.strokeText(r, X, y); } c.fillStyle = color; c.fillText(r, X, y); n += r.length; }
      else for (const w of r.split(/(?<= )/)){ if (halo){ c.lineWidth = halo; c.strokeStyle = "#fff"; c.strokeText(w, X, y); } c.fillStyle = n / total <= done ? color : "#a3acb8"; c.fillText(w, X, y); X += c.measureText(w).width; n += w.length; }
      y += lh;
    }
  }
  function caption(c, text, W, H, color, set, done, font){
    const box = H * (H > W ? .2 : .195), k = +set.capsize; let fs = 38 * k + 2, rows;
    do { fs -= 2; c.font = `700 ${fs}px ${font}`; rows = wrap(c, text, W - 110); }
    while (fs > 18 && (rows.length * fs * 1.4 > box * Math.max(1, k) || rows.some(r => c.measureText(r).width > W - 60)));
    const lh = fs * 1.38, lb = set.letterbox ? Math.max(0, (H - W / 2.39) / 2) : 0, top = set.captions === "top", mid = top ? 30 + lb + box * .42 : H - 22 - lb - box / 2;
    if (set.capbox){ const w = Math.max(...rows.map(r => c.measureText(r).width)) + 48, h = rows.length * lh + 18; c.fillStyle = "rgba(255,255,255,.9)"; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.roundRect(W / 2 - w / 2, mid - h / 2, w, h, 8); c.fill(); c.stroke(); }
    lines(c, rows, W / 2, mid - (rows.length - 1) * lh / 2 + fs * .33, lh, color, done, 9);
  }
  function bubble(c, text, h, view, color, set, done, kind, font, q){
    const W = view.w;
    const fs = 28 * +set.capsize; c.font = `700 ${fs}px ${font}`;
    const rows = wrap(c, text, Math.min(W * .5, 380 * +set.capsize)), lh = fs * 1.36, w = Math.max(60, ...rows.map(r => c.measureText(r).width)) + 44, H = rows.length * lh + 26;
    const x = Math.max(view.x + w / 2 + 14, Math.min(view.x + W - w / 2 - 14, h.x)), y = Math.max(view.y + H / 2 + 12, h.top - 26 - H / 2), k = ease(q / .18);
    c.save(); c.translate(h.x, h.top); c.scale(k, k); c.translate(-h.x, -h.top);
    c.fillStyle = "#fff"; c.strokeStyle = INK; c.lineWidth = 4; c.lineJoin = "round"; c.beginPath();
    if (kind === "shout"){ const n = 30; for (let i = 0; i < n; i++){ const a = i / n * TAU, r = i % 2 ? 1.02 : 1.24; c.lineTo(x + C(a) * w * .56 * r, y + S(a) * (H * .62 + 8) * r); } c.closePath(); c.fill(); c.stroke(); }
    else {
      c.roundRect(x - w / 2, y - H / 2, w, H, kind === "think" ? H / 2 : 18); c.fill(); c.stroke();
      const b = y + H / 2, tx = Math.max(x - w / 2 + 30, Math.min(x + w / 2 - 30, h.x));
      if (kind === "think") for (const [d, r] of [[8, 8], [22, 5]]){ c.beginPath(); c.arc(tx, b + d, r, 0, 7); c.fill(); c.stroke(); }
      else { c.beginPath(); c.moveTo(tx - 12, b - 2); c.lineTo(h.x, b + 24); c.lineTo(tx + 12, b - 2); c.fill(); c.beginPath(); c.moveTo(tx - 12, b); c.lineTo(h.x, b + 24); c.lineTo(tx + 12, b); c.stroke(); }
    }
    lines(c, rows, x, y - (rows.length - 1) * lh / 2 + fs * .33, lh, color, done, 0); c.restore();
  }
  /* खास शब्द पूरी स्क्रीन पर: रंगीन पर्दा, घूमती किरणें, और उछलकर आता बड़ा शब्द */
  const LOOKS = {danger:["#a3201a", "#c4372c", "#fff3c4"], joy:["#f2ab00", "#ffc93a", "#1d1a10"], sad:["#24365c", "#30487a", "#e6eeff"], head:["#15233f", "#20345c", "#ffd23f"]};
  const moodOf = (w, it) => !it.who ? "head" : /सावधान|ख़बरदार|खबरदार|आग|भूकंप|बचाओ|भागो|धमाका|गिरफ़्तार|हार गए/.test(w) || ["angry", "scared"].includes(it.mood) ? "danger" : ["sad", "cry"].includes(it.mood) ? "sad" : /बधाई|मुबारक|जीत|इनाम|खज़ाना|ख़ज़ाना|शाबाश|लाख|करोड़|हज़ार|चमत्कार/.test(w) || ["happy", "laugh", "love", "surprise"].includes(it.mood) ? "joy" : "head";
  function splashAt(b){ const w = b.item.big, at = w ? Story.nfc(b.say).indexOf(Story.nfc(w).replace(/[!！।]+$/, "")) : -1, len = Math.min(b.dur, 1.3 + Math.min(.9, [...w].length * .03)); return [Math.max(0, Math.min(b.dur - len, at > 0 ? Story.LEAD + at / b.say.length * b.talk - .1 : 0)), len]; }
  function splash(c, w, u, len, W, H, it){
    const k = ease(u / .16) * ease((len - u) / .2); if (k <= 0) return; const [bg, ray, ink] = LOOKS[moodOf(w, it)], R = Math.hypot(W, H); c.save(); c.globalAlpha = k; c.fillStyle = bg; c.fillRect(0, 0, W, H); c.translate(W / 2, H / 2);
    c.fillStyle = ray; c.beginPath(); for (let i = 0; i < 12; i++){ const a = i / 12 * TAU + u * .22; c.moveTo(0, 0); c.lineTo(C(a) * R, S(a) * R); c.lineTo(C(a + .26) * R, S(a + .26) * R); } c.fill();
    // जितनी बड़ी आ सके उतनी: एक से तीन लाइन में बाँटकर देखते हैं
    const words = w.split(/\s+/), wide = W * .86, tall = H * .62; let best = null; for (let n = 1; n <= Math.min(3, words.length); n++){ const lines = []; let left = words.slice(); for (let i = n; i > 0; i--){ const goal = left.join(" ").length / i; let l = left.shift(); while (left.length >= i && (l + " " + left[0]).length <= goal + 2) l += " " + left.shift(); if (i === 1) l = [l, ...left].join(" "); lines.push(l); } c.font = `700 100px ${FONTS.heavy}`; const size = Math.min(wide / Math.max(...lines.map(l => c.measureText(l).width)) * 100, tall / (lines.length * 1.25), Math.min(W, H) * .34); if (!best || size > best.size) best = {size, lines}; }
    const pop = 1 + .5 * (1 - ease(u / .2)) - .06 * S(Math.min(1, u / .42) * Math.PI) + u * .02; c.scale(pop, pop); c.rotate(-.025); c.font = `700 ${best.size}px ${FONTS.heavy}`; c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round"; c.lineWidth = best.size * .13; c.strokeStyle = ink === "#1d1a10" ? "#fff7dc" : "rgba(10,12,22,.85)"; c.fillStyle = ink;
    best.lines.forEach((l, i) => { const y = (i - (best.lines.length - 1) / 2) * best.size * 1.22; c.strokeText(l, 0, y); c.fillText(l, 0, y); }); c.restore();
  }
  function card(c, W, H, title, sub, k, font, dark){
    c.fillStyle = dark ? "#1b1e27" : "#fff"; c.fillRect(0, 0, W, H); c.save(); c.globalAlpha = k; c.fillStyle = dark ? "#fff3cf" : INK; c.textAlign = "center";
    let fs = W * .085 + 4, rows; do { fs -= 4; c.font = `700 ${fs}px ${font}`; rows = wrap(c, title, W * .84); } while (fs > 26 && (rows.length > 3 || rows.some(r => c.measureText(r).width > W * .9)));
    let y = H * .47 - (rows.length - 1) * fs * .65; for (const r of rows){ c.fillText(r, W / 2, y); y += fs * 1.3; }
    if (sub){ c.font = `400 ${Math.max(24, W * .028)}px ${font}`; c.fillStyle = "#56616b"; c.fillText(sub, W / 2, y + 4, W * .86); }
    c.restore();
  }

  // एक्शन में जाते समय ज़रा सा आगे निकलकर टिकना
  const spring = x => x >= 1 ? 1 : x <= 0 ? 0 : 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2;
  /* पूरी कहानी में सबसे दमदार पल चुनकर थंबनेल: किरदार पास से, और ऊपर बड़ा नाम */
  function thumb(T, set, title, nth = 0){
    const cv = document.createElement("canvas"); cv.width = T.W; cv.height = T.H; const c = cv.getContext("2d"), {W, H} = T; if (!T.beats.length) return cv;
    const score = b => (b.who ? 3 : 0) + (BIG[b.action] ? 3 : b.action ? 2 : 0) + (b.item.mood || b.item.tone ? 1.5 : 0) + (b.item.fx ? 1.5 : 0) + (/[!?]/.test(b.say) ? 1 : 0) + Math.min(2, Object.values(b.to).filter(x => x > 0 && x < W).length * .7) - (["exit", "sleep", "hide"].includes(b.action) ? 4 : 0);
    const ranked = T.beats.filter(b => !b.card).map((b, i) => [score(b) - i * .001, b]).sort((a, b) => b[0] - a[0]).map(x => x[1]), best = ranked[Math.min(ranked.length - 1, nth * Math.max(1, Math.min(2, Math.floor(ranked.length / 4))))] || T.beats[0], t = best.t0 + Math.min(1.05, best.dur * .55), item = best.item, cam = item.cam;
    c.setTransform(1, 0, 0, 1, 0, 0); item.cam = "out"; try { frame(c, {...T, intro:0}, t, {...set, captions:"none", names:false, bar:false, watermark:"", outro:"", autocam:"none"}); } finally { if (cam === undefined) delete item.cam; else item.cam = cam; } theme(c, T, t, {...set, quality:"1"});
    if (title){ let fs = W * (H > W ? .14 : .105), rows; do { fs -= 4; c.font = `700 ${fs}px ${FONTS.heavy}`; rows = wrap(c, title, W * .9); } while (fs > 30 && (rows.length > 2 || rows.some(q => c.measureText(q).width > W * .92)));
      c.textAlign = "center"; c.lineJoin = "round"; const lh = fs * 1.16, top = H * .035 + fs; const pad = c.createLinearGradient(0, 0, 0, top + rows.length * lh); pad.addColorStop(0, "rgba(255,210,63,.95)"); pad.addColorStop(.7, "rgba(255,210,63,.75)"); pad.addColorStop(1, "rgba(255,210,63,0)"); c.fillStyle = pad; c.fillRect(0, 0, W, top + rows.length * lh);
      rows.forEach((q, i) => { c.lineWidth = fs * .2; c.strokeStyle = "#fff"; c.strokeText(q, W / 2, top + i * lh); c.fillStyle = INK; c.fillText(q, W / 2, top + i * lh); }); }
    return cv;
  }
  /* ---- एक फ़्रेम ---- */
  function render(c, T, t, set){
    c.save(); const q = +set.quality; c.setTransform(q, 0, 0, q, 0, 0); frame(c, T, t, set);
    c.restore(); theme(c, T, t, set);
  }
  function theme(c, T, t, set){
    const f = {black:"invert(1) hue-rotate(180deg)", bw:"grayscale(1)", old:"sepia(.75) contrast(1.05)"}[set.theme], cv = c.canvas;
    if (f){ c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = "copy"; c.filter = f; c.drawImage(cv, 0, 0); c.restore(); }
    c.save(); const q = +set.quality; c.setTransform(q, 0, 0, q, 0, 0);
    if (set.theme === "copy"){ c.globalCompositeOperation = "multiply"; c.fillStyle = "#fffbe8"; c.fillRect(0, 0, T.W, T.H); c.strokeStyle = "#c4d8ea"; c.lineWidth = 2; for (let y = 40; y < T.H; y += 40){ c.beginPath(); c.moveTo(0, y); c.lineTo(T.W, y); c.stroke(); } c.strokeStyle = "#e9a5a5"; c.beginPath(); c.moveTo(64, 0); c.lineTo(64, T.H); c.stroke(); }
    // लोगो सबसे बाद में, ताकि कागज़ का रंग बदलने से उसके रंग न बदलें
    const logo = Assets.image(set.logo), s = Math.min(T.W, T.H) * .11;
    if (logo){ const kk = s / Math.max(logo.width, logo.height); c.drawImage(logo, T.W - logo.width * kk - 20, 20, logo.width * kk, logo.height * kk); }
    if (set.theme === "old"){ c.strokeStyle = "rgba(60,40,20,.35)"; c.lineWidth = 1.5; const k = Math.floor(t * 12); for (let i = 0; i < 4; i++){ const x = rnd(k + i * 31) * T.W; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 4, T.H); c.stroke(); } }
    c.restore();
  }
  // बोलने वाले की बात पर सुनने वाले का चेहरा
  function reaction(b, trait){
    const i = b.item, m = i.mood, a = b.action, tn = i.tone, s = b.say || "";
    if (tn === "shout" || tn === "angry" || m === "angry" || ["angry", "shout", "roar"].includes(a)) return ["angry", "brave", "strict", "proud"].includes(trait) ? "angry" : "scared";
    if (tn === "cry" || ["cry", "sad"].includes(m) || ["cry", "ache", "fall", "hurt"].includes(a)) return "sad";
    if (["magic", "firebreath", "vanish", "fly"].includes(a) || ["boom", "fireworks"].includes(i.fx)) return "surprise";
    if (tn === "laugh" || m === "laugh" || ["laugh", "dance", "victory", "tease", "sing"].includes(a) || /हा\s*हा|मज़ाक/.test(s)) return "laugh";
    if (m === "love" || a === "hug") return "shy"; if (m === "scared" || tn === "scared" || a === "scared") return "scared";
    if (m === "surprise" || a === "surprise" || /[!！]{2,}/.test(s)) return "surprise"; if (m === "happy" || tn === "soft" || ["namaste", "wave", "clap", "thumbs", "bless", "give", "smile"].includes(a)) return "happy"; return null;
  }
  /* अपनी फ़ोटो या छोटा वीडियो: एक बार सही नाप में काटकर रखते हैं, धीमा ज़ूम चलाते समय होता है */
  const covers = new Map(), masks = new Map();
  // लाइन के भाव के साथ बैकग्राउंड का रंग हल्का बदलना; किरदार पर असर नहीं
  const WASH = {angry:"214,40,30", sad:"50,80,170", cry:"50,80,170", scared:"20,40,60", love:"240,90,150", laugh:"255,205,70", happy:"255,205,70", surprise:"255,240,160"}, hits = [];
  let spare = null; // दिन से रात होते समय दूसरा चित्र यहाँ बनता है
  function photo(c, place, W, H, q, since, cam){
    let img = null; if (place.vid){ const l = Assets.frames(place.bg); if (l && l.length){ const n = Math.floor(since * 10) % (l.length * 2 - 1 || 1); img = l[n < l.length ? n : l.length * 2 - 2 - n]; } } else img = Assets.image(place.bg); if (!img) return false;
    const cover = (cc, w, h) => { const k = Math.max(w / img.width, h / img.height); cc.imageSmoothingQuality = "high"; cc.drawImage(img, (w - img.width * k) / 2, (h - img.height * k) / 2, img.width * k, img.height * k); };
    c.save(); ScenesEngine.shift(c, cam, cam.z, cam.fx, cam.fy); if (place.zoom){ const k = 1 + Math.min(.16, since * .008); c.translate(W / 2, H * .45); c.scale(k, k); c.translate(-W / 2, -H * .45); }
    if (place.vid) cover(c, W, H); else { const key = [place.bg, W, H, q].join("|"); let cv = covers.get(key); if (!cv){ if (covers.size > 5) covers.delete(covers.keys().next().value); cv = ScenesEngine.newCanvas(W * q, H * q); cover(ScenesEngine.ctxOf(cv), cv.width, cv.height); covers.set(key, cv); } c.drawImage(cv, 0, 0, W, H); }
    light(c, place.light, W, H, "", 0); c.restore(); return true;
  }
  // फ़्लैशबैक: किनारे सफ़ेद और रंग फीका। नक्शा एक बार बनता है
  function memory(c, W, H){ const k = W + "x" + H; let m = masks.get(k); if (!m){ m = ScenesEngine.newCanvas(W / 4, H / 4); const cc = ScenesEngine.ctxOf(m), g = cc.createRadialGradient(W / 8, H / 8, Math.min(W, H) / 12, W / 8, H / 8, Math.hypot(W, H) / 7.4); g.addColorStop(0, "rgba(250,232,196,.12)"); g.addColorStop(.6, "rgba(250,236,208,.42)"); g.addColorStop(1, "rgba(255,250,238,.96)"); cc.fillStyle = g; cc.fillRect(0, 0, W / 4, H / 4); masks.set(k, m); } c.drawImage(m, 0, 0, W, H); }
  // कैमरा कंधे के पीछे हो, तो सुनने वाले की पीठ सामने कोने में
  function shoulder(c, look, W, H, sd, t){
    const k = H / 330 * (W > H ? 1 : .62), x = W / 2 + sd * W * .37, y = H * 1.03; c.save(); c.translate(x, y); c.scale(k, k); c.rotate(-sd * .04 + S(t * 1.2) * .008); c.lineWidth = 6.5; c.lineCap = c.lineJoin = "round"; c.strokeStyle = look.ink;
    c.fillStyle = look.outfit === "none" ? "#dfe3ec" : look.color; c.beginPath(); c.moveTo(-44, 20); c.quadraticCurveTo(-42, -34, -12, -42); c.lineTo(12, -42); c.quadraticCurveTo(42, -34, 44, 20); c.fill(); c.stroke();
    const hair = look.beast !== "none" ? (Creatures.SPEC[look.beast].c || "#888888") : look.hat !== "none" ? look.color : look.hair !== "none" ? look.hairColor : look.skin; c.fillStyle = look.skin; c.beginPath(); c.arc(0, -78, 33, 0, 7); c.fill(); c.stroke(); c.fillStyle = hair; c.beginPath(); c.arc(0, -80, 31, Math.PI * .92, Math.PI * 2.08); c.quadraticCurveTo(0, -52, -30, -72); c.fill(); if (look.hair === "long" || look.hair === "braids"){ c.beginPath(); c.roundRect(-31, -84, 62, 74, 18); c.fill(); }
    c.restore();
  }
  function frame(c, T, t, set){
    const {W, H} = T, font = FONTS[set.font], g = H * (H > W ? .7 : .74), Q = +set.quality;
    if (T.intro && t < T.intro) return card(c, W, H, set.title, set.subtitle, ease(t / .4) * ease((T.intro - t) / .3), font);
    if (T.beats.length && set.outro && t > T.total - 2.6) return card(c, W, H, set.outro, "", ease((t - T.total + 2.6) / .4), font);
    const last = T.beats[T.beats.length - 1], b = T.beats.find(q => t < q.t0 + q.dur) || last, color3 = set.bgstyle !== "line", opt = {q:Q, life:set.life, depth:set.depth, blur:set.blur, front:set.front, art:set.art};
    const home = {z:1, fx:W / 2, fy:H / 2, cx:W / 2, cy:H / 2, tilt:0};
    if (!b) return color3 ? void ScenesEngine.draw(c, {scene:"plain"}, W, H, g, t, home, opt) : backdrop(c, {scene:"plain"}, W, H, g, t);
    if (b.card) return card(c, W, H, b.card, "", ease((t - b.t0) / .4) * ease((b.t0 + b.dur - t) / .35), font, true);
    const q = Math.max(0, Math.min(t - b.t0, b.dur)), sq = q - Story.LEAD, MOVES = Story.MOVES, it = b.item, slow = b.slow;
    // पानी: इस सीन में है या नहीं, और कौन कितना उसमें (0 = किनारे पर, 1 = पानी में)
    const land = !b.place.split && !b.place.bg && b.place.ride && b.sail?.land ? b.place.ride : "", track0 = land && b.place.scene === "station", vs0 = land ? Rides.fit(land, b.size, W) * (track0 ? .74 : 1) : 1, gr = track0 ? g - H * .078 : g - 5, /* स्टेशन पर ट्रेन पटरी पर, प्लेटफ़ॉर्म के पीछे */ lake = b.place.split ? null : land ? {y:g, s:1, land} : SceneEngine.water(b.place, W, H, g, set.art), SHIFT = .8;
    const sea = (n, k, at) => { if (!lake || n.place !== b.place) return {u:0, kind:""}; const a = n.sea0[k] || "", e = n.sea1[k] || ""; if (a && a === e) return {u:1, kind:a}; if (!a && !e) return {u:0, kind:""}; const s = (n.segs[k] || []).find(s => e ? s.a === e || s.a === "board" : MOVES[s.a] || s.a === "climb"), v = ease((at - (s ? s.t + (s.a === "board" ? Math.max(0, s.len - SHIFT) : 0) : 0)) / SHIFT); return a && e ? {u:1, kind:v < .5 ? a : e} : e ? {u:v, kind:e} : {u:1 - v, kind:a}; };
    const wade = (n, k, at, y, s) => { const {u, kind} = sea(n, k, at); if (land && u && kind === "ride"){ const p = rideSeat(n, k), up = p.up + Rides.lift(land, n.sail.path(at), vs0, g); return {u, kind, y:y + (gr - up - y) * u, s:s * (1 + (p.s / n.size - 1) * u)}; } return {u, kind, y:u ? y + (lake.y - y) * u : y, s:u ? s * (1 + (lake.s - 1) * u) : s}; };
    // सवारी में किसकी कौन सी सीट, और बैठने का ढंग
    const beastOf = (n, k) => { const l = lookOf(n, k).beast; return l && l !== "none" ? l : ""; }, ridePose = (n, k, at = 0) => { const K = Rides.KIND[land], i = n.sail.crew.indexOf(k); if (K.stand) return stand(t, i * 2, "", "none"); if (K.pose && !i) return action(K.pose, K.pose === "cycle" ? (n.sail.path?.(at) || 0) / 62 : 0); const P = seat(t); return K.beast ? [.7, .8, .8, .75, .55, -.7, .6, -.75, 0, 0, 0, 0, 0] : P; }, rideSeat = (n, k) => Rides.seat(land, Math.max(0, n.sail.crew.indexOf(k)), vs0, ridePose(n, k), beastOf(n, k), !!(lookOf(n, k).puppet || RealCast.person(lookOf(n, k))));
    // नाव में सबकी अपनी सीट; पेड़ पर चढ़ा हुआ कितना ऊपर है
    const IN = {row:1, ride:1}, wideOf = k => T.cast[T.names.indexOf(k)]?.beast !== "none" ? 140 : 74, crewWide = l => l.reduce((s, k) => s + wideOf(k), 0), seatOf = (n, k, at) => { const l = n.sail?.crew; if (!lake || !l || !l.includes(k) || !land && l.length < 2) return 0; const w = sea(n, k, at); if (land) return w.kind === "ride" ? rideSeat(n, k).x * w.u : 0; return IN[w.kind] ? (crewWide(l.slice(0, l.indexOf(k))) + wideOf(k) / 2 - crewWide(l) / 2) * n.size * lake.s * w.u : 0; }, afloat = (n, k, at) => { if (!lake || land || !n.sail?.path) return 0; const w = sea(n, k, at); return IN[w.kind] ? n.sail.path(at) * w.u : 0; }, XA = (n, k, at) => Story.xAt(n, k, at) + seatOf(n, k, at) + afloat(n, k, at) + perch(n, k, at);
    const HULL_OF = n => Math.max(1.15, Math.min(2.3, (crewWide(n.sail?.crew || []) + 150) / 284)), treeOf = n => (n.place.props || []).find(p => p.climb), TREE = g * 1.3, upOf = (n, k, at) => { const a = n.up0?.[k], e = n.up1?.[k], U = TREE * .31 * (treeOf(n)?.tiny ? .62 : 1); if (!a && !e) return 0; const s = (n.segs[k] || []).find(s => e && !a ? s.a === "climb" : MOVES[s.a]); if (a && e) return U; return !s ? (e ? U : 0) : e ? U * ease((at - s.t) / s.len) : U * (1 - ease((at - s.t) / .8)); }, perch = (n, k, at) => { const v = n.up1?.[k] || n.up0?.[k]; if (typeof v !== "number") return 0; return v / 100 * W * Math.max(0, Math.min(1, (upOf(n, k, at) / (TREE * .31) - .88) / .12)); };
    const X = k => XA(b, k, q), on = k => k in b.from && X(k) > -100 && X(k) < W + 100, dep = (n, k) => n.dep[k] || 0, gy = d => g + (d < 0 ? d * .03 : d * .05) * H, zs = d => 1 + d * .16;
    const lookOf = (n, k) => { const i = T.names.indexOf(k), w = n.place.wear?.[k], a = n.place.age?.[k], f = n.morph && n.morph.k === k && (n !== b || q >= n.morph.t) ? n.morph.to : n.form[k], ms = n.place.state?.[k] || n.mess[k], h = n.place.hold?.[k]; if (!w && !a && !f && !ms && !h) return T.cast[i]; const m = T.dressed ||= {}, id = [k, w, a, f, ms, h].join("|"); if (m[id]) return m[id]; let l = f ? {...(CharacterEngine.get(f) || CharacterEngine.guess(f)), color:T.cast[i].color} : CharacterEngine.dressed(T.cast[i], w, a); if (ms) l = {...l, state:ms}; if (h && !f && (!l.held || l.held === "none")) l = {...l, held:h}; return m[id] = l; };
    const other = (n, k, at) => k === n.who && n.mate && n.mate in n.from && XA(n, n.mate, at) > 0 && XA(n, n.mate, at) < W ? n.mate : Object.keys(n.from).filter(o => o !== k && XA(n, o, at) > -100 && XA(n, o, at) < W + 100).sort((m, o) => Math.abs(XA(n, m, at) - XA(n, k, at)) - Math.abs(XA(n, o, at) - XA(n, k, at)))[0];

    /* कैमरा: z = कितना पास, (fx, fy) = किस पर। पिछली लाइन की जगह से नई जगह तक अपने आप सरकता है। */
    const pivot = (n, at) => { const l = Object.keys(n.from).map(k => XA(n, k, at)).filter(x => x > -100 && x < W + 100); return l.length ? (Math.min(...l) + Math.max(...l)) / 2 : W / 2; };
    const aim = (n, at) => {
      if (n.card || n.track) return {z:1, fx:W / 2, fy:H / 2};
      const spun = CameraEngine.SPIN[n.item.cam], own = spun < 90 ? "" : n.item.cam, mid = {z:1, fx:W / 2, fy:H / 2}, who = n.who, x = who ? XA(n, who, at) : W / 2, a = n.action, mate = who && other(n, who, at);
      let z = 1, two = own === "two", over = own === "over";
      if (own) z = {in:1.55, face:2.15, out:1 + .5 * at / n.dur, pan:1.3, half:1.12, orbit:1.12, tilt:1.25, shake:1.06, follow:1.5}[own] || 1;
      else if (!who || set.autocam === "none") z = 1;
      else if (set.autocam === "soft") z = 1.2; else if (set.autocam === "close") z = 1.75;
      else { // अपने आप: बोलने वाले पर पास, बीच बीच में दोनों साथ, कंधे के ऊपर से, या पूरा सीन; बड़े एक्शन पर थोड़ा दूर
        const k = T.beats.indexOf(n), big = MOVES[a] || a === "shake" || BIG[a] || n.item.also || n.item.then || n.give || n.mount[who]; let run = 0; for (let p = k; p >= 0 && !T.beats[p].first; p--) if (T.beats[p].who) run++;
        if (n.first || run % 5 === 0) z = 1; else if (big) z = MOVES[a] ? 1.2 : 1.25; else if (mate && run % 5 === 2) two = true; else if (mate && !spun && run % 5 === 4 && n.talk > 1.2) over = true; else z = 1.7;
      }
      if (!own && Object.keys(n.from).some(k => n.up0?.[k] || n.up1?.[k])){ two = over = false; z = Math.min(z, who && (n.up0[who] || n.up1[who]) ? 1.2 : 1); } // कोई पेड़ पर हो तो इतना पास नहीं जाते कि वो कट जाए
      const sailing = !own && who && lake && n.sail?.path && IN[sea(n, who, at).kind]; if (sailing){ two = over = false; z = Math.min(z, land ? (Rides.KIND[land].long > 1000 ? 1 : n.item.pace === "fast" ? 1.04 : 1.16) : n.item.pace === "fast" ? 1.12 : 1.28); } // चलती नाव: इतनी दूर से कि किनारा पीछे जाता दिखे
      if (spun > 90) return {z, fx:pivot(n, at), fy:H * .53};
      if (own === "pan") return {z, fx:W * (.38 + .24 * at / n.dur), fy:H / 2};
      if (two && mate){ const m = XA(n, mate, at); return {z:Math.max(1, Math.min(1.55, W / (Math.abs(m - x) + 380 * n.size))), fx:(x + m) / 2, fy:g - 150 * n.size}; }
      if (over && mate && !sea(n, who, at).u && !sea(n, mate, at).u && !n.up1[who] && !n.up1[mate] && !n.up0[who] && !n.up0[mate]){ const sd = Math.sign(XA(n, mate, at) - x) || 1; return {z:1.8, fx:x + sd * W * .09, fy:g - 185 * n.size, over:mate, sd}; }
      if (z <= 1 || !who || x < -100 || x > W + 100) return own && z > 1 ? {...mid, z} : mid;
      const w = wade(n, who, at, g, 1), top = g - w.y + upOf(n, who, at) + CharacterEngine.sizeOf(lookOf(n, who)) * n.size * zs(dep(n, who)) * w.s * (w.kind === "swim" ? 90 : 236) + (n.mount[who] ? 110 * n.size : 0), dir = own === "follow" ? Math.sign(n.to[who] - n.from[who]) : 0; return {z, fx:sailing ? land ? W / 2 : W / 2 + (x - W / 2) * .62 : x + dir * W * .06, fy:own === "face" ? g - top : g - top + (top - (g - w.y) - upOf(n, who, at)) * .28};
    };
    const now = aim(b, q), before = !b.first && T.beats[T.beats.indexOf(b) - 1], was = before ? aim(before, before.dur) : now, k0 = now.over || was.over ? 1 : ease(q / .6), io = ease(q / .45) * ease((b.dur - q) / .3); // कंधे वाला शॉट सीधे कट से आता है
    const z = was.z + (now.z - was.z) * k0; let fx = was.fx + (now.fx - was.fx) * k0, fy = was.fy + (now.fy - was.fy) * k0;
    const tilt = it.cam === "tilt" ? .07 * io : 0, shake = it.cam === "shake" ? io : it.fx === "quake" ? io * 1.6 : it.fx === "boom" ? Math.max(0, 1 - q * 1.6) : 0, dx = S(t * 61) * 9 * shake, dy = S(t * 47) * 7 * shake;
    fx = Math.max(W / 2 / z, Math.min(W - W / 2 / z, fx)); fy = Math.max(H / 2 / z, Math.min(H - H / 2 / z, fy));
    let head = null, side = 1; hits.length = 0;
    const scroll = b.track ? b.scr0 + b.segs[b.who][0].tread * Math.min(q, b.segs[b.who][0].len) / slow : b.scr0 + (land && b.sail.path ? b.sail.path(q) : 0);
    // कोई अंदर आए, बाहर जाए या दरवाज़ा खटखटाए तो दरवाज़ा खुलता है
    let door = 0; for (const k in b.segs) for (const g1 of b.segs[k]) if (["enter", "exit", "knock"].includes(g1.a)){ const u = q - g1.t - (g1.a === "knock" ? 1.1 : 0); door = Math.max(door, ease(u / .4) * ease((g1.len + .7 - u) / .5)); }

    // घूमता कैमरा: पास हो तो बोलने वाले के चारों ओर, दूर हो तो सबके बीच में
    const spin = CameraEngine.SPIN[it.cam] && !b.track && !b.scr0 && !b.place.bg && !b.place.split && (color3 || !OLD.has(b.place.scene)) ? CameraEngine.angle(it.cam, q / b.dur, b.who && b.mate && b.mate in b.from ? (X(b.who) >= X(b.mate) ? 1 : -1) : b.index % 2 ? -1 : 1, Object.keys(b.from).length > 1) : 0, gentle = !!spin && CameraEngine.SPIN[it.cam] < 90, axis = spin ? (now.z > 1.3 && b.who ? X(b.who) : pivot(b, q)) : 0, spot = (x, d) => CameraEngine.spot(x, d * 60, spin, axis, W);
    // पूरी दुनिया एक कैमरे से; only = सिर्फ़ यही किरदार (स्प्लिट स्क्रीन में)
    const world = (place, cam, only) => {
      RealCast.style.real = SceneEngine.wants(place, set.art); RealCast.style.inside = ScenesEngine.IN.has(place.scene);
      const since = t - b.s0, own = place.bg && photo(c, place, W, H, Q, since, cam), fits = p => { const o = Objects.get(p.k); return !(lake && o?.base === "stream") && !(RealCast.style.real && !set.toons && !p.toon && !RealCast.real(p.k)); }, floats = p => !!lake && Objects.sails(Objects.get(p.k)), props = (place.props || []).filter(fits), still = p => { const o = Objects.get(p.k); return !set.loose && !own && !floats(p) && !p.goal && !p.since && (p.d || 0) <= -3 && !o?.air && (Objects.fixed(o) || !o?.live && !(p.go && p.go !== "none") && !p.go); }, env = {...opt, run:b.place.cabin && b.sail?.path ? b.sail.path(q) : 0, plant:props.filter(still), size:b.size, door, scroll:only ? 0 : scroll, spin, gentle}; let back = !own && (color3 || !OLD.has(place.scene)) ? ScenesEngine.draw(c, place, W, H, g, t, cam, env) : null;
      if (back && place.till && !only){ const u = ease(((t - b.s0) / Math.max(1, b.s1 - b.s0) - .15) / .7); if (u > 0){ if (!spare || spare.width !== Math.round(W * Q) || spare.height !== Math.round(H * Q)) spare = ScenesEngine.newCanvas(W * Q, H * Q); const sc = ScenesEngine.ctxOf(spare); sc.setTransform(Q, 0, 0, Q, 0, 0); const b2 = ScenesEngine.draw(sc, {...place, light:place.till, till:""}, W, H, g, t, cam, env); c.save(); c.globalAlpha = u; c.drawImage(spare, 0, 0, W, H); c.restore(); if (u > .5) back = b2; } }
      if (set.wash && !place.memory && b.who){ const m = it.mood || (it.tone && Story.TONE[it.tone].mood) || MOOD[b.action], col = WASH[m]; if (col){ c.save(); c.fillStyle = `rgba(${col},${(SceneEngine.wants(place, set.art) ? .04 : .13) * io})`; c.fillRect(0, 0, W, H); c.restore(); } }
      c.save(); ScenesEngine.shift(c, cam, cam.z, cam.fx, cam.fy);
      if (!own && !back){ backdrop(c, place, W, H, g, t); light(c, place.light, W, H, place.scene, t); }
      const tone = back ? back.tone : ScenesEngine.same, dim = back ? back.dim : ["night", "dark"].includes(place.light);
      if (place.crowd && track0) ; else if (place.crowd && land && scroll){ const m = scroll % W; for (const o of [-m, W - m]){ c.save(); c.translate(o, 0); SceneEngine.wants(place, set.art) && RealCast.crowd(c, place.crowd, W, g, t, Q, dim) || ScenesEngine.crowd(c, place.crowd, W, g, t, Q, tone); c.restore(); } } else if (place.crowd){ const f = cc => SceneEngine.wants(place, set.art) && RealCast.crowd(cc, place.crowd, W, g, t, Q, dim) || ScenesEngine.crowd(cc, place.crowd, W, g, t, Q, tone); if (gentle){ c.save(); ScenesEngine.nudge(c, W, H, spin); f(c); c.restore(); } else spin ? ScenesEngine.around(c, W, H, CameraEngine.sweep(spin, W), f) : f(c); }
      const sun = set.shadow === false ? null : back ? back.sun : dim ? null : [.2, .2, .12], wet = back && back.wet;
      const cast = T.names.filter(k => on(k) && (!only || only.includes(k))), list = [...cast.map(k => [dep(b, k), 1, k]), ...props.filter(p => !(back && still(p)) && !floats(p)).map(p => [p.d / 10 - .01, 0, p])].map(m => !m[1] && m[2].d < -3 ? [m[0] - 5, m[1], m[2], m[0]] : spin ? [m[0] + (spot(m[1] ? X(m[2]) : m[2].x / 100 * W, m[0]).z - m[0] * 60) / 260, m[1], m[2], m[0]] : [...m, m[0]]).sort((m, n) => m[0] - n[0] || m[1] - n[1]);
      { // बोलने वाला किसी के पीछे न छिपे: कोई उसके ठीक आगे आ रहा हो तो बोलने वाला ऊपर
        const px = m => spin ? spot(X(m[2]), m[3]).x : X(m[2]), at = list.findIndex(m => m[1] && m[2] === b.who); if (at >= 0){ const x = px(list[at]); let to = at; for (let n = at + 1; n < list.length; n++) if (list[n][1] && Math.abs(px(list[n]) - x) < 60 * b.size) to = n; if (to > at) list.splice(to, 0, ...list.splice(at, 1)); } }
      const thing = (k, d) => { if (k.climb){ const large = RealCast.style.real && !k.tiny; const v = gentle ? ScenesEngine.nudged(k.x / 100 * W, gy(d), W, H, spin) : spin ? {...spot(k.x / 100 * W, d), y:gy(d)} : {x:k.x / 100 * W - (scroll || 0), y:gy(d), s:1}; if (large){ // असली, बड़ा पेड़: बैठने वाली डाली ठीक उसी ऊँचाई पर जहाँ पात्र बैठता है
          const z = TREE * .31 / (2.03 * 139) * v.s * (k.shade ? 1.3 : 1); c.save(); c.translate(v.x, v.y); if (sun){ c.fillStyle = `rgba(20,25,45,${sun[2] * .8})`; c.beginPath(); c.ellipse(-30 * z, 6 * z, 330 * z, 34 * z, 0, 0, 7); c.fill(); } c.scale((k.flip ?? k.x > 50) ? -z : z, z); RealCast.thing(c, "climbtree", null, 0, t, dim); c.restore(); return; }
        ScenesEngine.prop(c, k.k, v.x, v.y, TREE * (k.tiny ? .62 : 1) / Objects.get(k.k).h * v.s, 0, tone, dim, sun); return; } let t1 = t - b.s0; if (k.since){ const f = T.beats.find(n => n.place === b.place && n.index >= b.sceneAt + k.since); if (!f || t < f.t0) return; t1 = t - f.t0; } const z = ScenesEngine.grown(k, b.size * zs(d) * 1.05, g) * (k.big || 1), a = Objects.place(k, k.x / 100 * W, t1, W, b.size * zs(d)), o = Objects.get(k.k), stay = gentle && !o?.air && !(k.go && k.go !== "none") && ScenesEngine.nudged(a.x, gy(d), W, H, spin), v = stay ? {x:stay.x, dy:stay.y - gy(d), s:stay.s} : spin ? spot(a.x, d) : {x:a.x - (scroll || 0), dy:0, s:1}; ScenesEngine.prop(c, k.k, v.x, gy(d) + v.dy + a.y * v.s, z * v.s, t, tone, dim, sun, {dir:a.dir, roll:a.roll, on:k.on, tint:k.tint}); };
      const HULL = HULL_OF(b), inSea = m => m[1] && sea(b, m[2], q).u > .5;
      if (lake && !own){ // पहले पानी वाले: नाव, नाव में बैठे और तैरने वाले; फिर उनके आगे सरकंडे और किनारा
        const boat = (id, x, s, more = {}, speed = 0) => { const v = gentle ? ScenesEngine.nudged(x, lake.y, W, H, spin) : spin ? {...spot(x, -1), y:lake.y} : {x:x - (scroll || 0), y:lake.y, s:1}, z = s * v.s, o = Objects.get(id), y = v.y + S(t * 1.5 + (b.sail && id === "boat" ? 0 : x)) * 2.5 * z; c.save(); c.beginPath(); c.rect(-W, -H, W * 3, H + v.y + 3 * z); c.clip(); c.translate(v.x, y + 13 * z); c.rotate(S(t * 1.1 + (speed ? 0 : x)) * .018 - speed * .00016 + S(t * 5) * Math.abs(speed) * .00004); ScenesEngine.prop(c, id, 0, 0, z, t, tone, dim, null, more); c.restore(); if (Math.abs(speed) > 12) ScenesEngine.wake(c, v.x, v.y, o.w * .8 * z, t, speed, dim); ScenesEngine.ripple(c, v.x, v.y, o.w * .8 * z, t + (speed ? 0 : x), dim); };
        for (const k of props.filter(floats)){ let t1 = t - b.s0; if (k.since){ const f = T.beats.find(n => n.place === b.place && n.index >= b.sceneAt + k.since); if (!f || t < f.t0) continue; t1 = t - f.t0; } const s = b.size * lake.s * (k.big || 1), a = Objects.place(k, k.x / 100 * W, t1, W, b.size * lake.s); boat(k.k, a.x, s * 1.15, {dir:a.dir, tint:k.tint}); }
        for (const m of list) if (inSea(m) && !IN[sea(b, m[2], q).kind]) person(m[2], m[3], cast, dim, null, false, cam);
        if (land){ // ज़मीन की सवारी
          const run = b.sail.path?.(q) || 0, speed = b.sail.speed?.(q) || 0, y = gr - Rides.lift(land, run, vs0, g) + Rides.bob(land, t, speed, vs0), riders = list.filter(m => inSea(m) && sea(b, m[2], q).kind === "ride").sort((m, n) => b.sail.crew.indexOf(n[2]) - b.sail.crew.indexOf(m[2])), glass = !!Rides.KIND[land].glass;
          c.save(); if (track0){ c.beginPath(); c.rect(-W, -H, W * 3, H + g - H * .09); c.clip(); }
          Rides.draw(c, land, {x:b.sail.to, y, vs:vs0, run, speed, t, dim, people:cc => { const was = c; c = cc; for (const m of riders) person(m[2], m[3], cast, dim, null, false, cam); c = was; }}); c.restore();
          if (glass && set.names) for (const m of riders){ const k = m[2], i = b.sail.crew.indexOf(k), top = y - Rides.high(land, vs0) - 10 - (riders.length > 3 ? i % 2 * 24 : 0); if (riders.length > 2 && k !== b.who) continue; c.save(); c.font = `700 22px ${font}`; c.textAlign = "center"; c.lineJoin = "round"; c.lineWidth = 6; c.strokeStyle = "rgba(255,255,255,.92)"; c.fillStyle = CharacterEngine.textColor(lookOf(b, k).color); c.strokeText(k, X(k), top); c.fillText(k, X(k), top); c.restore(); } }
        else if (b.sail){ // कहानी की नाव: पहले बैठे हुए लोग, फिर उनके आगे नाव की दीवार, इसलिए वो सच में अंदर बैठे दिखते हैं
          for (const m of list) if (inSea(m) && IN[sea(b, m[2], q).kind]) person(m[2], m[3], cast, dim, null, false, cam);
          const {from, to, seg} = b.sail, bx = seg ? seg.tread ? from : from + (to - from) * Story.glide(q - seg.t, seg.len) : from; boat("boat", bx + (b.track ? scroll || 0 : 0) + (b.sail.path?.(q) || 0), b.size * lake.s * HULL, {dir:to < from ? -1 : 1}, b.track ? 0 : b.sail.speed?.(q) || 0); }
        if (back && back.over){ c.restore(); ScenesEngine.over(c, back, W, H, cam, env); c.save(); ScenesEngine.shift(c, cam, cam.z, cam.fx, cam.fy); }
      }
      for (const m of list){ const [, kind, k, d] = m; if (kind){ if ((k !== now.over || only) && !(lake && !own && inSea(m))) person(k, d, cast, dim, sun, wet, cam); } else thing(k, d); }
      if (team.length > 1 && !only){ const n = pass(t), a = team[n.at], e = team[n.to], u = n.u, P = k => { const d = dep(b, k), v = spin ? spot(X(k), d) : {x:X(k), dy:0, s:1}; return [v.x, gy(d) + v.dy, b.size * zs(d) * v.s]; }, [x0, y0, z0] = P(a), [x1, y1, z1] = P(e), sd = Math.sign(x1 - x0) || 1, xa = x0 + sd * 44 * z0, xb = x1 - sd * 44 * z1, z = z0 + (z1 - z0) * u; c.save(); c.translate(xa + (xb - xa) * u, y0 + (y1 - y0) * u - S(u * Math.PI) * 46 * z); c.scale(z, z); const p = ScenesEngine.pen(c, tone, "#3a404c"); Objects.soccer(p, 0, -20, 20, t * 7 * sd); c.restore(); }
      if (b.give && (!only || only.includes(b.give.from))){ const u = (q - b.give.t) / .5; if (u > 0 && u < 1){ const x0 = X(b.give.from), x1 = X(b.give.to), sd = Math.sign(x1 - x0) || 1, v = ease(u); c.save(); c.translate(x0 + sd * 62 * b.size + (x1 - x0 - sd * 124 * b.size) * v, g - 118 * b.size - S(v * Math.PI) * 40); c.scale(b.size, b.size); c.strokeStyle = INK; CharacterEngine.prop(c, b.give.kind, 0, 0, "#d9574a", t); c.restore(); } }
      if (!(back && back.room) && !(place.scene === "cave" && !own)) weather(c, place.weather, W, H, t);
      return back;
    };
    // कई लोग फुटबॉल खेलें तो एक ही गेंद एक से दूसरे के पास जाती है
    const team = [b.who && b.action === "football" ? b.who : "", ...(it.also || []).filter(o => o.action === "football").map(o => o.who)].filter(k => k && on(k)).sort((m, n) => X(m) - X(n)), KICK = 1.1;
    const pass = at => { const n = team.length, c2 = 2 * n - 2, w = i => { i = ((i % c2) + c2) % c2; return i < n ? i : c2 - i; }, s = Math.floor(at / KICK); return {at:w(s), to:w(s + 1), u:at / KICK - s, w, s}; };
    const kicked = k => { const p = pass(t), i = team.indexOf(k); for (let j = 0; j < team.length * 2; j++) if (p.w(p.s - j) === i) return Math.min(KICK * .98, (p.u + j) * KICK); return KICK * .98; };
    const person = (k, d, cast, dim, sun, wet, cam) => {
      const i = T.names.indexOf(k), x = X(k) - (land ? (scroll - b.scr0 - (b.sail.anchor?.[k] || 0)) * (1 - sea(b, k, q).u) : b.track && scroll && k !== b.who && !b.segs[k]?.[0].tread ? scroll : 0), me = b.who === k, float = wade(b, k, q, gy(d), 1), aboard = float.u > .5 ? IN[float.kind] ? land ? "ride" : "row" : float.kind : "", up = upOf(b, k, q), size = b.size * zs(d) * float.s, y = float.y, got = b.give && q > b.give.t ? (b.give.to === k ? (q > b.give.t + .5 ? b.give.kind : "") : b.give.from === k && b.give.kind !== "gift" ? "none" : "") : ""; const N1 = aboard && gentle ? ScenesEngine.nudged(x, y, W, H, spin) : null, NG = gentle && !aboard ? ScenesEngine.nudged(x, y, W, H, spin) : N1, V = NG ? {x:NG.x, dy:NG.y - y, s:NG.s, turn:0} : spin ? spot(x, d) : null, vx = V ? V.x : x, vs = V ? size * V.s : size, vy = V ? y + V.dy : y; let look = lookOf(b, k); const hand = got || b.held[k]; if (hand && look.beast === "none") look = {...look, held:hand};
      const seg = Story.segAt(b, k, q), a = seg ? seg.a : "", qs = seg ? q - seg.t : 0, mount = b.mount[k], more = seg && b.segs[k][b.segs[k].indexOf(seg) + 1];
      const speaking = me && sq >= 0 && sq < b.talk, moving = seg && MOVES[a] && qs < seg.len && (seg.tread || seg.from !== seg.to), far = seg ? seg.tread ? seg.tread * qs / slow : Math.abs(x - seg.from) : 0;
      const high = !!(b.up0[k] && b.up1[k] || up && !moving && a !== "climb"), scaling = up && a === "climb" && qs < seg.len, goal = it.goals?.[k]; const others = cast.filter(n => n !== k).sort((m, n) => Math.abs(X(m) - x) - Math.abs(X(n) - x)), target = !me && b.who && cast.includes(b.who) ? b.who : me && b.mate && cast.includes(b.mate) ? b.mate : others[0], eye = target;
      let dir = target ? (X(target) >= x ? 1 : -1) : (x > W / 2 ? -1 : 1); if (goal?.face != null && !moving && a === goal.act) dir = goal.face >= x / W * 100 ? 1 : -1; if (moving) dir = seg.tread && a !== "ride" || seg.to > seg.from ? 1 : -1; if (a === "ride" && target) dir = X(target) >= x ? 1 : -1;
      const tall = n => CharacterEngine.sizeOf(lookOf(b, n)), gaze = eye ? [Math.sign((X(eye) - x) * dir) || 1, Math.max(-1, Math.min(1, (tall(k) - tall(eye)) * 2.2))] : null;
      const sitAt = b.sit1[k] && !b.sit0[k] ? (b.segs[k] || []).find(s => s.a === "sit")?.t || 0 : 0, sw = b.sit0[k] === b.sit1[k] ? +b.sit1[k] : (b.sit1[k] ? ease((q - sitAt) / .45) : 1 - ease(q / .45));
      let P = mix(stand(t, i * 2, look.trait, look.held), seat(t), mount || high ? 1 : sw); if (aboard) P = aboard === "ride" ? ridePose(b, k, q).slice() : aboard === "swim" ? action("swim", t * .7) : (r => { const s = P.slice(); for (const j of [4, 5, 6, 7]) s[j] = r[j]; s[9] = r[9]; return s; })(action("row", 0));
      const edge = (at, len, r) => ease(at / r) * ease((len - at) / r), legs = v => { if (sw > .5 || mount || aboard || high) for (const j of aboard ? [4, 5, 6, 7, 9] : [4, 5, 6, 7]) v[j] = P[j]; return v; };
      let open = 0, lips = null, turn = 0, off = 0, prop = null, ride = null, mood = (me ? it.mood || (it.tone && Story.TONE[it.tone].mood) || MOOD[a] : MOOD[a]) || (!me && b.who && set.react && sq > .35 && !(b.item.also || []).some(o => o.who === k) ? reaction(b, look.trait) : null) || (CharacterEngine.TRAIT[look.trait] || {}).mood || null;
      if (speaking){
        const clip = b.clip; if (clip) lips = AudioEngine.mouth(clip, b.say, sq);
        open = clip ? AudioEngine.level(clip, sq) : Math.abs(S(t * 10.5) * S(t * 6.7 + 1)) + .1;
        const v = talk(t, clip ? AudioEngine.power(clip, sq) : .6); for (const j of [4, 5, 6, 7]) v[j] = P[j]; if (aboard) v[9] = P[9]; if (aboard !== "swim") P = mix(P, v, edge(sq, b.talk, .25));
      } else if (!me && b.who && set.react){ P = P.slice(); P[10] += Math.max(0, S(t * 2.2 + i)) * .09; }
      const span = seg ? (more ? more.t - seg.t : a === "jump" ? 2 * slow : b.dur - seg.t - .1) : 0;
      if (a){
        const gait = {run:1, sneak:1, cycle:1, drive:1, crawl:1, limp:1, swim:1, bike:1, row:1, skate:1}[a], after = a === "hug" ? seg.len : 0;
        if (moving && !mount && !(aboard && a !== "row")){ P = mix(P, gait ? action(a, qs / slow) : walk(far * .0357 * 1.25 / size), edge(qs, seg.len, .15)); if (a === "sneak"){ const w = walk(qs / slow * 5); for (const j of [4, 6]) P[j] = w[j] * .8; P[5] = w[5] - .35; P[7] = w[7] - .35; } }
        const qa = a === "football" && team.length > 1 ? Math.max(.4, qs) : qs - after, ap = (!gait || !moving) && !(mount && MOVES[a]) && qa >= 0 && qs < span ? action(a, a === "football" && team.length > 1 ? kicked(k) : qa / slow) : null;
        if (ap && !(aboard === "swim" && a !== "swim")) P = mix(P, a === aboard ? ap : legs(ap), Math.min(spring(qa / .34 / slow), ease((span - after - qa) / .26)));
        if (a === "laugh" && !speaking && !b.clip) open = .5; if (a === "spin") turn = qs / slow * 7; if (a === "transform" && qs < 1.8 * slow) turn = qs / slow * 11; if (a === "no" || a === "search") off = S(qs / slow * (a === "no" ? 9 : 2.4)) * 7;
        if (qs < span){ prop = a === "give" && b.give && b.give.from === k ? (q < b.give.t ? b.give.kind : null) : PROP[a] || null; ride = mount || a === "football" && team.length > 1 ? null : RIDE[a] || null; }
      }
      if (scaling || high) P[12] = 0; if (up || goal) ride = null; if (aboard) ride = null; else if (lake && (a === "row" || a === "swim")) ride = null; // पानी वाले सीन में नाव असली नदी पर, नीला डिब्बा नहीं
      if (a === "vanish"){ c.save(); c.globalAlpha = Math.max(0, 1 - ease((q - Math.max(.5, b.talk)) / .7)); }
      if (dim) ScenesEngine.halo(c, vx, vy - 118 * vs, 215 * vs, .5, "255,248,228"); // रात में किरदार के पीछे हल्की रोशनी, ताकि काली लाइनें साफ़ दिखें
      let lift = 0; if (mount){ const sp = Creatures.SPEC[mount], step = moving ? S(far * .06) * 4 : 0; lift = (sp.H ? sp.H + sp.D * .55 : Creatures.tall(mount) * .5) * vs + step; Creatures.draw(c, {x:vx, ground:vy, z:vs, dir, look:{...CharacterEngine.BASE, beast:mount}, face:{open:0, t, q:qs, act:moving ? "walk" : "", turn:V ? V.turn : 0, moving, dist:moving ? far / size : 0, blink:(t + i) % 3.9 < .12}}); }
      const beast = look.beast !== "none", dip = aboard === "ride" ? Rides.bob(land, t, b.sail.speed?.(q) || 0, vs0) : aboard ? (aboard === "row" ? 8 - (HULL_OF(b) - 1.15) * 62 - (beast ? 34 : 0) : 34) * vs : -up + (high && !beast && RealCast.style.real && !treeOf(b)?.tiny ? 58 * vs : 0); if (scaling && beast){ c.save(); c.translate(vx + dir * 40 * vs, vy - up); c.rotate(-dir * 1.2); c.translate(-vx, up - vy); } if (aboard && !land){ c.save(); c.beginPath(); c.rect(-W, -H * 2, W * 3, H * 2 + vy + 3 * vs); c.clip(); }
      const at = CharacterEngine.draw(c, {x:vx, ground:vy - lift + dip + (aboard && !land ? S(t * 1.5 + i) * 2.5 * vs : 0), z:vs * (mount ? .82 : 1), dir, pose:P, look, name:set.names && !(aboard === "ride" && Rides.KIND[land].glass) ? k : "", font, face:{mood, open, lips, act:beast && (aboard === "row" || aboard === "ride" || high) ? "sit" : seg && qs < span ? a === "goto" || a === "board" ? "walk" : a : "", q:beast && (aboard === "row" || aboard === "ride" || high) ? 9 : qs / slow, moving:moving && !(aboard && beast), dist:far / size, sun:mount ? null : sun, mirror:wet, blink:(t + i * 1.3) % 3.4 < .12, stool:ride || mount || aboard ? 0 : high ? 1 : sw, noseat:high || (b.place.props || []).some?.(p => p.goal === "seat" && Math.abs(p.x / 100 * W - x) < 70), t, turn:turn || (V ? V.turn : 0), shift:off, look:gaze, prop, ride}});
      if (scaling && beast) c.restore();
      if (aboard && !land){ c.restore(); if (aboard === "swim") ScenesEngine.ripple(c, vx, vy, 74 * vs, t + i, dim); }
      if (a === "vanish") c.restore();
      if (seg && seg.auto && qs < 1.1) mark(c, "ex", at, qs, -dir);
      if (me){ head = at; side = V && C(V.turn) < 0 ? -dir : dir; } hits.push({k, x:cam.cx + (at.x - cam.fx) * cam.z, y:cam.cy + (at.y - cam.fy) * cam.z, r:at.r * cam.z, foot:cam.cy + (vy - cam.fy) * cam.z});
      if (b.morph && b.morph.k === k && Math.abs(q - b.morph.t) < .5){ c.save(); const u = 1 - Math.abs(q - b.morph.t) / .5; ScenesEngine.halo(c, vx, vy - 120 * vs, 260 * vs, u, "255,255,235"); c.restore(); }
    };

    const split = b.place.split && Object.keys(b.from).filter(on), cam = {z, fx, fy, cx:W / 2 + dx, cy:H / 2 + dy, tilt};
    if (split && split.length > 1){ // दो जगह एक साथ, जैसे फ़ोन पर बात
      split.forEach((k, n) => { if (n > 1) return; const pl = n ? {...b.place, scene:b.place.split, bg:undefined, props:[]} : b.place, zz = W > H ? 1.15 : 1.3, x = X(k); c.save(); c.beginPath(); c.rect(n * W / 2, 0, W / 2, H); c.clip(); world(pl, {z:zz, fx:Math.max(W * .28, Math.min(W * .72, x)), fy:Math.max(H / 2 / zz, Math.min(H - H / 2 / zz, g - 130 * b.size)), cx:W / 4 + n * W / 2, cy:H / 2, tilt:0}, [k]); c.restore(); c.restore(); });
      c.save(); c.fillStyle = "#fff"; c.fillRect(W / 2 - 5, 0, 10, H); c.fillStyle = INK; c.fillRect(W / 2 - 1.5, 0, 3, H);
    } else {
      const back = world(b.place, cam);
      const mk = it.mark || (set.automark && MARK[b.action]); if (mk && head) mark(c, mk, head, q, -side);
      const glow = it.fx || {transform:"sparkle", magic:"sparkle", bless:"sparkle", vanish:"smoke"}[b.action]; if (glow) effect(c, glow, q, b.dur, W, H, head);
      if (back){ c.save(); c.setTransform(Q, 0, 0, Q, 0, 0); ScenesEngine.front(c, back, W, H, cam, {...opt, spin}); c.restore(); }
    }
    const color = b.who ? textColor(T.cast[T.names.indexOf(b.who)].color) : INK;
    const done = set.karaoke && b.talk && q < b.dur ? Math.max(0, Math.min(1, sq / b.talk)) : 1;
    const asBubble = set.captions === "bubble" && b.say && head && !split && on(b.who) && z < 1.35;
    if (asBubble) bubble(c, b.say, head, {x:fx - W / 2 / z, y:fy - H / 2 / z, w:W / z}, color, set, done, b.action === "think" ? "think" : /[!！]{2,}\s*$/.test(b.say) || b.action === "angry" || b.action === "shout" || it.tone === "shout" || it.mood === "angry" ? "shout" : "say", font, q);
    c.restore();
    if (now.over && !split && z > 1.4) shoulder(c, lookOf(b, now.over), W, H, now.sd, t);
    if (b.place.memory) memory(c, W, H);
    if (it.big && it.big !== "none"){ const [at, len] = splashAt(b); if (q >= at && q < at + len) splash(c, it.big, q - at, len, W, H, it); }
    if (set.captions !== "none" && b.say && !asBubble) caption(c, b.say, W, H, color, set, done, font);

    /* जगह बदलते समय का पर्दा */
    const next = T.beats[T.beats.indexOf(b) + 1] || (T.after && {first:true, place:T.after}), D = .32; let k = 0, kind, into;
    if (b.first && q < D && (b !== T.beats[0] || T.cont)){ kind = b.place.trans; k = 1 - q / D; } else if (next && next.first && b.dur - q < D && t < b.t0 + b.dur){ kind = next.place.trans; k = 1 - (b.dur - q) / D; into = true; }
    if (kind && k > 0){
      c.fillStyle = kind === "white" ? "#fff" : INK; k = ease(k);
      if (kind === "room"){ const d = Math.round(W * k * Q); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(c.canvas, into ? -d : d, 0); const x = into ? c.canvas.width - d : 0; c.fillStyle = "#cbb79c"; c.fillRect(x, 0, d, c.canvas.height); c.fillStyle = "#8a5a3a"; c.fillRect(into ? x : d - 16 * Q, 0, 16 * Q, c.canvas.height); c.restore(); }
      else if (kind === "iris"){ c.beginPath(); const r = Math.hypot(W, H) / 2 * (1 - k); c.rect(0, 0, W, H); c.moveTo(W / 2 + r, H / 2); c.arc(W / 2, H / 2, r, 0, TAU); c.fill("evenodd"); }
      else if (kind === "slide") c.fillRect(into ? 0 : W * (1 - k), 0, W * k + 1, H);
      else { c.save(); c.globalAlpha = k; c.fillRect(0, 0, W, H); c.restore(); }
    }
    /* v32 Studio Pro पोस्ट-प्रोसेसिंग FX */
    const gCss = set.grade && set.grade !== "none" && typeof StudioCatalog !== "undefined" ? StudioCatalog.GRADE_CSS[set.grade] : "";
    if (gCss && c.canvas && typeof document !== "undefined"){
      const fx = render._fx || (render._fx = document.createElement("canvas")), cw = c.canvas.width, ch = c.canvas.height;
      if (fx.width !== cw || fx.height !== ch){ fx.width = cw; fx.height = ch; }
      const fc = fx.getContext("2d"); fc.setTransform(1, 0, 0, 1, 0, 0); fc.clearRect(0, 0, cw, ch); fc.drawImage(c.canvas, 0, 0);
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cw, ch); c.filter = gCss; c.drawImage(fx, 0, 0); c.restore();
    }
    if (+set.vignette > 0){
      const va = Math.min(.92, +set.vignette), rg = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .28, W / 2, H / 2, Math.hypot(W, H) * .56);
      rg.addColorStop(0, "rgba(0,0,0,0)"); rg.addColorStop(1, `rgba(10,12,18,${va})`);
      c.save(); c.fillStyle = rg; c.fillRect(0, 0, W, H); c.restore();
    }
    if (+set.grain > 0 && typeof document !== "undefined"){
      const ga = Math.min(.55, +set.grain), gp = render._gp || (() => {
        const g = document.createElement("canvas"); g.width = g.height = 128;
        const gc = g.getContext("2d"), img = gc.createImageData(128, 128), d = img.data;
        let sd = 1337; for (let i = 0; i < d.length; i += 4){ sd = sd * 16807 % 2147483647; const v = sd & 255; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
        gc.putImageData(img, 0, 0); return g;
      })();
      render._gp = gp;
      const ox = Math.floor((t * 24) % 128), oy = Math.floor((t * 17) % 128);
      c.save(); c.globalAlpha = ga * .45; c.globalCompositeOperation = "overlay";
      const pat = c.createPattern(gp, "repeat"); if (pat){ c.translate(-ox, -oy); c.fillStyle = pat; c.fillRect(ox, oy, W, H); }
      c.restore();
    }
    if (typeof OverlayEngine !== "undefined" && set.particles && set.particles !== "none"){
      OverlayEngine.drawParticles(c, set.particles, t, W, H);
    }
    if (set.letterbox){
      const lh = Math.max(0, (H - W / 2.39) / 2);
      if (lh > 4){ c.fillStyle = "#000"; c.fillRect(0, 0, W, lh); c.fillRect(0, H - lh, W, lh); }
    }
    if (typeof OverlayEngine !== "undefined"){
      if (set.frame && set.frame !== "none") OverlayEngine.drawFrame(c, set.frame, t, W, H);
      if (set.overlay && set.overlay !== "none") OverlayEngine.drawOverlay(c, set.overlay, t, W, H, {scene:b.place?.card || b.place?.scene || "", title:set.title || "", text:set.lowertext || "", letterbox:!!set.letterbox});
    }
    if (typeof TransitionEngine !== "undefined"){
      if (set.lens && set.lens !== "none") TransitionEngine.drawLens(c, set.lens, t, W, H, set.lensamt ?? .65);
      if (set.namecard && set.namecard !== "none" && b.who && b.say) TransitionEngine.drawNamecard(c, set.namecard, b.who, color, W, H, !!set.letterbox);
    }
    /* ऊपर की चीज़ें */
    if (set.watermark){ c.font = `700 ${Math.min(W, H) * .032}px ${font}`; c.textAlign = "left"; c.lineWidth = 5; c.strokeStyle = "rgba(255,255,255,.8)"; c.fillStyle = "rgba(21,24,31,.6)"; c.strokeText(set.watermark, 22, 44); c.fillText(set.watermark, 22, 44); }
    if (set.bar){ c.fillStyle = "rgba(21,24,31,.15)"; c.fillRect(0, H - 8, W, 8); c.fillStyle = "#a8281a"; c.fillRect(0, H - 8, W * (T.bar ? T.bar[0] + (T.bar[1] - T.bar[0]) * t / T.total : t / T.total), 8); }
    /* सेफ़-ज़ोन गाइड: सिर्फ़ प्रीव्यू में (export में set.safezone = "none" भेजा जाता है) */
    const sz = !opt?.export && set.safezone && set.safezone !== "none" ? set.safezone : "";
    if (sz){
      c.save(); c.strokeStyle = "rgba(255,210,63,.72)"; c.fillStyle = "rgba(21,24,31,.38)"; c.lineWidth = 2; c.setLineDash([8, 6]);
      if (sz === "thirds"){
        for (const f of [1 / 3, 2 / 3]){ c.beginPath(); c.moveTo(W * f, 0); c.lineTo(W * f, H); c.stroke(); c.beginPath(); c.moveTo(0, H * f); c.lineTo(W, H * f); c.stroke(); }
      } else if (sz === "tv"){
        c.strokeRect(W * .1, H * .1, W * .8, H * .8);
      } else if (sz === "shorts"){
        c.fillRect(W * .82, H * .36, W * .18, H * .48); c.fillRect(0, H * .82, W, H * .18);
        c.strokeRect(W * .05, H * .08, W * .75, H * .72);
      } else if (sz === "reels"){
        c.fillRect(W * .84, H * .42, W * .16, H * .42); c.fillRect(0, H * .8, W, H * .2);
        c.strokeRect(W * .05, H * .1, W * .77, H * .68);
      } else if (sz === "yt"){
        c.strokeRect(W * .05, H * .12, W * .3, H * .3); c.strokeRect(W * .65, H * .12, W * .3, H * .3);
        c.beginPath(); c.arc(W * .5, H * .5, Math.min(W, H) * .11, 0, TAU); c.stroke();
      }
      c.setLineDash([]); c.font = `700 ${Math.max(14, Math.min(W, H) * .022)}px sans-serif`; c.textAlign = "right";
      c.fillStyle = "rgba(255,210,63,.95)"; c.fillText("GUIDE: " + sz.toUpperCase(), W - 14, 28);
      c.restore();
    }
  }
  return {hits, render, thumb, PROP, RIDE, MOOD, MARK};
})();
