"use strict";
/* Stickman v34 Director Max Catalog: 1,080 नए, अलग ID वाले (m:*) लाइव फ़ीचर्स।
   v32 StudioCatalog (1,084) + v33 UltraCatalog (1,060) + v34 MaxCatalog (1,080) = 3,224 लाइव फ़ीचर्स! */
const MaxCatalog = (() => {
  const CATS = [
    ["poses2", "मैक्स पोज़ और स्पोर्ट्स"],
    ["lensfx", "लेंस FX और नेम कार्ड"],
    ["audio3", "मैक्स SFX और धुनें"],
    ["dialogues", "नए डायलॉग और क्विज़"],
    ["series", "सीरीज़ आर्क और एपिसोड"],
    ["director", "डायरेक्टर शॉट रेसिपी"],
    ["themes2", "थीम और एक्सेसिबिलिटी"],
    ["tools2", "मैक्स टूल्स और मैक्रो"],
    ["growth", "ग्रोथ हुक और हैशटैग"],
  ];

  /* 1. 120 New MaxPoses & Styled Combos */
  const MAX_POSES = [
    ["salsa", "सालसा डांस"], ["twist", "ट्विस्ट रेट्रो"], ["ballet", "बैले ग्रेस"],
    ["zombie_run", "ज़ॉम्बी दौड़"], ["ninja_star", "निंजा थ्रो"], ["karate_chop", "कराटे चॉप"],
    ["taichi", "ताई-ची मुद्रा"], ["rowing_fast", "तेज़ नौकायन"], ["weightlift", "वेटलिफ्टिंग"],
    ["jump_rope", "रस्सी कूद"], ["hula_hoop", "हुला-हूप"], ["skating_spin", "आइस स्केटिंग"],
    ["surf_ride", "सर्फ़िंग राइड"], ["basketball_shot", "बास्केटबॉल शॉट"], ["penalty_kick", "पेनल्टी किक"],
    ["tennis_serve", "टेनिस सर्व"], ["golf_swing", "गोल्फ़ स्विंग"], ["badminton_smash", "बैडमिंटन स्मैश"],
    ["handshake_deal", "डील हैंडशेक"], ["hug_self", "सेल्फ़ हग"], ["shush", "चुप इशारा"],
    ["mind_blown", "दिमाग उड़ गया"], ["drop_mic", "माइक ड्रॉप"], ["bow_stage", "मंच सलाम"],
  ];
  const P2_VAR = [
    ["act", "जोशीला + किक SFX", "happy", "kick_punch", "speed"],
    ["cin", "ड्रामा + गोंग", "proud", "gong_deep", "flash"],
    ["fun", "कॉमेडी + सीटी", "laugh", "whip", "confetti"],
    ["pro", "स्पार्कल शोकेस", "smile", "sparkle_hi", "sparkle"],
  ];
  const poses2 = [];
  MAX_POSES.forEach(([id, label]) => poses2.push({id:"m:pose:" + id, cat:"poses2", name:`पोज़: ${label}`, desc:`नया MaxPose एनीमेशन (${id})`, kind:"pose", data:{base:id, mood:"", sfx:"", fx:""}}));
  MAX_POSES.forEach(([id, label]) => P2_VAR.forEach(([vk, vl, mood, sfx, fx]) => poses2.push({id:`m:pose:${id}:${vk}`, cat:"poses2", name:`${label} — ${vl}`, desc:`${id} • ${mood} • ${sfx}`, kind:"pose", data:{base:id, mood, sfx, fx}})));

  /* 2. 144 Live Lens FX, Dynamic Speaker Namecards & Stacks */
  const LENS_LIST = [
    ["light_leak", "वॉर्म लाइट लीक"], ["film_burn", "फ़िल्म बर्न"], ["rgb_split", "RGB क्रोमैटिक एज"],
    ["glitch_bar", "डिजिटल ग्लिच बार"], ["speed_lines", "एनीमे स्पीड लाइन्स"], ["radial_zoom", "एक्शन ज़ूम लाइन्स"],
    ["comic_dots", "कॉमिक हाफ़टोन डॉट्स"], ["anamorphic_flare", "सिनेमा लेंस फ़्लेयर"], ["prism_glow", "प्रिज़्म रेनबो ग्लो"],
    ["kaleido_edge", "कैलाइडोस्कोप बॉर्डर"], ["rain_glass", "शीशे पर बारिश"], ["fog_drift", "रहस्यमयी कोहरा"],
    ["heat_wave", "गर्मी चमक वेव"], ["flash_strobe", "स्ट्रोब फ़्लैश"], ["spotlight", "थिएटर स्पॉटलाइट"],
    ["crt_curve", "CRT स्कैन ग्लो"], ["halftone_edge", "विंटेज हाफ़टोन"], ["golden_flare", "गोल्डन सन फ़्लेयर"],
  ];
  const NC_LIST = [
    ["pill", "मॉडर्न पिल बैज"], ["bar", "सिनेमा साइड बार"], ["broadcast", "टीवी ब्रॉडकास्ट"],
    ["neon", "नियॉन ग्लो कार्ड"], ["minimal", "मिनिमल लाइन टैग"], ["comic", "कॉमिक बैनर"],
  ];
  const lensfx = [
    {id:"m:lens:none", cat:"lensfx", name:"लेंस FX बंद", desc:"साफ़ कैमरा छवि", kind:"setting", data:{lens:"none"}},
    {id:"m:nc:none", cat:"lensfx", name:"स्पीकर नेम कार्ड बंद", desc:"कोई नाम कार्ड नहीं", kind:"setting", data:{namecard:"none"}},
  ];
  LENS_LIST.forEach(([k, n]) => lensfx.push({id:"m:lens:" + k, cat:"lensfx", name:`लेंस: ${n}`, desc:`लाइव ऑप्टिकल FX (${k})`, kind:"setting", data:{lens:k}}));
  NC_LIST.forEach(([k, n]) => lensfx.push({id:"m:nc:" + k, cat:"lensfx", name:`नेम कार्ड: ${n}`, desc:`बोलने वाले का नाम दिखाओ (${k})`, kind:"setting", data:{namecard:k}}));
  LENS_LIST.forEach(([lk, ln]) => NC_LIST.forEach(([nk, nn]) => lensfx.push({id:`m:ln:${lk}:${nk}`, cat:"lensfx", name:`${ln} + ${nn}`, desc:"लेंस और नेम कार्ड कॉम्बो", kind:"setting", data:{lens:lk, namecard:nk}})));
  for (let i = 1; i <= 10; i++){
    const v = +(i / 10).toFixed(1);
    lensfx.push({id:"m:la:" + i, cat:"lensfx", name:`लेंस ताक़त: ${Math.round(v * 100)}%`, desc:`set.lensamt = ${v}`, kind:"setting", data:{lensamt:v}});
  }

  /* 3. 120 Audio3: 16 New SFX + 6 Music + 4 Ambience + 4 Voice FX + 90 Mix Combos */
  const SFX3 = {
    shutter:"कैमरा शटर क्लिक", cash_reg:"कैश रजिस्टर टिन", cork_pop:"कॉर्क पॉप जश्न",
    whoosh_up:"तेज़ ऊपर स्विश", whoosh_down:"तेज़ नीचे स्विश", beep_censor:"कॉमेडी बीप सेंसर",
    alarm_bell:"स्कूल / अलार्म घंटी", gong_deep:"गहरा महा गोंग", whip:"चाबुक स्नैप",
    boing_low:"भारी बाउंस Boing", sparkle_hi:"डायमंड स्पार्कल", drum_fill:"ड्रम फ़िल रोल",
    snare_hit:"स्नेयर पंच हिट", kick_punch:"बेस किक पंच", retro_jump:"8-बिट जंप",
    retro_coin:"8-बिट कॉइन",
  };
  const TUNES3 = {
    bollywood_fun:"बॉलीवुड फ़न", suspense_pulse:"सस्पेंस पल्स", ambient_space:"अंतरिक्ष एम्बिएंट",
    acoustic_warm:"अकूस्टिक वॉर्म", news_bed:"न्यूज़ बेड", trap_beat:"ट्रैप बीट",
  };
  const AMB3 = {
    ocean_storm:"समुद्री तूफ़ान", temple_bells:"मंदिर घंटियाँ", market_bazaar:"देसी बाज़ार", desert_wind:"रेगिस्तान हवा",
  };
  const VFX3 = [
    ["stadium", "स्टेडियम लाउड गूँज"], ["underwater", "पानी के नीचे आवाज़"],
    ["vintage_mic", "पुराना रेडियो माइक"], ["tiny_robot", "छोटा मिनी रोबोट"],
  ];
  const audio3 = [];
  for (const [k, n] of Object.entries(SFX3)) audio3.push({id:"m:sfx:" + k, cat:"audio3", name:"SFX: " + n, desc:"सुनो और लाइन पर लगाओ", kind:"sfx", data:{id:k}});
  for (const [k, n] of Object.entries(TUNES3)) audio3.push({id:"m:mus:" + k, cat:"audio3", name:"म्यूज़िक: " + n, desc:"नया लूप प्रीव्यू / लागू", kind:"music", data:{id:k}});
  for (const [k, n] of Object.entries(AMB3)) audio3.push({id:"m:amb:" + k, cat:"audio3", name:"एम्बिएंस: " + n, desc:"नया माहौल प्रीव्यू", kind:"amb", data:{id:k}});
  for (const [k, n] of VFX3) audio3.push({id:"m:vfx:" + k, cat:"audio3", name:"वॉइस FX: " + n, desc:"लीड किरदार पर लगाओ", kind:"voicefx", data:{vfx:k}});
  const AM_VOL = [["शून्य", 0], ["धीमा", .25], ["संतुलित", .5], ["तेज़", .75], ["फ़ुल", 1]];
  const MU_VOL = [["ऑफ़", 0], ["हल्का", .15], ["स्टैंडर्ड", .3], ["ब्रॉडकास्ट", .45], ["मज़बूत", .6], ["सिनेमा", .75]];
  let ai = 0;
  for (const [an, av] of AM_VOL) for (const [mn, mv] of MU_VOL) for (const [kn, kv] of [["बायीं ओर ध्यान", .45], ["बैलेंस्ड", .75], ["लाउड", 1.0]]){
    audio3.push({id:"m:mx:" + ai++, cat:"audio3", name:`ऑडियो बैलेंस: माहौल ${an} • संगीत ${mn} • SFX ${kn}`, desc:`amb:${av} mus:${mv} sfx:${kv}`, kind:"setting", data:{ambvol:av, musicvol:mv, sfxvol:kv}});
  }

  /* 4. 150 Dialogues, Moral Fables, Science Facts & Trivia */
  const D_BASE = [
    ["रोचक तथ्य: ऑक्टोपस", "क्या आप जानते हैं? ऑक्टोपस के तीन दिल और नौ दिमाग होते हैं! [चौंको]"],
    ["रोचक तथ्य: शहद", "असली शहद हजारों साल तक खराब नहीं होता! [गर्व से]"],
    ["रोचक तथ्य: अंतरिक्ष", "अंतरिक्ष में कोई आवाज़ सुनाई नहीं देती क्योंकि वहाँ हवा नहीं है! [सोचो]"],
    ["रोचक तथ्य: केला", "वनस्पति विज्ञान के हिसाब से केला एक बेरी है, स्ट्रॉबेरी नहीं! [हँसो]"],
    ["देसी कॉमेडी: चाय", "राजू: चाय में चीनी कम है!\nमोहित: मेरे प्यार की मिठास मिला ले! [हँसो]"],
    ["देसी कॉमेडी: उधार", "राजू: भाई 500 उधार देना!\nमोहित: यार मैं तो खुद ATM के पास रो रहा हूँ! [रोओ]"],
    ["देसी कॉमेडी: जिम", "दोस्त: तेरा सिक्स-पैक कब आएगा?\nराजू: फ़ैमिली पैक से फ़ुर्सत मिले तब! [हँसो]"],
    ["देसी कॉमेडी: शादी", "अंकल: बेटा शादी कब?\nराजू: जब मेरी पॉकेट मान जाए! [कंधे उचकाओ]"],
    ["देसी कॉमेडी: पढ़ाई", "राजू: कल से रोज़ 6 घंटे पढूँगा!\nकिताब: अच्छा मज़ाक कर लेते हो! [हँसो]"],
    ["देसी कॉमेडी: मॉल", "मीना: ये ड्रेस कैसी है?\nराजू: दाम देखकर मेरी आँखें खुल गईं! [डरो]"],
    ["क्विज़ 1: राजधानी", "सवाल: भारत का सबसे बड़ा रेगिस्तान कौन सा है?\nजवाब: थार रेगिस्तान! [ताली बजाओ]"],
    ["क्विज़ 2: ग्रह", "सवाल: लाल ग्रह किसे कहते हैं?\nजवाब: मंगल ग्रह! [जीत मनाओ]"],
    ["क्विज़ 3: खेल", "सवाल: क्रिकेट टीम में कितने खिलाड़ी होते हैं?\nजवाब: 11 खिलाड़ी! [ताली बजाओ]"],
    ["क्विज़ 4: नदी", "सवाल: भारत की सबसे लंबी नदी कौन सी है?\nजवाब: गंगा नदी! [गर्व से]"],
    ["क्विज़ 5: सूरज", "सवाल: पृथ्वी को सूर्य का चक्कर लगाने में कितना समय लगता है?\nजवाब: 365 दिन! [सोचो]"],
    ["सीख 1: धैर्य", "बूंद-बूंद से घड़ा भरता है, रोज़ थोड़ी मेहनत करो। [नमस्ते]"],
    ["सीख 2: समय", "समय की कदर करो, क्योंकि बीता हुआ पल कभी नहीं लौटता। [लहजा: धीरे से]"],
    ["सीख 3: विनम्रता", "बड़ा वो है जो दूसरों का सम्मान करे। [दिल का इशारा]"],
    ["सीख 4: साहस", "डर के आगे ही असली जीत छिपी होती है। [जीत मनाओ]"],
    ["सीख 5: एकता", "एकता में हमेशा बहुत बड़ी ताकत होती है। [ताली बजाओ]"],
    ["त्योहार: दिवाली", "आप सबको प्रकाश पर्व दिवाली की हार्दिक शुभकामनाएँ! [असर: आतिशबाज़ी]"],
    ["त्योहार: होली", "रंगों से भरी यह होली आपके जीवन में खुशियाँ लाए! [असर: कंफ़ेटी]"],
    ["त्योहार: नया साल", "नया साल आपके जीवन में नई उम्मीदें और सफलता लाए! [असर: कंफ़ेटी]"],
    ["त्योहार: रक्षाबंधन", "भाई-बहन के अटूट प्यार का त्योहार मुबारक हो! [गले लगो]"],
    ["त्योहार: स्वतंत्रता", "जय हिंद! आज़ादी का यह पावन दिन सबको मुबारक हो! [सलाम करो]"],
    ["सस्पेंस 1", "अलमारी का दरवाज़ा अपने आप चरमराकर खुला! [डरो]"],
    ["सस्पेंस 2", "दीवार की घड़ी उलटी चलने लगी थी! [चौंको]"],
    ["सस्पेंस 3", "डायरी के आख़िरी पन्ने पर मेरा नाम लिखा था! [असर: फ़्लैश]"],
    ["मोटिवेशन 1", "आज की मेहनत ही कल की पहचान बनेगी! [मुक्का]"],
    ["मोटिवेशन 2", "हार मत मानो, सबसे खूबसूरत शुरुआत अभी बाकी है! [हाथ हिलाओ]"],
  ];
  const D_END = ["", "\nराजू: वाह भाई, ये तो कमाल है! [ताली बजाओ]", "\nमीना: सच में? मैंने पहले नहीं सुना था! [चौंको]", "\nमोहित: अब वीडियो लाइक तो बनता है! [हँसो]", "\nसूत्रधार: आगे और भी मज़ेदार बातें आएँगी! [इशारा करो]"];
  const dialogues = [];
  D_BASE.forEach(([t, s], i) => D_END.forEach((e, j) => dialogues.push({id:`m:dg:${i}:${j}`, cat:"dialogues", name:`${t}${j ? " +" + j : ""}`, desc:"स्क्रिप्ट में तुरंत जोड़ो", kind:"insert", data:{text:s + e}})));

  /* 5. 120 Series Episode Arcs & 3-Act Structures */
  const SERIES_TOPICS = [
    "जासूस राजू", "भूत बंगले का राज़", "अंतरिक्ष स्कूल", "टाइम मशीन चायवाला", "क्रिकेट गली चैंपियन",
    "रोबोट दोस्त", "जंगल का राजा चुनाव", "पहाड़ी खज़ाना", "कॉमेडी ऑफ़िस", "दादी के नुस्खे",
    "सुपरहीरो छोटू", "मीना की साइंस लैब", "गाँव की स्मार्ट ट्रेन", "आधी रात का मेहमान", "चालाक लोमड़ी रिटर्न्स",
    "मोबाइल फ्री संडे", "दिवाली सरप्राइज़", "हॉस्टल मेस तड़का", "परीक्षा से एक रात पहले", "जादुई चश्मा",
  ];
  const ACTS = [
    ["एक्ट 1: शुरुआत", "सीन: घर [रोशनी: सुबह]\nआज कुछ अनोखा होने वाला था! [चौंको]"],
    ["एक्ट 2: समस्या", "सीन: सड़क [रोशनी: दोपहर]\nअचानक रास्ते में सबसे बड़ी चुनौती आ गई! [सोचो]"],
    ["एक्ट 3: ट्विस्ट", "सीन: जंगल [रोशनी: शाम]\nपर किसी ने नहीं सोचा था कि सच्चाई यह निकलेगी! [असर: फ़्लैश]"],
    ["एक्ट 4: क्लाइमेक्स", "सीन: शहर [रोशनी: रात]\nअब आख़िरी फ़ैसले का वक़्त आ गया! [भागो]"],
    ["एक्ट 5: समाधान", "सीन: पार्क [रोशनी: सुबह]\nआख़िरकार समझदारी और दोस्ती की जीत हुई! [जीत मनाओ]"],
    ["क्लिफ़हैंगर", "सीन: घर [रोशनी: रात]\nकहानी अभी ख़त्म नहीं हुई… पार्ट 2 जल्द आ रहा है! [लहजा: धीरे से]"],
  ];
  const series = [];
  SERIES_TOPICS.forEach((tp, i) => ACTS.forEach(([al, at], j) => series.push({id:`m:ser:${i}:${j}`, cat:"series", name:`${tp} — ${al}`, desc:"एपिसोड स्ट्रक्चर जोड़ो", kind:"insert", data:{text:`# ${tp}\n${at}`}})));

  /* 6. 120 Director Shot Recipes (Camera + Lens + Namecard + Grade + Frame) */
  const DIR_STYLE = [
    ["ब्लॉकबस्टर एक्शन", {grade:"teal_orange", letterbox:true, lens:"anamorphic_flare", namecard:"bar"}],
    ["एनीमे फ़ाइट", {grade:"vivid_anime", lens:"speed_lines", namecard:"comic", particles:"sparks"}],
    ["जासूसी नॉयर", {grade:"noir", letterbox:true, lens:"spotlight", namecard:"minimal", vignette:.65}],
    ["रोमांटिक ड्रीम", {grade:"pastel", lens:"light_leak", namecard:"pill", particles:"petals"}],
    ["साइबर हैकर", {grade:"cyber", lens:"rgb_split", namecard:"neon", frame:"neon_cyan"}],
    ["टीवी न्यूज़ रूम", {grade:"crisp", lens:"none", namecard:"broadcast", frame:"breaking_news", overlay:"news_ticker"}],
    ["विंटेज मेमोरी", {grade:"sepia", lens:"film_burn", namecard:"minimal", frame:"polaroid", grain:.22}],
    ["हॉरर चिलर", {grade:"midnight", lens:"fog_drift", namecard:"none", vignette:.7, particles:"smoke_wisps"}],
    ["रेट्रो आर्केड", {grade:"comic", lens:"crt_curve", namecard:"comic", frame:"arcade"}],
    ["गोल्डन फ़ेस्टिव", {grade:"golden_hour", lens:"golden_flare", namecard:"pill", particles:"gold_dust"}],
    ["म्यूज़िक पॉडकास्ट", {grade:"warm_film", lens:"none", namecard:"bar", overlay:"eq_bars", frame:"podcast_wave"}],
    ["शॉर्ट्स पॉप", {shape:"tall", safezone:"shorts", lens:"prism_glow", namecard:"pill", karaoke:true}],
  ];
  const DIR_CAM = [
    ["ऑटो कैमरा", "auto"], ["स्मार्ट मूव", "more"], ["स्थिर फ़्रेम", "none"],
    ["ज़ूम कैप्शन बड़ा", "1.2"], ["कराओके मोड", "karaoke"], ["कैप्शन बॉक्स", "capbox"],
    ["नाम दिखाओ", "names"], ["प्रोग्रेस बार", "bar"], ["बबल डायलॉग", "bubble"], ["टॉप कैप्शन", "top"],
  ];
  const director = [];
  DIR_STYLE.forEach(([sn, sc], i) => DIR_CAM.forEach(([cn, cv], j) => {
    const extra = cv === "auto" || cv === "more" || cv === "none" ? {autocam:cv} : cv === "1.2" ? {capsize:"1.2"} : cv === "bubble" || cv === "top" ? {captions:cv} : {[cv]:true};
    director.push({id:`m:dir:${i}:${j}`, cat:"director", name:`डायरेक्टर: ${sn} • ${cn}`, desc:"फ़ुल लुक + कैमरा + नेमकार्ड", kind:"workspace", data:{...sc, ...extra}});
  }));

  /* 7. 106 Themes, Palettes & Accessibility Presets */
  const MAX_SKINS = ["yellow", "mint", "sky", "rose", "orange", "saffron", "indigo", "teal", "lime", "violet", "amber", "coral", "emerald", "cyan", "peach", "slate"];
  const themes2 = [];
  MAX_SKINS.forEach((sk, i) => {
    themes2.push({id:"m:th:hc:" + sk, cat:"themes2", name:`हाई कॉन्ट्रास्ट: ${sk} (लाइट)`, desc:"गहरी लाइन + बड़ा फ़ॉन्ट", kind:"workspace", data:{skin:sk, dark:false, contrast:true, uiscale:1.05}});
    themes2.push({id:"m:th:hcd:" + sk, cat:"themes2", name:`हाई कॉन्ट्रास्ट: ${sk} (डार्क)`, desc:"स्पष्ट डार्क एक्सेसिबिलिटी", kind:"workspace", data:{skin:sk, dark:true, contrast:true, uiscale:1.05}});
    themes2.push({id:"m:th:sl:" + sk, cat:"themes2", name:`स्लिम स्टूडियो: ${sk}`, desc:"आइकन रेल + स्प्लिट व्यू", kind:"workspace", data:{skin:sk, slim:true, split:true}});
    themes2.push({id:"m:th:dn:" + sk, cat:"themes2", name:`प्रो डेंस: ${sk}`, desc:"ज़्यादा लाइनें एक साथ", kind:"workspace", data:{skin:sk, dense:true, slim:false}});
  });
  const EXTRA_A11Y = [
    ["फ़ॉन्ट 85% (अति कॉम्पैक्ट)", {uiscale:.85}], ["फ़ॉन्ट 95% (संतुलित)", {uiscale:.95}],
    ["फ़ॉन्ट 105% (आरामदायक)", {uiscale:1.05}], ["फ़ॉन्ट 115% (स्पष्ट)", {uiscale:1.15}],
    ["फ़ॉन्ट 125% (बड़ा)", {uiscale:1.25}], ["फ़ॉन्ट 140% (अति बड़ा)", {uiscale:1.4}],
  ];
  const EXTRA_FONT = [["hand", "हस्तलिखित (Kalam)"], ["bold", "बोल्ड डिस्प्ले"], ["clean", "साफ़ आधुनिक"]];
  EXTRA_A11Y.forEach(([n, d], i) => themes2.push({id:"m:a11y:" + i, cat:"themes2", name:`आकार: ${n}`, desc:"लाइव UI टेक्स्ट स्केल", kind:"uipref", data:d}));
  for (const [fk, fn] of EXTRA_FONT) for (const [sk, sn] of [["bottom", "नीचे"], ["top", "ऊपर"], ["bubble", "बबल"], ["none", "बंद"]]) {
    themes2.push({id:`m:fp:${fk}:${sk}`, cat:"themes2", name:`कैप्शन: ${fn} • ${sn}`, desc:"फ़ॉन्ट + जगह", kind:"setting", data:{font:fk, captions:sk}});
  }
  const MORE_TH = [
    ["ओवरले साफ़", {lens:"none", namecard:"none", frame:"none", particles:"none", overlay:"none"}],
    ["स्टोरी + स्प्लिट + टाइमलाइन", {tab:"story", split:true, tl:true}],
    ["किरदार फ़ोकस", {tab:"cast", split:false, zen:false}],
    ["ऑडियो मास्टरिंग", {tab:"sound", tl:true, loudness:true}],
    ["सीन डायरेक्टर", {tab:"video", safezone:"thirds", tl:true}],
    ["साफ़ ज़ेन राइटिंग", {tab:"story", zen:true, calm:true}],
    ["मोशन फ़्री मोड", {calm:true}], ["स्मूथ मोशन चालू", {calm:false}],
    ["रफ़्तार प्रीव्यू 1.5×", {speed:1.5}], ["रफ़्तार प्रीव्यू 1×", {speed:1}],
    ["स्टूडियो लाइट रीसेट", {dark:false, contrast:false, zen:false, split:false, uiscale:1}],
    ["स्टूडियो डार्क रीसेट", {dark:true, contrast:false, zen:false, split:false, uiscale:1}],
    ["वीडियो प्रोग्रेस बार चालू", {bar:true}], ["वीडियो प्रोग्रेस बार बंद", {bar:false}],
    ["किरदार नाम चालू", {names:true}], ["किरदार नाम बंद", {names:false}],
    ["कराओके चालू", {karaoke:true}], ["कराओके बंद", {karaoke:false}],
    ["कैप्शन बॉक्स चालू", {capbox:true}], ["कैप्शन बॉक्स बंद", {capbox:false}],
    ["लेटरबॉक्स चालू", {letterbox:true}], ["लेटरबॉक्स बंद", {letterbox:false}],
    ["वॉइस रिएक्ट चालू", {react:true}], ["वॉइस रिएक्ट बंद", {react:false}],
  ];
  MORE_TH.forEach(([n, d], i) => themes2.push({id:"m:mt:" + i, cat:"themes2", name:n, desc:"तुरंत सेटिंग लागू", kind:"workspace", data:d}));

  /* 8. 100 Max Studio Tools, Exporters & Batch Automations */
  const tools2 = [
    ["m:t:shotlist", "डायरेक्टर शॉट लिस्ट", "टाइमिंग और शॉट टेबल", "shotList"],
    ["m:t:castmat", "कास्ट और वॉइस FX मैट्रिक्स", "सभी 19 वॉइस FX बदलें", "castMatrix"],
    ["m:t:substud", "सबटाइटल स्टाइल स्टूडियो", "कैप्शन लाइव डिज़ाइनर", "subtitleStudio"],
    ["m:t:quiz", "क्विज़ एपिसोड जनरेटर", "1-क्लिक 5-सवाल हिंदी क्विज़", "quizGen"],
    ["m:t:ass", "ASS सबटाइटल एक्सपोर्ट (.ass)", "स्टाइल्ड Aegisub/VLC", "exportASS"],
    ["m:t:cues", "क्यू शीट JSON (.cues.json)", "प्रोग्रामैटिक टाइमलाइन", "exportCuesJSON"],
    ["m:t:markers", "मार्कर CSV (.markers.csv)", "Premiere / DaVinci", "exportMarkers"],
    ["m:t:spcsv", "स्पीकर आँकड़े (.speakers.csv)", "डायलॉग समय और शब्द", "exportSpeakerCSV"],
    ["m:t:seo", "YouTube SEO पैक (.seo.txt)", "टाइटल + चैप्टर + हैशटैग", "exportSEOPack"],
    ["m:t:allhub", "सभी 3,224 लाइव फ़ीचर्स", "v32+v33+v34 एक साथ", "openAll"],
    ["m:t:clrlens", "लेंस व नेम कार्ड साफ़", "ऑप्टिकल FX बंद", "clearLens"],
    ["m:t:nametog", "नेम कार्ड पिल टॉगल", "बोलने वाला दिखाओ/छुपाओ", "toggleNamecard"],
    ["m:t:dupl", "पहली लाइन डुप्लीकेट करो", "टेस्टिंग कॉपी", "dupFirst"],
    ["m:t:reverse", "सीन के नाम गिनो", "कहानी आँकड़ा टोस्ट", "countScenes"],
    ["m:t:autoname", "सब नाम कैपिटल/साफ़", "ट्रिम नाम और स्पेस", "cleanNames"],
    ["m:t:shuffle_mood", "डायनामिक मूड मिक्स", "हर लाइन का भाव बदलो", "moodMix"],
    ["m:t:auto_sfx", "हल्के SFX ऑटो लगाओ", "कॉमेडी/ड्रामा टैग्स", "sfxSprinkle"],
    ["m:t:strip_fx", "सब लाइन FX हटाओ", "क्लीन स्क्रिप्ट", "stripField:fx"],
    ["m:t:strip_sfx", "सब लाइन SFX हटाओ", "क्लीन ऑडियो", "stripField:sfx"],
    ["m:t:strip_cam", "सब लाइन कैमरा हटाओ", "ऑटो कैमरा", "stripField:cam"],
    ["m:t:strip_tone", "सब लाइन लहजा हटाओ", "सामान्य आवाज़", "stripField:tone"],
    ["m:t:strip_mood", "सब लाइन भाव हटाओ", "न्यूट्रल चेहरे", "stripField:mood"],
    ["m:t:ex_vtt", "WebVTT एक्सपोर्ट", "v32 VTT डाउनलोड", "proxyPro:vtt"],
    ["m:t:ex_md", "Markdown एक्सपोर्ट", "v33 MD डाउनलोड", "proxyUltra:exportMD"],
    ["m:t:ex_ft", "Fountain एक्सपोर्ट", "v33 Fountain डाउनलोड", "proxyUltra:exportFountain"],
  ].map(([id, name, desc, act]) => ({id, cat:"tools2", name, desc, kind:"mcmd", data:{act}}));
  const B_FIELDS = [["action", "पोज़", [["salsa", "सालसा"], ["karate_chop", "कराटे"], ["taichi", "ताई-ची"], ["drop_mic", "माइक ड्रॉप"], ["mind_blown", "माइंड ब्लोन"]]],
    ["sfx", "SFX", [["cash_reg", "कैश रजिस्टर"], ["beep_censor", "बीप सेंसर"], ["whip", "चाबुक"], ["drum_fill", "ड्रम फ़िल"], ["retro_coin", "रेट्रो कॉइन"]]],
    ["tone", "लहजा", [["shout", "ज़ोर से"], ["whisper", "धीरे से"], ["laugh", "हँसी"], ["cry", "रोना"], ["proud", "गर्व"]]]];
  const B_SC = ["सभी", "पहली 3", "आख़िरी 3", "विषम", "सम"];
  let bi = 0;
  for (const [f, fn, vs] of B_FIELDS) for (const [vk, vn] of vs) for (const [si, sn] of B_SC.entries()){
    tools2.push({id:`m:mb:${bi++}`, cat:"tools2", name:`बैच (${sn}): ${fn} → ${vn}`, desc:`${f}=${vk}`, kind:"mcmd", data:{act:`bulk:${f}:${vk}:${si}`}});
  }

  /* 9. 100 Growth Hooks, A/B Titles, Comment Prompts & Fresh Hashtags */
  const growth = [];
  const AB_TITLES = [
    "जब मैंने ये सीक्रेट आज़माया… हैरान रह गया!", "30 सेकंड में सबसे बड़ा ट्विस्ट!", "बच्चों से बड़ों तक सब हँसते रह गए!",
    "ये गलती कभी मत करना वरना…", "गाँव के लड़के ने शहर को चौंका दिया!", "अगर ये तुम्हारे साथ हो तो क्या करोगे?",
    "आख़िरी 5 सेकंड मत छोड़ना!", "सबसे प्यारी दोस्ती की कहानी!", "रात को अकेले मत देखना!",
    "एक मिनट में दिमाग हिला देने वाला तथ्य!", "ऑफ़िस में बॉस ने पूछा सबसे अजीब सवाल!", "टीचर भी जवाब सुनकर हँस पड़े!",
    "दिवाली पर सबसे बड़ा धमाका सरप्राइज़!", "सिर्फ़ 1% लोग इसका सही जवाब दे पाते हैं!", "कहानी का पार्ट 2 तैयार है!",
  ];
  AB_TITLES.forEach((text, i) => growth.push({id:"m:ab:" + i, cat:"growth", name:`A/B टाइटल: ${text}`, desc:"क्लिपबोर्ड पर कॉपी करो", kind:"copy", data:{text}}));
  const COMMENTS = [
    "कमेंट में बताओ आपको कौन सा किरदार सबसे अच्छा लगा! 👇",
    "क्या आपने भी ऐसा कभी किया है? हाँ/ना लिखो! 💬",
    "अगली कहानी किस टॉपिक पर बनाएँ? कमेंट करो! 🎬",
    "इस सवाल का सही जवाब नीचे कमेंट में दो! 🧠",
    "पार्ट 2 चाहिए तो 'PART 2' टाइप करो! 🔥",
    "अपने सबसे अच्छे दोस्त को टैग करो! 🤝",
    "1 से 10 के बीच इस कहानी को कितनी रेटिंग दोगे? ⭐",
    "अगर आप राजू की जगह होते तो क्या करते? 🤔",
    "लाइक करो अगर इस सीन ने आपको हँसाया! 😂",
    "सब्सक्राइब करो रोज़ नई हिंदी कहानियों के लिए! 🔔",
    "कौन सा ट्विस्ट सबसे ज़्यादा चौंकाने वाला था? ⚡",
    "क्या मोहित ने सही किया? अपनी राय लिखो! 💭",
    "बचपन की ये याद किसे-किसे याद है? ❤️",
    "आज की सीख आपको कैसी लगी? बताओ! 🌟",
    "आप किस शहर से देख रहे हो? कमेंट में लिखो! 🇮🇳",
  ];
  COMMENTS.forEach((text, i) => growth.push({id:"m:cm:" + i, cat:"growth", name:`पिन कमेंट: ${text.slice(0, 32)}…`, desc:"कमेंट बॉक्स के लिए कॉपी", kind:"copy", data:{text}}));
  const MAX_TAGS = [
    "#DirectorMax", "#StickmanV34", "#HindiCartoonStudio", "#DesiAnimation", "#ShortsIndia2027",
    "#KahaniTime", "#AnimatedHindi", "#ComedySkit", "#QuizHindi", "#TriviaShorts",
    "#DidYouKnowHindi", "#FactShorts", "#MoralTales", "#BedtimeHindi", "#NightHorror",
    "#ChudailStory", "#BhootReels", "#HauntedIndia", "#DetectiveHindi", "#CrimeMystery",
    "#SciFiShorts", "#AlienComedy", "#SpaceHindi", "#FutureTech", "#AIStoryHindi",
    "#CricketFans", "#FootballIndia", "#SportsCartoon", "#GymMemes", "#DietComedy",
    "#ChaiTime", "#SamosaLove", "#IndianStreetFood", "#AutoRikshaw", "#MetroDiaries",
    "#TrainJourney", "#HostelMemes", "#CollegeLife", "#ExamMemes", "#ResultMemes",
    "#TeacherStudent", "#ParentingHindi", "#MomComedy", "#DadJokesHindi", "#FamilyTime",
    "#FestivalIndia", "#DiwaliVibes", "#HoliFun", "#RakhiLove", "#NewYear2027",
    "#IndependenceDay", "#RepublicDay", "#GarbaNight", "#BhangraVibes", "#BollywoodComedy",
    "#MovieSpoof", "#CinemaLovers", "#NoirStyle", "#LensFlare", "#VHSRetro",
    "#AudioDrama", "#VoiceOverArtist", "#SoundDesign", "#StoryBoard", "#CreatorTools",
    "#FreeVideoMaker", "#BrowserStudio", "#NoWaterMark", "#IndieFilm", "#HindiYouTuber",
  ];
  MAX_TAGS.forEach((tag, i) => growth.push({id:"m:ht:" + i, cat:"growth", name:`हैशटैग: ${tag}`, desc:"डिस्क्रिप्शन टैग कॉपी", kind:"copy", data:{text:tag}}));

  const ALL = [...poses2, ...lensfx, ...audio3, ...dialogues, ...series, ...director, ...themes2, ...tools2, ...growth];
  const BY_CAT = Object.fromEntries(CATS.map(([k]) => [k, ALL.filter(x => x.cat === k)]));

  function apply(item){
    if (!item) return;
    if (item.kind === "mcmd" && typeof StudioMax !== "undefined") return StudioMax.runCmd(item.data.act);
    if (typeof UltraCatalog !== "undefined"){
      const r = UltraCatalog.apply(item);
      if (typeof StudioMax !== "undefined") StudioMax.syncLensBar();
      return r;
    }
    if (typeof StudioCatalog !== "undefined") return StudioCatalog.apply(item);
  }

  return {CATS, ALL, BY_CAT, SFX3, TUNES3, AMB3, VFX3, apply, count:() => ALL.length};
})();
