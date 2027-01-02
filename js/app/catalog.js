"use strict";
/* Stickman v32 Studio Pro Catalog: 1,080+ वास्तविक, तुरंत चलने वाले UI/UX, इंजन, ऑडियो, कैमरा, किरदार और कहानी प्रीसेट।
   हर आइटम StudioCatalog.apply() से लाइव ऐप में लागू, प्रीव्यू या कहानी में जोड़ा जा सकता है। */
const StudioCatalog = (() => {
  const CATS = [
    ["actions", "एक्शन और डांस"],
    ["themes", "UI थीम और रंग"],
    ["grades", "फ़िल्म ग्रेड और FX"],
    ["captions", "कैप्शन और बबल"],
    ["cameras", "कैमरा और ट्रांज़िशन"],
    ["audio", "साउंड और म्यूज़िक"],
    ["cast", "किरदार और पहनावे"],
    ["scenes", "सीन और मौसम"],
    ["story", "कहानी हुक और मैक्रो"],
    ["export", "एक्सपोर्ट और SEO"],
  ];

  /* 1. 150 एक्शन, डांस, खेल, भावना और पार्टनर पोज़ */
  const ACT_SPECS = [
    // [id, नाम, baseAction, mood, tone, sfx, fx, pose]
    ["bhangra", "भांगड़ा डांस", "dance", "happy", "laugh", "roll", "confetti"],
    ["garba", "गरबा / डांडिया", "dance", "happy", "", "clap", "sparkle"],
    ["kathak", "कथक चक्कर", "spin", "happy", "", "whoosh", "sparkle"],
    ["bharat", "भरतनाट्यम मुद्रा", "pray", "proud", "", "ding", ""],
    ["nagin", "बारात नागिन डांस", "dance", "laugh", "laugh", "horn", "confetti"],
    ["ghoomar", "घूमर नृत्य", "spin", "happy", "", "magic", "hearts"],
    ["lavani", "लावणी स्टेप", "dance", "happy", "", "clap", ""],
    ["moonwalk", "मूनवॉक चाल", "walk", "proud", "", "pop", "sparkle"],
    ["robotdance", "रोबोट डांस", "dance", "wink", "", "glitch", "speed"],
    ["hiphop", "हिप-हॉप ग्रूव", "dance", "happy", "", "drumhit", "speed"],
    ["chai_pour", "चाय बनाना / डालना", "cook", "happy", "", "splash", ""],
    ["roti_roll", "रोटी बेलना", "cook", "happy", "", "", ""],
    ["kite_fly", "पतंग उड़ाना", "lookup", "happy", "", "whoosh", ""],
    ["holi_splash", "होली का रंग लगाना", "throw", "laugh", "laugh", "splash", "confetti"],
    ["diya_light", "दीया जलाना", "pray", "happy", "", "chime", "sparkle"],
    ["tilak_put", "तिलक लगाना", "bless", "happy", "", "gong", "sparkle"],
    ["aarti_turn", "आरती उतारना", "bless", "happy", "", "gong", "sparkle"],
    ["candle_blow", "केक मोमबत्ती बुझाना", "smile", "happy", "", "pop", "confetti"],
    ["gift_open", "तोहफ़ा खोलना", "surprise", "happy", "", "tada", "sparkle"],
    ["balloon_pop", "गुब्बारा फोड़ना", "jump", "laugh", "", "pop", "confetti"],
    ["cricket_six", "क्रिकेट छक्का", "bat", "proud", "shout", "knock", "boom"],
    ["cricket_bowl", "क्रिकेट बॉलिंग", "throw", "angry", "", "whoosh", "speed"],
    ["cricket_catch", "शानदार कैच", "catch", "happy", "", "clap", "sparkle"],
    ["kabaddi_raid", "कबड्डी रेड", "run", "angry", "shout", "whoosh", "speed"],
    ["badminton", "बैडमिंटन शॉट", "bat", "happy", "", "whoosh2", ""],
    ["carrom", "कैरम स्ट्राइकर", "point", "think", "", "pop", ""],
    ["volleyball", "वॉलीबॉल स्मैश", "jump", "angry", "", "slap", "speed"],
    ["pushup", "पुश-अप्स कसरत", "exercise", "angry", "", "step", ""],
    ["surya_nam", "सूर्य नमस्कार", "yoga", "calm", "", "gong", ""],
    ["meditate", "ध्यान लगाना", "sit", "sleep", "whisper", "chime", "sparkle"],
    ["highfive", "हाई-फ़ाइव", "clap", "happy", "", "slap", "sparkle"],
    ["fistbump", "फ़िस्ट बंप", "punch", "happy", "", "knock", "sparkle"],
    ["pinky", "पक्का वादा", "shake", "love", "", "ding", "hearts"],
    ["armwrestle", "पंजा लड़ाना", "push", "angry", "shout", "drumhit", "speed"],
    ["tugwar", "रस्साकशी खींचना", "pull", "angry", "shout", "whoosh", ""],
    ["piggyback", "कंधे पर उठाना", "lift", "laugh", "", "boing", ""],
    ["oath", "शपथ लेना", "salute", "proud", "proud", "gong", ""],
    ["bargain", "मोल-भाव करना", "point", "angry", "fast", "coin", ""],
    ["selfie_pout", "सेल्फ़ी पोज़", "selfie", "wink", "", "camera", "flash"],
    ["vlog_wave", "व्लॉग इंट्रो हाय", "wave", "happy", "fast", "pop", "sparkle"],
    ["subscribe_pt", "सब्सक्राइब इशारा", "thumbs", "happy", "shout", "ding", "confetti"],
    ["mic_drop", "माइक ड्रॉप", "proud", "wink", "proud", "boom", "speed"],
    ["facepalm_big", "ज़ोरदार फ़ेसपाम", "facepalm", "sad", "", "rimshot", ""],
    ["shock_fall", "बेहोश होकर गिरना", "fall", "surprise", "", "boing", "smoke"],
    ["bananaslip", "केले पर फिसलना", "fall", "surprise", "laugh", "scratch", "speed"],
    ["sneak_peek", "छुपकर झाँकना", "sneak", "scared", "whisper", "step", ""],
    ["tiptoe_run", "दबे पाँव भागना", "sneak", "scared", "fast", "whoosh2", ""],
    ["super_land", "सुपरहीरो लैंडिंग", "kneel", "proud", "", "boom", "smoke"],
    ["kame_blast", "पावर बीम अटैक", "magic", "angry", "shout", "laser", "flash"],
    ["sword_clash", "तलवार टक्कर", "swordfight", "angry", "shout", "slap", "flash"],
    ["bow_aim", "तीर साधना", "arrow", "angry", "", "whoosh", "speed"],
    ["ninja_poof", "निंजा ग़ायब", "vanish", "wink", "", "boom", "smoke"],
    ["ghost_boo", "भूत डराना", "scared", "angry", "shout", "buzz", "smoke"],
    ["zombie_walk", "ज़ॉम्बी चाल", "limp", "sleep", "slow", "buzz", ""],
    ["vampire_bow", "वैम्पायर प्रणाम", "bow", "proud", "whisper", "gong", ""],
    ["king_order", "राजा का हुक्म", "point", "proud", "shout", "drumhit", ""],
    ["servant_bow", "जी हुज़ूर सलाम", "bow", "shy", "soft", "", ""],
    ["judge_gavel", "जज ऑर्डर ऑर्डर", "knock", "angry", "shout", "knock", ""],
    ["doctor_check", "डॉक्टर जाँच", "point", "calm", "soft", "heart", ""],
    ["teacher_chalk", "टीचर पढ़ाना", "write", "proud", "", "pop", ""],
    ["student_nap", "क्लास में नींद", "sleep", "sleep", "slow", "", ""],
    ["boss_yell", "बॉस की डाँट", "shout", "angry", "shout", "slap", "boom"],
    ["salary_joy", "सैलरी खुशी", "jump", "happy", "laugh", "coin", "confetti"],
    ["broke_cry", "पैसे ख़त्म रोना", "cry", "sad", "cry", "fail", ""],
    ["study_grind", "पढ़ाई में डूबा", "read", "think", "slow", "pop", ""],
    ["laptop_rage", "लैपटॉप गुस्सा", "type", "angry", "fast", "buzz", ""],
    ["idea_eureka", "ज़बरदस्त आइडिया", "thumbs", "surprise", "shout", "levelup", "sparkle"],
    ["money_rain", "पैसों की बारिश", "victory", "laugh", "shout", "coin", "confetti"],
    ["shiver_cold", "ठंड से काँपना", "shiver", "scared", "fast", "crackle", ""],
    ["sweat_hot", "गर्मी से पसीना", "tired", "sad", "slow", "", ""],
    ["cough_sick", "खाँसी / बीमार", "cough", "sad", "slow", "", ""],
    ["sneeze_big", "ज़ोरदार छींक", "sneeze", "surprise", "", "splash", "smoke"],
    ["laugh_roll", "लोटपोट हँसना", "laugh", "laugh", "laugh", "rimshot", ""],
    ["drama_gasp", "धारावाहिक शॉक", "surprise", "scared", "shout", "drumhit", "flash"],
    ["whisper_gossip", "चुगली / कानाफूसी", "whisper", "wink", "whisper", "", ""],
    ["sleep_snore", "खर्राटे नींद", "sleep", "sleep", "", "", ""],
    ["wake_alarm", "अलार्म से चौंकना", "jump", "scared", "fast", "siren", ""],
    ["mirror_check", "शीशे में सजना", "smile", "proud", "", "chime", "sparkle"],
    ["walk_swagger", "स्वैग वॉक", "walk", "proud", "slow", "whoosh2", ""],
    ["walk_sad", "उदास चाल", "walk", "sad", "slow", "step", ""],
    ["walk_angry", "गुस्से भरी चाल", "walk", "angry", "fast", "step", ""],
    ["walk_happy", "उछलकर चलना", "walk", "happy", "", "boing", ""],
    ["run_panic", "घबराकर भागना", "run", "scared", "shout", "siren", "speed"],
    ["run_chase", "पीछा करना", "run", "angry", "fast", "whoosh", "speed"],
    ["run_hero", "हीरो एंट्री दौड़", "run", "proud", "", "drumhit", "speed"],
    ["phone_shock", "फ़ोन पर बुरी ख़बर", "phone", "surprise", "shout", "ring", ""],
    ["phone_love", "फ़ोन पर मीठी बात", "phone", "love", "soft", "chime", "hearts"],
    ["phone_hang", "फ़ोन काट गुस्सा", "phone", "angry", "shout", "buzz", ""],
    ["broom_rage", "झाड़ू लेकर दौड़ना", "sweep", "angry", "shout", "slap", "speed"],
    ["eat_spicy", "तीखी मिर्च खाना", "eat", "surprise", "shout", "fire", "smoke"],
    ["eat_yum", "स्वादिष्ट खाना", "eat", "happy", "soft", "pop", "hearts"],
    ["drink_chai", "चाय की चुस्की", "drink", "happy", "soft", "chime", ""],
    ["drink_water", "घूँट पानी पीना", "drink", "calm", "", "splash", ""],
    ["guitar_rock", "गिटार रॉक", "guitar", "happy", "shout", "roll", "sparkle"],
    ["flute_peace", "बाँसुरी धुन", "flute", "calm", "soft", "chime", "sparkle"],
    ["drum_baraat", "ढोलक / ढोल बजाना", "drum", "happy", "shout", "drumhit", "confetti"],
    ["sing_opera", "ऊँचे सुर गाना", "sing", "happy", "shout", "chime", "sparkle"],
    ["sing_sad", "उदास गाना", "sing", "sad", "cry", "", ""],
    ["clap_slow", "व्यंग्य ताली", "clap", "wink", "slow", "clap", ""],
    ["clap_wild", "ज़ोरदार तालियाँ", "clap", "happy", "shout", "clap", "confetti"],
    ["thumbs_down", "पसंद नहीं", "no", "angry", "", "buzz", ""],
    ["shrug_idk", "पता नहीं कंधे उचकाओ", "shrug", "wink", "", "pop", ""],
    ["count_cash", "नोट गिनना", "give", "happy", "", "coin", "sparkle"],
    ["search_clue", "जासूसी जाँच", "search", "think", "whisper", "pop", ""],
    ["photo_flash", "प्रेस फ़ोटो क्लिक", "photo", "happy", "", "camera", "flash"],
    ["paint_art", "पेंटिंग बनाना", "write", "happy", "", "chime", "sparkle"],
    ["wash_hands", "हाथ धोना", "clap", "calm", "", "splash", ""],
    ["stretch_yawn", "अंगड़ाई / जम्हाई", "stretch", "sleep", "slow", "", ""],
    ["lift_heavy", "भारी सामान उठाना", "lift", "angry", "", "drumhit", ""],
    ["push_car", "गाड़ी को धक्का", "push", "tired", "fast", "step", ""],
    ["pull_rope", "दरवाज़ा खींचना", "pull", "angry", "", "knock", ""],
    ["dig_gold", "खज़ाना खोदना", "dig", "happy", "", "coin", "sparkle"],
    ["swim_fast", "तेज़ तैराकी", "swim", "happy", "fast", "splash", "speed"],
    ["swim_float", "पानी पर तैरना", "swim", "calm", "slow", "splash", ""],
    ["cycle_bell", "साइकिल घंटी", "cycle", "happy", "", "ding", ""],
    ["drive_fast", "तेज़ ड्राइविंग", "drive", "excited", "fast", "horn", "speed"],
    ["skate_trick", "स्केटबोर्ड स्टंट", "skate", "proud", "", "whoosh2", "sparkle"],
    ["fly_hero", "सुपरहीरो उड़ान", "fly", "proud", "shout", "whoosh", "speed"],
    ["fly_float", "हवा में तैरना", "fly", "calm", "soft", "chime", "sparkle"],
    ["climb_fast", "तेज़ चढ़ाई", "climb", "angry", "fast", "step", ""],
    ["bow_respect", "बड़ों के पैर छूना", "namaste", "calm", "soft", "chime", ""],
    ["hug_warm", "गर्मजोशी से गले लगना", "hug", "love", "soft", "heart", "hearts"],
    ["hug_cry", "रोते हुए गले लगना", "hug", "cry", "cry", "heart", ""],
    ["comfort_pat", "पीठ थपथपाना", "comfort", "soft", "soft", "heart", ""],
    ["angry_stomp", "पैर पटकना", "angry", "angry", "shout", "boom", ""],
    ["happy_hop", "खुशी से उछलना", "jump", "happy", "laugh", "boing", "hearts"],
    ["victory_trophy", "ट्रॉफ़ी जीत जश्न", "victory", "proud", "shout", "tada", "confetti"],
    ["salute_army", "फ़ौजी सलामी", "salute", "proud", "proud", "drumhit", ""],
    ["guard_stop", "चौकीदार रोकना", "stop", "angry", "shout", "whistle", ""],
    ["beckon_secret", "चुपके से बुलाना", "beckon", "wink", "whisper", "pop", ""],
    ["look_left_right", "चारों तरफ़ देखो", "search", "scared", "whisper", "whoosh2", ""],
    ["look_sky", "आसमान निहारना", "lookup", "calm", "soft", "chime", "sparkle"],
    ["look_ground", "शर्म से नीचे देखना", "lookdown", "shy", "whisper", "", ""],
    ["tease_tongue", "चिढ़ाना", "tease", "laugh", "laugh", "boing", ""],
    ["hide_bush", "झाड़ी में छुपना", "hide", "scared", "whisper", "whoosh2", ""],
    ["akimbo_sass", "कमर पर हाथ ताना", "akimbo", "proud", "fast", "rimshot", ""],
    ["fold_listen", "हाथ बाँधकर सुनना", "fold", "calm", "", "", ""],
    ["throw_paper", "कागज़ उड़ाना", "throw", "angry", "shout", "whoosh2", "smoke"],
    ["magic_heal", "जादुई इलाज", "bless", "happy", "soft", "levelup", "sparkle"],
    ["magic_curse", "श्राप देना", "magic", "angry", "shout", "thunder", "flash"],
    ["dragon_roar", "शेर / ड्रैगन दहाड़", "roar", "angry", "shout", "roar", "boom"],
    ["fire_spit", "आग उगलना", "firebreath", "angry", "shout", "fire", "blaze"],
    ["give_flower", "फूल देना", "give", "love", "soft", "chime", "hearts"],
    ["give_money", "इनाम / पैसे देना", "give", "happy", "", "coin", "sparkle"],
    ["give_letter", "चिट्ठी थमाना", "give", "calm", "", "pop", ""],
    ["give_warning", "चेतावनी उँगली", "point", "angry", "slow", "gong", ""],
    ["smile_shy", "शरमाकर मुस्कुराना", "smile", "shy", "soft", "chime", "hearts"],
    ["proud_walk", "गर्व से सीना तानना", "proud", "proud", "slow", "tada", ""],
    ["freeze_statue", "स्टैच्यू बन जाना", "stop", "surprise", "", "camera", ""],
  ];
  const actions = ACT_SPECS.map(([id, name, base, mood, tone, sfx, fx]) => ({
    id:"act:" + id, cat:"actions", name, desc:`${base}${mood ? " • " + mood : ""}${sfx ? " • SFX: " + sfx : ""}`,
    kind:"action", data:{base, mood, tone, sfx, fx},
  }));

  /* 2. 80 UI थीम, स्किन, फ़ॉन्ट स्केल और एक्सेसिबिलिटी प्रीसेट */
  const SKIN_COLORS = [
    ["yellow", "पीला कागज़ (क्लासिक)", "#ffd23f", "#fff4c7"],
    ["mint", "पुदीना ताज़ा", "#5fd6a8", "#dcf7ec"],
    ["sky", "आसमानी नीला", "#7cc4ff", "#e0f1ff"],
    ["rose", "गुलाबी ब्लॉसम", "#ff9dbb", "#ffe8ef"],
    ["orange", "सूरज नारंगी", "#ffa552", "#ffeddb"],
    ["saffron", "केसरिया गोल्ड", "#ff9933", "#fff0db"],
    ["indigo", "इंडिगो स्टूडियो", "#7b8cff", "#e6e9ff"],
    ["teal", "टीएल ओशन", "#2ec4b6", "#d9f7f4"],
    ["lime", "नींबू इलेक्ट्रिक", "#a8e05f", "#eefad8"],
    ["violet", "बैंगनी रॉयल", "#b388ff", "#f1e8ff"],
    ["amber", "एम्बर सिनेमा", "#ffca28", "#fff5cc"],
    ["coral", "कोरल वार्म", "#ff7f7f", "#ffe5e5"],
    ["emerald", "पन्ना हरा", "#34d399", "#d8f9ea"],
    ["cyan", "सियान साइबर", "#38bdf8", "#dff4ff"],
    ["peach", "पीच पेस्टल", "#ffb59a", "#ffeee6"],
    ["slate", "स्लेट प्रो", "#94a3b8", "#e6ecf3"],
  ];
  const themes = [];
  for (const [k, n, c, s] of SKIN_COLORS){
    themes.push({id:"thm:l:" + k, cat:"themes", name:n + " (लाइट)", desc:"चमकदार कागज़ मोड", kind:"theme", data:{skin:k, dark:false, mark:c, soft:s}});
    themes.push({id:"thm:d:" + k, cat:"themes", name:n + " (डार्क)", desc:"आँखों के लिए आरामदायक", kind:"theme", data:{skin:k, dark:true, mark:c, soft:s}});
  }
  const UI_PREFS = [
    ["ui:zen:on", "ज़ेन राइटिंग मोड चालू", "सिर्फ़ स्क्रिप्ट पर ध्यान", {zen:true}],
    ["ui:zen:off", "ज़ेन राइटिंग मोड बंद", "पूरा स्टूडियो दिखाओ", {zen:false}],
    ["ui:split:on", "साइड-बाय-साइड लाइव प्रीव्यू", "डेस्कटॉप पर वीडियो और कहानी साथ", {split:true}],
    ["ui:split:off", "फ़ुल-विड्थ टैब मोड", "एक बार में एक बड़ा पैनल", {split:false}],
    ["ui:font:90", "फ़ॉन्ट साइज़ 90% (कॉम्पैक्ट)", "स्क्रीन पर ज़्यादा लाइनें", {uiscale:.9}],
    ["ui:font:100", "फ़ॉन्ट साइज़ 100% (डिफ़ॉल्ट)", "संतुलित पढ़ाई", {uiscale:1}],
    ["ui:font:110", "फ़ॉन्ट साइज़ 110% (बड़ा)", "आराम से पढ़ो", {uiscale:1.1}],
    ["ui:font:120", "फ़ॉन्ट साइज़ 120% (बहुत बड़ा)", "हाई विज़िबिलिटी", {uiscale:1.2}],
    ["ui:font:135", "फ़ॉन्ट साइज़ 135% (एक्सेसिबिलिटी)", "आसान हिंदी पढ़ाई", {uiscale:1.35}],
    ["ui:hc:on", "हाई कॉन्ट्रास्ट मोड", "गहरी लाइनें और साफ़ बॉर्डर", {contrast:true}],
    ["ui:hc:off", "सामान्य कॉन्ट्रास्ट", "स्टैंडर्ड पेपर लुक", {contrast:false}],
    ["ui:rail:slim", "पतली साइड पट्टी (आइकन)", "ज़्यादा जगह एडिटिंग के लिए", {slim:true}],
    ["ui:rail:full", "पूरी साइड पट्टी (नाम सहित)", "लेबल के साथ नेविगेशन", {slim:false}],
    ["ui:tl:on", "टाइमलाइन दिखाओ", "नीचे ऑडियो ट्रैक पट्टी", {tl:true}],
    ["ui:tl:off", "टाइमलाइन छुपाओ", "बड़ा वीडियो प्लेयर", {tl:false}],
    ["ui:density:cozy", "खुला लेआउट (Cozy)", "टच और आरामदायक स्पेसिंग", {dense:false}],
    ["ui:density:dense", "घना लेआउट (Pro Dense)", "अधिक कंटेंट एक स्क्रीन पर", {dense:true}],
    ["ui:safe:none", "सेफ़-ज़ोन गाइड बंद", "साफ़ वीडियो फ़्रेम", {safezone:"none"}],
    ["ui:safe:thirds", "रूल ऑफ़ थर्ड्स ग्रिड", "3×3 सिनेमा कंपोज़िशन गाइड", {safezone:"thirds"}],
    ["ui:safe:shorts", "YouTube Shorts सेफ़-ज़ोन", "दाएँ/नीचे बटन से बचाव", {safezone:"shorts"}],
    ["ui:safe:reels", "Instagram Reels सेफ़-ज़ोन", "कैप्शन/आइकन सुरक्षित क्षेत्र", {safezone:"reels"}],
    ["ui:safe:yt", "YouTube 16:9 एंड-स्क्रीन गाइड", "सब्सक्राइब और वीडियो बॉक्स", {safezone:"yt"}],
    ["ui:safe:tv", "TV Title-Safe गाइड", "10% किनारा सुरक्षित", {safezone:"tv"}],
    ["ui:reduce:motion", "कम एनीमेशन (Motion Off)", "फ़ास्ट और हल्का UI", {calm:true}],
    ["ui:reduce:norm", "सामान्य एनीमेशन (Motion On)", "स्मूथ UI बदलाव", {calm:false}],
  ];
  for (const [id, name, desc, data] of UI_PREFS) themes.push({id, cat:"themes", name, desc, kind:"uipref", data});
  const EXTRA_UI = [
    ["ui:ws:write", "वर्कस्पेस: राइटर", "कहानी + साइड प्रीव्यू", {tab:"story", split:true, tl:false, zen:false}],
    ["ui:ws:direct", "वर्कस्पेस: डायरेक्टर", "वीडियो + टाइमलाइन + थर्ड्स", {tab:"video", tl:true, safezone:"thirds"}],
    ["ui:ws:audio", "वर्कस्पेस: साउंड मिक्सर", "ऑडियो टैब + टाइमलाइन", {tab:"sound", tl:true}],
    ["ui:ws:cast", "वर्कस्पेस: किरदार डिज़ाइन", "किरदार लाइब्रेरी खोलो", {tab:"cast", split:false}],
    ["ui:ws:shorts", "वर्कस्पेस: Shorts स्टूडियो", "9:16 + सेफ़-ज़ोन + बड़ा फ़ॉन्ट", {shape:"tall", safezone:"shorts", capsize:"1.25"}],
    ["ui:ws:reels", "वर्कस्पेस: Reels स्टूडियो", "9:16 + कराओके + सेफ़-ज़ोन", {shape:"tall", safezone:"reels", karaoke:true}],
    ["ui:ws:kids", "वर्कस्पेस: किड्स ब्राइट", "पीला लाइट + कार्टून + खुश थीम", {dark:false, skin:"yellow", art:"cartoon", cast:"auto"}],
    ["ui:ws:horror", "वर्कस्पेस: हॉरर स्टूडियो", "डार्क मोड + नॉयर ग्रेड", {dark:true, skin:"indigo", grade:"noir", vignette:.6}],
    ["ui:ws:news", "वर्कस्पेस: न्यूज़ डेस्क", "बॉक्स कैप्शन + 16:9", {shape:"wide", capbox:true, captions:"bottom", safezone:"yt"}],
    ["ui:ws:podcast", "वर्कस्पेस: पॉडकास्ट", "ऑडियो-फ़र्स्ट + कराओके + बार", {karaoke:true, bar:true, captions:"bottom"}],
    ["ui:ws:minimal", "वर्कस्पेस: मिनिमल क्लीन", "नो कैप्शन + नो बार + थर्ड्स", {captions:"none", bar:false, names:false, safezone:"thirds"}],
    ["ui:ws:edu", "वर्कस्पेस: क्लासरूम", "ब्लैकबोर्ड + बड़ा कैप्शन", {theme:"black", capsize:"1.2", captions:"top", bar:true}],
    ["ui:ws:retro", "वर्कस्पेस: 90s रेट्रो", "पुरानी फ़िल्म + विगनेट + ग्रेन", {theme:"old", grade:"sepia", vignette:.55, grain:.25}],
    ["ui:ws:cinema", "वर्कस्पेस: सिनेमास्कोप", "2.39:1 लेटरबॉक्स + टील-ऑरेंज", {letterbox:true, grade:"teal_orange", vignette:.4}],
    ["ui:ws:night", "वर्कस्पेस: नाइट एडिटिंग", "गहरा डार्क + कम चमक", {dark:true, skin:"slate", uiscale:1.05}],
    ["ui:ws:mobile", "वर्कस्पेस: फ़ोन व्यू", "बड़ा टच फ़ॉन्ट + स्लिम", {uiscale:1.1, dense:false, shape:"tall"}],
    ["ui:ws:comic", "वर्कस्पेस: कॉमिक बुक", "बबल डायलॉग + चटक ग्रेड", {captions:"bubble", grade:"comic", art:"cartoon"}],
    ["ui:ws:doc", "वर्कस्पेस: डॉक्यूमेंट्री", "प्रोग्रेस बार + सिनेमैटिक", {bar:true, letterbox:true, grade:"warm_film", captions:"bottom"}],
    ["ui:ws:explain", "वर्कस्पेस: एक्सप्लेनर", "साफ़ कॉपी + हाई कॉन्ट्रास्ट", {theme:"copy", grade:"crisp", capbox:true}],
    ["ui:ws:clean", "सब UI डिफ़ॉल्ट रीसेट", "शुरुआती साफ़ स्टूडियो लुक", {zen:false, split:false, uiscale:1, contrast:false, slim:false, dense:false, safezone:"none"}],
    ["ui:ws:dark_mint", "स्टूडियो डार्क पुदीना", "रात को कोडिंग/एडिटिंग वाइब", {dark:true, skin:"mint"}],
    ["ui:ws:dark_rose", "स्टूडियो डार्क गुलाब", "सॉफ़्ट वार्म डार्क", {dark:true, skin:"rose"}],
    ["ui:ws:dark_saffron", "स्टूडियो डार्क केसरिया", "भारतीय रॉयल डार्क", {dark:true, skin:"saffron"}],
  ];
  for (const [id, name, desc, data] of EXTRA_UI) themes.push({id, cat:"themes", name, desc, kind:"workspace", data});

  /* 3. 100 फ़िल्म ग्रेड, लेटरबॉक्स, विगनेट, ग्रेन और पोस्ट-प्रोसेसिंग FX */
  const GRADES = [
    ["none", "ओरिजिनल (कोई ग्रेड नहीं)", ""],
    ["warm_film", "गर्म सिनेमैटिक फ़िल्म", "sepia(.16) saturate(1.12) contrast(1.04)"],
    ["teal_orange", "टील और ऑरेंज ब्लॉकबस्टर", "contrast(1.14) saturate(1.22) sepia(.08) hue-rotate(-6deg)"],
    ["golden_hour", "गोल्डन आवर धूप", "sepia(.26) brightness(1.05) saturate(1.2)"],
    ["monsoon_blue", "मानसून नीला मूड", "hue-rotate(12deg) saturate(.88) brightness(.94) contrast(1.08)"],
    ["horror_teal", "हॉरर टील अँधेरा", "saturate(.55) contrast(1.24) brightness(.84) hue-rotate(25deg)"],
    ["noir", "फ़िल्म नॉयर ब्लैक एंड व्हाइट", "grayscale(1) contrast(1.38) brightness(.92)"],
    ["classic_bw", "क्लासिक श्याम-श्वेत", "grayscale(1) contrast(1.08)"],
    ["sepia", "पुरानी सेपिया यादें", "sepia(.78) contrast(.96) brightness(.95)"],
    ["vivid_anime", "विविड एनीमे चटक", "saturate(1.42) contrast(1.1) brightness(1.04)"],
    ["pastel_dream", "पेस्टल सपना", "saturate(.85) brightness(1.09) contrast(.9)"],
    ["neon_cyber", "नियॉन साइबरपंक", "saturate(1.65) contrast(1.2) hue-rotate(-14deg)"],
    ["vintage_70s", "70s विंटेज VHS", "sepia(.32) contrast(.92) brightness(1.02) saturate(.9)"],
    ["faded_polaroid", "फ़ेडेड पोलरॉइड", "contrast(.86) brightness(1.07) sepia(.18) saturate(.82)"],
    ["crisp", "क्रिस्प HD शार्प", "contrast(1.15) saturate(1.08)"],
    ["comic", "कॉमिक पॉप आर्ट", "contrast(1.3) saturate(1.55)"],
    ["winter_frost", "बर्फीली ठंड", "brightness(1.08) saturate(.68) hue-rotate(18deg)"],
    ["desert_heat", "रेगिस्तानी गर्मी", "sepia(.34) saturate(1.18) brightness(1.04)"],
    ["forest_emerald", "गहरा जंगल पन्ना", "hue-rotate(-10deg) saturate(1.2) contrast(1.08)"],
    ["sunset_magenta", "सूर्यास्त मैजेंटा", "hue-rotate(-28deg) saturate(1.32) contrast(1.05)"],
    ["midnight_blue", "आधी रात चाँदनी", "brightness(.78) contrast(1.18) saturate(.65) hue-rotate(20deg)"],
    ["royal_gold", "शाही सुनहरा", "sepia(.4) saturate(1.3) contrast(1.1)"],
    ["chalk_soft", "सॉफ़्ट चॉक मैट", "contrast(.82) brightness(1.08) saturate(.75)"],
    ["high_key", "हाई-की ब्राइट किड्स", "brightness(1.14) saturate(1.18) contrast(.96)"],
    ["low_key", "लो-की ड्रामा", "brightness(.82) contrast(1.32)"],
    ["matrix_green", "मैट्रिक्स हरा", "sepia(.5) hue-rotate(65deg) saturate(1.6) contrast(1.15)"],
    ["crimson_rage", "लाल क्रोध टिंट", "sepia(.45) hue-rotate(-38deg) saturate(1.7) contrast(1.18)"],
    ["moon_silver", "सिल्वर मून", "grayscale(.75) brightness(1.04) contrast(1.12)"],
    ["retro_comic", "रेट्रो प्रिंट", "sepia(.28) contrast(1.25) saturate(1.25)"],
    ["warm_candle", "मोमबत्ती रोशनी", "sepia(.42) brightness(.9) contrast(1.15)"],
    ["amber_glow", "एम्बर शाम", "sepia(.3) saturate(1.25) brightness(.98)"],
    ["deep_indigo", "गहरा इंडिगो", "brightness(.86) hue-rotate(30deg) saturate(1.1) contrast(1.12)"],
    ["candy_pop", "कैंडी गुलाबी", "saturate(1.5) brightness(1.06) hue-rotate(-18deg)"],
    ["autumn_spice", "पतझड़ सुनहरा", "sepia(.22) hue-rotate(-16deg) saturate(1.28)"],
    ["spring_bloom", "बसंत फूल ताज़गी", "saturate(1.25) brightness(1.06)"],
    ["foggy_muted", "धुंधला कोहरा", "contrast(.78) saturate(.58) brightness(1.08)"],
    ["dramatic_bw", "ड्रामैटिक हाई-कॉन्ट्रास्ट B&W", "grayscale(1) contrast(1.65) brightness(.9)"],
    ["warm_bw", "वॉर्म टोन B&W", "grayscale(1) sepia(.22) contrast(1.18)"],
    ["cool_bw", "कूल टोन B&W", "grayscale(1) brightness(1.03) contrast(1.22)"],
    ["vibrant_india", "रंगीन भारत उत्सव", "saturate(1.48) contrast(1.06) brightness(1.03)"],
    ["kodak_portra", "कोडक पोर्ट्रा लुक", "contrast(1.04) saturate(1.08) sepia(.1) brightness(1.03)"],
    ["fuji_velvia", "फ़्यूजी वेल्विया", "contrast(1.18) saturate(1.36)"],
    ["bleach_bypass", "ब्लीच बाईपास थ्रिलर", "saturate(.45) contrast(1.45) brightness(.94)"],
    ["lomo_pop", "लोमो विंटेज पॉप", "contrast(1.28) saturate(1.4) sepia(.12)"],
    ["cyber_pink", "साइबर वेपरवेव", "hue-rotate(-40deg) saturate(1.6) brightness(1.02)"],
    ["solar_flare", "सोलर तेज़ धूप", "brightness(1.16) contrast(1.12) sepia(.18)"],
    ["twilight", "गोधूलि बेला", "brightness(.9) saturate(1.05) hue-rotate(8deg) contrast(1.08)"],
    ["toxic_mist", "ज़हरीला हरा धुँआ", "hue-rotate(55deg) saturate(1.25) contrast(1.1) brightness(.92)"],
    ["storybook", "स्टोरीबुक नरम", "brightness(1.05) contrast(.92) saturate(1.12) sepia(.1)"],
    ["documentary", "डॉक्यूमेंट्री नेचुरल", "contrast(1.06) saturate(.92)"],
  ];
  const grades = GRADES.map(([id, name, css]) => ({
    id:"gr:" + id, cat:"grades", name, desc:css ? "लाइव कलर ग्रेड" : "डिफ़ॉल्ट रंग", kind:"grade", data:{grade:id, css},
  }));
  const POST_FX = [
    ["fx:lb:on", "सिनेमास्कोप 2.39:1 लेटरबॉक्स", "ऊपर नीचे काली फ़िल्मी पट्टियाँ", {letterbox:true}],
    ["fx:lb:off", "लेटरबॉक्स बंद (पूरा फ़्रेम)", "नॉर्मल एस्पेक्ट", {letterbox:false}],
    ["fx:vig:0", "विगनेट बंद", "समान किनारा चमक", {vignette:0}],
    ["fx:vig:25", "हल्का विगनेट (25%)", "सॉफ़्ट फ़ोकस फ्रेमिंग", {vignette:.25}],
    ["fx:vig:45", "सिनेमा विगनेट (45%)", "गहरा ड्रामैटिक किनारा", {vignette:.45}],
    ["fx:vig:65", "हॉरर विगनेट (65%)", "मज़बूत टनल विज़न", {vignette:.65}],
    ["fx:vig:85", "की-होल विगनेट (85%)", "जासूसी/सस्पेंस", {vignette:.85}],
    ["fx:grn:0", "फ़िल्म ग्रेन बंद", "क्लीन डिजिटल", {grain:0}],
    ["fx:grn:15", "हल्का फ़िल्म ग्रेन (15%)", "प्राकृतिक 35mm बनावट", {grain:.15}],
    ["fx:grn:30", "विंटेज ग्रेन (30%)", "पुरानी सिनेमा रील", {grain:.3}],
    ["fx:grn:50", "हैवी ग्रेन (50%)", "डरावनी फाउंड-फ़ुटेज", {grain:.5}],
    ["fx:th:white", "बोर्ड: सफ़ेद कागज़", "क्लासिक स्टिकमैन कैनवास", {theme:"white"}],
    ["fx:th:black", "बोर्ड: ब्लैकबोर्ड", "चॉक एक्सप्लेनर लुक", {theme:"black"}],
    ["fx:th:copy", "बोर्ड: कॉपी का पन्ना", "स्कूल नोटबुक स्टाइल", {theme:"copy"}],
    ["fx:th:old", "बोर्ड: पुरानी फ़िल्म", "सेपिया रील", {theme:"old"}],
    ["fx:th:bw", "बोर्ड: ब्लैक एंड व्हाइट", "मोनोक्रोम कार्टून", {theme:"bw"}],
    ["fx:bg:color", "बैकग्राउंड: रंगीन", "पूरा भरा बैकग्राउंड", {bgstyle:"color"}],
    ["fx:bg:line", "बैकग्राउंड: साफ़ लाइन-आर्ट", "पेंसिल स्केच", {bgstyle:"line"}],
    ["fx:art:real", "कला: असली जैसा 3D", "रियलिस्टिक बैकग्राउंड", {art:"real"}],
    ["fx:art:cartoon", "कला: साफ़ कार्टून", "ब्राइट वेक्टर सीन", {art:"cartoon"}],
    ["fx:art:water", "कला: पानी वाले रंग", "वॉटरकलर पेंटिंग", {art:"water"}],
    ["fx:art:paper", "कला: कागज़ कटिंग", "पेपरक्राफ़्ट लेयर्स", {art:"paper"}],
    ["fx:art:comic", "कला: कॉमिक बुक", "बोल्ड आउटलाइन", {art:"comic"}],
    ["fx:cast:auto", "किरदार: जानवर असली", "इंसान स्टिकमैन + जीव रियल", {cast:"auto"}],
    ["fx:cast:real", "किरदार: सब असली जैसे", "रियलिस्टिक Rocketbox", {cast:"real"}],
    ["fx:cast:stick", "किरदार: सब स्टिकमैन", "क्लासिक मिनिमल", {cast:"stick"}],
    ["fx:shd:on", "किरदार की परछाईं चालू", "ज़मीन पर गहराई", {shadow:true}],
    ["fx:shd:off", "परछाईं बंद", "फ़्लैट एक्सप्लेनर", {shadow:false}],
    ["fx:depth:on", "गहराई और ब्लर चालू", "सिनेमैटिक फ़ोकस", {depth:true, blur:true}],
    ["fx:depth:off", "गहराई ब्लर बंद", "सुपर-फ़ास्ट रेंडर", {depth:false, blur:false}],
    ["fx:life:on", "ज़िंदा हलचल चालू", "बादल, लहरें, तारे, हवा", {life:true}],
    ["fx:life:off", "स्थिर बैकग्राउंड", "शांत फ़्रेम", {life:false}],
    ["fx:wash:on", "भाव कलर वॉश चालू", "मूड के अनुसार हल्का रंग", {wash:true}],
    ["fx:wash:off", "भाव कलर वॉश बंद", "सामान्य रंग", {wash:false}],
    ["fx:combo:bolly", "कॉम्बो: बॉलीवुड ड्रामा", "गोल्डन ग्रेड + लेटरबॉक्स + विगनेट", {grade:"golden_hour", letterbox:true, vignette:.35, grain:.1}],
    ["fx:combo:horror", "कॉम्बो: भूत बंगला", "हॉरर टील + हैवी विगनेट + ग्रेन", {grade:"horror_teal", vignette:.68, grain:.32, letterbox:true}],
    ["fx:combo:shorts", "कॉम्बो: वायरल Shorts", "विविड एनीमे + क्रिस्प + नो बार", {grade:"vivid_anime", letterbox:false, vignette:.12, grain:0}],
    ["fx:combo:nostalgia", "कॉम्बो: बचपन की यादें", "सेपिया + विंटेज ग्रेन + विगनेट", {grade:"sepia", vignette:.45, grain:.28, letterbox:true}],
    ["fx:combo:monsoon", "कॉम्बो: बारिश वाला गाना", "मानसून नीला + लेटरबॉक्स + विगनेट", {grade:"monsoon_blue", vignette:.35, letterbox:true, grain:.08}],
    ["fx:combo:cyber", "कॉम्बो: साई-फ़ाई थ्रिलर", "नियॉन साइबर + लेटरबॉक्स + विगनेट", {grade:"neon_cyber", letterbox:true, vignette:.4, grain:.12}],
    ["fx:combo:clean", "कॉम्बो: साफ़reset", "सब पोस्ट FX बंद", {grade:"none", letterbox:false, vignette:0, grain:0, theme:"white"}],
    ["fx:combo:comic", "कॉम्बो: कॉमिक स्ट्रिप", "कॉमिक पॉप + कॉमिक कला", {grade:"comic", art:"comic", letterbox:false, vignette:.15}],
    ["fx:combo:pastel", "कॉम्बो: परीकथा", "पेस्टल सपना + हल्का विगनेट", {grade:"pastel_dream", vignette:.22, grain:.05}],
    ["fx:combo:noir", "कॉम्बो: जासूसी नॉयर", "ड्रामैटिक B&W + लेटरबॉक्स + ग्रेन", {grade:"noir", letterbox:true, vignette:.55, grain:.3}],
    ["fx:combo:frost", "कॉम्बो: हिमालयी सर्दी", "बर्फीली ठंड + विगनेट", {grade:"winter_frost", vignette:.25}],
    ["fx:combo:gold", "कॉम्बो: शाही इतिहास", "रॉयल गोल्ड + लेटरबॉक्स", {grade:"royal_gold", letterbox:true, vignette:.35}],
    ["fx:combo:doc", "कॉम्बो: डॉक्यूमेंट्री", "नेचुरल + लेटरबॉक्स + प्रोग्रेस बार", {grade:"documentary", letterbox:true, bar:true}],
    ["fx:combo:sunset", "कॉम्बो: इमोशनल सूर्यास्त", "सूर्यास्त मैजेंटा + विगनेट", {grade:"sunset_magenta", vignette:.3, letterbox:true}],
    ["fx:combo:lomo", "कॉम्बो: रेट्रो व्लॉग", "लोमो पॉप + ग्रेन", {grade:"lomo_pop", grain:.22, vignette:.3}],
    ["fx:combo:bleach", "कॉम्बो: एक्शन थ्रिलर", "ब्लीच बाईपास + लेटरबॉक्स", {grade:"bleach_bypass", letterbox:true, vignette:.45, grain:.2}],
  ];
  for (const [id, name, desc, data] of POST_FX) grades.push({id, cat:"grades", name, desc, kind:"setting", data});

  /* 4. 90 कैप्शन, बबल, फ़ॉन्ट और टाइटल कार्ड प्रीसेट */
  const captions = [];
  const CAP_MODES = [["bottom", "नीचे सबटाइटल"], ["top", "ऊपर सबटाइटल"], ["bubble", "स्पीच बबल"], ["none", "बिना लिखाई"]];
  const FONTS = [["hand", "हैंडराइटिंग (Kalam)"], ["bold", "बोल्ड हेडलाइन (Baloo 2)"], ["clean", "साफ़ आधुनिक (Mukta)"]];
  const SIZES = [["0.85", "छोटा"], ["1", "सामान्य"], ["1.2", "बड़ा"], ["1.4", "विशाल Shorts"]];
  let ci = 0;
  for (const [m, mn] of CAP_MODES) for (const [f, fn] of FONTS) for (const [z, zn] of SIZES){
    if (m === "none" && (f !== "hand" || z !== "1")) continue;
    captions.push({id:"cap:" + ++ci, cat:"captions", name:`${mn} • ${fn.split(" ")[0]} • ${zn}`, desc:"तुरंत कैप्शन स्टाइल लगाओ", kind:"setting", data:{captions:m, font:f, capsize:z}});
  }
  const CAP_EXTRAS = [
    ["karaoke_on", "कराओके वर्ड हाइलाइट चालू", "बोलते समय शब्द रंगें", {karaoke:true}],
    ["karaoke_off", "कराओके हाइलाइट बंद", "पूरा वाक्य एक साथ", {karaoke:false}],
    ["capbox_on", "कैप्शन के पीछे सफ़ेद बॉक्स", "भीड़भाड़ वाले सीन में साफ़", {capbox:true}],
    ["capbox_off", "कैप्शन बॉक्स हटाओ", "सिर्फ़ आउटलाइन लिखावट", {capbox:false}],
    ["names_on", "किरदारों के नाम दिखाओ", "सिर के ऊपर छोटा नाम", {names:true}],
    ["names_off", "किरदारों के नाम छुपाओ", "साफ़ सिनेमा लुक", {names:false}],
    ["bar_on", "नीचे प्रोग्रेस बार चालू", "दर्शक को लंबाई दिखे", {bar:true}],
    ["bar_off", "प्रोग्रेस बार बंद", "क्लीन फ़्रेम", {bar:false}],
    ["shorts_viral", "वायरल Shorts कैप्शन पैक", "बड़ा बोल्ड + कराओके + बॉक्स", {captions:"bottom", font:"bold", capsize:"1.35", karaoke:true, capbox:true}],
    ["comic_bubble", "कॉमिक बबल डायलॉग पैक", "सिर के ऊपर बोलता बुलबुला", {captions:"bubble", font:"hand", capsize:"1.1", karaoke:false}],
    ["cinema_sub", "क्लासिक सिनेमा सबटाइटल", "छोटा साफ़ नीचे बिना नाम", {captions:"bottom", font:"clean", capsize:"0.95", names:false, capbox:false}],
    ["kids_story", "किड्स स्टोरीबुक पैक", "बड़ा हैंडराइटिंग + कराओके", {captions:"bottom", font:"hand", capsize:"1.25", karaoke:true, capbox:true}],
    ["news_ticker", "न्यूज़ लोअर-थर्ड पैक", "ऊपर टाइटल + बॉक्स नीचे", {captions:"bottom", font:"clean", capsize:"1.05", capbox:true, bar:true}],
    ["big_auto", "खास शब्द पूरी स्क्रीन: ऑटो", "बड़े पल ज़ूम होकर आएँ", {bigwords:"auto"}],
    ["big_none", "खास शब्द पूरी स्क्रीन: बंद", "क्लीन सबटाइटल", {bigwords:"none"}],
    ["mark_auto", "सिर के ऊपर निशान: ऑटो", "❤️ ❓ 💢 अपने आप", {automark:true}],
    ["mark_off", "सिर के ऊपर निशान: बंद", "रियलिस्टिक एक्टिंग", {automark:false}],
    ["react_on", "सुनने वाले का सिर हिलाना चालू", "जीवंत बातचीत", {react:true}],
    ["react_off", "सुनने वाले स्थिर रहें", "शांत सीन", {react:false}],
  ];
  for (const [id, name, desc, data] of CAP_EXTRAS) captions.push({id:"cx:" + id, cat:"captions", name, desc, kind:"setting", data});
  const TITLE_CARDS = [
    "5 साल बाद…", "उसी रात…", "अगली सुबह", "दो घंटे पहले", "असली कहानी शुरू", "भाग 2", "सावधान!", "कहानी की सीख",
    "अंत… या शुरुआत?", "10 लाख का राज़", "गाँव का सबसे बड़ा दिन", "परीक्षा का नतीजा", "एक हफ़्ते बाद", "भूतों की हवेली",
    "अचानक एक फ़ोन आया…", "10 साल पहले", "सस्पेंस जारी रहेगा…", "धन्यवाद दोस्तों!", "लाइक और सब्सक्राइब करें", "ब्रेकिंग न्यूज़!",
    "सच्चाई सामने आई", "जीत की घड़ी", "इंटरवल", "फ़्लैशबैक", "ख़तरनाक मोड़", "सपना या सच?", "स्कूल की आख़िरी घंटी",
    "शादी का दिन", "होली मुबारक!", "शुभ दीपावली!", "ईद मुबारक!", "मैरी क्रिसमस!", "नया साल मुबारक!", "जन्मदिन मुबारक!",
    "भारत माता की जय!", "पर्यावरण बचाओ", "सच्चा दोस्त वही है…", "लालच बुरी बला है", "मेहनत कभी बेकार नहीं जाती",
  ];
  TITLE_CARDS.forEach((txt, i) => captions.push({id:"card:" + i, cat:"captions", name:`कार्ड: ${txt}`, desc:"कहानी में काला टाइटल कार्ड जोड़ो", kind:"insert", data:{text:`कार्ड: ${txt}`}}));

  /* 5. 80 कैमरा मूव्स, एंगल, स्पिन और सीन ट्रांज़िशन */
  const cameras = [];
  const CAMS = [
    ["wide", "पूरा सीन (Wide)"], ["close", "पास से (Close-up)"], ["face", "चेहरे पर (Extreme Close)"], ["zoom", "धीरे-धीरे पास (Push-in)"],
    ["pan", "एक तरफ़ से दूसरी (Pan)"], ["shake", "हिलता हुआ (Shake)"], ["tilt", "तिरछा एंगल (Dutch)"], ["static", "स्थिर (Static)"],
    ["two", "दोनों साथ (Two-Shot)"], ["over", "कंधे के ऊपर (OTS)"], ["track", "साथ चलता (Tracking)"],
    ["sway", "20° हल्का घुमाव"], ["arc", "60° सिनेमैटिक आर्क"], ["half", "180° आधा घुमाव"], ["orbit", "360° पूरा चक्कर"],
  ];
  CAMS.forEach(([k, n]) => {
    cameras.push({id:"cam:" + k, cat:"cameras", name:"कैमरा: " + n, desc:"सक्रिय लाइन पर कैमरा टैग लगाओ", kind:"lineTag", data:{k:"cam", v:k, tag:`[कैमरा: ${n.split(" (")[0]}]`}});
    cameras.push({id:"camt:" + k, cat:"cameras", name:`सीन ओपनिंग: ${n}`, desc:"ड्रामा / संवाद सेटअप", kind:"insert", data:{text:`[कैमरा: ${n.split(" (")[0]}]`}});
  });
  const TRANS = [["fade", "धीरे से (Fade)"], ["iris", "गोल घेरा (Iris)"], ["slide", "पर्दा (Slide)"], ["white", "सफ़ेद चमक (Flash)"], ["room", "दरवाज़ा / कमरा (Room)"], ["", "सीधे कट (Cut)"]];
  TRANS.forEach(([k, n]) => cameras.push({id:"tr:" + (k || "cut"), cat:"cameras", name:"ट्रांज़िशन: " + n, desc:"नए सीन पर बदलाव", kind:"sceneTag", data:{k:"trans", v:k}}));
  const CAM_SETS = [
    ["autocam_auto", "ऑटो कैमरा: स्मार्ट डायरेक्टर", "बोलने वाले पर अपने आप", {autocam:"auto"}],
    ["autocam_close", "ऑटो कैमरा: ज़्यादा क्लोज़अप", "Shorts के लिए बढ़िया", {autocam:"close"}],
    ["autocam_none", "ऑटो कैमरा: बंद", "स्थिर मंच", {autocam:"none"}],
    ["spin_auto", "घूमता कैमरा: स्मार्ट", "अकेले में ही पूरा चक्कर", {spin:"auto"}],
    ["spin_more", "घूमता कैमरा: बातचीत में भी", "फ़ुल डायनेमिक 3D फील", {spin:"more"}],
    ["spin_off", "घूमता कैमरा: बंद", "पात्र अपनी जगह स्थिर", {spin:"none"}],
    ["fps_24", "सिनेमा 24 FPS", "फ़िल्मी मोशन", {fps:"24"}],
    ["fps_30", "स्टैंडर्ड 30 FPS", "YouTube / Reels बेस्ट", {fps:"30"}],
    ["fps_60", "अल्ट्रा स्मूथ 60 FPS", "गेमिंग / एक्शन स्मूथ", {fps:"60"}],
    ["sh_wide", "16:9 YouTube लैंडस्केप", "1280×720 / 1080p", {shape:"wide"}],
    ["sh_tall", "9:16 Shorts / Reels", "720×1280 वर्टिकल", {shape:"tall"}],
    ["sh_sq", "1:1 स्क्वायर पोस्ट", "1000×1000 चौकोर", {shape:"square"}],
    ["sh_post", "4:5 Instagram पोर्ट्रेट", "864×1080 फ़ीड बेस्ट", {shape:"post"}],
    ["q_draft", "क्वालिटी: ड्राफ़्ट (तेज़)", "आधा रिज़ॉल्यूशन", {quality:"0.5"}],
    ["q_hd", "क्वालिटी: HD 720p", "संतुलित और तेज़", {quality:"1"}],
    ["q_fhd", "क्वालिटी: Full HD 1080p", "बेहद शार्प एक्सपोर्ट", {quality:"1.5"}],
  ];
  for (const [id, name, desc, data] of CAM_SETS) cameras.push({id:"cs:" + id, cat:"cameras", name, desc, kind:"setting", data});
  const CAM_COMBOS = [
    ["cb:intro", "कॉम्बो: हीरो एंट्री", "धीरे पास + 30fps + लेटरबॉक्स", {autocam:"auto", letterbox:true, spin:"auto"}],
    ["cb:chase", "कॉम्बो: चेज़ सीक्वेंस", "60fps + स्मार्ट कैमरा + स्पीड", {fps:"60", autocam:"auto", spin:"more"}],
    ["cb:sitcom", "कॉम्बो: सिटकॉम कॉमेडी", "स्थिर 30fps + दोनों साथ", {fps:"30", autocam:"auto", spin:"none"}],
    ["cb:vlog", "कॉम्बो: मोबाइल व्लॉग", "9:16 + क्लोज़अप + कराओके", {shape:"tall", autocam:"close", karaoke:true}],
    ["cb:story", "कॉम्बो: कहानी सुनाना", "24fps + शांत कैमरा + बॉक्स", {fps:"24", spin:"none", capbox:true}],
    ["cb:action", "कॉम्बो: एक्शन क्लैश", "60fps + लेटरबॉक्स + क्रिस्प", {fps:"60", letterbox:true, grade:"crisp"}],
    ["cb:talk", "कॉम्बो: पॉडकास्ट टॉक", "क्लोज़अप बंद + नाम चालू", {spin:"none", names:true, captions:"bottom"}],
    ["cb:reels", "कॉम्बो: तेज़ Reels कट", "9:16 + 30fps + बड़ा फ़ॉन्ट", {shape:"tall", fps:"30", capsize:"1.3"}],
    ["cb:square_ad", "कॉम्बो: ब्रांड एड 1:1", "चौकोर + प्रोग्रेस बार + बॉक्स", {shape:"square", bar:true, capbox:true}],
    ["cb:epic", "कॉम्बो: महाकाव्य", "24fps + लेटरबॉक्स + रॉयल गोल्ड", {fps:"24", letterbox:true, grade:"royal_gold"}],
    ["cb:mystery", "कॉम्बो: मिस्ट्री थ्रिलर", "24fps + हॉरर टील + विगनेट", {fps:"24", grade:"horror_teal", vignette:.6}],
    ["cb:fast_cut", "कॉम्बो: क्विक मीम", "9:16 + कॉमिक बबल + विविड", {shape:"tall", captions:"bubble", grade:"vivid_anime"}],
    ["cb:lecture", "कॉम्बो: ऑनलाइन क्लास", "16:9 + ब्लैकबोर्ड + ऊपर लिखाई", {shape:"wide", theme:"black", captions:"top"}],
    ["cb:clean_raw", "कॉम्बो: रॉ ग्रीन-स्क्रीन एक्सपोर्ट", "सफ़ेद बोर्ड + नो कैप्शन + नो बार", {theme:"white", captions:"none", names:false, bar:false}],
    ["cb:interview", "कॉम्बो: दो-कैमरा इंटरव्यू", "स्मार्ट कट + बिना स्पिन", {autocam:"auto", spin:"none", bar:true}],
    ["cb:trailer", "कॉम्बो: फ़िल्म ट्रेलर", "24fps + लेटरबॉक्स + ग्रेन + टील", {fps:"24", letterbox:true, grain:.2, grade:"teal_orange"}],
    ["cb:nursery", "कॉम्बो: नर्सरी राइम", "ब्राइट + कराओके + बड़ा फ़ॉन्ट", {grade:"high_key", karaoke:true, capsize:"1.3"}],
    ["cb:news", "कॉम्बो: न्यूज़ बुलेटिन", "16:9 + क्रिस्प + बॉक्स कैप्शन", {shape:"wide", grade:"crisp", capbox:true}],
    ["cb:poem", "कॉम्बो: शायरी / कविता", "24fps + सेपिया + विगनेट", {fps:"24", grade:"sepia", vignette:.4, letterbox:true}],
    ["cb:festival", "कॉम्बो: त्योहार स्पेशल", "वाइब्रेंट भारत + बबल", {grade:"vibrant_india", captions:"bottom", karaoke:true}],
    ["cb:sport", "कॉम्बो: स्पोर्ट्स हाइलाइट", "60fps + क्रिस्प + प्रोग्रेस बार", {fps:"60", grade:"crisp", bar:true}],
    ["cb:detective", "कॉम्बो: डिटेक्टिव केस", "नॉयर + लेटरबॉक्स + विगनेट", {grade:"noir", letterbox:true, vignette:.55}],
    ["cb:dream", "कॉम्बो: सपना / फ़्लैशबैक", "पेस्टल + विगनेट + धीरे पास", {grade:"pastel_dream", vignette:.35}],
    ["cb:retro_tv", "कॉम्बो: 80s टीवी शो", "VHS + ग्रेन + 4:5", {grade:"vintage_70s", grain:.3, shape:"post"}],
    ["cb:mobile_fast", "कॉम्बो: बजट फ़ोन फ़ास्ट", "ड्राफ़्ट 0.5x + 24fps + नो ब्लर", {quality:"0.5", fps:"24", blur:false}],
    ["cb:studio_pro", "कॉम्बो: अल्ट्रा YouTube HD", "1080p + 30fps + LUFS", {quality:"1.5", fps:"30", loudness:true}],
    ["cb:comic_cast", "कॉम्बो: कॉमिक संवाद", "कॉमिक ग्रेड + कॉमिक कला", {grade:"comic", art:"comic", captions:"bubble"}],
    ["cb:midnight", "कॉम्बो: आधी रात कथा", "मिडनाइट नीला + शांत + विगनेट", {grade:"midnight_blue", vignette:.5, grain:.15}],
  ];
  for (const [id, name, desc, data] of CAM_COMBOS) cameras.push({id, cat:"cameras", name, desc, kind:"setting", data});

  /* 6. 120 ऑडियो: लाइव Web Audio SFX, म्यूज़िक, एम्बिएंस, वॉइस FX और मिक्स प्रीसेट */
  const audio = [];
  const SFX_NAMES = {
    ding:"घंटी (Ding)", clap:"तालियाँ", boing:"उछाल (Boing)", boom:"धमाका", horn:"हॉर्न", whistle:"सीटी",
    roll:"ड्रम रोल", pop:"पॉप", knock:"दस्तक", bird:"चिड़िया", ring:"फ़ोन घंटी", thunder:"बिजली",
    fail:"हार की धुन", tada:"जीत की धुन", whoosh:"सर्र (Whoosh)", heart:"धड़कन", roar:"दहाड़", magic:"जादू",
    fire:"आग", step:"कदम", ouch:"चोट", rain:"बारिश",
    slap:"चटाक थप्पड़", rimshot:"कॉमेडी रिमशॉट", scratch:"रिकॉर्ड स्क्रैच", chime:"सुकून चाइम",
    glitch:"डिजिटल ग्लिच", splash:"पानी छींटा", laser:"लेज़र शॉट", coin:"सिक्का / कैश",
    camera:"कैमरा क्लिक", siren:"पुलिस सायरन", gong:"मंदिर घंटा / गोंग", drumhit:"ड्रामैटिक ढोल हिट",
    buzz:"गलत उत्तर बज़र", levelup:"लेवल-अप जिंगल", crackle:"चिंगारी / पटाखा", whoosh2:"तेज़ हवा स्विश",
  };
  for (const [k, n] of Object.entries(SFX_NAMES)) audio.push({id:"sfx:" + k, cat:"audio", name:"SFX: " + n, desc:"सुनने के लिए दबाओ", kind:"sfx", data:{id:k}});
  const TUNE_NAMES = {
    happy:"खुशनुमा धुन", calm:"शांत धुन", funny:"मज़ेदार कॉमेडी", thrill:"रोमांचक", sad:"उदास इमोशनल", scary:"डरावनी सस्पेंस",
    lofi:"लो-फ़ाई चिल बीट", epic:"एपिक सिनेमैटिक", kids:"किड्स ज़ाइलोफ़ोन", devotional:"भक्ति शांत", mystery:"जासूसी मिस्ट्री", festival:"त्योहार ढोलक",
  };
  for (const [k, n] of Object.entries(TUNE_NAMES)) audio.push({id:"mus:" + k, cat:"audio", name:"म्यूज़िक: " + n, desc:"लूप प्रीव्यू / लागू करो", kind:"music", data:{id:k}});
  const AMB_NAMES = {
    crowd:"बाज़ार भीड़", birds:"सुबह के पक्षी", crickets:"रात झींगुर", waves:"समुद्र लहरें", stream:"नदी झरना",
    traffic:"सड़क ट्रैफ़िक", wind:"तेज़ हवा", room:"शांत कमरा", office:"ऑफ़िस कीबोर्ड", train:"रेलगाड़ी छुक-छुक",
    hum:"अंतरिक्ष हम", spooky:"भूतिया हवा", fair:"मेले का शोर",
  };
  for (const [k, n] of Object.entries(AMB_NAMES)) audio.push({id:"amb:" + k, cat:"audio", name:"एम्बिएंस: " + n, desc:"बैकग्राउंड माहौल सुनो", kind:"amb", data:{id:k}});
  const MIX_PRESETS = [
    ["mx:yt", "मिक्स: YouTube -14 LUFS", "संतुलित डायलॉग + डकिंग", {loudness:true, duck:true, musicvol:.28, sfxvol:.65, ambvol:.45, stereo:true}],
    ["mx:podcast", "मिक्स: पॉडकास्ट क्रिस्प", "धीमा म्यूज़िक + साफ़ आवाज़", {loudness:true, duck:true, musicvol:.16, sfxvol:.35, ambvol:.25}],
    ["mx:cinema", "मिक्स: सिनेमा डायनेमिक", "गहरा म्यूज़िक + पूरा एम्बिएंस", {loudness:true, duck:true, musicvol:.4, sfxvol:.85, ambvol:.7, stereo:true}],
    ["mx:kids", "मिक्स: किड्स ब्राइट", "मज़ेदार म्यूज़िक + चंचल SFX", {musicvol:.38, sfxvol:.8, duck:true, autosfx:true}],
    ["mx:horror", "मिक्स: हॉरर इमर्सिव", "ज़्यादा एम्बिएंस + स्टीरियो", {musicvol:.35, sfxvol:.9, ambvol:.85, stereo:true, steps:true}],
    ["mx:silent", "मिक्स: सिर्फ़ डायलॉग", "म्यूज़िक और SFX बंद", {musicvol:0, sfxvol:0, ambvol:0, autosfx:false, ambience:false, steps:false}],
    ["mx:asmr", "मिक्स: शांत बारिश ASMR", "हल्का म्यूज़िक + तेज़ माहौल", {musicvol:.12, ambvol:.9, sfxvol:.4, duck:true}],
    ["mx:action", "मिक्स: एक्शन ब्लास्ट", "दमदार SFX + तेज़ कदम", {sfxvol:.95, steps:true, musicvol:.42, duck:true}],
    ["mx:fast", "रफ़्तार: तेज़ Shorts (1.18×)", "अधिक ऊर्जा और रिटेंशन", {speed:"1.18"}],
    ["mx:norm", "रफ़्तार: सामान्य (1.0×)", "स्वाभाविक बोलना", {speed:"1"}],
    ["mx:slow", "रफ़्तार: कहानीकार धीमा (0.9×)", "गहरा और स्पष्ट उच्चारण", {speed:"0.9"}],
    ["mx:auto", "रफ़्तार: ऑटोमेटिक", "कहानी के मूड अनुसार", {speed:"auto"}],
    ["mx:sfx_on", "ऑटो SFX चालू", "एक्शन पर अपने आप आवाज़", {autosfx:true}],
    ["mx:sfx_off", "ऑटो SFX बंद", "सिर्फ़ चुनी हुई साउंड", {autosfx:false}],
    ["mx:step_on", "कदमों की आवाज़ चालू", "चाल से मेल खाती फ़ोली", {steps:true}],
    ["mx:step_off", "कदमों की आवाज़ बंद", "शांत फ़र्श", {steps:false}],
    ["mx:st_on", "स्टीरियो पैन चालू", "किरदार की दिशा से आवाज़", {stereo:true}],
    ["mx:st_off", "मोनो मिक्स", "दोनों कान बराबर", {stereo:false}],
    ["mx:duck_on", "डायलॉग डकिंग चालू", "बोलते समय म्यूज़िक/एम्बिएंस धीमा", {duck:true}],
    ["mx:duck_off", "डकिंग बंद", "लगातार एक जैसी आवाज़", {duck:false}],
    ["mx:lufs_on", "-14 LUFS नॉर्मलाइज़ चालू", "YouTube रेडी लाउडनेस", {loudness:true}],
    ["mx:lufs_off", "रॉ लाउडनेस", "बिना लिमिटर", {loudness:false}],
  ];
  for (const [id, name, desc, data] of MIX_PRESETS) audio.push({id, cat:"audio", name, desc, kind:"setting", data});
  const VOICE_FX_LIST = [
    ["hf_alpha", "अल्फ़ा (हिंदी महिला)", "kokoro-hf_alpha"], ["hf_beta", "बीटा (हिंदी महिला)", "kokoro-hf_beta"],
    ["hm_omega", "ओमेगा (हिंदी पुरुष)", "kokoro-hm_omega"], ["hm_psi", "साई (हिंदी पुरुष)", "kokoro-hm_psi"],
    ["af_heart", "हार्ट (अंग्रेज़ी महिला)", "kokoro-af_heart"], ["af_bella", "बेला (अंग्रेज़ी महिला)", "kokoro-af_bella"],
    ["am_michael", "माइकल (अंग्रेज़ी पुरुष)", "kokoro-am_michael"], ["am_fenrir", "फ़ेनरिर (अंग्रेज़ी पुरुष)", "kokoro-am_fenrir"],
    ["bf_emma", "एमा (ब्रिटिश महिला)", "kokoro-bf_emma"], ["bm_george", "जॉर्ज (ब्रिटिश पुरुष)", "kokoro-bm_george"],
  ];
  for (const [k, n, id] of VOICE_FX_LIST){
    audio.push({id:"narr:" + k, cat:"audio", name:"सुनाने वाला: " + n, desc:"डिफ़ॉल्ट नैरेटर आवाज़ बनाओ", kind:"setting", data:{narrator:id}});
    audio.push({id:"narrt:" + k, cat:"audio", name:"आवाज़ सैंपल टैग: " + n.split(" (")[0], desc:"लहजा + स्पीड ऑटो सेट", kind:"setting", data:{narrator:id, speed:"auto"}});
  }
  const TONE_TAGS = [
    ["shout", "चिल्लाकर"], ["whisper", "फुसफुसाकर"], ["slow", "धीरे से"], ["fast", "तेज़ी से"],
    ["soft", "प्यार से"], ["angry", "गुस्से में"], ["cry", "रोते हुए"], ["laugh", "हँसते हुए"],
    ["scared", "डरते हुए"], ["proud", "गर्व से"],
    ["shout_echo", "गूँजती चीख"], ["whisper_sad", "उदास फुसफुसाहट"], ["fast_joy", "तेज़ खुशी"], ["slow_scary", "धीमा डरावना"], ["proud_loud", "दबंग ऐलान"],
  ];
  for (const [k, n] of TONE_TAGS) audio.push({id:"tn:" + k, cat:"audio", name:"लहजा: " + n, desc:"सक्रिय लाइन पर बोलने का ढंग", kind:"lineTag", data:{k:"tone", v:k.split("_")[0], tag:`[लहजा: ${n}]`}});

  /* 7. 130 किरदार आर्केटाइप, पहनावे, कलर पैलेट और नाम सुझाव */
  const cast = [];
  const NAMES_HI = [
    "आरव", "विहान", "आदित्य", "कबीर", "रोहन", "समीर", "राघव", "विक्रम", "सूरज", "अर्जुन", "बबलू", "पप्पू", "चिंटू", "मोटू", "सोनू", "मोनू", "गोलू", "भोला", "शर्माजी", "वर्माजी",
    "अनन्या", "काव्या", "प्रिया", "नेहा", "सिमरन", "दिव्या", "गुड़िया", "पिंकी", "बबिता", "रानी", "सीता", "गीता", "मीरा", "दादीजी", "नानीजी", "मास्टरजी", "पंडितजी", "मुंशीजी", "सेठजी", "थानेदार",
  ];
  NAMES_HI.forEach((n, i) => cast.push({id:"nm:" + i, cat:"cast", name:`किरदार बनाओ: ${n}`, desc:"नाम से ऑटो रूप और आवाज़", kind:"newchar", data:{name:n}}));
  const PALETTES = [
    ["royal_gold", "रॉयल गोल्ड", "#d4a017", "#6b2121"], ["monsoon", "मानसून नीला", "#2f6fed", "#1b3a5c"],
    ["saffron", "केसरिया उत्सव", "#ff8c1a", "#992e00"], ["emerald", "पन्ना हरा", "#1f7a4d", "#10452b"],
    ["rose_bride", "दुल्हन गुलाबी", "#e11d74", "#881337"], ["navy_pro", "ऑफ़िस नेवी", "#1e3a5f", "#0f172a"],
    ["pastel_kid", "बच्चों का पेस्टल", "#60a5fa", "#fbbf24"], ["dark_vil", "विलेन डार्क", "#312e81", "#111827"],
    ["sunset", "सूर्यास्त नारंगी", "#f97316", "#be123c"], ["mint_cool", "पुदीना कूल", "#14b8a6", "#0f766e"],
    ["earth_vil", "गाँव मिट्टी", "#a16207", "#5c3d1e"], ["doctor_clean", "डॉक्टर सफ़ेद-नीला", "#38bdf8", "#e2e8f0"],
    ["army_olive", "फ़ौजी ऑलिव", "#4d6b3c", "#2d4022"], ["cricket_blue", "टीम इंडिया नीला", "#1d4ed8", "#f97316"],
    ["retro_disco", "रेट्रो डिस्को", "#a855f7", "#ec4899"], ["ghost_mist", "भूत धुँधला", "#94a3b8", "#334155"],
    ["fairy_pink", "परी चमक", "#f472b6", "#c084fc"], ["chef_red", "शेफ़ क्लासिक", "#dc2626", "#f8fafc"],
    ["farmer_grn", "किसान हरा-पीला", "#65a30d", "#ca8a04"], ["wizard_myst", "जादूगर बैंगनी", "#6d28d9", "#eab308"],
  ];
  for (const [k, n, c, b] of PALETTES){
    cast.push({id:"pal:" + k, cat:"cast", name:"पैलेट: " + n, desc:`कपड़े ${c} • निचला ${b}`, kind:"newchar", data:{name:n.split(" ")[0], color:c, bottomColor:b}});
  }
  const ARCHETYPES = [
    ["detective", "जासूस", {outfit:"suit", hat:"cap", glasses:"round", trait:"clever"}],
    ["pandit", "पंडितजी", {outfit:"dhoti", tilak:"tilak", beard:"beard", trait:"calm"}],
    ["bride", "दुल्हन", {outfit:"bride", jewel:"necklace", color:"#d6285a", trait:"shy"}],
    ["groom", "दूल्हा", {outfit:"groom", hat:"pagdi", color:"#e0a82e", trait:"proud"}],
    ["sherwani_b", "शेरवानी भाई", {outfit:"sherwani", beard:"mustache", color:"#b45309"}],
    ["punjabi_m", "भांगड़ा स्टार", {outfit:"bhangra", hat:"pagdi", color:"#ea580c", trait:"happy"}],
    ["gujarati_f", "गरबा क्वीन", {outfit:"ghagra", jewel:"necklace", color:"#db2777"}],
    ["raja", "महाराजा", {outfit:"royal", hat:"crown", beard:"mustache", color:"#ca8a04"}],
    ["rani", "महारानी", {outfit:"lehenga", hat:"crown", jewel:"necklace", color:"#be185d"}],
    ["police", "दबंग इंस्पेक्टर", {outfit:"policekit", hat:"police", glasses:"shades", trait:"bold"}],
    ["lawyer", "तेज़ वकील", {outfit:"lawyerkit", glasses:"round", trait:"clever"}],
    ["scientist", "पागल वैज्ञानिक", {outfit:"coat", hair:"afro", glasses:"round", trait:"clever"}],
    ["astro", "अंतरिक्ष यात्री", {outfit:"spacesuit", hat:"helmet", color:"#2563eb"}],
    ["chef", "मास्टर शेफ़", {outfit:"apron", hat:"chef", color:"#ef4444"}],
    ["pirate", "समुद्री डाकू", {outfit:"jacket", beard:"beard", trait:"bold"}],
    ["ninja", "गुप्त निंजा", {outfit:"hoodie", glasses:"mask", color:"#18181b"}],
    ["wizard", "महान जादूगर", {outfit:"robe", hat:"wizard", beard:"beard", aura:"sparkle"}],
    ["fairy", "जादुई परी", {outfit:"frock", back:"wings", aura:"halo", color:"#f472b6"}],
    ["angel", "देवदूत", {outfit:"robe", back:"wings", aura:"halo", color:"#fde047"}],
    ["devil", "शैतान", {outfit:"cape", hat:"horns", back:"batwings", color:"#dc2626"}],
    ["ghost_k", "प्यारा भूत", {legs:"smoke", aura:"glow", color:"#cbd5e1"}],
    ["merfolk", "जलपरी", {legs:"fish", hair:"long", color:"#06b6d4"}],
    ["naagin", "इच्छाधारी नागिन", {legs:"snake", outfit:"saree", color:"#15803d"}],
    ["cricketer", "क्रिकेट कप्तान", {outfit:"jersey", held:"bat", color:"#1d4ed8"}],
    ["youtuber", "यूट्यूबर व्लॉगर", {outfit:"hoodie", held:"mic", hat:"headphones", color:"#ef4444"}],
    ["farmer_d", "मेहनती किसान", {outfit:"kurta", hat:"pagdi", trait:"calm"}],
    ["student_g", "होशियार छात्रा", {outfit:"schooldress", hair:"braids", held:"book"}],
    ["student_b", "शरारती छात्र", {outfit:"schooldress", hair:"spiky", trait:"funny"}],
    ["granny", "प्यारी दादी", {outfit:"saree", hairColor:"#a4abb3", glasses:"round", posture:"stoop"}],
    ["grandpa", "दादाजी लाठी वाले", {outfit:"kurta", hairColor:"#a4abb3", held:"stick", posture:"stoop"}],
  ];
  for (const [k, n, look] of ARCHETYPES){
    cast.push({id:"ar:" + k, cat:"cast", name:"आर्केटाइप: " + n, desc:"तुरंत कस्टमाइज़ेबल टेम्पलेट", kind:"newchar", data:{name:n.split(" ")[0], ...look}});
  }
  const BEAST_QUICK = [
    ["lion", "शेर राजा"], ["tiger", "बंगाल बाघ"], ["elephant", "हाथी"], ["horse", "घोड़ा"], ["monkey", "शरारती बंदर"],
    ["dog", "वफ़ादार कुत्ता"], ["cat", "बिल्ली मौसी"], ["cow", "गौमाता"], ["goat", "बकरी"], ["rabbit", "खरगोश"],
    ["deer", "हिरण"], ["bear", "भालू"], ["fox", "चालाक लोमड़ी"], ["wolf", "भेड़िया"], ["camel", "ऊँट"],
    ["peacock", "मोर"], ["parrot", "तोता"], ["crow", "चालाक कौआ"], ["owl", "उल्लू"], ["eagle", "गरुड़ / बाज़"],
    ["duck", "बत्तख"], ["hen", "मुर्गी"], ["snake", "कोबरा साँप"], ["frog", "मेंढक"], ["turtle", "कछुआ"],
    ["shark", "शार्क"], ["whale", "व्हेल"], ["dolphin", "डॉल्फ़िन"], ["dragon", "आग वाला ड्रैगन"], ["trex", "टी-रेक्स डायनासोर"],
    ["unicorn", "यूनिकॉर्न"], ["butterfly", "तितली"], ["bee", "मधुमक्खी"], ["ghost", "डरावना भूत"], ["zombie", "ज़ॉम्बी"],
    ["golem", "पत्थर राक्षस"], ["slime", "क्यूट स्लाइम"], ["spider", "बड़ी मकड़ी"], ["crab", "केकड़ा"], ["octopus", "ऑक्टोपस"],
  ];
  for (const [k, n] of BEAST_QUICK) cast.push({id:"bs:" + k, cat:"cast", name:"जीव: " + n, desc:"असली/कार्टून जीव तुरंत जोड़ो", kind:"newchar", data:{name:n.split(" ")[0], beast:k}});

  /* 8. 100 सीन, मौसम, रोशनी, त्योहार और शहर कॉम्बो */
  const scenes = [];
  const SCENE_PRESETS = [
    ["park_morn", "सुबह का पार्क", {scene:"park", light:"morning", weather:"none"}],
    ["park_eve", "शाम का पार्क", {scene:"park", light:"evening", weather:"leaves"}],
    ["park_rain", "बारिश वाला पार्क", {scene:"park", light:"noon", weather:"rain"}],
    ["village_morn", "सुबह का गाँव", {scene:"village", light:"morning", pet:"cow"}],
    ["village_eve", "शाम का गाँव", {scene:"village", light:"evening", sky:"kites"}],
    ["village_diwali", "दिवाली वाला गाँव", {scene:"village", light:"night", decor:"diwali"}],
    ["village_holi", "होली वाला गाँव", {scene:"village", light:"morning", decor:"holi"}],
    ["village_wed", "गाँव की शादी", {scene:"village", light:"night", decor:"wedding", crowd:12}],
    ["jungle_day", "घना जंगल दिन", {scene:"jungle", light:"noon", weather:"leaves"}],
    ["jungle_night", "डरावना जंगल रात", {scene:"jungle", light:"night", weather:"fog"}],
    ["jungle_storm", "तूफ़ानी जंगल", {scene:"jungle", light:"dark", weather:"storm"}],
    ["river_dawn", "सुबह की नदी", {scene:"river", light:"morning", weather:"fog"}],
    ["river_eve", "शाम का किनारा", {scene:"river", light:"evening", sky:"rainbow"}],
    ["ghat_banaras", "बनारस गंगा घाट", {scene:"ghat", light:"evening", city:"banaras"}],
    ["ghat_night", "गंगा आरती रात", {scene:"ghat", light:"night", decor:"diwali", city:"banaras"}],
    ["beach_day", "समुद्र किनारा दिन", {scene:"beach", light:"noon", sky:"balloons"}],
    ["beach_sunset", "गोवा बीच सूर्यास्त", {scene:"beach", light:"evening", hue:"warm"}],
    ["desert_jaipur", "रेगिस्तान ऊँट सफ़र", {scene:"desert", light:"evening", city:"jaipur"}],
    ["desert_night", "रेगिस्तान तारे रात", {scene:"desert", light:"night", sky:"meteor"}],
    ["hills_snow", "हिमालय बर्फ़बारी", {scene:"hills", light:"morning", weather:"snow", season:"winter"}],
    ["hills_spring", "फूलों की घाटी", {scene:"hills", light:"morning", weather:"petals", season:"spring"}],
    ["hills_autumn", "पतझड़ की पहाड़ियाँ", {scene:"hills", light:"evening", weather:"leaves", season:"autumn"}],
    ["home_day", "घर का लिविंग रूम", {scene:"home", light:"noon"}],
    ["home_bday", "घर जन्मदिन पार्टी", {scene:"home", light:"evening", decor:"birthday"}],
    ["home_xmas", "क्रिसमस लिविंग रूम", {scene:"home", light:"night", decor:"xmas"}],
    ["bedroom_night", "रात का बेडरूम", {scene:"bedroom", light:"night"}],
    ["kitchen_morn", "सुबह की रसोई", {scene:"kitchen", light:"morning"}],
    ["school_day", "स्कूल क्लासरूम", {scene:"school", light:"noon"}],
    ["school_ind", "15 अगस्त स्कूल", {scene:"school", light:"morning", decor:"freedom"}],
    ["office_day", "बिज़ी ऑफ़िस", {scene:"office", light:"noon", crowd:6}],
    ["office_late", "देर रात ऑफ़िस", {scene:"office", light:"night", hue:"cold"}],
    ["hospital_em", "अस्पताल इमरजेंसी", {scene:"hospital", light:"noon", hue:"cold"}],
    ["thana_night", "पुलिस थाना रात", {scene:"thana", light:"night", hue:"dark"}],
    ["court_drama", "अदालत ड्रामा", {scene:"court", light:"noon", crowd:10}],
    ["jail_dark", "जेल सलाख़ें", {scene:"jail", light:"dark", hue:"cold"}],
    ["temple_morn", "मंदिर सुबह आरती", {scene:"temple", light:"morning", weather:"petals"}],
    ["palace_gold", "शाही महल दरबार", {scene:"palace", light:"evening", hue:"warm", look:"rich"}],
    ["haunted_storm", "भूतिया हवेली तूफ़ान", {scene:"haunted", light:"night", weather:"storm", hue:"dark"}],
    ["cave_myst", "रहस्यमयी गुफा", {scene:"cave", light:"dark", hue:"cold"}],
    ["volcano_epic", "ज्वालामुखी लावा", {scene:"volcano", light:"dark", hue:"warm"}],
    ["space_aurora", "अंतरिक्ष यान", {scene:"space", light:"night", sky:"aurora"}],
    ["undersea_blue", "समुद्र के नीचे", {scene:"undersea", light:"noon", hue:"cold"}],
    ["market_busy", "चहल-पहल बाज़ार", {scene:"market", light:"evening", crowd:14}],
    ["fair_night", "रोशनी भरा मेला", {scene:"fair", light:"night", crowd:16, decor:"diwali"}],
    ["station_eve", "रेलवे स्टेशन शाम", {scene:"station", light:"evening", crowd:10}],
    ["metro_city", "दिल्ली मेट्रो", {scene:"metro", light:"noon", city:"delhi"}],
    ["airport_int", "हवाई अड्डा टर्मिनल", {scene:"airport", light:"morning", crowd:12}],
    ["dhaba_night", "हाईवे ढाबा रात", {scene:"dhaba", light:"night", hue:"warm"}],
    ["highway_rain", "बारिश में हाईवे", {scene:"highway", light:"evening", weather:"rain"}],
    ["bridge_fog", "कोहरे वाला पुल", {scene:"bridge", light:"morning", weather:"fog"}],
    ["waterfall_sun", "झरना और इंद्रधनुष", {scene:"waterfall", light:"morning", sky:"rainbow"}],
    ["roof_kites", "छत से पतंगबाज़ी", {scene:"roof", light:"evening", sky:"kites"}],
    ["roof_stars", "छत पर टूटते तारे", {scene:"roof", light:"night", sky:"meteor"}],
    ["pool_sum", "गर्मी स्विमिंग पूल", {scene:"pool", light:"noon", season:"summer"}],
    ["gym_morn", "सुबह का जिम", {scene:"gym", light:"morning"}],
    ["stage_show", "कंसर्ट / कॉमेडी स्टेज", {scene:"stage", light:"night", crowd:18}],
    ["cinema_dark", "सिनेमा हॉल", {scene:"cinema", light:"dark", crowd:12}],
    ["zoo_day", "चिड़ियाघर सैर", {scene:"zoo", light:"morning", crowd:8}],
    ["museum_old", "म्यूज़ियम इतिहास", {scene:"museum", light:"noon", look:"old"}],
    ["factory_ind", "कारख़ाना मशीनें", {scene:"factory", light:"noon", hue:"dark"}],
  ];
  for (const [id, name, data] of SCENE_PRESETS) scenes.push({id:"sc:" + id, cat:"scenes", name, desc:`सीन: ${data.scene}${data.light ? " • " + data.light : ""}`, kind:"addScene", data});
  const CITIES = [["banaras", "बनारस"], ["jaipur", "जयपुर"], ["mumbai", "मुंबई"], ["rishikesh", "ऋषिकेश"], ["delhi", "दिल्ली"], ["agra", "आगरा"], ["kolkata", "कोलकाता"], ["amritsar", "अमृतसर"]];
  for (const [k, n] of CITIES) scenes.push({id:"ct:" + k, cat:"scenes", name:"शहर स्काईलाइन: " + n, desc:"वर्तमान सीन में शहर लगाओ", kind:"sceneTag", data:{k:"city", v:k}});
  const WEATHERS = [["rain", "बारिश"], ["storm", "तूफ़ान"], ["snow", "बर्फ़बारी"], ["leaves", "झड़ते पत्ते"], ["fog", "कोहरा"], ["petals", "फूलों की बारिश"], ["none", "साफ़ मौसम"]];
  for (const [k, n] of WEATHERS) scenes.push({id:"wt:" + k, cat:"scenes", name:"मौसम: " + n, desc:"वर्तमान सीन पर मौसम", kind:"sceneTag", data:{k:"weather", v:k}});
  const LIGHTS = [["morning", "सुबह"], ["noon", "दोपहर"], ["evening", "शाम"], ["night", "रात"], ["dark", "अँधेरा"]];
  for (const [k, n] of LIGHTS) scenes.push({id:"lt:" + k, cat:"scenes", name:"रोशनी: " + n, desc:"वर्तमान सीन की रोशनी", kind:"sceneTag", data:{k:"light", v:k}});
  const DECORS = [["diwali", "दिवाली"], ["holi", "होली"], ["wedding", "शादी"], ["birthday", "जन्मदिन"], ["freedom", "आज़ादी का दिन"], ["xmas", "क्रिसमस"], ["none", "कोई सजावट नहीं"]];
  for (const [k, n] of DECORS) scenes.push({id:"dc:" + k, cat:"scenes", name:"सजावट: " + n, desc:"त्योहार सजावट लगाओ", kind:"sceneTag", data:{k:"decor", v:k}});
  const HUES = [["warm", "गर्म"], ["cold", "ठंडा"], ["retro", "पुरानी यादें"], ["dream", "सपना"], ["dark", "रहस्य"], ["candy", "चटक"]];
  for (const [k, n] of HUES) scenes.push({id:"hu:" + k, cat:"scenes", name:"रंग मूड: " + n, desc:"सीन कलर टोन", kind:"sceneTag", data:{k:"hue", v:k}});
  const SKIES = [["rainbow", "इंद्रधनुष"], ["kites", "पतंगें"], ["meteor", "टूटते तारे"], ["aurora", "रंगीन रोशनी"], ["balloons", "हवाई गुब्बारे"]];
  for (const [k, n] of SKIES) scenes.push({id:"sk:" + k, cat:"scenes", name:"आसमान: " + n, desc:"आसमान में एनीमेशन जोड़ो", kind:"sceneTag", data:{k:"sky", v:k}});
  scenes.push({id:"sc:mem:on", cat:"scenes", name:"फ़्लैशबैक (याद) चालू", desc:"सेपिया याद वाला सीन", kind:"sceneTag", data:{k:"memory", v:"1"}});
  scenes.push({id:"sc:mem:off", cat:"scenes", name:"फ़्लैशबैक बंद", desc:"वर्तमान समय", kind:"sceneTag", data:{k:"memory", v:""}});

  /* 9. 120 कहानी हुक, वायरल ओपनर, डायलॉग मैक्रो और माइक्रो-टेम्पलेट */
  const story = [];
  const HOOKS = [
    "क्या आपने कभी सोचा है कि अगर…", "सिर्फ़ 10 सेकंड में पूरी कहानी बदल गई!", "उस रात दरवाज़े पर किसी ने दस्तक दी…",
    "पूरे गाँव में एक अजीब ख़बर फैली थी!", "अगर ये वीडियो अंत तक नहीं देखा, तो सबसे बड़ा राज़ छूट जाएगा!",
    "बॉस ने सबको बुलाया और फिर जो कहा…", "पाँच साल बाद राजू गाँव लौटा, पर सब बदल चुका था!",
    "एक रुपए का सिक्का उसकी ज़िंदगी बदलने वाला था!", "क्लास के सबसे शांत बच्चे ने सबको हैरान कर दिया!",
    "दादी ने कहा था—आधी रात को उस पेड़ के नीचे मत जाना!", "पहली बार उसने सच बोला और पूरे शहर में हंगामा हो गया!",
    "परीक्षा से ठीक एक घंटे पहले…", "उसने फ़ोन उठाया और दूसरी तरफ़ से अपनी ही आवाज़ सुनी!",
    "जंगल का सबसे छोटा जानवर आज शेर से भिड़ने वाला था!", "सब हँस रहे थे, पर पाँच मिनट बाद तालियाँ बज उठीं!",
    "सुबह 4 बजे ट्रेन के उस ख़ाली डिब्बे में…", "चाय वाले ने ऐसी सलाह दी जो करोड़पति भी न दे सके!",
    "शादी के मंडप में अचानक बिजली चली गई…", "डॉक्टर ने रिपोर्ट देखी और कुर्सी से खड़े हो गए!",
    "वो जादुई घड़ी उल्टी क्यों चल रही थी?", "आज मैं आपको एक सच्ची मज़ेदार घटना सुनाता हूँ!",
    "मोहल्ले की आंटी को सबसे पहले पता चल गया!", "बारिश की वो रात कोई नहीं भूल पाया…",
    "सिर्फ़ तीन शब्दों ने दोस्ती बचा ली!", "जब AI ने खुद अपना होमवर्क कर दिया!",
    "क्रिकेट मैच की आख़िरी गेंद और 6 रन चाहिए थे!", "कुत्ते ने भौंकना बंद किया और दरवाज़े की ओर देखा…",
    "पड़ोसी ने जो गिफ़्ट भेजा, उसे खोलते ही सब चौंक गए!", "क्या पैसा सच में खुशियों से बड़ा है?",
    "ये कहानी है एक साधारण इंसान के असाधारण सपने की।",
  ];
  HOOKS.forEach((t, i) => story.push({id:"hk:" + i, cat:"story", name:`हुक ${i + 1}: ${t.slice(0, 28)}…`, desc:"कहानी में ओपनिंग हुक जोड़ो", kind:"insert", data:{text:t}}));
  const CTAS = [
    "अगर कहानी पसंद आई तो लाइक और शेयर ज़रूर करें!", "कमेंट में बताओ—आप होते तो क्या करते?",
    "अगला भाग चाहिए तो नीचे 'PART 2' लिखो!", "ऐसे ही मज़ेदार कार्टून के लिए चैनल सब्सक्राइब करें!",
    "इस वीडियो को अपने सबसे अच्छे दोस्त को भेजो!", "आपका पसंदीदा किरदार कौन था? कमेंट करो!",
    "कहानी की सीख: कभी हार मत मानो!", "याद रखो—सच्चाई हमेशा जीतती है!",
    "ईमानदारी ही सबसे बड़ी दौलत है।", "मेहनत और सब्र का फल हमेशा मीठा होता है।",
    "घमंड का सिर हमेशा नीचा होता है।", "दोस्ती में कभी शक नहीं करना चाहिए।",
    "बड़ों का सम्मान ही असली संस्कार है।", "समय सबसे कीमती चीज़ है, इसे यूँ ही न गँवाओ।",
    "हर मुश्किल एक नया सबक सिखाती है।", "अपना हौसला कभी मत टूटने दो!",
    "हँसते रहो, मुस्कुराते रहो और दूसरों को भी हँसाओ!", "पेड़ लगाओ, धरती बचाओ!",
    "पानी की हर बूँद कीमती है।", "पढ़ाई सबसे बड़ा हथियार है।",
  ];
  CTAS.forEach((t, i) => story.push({id:"cta:" + i, cat:"story", name:`CTA / सीख ${i + 1}: ${t.slice(0, 26)}…`, desc:"अंत में जोड़ने वाली लाइन", kind:"insert", data:{text:t}}));
  const DIALOG_MACROS = [
    ["राजू", "अरे भाई, कमाल हो गया! [चौंको]"], ["मोहित", "सच में? मुझे यकीन नहीं हो रहा! [भाव: हैरान]"],
    ["दादी", "बेटा, ध्यान से सुनो, एक ज़रूरी बात है। [लहजा: प्यार से]"], ["टीचर", "सब बच्चे किताब खोलो और शांत रहो! [इशारा करो]"],
    ["बॉस", "ये फ़ाइल कल सुबह मेरी मेज़ पर चाहिए! [गुस्सा]"], ["डॉक्टर", "घबराने की बात नहीं है, बस आराम करो। [लहजा: प्यार से]"],
    ["पुलिस", "हाथ ऊपर करो! तुम कहीं नहीं भाग सकते! [चिल्लाकर]"], ["शेर", "इस जंगल का राजा सिर्फ़ मैं हूँ! [दहाड़ो]"],
    ["भूत", "कौन है यहाँ… मेरे घर में? [लहजा: फुसफुसाकर]"], ["परी", "मैं तुम्हारी एक इच्छा पूरी करूँगी! [जादू करो]"],
    ["माँ", "खाना तैयार है, जल्दी हाथ धोकर आ जाओ! [लहजा: प्यार से]"], ["पापा", "मेहनत करोगे तो कामयाबी ज़रूर मिलेगी। [सिर हिलाओ]"],
    ["दोस्त", "तेरे जैसा यार कहीं नहीं मिलेगा भाई! [गले लगो]"], ["वकील", "माई लॉर्ड, मेरा मुवक्किल निर्दोष है! [इशारा करो]"],
    ["किसान", "इस बार बारिश बहुत अच्छी हुई है। [जीत मनाओ]"], ["दुकानदार", "भैया, बिल्कुल सही दाम लगाया है! [लहजा: तेज़ी से]"],
    ["खिलाड़ी", "आख़िरी ओवर है, अब छक्का पक्का! [बल्ला चलाओ]"], ["चोर", "चुपचाप तिजोरी की चाबी दे दो! [लहजा: फुसफुसाकर]"],
    ["जासूस", "सुराग मिल गया है… असली दोषी यहीं है! [सोचो]"], ["वैज्ञानिक", "मेरा नया आविष्कार काम कर गया! [जीत मनाओ]"],
    ["शेफ़", "आज मैंने सबसे ख़ास पकवान बनाया है! [खाना बनाओ]"], ["कवि", "वाह! क्या खूब कहा है आपने! [ताली बजाओ]"],
    ["बच्चा", "मम्मी, मुझे भी मेला देखने जाना है! [कूदो]"], ["रोबोट", "सिस्टम सक्रिय। आदेश दीजिए। [सलाम करो]"],
    ["एलियन", "हम दोस्ती करने धरती पर आए हैं। [हाथ हिलाओ]"], ["यात्री", "भैया, स्टेशन कितनी दूर रह गया है? [इधर उधर देखो]"],
    ["ड्राइवर", "बैठ जाइए साहब, तुरंत पहुँचते हैं! [हॉर्न]"], ["नर्स", "समय पर दवाई लेना बिल्कुल मत भूलना। [हाँ में सिर हिलाओ]"],
    ["राजा", "इस बहादुर को सोने के सिक्के दिए जाएँ! [आशीर्वाद दो]"], ["मंत्री", "महाराज, आपका फ़ैसला सबसे उत्तम है। [झुको]"],
  ];
  DIALOG_MACROS.forEach(([who, say], i) => story.push({id:"dm:" + i, cat:"story", name:`${who}: ${say.split(" [")[0]}`, desc:"तुरंत डायलॉग लाइन जोड़ो", kind:"addLine", data:{who, say}}));
  const MICRO_SCENES = [
    ["कॉमेडी पंचलाइन", "सीन: पार्क\nराजू: आज मैंने कसम खाई है—अब से बिल्कुल नहीं सोऊँगा! [गर्व से]\nमोहित: वाह! कब से? [ताली बजाओ]\nराजू: बस… अभी थोड़ी झपकी मारकर उठता हूँ। [सो जाओ]"],
    ["डरावना ट्विस्ट", "सीन: भूतिया हवेली [रोशनी: रात] [मौसम: तूफ़ान]\nआधी रात थी और बिजली बार-बार चमक रही थी।\nराजू: मोहित, क्या तुमने अभी आवाज़ सुनी? [डरो]\nमोहित: भाई… मैं तो घर पर ही हूँ, फ़ोन पर बोल रहा हूँ! [चौंको]"],
    ["चाय पर ज्ञान", "सीन: कॉफ़ी की दुकान [रोशनी: शाम]\nराजू: भाई, ज़िंदगी में बड़ा आदमी कैसे बनें? [सोचो]\nमोहित: पहले अपना सुबह 6 बजे का अलार्म तो जीत लो! [हँसो]"],
    ["स्कूल बहाना", "सीन: स्कूल\nटीचर: राजू, तुम्हारा होमवर्क कहाँ है? [गुस्सा]\nराजू: मैम, कुत्ता खा गया! [डरो]\nटीचर: पर तुम्हारे पास तो कुत्ता है ही नहीं! [इशारा करो]\nराजू: वो… पड़ोसी का कुत्ता पढ़ने आया था मैम! [हँसो]"],
    ["ऑफ़िस छुट्टी", "सीन: ऑफ़िस\nराजू: सर, तबीयत ठीक नहीं है, घर जाना है। [बीमार]\nबॉस: ठीक है, पर जाते समय शाम की पार्टी की फ़ोटो भेजना! [हँसो]"],
    ["मोटिवेशनल 15s", "सीन: पहाड़ [रोशनी: सुबह]\nहर बड़ा सफ़र एक छोटे कदम से शुरू होता है।\nराजू: चाहे जितनी मुश्किल आए, मैं नहीं रुकूँगा! [जीत मनाओ]\nसीख: खुद पर भरोसा रखो।"],
    ["क्रिकेट ड्रामा", "सीन: खेल का मैदान [भीड़: 14]\nआख़िरी गेंद पर 6 रन चाहिए थे।\nराजू: आज इतिहास बनेगा! [बल्ला चलाओ]\nऔर गेंद सीधे बाउंड्री पार! [जीत मनाओ] [असर: आतिशबाज़ी]"],
    ["जादुई दीप", "सीन: गुफा [रोशनी: अँधेरा]\nराजू ने पुराना चिराग़ रगड़ा और धुँआ फैल गया।\nजिन: हुज़ूर, तीन इच्छाएँ माँगो! [जादू करो]\nराजू: बस मेरी एक भी बैक न लगे! [हाथ जोड़ो]"],
    ["दीवाली संदेश", "सीन: घर का आँगन [सजावट: दिवाली] [रोशनी: रात]\nमीना: सभी दोस्तों को शुभ दीपावली! [हाथ हिलाओ]\nराजू: आइए खुशियों के दीप जलाएँ। [असर: आतिशबाज़ी]"],
    ["पानी बचाओ", "सीन: गाँव [रोशनी: दोपहर]\nराजू: हर बूँद ज़िंदगी है, नल खुला मत छोड़ो। [इशारा करो]\nमीना: आज से हम सब मिलकर पानी बचाएँगे! [ताली बजाओ]"],
    ["बिल्ली और चूहा", "सीन: रसोई\nचूहा: पनीर की खुशबू आ रही है! [दबे पाँव चलो]\nबिल्ली: रुक जा नन्हे, पार्टी तो अभी शुरू हुई है! [गुस्सा]"],
    ["इंटरव्यू चुटकुला", "सीन: ऑफ़िस\nबॉस: आपकी सबसे बड़ी ताक़त क्या है? [सोचो]\nराजू: मैं बहुत जल्दी फ़ैसले लेता हूँ! [गर्व से]\nबॉस: ठीक है, 12 गुणा 17 बताओ!\nराजू: 500! (ग़लत सही पर जल्दी!) [हँसो]"],
    ["सच्चा दोस्त", "सीन: नदी [रोशनी: शाम]\nमुसीबत के समय जो साथ खड़ा हो, वही सच्चा दोस्त है।\nराजू: धन्यवाद मोहित, तूने मुझे बचा लिया। [गले लगो]"],
    ["ट्रैफ़िक हेलमेट", "सीन: सड़क\nपुलिस: भाई, हेलमेट कहाँ है? [रुको]\nराजू: सर, बाल खराब हो जाते हैं! [शरमाओ]\nपुलिस: हेलमेट बचाएगा जान, फैशन बाद में! [इशारा करो]"],
    ["जन्मदिन सरप्राइज़", "सीन: घर [सजावट: जन्मदिन]\nसब लोग: हैप्पी बर्थडे मीना! [ताली बजाओ] [असर: कंफ़ेटी]\nमीना: अरे वाह! ये सबसे प्यारा सरप्राइज़ है! [चौंको]"],
    ["मम्मी का चश्मा", "सीन: घर\nमाँ: राजू, मेरा चश्मा कहाँ है? पूरे घर में ढूँढ लिया! [गुस्सा]\nराजू: मम्मी… आपके माथे पर ही तो लगा है! [हँसो]"],
    ["आधी रात भूख", "सीन: रसोई [रोशनी: रात]\nराजू धीरे-धीरे फ्रिज के पास गया। [दबे पाँव चलो]\nमाँ: क्या ढूँढ रहे हो राजू? [चौंको]\nराजू: मम्मी, बस देख रहा था लाइट बंद होती है या नहीं! [हँसो]"],
    ["रोबोट नौकर", "सीन: घर\nराजू: रोबोट, मेरा कमरा साफ़ करो! [इशारा करो]\nरोबोट: कमरे से सारा कचरा हटा दिया… आपका पुराना रिज़ल्ट भी! [हँसो]"],
    ["अंतरिक्ष यान", "सीन: अंतरिक्ष\nराजू: धरती ऊपर से कितनी सुंदर दिखती है! [ऊपर देखो]\nमीना: चलो अब मंगल ग्रह पर चाय पीते हैं! [हँसो]"],
    ["मेला झलक", "सीन: मेला [रोशनी: रात] [भीड़: 16]\nरंग-बिरंगी रोशनी में चारों तरफ़ खुशियाँ थीं।\nराजू: सबसे पहले झूले पर चलें? [कूदो]"],
    ["चालाक लोमड़ी", "सीन: जंगल\nलोमड़ी ने अंगूर देखे पर वो बहुत ऊँचे थे।\nलोमड़ी: छोड़ो, ये अंगूर तो खट्टे हैं! [कंधे उचकाओ]"],
    ["प्यासा कौआ", "सीन: जंगल\nएक प्यासे कौए को घड़े में थोड़ा पानी दिखा।\nउसने कंकड़ डाले और पानी ऊपर आ गया!\nसीख: जहाँ चाह, वहाँ राह।"],
    ["बर्फ़ीली शाम", "सीन: पहाड़ [मौसम: बर्फ़] [रोशनी: शाम]\nराजू: वाह! पहली बार बर्फ़ देख रहा हूँ! [कूदो]\nमीना: चलो गरम चाय पीते हैं! [काँपो]"],
    ["हवा का झोंका", "सीन: छत [आसमान: पतंगें]\nराजू: वो देखो, मेरी पतंग सबसे ऊँची उड़ रही है! [जीत मनाओ]"],
    ["डॉक्टर सलाह", "सीन: अस्पताल\nडॉक्टर: रोज़ सुबह 30 मिनट टहलो और मीठा कम करो। [इशारा करो]\nराजू: जी डॉक्टर, पर रसगुल्ला देख के कंट्रोल नहीं होता! [रोओ]"],
    ["गार्डनिंग ज्ञान", "सीन: घर का आँगन\nदादी: पौधों को रोज़ पानी दो, वो भी तुम्हें छाया देंगे। [लहजा: प्यार से]"],
    ["रेस की सीख", "सीन: जंगल\nखरगोश सो गया और कछुआ धीरे-धीरे जीत गया।\nसीख: लगातार मेहनत तेज़ रफ़्तार से बड़ी होती है।"],
    ["डिजिटल सावधानी", "सीन: घर\nराजू: कभी भी अनजान कॉल पर OTP मत बताना! [सावधान!]\nमीना: बिल्कुल, समझदारी से ही सुरक्षा है। [हाँ में सिर हिलाओ]"],
    ["ट्रैफ़िक नियम", "सीन: सड़क\nलाल बत्ती पर रुकें, हरी बत्ती पर चलें।\nराजू: सड़क सुरक्षा सबकी ज़िम्मेदारी है! [सलाम करो]"],
    ["नया साल जोश", "सीन: स्टेज [रोशनी: रात] [भीड़: 18]\nसब: नया साल मुबारक हो! [जीत मनाओ] [असर: आतिशबाज़ी]"],
  ];
  MICRO_SCENES.forEach(([name, script], i) => story.push({id:"ms:" + i, cat:"story", name:"मिनी-सीन: " + name, desc:"पूरी बनी-बनाई स्क्रिप्ट जोड़ो", kind:"insert", data:{text:script}}));
  const BRACKET_HELP = [
    ["[रुको: 1.5]", "1.5 सेकंड रुकना"], ["[धीमी चाल: हाँ]", "स्लो मोशन एक्शन"], ["[सवारी: घोड़ा]", "घोड़े पर बैठना"],
    ["[सवारी: कार]", "कार में बैठना"], ["[बन जाओ: शेर]", "शेर में बदलना"], ["[असर: कंफ़ेटी]", "कंफ़ेटी बारिश"],
    ["[असर: आतिशबाज़ी]", "फ़ायरवर्क्स"], ["[असर: धमाका]", "धमाका विस्फोट"], ["[असर: फ़्लैश]", "बिजली फ़्लैश"],
    ["[निशान: आइडिया]", "सिर पर बल्ब"],
  ];
  BRACKET_HELP.forEach(([t, d], i) => story.push({id:"br:" + i, cat:"story", name:`टैग: ${t}`, desc:d, kind:"insert", data:{text:t}}));

  /* 10. 110 एक्सपोर्ट प्रीसेट, SEO, चेकलिस्ट और टूल्स */
  const exportItems = [
    ["ex:mp4", "MP4 वीडियो बनाओ (मुख्य)", "Chrome/Edge फ़ास्ट एक्सपोर्ट", "make"],
    ["ex:draft", "फ़ास्ट ड्राफ़्ट MP4", "आधा साइज़, तुरंत जांचो", "draft"],
    ["ex:vtt", "WebVTT सबटाइटल (.vtt)", "YouTube / Web प्लेयर", "vtt"],
    ["ex:srt", "SRT सबटाइटल (.srt)", "YouTube / CapCut / Premiere", "srt"],
    ["ex:csv", "शॉट और टाइमिंग शीट (.csv)", "Excel / प्रोडक्शन टीम", "csv"],
    ["ex:html", "प्रिंटेबल स्क्रीनप्ले (.html)", "पढ़ने व प्रिंट के लिए साफ़", "screenplay"],
    ["ex:txt", "कहानी स्क्रिप्ट (.txt)", "सादी टेक्स्ट फ़ाइल", "txt"],
    ["ex:json", "कहानी बैकअप (.json)", "बाद में फिर से खोलने के लिए", "storyjson"],
    ["ex:png", "अभी का फ़्रेम फ़ोटो (.png)", "थंबनेल या पोस्ट के लिए", "png"],
    ["ex:wav", "पूरा ऑडियो (.wav)", "सिर्फ़ मिक्स आवाज़", "wav"],
    ["ex:zip", "सारी आवाज़ क्लिप्स (.zip)", "Audio टैब एक्सपोर्ट", "soundtab"],
    ["ex:analyze", "स्टोरी रिटेंशन एनालाइज़र", "हुक, पेसिंग, डायलॉग बैलेंस", "analyzer"],
    ["ex:storage", "स्टोरेज और कैश डैशबोर्ड", "IndexedDB जगह देखो / साफ़ करो", "storage"],
    ["ex:snap", "वर्ज़न स्नैपशॉट सेव करो", "अभी की कहानी की कॉपी रखो", "snapshot"],
    ["ex:snaps", "सेव स्नैपशॉट खोलो", "पिछला ड्राफ़्ट वापस लाओ", "snapshots"],
    ["ex:shorts", "ऑटो Shorts कटर", "लंबी कहानी से 20–55s क्लिप", "shorts"],
    ["ex:yt", "YouTube टाइटल और चैप्टर", "SEO डिस्क्रिप्शन बनाओ", "youtube"],
    ["ex:thumbs", "तीन थंबनेल बनाओ", "A/B टेस्टिंग के लिए", "thumbs"],
    ["ex:rights", "कमाई / कॉपीराइट जाँच", "मॉनेटाइज़ेशन ऑडिट", "rights"],
    ["ex:sb", "स्टोरीबोर्ड देखो", "सब सीन की झलक ग्रिड", "storyboard"],
    ["ex:lint", "कहानी की जाँच", "ख़ामियाँ और सुझाव", "checkstory"],
    ["ex:queue", "बैच रेंडर क्यू", "कई वीडियो एक साथ बनाओ", "queue"],
    ["ex:ideas", "AI से 10 आइडिया", "ताज़ा वीडियो टॉपिक्स", "ideas"],
    ["ex:next", "अगला एपिसोड बनाओ", "सीरीज़ जारी रखो", "nextep"],
    ["ex:trans", "अंग्रेज़ी कॉपी बनाओ", "इंटरनेशनल दर्शक", "translate"],
    ["ex:backup", "पूरा ऐप बैकअप", "सब कहानियाँ व किरदार एक फ़ाइल", "backup"],
    ["ex:palette", "कमांड पैलेट (Ctrl+K)", "तुरंत कुछ भी खोजो", "palette"],
    ["ex:soundboard", "लाइव SFX साउंडबोर्ड", "क्लिक करके आवाज़ें सुनो", "soundboard"],
    ["ex:guide", "30 सेकंड का गाइड", "स्टेप-बाय-स्टेप टूर", "guide"],
    ["ex:help", "सभी कीबोर्ड शॉर्टकट", "स्पीड एडिटिंग टिप्स", "help"],
  ].map(([id, name, desc, act]) => ({id, cat:"export", name, desc, kind:"cmd", data:{act}}));

  const SOC_PRESETS = [
    ["soc:yt720", "प्रीसेट: YouTube HD (720p)", "16:9 • 30fps • -14 LUFS", {shape:"wide", quality:"1", fps:"30", loudness:true}],
    ["soc:yt1080", "प्रीसेट: YouTube Full HD (1080p)", "16:9 • 30fps • शार्प", {shape:"wide", quality:"1.5", fps:"30", loudness:true}],
    ["soc:yt60", "प्रीसेट: YouTube Action 60fps", "16:9 • 60fps स्मूथ", {shape:"wide", quality:"1", fps:"60", loudness:true}],
    ["soc:shorts", "प्रीसेट: YouTube Shorts", "9:16 • सेफ़-ज़ोन • बड़ा कैप्शन", {shape:"tall", quality:"1", fps:"30", safezone:"shorts", capsize:"1.25"}],
    ["soc:reels", "प्रीसेट: Instagram Reels", "9:16 • कराओके • सेफ़-ज़ोन", {shape:"tall", quality:"1", fps:"30", safezone:"reels", karaoke:true}],
    ["soc:igpost", "प्रीसेट: Instagram 4:5 फ़ीड", "4:5 पोर्ट्रेट पोस्ट", {shape:"post", quality:"1", fps:"30"}],
    ["soc:sq", "प्रीसेट: LinkedIn / FB 1:1", "चौकोर फ़ीड वीडियो", {shape:"square", quality:"1", fps:"30", capbox:true}],
    ["soc:wa", "प्रीसेट: WhatsApp स्टेटस (हल्का)", "9:16 • 0.5x छोटा फ़ाइल", {shape:"tall", quality:"0.5", fps:"24"}],
    ["soc:doc", "प्रीसेट: डॉक्यूमेंट्री 24fps", "16:9 • लेटरबॉक्स • बार", {shape:"wide", fps:"24", letterbox:true, bar:true}],
    ["soc:kids", "प्रीसेट: किड्स राइम पैक", "16:9 • विविड • कराओके", {shape:"wide", grade:"vivid_anime", karaoke:true, capsize:"1.25"}],
  ];
  for (const [id, name, desc, data] of SOC_PRESETS) exportItems.push({id, cat:"export", name, desc, kind:"setting", data});

  const SEO_TAGS = [
    "#HindiCartoon", "#StickmanAnimation", "#HindiKahaniya", "#MoralStories", "#YouTubeShorts",
    "#DesiComedy", "#IndianAnimation", "#KidsStories", "#FunnyShorts", "#Panchatantra",
    "#HorrorStoryHindi", "#BhootKiKahani", "#BedtimeStories", "#ViralReels", "#HindiMotivation",
    "#CartoonVideoMaker", "#2DAnimation", "#StickmanStudio", "#StoryTimeHindi", "#Kahaniyan",
    "#AnimationIndia", "#RelatableComedy", "#SchoolLife", "#OfficeComedy", "#CricketShorts",
    "#DiwaliSpecial", "#HoliSpecial", "#ChaiLovers", "#DesiParents", "#HindiFacts",
    "#TechExplainer", "#StudyTipsHindi", "#ScienceFacts", "#MysteryHindi", "#ThrillerShorts",
    "#AkbarBirbal", "#TenaliRama", "#FolkTalesIndia", "#VillageLife", "#CityLife",
    "#FriendshipGoals", "#FamilyStory", "#CuteAnimation", "#KawaiArt", "#ComicStrip",
    "#HindiPodcast", "#VoiceOverHindi", "#AudioToVideo", "#AICartoon", "#FreeAnimation",
    "#ContentCreatorIndia", "#ReelsIndia", "#ShortsFeed", "#TrendingHindi", "#LearnHindi",
    "#HindiNurseryRhymes", "#BalKahaniya", "#DadiKiKahani", "#JatakaTales", "#IndianCulture",
    "#FestivalVibes", "#DesiHumor", "#IndianMemes", "#StandupCartoon", "#AnimatedStory",
    "#HorrorShorts", "#SuspenseHindi", "#DetectiveStory", "#SuperHeroHindi", "#FantasyIndia",
  ];
  SEO_TAGS.forEach((tag, i) => exportItems.push({id:"seo:" + i, cat:"export", name:`SEO टैग कॉपी: ${tag}`, desc:"क्लिपबोर्ड पर कॉपी करो", kind:"copy", data:{text:tag}}));

  const ALL = [...actions, ...themes, ...grades, ...captions, ...cameras, ...audio, ...cast, ...scenes, ...story, ...exportItems];
  const BY_CAT = Object.fromEntries(CATS.map(([k]) => [k, ALL.filter(x => x.cat === k)]));

  /* Live Preview helpers used by GraphicsEngine */
  const GRADE_CSS = Object.fromEntries(GRADES.map(([id, , css]) => [id, css]));

  function apply(item){
    if (!item) return;
    const d = item.data || {};
    if (item.kind === "setting" || item.kind === "workspace"){
      if (d.tab && typeof tab === "function") tab(d.tab);
      for (const [k, v] of Object.entries(d)){
        if (k === "tab" || k === "zen" || k === "split" || k === "uiscale" || k === "contrast" || k === "slim" || k === "dense" || k === "calm") continue;
        set[k] = v;
      }
      store(); build(true); redraw();
      if (typeof StudioPro !== "undefined") StudioPro.applyPrefs(d);
      return toast(`लागू हो गया: ${item.name}`);
    }
    if (item.kind === "theme"){
      set.skin = d.skin; set.dark = d.dark; store(); ui();
      if (typeof StudioPro !== "undefined") StudioPro.setCustomAccent(d.skin, d.mark, d.soft);
      return toast(`थीम: ${item.name}`);
    }
    if (item.kind === "uipref"){
      if (typeof StudioPro !== "undefined") StudioPro.applyPrefs(d);
      if (d.tl !== undefined){ set.tl = d.tl; store(); ui(); }
      if (d.safezone !== undefined){ set.safezone = d.safezone; store(); draw(); }
      return toast(`लागू: ${item.name}`);
    }
    if (item.kind === "grade"){
      set.grade = d.grade; store(); draw();
      return toast(`फ़िल्म ग्रेड: ${item.name}`);
    }
    if (item.kind === "sfx"){
      AudioEngine.unlock();
      AudioEngine.sound(d.id).then(b => AudioEngine.preview(b)).catch(() => {});
      if (active >= 0 && items[active]?.type === "line"){ items[active].sfx = d.id; build(); toast(`बजाया और लाइन ${active + 1} पर लगाया: ${item.name}`); }
      else toast(`प्रीव्यू: ${item.name}`);
      return;
    }
    if (item.kind === "music"){
      AudioEngine.unlock();
      AudioEngine.tune(d.id).then(b => AudioEngine.preview(b)).catch(() => {});
      set.music = d.id; set.automusic = false; store();
      return toast(`म्यूज़िक चालू: ${item.name}`);
    }
    if (item.kind === "amb"){
      AudioEngine.unlock();
      AudioEngine.sound("amb:" + d.id).then(b => AudioEngine.preview(b)).catch(() => {});
      return toast(`एम्बिएंस प्रीव्यू: ${item.name}`);
    }
    if (item.kind === "action"){
      const at = active >= 0 && items[active]?.type === "line" ? active : items.findIndex(x => x.type === "line" && x.who);
      if (at >= 0){
        const it = items[at]; it.action = d.base; it.hand = 1;
        if (d.mood) it.mood = d.mood; if (d.tone) it.tone = d.tone; if (d.sfx) it.sfx = d.sfx; if (d.fx) it.fx = d.fx;
        change(at); peek(at); return toast(`लाइन ${at + 1} पर लगाया: ${item.name}`);
      }
      return toast("पहले कहानी में कोई किरदार वाली लाइन चुनो।");
    }
    if (item.kind === "lineTag"){
      const at = active >= 0 && items[active]?.type === "line" ? active : items.findIndex(x => x.type === "line");
      if (at >= 0){ items[at][d.k] = d.v; change(at); peek(at); return toast(`लाइन ${at + 1} पर लगा: ${item.name}`); }
      return toast("पहले कोई लाइन चुनो।");
    }
    if (item.kind === "sceneTag"){
      const scAt = active >= 0 ? items.slice(0, active + 1).map((x, i) => x.type === "scene" ? i : -1).filter(i => i >= 0).pop() : items.findIndex(x => x.type === "scene");
      if (scAt >= 0){ if (d.v === "" || d.v === "none") delete items[scAt][d.k]; else items[scAt][d.k] = d.v; change(scAt); return toast(`सीन पर लागू: ${item.name}`); }
      return toast("पहले कहानी में कोई सीन जोड़ो।");
    }
    if (item.kind === "addScene"){
      const at = active >= 0 && active < items.length ? active + 1 : items.length;
      items.splice(at, 0, {type:"scene", ...d}); active = -1; tab("story"); change(at);
      return toast(`नया सीन जुड़ा: ${item.name}`);
    }
    if (item.kind === "addLine"){
      const at = active >= 0 && active < items.length ? active + 1 : items.length;
      const parsed = Story.parse(`${d.who}: ${d.say}`);
      items.splice(at, 0, ...parsed); active = -1; tab("story"); change(at);
      return toast(`लाइन जुड़ी: ${d.who}`);
    }
    if (item.kind === "insert"){
      const more = Story.parse(d.text); if (!more.length) return;
      const at = active >= 0 && active < items.length ? active + 1 : items.length;
      items.splice(at, 0, ...more); active = -1; tab("story"); change(at);
      return toast(`कहानी में जुड़ा (${more.length} लाइनें)।`, undo);
    }
    if (item.kind === "newchar"){
      const base = CharacterEngine.guess(d.name || "नया");
      const {name:_, ...rest} = d;
      const look = {...base, ...rest, name:d.name || base.name};
      CharacterPage.open(null, look.name);
      return toast(`किरदार तैयार: ${look.name}`);
    }
    if (item.kind === "copy"){
      navigator.clipboard?.writeText(d.text).then(() => toast(`कॉपी हो गया: ${d.text}`), () => toast(d.text));
      return;
    }
    if (item.kind === "cmd" && typeof StudioPro !== "undefined"){
      StudioPro.runCmd(d.act);
    }
  }

  return {CATS, ALL, BY_CAT, GRADE_CSS, SFX_NAMES, TUNE_NAMES, AMB_NAMES, apply, count:() => ALL.length};
})();
