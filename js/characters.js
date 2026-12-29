"use strict";
/* कैरेक्टर इंजन: किरदारों की लाइब्रेरी, उनका रूप, उनके पोज़, और उन्हें बनाना। */
const CharacterEngine = (() => {
  const INK = "#15181f";
  const OPTIONS = {
    beast:  [["none", "इंसान जैसा"]],
    size:   [["tiny", "बहुत छोटा"], ["kid", "बच्चा"], ["normal", "सामान्य"], ["tall", "लंबा"], ["giant", "विशाल"]],
    body:   [["thin", "पतला"], ["normal", "सामान्य"], ["heavy", "मोटा"]],
    hair:   [["none", "बिना बाल"], ["spikes", "खड़े बाल"], ["short", "छोटे बाल"], ["curly", "घुंघराले"], ["pony", "चोटी"], ["long", "लंबे बाल"], ["bun", "जूड़ा"], ["sides", "गंजा, किनारे बाल"], ["mohawk", "मोहॉक"], ["braids", "दो चोटी"], ["afro", "फूले हुए"]],
    hairColor: [["#15181f", "काले"], ["#6b4226", "भूरे"], ["#a4abb3", "सफ़ेद"], ["#a8331c", "मेहंदी"], ["#c99a1e", "सुनहरे"]],
    hat:    [["none", "कुछ नहीं"], ["cap", "कैप"], ["topi", "टोपी"], ["pagdi", "पगड़ी"], ["hat", "हैट"], ["police", "पुलिस टोपी"], ["crown", "मुकुट"], ["helmet", "हेलमेट"], ["party", "पार्टी टोपी"], ["chef", "शेफ़ टोपी"], ["grad", "डिग्री वाली टोपी"], ["phones", "हेडफ़ोन"], ["horns", "सींग"], ["ribbon", "रिबन"], ["santa", "सांता टोपी"], ["nurse", "नर्स की टोपी"], ["wizard", "जादूगर की टोपी"], ["gnome", "बौने की टोपी"], ["pirate", "समुद्री डाकू की टोपी"], ["viking", "सींग वाला हेलमेट"], ["knight", "योद्धा का हेलमेट"], ["mukut", "देवता का मुकुट"], ["feather", "मोर पंख वाला मुकुट"], ["jata", "जटा"], ["jester", "जोकर की टोपी"], ["ninja", "निंजा का कपड़ा"], ["space", "अंतरिक्ष हेलमेट"], ["flowers", "फूलों का ताज"]],
    glasses:[["none", "कुछ नहीं"], ["clear", "चश्मा"], ["dark", "काला चश्मा"], ["round", "गोल चश्मा"], ["bandit", "चोर वाला मास्क"], ["surgical", "डॉक्टर वाला मास्क"], ["patch", "एक आँख पर पट्टी"]],
    beard:  [["none", "कुछ नहीं"], ["mustache", "मूँछ"], ["beard", "दाढ़ी"], ["both", "दाढ़ी और मूँछ"], ["long", "लंबी दाढ़ी"]],
    outfit: [["none", "कुछ नहीं"], ["shirt", "शर्ट"], ["kurta", "कुर्ता"], ["frock", "फ्रॉक"], ["tie", "टाई"], ["gamcha", "गमछा"], ["cape", "केप"], ["saree", "साड़ी"], ["suit", "सूट"], ["coat", "डॉक्टर कोट"], ["jersey", "जर्सी"], ["apron", "एप्रन"], ["robe", "लंबा चोगा"], ["armor", "कवच"], ["dhoti", "धोती और दुपट्टा"], ["bones", "हड्डियाँ"], ["bandage", "पट्टियाँ"], ["fur", "जानवर की खाल"], ["spacesuit", "अंतरिक्ष सूट"], ["torn", "फटे कपड़े"]],
    head:   [["round", "गोल"], ["robot", "रोबोट"], ["cat", "बिल्ली"], ["dog", "कुत्ता"], ["rabbit", "खरगोश"], ["elf", "नुकीले कान"], ["elephant", "हाथी वाला सिर"], ["monkey", "वानर"], ["lionhead", "सिंह वाला सिर"], ["bird", "गरुड़ वाला सिर"], ["bull", "बैल वाला सिर"], ["skull", "खोपड़ी"], ["pumpkin", "कद्दू"], ["cyclops", "एक आँख"], ["tusk", "बड़े दाँत वाला"], ["heads", "दस सिर"]],
    back:   [["none", "कुछ नहीं"], ["fairy", "परी के पंख"], ["angel", "सफ़ेद पंख"], ["batwing", "काले पंख"], ["shield", "ढाल"], ["quiver", "तीर का तरकश"], ["shell", "कछुए की ढाल"]],
    aura:   [["none", "कुछ नहीं"], ["halo", "सिर के पीछे तेज"], ["ring", "ऊपर घेरा"], ["glow", "चारों तरफ़ चमक"], ["fire", "आग"], ["dark", "काला धुआँ"]],
    arms:   [["two", "दो हाथ"], ["four", "चार हाथ"], ["eight", "आठ हाथ"]],
    legs:   [["normal", "पैर"], ["fish", "मछली की पूँछ"], ["smoke", "धुएँ की पूँछ"], ["snake", "साँप की पूँछ"]],
    skin:   [["#ffffff", "सफ़ेद"], ["#f6d9bd", "गोरा"], ["#d9a877", "गेहुँआ"], ["#a8754a", "साँवला"], ["#a9d6a0", "हरा"], ["#b9cbe6", "नीला"], ["#6fa3e0", "गहरा नीला"], ["#c8473a", "लाल"], ["#8e6bb5", "बैंगनी"], ["#8f959f", "स्लेटी"], ["#e0a94e", "सुनहरा"], ["#f3b7a6", "गुलाबी"], ["#e8a06a", "नारंगी"], ["#8a5a3b", "भूरा"], ["#e0d4b8", "मटमैला"]],
    ink:    [["#15181f", "काली"], ["#1746d1", "नीली"], ["#a8281a", "लाल"], ["#227046", "हरी"]],
    shoes:  [["none", "नहीं"], ["yes", "हाँ"]],
    held:   [["none", "कुछ नहीं"], ["phone", "मोबाइल"], ["book", "किताब"], ["umbrella", "छाता"], ["flower", "फूल"], ["balloon", "गुब्बारा"], ["bat", "बल्ला"], ["stick", "लाठी"], ["mic", "माइक"], ["cup", "चाय"], ["bag", "झोला"], ["sword", "तलवार"], ["wand", "जादू की छड़ी"], ["staff", "जादुई लाठी"], ["trident", "त्रिशूल"], ["gada", "गदा"], ["bow", "धनुष"], ["axe", "कुल्हाड़ी"], ["spear", "भाला"], ["club", "डंडा"], ["lotus", "कमल"], ["flute", "बाँसुरी"], ["torch", "मशाल"], ["lamp", "जादुई चिराग"], ["broom", "झाड़ू"], ["scythe", "हँसिया"], ["treasure", "ख़ज़ाना"]],
    vfx:    [["none", "सामान्य"], ["phone", "फ़ोन जैसी"], ["echo", "गूँज"], ["robot", "रोबोट जैसी"], ["whisper", "दबी हुई"], ["monster", "राक्षस जैसी"], ["radio", "रेडियो जैसी"], ["hall", "बड़े हॉल जैसी"]],
    trait:  [["none", "सामान्य"], ["happy", "खुशमिज़ाज"], ["funny", "मज़ाकिया"], ["angry", "गुस्सैल"], ["strict", "सख़्त"], ["sad", "दुखी"], ["shy", "शर्मीला"], ["coward", "डरपोक"], ["nervous", "घबराया हुआ"], ["brave", "बहादुर"], ["proud", "घमंडी"], ["clever", "चालाक"], ["naughty", "शरारती"], ["kind", "दयालु"], ["lazy", "आलसी"], ["romantic", "रोमांटिक"]],
  };
  /* स्वभाव: चेहरा, खड़े होने का ढंग और बोलने की रफ़्तार बदलता है। stand = [बायाँ हाथ, दायाँ हाथ, झुकाव, सिर] */
  const TRAIT = {
    happy:{mood:"happy", rate:1.04}, funny:{mood:"happy", rate:1.08, sway:.05}, angry:{mood:"angry", rate:1.08, stand:[[-.75, 1.45], [.8, -1.45], .04, 0]}, strict:{mood:"angry", rate:.96, stand:[[.55, 1.55], [.5, 1.7], 0, -.02]},
    sad:{mood:"sad", rate:.88, stand:[[-.12, .1], [.12, .1], .1, .2]}, shy:{mood:"shy", rate:.95, stand:[[.35, .9], [.4, .95], .05, .16]}, coward:{mood:"scared", rate:1.1, stand:[[.6, 1.8], [.7, 1.8], .06, .06], shake:1}, nervous:{mood:"scared", rate:1.14, stand:[[.45, 1.2], [.5, 1.25], .03, .06], shake:.6},
    brave:{rate:1, stand:[[-.8, 1.5], [.8, -1.5], -.06, -.06]}, proud:{rate:.93, stand:[[-.8, 1.5], [.8, -1.5], -.12, -.14]}, clever:{mood:"wink", rate:1.02, stand:[[.5, 1.2], [.5, 2.1], .02, .04]}, naughty:{mood:"wink", rate:1.1, sway:.07}, kind:{mood:"happy", rate:.94, stand:[[.5, 1.5], [.5, 1.55], .04, .04]}, lazy:{mood:"sleep", rate:.82, stand:[[-.05, .1], [.1, .1], .14, .16]}, romantic:{mood:"love", rate:.92},
  };
  Object.assign(OPTIONS, Wardrobe.OPTIONS); OPTIONS.hair.push(...Wardrobe.HAIR); OPTIONS.shoes.push(...Wardrobe.SHOES); OPTIONS.outfit.push(...Wardrobe.OUTFITS); OPTIONS.held.push(...Wardrobe.PROPS);
  const F0 = "kokoro-hf_alpha", F1 = "kokoro-hf_beta", M0 = "kokoro-hm_omega", R0 = "kokoro-hm_psi";
  // पुरानी (Piper वाली) आवाज़ें लाइसेंस की वजह से हटा दी गईं। सेव किरदारों में उनका नाम मिले, तो सबसे मिलती जुलती Kokoro आवाज़
  const voiceNow = (id, pitch = 1) => /^kokoro-/.test(id) ? id : /priyamvada/.test(id) ? (pitch < 1 ? F1 : F0) : /rohan/.test(id) ? R0 : M0;
  // तैयार आवाज़ें: एक ही बार में बोलने वाला, पिच और असर
  const VOICE_TYPES = [[{voice:M0, pitch:1}, "आदमी"], [{voice:R0, pitch:.86}, "भारी आवाज़ वाला आदमी"], [{voice:M0, pitch:1.18}, "पतली आवाज़ वाला आदमी"], [{voice:R0, pitch:.9}, "बूढ़ा आदमी"], [{voice:M0, pitch:1.09}, "जवान लड़का"], [{voice:F0, pitch:1}, "औरत"], [{voice:F1, pitch:.84}, "भारी आवाज़ वाली औरत"], [{voice:F1, pitch:.9}, "बूढ़ी औरत"], [{voice:F0, pitch:1.08}, "जवान लड़की"], [{voice:F0, pitch:1.16}, "छोटा लड़का"], [{voice:F0, pitch:1.26}, "छोटी लड़की"], [{voice:F0, pitch:1.38}, "बहुत छोटा बच्चा"],
    [{voice:R0, pitch:.72, vfx:"monster"}, "राक्षस"], [{voice:R0, pitch:.8, vfx:"echo"}, "भूत"], [{voice:F1, pitch:.8, vfx:"echo"}, "चुड़ैल"], [{voice:F0, pitch:1.32, vfx:"hall"}, "परी"], [{voice:M0, pitch:1, vfx:"robot"}, "रोबोट"], [{voice:R0, pitch:.95, vfx:"radio"}, "रेडियो वाला"], [{voice:R0, pitch:.82, vfx:"hall"}, "आकाशवाणी"]];
  const BASE = {...Wardrobe.BASE, beast:"none", back:"none", aura:"none", arms:"two", legs:"normal", size:"normal", body:"normal", hair:"none", hairColor:INK, hat:"none", glasses:"none", beard:"none", outfit:"none", head:"round", skin:"#ffffff", ink:INK, shoes:"none", held:"none", vfx:"none", trait:"none", photo:"", photoSize:1, color:"#1746d1", voice:M0, pitch:1};
  const F = F0, M = M0, M2 = R0;
  const PRESETS = [
    {name:"राजू", color:"#1746d1", voice:M},
    {name:"मोहित", hair:"spikes", outfit:"shirt", color:"#b3401f", voice:M2},
    {name:"श्याम", hat:"cap", color:"#227046", voice:M, pitch:.92},
    {name:"मीना", hair:"long", outfit:"frock", color:"#a02a6d", voice:F},
    {name:"प्रिया", hair:"pony", glasses:"clear", outfit:"shirt", color:"#7a3a9c", voice:F, pitch:1.06},
    {name:"गुड़िया", size:"kid", hair:"pony", outfit:"frock", color:"#c2452d", voice:F, pitch:1.25},
    {name:"छोटू", size:"kid", hair:"curly", outfit:"shirt", color:"#8a6100", voice:F, pitch:1.18},
    {name:"दादाजी", hair:"sides", hairColor:"#a4abb3", glasses:"clear", beard:"mustache", outfit:"kurta", color:"#4d6272", voice:M2, pitch:.88},
    {name:"दादी", hair:"bun", hairColor:"#a4abb3", glasses:"clear", outfit:"frock", color:"#7b5a86", voice:F, pitch:.9},
    {name:"चाचा", hat:"pagdi", beard:"both", outfit:"kurta", body:"heavy", color:"#b25a00", voice:M2, pitch:.94},
    {name:"पुलिस", hat:"police", glasses:"dark", beard:"mustache", outfit:"shirt", size:"tall", color:"#7a6235", voice:M, pitch:.86},
    {name:"राजा", hat:"crown", beard:"beard", outfit:"cape", color:"#8e1f2f", voice:M2, pitch:.84},
  ];
  // दूसरे वर्ज़न में जुड़े किरदार; पुरानी लाइब्रेरी में एक बार अपने आप जुड़ते हैं
  const MORE = [
    {name:"डॉक्टर", hair:"short", outfit:"coat", glasses:"round", color:"#0f6b75", voice:F, pitch:.97},
    {name:"टीचर", hair:"bun", outfit:"saree", glasses:"clear", held:"book", color:"#227046", voice:F, pitch:.95},
    {name:"किसान", hat:"pagdi", beard:"mustache", outfit:"kurta", held:"stick", color:"#8a6100", voice:M2, pitch:.92},
    {name:"शेफ़", hat:"chef", outfit:"apron", body:"heavy", beard:"mustache", color:"#b3401f", voice:M, pitch:.95},
    {name:"खिलाड़ी", hat:"helmet", outfit:"jersey", held:"bat", shoes:"yes", color:"#1746d1", voice:M, pitch:1.05},
    {name:"चोर", glasses:"bandit", outfit:"jersey", held:"bag", color:"#3a424b", voice:M2, pitch:.9},
    {name:"हीरो", hair:"short", glasses:"bandit", outfit:"cape", body:"heavy", color:"#a8281a", voice:M, pitch:.88},
    {name:"रोबोट", head:"robot", skin:"#b9cbe6", vfx:"robot", color:"#56616b", voice:M, pitch:1},
    {name:"बिल्ली", head:"cat", size:"kid", color:"#b25a00", voice:F, pitch:1.35},
    {name:"शेरू", head:"dog", size:"kid", skin:"#d9a877", color:"#6b4226", voice:M, pitch:1.2},
    {name:"एलियन", skin:"#a9d6a0", hat:"horns", size:"kid", vfx:"echo", color:"#227046", voice:M2, pitch:1.3},
    {name:"बॉस", hair:"sides", outfit:"suit", glasses:"clear", held:"cup", color:"#2d3947", voice:M2, pitch:.86},
  ];
  /* कहानियों वाले तैयार किरदार: [नाम, पहचानने के शब्द, रूप, समूह]। रूप में जो नहीं लिखा वो सादा रहता है।
     जानवर और जीव creatures.js से अपने आप जुड़ते हैं। */
  const W1 = {voice:F}, G1 = {voice:M2, pitch:.88}, DEEP = {voice:M2, pitch:.76, vfx:"monster"}, HALL = {vfx:"hall"};
  const TALES = [
    ["परी", /परी$|^परी|fairy/, {...W1, pitch:1.28, ...HALL, back:"fairy", hat:"flowers", hair:"long", hairColor:"#c99a1e", outfit:"frock", color:"#d6699a", held:"wand", trait:"kind"}, "fairy"],
    ["नीली परी", /नीली परी/, {...W1, pitch:1.2, ...HALL, back:"fairy", hat:"crown", hair:"long", outfit:"frock", color:"#3f7fd0", held:"wand", aura:"glow", trait:"kind"}, "fairy"],
    ["नन्ही परी", /नन्ही परी|छोटी परी/, {...W1, pitch:1.42, ...HALL, size:"tiny", back:"fairy", hat:"ribbon", hair:"braids", hairColor:"#a8331c", outfit:"frock", color:"#4aa56a", held:"flower", trait:"naughty"}, "fairy"],
    ["परी रानी", /परी रानी|परियों की रानी/, {...W1, pitch:1.08, ...HALL, size:"tall", back:"fairy", hat:"crown", aura:"halo", hair:"long", hairColor:"#c99a1e", outfit:"robe", color:"#8e4fb0", held:"staff", trait:"proud"}, "fairy"],
    ["जलपरी", /जलपरी|मत्स्यकन्या|mermaid/, {...W1, pitch:1.14, legs:"fish", hat:"flowers", hair:"long", hairColor:"#a8331c", color:"#d6699a", trait:"kind"}, "fairy"],
    ["राजकुमारी", /राजकुमारी|princess/, {...W1, pitch:1.1, hat:"crown", hair:"long", hairColor:"#6b4226", outfit:"frock", color:"#d6699a", trait:"kind"}, "fairy"],
    ["राजकुमार", /राजकुमार$|युवराज|prince$/, {voice:M, pitch:1.02, hat:"crown", hair:"short", outfit:"cape", color:"#1746d1", held:"sword", shoes:"yes", trait:"brave"}, "fairy"],
    ["महारानी", /महारानी|रानी$|queen/, {...W1, pitch:.96, hat:"mukut", hair:"long", outfit:"saree", color:"#8e1f2f", trait:"proud"}, "fairy"],
    ["देवदूत", /देवदूत|फ़रिश्त|फरिश्त|angel/, {...W1, pitch:1.1, ...HALL, back:"angel", aura:"ring", hair:"curly", hairColor:"#c99a1e", outfit:"robe", color:"#e9edf7", trait:"kind"}, "fairy"],
    ["देव", /^देव$|देवता|भगवान|प्रभु|\bgod\b/, {voice:M2, pitch:.92, ...HALL, aura:"halo", hat:"mukut", outfit:"dhoti", color:"#e0a020", skin:"#f6d9bd", held:"lotus", trait:"kind"}, "god"],
    ["देवी", /^देवी|माता रानी|goddess/, {...W1, pitch:.98, ...HALL, aura:"halo", hat:"mukut", hair:"long", outfit:"saree", color:"#c2301f", arms:"four", held:"lotus", trait:"kind"}, "god"],
    ["शिव जी", /शिव|महादेव|शंकर|भोलेनाथ/, {voice:M2, pitch:.86, ...HALL, aura:"halo", hat:"jata", hair:"long", outfit:"fur", skin:"#b9cbe6", held:"trident", color:"#8a5a2b", trait:"kind"}, "god"],
    ["कृष्ण जी", /कृष्ण|कन्हैया|कान्हा|गोपाल/, {voice:M, pitch:1.08, ...HALL, aura:"halo", hat:"feather", hair:"long", outfit:"dhoti", skin:"#6fa3e0", color:"#f2b81e", held:"flute", trait:"naughty"}, "god"],
    ["राम जी", /^राम$|श्री\s*राम|राम जी|रामचंद्र/, {voice:M, pitch:.96, ...HALL, aura:"halo", hat:"mukut", hair:"long", outfit:"dhoti", skin:"#6fa3e0", color:"#f2b81e", held:"bow", back:"quiver", trait:"kind"}, "god"],
    ["गणेश जी", /गणेश|गणपति/, {voice:M, pitch:1.04, ...HALL, aura:"halo", hat:"mukut", head:"elephant", body:"heavy", arms:"four", outfit:"dhoti", skin:"#f3b7a6", color:"#c2301f", trait:"happy"}, "god"],
    ["हनुमान जी", /हनुमान|बजरंग/, {voice:M2, pitch:.9, ...HALL, aura:"halo", hat:"mukut", head:"monkey", body:"heavy", outfit:"dhoti", skin:"#e8a06a", color:"#d9730d", held:"gada", trait:"brave"}, "god"],
    ["दुर्गा माता", /दुर्गा|काली माँ|काली मां|शेरावाली/, {...W1, pitch:.94, ...HALL, aura:"halo", hat:"mukut", hair:"long", outfit:"saree", color:"#c2301f", arms:"eight", held:"trident", trait:"brave"}, "god"],
    ["लक्ष्मी माता", /लक्ष्मी माता|लक्ष्मी जी|माँ लक्ष्मी/, {...W1, pitch:1.02, ...HALL, aura:"halo", hat:"mukut", hair:"long", outfit:"saree", color:"#d6336c", arms:"four", held:"lotus", trait:"kind"}, "god"],
    ["सरस्वती माता", /सरस्वती माता|सरस्वती जी|माँ सरस्वती/, {...W1, pitch:1.05, ...HALL, aura:"halo", hat:"mukut", hair:"long", outfit:"saree", color:"#e9edf7", arms:"four", held:"book", trait:"kind"}, "god"],
    ["नरसिंह", /नरसिंह|नृसिंह/, {...DEEP, aura:"halo", hat:"mukut", head:"lionhead", body:"heavy", outfit:"dhoti", skin:"#e0a94e", color:"#c2301f", trait:"angry"}, "god"],
    ["गरुड़", /गरुड़|जटायु/, {voice:M2, pitch:.94, ...HALL, head:"bird", hat:"mukut", back:"angel", outfit:"dhoti", skin:"#ffffff", color:"#c2301f", trait:"brave"}, "god"],
    ["यमराज", /यमराज|यमदूत/, {...DEEP, hat:"viking", size:"tall", body:"heavy", beard:"mustache", outfit:"dhoti", skin:"#8f959f", color:"#8e1f2f", held:"gada", aura:"dark", trait:"strict"}, "god"],
    ["ऋषि", /ऋषि|मुनि|तपस्वी|नारद/, {voice:M2, pitch:.9, hat:"jata", hairColor:"#a4abb3", hair:"long", beard:"long", outfit:"dhoti", color:"#d9730d", held:"stick", trait:"kind"}, "god"],
    ["राक्षस", /राक्षस|दानव|असुर|monster/, {...DEEP, size:"tall", body:"heavy", hat:"horns", head:"tusk", skin:"#8e6bb5", outfit:"fur", color:"#8e1f2f", held:"club", trait:"angry"}, "demon"],
    ["लाल राक्षस", /लाल राक्षस|शैतान|devil|demon/, {...DEEP, hat:"horns", head:"tusk", skin:"#c8473a", back:"batwing", outfit:"dhoti", color:"#2d3947", held:"trident", trait:"angry"}, "demon"],
    ["हरा राक्षस", /हरा राक्षस|ऑर्क|ओग्र|ogre|troll/, {...DEEP, pitch:.72, size:"giant", body:"heavy", head:"tusk", skin:"#a9d6a0", outfit:"fur", held:"club", trait:"lazy"}, "demon"],
    ["एक आँख वाला राक्षस", /एक आँख|एक आंख|cyclops/, {...DEEP, size:"giant", body:"heavy", head:"cyclops", skin:"#d9a877", outfit:"fur", held:"club", trait:"angry"}, "demon"],
    ["दस सिर वाला राक्षस", /दस सिर|रावण|दशानन/, {...DEEP, pitch:.8, size:"tall", head:"heads", skin:"#d9a877", hat:"mukut", beard:"mustache", outfit:"dhoti", color:"#8e1f2f", held:"sword", trait:"proud"}, "demon"],
    ["आग वाला राक्षस", /आग वाला|अग्नि राक्षस|आग का राक्षस/, {...DEEP, hat:"horns", head:"tusk", skin:"#c8473a", aura:"fire", outfit:"torn", color:"#23262e", held:"torch", trait:"angry"}, "demon"],
    ["बैल वाला राक्षस", /बैल वाला|महिषासुर|minotaur/, {...DEEP, size:"tall", body:"heavy", head:"bull", skin:"#8a5a3b", outfit:"fur", held:"axe", trait:"angry"}, "demon"],
    ["राक्षसी", /राक्षसी|शूर्पणखा|ताड़का/, {voice:F, pitch:.72, vfx:"monster", hat:"horns", head:"tusk", hair:"afro", skin:"#8e6bb5", outfit:"torn", color:"#4d3a52", trait:"angry"}, "demon"],
    ["चुड़ैल", /चुड़ैल|डायन|witch/, {voice:F, pitch:.8, vfx:"echo", hat:"wizard", hair:"long", skin:"#a9d6a0", outfit:"robe", color:"#3a3148", held:"broom", trait:"clever"}, "demon"],
    ["बूढ़ी चुड़ैल", /बूढ़ी चुड़ैल/, {voice:F, pitch:.72, vfx:"echo", hat:"wizard", hair:"long", hairColor:"#a4abb3", skin:"#a9d6a0", outfit:"torn", color:"#4d3a52", held:"staff", trait:"angry"}, "demon"],
    ["पिशाच", /पिशाच|ड्रैकुला|vampire|dracula/, {voice:M2, pitch:.84, vfx:"echo", hair:"short", outfit:"cape", color:"#8e1f2f", skin:"#b9cbe6", back:"batwing", head:"elf", trait:"proud"}, "demon"],
    ["कंकाल", /कंकाल|हड्डी|skeleton/, {voice:M, pitch:.86, vfx:"echo", head:"skull", outfit:"bones", trait:"funny"}, "demon"],
    ["ज़ॉम्बी", /ज़ॉम्बी|जॉम्बी|ज़ोंबी|zombie/, {voice:M2, pitch:.74, vfx:"monster", skin:"#a9d6a0", hair:"spikes", outfit:"torn", color:"#5a6470", trait:"lazy"}, "demon"],
    ["ममी", /^ममी$|mummy/, {voice:M2, pitch:.78, vfx:"echo", skin:"#e0d4b8", outfit:"bandage", glasses:"patch", trait:"lazy"}, "demon"],
    ["कद्दू वाला भूत", /कद्दू|pumpkin/, {voice:M2, pitch:.82, vfx:"echo", head:"pumpkin", outfit:"cape", color:"#3a3148", trait:"naughty"}, "demon"],
    ["मौत का साया", /मौत|reaper/, {...DEEP, head:"skull", outfit:"robe", color:"#23262e", held:"scythe", aura:"dark"}, "demon"],
    ["भूतनी", /भूतनी|आत्मा/, {voice:F, pitch:.86, vfx:"echo", legs:"smoke", hair:"long", ink:"#1746d1", outfit:"frock", color:"#dfe6f3", trait:"sad"}, "demon"],
    ["जादूगर", /जादूगर|तांत्रिक|ओझा|सॉर्सर|sorcerer|wizard|magician/, {voice:M2, pitch:.88, ...HALL, hat:"wizard", beard:"long", hairColor:"#a4abb3", outfit:"robe", color:"#3a4fb0", held:"staff", trait:"clever"}, "magic"],
    ["काला जादूगर", /काला जादूगर|दुष्ट जादूगर/, {...DEEP, pitch:.82, hat:"wizard", beard:"long", outfit:"robe", color:"#2a2435", held:"staff", aura:"dark", skin:"#b9cbe6", trait:"angry"}, "magic"],
    ["जादूगरनी", /जादूगरनी|sorceress/, {...W1, pitch:.98, ...HALL, hat:"wizard", hair:"long", hairColor:"#a8331c", outfit:"robe", color:"#8e4fb0", held:"wand", trait:"clever"}, "magic"],
    ["जिन्न", /जिन्न|जिन$|चिराग|genie/, {voice:M2, pitch:.86, ...HALL, legs:"smoke", body:"heavy", size:"tall", hat:"pagdi", beard:"both", skin:"#6fa3e0", color:"#8e4fb0", trait:"happy"}, "magic"],
    ["इच्छाधारी नागिन", /नागिन|नाग रानी/, {...W1, pitch:.96, vfx:"echo", legs:"snake", hat:"crown", hair:"long", color:"#227046", trait:"proud"}, "magic"],
    ["एल्फ़", /एल्फ|elf/, {voice:M, pitch:1.16, size:"kid", head:"elf", hat:"gnome", outfit:"shirt", color:"#227046", shoes:"yes", trait:"naughty"}, "magic"],
    ["बौना", /बौना|बौने|dwarf|gnome/, {voice:M2, pitch:.98, size:"kid", body:"heavy", hat:"gnome", beard:"long", hairColor:"#a4abb3", outfit:"shirt", color:"#c2301f", held:"axe", shoes:"yes", trait:"funny"}, "magic"],
    ["लाल दाढ़ी वाला बौना", /लाल दाढ़ी/, {voice:M2, pitch:.94, size:"kid", body:"heavy", hat:"viking", beard:"long", hairColor:"#a8331c", outfit:"armor", color:"#8a5a2b", held:"axe", trait:"angry"}, "magic"],
    ["बूढ़ा बौना", /बूढ़ा बौना/, {voice:M2, pitch:.9, size:"kid", hat:"gnome", beard:"long", hairColor:"#a4abb3", glasses:"round", outfit:"robe", color:"#3a4fb0", held:"torch", trait:"kind"}, "magic"],
    ["विशाल आदमी", /विशाल|दैत्य|giant/, {...DEEP, pitch:.74, size:"giant", body:"heavy", beard:"both", hair:"curly", outfit:"torn", color:"#8a5a2b", trait:"lazy"}, "magic"],
    ["योद्धा", /योद्धा|वीर$|सूरमा|warrior|knight/, {voice:M2, pitch:.9, hat:"knight", outfit:"armor", color:"#c2301f", held:"sword", back:"shield", shoes:"yes", trait:"brave"}, "hero"],
    ["राजपूत योद्धा", /राजपूत|महाराणा/, {voice:M2, pitch:.88, hat:"pagdi", beard:"mustache", outfit:"armor", color:"#d9730d", held:"spear", back:"shield", trait:"proud"}, "hero"],
    ["वीरांगना", /वीरांगना|झाँसी|योद्धा लड़की/, {...W1, pitch:1, hat:"crown", hair:"pony", outfit:"armor", color:"#a02a6d", held:"sword", back:"shield", trait:"brave"}, "hero"],
    ["तीरंदाज़", /तीरंदाज़|तीरंदाज|धनुर्धर|एकलव्य|अर्जुन|archer/, {voice:M, pitch:1.02, hair:"long", outfit:"kurta", color:"#227046", held:"bow", back:"quiver", trait:"brave"}, "hero"],
    ["सेनापति", /सेनापति|general/, {voice:M2, pitch:.86, size:"tall", hat:"viking", beard:"both", outfit:"armor", color:"#8e1f2f", held:"axe", trait:"strict"}, "hero"],
    ["निंजा", /निंजा|ninja/, {voice:M, pitch:.96, hat:"ninja", outfit:"jersey", color:"#2a2d36", held:"sword", trait:"clever"}, "hero"],
    ["समुद्री डाकू", /समुद्री डाकू|जलदस्यु|pirate/, {voice:M2, pitch:.86, hat:"pirate", glasses:"patch", beard:"beard", outfit:"jersey", color:"#8e1f2f", held:"sword", trait:"naughty"}, "hero"],
    ["सुपरहीरो", /सुपरहीरो|सुपरमैन|superhero/, {voice:M, pitch:.9, body:"heavy", glasses:"bandit", outfit:"cape", color:"#c2301f", hair:"short", trait:"brave"}, "hero"],
    ["सुपरगर्ल", /सुपरगर्ल|supergirl/, {...W1, pitch:1.08, glasses:"bandit", outfit:"cape", color:"#1746d1", hair:"long", trait:"brave"}, "hero"],
    ["अंतरिक्ष यात्री", /अंतरिक्ष यात्री|astronaut/, {voice:M, vfx:"radio", hat:"space", outfit:"spacesuit", color:"#1746d1", body:"heavy", trait:"brave"}, "hero"],
    ["जोकर", /जोकर|विदूषक|बीरबल का|clown|joker/, {voice:M, pitch:1.16, hat:"jester", outfit:"jersey", color:"#d6336c", held:"balloon", trait:"funny"}, "hero"],
    ["आदिमानव", /आदिमानव|गुफा मानव|caveman/, {voice:M2, pitch:.82, hair:"afro", beard:"beard", outfit:"fur", held:"club", trait:"funny"}, "hero"],
    ["डाकू", /डाकू|डकैत|गब्बर/, {voice:M2, pitch:.84, hat:"pagdi", beard:"both", glasses:"none", outfit:"kurta", color:"#23262e", held:"sword", trait:"angry"}, "hero"],
  ].map(([n, x, l, g]) => ({name:n, x:new RegExp(Story.nfc(x.source), "i"), look:{...l, name:n}, g}));
  const TALE_GROUPS = [["fairy", "परी और राजकुमारी"], ["god", "देवी देवता"], ["demon", "राक्षस, चुड़ैल और भूत"], ["magic", "जादूगर, बौने और जिन्न"], ["hero", "योद्धा और हीरो"]];
  // जीवों की पहचान: "शेर राजा", "चतुर लोमड़ी", "काला नाग" सब पकड़ में आएँ
  const BEASTX = {cat:"बिल्ल|बिलौट|\\bcat", dog:"कुत्त|पिल्ल|टॉमी|\\bdog", rabbit:"खरगोश|ख़रगोश|rabbit", mouse:"चूह|मूषक|mouse", squirrel:"गिलहरी|squirrel", cow:"गाय$|गाय\\s|गऊ|बछड़|बैल$|\\bcow", buffalo:"भैंस|buffalo", goat:"बकर|मेमन|goat", sheep:"भेड़(?!ि)|sheep|lamb", horse:"घोड़|horse", donkey:"गधा|गधे|खच्चर|donkey", pig:"सुअर|सूअर|\\bpig", camel:"ऊँट|ऊंट|camel", elephant:"हाथी|गजराज|elephant", lioness:"शेरनी|lioness", lion:"शेर(?!ू|नी)|सिंह$|lion", tiger:"बाघ|टाइगर|tiger", leopard:"चीत|तेंदु|leopard|cheetah", bear:"भालू|रीछ|\\bbear", panda:"पांडा|panda", wolf:"भेड़िय|wolf", fox:"लोमड़|सियार|गीदड़|\\bfox", deer:"हिरन|हिरण|मृग|बारहसिंग|deer", giraffe:"जिराफ|giraffe", zebra:"ज़ेबरा|जेबरा|zebra", monkey:"बंदर|लंगूर|monkey", rhino:"गैंड|rhino", hippo:"दरियाई घोड़|hippo", croc:"मगर(?:मच्छ)?$|घड़ियाल|croc", turtle:"कछु|turtle|tortoise", lizard:"छिपकल|गिरगिट|lizard", unicorn:"यूनिकॉर्न|unicorn", pegasus:"उड़ने वाला घोड़|पंखों वाला घोड़|pegasus", icedragon:"बर्फ़ वाला ड्रैगन|बर्फीला ड्रैगन|नीला ड्रैगन", greendragon:"हरा ड्रैगन|छोटा ड्रैगन", hydra:"तीन सिर", dragon:"ड्रैगन|ड्रेगन|dragon", trike:"तीन सींग|ट्राइसेराटॉप्स|tricera", longneck:"लंबी गर्दन वाला डाय|brachio", stego:"काँटों वाला|stego", raptor:"छोटा डायनासोर|रैप्टर|raptor", ptero:"उड़ने वाला डायनासोर|ptero", trex:"डायनासोर|डायनोसॉर|टी-?रेक्स|dino|rex", parrot:"तोता|तोते|मिट्ठू|parrot", crow:"कौआ|कौवा|कौए|crow", sparrow:"चिड़िया|गौरैया|बुलबुल|मैना|कोयल|bird|sparrow", pigeon:"कबूतर|फ़ाख़्ता|pigeon|dove", peacock:"^मोर|मयूर|peacock", owl:"उल्लू|owl", hen:"मुर्गी|\\bhen", rooster:"मुर्ग[ाे]|rooster|cock$", chick:"चूज़|चूजा|chick", duck:"बत्तख|बतख|duck", swan:"^हंस|राजहंस|swan", eagle:"चील|बाज़$|बाज$|eagle", vulture:"गिद्ध|vulture", penguin:"पेंगुइन|penguin", ostrich:"शुतुरमुर्ग|ostrich", bat:"चमगादड़", cobra:"नाग$|नागराज|कोबरा|cobra", snake:"साँप|सांप|अजगर|snake", fish:"मछली|मछल|fish", shark:"शार्क|shark", whale:"व्हेल|whale", dolphin:"डॉल्फ़?िन|dolphin", octopus:"ऑक्टोपस|octopus", crab:"केकड़|crab", frog:"मेंढक|मेढक|frog", butterfly:"तितली|butterfly", bee:"मधुमक्खी|भँवर|भंवर|\\bbee", ant:"चींट|चीटी|\\bant\\b", spider:"मकड़|spider", slime:"चिपचिप|slime", eyeblob:"कई आँख", furball:"बालों वाला राक्षस", toothy:"बड़े मुँह", shadow:"साया|परछाई|shadow", sheet:"^(?:सफ़ेद\\s|छोटा\\s)?भूत|प्रेत|ghost", golem:"पत्थर का|golem", yeti:"यति|हिममानव|बर्फ़ का|yeti", lava:"लावा|आग का", treeman:"पेड़|वृक्ष|tree"};
  const BEAST_LIST = Object.keys(BEASTX).map(k => [k, new RegExp(Story.nfc(BEASTX[k]), "i")]);
  // छोटे जीव की आवाज़ पतली, बड़े की भारी
  function beastLook(id){ const s = Creatures.SPEC[id], t = s.tall, big = s.g === "monster" || s.g === "ghost" || id.includes("dragon") || id === "hydra"; const v = big ? {voice:M2, pitch:.76, vfx:s.g === "ghost" ? "echo" : "monster"} : t > 230 || s.roar && t > 130 ? {voice:M2, pitch:.84} : t > 140 ? {voice:M, pitch:1.02} : {voice:/cat|squirrel|hen|sparrow|butter|fish|cow|sheep|goat|duck|chick/.test(id) ? F : M, pitch:t < 90 ? 1.36 : 1.22}; return {...BASE, ...v, beast:id, name:s.n, color:{"#ffffff":"#56616b"}[s.c] || textColorHex(s.c)}; }
  const textColorHex = h => { let c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); while (c[0] * .3 + c[1] * .59 + c[2] * .11 > 118) c = c.map(x => x * .9); return "#" + c.map(x => Math.round(x).toString(16).padStart(2, "0")).join(""); };
  function taleOf(name){ const n = Story.nfc(name).trim(), exact = TALES.find(t => Story.nfc(t.name) === n); if (exact) return exact.look; const long = TALES.filter(t => t.x.test(n)).sort((a, b) => Story.nfc(b.name).length - Story.nfc(a.name).length), b = BEAST_LIST.find(x => x[1].test(n)); if (b && !(long[0] && /राक्षस|परी|नाग|भूत/.test(n) && Creatures.SPEC[b[0]].n !== n && !["cobra", "snake", "sheet", "shadow", "golem", "yeti", "lava", "slime", "toothy", "furball", "eyeblob"].includes(b[0]))) return beastLook(b[0]); if (!long.length) return null; const base = long.filter(t => !/\s/.test(t.name)); return (base[0] && !long[0].x.test(n) ? base[0] : long.find(t => Story.nfc(n).includes(Story.nfc(t.name))) || base[0] || long[0]).look; }
  // तैयार किरदारों की पूरी लिस्ट, समूह के हिसाब से
  const gallery = () => [...TALE_GROUPS.map(([g, t]) => [t, TALES.filter(x => x.g === g).map(x => complete(x.look))]), ...Creatures.GROUPS.map(([g, t]) => [t, Object.keys(Creatures.SPEC).filter(k => Creatures.SPEC[k].g === g).map(k => complete(beastLook(k)))]), ["आम लोग और पहनावे", TYPES.filter(x => x[2] && !["animal", "alien", "ghost", "witch", "monster", "fairy", "queen"].includes(x[0])).map(x => ({...complete({...typed(x[0], x[1]), name:x[1].split(" या ")[0]})}))]];
  const KEY = "stickman-library";
  const uid = () => Math.random().toString(36).slice(2, 10);
  const complete = c => {
    const o = {...BASE, ...c, id:c.id || uid()};
    for (const k in OPTIONS) if (!OPTIONS[k].some(v => v[0] === o[k]) && !(k === "skin" && /^#[0-9a-f]{6}$/i.test(o[k]))) o[k] = BASE[k];
    if (!/^data:image\/(webp|png|jpeg);base64,/.test(o.photo)) o.photo = "";
    o.photoSize = Math.max(.6, Math.min(2, +o.photoSize || 1));
    if (!/^#[0-9a-f]{6}$/i.test(o.color)) o.color = BASE.color;
    o.pitch = Math.max(.65, Math.min(1.5, +o.pitch || 1)); o.voice = voiceNow(String(o.voice), o.pitch);
    return o;
  };
  for (const [k, n] of Creatures.list) OPTIONS.beast.push([k, n]);
  let lib;
  try { lib = JSON.parse(localStorage.getItem(KEY)).map(complete); } catch { lib = null; }
  if (!lib) lib = PRESETS.map(complete);
  const same = (a, b) => Story.nfc(a).trim().toLowerCase() === Story.nfc(b).trim().toLowerCase();
  try { if (localStorage.getItem(KEY + "-v") !== "2") for (const c of MORE) if (!lib.some(x => same(x.name, c.name))) lib.push(complete(c)); } catch { lib.push(...MORE.map(complete)); }
  // दूसरे टैब में किरदार बदले तो यहाँ भी दिखे
  const reload = () => { try { lib = JSON.parse(localStorage.getItem(KEY)).map(complete); } catch {} };
  const photos = new Map();
  function photoOf(src){
    if (!src) return null; const old = photos.get(src); if (old) return old.ok ? old.img : null;
    const e = {img:new Image(), ok:false}; photos.set(src, e); e.wait = e.img.decode ? (e.img.src = src, e.img.decode().then(() => { e.ok = true; Assets.onready(); }, () => {})) : Promise.resolve(); return null;
  }
  const photosReady = looks => Promise.all(looks.filter(l => l.photo).map(l => { photoOf(l.photo); return photos.get(l.photo).wait; }));
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(lib)); localStorage.setItem(KEY + "-v", "2"); window.onKept?.(KEY); return true; } catch { return false; } };
  save();
  const get = name => lib.find(c => same(c.name, name));
  // कहानी में ऐसा नाम हो जो लाइब्रेरी में नहीं है, तो उसे भी अपना एक रूप मिलता है।
  // पहले नाम से पहचानते हैं (माँ, डाकू, वकील, सीता...), और हर नाम का रूप हर बार एक जैसा रहता है
  const seen = new Map();
  function resolve(name, i = 0){
    const own = get(name); if (own) return own; if (seen.has(name)) return seen.get(name);
    const o = taleOf(name) || typed(typeOf(name), name);
    const look = complete({...o, id:"auto-" + name, name, auto:true}); seen.set(name, look); return look;
  }
  const guess = name => complete({...(taleOf(name) || typed(typeOf(name), name)), id:"x"}); // सिर्फ़ नाम से रूप
  function typed(type, seed){
    let n = 7; for (const c of seed) n = (n * 31 + c.codePointAt(0)) >>> 0; const rnd = () => (n = (n * 1103515245 + 12345) >>> 0) / 4294967296, spec = (TYPES.find(t => t[0] === type) || [])[2] || {}, o = {...BASE, color:COLORS[Math.floor(rnd() * COLORS.length)]};
    for (const k in spec) o[k] = spec[k][Math.floor(rnd() * spec[k].length)]; return o;
  }
  const ROLES = [["bride", /^दुल्हन|bride/i], ["groom", /दूल्हा|दुल्हा|groom/i], ["pilot", /पायलट|pilot/i], ["armyman", /फ़ौजी|फौजी|सैनिक|सिपाही|जवान$|मेजर|कैप्टन|soldier|army/i], ["advocate", /वकील|lawyer/i], ["punjaban", /पंजाबन|सरदारनी/], ["punjabi", /पंजाबी|सरदार|पाजी|सिंह$/i], ["rajasthanan", /राजस्थानी\s*(?:औरत|महिला|लड़की)|राजस्थानन/], ["rajasthani", /राजस्थानी/], ["gujarati", /गुजराती/], ["southwoman", /दक्षिण भारतीय\s*(?:औरत|महिला)/], ["south", /दक्षिण भारतीय|अन्ना$/], ["bengalan", /बंगाली|बंगालन/], ["marathan", /मराठी/], ["pregnant", /गर्भवती/], ["wheeler", /व्हीलचेयर/], ["schoolkid", /स्कूल.*बच्च/i], ["soldier", /फ़ौजी|फौजी|सैनिक|सिपाही|जवान$|मेजर|कैप्टन|soldier|army/i], ["police", /पुलिस|इंस्पेक्टर|दरोगा|दारोगा|हवलदार|थानेदार|कांस्टेबल|police|inspector/i], ["lawyer", /वकील|जज|न्यायाधीश|lawyer|judge/i], ["doctor", /डॉक्टर|डाक्टर|वैद्य|हकीम|doctor/i], ["nurse", /नर्स|nurse/i], ["teacher", /टीचर|मास्टर|शिक्षक|अध्यापक|मैडम|मैम|प्रिंसिपल|teacher/i], ["thief", /चोर|डाकू|लुटेर|गुंडा|बदमाश|ठग|thief|robber/i], ["farmer", /किसान|farmer/i], ["sadhu", /साधु|बाबा|पंडित|पुजारी|संत|गुरु|मौलवी|ज्योतिषी|priest/i], ["politician", /नेता|मंत्री|सरपंच|विधायक|minister/i], ["reporter", /रिपोर्टर|पत्रकार|एंकर|reporter|anchor/i], ["shopkeeper", /दुकानदार|सेठ|लाला|व्यापारी|बनिया|सब्ज़ीवाल|वाला$|shopkeeper/i], ["driver", /ड्राइवर|driver/i], ["servant", /नौकर|रामू|वेटर|चौकीदार|माली|servant|waiter|guard/i], ["beggar", /भिखार|beggar/i], ["boss", /बॉस|मालिक|मैनेजर|साहब|साहिब|boss|manager/i], ["queen", /रानी|महारानी|राजकुमारी|queen|princess/i], ["king", /राजा|महाराज|राजकुमार|सम्राट|बादशाह|king|prince/i], ["chef", /शेफ़|शेफ|रसोइय|हलवाई|chef|cook/i], ["player", /खिलाड़ी|कप्तान|player/i], ["robot", /रोबोट|robot/i], ["alien", /एलियन|alien/i],
    ["grandma", /दादी|नानी|बूढ़ी|अम्मा|grandma/i], ["old", /दादा|नाना(?!वट)|बूढ़ा|बुज़ुर्ग|बुजुर्ग|ताऊ|grandpa|old man/i], ["mother", /^माँ|^मां|मम्मी|मम्मा|माता|^मॉम|चाची|मौसी|बुआ|ताई|मामी|आंटी|भाभी|पत्नी|बीवी|बहू|mother|mom|aunt|wife/i], ["father", /पापा|पिता|बापू|डैडी|चाचा|मामा|मौसा|फूफा|अंकल|पति|father|dad|uncle|husband/i], ["kid", /बच्च|बच्ची|छोटू|मुन्न|गुड्ड|पप्पू|चिंटू|पिंटू|बबलू|kid|child|baby/i], ["student", /छात्र|विद्यार्थी|student/i], ["girl", /लड़की|बहन|दीदी|बेटी|सहेली|दुल्हन|girl|sister|daughter/i], ["boy", /लड़का|भाई|बेटा|दोस्त|दूल्हा|boy|brother|son$|friend/i], ["woman", /औरत|महिला|देवी|बाई$|कुमारी|woman|lady/i], ["man", /आदमी|व्यक्ति|यात्री|\bman\b/i],
    ["girl", /^(?:सीता|गीता|रीता|नीता|मीता|अनीता|सुनीता|कविता|सविता|ममता|नेहा|पूजा|प्रिया|रिया|दिया|सिया|काजल|कोमल|पायल|सोनल|अंजलि|अंजली|आरती|ज्योति|स्वाति|श्रुति|कीर्ति|दीप्ति|राधा|मीरा|सारा|तारा|आशा|उषा|निशा|दिशा|ईशा|रेखा|लता|शीला|सुधा|विद्या|काव्या|अनन्या|श्रेया|आराध्या|पिंकी|रिंकी|चिंकी|सोनी|मोनी|रोशनी|चाँदनी|शालिनी|नंदिनी|रागिनी|गुड़िया|मुन्नी|लक्ष्मी|सरस्वती|पार्वती|दुर्गा|गौरी|जूली|सोनिया|तान्या|फ़ातिमा|आयशा|ज़ोया|सना)$/i], ["girl", /(?:िका|ीता|िता|िया|ीना|मीना|ेखा|ाली|ानी|ुमी|्मी)$/]].map(([k, x]) => [k, new RegExp(Story.nfc(x.source), "i")]);
  const typeOf = name => { const n = Story.nfc(name).trim(), r = ROLES.find(x => x[1].test(n)); if (r) return r[0]; let s = 0; for (const c of n) s += c.codePointAt(0); return s % 2 ? "boy" : "man"; };
  function put(c){
    c = complete(c); delete c.auto; c.at = Date.now();
    const i = lib.findIndex(x => x.id === c.id);
    if (i < 0) lib.push(c); else lib[i] = c;
    return save();
  }
  function replaceAll(list){ if (list?.length){ lib = list.map(complete); save(); } }
  function remove(id){ const i = lib.findIndex(c => c.id === id); if (i < 0) return () => {}; const [c] = lib.splice(i, 1); save(); return () => { lib.splice(i, 0, c); save(); }; }
  const nameError = (name, id) => {
    if (!name) return "नाम लिखो।";
    if ([...name].length > 20) return "नाम 20 अक्षर से छोटा रखो।";
    if (/[:：\[\]|।!?,،]/.test(name)) return "नाम में सिर्फ़ अक्षर और नंबर रखो।";
    if (/^(सीन|दृश्य|scene|किरदार|cast|रूप|शीर्षक|म्यूज़िक)$/i.test(Story.nfc(name))) return "ये नाम कहानी में खास काम के लिए है। दूसरा नाम रखो।";
    if (lib.some(c => c.id !== id && same(c.name, name))) return "इस नाम का किरदार पहले से है।";
    return "";
  };
  // किस टाइप का किरदार: जो यहाँ लिखा है उसी में से चुनता है, बाकी चीज़ें सादी रहती हैं
  const MALE = {voice:[M, M2]}, FEM = {voice:[F], beard:["none"]};
  const TYPES = [
    ["any", "कोई भी", null],
    ["man", "आम आदमी", {...MALE, hair:["short", "spikes", "sides", "curly"], beard:["none", "mustache", "beard", "none"], outfit:["shirt", "kurta", "jersey"], glasses:["none", "none", "clear"], body:["normal", "heavy", "thin"], shoes:["yes", "none"]}],
    ["woman", "आम औरत", {...FEM, hair:["long", "bun", "braids", "pony"], outfit:["saree", "frock", "kurta"], glasses:["none", "none", "round"], held:["none", "none", "bag"]}],
    ["girl", "लड़की", {...FEM, hair:["long", "pony", "braids", "curly"], hat:["none", "ribbon", "none"], outfit:["frock", "shirt"], held:["none", "phone", "book", "flower"], pitch:[1.06, 1.12]}],
    ["boy", "लड़का", {...MALE, hair:["spikes", "short", "curly", "mohawk"], hat:["none", "cap", "phones"], outfit:["shirt", "jersey"], held:["none", "phone", "none"], shoes:["yes"], pitch:[1.05, 1.1]}],
    ["kid", "बच्चा", {voice:[F], size:["kid"], hair:["curly", "spikes", "pony", "braids"], outfit:["shirt", "frock", "jersey"], hat:["none", "party", "cap"], held:["none", "balloon", "book"], pitch:[1.2, 1.3]}],
    ["old", "बुज़ुर्ग", {...MALE, hair:["sides", "none"], hairColor:["#a4abb3"], beard:["mustache", "beard", "both"], glasses:["clear", "round"], outfit:["kurta"], held:["stick", "none"], pitch:[.86, .92]}],
    ["thief", "चोर", {...MALE, hat:["none", "cap"], hair:["none", "short"], glasses:["bandit"], outfit:["jersey"], color:["#3a424b", "#15181f"], held:["bag"], beard:["none", "beard"], pitch:[.88, .95]}],
    ["nurse", "नर्स", {...FEM, hat:["nurse"], hair:["bun", "short", "pony"], outfit:["frock"], color:["#5fa8b8", "#8fb7d6"], glasses:["none", "surgical", "none"], shoes:["yes"]}],
    ["doctor", "डॉक्टर", {voice:[F, M], outfit:["coat"], hair:["short", "bun", "sides"], glasses:["clear", "round", "surgical"], color:["#0f6b75", "#1746d1"], shoes:["yes"]}],
    ["teacher", "टीचर", {...FEM, outfit:["saree", "suit"], hair:["bun", "long"], glasses:["clear", "round"], held:["book", "stick"]}],
    ["police", "पुलिस", {...MALE, hat:["police"], outfit:["shirt"], color:["#7a6235"], beard:["mustache", "none"], glasses:["dark", "none"], size:["tall"], held:["stick", "none"], shoes:["yes"], pitch:[.85, .92]}],
    ["farmer", "किसान", {...MALE, hat:["pagdi"], outfit:["kurta"], beard:["mustache", "both"], held:["stick"], color:["#8a6100", "#b25a00", "#227046"]}],
    ["boss", "बॉस", {...MALE, outfit:["suit"], hair:["sides", "short"], glasses:["clear", "none"], held:["cup", "phone", "none"], body:["normal", "heavy"], color:["#2d3947", "#4d3a52"], pitch:[.84, .9]}],
    ["hero", "हीरो", {...MALE, outfit:["cape"], glasses:["bandit"], hair:["short", "spikes"], body:["heavy", "normal"], color:["#a8281a", "#1746d1", "#227046"], pitch:[.88, .95]}],
    ["king", "राजा या रानी", {voice:[M2, F], hat:["crown"], outfit:["cape"], hair:["none", "long"], beard:["beard", "none"], held:["sword", "none"], color:["#8e1f2f", "#5b2a86"]}],
    ["player", "खिलाड़ी", {...MALE, outfit:["jersey"], hat:["helmet", "cap"], held:["bat"], shoes:["yes"], hair:["short", "spikes"]}],
    ["chef", "शेफ़", {...MALE, hat:["chef"], outfit:["apron"], beard:["mustache", "none"], body:["heavy", "normal"]}],
    ["robot", "रोबोट", {voice:[M, F], head:["robot"], skin:["#b9cbe6", "#ffffff"], vfx:["robot"], outfit:["none", "tie"], hat:["none", "phones"]}],
    ["animal", "जानवर", "beast:pet,wild,bird,sea,bug"],
    ["dino", "ड्रैगन या डायनासोर", "beast:dino,magic"], ["scary", "राक्षस, भूत या चुड़ैल", "tale:demon|beast:monster,ghost"], ["fairytale", "परी, जादूगर या बौना", "tale:fairy,magic"], ["deity", "देवी देवता", "tale:god"], ["warrior", "योद्धा या हीरो", "tale:hero"],
    ["alien", "एलियन", {voice:[M2], skin:["#a9d6a0", "#b9cbe6"], hat:["horns", "none"], size:["kid", "tall"], vfx:["echo", "robot"], pitch:[1.15, 1.35], outfit:["none", "cape"]}],
  ];
  TYPES.push(
    ["mother", "माँ या चाची", {...FEM, hair:["bun", "long"], outfit:["saree", "saree", "kurta"], glasses:["none", "none", "clear"], trait:["kind", "none"], pitch:[.95, 1]}],
    ["father", "पापा या चाचा", {...MALE, hair:["short", "sides"], beard:["mustache", "none"], outfit:["shirt", "kurta"], glasses:["none", "clear"], shoes:["yes"], pitch:[.9, .97]}],
    ["grandma", "दादी या नानी", {...FEM, hair:["bun"], hairColor:["#a4abb3"], outfit:["saree"], glasses:["clear", "round"], held:["none", "stick"], trait:["kind"], pitch:[.86, .9]}],
    ["student", "छात्र", {voice:[M, F], hair:["short", "pony", "spikes"], outfit:["shirt", "tie"], held:["book", "bag"], shoes:["yes"], beard:["none"], pitch:[1.1, 1.16]}],
    ["soldier", "फ़ौजी", {...MALE, hat:["helmet", "cap"], outfit:["shirt"], color:["#4f6b3a"], size:["tall"], held:["none", "stick"], shoes:["yes"], trait:["brave"], beard:["mustache", "none"], pitch:[.86, .92]}],
    ["lawyer", "वकील या जज", {voice:[M, F], outfit:["suit"], color:["#15181f"], hair:["short", "sides", "bun"], glasses:["clear"], held:["book"], shoes:["yes"], trait:["clever"]}],
    ["sadhu", "साधु या पंडित", {...MALE, hair:["long", "none"], hairColor:["#a4abb3", "#15181f"], beard:["beard"], outfit:["kurta", "gamcha"], color:["#d9730d"], held:["stick", "none"], trait:["kind"], pitch:[.85, .92]}],
    ["politician", "नेता", {...MALE, hat:["topi"], outfit:["kurta"], color:["#e8e8ee"], body:["heavy", "normal"], held:["mic", "none"], beard:["mustache", "none"], trait:["proud"], pitch:[.86, .92]}],
    ["reporter", "रिपोर्टर", {voice:[F, M], outfit:["suit", "shirt"], hair:["short", "long"], held:["mic"], shoes:["yes"], pitch:[1, 1.05]}],
    ["shopkeeper", "दुकानदार", {...MALE, body:["heavy"], outfit:["kurta", "apron"], beard:["mustache"], hat:["none", "topi"], hair:["sides", "short"], trait:["clever", "happy"]}],
    ["driver", "ड्राइवर", {...MALE, hat:["cap"], outfit:["shirt", "gamcha"], color:["#7a6235", "#0f6b75"], beard:["mustache", "none"]}],
    ["servant", "नौकर या वेटर", {...MALE, outfit:["apron", "gamcha"], hair:["short"], body:["thin", "normal"], held:["cup", "none"]}],
    ["beggar", "भिखारी", {...MALE, outfit:["gamcha"], color:["#7a6a55"], hair:["afro", "long"], beard:["beard"], held:["stick"], body:["thin"], trait:["sad"], pitch:[.9, .95]}],
    ["queen", "रानी या राजकुमारी", {...FEM, hat:["crown"], hair:["long"], outfit:["saree", "frock"], color:["#8e1f2f", "#a02a6d", "#5b2a86"], trait:["proud", "kind"]}],
    ["ghost", "भूत", {voice:[M2], vfx:["echo"], skin:["#ffffff"], ink:["#1746d1"], outfit:["frock"], color:["#dfe6f3"], hair:["none"], pitch:[.78, .84]}],
    ["witch", "चुड़ैल", {...FEM, vfx:["echo"], hair:["long"], hairColor:["#15181f", "#a4abb3"], hat:["hat"], outfit:["frock"], color:["#2d3947", "#4d3a52"], held:["stick"], skin:["#a9d6a0"], pitch:[.8, .86]}],
    ["monster", "राक्षस", {voice:[M2], vfx:["monster"], hat:["horns"], skin:["#a9d6a0", "#d9a877"], size:["tall"], body:["heavy"], beard:["both"], outfit:["gamcha", "cape"], color:["#8e1f2f"], held:["none", "sword"], trait:["angry"], pitch:[.7, .76]}],
    ["fairy", "परी", {...FEM, vfx:["hall"], hat:["crown", "ribbon"], hair:["long"], hairColor:["#c99a1e", "#6b4226"], outfit:["frock"], color:["#d6699a", "#7a9be0"], held:["flower"], trait:["kind"], pitch:[1.2, 1.3]}],
  );
  const COLORS = ["#1746d1", "#b3401f", "#227046", "#a02a6d", "#7a3a9c", "#8a6100", "#0f6b75"];
  { // लोगों में ज़्यादा विविधता: बाल, नाक, कपड़ों का डिज़ाइन, गहने
    const skins = ["#f6d9bd", "#e8bd93", "#d9a877", "#f3cfae"], add = (ids, x) => { for (const t of TYPES) if (ids.includes(t[0]) && t[2] && typeof t[2] === "object") for (const k in x) t[2][k] = ["hair", "outfit"].includes(k) && t[2][k] ? [...t[2][k], ...x[k]] : x[k]; };
    add(["man", "boy", "father", "student", "driver"], {hair:["sidepart", "quiff", "messy", "undercut"], nose:["none", "dot", "button", "wide"], pattern:["none", "none", "check", "stripe"], ears:["none", "small"], face:["round", "oval", "long", "square"]}); add(["man", "boy", "student"], {outfit:["tshirt", "hoodie", "jacket"]});
    add(["woman", "girl", "mother", "teacher"], {hair:["wavy", "bob", "parting", "halfup", "ponylow"], nose:["none", "dot"], pattern:["none", "flowers", "dots", "border"], cheeks:["none", "blush"], face:["round", "oval"]}); add(["woman", "mother"], {outfit:["salwarsuit", "kanjivaram"], tilak:["bindi", "sindoor", "none"], jewel:["jhumka", "chudi", "mangal", "none"]}); add(["girl"], {outfit:["salwarsuit", "tshirt"], jewel:["none", "jhumka"]});
    add(["old", "grandma", "sadhu"], {cheeks:["wrinkle"], posture:["stoop", "normal"], nose:["long", "button", "wide"], ears:["small", "big"]}); add(["grandma"], {tilak:["none", "bindi"], hair:["gajra"]}); add(["sadhu"], {tilak:["tripund", "chandan"]}); add(["kid"], {hair:["fringe", "messy", "twobuns"], cheeks:["blush", "freckles", "none"], nose:["dot", "button"]}); add(["shopkeeper", "politician", "boss"], {belly:["pot", "none"], nose:["wide", "button"]});
    for (const k of ["man", "woman", "girl", "boy", "kid", "mother", "father", "student"]) add([k], {skin:skins}); for (const [k, v] of [["old", skins], ["grandma", skins]]) add([k], {skin:v});
    TYPES.push(["bride", "दुल्हन", {...FEM, hair:["parting"], outfit:["bride"], jewel:["full"], tilak:["sindoor"], hands:["mehndi"], skin:skins, shoes:["jutti"], trait:["shy", "none"], color:["#b3202c"]}], ["groom", "दूल्हा", {...MALE, hat:["pagdi"], hair:["short"], beard:["mustache", "none"], outfit:["groom"], skin:skins, shoes:["jutti"], jewel:["haar"], color:["#b3202c"], trait:["proud", "happy"]}],
      ["armyman", "फ़ौजी जवान", {...MALE, hat:["cap", "helmet"], hair:["buzz"], outfit:["army"], skin:skins, shoes:["boot"], trait:["brave"], color:["#4f6b3a"], beard:["mustache", "none"], pitch:[.88, .94]}], ["pilot", "पायलट", {voice:[M, F], hat:["police"], hair:["short"], outfit:["pilot"], skin:skins, shoes:["yes"], color:["#1f2b45"], trait:["proud"]}], ["advocate", "वकील", {voice:[M, F], hair:["sidepart", "slick"], outfit:["lawyerkit"], glasses:["clear"], held:["book"], skin:skins, color:["#23262e"], trait:["clever"]}],
      ["punjabi", "पंजाबी", {...MALE, hat:["pagdi"], beard:["both"], outfit:["bhangra"], skin:skins, shoes:["jutti"], trait:["happy"], color:["#d9730d", "#1746d1"]}], ["punjaban", "पंजाबन", {...FEM, hair:["ponylow", "braids"], outfit:["patiala"], jewel:["jhumka"], skin:skins, shoes:["jutti"], color:["#a02a6d", "#227046"]}], ["rajasthani", "राजस्थानी", {...MALE, hat:["pagdi"], beard:["both", "mustache"], outfit:["rajasthani"], skin:skins, shoes:["jutti"], color:["#c2452d", "#d9a02e"]}], ["rajasthanan", "राजस्थानी औरत", {...FEM, hair:["parting"], outfit:["ghagra"], jewel:["full"], tilak:["bindi"], skin:skins, shoes:["payal"], color:["#c2301f", "#d9730d"]}],
      ["gujarati", "गुजराती", {...MALE, hat:["topi"], outfit:["kediyu"], skin:skins, shoes:["jutti"], color:["#1746d1", "#c2301f"]}], ["south", "दक्षिण भारतीय", {...MALE, hair:["sidepart"], beard:["mustache"], outfit:["mundu"], tilak:["tripund", "chandan"], skin:["#a8754a", "#d9a877"], shoes:["chappal"], color:["#8a6100"]}], ["southwoman", "दक्षिण भारतीय औरत", {...FEM, hair:["gajra"], outfit:["kanjivaram"], jewel:["full", "haar"], tilak:["bindi"], skin:["#a8754a", "#d9a877"], color:["#a02a6d", "#227046", "#7a3a9c"]}], ["bengalan", "बंगाली औरत", {...FEM, hair:["bun", "wavy"], outfit:["bengali"], tilak:["sindoor"], jewel:["chudi"], skin:skins, color:["#c2301f"]}], ["marathan", "मराठी औरत", {...FEM, hair:["gajra"], outfit:["marathi"], jewel:["nath"], tilak:["bindi"], skin:skins, color:["#227046", "#7a3a9c"]}],
      ["schoolkid", "स्कूल का बच्चा", {voice:[F], size:["kid"], hair:["sidepart", "fringe"], outfit:["schooldress"], held:["bag"], skin:skins, shoes:["yes"], color:["#2d4a86"], pitch:[1.2, 1.3]}], ["pregnant", "गर्भवती औरत", {...FEM, hair:["ponylow", "halfup"], outfit:["frock"], belly:["pregnant"], skin:skins, color:["#a02a6d", "#0f6b75"]}], ["newmother", "माँ और बच्चा", {...FEM, hair:["bun", "ponylow"], outfit:["saree", "salwarsuit"], held:["baby"], skin:skins, trait:["kind"]}], ["wheeler", "व्हीलचेयर वाला", {voice:[M, F], hair:["short", "sidepart"], outfit:["tshirt", "shirt"], aid:["wheelchair"], skin:skins, trait:["brave", "happy"]}]);
  }
  function randomOf(type){
    const spec = (TYPES.find(t => t[0] === type) || [])[2];
    if (typeof spec === "string"){ const all = spec.split("|").flatMap(p => { const [kind, g] = p.split(":"), l = g.split(","); return kind === "beast" ? Object.keys(Creatures.SPEC).filter(k => l.includes(Creatures.SPEC[k].g)).map(beastLook) : TALES.filter(x => l.includes(x.g)).map(x => ({...BASE, ...x.look})); }), o = {...all[Math.floor(Math.random() * all.length)]}; delete o.name; return o; } if (!spec) return {...random(), photo:""};
    const o = {...BASE, id:undefined, color:COLORS[Math.floor(Math.random() * COLORS.length)]};
    for (const k in spec) o[k] = spec[k][Math.floor(Math.random() * spec[k].length)];
    if (o.hair === "none" && !spec.hair) o.hair = "none"; delete o.id; return o;
  }
  const random = () => { const o = {}; for (const k in OPTIONS){ if (["skin", "ink", "vfx", "head", "held", "trait", "beast", "back", "aura", "arms", "legs", "belly", "aid", "tilak", "jewel", "cheeks", "pattern", "build", "stroke", "eyes", "brows", "hands", "bottom", "gait", "posture"].includes(k) && (Math.random() < .75 || ["beast", "back", "aura", "arms", "legs", "belly", "aid", "build", "stroke", "eyes", "brows", "hands", "bottom", "gait"].includes(k))){ o[k] = BASE[k]; continue; } const v = OPTIONS[k]; o[k] = v[Math.floor(Math.random() * v.length)][0]; } o.color = ["#1746d1","#b3401f","#227046","#a02a6d","#7a3a9c","#8a6100","#0f6b75"][Math.floor(Math.random() * 7)]; return o; };
  // सफ़ेद पर पढ़ने लायक गहरा रंग
  function textColor(hex){
    let c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
    const lum = a => a.map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
    while (lum(c) > .17) c = c.map(v => v * .92);
    return `rgb(${c.map(Math.round).join()})`;
  }

  /* ---- पोज़ ---- */
  // कोण रेडियन में: 0 = नीचे, धनात्मक = सामने की ओर। [ऊपरी हिस्सा, जोड़ का मोड़]
  const pose = (aL, aR, lL, lR, lean = 0, dy = 0, nod = 0, rot = 0, lift = 0) => [...aL, ...aR, ...lL, ...lR, lean, dy, nod, rot, lift];
  const mix = (a, b, w) => a.map((x, i) => x + (b[i] - x) * w);
  const S = Math.sin, C = Math.cos, ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  // स्वभाव के हिसाब से चुपचाप खड़े रहने का ढंग
  const LONG = new Set(["staff", "trident", "gada", "bow", "axe", "spear", "club", "torch", "scythe", "sword", "broom", "lotus", "wand", "mic", "flower", "umbrella", "balloon", "stick", "bat"]);
  function stand(t, k, trait, held){
    const P = manner(t, k, trait); if (LONG.has(held)){ P[2] = .62 + S(t * 1.7 + k) * .03; P[3] = .72; } return P; // हथियार चेहरे के आगे न आए
  }
  function manner(t, k, trait){
    const P = idle(t, k), R = TRAIT[trait]; if (!R) return P;
    if (R.stand){ const [a, b, lean, nod] = R.stand, j = (R.shake || 0) * S(t * 34) * .03; P[0] = a[0]; P[1] = a[1]; P[2] = b[0] + S(t * 1.7 + k) * .03; P[3] = b[1]; P[8] = lean + j; P[10] += nod; }
    if (R.sway){ P[8] += S(t * 3 + k) * R.sway; P[9] = Math.abs(S(t * 3 + k)) * 4; } return P;
  }
  // साँस लेना, वज़न एक पैर से दूसरे पर डालना, और बीच बीच में सिर हिलाना
  const idle = (t, k) => { const b = S(t * 1.9 + k), w = S(t * .55 + k * 2.1); return pose([-.28 + b * .035 - w * .03, .15 + b * .03], [.28 + b * .035 - w * .03, .15 + b * .03], [-.16 - w * .03, -Math.max(0, w) * .05], [.16 - w * .03, -Math.max(0, -w) * .05], w * .028, (1 + b) * 1.1, S(t * .8 + k) * .035 - w * .03); };
  const seat = t => pose([.35, .75], [.5, .75], [1.45, -1.45], [1.55, -1.5], 0, 0, S(t * 1.3) * .02);
  // e = आवाज़ का ज़ोर (0 से 1): ज़ोर से बोलने पर हाथ और सिर ज़्यादा हिलते हैं
  const talk = (t, e) => pose([-.3, .2], [.45 + e * .4 + S(t * 3.1) * .22, .95 + e * .45 + S(t * 4.3) * .3], [-.16, 0], [.16, 0], .02, 0, (e - .5) * .1 + S(t * 4) * .03);
  const walk = ph => { const s = S(ph), c = Math.cos(ph); return pose([-s * .55, .35], [s * .55, .35], [s * .5, -.1 - Math.max(0, c) * .75], [-s * .5, -.1 - Math.max(0, -c) * .75], .06); };
  function action(a, t){
    switch (a){
      case "wave":   return pose([-.28, .15], [2.5, .35 + S(t * 11) * .45], [-.16, 0], [.16, 0]);
      case "namaste":return pose([.55, 1.75], [.5, 1.8], [-.1, 0], [.1, 0], .14 * ease(t * 2), 0, .12);
      case "point":  return pose([-.28, .15], [1.5, .06 + S(t * 6) * .05], [-.2, 0], [.24, 0], .06);
      case "think":  return pose([.55, 1.1], [.45, 2.25], [-.12, 0], [.12, 0], 0, 0, .12 + S(t * 2) * .04);
      case "transform": { const k = Math.min(1, t * 2); return pose([-2.3 * k, -.3 + S(t * 22) * .08], [2.3 * k, .3 + S(t * 22) * .08], [-.3, 0], [.3, 0], 0, 0, -.25 * k, 0, S(Math.min(1, t / 1.8) * Math.PI) * 34); }
      case "hurt":   { const k = ease(t * 6) * (1 - ease((t - 1.1) / .6)); return pose([-.3 - k * 1.1, .15 + k * .5], [.3 + k * 1.3, .15 + k * .5], [-.16 - k * .3, 0], [.16 + k * .25, -k * .3], -.42 * k, 0, -.35 * k); }
      case "clap":   { const c = Math.abs(S(t * 9)) * .4; return pose([1.05 + c, .75], [1.05 - c, .75], [-.16, 0], [.16, 0]); }
      case "dance":  return pose([-1.9 + S(t * 7) * .6, -.7], [1.9 + S(t * 7) * .6, .7], [-.28 + S(t * 7) * .2, -.2], [.28 + S(t * 7) * .2, -.2], S(t * 7) * .14, Math.abs(S(t * 7)) * 12);
      case "laugh":  return pose([.5, 1.35], [.6, 1.35], [-.18, 0], [.18, 0], -.1 + S(t * 16) * .03, Math.abs(S(t * 13)) * 3, -.16);
      case "cry":    return pose([.55, 2.3], [.6, 2.3], [-.1, 0], [.1, 0], .16, 0, .25 + S(t * 9) * .03);
      case "angry":  return pose([-.75, 1.45], [.8, -1.45], [-.24, 0], [.24, 0], .08 + S(t * 20) * .012);
      case "run":    { const p = walk(t * 15); p[8] = .24; p[1] = p[3] = 1.3; return p; }
      case "sneak":  return pose([.8, 1.2], [.9, 1.3], [-.1, -.7], [.5, -.9], .4 + S(t * 4) * .04, 0, .1);
      case "hug":    return pose([1.25, .35], [1.4, .3], [-.14, 0], [.14, 0], .1);
      case "shake":  return pose([-.28, .15], [1.15 + S(t * 12) * .14, .25], [-.16, 0], [.16, 0], .05);
      case "yes":    return pose([-.28, .15], [.28, .15], [-.16, 0], [.16, 0], 0, 0, .1 + S(t * 8) * .2);
      case "no":     return pose([-.28, .15], [.9, 1.4 + S(t * 9) * .3], [-.16, 0], [.16, 0]);
      case "fly":    return pose([2.7, .1], [2.95, 0], [-.05, -.1], [.12, -.1], 0, 0, -.5, 1.05, 170 + S(t * 3) * 14);
      case "fall":   return pose([-.3, 0], [2.6, .3], [-.12, 0], [.5, -.4], 0, 0, 0, -ease(t * 2.6) * 1.52, 7);
      case "sleep":  return pose([.3, .3], [.4, .5], [-.05, 0], [.12, -.2], 0, 0, 0, -1.52, 9 + S(t * 2) * 1.5);
      case "kick":   { const k = Math.max(0, S(t * 5.5)); return pose([-.9, -.3], [.9, .3], [-.14, 0], [.2 + k * 1.35, -.9 + k * .9], -.2 * k); }
      case "punch":  { const k = Math.max(0, S(t * 9)); return pose([.9, 1.6], [.7 + k * .85, 1.5 - k * 1.5], [-.35, 0], [.35, -.15], .12 * k); }
      case "sing":   return pose([-1.1 + S(t * 3) * .5, -.6], [.75, 1.95], [-.18, 0], [.18, 0], S(t * 3) * .07, 0, -.08);
      case "phone":  return pose([-.28, .15], [.55, 2.35], [-.16, 0], [.16, 0], 0, 0, .05);
      case "read":   return pose([.65, 1.05], [.75, 1.0], [-.14, 0], [.14, 0], 0, 0, .22);
      case "eat":    return pose([.5, 1.1], [.7, 1.5 + Math.max(0, S(t * 5)) * .6], [-.14, 0], [.14, 0], 0, 0, .08);
      case "drink":  return pose([-.28, .15], [.95, 1.75], [-.14, 0], [.14, 0], -.05, 0, -.2);
      case "salute": return pose([-.1, 0], [1.9, 1.5], [-.06, 0], [.06, 0], -.02);
      case "bow":    return pose([.5, .2], [.6, .2], [-.1, 0], [.1, 0], .95 * ease(t * 1.8) * ease((2.1 - t) * 2), 0, .2);
      case "shrug":  return pose([-.55, -1.35], [.55, 1.35], [-.16, 0], [.16, 0], 0, Math.abs(S(t * 3)) * 4, .08);
      case "surprise":return pose([-2.1, -.5], [2.1, .5], [-.25, 0], [.25, 0], -.12, t < .4 ? S(t / .4 * Math.PI) * 26 : 0, -.1);
      case "scared": return pose([.7, 2.1], [.8, 2.1], [-.08, -.25], [.2, -.3], .1 + S(t * 38) * .02, 0, .1);
      case "shy":    return pose([.1, .3], [.5, 2.3], [-.04, 0], [.14, -.1], .08 + S(t * 2.4) * .06, 0, .25);
      case "spin":   return pose([-1.5, 0], [1.5, 0], [-.12, 0], [.12, 0]);
      case "yoga":   return pose([-2.85, .1], [2.85, -.1], [.02, 0], [1.0, -2.1], 0, 0, 0);
      case "squat":  { const k = .5 - .5 * Math.cos(t * 5); return pose([1.5, 0], [1.55, 0], [1.1 * k - .1, -1.75 * k], [1.2 * k + .1, -1.8 * k], .3 * k); }
      case "selfie": return pose([-.7, -1.2], [2.0, .05], [-.16, 0], [.16, 0], -.06, 0, -.12);
      case "bat":    { const k = ease((S(t * 4 - 1.4) + 1) / 2); return pose([-.5 + k * 1.9, .3], [-.3 + k * 1.9, .3], [-.35, 0], [.35, -.1], .15); }
      case "drum":   return pose([.75, .5 + S(t * 14) * .35], [.95, .5 - S(t * 14) * .35], [-.16, 0], [.16, 0], S(t * 7) * .04, Math.abs(S(t * 7)) * 5);
      case "victory":return pose([-2.6, .1], [2.6, -.1], [-.2, 0], [.2, 0], 0, Math.abs(S(t * 6)) * 24, -.12);
      case "search": return pose([-.28, .15], [1.9, 1.5], [-.16, 0], [.16, 0], .08 + S(t * 2) * .08);
      case "magic":  return pose([-.7, -.4], [1.5 + S(t * 6) * .4, .2 + C(t * 6) * .3], [-.2, 0], [.2, 0], -.04, 0, -.06);
      case "bless":  return pose([-.28, .15], [1.75, .75 + S(t * 2) * .04], [-.12, 0], [.12, 0], 0, 0, .06);
      case "arrow":  { const p = t % 1.3, k = p < .8 ? Math.min(1, p / .6) : 0; return pose([1.35 - k * .1, 1.5 + k * .9], [1.57, .02], [-.35, 0], [.35, -.08], -.05); }
      case "swordfight":{ const k = S(t * 8); return pose([-.9, -.4], [1.5 + k * .95, .25 - k * .2], [-.45 + k * .1, 0], [.5 + k * .1, -.35], .14 + k * .12); }
      case "roar": case "firebreath": return pose([-1.5, .9], [1.5, -.9], [-.3, 0], [.3, 0], .05 + S(t * 24) * .015, 0, -.24);
      case "attack": { const k = Math.max(0, S(t * 6)); return pose([.8 + k * .9, .7 - k * .5], [1.1 + k * .9, .6 - k * .4], [-.4, 0], [.5, -.4], .15 + k * .25, k * 14); }
      case "wag":    return pose([-.5, .3], [.5, .3], [-.16, 0], [.16, 0], S(t * 12) * .06, Math.abs(S(t * 12)) * 3, 0);
      case "vanish": return pose([-1.9, -.3], [1.9, .3], [-.12, 0], [.12, 0], 0, 4, -.1);
      case "write":  return pose([.6, 1.15], [.62 + S(t * 9) * .05, 1.2 + S(t * 13) * .08], [-.14, 0], [.14, 0], .05, 0, .24);
      case "cook":   return pose([.9, .5], [.95 + S(t * 6) * .16, .55 + C(t * 6) * .16], [-.16, 0], [.16, 0], .08, 0, .16);
      case "sweep":  return pose([.75 + S(t * 5) * .3, .5], [.95 + S(t * 5) * .3, .35], [-.3, 0], [.35, -.2], .42, 0, .2);
      case "drive":  return pose([1.15, .4], [1.25 + S(t * 4) * .06, .35], [1.4, -1.2], [1.45, -1.25], 0, Math.abs(S(t * 13)) * 2);
      case "cycle":  { const p = t * 9; return pose([1.05, .35], [1.15, .3], [.75 + S(p) * .38, -1.05 - C(p) * .3], [.75 - S(p) * .38, -1.05 + C(p) * .3], .26, 26, -.1); }
      case "type":   return pose([.75, .8 + Math.abs(S(t * 11)) * .1], [.8, .8 + Math.abs(C(t * 12)) * .1], [-.14, 0], [.14, 0], .06, 0, .14);
      case "photo":  return pose([.95, 1.45], [1.0, 1.4], [-.16, 0], [.2, 0], .04);
      case "guitar": return pose([.95, .75], [.35 + S(t * 12) * .14, 1.2], [-.2, 0], [.2, 0], S(t * 4) * .05, Math.abs(S(t * 4)) * 4, S(t * 4) * .08);
      case "flute":  return pose([.95, 1.75], [1.15, 1.45], [-.14, 0], [.14, 0], S(t * 2.4) * .06, 0, .05);
      case "swim":   { const p = t * 5; return pose([p % 6.283, .1], [(p + Math.PI) % 6.283, .1], [-.12 + S(t * 13) * .22, -.1], [.08 - S(t * 13) * .22, -.1], 0, 0, -.45, 1.36, 4 + S(t * 3) * 4); }
      case "climb":  { const s = S(t * 5); return pose([2.35 + s * .35, .35], [2.35 - s * .35, .35], [.65 + s * .5, -1.1 - s * .4], [.65 - s * .5, -1.1 + s * .4], .1, 0, -.2, 0, 28 + ease(t / 2) * 60); }
      case "crawl":  { const s = S(t * 6) * .3; return pose([.35 + s, .05], [.35 - s, .05], [.1 + s, -1.5], [.1 - s, -1.5], 1.25, 0, -.75); }
      case "kneel":  return pose([.75, 1.35], [.8, 1.35], [.05, -1.5], [1.45, -1.45], .06, 0, .1);
      case "limp":   { const p = walk(t * 6); p[8] = .22; p[4] = .1; p[5] = -.1; p[9] = Math.max(0, S(t * 6)) * 8; return p; }
      case "comfort":return pose([-.28, .15], [1.5 + S(t * 5) * .06, .1], [-.16, 0], [.18, 0], .1, 0, .06);
      case "thumbs": return pose([-.28, .15], [1.25, .75 + Math.abs(S(t * 4)) * .1], [-.16, 0], [.16, 0], 0, 0, S(t * 5) * .06);
      case "facepalm":return pose([-.3, .2], [.62, 2.35], [-.14, 0], [.14, 0], .1, 0, .26 + S(t * 6) * .04);
      case "ache":   return pose([.4, 1.5], [.45, 1.5], [-.1, -.25], [.2, -.35], .42 + S(t * 5) * .05, 0, .2);
      case "cough":  { const k = Math.max(0, S(t * 9)); return pose([-.2, .3], [.75, 2.1], [-.14, 0], [.14, 0], .12 + k * .16, 0, .1 + k * .15); }
      case "sneeze": { const p = t % 1.3, k = p < .8 ? -ease(p / .8) * .25 : .55 * ease((1.3 - p) * 2); return pose([-.3, .4], [.75, 2.1], [-.16, 0], [.16, 0], k, 0, k * .7); }
      case "dizzy":  return pose([-.6 + S(t * 3) * .3, -.4], [.6 + S(t * 3) * .3, .4], [-.25, 0], [.25, 0], S(t * 3) * .2, 0, S(t * 3 + 1) * .25);
      case "tired":  return pose([.35, .2], [.4, .2], [-.1, -.2], [.25, -.3], .55 + S(t * 6) * .05, 0, .15);
      case "shiver": return pose([.5, 1.75], [.55, 1.75], [-.05, -.12], [.08, -.15], .1 + S(t * 46) * .025, 0, .1 + S(t * 40) * .03);
      case "stretch":{ const k = ease(t * 1.4); return pose([-.3 - 2.5 * k, .15], [.3 + 2.5 * k, -.15], [-.16, 0], [.16, 0], -.12 * k, 6 * k, -.25 * k); }
      case "knock":  return pose([-.28, .15], [1.25, .55 + Math.max(0, S(t * 14)) * .35], [-.16, 0], [.16, 0], .05);
      case "shout":  return pose([.95, 1.7], [1.05, 1.7], [-.25, 0], [.25, 0], -.06 + S(t * 16) * .012, 0, -.18);
      case "whisper":return pose([-.2, .2], [1.0, 1.75], [-.14, 0], [.2, 0], .3, 0, .06);
      case "beckon": return pose([-.28, .15], [1.45, .5 + S(t * 8) * .45], [-.16, 0], [.16, 0]);
      case "stop":   return pose([-.35, .15], [1.55, .02], [-.2, 0], [.22, 0], -.05);
      case "pray":   return pose([.6, 1.9], [.58, 1.92], [-.06, 0], [.06, 0], .05, 0, .22 + S(t * 1.6) * .03);
      case "proud":  return pose([-.8, 1.5], [.8, -1.5], [-.26, 0], [.26, 0], -.14, 0, -.16);
      case "akimbo": return pose([-.8, 1.5], [.8, -1.5], [-.2, 0], [.2, 0], S(t * 2) * .03);
      case "fold":   return pose([.55, 1.55], [.5, 1.7], [-.14, 0], [.14, 0], -.03);
      case "tease":  return pose([-1.4, -1.75], [1.4, 1.75], [-.2, 0], [.2, 0], S(t * 7) * .12, 0, .06);
      case "hide":   return pose([.75, 2.0], [.8, 2.0], [1.0, -1.9], [1.1, -2.0], .5, 0, .25);
      case "dig":    { const k = ease((S(t * 4.5) + 1) / 2); return pose([.6 + k * .7, .3], [.45 + k * .8, .55], [-.35, 0], [.4, -.3], .5 - k * .35, 0, .1); }
      case "push":   return pose([1.5, .05], [1.55, .08], [-.75 + S(t * 6) * .1, 0], [.35 + S(t * 6) * .1, -.35], .42);
      case "pull":   return pose([1.3 + S(t * 4) * .12, .15], [1.4 + S(t * 4) * .12, .1], [.35, -.25], [.6, -.3], -.4 + S(t * 4) * .05);
      case "throw":  { const p = t % 1.2, k = p < .55 ? -ease(p / .55) : -1 + 2 * ease((p - .55) / .2); return pose([.6 * -k, .2], [1.4 + 1.2 * -k, .3 - k * .2], [-.3, 0], [.35, -.1], .16 * k); }
      case "catch":  { const k = ease((S(t * 5) + 1) / 2); return pose([1.6 + k * .5, .3 + k * .4], [1.7 + k * .5, .3 + k * .4], [-.25, 0], [.3, -.15], .05, k * 10, -.1); }
      case "lift":   { const k = ease(t * 1.3); return pose([.6 + 2.2 * k, .1], [.7 + 2.2 * k, -.1], [-.2 + (1 - k) * .9, -(1 - k) * 1.6], [.2 + (1 - k) * .9, -(1 - k) * 1.6], .4 * (1 - k)); }
      case "give":   return pose([-.28, .15], [1.25 + S(t * 3) * .05, .25], [-.16, 0], [.18, 0], .1, 0, .06);
      case "smile":  return pose([-.35, .2], [.4, .3], [-.16, 0], [.16, 0], S(t * 2.4) * .03, 0, S(t * 2.4) * .06);
      case "lookup": return pose([-.28, .15], [1.75, 1.45], [-.16, 0], [.16, 0], -.12, 0, -.35);
      case "lookdown":return pose([-.1, .1], [.12, .1], [-.1, 0], [.1, 0], .1, 0, .42);
      case "jump":   {
        const p = t % 1, up = p > .22 && p < .8 ? S((p - .22) / .58 * Math.PI) : 0, sq = up ? 0 : .55;
        return pose([-1 - up * 1.3, 0], [1 + up * 1.3, 0], [-.1 + sq, -sq * 1.7], [.2 + sq, -sq * 1.7], sq * .2, up * 105);
      }
    }
    return null;
  }

  /* ---- बनाना ---- */
  const SIZE = {tiny:.48, kid:.7, normal:1, tall:1.12, giant:1.5}, WEIGHT = {thin:4.5, normal:6.5, heavy:9.5};
  const HATTOP = {none:0, cap:8, topi:10, pagdi:16, hat:22, police:18, crown:22, helmet:8, party:32, chef:28, grad:16, phones:6, horns:16, ribbon:12, santa:24, nurse:14, wizard:58, gnome:44, pirate:20, viking:30, knight:34, mukut:40, feather:46, jata:34, jester:26, ninja:6, space:18, flowers:10};
  const HEADTOP = {robot:20, cat:14, dog:2, rabbit:40, bull:26, elephant:6, lionhead:14, bird:10, pumpkin:10, heads:4};

  // हाथ में पकड़ी चीज़ें; (x, y) = हथेली
  function prop(c, kind, x, y, col, t){
    if (Wardrobe.hold(c, kind, x, y, t || 0)) return;
    const P = (...a) => { c.beginPath(); for (let i = 0; i < a.length; i += 2) i ? c.lineTo(a[i], a[i + 1]) : c.moveTo(a[i], a[i + 1]); };
    c.save(); c.translate(x, y); c.lineWidth = 3; c.fillStyle = "#fff";
    const box = (a, b, w, h, f) => { c.fillStyle = f; c.fillRect(a, b, w, h); c.strokeRect(a, b, w, h); };
    switch (kind){
      case "phone": box(-6, -13, 12, 22, "#2d3947"); break;
      case "book": P(-16, -10, 0, -5, 16, -10, 16, 10, 0, 15, -16, 10); c.closePath(); c.fillStyle = "#fff"; c.fill(); c.stroke(); P(0, -5, 0, 15); c.stroke(); break;
      case "umbrella": P(0, 6, 0, -112); c.stroke(); c.fillStyle = col; c.beginPath(); c.arc(0, -108, 66, Math.PI, 0); c.quadraticCurveTo(48, -118, 33, -108); c.quadraticCurveTo(16, -118, 0, -108); c.quadraticCurveTo(-16, -118, -33, -108); c.quadraticCurveTo(-48, -118, -66, -108); c.fill(); c.stroke(); break;
      case "flower": c.strokeStyle = "#227046"; P(0, 10, 2, -26); c.stroke(); c.fillStyle = "#d6336c"; for (let i = 0; i < 5; i++){ c.beginPath(); c.arc(2 + S(i * 1.257) * 8, -32 + Math.cos(i * 1.257) * 8, 6, 0, 7); c.fill(); } c.fillStyle = "#f2c230"; c.beginPath(); c.arc(2, -32, 5, 0, 7); c.fill(); break;
      case "balloon": { const s = S(t * 1.8) * 8; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(s * -.5, -50, s, -92); c.stroke(); c.lineWidth = 3; c.fillStyle = "#d6336c"; c.beginPath(); c.ellipse(s, -120, 23, 28, 0, 0, 7); c.fill(); c.stroke(); break; }
      case "bat": c.rotate(-.5); box(-3, -14, 6, 24, "#6b4226"); box(-7, -72, 14, 58, "#e0b66f"); break;
      case "stick": c.strokeStyle = "#6b4226"; c.lineWidth = 6; P(2, -64, 0, 62); c.stroke(); break;
      case "mic": box(-3, -6, 6, 20, "#2d3947"); c.fillStyle = "#8b96a0"; c.beginPath(); c.arc(0, -11, 8, 0, 7); c.fill(); c.stroke(); break;
      case "cup": box(-8, -12, 17, 17, "#fff"); c.beginPath(); c.arc(12, -4, 5, -1.4, 1.4); c.stroke(); c.lineWidth = 2; c.strokeStyle = "#8b96a0"; c.beginPath(); c.moveTo(0, -17); c.quadraticCurveTo(5, -24, S(t * 3) * 3, -31); c.stroke(); break;
      case "bag": c.beginPath(); c.arc(0, 8, 9, Math.PI, 0); c.stroke(); box(-17, 8, 34, 30, col); break;
      case "sword": c.rotate(.25); box(-3, -78, 6, 68, "#d7dee4"); box(-13, -12, 26, 5, "#f2c230"); box(-3, -7, 6, 15, "#6b4226"); break;
      case "pen": c.save(); c.translate(-14, 4); c.rotate(-.12); box(-14, -16, 30, 34, "#fff"); c.lineWidth = 1.8; for (const q of [-8, -1, 6]){ P(-9, q, 11, q); c.stroke(); } c.restore(); c.strokeStyle = "#1746d1"; c.lineWidth = 4; P(0, 0, 9, -15); c.stroke(); break;
      case "ladle": c.lineWidth = 4; P(-4, -16, 12, 30); c.stroke(); break;
      case "broom": c.strokeStyle = "#6b4226"; c.lineWidth = 5; P(-14, -44, 16, 34); c.stroke(); c.strokeStyle = "#c99a1e"; c.lineWidth = 3; for (let i = -3; i < 4; i++){ P(16, 32, 24 + i * 6, 62); c.stroke(); } break;
      case "camera": box(-15, -12, 32, 23, "#2d3947"); box(-5, -18, 12, 6, "#2d3947"); c.fillStyle = "#b9cbe6"; c.beginPath(); c.arc(4, 0, 7, 0, 7); c.fill(); c.stroke(); if (t % 1.4 < .12){ c.fillStyle = "rgba(255,240,150,.9)"; c.beginPath(); c.arc(20, -14, 20, 0, 7); c.fill(); } break;
      case "flute": c.strokeStyle = "#c98a3a"; c.lineWidth = 7; P(-34, -4, 34, 4); c.stroke(); break;
      case "shovel": c.strokeStyle = "#6b4226"; c.lineWidth = 5; P(-18, -36, 22, 36); c.stroke(); c.lineWidth = 3; c.strokeStyle = "#15181f"; c.fillStyle = "#8b96a0"; P(14, 34, 32, 26, 38, 52, 28, 58); c.closePath(); c.fill(); c.stroke(); break;
      case "ball": c.fillStyle = "#c2301f"; c.beginPath(); c.arc(3, 0, 10, 0, 7); c.fill(); c.stroke(); break;
      case "gift": box(-15, -24, 32, 26, "#d6336c"); c.strokeStyle = "#f2c230"; c.lineWidth = 4; P(1, -24, 1, 2); c.stroke(); P(-8, -33, 1, -24, 10, -33); c.stroke(); break;
      case "box": box(-46, -34, 58, 40, "#d9a877"); c.lineWidth = 2; P(-17, -34, -17, 6); c.stroke(); break;
      case "wand": c.lineWidth = 4; P(-2, 8, 14, -34); c.stroke(); c.fillStyle = "#f2c230"; c.beginPath(); for (let i = 0; i < 10; i++){ const a = i * Math.PI / 5 + t, q = i % 2 ? 5 : 12; c.lineTo(17 + S(a) * q, -42 + C(a) * q); } c.closePath(); c.fill(); c.lineWidth = 2.5; c.stroke(); break;
      case "staff": c.strokeStyle = "#6b4226"; c.lineWidth = 6; P(4, -104, 0, 64); c.stroke(); c.strokeStyle = "#15181f"; c.lineWidth = 3; c.fillStyle = "#7db8ea"; c.beginPath(); c.arc(4, -114, 12 + S(t * 4), 0, 7); c.fill(); c.stroke(); break;
      case "trident": c.strokeStyle = "#c79a1e"; c.lineWidth = 6; P(2, -96, 0, 64); c.stroke(); c.lineWidth = 5; c.beginPath(); c.moveTo(-15, -126); c.quadraticCurveTo(-16, -96, 2, -96); c.quadraticCurveTo(20, -96, 19, -126); c.moveTo(2, -96); c.lineTo(2, -134); c.stroke(); break;
      case "gada": c.strokeStyle = "#c79a1e"; c.lineWidth = 7; P(0, 20, 8, -44); c.stroke(); c.strokeStyle = "#15181f"; c.lineWidth = 3; c.fillStyle = "#f2c230"; c.beginPath(); c.arc(11, -64, 22, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.arc(14, -89, 6, 0, 7); c.fill(); c.stroke(); break;
      case "bow": { const pull = t % 1.3 < .8 ? Math.min(1, t % 1.3 / .6) * 26 : 0; c.strokeStyle = "#8a5a2b"; c.lineWidth = 6; c.beginPath(); c.moveTo(-6, -58); c.quadraticCurveTo(34, 0, -6, 58); c.stroke(); c.strokeStyle = "#15181f"; c.lineWidth = 2; P(-6, -58, -6 - pull, 0, -6, 58); c.stroke(); if (t % 1.3 < .8){ c.lineWidth = 3; P(-6 - pull, 0, 44 - pull, 0); c.stroke(); } else { const d = (t % 1.3 - .8) * 900; c.lineWidth = 3; P(20 + d, 0, 66 + d, 0); c.stroke(); } break; }
      case "axe": c.strokeStyle = "#6b4226"; c.lineWidth = 6; P(0, 24, 8, -56); c.stroke(); c.strokeStyle = "#15181f"; c.lineWidth = 3; c.fillStyle = "#c5ccd6"; c.beginPath(); c.moveTo(5, -56); c.quadraticCurveTo(30, -78, 38, -46); c.quadraticCurveTo(26, -34, 4, -34); c.closePath(); c.fill(); c.stroke(); break;
      case "spear": c.strokeStyle = "#6b4226"; c.lineWidth = 5; P(4, -100, 0, 64); c.stroke(); c.strokeStyle = "#15181f"; c.lineWidth = 3; c.fillStyle = "#c5ccd6"; P(-6, -100, 5, -130, 14, -100); c.closePath(); c.fill(); c.stroke(); break;
      case "club": c.fillStyle = "#8a5a2b"; c.beginPath(); c.moveTo(-4, 14); c.lineTo(-4, -30); c.quadraticCurveTo(-20, -80, 6, -84); c.quadraticCurveTo(30, -78, 8, -28); c.lineTo(5, 14); c.closePath(); c.fill(); c.stroke(); break;
      case "lotus": c.strokeStyle = "#227046"; P(0, 10, 0, -18); c.stroke(); c.strokeStyle = "#a02a6d"; c.lineWidth = 2.5; c.fillStyle = "#f3a6c8"; for (const a of [-.9, .9, -.45, .45, 0]){ c.save(); c.translate(0, -18); c.rotate(a); c.beginPath(); c.ellipse(0, -13, 6, 14, 0, 0, 7); c.fill(); c.stroke(); c.restore(); } break;
      case "torch": c.strokeStyle = "#6b4226"; c.lineWidth = 7; P(0, 20, 3, -28); c.stroke(); for (let i = 0; i < 3; i++){ c.fillStyle = ["#d8402f", "#f08a24", "#f2c230"][i]; c.beginPath(); c.ellipse(4 + S(t * 9 + i) * 3, -42 - i * 2, 12 - i * 3.5, 20 - i * 5, 0, 0, 7); c.fill(); } break;
      case "lamp": c.fillStyle = "#f2c230"; c.beginPath(); c.ellipse(0, 0, 22, 10, 0, 0, 7); c.fill(); c.stroke(); P(20, -3, 36, -14); c.stroke(); c.beginPath(); c.arc(-24, -2, 8, 0, 7); c.stroke(); break;
      case "scythe": c.strokeStyle = "#6b4226"; c.lineWidth = 5; P(4, -110, 0, 64); c.stroke(); c.strokeStyle = "#15181f"; c.lineWidth = 3; c.fillStyle = "#c5ccd6"; c.beginPath(); c.moveTo(4, -110); c.quadraticCurveTo(46, -126, 66, -74); c.quadraticCurveTo(38, -104, 5, -96); c.closePath(); c.fill(); c.stroke(); break;
      case "treasure": box(-22, -12, 46, 26, "#8a5a2b"); c.fillStyle = "#f2c230"; for (let i = 0; i < 6; i++){ c.beginPath(); c.arc(-16 + i * 7, -14 - (i % 3) * 4, 5, 0, 7); c.fill(); c.lineWidth = 1.6; c.stroke(); } break;
      case "food": c.fillStyle = "#e0b66f"; c.beginPath(); c.arc(4, -6, 10, 0, 7); c.fill(); c.stroke(); break;
    }
    c.restore();
  }
  // बड़ी चीज़ें जो किरदार के साथ आती हैं; (0, 0) = पैरों की जगह, +x = सामने
  function ride(c, kind, col, t, ink){
    const P = (...a) => { c.beginPath(); for (let i = 0; i < a.length; i += 2) i ? c.lineTo(a[i], a[i + 1]) : c.moveTo(a[i], a[i + 1]); c.stroke(); }, box = (a, b, w, h, f) => { c.fillStyle = f; c.beginPath(); c.roundRect(a, b, w, h, 5); c.fill(); c.stroke(); };
    c.lineWidth = 4; c.strokeStyle = ink;
    const wheel = (x, r) => { c.fillStyle = "#fff"; c.beginPath(); c.arc(x, -r, r, 0, 7); c.fill(); c.stroke(); c.lineWidth = 1.8; for (let i = 0; i < 4; i++){ const a = t * 9 + i * Math.PI / 4; P(x - C(a) * r, -r - S(a) * r, x + C(a) * r, -r + S(a) * r); } c.lineWidth = 4; };
    if (kind === "cycle"){ wheel(-52, 32); wheel(76, 32); c.strokeStyle = col; c.lineWidth = 5; P(-52, -32, -8, -92, 56, -92, 14, -34, -52, -32); P(14, -34, -8, -92); P(76, -32, 54, -104, 70, -112); c.strokeStyle = ink; P(-20, -100, 6, -100); }
    if (kind === "car"){ box(-92, -76, 214, 58, col); c.fillStyle = "#cfe3f5"; P(46, -76, 28, -132, 22, -132); box(-78, -64, 34, 18, "#fff"); c.fillStyle = "#f2c230"; c.beginPath(); c.arc(114, -54, 7, 0, 7); c.fill(); c.stroke(); wheel(-52, 20); wheel(82, 20); }
    if (kind === "door"){ c.fillStyle = "#b98a5a"; c.fillRect(74, -212, 74, 212); c.strokeRect(74, -212, 74, 212); c.lineWidth = 2.5; c.strokeRect(86, -198, 50, 80); c.strokeRect(86, -98, 50, 80); c.fillStyle = "#f2c230"; c.beginPath(); c.arc(84, -108, 5, 0, 7); c.fill(); }
    if (kind === "stove"){ box(48, -78, 92, 78, "#fff"); c.lineWidth = 2.5; c.strokeRect(60, -56, 68, 42); c.lineWidth = 4; box(66, -108, 58, 28, "#8b96a0"); c.lineWidth = 2.5; c.strokeStyle = "#a4abb3"; for (const d of [80, 96, 112]){ c.beginPath(); c.moveTo(d, -114); c.quadraticCurveTo(d + 8, -128, d + S(t * 3 + d) * 6, -146); c.stroke(); } }
    if (kind === "desk"){ box(34, -88, 104, 9, "#d9a877"); P(44, -80, 44, 0); P(128, -80, 128, 0); c.fillStyle = "#2d3947"; c.beginPath(); c.moveTo(66, -91); c.lineTo(108, -91); c.lineTo(120, -128); c.lineTo(82, -128); c.closePath(); c.fill(); c.stroke(); }
    if (kind === "ladder"){ c.strokeStyle = "#6b4226"; c.lineWidth = 6; P(34, 90, 34, -330); P(74, 90, 74, -330); c.lineWidth = 4; for (let y = 70; y > -330; y -= 34) P(34, y, 74, y); }
    if (kind === "crate"){ box(92, -112, 104, 112, "#d9a877"); c.lineWidth = 3; P(92, -112, 196, 0); P(196, -112, 92, 0); }
    if (kind === "rope"){ c.strokeStyle = "#a8763e"; c.lineWidth = 6; P(44, -146, 196, -92); c.strokeStyle = ink; c.lineWidth = 4; box(190, -92, 78, 92, "#d9a877"); }
    if (kind === "water"){ c.fillStyle = "rgba(94,160,220,.55)"; c.strokeStyle = "#2f7fd0"; c.lineWidth = 3.5; c.beginPath(); c.moveTo(-190, 14); for (let x = -190; x <= 190; x += 10) c.lineTo(x, -46 + S(x * .05 + t * 3) * 6); c.lineTo(190, 14); c.closePath(); c.fill(); c.beginPath(); for (let x = -190; x <= 190; x += 10) x > -190 ? c.lineTo(x, -46 + S(x * .05 + t * 3) * 6) : c.moveTo(x, -46 + S(x * .05 + t * 3) * 6); c.stroke(); }
    if (kind === "bush"){ c.fillStyle = "#cfe6c4"; c.strokeStyle = "#227046"; c.beginPath(); for (const [x, y, q] of [[-10, -34, 40], [40, -46, 46], [92, -32, 38]]){ c.moveTo(x + q, y); c.arc(x, y, q, 0, 7); } c.fill(); c.stroke(); c.fillStyle = "#cfe6c4"; c.fillRect(-46, -30, 170, 32); }
  }
  function draw(c, {x, ground, z, dir = 1, pose:v, face, look, name, font}){
    if (look.beast !== "none") return Creatures.draw(c, {x, ground, z, dir, face, look, name, font});
    const INK = look.ink; v = Wardrobe.carry(v, look, face);
    const K = Wardrobe.kit(c, look, face, INK, WEIGHT[look.body]);
    const L = {torso:92, up:46, low:44, thigh:52, shin:54, neck:9, head:30}, lw = K.lw;
    const at = (p, len, ang) => [p[0] + S(ang) * len, p[1] + Math.cos(ang) * len];
    const leg = i => { const k = at([0, 0], L.thigh, v[i]); return [k, at(k, L.shin, v[i] + v[i + 1])]; };
    const l1 = leg(4), l2 = leg(6);
    const hip = [0, -Math.max(l1[1][1], l2[1][1]) - v[9]];
    const sh = at(hip, L.torso, Math.PI - v[8]);
    const hd = at(sh, L.neck + L.head, Math.PI - v[8] - v[10]);
    const root = at(hip, L.torso - 9, Math.PI - v[8]);
    const arm = i => { const e = at(root, L.up, v[i]); return [e, at(e, L.low, v[i] + v[i + 1])]; };
    const path = p => { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); };
    const line = K.line, cloth = K.cloth;
    const shape = (fill, ...p) => { path(p); c.closePath(); c.fillStyle = fill; c.fill(); c.stroke(); };
    const add = q => [q[0] + hip[0], q[1] + hip[1]];
    const torso = f => { c.save(); c.translate(hip[0], hip[1]); c.rotate(v[8]); if (K.cartoon) c.scale(1.22, 1); f(); c.restore(); };
    c.save();
    c.translate(x, ground); c.scale(z * SIZE[look.size], z * SIZE[look.size]);
    const rot = v[11] || 0, lift = v[12] || 0;
    c.fillStyle = "rgba(20,25,35,.10)";
    c.beginPath(); c.ellipse(0, 3, (Math.abs(rot) > .8 ? 90 : 44) - Math.min(22, (v[9] + lift) * .2), 6, 0, 0, 7); c.fill();
    const turn = face.turn ? (Math.cos(face.turn) < 0 ? -1 : 1) * Math.max(.12, Math.abs(Math.cos(face.turn))) : 1;
    c.translate(0, -lift); c.scale(dir * turn, 1); if (rot) { c.translate(0, 0); c.rotate(rot); }
    c.lineCap = c.lineJoin = "round"; c.strokeStyle = INK; c.lineWidth = lw;
    if ((face.sun || face.mirror) && !face.ride && Math.abs(rot) < .5) K.cast([[hip, sh], [root, ...arm(0)], [root, ...arm(2)], ...(look.legs === "normal" ? [[hip, add(l1[0]), add(l1[1])], [hip, add(l2[0]), add(l2[1])]] : [])], hd, face.sun && [face.sun[0] * dir, face.sun[1], face.sun[2]], face.mirror);
    if (look.aid !== "none" && !rot && !lift) K.aid(hip, root);
    if (face.stool > .5){ c.lineWidth = 4; const y = hip[1] + 5; line([-24, y], [22, y]); line([-18, y], [-22, 0]); line([16, y], [20, 0]); c.lineWidth = lw; }
    const T = face.t, glow = (col, r, k) => { const g = c.createRadialGradient(hip[0], hip[1] - 40, 10, hip[0], hip[1] - 40, r); g.addColorStop(0, col); g.addColorStop(1, "rgba(255,255,255,0)"); c.globalAlpha = k; c.fillStyle = g; c.fillRect(hip[0] - r, hip[1] - 40 - r, r * 2, r * 2); c.globalAlpha = 1; };
    if (look.aura === "glow") glow("rgba(255,214,90,.75)", 170 + S(T * 2) * 8, .9);
    if (look.aura === "dark") for (let i = 0; i < 12; i++){ const u = (T * .4 + i / 12) % 1; c.globalAlpha = (1 - u) * .4; c.fillStyle = "#3b3050"; c.beginPath(); c.arc(hip[0] + S(i * 2.4 + T) * 46, -u * 230, 18 + u * 20, 0, 7); c.fill(); c.globalAlpha = 1; }
    if (look.aura === "fire") for (let i = 0; i < 18; i++){ const u = (T * .8 + i / 18) % 1; c.globalAlpha = (1 - u) * .75; c.fillStyle = ["#d8402f", "#f08a24", "#f2c230"][i % 3]; c.beginPath(); c.ellipse(hip[0] + S(i * 1.9) * 44, hip[1] + 40 - u * 200, 12 * (1 - u) + 5, 22 * (1 - u) + 6, 0, 0, 7); c.fill(); c.globalAlpha = 1; }
    if (look.aura === "halo"){ c.save(); c.translate(hd[0], hd[1]); c.fillStyle = "rgba(255,214,90,.55)"; c.beginPath(); c.arc(0, -4, 56 + S(T * 2) * 2, 0, 7); c.fill(); c.strokeStyle = "#f2b81e"; c.lineWidth = 4; c.stroke(); for (let i = 0; i < 16; i++){ const a = i / 16 * 6.283 + T * .15; c.beginPath(); c.moveTo(C(a) * 60, S(a) * 60 - 4); c.lineTo(C(a) * 71, S(a) * 71 - 4); c.stroke(); } c.restore(); c.strokeStyle = INK; }
    if (["fairy", "angel", "batwing"].includes(look.back)) torso(() => { const fl = face.act === "fly" || rot || lift ? S(T * 13) * .5 : S(T * 2.6) * .14; for (const far of [1, 0]){ c.save(); c.translate(-3, -72); c.rotate((far ? .28 : -.1) + fl * (far ? .8 : 1)); c.lineWidth = 3.5;
      if (look.back === "fairy"){ c.fillStyle = far ? "rgba(214,190,245,.75)" : "rgba(188,228,250,.85)"; c.beginPath(); c.ellipse(-42, -28, 48, 22, .55, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.ellipse(-32, 20, 34, 15, -.5, 0, 7); c.fill(); c.stroke(); }
      else if (look.back === "angel"){ c.fillStyle = "#fff"; path([[0, 0], [-30, -46], [-92, -58], [-84, -28], [-74, -30], [-68, -2], [-56, -6], [-48, 18], [-34, 10], [-20, 28], [0, 18]]); c.closePath(); c.fill(); c.stroke(); }
      else { c.fillStyle = far ? "#3a3148" : "#4d3f61"; path([[0, 0], [-34, -62], [-100, -66], [-84, -34], [-96, -8], [-62, -16], [-50, 14], [-28, 2], [0, 16]]); c.closePath(); c.fill(); c.stroke(); } c.restore(); } });
    if (look.back === "shell") torso(() => { c.fillStyle = "#7a6a3a"; c.lineWidth = 4; c.beginPath(); c.ellipse(-12, -44, 26, 46, 0, 0, 7); c.fill(); c.stroke(); });
    if (look.back === "quiver") torso(() => { c.save(); c.translate(-14, -56); c.rotate(-.4); c.fillStyle = "#8a5a2b"; c.lineWidth = 3.5; c.fillRect(-9, -28, 18, 58); c.strokeRect(-9, -28, 18, 58); for (const q of [-5, 1, 6]){ line([q, -28], [q - 2, -46]); } c.restore(); });
    if (look.outfit === "cape") torso(() => { c.lineWidth = 3.5; shape(look.color, [-2, -90], [-30, -60], [-46 - S(face.t * 3) * 5, 34], [-8, 30]); c.lineWidth = lw; });
    const a1 = arm(0), a2 = arm(2);
    if (look.skin !== "#ffffff" && look.beast === "none"){ c.lineWidth = lw; }
    K.arm(root, ...a1); K.hand(a1[0], a1[1], false, false);
    const more = look.arms === "eight" ? 6 : look.arms === "four" ? 2 : 0; for (let i = 0; i < more; i++){ const sd = i % 2 ? 1 : -1, n = Math.floor(i / 2), a = sd * (1.75 + n * .42 + S(T * 1.6 + n) * .04), e = at(root, L.up, a), h = at(e, L.low, a + sd * .75); line(root, e, h); c.lineWidth = 3; const kinds = ["lotus", "trident", "gada", "sword", "bow", "lotus"]; prop(c, kinds[i], h[0], h[1], look.color, 0); c.strokeStyle = INK; c.lineWidth = lw; }
    if (look.legs === "normal") K.legs({hip, k1:add(l1[0]), f1:add(l1[1]), k2:add(l2[0]), f2:add(l2[1])});
    else { const w = S(T * 3) * 10, gy = Math.max(-6, hip[1] + 60), col = {fish:"#3fa7a0", snake:"#6f8f3a", smoke:"#8fb6e8"}[look.legs]; c.fillStyle = col; c.lineWidth = 4; c.beginPath(); c.moveTo(hip[0] - 15, hip[1] - 14); if (look.legs === "snake"){ c.bezierCurveTo(-34, gy * .3 - 20, 40, gy - 16, -20, -12); c.quadraticCurveTo(-70, -8, -100 + w, -20); c.quadraticCurveTo(-60, 10, 6, 2); c.bezierCurveTo(62, -20, 10, hip[1] * .5, hip[0] + 15, hip[1] - 14); } else { c.quadraticCurveTo(hip[0] - 24, hip[1] * .5, -16 + w * .4, -16); c.lineTo(hip[0] * .3 + 2 + w * .4, -10); c.quadraticCurveTo(hip[0] + 26, hip[1] * .5, hip[0] + 15, hip[1] - 14); } c.closePath(); c.fill(); if (look.legs !== "smoke") c.stroke();
      if (look.legs === "fish"){ c.save(); c.translate(-6 + w * .4, -14); shape(col, [0, -4], [-34 + w * .5, 8], [-24, 16], [4, 6], [30, 16], [38 + w * .5, 6]); c.restore(); c.lineWidth = 2; for (let i = 1; i < 5; i++){ c.beginPath(); c.arc(hip[0] * (1 - i / 6) - 2, hip[1] * (1 - i / 5.4), 8, .3, 2.8); c.stroke(); } } if (look.legs === "smoke") for (let i = 0; i < 6; i++){ const u = (T * .7 + i / 6) % 1; c.globalAlpha = .5 * (1 - u); c.beginPath(); c.arc(-8 + S(i * 3 + T * 2) * 16, -8 + u * 8, 9 + u * 13, 0, 7); c.fill(); c.globalAlpha = 1; } c.lineWidth = lw; }
    if (look.shoes === "yes" && look.legs === "normal") for (const q of [add(l1[1]), add(l2[1])]){ c.fillStyle = INK; c.beginPath(); c.ellipse(q[0] + 6, q[1] - 2, 12, 6, 0, 0, 7); c.fill(); }
    if (look.legs === "normal"){ K.shoe(add(l1[1])); K.shoe(add(l2[1])); }
    if (K.cartoon){ K.limb([sh, [hd[0], hd[1] + L.head - 6]], look.skin, 11); torso(() => { c.lineWidth = 3.5; cloth(look.skin, [-9, -86], [9, -86], [11, -30], [12, 0], [-12, 0], [-11, -30]); }); c.lineWidth = lw; } else line(hip, [hd[0], hd[1] + L.head]);
    // कपड़े
    c.lineWidth = 3.5;
    const wide = look.body === "heavy" ? 8 : 0;
    if (look.outfit === "shirt") torso(() => cloth(look.color, [-9, -86], [9, -86], [15 + wide, -2], [-15 - wide, -2]));
    if (look.outfit === "kurta"){
      const drop = face.stool > .5 ? 8 : 34;
      torso(() => cloth(look.color, [-9, -86], [9, -86], [21 + wide, drop], [-21 - wide, drop]));
    }
    if (look.outfit === "jersey") torso(() => { cloth("#ffffff", [-10, -86], [10, -86], [15 + wide, -2], [-15 - wide, -2]); c.strokeStyle = look.color; c.lineWidth = 7; for (const y of [-70, -48, -26]) line([-9, y], [9, y]); c.strokeStyle = INK; });
    if (look.outfit === "suit") torso(() => { cloth(look.color, [-11, -87], [11, -87], [16 + wide, 6], [-16 - wide, 6]); c.lineWidth = 2; shape("#fff", [1, -86], [11, -86], [7, -52]); c.lineWidth = 3; c.strokeStyle = "#a8281a"; line([7, -84], [7, -60]); c.strokeStyle = INK; });
    if (look.outfit === "coat") torso(() => { cloth("#ffffff", [-11, -87], [11, -87], [19 + wide, 26], [-19 - wide, 26]); c.lineWidth = 2; line([5, -86], [7, 26]); c.strokeStyle = look.color; c.lineWidth = 3; c.beginPath(); c.moveTo(-3, -86); c.quadraticCurveTo(-2, -50, 10, -54); c.stroke(); c.strokeStyle = INK; });
    if (look.outfit === "apron") torso(() => { shape("#fff", [-4, -80], [11, -80], [18 + wide, 22], [-12 - wide, 22]); c.strokeStyle = look.color; line([-14 - wide, -34], [16 + wide, -34]); c.strokeStyle = INK; });
    if (look.outfit === "frock" || look.outfit === "saree"){
      const k1 = add(l1[0]), k2 = add(l2[0]), y = Math.max(k1[1], k2[1], hip[1] + 14) + (look.outfit === "saree" && face.stool < .5 ? 38 : 0);
      const w = at(hip, 34, Math.PI - v[8]), n = at(hip, 86, Math.PI - v[8]);
      cloth(look.color, [n[0] - 8, n[1]], [n[0] + 8, n[1]], [w[0] + 10, w[1]], [Math.max(k1[0], k2[0], 12) + 13, y], [Math.min(k1[0], k2[0], -12) - 13, y], [w[0] - 10, w[1]]);
      if (look.outfit === "saree"){ c.strokeStyle = "#f2c230"; c.lineWidth = 5; line([n[0] - 6, n[1] + 4], [w[0] + 11, w[1] + 6]); line([Math.min(k1[0], k2[0], -12) - 11, y - 4], [Math.max(k1[0], k2[0], 12) + 11, y - 4]); c.strokeStyle = INK; c.lineWidth = 3.5; }
    }
    if (look.outfit === "robe"){ const y = look.legs === "normal" ? Math.max(-12, hip[1] + 30) : hip[1] + 10, n = at(hip, 87, Math.PI - v[8]); cloth(look.color, [n[0] - 10, n[1]], [n[0] + 10, n[1]], [hip[0] + 24 + wide, hip[1] * .55], [hip[0] * .4 + 30 + wide, y], [hip[0] * .4 - 30 - wide, y], [hip[0] - 24 - wide, hip[1] * .55]); c.strokeStyle = "#f2c230"; c.lineWidth = 4; line([hip[0] - 17 - wide, hip[1] - 8], [hip[0] + 17 + wide, hip[1] - 6]); c.strokeStyle = INK; }
    if (look.outfit === "armor") torso(() => { shape("#c5ccd6", [-14, -88], [14, -88], [17 + wide, -34], [12 + wide, -4], [-12 - wide, -4], [-17 - wide, -34]); c.lineWidth = 2.5; line([1, -86], [1, -8]); line([-15 - wide, -36], [15 + wide, -36]); c.lineWidth = 3.5; cloth(look.color, [-15 - wide, -8], [15 + wide, -8], [19 + wide, 18], [-19 - wide, 18]); for (const q of [-14, 14]){ c.fillStyle = "#aab3c0"; c.beginPath(); c.arc(q, -82, 9, 0, 7); c.fill(); c.stroke(); } });
    if (look.outfit === "dhoti") torso(() => { cloth(look.color, [-13 - wide, -14], [13 + wide, -14], [22 + wide, 36], [2, 28], [-20 - wide, 36]); c.strokeStyle = "#f2c230"; c.lineWidth = 5; line([-14 - wide, -13], [14 + wide, -13]); c.strokeStyle = "#d9730d"; c.lineWidth = 8; line([-9, -86], [15, -18]); c.strokeStyle = "#f2c230"; c.lineWidth = 3; c.beginPath(); c.arc(1, -84, 13, .4, 2.7); c.stroke(); c.strokeStyle = INK; });
    if (look.outfit === "bones") torso(() => { c.strokeStyle = "#fff"; c.lineWidth = lw + 5; line([0, -88], [0, 0]); c.strokeStyle = INK; c.lineWidth = 3.5; line([0, -88], [0, 0]); for (let i = 0; i < 4; i++){ c.beginPath(); c.ellipse(0, -74 + i * 14, 16 - i * 1.5, 5, 0, 0, Math.PI); c.stroke(); } c.beginPath(); c.ellipse(0, -2, 13, 7, 0, 0, 7); c.stroke(); });
    if (look.outfit === "bandage") torso(() => { shape("#efe6cf", [-12 - wide, -88], [12 + wide, -88], [15 + wide, 4], [-15 - wide, 4]); c.lineWidth = 2; for (let y = -78; y < 2; y += 13) line([-13 - wide, y], [14 + wide, y + 7]); c.lineWidth = 5; c.strokeStyle = "#efe6cf"; line([13, 0], [24 + S(T * 2) * 4, 34]); c.strokeStyle = INK; });
    if (look.outfit === "fur" || look.outfit === "torn") torso(() => { const f = look.outfit === "fur" ? "#8a6238" : look.color; shape(f, [-13 - wide, look.outfit === "fur" ? -60 : -86], [13 + wide, -87], [17 + wide, 6], [11, 0], [7, 12], [1, 2], [-5, 13], [-10, 1], [-17 - wide, 9]); if (look.outfit === "fur"){ c.fillStyle = "#4a3018"; for (const q of [[-5, -34], [6, -52], [3, -18], [-9, -10]]){ c.beginPath(); c.arc(q[0], q[1], 3.4, 0, 7); c.fill(); } } });
    if (look.outfit === "spacesuit") torso(() => { shape("#f2f4f8", [-16 - wide, -90], [16 + wide, -90], [20 + wide, 6], [-20 - wide, 6]); c.fillStyle = look.color; c.fillRect(-10, -58, 21, 15); c.lineWidth = 2.5; c.strokeRect(-10, -58, 21, 15); c.fillStyle = "#c2301f"; c.beginPath(); c.arc(-4, -34, 3.5, 0, 7); c.fill(); });
    if (look.back === "shield") torso(() => { c.save(); c.translate(-20, -44); cloth(look.color, [-20, -28], [18, -28], [18, 6], [-1, 28], [-20, 6]); c.fillStyle = "#f2c230"; c.beginPath(); c.arc(-1, -6, 8, 0, 7); c.fill(); c.stroke(); c.restore(); });
    if (look.outfit === "tie") torso(() => { cloth(look.color, [1, -88], [9, -80], [10, -40], [5, -30], [0, -40]); });
    if (look.outfit === "gamcha") torso(() => { c.strokeStyle = look.color; c.lineWidth = 11; line([-9, -88], [9, -86]); line([8, -86], [13 + S(face.t * 2.4) * 2, -42]); c.strokeStyle = INK; });

    K.garment(torso, {hip, k1:add(l1[0]), f1:add(l1[1]), k2:add(l2[0]), f2:add(l2[1])}, wide); K.trim(torso, wide);
    /* सिर */
    const hc = look.hairColor, top = look.hat === "none";
    c.save(); c.translate(hd[0], hd[1]); c.scale(...K.faceScale);
    c.lineWidth = 3.5;
    const photo = photoOf(look.photo);
    if (photo){
      // फ़ोटो काटी नहीं जाती: पूरी चौड़ाई और ऊँचाई रहती है, ठोड़ी गर्दन पर टिकती है
      const hh = 86 * look.photoSize, ww = hh * photo.width / photo.height, talk = face.open || 0;
      c.save(); c.translate(0, L.head + 4); c.rotate(talk * .05); c.scale(1 - talk * .03, 1 + talk * .07); c.imageSmoothingQuality = "high"; c.drawImage(photo, -ww / 2, -hh, ww, hh); c.restore();
      c.translate(0, 72 - hh * .9);
    } else {
    K.hairBack(); K.ear();
    if (look.hair === "long"){ c.fillStyle = hc; c.beginPath(); c.moveTo(8, -33); c.quadraticCurveTo(-46, -34, -40, 26); c.lineTo(-36, 50); c.quadraticCurveTo(-18, 48, -10, 24); c.closePath(); c.fill(); }
    if (look.hair === "pony"){ c.strokeStyle = hc; c.lineWidth = 9; c.beginPath(); c.moveTo(-26, -14); c.quadraticCurveTo(-52, -14, -46 + S(face.t * 2.6) * 3, 26); c.stroke(); c.strokeStyle = INK; }
    if (look.hair === "afro"){ c.fillStyle = hc; for (let i = 0; i < 11; i++){ const a = Math.PI * (.85 + i * .125); c.beginPath(); c.arc(Math.cos(a) * 32, S(a) * 32 - 4, 16, 0, 7); c.fill(); } }
    if (look.hair === "braids"){ c.strokeStyle = hc; c.lineWidth = 9; for (const q of [[-26, -40], [-14, -30]]){ c.beginPath(); c.moveTo(q[0], 4); c.quadraticCurveTo(q[1] - 4, 24, q[1] + S(face.t * 2.6) * 3, 48); c.stroke(); } c.strokeStyle = INK; }
    if (look.hair === "bun" ){ c.fillStyle = hc; c.beginPath(); c.arc(-26, -26, 13, 0, 7); c.fill(); }
    c.lineWidth = lw; c.fillStyle = look.skin;
    const H = look.head;
    if (H === "cat"){ shape(look.skin, [-27, -10], [-25, -44], [-4, -27]); shape(look.skin, [4, -27], [24, -44], [28, -10]); }
    if (H === "elf") for (const q of [-1, 1]) shape(look.skin, [q * 24, -8], [q * 48, -22], [q * 27, 6]);
    if (H === "monkey") for (const q of [-30, 30]){ c.beginPath(); c.arc(q, 0, 10, 0, 7); c.fill(); c.stroke(); }
    if (H === "bull") for (const q of [-1, 1]){ shape("#efe4cc", [q * 14, -24], [q * 44, -46], [q * 36, -14]); }
    if (H === "elephant") for (const q of [-1, 1]){ c.beginPath(); c.ellipse(q * 36, 2, 20, 28, q * .15 + S(T * 2) * .04, 0, 7); c.fill(); c.stroke(); }
    if (H === "lionhead"){ c.fillStyle = "#9a5a22"; c.beginPath(); for (let i = 0; i <= 24; i++){ const a = i / 24 * 6.283, q = i % 2 ? 40 : 50; c.lineTo(C(a) * q, S(a) * q); } c.closePath(); c.fill(); c.lineWidth = 3.5; c.stroke(); c.fillStyle = look.skin; c.lineWidth = lw; }
    if (H === "heads"){ c.lineWidth = 3.5; for (let i = 4; i > 0; i--) for (const q of [-1, 1]){ c.fillStyle = look.skin; c.beginPath(); c.arc(q * i * 25, i * 1.5, 20, 0, 7); c.fill(); c.stroke(); c.fillStyle = INK; for (const e of [-5, 6]){ c.beginPath(); c.arc(q * i * 25 + e, -4 + i, 2.4, 0, 7); c.fill(); } c.beginPath(); c.moveTo(q * i * 25 - 8, 8); c.quadraticCurveTo(q * i * 25, 3, q * i * 25 + 9, 8); c.stroke(); shape("#f2c230", [q * i * 25 - 13, -15], [q * i * 25 + 13, -15], [q * i * 25 + 11, -28], [q * i * 25, -21], [q * i * 25 - 11, -28]); } c.lineWidth = lw; }
    if (H === "rabbit") for (const q of [-12, 10]){ c.beginPath(); c.ellipse(q, -46, 8, 24, q * .012, 0, 7); c.fill(); c.stroke(); }
    c.fillStyle = look.skin; c.beginPath(); H === "robot" ? c.rect(-29, -28, 58, 56) : H === "pumpkin" ? c.ellipse(0, 2, 36, 30, 0, 0, 7) : H === "skull" ? (c.arc(0, -4, 29, Math.PI * .86, Math.PI * 2.14), c.lineTo(18, 30), c.lineTo(-12, 30), c.closePath()) : K.headPath(); if (H === "pumpkin") c.fillStyle = "#ee8a2c"; if (H === "skull") c.fillStyle = "#f7f5ee"; c.fill(); c.stroke();
    K.headShade();
    if (H === "pumpkin"){ c.lineWidth = 2.5; for (const q of [14, 26]){ c.beginPath(); c.ellipse(0, 2, q, 30, 0, 0, 7); c.stroke(); } c.lineWidth = 7; c.strokeStyle = "#3f7a34"; line([0, -28], [6, -42]); c.strokeStyle = INK; }
    if (H === "monkey"){ c.fillStyle = "#f0cfa6"; c.beginPath(); c.ellipse(9, 6, 20, 18, 0, 0, 7); c.fill(); }
    if (H === "robot"){ line([0, -28], [0, -42]); c.fillStyle = "#a8281a"; c.beginPath(); c.arc(0, -46, 6, 0, 7); c.fill(); }
    if (H === "dog"){ c.fillStyle = look.color; c.beginPath(); c.ellipse(-24, -4, 9, 21, .25, 0, 7); c.fill(); c.lineWidth = 3; c.stroke(); }
    if (H === "cat" || H === "rabbit" || H === "dog"){ c.fillStyle = INK; c.beginPath(); c.ellipse(13, 3, 4, 3, 0, 0, 7); c.fill(); if (H !== "dog"){ c.lineWidth = 2; line([22, 4], [38, 0]); line([22, 8], [38, 10]); line([-2, 4], [-16, 1]); line([-2, 8], [-16, 11]); } }
    if (look.beard === "long"){ c.fillStyle = hc; c.beginPath(); c.moveTo(-24, 12); c.quadraticCurveTo(4, 32, 30, 4); c.bezierCurveTo(40, 48, 26, 84 + S(T * 2) * 2, 12, 98); c.bezierCurveTo(-8, 84, -26, 50, -24, 12); c.fill(); c.lineWidth = 3; c.stroke(); }
    if (look.beard === "beard" || look.beard === "both"){
      c.fillStyle = hc; c.beginPath(); c.moveTo(-24, 14); c.quadraticCurveTo(4, 34, 30, 6); c.quadraticCurveTo(32, 46, 8, 48); c.quadraticCurveTo(-18, 46, -24, 14); c.fill();
    }
    c.lineWidth = 5; c.strokeStyle = hc;
    if (top && look.hair === "spikes"){ line([-14, -28], [-20, -42]); line([-3, -31], [-4, -47]); line([9, -30], [14, -44]); }
    if (["short", "long", "pony", "bun", "braids"].includes(look.hair)){ c.fillStyle = hc; c.beginPath(); c.arc(0, 0, 32, Math.PI * .98, Math.PI * 1.88); c.quadraticCurveTo(6, -14, -14, -16); c.quadraticCurveTo(-26, -14, -32, 2); c.fill(); }
    if (top && look.hair === "mohawk"){ c.fillStyle = hc; path([[-24, -18], [-30, -44], [-14, -38], [-8, -54], [4, -40], [16, -52], [18, -26]]); c.closePath(); c.fill(); }
    if (look.hair === "curly"){ c.fillStyle = hc; for (let i = 0; i < 7; i++){ const a = Math.PI * (.98 + i * .13); c.beginPath(); c.arc(Math.cos(a) * 29, S(a) * 29, 9, 0, 7); c.fill(); } }
    K.hairFront();
    if (look.hair === "sides"){ line([-29, -10], [-35, -2]); line([-30, -2], [-36, 7]); line([-28, 7], [-33, 14]); }
    }
    c.strokeStyle = INK; c.lineWidth = 3.5;
    if (look.hat === "cap"){ c.fillStyle = look.color; c.beginPath(); c.arc(0, -15, 28, Math.PI, 0); c.closePath(); c.fill(); c.stroke(); c.lineWidth = 6; line([8, -15], [46, -15]); }
    if (look.hat === "topi") shape("#fff", [-29, -13], [28, -17], [20, -39], [-22, -38]);
    if (look.hat === "pagdi"){ c.fillStyle = look.color; c.beginPath(); c.ellipse(-1, -25, 35, 19, -.08, 0, 7); c.fill(); c.stroke(); c.lineWidth = 2.5; c.beginPath(); c.moveTo(-30, -18); c.quadraticCurveTo(4, -44, 31, -30); c.moveTo(-22, -12); c.quadraticCurveTo(14, -30, 33, -22); c.stroke(); }
    if (look.hat === "hat"){ shape(look.color, [-20, -20], [20, -20], [16, -50], [-16, -50]); c.lineWidth = 6; line([-38, -19], [38, -19]); }
    if (look.hat === "police"){ shape(look.color, [-27, -18], [27, -18], [34, -36], [4, -46], [-32, -34]); c.lineWidth = 6; line([4, -16], [40, -13]); c.fillStyle = "#f2c230"; c.beginPath(); c.arc(12, -29, 5, 0, 7); c.fill(); }
    if (look.hat === "crown") shape("#f2c230", [-25, -17], [25, -17], [29, -48], [13, -33], [0, -52], [-13, -33], [-29, -48]);
    if (look.hat === "helmet"){ c.fillStyle = look.color; c.beginPath(); c.arc(0, -6, 33, Math.PI * .95, Math.PI * 1.98); c.closePath(); c.fill(); c.stroke(); c.lineWidth = 6; line([10, -13], [42, -13]); c.lineWidth = 2.5; for (const y of [-2, 6, 14]) line([18, y], [36, y]); line([36, -10], [36, 16]); }
    if (look.hat === "party"){ shape(look.color, [-20, -24], [20, -24], [0, -68]); c.fillStyle = "#f2c230"; c.beginPath(); c.arc(0, -70, 7, 0, 7); c.fill(); c.strokeStyle = "#fff"; line([-13, -36], [11, -31]); line([-8, -48], [6, -44]); c.strokeStyle = INK; }
    if (look.hat === "chef"){ c.fillStyle = "#fff"; for (const q of [[-17, -46], [17, -46], [0, -53]]){ c.beginPath(); c.arc(q[0], q[1], 15, 0, 7); c.fill(); c.stroke(); } shape("#fff", [-24, -18], [24, -18], [22, -42], [-22, -42]); }
    if (look.hat === "grad"){ shape("#2d3947", [-22, -14], [22, -14], [20, -32], [-20, -32]); shape("#2d3947", [-40, -34], [0, -48], [40, -34], [0, -22]); c.strokeStyle = "#f2c230"; line([0, -35], [32, -30], [33, -12]); c.strokeStyle = INK; }
    if (look.hat === "phones"){ c.lineWidth = 6; c.beginPath(); c.arc(-2, -2, 35, Math.PI, Math.PI * 1.9); c.stroke(); c.fillStyle = look.color; c.beginPath(); c.ellipse(-12, 2, 10, 14, 0, 0, 7); c.fill(); c.lineWidth = 3; c.stroke(); }
    if (look.hat === "horns"){ c.fillStyle = "#a8281a"; for (const q of [-1, 1]){ c.beginPath(); c.moveTo(q * 8, -28); c.quadraticCurveTo(q * 14, -44, q * 28, -50); c.quadraticCurveTo(q * 30, -30, q * 20, -21); c.closePath(); c.fill(); c.stroke(); } }
    if (look.hat === "ribbon"){ shape(look.color, [-8, -32], [-30, -46], [-28, -22]); shape(look.color, [-8, -32], [12, -48], [12, -24]); }
    if (look.hat === "santa"){ c.fillStyle = "#a8281a"; c.beginPath(); c.moveTo(-27, -18); c.quadraticCurveTo(-10, -62, -46, -46); c.quadraticCurveTo(0, -86, 27, -18); c.closePath(); c.fill(); c.stroke(); c.lineWidth = 11; c.strokeStyle = "#fff"; line([-26, -17], [26, -17]); c.fillStyle = "#fff"; c.beginPath(); c.arc(-46, -44, 8, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); }
    if (look.hat === "nurse"){ shape("#fff", [-24, -20], [24, -20], [29, -42], [-29, -42]); c.strokeStyle = "#c2301f"; c.lineWidth = 5; line([0, -37], [0, -25]); line([-6, -31], [6, -31]); c.strokeStyle = INK; c.lineWidth = 3.5; }
    if (look.hat === "wizard" || look.hat === "gnome"){ const tall = look.hat === "wizard"; shape(look.color, [-26, -18], [26, -18], [tall ? 6 : 2, tall ? -92 : -76], ...(tall ? [[-8, -70]] : [])); if (tall){ c.lineWidth = 7; line([-42, -17], [42, -17]); c.fillStyle = "#f2c230"; for (const [X, Y] of [[-6, -36], [9, -50], [0, -68]]){ c.beginPath(); for (let i = 0; i < 10; i++){ const a = i * Math.PI / 5, q = i % 2 ? 2.2 : 5.5; c.lineTo(X + S(a) * q, Y + C(a) * q); } c.fill(); } } }
    if (look.hat === "pirate"){ c.fillStyle = "#23262e"; path([[-42, -14], [-34, -40], [0, -54], [34, -40], [42, -14], [0, -24]]); c.closePath(); c.fill(); c.stroke(); c.fillStyle = "#fff"; c.beginPath(); c.arc(0, -38, 6, 0, 7); c.fill(); c.strokeStyle = "#fff"; c.lineWidth = 3; line([-10, -28], [10, -34]); line([-10, -34], [10, -28]); c.strokeStyle = INK; }
    if (look.hat === "viking"){ for (const q of [-1, 1]) shape("#f0e6d0", [q * 24, -22], [q * 48, -56], [q * 34, -14]); c.fillStyle = "#aab3c0"; c.beginPath(); c.arc(0, -12, 30, Math.PI, 0); c.closePath(); c.fill(); c.stroke(); c.lineWidth = 6; line([-31, -12], [31, -12]); }
    if (look.hat === "knight"){ c.fillStyle = "#c5ccd6"; c.beginPath(); c.arc(0, -6, 33, Math.PI * .92, Math.PI * 2.02); c.closePath(); c.fill(); c.stroke(); line([14, -36], [14, -8]); shape(look.color, [-4, -38], [-14, -64], [-46, -48 + S(T * 3) * 3], [-34, -30]); }
    if (look.hat === "mukut" || look.hat === "feather"){ shape("#f2c230", [-28, -14], [28, -14], [24, -36], [12, -38], [0, -66], [-12, -38], [-24, -36]); c.lineWidth = 2.5; line([-27, -22], [27, -22]); c.fillStyle = "#c2301f"; c.beginPath(); c.arc(0, -36, 5, 0, 7); c.fill(); if (look.hat === "feather"){ c.save(); c.translate(-8, -46); c.rotate(-.25 + S(T * 2) * .05); c.fillStyle = "#3fb173"; c.beginPath(); c.ellipse(0, -20, 9, 20, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = "#1f4fa5"; c.beginPath(); c.ellipse(0, -26, 5, 8, 0, 0, 7); c.fill(); c.restore(); } }
    if (look.hat === "jata"){ c.fillStyle = hc; c.beginPath(); c.arc(0, -10, 31, Math.PI, 0); c.fill(); c.beginPath(); c.ellipse(-2, -44, 17, 15, 0, 0, 7); c.fill(); c.strokeStyle = "#f2c230"; c.lineWidth = 4; c.beginPath(); c.arc(16, -46, 9, -.6, 2.4); c.stroke(); c.strokeStyle = INK; }
    if (look.hat === "jester"){ for (const [q, cc] of [[-1, "#c2301f"], [1, "#1746d1"]]){ c.fillStyle = cc; c.beginPath(); c.moveTo(0, -18); c.quadraticCurveTo(q * 22, -62, q * 48, -30); c.quadraticCurveTo(q * 36, -28, q * 28, -14); c.closePath(); c.fill(); c.stroke(); c.fillStyle = "#f2c230"; c.beginPath(); c.arc(q * 48, -26, 6, 0, 7); c.fill(); c.stroke(); } }
    if (look.hat === "ninja"){ c.fillStyle = "#2a2d36"; c.beginPath(); c.arc(0, 0, 32, 0, 7); c.moveTo(34, -14); c.lineTo(-14, -14); c.lineTo(-14, 3); c.lineTo(34, 3); c.closePath(); c.fill("evenodd"); c.strokeStyle = look.color; c.lineWidth = 6; line([-30, -14], [30, -16]); line([-30, -14], [-52, -4 + S(T * 3) * 4]); c.strokeStyle = INK; }
    if (look.hat === "flowers") for (let i = 0; i < 6; i++){ const a = Math.PI * (1.08 + i * .168), X = C(a) * 31, Y = S(a) * 31; c.fillStyle = ["#d6336c", "#f2c230", "#fff"][i % 3]; c.lineWidth = 2; for (let k = 0; k < 5; k++){ c.beginPath(); c.arc(X + S(k * 1.257) * 5, Y + C(k * 1.257) * 5, 4.5, 0, 7); c.fill(); } }
    if (look.aura === "ring"){ c.strokeStyle = "#f2b81e"; c.lineWidth = 5; c.beginPath(); c.ellipse(0, -56 + S(T * 2) * 2, 25, 7, 0, 0, 7); c.stroke(); c.strokeStyle = INK; }
    if (!photo) K.headState();
    /* चेहरा */
    if (!photo){
    c.translate(face.shift || 0, 0);
    const m = face.mood, eyeless = ["skull", "pumpkin", "cyclops", "spacehead"].includes(look.head); c.fillStyle = INK; c.lineWidth = 3.5;
    if (look.head === "skull"){ for (const ex of [2, 20]){ c.beginPath(); c.ellipse(ex, -7, 7.5, 9, 0, 0, 7); c.fill(); c.fillStyle = m === "angry" ? "#ff4b3a" : "#fff"; c.beginPath(); c.arc(ex + 1, -6, face.blink ? 0 : 2.4, 0, 7); c.fill(); c.fillStyle = INK; } shape(INK, [9, 4], [15, 4], [12, 10]); }
    if (look.head === "pumpkin"){ c.fillStyle = "#ffe06a"; for (const ex of [2, 22]){ path([[ex - 8, -2], [ex + (m === "angry" ? 6 : 0), -16], [ex + 8, -2]]); c.closePath(); c.fill(); } c.fillStyle = INK; }
    if (look.head === "cyclops"){ c.fillStyle = "#fff"; c.beginPath(); c.arc(12, -7, 13, 0, 7); c.fill(); c.lineWidth = 3; c.stroke(); c.fillStyle = "#227046"; c.beginPath(); c.arc(14, -6, face.blink ? 1 : 6, 0, 7); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(14.5, -6, face.blink ? 1 : 3, 0, 7); c.fill(); if (m === "angry"){ c.lineWidth = 5; line([-2, -24], [26, -18]); } c.lineWidth = 3.5; }
    if (eyeless || (look.glasses !== "dark" && K.eyes(m))){} else if (look.glasses === "dark"){ c.fillRect(-3, -13, 15, 12); c.fillRect(15, -13, 13, 12); line([-3, -11], [28, -11]); line([0, -10], [-28, -8]); }
    else if (m === "love") for (const ex of [4, 20]){ c.fillStyle = "#d6336c"; c.beginPath(); c.moveTo(ex, 2); c.bezierCurveTo(ex - 13, -8, ex - 5, -17, ex, -10); c.bezierCurveTo(ex + 5, -17, ex + 13, -8, ex, 2); c.fill(); c.fillStyle = INK; }
    else if (m === "surprise" || m === "scared") for (const ex of [4, 21]){ c.fillStyle = "#fff"; c.lineWidth = 2.5; c.beginPath(); c.arc(ex, -7, 7.5, 0, 7); c.fill(); c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(ex + (face.look ? face.look[0] * 3 : 0), -7 + (face.look ? face.look[1] * 3 : 0), 2.4, 0, 7); c.fill(); }
    else if (m === "wink"){ line([1, -6], [9, -4]); c.beginPath(); c.ellipse(20, -6, 3.2, 4.2, 0, 0, 7); c.fill(); }
    else if (m === "laugh" || m === "cry" || m === "sleep" || m === "shy"){
      for (const ex of [5, 19]){ c.beginPath(); m === "laugh" || m === "shy" ? c.arc(ex, -3, 5, Math.PI, 0) : c.arc(ex, -7, 5, 0, Math.PI); c.stroke(); }
    } else for (const e0 of [5, 19]){ const ex = e0 + (face.look ? face.look[0] * 2.6 : 0); c.beginPath(); c.ellipse(ex, -6 + (face.look ? face.look[1] * 3 : 0), 3.2, face.blink ? .8 : 4.2, 0, 0, 7); c.fill(); }
    if (m === "shy"){ c.fillStyle = "rgba(214,51,108,.4)"; c.beginPath(); c.arc(-3, 7, 6, 0, 7); c.arc(26, 6, 5, 0, 7); c.fill(); c.fillStyle = INK; }
    if (K.oldBrows && (m === "scared" || m === "sad")){ c.lineWidth = 3; line([-2, -15], [7, -20]); line([26, -15], [18, -20]); c.lineWidth = 3.5; }
    if (look.glasses === "patch"){ c.fillStyle = INK; c.beginPath(); c.arc(20, -6, 8, 0, 7); c.fill(); c.lineWidth = 3; line([28, -10], [-26, -20]); c.lineWidth = 3.5; }
    if (look.glasses === "bandit"){ c.save(); c.globalCompositeOperation = "destination-over"; c.restore(); c.fillStyle = look.outfit === "cape" ? look.color : "#2d3947"; c.beginPath(); c.rect(-29, -14, 58, 15); c.arc(5, -6, 5, 0, 7, true); c.arc(20, -6, 5, 0, 7, true); c.fill("evenodd"); c.fillStyle = INK; for (const ex of [5, 20]){ c.beginPath(); c.arc(ex, -6, 2.2, 0, 7); c.fill(); } }
    if (look.glasses === "round"){ c.lineWidth = 2.8; for (const ex of [4, 21]){ c.beginPath(); c.arc(ex, -6, 8, 0, 7); c.stroke(); } line([-4, -7], [-28, -9]); c.lineWidth = 3.5; }
    if (look.glasses === "clear"){ c.lineWidth = 2.8; c.strokeRect(-3, -13, 14, 14); c.strokeRect(14, -13, 13, 14); line([-3, -7], [-28, -9]); c.lineWidth = 3.5; }
    if (K.oldBrows && m === "angry" && !eyeless){ line([-1, -19], [9, -14]); line([25, -19], [16, -14]); }
    K.features(m); c.fillStyle = c.strokeStyle = INK; c.lineWidth = 3.5;
    if (face.lips && face.open > .02){ // शब्द के हिसाब से मुँह: [कितना खुला, कितना चौड़ा (+) या गोल (-)]
      const [o, w] = face.lips, k = Math.min(1, .35 + face.open);
      if (o < .06){ c.beginPath(); c.moveTo(6 - w * 2, 13); c.lineTo(18 + w * 2, 13); c.stroke(); }
      else { c.beginPath(); c.ellipse(12, 13, 6 + w * 3, 1.4 + o * k * 8.5, 0, 0, 7); c.fill(); if (o * k > .55){ c.fillStyle = "#c2505a"; c.beginPath(); c.ellipse(12, 13 + o * k * 5.4, 3.6 + w * 1.6, o * k * 2.6, 0, 0, 7); c.fill(); c.fillStyle = INK; } }
    }
    else if (face.open > .08){ c.beginPath(); c.ellipse(12, 13, 5.5 + face.open * 2, 1.5 + face.open * 7, 0, 0, 7); c.fill(); }
    else if (m === "surprise" || m === "scared"){ c.beginPath(); c.ellipse(12, 14, 5, 6, 0, 0, 7); c.fill(); }
    else if (m === "happy" || m === "love"){ c.beginPath(); c.arc(12, 6, 11, .1 * Math.PI, .9 * Math.PI); c.closePath(); c.fillStyle = "#fff"; c.fill(); c.stroke(); }
    else { c.beginPath(); m === "cry" || m === "angry" || m === "sad" ? c.arc(12, 19, 7, Math.PI * 1.15, Math.PI * 1.85) : c.arc(12, 8, 8, .25 * Math.PI, .75 * Math.PI); c.stroke(); }
    if (look.head === "tusk" || look.head === "cyclops") for (const q of [4, 21]) shape("#fff", [q - 4, 16], [q, 3], [q + 4, 16]);
    if (look.head === "skull"){ c.lineWidth = 2; for (const q of [-4, 2, 8, 14]) line([q, 20], [q, 29]); c.lineWidth = 3.5; }
    if (look.head === "elephant"){ const w = S(T * 1.8) * 4; for (const [lw2, cc] of [[19, INK], [12, look.skin]]){ c.lineWidth = lw2; c.strokeStyle = cc; c.beginPath(); c.moveTo(14, 8); c.quadraticCurveTo(20, 40, 6 + w, 52); c.quadraticCurveTo(-4 + w, 58, -8 + w, 48); c.stroke(); } c.strokeStyle = INK; c.lineWidth = 3; shape("#fff", [24, 12], [40, 20], [26, 20]); }
    if (look.head === "bird"){ const o = (face.open || 0) * 8; shape("#d98a1e", [16, 4], [42, 14 + o], [16, 16 + o]); shape("#f2b02e", [14, -6], [48, 6], [44, 16], [18, 8]); }
    if (look.head === "lionhead" || look.head === "bull"){ c.fillStyle = look.head === "bull" ? "#d9b08a" : "#f6e2bd"; c.beginPath(); c.ellipse(16, 11, 16, 11, 0, 0, 7); c.fill(); c.lineWidth = 3; c.stroke(); c.fillStyle = INK; if (look.head === "lionhead"){ c.beginPath(); c.ellipse(20, 4, 6, 4, 0, 0, 7); c.fill(); } else { for (const q of [11, 23]){ c.beginPath(); c.arc(q, 9, 2.4, 0, 7); c.fill(); } c.strokeStyle = "#f2c230"; c.beginPath(); c.arc(17, 18, 6, .1, 3); c.stroke(); c.strokeStyle = INK; } const o = face.open || 0; if (o > .08){ c.beginPath(); c.ellipse(16, 17, 7, 2 + o * 6, 0, 0, 7); c.fill(); } c.lineWidth = 3.5; }
    if (look.beard === "mustache" || look.beard === "both"){ c.strokeStyle = hc; c.lineWidth = 5; c.beginPath(); c.moveTo(-2, 8); c.quadraticCurveTo(6, 1, 12, 5); c.quadraticCurveTo(18, 1, 26, 7); c.stroke(); c.strokeStyle = INK; }
    if (look.glasses === "surgical"){ c.lineWidth = 2; shape("#bfe3e6", [-10, 3], [27, 1], [24, 22], [6, 28], [-8, 20]); line([-10, 5], [-28, -2]); }
    }
    if (look.hat === "space"){ c.setTransform(c.getTransform()); c.fillStyle = "rgba(160,205,240,.28)"; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.arc(0, -2, 44, 0, 7); c.fill(); c.stroke(); c.strokeStyle = "#fff"; c.beginPath(); c.arc(-4, -6, 32, 3.6, 4.6); c.stroke(); c.strokeStyle = INK; }
    c.restore();
    const hold = face.prop || (look.held !== "none" ? look.held : "");
    if (face.prop === "dhol") torso(() => { c.fillStyle = "#b3401f"; c.lineWidth = 3; c.beginPath(); c.ellipse(24, -30, 26, 19, 0, 0, 7); c.fill(); c.stroke(); line([8, -44], [16, -16]); line([22, -48], [28, -12]); });
    else if (hold && hold !== "guitar") prop(c, hold, a2[1][0], a2[1][1], look.color, face.t);
    c.strokeStyle = INK; c.lineWidth = lw;
    if (face.prop === "guitar") torso(() => { c.save(); c.translate(12, -38); c.rotate(-.35); c.fillStyle = "#c98a3a"; c.lineWidth = 3; for (const [q, w] of [[-14, 19], [8, 14]]){ c.beginPath(); c.arc(q, 0, w, 0, 7); c.fill(); c.stroke(); } c.beginPath(); c.arc(-14, 0, 19, 0, 7); c.arc(8, 0, 14, 0, 7); c.fill(); c.lineWidth = 7; line([16, 0], [78, 0]); c.fillStyle = INK; c.beginPath(); c.arc(-2, 0, 5, 0, 7); c.fill(); c.restore(); });
    c.lineWidth = lw; K.arm(root, ...a2); K.hand(a2[0], a2[1], !!hold && hold !== "guitar" && face.prop !== "dhol", true);
    if (face.ride){ c.save(); if (rot) c.rotate(-rot); c.translate(0, lift); ride(c, face.ride, look.color, face.t, INK); c.restore(); c.strokeStyle = INK; c.lineWidth = lw; }
    // सिर की जगह, ताकि बुलबुला और निशान सही जगह बनें
    const mt = new DOMMatrix().scale(dir * turn, 1).rotate(rot * 180 / Math.PI).transformPoint({x:hd[0], y:hd[1]});
    const zz = z * SIZE[look.size], headAt = {x:x + mt.x * zz, y:ground + (mt.y - lift) * zz, r:(L.head + 6) * zz};
    if (name){
      if (rot) c.rotate(-rot); c.scale(1 / (dir * turn), 1);
      const nx = mt.x, ny = mt.y;
      const k = 1 / SIZE[look.size];
      c.font = `700 ${24 * k}px ${font}`; c.textAlign = "center"; c.lineWidth = 6 * k; c.strokeStyle = "rgba(255,255,255,.92)"; c.fillStyle = textColor(look.color);
      const y = ny - 54 - (photo ? Math.max(0, 86 * look.photoSize - 60) : 0) - Math.max(HATTOP[look.hat] || 0, HEADTOP[look.head] || 0, look.hat === "none" ? ({spikes:8, mohawk:14, afro:14}[look.hair] || 0) : 0);
      c.strokeText(name, nx, y); c.fillText(name, nx, y);
      headAt.top = ground + (y - lift - 24 * k) * zz;
    } else headAt.top = headAt.y - headAt.r - 16 * zz;
    c.restore();
    return headAt;
  }
  /* किसी सीन में कपड़े या उम्र अलग हो तो वही किरदार, बस रूप थोड़ा बदला हुआ */
  function dressed(look, wear, age){
    if (!wear && !age) return look; const o = {...look}; if (wear && look.beast === "none"){ o.outfit = wear; if (Wardrobe.OUT[wear]) o.bottom = "auto"; }
    if (age === "kid"){ o.size = "kid"; o.beard = "none"; if (o.hair === "sides") o.hair = "short"; if (o.hairColor === "#a4abb3") o.hairColor = INK; o.pitch = Math.min(1.5, look.pitch * 1.28); }
    if (age === "young"){ if (["tiny", "kid"].includes(o.size)) o.size = "normal"; if (o.hair === "sides") o.hair = "short"; if (o.hairColor === "#a4abb3") o.hairColor = INK; if (look.size === "kid") o.pitch = Math.max(.65, look.pitch * .84); }
    if (age === "aged"){ if (["tiny", "kid"].includes(o.size)) o.size = "normal"; o.hairColor = "#a4abb3"; if (o.glasses === "none") o.glasses = "clear"; if (["short", "spikes", "curly", "mohawk", "none"].includes(o.hair)) o.hair = "sides"; o.cheeks = "wrinkle"; o.posture = "stoop"; o.held = o.held === "none" ? "stick" : o.held; o.pitch = Math.max(.65, look.pitch * (look.size === "kid" ? .72 : .9)); }
    return o;
  }
  // लाइब्रेरी और लाइनों में दिखने वाली छोटी तस्वीर
  function portrait(cv, look, {t = 0, wave = false, bust = false, act = "", mood = null, prop = null, ride = null} = {}){
    const c = cv.getContext("2d"), W = cv.width, H = cv.height;
    c.clearRect(0, 0, W, H);
    const going = /^(walk|near|far|enter|exit)$/.test(act), v = wave ? action("wave", t) : going ? walk(t * 8.2) : act === "sit" ? seat(t) : (act && action(act, t % 2.2)) || stand(t, 0, look.trait, look.held);
    if (!mood && TRAIT[look.trait]) mood = TRAIT[look.trait].mood || null;
    if (look.beast !== "none"){ const zz = Math.min(W * .92 / Creatures.wide(look.beast), H * (bust ? .8 : .78) / Creatures.tall(look.beast)); draw(c, {look:{...look, size:"normal"}, x:W * (Creatures.SPEC[look.beast].f === "quad" ? .43 : .5), ground:H * .93, z:zz, pose:v, face:{open:0, t, q:t % 2.2, act:wave ? "wave" : act, mood, blink:t % 3.4 > 3.28, turn:act === "spin" ? t * 6 : 0}}); return; }
    const opt = {pose:v, face:{open:0, t, act, q:t % 2.2, blink:t % 3.4 > 3.28, stool:act === "sit" ? 1 : 0, mood, prop, ride, turn:act === "spin" ? t * 6 : 0, shift:act === "no" ? S(t * 9) * 7 : act === "search" ? S(t * 2.4) * 7 : 0}, look};
    if (bust){ const z = W / (look.photo ? 128 * look.photoSize : 92) / SIZE[look.size]; draw(c, {...opt, x:W / 2 - z * 4, ground:H * .6 + z * SIZE[look.size] * (look.photo ? 252 : 236), z}); }
    else if (look.size === "giant" || HATTOP[look.hat] > 36 || look.legs !== "normal" || look.back !== "none" || look.aura !== "none") draw(c, {...opt, look:{...look, size:look.size === "giant" ? "tall" : look.size}, x:W * .5, ground:H * .95, z:H / 430});
    else draw(c, {...opt, x:W * (ride && ride !== "water" ? .36 : .5), ground:H * .95, z:H / (ride ? 420 : 372)});
  }
  /* जानवर जुड़ने से पहले बने किरदार: "शेर" नाम का इंसान, या इंसान के धड़ पर बिल्ली, कुत्ते, खरगोश का सिर। एक बार असली जानवर बना देते हैं। */
  try { if (!localStorage.getItem(KEY + "-beasts")){
    const auto = {cat:"cat", dog:"dog", rabbit:"rabbit"};
    lib = lib.map(c => { if (c.beast !== "none" || c.photo) return c; const t = taleOf(c.name), id = t && t.beast || auto[c.head]; if (!id) return c; const fur = !(t && t.beast) && c.skin === "#ffffff" && c.hair !== "none" ? (c.hairColor === INK ? "#5a5e6b" : c.hairColor) : c.skin; return complete({...BASE, id:c.id, name:c.name, voice:c.voice, pitch:c.pitch, vfx:c.vfx, trait:c.trait, color:c.color, size:"normal", beast:id, skin:fur}); });
    if (save()) localStorage.setItem(KEY + "-beasts", "1");
  } } catch {}
  return {guess, replaceAll, voiceNow, dressed, prop, gallery, taleOf, TRAIT, VOICE_TYPES, typeOf, TYPES, randomOf, reload, photosReady, BASE, COLORS, sizeOf:look => SIZE[look.size] * (look.beast !== "none" ? Math.max(.5, Creatures.tall(look.beast) / 236) : 1), OPTIONS, INK, list:() => lib, get, resolve, put, remove, nameError, random, complete, textColor, portrait, draw, poses:{idle, stand, seat, talk, walk, action, mix, ease}};
})();
