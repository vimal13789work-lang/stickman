"use strict";
/* कहानी: टेक्स्ट को लाइनों में पढ़ना, और हर लाइन का समय और जगह तय करना। */
const Story = (() => {
  // क्रम मायने रखता है: ज़्यादा खास शब्द पहले।
  const ACTIONS = [
    ["firebreath","आग उगलो",  /आग\s*(?:उगल|निकाल|फेंक)|breath.*fire|fire/i],
    ["magic",  "जादू करो",    /जादू|मंत्र|छड़ी\s*घुमा|magic|spell/i],
    ["bless",  "आशीर्वाद दो",  /आशीर्वाद|आशीष|वरदान|bless/i],
    ["arrow",  "तीर चलाओ",   /तीर|धनुष|बाण|arrow/i],
    ["swordfight","तलवार चलाओ", /तलवार|गदा|कुल्हाड़|भाला|sword/i],
    ["roar",   "दहाड़ो",      /दहाड़|गरज|गुर्रा|भौंक|म्याऊँ|हुंकार|roar|growl|bark/i],
    ["attack", "झपट्टा मारो",  /झपट|हमला|आक्रमण|टूट पड़|attack/i],
    ["wag",    "पूँछ हिलाओ",  /पूँछ|पूंछ|दुम|wag/i],
    ["vanish", "ग़ायब हो जाओ", /ग़ायब|गायब|अदृश्य|ओझल|vanish|disappear/i],
    ["cook",   "खाना बनाओ",  /(?:खाना|रोटी|चाय|सब्ज़ी)\s*(?:बना|पका|बेल)|पकाओ|पकाते|cook/i],
    ["sweep",  "झाड़ू लगाओ",  /झाड़|सफ़ाई|सफाई|पोछ|sweep|clean/i],
    ["drive",  "गाड़ी चलाओ",  /(?:गाड़ी|कार|ट्रक|बस|ऑटो|रिक्शा|ट्रैक्टर)\s*चला|ड्राइव|drive/i],
    ["cycle",  "साइकिल चलाओ", /साइकिल|साईकिल|साइकल|बाइक|मोटरसाइकिल|स्कूटर|स्कूटी|cycl|bike/i],
    ["type",   "कंप्यूटर चलाओ", /कंप्यूटर|कम्प्यूटर|लैपटॉप|टाइप|typing|laptop/i],
    ["photo",  "फ़ोटो खींचो", /फ़ोटो|फोटो|तस्वीर|photo/i],
    ["guitar", "गिटार बजाओ", /गिटार|सितार|guitar/i],
    ["flute",  "बाँसुरी बजाओ", /बाँसुरी|बांसुरी|flute/i],
    ["swim",   "तैरो",       /तैर|swim/i],
    ["climb",  "ऊपर चढ़ो",    /चढ़|climb/i],
    ["crawl",  "रेंगो",      /रेंग|घुटनों के बल|crawl/i],
    ["kneel",  "घुटनों पर बैठो", /घुटन|पैर\s*(?:पकड़|छू)|kneel/i],
    ["limp",   "लंगड़ाकर चलो", /लंगड़|लँगड़|limp/i],
    ["comfort","कंधे पर हाथ रखो", /दिलासा|सांत्वना|कंधे\s*पर\s*हाथ|सहला|comfort/i],
    ["thumbs", "शाबाशी दो",   /शाबाश|अँगूठ|अंगूठ|पीठ\s*थप|thumb/i],
    ["facepalm","सिर पकड़ो",  /सिर\s*(?:पकड़|पीट)|माथा|facepalm/i],
    ["ache",   "पेट पकड़ो",   /पेट|दर्द|कराह|भूख|pain|hungry/i],
    ["dizzy",  "चक्कर खाओ",  /चक्कर|dizzy/i],
    ["cough",  "खाँसो",      /खाँस|खांस|cough/i],
    ["sneeze", "छींको",      /छींक|sneez/i],
    ["shiver", "काँपो",      /काँप|कांप|ठिठुर|shiver/i],
    ["tired",  "थक जाओ",     /थक|हाँफ|हांफ|पसीन|tired/i],
    ["stretch","अंगड़ाई लो",  /अंगड़ा|अँगड़ा|जम्हा|stretch|yawn/i],
    ["knock",  "दरवाज़ा खटखटाओ", /खटखटा|दस्तक|दरवाज़ा\s*(?:खोल|बजा)|दरवाजा\s*(?:खोल|बजा)|knock/i],
    ["shout",  "चिल्लाओ",    /चिल्ला|चीख|ललकार|पुकार|shout|scream|yell/i],
    ["whisper","कान में कहो", /फुसफुसा|कान\s*में|whisper/i],
    ["beckon", "पास बुलाओ",  /बुला|beckon/i],
    ["stop",   "रुकने का इशारा करो", /रुक|रोक|ठहर|^stop/i],
    ["pray",   "प्रार्थना करो", /दुआ|प्रार्थना|पूजा|आरती|pray/i],
    ["proud",  "सीना तानो",   /(?:^|\s)सीना|घमंड|अकड़|गर्व|proud/i],
    ["akimbo", "कमर पर हाथ रखो", /कमर|akimbo/i],
    ["fold",   "हाथ बाँधो",   /हाथ\s*(?:बाँध|बांध)|arms? cross/i],
    ["tease",  "चिढ़ाओ",      /चिढ़ा|जीभ|tease/i],
    ["hide",   "छुप जाओ",    /छुप|छिप|hide/i],
    ["dig",    "खुदाई करो",   /खोद|खुदाई|फावड़|dig/i],
    ["push",   "धक्का दो",    /धक्क|धकेल|push/i],
    ["pull",   "खींचो",      /खींच|pull/i],
    ["throw",  "फेंको",      /फेंक|फ़ेंक|throw/i],
    ["write",  "लिखो",       /लिख|write/i],
    ["smile",  "मुस्कुराओ",   /मुस्कुर|मुस्करा|मुसकुर|smil/i],
    ["lookup", "ऊपर देखो",   /ऊपर\s*(?:की\s*ओर\s*|की\s*तरफ़\s*)?देख|look up/i],
    ["lookdown","सिर झुकाओ",  /नीचे\s*देख|सिर\s*झुका|नज़रें?\s*झुका|look down/i],
    ["sneak",  "दबे पाँव चलो", /दबे|चुपके|sneak/i],
    ["shake",  "हाथ मिलाओ",  /हाथ\s*मिला|handshake/i],
    ["yes",    "हाँ में सिर हिलाओ", /^हाँ|^हां|nod|^yes/i],
    ["no",     "ना में सिर हिलाओ", /^ना(\s|$)|^नहीं|^no$/i],
    ["hug",    "गले लगो",    /गले|लिपट|hug/i],
    ["run",    "दौड़ो",       /दौड़|भाग(?!\s*\d)|^run|running/i],
    ["fly",    "उड़ो",        /उड़|fly/i],
    ["fall",   "गिर जाओ",    /गिर|फिसल|बेहोश|लुढ़क|fall|faint/i],
    ["sleep",  "सो जाओ",     /^सो(\s|ना|ओ|ते|ता|ती|$)|नींद|लेट|sleep/i],
    ["kick",   "लात मारो",   /लात|किक|kick/i],
    ["punch",  "मुक्का मारो", /मुक्क|थप्पड़|लड़(?!क)|पिटाई|मारो$|मारते|मारकर|punch|slap|fight/i],
    ["sing",   "गाना गाओ",   /गाना|^गा|sing/i],
    ["phone",  "फ़ोन करो",    /फ़ोन|फोन|phone/i],
    ["read",   "पढ़ो",        /पढ़|read/i],
    ["eat",    "खाओ",        /^खा|खाना|खाते|खाकर|^eat|eating/i],
    ["drink",  "पियो",       /(?:^|\s)पी(?!छ|ठ|ट)|पिय|drink/i],
    ["salute", "सलाम करो",   /सलाम|सैल्यूट|salute/i],
    ["bow",    "झुको",       /झुक|bow/i],
    ["shrug",  "कंधे उचकाओ", /कंधे|shrug/i],
    ["surprise","चौंको",     /चौंक|हैरान|आश्चर्य|दंग|surpris|shock/i],
    ["scared", "डरो",        /डर|घबरा|सहम|scared|afraid/i],
    ["shy",    "शरमाओ",      /शरम|शर्म|shy/i],
    ["spin",   "गोल घूमो",   /घूम|spin/i],
    ["yoga",   "योग करो",    /योग|yoga/i],
    ["squat",  "कसरत करो",   /कसरत|व्यायाम|exercise/i],
    ["selfie", "सेल्फ़ी लो",   /सेल्फ|selfie/i],
    ["bat",    "बल्ला चलाओ", /बल्ला|बैटिंग|\bbat/i],
    ["drum",   "ढोल बजाओ",   /ढोल|drum/i],
    ["victory","जीत मनाओ",   /जीत|जश्न|झूम|मुट्ठी|victory|celebrat/i],
    ["search", "इधर उधर देखो", /इधर|ढूँढ|ढूंढ|खोज|तलाश|झाँक|झांक|search|look around/i],
    ["wave",   "हाथ हिलाओ",  /हाथ\s*हिला|wave/i],
    ["namaste","नमस्ते",     /नमस्ते|प्रणाम|हाथ\s*जोड़|namaste/i],
    ["enter",  "अंदर आओ",   /अंदर|अन्दर|प्रवेश|प्रकट|enter|appear/i],
    ["exit",   "बाहर जाओ",  /बाहर|चला जा|चली जा|निकल|exit|leaves?$/i],
    ["near",   "पास आओ",    /पास|करीब|क़रीब|नज़दीक|near/i],
    ["far",    "दूर जाओ",   /दूर|far/i],
    ["jump",   "कूदो",      /कूद|उछल|jump/i],
    ["sit",    "बैठो",      /बैठ|sit/i],
    ["stand",  "खड़े हो",    /खड़|उठ(?!ा)|stand/i],
    ["dance",  "नाचो",      /नाच|डांस|डाँस|dance/i],
    ["clap",   "ताली बजाओ", /ताली|clap/i],
    ["think",  "सोचो",      /सोच|याद|think/i],
    ["laugh",  "हँसो",      /हँस|हंस|ठहाक|खिलखिला|laugh/i],
    ["cry",    "रोओ",       /^रो|रोना|रोते|रोकर|आँसू|आंसू|सिसक|दुखी|उदास|cry|sad/i],
    ["angry",  "गुस्सा",     /गुस्स|ग़ुस्स|नाराज़|नाराज|क्रोध|डाँट|डांट|angry/i],
    ["point",  "इशारा करो",  /इशारा|point/i],
    ["catch",  "पकड़ो",      /पकड़|लपक|catch/i],
    ["lift",   "उठाओ",      /उठा|lift/i],
    ["give",   "कुछ दो",     /^(?:कुछ\s)?दो$|दे\s*(?:दो|ता|ते|ती|कर)|देते|देकर|थमा|सौंप|give/i],
    ["walk",   "चलो",       /चल|टहल|टेक|walk/i],
  ];
  const SCENES = [
    ["bedroom","सोने का कमरा", /सोने\s*का|बेडरूम|बिस्तर|bedroom/i],
    ["thana","थाना",    /थान[ाे]|पुलिस\s*(?:स्टेशन|चौकी)|police/i],
    ["airport","हवाई अड्डा", /हवाई|एयरपोर्ट|airport/i],
    ["roof","छत",       /छत(?!री)|roof|terrace/i],
    ["dhaba","ढाबा",    /ढाब|चाय\s*की|रेस्टोरेंट|रेस्तराँ|रेस्तरां|होटल|कैफ़े|कैफे|restaurant|hotel|cafe/i],
    ["bank","बैंक",     /बैंक|bank/i],
    ["library","लाइब्रेरी", /लाइब्रेरी|पुस्तकालय|library/i],
    ["court","अदालत",   /अदालत|कचहरी|कोर्ट|court/i],
    ["jail","जेल",      /जेल|कारागार|हवालात|jail|prison/i],
    ["haunted","भूतिया हवेली", /भूत|हवेली|खंडहर|कब्रिस्तान|क़ब्रिस्तान|श्मशान|haunt|ghost|graveyard/i],
    ["palace","महल",    /महल|दरबार|राजमहल|क़िल|किला|किले|palace|castle/i],
    ["jungle","जंगल",   /जंगल|वन$|वन\s|jungle|forest/i],
    ["river","नदी",     /नदी|तालाब|झील|नहर|घाट|पुल|झरन|river|lake|bridge/i],
    ["farm","खेत",      /खेत|खलिहान|farm|field/i],
    ["cave","गुफा",     /गुफा|गुफ़ा|सुरंग|cave|tunnel/i],
    ["fair","मेला",     /मेल[ाे](?:\s|$)|झूल[ाे]|सर्कस|fair|circus|carnival/i],
    ["gym","जिम",       /जिम|अखाड़|gym/i],
    ["bus","बस स्टॉप",  /(?:^|\s)बस(?:\s|$)|बस\s*(?:स्टॉप|अड्ड)|bus/i],
    ["school","स्कूल",  /स्कूल|क्लास|कक्षा|कॉलेज|पाठशाला|school|college|class/i],
    ["temple","मंदिर",  /मंदिर|मन्दिर|मस्जिद|गुरुद्वार|चर्च|आश्रम|temple/i],
    ["market","बाज़ार", /बाज़ार|बाजार|दुकान|मॉल|मंडी|market|shop|mall/i],
    ["beach","समुद्र",  /समुद्र|बीच|beach|sea/i],
    ["hills","पहाड़",   /पहाड़|पर्वत|चोटी|घाटी|hill|mountain/i],
    ["village","गाँव",  /गाँव|गांव|चौपाल|झोपड़|आँगन|आंगन|कुआ|कुएँ|village/i],
    ["office","ऑफ़िस",  /ऑफ़िस|ऑफिस|दफ़्तर|दफ्तर|कंपनी|मीटिंग|office/i],
    ["hospital","अस्पताल", /अस्पताल|क्लिनिक|दवाख़ान|hospital|clinic/i],
    ["ground","मैदान",  /मैदान|स्टेडियम|ground/i],
    ["station","रेलवे स्टेशन", /स्टेशन|रेल|ट्रेन|प्लेटफ़ॉर्म|प्लेटफॉर्म|station|train/i],
    ["kitchen","रसोई",  /रसोई|किचन|kitchen/i],
    ["desert","रेगिस्तान", /रेगिस्तान|desert/i],
    ["space","अंतरिक्ष", /अंतरिक्ष|चाँद पर|space/i],
    ["stage","स्टेज",   /स्टेज|मंच|थिएटर|शादी|मंडप|stage|theat/i],
    ["park", "पार्क", /पार्क|बाग|बगीच|गार्डन|पेड़|मोहल्ल|park|garden/i],
    ["home", "घर",   /घर|कमर[ाे]|बैठक|हॉल|room|home|house/i],
    ["road", "सड़क",  /सड़क|रोड|शहर|गली|रास्त|चौराह|हाईवे|road|street|city/i],
    ["night","रात",  /^(?:आधी\s|काली\s|अँधेरी\s|अंधेरी\s|डरावनी\s)?रात$|चाँदनी|night/i],
    ["plain","सादा", /सादा|खाली|plain/i],
  ];
  // मान = चलने की रफ़्तार
  const MOVES = {walk:230, near:230, far:230, enter:230, exit:230, run:520, sneak:110, hug:230, cycle:330, drive:430, crawl:70, limp:110, swim:150};
  // हर लाइन और जगह की बाकी सेटिंग। टेक्स्ट में ऐसे लिखी जाती हैं: [भाव: खुश] [रुको: 1]
  const LINE = {
    mood: ["भाव", [["happy","खुश"],["sad","उदास"],["angry","गुस्सा"],["surprise","हैरान"],["scared","डरा हुआ"],["shy","शरमाया"],["love","प्यार"],["sleep","नींद"],["wink","आँख मारना"],["laugh","हँसता हुआ"],["cry","रोता हुआ"]]],
    tone: ["लहजा", [["shout","चिल्लाकर"],["whisper","फुसफुसाकर"],["slow","धीरे धीरे"],["fast","जल्दी जल्दी"],["soft","प्यार से"],["angry","गुस्से से"],["cry","रोते हुए"],["laugh","हँसते हुए"],["scared","डरते हुए"],["proud","अकड़कर"]]],
    cam:  ["कैमरा", [["in","पास"],["face","चेहरे पर"],["out","धीरे धीरे पास"],["pan","एक तरफ़ से दूसरी"],["shake","हिलता हुआ"],["tilt","तिरछा"],["still","स्थिर"]]],
    mark: ["निशान", [["q","सवाल"],["ex","चौंकना"],["idea","आइडिया"],["heart","दिल"],["note","संगीत"],["zzz","खर्राटे"],["anger","गुस्से का"],["sweat","पसीना"]]],
    fx:   ["असर", [["confetti","कंफ़ेटी"],["fireworks","आतिशबाज़ी"],["hearts","दिलों की बारिश"],["boom","धमाका"],["speed","रफ़्तार की लकीरें"],["flash","फ़्लैश"],["sparkle","जादुई चमक"],["smoke","धुआँ"]]],
    sfx:  ["साउंड", [["ding","घंटी"],["clap","तालियाँ"],["boing","उछाल"],["boom","धमाका"],["horn","हॉर्न"],["whistle","सीटी"],["roll","ड्रम रोल"],["pop","पॉप"],["knock","दस्तक"],["bird","चिड़िया"],["ring","फ़ोन की घंटी"],["thunder","बिजली"],["fail","हार की धुन"],["tada","जीत की धुन"],["whoosh","सर्र"],["heart","धड़कन"],["roar","दहाड़"],["magic","जादू"],["fire","आग"]]],
    pause:["रुको", "num", 0, 5], rate:["रफ़्तार", "num", .5, 2], vol:["ज़ोर", "num", 0, 2],
    mute: ["बंद", [["1","हाँ"]]],
  };
  const PLACE = {
    weather:["मौसम", [["rain","बारिश"],["storm","तूफ़ान"],["snow","बर्फ़"],["leaves","पत्ते"],["fog","कोहरा"],["petals","फूल"]]],
    light:  ["रोशनी", [["morning","सुबह"],["noon","दोपहर"],["evening","शाम"],["night","रात"],["dark","अँधेरा"]]],
    trans:  ["बदलाव", [["fade","धीरे से"],["iris","गोल घेरा"],["slide","पर्दा"],["white","सफ़ेद चमक"]]],
  };
  // लहजा: आवाज़ की रफ़्तार, पिच और ज़ोर पर असर, और चेहरा
  const TONE = {shout:{rate:1.05, pitch:1.05, vol:1.7}, whisper:{rate:.92, pitch:1, vol:.6, vfx:"whisper"}, slow:{rate:.78}, fast:{rate:1.28}, soft:{rate:.93, pitch:1.03, vol:.85, mood:"happy"}, angry:{rate:1.1, pitch:.96, vol:1.35, mood:"angry"}, cry:{rate:.86, pitch:1.04, vol:.9, mood:"cry"}, laugh:{rate:1.08, pitch:1.05, vol:1.1, mood:"laugh"}, scared:{rate:1.12, pitch:1.07, vol:.85, mood:"scared"}, proud:{rate:.9, pitch:.95, vol:1.15}};
  const LEAD = .12; // लाइन शुरू होने के कितनी देर बाद बोलना शुरू हो

  // "ड़" दो तरह से टाइप होता है; NFC दोनों को एक जैसा कर देता है।
  const nfc = s => String(s).normalize("NFC");
  for (const l of [ACTIONS, SCENES]) for (const a of l) a[2] = new RegExp(nfc(a[2].source), "i");
  const find = (list, text) => list.find(a => a[2].test(nfc(text)));
  const label = (list, id) => (list.find(a => a[0] === id) || [])[1];

  /* लिस्ट का हूबहू शब्द न हो तो भी मतलब समझने की कोशिश: "दोपहर का समय", "[गुस्से में चिल्लाते हुए]", "[रोशनी: धूप]"।
     MEAN = {सेटिंग: [[मान, पहचान]]}; KEYS = सेटिंग के दूसरे नाम */
  const MEAN = {
    light: [["noon", /दोपहर|दुपहर|noon/i], ["morning", /सुबह|सवेर|भोर|तड़के|सूर्योदय|morning/i], ["evening", /शाम(?!िल)|संध्या|साँझ|सांझ|सूर्यास्त|गोधूलि|evening|sunset/i], ["dark", /अँधेर|अंधेर|dark/i], ["night", /रात|चाँदनी|चांदनी|night/i], ["noon", /धूप|दिन|\bday\b/i]],
    weather: [["storm", /तूफ़ान|तूफान|आँधी|आंधी|बिजली कड़क|storm/i], ["rain", /बारिश|बरसात|बूँद|बूंद|rain/i], ["snow", /बर्फ़|बर्फ|हिमपात|snow/i], ["fog", /कोहर|धुंध|धुआँ|धुआं|fog|mist/i], ["leaves", /पतझड़|पत्त/i], ["petals", /फूलों की|वसंत|बसंत/i]],
    tone: [["whisper", /फुसफुसा|दबी आवाज़|दबी ज़ुबान|whisper/i], ["shout", /चिल्ला|चीख|ज़ोर से|जोर से|ऊँची आवाज़|ललकार|shout/i], ["cry", /रोते|रोकर|रुआँस|रुआंस|सिसक|crying/i], ["laugh", /हँसते|हंसते|हँसकर|हंसकर|मज़ाक|laughing/i], ["angry", /गुस्से|ग़ुस्से|नाराज़|डाँट|डांट|angrily/i], ["scared", /डरते|डरकर|घबरा|सहम|काँपती|कांपती/i], ["proud", /अकड़|घमंड|रौब|गर्व/i], ["soft", /प्यार से|नरमी|दुलार|softly/i], ["fast", /जल्दी|तेज़ी से|हड़बड़ा|fast/i], ["slow", /धीरे|धीमी|रुक-रुक|slow/i]],
    mood: [["laugh", /हँस|हंस|ठहाक/i], ["happy", /खुश|ख़ुश|मुस्कु|मुस्कर|प्रसन्न|उत्साह|happy|excited/i], ["cry", /रोते|रोता|रोती|आँसू|आंसू/i], ["sad", /उदास|दुख|निराश|मायूस|परेशान|चिंत|sad|worried/i], ["angry", /गुस्स|ग़ुस्स|नाराज़|क्रोध|चिढ़|angry/i], ["surprise", /हैरान|चौंक|आश्चर्य|दंग|surpris|shock/i], ["scared", /डर|घबरा|सहम|भयभीत|scared|afraid/i], ["shy", /शरम|शर्म|झेंप|shy/i], ["love", /प्यार|प्रेम|love/i], ["sleep", /नींद|उनींद|थक|sleepy/i], ["wink", /आँख मार|आंख मार|शरारत|wink/i]],
    cam: [["face", /चेहर|क्लोज़|क्लोज|close/i], ["out", /धीरे धीरे पास|ज़ूम|जूम|zoom/i], ["pan", /एक तरफ़|घूमता|pan/i], ["shake", /हिल|काँप|shak/i], ["tilt", /तिरछ|tilt/i], ["still", /स्थिर|दूर|पूरा|wide|still/i], ["in", /पास|near/i]],
    mark: [["q", /सवाल|प्रश्न|\?/i], ["idea", /आइडिया|विचार|बल्ब|idea/i], ["heart", /दिल|प्यार|heart/i], ["note", /संगीत|गाना|music/i], ["zzz", /खर्राट|नींद|zzz/i], ["anger", /गुस्स/i], ["sweat", /पसीन|घबरा|sweat/i], ["ex", /चौंक|हैरान|!/i]],
    fx: [["fireworks", /आतिश|पटाख|firework/i], ["hearts", /दिल|heart/i], ["boom", /धमाक|विस्फोट|boom|blast/i], ["speed", /रफ़्तार|तेज़|speed/i], ["flash", /फ़्लैश|फ्लैश|चमक|flash/i], ["sparkle", /जादू|सितारे|magic|spark/i], ["smoke", /धुआँ|धुआं|smoke/i], ["confetti", /कंफ़ेटी|कंफेटी|जश्न|confetti/i]],
    sfx: [["roar", /दहाड़|गुर्रा|roar/i], ["magic", /जादू|magic/i], ["fire", /आग|fire/i], ["ring", /फ़ोन|फोन|मोबाइल|ring/i], ["clap", /ताल|clap|applause/i], ["knock", /दस्तक|खटखट|दरवाज़|दरवाजा|knock/i], ["thunder", /बिजली|गरज|कड़क|thunder/i], ["boom", /धमाक|विस्फोट|गोली|बम|boom/i], ["horn", /हॉर्न|हार्न|गाड़ी|horn/i], ["whistle", /सीटी|whistle/i], ["roll", /ड्रम|ढोल|नगाड़|drum/i], ["bird", /चिड़िय|पक्षी|कोयल|मुर्ग|bird/i], ["tada", /जीत|शहनाई|tada|win/i], ["fail", /हार की|fail/i], ["heart", /धड़कन|heartbeat/i], ["whoosh", /सर्र|हवा|whoosh/i], ["boing", /उछाल|boing/i], ["pop", /पॉप|pop/i], ["ding", /घंट|डिंग|ding|bell/i]],
    trans: [["fade", /धीरे|फ़ेड|फेड|fade/i], ["iris", /गोल/i], ["slide", /पर्द|slide/i], ["white", /सफ़ेद|सफेद|white/i]],
  };
  for (const k in MEAN) for (const x of MEAN[k]) x[1] = new RegExp(nfc(x[1].source), "i");
  const KEYS = Object.fromEntries(Object.entries({mood:"भाव मूड इमोशन भावना चेहरा mood emotion", tone:"लहजा आवाज़ आवाज स्वर टोन अंदाज़ अंदाज tone voice", cam:"कैमरा शॉट camera", mark:"निशान", fx:"असर इफ़ेक्ट इफेक्ट effect", sfx:"साउंड ध्वनि साउंड_इफ़ेक्ट sound sfx", pause:"रुको विराम ठहराव pause", mute:"बंद", rate:"रफ़्तार रफ्तार गति speed", vol:"ज़ोर वॉल्यूम volume", light:"रोशनी समय वक़्त वक्त पहर टाइम प्रकाश time light", weather:"मौसम weather", trans:"बदलाव ट्रांज़िशन transition", action:"एक्शन ऐक्शन action", scene:"जगह स्थान लोकेशन सीन place location"}).flatMap(([k, v]) => v.split(" ").map(w => [nfc(w).toLowerCase().replace("_", " "), k])));
  const mean = (k, text) => { const l = MEAN[k] && MEAN[k].find(x => x[1].test(nfc(text))); return l ? l[0] : ""; };
  // जो शब्द ऐप नहीं समझा और उपयोगकर्ता ने एक बार बता दिया, वो हमेशा के लिए याद
  let taught = {}; try { taught = JSON.parse(localStorage.getItem("stickman-words")) || {}; } catch {}
  const tidyWord = w => nfc(w).trim().toLowerCase();
  function teach(word, k, v){ taught[tidyWord(word)] = [k, v]; try { localStorage.setItem("stickman-words", JSON.stringify(taught)); } catch {} }
  const known = w => taught[tidyWord(w)] || null;

  // [भाव: खुश] जैसी सेटिंग निकालकर अलग करता है; जो दूसरी तरफ़ की हो (जैसे डायलॉग पर [समय: दोपहर]) वो far में जाती है
  function takeExtras(line, spec, out, far){
    return line.replace(/\[\s*([^\]:：]+)[:：]\s*([^\]]+)\]/g, (all, k, v) => {
      const key = KEYS[tidyWord(k)]; v = v.trim(); if (!key) return `[${v}]`;
      const d = spec[key], o0 = LINE[key] || PLACE[key];
      if (!d){ if (key === "action" || key === "scene" || !far) return `[${v}]`; const id = o0 && o0[1] !== "num" ? ((o0[1].find(x => nfc(x[1]) === v || x[0] === v) || [])[0] || mean(key, v)) : ""; if (id) far[key] = id; return id ? " " : `[${v}]`; }
      if (d[1] === "num"){ const n = parseFloat(v); if (n >= d[2] && n <= d[3]) out[key] = n; else if (key === "rate" || key === "vol"){ const m = mean("tone", v); if (m) out.tone = m; } else if (key === "pause") out.pause = 1; }
      else { const t = known(v), o = d[1].find(x => nfc(x[1]) === v || x[0] === v), id = o ? o[0] : t && t[0] === key ? t[1] : mean(key, v); if (id) out[key] = id; else if (/^(?:सामान्य|साफ़|साफ|नॉर्मल|normal|कोई नहीं|नहीं)$/i.test(v)){} else return `[${v}]`; }
      return " ";
    });
  }
  // खुले ब्रैकेट वाला एक शब्द या वाक्यांश: क्या क्या मतलब निकला
  function read1(text, it, far){
    const t = known(text), exact = ACTIONS.find(a => nfc(a[1]) === text.trim()); let hit = false;
    const set = (o, k, v) => { if (v && !o[k]) o[k] = v; if (v) hit = true; };
    if (t){ set(["light", "weather", "scene", "trans"].includes(t[0]) ? far : it, ...t); return true; }
    if (exact){ set(it, "action", exact[0]); return true; }
    // "रुको 2 सेकंड"
    const p = text.match(/^(?:(?:रुको|रुककर|विराम|pause)\s*)?(\d+(?:\.\d+)?)\s*(?:सेकंड|सेकेंड|sec)|^(?:रुको|रुककर|विराम|pause)$/i); if (p){ set(it, "pause", Math.min(5, +p[1] || 1)); return true; }
    const f = find(ACTIONS, text.trim()); if (f) set(it, "action", f[0]);
    if (it.who){ set(it, "tone", mean("tone", text)); set(it, "mood", mean("mood", text)); }
    if (!hit){ set(far, "light", mean("light", text)); set(far, "weather", mean("weather", text)); const s = find(SCENES, text.trim()); if (s && !hit) set(far, "scene", s[0]); }
    if (!hit) set(it, "sfx", mean("sfx", text)); if (!hit) set(it, "cam", /कैमरा|शॉट|ज़ूम|camera|shot|zoom/i.test(text) ? mean("cam", text) || "in" : "");
    // "उसकी तरफ़ देखकर", "जवाब देते हुए": दिखाने को कुछ खास नहीं, पर समझ आ गया
    if (!hit && /देख|बोल|कह|पूछ|जवाब|सुन|मुड़|look|ask|repl|say|turn/i.test(text)){ if (/पूछ|ask/i.test(text) && !it.mark) it.mark = "q"; hit = true; }
    return hit;
  }
  const putExtras = (it, spec) => Object.entries(spec).map(([k, d]) => it[k] === undefined || it[k] === "" ? "" : ` [${d[0]}: ${d[1] === "num" ? it[k] : label(d[1], it[k])}]`).join("");
  // WhatsApp से कॉपी की हुई चैट में हर लाइन के आगे तारीख और समय होता है
  const chat = l => l.replace(/^\[?\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4},?\s+\d{1,2}:\d{2}(?::\d{2})?\s*(?:[ap]\.?m\.?)?\]?\s*(?:-\s*)?(?=[^:]{1,24}:)/i, "");
  // राजू ने कहा, "नमस्ते" जैसी सादी कहानी
  function prose(l){
    const m = l.match(/^(.*?)["“]([^"”]+)["”]\s*(.*)$/); if (!m) return null;
    const w = m[1].match(/([^\s,।]+)\s+(?:ने\s+(?:\S+\s+(?:से|को)\s+)?|\S+\s+से\s+)?(?:कहा|बोला|बोली|बोले|पूछा|चिल्लाया|चिल्लाई|जवाब दिया)\s*(?:कि)?\s*[,:：-]?\s*$/);
    if (!w) return null;
    const out = [], rest = m[1].slice(0, w.index).trim();
    if (rest) out.push({type:"line", who:"", say:rest, action:""});
    out.push({type:"line", who:w[1], say:m[2].trim(), action:""});
    const tail = m[3].replace(/^[।,.\s]+/, ""); if (tail) out.push(...(prose(tail) || [{type:"line", who:"", say:tail, action:""}]));
    return out;
  }

  // AI के जवाब में कोड ब्लॉक, बोल्ड, नंबर और "राजू (हँसते हुए):" जैसी चीज़ें आ जाती हैं
  function tidy(text){
    const block = [...text.matchAll(/```[^\n]*\n([\s\S]*?)(?:```|$)/g)].map(m => m[1]).join("\n");
    return (block.trim() ? block : text).split(/\r?\n/).map(l => l.replace(/\*\*|__|`/g, "").replace(/^\s*(?:#{1,6}\s+|>\s*|[-*•]\s+|\d{1,3}[.)]\s+)+/, "").replace(/^\s*([^:：\[\]()]{1,24}?)\s*\(([^)]{1,40})\)\s*[:：]\s*(.*)$/, (all, n, how, rest) => { const a = !/\[/.test(rest) && find(ACTIONS, how); return `${n}: ${rest}${a ? ` [${a[1]}]` : ""}`; }))
      .filter(l => !/^\s*(?:-{3,}|={3,})\s*$/.test(l) && !/^\s*(?:शीर्षक|टाइटल|title|म्यूज़िक|रूप)\s*[:：]/i.test(nfc(l)) && !/^\s*[\[(]?\s*(?:भाग|part)\s*[\d०-९]+\s*[\])]?\s*(?:[:：-].*)?$/i.test(l)).join("\n");
  }

  // लाइन के तीन प्रकार: {type:"scene"}, {type:"cast"} (चुपचाप खड़े किरदार), {type:"line"}
  function parse(text){
    const items = [];
    for (const raw of tidy(nfc(text)).split(/\r?\n/)){
      let line = chat(raw.trim()); if (!line) continue;
      const story = prose(line); if (story){ items.push(...story); continue; }
      const place = {}, l0 = takeExtras(line, PLACE, place).trim();
      const sc = l0.match(/^\[?\s*(?:सीन|दृश्य|जगह|स्थान|लोकेशन|scene|location)\s*(?:\d+|[०-९]+)?\s*[:：-]\s*(.+?)\]?$/i);
      if (sc){
        // "सीन: घर, दोपहर" में जगह भी है और समय भी। सिर्फ़ "सीन: दोपहर" हो तो जगह वही रहती है जो पहले थी
        const text = sc[1].replace(/[\[\]]/g, " ").trim(), t = known(text), last = items.filter(i => i.type === "scene").pop(); if (t && t[0] !== "scene" && !place[t[0]]) place[t[0]] = t[1];
        const f = t && t[0] === "scene" ? [t[1]] : find(SCENES, text) || (/वही|same/i.test(text) && last ? [last.scene] : null);
        for (const k of ["light", "weather"]) if (!place[k] && !(f && f[0] === "night" && k === "light")){ const v = mean(k, text); if (v) place[k] = v; }
        const got = f || Object.keys(place).some(k => k !== "unknown") || /^(?:अगल|कुछ\s|थोड़ी\s|बाद)/.test(text);
        items.push({type:"scene", scene:f ? f[0] : last ? last.scene : got ? "park" : "plain", ...(got ? {} : {unknown:text}), ...place}); continue;
      }
      const ca = line.match(/^(?:किरदार|cast)\s*[:：]\s*(.+)$/i);
      if (ca){ items.push({type:"cast", names:ca[1].split(/[,،]/).map(s => s.trim()).filter(Boolean)}); continue; }
      let who = "";
      const m = line.match(/^([^:：\[\]|।!?]{1,24})[:：]\s*(.*)$/);
      if (m && !(/\d\s*$/.test(m[1]) && /^\d/.test(m[2]))) { who = m[1].trim(); line = m[2]; }
      const acts = [], more = {}, far = {}; line = takeExtras(line, LINE, more, far);
      line = line.replace(/\[([^\]]*)\]/g, (_, a) => { acts.push(a); return " "; });
      const bar = line.indexOf("|");
      if (bar >= 0){ acts.push(line.slice(bar + 1)); line = line.slice(0, bar); }
      const it = {type:"line", who, say:line.replace(/\s+/g, " ").trim(), action:"", ...more};
      for (const a of acts) if (a.trim() && !read1(a.trim(), it, far)){
        // पूरा न समझे तो टुकड़ों में: "आँगन में, उदास होकर"
        const bits = a.split(/[,،;/]|\s+और\s+/).filter(x => x.trim()); if (!(bits.length > 1 && bits.map(x => read1(x.trim(), it, far)).some(Boolean))) it.unknown = a.trim();
      }
      // डायलॉग पर लिखा समय, मौसम या जगह सीन पर लगता है
      if (Object.keys(far).length){
        const last = items.map(i => i.type).lastIndexOf("scene"), sc = items[last], used = items.slice(last + 1).some(i => i.type === "line");
        if (sc && !used) Object.assign(sc, far); else if (!sc || Object.keys(far).some(k => sc[k] !== far[k])) items.push({type:"scene", scene:"park", ...(sc ? {scene:sc.scene, weather:sc.weather, light:sc.light, ...(far.scene ? {} : {bg:sc.bg})} : {}), ...far});
        for (const i of items) if (i.type === "scene") for (const k in i) if (i[k] === undefined) delete i[k];
      }
      if (!who && !it.say && !it.action && !it.unknown && !it.sfx && !it.fx) continue; // पूरी लाइन सिर्फ़ [दोपहर] थी
      items.push(it);
    }
    return items;
  }
  // पहले से सेव कहानी में जो शब्द तब समझ नहीं आए थे, उन्हें नई समझ से फिर पढ़ता है
  function heal(items){
    let place = null, n = 0;
    for (const it of items){
      if (it.type === "scene"){
        if (it.unknown){ const p = parse("सीन: " + it.unknown).find(i => i.type === "scene"); if (p && !p.unknown){ if (it.scene === "plain") it.scene = find(SCENES, it.unknown) ? p.scene : place ? place.scene : "park"; for (const k of ["light", "weather"]) if (p[k] && !it[k]) it[k] = p[k]; delete it.unknown; n++; } }
        place = it;
      } else if (it.type === "line" && it.unknown){
        const all = parse(`${it.who || "राजू"}: क [${it.unknown}]`), l = all.find(i => i.type === "line"), s = all.find(i => i.type === "scene"); if (!l || l.unknown) continue;
        for (const k of ["action", "mood", "tone", "mark", "sfx", "fx", "cam", "pause"]) if (l[k] && !it[k]) it[k] = l[k]; if (s && place) for (const k of ["light", "weather"]) if (s[k] && !place[k]) place[k] = s[k]; delete it.unknown; n++;
      }
    }
    return n;
  }
  function stringify(items){
    return items.map(it => {
      if (it.type === "scene") return "सीन: " + (it.unknown || label(SCENES, it.scene)) + putExtras(it, PLACE);
      if (it.type === "cast") return "किरदार: " + it.names.join(", ");
      const act = it.action ? label(ACTIONS, it.action) : it.unknown;
      return (it.who ? it.who + ": " : "") + it.say + (act ? ` [${act}]` : "") + putExtras(it, LINE);
    }).join("\n");
  }
  const names = items => {
    const out = new Set();
    for (const it of items) if (it.type === "line" && it.who) out.add(it.who);
    for (const it of items) if (it.type === "cast") it.names.forEach(n => out.add(n));
    return [...out];
  };

  // clipOf(item) आवाज़ लौटाता है ({dur, env, buffer}) या null; आवाज़ हो तो समय उसी से तय होता है।
  // हर सीन में सिर्फ़ वही किरदार दिखते हैं जो उसमें बोलते हैं या "किरदार:" लाइन में हैं।
  // पहले सीन से ऊपर लिखी "किरदार:" लाइन वाले पूरी कहानी में रहते हैं।
  function timeline(items, {W, H, cast, clipOf, speed = 1, intro = 0, outro = 0, tail = .5}){
    const all = names(items), u = Math.min(W / 1280, 1), lo = 90, hi = W - 90, off = 160;
    const start = items.findIndex(b => b.type === "scene"), always = start > 0 ? names(items.slice(0, start).filter(b => b.type === "cast")) : [];
    let t = intro, place = {scene:"plain"}, fresh = true, who = [], st = {}, size = 1, home; const beats = [];
    const enter = from => {
      let to = items.findIndex((b, i) => i > from && b.type === "scene"); if (to < 0) to = items.length;
      const here = items.slice(from < 0 ? 0 : from, to); who = [...new Set([...names(here), ...always])];
      const n = who.length, gap = Math.min(W / (n + .4), 420 * Math.max(u, .75));
      size = (H > W ? 1.05 : 1.25) * (n > 3 ? .8 : 1) * (n > 5 ? .8 : 1); home = i => W / 2 + (i - (n - 1) / 2) * gap; st = {};
      who.forEach((k, i) => {
        const first = here.find(b => b.type === "line" && b.who === k && !b.mute), right = home(i) >= W / 2 && n > 1;
        st[k] = {x: first && first.action === "enter" ? (right ? W + off : -off) : home(i), sit:false};
      });
    };
    if (start !== 0) enter(-1);
    items.forEach((b, index) => {
      if (b.type === "scene"){ place = b; fresh = true; enter(index); }
      if (b.type !== "line" || !(b.who || b.say) || b.mute) return;
      const clip = b.say && clipOf ? clipOf(b) : null;
      const talk = !b.say ? 0 : clip ? clip.dur : Math.max(1.3, [...b.say].length * .085 / (speed * (b.rate || 1) * (TONE[b.tone]?.rate || 1)));
      const from = {}, sit0 = {}, act0 = b.who ? b.action : "";
      who.forEach(k => { from[k] = st[k].x; sit0[k] = st[k].sit; });
      if (b.who){
        const me = st[b.who], i = who.indexOf(b.who);
        const others = who.filter(k => k !== b.who && st[k].x > 0 && st[k].x < W);
        const near = others.sort((p, q) => Math.abs(st[p].x - me.x) - Math.abs(st[q].x - me.x))[0];
        const side = near ? Math.sign(st[near].x - me.x) || 1 : (me.x > W / 2 ? -1 : 1);
        const minGap = 150 * size, step = 260 * Math.max(u, .7);
        if (act0 === "hug" && near) me.x = st[near].x - side * 52 * size;
        else if (act0 === "near" && near) me.x = st[near].x - side * minGap;
        else if (act0 === "far") me.x -= side * step;
        else if (act0 === "exit") me.x = me.x < W / 2 ? -off : W + off;
        else if (act0 === "enter") me.x = home(i);
        else if (["walk", "near", "run", "sneak", "cycle", "drive", "crawl", "limp", "swim"].includes(act0)){
          const room = near ? Math.abs(st[near].x - me.x) - minGap : 1e9;
          me.x += room >= step ? side * step : -side * step;
        }
        if (act0 && act0 !== "exit" && MOVES[act0]) me.x = Math.max(lo, Math.min(hi, me.x));
        if (act0 === "sit") me.sit = true;
        else if (["stand", "jump", "dance", "kick", "fall", "sleep", "fly", "spin", "yoga", "squat", "victory", "climb", "push", "pull", "dig", "sweep", "kneel", "shout", "hide"].includes(act0) || MOVES[act0]) me.sit = false;
      }
      const dist = b.who ? Math.abs(st[b.who].x - from[b.who]) : 0;
      const act = act0 ? (MOVES[act0] ? Math.max(.6, dist / MOVES[act0]) : 2) : 0;
      const dur = Math.max(talk + LEAD, act + (act0 === "hug" ? 1 : 0)) + .45 + (b.pause || 0), to = {}, sit1 = {};
      who.forEach(k => { to[k] = st[k].x; sit1[k] = st[k].sit; });
      beats.push({index, who:b.who, say:b.say, action:act0, item:b, place, first:fresh, size, clip, t0:t, dur, talk, act, from, to, sit0, sit1});
      t += dur; fresh = false; if (act0 === "vanish") st[b.who].x = -off;
    });
    return {beats, names:all, cast:all.map((k, i) => cast(k, i)), intro, end:t, total:beats.length ? t + tail + outro : 0, W, H};
  }
  return {heal, TONE, MEAN, mean, teach, LINE, PLACE, ACTIONS, SCENES, MOVES, LEAD, nfc, label, parse, stringify, names, timeline};
})();
