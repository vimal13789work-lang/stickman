"use strict";
/* सुनने वाला इंजन: ऑडियो फ़ाइल सुनकर बताता है कि किस पल क्या बोला गया, उसे स्क्रिप्ट की लाइनों से मिलाता है,
   और हर लाइन का अपना टुकड़ा काटता है। स्क्रिप्ट न हो तो बोली हुई बात से ही लाइनें बनाता है।
   सब कुछ इसी कंप्यूटर पर होता है, ऑडियो कहीं अपलोड नहीं होता। */
const ListenEngine = (() => {
  const LIB = Net.url("https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2" + (Net.bundled ? "/dist/transformers.min.js" : "")),
    LOCAL = Net.bundled ? {models:Net.url("https://huggingface.co/"), wasm:Net.url("https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.0-dev.20260914-8d85527a0/dist/")} : null, RATE = 24000, HOP = .02, MAX = 60;
  const MODELS = {base:["onnx-community/whisper-base_timestamped", 80], small:["onnx-community/whisper-small_timestamped", 250]};
  const rest = () => new Promise(r => setTimeout(r));

  /* ---- ऑडियो खोलना और बोलने वाले हिस्से ढूँढना ---- */
  async function open(blob){
    let b; try { b = await new OfflineAudioContext(1, 1, RATE).decodeAudioData(await blob.arrayBuffer()); } catch { throw new Error("ये ऑडियो फ़ाइल नहीं खुली। MP3, WAV या M4A फ़ाइल चुनो।"); }
    if (b.duration > MAX * 60) throw new Error(`एक बार में ${MAX} मिनट तक का ऑडियो चलता है। इसे हिस्सों में बाँटकर डालो।`);
    const pcm = new Float32Array(b.length); for (let c = 0; c < b.numberOfChannels; c++){ const d = b.getChannelData(c); for (let i = 0; i < d.length; i++) pcm[i] += d[i] / b.numberOfChannels; }
    const ac = new OfflineAudioContext(1, Math.ceil(b.duration * 16000), 16000), n = ac.createBufferSource(), m = ac.createBuffer(1, pcm.length, RATE); m.copyToChannel(pcm, 0); n.buffer = m; n.connect(ac.destination); n.start();
    const low = (await ac.startRendering()).getChannelData(0), w = 16000 * HOP, N = Math.floor(low.length / w), db = new Float32Array(N);
    for (let i = 0; i < N; i++){ let s = 0; for (let j = i * w; j < (i + 1) * w; j++) s += low[j] * low[j]; db[i] = 10 * Math.log10(s / w + 1e-9); }
    const sort = Float32Array.from(db).sort(), floor = sort[Math.floor(N * .08)] || -90, peak = sort[Math.floor(N * .95)] || -20, thr = Math.max(floor + (peak - floor) * .3, peak - 38);
    if (peak < -62) throw new Error("इस ऑडियो में आवाज़ नहीं मिली।");
    const on = new Uint8Array(N); for (let i = 0; i < N; i++) on[i] = db[i] > thr ? 1 : 0;
    const regions = []; for (let i = 0; i < N; i++) if (on[i]){ let j = i; while (j < N && on[j]) j++; const l = regions[regions.length - 1]; if (l && i - l[1] < .24 / HOP) l[1] = j; else regions.push([i, j]); i = j; }
    return {pcm, low, db, on, dur:b.duration, regions:regions.filter(r => r[1] - r[0] > .12 / HOP).map(r => [r[0] * HOP, r[1] * HOP])};
  }
  // Whisper एक बार में 30 सेकंड सुनता है; जहाँ चुप्पी हो वहीं काटते हैं
  function chunks(a){
    const parts = []; for (const [s, e] of a.regions){ let x = s; while (e - x > 27){ let at = 0, low = 1e9; for (let i = Math.floor((x + 17) / HOP); i < (x + 27) / HOP; i++){ let v = 0; for (let k = -3; k <= 3; k++) v += a.db[i + k]; if (v < low){ low = v; at = i; } } parts.push([x, at * HOP]); x = at * HOP; } parts.push([x, e]); }
    const out = []; for (const p of parts){ const l = out[out.length - 1]; if (l && p[1] - l[0] < 27) l[1] = p[1]; else out.push([...p]); }
    return out.map(([s, e]) => [Math.max(0, s - .2), Math.min(a.dur, e + .2)]);
  }

  /* ---- Whisper ---- */
  const workerCode = lib => `
    import {pipeline, env} from "${lib}";
    let pipe;
    onmessage = async ({data:d}) => { try {
      if (d.model){
        try { await caches.open("transformers-cache"); } catch { env.useBrowserCache = false; }
        if (d.local){ env.allowLocalModels = true; env.allowRemoteModels = false; env.localModelPath = d.local.models; env.backends.onnx.wasm.wasmPaths = d.local.wasm; } else env.allowLocalModels = false;
        if (self.crossOriginIsolated) env.backends.onnx.wasm.numThreads = Math.max(1, Math.min(8, (navigator.hardwareConcurrency || 2) - 1));
        const files = {};
        pipe = await pipeline("automatic-speech-recognition", d.model, {device:"wasm", dtype:"q8", progress_callback:p => { if (p.status === "progress" && /onnx/.test(p.file)){ files[p.file] = [p.loaded, p.total]; const v = Object.values(files); postMessage({load:v.reduce((n, x) => n + x[0], 0)}); } }});
        postMessage({ready:1});
      } else {
        const r = await pipe(d.pcm, {language:"hindi", task:"transcribe", return_timestamps:"word", no_repeat_ngram_size:6, max_new_tokens:Math.min(440, Math.ceil(d.pcm.length / 16000 * 13) + 24)});
        postMessage({n:d.n, r:(r.chunks && r.chunks.length ? r.chunks : [{timestamp:[0, null], text:r.text}]).map(c => ({a:c.timestamp[0], b:c.timestamp[1], text:c.text}))});
      }
    } catch (e){ postMessage({err:String(e && e.message || e)}); } };`;
  let live = null;
  const stop = () => { if (live){ live.kill(); live = null; } };
  async function whisper(size, note){
    const w = new Worker(URL.createObjectURL(new Blob([workerCode(LIB)], {type:"text/javascript"})), {type:"module"}); let fail = null, wait = null;
    const kill = e => { w.terminate(); fail = e || new Error("cancel"); if (wait) wait[1](fail); }; live = {kill};
    const ask = (m, move) => new Promise((res, rej) => { if (fail) return rej(fail); wait = [res, rej]; w.postMessage(m, move); });
    w.onmessage = ({data:d}) => { if (d.load !== undefined) return note(d.load); const x = wait; wait = null; if (!x) return; d.err ? x[1](new Error(d.err)) : x[0](d.r || true); };
    w.onerror = () => kill(new Error("सुनने वाला मॉडल नहीं खुला। इंटरनेट चेक करके फिर कोशिश करो।"));
    try { await ask({model:MODELS[size][0], local:LOCAL}); } catch (e){ if (e.message === "cancel" || /[\u0900-\u097f]/.test(e.message)) throw e; console.error(e); throw new Error("सुनने वाला मॉडल डाउनलोड नहीं हुआ। इंटरनेट चेक करके फिर कोशिश करो।"); }
    return {hear:pcm => ask({pcm}, [pcm.buffer]), end:() => { w.terminate(); live = null; }};
  }
  const api = {whisper}; // जाँच में नकली सुनने वाला लगाने के लिए अलग रखा है
  // on(कितना हुआ 0-1, नोट)
  async function hear(a, size, on){
    const list = chunks(a), mb = MODELS[size][1]; on(0, "सुनने वाला मॉडल खुल रहा है…");
    const m = await api.whisper(size, got => on(Math.min(1, got / mb / 1e6) * .15, `सुनने वाला मॉडल डाउनलोड हो रहा है: ${Math.round(got / 1e6)} / ${mb} MB। ये बस पहली बार होगा।`)), segs = [];
    const began = performance.now(), full = list.reduce((n, x) => n + x[1] - x[0], 0); let heardSec = 0;
    try {
      for (let i = 0; i < list.length; i++){
        const left = i ? (performance.now() - began) / heardSec * (full - heardSec) / 60000 : 0;
        on(.15 + .75 * i / list.length, `ऑडियो सुन रहा है: ${Math.floor(list[i][0] / 60)}:${String(Math.floor(list[i][0] % 60)).padStart(2, "0")} / ${Math.floor(a.dur / 60)}:${String(Math.floor(a.dur % 60)).padStart(2, "0")}` + (i ? `। लगभग ${left < 1 ? "1 मिनट से कम" : Math.ceil(left) + " मिनट"} बाकी।` : ""));
        const [s, e] = list[i], r = await m.hear(a.low.slice(Math.floor(s * 16000), Math.floor(e * 16000))); heardSec += e - s;
        for (const c of r){
          const text = tidy(c.text), t0 = Math.min(e, s + (c.a || 0)), open = c.b === null || c.b === undefined || c.b < (c.a || 0), t1 = open ? (r.length === 1 ? e : Math.min(e, t0 + .3)) : Math.min(e, s + c.b);
          if (text && t1 - t0 > .015 && text.length < (t1 - t0) * 40 + 12) segs.push({t0, t1, text}); // शून्य लंबाई वाले शब्द मॉडल की मनगढ़ंत रट होते हैं
        }
      }
    } finally { m.end(); }
    return segs;
  }
  // मॉडल कभी कभी एक ही शब्द दोहराता रहता है
  function tidy(s){ const w = Story.nfc(s).replace(/[♪*\[\]()]/g, " ").trim().split(/\s+/), out = []; for (const x of w) if (!(out.length > 1 && out[out.length - 1] === x && out[out.length - 2] === x)) out.push(x); return out.join(" "); }

  /* ---- शब्द और उनका समय ---- */
  // मॉडल हिंदी को कभी देवनागरी, कभी रोमन, कभी उर्दू में लिखता है। तीनों से एक जैसा व्यंजन वाला ढाँचा बनाते हैं:
  // "नमस्ते", "namaste" और "نمستے" सब n m s t बन जाते हैं।
  const SOUND = (() => {
    const m = {}, add = (k, l) => { for (const c of l) m[c] = k; };
    add("k", "कखکكقخkq"); add("g", "गघگغg"); add("c", "चछچ"); add("j", "जझجزذضظژjz"); add("t", "टठतथتٹطt"); add("d", "डढदधدڈڑd"); add("n", "नणञङंँنںn"); add("p", "पफپفpf"); add("b", "बभبb"); add("m", "मمm"); add("r", "रर्رr"); add("l", "लळلl"); add("v", "वvw"); add("s", "शषसسصشثs"); return m;
  })();
  const NEAR = {}; for (const p of ["td", "kg", "pb", "bv", "cj", "cs", "js", "nm", "dr", "ct", "dj", "nd"]) NEAR[p] = NEAR[p[1] + p[0]] = 1;
  const skel = w => { const x = Story.nfc(w).toLowerCase().normalize("NFD").replace(/ch/g, "چ").replace(/sh/g, "s").replace(/x/g, "ks").replace(/c/g, "k"); let out = ""; for (const c of x){ const k = SOUND[c]; if (k && k !== out[out.length - 1]) out += k; } return out; };
  const size = w => Math.max(1, [...w.replace(/[^\p{L}\p{M}\p{N}]/gu, "")].length);
  // एक टुकड़े के शब्दों को सिर्फ़ उन्हीं पलों पर बाँटता है जब कोई बोल रहा था
  function spread(a, segs){
    const words = [];
    for (const s of segs){
      const w = s.text.split(" ").filter(x => /[\p{L}\p{N}]/u.test(x)).map(x => [x, size(x)]), total = w.reduce((n, x) => n + x[1] + .6, 0), fr = []; for (let i = Math.floor(s.t0 / HOP); i < Math.min(a.on.length, s.t1 / HOP); i++) if (a.on[i]) fr.push(i * HOP);
      if (!w.length) continue; const at = p => fr.length ? fr[Math.min(fr.length - 1, Math.floor(p * fr.length))] : s.t0 + (s.t1 - s.t0) * p; let n = 0;
      for (const [raw, x] of w){ const l = x + .6; words.push({raw, t0:at(n / total), t1:at((n + l) / total) + HOP}); n += l; }
    }
    return words;
  }

  /* ---- स्क्रिप्ट से मिलाना ---- */
  async function align(a, segs, lines){
    // दोनों तरफ़ व्यंजनों की एक लंबी माला, और सुनी हुई वाली पर समय
    const heard = [], said = []; for (const w of spread(a, segs)){ const k = skel(w.raw); [...k].forEach((c, i) => heard.push({c, t:w.t0 + (w.t1 - w.t0) * (i + .5) / k.length})); }
    lines.forEach((l, i) => { let n = 0; for (const w of l.say.split(/\s+/)){ const k = skel(w), z = size(w); [...k].forEach((c, x) => said.push({c, line:i, at:n + z * (x + .5) / k.length})); n += z + .6; } l = null; });
    const chars = lines.map(l => l.say.split(/\s+/).reduce((n, w) => n + size(w) + .6, 0)), N = said.length, M = heard.length; if (!M || !N) throw new Error("इस ऑडियो में साफ़ बोली हुई बात नहीं मिली।");
    const W = Math.min(M, Math.max(150, Math.min(1500, Math.ceil(M * .15)))), wide = 2 * W + 1, back = new Uint8Array((N + 1) * wide), off = i => Math.round(i * M / N) - W, gap = c => c === "v" ? .2 : c === "n" ? .35 : .55;
    let prev = new Float32Array(wide).fill(1e9), o0 = off(0), sum = 0; for (let k = 0; k < wide; k++){ const j = k + o0; if (j >= 0 && j <= M){ if (j) sum += gap(heard[j - 1].c); prev[k] = sum; back[k] = 2; } }
    for (let i = 1; i <= N; i++){
      const o = off(i), cur = new Float32Array(wide).fill(1e9), x = said[i - 1].c, gx = gap(x);
      for (let k = 0; k < wide; k++){
        const j = k + o; if (j < 0 || j > M) continue; const p = j - o0; let best = 1e9, how = 0;
        if (p >= 0 && p < wide && prev[p] + gx < best){ best = prev[p] + gx; how = 1; }
        if (j > 0){ const y = heard[j - 1].c; if (p - 1 >= 0 && p - 1 < wide){ const v = prev[p - 1] + (x === y ? 0 : NEAR[x + y] ? .4 : 1.05); if (v < best){ best = v; how = x === y ? 3 : 4; } } if (k > 0 && cur[k - 1] + gap(y) < best){ best = cur[k - 1] + gap(y); how = 2; } }
        cur[k] = best; back[i * wide + k] = how;
      }
      prev = cur; o0 = o; if (i % 1500 === 0) await rest();
    }
    const hit = new Array(N); for (let i = N, j = M; i > 0 || j > 0;){ const k = j - off(i), h = k >= 0 && k < wide ? back[i * wide + k] : i > 0 ? 1 : 2; if (h >= 3){ if (h === 3) hit[i - 1] = heard[j - 1]; i--; j--; } else if (h === 1 && i > 0) i--; else if (j > 0) j--; else i--; }
    let same = 0; for (const h of hit) if (h) same++; // इत्तफ़ाक़ से भी काफ़ी अक्षर मिल जाते हैं, इसलिए देखते हैं कि उससे कितना ज़्यादा मिला
    const luck = 1 - .52 * (Math.min(N, M) / Math.max(N, M)) ** .6, sure = api.sure = (same / Math.min(N, M) - luck) / (1 - luck); if (sure < .1) throw new Error("ऑडियो और स्क्रिप्ट मेल नहीं खा रहे। देखो कि दोनों एक ही कहानी के हैं।");
    // हर लाइन की शुरुआत और अंत: मिले हुए अक्षरों के समय से, और बोलने की रफ़्तार से
    const spans = lines.map(() => null); let w = 0;
    lines.forEach((l, i) => {
      const from = w; while (w < N && said[w].line === i) w++; const got = []; for (let k = from; k < w; k++) if (hit[k]) got.push([said[k].at, hit[k].t]);
      if (!got.length || got.length < Math.min(3, (w - from) * .5) || got.length < (w - from) * .34) return;
      const span = got[got.length - 1][1] - got[0][1], run = got[got.length - 1][0] - got[0][0], per = run > 4 && span > 0 ? Math.max(.045, Math.min(.13, span / run)) : .078;
      const s = got.slice(0, 3).map(g => g[1] - g[0] * per).sort((x, y) => x - y), e = got.slice(-3).map(g => g[1] + (chars[i] - g[0]) * per).sort((x, y) => x - y); spans[i] = [Math.max(0, s[s.length >> 1]), Math.min(a.dur, e[e.length >> 1])]; if (spans[i][1] <= spans[i][0]) spans[i] = null;
    });
    const found = spans.filter(Boolean).length; if (found < lines.length * .35) throw new Error("ऑडियो और स्क्रिप्ट मेल नहीं खा रहे। देखो कि दोनों एक ही कहानी के हैं।");
    const guessed = spans.map(s => !s);
    // जो लाइनें नहीं मिलीं, उन्हें आस पास की लाइनों के बीच की जगह में बाँटो
    for (let i = 0; i < lines.length; i++) if (!spans[i]){ let j = i; while (j < lines.length && !spans[j]) j++; const s = i ? spans[i - 1][1] : 0, e = j < lines.length ? Math.max(s, spans[j][0]) : a.dur, len = lines.slice(i, j).map(l => l.say.length + 2), sum = len.reduce((x, y) => x + y, 0); let t = s; for (let k = i; k < j; k++){ spans[k] = [t, t += (e - s) * len[k - i] / sum]; } i = j - 1; }
    const cuts = borders(a, lines.length, spans, guessed, chars);
    return lines.map((l, i) => ({span:trim(a, cuts[i], cuts[i + 1]), guessed:guessed[i]}));
  }
  /* लाइनों की सारी सीमाएँ एक साथ चुनता है: अंदाज़े के पास हों, लंबी चुप्पी पर हों, और हर लाइन की लंबाई उसके शब्दों के हिसाब से ठीक लगे */
  function borders(a, L, spans, guessed, chars){
    const n = a.on.length, talk = new Float64Array(n + 1); for (let i = 0; i < n; i++) talk[i + 1] = talk[i] + a.on[i] * HOP;
    const gaps = []; for (let i = 0; i < n; i++) if (!a.on[i]){ let j = i; while (j < n && !a.on[j]) j++; if (j - i >= 3) gaps.push([(i + j) / 2 * HOP, (j - i) * HOP]); i = j; }
    const pace = talk[n] / chars.reduce((x, y) => x + y, 0), lists = [];
    for (let b = 0; b <= L; b++){
      const l = b ? spans[b - 1][1] : null, r = b < L ? spans[b][0] : null, est = l === null ? r : r === null ? l : (l + r) / 2, weak = (b ? guessed[b - 1] : 0) + (b < L ? guessed[b] : 0), reach = weak ? 6 : 1.6 + Math.abs((r ?? est) - (l ?? est)) / 2, pull = weak === 2 ? .35 : weak ? .8 : 2.6;
      const c = gaps.filter(g => Math.abs(g[0] - est) < reach).map(g => [g[0], pull * Math.abs(g[0] - est) - Math.min(g[1], .7) * 2.4]); c.push([quiet(a, est - .25, est + .25, est), 1.1]);
      if (b === 0) c.push([0, .4 + pull * Math.min(est, 3) * .4]); if (b === L) c.push([a.dur, .4 + pull * Math.min(a.dur - est, 3) * .4]); lists.push(c.sort((x, y) => x[0] - y[0]));
    }
    const at = t => talk[Math.max(0, Math.min(n, Math.round(t / HOP)))]; let best = lists[0].map(c => c[1]); const from = [];
    for (let b = 1; b <= L; b++){ const want = chars[b - 1] * pace + .1, now = [], f = []; for (const c of lists[b]){ let m = 1e12, w = 0; lists[b - 1].forEach((q, k) => { const d = at(c[0]) - at(q[0]), v = best[k] + (c[0] <= q[0] ? 60 + (q[0] - c[0]) * 5 : 1.5 * Math.abs(Math.log(Math.max(.05, d) / want))); if (v < m){ m = v; w = k; } }); now.push(m + c[1]); f.push(w); } from.push(f); best = now; }
    let k = best.indexOf(Math.min(...best)); const cuts = new Array(L + 1); for (let b = L; b >= 0; b--){ cuts[b] = lists[b][k][0]; if (b) k = from[b - 1][k]; } for (let b = 1; b <= L; b++) cuts[b] = Math.max(cuts[b], cuts[b - 1]); return cuts;
  }
  function quiet(a, s, e, near = (s + e) / 2){
    let i0 = Math.max(0, Math.floor(s / HOP)), i1 = Math.min(a.on.length - 1, Math.ceil(e / HOP)), best = -1, len = 0; if (i1 <= i0) return near;
    for (let i = i0; i <= i1; i++) if (!a.on[i]){ let j = i; while (j <= i1 && !a.on[j]) j++; const v = Math.min(j - i, 40) - Math.abs((i + j) / 2 * HOP - near) * 22; if (j - i >= 3 && (best < 0 || v > len)){ len = v; best = (i + j) / 2; } i = j; }
    if (best < 0){ let low = 1e9; for (let i = i0; i <= i1; i++){ let v = 0; for (let k = -2; k <= 2; k++) v += a.db[Math.max(0, Math.min(a.db.length - 1, i + k))]; v += Math.abs(i * HOP - near) * 30; if (v < low){ low = v; best = i; } } }
    return best * HOP;
  }
  function trim(a, s, e){ let i = Math.floor(s / HOP), j = Math.min(a.on.length, Math.ceil(e / HOP)); while (i < j && !a.on[i]) i++; while (j > i && !a.on[j - 1]) j--; return j - i < .1 / HOP ? null : [Math.max(s, i * HOP - .08), Math.min(e, j * HOP + .12)]; }

  /* ---- बिना स्क्रिप्ट: लाइनें और बोलने वाले ---- */
  function units(a, segs){
    // हर छोटी चुप्पी पर टुकड़ा, और हर शब्द उस टुकड़े में जिसमें उसका बीच पड़ता है
    const out = a.regions.map(([s, e]) => ({s, e, w:[]})); if (!out.length) return [];
    let k = 0; for (const w of spread(a, segs)){ const m = (w.t0 + w.t1) / 2; while (k + 1 < out.length && Math.max(0, out[k + 1].s - m) <= Math.max(0, m - out[k].e)) k++; out[k].w.push(w.raw); }
    const keep = []; for (const u of out){ const l = keep[keep.length - 1]; if (u.w.length) keep.push(u); else if (l && u.s - l.e < .5) l.e = u.e; }
    return keep.map((u, i) => ({text:u.w.join(" "), span:[Math.max(i ? keep[i - 1].e : 0, u.s - .08), Math.min(keep[i + 1]?.s ?? a.dur, u.e + .12)]}));
  }
  // एक ही आवाज़ के लगातार टुकड़े मिलाकर पूरी लाइनें
  function join(list, of){
    const out = []; list.forEach((u, i) => { const l = out[out.length - 1]; if (l && l.of === of[i] && u.span[0] - l.span[1] < .7 && l.text.length + u.text.length < 110 && !(/[।?!]$/.test(l.text) && l.text.length > 45)){ l.text += " " + u.text; l.span = [l.span[0], u.span[1]]; } else out.push({text:u.text, span:[...u.span], of:of[i]}); }); return out;
  }
  function traits(a, [s, e]){
    const F = 640, x = a.low, i0 = Math.floor(s * 16000), i1 = Math.floor(e * 16000) - F, step = Math.max(320, Math.floor((i1 - i0) / 70)), pitch = [], band = new Float64Array(13); let n = 0;
    for (let i = i0; i < i1; i += step){
      if (!a.on[Math.floor(i / 320)]) continue; let e0 = 0; for (let k = 0; k < F; k++) e0 += x[i + k] * x[i + k]; if (e0 < 1e-6) continue;
      let top = 0, lag = 0; const c = new Float32Array(236); for (let L = 40; L < 234; L += 1){ let r = 0; for (let k = 0; k < F - L; k += 2) r += x[i + k] * x[i + k + L]; c[L] = r * 2 / e0 * F / (F - L); if (c[L] > top){ top = c[L]; lag = L; } }
      if (top > .5){ for (let L = 40; L < lag; L++) if (c[L] > top * .9 && c[L] >= c[L - 1] && c[L] >= c[L + 1]){ lag = L; break; } pitch.push(Math.log2(16000 / lag)); }
      for (let b = 0; b < 13; b++){ const f = 250 * 1.29 ** b, w = 2 * Math.cos(2 * Math.PI * f / 16000); let p = 0, q = 0; for (let k = 0; k < F; k++){ const v = x[i + k] * (.5 - .5 * Math.cos(2 * Math.PI * k / F)) + w * p - q; q = p; p = v; } band[b] += Math.log(p * p + q * q - w * p * q + 1e-7); } n++;
    }
    pitch.sort((p, q) => p - q); const mean = band.reduce((p, q) => p + q, 0) / 13 / (n || 1); return {pitch:pitch.length > 2 ? pitch[pitch.length >> 1] : null, tone:[...band].map(v => v / (n || 1) - mean), len:e - s};
  }
  // मिलती जुलती आवाज़ों के समूह; पहला बोलने वाला "आवाज़ 1" होता है
  function voices(a, list, k){
    const t = list.map(u => traits(a, u.span)), known = t.map(x => x.pitch).filter(x => x !== null), mid = known.sort((x, y) => x - y)[known.length >> 1] || 7.2;
    const vec = t.map(x => [((x.pitch ?? mid) - mid) * 7, ...x.tone.map(v => v * .45)]), d2 = (p, q) => p.reduce((s, v, i) => s + (v - q[i]) ** 2, 0); let best = null; k = Math.min(k, list.length);
    for (let r = 0; r < Math.min(12, list.length); r++){
      const c = [vec[Math.floor(r * vec.length / 12) % vec.length]]; while (c.length < k){ let f = 0, m = -1; vec.forEach((v, i) => { const d = Math.min(...c.map(q => d2(v, q))) * Math.min(2, t[i].len); if (d > m){ m = d; f = i; } }); c.push(vec[f]); }
      let g = []; for (let it = 0; it < 30; it++){ g = vec.map(v => c.reduce((b, q, i) => d2(v, q) < d2(v, c[b]) ? i : b, 0)); for (let i = 0; i < k; i++){ const mine = vec.map((v, j) => [v, t[j].len]).filter((_, j) => g[j] === i), sum = mine.reduce((s, x) => s + x[1], 0); if (mine.length) c[i] = c[i].map((_, z) => mine.reduce((s, x) => s + x[0][z] * x[1], 0) / sum); } }
      const err = vec.reduce((s, v, i) => s + d2(v, c[g[i]]) * t[i].len, 0); if (!best || err < best.err) best = {err, g};
    }
    const order = []; const g = best.g.map(x => { if (!order.includes(x)) order.push(x); return order.indexOf(x); });
    return {of:g, groups:order.map((_, i) => { const at = list.map((u, j) => [u, t[j]]).filter((_, j) => g[j] === i), p = at.map(x => x[1].pitch).filter(x => x !== null).sort((x, y) => x - y); return {count:at.length, high:(p[p.length >> 1] || mid) > Math.log2(172), sample:at.slice().sort((x, y) => Math.abs(3 - x[1].len) - Math.abs(3 - y[1].len))[0][0].span}; })};
  }

  /* ---- टुकड़ा काटना ---- */
  function cut(a, [s, e]){
    const i0 = Math.floor(s * RATE), n = Math.max(1, Math.floor((e - s) * RATE)), fade = RATE * .012, v = new DataView(new ArrayBuffer(44 + n * 2)), w = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
    w(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); w(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, RATE, true); v.setUint32(28, RATE * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, "data"); v.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, (a.pcm[i0 + i] || 0) * Math.min(1, i / fade, (n - i) / fade))) * 32767, true);
    return new Blob([v], {type:"audio/wav"});
  }
  return {MODELS, api, open, hear, align, units, voices, join, cut, stop, chunks};
})();
