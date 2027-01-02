"use strict";
/* ऑडियो इंजन: Kokoro की आवाज़ ब्राउज़र के अंदर ही बनाता है, और उसे चित्र के साथ मिलाकर चलाता है।
   आवाज़ के मॉडल पहली बार इंटरनेट से आते हैं, फिर इसी ब्राउज़र में सेव रहते हैं। */
const AudioEngine = (() => {
  const PIPER = "https://cdn.jsdelivr.net/npm/@diffusionstudio/piper-wasm@1.0.0/build/";
  const ORT = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.20.1/dist/";
  // [पहचान, नाम, भाषा]; piper-wasm यहाँ सिर्फ़ अक्षरों को उच्चारण में बदलता है, आवाज़ उससे नहीं बनती
  const VOICES = [
    ["kokoro-hf_alpha", "अल्फ़ा (महिला)", "hi"], ["kokoro-hf_beta", "बीटा (महिला)", "hi"], ["kokoro-hm_omega", "ओमेगा (पुरुष)", "hi"], ["kokoro-hm_psi", "साई (पुरुष)", "hi"],
    ["kokoro-af_heart", "हार्ट (महिला, अंग्रेज़ी)", "en"], ["kokoro-af_bella", "बेला (महिला, अंग्रेज़ी)", "en"], ["kokoro-am_michael", "माइकल (पुरुष, अंग्रेज़ी)", "en"], ["kokoro-am_fenrir", "फ़ेनरिर (पुरुष, अंग्रेज़ी)", "en"], ["kokoro-bf_emma", "एमा (महिला, ब्रिटिश)", "en"], ["kokoro-bm_george", "जॉर्ज (पुरुष, ब्रिटिश)", "en"],
  ];
  /* Kokoro (Apache 2.0): सारी आवाज़ें एक ही मॉडल से बनती हैं, हर आवाज़ की अपनी छोटी फ़ाइल है।
     नीचे मॉडल की वर्णमाला है: अक्षर की जगह ही उसका नंबर है। */
  const KHF = "https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/main/", KMODEL = {key:KHF + "onnx/model_quantized.onnx", size:92.4e6, urls:[KHF + "onnx/model_quantized.onnx"]};
  const KVOCAB = ["",";",":",",",".","!","?","","","—","…","\"","(",")","“","”"," ","̃","ʣ","ʥ","ʦ","ʨ","ᵝ","ꭧ","A","I","","","","","","O","","Q","","S","T","","","W","","Y","ᵊ","a","b","c","d","e","f","","h","i","j","k","l","m","n","o","p","q","r","s","t","u","v","w","x","y","z","ɑ","ɐ","ɒ","æ","","","β","ɔ","ɕ","ç","","ɖ","ð","ʤ","ə","","ɚ","ɛ","ɜ","","","ɟ","","ɡ","","","","","","","ɥ","","ɨ","ɪ","ʝ","","","","","","","ɯ","ɰ","ŋ","ɳ","ɲ","ɴ","ø","","ɸ","θ","œ","","","ɹ","","ɾ","ɻ","","ʁ","ɽ","ʂ","ʃ","ʈ","ʧ","","ʊ","ʋ","","ʌ","ɣ","ɤ","","χ","ʎ","","","","ʒ","ʔ","","","","","","","","ˈ","ˌ","ː","","","","ʰ","","ʲ","","","","","↓","","→","↗","↘","","","","ᵻ"];
  // पूरी लाइन अंग्रेज़ी अक्षरों में हो तो अंग्रेज़ी उच्चारण, वरना हिंदी
  const tongue = text => /[\u0900-\u097f]/.test(text) || !/[a-z]/i.test(text) ? "hi" : "en-us";
  const FPS = 50;

  /* ---- फ़ाइलें लाना ----
     आवाज़ का मॉडल Kokoro के अपने पेज से आता है, और उच्चारण का डेटा इसी प्रोजेक्ट के voices फ़ोल्डर से। */
  const RAW = "https://raw.githubusercontent.com/vimal13789work-lang/stickman/main/voices/";
  const SITE = "https://stickman.privacy360.online/voices/";
  // पहले GitHub, वहाँ न मिले (जैसे रेपो प्राइवेट हो) तो अपनी साइट का voices फ़ोल्डर
  const own = name => [RAW + name, (/^http/.test(location.protocol) ? "voices/" : SITE) + name];
  const PHON = {key:"voices/espeak-hi-en", size:508222, urls:own("espeak-hi-en.data.gz"), gz:true}, WASM = {key:PIPER + "piper_phonemize.wasm", size:.7e6, urls:[PIPER + "piper_phonemize.wasm"]};
  const voiceFiles = id => { const u = KHF + "voices/" + id.slice(7) + ".bin"; return [KMODEL, {key:u, size:522240, urls:[u]}]; };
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
    for (const s of specs) if (!s.rec) for (const f of voiceFiles(s.voice)) all.set(f.key, f);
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
    const phonemize = (text, lang) => new Promise((res, rej) => {
      const out = [];
      createPiperPhonemize({
        print: s => out.push(s), printErr: s => /error/i.test(s) && rej(new Error(s)),
        wasmBinary: phonWasm, getPreloadedPackage: () => phonData, locateFile: f => f,
      }).then(m => { m.callMain(["-l", lang, "--input", JSON.stringify([{text}]), "--espeak_data", "/espeak-ng-data"]); res(out.map(s => JSON.parse(s))); }).catch(rej);
    });
    const jobs = {
      async init(d){
        importScripts(d.ort + "ort.wasm.min.js", d.piper + "piper_phonemize.js");
        ort = self.ort; ort.env.wasm.wasmPaths = d.ort; ort.env.wasm.numThreads = d.threads || 1;
        phonWasm = d.wasm; phonData = d.data;
      },
      async kokoro(d){ if (d.onnx) models.kokoro = {s:await ort.InferenceSession.create(d.onnx, {executionProviders:["wasm"]}), vocab:Object.fromEntries(d.vocab.map((c, i) => [c, i]).filter(x => x[0])), style:{}}; models.kokoro.style[d.id] = new Float32Array(d.style); },
      async sayK(d){
        const {s, vocab, style} = models.kokoro, st = style[d.id], chunks = [], RATE = 24000, [a, b, c] = s.inputNames;
        for (const sent of await phonemize(d.text, d.lang)){
          const ph = sent.phonemes.join("").replace(/dʒ/g, "ʤ").replace(/tʃ/g, "ʧ").replace(/-/g, "").replace(d.lang === "hi" ? /$^/ : /[ʲrxɬ]/g, x => ({ʲ:"j", r:"ɹ", x:"k", ɬ:"l"})[x]).trim(), all = [...ph].map(x => vocab[x]).filter(x => x !== undefined);
          for (let o = 0; o < all.length; o += 500){
            const ids = all.slice(o, o + 500); if (ids.length < 2) continue; const row = Math.max(0, Math.min(509, ids.length - 1 + [0, 0, 26, -14, 60, -30, 110][d.take || 1])) * 256; // दूसरा टेक = बोलने का थोड़ा अलग ढंग
            const r = await s.run({[a]:new ort.Tensor("int64", BigInt64Array.from([0, ...ids, 0], BigInt), [1, ids.length + 2]), [b]:new ort.Tensor("float32", st.slice(row, row + 256), [1, 256]), [c]:new ort.Tensor("float32", Float32Array.from([Math.max(.5, Math.min(2, 1 / d.stretch))]), [1])});
            // मॉडल आगे पीछे लंबी चुप्पी छोड़ता है, उसे काटकर वाक्यों के बीच थोड़ी सी रखते हैं
            const x = r[s.outputNames[0]].data; let i = 0, j = x.length - 1; while (i < j && Math.abs(x[i]) < .012) i++; while (j > i && Math.abs(x[j]) < .012) j--;
            if (chunks.length) chunks.push(new Float32Array(RATE * .2)); chunks.push(x.slice(Math.max(0, i - RATE * .04), Math.min(x.length, j + RATE * .1)));
          }
        }
        const pcm = new Float32Array(chunks.reduce((n, c) => n + c.length, 0)); let o = 0; for (const c of chunks){ pcm.set(c, o); o += c.length; }
        return {pcm, rate:RATE};
      },
    };
    let queue = Promise.resolve();
    self.onmessage = ({data:d}) => { queue = queue.then(async () => {
      try { const r = await jobs[d.job](d); self.postMessage({n:d.n, r}, r && r.pcm ? [r.pcm.buffer] : []); }
      catch (e){ self.postMessage({n:d.n, err:String(e && e.message || e)}); }
    }); };
  }
  const pool = [], waiting = {}; let seq = 0;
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
    return s.ready ||= (async () => { const [wasm, data] = await Promise.all([file(WASM), file(PHON)]); await call(i, "init", {ort:ORT, piper:PIPER, wasm, data, threads:self.crossOriginIsolated ? Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 2) - 1)) : 1}, [wasm, data]); })().catch(e => { s.ready = null; throw e; });
  }
  function model(i, id, note){
    const {loaded} = slot(i);
    return loaded[id] ||= (async () => {
      loaded.kokoro ||= {}; const [m, v] = voiceFiles(id), first = !loaded.kokoro.on; loaded.kokoro.on = true;
      try { const style = await file(v), onnx = first ? await file(m) : null; if (first) note("आवाज़ तैयार हो रही है…"); await call(i, "kokoro", {id, style, onnx, vocab:first ? KVOCAB : null}, [style, ...(onnx ? [onnx] : [])]); }
      catch (e){ if (first) loaded.kokoro.on = false; throw e; }
    })().catch(e => { delete loaded[id]; throw e; });
  }

  /* ---- क्लिप ---- */
  const clips = new Map(), making = new Map();
  const keyOf = s => s.rec ? "rec|" + s.rec + (s.mask ? "|" + s.mask : "") : [s.voice, "", s.pitch, s.speed, s.text, ...(s.take > 1 ? ["#" + s.take] : [])].join("|");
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
  /* लंबी मूवी में बनी हुई आवाज़ें सेव रहती हैं। रुककर आगे चलने पर
     दोबारा नहीं बनानी पड़तीं। */
  /* हर वाक्य की कच्ची आवाज़ अलग सेव रहती है: "say:" + किसकी आवाज़ + वाक्य। लाइन उन्हीं टुकड़ों को जोड़कर बनती है।
     रफ़्तार या भारीपन थोड़ा बदले तो सेव वाला टुकड़ा ही खींचकर काम आ जाता है, मॉडल दोबारा नहीं चलता। */
  const bitsOf = text => { const l = text.trim().match(/[^।.!?！？…]*(?:[।.!?！？…]+(?=\s|$)|[।.!?！？…]+|$)/g).filter(Boolean), out = []; for (const x of l){ const p = out[out.length - 1]; if (p !== undefined && (!/[।.!?！？…]$/.test(p) || !/^\s/.test(x) || !/[\p{L}\p{N}]/u.test(x))) out[out.length - 1] += x; else out.push(x); } return out.map(x => x.trim().replace(/\s+/g, " ")).filter(x => /[\p{L}\p{N}]/u.test(x)); };
  const known = new Map(), rawKey = (voice, bit, take) => `say:${voice}|${bit}${take > 1 ? "|#" + take : ""}`, REACH = [.72, 1.4], GAP = .2;
  async function rawGet(voice, bit, take){
    const k = rawKey(voice, bit, take); const b = await Assets.get(k); if (!b || b.size < 20) return null;
    const a = await b.arrayBuffer(), [rate, stretch] = new Float64Array(a, 0, 2), r = {rate, stretch, pcm:Float32Array.from(new Int16Array(a, 16), x => x / 32767)}; known.set(k, stretch); touch(k, b.size); return r;
  }
  async function rawPut(voice, bit, r, take){ const k = rawKey(voice, bit, take), d = Int16Array.from(r.pcm, x => Math.max(-1, Math.min(1, x)) * 32767), b = new Blob([new Float64Array([r.rate, r.stretch]), d]); await Assets.put(k, b); known.set(k, r.stretch); touch(k, b.size); api.saved1(); }
  const near = (r, need) => r && need / r.stretch > REACH[0] && need / r.stretch < REACH[1];
  // लंबाई बदलना, सुर वही: छोटे टुकड़े एक दूसरे पर चढ़ाकर
  function pull(x, k, rate){
    if (Math.abs(k - 1) < .012) return x; const n = Math.floor(rate * .045) & ~1, hop = n >> 1, y = new Float32Array(Math.round(x.length * k)), seek = Math.floor(rate * .009), win = Float32Array.from({length:n}, (_, i) => .5 - .5 * Math.cos(2 * Math.PI * i / n));
    for (let o = 0; o < y.length; o += hop){ const at = Math.round(o / k); let best = 0, top = -1e9; if (o) for (let s = -seek; s <= seek; s += 4){ let sum = 0; for (let i = 0; i < hop; i += 6){ const p = at + s + i; if (p >= 0 && p < x.length && o + i < y.length) sum += x[p] * y[o + i]; } if (sum > top){ top = sum; best = s; } } for (let i = 0; i < n && o + i < y.length; i++){ const p = at + best + i; if (p >= 0 && p < x.length) y[o + i] += x[p] * (o || i >= hop ? win[i] : 1); } }
    return y;
  }
  function join(s, list){ // वाक्यों के टुकड़े जोड़कर पूरी लाइन
    const need = s.pitch / s.speed, rate = list[0].rate, parts = []; for (const r of list){ if (parts.length) parts.push(new Float32Array(Math.round(rate * GAP))); parts.push(pull(r.pcm, need / r.stretch, rate)); }
    const pcm = new Float32Array(parts.reduce((n, p) => n + p.length, 0)); let o = 0; for (const p of parts){ pcm.set(p, o); o += p.length; }
    // सुर बदलने से रफ़्तार बदलती है, इसलिए उतना ही पहले से लंबा/छोटा रखते हैं
    const r = Math.round(rate * s.pitch), buffer = new AudioBuffer({length:pcm.length, sampleRate:r, numberOfChannels:1}); buffer.copyToChannel(pcm, 0); const c = {buffer, dur:buffer.duration, ...envelope(pcm, r)}; clips.set(keyOf(s), c); return c;
  }
  const disk = s => "clip:" + keyOf(s), CAP = 900e6; let index = null, saver = 0;
  async function touch(k, size){ // कौन सी आवाज़ कब काम आई, ताकि जगह भरने पर सबसे पुरानी हटे
    index ||= (async () => { try { return JSON.parse(await (await Assets.get("clips-index")).text()); } catch { return {}; } })(); const m = await index; m[k] = [Date.now(), size || (m[k] || [])[1] || 1e5];
    clearTimeout(saver); saver = setTimeout(async () => {
      let sum = 0; const l = Object.entries(m); for (const [, v] of l) sum += v[1];
      if (sum > CAP) for (const [q, v] of l.sort((a, b) => a[1][0] - b[1][0])){ if (sum < CAP * .8) break; sum -= v[1]; delete m[q]; known.delete(q); await Assets.del(q); }
      Assets.put("clips-index", new Blob([JSON.stringify(m)]));
    }, 1500);
  }
  async function unstash(s){
    const need = s.pitch / s.speed, list = await Promise.all(bitsOf(s.text).map(b => rawGet(s.voice, b, s.take))); if (list.length && list.every(r => near(r, need))) return join(s, list);
    const b = await Assets.get(disk(s)); if (!b || b.size < 12) return null; // पुराने वर्ज़न की सेव की हुई पूरी लाइन
    const a = await b.arrayBuffer(), rate = new Float64Array(a, 0, 1)[0], d = new Int16Array(a, 8), pcm = Float32Array.from(d, x => x / 32767), buffer = new AudioBuffer({length:pcm.length, sampleRate:rate, numberOfChannels:1});
    buffer.copyToChannel(pcm, 0); const c = {buffer, dur:buffer.duration, ...envelope(pcm, rate)}; clips.set(keyOf(s), c); touch(disk(s)); return c;
  }
  /* ऑडियो टैब के लिए: ये लाइन सेव है या नहीं (पूरी फ़ाइल पढ़े बिना), अभी बन रही है या नहीं, और हटाना */
  async function saved(s){
    if (s.rec) return true; const need = s.pitch / s.speed, l = bitsOf(s.text); if (!l.length) return false; let all = true;
    for (const bit of l){ const k = rawKey(s.voice, bit, s.take); if (!known.has(k)){ const b = await Assets.get(k); known.set(k, b && b.size > 20 ? new Float64Array(await b.slice(0, 16).arrayBuffer())[1] : 0); } if (!near({stretch:known.get(k) || 1e-9}, need)){ all = false; break; } }
    if (all) return true; const k = disk(s); if (!known.has(k)) known.set(k, await Assets.get(k) ? 1 : 0); return !!known.get(k);
  }
  const busyWith = s => !s.rec && bitsOf(s.text).some(b => making.has(rawKey(s.voice, b, s.take)));
  async function drop(s, others = []){ // जो वाक्य दूसरी लाइन में भी है वो बचा रहता है; पूरी लाइन ही एक जैसी हो तो दोनों हटती हैं
    if (s.rec) return; const l = bitsOf(s.text), mine = l.filter(b => !others.some(o => !o.rec && o.voice === s.voice && (o.take || 1) === (s.take || 1) && bitsOf(o.text).includes(b))); for (const k of [...(mine.length ? mine : l).map(b => rawKey(s.voice, b, s.take)), disk(s)]){ await Assets.del(k); known.set(k, 0); } clips.delete(keyOf(s)); }
  // पहले कभी बनी हुई आवाज़ें वापस लाता है, ताकि सिर्फ़ बदली हुई लाइनें बनें
  const restore = async specs => { for (const s of specs) if (!s.rec && !clip(s)) await unstash(s); };
  async function make(s, note, i = 0){
    if (clip(s)) return clip(s); if (!s.rec && await unstash(s)) return clip(s);
    if (s.rec){
      const b = await Assets.read(s.rec); if (!b) throw new Error("एक लाइन की अपनी रिकॉर्डिंग नहीं मिली। उसे फिर से रिकॉर्ड करो या हटाओ।");
      const raw = await decode(b), kMask = s.mask && MASKS[s.mask], buffer = kMask ? disguise(raw, kMask) : raw, c = {buffer, dur:buffer.duration, ...envelope(buffer.getChannelData(0), buffer.sampleRate)};
      clips.set(keyOf(s), c); return c;
    }
    const id = s.voice, need = s.pitch / s.speed, list = []; let up = false;
    for (const bit of bitsOf(s.text)){
      const k = rawKey(id, bit, s.take); let r = await rawGet(id, bit, s.take);
      if (!near(r, need)){ // यही वाक्य कहीं और बन रहा हो तो उसी का इंतज़ार
        if (making.has(k)) r = await making.get(k).catch(() => null);
        if (!near(r, need)){ const p = (async () => { if (!up){ await fetchFiles([s], note); await init(i); await model(i, id, note); up = true; } const stretch = Math.max(.5, Math.min(2, need)), {pcm, rate} = await call(i, "sayK", {id, text:bit, lang:tongue(s.text), stretch, take:s.take || 1}), x = {pcm, rate, stretch}; if (pcm.length) await rawPut(id, bit, x, s.take); return x; })(); making.set(k, p); api.saved1(); try { r = await p; } finally { making.delete(k); } }
      }
      if (r && r.pcm.length) list.push(r);
    }
    return list.length ? join(s, list) : null;
  }

  const decode = async blob => { try { return await new OfflineAudioContext(1, 1, 44100).decodeAudioData(await blob.arrayBuffer()); } catch { throw new Error("ये ऑडियो फ़ाइल नहीं खुली। MP3, WAV या M4A फ़ाइल चुनो।"); } };

  /* अपनी रिकॉर्डिंग की पिच बदलना, लंबाई वही रहती है: छोटे छोटे टुकड़े अलग रफ़्तार से पढ़कर एक दूसरे पर चढ़ाते हैं */
  const MASKS = {deep:.78, thin:1.3, other:.89, kid:1.5};
  function disguise(buf, k){
    const rate = buf.sampleRate, ch = buf.numberOfChannels, n = Math.floor(rate * .05), hop = n >> 1, out = new AudioBuffer({length:buf.length, sampleRate:rate, numberOfChannels:ch}), win = Float32Array.from({length:n}, (_, i) => .5 - .5 * Math.cos(2 * Math.PI * i / n)), seek = Math.floor(rate * .009);
    for (let c = 0; c < ch; c++){
      const x = buf.getChannelData(c), y = out.getChannelData(c);
      for (let o = 0; o < x.length; o += hop){
        // हर टुकड़ा वहाँ से शुरू हो जहाँ वो पिछले से सबसे अच्छा मिले, ताकि आवाज़ काँपे नहीं
        let best = 0, top = -1e9; if (o) for (let s = -seek; s <= seek; s += 6){ let sum = 0; for (let i = 0; i < hop; i += 8){ const p = Math.floor(o + s + i * k); if (p >= 0 && p < x.length) sum += x[p] * y[o + i]; } if (sum > top){ top = sum; best = s; } }
        for (let i = 0; i < n && o + i < y.length; i++){ const p = o + best + i * k, a = Math.floor(p); if (a >= 0 && a + 1 < x.length) y[o + i] += (x[a] + (x[a + 1] - x[a]) * (p - a)) * (o || i >= hop ? win[i] : 1); }
      }
    }
    return out;
  }

  // बहुत सारी लाइनें; on(कितनी बनीं, कुल, नोट)
  async function makeAll(specs, on, signal){
    await restore(specs);
    const todo = [...new Map(specs.filter(s => !clip(s)).map(s => [keyOf(s), s])).values()], total = todo.length; let done = 0;
    if (!total) return;
    const stop = () => cancel(); signal && signal.addEventListener("abort", stop);
    try {
      await fetchFiles(todo, t => on(0, total, t));
      for (const s of todo){ if (signal && signal.aborted) break; await make(s, () => {}); on(++done, total, `आवाज़ बन रही है: ${done} / ${total}`); }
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
    step: [.16, k => { k.hiss(0, .09, {v:.34, f:420, type:"lowpass"}); k.tone(92, 0, .07, {to:52, v:.24}); }],
    ouch: [.5, k => { k.hiss(0, .07, {v:.6, f:900}); k.tone(150, 0, .16, {to:60, v:.7}); }],
    rain: [2, null],
    // v32 Studio Pro SFX (16)
    slap:   [.32, k => { k.hiss(0, .08, {v:.95, f:2200, q:.8, type:"bandpass"}); k.hiss(.01, .16, {v:.45, f:850, to:300, type:"lowpass"}); k.tone(240, 0, .07, {to:90, v:.45}); }],
    rimshot:[1.2, k => { k.tone(195, 0, .09, {to:120, v:.55}); k.hiss(0, .09, {v:.42, f:1900}); k.tone(160, .18, .1, {to:95, v:.5}); k.hiss(.18, .08, {v:.38, f:1600}); k.hiss(.38, .75, {v:.55, f:5600, type:"highpass"}); }],
    scratch:[.7, k => { k.tone(320, 0, .18, {type:"sawtooth", v:.24, to:980}); k.tone(920, .18, .16, {type:"sawtooth", v:.24, to:170}); k.hiss(0, .35, {v:.16, f:2600, to:700}); k.tone(220, .36, .22, {type:"sawtooth", v:.2, to:680}); }],
    chime:  [1.8, k => { [1047, 1319, 1568, 2093].forEach((f, i) => k.tone(f, i * .11, 1.3 - i * .15, {type:"sine", v:.14})); k.tone(2637, .22, 1.1, {v:.06}); }],
    glitch: [.55, k => { for (let i = 0; i < 11; i++){ const t = i * .042; k.tone(180 + (i * 271 % 1600), t, .038, {type:i % 2 ? "square" : "sawtooth", v:.14}); } k.hiss(.08, .3, {v:.22, f:3200, q:2.2}); }],
    splash: [.95, k => { k.hiss(0, .22, {v:.75, f:2400, to:650, type:"bandpass", q:.8}); k.hiss(.08, .8, {v:.55, f:1200, to:380, type:"lowpass"}); for (let i = 0; i < 8; i++) k.tone(420 + (i * 193 % 680), .05 + i * .07, .07, {to:1200, v:.06}); }],
    laser:  [.5, k => { k.tone(1850, 0, .38, {type:"sawtooth", v:.18, to:140}); k.tone(920, 0, .34, {type:"square", v:.1, to:90}); k.hiss(0, .18, {v:.2, f:4000, to:800, type:"bandpass"}); }],
    coin:   [.75, k => { k.tone(988, 0, .11, {type:"square", v:.11}); k.tone(1319, .09, .58, {type:"triangle", v:.24}); k.tone(2637, .09, .4, {type:"sine", v:.08}); }],
    camera: [.32, k => { k.hiss(0, .035, {v:.7, f:3400, type:"highpass"}); k.tone(720, .01, .025, {to:240, v:.28}); k.hiss(.08, .055, {v:.52, f:2200, type:"bandpass"}); }],
    siren:  [1.9, k => { k.tone(660, 0, .48, {type:"sawtooth", v:.14, to:1080}); k.tone(1080, .48, .48, {type:"sawtooth", v:.14, to:660}); k.tone(660, .96, .48, {type:"sawtooth", v:.14, to:1080}); k.tone(1080, 1.44, .44, {type:"sawtooth", v:.14, to:660}); }],
    gong:   [2.8, k => { k.tone(146, 0, 2.7, {type:"sine", v:.42}); k.tone(292, 0, 2.1, {type:"triangle", v:.16}); k.tone(438, 0, 1.4, {type:"sine", v:.1}); k.tone(605, 0, 1.0, {type:"sine", v:.06}); k.hiss(0, .25, {v:.28, f:900, to:260, type:"lowpass"}); }],
    drumhit:[.85, k => { k.tone(155, 0, .45, {to:46, v:.88}); k.hiss(0, .14, {v:.5, f:1100, to:260, type:"lowpass"}); k.tone(92, .01, .75, {to:38, v:.38}); }],
    buzz:   [.65, k => { k.tone(145, 0, .58, {type:"sawtooth", v:.2}); k.tone(153, 0, .58, {type:"square", v:.12}); }],
    levelup:[1.35, k => { [523, 659, 784, 1047, 1319].forEach((f, i) => k.tone(f, i * .1, i === 4 ? .75 : .14, {type:"triangle", v:.2})); }],
    crackle:[1.1, k => { for (let i = 0; i < 16; i++){ const t = i * .06 + (i * 11 % 5) * .009; k.hiss(t, .028, {v:.35 + (i % 3) * .12, f:2800 + (i * 719 % 3400), q:2.2}); } }],
    whoosh2:[.42, k => k.hiss(0, .38, {v:.62, f:2600, to:420, q:1.6, a:.06})],
    // v33 Ultra SFX (16 -> 54 total)
    applause2:[2.6, k => { for (let i = 0; i < 42; i++) k.hiss(i * .055 + (i * 13 % 7) * .007, .065, {v:.2 + (i % 4) * .05, f:1000 + (i * 293 % 1300)}); }],
    boohoo:  [1.4, k => { [440, 392, 349, 311].forEach((f, i) => k.tone(f, i * .3, .28, {type:"triangle", v:.24, to:f * .92})); }],
    typewriter:[1.0, k => { for (let i = 0; i < 9; i++){ const t = i * .095 + (i % 2) * .02; k.hiss(t, .025, {v:.48, f:3200 + (i * 179 % 900), q:2.5}); k.tone(180, t, .02, {v:.2}); } k.tone(2400, .86, .16, {v:.15}); }],
    sword:   [.6, k => { k.hiss(0, .14, {v:.75, f:4800, to:1600, q:3}); k.tone(1850, .02, .45, {type:"triangle", v:.18, to:920}); k.tone(3100, .02, .25, {v:.12, to:1400}); }],
    glass:   [.9, k => { for (let i = 0; i < 16; i++){ const t = i * .04 + (i * 7 % 4) * .009; k.tone(2200 + (i * 467 % 3600), t, .14, {type:"triangle", v:.14}); } k.hiss(0, .35, {v:.6, f:5200, type:"highpass"}); }],
    door:    [.65, k => { k.tone(120, 0, .2, {to:48, v:.78}); k.hiss(0, .14, {v:.42, f:600, type:"lowpass"}); k.tone(240, .22, .35, {type:"sawtooth", v:.08, to:195}); }],
    carstart:[1.6, k => { for (let i = 0; i < 6; i++) k.tone(72 + i * 5, i * .1, .08, {type:"sawtooth", v:.24}); k.tone(108, .65, .85, {type:"sawtooth", v:.2, to:145}); k.hiss(.65, .8, {v:.16, f:300, type:"lowpass"}); }],
    bell_temple:[2.6, k => { k.tone(660, 0, 2.4, {type:"sine", v:.3}); k.tone(1322, 0, 1.8, {type:"sine", v:.14}); k.tone(1985, 0, 1.1, {type:"sine", v:.08}); k.tone(2640, 0, .7, {type:"sine", v:.04}); }],
    heartbeat_fast:[1.2, k => { for (const t of [0, .32, .64, .92]){ k.tone(82, t, .1, {to:44, v:.85}); k.tone(70, t + .11, .09, {to:40, v:.52}); } }],
    clock:   [1.6, k => { for (let i = 0; i < 4; i++){ k.hiss(i * .4, .025, {v:.45, f:i % 2 ? 2600 : 3400, q:4}); k.tone(i % 2 ? 780 : 960, i * .4, .025, {v:.12}); } }],
    wind_chime:[2.2, k => { [1568, 1760, 2093, 2349, 2637, 3136].forEach((f, i) => k.tone(f, i * .16, 1.1, {type:"sine", v:.1})); }],
    crowd_gasp:[.9, k => { k.hiss(0, .75, {v:.55, f:950, to:1950, q:1.4, a:.12}); k.tone(280, .05, .5, {type:"triangle", v:.09, to:420, a:.1}); }],
    whoosh_deep:[.95, k => { k.hiss(0, .9, {v:.75, f:180, to:1600, q:1.1, a:.25}); k.tone(95, 0, .6, {to:38, v:.35}); }],
    bass_drop:[1.4, k => { k.tone(180, 0, 1.3, {type:"sine", v:.88, to:32}); k.hiss(0, .25, {v:.35, f:600, to:90, type:"lowpass"}); }],
    zap:     [.35, k => { k.tone(2200, 0, .26, {type:"sawtooth", v:.24, to:120}); k.hiss(0, .14, {v:.35, f:4500, to:900}); }],
    vinyl_stop:[1.1, k => { k.tone(420, 0, .95, {type:"sawtooth", v:.22, to:38}); k.hiss(0, .9, {v:.2, f:1800, to:180, type:"lowpass"}); }],
    // v34 Director Max SFX (16 -> 70 total)
    shutter:     [.26, k => { k.hiss(0, .03, {v:.8, f:3800, type:"highpass"}); k.tone(640, .02, .02, {to:180, v:.3}); k.hiss(.09, .04, {v:.5, f:2200}); }],
    cash_reg:    [.95, k => { k.hiss(0, .08, {v:.45, f:2900}); k.tone(1568, .12, .75, {type:"sine", v:.28}); k.tone(3136, .12, .55, {type:"sine", v:.12}); }],
    cork_pop:    [.3, k => { k.tone(220, 0, .08, {to:980, v:.55}); k.hiss(.06, .18, {v:.32, f:2600, to:900}); }],
    whoosh_up:   [.55, k => k.hiss(0, .5, {v:.55, f:350, to:3800, q:1.3, a:.08})],
    whoosh_down: [.55, k => k.hiss(0, .5, {v:.55, f:3800, to:300, q:1.3, a:.05})],
    beep_censor: [.48, k => k.tone(1000, 0, .44, {type:"sine", v:.35})],
    alarm_bell:  [1.4, k => { for (let i = 0; i < 16; i++){ k.tone(i % 2 ? 1950 : 1720, i * .075, .06, {type:"triangle", v:.22}); } }],
    gong_deep:   [3.2, k => { k.tone(98, 0, 3.0, {type:"sine", v:.5}); k.tone(196, 0, 2.2, {type:"triangle", v:.2}); k.tone(294, 0, 1.4, {type:"sine", v:.1}); }],
    whip:        [.28, k => { k.hiss(0, .14, {v:.5, f:1800, to:5200, q:1.8}); k.hiss(.12, .05, {v:.95, f:3200}); }],
    boing_low:   [.75, k => { k.tone(95, 0, .3, {to:280, v:.42, type:"triangle"}); k.tone(260, .26, .45, {to:120, v:.26, type:"triangle"}); }],
    sparkle_hi:  [1.1, k => { [2093, 2637, 3136, 4186].forEach((f, i) => k.tone(f, i * .08, .55, {type:"sine", v:.1})); }],
    drum_fill:   [1.1, k => { for (let i = 0; i < 8; i++){ const t = i * .12; k.tone(220 - i * 16, t, .09, {to:75, v:.42}); k.hiss(t, .05, {v:.25, f:1400}); } }],
    snare_hit:   [.25, k => { k.hiss(0, .18, {v:.72, f:1900}); k.tone(185, 0, .09, {to:95, v:.42}); }],
    kick_punch:  [.26, k => { k.tone(140, 0, .18, {to:38, v:.95}); k.hiss(0, .04, {v:.22, f:900, type:"lowpass"}); }],
    retro_jump:  [.32, k => k.tone(260, 0, .26, {type:"square", v:.16, to:880})],
    retro_coin:  [.4, k => { k.tone(988, 0, .08, {type:"square", v:.12}); k.tone(1319, .08, .28, {type:"square", v:.14}); }],
  };
  /* जगह की अपनी आवाज़: धीमी, लगातार बजने वाली। हर एक [लंबाई, बनाने वाला]; सिरे पर खटका न आए इसलिए बाद में जोड़ मिलाते हैं */
  const R = i => { const x = Math.sin(i * 91.7 + 13.1) * 43758.5; return x - Math.floor(x); };
  const AMBIENT = {
    crowd:[8, k => { k.hiss(0, 8, {v:.16, f:480, q:.5, a:.01}); for (let i = 0; i < 90; i++) k.tone(130 + R(i) * 210, R(i + 9) * 7.6, .14 + R(i + 3) * .22, {type:"triangle", v:.035, a:.05, to:120 + R(i + 5) * 200}); }],
    birds:[9, k => { k.hiss(0, 9, {v:.03, f:900, q:.4}); for (let i = 0; i < 9; i++){ const t = R(i + 2) * 8, f = 2300 + R(i) * 1600; for (let j = 0; j < 2 + i % 3; j++) k.tone(f, t + j * .15, .11, {to:f * (1.1 + R(j + i) * .3), v:.05}); } }],
    crickets:[6, k => { k.hiss(0, 6, {v:.02, f:500, q:.4}); for (let i = 0; i < 12; i++) for (let j = 0; j < 3; j++) k.tone(4300 + (i % 2) * 260, i * .5 + j * .055, .045, {v:.055}); }],
    waves:[9, k => { for (const t of [0, 4.4]) k.hiss(t, 4.6, {v:.42, f:420, to:900, q:.4, a:2}); }],
    stream:[6, k => { k.hiss(0, 6, {v:.13, f:1300, q:.5}); k.hiss(0, 6, {v:.12, f:500, q:.6}); for (let i = 0; i < 40; i++) k.tone(500 + R(i) * 700, R(i + 4) * 5.8, .08, {to:900 + R(i) * 500, v:.02}); }],
    traffic:[9, k => { k.hiss(0, 9, {v:.2, f:170, q:.4, type:"lowpass"}); for (let i = 0; i < 3; i++) k.hiss(i * 3, 2.8, {v:.16, f:300, to:700, q:.6, a:1.2}); for (const [t, f] of [[2.2, 420], [6.6, 510]]) k.tone(f, t, .26, {type:"sawtooth", v:.03, a:.02}); }],
    wind:[9, k => { for (const t of [0, 3, 6]) k.hiss(t, 3.4, {v:.24, f:260 + t * 30, to:520, q:1.2, a:1.3}); }],
    room:[6, k => { k.hiss(0, 6, {v:.05, f:210, q:.5, type:"lowpass"}); }],
    office:[8, k => { k.hiss(0, 8, {v:.06, f:240, type:"lowpass"}); for (let i = 0; i < 26; i++) k.hiss(R(i) * 7.6, .03, {v:.09, f:2400 + R(i + 3) * 1400, q:2}); }],
    train:[8, k => { k.hiss(0, 8, {v:.2, f:190, type:"lowpass"}); for (let i = 0; i < 8; i++) for (const d of [0, .17]) k.hiss(i + d, .09, {v:.22, f:380, type:"lowpass"}); k.tone(620, 5, .8, {v:.03, a:.1}); }],
    hum:[8, k => { for (const f of [55, 82.5, 110.6]) k.tone(f, 0, 8, {v:.12, a:1.5}); k.hiss(0, 8, {v:.03, f:1800, q:3}); }],
    spooky:[9, k => { for (const t of [0, 4.5]) k.hiss(t, 4.6, {v:.2, f:330, to:180, q:3, a:1.6}); k.tone(98, 1, 6, {v:.05, a:2, to:92}); }],
    fair:[8, k => { k.hiss(0, 8, {v:.12, f:520, q:.5}); [523, 659, 784, 659, 587, 698, 880, 698].forEach((f, i) => { k.tone(f, i, .42, {type:"square", v:.012}); k.tone(f / 2, i + .5, .3, {type:"square", v:.01}); }); for (let i = 0; i < 50; i++) k.tone(170 + R(i) * 260, R(i + 9) * 7.6, .2, {type:"triangle", v:.03, a:.05}); }],
    // v33 Ultra ambient beds (4 -> 17 total)
    forest_night:[8, k => { k.hiss(0, 8, {v:.06, f:360, q:.6}); for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) k.tone(3900 + (i % 3) * 280, i * .5 + j * .06, .04, {v:.05}); for (const t of [1.8, 5.6]) k.tone(340, t, .55, {to:270, v:.08, a:.08}); }],
    rain_roof:[8, k => { k.hiss(0, 8, {v:.24, f:920, q:.5, type:"lowpass"}); for (let i = 0; i < 36; i++) k.hiss(R(i) * 7.8, .03, {v:.11, f:2600 + R(i + 2) * 2000, q:2}); }],
    cafe_murmur:[8, k => { k.hiss(0, 8, {v:.1, f:520, q:.7}); for (let i = 0; i < 45; i++) k.tone(150 + R(i) * 190, R(i + 7) * 7.6, .18 + R(i) * .2, {type:"triangle", v:.03, a:.05}); for (const t of [2.1, 5.9]) k.tone(2400, t, .18, {v:.05}); }],
    city_metro:[8, k => { k.hiss(0, 8, {v:.16, f:140, type:"lowpass"}); for (let i = 0; i < 12; i++) k.hiss(i * .66, .11, {v:.15, f:310, type:"lowpass"}); k.tone(440, 3.2, 1.1, {type:"sine", v:.03, a:.2}); }],
    // v34 Director Max ambient beds (4 -> 21 total)
    ocean_storm:[8, k => { for (const t of [0, 3.8]) k.hiss(t, 4.4, {v:.46, f:360, to:880, q:.6, a:1.5}); k.hiss(2.2, 1.8, {v:.32, f:240, to:75, type:"lowpass"}); }],
    temple_bells:[8, k => { k.hiss(0, 8, {v:.04, f:620, q:.5}); for (const [t, f] of [[.4, 660], [3.2, 740], [5.8, 660]]) k.tone(f, t, 2.2, {type:"sine", v:.08}); }],
    market_bazaar:[8, k => { k.hiss(0, 8, {v:.14, f:560, q:.6}); for (let i = 0; i < 70; i++) k.tone(140 + R(i) * 230, R(i + 5) * 7.5, .14, {type:"triangle", v:.03, a:.04}); k.tone(520, 4.2, .18, {type:"sawtooth", v:.02}); }],
    desert_wind:[8, k => { for (const t of [0, 4]) k.hiss(t, 4.4, {v:.26, f:320, to:780, q:1.6, a:1.8}); }],
  };
  const AMB = {mall:"crowd", cinema:"room", metro:"train", playground:"birds", aangan:"birds", ghat:"stream", pool:"stream", cafe:"office", kirana:"room", chemist:"room", salon:"room", petrol:"traffic", bridge:"traffic", waterfall:"waves", volcano:"wind", undersea:"stream", factory:"train", site:"traffic", lab:"hum", zoo:"birds", museum:"room", highway:"traffic", lake:"stream", balcony:"wind", bathroom:"room", stairs:"room", carin:"traffic", busin:"traffic", trainin:"train", market:"crowd", fair:"fair", ground:"crowd", court:"room", station:"train", airport:"office", bank:"office", office:"office", thana:"office", school:"room", hospital:"room", home:"room", bedroom:"room", kitchen:"room", library:"room", gym:"room", jail:"room", palace:"room", park:"birds", village:"birds", farm:"birds", temple:"birds", jungle:"birds", river:"stream", beach:"waves", road:"traffic", bus:"traffic", dhaba:"traffic", roof:"wind", hills:"wind", desert:"wind", cave:"spooky", haunted:"spooky", space:"hum", night:"crickets"};
  const ambientOf = p => { const k = AMB[p.scene]; return p.bg ? null : ["night", "dark"].includes(p.light) && k === "birds" ? "crickets" : k || null; };
  const MUSIC = [["none", "कोई नहीं"], ["happy", "खुशनुमा"], ["calm", "शांत"], ["funny", "मज़ेदार"], ["thrill", "रोमांच"], ["sad", "उदास"], ["scary", "डरावना"], ["lofi", "लो-फ़ाई चिल"], ["epic", "एपिक सिनेमा"], ["kids", "किड्स ज़ाइलो"], ["devotional", "भक्ति शांत"], ["mystery", "मिस्ट्री"], ["festival", "त्योहार ढोलक"], ["retro8bit", "8-बिट रेट्रो"], ["cinematic_sad", "सिनेमैटिक उदास"], ["action_chase", "एक्शन चेज़"], ["romantic", "रोमांटिक"], ["folk_garba", "लोक गरबा"], ["corporate", "कॉर्पोरेट"], ["bollywood_fun", "बॉलीवुड फ़न"], ["suspense_pulse", "सस्पेंस पल्स"], ["ambient_space", "अंतरिक्ष एम्बिएंट"], ["acoustic_warm", "अकूस्टिक वॉर्म"], ["news_bed", "न्यूज़ बैकग्राउंड"], ["trap_beat", "ट्रैप बीट"], ["own", "अपनी फ़ाइल"]];
  const TUNES = { // bpm, कॉर्ड (सेमीटोन), आर्प की लय, ढोलक
    happy: [112, [[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]], "triangle", 1, 1],
    calm:  [72,  [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]], "sine", .5, 0],
    funny: [138, [[0, 4, 7], [0, 4, 9], [2, 5, 9], [7, 11, 14]], "square", 1, 1],
    thrill:[132, [[-3, 0, 4], [-7, -3, 0], [-5, -1, 2], [-3, 0, 4]], "sawtooth", 1, 1],
    sad:   [62,  [[-3, 0, 4], [-7, -3, 0], [0, 4, 7], [-5, -1, 2]], "sine", .5, 0],
    scary: [54,  [[-3, 0, 3], [-4, -1, 2], [-3, 0, 3], [-2, 1, 4]], "triangle", .5, 0],
    lofi:      [78,  [[0, 4, 7, 11], [-3, 0, 4, 7], [5, 9, 12, 16], [7, 11, 14, 17]], "sine", .5, 1],
    epic:      [104, [[-3, 0, 4], [-7, -3, 0], [-5, -1, 2], [0, 4, 7]], "sawtooth", 1, 1],
    kids:      [126, [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7]], "triangle", 1, 1],
    devotional:[66,  [[0, 5, 7], [0, 4, 7], [-3, 2, 7], [0, 5, 7]], "sine", .5, 0],
    mystery:   [92,  [[-3, 0, 3], [-2, 1, 5], [-3, 0, 3], [-4, -1, 3]], "triangle", 1, 0],
    festival:  [142, [[0, 4, 7], [2, 5, 9], [7, 11, 14], [0, 4, 7]], "triangle", 1, 1],
    // v33 Ultra music loops (6 -> 18 total)
    retro8bit:     [148, [[0, 4, 7], [5, 9, 12], [7, 11, 14], [4, 7, 11]], "square", 1, 1],
    cinematic_sad: [58,  [[-3, 0, 4], [-5, -1, 2], [-7, -3, 0], [-8, -5, -1]], "triangle", .5, 0],
    action_chase:  [156, [[-3, 0, 3], [-1, 2, 5], [-3, 0, 3], [-5, -2, 1]], "sawtooth", 1, 1],
    romantic:      [76,  [[0, 4, 7, 11], [9, 12, 16], [5, 9, 12, 16], [7, 11, 14]], "sine", .5, 0],
    folk_garba:    [134, [[0, 4, 7], [0, 5, 7], [2, 5, 9], [7, 11, 14]], "triangle", 1, 1],
    corporate:     [118, [[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]], "sine", 1, 1],
    // v34 Director Max music loops (6 -> 24 total)
    bollywood_fun:  [128, [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7]], "triangle", 1, 1],
    suspense_pulse: [98,  [[-3, 0, 3], [-3, 0, 3], [-5, -2, 1], [-4, -1, 3]], "sawtooth", 1, 1],
    ambient_space:  [52,  [[0, 7, 12], [-5, 2, 7], [-3, 4, 9], [0, 7, 14]], "sine", .5, 0],
    acoustic_warm:  [88,  [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]], "triangle", 1, 0],
    news_bed:       [122, [[0, 3, 7], [-2, 2, 5], [-4, 0, 3], [-5, -1, 2]], "square", 1, 1],
    trap_beat:      [140, [[-3, 0, 3], [-7, -4, 0], [-5, -2, 1], [-3, 0, 3]], "sawtooth", 1, 1],
  };
  const made = new Map();
  const sound = id => { if (made.has(id)) return made.get(id); const p = (async () => {
    if (id.startsWith("own:")){ const b = await Assets.read(id.slice(4)); if (!b) throw new Error("आपकी एक साउंड फ़ाइल नहीं मिली। उसे साउंड की लिस्ट में फिर से जोड़ो।"); return decode(b); }
    const loopy = id.startsWith("amb:"), spec = loopy ? AMBIENT[id.slice(4)] : SOUNDS[id]; if (!spec) throw new Error("ये साउंड नहीं मिली: " + id);
    const [len, f] = spec, ac = new OfflineAudioContext(1, Math.ceil(len * RATE), RATE), k = kit(ac);
    if (f) f(k); else { const n = ac.createBufferSource(), b = ac.createBuffer(1, len * RATE, RATE), d = b.getChannelData(0); let s = 3, y = 0; for (let i = 0; i < d.length; i++){ s = s * 16807 % 2147483647; y = y * .55 + (s / 1073741823.5 - 1) * .3; d[i] = y * .35; } n.buffer = b; n.connect(ac.destination); n.start(); }
    const got = await ac.startRendering(); if (!loopy) return got;
    const x = got.getChannelData(0), m = Math.floor(RATE * .7), out = new AudioBuffer({length:x.length - m, sampleRate:RATE, numberOfChannels:1}), y = out.getChannelData(0); y.set(x.subarray(0, y.length)); for (let i = 0; i < m; i++) y[i] = x[i] * Math.sqrt(i / m) + x[y.length + i] * Math.sqrt(1 - i / m); return out;
  })().catch(e => { made.delete(id); throw e; }); made.set(id, p); return p; };
  const tune = id => { const key = "m:" + id; if (made.has(key)) return made.get(key); const p = (async () => {
    const spec = TUNES[id]; if (!spec) throw new Error("ये म्यूज़िक नहीं मिला: " + id);
    const [bpm, chords, type, dens, drums] = spec, q = 60 / bpm, bars = 8, len = bars * 4 * q;
    const ac = new OfflineAudioContext(1, Math.round(len * RATE), RATE), k = kit(ac), hz = n => 261.63 * 2 ** (n / 12), v = type === "square" || type === "sawtooth" ? .035 : .1;
    for (let b = 0; b < bars; b++){
      const c = chords[b % 4], t = b * 4 * q;
      for (const n of c) k.tone(hz(n - 12), t, 4 * q * .98, {v:.045, a:.12, type:"triangle"});
      for (const x of drums ? [0, 1.5, 2, 3] : [0, 2]) k.tone(hz(c[0] - 24), t + x * q, q * .9, {v:.16, type:"triangle"});
      for (let i = 0; i < 8 * dens; i++){ const n = c[[0, 1, 2, 1, 2, 0, 1, 2][(i + b) % 8] % c.length] + (i % 4 === 3 && id !== "scary" ? 12 : 0); k.tone(hz(n + (id === "scary" || id === "kids" ? 12 : 0)), t + i * q / (2 * dens), q * (id === "funny" || id === "kids" ? .22 : .8), {v, type}); }
      if (drums) for (let i = 0; i < 4; i++){ if (i % 2 === 0) k.tone(120, t + i * q, .16, {to:45, v:.3}); else k.hiss(t + i * q, .1, {v:.1, f:1800}); k.hiss(t + (i + .5) * q, .04, {v:.05, f:7000, type:"highpass"}); }
    }
    return ac.startRendering();
  })().catch(e => { made.delete(key); throw e; }); made.set(key, p); return p; };
  const AUTO = {jump:"boing", clap:"clap", fall:"boom", kick:"whoosh", punch:"knock", phone:"ring", drum:"roll", victory:"tada", spin:"whoosh", bat:"knock", fly:"whoosh", knock:"knock", throw:"whoosh", photo:"pop", cycle:"ding", drive:"horn", push:"whoosh", thumbs:"ding", roar:"roar", firebreath:"fire", magic:"magic", bless:"magic", swordfight:"whoosh", arrow:"whoosh", attack:"whoosh", vanish:"magic", hurt:"ouch", transform:"magic"};
  let ownMusic = {};
  // चलाने से पहले हर ज़रूरी साउंड बनाकर रखता है
  async function prepare(T, set){
    const P = {sfx:[], steps:[], rain:[], amb:[], songs:[], set};
    const place = [], step = set.autosfx && set.steps !== false ? await sound("step") : null;
    for (const b of T.beats){
      const p = place[place.length - 1]; if (p && p[2] === b.place) p[1] = b.t0 + b.dur - p[0]; else place.push([b.t0, b.dur, b.place]);
      if (b.card) continue;
      if (b.item.sfx) P.sfx.push([b.t0 + .05, await sound(b.item.sfx), 0]);
      if (set.autosfx && !b.item.sfx && {fireworks:"boom", boom:"boom", blaze:"fire", quake:"boom", flood:"whoosh"}[b.item.fx]) P.sfx.push([b.t0 + .05, await sound({blaze:"fire", flood:"whoosh"}[b.item.fx] || "boom"), 0]);
      const seen = new Set(), pan = x => Math.max(-1, Math.min(1, x / T.W * 2 - 1));
      for (const k in b.segs) for (const s of b.segs[k]){
        const id = set.autosfx && !(b.item.sfx && k === b.who) && AUTO[s.a]; if (id && !seen.has(id + s.t)){ seen.add(id + s.t); P.sfx.push([b.t0 + s.t + (s.a === "fall" ? .5 : .05), await sound(id), pan(s.from)]); }
        // कदम: जितनी दूर चला उतने कदम, और रफ़्तार चाल से मिलती हुई
        if (step && s.tread && !b.mount[k] && !["cycle", "drive", "bike", "row", "skate"].includes(s.a)) for (let q = .15; q < s.len; q += s.a === "run" ? .2 : .36) P.steps.push([b.t0 + s.t + q, step, 0, 1]);
        if (step && !b.mount[k] && {walk:1, near:1, far:1, enter:1, exit:1, run:1, sneak:1, limp:1}[s.a]){ const far = Math.abs(s.to - s.from), n = Math.min(24, Math.floor(far / ((s.a === "run" ? 105 : 74) * b.size))); let q = 0; for (let i = 1; i <= n; i++){ while (q < s.len && Story.glide(q, s.len) < i / (n + 1)) q += .02; const x = s.from + (s.to - s.from) * i / (n + 1); if (x > -60 && x < T.W + 60) P.steps.push([b.t0 + s.t + q, step, pan(x), s.a === "sneak" ? .35 : 1]); } }
      }
      if (set.autosfx && ["rain", "storm"].includes(b.place.weather)) P.rain.push([b.t0, b.dur, await sound("rain")]);
      if (set.autosfx && b.first && b.place.weather === "storm") P.sfx.push([b.t0 + .6, await sound("thunder"), 0]);
    }
    if (set.ambience !== false) for (const [t0, len, p] of place){ const id = ambientOf(p); if (id) P.amb.push([t0, len, await sound("amb:" + id)]); }
    // हर सीन का अपना म्यूज़िक हो सकता है; न हो तो पूरी कहानी वाला
    const main = set.music === "own" && set.musicfile ? "own" : TUNES[set.music] ? set.music : "";
    for (const [t0, len, p] of place){ const id = p.music === "none" ? "" : TUNES[p.music] ? p.music : main, l = P.songs[P.songs.length - 1], t1 = t0 + len; if (l && l.id === id) l.t1 = t1; else P.songs.push({id, t0:P.songs.length ? t0 : 0, t1}); }
    if (P.songs.length) P.songs[P.songs.length - 1].t1 = T.total; P.songs = P.songs.filter(x => x.id);
    for (const x of P.songs){
      if (x.id !== "own"){ x.buffer = await tune(x.id); continue; }
      if (ownMusic.id !== set.musicfile){ const b = await Assets.read(set.musicfile); if (!b) throw new Error("म्यूज़िक की फ़ाइल नहीं मिली। सेटिंग में फिर से चुनो।"); ownMusic = {id:set.musicfile, buffer:await decode(b)}; } x.buffer = ownMusic.buffer;
    }
    P.any = P.songs.length || P.sfx.length || P.steps.length || P.rain.length || P.amb.length || T.beats.some(b => b.clip);
    return P;
  }
  // एक ही तरीका चलाने, रिकॉर्ड करने और WAV बनाने, तीनों के लिए
  function schedule(a, out, T, P, base, from, rate = 1){
    const spd = Math.max(.25, Math.min(4, +rate || 1));
    const live = [], when = t => base + Math.max(0, t - from) / spd, {set} = P;
    const play = (buffer, t, dest, len, pitch = 1) => { const n = a.createBufferSource(); n.buffer = buffer; const skip = Math.max(0, from - t); if (skip >= (len || buffer.duration)) return null; if (len) n.loop = true; if (n.playbackRate) n.playbackRate.value = spd * pitch; n.connect(dest); n.start(when(t), skip % buffer.duration); if (len) n.stop(when(t + len)); live.push(n); return n; };
    const gain = (v, to = out) => { const g = a.createGain(); g.gain.value = v; g.connect(to); return g; };
    // स्टीरियो: आवाज़ उसी तरफ़ से आए जहाँ किरदार खड़ा है
    const wide = set.stereo !== false && a.createStereoPanner, pan = (x, to) => { if (!wide || !x) return to; const p = a.createStereoPanner(); p.pan.value = x; p.connect(to); return p; };
    const side = gain(+set.sfxvol), soft = gain(.5, side);
    for (const [t, b, x] of P.sfx) play(b, t, pan((x || 0) * .6, side));
    for (const [t, b, x, v] of P.steps) if (t + .2 > from) play(b, t, pan(x * .6, v === 1 ? soft : gain(v, soft)));
    for (const [t, len, b] of P.rain){ if (t + len <= from) continue; const g = gain(1, side); if (set.duck) for (const q of T.beats) if (q.clip && q.t0 + q.dur > Math.max(t, from) && q.t0 < t + len){ g.gain.setTargetAtTime(.45, when(Math.max(q.t0, from)), .08); g.gain.setTargetAtTime(1, when(q.t0 + Story.LEAD + q.clip.dur), .2); } play(b, t, g, len); }
    for (const [t, len, b] of P.amb){ if (t + len <= from) continue; const g = gain(0), v = +(set.ambvol ?? .5) * .8, low = set.duck ? v * .45 : v, s = when(Math.max(t, from)), e = when(t + len); g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + .35); g.gain.setValueAtTime(v, Math.max(s + .35, e - .35)); if (set.duck) for (const q of T.beats) if (q.clip && q.t0 + q.dur > Math.max(t, from) && q.t0 < t + len){ g.gain.setTargetAtTime(low, when(Math.max(q.t0, t + .35)), .08); g.gain.setTargetAtTime(v, when(q.t0 + Story.LEAD + q.clip.dur), .2); } g.gain.linearRampToValueAtTime(0, Math.max(s + .4, e)); play(b, t, g, len); }
    for (const b of T.beats) if (b.clip){
      const whoIdx = b.who ? T.names.indexOf(b.who) : -1, v = gain((b.item.vol ?? 1) * (b.item.rec ? 1 : Story.TONE[b.item.tone]?.vol || 1), pan(b.who ? Math.max(-1, Math.min(1, Story.xAt(b, b.who, .3) / T.W * 2 - 1)) * .38 : 0, out)), own = whoIdx >= 0 ? (T.cast[whoIdx]?.vfx || "none") : "none", fx = own === "none" && !b.item.rec && Story.TONE[b.item.tone]?.vfx || own; let dest = v, pitch = 1;
      if (fx === "monster"){ const w = a.createWaveShaper(), l = a.createBiquadFilter(), low = a.createBiquadFilter(), g = gain(.8, v); w.curve = Float32Array.from({length:257}, (_, i) => Math.tanh((i / 128 - 1) * 3.2)); l.type = "lowpass"; l.frequency.value = 2400; low.type = "lowshelf"; low.frequency.value = 220; low.gain.value = 9; w.connect(l); l.connect(low); low.connect(g); const d = a.createDelay(1), e = gain(.35, g); d.delayTime.value = .035; low.connect(d); d.connect(e); dest = w; }
      if (fx === "radio"){ const h = a.createBiquadFilter(), w = a.createWaveShaper(), g = gain(.55, v); h.type = "bandpass"; h.frequency.value = 1500; h.Q.value = .9; w.curve = Float32Array.from({length:257}, (_, i) => Math.tanh((i / 128 - 1) * 5)); h.connect(w); w.connect(g); dest = h; }
      if (fx === "hall"){ const i = gain(.85, v); for (const [t, k] of [[.05, .4], [.11, .3], [.19, .22], [.31, .14]]){ const d = a.createDelay(1), g = gain(k, v); d.delayTime.value = t; i.connect(d); d.connect(g); } dest = i; }
      if (fx === "phone"){ const h = a.createBiquadFilter(), l = a.createBiquadFilter(); h.type = "highpass"; h.frequency.value = 500; l.type = "lowpass"; l.frequency.value = 2600; h.connect(l); l.connect(v); dest = h; }
      if (fx === "whisper"){ const h = a.createBiquadFilter(); h.type = "lowpass"; h.frequency.value = 1100; h.connect(v); dest = h; }
      if (fx === "echo"){ const i = gain(1, v), d = a.createDelay(1), g = gain(.4, d); d.delayTime.value = .21; i.connect(d); d.connect(g); d.connect(v); dest = i; }
      if (fx === "robot"){ const m = gain(0, v), o = a.createOscillator(); o.frequency.value = 55; o.type = "square"; o.connect(m.gain); o.start(when(b.t0)); o.stop(when(b.t0 + b.dur + .1) + .01); live.push(o); dest = m; }
      // v32 Studio Pro voice FX (4)
      if (fx === "megaphone"){ const h = a.createBiquadFilter(), p = a.createBiquadFilter(), w = a.createWaveShaper(), g = gain(.65, v); h.type = "highpass"; h.frequency.value = 650; p.type = "peaking"; p.frequency.value = 1900; p.Q.value = 2.2; p.gain.value = 10; w.curve = Float32Array.from({length:257}, (_, i) => Math.tanh((i / 128 - 1) * 4.2)); h.connect(p); p.connect(w); w.connect(g); dest = h; }
      if (fx === "cave"){ const i = gain(.8, v), l = a.createBiquadFilter(); l.type = "lowpass"; l.frequency.value = 3200; i.connect(l); l.connect(v); for (const [t, k] of [[.09, .42], [.21, .3], [.37, .2], [.55, .12]]){ const d = a.createDelay(1), g = gain(k, l); d.delayTime.value = t; i.connect(d); d.connect(g); } dest = i; }
      if (fx === "helium"){ pitch = 1.48; }
      if (fx === "walkie"){ const bp = a.createBiquadFilter(), w = a.createWaveShaper(), g = gain(.55, v); bp.type = "bandpass"; bp.frequency.value = 1750; bp.Q.value = 1.6; w.curve = Float32Array.from({length:257}, (_, i) => Math.tanh((i / 128 - 1) * 6)); bp.connect(w); w.connect(g); dest = bp; }
      // v33 Ultra voice FX (4 -> 15 total)
      if (fx === "deep_villain"){ pitch = .76; const low = a.createBiquadFilter(), lp = a.createBiquadFilter(); low.type = "lowshelf"; low.frequency.value = 240; low.gain.value = 8; lp.type = "lowpass"; lp.frequency.value = 2900; low.connect(lp); lp.connect(v); dest = low; }
      if (fx === "chipmunk"){ pitch = 1.72; }
      if (fx === "dreamy"){ const i = gain(.78, v), lp = a.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 3400; i.connect(lp); lp.connect(v); for (const [t, k] of [[.14, .32], [.29, .24], [.46, .16]]){ const d = a.createDelay(1), g = gain(k, lp); d.delayTime.value = t; i.connect(d); d.connect(g); } dest = i; }
      if (fx === "ghost_echo"){ const i = gain(.68, v), hp = a.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 420; i.connect(hp); hp.connect(v); for (const [t, k] of [[.12, .45], [.27, .34], [.45, .24], [.68, .15]]){ const d = a.createDelay(1), g = gain(k, hp); d.delayTime.value = t; i.connect(d); d.connect(g); } dest = i; }
      // v34 Director Max voice FX (4 -> 19 total)
      if (fx === "stadium"){ const i = gain(.82, v); for (const [t, k] of [[.08, .38], [.19, .3], [.34, .22], [.52, .15], [.74, .1]]){ const d = a.createDelay(1), g = gain(k, v); d.delayTime.value = t; i.connect(d); d.connect(g); } dest = i; }
      if (fx === "underwater"){ const lp = a.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 540; lp.Q.value = 2.2; lp.connect(v); dest = lp; }
      if (fx === "vintage_mic"){ const bp = a.createBiquadFilter(), ws = a.createWaveShaper(), g = gain(.72, v); bp.type = "bandpass"; bp.frequency.value = 1150; bp.Q.value = 1.1; ws.curve = Float32Array.from({length:257}, (_, i) => Math.tanh((i / 128 - 1) * 3.8)); bp.connect(ws); ws.connect(g); dest = bp; }
      if (fx === "tiny_robot"){ pitch = 1.38; const m = gain(0, v), o = a.createOscillator(); o.frequency.value = 95; o.type = "square"; o.connect(m.gain); o.start(when(b.t0)); o.stop(when(b.t0 + b.dur + .1) + .01); live.push(o); dest = m; }
      play(b.clip.buffer, b.t0 + Story.LEAD, dest, 0, pitch);
    }
    for (const x of P.songs){
      if (x.t1 <= from) continue; const v = +set.musicvol, g = gain(v), low = set.duck ? v * .35 : v, first = x === P.songs[0], song = first ? T.song || 0 : 0, t0 = Math.max(x.t0, from);
      if (x.t0 > from){ g.gain.setValueAtTime(0, when(x.t0)); g.gain.linearRampToValueAtTime(v, when(x.t0) + .5); }
      if (set.duck) for (const b of T.beats) if (b.clip && b.t0 + b.dur > t0 && b.t0 < x.t1){ g.gain.setTargetAtTime(low, when(Math.max(b.t0, x.t0 + .5)), .08); g.gain.setTargetAtTime(v, when(b.t0 + Story.LEAD + b.clip.dur), .2); }
      if (x.t1 < T.total || !T.more) g.gain.setTargetAtTime(0, when(Math.max(0, x.t1 - (x.t1 < T.total ? .5 : 1))), x.t1 < T.total ? .15 : .3);
      const n = a.createBufferSource(); n.buffer = x.buffer; n.loop = true; if (n.playbackRate) n.playbackRate.value = spd; n.connect(g); n.start(when(t0), (song + t0 - x.t0) % x.buffer.duration); n.stop(when(x.t1)); live.push(n);
    }
    return live;
  }
  /* आवाज़ का ज़ोर YouTube के पैमाने (-14 LUFS) पर लाना: कान को जैसा सुनाई देता है वैसे नापकर, फिर सबसे ऊँची चोटियाँ नरमी से दबाकर */
  async function level14(buf){
    // लंबी मूवी में पूरी आवाज़ की नकल मेमोरी भर देती, इसलिए बराबर दूरी के एक एक सेकंड के टुकड़े नापते हैं
    const n = buf.numberOfChannels, R0 = buf.sampleRate, secs = Math.floor(buf.length / R0), take = Math.min(90, Math.max(1, secs)), one = Math.min(R0, buf.length), ac = new OfflineAudioContext(n, take * one, R0), part = ac.createBuffer(n, take * one, R0);
    for (let ch = 0; ch < n; ch++){ const d = buf.getChannelData(ch), o = part.getChannelData(ch); for (let i = 0; i < take; i++){ const at = Math.floor(i * Math.max(0, buf.length - one) / Math.max(1, take - 1)); o.set(d.subarray(at, at + one), i * one); } }
    const s = ac.createBufferSource(), hi = ac.createBiquadFilter(), lo = ac.createBiquadFilter(); s.buffer = part; hi.type = "highshelf"; hi.frequency.value = 1500; hi.gain.value = 4; lo.type = "highpass"; lo.frequency.value = 38; lo.Q.value = .5; s.connect(hi); hi.connect(lo); lo.connect(ac.destination); s.start();
    const w = await ac.startRendering(), size = Math.floor(R0 * .4), pw = []; for (let i = 0; i + size <= w.length; i += size){ let e = 0; for (let ch = 0; ch < n; ch++){ const d = w.getChannelData(ch); let q = 0; for (let j = i; j < i + size; j += 2) q += d[j] * d[j]; e += q / (size / 2); } pw.push(e); }
    const db = e => -.691 + 10 * Math.log10(e + 1e-12), mean = l => l.reduce((x, y) => x + y, 0) / (l.length || 1), loud = pw.filter(e => db(e) > -70); if (!loud.length) return buf; const gate = db(mean(loud)) - 10, L = db(mean(loud.filter(e => db(e) > gate))), k = Math.min(8, 10 ** ((-14 - L) / 20));
    for (let ch = 0; ch < n; ch++){ const d = buf.getChannelData(ch); for (let i = 0; i < d.length; i++){ const v = d[i] * k, a = Math.abs(v); d[i] = a < .8 ? v : Math.sign(v) * (.8 + .17 * Math.tanh((a - .8) / .17)); } } return buf;
  }
  // पूरी आवाज़ एक साथ बनाकर देता है: दो चैनल, सही ज़ोर पर
  async function mix(T, P, len, rate){ const ac = new OfflineAudioContext(2, Math.ceil(len * rate), rate), comp = ac.createDynamicsCompressor(); comp.connect(ac.destination); if (P.any) schedule(ac, comp, T, P, 0, 0); const b = await ac.startRendering(); return P.any && P.set.loudness !== false ? level14(b) : b; }

  /* ---- चलाना ---- */
  let ctx, live = [];
  const context = () => { ctx ||= new AudioContext(); if (ctx.state === "suspended") ctx.resume(); return ctx; };
  const stop = () => { live.forEach(n => { try { n.stop(); } catch {} }); live = []; };
  function start(T, P, from, record, to){
    const a = context(); stop();
    const spd = record ? 1 : (typeof StudioPro !== "undefined" && StudioPro.speed) || 1;
    const dest = record ? a.createMediaStreamDestination() : null, base = a.currentTime + .12, out = a.createDynamicsCompressor();
    out.connect(a.destination); if (dest) out.connect(dest);
    live = schedule(a, out, T, P, base, from, spd);
    return {clock:() => from + Math.max(0, a.currentTime - base) * spd, track:dest && dest.stream.getAudioTracks()[0], pause:() => a.suspend(), resume:() => a.resume()};
  }
  async function wav(T, P){
    const b = await mix(T, P, T.total, RATE), l = b.getChannelData(0), r = b.getChannelData(1), n = b.length, v = new DataView(new ArrayBuffer(44 + n * 4)), w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
    w(0, "RIFF"); v.setUint32(4, 36 + n * 4, true); w(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true); v.setUint32(24, RATE, true); v.setUint32(28, RATE * 4, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true); w(36, "data"); v.setUint32(40, n * 4, true);
    for (let i = 0; i < n; i++){ v.setInt16(44 + i * 4, Math.max(-1, Math.min(1, l[i])) * 32767, true); v.setInt16(46 + i * 4, Math.max(-1, Math.min(1, r[i])) * 32767, true); }
    return new Blob([v], {type:"audio/wav"});
  }
  function preview(buffer){ const a = context(); stop(); const n = a.createBufferSource(); n.buffer = buffer; n.connect(a.destination); n.start(); live.push(n); }
  // हटाई गई पुरानी आवाज़ों की फ़ाइलें ब्राउज़र में पड़ी हों तो जगह खाली कर दो
  const tidy = async () => { for (const k of [...await Assets.keys("voices/"), ...await Assets.keys("https://huggingface.co/rhasspy/"), ...await Assets.keys("clip:hi_IN")]) if (k !== PHON.key) await Assets.del(k); };
  // मॉडल इस ब्राउज़र में आ चुका है या नहीं; बिना पूछे डाउनलोड शुरू नहीं करते
  const have = async voice => { for (const f of [WASM, PHON, ...voiceFiles(voice)]) if (!await Assets.get(f.key)) return false; return true; };
  const waveOf = c => { const x = c.buffer.getChannelData(0), n = x.length, r = c.buffer.sampleRate, v = new DataView(new ArrayBuffer(44 + n * 2)), str = (o, t) => [...t].forEach((q, i) => v.setUint8(o + i, q.charCodeAt(0))); str(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); str(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, r, true); v.setUint32(28, r * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); str(36, "data"); v.setUint32(40, n * 2, true); for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x[i])) * 32767, true); return new Blob([v], {type:"audio/wav"}); };
  const api = {saved, busyWith, drop, keyOf, saved1(){}, have, waveOf, bitsOf, VOICES, MASKS, SOUNDS, AMBIENT, TUNES, mix, tidy, loading(){}, MUSIC, makeAll, forget, restore, mouth, schedule, fetchFiles, cancel, FPS, clip, make, decode, sound, tune, prepare, level, power, start, stop, wav, preview, unlock:context};
  return api;
})();
