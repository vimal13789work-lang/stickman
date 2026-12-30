"use strict";
/* Google से सिंक: कहानियाँ, किरदार, सेटिंग, रिकॉर्डिंग और फ़ोटो आपके अपने Google Drive के ऐप वाले छुपे फ़ोल्डर में।
   बीच में किसी का सर्वर नहीं है, और इजाज़त सिर्फ़ उसी फ़ोल्डर की है: Drive की बाकी फ़ाइलें ऐप देख ही नहीं सकता।
   AI की key और बने हुए वीडियो नहीं जाते। यही पोटली "पूरा बैकअप" वाली फ़ाइल में भी काम आती है। */
const Cloud = (() => {
  const API = "https://www.googleapis.com/drive/v3/files", UP = "https://www.googleapis.com/upload/drive/v3/files", SCOPE = "https://www.googleapis.com/auth/drive.appdata", FILE = "stickman.json";
  const st = {on:false, who:"", at:0, ...load("stickman-cloud", {})}, keepSt = () => keep("stickman-cloud", JSON.stringify(st));
  let token = null, busy = false, dirty = false, timer = 0, note = "";
  const client = () => CONFIG.googleClientId || keep("stickman-google-client") || "", here = () => location.origin + location.pathname.replace(/index\.html$/, ""), web = () => /^https?:$/.test(location.protocol);
  const ses = (k, v) => { try { if (v === undefined) return sessionStorage.getItem(k); v === null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch { return null; } };

  /* ---- लॉगिन: पूरा पेज Google पर जाकर वापस आता है (पॉपअप इस साइट के सुरक्षा हेडर के साथ नहीं चलता) ---- */
  function login(quiet){
    if (Net.off || Net.bundled || !client() || !web()) return; const state = uid() + uid(), nonce = uid() + uid(); ses("g-state", state); ses("g-nonce", nonce); if (quiet) ses("g-quiet", "1");
    location.href = "https://accounts.google.com/o/oauth2/v2/auth?" + new URLSearchParams({client_id:client(), redirect_uri:here(), response_type:"token id_token", nonce, scope:SCOPE + " openid email", state, include_granted_scopes:"true", ...(quiet ? {prompt:"none", ...(st.who ? {login_hint:st.who} : {})} : {prompt:"select_account"})});
  }
  // Google से लौटने पर पता वाली पट्टी में token आता है; उसे तुरंत वहाँ से हटा देते हैं
  function back(){
    const h = new URLSearchParams(location.hash.slice(1)); if (!h.has("state") || !(h.has("access_token") || h.has("error"))) return false; const ok = h.get("state") === ses("g-state"); ses("g-state", null); history.replaceState(null, "", location.pathname + location.search);
    if (!ok) return false; if (h.has("error")){ note = ses("g-quiet") ? "" : "Google लॉगिन पूरा नहीं हुआ। फिर से कोशिश करो।"; return false; }
    if (!(h.get("scope") || SCOPE).includes(SCOPE)){ note = "Drive वाले डिब्बे पर टिक नहीं था, इसलिए सेव नहीं हो पाएगा। फिर से लॉगिन करके उस पर टिक करो।"; return false; }
    ses("g-token", JSON.stringify({t:h.get("access_token"), exp:Date.now() + (+h.get("expires_in") || 3600) * 1000 - 60000})); try { const d = JSON.parse(atob((h.get("id_token") || "").split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))); ses("g-id", d.nonce === ses("g-nonce") ? h.get("id_token") : null); } catch { ses("g-id", null); } ses("g-nonce", null); forget(); st.on = true; keepSt(); return true;
  }
  // कौन है, ये बताने वाला अलग token: साइट के सर्वर को सिर्फ़ यही जाता है, Drive वाला कभी नहीं
  const idToken = () => ready() && ses("g-id") || ""; let role = "user", asked = null;
  const ask = () => asked ||= (async () => { if (!idToken()) return "user"; const r = await fetch("/api/me", {headers:{authorization:"Bearer " + idToken()}}); return r.ok ? (await r.json()).role : "user"; })().catch(() => { asked = null; return "user"; }).then(r => { role = r; paint(); return r; }), forget = () => { asked = null; role = "user"; };
  const ready = () => { if (!token) try { token = JSON.parse(ses("g-token")); } catch {} return !!(!Net.off && !Net.bundled && st.on && token && token.exp > Date.now()); };
  function logout(){ if (token) fetch("https://oauth2.googleapis.com/revoke?token=" + encodeURIComponent(token.t), {method:"POST", mode:"no-cors"}).catch(() => {}); token = null; ses("g-token", null); ses("g-id", null); forget(); Object.assign(st, {on:false, who:""}); keepSt(); paint(); }
  async function call(url, o = {}){
    const r = await fetch(url, {...o, headers:{Authorization:"Bearer " + token.t, ...(o.headers || {})}}); if (r.ok) return r;
    if (r.status === 401){ token = null; ses("g-token", null); throw new Error("Google का लॉगिन पुराना हो गया। फिर से लॉगिन करो।"); }
    const t = await r.text(); if (r.status === 403 && /storageQuota/i.test(t)) throw new Error("आपके Google Drive में जगह भर गई है।"); if (r.status === 403 && /accessNotConfigured|has not been used/i.test(t)) throw new Error("Google Cloud में Drive API चालू नहीं है। सेटिंग के तीसरे कदम में उसे चालू करो।"); throw new Error("Google Drive से जवाब नहीं मिला। थोड़ी देर बाद कोशिश करो।");
  }
  async function files(){ const out = new Map(); let page = ""; do { const d = await (await call(API + "?" + new URLSearchParams({spaces:"appDataFolder", pageSize:"1000", fields:"nextPageToken,files(id,name,modifiedTime)", orderBy:"modifiedTime", ...(page ? {pageToken:page} : {})}))).json(); for (const f of d.files) out.set(f.name, f.id); page = d.nextPageToken; } while (page); return out; }
  async function send(name, blob, id){
    const r = await call(id ? `${UP}/${id}?uploadType=resumable` : `${UP}?uploadType=resumable`, {method:id ? "PATCH" : "POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(id ? {} : {name, parents:["appDataFolder"]})}), to = r.headers.get("Location"); if (!to) throw new Error("Google Drive ने फ़ाइल नहीं ली। फिर से कोशिश करो।"); await call(to, {method:"PUT", body:blob});
  }

  /* ---- पोटली: सब कुछ एक जगह, और दो पोटलियों को मिलाना ---- */
  const nameKey = n => Story.nfc(n).trim().toLowerCase();
  async function snapshot(){
    const vids = (await Videos.all()).filter(v => v.auto && v.status !== "done" && !v.draft).map(({keys, segs, frac, conf, ...v}) => ({...v, status:"stopped"}));
    return {app:"stickman", v:3, at:Date.now(), stories:copy(stories.filter(s => !s.seed)), characters:copy(CharacterEngine.list()), settings:{...set}, setAt:+keep("stickman-settings-at") || 0, words:load("stickman-words", {}), says:copy(says), saysAt:+keep("stickman-says-at") || 0, sounds:load("stickman-sounds", []), places:load("stickman-places", []), kits:load("stickman-kits", []), things:Things.all(), favs:load("stickman-favs", []), jobs:vids, gone:load("stickman-gone", {}), current:sid};
  }
  // जो पिछली बार था और अब नहीं है, वो हटाया गया है: उसका निशान रखते हैं ताकि दूसरे कंप्यूटर से वापस न आ जाए
  function buried(d){ const was = load("stickman-synced", null), now = [...d.stories.map(s => "s:" + s.id), ...d.characters.map(c => "c:" + nameKey(c.name)), ...d.jobs.map(j => "j:" + j.id), ...(d.places || []).map(p => "p:" + p.id), ...(d.kits || []).map(k => "k:" + k.id), ...(d.things || []).map(o => "o:" + o.id), ...(d.favs || []).map(f => "f:" + f)]; if (was) for (const k of was) if (!now.includes(k)) d.gone[k] ||= Date.now(); for (const k of now) if (was && !was.includes(k)) delete d.gone[k]; return d; }
  function merge(a, b){ // a = यहाँ का, b = बाहर का
    const gone = {...a.gone}; for (const k in b.gone || {}) gone[k] = Math.max(gone[k] || 0, b.gone[k]);
    const join = (x, y, key, pre) => { const m = new Map(x.map(i => [key(i), i])); for (const i of y || []){ const k = key(i), o = m.get(k); if (!o || (i.at || 0) > (o.at || 0)) m.set(k, pre === "c:" && o ? {...i, id:o.id} : i); } return [...m.values()].filter(i => !(gone[pre + key(i)] > (i.at || 0))); };
    return {...a, stories:join(a.stories, b.stories, s => s.id, "s:"), characters:join(a.characters, b.characters, c => nameKey(c.name), "c:"), jobs:join(a.jobs, b.jobs, j => j.id, "j:"), places:join(a.places || [], b.places, p => p.id, "p:"), kits:join(a.kits || [], b.kits, k => k.id, "k:"), things:join(a.things || [], b.things, o => o.id, "o:"), favs:[...new Set([...(a.favs || []), ...(b.favs || [])])].filter(f => !gone["f:" + f]),
      settings:(b.setAt || 0) > a.setAt ? b.settings : a.settings, setAt:Math.max(a.setAt, b.setAt || 0), words:{...b.words, ...a.words}, says:(b.saysAt || 0) > a.saysAt ? b.says : a.says, saysAt:Math.max(a.saysAt, b.saysAt || 0), sounds:[...new Map([...(b.sounds || []), ...a.sounds].map(s => [s.id, s])).values()], gone};
  }
  async function adopt(d){ // मिली हुई पोटली को ऐप में लगाना
    const mine = stories.find(s => s.id === sid), next = d.stories.length ? d.stories : stories, now = next.find(s => s.id === sid);
    stories = copy(next); saveStories(); CharacterEngine.replaceAll(d.characters); for (const k in DEF) if (typeof d.settings?.[k] === typeof DEF[k]) set[k] = d.settings[k]; if (set.narrator !== "auto") set.narrator = CharacterEngine.voiceNow(set.narrator, .9); keep("stickman-settings", JSON.stringify(set)); keep("stickman-settings-at", String(d.setAt));
    keep("stickman-words", JSON.stringify(d.words || {})); Story.relearn(); says = d.says || []; keep("stickman-says", JSON.stringify(says)); keep("stickman-says-at", String(d.saysAt || 0)); keep("stickman-sounds", JSON.stringify(d.sounds || [])); ownSounds(); Things.replace(d.things); for (const k of ["places", "kits", "favs"]) keep("stickman-" + k, JSON.stringify(d[k] || [])); keep("stickman-gone", JSON.stringify(d.gone || {}));
    const have = new Set((await Videos.all()).map(v => v.id)); for (const j of d.jobs || []) if (!have.has(j.id)) await Videos.save({...j, keys:[]}, true);
    if (!now) openStory(stories.find(s => s.id === d.current) || stories.slice().sort((a, b) => b.at - a.at)[0]); else if (!mine || JSON.stringify(now.items) !== JSON.stringify(items)) openStory(now); else build(true);
    charactersChanged(); if (tabNow !== "video" && !$("sub").hidden === false) redraw();
  }
  const assetsOf = d => [...new Set([...d.stories.flatMap(s => usedAssets(s.items)), ...(d.jobs || []).flatMap(j => usedAssets(j.items || [])), ...(d.sounds || []).map(s => s.id), ...(d.places || []).flatMap(p => [p.bg, p.bg0]), ...(d.characters || []).map(c => c.puppet?.img), ...(d.kits || []).flatMap(k => [k.set.logo, k.set.musicfile, k.set.introvid, k.set.outrovid]), d.settings.logo, d.settings.musicfile, d.settings.introvid, d.settings.outrovid].filter(Boolean))];

  async function sync(loud){
    if (busy || !ready()) return; if (!["idle", "play"].includes(mode)){ dirty = true; return later(60000); } busy = true; dirty = false; note = ""; paint();
    try {
      if (!st.who){ const u = await (await call("https://www.googleapis.com/drive/v3/about?fields=user(emailAddress)")).json(); st.who = u.user?.emailAddress || "Google"; }
      const list = await files(), id = list.get(FILE), out = id ? await (await call(`${API}/${id}?alt=media`)).json().catch(() => null) : null;
      const local = buried(await snapshot()), sum = out && out.app === "stickman" ? merge(local, out) : local, pick = x => JSON.stringify([x.stories.map(s => [s.id, s.at]).sort(), x.characters.map(c => [nameKey(c.name), c.at || 0]).sort(), x.jobs.map(j => j.id).sort(), x.setAt, x.saysAt, x.sounds.length, (x.places || []).map(p => p.id).sort(), (x.kits || []).map(p => p.id).sort(), (x.things || []).map(p => p.id).sort(), (x.favs || []).slice().sort(), Object.keys(x.words || {}).length, Object.keys(x.gone).length]);
      // पहले फ़ाइलें आएँ, फिर कहानी, ताकि रिकॉर्डिंग और फ़ोटो गायब न दिखें
      const ids = assetsOf(sum); let n = 0; for (const a of ids){ n++; const got = await Assets.read(a), key = "asset-" + a; if (got && !list.has(key)){ note = `फ़ाइलें भेज रहे हैं: ${n} / ${ids.length}`; paint(); await send(key, got); } else if (!got && list.has(key)){ note = `फ़ाइलें ला रहे हैं: ${n} / ${ids.length}`; paint(); await Assets.add(await (await call(`${API}/${list.get(key)}?alt=media`)).blob(), a); } }
      note = ""; if (pick(sum) !== pick(local) && mode === "idle"){ await adopt(sum); if (loud) toast("दूसरे कंप्यूटर का काम यहाँ आ गया।"); }
      if (!out || pick(sum) !== pick(out)) await send(FILE, new Blob([JSON.stringify({...sum, current:sid})], {type:"application/json"}), id);
      keep("stickman-synced", JSON.stringify([...sum.stories.map(s => "s:" + s.id), ...sum.characters.map(c => "c:" + nameKey(c.name)), ...sum.jobs.map(j => "j:" + j.id), ...sum.places.map(p => "p:" + p.id), ...sum.kits.map(k => "k:" + k.id), ...sum.things.map(o => "o:" + o.id), ...sum.favs.map(f => "f:" + f)])); keep("stickman-gone", JSON.stringify(sum.gone)); st.at = Date.now(); keepSt();
    } catch (e){ console.error(e); note = explainAI(e); if (loud) toast(note); dirty = true; }
    busy = false; paint(); if (dirty && ready()) later(60000);
  }
  const later = (ms = 15000) => { clearTimeout(timer); timer = setTimeout(() => sync(), ms); };
  function touch(k){ if (busy || !st.on || !/^stickman-(stories|library|settings|words|says|sounds|places|kits|things|favs)$/.test(k)) return; dirty = true; if (ready()) later(); }
  addEventListener("beforeunload", e => { if (busy) e.preventDefault(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden && dirty && ready()) sync(); else if (!document.hidden && ready() && Date.now() - st.at > 120000) sync(); });

  function start(){ if (Net.off || Net.bundled) return; window.onKept = touch; if (back()) sync(true); else if (ready()) sync(); else if (st.on && client() && web() && !ses("g-quiet")) login(true); } // पहले जुड़ा था तो बिना पूछे फिर जुड़ने की एक कोशिश

  /* ---- पूरा बैकअप, एक फ़ाइल में ---- */
  async function backup(){ const d = await snapshot(), assets = {}; for (const a of assetsOf(d)){ const b = await Assets.read(a); if (b) assets[a] = await Assets.toURL(b); } return new Blob([JSON.stringify({...d, backup:true, assets})], {type:"application/json"}); }
  async function restore(d){ for (const [id, u] of Object.entries(d.assets || {})) if (/^[a-z0-9]+$/.test(id) && /^data:/.test(u)) await Assets.add(Assets.fromURL(u), id); const {assets, backup, ...rest} = d; await adopt(merge(await snapshot(), {...rest, gone:{}})); }

  // Drive के छुपे फ़ोल्डर से सब कुछ मिटाकर लॉगआउट। इस ब्राउज़र का काम वैसा ही रहता है
  async function wipe(){ if (busy || !ready()) return; clearTimeout(timer); busy = true; note = "Drive से डेटा मिटा रहे हैं…"; paint(); try { for (let i = 0; i < 20; i++){ const l = [...(await files()).values()]; if (!l.length) break; for (const id of l) await call(`${API}/${id}`, {method:"DELETE"}); } try { localStorage.removeItem("stickman-synced"); } catch {} busy = false; dirty = false; note = ""; logout(); toast("Drive से आपका डेटा मिट गया और लॉगआउट हो गया।"); } catch (e){ busy = false; note = explainAI(e); paint(); } }
  function wipeButton(){ let sure = false; const b = el("button", {textContent:"Drive से मेरा सारा डेटा मिटाओ", disabled:busy, onclick:() => { if (sure) return wipe(); sure = true; b.textContent = "पक्का? वापस नहीं आएगा। फिर से दबाओ"; } }); return b; }

  /* ---- सेटिंग में दिखने वाला डिब्बा ---- */
  let box = null, me = null; const paint = () => { if (box && box.isConnected) card(box); if (me) face(me); };
  // ऊपर वाला बटन: लॉगिन नहीं है तो "साइन इन", है तो नाम का पहला अक्षर
  function face(b){ me = b; const on = ready(), t = on ? `${st.who || "लॉगिन है"}: सेव हो रहा है` : "Google से साइन इन"; b.classList.toggle("in", on); b.replaceChildren(on && st.who ? el("b", {textContent:st.who[0].toUpperCase()}) : icon("user"), on ? "" : el("span", {textContent:"साइन इन"})); b.title = t; b.setAttribute("aria-label", t); }
  function card(b = el("section", {className:"ai cloud"})){ fillCard(b); b.append(el("p", {className:"hint legals"}, ...legal())); return b; }
  function fillCard(b){
    box = b; if (Net.off || Net.bundled){ b.replaceChildren(el("div", {className:"head"}, el("h3", {textContent:"Google से लॉगिन"})), el("p", {className:"hint", textContent:Net.off ? "ऑफ़लाइन मोड चालू है, इसलिए Google सिंक और सेंट्रल लाइब्रेरी बंद हैं।" : "डेस्कटॉप ऐप में Google साइन इन नहीं होता। साइट पर पहले जैसा चलता है।"})); return b; } b.classList.toggle("on", ready()); const h = el("div", {className:"head"}, el("h3", {textContent:"Google से लॉगिन"})), p = (t, c = "hint") => el("p", {className:c, textContent:t}), err = note && !busy ? p(note, "bad") : null;
    if (!web()){ b.replaceChildren(h, p("ये साइट पर चलता है, कंप्यूटर की फ़ाइल से खोलने पर नहीं।")); return b; }
    if (ready()){ if (!asked) ask(); h.append(el("button", {textContent:"लॉगआउट", onclick:logout})); b.replaceChildren(h, ...(role === "user" ? [] : [el("div", {className:"chips"}, el("span", {className:"hint", textContent:role === "owner" ? "आप मालिक हो (एडमिन मोड)" : "आप एडमिन हो"}), el("button", {textContent:"एडमिन की स्क्रीन", onclick:() => Library.admin()}))]), p(`${st.who || "जुड़ रहा है"}। कहानियाँ, किरदार, सेटिंग, रिकॉर्डिंग और फ़ोटो अपने आप सेव होते हैं। दूसरे लैपटॉप पर इसी Google से लॉगिन करो, सब वहीं मिलेगा।`), el("p", {className:"writing", role:"status", textContent:busy ? note || "सेव हो रहा है…" : st.at ? "आख़िरी बार सेव: " + new Date(st.at).toLocaleString("hi-IN", {day:"numeric", month:"long", hour:"numeric", minute:"2-digit"}) : ""}), ...(err ? [err] : []), el("div", {className:"chips"}, el("button", {textContent:"अभी सेव करो", disabled:busy, onclick:() => sync(true)}), wipeButton()), p("बने हुए वीडियो और AI की key नहीं जाते। अधूरा AI वीडियो दूसरे लैपटॉप पर कहानी से आगे चलता है, और वीडियो के टुकड़े वहाँ नए सिरे से बनते हैं।")); return b; }
    if (client()){ b.replaceChildren(h, p("साइन इन ज़रूरी नहीं है, ऐप बिना इसके भी पूरा चलता है। लॉगिन करो तो सारा काम आपके अपने Google Drive में सेव रहेगा, और किसी भी लैपटॉप या फ़ोन पर वहीं से आगे चलेगा।"), ...(err ? [err] : []), el("div", {className:"chips"}, el("button", {className:"main", textContent:st.on ? "फिर से लॉगिन करो" : "Google से लॉगिन करो", onclick:() => login()}), CONFIG.googleClientId ? "" : el("button", {textContent:"Client ID बदलो", onclick:() => { keep("stickman-google-client", ""); paint(); }}))); return b; }
    const id = el("input", {type:"text", placeholder:"…apps.googleusercontent.com", spellcheck:false}), bad = p("", "bad"); id.setAttribute("aria-label", "Google Client ID");
    const link = (t, u) => el("a", {href:u, target:"_blank", rel:"noopener", textContent:t});
    b.replaceChildren(h, p("साइन इन ज़रूरी नहीं है, ऐप बिना इसके भी पूरा चलता है। इससे आपका काम दूसरे कंप्यूटर या फ़ोन पर भी मिल जाता है। इस साइट पर ये अभी चालू नहीं हुआ है।"), p("लॉगिन चालू करने के लिए Google की एक मुफ़्त Client ID चाहिए। ये बस एक बार बनानी है:"), el("ol", {className:"todo"},
      el("li", {}, link("Google Cloud Console", "https://console.cloud.google.com/projectcreate"), " में नया प्रोजेक्ट बनाओ, जैसे stickman।"),
      el("li", {}, link("Google Auth Platform", "https://console.cloud.google.com/auth/overview"), " में ऐप का नाम और अपना ईमेल भरो, Audience में External चुनो, और अपना Gmail टेस्ट यूज़र में जोड़ो।"),
      el("li", {}, link("Google Drive API", "https://console.cloud.google.com/apis/library/drive.googleapis.com"), " खोलकर Enable दबाओ।"),
      el("li", {}, link("Clients", "https://console.cloud.google.com/auth/clients"), " में Create client, फिर Web application चुनो। Authorized redirect URIs में ये डालो: ", el("code", {textContent:here()})),
      el("li", {textContent:"जो Client ID मिले उसे यहाँ पेस्ट करो। Client secret की ज़रूरत नहीं है, उसे कहीं मत डालना।"})), el("div", {className:"keyrow"}, id, el("button", {className:"main", textContent:"सेव करो", onclick:() => { const v = id.value.trim(); if (!/^[\w-]+\.apps\.googleusercontent\.com$/.test(v)){ bad.textContent = "ये Client ID नहीं लगती। उसके आख़िर में .apps.googleusercontent.com होता है।"; return; } keep("stickman-google-client", v); paint(); }})), bad); return b;
  }
  return {start, card, face, sync, backup, restore, merge, snapshot, adopt, ready, idToken, ask, role:() => role};
})();
