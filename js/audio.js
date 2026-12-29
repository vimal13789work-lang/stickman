"use strict";
/* ऑडियो इंजन: Piper और Kokoro की हिंदी आवाज़ ब्राउज़र के अंदर ही बनाता है, और उसे चित्र के साथ मिलाकर चलाता है।
   आवाज़ के मॉडल पहली बार इंटरनेट से आते हैं, फिर इसी ब्राउज़र में सेव रहते हैं। */
const AudioEngine = (() => {
  const HF = "https://huggingface.co/rhasspy/piper-voices/resolve/main/hi/hi_IN/";
  const PIPER = "https://cdn.jsdelivr.net/npm/@diffusionstudio/piper-wasm@1.0.0/build/";
  const ORT = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.20.1/dist/";
  const VOICES = [
    ["hi_IN-priyamvada-medium", "प्रियंवदा (महिला)", "priyamvada/medium/"],
    ["hi_IN-pratham-medium", "प्रथम (पुरुष)", "pratham/medium/"],
    ["hi_IN-rohan-medium", "रोहन (पुरुष)", "rohan/medium/"],
    ["kokoro-hf_alpha", "अल्फ़ा (महिला, Kokoro)"], ["kokoro-hf_beta", "बीटा (महिला, Kokoro)"], ["kokoro-hm_omega", "ओमेगा (पुरुष, Kokoro)"], ["kokoro-hm_psi", "साई (पुरुष, Kokoro)"],
  ];
  /* Kokoro (Apache 2.0): चारों आवाज़ें एक ही मॉडल से बनती हैं, हर आवाज़ की अपनी छोटी फ़ाइल है।
     नीचे मॉडल की वर्णमाला है: अक्षर की जगह ही उसका नंबर है। */
  const KHF = "https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/main/", KMODEL = {key:KHF + "onnx/model_quantized.onnx", size:92.4e6, urls:[KHF + "onnx/model_quantized.onnx"]};
  const KVOCAB = ["",";",":",",",".","!","?","","","—","…","\"","(",")","“","”"," ","̃","ʣ","ʥ","ʦ","ʨ","ᵝ","ꭧ","A","I","","","","","","O","","Q","","S","T","","","W","","Y","ᵊ","a","b","c","d","e","f","","h","i","j","k","l","m","n","o","p","q","r","s","t","u","v","w","x","y","z","ɑ","ɐ","ɒ","æ","","","β","ɔ","ɕ","ç","","ɖ","ð","ʤ","ə","","ɚ","ɛ","ɜ","","","ɟ","","ɡ","","","","","","","ɥ","","ɨ","ɪ","ʝ","","","","","","","ɯ","ɰ","ŋ","ɳ","ɲ","ɴ","ø","","ɸ","θ","œ","","","ɹ","","ɾ","ɻ","","ʁ","ɽ","ʂ","ʃ","ʈ","ʧ","","ʊ","ʋ","","ʌ","ɣ","ɤ","","χ","ʎ","","","","ʒ","ʔ","","","","","","","","ˈ","ˌ","ː","","","","ʰ","","ʲ","","","","","↓","","→","↗","↘","","","","ᵻ"];
  const isK = id => id.startsWith("kokoro-");
  // "सब Kokoro से" चुना हो तो Piper वाली आवाज़ की जगह उससे मिलती जुलती Kokoro आवाज़
  const twin = (id, pitch = 1) => isK(id) ? id : "kokoro-" + (id.includes("priyamvada") ? (pitch < 1 ? "hf_beta" : "hf_alpha") : id.includes("rohan") ? "hm_psi" : "hm_omega");
  const FPS = 50;

  /* ---- फ़ाइलें लाना ----
     हल्की आवाज़ें इसी प्रोजेक्ट के voices फ़ोल्डर से आती हैं, अच्छी वाली Piper के अपने पेज से। */
  const RAW = "https://raw.githubusercontent.com/vimal13789work-lang/stickman/main/voices/";
  const SITE = "https://stickman.privacy360.online/voices/";
  // पहले GitHub, वहाँ न मिले (जैसे रेपो प्राइवेट हो) तो अपनी साइट का voices फ़ोल्डर
  const own = name => [RAW + name, (/^http/.test(location.protocol) ? "voices/" : SITE) + name];
  const PHON = {key:"voices/espeak-hi-en", size:508222, urls:own("espeak-hi-en.data.gz"), gz:true}, WASM = {key:PIPER + "piper_phonemize.wasm", size:.7e6, urls:[PIPER + "piper_phonemize.wasm"]};
  // हल्की क्वालिटी में दो ही आवाज़ें हैं; रोहन की जगह प्रथम बोलता है
  const real = (id, q) => q === "light" && id.includes("rohan") ? "hi_IN-pratham-medium" : id;
  function voiceFiles(id, q){
    if (isK(id)){ const u = KHF + "voices/" + id.slice(7) + ".bin"; return [KMODEL, {key:u, size:522240, urls:[u]}]; }
    const v = VOICES.find(x => x[0] === id);
    if (q === "light"){ const n = v[2].split("/")[0] + "-light.onnx"; return [{key:"voices/" + n + ".json", size:5e3, urls:own(n + ".json")}, {key:"voices/" + n, size:18.6e6, urls:own(n)}]; }
    const u = HF + v[2] + id + ".onnx"; return [{key:u + ".json", size:5e3, urls:[u + ".json"]}, {key:u, size:63.2e6, urls:[u]}];
  }
  let abort = null;
  const cancel = () => abort && abort.abort();
  const STUCK = "डाउनलोड बीच में रुक गया। इंटरनेट चेक करके फिर से बटन दबाओ।";
  async function download(f, signal, onBytes){
    let last;
    for (const url of f.urls) try {
      const ctl = new AbortController(), stop = () => ctl.abort(); signal.addEventListener("abort", stop);
      let timer; const alive = () => { clearTimeout(timer); timer = setTimeout(() => { ctl.stuck = true; ctl.abort(); }, 40000); };
      try {
        alive(); const r = await fetch(url, {signal:ctl.signal});
        if (!r.ok) throw new Error(`आवाज़ की फ़ाइल नहीं मिली (${r.status})। थोड़ी देर बाद कोशिश करो।`);
        const rd = r.body.getReader(), parts = []; let got = 0;
        for (;;){ const {done, value} = await rd.read(); if (done) break; alive(); parts.push(value); got += value.length; onBytes(got); }
        let blob = new Blob(parts);
        const head = new Uint8Array(await blob.slice(0, 2).arrayBuffer());
        if (f.gz && head[0] === 0x1f && head[1] === 0x8b) blob = await new Response(blob.stream().pipeThrough(new DecompressionStream("gzip"))).blob();
        await Assets.put(f.key, blob); return;
      } catch (e){ if (signal.aborted) throw e; throw ctl.stuck ? new Error(STUCK) : /[\u0900-\u097f]/.test(e.message) ? e : new Error("आवाज़ की फ़ाइल डाउनलोड नहीं हुई। इंटरनेट चेक करके फिर से बटन दबाओ।"); }
      finally { clearTimeout(timer); signal.removeEventListener("abort", stop); }
    } catch (e){ last = e; if (signal.aborted) break; }
    throw last;
  }
  // जो फ़ाइलें इस ब्राउज़र में नहीं हैं, सिर्फ़ वही लाता है, और कुल कितना हुआ ये बताता है
  async function fetchFiles(specs, note){
    const all = new Map([WASM, PHON].map(f => [f.key, f])), miss = [];
    for (const s of specs) if (!s.rec) for (const f of voiceFiles(real(s.voice, s.q), s.q)) all.set(f.key, f);
    if (!specs.some(s => !s.rec)) return;
    for (const f of all.values()) if (!await Assets.get(f.key)) miss.push(f);
    if (!miss.length) return;
    const total = miss.reduce((n, f) => n + f.size, 0), got = miss.map(() => 0), mine = abort = new AbortController();
    const show = () => note(`आवाज़ पहली बार डाउनलोड हो रही है: ${Math.min(Math.round(total / 1e6), Math.round(got.reduce((a, b) => a + b, 0) / 1e6))} / ${Math.max(1, Math.round(total / 1e6))} MB`), tell = end => api.loading(got.reduce((a, b) => a + b, 0), total, end);
    show(); tell(); try { navigator.storage.persist(); } catch {} // ब्राउज़र जगह कम होने पर इन्हें न हटाए
    try { await Promise.all(miss.map((f, i) => download(f, mine.signal, n => { got[i] = n; show(); tell(); }))); }
    catch (e){ mine.abort(); throw e; } finally { tell(true); if (abort === mine) abort = null; }
  }
  const file = async f => { const b = await Assets.get(f.key); if (!b) throw new Error("आवाज़ की फ़ाइल नहीं मिली। फिर से बटन दबाओ।"); return b.arrayBuffer(); };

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
        ort = self.ort; ort.env.wasm.wasmPaths = d.ort; ort.env.wasm.numThreads = d.threads || 1;
        phonWasm = d.wasm; phonData = d.data;
      },
      async model(d){ models[d.id] = {cfg:d.cfg, s:await ort.InferenceSession.create(d.onnx, {executionProviders:["wasm"]})}; },
      async kokoro(d){ if (d.onnx) models.kokoro = {s:await ort.InferenceSession.create(d.onnx, {executionProviders:["wasm"]}), vocab:Object.fromEntries(d.vocab.map((c, i) => [c, i]).filter(x => x[0])), style:{}}; models.kokoro.style[d.id] = new Float32Array(d.style); },
      async sayK(d){
        const {s, vocab, style} = models.kokoro, st = style[d.id], chunks = [], RATE = 24000, [a, b, c] = s.inputNames;
        for (const sent of await phonemize(d.text)){
          const ph = sent.phonemes.join("").replace(/dʒ/g, "ʤ").replace(/tʃ/g, "ʧ").replace(/-/g, "").trim(), all = [...ph].map(x => vocab[x]).filter(x => x !== undefined);
          for (let o = 0; o < all.length; o += 500){
            const ids = all.slice(o, o + 500); if (ids.length < 2) continue; const row = Math.min(509, ids.length - 1) * 256;
            const r = await s.run({[a]:new ort.Tensor("int64", BigInt64Array.from([0, ...ids, 0], BigInt), [1, ids.length + 2]), [b]:new ort.Tensor("float32", st.slice(row, row + 256), [1, 256]), [c]:new ort.Tensor("float32", Float32Array.from([Math.max(.5, Math.min(2, 1 / d.stretch))]), [1])});
            // मॉडल आगे पीछे लंबी चुप्पी छोड़ता है, उसे काटकर वाक्यों के बीच थोड़ी सी रखते हैं
            const x = r[s.outputNames[0]].data; let i = 0, j = x.length - 1; while (i < j && Math.abs(x[i]) < .012) i++; while (j > i && Math.abs(x[j]) < .012) j--;
            if (chunks.length) chunks.push(new Float32Array(RATE * .2)); chunks.push(x.slice(Math.max(0, i - RATE * .04), Math.min(x.length, j + RATE * .1)));
          }
        }
        const pcm = new Float32Array(chunks.reduce((n, c) => n + c.length, 0)); let o = 0; for (const c of chunks){ pcm.set(c, o); o += c.length; }
        return {pcm, rate:RATE};
      },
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
  // एक से ज़्यादा वर्कर हों तो लंबी कहानी की आवाज़ें साथ साथ बनती हैं
  const pool = [], waiting = {}, KLANE = 3; let seq = 0; // Kokoro बड़ा मॉडल है, उसका अपना एक वर्कर
  function slot(i){
    if (pool[i]) return pool[i];
    const w = new Worker(URL.createObjectURL(new Blob([`(${workerMain})()`], {type:"text/javascript"})));
    w.onmessage = ({data:m}) => { const p = waiting[m.n]; delete waiting[m.n]; m.err ? p[1](new Error(m.err)) : p[0](m.r); };
    w.onerror = e => { for (const n in waiting) if (waiting[n][2] === i){ waiting[n][1](new Error(e.message || "worker")); delete waiting[n]; } };
    return pool[i] = {w, ready:null, loaded:{}};
  }
  const call = (i, job, d, move = []) => new Promise((res, rej) => { const n = ++seq; waiting[n] = [res, rej, i]; slot(i).w.postMessage({job, n, ...d}, move); });
  function init(i){
    const s = slot(i);
    return s.ready ||= (async () => { const [wasm, data] = await Promise.all([file(WASM), file(PHON)]); await call(i, "init", {ort:ORT, piper:PIPER, wasm, data, threads:i === KLANE && self.crossOriginIsolated ? Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 2) - 1)) : 1}, [wasm, data]); })().catch(e => { s.ready = null; throw e; });
  }
  function model(i, id, q, note){
    const {loaded} = slot(i);
    if (isK(id)) return loaded[id] ||= (async () => {
      loaded.kokoro ||= {}; const [m, v] = voiceFiles(id), first = !loaded.kokoro.on; loaded.kokoro.on = true;
      try { const style = await file(v), onnx = first ? await file(m) : null; if (first) note("आवाज़ तैयार हो रही है…"); await call(i, "kokoro", {id, style, onnx, vocab:first ? KVOCAB : null}, [style, ...(onnx ? [onnx] : [])]); }
      catch (e){ if (first) loaded.kokoro.on = false; throw e; }
    })().catch(e => { delete loaded[id]; throw e; });
    return loaded[id + q] ||= (async () => {
      const [c, m] = voiceFiles(id, q), cfg = JSON.parse(new TextDecoder().decode(await file(c))), onnx = await file(m);
      note("आवाज़ तैयार हो रही है…");
      await call(i, "model", {id:id + q, cfg, onnx}, [onnx]);
    })().catch(e => { delete loaded[id + q]; throw e; });
  }

  /* ---- क्लिप ---- */
  const clips = new Map();
  const keyOf = s => s.rec ? "rec|" + s.rec : [real(s.voice, s.q), isK(s.voice) ? "" : s.q, s.pitch, s.speed, s.text].join("|");
  const clip = s => clips.get(keyOf(s)) || null;
  function envelope(pcm, rate){
    const n = Math.ceil(pcm.length / rate * FPS), w = rate / FPS, raw = new Float32Array(n);
    for (let i = 0; i < n; i++){ let s = 0, a = Math.floor(i * w), b = Math.min(pcm.length, Math.floor((i + 1) * w)); for (let j = a; j < b; j++) s += pcm[j] * pcm[j]; raw[i] = Math.sqrt(s / Math.max(1, b - a)); }
    const peak = [...raw].sort((a, b) => a - b)[Math.floor(n * .92)] || 1;
    const env = raw.map(x => Math.min(1, x / peak)), slow = env.map((_, i) => { let s = 0, k = 0; for (let j = Math.max(0, i - 10); j <= Math.min(n - 1, i + 10); j++){ s += env[j]; k++; } return s / k; });
    return {env, slow};
  }
  const pick = (a, t) => { const x = t * FPS, i = Math.floor(x), p = a[Math.min(a.length - 1, i)] || 0, q = a[Math.min(a.length - 1, i + 1)] || 0; return p + (q - p) * (x - i); };
  /* लिप सिंक: शब्दों के अक्षरों से मुँह की शक्लें निकालकर उन्हें आवाज़ के बोले हुए हिस्से पर फैलाते हैं।
     शक्ल = [कितना खुला 0 से 1, चौड़ा + / गोल -] */
  const VOWEL = {"ा":[1, .1, 1.35], "आ":[1, .1, 1.35], "ॉ":[.9, -.5, 1.2], "ऑ":[.9, -.5, 1.2], "ि":[.3, .8, .8], "इ":[.3, .8, .8], "ी":[.32, 1, 1.25], "ई":[.32, 1, 1.25], "ु":[.3, -.9, .8], "उ":[.3, -.9, .8], "ू":[.34, -1, 1.25], "ऊ":[.34, -1, 1.25], "े":[.5, .7, 1.15], "ए":[.5, .7, 1.15], "ै":[.7, .5, 1.25], "ऐ":[.7, .5, 1.25], "ो":[.6, -.8, 1.2], "ओ":[.6, -.8, 1.2], "ौ":[.75, -.6, 1.25], "औ":[.75, -.6, 1.25], "अ":[.55, 0, .9], "ृ":[.3, .5, .8]};
  const LAT = {a:"आ", e:"ए", i:"इ", o:"ओ", u:"उ"};
  function lips(c, text){
    if (c.lips && c.lips.text === text) return c.lips;
    const u = [], s = [...text.normalize("NFD").replace(/़/g, "")].map(x => LAT[x.toLowerCase()] || x), con = /[क-हa-z]/i;
    for (let i = 0; i < s.length; i++){
      const x = s[i], n = s[i + 1];
      if (VOWEL[x]) u.push(VOWEL[x]);
      else if (con.test(x)){ u.push(/[पफबभमpbmfv]/i.test(x) ? [0, 0, .55] : /[वशचजछझw]/i.test(x) ? [.2, -.5, .4] : [.22, .1, .35]); if (/[क-ह]/.test(x) && n !== "्" && !VOWEL[n] && n && con.test(n)) u.push([.5, 0, .75]); }
    }
    if (!u.length) u.push([.6, 0, 1]);
    const said = new Float32Array(c.env.length + 1); for (let i = 0; i < c.env.length; i++) said[i + 1] = said[i] + (c.env[i] > .09 ? 1 : 0);
    const sum = u.reduce((a, b) => a + b[2], 0); let at = 0; const ends = u.map(q => (at += q[2]) / sum);
    return c.lips = {text, u, ends, said};
  }
  function mouth(c, text, t){
    const L = lips(c, text), f = Math.max(0, Math.min(L.said.length - 1, t * FPS)), i = Math.floor(f), p = (L.said[i] + ((L.said[i + 1] ?? L.said[i]) - L.said[i]) * (f - i)) / (L.said[L.said.length - 1] || 1);
    let a = 0, b = L.ends.length - 1; while (a < b){ const m = (a + b) >> 1; L.ends[m] < p ? a = m + 1 : b = m; }
    // पिछली शक्ल से अगली में नरमी से जाना
    const from = a ? L.ends[a - 1] : 0, k = Math.max(0, Math.min(1, (p - from) / Math.max(1e-6, L.ends[a] - from))), q = L.u[a], n = L.u[Math.min(L.u.length - 1, a + 1)], w = k < .5 ? 0 : (k - .5) * 1.1; return [q[0] + (n[0] - q[0]) * w, q[1] + (n[1] - q[1]) * w];
  }
  const level = (c, t) => { const v = pick(c.env, t); return v < .12 ? 0 : v; };
  const power = (c, t) => pick(c.slow, t);
  /* लंबी मूवी में बनी हुई आवाज़ें सेव रहती हैं। Piper हर बार ज़रा अलग बोलता है, इसलिए रुककर आगे चलने पर
     वही आवाज़ चाहिए, वरना पहले बने टुकड़ों का समय नहीं मिलेगा। */
  const disk = s => "clip:" + keyOf(s), CAP = 400e6; let index = null, saver = 0;
  async function touch(k, size){ // कौन सी आवाज़ कब काम आई, ताकि जगह भरने पर सबसे पुरानी हटे
    index ||= (async () => { try { return JSON.parse(await (await Assets.get("clips-index")).text()); } catch { return {}; } })(); const m = await index; m[k] = [Date.now(), size || (m[k] || [])[1] || 1e5];
    clearTimeout(saver); saver = setTimeout(async () => {
      let sum = 0; const l = Object.entries(m); for (const [, v] of l) sum += v[1];
      if (sum > CAP) for (const [q, v] of l.sort((a, b) => a[1][0] - b[1][0])){ if (sum < CAP * .8) break; sum -= v[1]; delete m[q]; await Assets.del(q); }
      Assets.put("clips-index", new Blob([JSON.stringify(m)]));
    }, 1500);
  }
  async function stash(s, pcm, rate){ const d = new Int16Array(pcm.length); for (let i = 0; i < d.length; i++) d[i] = Math.max(-1, Math.min(1, pcm[i])) * 32767; await Assets.put(disk(s), new Blob([new Float64Array([rate]), d])); touch(disk(s), d.byteLength + 8); }
  async function unstash(s){
    const b = await Assets.get(disk(s)); if (!b || b.size < 12) return null; const a = await b.arrayBuffer(), rate = new Float64Array(a, 0, 1)[0], d = new Int16Array(a, 8), pcm = Float32Array.from(d, x => x / 32767), buffer = new AudioBuffer({length:pcm.length, sampleRate:rate, numberOfChannels:1});
    buffer.copyToChannel(pcm, 0); const c = {buffer, dur:buffer.duration, ...envelope(pcm, rate)}; clips.set(keyOf(s), c); touch(disk(s)); return c;
  }
  // पहले कभी बनी हुई आवाज़ें वापस लाता है, ताकि सिर्फ़ बदली हुई लाइनें बनें
  const restore = async specs => { for (const s of specs) if (!s.rec && !clip(s)) await unstash(s); };
  async function make(s, note, i = 0){
    if (clip(s)) return clip(s); if (!s.rec && await unstash(s)) return clip(s);
    if (s.rec){
      const b = await Assets.read(s.rec); if (!b) throw new Error("एक लाइन की अपनी रिकॉर्डिंग नहीं मिली। उसे फिर से रिकॉर्ड करो या हटाओ।");
      const buffer = await decode(b), c = {buffer, dur:buffer.duration, ...envelope(buffer.getChannelData(0), buffer.sampleRate)};
      clips.set(keyOf(s), c); return c;
    }
    if (isK(s.voice)) i = KLANE;
    await fetchFiles([s], note); await init(i); const id = real(s.voice, s.q); await model(i, id, s.q, note);
    // आवाज़ को पतला/भारी करने से रफ़्तार बदलती है, इसलिए उतना ही पहले से धीमा/तेज़ बनाते हैं।
    const {pcm, rate} = await call(i, isK(id) ? "sayK" : "say", {id:isK(id) ? id : id + s.q, text:s.text, stretch:s.pitch / s.speed});
    if (!pcm.length) return null;
    const r = Math.round(rate * s.pitch), buffer = new AudioBuffer({length:pcm.length, sampleRate:r, numberOfChannels:1});
    buffer.copyToChannel(pcm, 0);
    const c = {buffer, dur:buffer.duration, ...envelope(pcm, r)};
    clips.set(keyOf(s), c); await stash(s, pcm, r);
    return c;
  }

  const decode = async blob => { try { return await new OfflineAudioContext(1, 1, 44100).decodeAudioData(await blob.arrayBuffer()); } catch { throw new Error("ये ऑडियो फ़ाइल नहीं खुली। MP3, WAV या M4A फ़ाइल चुनो।"); } };

  // बहुत सारी लाइनें; on(कितनी बनीं, कुल, नोट)
  async function makeAll(specs, on, signal){
    await restore(specs);
    const todo = [...new Map(specs.filter(s => !clip(s)).map(s => [keyOf(s), s])).values()], total = todo.length; let done = 0, next = 0;
    if (!total) return;
    const stop = () => cancel(); signal && signal.addEventListener("abort", stop);
    try {
      await fetchFiles(todo, t => on(0, total, t));
      const tick = () => on(++done, total, `आवाज़ बन रही है: ${done} / ${total}`), big = todo.filter(s => !s.rec && isK(s.voice)), rest = todo.filter(s => s.rec || !isK(s.voice));
      const lanes = rest.length < 12 ? 1 : Math.max(1, Math.min(3, Math.floor((navigator.hardwareConcurrency || 2) / 2)));
      await Promise.all(Array.from({length:lanes}, async (_, i) => { while (next < rest.length && !(signal && signal.aborted)){ const s = rest[next++]; await make(s, () => {}, i); tick(); } }));
      for (const s of big){ if (signal && signal.aborted) break; await make(s, () => {}, KLANE); tick(); }
    } finally { signal && signal.removeEventListener("abort", stop); }
  }
  const forget = specs => { for (const s of specs) clips.delete(keyOf(s)); };

  /* ---- साउंड और म्यूज़िक: दोनों यहीं कोड से बनते हैं, इसलिए कॉपीराइट का झंझट नहीं ---- */
  const RATE = 44100;
  function kit(ac){
    const noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = noiseBuf.getChannelData(0); let seed = 7;
    for (let i = 0; i < d.length; i++){ seed = seed * 16807 % 2147483647; d[i] = seed / 1073741823.5 - 1; }
    const amp = (t, len, v, a) => { const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0008, t + len); g.connect(ac.destination); return g; };
    return {
      tone(f, t, len, {type = "sine", v = .3, to = 0, a = .006} = {}){ const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len); o.connect(amp(t, len, v, a)); o.start(t); o.stop(t + len + .02); },
      hiss(t, len, {v = .3, f = 1500, q = .7, type = "bandpass", to = 0, a = .004} = {}){ const n = ac.createBufferSource(), b = ac.createBiquadFilter(); n.buffer = noiseBuf; n.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + len); n.connect(b); b.connect(amp(t, len, v, a)); n.start(t, (t * 1.37) % 1.5); n.stop(t + len + .02); },
    };
  }
  const SOUNDS = {
    ding: [1.6, k => { k.tone(1319, 0, 1.5); k.tone(2637, 0, .9, {v:.12}); }],
    clap: [1.9, k => { for (let i = 0; i < 26; i++) k.hiss(i * .062 + (i * 7 % 5) * .008, .07, {v:.28, f:1100 + (i * 331 % 900)}); }],
    boing:[.7, k => { k.tone(170, 0, .28, {to:520, v:.35, type:"triangle"}); k.tone(480, .24, .4, {to:210, v:.2, type:"triangle"}); }],
    boom: [1.5, k => { k.hiss(0, 1.4, {v:.9, f:900, to:70, type:"lowpass"}); k.tone(110, 0, .9, {to:34, v:.7}); }],
    horn: [.9, k => { for (const t of [0, .42]) for (const f of [392, 494]) k.tone(f, t, .34, {type:"sawtooth", v:.13, a:.02}); }],
    whistle:[.9, k => { k.tone(2100, 0, .8, {to:2350, v:.2, a:.04}); k.hiss(0, .8, {v:.05, f:2300, q:4}); }],
    roll: [1.9, k => { for (let i = 0; i < 34; i++) k.hiss(i * .045, .06, {v:.1 + i * .008, f:380, type:"lowpass"}); k.hiss(1.55, .35, {v:.5, f:6000, type:"highpass"}); }],
    pop:  [.2, k => k.tone(420, 0, .12, {to:1150, v:.4})],
    knock:[.8, k => { for (const t of [0, .2, .42]){ k.tone(190, t, .1, {to:90, v:.7}); k.hiss(t, .04, {v:.25, f:700}); } }],
    bird: [1.3, k => { for (const [t, f] of [[0, 2600], [.16, 3100], [.32, 2700], [.8, 3000], [.95, 3400]]) k.tone(f, t, .13, {to:f * 1.25, v:.16}); }],
    ring: [1.8, k => { for (const b of [0, .95]) for (let i = 0; i < 12; i++) k.tone(i % 2 ? 1050 : 850, b + i * .05, .06, {v:.2}); }],
    thunder:[2.6, k => { k.hiss(0, .25, {v:.7, f:2500}); k.hiss(.08, 2.4, {v:.9, f:420, to:60, type:"lowpass", a:.05}); }],
    fail: [1.9, k => { [392, 370, 349, 330].forEach((f, i) => k.tone(f, i * .33, i === 3 ? .9 : .3, {type:"sawtooth", v:.14, a:.02, to:i === 3 ? 300 : 0})); }],
    tada: [1.6, k => { [523, 659, 784].forEach(f => { k.tone(f, 0, .16, {type:"sawtooth", v:.09}); k.tone(f * 1.0, .2, 1.3, {type:"sawtooth", v:.1, a:.02}); }); k.tone(1047, .2, 1.3, {type:"triangle", v:.16}); }],
    whoosh:[.6, k => k.hiss(0, .5, {v:.5, f:500, to:3200, q:1.4, a:.18})],
    heart:[1.7, k => { for (const t of [0, .85]){ k.tone(70, t, .16, {to:45, v:.9}); k.tone(62, t + .2, .16, {to:40, v:.6}); } }],
    roar: [1.5, k => { for (let i = 0; i < 26; i++){ const t = i * .045, p = Math.sin(i / 26 * Math.PI); k.tone(74 + p * 46 + (i % 3) * 7, t, .09, {type:"sawtooth", v:.1 + p * .2, a:.015}); k.hiss(t, .09, {v:.1 + p * .3, f:320 + p * 420, q:1.1, a:.015}); } }],
    magic:[1.5, k => { [1047, 1319, 1568, 2093, 2637, 3136].forEach((f, i) => { k.tone(f, i * .085, .7, {v:.12, type:"triangle"}); k.tone(f * 1.5, i * .085 + .04, .4, {v:.05}); }); }],
    fire: [1.6, k => { k.hiss(0, 1.5, {v:.6, f:700, to:1500, q:.6, a:.12}); for (let i = 0; i < 18; i++) k.hiss(i * .08 + (i * 7 % 5) * .01, .03, {v:.35, f:2500 + (i * 733 % 2500), q:2}); }],
    rain: [2, null],
  };
  const MUSIC = [["none", "कोई नहीं"], ["happy", "खुशनुमा"], ["calm", "शांत"], ["funny", "मज़ेदार"], ["thrill", "रोमांच"], ["sad", "उदास"], ["scary", "डरावना"], ["own", "अपनी फ़ाइल"]];
  const TUNES = { // bpm, कॉर्ड (सेमीटोन), आर्प की लय, ढोलक
    happy: [112, [[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]], "triangle", 1, 1],
    calm:  [72,  [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]], "sine", .5, 0],
    funny: [138, [[0, 4, 7], [0, 4, 9], [2, 5, 9], [7, 11, 14]], "square", 1, 1],
    thrill:[132, [[-3, 0, 4], [-7, -3, 0], [-5, -1, 2], [-3, 0, 4]], "sawtooth", 1, 1],
    sad:   [62,  [[-3, 0, 4], [-7, -3, 0], [0, 4, 7], [-5, -1, 2]], "sine", .5, 0],
    scary: [54,  [[-3, 0, 3], [-4, -1, 2], [-3, 0, 3], [-2, 1, 4]], "triangle", .5, 0],
  };
  const made = new Map();
  const sound = id => made.has(id) ? made.get(id) : made.set(id, (async () => {
    const [len, f] = SOUNDS[id], ac = new OfflineAudioContext(1, Math.ceil(len * RATE), RATE), k = kit(ac);
    if (f) f(k); else { const n = ac.createBufferSource(), b = ac.createBuffer(1, len * RATE, RATE), d = b.getChannelData(0); let s = 3, y = 0; for (let i = 0; i < d.length; i++){ s = s * 16807 % 2147483647; y = y * .55 + (s / 1073741823.5 - 1) * .3; d[i] = y * .35; } n.buffer = b; n.connect(ac.destination); n.start(); }
    return ac.startRendering();
  })()).get(id);
  const tune = id => made.has("m:" + id) ? made.get("m:" + id) : made.set("m:" + id, (async () => {
    const [bpm, chords, type, dens, drums] = TUNES[id], q = 60 / bpm, bars = 8, len = bars * 4 * q;
    const ac = new OfflineAudioContext(1, Math.round(len * RATE), RATE), k = kit(ac), hz = n => 261.63 * 2 ** (n / 12), v = type === "square" || type === "sawtooth" ? .035 : .1;
    for (let b = 0; b < bars; b++){
      const c = chords[b % 4], t = b * 4 * q;
      for (const n of c) k.tone(hz(n - 12), t, 4 * q * .98, {v:.045, a:.12, type:"triangle"});
      for (const x of drums ? [0, 1.5, 2, 3] : [0, 2]) k.tone(hz(c[0] - 24), t + x * q, q * .9, {v:.16, type:"triangle"});
      for (let i = 0; i < 8 * dens; i++){ const n = c[[0, 1, 2, 1, 2, 0, 1, 2][(i + b) % 8]] + (i % 4 === 3 && id !== "scary" ? 12 : 0); k.tone(hz(n + (id === "scary" ? 12 : 0)), t + i * q / (2 * dens), q * (id === "funny" ? .22 : .8), {v, type}); }
      if (drums) for (let i = 0; i < 4; i++){ if (i % 2 === 0) k.tone(120, t + i * q, .16, {to:45, v:.3}); else k.hiss(t + i * q, .1, {v:.1, f:1800}); k.hiss(t + (i + .5) * q, .04, {v:.05, f:7000, type:"highpass"}); }
    }
    return ac.startRendering();
  })()).get("m:" + id);
  const AUTO = {jump:"boing", clap:"clap", fall:"boom", kick:"whoosh", punch:"knock", phone:"ring", drum:"roll", victory:"tada", spin:"whoosh", bat:"knock", fly:"whoosh", knock:"knock", throw:"whoosh", photo:"pop", cycle:"ding", drive:"horn", push:"whoosh", thumbs:"ding", roar:"roar", firebreath:"fire", magic:"magic", bless:"magic", swordfight:"whoosh", arrow:"whoosh", attack:"whoosh", vanish:"magic"};
  let ownMusic = {};
  // चलाने से पहले हर ज़रूरी साउंड बनाकर रखता है
  async function prepare(T, set){
    const P = {sfx:[], rain:[], music:null, set};
    for (const b of T.beats){
      const id = b.item.sfx || (set.autosfx && (AUTO[b.action] || {fireworks:"boom", boom:"boom"}[b.item.fx])); if (id) P.sfx.push([b.t0 + (b.action === "fall" ? .5 : .05), await sound(id)]);
      if (set.autosfx && ["rain", "storm"].includes(b.place.weather)) P.rain.push([b.t0, b.dur, await sound("rain")]);
      if (set.autosfx && b.first && b.place.weather === "storm") P.sfx.push([b.t0 + .6, await sound("thunder")]);
    }
    if (set.music === "own" && set.musicfile){
      if (ownMusic.id !== set.musicfile){ const b = await Assets.read(set.musicfile); if (!b) throw new Error("म्यूज़िक की फ़ाइल नहीं मिली। सेटिंग में फिर से चुनो।"); ownMusic = {id:set.musicfile, buffer:await decode(b)}; }
      P.music = ownMusic.buffer;
    } else if (TUNES[set.music]) P.music = await tune(set.music);
    P.any = P.music || P.sfx.length || P.rain.length || T.beats.some(b => b.clip);
    return P;
  }
  // एक ही तरीका चलाने, रिकॉर्ड करने और WAV बनाने, तीनों के लिए
  function schedule(a, out, T, P, base, from){
    const live = [], when = t => base + Math.max(0, t - from), {set} = P;
    const play = (buffer, t, dest, len) => { const n = a.createBufferSource(); n.buffer = buffer; const skip = Math.max(0, from - t); if (skip >= (len || buffer.duration)) return null; if (len){ n.loop = true; } n.connect(dest); n.start(when(t), skip % buffer.duration); if (len) n.stop(when(t + len)); live.push(n); return n; };
    const gain = (v, to = out) => { const g = a.createGain(); g.gain.value = v; g.connect(to); return g; };
    const side = gain(+set.sfxvol);
    for (const [t, b] of P.sfx) play(b, t, side);
    for (const [t, len, b] of P.rain) play(b, t, side, len);
    for (const b of T.beats) if (b.clip){
      const v = gain((b.item.vol ?? 1) * (b.item.rec ? 1 : Story.TONE[b.item.tone]?.vol || 1)), own = b.who ? T.cast[T.names.indexOf(b.who)].vfx : "none", fx = own === "none" && !b.item.rec && Story.TONE[b.item.tone]?.vfx || own; let dest = v;
      if (fx === "monster"){ const w = a.createWaveShaper(), l = a.createBiquadFilter(), low = a.createBiquadFilter(), g = gain(.8, v); w.curve = Float32Array.from({length:257}, (_, i) => Math.tanh((i / 128 - 1) * 3.2)); l.type = "lowpass"; l.frequency.value = 2400; low.type = "lowshelf"; low.frequency.value = 220; low.gain.value = 9; w.connect(l); l.connect(low); low.connect(g); const d = a.createDelay(1), e = gain(.35, g); d.delayTime.value = .035; low.connect(d); d.connect(e); dest = w; }
      if (fx === "radio"){ const h = a.createBiquadFilter(), w = a.createWaveShaper(), g = gain(.55, v); h.type = "bandpass"; h.frequency.value = 1500; h.Q.value = .9; w.curve = Float32Array.from({length:257}, (_, i) => Math.tanh((i / 128 - 1) * 5)); h.connect(w); w.connect(g); dest = h; }
      if (fx === "hall"){ const i = gain(.85, v); for (const [t, k] of [[.05, .4], [.11, .3], [.19, .22], [.31, .14]]){ const d = a.createDelay(1), g = gain(k, v); d.delayTime.value = t; i.connect(d); d.connect(g); } dest = i; }
      if (fx === "phone"){ const h = a.createBiquadFilter(), l = a.createBiquadFilter(); h.type = "highpass"; h.frequency.value = 500; l.type = "lowpass"; l.frequency.value = 2600; h.connect(l); l.connect(v); dest = h; }
      if (fx === "whisper"){ const h = a.createBiquadFilter(); h.type = "lowpass"; h.frequency.value = 1100; h.connect(v); dest = h; }
      if (fx === "echo"){ const i = gain(1, v), d = a.createDelay(1), g = gain(.4, d); d.delayTime.value = .21; i.connect(d); d.connect(g); d.connect(v); dest = i; }
      if (fx === "robot"){ const m = gain(0, v), o = a.createOscillator(); o.frequency.value = 55; o.type = "square"; o.connect(m.gain); o.start(when(b.t0)); o.stop(when(b.t0 + b.dur + .1) + .01); live.push(o); dest = m; }
      play(b.clip.buffer, b.t0 + Story.LEAD, dest);
    }
    if (P.music){
      const v = +set.musicvol, g = gain(v), song = T.song || 0, low = set.duck ? v * .35 : v, end = T.total;
      if (set.duck) for (const b of T.beats) if (b.clip && b.t0 + b.dur > from){ g.gain.setTargetAtTime(low, when(b.t0), .08); g.gain.setTargetAtTime(v, when(b.t0 + Story.LEAD + b.clip.dur), .2); }
      if (!T.more) g.gain.setTargetAtTime(0, when(Math.max(0, end - 1)), .3);
      const n = a.createBufferSource(); n.buffer = P.music; n.loop = true; n.connect(g); n.start(when(from), (song + from) % P.music.duration); n.stop(when(end)); live.push(n);
    }
    return live;
  }

  /* ---- चलाना ---- */
  let ctx, live = [];
  const context = () => { ctx ||= new AudioContext(); if (ctx.state === "suspended") ctx.resume(); return ctx; };
  const stop = () => { live.forEach(n => { try { n.stop(); } catch {} }); live = []; };
  function start(T, P, from, record, to){
    const a = context(); stop();
    const dest = record ? a.createMediaStreamDestination() : null, base = a.currentTime + .12, out = a.createDynamicsCompressor();
    out.connect(a.destination); if (dest) out.connect(dest);
    live = schedule(a, out, T, P, base, from);
    return {clock:() => from + Math.max(0, a.currentTime - base), track:dest && dest.stream.getAudioTracks()[0], pause:() => a.suspend(), resume:() => a.resume()};
  }
  async function wav(T, P){
    const ac = new OfflineAudioContext(1, Math.ceil(T.total * RATE), RATE), out = ac.createDynamicsCompressor(); out.connect(ac.destination);
    schedule(ac, out, T, P, 0, 0);
    const d = (await ac.startRendering()).getChannelData(0), v = new DataView(new ArrayBuffer(44 + d.length * 2)), w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
    w(0, "RIFF"); v.setUint32(4, 36 + d.length * 2, true); w(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, RATE, true); v.setUint32(28, RATE * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, "data"); v.setUint32(40, d.length * 2, true);
    for (let i = 0; i < d.length; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, d[i])) * 32767, true);
    return new Blob([v], {type:"audio/wav"});
  }
  function preview(buffer){ const a = context(); stop(); const n = a.createBufferSource(); n.buffer = buffer; n.connect(a.destination); n.start(); live.push(n); }
  const api = {VOICES, twin, loading(){}, MUSIC, makeAll, forget, restore, mouth, schedule, fetchFiles, cancel, FPS, clip, make, decode, sound, tune, prepare, level, power, start, stop, wav, preview, unlock:context};
  return api;
})();
