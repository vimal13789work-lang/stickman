"use strict";
/* सीन की जाँच: वीडियो बनने से पहले हर लाइन को हिसाब से (बिना चित्र बनाए) चलाकर देखता है कि कहाँ गड़बड़ है,
   और जो चीज़ ऐप ने खुद चुनी थी उसे बदलकर ठीक कर देता है। जो यूज़र ने खुद चुना वो नहीं बदलता, सिर्फ़ बताया जाता है। */
const Checker = (() => {
  const SAY = {stuck:"दो किरदार एक दूसरे पर चढ़ रहे हैं", edge:"बोलने वाला किनारे से कट रहा है", back:"चीज़ किरदार के पीछे छिप रही है", front:"चीज़ किरदार को ढक रही है", pile:"दो चीज़ें एक दूसरे पर हैं", cut:"चीज़ किनारे से कट रही है", run:"बात करते हुए बेवजह भाग रहा है"};
  const MOVES = Story.MOVES, LEAVE = ["run", "far", "exit"], isLine = i => i.type === "line", cover = (a, ra, b, rb) => Math.max(0, Math.min(a + ra, b + rb) - Math.max(a - ra, b - rb));
  // कहानी को सीन के टुकड़ों में: [शुरू, अंत]
  function parts(list){ const out = []; let a = 0; for (let i = 1; i <= list.length; i++) if (i === list.length || list[i].type === "scene"){ out.push([a, i]); a = i; } return out; }
  function look(list, W, H, src){ // एक सीन की गड़बड़ियाँ: [{index, kind, who, prop}]
    const T = Story.timeline(list, {W, H, cast:CharacterEngine.resolve, clipOf:null}), out = [], done = new Set(), hit = (index, kind, more = {}) => { const id = index + kind + (more.prop ?? "") + (more.who || ""); if (!done.has(id)){ done.add(id); out.push({index, kind, ...more}); } };
    const props = T.beats[0]?.place.props || [], seen = props.map(() => [0, 0]), home = T.beats[0]?.sceneAt ?? 0, zs = d => 1 + d * .16;
    if (Array.isArray(props) && T.beats.length){
      const z = T.beats[0].size, still = props.map((p, n) => { const o = Objects.get(p.k); return o && !o.air && !p.far && !p.goal && !(Objects.sails(o) && SceneEngine.wet(T.beats[0].place.scene)) && !(p.go && p.go !== "none") ? {n, x:p.x / 100 * W, r:(p.on ? Math.max(o.w, 46) : o.w) * z * (p.big || 1), h:o.h * z * (p.big || 1), d:(p.d || 0) / 10} : null; }).filter(Boolean);
      for (const a of still){ if (cover(a.x, a.r, W / 2, W / 2) < a.r * 1.2) hit(home, "cut", {prop:a.n}); for (const b of still) if (b.n > a.n && Math.abs(a.d - b.d) < .5 && cover(a.x, a.r, b.x, b.r) > Math.min(a.r, b.r) * 1.2) hit(home, "pile", {prop:b.n}); }
      for (const b of T.beats){ if (b.card || b.track) continue;
        for (let q = .15; q < b.dur; q += .3){
          const ks = Object.keys(b.from), X = k => Story.xAt(b, k, q), busy = k => { const s = Story.segAt(b, k, q); return !!s && (MOVES[s.a] || s.push) && q - s.t < s.len && s.from !== s.to; }, on = ks.filter(k => X(k) > -60 && X(k) < W + 60), acts = k => Story.segAt(b, k, q)?.a;
          const cam = b.item.cam, spin = CameraEngine.SPIN[cam] && CameraEngine.SPIN[cam] < 90 && !b.scr0 && !b.place.bg && !b.place.split ? CameraEngine.angle(cam, q / b.dur, b.who && b.mate in b.from ? (X(b.who) >= X(b.mate) ? 1 : -1) : b.index % 2 ? -1 : 1, ks.length > 1) : 0;
          const mid = on.length ? (Math.min(...on.map(X)) + Math.max(...on.map(X))) / 2 : W / 2, at = (x, d) => spin ? CameraEngine.spot(x, d * 60, spin, mid, W).x : x;
          const P = on.map(k => ({k, x:at(X(k), b.dep[k] || 0), d:b.dep[k] || 0, z:b.size * zs(b.dep[k] || 0), busy:busy(k)}));
          for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++){ const m = P[i], n = P[j]; if (m.busy || n.busy || [acts(m.k), acts(n.k)].includes("hug") || b.sea0[m.k] || b.sea0[n.k] || b.sea1[m.k] || b.sea1[n.k] || b.up0[m.k] || b.up0[n.k] || b.up1[m.k] || b.up1[n.k]) continue; if (Math.abs(m.x - n.x) < 62 * Math.max(m.z, n.z)) hit(b.index, "stuck", {who:[m.k, n.k].join(" और ")}); }
          const me = P.find(p => p.k === b.who); if (me && !me.busy && q > .3 && q < b.talk && (me.x < 34 * me.z || me.x > W - 34 * me.z)) hit(b.index, "edge", {who:me.k});
          for (const o of still){ const x = at(o.x, o.d), hidden = P.filter(p => !p.busy).reduce((s, p) => s + (o.d < -.3 || o.d <= p.d ? cover(x, o.r, p.x, 34 * p.z) : 0), 0); seen[o.n][0]++; if (hidden > o.r * 1.2 && o.h < 200 * b.size) seen[o.n][1]++; if (o.d >= -.3 && !props[o.n].on && o.h > 70 * b.size) for (const p of P) if (!p.busy && o.d > p.d && cover(x, o.r, p.x, 34 * p.z) > 40 * p.z) hit(b.index, "front", {who:p.k, prop:o.n}); }
        } }
      seen.forEach(([n, h], i) => { if (n && h > n * .5) hit(home, "back", {prop:i}); });
    }
    // हाथ से या AI से लिखा "भागो" जिसकी बात में कोई वजह नहीं, और वो इसी सीन में फिर बोलता है
    if (src) list.forEach((it, i) => { if (isLine(it) && it.who && LEAVE.includes(src[i]?.action) && it.cam !== "track" && !Auto.fits(it.action, it.say) && list.slice(i + 1).some(n => isLine(n) && n.who === it.who && n.say)) hit(i, "run", {who:it.who}); });
    return out;
  }
  // किस गड़बड़ी में क्या बदलकर देखें। mine(i, key) = ये चीज़ यूज़र ने खुद चुनी है, मत छेड़ो
  function* tries(list, bad, mine, W, H){
    const home = bad.sceneAt, scene = list[home], swap = (i, more) => list.map((x, n) => n === i ? {...x, ...more} : x), without = (i, k) => list.map((x, n) => { if (n !== i) return x; const y = {...x}; delete y[k]; if (k === "action") y.action = ""; return y; });
    if (bad.kind === "run"){ if (!mine(bad.index, "action")) yield without(bad.index, "action"); return; }
    if (["back", "front", "pile", "cut"].includes(bad.kind)){
      if (!scene || scene.type !== "scene" || !scene.props || mine(home, "props")) return; const now = scene.props[bad.prop], put = more => swap(home, {props:scene.props.map((p, n) => n === bad.prop ? {...p, ...more} : p)});
      if (bad.kind === "front") yield put({d:-7}); const xs = []; for (let x = 8; x <= 92; x += 4) xs.push(x); for (const x of xs.sort((a, b) => Math.abs(a - now.x) - Math.abs(b - now.x))) yield put({x, ...(bad.kind === "front" ? {d:-7} : {})}); return;
    }
    if (list[bad.index].cam && !mine(bad.index, "cam")) yield without(bad.index, "cam");
    for (let i = bad.index; i > home && i >= 0; i--){ const it = list[i]; if (!isLine(it)) continue; if (it.action && MOVES[it.action] && !mine(i, "action")) yield without(i, "action"); if (it.also && !mine(i, "also")) yield without(i, "also"); }
    if (scene?.type === "scene" && !mine(home, "pos")){ // सबको बराबर दूरी पर, और हर बार थोड़ा अलग फैलाव
      const who = Story.names(list), n = who.length; if (scene.pos) yield without(home, "pos"); if (n > 1) for (const edge of [n < 3 ? 33 : n < 4 ? 20 : 14, 12, 9]) for (const flip of [0, 1]) yield swap(home, {pos:Object.fromEntries(who.map((k, i) => [k, {x:Math.round(edge + (100 - edge * 2) * i / (n - 1)), d:n > 3 ? ((i + flip) % 2 ? -5 : 3) : 0}]))});
    }
  }
  const memo = new Map();
  /* flat = ऑटोमेटिक भरी कहानी, src = यूज़र की असली कहानी। लौटाता है: ठीक की हुई flat, बची गड़बड़ियाँ, और कितनी खुद ठीक कीं।
     hard = "ठीक करो" बटन: तब हाथ से चुनी चीज़ भी बदल सकते हैं */
  function heal(flat, src, W, H, {fix = true, hard = false, only = -1} = {}){
    const out = flat.slice(), left = []; let fixed = 0, first = flat.findIndex(i => i.type === "scene");
    const always = first > 0 ? flat.slice(0, first).filter(i => i.type === "cast") : [];
    for (const [a, b] of parts(flat)){
      const lead = a > 0 && always.length ? always : [], n = lead.length, mySrc = [...lead, ...src.slice(a, b)], list0 = [...lead, ...flat.slice(a, b)]; if (!list0.some(isLine) || only >= 0 && !(only >= a && only < b)) continue;
      const key = JSON.stringify([W, H, fix, hard, list0, mySrc]); let got = !hard && memo.get(key);
      if (!got){
        const mine = (i, k) => !hard && mySrc[i]?.[k] !== undefined && mySrc[i][k] !== "", home = list0[n]?.type === "scene" ? n : 0, weigh = l => l.reduce((s, x) => s + (["stuck", "edge", "front"].includes(x.kind) ? 3 : 1), 0);
        let list = list0, bad = look(list, W, H, mySrc); const start = bad.length, stuck = new Set();
        if (fix) for (let round = 0; round < 8 && bad.length; round++){
          const b1 = bad.find(x => !stuck.has(x.kind + x.index + (x.prop ?? ""))); if (!b1) break; let best = null, w = weigh(bad), count = 0;
          for (const l of tries(list, {...b1, sceneAt:home}, mine, W, H)){ if (++count > 40) break; const more = look(l, W, H, l.map((x, i) => ({...mySrc[i], action:mySrc[i]?.action && x.action}))), v = weigh(more); if (v < w){ w = v; best = [l, more]; if (!v) break; } }
          if (best) [list, bad] = best; else stuck.add(b1.kind + b1.index + (b1.prop ?? ""));
        }
        got = {list, bad, fixed:Math.max(0, start - bad.length)}; if (!hard){ if (memo.size >= 120) memo.delete(memo.keys().next().value); memo.set(key, got); }
      }
      got.list.slice(n).forEach((x, i) => { out[a + i] = x; }); fixed += got.fixed; for (const x of got.bad) if (x.index >= n) left.push({...x, index:x.index - n + a, text:(x.who ? x.who + ": " : "") + SAY[x.kind]});
    }
    return {list:out.map(x => ({...x})), left, fixed};
  }
  // "ठीक करो" बटन: जो बदला वही यूज़र की कहानी में लिख देना
  function repair(flat, src, W, H, index){
    const r = heal(flat, src, W, H, {hard:true, only:index}); let n = 0;
    r.list.forEach((x, i) => { for (const k of ["action", "cam", "also", "pos", "props"]) if (JSON.stringify(x[k]) !== JSON.stringify(flat[i][k])){ n++; if (x[k] === undefined || x[k] === ""){ if (k === "action" || k === "cam") src[i][k] = "none"; else delete src[i][k]; } else src[i][k] = JSON.parse(JSON.stringify(x[k])); } });
    return n;
  }
  return {heal, repair, look, SAY};
})();
