"use strict";
/* ऑडियो इंजन: Piper की हिंदी आवाज़ ब्राउज़र के अंदर ही बनाता है, और उसे चित्र के साथ मिलाकर चलाता है।
   आवाज़ के मॉडल पहली बार इंटरनेट से आते हैं, फिर इसी ब्राउज़र में सेव रहते हैं। */
const AudioEngine = (() => {
  const HF = "https://huggingface.co/rhasspy/piper-voices/resolve/main/hi/hi_IN/";
  const PIPER = "https://cdn.jsdelivr.net/npm/@diffusionstudio/piper-wasm@1.0.0/build/";
  const ORT = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.20.1/dist/";
  const VOICES = [
    ["hi_IN-priyamvada-medium", "प्रियंवदा (महिला)", "priyamvada/medium/"],
    ["hi_IN-pratham-medium", "प्रथम (पुरुष)", "pratham/medium/"],
    ["hi_IN-rohan-medium", "रोहन (पुरुष)", "rohan/medium/"],
  ];
  const FPS = 50;

  /* ---- फ़ाइलें लाना और सेव रखना ---- */
  const db = new Promise(res => {
    try {
      const r = indexedDB.open("stickman-voices", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("files");
      r.onsuccess = () => res(r.result); r.onerror = () => res(null);
    } catch { res(null); }
  });
  const store = async (mode, f) => {
    const d = await db; if (!d) return null;
    return new Promise(res => { try { const tx = d.transaction("files", mode), q = f(tx.objectStore("files")); q.onsuccess = () => res(q.result); q.onerror = tx.onabort = () => res(null); } catch { res(null); } });
  };
  async function file(url, onBytes){
    const old = await store("readonly", s => s.get(url));
    if (old) return old.arrayBuffer();
    let r;
    try { r = await fetch(url); } catch { throw new Error("आवाज़ की फ़ाइल डाउनलोड नहीं हुई। इंटरनेट चेक करके फिर कोशिश करो।"); }
    if (!r.ok) throw new Error(`आवाज़ की फ़ाइल नहीं मिली (${r.status})। थोड़ी देर बाद कोशिश करो।`);
    const total = +r.headers.get("content-length") || 0, rd = r.body.getReader(), parts = []; let got = 0;
    for (;;){ const {done, value} = await rd.read(); if (done) break; parts.push(value); got += value.length; onBytes && onBytes(got, total); }
    const blob = new Blob(parts);
    await store("readwrite", s => s.put(blob, url));
    return blob.arrayBuffer();
  }

  /* ---- आवाज़ बनाने वाला वर्कर (पेज अटके नहीं इसलिए अलग) ---- */
  function workerMain(){
    let ort, phonWasm, phonData; const models = {};
    const phonemize = text => new Promise((res, rej) => {
      const out = [];
      createPiperPhonemize({
        print: s => out.push(s), printErr: s => /error/i.test(s) && rej(new Error(s)),
        wasmBinary: phonWasm, getPreloadedPackage: () => phonData, locateFile: f => f,
      }).then(m => { m.callMain(["-l", "hi", "--input", JSON.stringify([{text}]), "--espeak_data", "/espeak-ng-data"]); res(out.map(s => JSON.parse(s))); }).catch(rej);
    });
    const jobs = {
      async init(d){
        importScripts(d.ort + "ort.wasm.min.js", d.piper + "piper_phonemize.js");
        ort = self.ort; ort.env.wasm.wasmPaths = d.ort; ort.env.wasm.numThreads = 1;
        phonWasm = d.wasm; phonData = d.data;
      },
      async model(d){ models[d.id] = {cfg:d.cfg, s:await ort.InferenceSession.create(d.onnx, {executionProviders:["wasm"]})}; },
      async say(d){
        const {cfg, s} = models[d.id], map = cfg.phoneme_id_map, inf = cfg.inference;
        const chunks = [];
        for (const sent of await phonemize(d.text)){
          const ids = [...map["^"], ...map["_"]];
          for (const p of sent.phonemes) if (map[p]) ids.push(...map[p], ...map["_"]);
          ids.push(...map["$"]);
          if (ids.length < 5) continue;
          const r = await s.run({
            input: new ort.Tensor("int64", BigInt64Array.from(ids, BigInt), [1, ids.length]),
            input_lengths: new ort.Tensor("int64", BigInt64Array.from([BigInt(ids.length)]), [1]),
            scales: new ort.Tensor("float32", Float32Array.from([inf.noise_scale, inf.length_scale * d.stretch, inf.noise_w]), [3]),
          });
          chunks.push(r[s.outputNames[0]].data);
        }
        const pcm = new Float32Array(chunks.reduce((n, c) => n + c.length, 0)); let o = 0;
        for (const c of chunks){ pcm.set(c, o); o += c.length; }
        return {pcm, rate:cfg.audio.sample_rate};
      },
    };
    let queue = Promise.resolve();
    self.onmessage = ({data:d}) => { queue = queue.then(async () => {
      try { const r = await jobs[d.job](d); self.postMessage({n:d.n, r}, r && r.pcm ? [r.pcm.buffer] : []); }
      catch (e){ self.postMessage({n:d.n, err:String(e && e.message || e)}); }
    }); };
  }
  let worker, seq = 0, ready = null; const waiting = {}, loaded = {};
  function call(job, d, move = []){
    if (!worker){
      worker = new Worker(URL.createObjectURL(new Blob([`(${workerMain})()`], {type:"text/javascript"})));
      worker.onmessage = ({data:m}) => { const w = waiting[m.n]; delete waiting[m.n]; m.err ? w[1](new Error(m.err)) : w[0](m.r); };
      worker.onerror = e => { for (const n in waiting){ waiting[n][1](new Error(e.message || "worker")); delete waiting[n]; } };
    }
    return new Promise((res, rej) => { const n = ++seq; waiting[n] = [res, rej]; worker.postMessage({job, n, ...d}, move); });
  }
  const mb = (what, note) => (got, total) => note(total ? `${what} डाउनलोड हो रही है: ${Math.round(got / total * 100)}%` : `${what} डाउनलोड हो रही है: ${Math.round(got / 1e6)} MB`);
  function init(note){
    return ready ||= (async () => {
      const [wasm, data] = await Promise.all([file(PIPER + "piper_phonemize.wasm"), file(PIPER + "piper_phonemize.data", mb("हिंदी बोलने वाली फ़ाइल", note))]);
      await call("init", {ort:ORT, piper:PIPER, wasm, data}, [wasm, data]);
    })().catch(e => { ready = null; throw e; });
  }
  function model(id, note){
    return loaded[id] ||= (async () => {
      const v = VOICES.find(x => x[0] === id), base = HF + v[2] + id + ".onnx";
      const cfg = JSON.parse(new TextDecoder().decode(await file(base + ".json")));
      const onnx = await file(base, mb(v[1] + " की आवाज़", note));
      note("आवाज़ तैयार हो रही है…");
      await call("model", {id, cfg, onnx}, [onnx]);
    })().catch(e => { delete loaded[id]; throw e; });
  }

  /* ---- क्लिप ---- */
  const clips = new Map();
  const keyOf = s => [s.voice, s.pitch, s.speed, s.text].join("|");
  const clip = s => clips.get(keyOf(s)) || null;
  function envelope(pcm, rate){
    const n = Math.ceil(pcm.length / rate * FPS), w = rate / FPS, raw = new Float32Array(n);
    for (let i = 0; i < n; i++){ let s = 0, a = Math.floor(i * w), b = Math.min(pcm.length, Math.floor((i + 1) * w)); for (let j = a; j < b; j++) s += pcm[j] * pcm[j]; raw[i] = Math.sqrt(s / Math.max(1, b - a)); }
    const peak = [...raw].sort((a, b) => a - b)[Math.floor(n * .92)] || 1;
    const env = raw.map(x => Math.min(1, x / peak)), slow = env.map((_, i) => { let s = 0, k = 0; for (let j = Math.max(0, i - 10); j <= Math.min(n - 1, i + 10); j++){ s += env[j]; k++; } return s / k; });
    return {env, slow};
  }
  const pick = (a, t) => { const x = t * FPS, i = Math.floor(x), p = a[Math.min(a.length - 1, i)] || 0, q = a[Math.min(a.length - 1, i + 1)] || 0; return p + (q - p) * (x - i); };
  const level = (c, t) => { const v = pick(c.env, t); return v < .12 ? 0 : v; };
  const power = (c, t) => pick(c.slow, t);
  async function make(s, note){
    if (clip(s)) return clip(s);
    await init(note); await model(s.voice, note);
    // आवाज़ को पतला/भारी करने से रफ़्तार बदलती है, इसलिए उतना ही पहले से धीमा/तेज़ बनाते हैं।
    const {pcm, rate} = await call("say", {id:s.voice, text:s.text, stretch:s.pitch / s.speed});
    if (!pcm.length) return null;
    const r = Math.round(rate * s.pitch), buffer = new AudioBuffer({length:pcm.length, sampleRate:r, numberOfChannels:1});
    buffer.copyToChannel(pcm, 0);
    const c = {buffer, dur:buffer.duration, ...envelope(pcm, r)};
    clips.set(keyOf(s), c);
    return c;
  }

  /* ---- चलाना ---- */
  let ctx, live = [];
  const context = () => { ctx ||= new AudioContext(); if (ctx.state === "suspended") ctx.resume(); return ctx; };
  const stop = () => { live.forEach(n => { try { n.stop(); } catch {} }); live = []; };
  function start(T, from, record){
    const a = context(); stop();
    const dest = record ? a.createMediaStreamDestination() : null, base = a.currentTime + .12;
    for (const b of T.beats) if (b.clip){
      const at = b.t0 + Story.LEAD - from; if (at + b.clip.dur <= 0) continue;
      const n = a.createBufferSource(); n.buffer = b.clip.buffer; n.connect(a.destination); if (dest) n.connect(dest);
      n.start(base + Math.max(0, at), Math.max(0, -at)); live.push(n);
    }
    return {clock:() => from + Math.max(0, a.currentTime - base), track:dest && dest.stream.getAudioTracks()[0], pause:() => a.suspend(), resume:() => a.resume()};
  }
  function preview(c){ const a = context(); stop(); const n = a.createBufferSource(); n.buffer = c.buffer; n.connect(a.destination); n.start(); live.push(n); }
  return {VOICES, FPS, clip, make, level, power, start, stop, preview, unlock:context};
})();
