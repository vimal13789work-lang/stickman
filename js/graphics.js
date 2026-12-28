"use strict";
/* ग्राफ़िक इंजन: जगह, किरदार और लिखे हुए डायलॉग मिलाकर किसी भी पल का चित्र बनाता है। */
const GraphicsEngine = (() => {
  const FONT = 'Kalam,"Nirmala UI","Noto Sans Devanagari",sans-serif', S = Math.sin;
  const {poses:{idle, seat, talk, walk, action, mix, ease}, INK, textColor} = CharacterEngine;

  function backdrop(c, scene, W, H, g){
    const night = scene === "night", bg = night ? "#dfe4f1" : "#fff";
    c.fillStyle = bg; c.fillRect(0, 0, W, H);
    c.strokeStyle = c.fillStyle = "#a3acb8"; c.lineWidth = 3.5; c.lineCap = c.lineJoin = "round";
    const ln = (...p) => { c.beginPath(); for (let i = 0; i < p.length; i += 2) i ? c.lineTo(p[i], p[i + 1]) : c.moveTo(p[i], p[i + 1]); c.stroke(); };
    const circ = (x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); };
    const tree = (x, s) => {
      ln(x - 9 * s, g, x - 7 * s, g - 110 * s); ln(x + 9 * s, g, x + 7 * s, g - 110 * s);
      c.beginPath();
      for (let i = 0; i <= 8; i++){ const a = i / 8 * Math.PI * 2, X = x + S(a) * 48 * s, Y = g - 165 * s + Math.cos(a) * 42 * s; c.moveTo(X + 26 * s, Y); c.arc(X, Y, 26 * s, 0, 7); }
      c.stroke(); c.fillStyle = bg; c.beginPath(); c.ellipse(x, g - 165 * s, 62 * s, 56 * s, 0, 0, 7); c.fill();
    };
    ln(0, g, W, g);
    if (scene === "park"){
      circ(W * .86, H * .13, 34);
      for (let i = 0; i < 8; i++){ const a = i * Math.PI / 4; ln(W * .86 + S(a) * 46, H * .13 + Math.cos(a) * 46, W * .86 + S(a) * 62, H * .13 + Math.cos(a) * 62); }
      tree(W * .1, 1.5); tree(W * .92, 1.15);
      for (let x = 30; x < W; x += 95) ln(x, g + 22, x + 5, g + 10, x + 10, g + 22, x + 16, g + 12);
    } else if (scene === "home"){
      const w = Math.min(210, W * .24), y = g - 390;
      c.strokeRect(W * .12, y, w, 170); ln(W * .12 + w / 2, y, W * .12 + w / 2, y + 170); ln(W * .12, y + 85, W * .12 + w, y + 85);
      c.strokeRect(W * .78, g - 310, w * .72, 310); circ(W * .78 + 18, g - 150, 5);
    } else if (scene === "road"){
      const bw = W / 6;
      for (let i = 0; i < 6; i++){
        const h = [230, 330, 190, 370, 260, 310][i]; c.strokeRect(i * bw + 8, g - h, bw - 16, h);
        for (let y = g - h + 26; y < g - 60; y += 52) for (let k = 0; k < 3; k++) c.strokeRect(i * bw + bw * (.2 + k * .23), y, bw * .12, 22);
      }
      c.setLineDash([46, 34]); ln(0, g + 34, W, g + 34); c.setLineDash([]);
    } else if (night){
      c.fillStyle = "#fff"; c.beginPath(); c.arc(W * .85, H * .13, 38, 0, 7); c.fill(); c.stroke();
      for (let i = 0; i < 16; i++){ const x = (i * 397 + 60) % W, y = (i * 83 + 30) % (H * .34); if (Math.abs(x - W * .85) > 70){ ln(x - 5, y, x + 5, y); ln(x, y - 5, x, y + 5); } }
      tree(W * .09, 1.4);
    }
  }
  function wrap(c, text, max){
    const rows = []; let row = "";
    for (const w of text.split(" ")){ const s = row ? row + " " + w : w; if (row && c.measureText(s).width > max){ rows.push(row); row = w; } else row = s; }
    rows.push(row); return rows;
  }
  function caption(c, text, W, H, color){
    const box = H * (H > W ? .2 : .195); let fs = 40, rows;
    do { fs -= 2; c.font = `700 ${fs}px ${FONT}`; rows = wrap(c, text, W - 110); }
    while (fs > 18 && (rows.length * fs * 1.4 > box || rows.some(r => c.measureText(r).width > W - 60)));
    const lh = fs * 1.38; let y = H - 22 - box / 2 - (rows.length - 1) * lh / 2 + fs * .33;
    c.textAlign = "center"; c.lineJoin = "round"; c.lineWidth = 9; c.strokeStyle = "#fff"; c.fillStyle = color;
    for (const r of rows){ c.strokeText(r, W / 2, y); c.fillText(r, W / 2, y); y += lh; }
  }

  function render(c, T, t, {names = true, captions = true} = {}){
    const {W, H} = T, g = H * (H > W ? .7 : .74);
    const last = T.beats[T.beats.length - 1];
    // कहानी में अभी कोई डायलॉग न हो तो भी किरदार खड़े दिखें
    const b = T.beats.find(q => t < q.t0 + q.dur) || last;
    if (!b){ backdrop(c, "plain", W, H, g); return; }
    const q = Math.min(t - b.t0, b.dur), sq = q - Story.LEAD, MOVES = Story.MOVES;
    backdrop(c, b.scene, W, H, g);
    const X = k => b.from[k] + (b.to[k] - b.from[k]) * (b.who === k && MOVES[b.action] ? Math.min(1, q / b.act) : 1);
    const on = k => X(k) > -100 && X(k) < W + 100;
    T.names.forEach((k, i) => {
      if (!on(k)) return;
      const x = X(k), me = b.who === k, moving = me && MOVES[b.action] && q < b.act && b.from[k] !== b.to[k];
      const speaking = me && sq >= 0 && sq < b.talk;
      const target = !me && b.who && on(b.who) ? b.who : T.names.filter(n => n !== k && on(n)).sort((m, n) => Math.abs(X(m) - x) - Math.abs(X(n) - x))[0];
      let dir = target ? (X(target) >= x ? 1 : -1) : (x > W / 2 ? -1 : 1);
      if (moving) dir = b.to[k] > b.from[k] ? 1 : -1;
      const sw = b.sit0[k] === b.sit1[k] ? +b.sit1[k] : (b.sit1[k] ? ease(q / .45) : 1 - ease(q / .45));
      let P = mix(idle(t, i * 2), seat(t), sw);
      const edge = (at, len, r) => ease(at / r) * ease((len - at) / r);
      const legs = v => { if (sw > .5) for (const j of [4, 5, 6, 7]) v[j] = P[j]; return v; };
      let open = 0;
      if (speaking){
        const clip = b.clip;
        open = clip ? AudioEngine.level(clip, sq) : Math.abs(S(t * 10.5) * S(t * 6.7 + 1)) + .1;
        const power = clip ? AudioEngine.power(clip, sq) : .6;
        const v = talk(t, power); for (const j of [4, 5, 6, 7]) v[j] = P[j];
        P = mix(P, v, edge(sq, b.talk, .25));
      }
      let mood = null;
      if (me && b.action){
        if (moving) P = mix(P, walk(q * 8.2), edge(q, b.act, .15));
        const span = b.action === "jump" ? 2 : b.dur - .1, ap = q < span ? action(b.action, q) : null;
        if (ap) P = mix(P, legs(ap), edge(q, span, .22));
        if (/laugh|cry|angry/.test(b.action)) mood = b.action;
        if (b.action === "dance") mood = "laugh";
        if (mood === "laugh" && !speaking && !b.clip) open = .5;
      }
      CharacterEngine.draw(c, {x, ground:g, z:T.size, dir, pose:P, look:T.cast[i], name:names ? k : "", font:FONT,
        face:{mood, open, blink:(t + i * 1.3) % 3.4 < .12, stool:sw, t}});
    });
    if (captions && b.say) caption(c, b.say, W, H, b.who ? textColor(T.cast[T.names.indexOf(b.who)].color) : INK);
  }
  return {render};
})();
