"use strict";
/* AI इंजन: जेमिनाई और बाकी AI से सीधे बात। key सिर्फ़ इसी ब्राउज़र में रहती है ("stickman-ai" में, सेटिंग से अलग),
   इसलिए कहानी की फ़ाइल एक्सपोर्ट करने पर उसमें नहीं जाती। मॉडल की लिस्ट हर बार AI से ही आती है। */
const AI = (() => {
  const bearer = k => ({Authorization:"Bearer " + k});
  // ChatGPT, Groq और OpenRouter एक ही तरीके से बात करते हैं
  const openai = base => ({
    head:bearer, listURL:base + "/models", rows:d => d.data || [],
    ask:(model, msgs) => ({url:base + "/chat/completions", body:{model, messages:msgs.map(m => m.image ? {role:m.role, content:[{type:"text", text:m.content}, {type:"image_url", image_url:{url:"data:image/jpeg;base64," + m.image}}]} : m)}}),
    read:d => { const c = d.choices?.[0]?.message?.content; return Array.isArray(c) ? c.map(x => x.text || "").join("") : c || ""; },
  });
  const NOT = /audio|realtime|image|tts|transcribe|embed|moderation|search|codex|instruct|whisper|guard|orpheus|safeguard|robotics|computer|live|omni|veo|lyria|nano|gemma|deep-research/i;
  const free = m => m.pricing && +m.pricing.prompt === 0 && +m.pricing.completion === 0;
  // want: पहले से कौन सा मॉडल चुना जाए, जो सबसे पहले मिल जाए
  const LIST = {
    gemini:{name:"Gemini", hint:"Google का। मुफ़्त में भी चलता है, रोज़ की एक सीमा तक।", keys:"https://aistudio.google.com/apikey",
      head:k => ({"x-goog-api-key":k}), listURL:"https://generativelanguage.googleapis.com/v1beta/models?pageSize=1000",
      rows:d => (d.models || []).filter(m => (m.supportedGenerationMethods || []).includes("generateContent")).map(m => ({id:m.name.replace(/^models\//, ""), name:m.displayName})),
      keep:m => /^gemini/.test(m.id) && !NOT.test(m.id), want:[/^gemini-flash-latest$/, /^gemini-[\d.]+-flash$/, /flash/],
      ask:(model, msgs) => ({url:`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`, sse:true, body:{contents:msgs.map(m => ({role:m.role === "user" ? "user" : "model", parts:[...(m.image ? [{inline_data:{mime_type:"image/jpeg", data:m.image}}] : []), {text:m.content}]}))}}),
      read:d => (d.candidates?.[0]?.content?.parts || []).filter(p => !p.thought).map(p => p.text || "").join("")},
    openai:{name:"ChatGPT", hint:"OpenAI का। इसकी API के पैसे लगते हैं, ChatGPT के प्लान से अलग।", keys:"https://platform.openai.com/api-keys",
      ...openai("https://api.openai.com/v1"), keep:m => /^(gpt-|o\d|chatgpt)/.test(m.id) && !NOT.test(m.id) && !/-pro/.test(m.id), want:[/^gpt-[\d.]+-mini$/, /mini/]},
    claude:{name:"Claude", hint:"Anthropic का। इसकी API के पैसे लगते हैं, Claude के प्लान से अलग।", keys:"https://platform.claude.com/settings/keys",
      head:k => ({"x-api-key":k, "anthropic-version":"2023-06-01", "anthropic-dangerous-direct-browser-access":"true"}), listURL:"https://api.anthropic.com/v1/models?limit=1000",
      rows:d => (d.data || []).map(m => ({id:m.id, name:m.display_name, max:m.max_tokens})), keep:() => true, want:[/sonnet/],
      ask:(model, msgs, max) => ({url:"https://api.anthropic.com/v1/messages", body:{model, max_tokens:Math.min(max || 8000, 16000), messages:msgs.map(m => m.image ? {role:m.role, content:[{type:"image", source:{type:"base64", media_type:"image/jpeg", data:m.image}}, {type:"text", text:m.content}]} : m)}}),
      read:d => (d.content || []).filter(p => p.type === "text").map(p => p.text).join("")},
    groq:{name:"Groq", hint:"मुफ़्त में भी चलता है और बहुत तेज़ है। लंबी मूवी में इसकी मुफ़्त सीमा जल्दी आ सकती है।", keys:"https://console.groq.com/keys",
      ...openai("https://api.groq.com/openai/v1"), keep:m => !NOT.test(m.id), want:[/llama-3\.3-70b/, /120b/, /70b/]},
    openrouter:{name:"OpenRouter", hint:"एक ही key से बहुत सारे AI। लिस्ट में \"मुफ़्त\" वाले मॉडल ऊपर हैं।", keys:"https://openrouter.ai/keys",
      ...openai("https://openrouter.ai/api/v1"), testURL:"https://openrouter.ai/api/v1/key", rows:d => (d.data || []).map(m => ({id:m.id, name:m.name, free:free(m)})), keep:m => !NOT.test(m.id), want:[]},
  };

  // इसी कंप्यूटर पर चलने वाला AI: key नहीं लगती, ऑफ़लाइन में सिर्फ़ यही चलता है
  LIST.ollama = {name:"Ollama", local:true, hint:"इसी कंप्यूटर पर चलता है, मुफ़्त और बिना इंटरनेट। पहले Ollama चालू करो और कोई मॉडल उतारो (जैसे: ollama pull gemma3)। हिंदी की क्वालिटी मॉडल पर निर्भर है।", keys:"https://ollama.com/download",
    ...openai("http://localhost:11434/v1"), head:() => ({}), keep:m => !/embed/i.test(m.id), want:[/gemma/, /qwen/, /llama/]};
  const st = {use:"", keys:{}, ...load("stickman-ai", {})};
  const using = () => Net.off ? (st.keys.ollama ? "ollama" : "") : st.use;
  const save = () => keep("stickman-ai", JSON.stringify(st));
  const fail = (text, code) => Object.assign(new Error(text), {code});
  /* जवाब टुकड़ों में आता रहे तो फ़ोन का नेटवर्क लंबे इंतज़ार में कनेक्शन नहीं काटता */
  async function stream(r, p, tick){
    const rd = r.body.getReader(), dec = new TextDecoder(); let buf = "", text = "", err = null, seen = false;
    const eat = l => { if (!l.startsWith("data:")) return; let d; try { d = JSON.parse(l.slice(5)); } catch { return; } seen = true; if (d.error) err = d.error; else text += p.read(d); };
    for (;;){ let t; const x = await Promise.race([rd.read(), new Promise((_, no) => { t = setTimeout(() => no(new Error("stuck")), 120000); })]).finally(() => clearTimeout(t)); if (x.done) break; buf += dec.decode(x.value, {stream:true}); const l = buf.split(/\r?\n/); buf = l.pop(); l.forEach(eat); tick && tick(text); }
    eat(buf); return err ? {error:err} : seen ? {candidates:[{content:{parts:[{text}]}}]} : {};
  }
  async function call(id, key, url, body, signal, tick){
    let r; const p = LIST[id];
    try { r = await fetch(url, {method:body ? "POST" : "GET", headers:{...p.head(key), ...(body ? {"Content-Type":"application/json"} : {})}, body:body && JSON.stringify(body), signal}); }
    catch (e){ if (e.name === "AbortError") throw e; if (p.local) throw fail("Ollama नहीं मिला। देखो कि वो इसी कंप्यूटर पर चालू है, और साइट से चला रहे हो तो OLLAMA_ORIGINS में साइट का पता डालो।", "other"); throw fail(`${p.name} तक नहीं पहुँच पाए। इंटरनेट देखो और फिर कोशिश करो।`, "net"); }
    let d = {}; const live = r.ok && /event-stream/.test(r.headers.get("content-type") || "");
    try { d = live ? await stream(r, p, tick) : await r.json(); } catch (e){ if (e.name === "AbortError") throw e; if (r.ok) throw fail(`${p.name} का जवाब बीच में कट गया। फिर कोशिश करो।`, "net"); }
    if (Array.isArray(d)) d = d[0] || {};
    if (r.ok && !d.error) return d;
    const why = String(d.error?.message || ""), s = r.ok ? +d.error?.code || 500 : r.status;
    if (s === 401 || /api.?key.*(not valid|invalid|expired)|(invalid|incorrect).*api.?key/i.test(why)) throw fail(`${p.name} ने ये key नहीं मानी। key दोबारा कॉपी करके डालो, या नई बनाओ।`, "key");
    if (s === 402 || /insufficient_quota|credit balance|billing/i.test(why + (d.error?.code || ""))) throw fail(`${p.name} के खाते में पैसे या मुफ़्त सीमा नहीं बची। दूसरा AI या मॉडल चुनो।`, "money");
    if (s === 413 || /too large|context.?length|too long|maximum context/i.test(why)) throw fail("कहानी इस मॉडल के लिए बहुत लंबी हो गई। दूसरा मॉडल चुनो।", "long");
    if (s === 429) throw fail(`${p.name} की सीमा अभी पूरी हो गई। थोड़ी देर बाद कोशिश करो, या दूसरा मॉडल चुनो।`, "wait");
    if (s === 403) throw fail(`${p.name} ने इस key को इजाज़त नहीं दी। ${why}`.trim(), "key");
    if (s === 404) throw fail("ये मॉडल अब नहीं मिल रहा। सेटिंग में दूसरा मॉडल चुनो।", "model");
    if (s >= 500) throw fail(`${p.name} अभी बहुत व्यस्त है। थोड़ी देर बाद कोशिश करो।`, "wait");
    throw fail(`${p.name} से जवाब नहीं आया। ${why}`.trim(), "other");
  }
  // key जाँचकर उसके मॉडल लाता है, और सब ठीक हो तभी सेव करता है
  async function connect(id, key){
    const p = LIST[id]; key = key.trim() || (p.local ? "ollama" : ""); if (!key) throw fail("पहले key डालो।");
    if (/[^\x21-\x7e]/.test(key)) throw fail("ये key सही नहीं लगती। सिर्फ़ key कॉपी करो, आसपास का कुछ नहीं।");
    if (p.testURL) await call(id, key, p.testURL);
    let models = p.rows(await call(id, key, p.listURL)).filter(p.keep).map(m => ({id:m.id, name:m.name || m.id, ...(m.max ? {max:m.max} : {}), ...(m.free ? {free:true} : {})}));
    if (!models.length) throw fail("इस key पर कहानी लिखने वाला कोई मॉडल नहीं मिला।");
    models.sort((a, b) => !!b.free - !!a.free || (id === "claude" ? 0 : b.id.localeCompare(a.id, "en", {numeric:true})));
    const was = st.keys[id]?.model, hit = p.want.map(w => models.find(m => w.test(m.id))).find(Boolean) || models[0];
    st.keys[id] = {key, models, model:models.some(m => m.id === was) ? was : hit.id};
    if (!st.keys[st.use]) st.use = id; save();
  }
  function forget(id){ delete st.keys[id]; if (st.use === id) st.use = Object.keys(LIST).find(k => st.keys[k]) || ""; save(); }
  const ready = () => { const id = using(), k = st.keys[id]; return k ? {id, name:LIST[id].name, model:(k.models.find(m => m.id === k.model) || {name:k.model}).name} : null; };
  const nap = (ms, signal) => new Promise((ok, no) => { const stop = () => { clearTimeout(t); no(new DOMException("", "AbortError")); }, t = setTimeout(() => { signal.removeEventListener("abort", stop); ok(); }, ms); if (signal.aborted) stop(); else signal.addEventListener("abort", stop, {once:true}); });
  async function chat(msgs, signal, note){
    const id = using(), p = LIST[id], k = st.keys[id]; if (!k) throw fail("पहले सेटिंग में किसी AI की key डालो।", "key");
    let list = msgs, cuts = 0; const tick = t => { const n = t.split("\n").filter(x => x.trim()).length; if (n > 2) note(`AI लिख रहा है, अब तक ${n} लाइनें…`); };
    for (let tries = 0;;){
      const q = p.ask(k.model, list, k.models.find(m => m.id === k.model)?.max);
      try { const text = p.read(await call(id, k.key, q.url, q.body, signal, tick)); if (!text.trim()) throw fail(`${p.name} ने खाली जवाब दिया। फिर कोशिश करो, या कहानी का विषय थोड़ा बदलो।`, "empty"); return text; }
      catch (e){
        // लंबी मूवी में पुरानी बातचीत बड़ी हो जाए, तो प्रॉम्प्ट और आख़िरी दो भाग ही भेजते हैं
        if (e.code === "long" && list === msgs && msgs.length > 5){ list = [msgs[0], ...msgs.slice(-4)]; continue; }
        // इंटरनेट पल भर को गया, या फ़ोन की स्क्रीन बंद होने से कनेक्शन कटा: खुद फिर से कोशिश
        if (e.code === "net" && cuts < 4){ cuts++; note(`कनेक्शन कट गया, अपने आप फिर कोशिश हो रही है (${cuts} / 4)…`); await nap([1500, 4000, 9000, 18000][cuts - 1], signal); for (let i = 0; i < 60 && (document.hidden || !navigator.onLine); i++) await nap(2000, signal); continue; }
        if (e.code === "net") throw fail(navigator.onLine ? `${p.name} से कनेक्शन बार बार कट रहा है। स्क्रीन चालू रखो, VPN या ad blocker हो तो बंद करो, फिर "वहीं से आगे चलाओ" दबाओ।` : "फ़ोन में इंटरनेट नहीं चल रहा। इंटरनेट आने पर \"वहीं से आगे चलाओ\" दबाओ।", "net");
        if (e.code !== "wait" || ++tries > 2) throw e;
        note(`${p.name} ने थोड़ा रुकने को कहा है। ${tries * 20} सेकंड में अपने आप फिर कोशिश होगी।`); await nap(tries * 20000, signal); note("");
      }
    }
  }
  return {LIST, st, save, connect, forget, ready, chat, using, sees:() => ["gemini", "openai", "claude"].includes(using())};
})();
