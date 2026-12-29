"use strict";
/* सवारियाँ: ज़मीन और हवा की हर सवारी, नाव जैसी ही। कौन सी सवारी कहानी में है, कितनी बड़ी, कौन कहाँ बैठता है।
   सवारी पर्दे के बीच रहती है और दुनिया पीछे सरकती है; कितनी सरकी, ये कहानी इंजन की टाइमलाइन बताती है (sail.path)।
   seats: [x, y] चित्र के हिस्से में (0 से 1)। glass = शीशे कहाँ हैं: वहाँ y = सिर का बीच; बाकी सवारियों में y = बैठने की जगह।
   long = असली लंबाई हमारी नाप में (आदमी 236), over = बैठे लोगों के आगे फिर से कौन सा हिस्सा बने (इस y से नीचे), pull = कौन खींचता है, fly = कितना ऊपर */
const Rides = (() => {
  const row = (xs, y) => xs.map(x => [x, y]), BUS = [.52, .41, .63, .305, .735, .195, .085], C = Math.cos;
  const KIND = {
    motor:{ps:.84, long:660, glass:[.13, .08, .72, .5], seats:row([.5, .28, .4, .19], .3)}, "motor~2":{ps:.84, long:660, glass:[.13, .17, .72, .52], seats:row([.5, .28, .4, .19], .36)}, "motor~4":{ps:.78, long:660, glass:[.22, .1, .62, .46], seats:row([.5, .36], .24)},
    "motor~3":{long:620, over:.5, seats:row([.43, .24, .34, .15], .57)}, "rescue~3":{ps:.84, long:660, glass:[.13, .14, .72, .5], seats:row([.5, .28, .4, .19], .32)}, rescue:{long:720, glass:[.54, .16, .78, .52], seats:row([.665, .59], .36)}, "rescue~2":{long:900, glass:[.68, .25, .89, .52], seats:row([.83, .74], .4)},
    motorbus:{long:1180, glass:[.02, .2, .82, .52], seats:row(BUS, .365)}, "motorbus~2":{long:1180, glass:[.02, .2, .82, .52], seats:row(BUS, .365)}, "motorbus~3":{long:1180, glass:[.02, .11, .86, .64], seats:[...row(BUS, .53), ...row(BUS, .23)]},
    truck:{ps:.85, long:900, glass:[.7, .26, .845, .52], seats:row([.79, .745], .4)}, "truck~2":{long:900, glass:[.7, .26, .845, .52], seats:row([.785, .74], .4)}, "truck~3":{long:900, glass:[.7, .23, .83, .5], seats:row([.79, .74], .37)},
    tractor:{long:540, over:.46, seats:row([.36, .2], .49)}, "tractor~2":{long:640, glass:[.36, .22, .54, .56], seats:row([.45, .41], .4)}, rickshaw:{long:560, over:.45, upto:.415, seats:[[.6, .52], [.23, .45], [.35, .46], [.29, .44]]},
    bike:{long:350, seats:row([.36, .18], .33), pose:"bike", slow:1}, "bike~2":{long:310, seats:row([.42, .2], .36), pose:"bike"}, "bike~3":{long:350, seats:row([.35, .17], .37), pose:"bike"}, cycle:{long:310, seats:[[.4, .16], [.2, .33]], pose:"cycle", v:.55},
    "wagon~2":{long:520, seats:[[.53, .47], [.2, .5], [.3, .5]], pose:"cycle", v:.45}, wagon:{long:560, seats:row([.44, .3, .2, .52], .1), pull:"cow", v:.4}, "wagon~3":{long:360, over:.83, seats:row([.36, .2, .5], .8), pull:"horse", v:.8},
    rail:{long:1500, glass:[.02, .23, .87, .47], seats:row([.54, .445, .63, .36, .72, .265, .81, .175], .37), v:1.35}, "rail~3":{long:1500, glass:[.02, .23, .87, .46], seats:row([.43, .34, .54, .62, .155, .08], .36), v:1.2},
    heli:{long:800, glass:[.76, .28, .97, .62], seats:row([.885, .82], .39), fly:190, v:1.2}, "heli~3":{long:500, over:.885, seats:row([.5, .44, .56], .93), fly:90, v:.35, stand:1}, "plane~3":{long:900, glass:[.44, .2, .73, .37], seats:row([.63, .54], .3), fly:200, v:1.6},
    horse:{beast:1, long:300, v:.8}, elephant:{beast:1, long:460, v:.4}, camel:{beast:1, long:340, v:.6}, donkey:{beast:1, long:260, v:.45}
  };
  // कहानी के शब्द → सवारी। ज़्यादा साफ़ नाम पहले
  const nfc = s => s.normalize("NFC"), NAMES = [["motorbus~2", "स्कूल बस|स्कूल की बस"], ["motorbus~3", "डबल डेकर(?: बस)?|दो मंज़?िला बस"], ["rescue~3", "पुलिस की (?:गाड़ी|कार|जीप)"], ["rescue~2", "दमकल(?: की गाड़ी)?|फ़?ायर ब्रिगेड"], ["rescue", "ए[मं]्?बु?लें?स|एम्बुलेंस|एंबुलेंस"], ["motorbus", "बस"], ["motor~2", "टैक्सी|कैब"], ["motor~3", "जीप"], ["motor~4", "स्पोर्ट्स कार|रेसिंग कार"], ["truck", "ट्रक"], ["tractor~2", "जेसीबी|बुलडोज़?र"], ["tractor", "ट्रैक्टर"], ["wagon", "बैलगाड़ी|बैल गाड़ी"], ["rail", "ट्रेन|रेलगाड़ी|रेल गाड़ी|रेल"], ["rickshaw", "ऑटो(?: रिक्श[ाे])?|टुकटुक"], ["wagon~2", "रिक्श[ाे]|साइकिल रिक्श[ाे]"], ["wagon~3", "रथ|ताँग[ाे]|तांग[ाे]|घोड़ा गाड़ी|घोड़ागाड़ी|बग्घी"], ["bike~2", "स्कूटर|स्कूटी"], ["bike", "बाइक|मोटरसाइकिल|मोटर साइकिल|बुलेट"], ["cycle", "साइकिल|साईकिल|साइकल"], ["heli", "हेलीकॉप्टर|हेलिकॉप्टर|हैलीकॉप्टर"], ["heli~3", "(?:गरम हवा के |गर्म हवा के |बड़े )गुब्बारे|हॉट एयर बैलून"], ["plane~3", "हवाई जहाज़?|हवाईजहाज़?|प्लेन|विमान"], ["motor", "कार|गाड़ी|मोटर"], ["elephant", "हाथी"], ["camel", "ऊँट"], ["donkey", "गधे"], ["horse", "घोड़े|घोड़ी"]];
  const ANY = NAMES.map(n => n[1]).join("|"), rx = s => new RegExp(nfc(s)), B = "(?:^|[\\s।,!?])(?:" + ANY + ")", W3 = "(?:[^\\s।,!?]+\\s+){0,3}?";
  const SAY = {in:rx(B + "\\s+(?:में|पर|पे|के अंदर|के ऊपर)\\s+" + W3 + "(?:बैठ|चढ़|सवार|आ जा|आओ)"), on:rx(B + "\\s+(?:में|पर|से|की)\\s+" + W3 + "(?:बैठे|बैठकर|बैठी|घूम|मज़ा|सैर|सफ़र|जा रह|जाएँगे|जाते हैं|चलते हैं|चलेंगे|आ रह)"), ride:rx(B + "\\s+" + W3 + "(?:चल|भाग|दौड़|उड़|हिल)(?:ती|ता|ने)?\\s+(?:रही|रहा|पड़ी|पड़ा|लगी|लगा)"), drive:rx(B + "\\s+(?:को\\s+)?" + W3 + "(?:चला|उड़ा|दौड़ा|भगा)(?:ता|ती|ते|ओ|ऊँगा|ऊँगी|एँगे|\\s+रह|\\s+दो|\\s+ले)"), off:rx(B + "\\s+से\\s+" + W3 + "(?:उतर|कूद|बाहर|नीचे)|(?:^|\\s)(?:चलो|आओ|अब|सब)\\s+(?:नीचे\\s+)?उतर|उतर जाओ|उतर जाते|(?:घर|मंज़?िल|गाँव|बाज़ार|स्कूल|स्टेशन)\\s+आ गया,?\\s+उतर")};
  // पास की कोई और चीज़ ("वो देखो बस आ रही है"): उसमें हम नहीं बैठे
  const FAR = rx("(?:^|\\s)(?:वो|वह|उधर|वहाँ|दूर|उनकी|किसकी|देखो|कोई|एक)\\s");
  function kindOf(text){ const s = nfc(text); let best = null; for (const [id, w] of NAMES){ const m = rx("(?:^|[\\s।,!?])(?:" + w + ")(?=[\\s।,!?]|$)").exec(s); if (m && (!best || m.index < best[1] - 1)) best = [id, m.index]; } return best ? best[0] : ""; }
  const FROM = {drive:"motor", bike:"bike", cycle:"cycle"};
  // इस सीन में कौन सी सवारी चल सकती है
  const okay = (scene, kind) => !ScenesEngine.IN.has(scene) && !SceneEngine.wet(scene) && !["roof", "balcony", "space", "cave", "undersea", "plain", "stage"].includes(scene) && !(scene === "station" && !/^rail/.test(kind)) && !(scene === "bridge" && /^rail/.test(kind));
  const art = k => RealCast.THINGS[k];
  // कितना बड़ा: आदमी की नाप से, पर पर्दे से बहुत बाहर नहीं
  function fit(kind, size, W){ const K = KIND[kind]; return Math.min(size, W * (K.long > 1000 ? 1.12 : .9) / K.long); }
  const legs = P => 47.5 * Math.max(C(P[4]) + C(P[4] + P[5]), C(P[6]) + C(P[6] + P[7])) + P[9];
  // कोई सीट ज़मीन से कितनी ऊपर और बीच से कितनी दूर: {x, up (पैर का तल), s (आदमी का साइज़)}
  function seat(kind, n, vs, P, beast, slim){
    const K = KIND[kind], ps = vs * .94 * (K.ps || 1); if (K.beast){ const sp = Creatures.SPEC[kind], back = (sp.H + sp.D * .5) * vs * 1.25; return {x:(n === 0 ? 14 : -34 - (n - 1) * 34) * vs, up:back - (beast ? 0 : legs(P) * ps), s:ps * .9, glass:false}; }
    const m = art(kind), S0 = K.seats, [fx, fy] = S0[n] || [S0[n % S0.length][0] - .05, S0[n % S0.length][1]], k = K.long * vs / m.parts.body[2], up = (m.oy - fy * m.parts.body[3]) * k;
    return {x:(fx * m.parts.body[2] - m.ox) * k, up:K.glass ? up - (beast ? Creatures.tall(beast) * .8 : legs(P) + (slim ? 122 : 140)) * ps * (beast ? .8 : 1) : K.stand ? up : up - (beast ? 4 : legs(P)) * ps, s:ps * (beast ? .8 : 1), glass:!!K.glass}; }
  function high(kind, vs){ const K = KIND[kind]; if (K.beast) return Creatures.tall(kind) * vs * 1.25; const m = art(kind); return m.oy * K.long * vs / m.parts.body[2]; }
  // शीशे वाला हिस्सा: गहरे रंग के बिंदु, सिर्फ़ खिड़की वाली जगह में
  const panes = new Map(); function pane(kind){ if (panes.has(kind)) return panes.get(kind); const b = RealCast.body(kind); if (!b) return null; const g = KIND[kind].glass, w = b.width, h = b.height, cv = document.createElement("canvas"); cv.width = w; cv.height = h; const x = cv.getContext("2d", {willReadFrequently:true}); x.drawImage(b, 0, 0); const im = x.getImageData(0, 0, w, h), d = im.data; for (let i = 0; i < w * h; i++){ const u = (i % w) / w, v = Math.floor(i / w) / h, on = d[i * 4 + 3] > 150 && u > g[0] && u < g[2] && v > g[1] && v < g[3] && d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2] < 150; d[i * 4] = 214; d[i * 4 + 1] = 228; d[i * 4 + 2] = 236; d[i * 4 + 3] = on ? 255 : 0; } x.putImageData(im, 0, 0); panes.set(kind, cv); return cv; }
  /* चित्र: c, बीच का x, ज़मीन y, नाप, सरका हुआ रास्ता, रफ़्तार। people(c, glass) बैठे हुए लोग बनाता है */
  let spare = null;
  function draw(c, kind, {x, y, vs, run, speed, t, dim, sun, people}){
    const K = KIND[kind], S = Math.sin, fast = Math.min(1, Math.abs(speed) / 600);
    if (!K.fly){ const w = K.long * vs * .5; c.fillStyle = `rgba(16,20,30,${dim ? .34 : .28})`; c.beginPath(); c.ellipse(x, y + 3 * vs, w * .98, 15 * vs, 0, 0, 7); c.fill(); }
    if (fast > .08 && !K.fly && !/^rail/.test(kind)) for (let i = 0; i < 8; i++){ const u = (t * (.7 + fast) + i / 8) % 1; c.fillStyle = `rgba(${dim ? "120,115,110" : "214,203,186"},${(1 - u) * .34 * (.3 + fast)})`; c.beginPath(); c.arc(x - K.long * vs * (.42 + u * (.1 + fast * .22)), y - 6 * vs - u * 26 * vs * (1 + i % 3 * .4), (7 + u * 24) * vs, 0, 7); c.fill(); }
    const pull = K.pull && Creatures.SPEC[K.pull]; if (pull) Creatures.draw(c, {x:x + (K.long * .5 + (K.pull === "horse" ? 120 : 60)) * vs, ground:y, z:vs * 1.1, dir:1, look:{...CharacterEngine.BASE, beast:K.pull}, face:{open:0, t, act:speed > 5 ? "walk" : "", moving:speed > 5, dist:run / vs * .7, blink:t % 3.7 < .12}});
    if (K.beast){ Creatures.draw(c, {x, ground:y, z:vs * 1.25, dir:1, look:{...CharacterEngine.BASE, beast:kind}, face:{open:0, t, act:speed > 5 ? "walk" : "", moving:speed > 5, dist:run / vs * .7, blink:t % 3.7 < .12}}); people(c); return; }
    const m = art(kind), k = K.long * vs / m.parts.body[2], w = m.parts.body[2], h = m.parts.body[3], body = (cc, from = 0) => { cc.save(); if (from){ cc.beginPath(); cc.rect(x - m.ox * k - 9, y - (m.oy - from * h) * k, (K.upto || 1) * w * k + (K.upto ? 9 : 18), h * k); cc.clip(); } cc.translate(x, y); RealCast.vehicle(cc, kind, k, run, t, dim, speed); cc.restore(); };
    body(c); if (!K.glass){ people(c); if (K.over) body(c, K.over); return; }
    const mask = pane(kind); if (!mask) return; // अंदर बैठे लोग शीशे के पीछे
    if (!spare || spare.width !== c.canvas.width || spare.height !== c.canvas.height){ spare = document.createElement("canvas"); spare.width = c.canvas.width; spare.height = c.canvas.height; } const o = spare.getContext("2d"), T = c.getTransform(); o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = "source-over"; o.clearRect(0, 0, spare.width, spare.height); o.setTransform(T);
    const gx = x - m.ox * k, gy = y - m.oy * k, G = K.glass, gr = o.createLinearGradient(0, gy + G[1] * h * k, 0, gy + G[3] * h * k); gr.addColorStop(0, dim ? "#2b2a30" : "#8fa3ad"); gr.addColorStop(1, dim ? "#1c1b20" : "#4c5a62"); o.fillStyle = gr; o.fillRect(gx + G[0] * w * k, gy + G[1] * h * k, (G[2] - G[0]) * w * k, (G[3] - G[1]) * h * k);
    people(o); o.setTransform(T); o.globalCompositeOperation = "source-atop"; const sh = o.createLinearGradient(gx + G[0] * w * k, gy + G[1] * h * k, gx + G[0] * w * k + 160 * vs, gy + G[3] * h * k + 60 * vs); sh.addColorStop(0, "rgba(235,246,255,.34)"); sh.addColorStop(.4, "rgba(235,246,255,.06)"); sh.addColorStop(1, "rgba(12,20,28,.12)"); o.fillStyle = sh; o.fillRect(gx, gy, w * k, h * k);
    o.globalCompositeOperation = "destination-in"; o.drawImage(mask, gx, gy, w * k, h * k); o.globalCompositeOperation = "source-over"; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(spare, 0, 0); c.restore();
  }
  // गाड़ी चलते समय हल्की उछाल, हवा वाली सवारी ऊपर उठी हुई
  const lift = (kind, run, vs, g = 533) => { const f = KIND[kind].fly; if (!f) return 0; const u = Math.min(1, run / 420); return Math.min(f * vs, kind === "heli~3" ? f * vs : Math.max(20, g - high(kind, vs) - 70)) * u * u * (3 - 2 * u); }, bob = (kind, t, speed, vs) => { const S = Math.sin, a = Math.min(1, Math.abs(speed) / 500); return KIND[kind].fly ? S(t * 1.3) * 5 * vs : (S(t * 17) * .8 + S(t * 6.3) * 1.5) * a * vs; };
  const ready = kind => { const K = KIND[kind]; if (!K) return null; return Promise.all([K.beast ? RealCast.readyBeast(kind) : RealCast.readyRide(kind), K.pull && RealCast.readyBeast(K.pull)]); };
  return {KIND, SAY, FAR, FROM, kindOf, okay, fit, seat, high, draw, lift, bob, ready, isRide:id => Object.hasOwn(KIND, id)};
})();
