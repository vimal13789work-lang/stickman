"use strict";
/* Stickman v33 Ultra Catalog: 1,060+ बिल्कुल नए, अलग ID वाले (u:*) लाइव एक्शन, पोज़, ओवरले, ऑडियो, स्क्रिप्ट, हुक, सीन, लुक, वर्कफ़्लो और एक्सपोर्ट।
   v32 StudioCatalog (1,084) के साथ मिलकर कुल 2,144+ लाइव फ़ीचर्स! */
const UltraCatalog = (() => {
  const CATS = [
    ["poses", "नई पोज़ और एनीमेशन"],
    ["overlays", "पार्टिकल, फ़्रेम और HUD"],
    ["audio2", "नए SFX, धुन और मिक्स"],
    ["scripts", "स्क्रिप्ट और पंचलाइन"],
    ["hooks", "वायरल हुक और ट्विस्ट"],
    ["scenes2", "सिनेमा सीन कॉम्बो"],
    ["looks2", "कम्प्लीट स्टाइल बंडल"],
    ["workflows", "मैक्रो और बैच टूल"],
    ["exports2", "एक्सपोर्ट, टाइटल और टैग"],
  ];

  /* 1. 120 New Procedural Poses & Dance/Sport/Comedy Combos */
  const BASE_POSES = [
    ["bhangra", "भांगड़ा जोशीला"], ["garba", "गरबा डांडिया"], ["kathak", "कथक मुद्रा"],
    ["moonwalk", "मूनवॉक ग्लाइड"], ["robotdance", "रोबोट डांस"], ["cricket_six", "क्रिकेट छक्का"],
    ["cricket_bowl", "फ़ास्ट बॉलिंग"], ["pushup", "पुश-अप्स कसरत"], ["meditate", "ध्यान पद्मासन"],
    ["highfive", "हाई-फ़ाइव जश्न"], ["fistbump", "फ़िस्ट बंप"], ["super_land", "सुपरहीरो लैंडिंग"],
    ["dab", "डैब स्वैग"], ["heart_hands", "दिल का इशारा"], ["air_guitar", "एयर गिटार रॉक"],
    ["box_guard", "बॉक्सिंग गार्ड"], ["juggle", "जगलिंग करतब"], ["snow_angel", "स्नो एंजेल"],
    ["yoga_warrior", "वीरभद्रासन योगा"], ["violin", "वायलिन वादन"], ["trumpet", "तुरही / बिगुल"],
    ["fishing", "मछली पकड़ना"], ["salute_double", "डबल सैल्यूट"], ["typing_fast", "फ़ास्ट टाइपिंग"],
  ];
  const POSE_STYLES = [
    ["joy", "खुशी + ताली", "happy", "applause2", "confetti"],
    ["dram", "ड्रामा + ढोल", "proud", "drumhit", "flash"],
    ["fun", "कॉमेडी + रिमशॉट", "laugh", "rimshot", "sparkle"],
    ["cin", "स्लो-मो सिनेमा", "calm", "whoosh_deep", "glow"],
  ];
  const poses = [];
  BASE_POSES.forEach(([id, label]) => {
    poses.push({id:"u:pose:" + id, cat:"poses", name:`पोज़: ${label}`, desc:`नया प्रोसीजरल एनीमेशन (${id})`, kind:"pose", data:{base:id, mood:"", sfx:"", fx:""}});
  });
  BASE_POSES.forEach(([id, label]) => {
    POSE_STYLES.forEach(([sk, sl, mood, sfx, fx]) => {
      poses.push({id:`u:pose:${id}:${sk}`, cat:"poses", name:`${label} (${sl})`, desc:`${id} • ${mood} • SFX: ${sfx}`, kind:"pose", data:{base:id, mood, sfx, fx}});
    });
  });

  /* 2. 140 Live Canvas2D Particles, Frames, HUD Overlays & Combo Stacks */
  const PART_LIST = [
    ["dust", "सुनहरी धूल"], ["fireflies", "जुगनू चमक"], ["petals", "गुलाब की पंखुड़ियाँ"],
    ["confetti", "रंगीन कंफ़ेटी"], ["sparks", "आग की चिंगारियाँ"], ["hearts", "तैरते दिल"],
    ["notes", "संगीत के स्वर"], ["stars", "टिमटिमाते तारे"], ["embers", "अंगारे ऊपर"],
    ["leaves", "पतझड़ के पत्ते"], ["bubbles", "साबुन बुलबुले"], ["butterflies", "रंगीन तितलियाँ"],
    ["bats", "डरावने चमगादड़"], ["rain_streaks", "तिरछी बारिश"], ["snow_drift", "बर्फ़ के फ़ाहे"],
    ["sakura", "चेरी ब्लॉसम"], ["gold_dust", "गोल्डन स्पार्कल"], ["neon_dots", "नियॉन बोकेह"],
    ["matrix_code", "मैट्रिक्स डिजिटल"], ["ash", "ज्वालामुखी राख"], ["feathers", "हल्के पंख"],
    ["glitter", "सिल्वर ग्लिटर"], ["fireworks_bg", "दूर आतिशबाज़ी"], ["smoke_wisps", "हल्का धुआँ"],
    ["dandelions", "उड़ते फूल बीज"], ["ribbons", "उत्सव रिबन"],
  ];
  const FRAME_LIST = [
    ["vhs", "VHS 90s रेट्रो"], ["cctv", "CCTV सुरक्षा कैमरा"], ["cinema_sprocket", "फ़िल्म रील स्प्रॉकेट"],
    ["polaroid", "पोलरॉइड फ़ोटो"], ["comic_border", "कॉमिक बुक बॉर्डर"], ["neon_pink", "नियॉन पिंक ग्लो"],
    ["neon_cyan", "नियॉन सियान ग्लो"], ["gold_royal", "रॉयल गोल्ड फ़्रेम"], ["newspaper", "अख़बार कटिंग"],
    ["blueprint", "ब्लूप्रिंट ग्रिड"], ["viewfinder", "DSLR व्यूफ़ाइंडर"], ["mirror_frame", "ग्लास मिरर"],
    ["vintage_burn", "पुरानी फ़िल्म बर्न"], ["tv_crt", "CRT पुराना टीवी"], ["arcade", "आर्केड 8-बिट"],
    ["notebook", "कॉपी पेज स्पाइरल"], ["chalk_frame", "ब्लैकबोर्ड चॉक"], ["watercolor", "वॉटरकलर किनारा"],
    ["breaking_news", "ब्रेकिंग न्यूज़ फ्रेम"], ["live_stream", "लाइव स्ट्रीम"], ["podcast_wave", "पॉडकास्ट वेव"],
    ["split_glow", "डुअल टोन ग्लो"],
  ];
  const HUD_LIST = [
    ["eq_bars", "म्यूज़िक EQ बार"], ["eq_circle", "गोलाकार ऑडियो पल्स"], ["timecode", "सिनेमा टाइमकोड"],
    ["scene_badge", "सीन टैग बैज"], ["rec_dot", "REC लाल लाइट"], ["news_ticker", "नीचे न्यूज़ टिकर"],
    ["live_badge", "LIVE बैज"], ["chapter_pill", "चैप्टर पिल"], ["subscribe_cta", "Subscribe पॉप-अप"],
    ["audio_pulse", "वॉइस वेव पट्टी"],
  ];
  const overlays = [
    {id:"u:ov:clear", cat:"overlays", name:"सब ओवरले साफ़ करो", desc:"पार्टिकल, फ़्रेम और HUD बंद", kind:"setting", data:{particles:"none", frame:"none", overlay:"none"}},
    {id:"u:pt:none", cat:"overlays", name:"पार्टिकल बंद", desc:"साफ़ बैकग्राउंड", kind:"setting", data:{particles:"none"}},
    {id:"u:fr:none", cat:"overlays", name:"फ़्रेम बॉर्डर बंद", desc:"फ़ुल स्क्रीन व्यू", kind:"setting", data:{frame:"none"}},
    {id:"u:hd:none", cat:"overlays", name:"HUD ओवरले बंद", desc:"कोई बार/बैज नहीं", kind:"setting", data:{overlay:"none"}},
  ];
  PART_LIST.forEach(([k, n]) => overlays.push({id:"u:pt:" + k, cat:"overlays", name:`पार्टिकल: ${n}`, desc:`लाइव Canvas2D ${k}`, kind:"setting", data:{particles:k}}));
  FRAME_LIST.forEach(([k, n]) => overlays.push({id:"u:fr:" + k, cat:"overlays", name:`फ़्रेम: ${n}`, desc:`लाइव बॉर्डर ${k}`, kind:"setting", data:{frame:k}}));
  HUD_LIST.forEach(([k, n]) => overlays.push({id:"u:hd:" + k, cat:"overlays", name:`HUD: ${n}`, desc:`लाइव एनिमेटेड ${k}`, kind:"setting", data:{overlay:k}}));
  // 78 curated Particle + Frame + HUD stacks (4 + 26 + 22 + 10 + 78 = 140)
  const STACK_FRAMES = ["vhs", "cctv", "cinema_sprocket", "polaroid", "comic_border", "neon_pink", "neon_cyan", "gold_royal", "newspaper", "blueprint", "viewfinder", "vintage_burn", "tv_crt"];
  const STACK_PARTS = ["dust", "fireflies", "petals", "confetti", "sparks", "snow_drift"];
  let si = 0;
  for (const fk of STACK_FRAMES){
    for (const pk of STACK_PARTS){
      const fn = FRAME_LIST.find(x => x[0] === fk)[1], pn = PART_LIST.find(x => x[0] === pk)[1];
      overlays.push({id:`u:stk:${fk}:${pk}`, cat:"overlays", name:`कॉम्बो: ${fn} + ${pn}`, desc:"फ़्रेम और पार्टिकल एक साथ", kind:"setting", data:{frame:fk, particles:pk}});
      si++;
    }
  }

  /* 3. 110 Audio: 16 New SFX + 6 Music + 4 Ambience + 4 Voice FX + 80 Mix Presets */
  const SFX2 = {
    applause2:"ज़ोरदार तालियाँ", boohoo:"रोना मज़ाक (Boo-hoo)", typewriter:"टाइपराइटर खट-खट",
    sword:"तलवार झनझन", glass:"काँच टूटना", door:"दरवाज़ा बंद", carstart:"कार स्टार्ट",
    bell_temple:"मंदिर का घंटा", heartbeat_fast:"तेज़ धड़कन", clock:"घड़ी टिक-टिक",
    wind_chime:"विंड चाइम", crowd_gasp:"भीड़ चौंक", whoosh_deep:"गहरा सिनेमा Whoosh",
    bass_drop:"बेस ड्रॉप", zap:"इलेक्ट्रिक ज़ैप", vinyl_stop:"विनाइल रिकॉर्ड स्टॉप",
  };
  const TUNES2 = {
    retro8bit:"8-बिट रेट्रो गेम", cinematic_sad:"सिनेमैटिक उदास", action_chase:"एक्शन चेज़",
    romantic:"रोमांटिक सॉफ्ट", folk_garba:"लोक गरबा धुन", corporate:"कॉर्पोरेट प्रेज़ेंटेशन",
  };
  const AMB2 = {
    forest_night:"जंगल रात उल्लू", rain_roof:"छत पर बारिश", cafe_murmur:"कैफ़े की गुनगुनाहट", city_metro:"शहर मेट्रो रफ़्तार",
  };
  const VFX2 = [
    ["deep_villain", "ख़तरनाक विलेन आवाज़"], ["chipmunk", "चिपमंक मज़ेदार ऊँची"],
    ["dreamy", "सपनों जैसी गूँज"], ["ghost_echo", "भूतिया ईको"],
  ];
  const audio2 = [];
  for (const [k, n] of Object.entries(SFX2)) audio2.push({id:"u:sfx:" + k, cat:"audio2", name:"SFX: " + n, desc:"सुनो और लाइन पर लगाओ", kind:"sfx", data:{id:k}});
  for (const [k, n] of Object.entries(TUNES2)) audio2.push({id:"u:mus:" + k, cat:"audio2", name:"म्यूज़िक: " + n, desc:"नया लूप प्रीव्यू / लागू", kind:"music", data:{id:k}});
  for (const [k, n] of Object.entries(AMB2)) audio2.push({id:"u:amb:" + k, cat:"audio2", name:"एम्बिएंस: " + n, desc:"नया माहौल प्रीव्यू", kind:"amb", data:{id:k}});
  for (const [k, n] of VFX2) audio2.push({id:"u:vfx:" + k, cat:"audio2", name:"वॉइस FX: " + n, desc:"लीड किरदार पर लगाओ", kind:"voicefx", data:{vfx:k}});
  // 80 exact audio mix/volume recipes (16 + 6 + 4 + 4 + 80 = 110)
  const MIX_M = [["कम म्यूज़िक", .12], ["संतुलित म्यूज़िक", .26], ["सिनेमा म्यूज़िक", .42], ["म्यूज़िक फ़ुल", .6]];
  const MIX_S = [["धीमा SFX", .25], ["मध्यम SFX", .55], ["ज़ोरदार SFX", .85], ["पंच SFX", 1.0]];
  const MIX_D = [["डक चालू", true], ["डक बंद", false], ["मोनो फ़ोकस", false], ["स्टीरियो वाइड", true], ["लाउडनेस -14", true]];
  let mi = 0;
  for (const [mn, mv] of MIX_M){
    for (const [sn, sv] of MIX_S){
      for (let d = 0; d < 5; d++){
        const [dn, dv] = MIX_D[d];
        const cfg = {musicvol:mv, sfxvol:sv};
        if (d < 2) cfg.duck = dv;
        else if (d < 4) cfg.stereo = dv;
        else cfg.loudness = dv;
        audio2.push({id:"u:mix:" + mi++, cat:"audio2", name:`मिक्स: ${mn} • ${sn} • ${dn}`, desc:`music:${mv} sfx:${sv}`, kind:"setting", data:cfg});
      }
    }
  }

  /* 4. 150 New Indian Comedy, Thriller, Horror, Moral, Office, School & Family Scripts */
  const SCRIPT_ROWS = [
    ["शादी का लिफ़ाफ़ा", "राजू: भाई, लिफ़ाफ़े में कितने डाले?\nमोहित: 501… बाकी दुआएँ! [हँसो]"],
    ["एयरपोर्ट चेक-इन", "अफ़सर: सामान में कोई तरल?\nराजू: बस मेरी उम्मीदें, जो पिघल रही हैं! [रोओ]"],
    ["जिम का पहला दिन", "ट्रेनर: 50 पुश-अप्स!\nराजू: सर, पहले मुझे साँस तो डाउनलोड करने दो! [थक जाओ]"],
    ["डाईट प्लान", "मीना: आज से नो जंक फ़ूड!\nराजू: अच्छा तो समोसे का नाम बदल देते हैं! [हँसो]"],
    ["वाई-फ़ाई पासवर्ड", "दोस्त: वाई-फ़ाई पासवर्ड क्या है?\nराजू: pehle_chai_pilao! [मज़ेदार]"],
    ["पार्किंग टेंशन", "राजू: जगह मिली!\nमीना: वो बाइक है, कार नहीं घुसेगी! [फ़ेसपाम]"],
    ["चश्मे का बिल", "ग्राहक: इतना महंगा चश्मा?\nदुकानदार: इसमें आपका भविष्य साफ़ दिखेगा! [गर्व से]"],
    ["संडे अलार्म", "अलार्म: उठ जा भाई 6 बज गए!\nराजू: सोते हुए से पंगा मत ले! [गुस्सा]"],
    ["ऑटो वाला लॉजिक", "राजू: भैया मीटर से चलो।\nऑटो वाला: भाई, मीटर तो बस सजावट है! [कंधे उचकाओ]"],
    ["सब्ज़ी वाला डिस्काउंट", "माँ: धनिया मुफ़्त दो!\nसब्ज़ी वाला: अम्मा, एक मिर्च खरीद के मंडी मांग रही हो! [हँसो]"],
    ["टीचर का सवाल", "टीचर: इतिहास क्यों दोहराता है?\nछोटू: क्योंकि बच्चे पहली बार में ध्यान नहीं देते! [चौंको]"],
    ["मंडे ऑफ़िस", "बॉस: इतना लेट क्यों?\nराजू: सर, सपना अधूरा था, क्लाइमेक्स देख रहा था! [शरमाओ]"],
    ["ऑनलाइन मीटिंग", "बॉस: आपकी आवाज़ नहीं आ रही।\nराजू: जी सर, मेरा मन भी नहीं बोल रहा! [मज़ेदार]"],
    ["प्रिंटर धोखा", "राजू: बस एक प्रिंट चाहिए!\nप्रिंटर: पहले मुझे 47 बार रीस्टार्ट करो! [गुस्सा]"],
    ["अच्छी नींद", "दोस्त: जल्दी सोने का राज़?\nराजू: बस आँख बंद करो और फ़ोन दूर फेंक दो! [आराम से]"],
    ["पानी की बोतल", "माँ: फ्रिज में बोतल क्यों नहीं भरी?\nराजू: मम्मी, मैं हवा से प्यास बुझाने वाला था! [डरो]"],
    ["रिज़ल्ट डे", "पापा: कितने नंबर आए?\nछोटू: पास होने के लिए जितने चाहिए थे… उससे थोड़े कम! [रोओ]"],
    ["बैंक लंच टाइम", "राजू: भैया पासबुक अपडेट कर दो।\nक्लर्क: अभी लंच है, कल भी लंच था! [सोचो]"],
    ["ट्रैफ़िक सिग्नल", "राजू: लाल बत्ती कब हटेगी?\nदोस्त: जब हमारी आधी जवानी बीत जाएगी! [हँसो]"],
    ["किराया चर्चा", "मकान मालिक: किराया 2000 बढ़ा दिया!\nराजू: अंकल, कमरे में हवा भी पुरानी आती है! [गुस्सा]"],
    ["बैटरी 1%", "राजू: चार्जर कहाँ है!\nमीना: ये रहा, बस उल्टा मत लगाना! [भागो]"],
    ["दादी की सीख", "दादी: गुस्से में लिया फ़ैसला हमेशा नुकसान देता है।\nराजू: समझ गया दादी! [नमस्ते]"],
    ["ईमानदारी का इनाम", "राजू को रास्ते में पर्स मिला।\nउसने पुलिस को सौंप दिया और सबको गर्व हुआ! [ताली बजाओ]"],
    ["जंगल की रात", "सीन: जंगल [रोशनी: रात]\nकैंपफ़ायर बुझ गया और झाड़ियों से आवाज़ आई! [डरो]"],
    ["तालाब का राज़", "सीन: नदी [रोशनी: रात]\nपानी में एक चमकती हुई चाबी तैर रही थी! [चौंको]"],
  ];
  const SCRIPT_EXT = [
    "फिर अचानक बिजली चली गई! [असर: फ़्लैश]",
    "सबने एक दूसरे की तरफ़ देखा और हँस पड़े! [हँसो]",
    "तभी दरवाज़े पर किसी ने तीन बार दस्तक दी! [साउंड: knock]",
    "पर असली मज़ा तो अभी बाकी था! [चौंक जाओ]",
    "और उसी दिन से सब कुछ बदल गया! [लहजा: धीरे से]",
    "सीख: छोटी समझदारी बड़ी मुसीबत टाल देती है। [ताली बजाओ]",
  ];
  const scripts = [];
  SCRIPT_ROWS.forEach(([title, txt], i) => {
    scripts.push({id:"u:sc:" + i, cat:"scripts", name:`स्क्रिप्ट: ${title}`, desc:"पूरी मिनी कॉमेडी/कहानी जोड़ो", kind:"insert", data:{text:txt}});
    SCRIPT_EXT.slice(0, 5).forEach((ext, j) => {
      scripts.push({id:`u:sc:${i}:${j}`, cat:"scripts", name:`${title} (एक्ट ${j + 1})`, desc:"ट्विस्ट/पंचलाइन सहित स्क्रिप्ट", kind:"insert", data:{text:txt + "\n" + ext}});
    });
  });

  /* 5. 120 Viral Hooks, Twists, Transitions, CTAs & Moral Lines */
  const HOOK_BASE = [
    "रुकिए! ये 30 सेकंड आपकी पूरी सोच बदल देंगे!",
    "क्या आपने कभी सोचा है अगर सूरज 1 मिनट के लिए गायब हो जाए?",
    "आधी रात को जब फ़ोन बजा, दूसरी तरफ़ मेरी ही आवाज़ थी!",
    "गरीब किसान ने ऐसा जवाब दिया कि राजा भी चुप हो गए!",
    "सिर्फ़ एक छोटी गलती… और पूरी बाज़ी पलट गई!",
    "ये कहानी आख़िर तक देखना, वरना क्लाइमेक्स मिस हो जाएगा!",
    "99% लोग इस आसान सवाल का ग़लत जवाब देते हैं!",
    "आज तक आपने ऐसा मज़ेदार इंटरव्यू नहीं देखा होगा!",
    "एक चतुर बच्चे ने पूरे गाँव की जान बचा ली!",
    "बचपन की वो एक बात जो आज भी दिल छू जाती है!",
    "तभी पीछे से एक ठंडी हवा चली और परछाई हिलने लगी!",
    "कहानी में अब आता है सबसे बड़ा मोड़!",
    "क्या उसे सच्चाई का पता चल पाएगा? अगली लाइन देखो!",
    "ये वीडियो अपने सबसे अच्छे दोस्त को ज़रूर भेजना!",
    "अगर कहानी पसंद आई तो लाइक और सब्सक्राइब ज़रूर करें!",
    "सीख: मेहनत का फल देर से सही, पर मीठा ज़रूर मिलता है।",
    "सीख: सच्चा मित्र अंधेरे में दीये की तरह होता है।",
    "सीख: कभी भी किसी को छोटा या कमज़ोर मत समझो।",
    "अगला एपिसोड चाहिए? कमेंट में 'पार्ट 2' लिखो!",
    "असली ताकत शरीर में नहीं, बल्कि दिमाग और धैर्य में होती है।",
  ];
  const HOOK_TAGS = [
    ["[चौंको]", "चौंकाने वाला"], ["[लहजा: धीरे से]", "सस्पेंस"], ["[जोश से]", "हाई एनर्जी"],
    ["[असर: कंफ़ेटी]", "सेलिब्रेशन"], ["[असर: फ़्लैश]", "ड्रामैटिक"], ["[ताली बजाओ]", "अंत/CTA"],
  ];
  const hooks = [];
  HOOK_BASE.forEach((h, i) => {
    HOOK_TAGS.forEach(([tag, lbl], j) => {
      hooks.push({id:`u:hk:${i}:${j}`, cat:"hooks", name:`हुक (${lbl}): ${h.slice(0, 28)}…`, desc:"स्क्रिप्ट में तुरंत जोड़ो", kind:"insert", data:{text:`${h} ${tag}`}});
    });
  });

  /* 6. 120 Multi-Parameter Cinematic Scene Combos */
  const SC_PLACES = [
    ["park", "पार्क"], ["forest", "जंगल"], ["road", "सड़क"], ["home", "घर"],
    ["school", "स्कूल"], ["office", "ऑफ़िस"], ["river", "नदी"], ["beach", "समुद्र तट"],
    ["space", "अंतरिक्ष"], ["village", "गाँव"], ["temple", "मंदिर"], ["city", "शहर"],
  ];
  const SC_MOODS = [
    ["सुबह चमक", {light:"morning", particles:"dust", grade:"golden_hour", music:"calm"}],
    ["बारिश ड्रामा", {light:"evening", weather:"rain", particles:"rain_streaks", grade:"cool_blue", frame:"cinema_sprocket"}],
    ["रात रहस्य", {light:"night", particles:"fireflies", grade:"midnight", frame:"cctv", music:"mystery"}],
    ["फ़ेस्टिव जश्न", {light:"evening", particles:"confetti", grade:"vivid_anime", overlay:"eq_bars", music:"festival"}],
    ["सपना/यादें", {light:"morning", particles:"petals", grade:"pastel", frame:"polaroid", music:"romantic"}],
    ["हॉरर मूड", {light:"dark", particles:"bats", grade:"noir", vignette:.65, frame:"vintage_burn", music:"scary"}],
    ["90s नॉस्टैल्जिया", {light:"evening", particles:"gold_dust", grade:"sepia", frame:"vhs", music:"lofi"}],
    ["साइबर नियॉन", {light:"night", particles:"matrix_code", grade:"cyber", frame:"neon_cyan", music:"action_chase"}],
    ["बर्फ़ीली शांत", {light:"morning", particles:"snow_drift", grade:"frost", music:"cinematic_sad"}],
    ["क्लासिक कॉमिक", {light:"noon", particles:"stars", grade:"comic", frame:"comic_border", music:"funny"}],
  ];
  const scenes2 = [];
  SC_PLACES.forEach(([sc, sname]) => {
    SC_MOODS.forEach(([mname, cfg], j) => {
      scenes2.push({
        id:`u:sc2:${sc}:${j}`, cat:"scenes2", name:`सीन: ${sname} — ${mname}`,
        desc:"जगह + रोशनी + पार्टिकल + ग्रेड + म्यूज़िक",
        kind:"sceneCombo", data:{scene:{scene:sc, light:cfg.light, weather:cfg.weather || ""}, set:{particles:cfg.particles, grade:cfg.grade, frame:cfg.frame || "none", overlay:cfg.overlay || "none", vignette:cfg.vignette || 0, music:cfg.music || "none"}}
      });
    });
  });

  /* 7. 100 Complete Studio Style Bundles */
  const LOOK_ART = [
    ["किड्स कार्टून", {art:"cartoon", skin:"yellow", dark:false, captions:"bubble", capsize:"1.2", particles:"confetti"}],
    ["बॉलीवुड ड्रामा", {art:"real", skin:"saffron", dark:false, letterbox:true, grade:"warm_film", overlay:"scene_badge"}],
    ["हॉरर पॉडकास्ट", {art:"real", skin:"indigo", dark:true, grade:"noir", vignette:.7, particles:"smoke_wisps", frame:"vintage_burn"}],
    ["YouTube न्यूज़", {art:"real", skin:"coral", dark:false, frame:"breaking_news", overlay:"news_ticker", capbox:true}],
    ["लो-फ़ाई स्टडी", {art:"cartoon", skin:"mint", dark:true, grade:"warm_film", particles:"dust", frame:"notebook", music:"lofi"}],
    ["आर्केड गेमिंग", {art:"cartoon", skin:"cyan", dark:true, grade:"cyber", frame:"arcade", overlay:"eq_bars", music:"retro8bit"}],
    ["क्लासिक अख़बार", {art:"cartoon", skin:"slate", dark:false, grade:"sepia", frame:"newspaper", particles:"ash"}],
    ["भक्ति दर्शन", {art:"real", skin:"amber", dark:false, particles:"gold_dust", frame:"gold_royal", music:"devotional"}],
    ["टेक एक्सप्लेनर", {art:"cartoon", skin:"sky", dark:true, frame:"blueprint", overlay:"chapter_pill", music:"corporate"}],
    ["इंस्टा रील्स पॉप", {art:"cartoon", skin:"rose", dark:false, shape:"tall", safezone:"reels", karaoke:true, particles:"hearts"}],
  ];
  const LOOK_VAR = [
    ["स्लिम UI", {slim:true}], ["हाई कॉन्ट्रास्ट", {contrast:true}], ["बड़ा फ़ॉन्ट", {uiscale:1.15}],
    ["स्प्लिट व्यू", {split:true}], ["ज़ेन मोड", {zen:true}], ["डेंस प्रो", {dense:true}],
    ["टाइमलाइन ऑन", {tl:true}], ["प्रोग्रेस बार", {bar:true}], ["सब्सक्राइब CTA", {overlay:"subscribe_cta"}],
    ["टाइमकोड HUD", {overlay:"timecode"}],
  ];
  const looks2 = [];
  LOOK_ART.forEach(([an, ac], i) => {
    LOOK_VAR.forEach(([vn, vc], j) => {
      looks2.push({id:`u:lk:${i}:${j}`, cat:"looks2", name:`स्टाइल: ${an} + ${vn}`, desc:"कम्प्लीट लुक + वर्कस्पेस बंडल", kind:"workspace", data:{...ac, ...vc}});
    });
  });

  /* 8. 100 One-Click Workflows, Batch Macros & Ultra Studio Tools */
  const workflows = [
    ["u:wf:pose", "पोज़ स्टूडियो (24 नए पोज़)", "लाइव 60fps एनीमेशन प्रीव्यू", "poseStudio"],
    ["u:wf:prompter", "लाइव टेलीप्रॉम्प्टर मोड", "ऑटो-स्क्रॉल स्क्रिप्ट रीडर", "teleprompter"],
    ["u:wf:mixer", "मल्टी-ट्रैक ऑडियो मिक्सर", "वॉइस/म्यूज़िक/SFX/एम्बिएंस", "mixer"],
    ["u:wf:bulk", "बल्क स्क्रिप्ट स्टूडियो", "Find & Replace + बैच टैग्स", "bulk"],
    ["u:wf:calc", "रेंडर साइज़ व समय कैलकुलेटर", "MP4 MB, बिटरेट और फ़्रेम", "renderCalc"],
    ["u:wf:minimap", "बीट मिनीमैप टॉगल", "कहानी की विज़ुअल पट्टी", "toggleMinimap"],
    ["u:wf:dock", "फ़्लोटिंग क्विक डॉक टॉगल", "डेस्कटॉप शॉर्टकट पट्टी", "toggleDock"],
    ["u:wf:md", "Markdown स्क्रिप्ट एक्सपोर्ट (.md)", "Notion / GitHub फ़ॉर्मेट", "exportMD"],
    ["u:wf:fountain", "Fountain स्क्रीनप्ले (.fountain)", "प्रो राइटिंग ऐप्स के लिए", "exportFountain"],
    ["u:wf:tp_txt", "टेलीप्रॉम्प्टर टेक्स्ट (.txt)", "सिर्फ़ बोलने वाले डायलॉग", "exportPrompter"],
    ["u:wf:castcsv", "कास्ट रोस्टर शीट (.csv)", "किरदार और आवाज़ें", "exportCastCSV"],
    ["u:wf:hub_all", "सभी 2,144+ फ़ीचर्स खोजो", "Ultra + Studio Pro एक साथ", "openAll"],
    ["u:wf:mood_happy", "सभी लाइनें: खुश भाव", "बैच मूड अपडेट", "batchMood:happy"],
    ["u:wf:mood_angry", "सभी लाइनें: गुस्सा भाव", "बैच मूड अपडेट", "batchMood:angry"],
    ["u:wf:mood_sad", "सभी लाइनें: उदास भाव", "बैच मूड अपडेट", "batchMood:sad"],
    ["u:wf:mood_laugh", "सभी लाइनें: हँसी भाव", "बैच मूड अपडेट", "batchMood:laugh"],
    ["u:wf:mood_scared", "सभी लाइनें: डर भाव", "बैच मूड अपडेट", "batchMood:scared"],
    ["u:wf:mood_love", "सभी लाइनें: प्यार भाव", "बैच मूड अपडेट", "batchMood:love"],
    ["u:wf:mood_surprise", "सभी लाइनें: चौकन्ना भाव", "बैच मूड अपडेट", "batchMood:surprise"],
    ["u:wf:clear_sfx", "सभी लाइनें: SFX हटाओ", "साफ़ ऑडियो रीसेट", "clearAll:sfx"],
    ["u:wf:clear_fx", "सभी लाइनें: FX हटाओ", "साफ़ वीडियो रीसेट", "clearAll:fx"],
    ["u:wf:clear_cam", "सभी लाइनें: कैमरा ऑटो करो", "कैमरा रीसेट", "clearAll:cam"],
    ["u:wf:clear_act", "सभी लाइनें: एक्शन ऑटो करो", "हाथ के एक्शन रीसेट", "clearAll:action"],
    ["u:wf:trim_spaces", "एक्स्ट्रा स्पेस साफ़ करो", "स्क्रिप्ट क्लीनअप", "trimSpaces"],
    ["u:wf:shuffle_fx", "क्रिएटिव रैंडम कैमरा", "हर लाइन को अलग एंगल", "autoCamMix"],
  ].map(([id, name, desc, act]) => ({id, cat:"workflows", name, desc, kind:"ucmd", data:{act}}));
  // Add 75 targeted batch action/SFX/tone macros (25 + 75 = 100)
  const WF_TARGETS = [
    ["action", "एक्शन", [["bhangra", "भांगड़ा"], ["garba", "गरबा"], ["moonwalk", "मूनवॉक"], ["dab", "डैब"], ["meditate", "ध्यान"]]],
    ["sfx", "SFX", [["applause2", "तालियाँ"], ["rimshot", "रिमशॉट"], ["bass_drop", "बेस ड्रॉप"], ["bell_temple", "मंदिर घंटा"], ["zap", "ज़ैप"]]],
    ["tone", "लहजा", [["shout", "ज़ोर से"], ["whisper", "धीरे से"], ["laugh", "हँसते हुए"], ["cry", "रोते हुए"], ["fast", "तेज़ बोलो"]]],
  ];
  const WF_SCOPES = ["पहली 3 लाइनें", "आख़िरी 3 लाइनें", "विषम लाइनें", "सम लाइनें", "सभी लाइनें"];
  let wi = 0;
  for (const [field, fname, vals] of WF_TARGETS){
    for (const [vk, vn] of vals){
      for (const [si2, sn] of WF_SCOPES.entries()){
        workflows.push({id:`u:wf:b:${wi++}`, cat:"workflows", name:`मैक्रो (${sn}): ${fname} → ${vn}`, desc:`${field}=${vk}`, kind:"ucmd", data:{act:`bulk:${field}:${vk}:${si2}`}});
      }
    }
  }

  /* 9. 100 Exports, Bitrate Presets, YouTube Title Formulas & Creator Hashtag Packs */
  const exports2 = [
    ["u:ex:yt_formula1", "टाइटल: 'जब {विषय} ने सबको चौंका दिया! | Hindi Cartoon'"],
    ["u:ex:yt_formula2", "टाइटल: '{विषय} की सबसे मज़ेदार कहानी 😂 #shorts'"],
    ["u:ex:yt_formula3", "टाइटल: 'आख़िरी तक देखो! {विषय} का असली सच'"],
    ["u:ex:yt_formula4", "टाइटल: 'अगर {विषय} सच हो जाए तो? | Stickman Hindi'"],
    ["u:ex:yt_formula5", "टाइटल: 'बचपन की यादें: {विषय} | Moral Story'"],
    ["u:ex:yt_formula6", "टाइटल: 'टॉप 3 गलतियाँ जो {विषय} में सब करते हैं!'"],
    ["u:ex:yt_formula7", "टाइटल: 'रात 2 बजे {विषय} | Scary Hindi Story'"],
    ["u:ex:yt_formula8", "टाइटल: 'कंजूस {विषय} बनाम चतुर दोस्त | Desi Comedy'"],
    ["u:ex:yt_formula9", "टाइटल: 'पार्ट 1: {विषय} का रहस्य | Mystery Cartoon'"],
    ["u:ex:yt_formula10", "टाइटल: 'एक सीख जो {विषय} बदल देगी | Motivation'"],
  ].map(([id, text]) => ({id, cat:"exports2", name:text.slice(0, 44), desc:"क्लिपबोर्ड पर कॉपी करो", kind:"copy", data:{text}}));

  const RENDER_RECIPES = [
    ["480p मोबाइल डेटा सेवर", {shape:"wide", quality:"0.5", fps:"24"}],
    ["720p बैलेंस्ड YouTube", {shape:"wide", quality:"1", fps:"30", loudness:true}],
    ["1080p शार्प मास्टर", {shape:"wide", quality:"1.5", fps:"30", loudness:true}],
    ["9:16 Reels तेज़ अपलोड", {shape:"tall", quality:"1", fps:"30", safezone:"reels"}],
    ["9:16 Shorts 60fps स्मूथ", {shape:"tall", quality:"1", fps:"60", safezone:"shorts"}],
    ["4:5 Instagram फ़ीड HD", {shape:"post", quality:"1", fps:"30"}],
    ["1:1 Facebook चौकोर", {shape:"square", quality:"1", fps:"30", capbox:true}],
    ["सिनेमा 24fps 2.39:1", {shape:"wide", quality:"1.5", fps:"24", letterbox:true}],
    ["ड्राफ़्ट टेस्ट 15fps", {shape:"wide", quality:"0.5", fps:"15"}],
    ["पॉडकास्ट ऑडियो-फर्स्ट", {shape:"wide", quality:"1", fps:"24", overlay:"eq_bars", loudness:true}],
  ];
  RENDER_RECIPES.forEach(([n, d], i) => exports2.push({id:"u:rec:" + i, cat:"exports2", name:`एक्सपोर्ट रेसिपी: ${n}`, desc:"सेट कर दो, तुरंत बनाओ", kind:"setting", data:d}));

  const NEW_TAGS = [
    "#StickmanUltra", "#HindiAnimation2027", "#DesiStories", "#CartoonReels", "#ViralKahani",
    "#HindiShortsFeed", "#ComedyCartoon", "#MoralKahaniya", "#IndianCreators", "#2DStickman",
    "#StoryTellerIndia", "#KahaniSuno", "#FunnyHindi", "#OfficeMemesHindi", "#SchoolComedy",
    "#DesiParentsComedy", "#ChaiPeCharcha", "#PanchatantraHindi", "#GhostStoryHindi", "#HorrorReels",
    "#ThrillerHindi", "#SuspenseStories", "#MysteryIndia", "#EmotionalStory", "#HeartTouchingHindi",
    "#MotivationHindi", "#DailyFactsHindi", "#ScienceShorts", "#TechHindi", "#EduCartoon",
    "#KidsLearningHindi", "#BalGeet", "#NurseryHindi", "#FestivalSpecial", "#DiwaliCartoon",
    "#HoliComedy", "#NavratriGarba", "#BhangraAnimation", "#CricketComedy", "#IPLShorts",
    "#BollywoodSpoof", "#CinemaScope", "#FilmNoirHindi", "#RetroVHS", "#LofiHindi",
    "#PodcastHindi", "#VoiceActing", "#AudioStory", "#HindiNarration", "#IndieAnimation",
    "#CreatorEconomy", "#YouTubeIndia", "#InstagramReelsIndia", "#WhatsAppStatus", "#ShareWithFriends",
    "#Part2Coming", "#PlotTwist", "#Cliffhanger", "#MustWatchHindi", "#TrendingNowIndia",
    "#VillageComedy", "#CityHustle", "#MetroLife", "#HostelLife", "#ExamStress",
    "#ResultDay", "#BossVsEmployee", "#InterviewTips", "#SmartKids", "#DadiNani",
    "#AkbarBirbalHindi", "#TenaliStories", "#VikramBetal", "#SuperheroIndia", "#SciFiHindi",
    "#TimeTravelHindi", "#SpaceStory", "#RobotComedy", "#FutureIndia", "#DigitalSafety",
  ];
  NEW_TAGS.forEach((tag, i) => exports2.push({id:"u:tag:" + i, cat:"exports2", name:`हैशटैग कॉपी: ${tag}`, desc:"डिस्क्रिप्शन में पेस्ट करो", kind:"copy", data:{text:tag}}));

  const ALL = [...poses, ...overlays, ...audio2, ...scripts, ...hooks, ...scenes2, ...looks2, ...workflows, ...exports2];
  const BY_CAT = Object.fromEntries(CATS.map(([k]) => [k, ALL.filter(x => x.cat === k)]));

  function apply(item){
    if (!item) return;
    const d = item.data || {};
    if (item.kind === "pose"){
      const at = active >= 0 && items[active]?.type === "line" ? active : items.findIndex(x => x.type === "line" && x.who);
      if (at >= 0){
        const it = items[at]; it.action = d.base; it.hand = 1;
        if (d.mood) it.mood = d.mood; if (d.sfx) it.sfx = d.sfx; if (d.fx) it.fx = d.fx;
        change(at); peek(at); return toast(`नई पोज़ लागू: ${item.name}`);
      }
      return toast("पहले कहानी में कोई किरदार वाली लाइन चुनो।");
    }
    if (item.kind === "voicefx"){
      const who = items[active]?.who || T?.names?.[0];
      const ch = who && CharacterEngine.get(who);
      if (ch){ ch.vfx = d.vfx; CharacterEngine.put(ch); refresh(); return toast(`${who} की आवाज़: ${item.name}`); }
      return toast("पहले कोई सेव किया किरदार चुनो।");
    }
    if (item.kind === "sceneCombo"){
      const scAt = active >= 0 ? items.slice(0, active + 1).map((x, i) => x.type === "scene" ? i : -1).filter(i => i >= 0).pop() : items.findIndex(x => x.type === "scene");
      if (scAt >= 0){ items[scAt] = {...items[scAt], ...d.scene}; }
      else items.unshift({type:"scene", ...d.scene});
      Object.assign(set, d.set); store(); refresh();
      if (typeof StudioPro !== "undefined") StudioPro.syncDirector();
      if (typeof StudioUltra !== "undefined") StudioUltra.syncFxBar();
      return toast(`सीन कॉम्बो लागू: ${item.name}`);
    }
    if (item.kind === "ucmd" && typeof StudioUltra !== "undefined"){
      return StudioUltra.runCmd(d.act);
    }
    if (typeof StudioCatalog !== "undefined" && StudioCatalog.apply){
      const res = StudioCatalog.apply(item);
      if (typeof StudioUltra !== "undefined") StudioUltra.syncFxBar();
      return res;
    }
  }

  return {CATS, ALL, BY_CAT, SFX2, TUNES2, AMB2, VFX2, apply, count:() => ALL.length};
})();
