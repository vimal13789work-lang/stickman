"use strict";
/* मूवी इंजन: कहानी को हिस्सों में बाँटता है, हर हिस्सा बनाकर इसी ब्राउज़र में सेव करता है, और आख़िर में सबको जोड़कर एक MP4 देता है।
   यहाँ वीडियो रिकॉर्ड नहीं होता, फ़्रेम सीधे बनते हैं। इसलिए लंबाई से कम समय में बन सकता है और फ़्रेम नहीं छूटते। */
const MovieEngine = (() => {
  const RATE = 48000, VERSION = "11", PREFIX = "movie:", STEP = 5; // STEP: इतने सेकंड का टुकड़ा बनते ही सेव
  const supported = () => typeof VideoEncoder === "function" && typeof AudioEncoder === "function" && typeof Mp4Muxer === "object";
  const hash = s => { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < s.length; i++){ const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } return (a >>> 0).toString(36) + (b >>> 0).toString(36); };

  /* ---- हिस्सों में बाँटना: जहाँ तक हो सके वहीं काटो जहाँ जगह बदलती है ---- */
  const guess = (b, speed) => b.type === "scene" && b.card ? 2.2 : b.type !== "line" || b.mute || !(b.who || b.say) ? 0 : Math.max(b.say ? Math.max(1.3, [...b.say].length * .085 / (speed * (b.rate || 1))) : 0, b.action ? 2 : 0) + .57 + (b.pause || 0);
  function split(items, minutes, speed){
    const goal = minutes * 60, total = items.reduce((n, b) => n + guess(b, speed), 0);
    const count = total <= goal * 1.25 ? 1 : Math.ceil(total / goal), size = total / count, parts = [];
    let cur = [], t = 0, scene = null, everywhere = [], cast = [], started = false, cut = -1, cutT = 0;
    const flush = n => {
      const head = cur.slice(0, n), rest = cur.slice(n); parts.push({items:head, est:head.reduce((s, b) => s + guess(b, speed), 0)});
      // कटने के बाद भी वही जगह और वही चुपचाप खड़े लोग रहें
      const sc = head.filter(b => b.type === "scene").pop(), last = sc ? head.lastIndexOf(sc) : -1;
      const people = head.slice(last + 1).filter(b => b.type === "cast"), lead = parts.length === 1 ? head.slice(0, Math.max(0, head.findIndex(b => b.type === "scene"))).filter(b => b.type === "cast") : [];
      if (parts.length === 1) everywhere = lead;
      const begins = rest[0] && rest[0].type === "scene";
      cur = [...everywhere, ...(begins || !sc ? [] : [{...sc, trans:""}, ...people.filter(p => !everywhere.includes(p))]), ...rest];
      t = cur.reduce((s, b) => s + guess(b, speed), 0); cut = -1;
    };
    for (const b of items){
      if (b.type === "scene" && t > size * .65 && parts.length < count - 1) cut = cur.length;
      cur.push(b); t += guess(b, speed);
      if (parts.length < count - 1 && ((cut >= 0 && t >= size) || t >= size * 1.3)) flush(cut >= 0 ? cut : cur.length);
    }
    if (cur.some(b => b.type === "line")) parts.push({items:cur, est:t}); else if (parts.length) parts[parts.length - 1].items.push(...cur);
    return parts;
  }

  /* ---- एनकोडर ---- */
  // setTimeout छुपे टैब में धीमा हो जाता है, ये नहीं होता
  const chan = new MessageChannel(), wakes = []; chan.port1.onmessage = () => wakes.shift()();
  const breathe = () => new Promise(r => { wakes.push(r); chan.port2.postMessage(0); });
  async function configs(set, W, H){
    const fps = +set.fps, big = +set.quality > 1, base = {width:W, height:H, framerate:fps, bitrate:Math.round((big ? 5e6 : 2.6e6) * (fps > 30 ? 1.4 : 1)), avc:{format:"avc"}};
    let video, audio;
    /* CFG */
    for (const codec of ["avc1.4d002a", "avc1.64002a", "avc1.42e02a", "avc1.42e01f"]){ const c = {...base, codec}; if ((await VideoEncoder.isConfigSupported(c).catch(() => ({}))).supported){ video = c; break; } }
    for (const codec of ["mp4a.40.2", "opus"]){ const c = {codec, sampleRate:RATE, numberOfChannels:2, bitrate:160e3}; if ((await AudioEncoder.isConfigSupported(c).catch(() => ({}))).supported){ audio = c; break; } }
    return video && audio ? {video, audio} : null;
  }
  // हर टुकड़ा: [ऑडियो?, key?, समय, अवधि, लंबाई] + डेटा
  function writer(){
    const blobs = []; let held = [], size = 0;
    return {
      add(kind, chunk, limit){
        if (chunk.timestamp >= limit) return;
        const h = new DataView(new ArrayBuffer(22)), d = new Uint8Array(chunk.byteLength); chunk.copyTo(d);
        h.setUint8(0, kind); h.setUint8(1, chunk.type === "key" ? 1 : 0); h.setFloat64(2, chunk.timestamp); h.setFloat64(10, chunk.duration || 0); h.setUint32(18, d.length);
        held.push(h.buffer, d); size += d.length + 22;
        if (size > 8e6){ blobs.push(new Blob(held)); held = []; size = 0; }
      },
      done:() => new Blob([...blobs, ...held]),
    };
  }
  async function feed(ae, buf, signal, fail){
    const l = buf.getChannelData(0), r = buf.getChannelData(Math.min(1, buf.numberOfChannels - 1));
    for (let i = 0; i < l.length; i += 9600){
      const n = Math.min(9600, l.length - i), d = new Float32Array(n * 2); d.set(l.subarray(i, i + n)); d.set(r.subarray(i, i + n), n);
      const a = new AudioData({format:"f32-planar", sampleRate:RATE, numberOfFrames:n, numberOfChannels:2, timestamp:Math.round(i / RATE * 1e6), data:d});
      ae.encode(a); a.close(); if (i % 96000 === 0){ await breathe(); if (fail()) throw fail(); if (signal.aborted) return false; }
    }
    await ae.flush(); return true;
  }
  const keepMeta = meta => (kind, m) => { if (m && m.decoderConfig && !meta[kind]){ const {description, ...c} = m.decoderConfig; meta[kind] = {...c, ...(description ? {description:[...new Uint8Array(description.buffer || description, description.byteOffset || 0, description.byteLength)]} : {})}; } };
  /* शुरू या आख़िर में जुड़ने वाला अपना वीडियो: उसे भी इसी नाप और फ़्रेम में बदलते हैं, तभी सब एक फ़ाइल में जुड़ता है */
  async function film(id, {set, conf, loud, signal, on}){
    const file = await Assets.read(id); if (!file) throw new Error("इंट्रो या आउट्रो वाला वीडियो नहीं मिला। दिखावट में उसे फिर से चुनो या हटाओ।");
    const v = document.createElement("video"), u = URL.createObjectURL(file); v.muted = true; v.playsInline = true; v.preload = "auto"; v.src = u; let ve = null, ae = null, fail = null;
    try {
      await new Promise((ok, no) => { v.onloadeddata = ok; v.onerror = () => no(new Error("इंट्रो या आउट्रो वाला वीडियो नहीं खुला। MP4 फ़ाइल चुनो।")); });
      const fps = +set.fps, frames = Math.max(1, Math.floor(Math.min(60, v.duration) * fps)), limit = frames / fps * 1e6, meta = {}, init = keepMeta(meta), out = writer(), {width:w, height:h} = conf.video, cv = document.createElement("canvas"); cv.width = w; cv.height = h; const c = cv.getContext("2d", {alpha:false}), k = Math.min(w / v.videoWidth, h / v.videoHeight), vw = v.videoWidth * k, vh = v.videoHeight * k;
      if (loud){
        const ac = new OfflineAudioContext(2, Math.ceil(limit / 1e6 * RATE), RATE); let b = null; try { b = await ac.decodeAudioData(await file.arrayBuffer()); } catch {} if (b){ const s = ac.createBufferSource(); s.buffer = b; s.connect(ac.destination); s.start(); }
        ae = new AudioEncoder({output:(x, m) => { init("audio", m); out.add(1, x, limit); }, error:e => { fail = e; }}); ae.configure(conf.audio); if (!await feed(ae, await ac.startRendering(), signal, () => fail)) return null;
      }
      ve = new VideoEncoder({output:(x, m) => { init("video", m); out.add(0, x, limit); }, error:e => { fail = e; }}); ve.configure(conf.video);
      for (let f = 0; f < frames; f++){
        await new Promise(ok => { let t = setTimeout(ok, 1500); v.onseeked = () => { clearTimeout(t); ok(); }; v.currentTime = Math.min(v.duration - .001, (f + .5) / fps); });
        c.fillStyle = "#000"; c.fillRect(0, 0, w, h); c.drawImage(v, (w - vw) / 2, (h - vh) / 2, vw, vh); const x = new VideoFrame(cv, {timestamp:Math.round(f / fps * 1e6), duration:Math.round(1e6 / fps)}); ve.encode(x, {keyFrame:f % (fps * STEP) === 0}); x.close(); if (fail) throw fail; if (signal.aborted) return null; if (f % 15 === 0) on(f / frames, cv);
      }
      await ve.flush(); if (fail) throw fail; return {blob:out.done(), meta, dur:limit / 1e6, cues:[], marks:[]};
    } finally { for (const e of [ve, ae]) if (e && e.state !== "closed") e.close(); v.src = ""; URL.revokeObjectURL(u); }
  }
  /* वीडियो 5-5 सेकंड के टुकड़ों में बनता है और हर टुकड़ा बनते ही सेव होता है। आवाज़ पूरे हिस्से की एक साथ बनती है,
     नहीं तो हर जोड़ पर आवाज़ में खटका आता। */
  async function encode({T, P, set, conf, loud, onFrame, signal, key}){
    const fps = +set.fps, frames = Math.max(1, Math.round(T.total * fps)), limit = frames / fps * 1e6, meta = {}; let out = writer(), fail = null;
    const size = fps * STEP, count = Math.ceil(frames / size), mark = `${key}:s:${hash(JSON.stringify([frames, T.beats.map(b => [b.t0, b.dur]), T.bar, T.song, T.cont, T.more]))}:`, old = await Assets.get(mark + "meta"), segs = [];
    if (old) try { meta.video = JSON.parse(await old.text()); } catch {}
    const init = (kind, m) => { if (m && m.decoderConfig && !meta[kind]){ const {description, ...c} = m.decoderConfig; meta[kind] = {...c, ...(description ? {description:[...new Uint8Array(description.buffer || description, description.byteOffset || 0, description.byteLength)]} : {})}; } };
    const ve = new VideoEncoder({output:(c, m) => { init("video", m); out.add(0, c, limit); }, error:e => { fail = e; }}); ve.configure(conf.video);
    const cv = document.createElement("canvas"); cv.width = conf.video.width; cv.height = conf.video.height; const ctx = cv.getContext("2d", {alpha:false, willReadFrequently:true}); // फ़्रेम सीधे मेमोरी में बनें तो एनकोडर को दोगुनी तेज़ी से मिलते हैं;
    let ae = null;
    try {
      if (loud){
        const sound = await AudioEngine.mix(T, P, limit / 1e6, RATE); if (signal.aborted) return null;
        ae = new AudioEncoder({output:(c, m) => { init("audio", m); out.add(1, c, limit); }, error:e => { fail = e; }}); ae.configure(conf.audio);
        if (!await feed(ae, sound, signal, () => fail)) return null;
      }
      const sound = out.done();
      for (let s = 0; s < count; s++){
       const from = s * size, to = Math.min(frames, from + size), had = meta.video && await Assets.get(mark + s);
       if (had){ segs.push(had); onFrame(to / frames, null, [s + 1, count, 0]); if (signal.aborted) return null; continue; }
       out = writer();
       for (let f = from; f < to; f++){
        GraphicsEngine.render(ctx, T, f / fps, set);
        const v = new VideoFrame(cv, {timestamp:Math.round(f / fps * 1e6), duration:Math.round(1e6 / fps)});
        ve.encode(v, {keyFrame:f === from}); v.close();
        if (f % 4 === 0 || ve.encodeQueueSize > 6) do { await breathe(); } while (ve.encodeQueueSize > 6 && !fail);
        if (fail) throw fail; if (signal.aborted) return null;
        if (f % 15 === 0) onFrame((f + 1) / frames, cv, [s, count, (f - from + 1) / (to - from)]);
       }
       await ve.flush(); if (fail) throw fail;
       const b = out.done(); if (!old && !s || !await Assets.get(mark + "meta")) await Assets.put(mark + "meta", new Blob([JSON.stringify(meta.video)]));
       segs.push(await Assets.put(mark + s, b) && await Assets.get(mark + s) || b); onFrame(to / frames, cv, [s + 1, count, 0]);
      }
      return {blob:new Blob([sound, ...segs]), meta, dur:limit / 1e6};
    } finally { for (const e of [ve, ae]) if (e && e.state !== "closed") e.close(); cv.width = cv.height = 0; }
  }

  /* ---- जोड़ना: बने हुए हिस्से बिना दोबारा बनाए एक MP4 में ---- */
  function disk(){ // बड़ी फ़ाइल मेमोरी में नहीं भरती: भरे हुए टुकड़े Blob बन जाते हैं; पहला खुला रहता है क्योंकि उसका शुरुआती हिस्सा आख़िर में बदलता है
    const B = 16 << 20, blocks = []; let end = 0;
    return {
      write(data, pos){
        while (data.length){
          const i = Math.floor(pos / B), o = pos % B, n = Math.min(B - o, data.length); let b = blocks[i];
          if (!b) b = blocks[i] = new Uint8Array(B);
          if (b instanceof Blob) throw new Error("block closed");
          b.set(data.subarray(0, n), o); data = data.subarray(n); pos += n; end = Math.max(end, pos);
        }
        for (let i = 1; i < Math.floor(end / B) - 1; i++) if (!(blocks[i] instanceof Blob)) blocks[i] = new Blob([blocks[i]]);
      },
      done:() => { const last = Math.floor((end - 1) / B); return new Blob(blocks.map((b, i) => b instanceof Blob || i < last ? b : b.subarray(0, end - i * B)), {type:"video/mp4"}); },
    };
  }
  const cfg = m => ({decoderConfig:{...m, ...(m.description ? {description:new Uint8Array(m.description)} : {})}});
  async function join(parts, conf, onProgress = () => {}, signal){
    const first = parts[0].meta, d = disk();
    const mux = new Mp4Muxer.Muxer({target:new Mp4Muxer.StreamTarget({onData:(x, p) => d.write(x, p)}), fastStart:false, firstTimestampBehavior:"offset",
      video:{codec:"avc", width:conf.video.width, height:conf.video.height}, ...(first.audio ? {audio:{codec:conf.audio.codec === "opus" ? "opus" : "aac", numberOfChannels:2, sampleRate:RATE}} : {})});
    const total = parts.reduce((n, p) => n + p.blob.size, 0); let base = 0, read = 0; const sent = {};
    for (const p of parts){
      // एनकोडर पहले पूरा ऑडियो देता है फिर वीडियो; फ़ाइल में दोनों समय के हिसाब से साथ साथ चाहिए
      const index = [[], []], CH = 4 << 20; let pos = 0, buf = new Uint8Array(0), at = 0;
      const need = async n => { if (pos + n > at + buf.length || pos < at){ at = pos; buf = new Uint8Array(await p.blob.slice(pos, pos + Math.max(n, CH)).arrayBuffer()); } return buf.subarray(pos - at, pos - at + n); };
      while (pos < p.blob.size){ const h = await need(22), v = new DataView(h.buffer, h.byteOffset, 22), n = v.getUint32(18); index[v.getUint8(0)].push([v.getFloat64(2), v.getFloat64(10), v.getUint8(1), pos + 22, n]); pos += 22 + n; }
      const reader = () => { let at = 0, buf = new Uint8Array(0); return async (o, n) => { if (o < at || o + n > at + buf.length){ at = o; buf = new Uint8Array(await p.blob.slice(o, o + Math.max(n, CH)).arrayBuffer()); } return buf.slice(o - at, o - at + n); }; };
      const rd = [reader(), reader()], i = [0, 0];
      while (i[0] < index[0].length || i[1] < index[1].length){
        if (signal && signal.aborted) return null;
        const k = i[1] >= index[1].length || (i[0] < index[0].length && index[0][i[0]][0] <= index[1][i[1]][0]) ? 0 : 1, [t, dur, key, o, n] = index[k][i[k]++], data = await rd[k](o, n);
        mux[k ? "addAudioChunkRaw" : "addVideoChunkRaw"](data, key ? "key" : "delta", Math.round(base + t), dur, sent[k] ? undefined : cfg(k ? first.audio : first.video)); sent[k] = 1;
        read += n; if ((i[0] + i[1]) % 600 === 0){ onProgress(read / total); await breathe(); }
      }
      base += Math.round(p.dur * 1e6);
    }
    mux.finalize(); return d.done();
  }

  /* ---- पूरा काम ---- */
  const keyOf = (part, i, n, set, looks, conf, salt) => PREFIX + hash(JSON.stringify([VERSION, part.items, i === 0, i === n - 1, Object.fromEntries(Object.entries(set).filter(([k]) => !["loop", "dark", "tl", "v", "introvid", "outrovid"].includes(k))), looks, conf.video, conf.audio.codec, salt]));
  async function saved(key){
    const m = await Assets.get(key + ":meta"), b = m && await Assets.get(key); if (!b) return null;
    try { return {...JSON.parse(await m.text()), blob:b}; } catch { return null; }
  }
  async function clear(except = []){ for (const k of await Assets.keys(PREFIX)) if (!except.some(e => k.startsWith(e))) await Assets.del(k); }

  /* o = {items, set, W, H, minutes, voiceOf, looksOf, on(state), signal}
     on() को हर हिस्से की हालत मिलती है: wait | voice | draw | done */
  async function run(o){
    const {set, signal} = o; Story.tie(o.items); const q = +set.quality, conf = await configs(set, o.W * q, o.H * q); if (!conf) return {unsupported:true};
    const parts = split(o.items, o.minutes, +set.speed); for (const p of parts) Story.tie(p.items); const n = parts.length, sum = parts.reduce((s, p) => s + p.est, 0) || 1;
    const loud = (set.sound && o.items.some(b => b.type === "line")) || set.music !== "none" || set.autosfx || set.ambience || o.items.some(b => b.sfx || b.music);
    parts.forEach((p, i) => { p.key = keyOf(p, i, n, set, o.looksOf(p.items), conf, o.salt || ""); p.state = "wait"; p.frac = 0; });
    for (const p of parts){ const s = await saved(p.key); if (s){ p.made = s; p.state = "done"; p.frac = 1; } }
    const show = () => o.on({parts, n}); show();
    let music = 0, bar = 0, song = 0;
    for (let i = 0; i < n; i++){
      const p = parts[i], share = p.est / sum;
      if (!p.made){
        p.state = "voice"; show();
        const specs = set.sound ? p.items.filter(o.speaks).map(o.voiceOf) : [], fresh = specs.filter(s => !AudioEngine.clip(s));
        await AudioEngine.makeAll(specs, (k, m, note) => { p.frac = m ? k / m * .5 : 0; p.note = note; show(); }, signal); if (signal.aborted) return null;
        const T = Story.timeline(p.items, {W:o.W, H:o.H, cast:CharacterEngine.resolve, clipOf:b => set.sound && o.speaks(b) ? AudioEngine.clip(o.voiceOf(b)) : null, speed:+set.speed,
          intro:i === 0 && set.title ? 2.4 : 0, outro:i === n - 1 && set.outro ? 2.6 : 0, tail:i === n - 1 ? .5 : 0});
        const next = parts[i + 1] && parts[i + 1].items.find(b => b.type === "scene"), begins = parts[i + 1] && parts[i + 1].items[0] === next;
        Object.assign(T, {cont:i > 0, after:begins ? next : null, more:i < n - 1, bar:[bar, bar + share], song});
        const P = await AudioEngine.prepare(T, set);
        await Promise.all([CharacterEngine.photosReady(T.cast), ...[...new Set(T.beats.flatMap(b => [...Object.values(b.mount), ...Object.values(b.form).map(f => (CharacterEngine.get(f) || CharacterEngine.guess(f))?.beast)]))].map(RealCast.readyBeast), T.beats.some(b => b.place.crowd) && RealCast.readyCrowd(), ...[...new Set(T.beats.map(b => b.place.ride).filter(Boolean))].map(Rides.ready), ...T.beats.flatMap(b => b.place.props || []).map(q => RealCast.readyThing(q.climb && !q.tiny ? "climbtree" : q.k)), ...[...new Set(T.beats.flatMap(b => [b.sail && "boat", ...(Object.values(b.sit1 || {}).some(Boolean) ? ["rocks", "chairs~4"] : []), ...Object.values(b.segs).flat().map(s => ({climb:"climbkit", push:"box", pull:"box", hide:"bush", type:"table", knock:"doors", drive:"motor~3", football:"football", row:"boat"})[s.a])]))].filter(Boolean).map(RealCast.readyThing), Assets.ready(set.logo), SceneEngine.ready(p.items, set), ...p.items.map(b => Assets.ready(b.bg))]);
        p.state = "draw"; p.note = ""; show();
        const r = await encode({T, P, set, conf, loud, signal, key:p.key, onFrame:(f, cv, segs) => { p.frac = .5 + f * .5; p.segs = segs; o.on({parts, n, frame:cv}); }}); if (!r) return null;
        const cues = T.beats.filter(b => b.say).map(b => [b.t0 + Story.LEAD, b.t0 + Story.LEAD + b.talk, b.who, b.say]);
        const marks = T.beats.filter((b, k) => b.first && (!k || T.beats[k - 1].place !== b.place)).map(b => [b.t0, b.place.card || Story.label(Story.SCENES, b.place.scene) || "", b.place.trans === "" && i > 0 && b === T.beats[0]]);
        p.made = {meta:r.meta, dur:r.dur, cues, marks, blob:r.blob};
        { // सेव होने के बाद मेमोरी वाली कॉपी छोड़कर डिस्क वाली पकड़ो
          const ok = await Assets.put(p.key, r.blob) && await Assets.put(p.key + ":meta", new Blob([JSON.stringify({meta:r.meta, dur:r.dur, cues, marks})]));
          if (ok) p.made = await saved(p.key) || p.made; else p.unsaved = true;
          if (ok){ for (const k of await Assets.keys(p.key + ":s:")) await Assets.del(k); }
          if (n > 1) AudioEngine.forget(fresh);
        }
        p.state = "done"; p.frac = 1; show();
      }
      bar += share; song += p.made.dur;
    }
    const ends = [null, null];
    for (const [k, id] of [[0, set.introvid], [1, set.outrovid]]) if (id){
      const key = PREFIX + hash(JSON.stringify([VERSION, "film", id, conf.video, conf.audio.codec, loud])); let m = await saved(key);
      if (!m){ m = await film(id, {set, conf, loud, signal, on:(f, cv) => o.on({parts, n, joining:0, frame:cv, film:f})}); if (!m) return null; if (await Assets.put(key, m.blob)) await Assets.put(key + ":meta", new Blob([JSON.stringify({meta:m.meta, dur:m.dur, cues:[], marks:[]})])); }
      ends[k] = {key, made:m};
    }
    const line = [ends[0], ...parts, ends[1]].filter(Boolean);
    o.on({parts, n, joining:0});
    const blob = await join(line.map(p => p.made), conf, f => o.on({parts, n, joining:f}), signal); if (!blob) return null;
    let at = 0, a2 = 0; const marks = line.flatMap(p => { const m = p.made.marks.filter(x => !x[2]).map(([a, s]) => [a + a2, s]); a2 += p.made.dur; return m; }), cues = line.flatMap(p => { const c = p.made.cues.map(([a, b, w, s]) => [a + at, b + at, w, s]); at += p.made.dur; return c; });
    return {blob, parts, conf, cues, marks, keys:line.map(p => p.key), dur:at};
  }
  const single = (part, conf) => join([part.made], conf);
  // सेव किए हिस्सों से पूरा वीडियो वापस बनाता है; कोई हिस्सा न मिले तो null
  async function rejoin(keys, conf, on){ const l = []; for (const k of keys){ const s = await saved(k); if (!s) return null; l.push(s); } return l.length ? join(l, conf, on) : null; }
  return {supported, split, run, single, clear, rejoin};
})();
