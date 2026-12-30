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
    ["football","फुटबॉल खेलो", /फ[ु]?़?ु?टबॉल|फुटबाल|soccer|football/i],
    ["dribble","बास्केटबॉल खेलो", /बास्केटबॉल|basketball|dribbl/i],
    ["bike",   "बाइक चलाओ",  /बाइक|मोटरसाइकिल|मोटर साइकिल|स्कूटर|स्कूटी|motorcycle|motorbike/i],
    ["row",    "नाव चलाओ",   /(?:नाव|नौका)\s*(?:चला|खे)|चप्पू|rowing/i],
    ["skate",  "स्केटबोर्ड चलाओ", /स्केट|skate/i],
    ["cycle",  "साइकिल चलाओ", /साइकिल|साईकिल|साइकल|cycl|bike/i],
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
    ["transform","रूप बदलो",  /रूप\s*बदल|transform/i],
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
    ["hurt",   "चोट खाओ",   /चोट|घायल|hurt|injur/i],
    ["catch",  "पकड़ो",      /पकड़|लपक|catch/i],
    ["lift",   "उठाओ",      /उठा|lift/i],
    ["give",   "कुछ दो",     /^(?:कुछ\s)?दो$|दे\s*(?:दो|ता|ते|ती|कर)|देते|देकर|थमा|सौंप|give/i],
    ["walk",   "चलो",       /चल|टहल|टेक|walk/i],
  ];
  const SCENES = [
    ["mall","मॉल", /मॉल|mall/i], ["cinema","सिनेमा हॉल", /सिनेमा|पिक्चर हॉल|थिएटर हॉल|cinema/i], ["metro","मेट्रो स्टेशन", /मेट्रो|metro/i], ["playground","खेल का मैदान", /खेल\s*(?:का|के)\s*मैदान|झूले वाला पार्क|playground/i], ["aangan","घर का आँगन", /आँगन|आंगन|हवेली का|courtyard/i], ["ghat","गंगा घाट", /घाट|गंगा किनारे|ghat/i], ["pool","स्विमिंग पूल", /स्विमिंग|swimming/i],
    ["cafe","कॉफ़ी की दुकान", /कॉफ़ी|कॉफी|कैफ़े|कैफे|cafe|coffee/i], ["kirana","किराने की दुकान", /किरान|परचून|राशन|grocery/i], ["chemist","दवा की दुकान", /दवा\s*की|मेडिकल|chemist|pharmacy/i], ["salon","सैलून", /सैलून|नाई|पार्लर|salon|barber/i], ["petrol","पेट्रोल पंप", /पेट्रोल|petrol/i], ["bridge","पुल", /(?:^|\s)पुल(?:\s|$)|bridge/i], ["waterfall","झरना", /झरन|waterfall/i], ["volcano","ज्वालामुखी", /ज्वालामुखी|volcano/i], ["undersea","पानी के नीचे", /पानी\s*के\s*(?:नीचे|अंदर)|समुद्र\s*के\s*(?:नीचे|अंदर)|समुद्र तल|undersea|underwater/i],
    ["factory","कारख़ाना", /कारख़ान|कारखान|फ़ैक्ट्री|फैक्ट्री|फ़ैक्टरी|factory/i], ["site","बनती हुई इमारत", /बनती हुई|निर्माण|construction/i], ["lab","प्रयोगशाला", /प्रयोगशाल|लैब|\blab/i], ["zoo","चिड़ियाघर", /चिड़ियाघर|चिड़ियाघर|\bzoo/i], ["museum","अजायबघर", /अजायबघर|संग्रहालय|म्यूज़ियम|museum/i], ["highway","हाईवे", /हाईवे|राजमार्ग|highway/i], ["lake","झील", /झील|lake/i], ["balcony","बालकनी", /बालकनी|छज्ज|balcony/i], ["bathroom","बाथरूम", /बाथरूम|नहाने|शौचालय|bathroom|toilet/i], ["stairs","घर की सीढ़ी", /सीढ़|सीढ|stair/i],
    ["carin","गाड़ी के अंदर", /(?:गाड़ी|कार)\s*(?:के|में)|inside (?:the )?car/i], ["busin","बस के अंदर", /बस\s*(?:के|में)|inside (?:the )?bus/i], ["trainin","ट्रेन के अंदर", /(?:ट्रेन|रेल)\s*(?:के|में)|डिब्ब|inside (?:the )?train/i],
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
    ["river","नदी",     /नदी|(?:^|\s)नाव(?:\s|$)|तालाब|झील|नहर|घाट|पुल|झरन|river|lake|bridge/i],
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
  const {MOVES, HIT, xAt, segAt, glide} = MovementEngine;
  // हर लाइन और जगह की बाकी सेटिंग। टेक्स्ट में ऐसे लिखी जाती हैं: [भाव: खुश] [रुको: 1]
  const LINE = {
    mood: ["भाव", [["happy","खुश"],["sad","उदास"],["angry","गुस्सा"],["surprise","हैरान"],["scared","डरा हुआ"],["shy","शरमाया"],["love","प्यार"],["sleep","नींद"],["wink","आँख मारना"],["laugh","हँसता हुआ"],["cry","रोता हुआ"]]],
    tone: ["लहजा", [["shout","चिल्लाकर"],["whisper","फुसफुसाकर"],["slow","धीरे धीरे"],["fast","जल्दी जल्दी"],["soft","प्यार से"],["angry","गुस्से से"],["cry","रोते हुए"],["laugh","हँसते हुए"],["scared","डरते हुए"],["proud","अकड़कर"]]],
    cam:  ["कैमरा", [["in","पास"],["face","चेहरे पर"],["out","धीरे धीरे पास"],["pan","एक तरफ़ से दूसरी"],["shake","हिलता हुआ"],["tilt","तिरछा"],["still","स्थिर"],["two","दोनों साथ"],["over","कंधे के ऊपर से"],["follow","साथ चलता"],["track","लंबी सड़क"],["sway","20 डिग्री घूमे"],["arc","60 डिग्री घूमे"],["half","180 डिग्री घूमे"],["orbit","360 डिग्री घूमे"]]],
    mark: ["निशान", [["q","सवाल"],["ex","चौंकना"],["idea","आइडिया"],["heart","दिल"],["note","संगीत"],["zzz","खर्राटे"],["anger","गुस्से का"],["sweat","पसीना"]]],
    fx:   ["असर", [["confetti","कंफ़ेटी"],["fireworks","आतिशबाज़ी"],["hearts","दिलों की बारिश"],["boom","धमाका"],["speed","रफ़्तार की लकीरें"],["flash","फ़्लैश"],["sparkle","जादुई चमक"],["smoke","धुआँ"],["blaze","आग लगना"],["quake","भूकंप"],["flood","बाढ़"]]],
    sfx:  ["साउंड", [["ding","घंटी"],["clap","तालियाँ"],["boing","उछाल"],["boom","धमाका"],["horn","हॉर्न"],["whistle","सीटी"],["roll","ड्रम रोल"],["pop","पॉप"],["knock","दस्तक"],["bird","चिड़िया"],["ring","फ़ोन की घंटी"],["thunder","बिजली"],["fail","हार की धुन"],["tada","जीत की धुन"],["whoosh","सर्र"],["heart","धड़कन"],["roar","दहाड़"],["magic","जादू"],["fire","आग"]]],
    pause:["रुको", "num", 0, 5], rate:["रफ़्तार", "num", .5, 2], vol:["ज़ोर", "num", 0, 2], take:["टेक", "num", 1, 6],
    slow: ["धीमी चाल", [["1","हाँ"]]],
    mount:["सवारी", [["horse","घोड़ा"],["elephant","हाथी"],["lion","शेर"],["camel","ऊँट"],["cow","गाय"],["dragon","ड्रैगन"],["off","उतर जाओ"]]],
    also: ["साथ", {read:v => pairs(v, t => { const a = find(ACTIONS, t); return a && a[0]; }).map(([who, action]) => ({who, action})), write:l => l.map(a => `${a.who} ${label(ACTIONS, a.action)}`).join(", ")}],
    big:   ["पूरी स्क्रीन", {read:v => /^(?:कुछ नहीं|नहीं|none)$/.test(v.trim()) ? "none" : v.trim().slice(0, 40), write:v => v === "none" ? "कुछ नहीं" : v}],
    become:["बन जाओ", {read:v => v.slice(0, 20), write:v => v}],
    mute: ["बंद", [["1","हाँ"]]],
  };
  const PLACE = {
    weather:["मौसम", [["rain","बारिश"],["storm","तूफ़ान"],["snow","बर्फ़"],["leaves","पत्ते"],["fog","कोहरा"],["petals","फूल"]]],
    light:  ["रोशनी", [["morning","सुबह"],["noon","दोपहर"],["evening","शाम"],["night","रात"],["dark","अँधेरा"]]],
    trans:  ["बदलाव", [["fade","धीरे से"],["iris","गोल घेरा"],["slide","पर्दा"],["white","सफ़ेद चमक"],["room","बगल के कमरे में"]]],
    look:   ["ढंग", [["rich","अमीर"],["rural","गाँव जैसा"],["old","पुराना"]]],
    decor:  ["सजावट", [["diwali","दिवाली"],["holi","होली"],["wedding","शादी"],["birthday","जन्मदिन"],["freedom","आज़ादी का दिन"],["xmas","क्रिसमस"]]],
    crowd:  ["भीड़", "num", 0, 20],
    music:  ["म्यूज़िक", [["happy","खुशनुमा"],["calm","शांत"],["funny","मज़ेदार"],["thrill","रोमांच"],["sad","उदास"],["scary","डरावना"],["none","बंद"]]],
    card:   ["कार्ड", {read:v => v.slice(0, 60), write:v => v}],
    memory: ["याद", [["1","हाँ"]]],
    season: ["ऋतु", [["summer","गर्मी"],["spring","बसंत"],["autumn","पतझड़"],["winter","सर्दी"]]],
    hue:    ["रंग", [["warm","गर्म"],["cold","ठंडा"],["retro","पुरानी यादें"],["dream","सपना"],["dark","रहस्य"],["candy","चटक"]]],
    art:    ["चित्र", [["water","पानी वाले रंग"],["paper","कागज़ की कटिंग"],["comic","कॉमिक"],["real","असली जैसा"],["cartoon","साफ़ कार्टून"]]],
    view:   ["नज़ारा", [["1","पहला"],["2","दूसरा"],["3","तीसरा"]]],
    sky:    ["आसमान", [["rainbow","इंद्रधनुष"],["kites","पतंगें"],["meteor","टूटते तारे"],["aurora","रंगीन रोशनी"],["balloons","हवाई गुब्बारे"]]],
    city:   ["शहर", [["banaras","बनारस"],["jaipur","जयपुर"],["mumbai","मुंबई"],["rishikesh","ऋषिकेश"],["delhi","दिल्ली"],["agra","आगरा"],["kolkata","कोलकाता"],["amritsar","अमृतसर"]]],
    till:   ["समय बीते", [["morning","सुबह"],["noon","दोपहर"],["evening","शाम"],["night","रात"],["dark","अँधेरा"]]],
    pet:    ["पालतू", [["dog","कुत्ता"],["cat","बिल्ली"],["cow","गाय"],["goat","बकरी"],["hen","मुर्गी"],["monkey","बंदर"],["peacock","मोर"],["horse","घोड़ा"],["rabbit","खरगोश"]]],
    sign:   ["बोर्ड", {read:v => v.slice(0, 24), write:v => v}],
    state:  ["हालत", {read:v => Object.fromEntries(pairs(v, t => (STATES.find(a => nfc(a[1]) === t) || [])[0])), write:o => Object.entries(o).map(([k, w]) => `${k} ${label(STATES, w)}`).join(", ")}],
    split:  ["दूसरी तरफ़", {read:v => (find(SCENES, v) || [""])[0], write:v => label(SCENES, v)}],
    // "ट्रेन 30 -4 दाएँ चले 1.5गुना मेज़ पर": नाम, बाएँ से %, आगे-पीछे, फिर चाल, साइज़ और मेज़
    props:  ["सामान", {read:v => { if (/^\s*(?:कुछ नहीं|none)\s*$/.test(v)) return "none"; return v.split(/[,،]/).map(x => { let s = x.trim(), go, big, on, flip, tint, toon; const cut = (re, f) => { const m = s.match(re); if (m){ f(m); s = s.replace(re, " ").replace(/\s+/g, " ").trim(); } }; cut(/^कार्टून(?= )/, () => { toon = 1; }); cut(/मेज़ पर$/, () => { on = 1; }); cut(/([\d.]+)\s*गुना/, m => { big = Math.max(.4, Math.min(3, +m[1] || 1)); }); cut(/(दाएँ|बाएँ) चले/, m => { go = m[1] === "दाएँ" ? "right" : "left"; }); cut(/बाएँ मुँह/, () => { go = "none"; flip = 1; }); cut(/रंग (\S+)/, m => { tint = (COLORS.find(c => c[1].test(m[1])) || [])[0]; }); cut(/रुक[ाीे]$/, () => { go = "none"; });
      const m = s.match(/^(.+?)\s+(-?\d+)(?:\s+(-?\d+))?$/), name = (m ? m[1] : s).trim(), p = ScenesEngine.PROP_LIST.find(q => nfc(q[1]) === name) || (o => o && [o.id])(Objects.find(name)[0]); return p && {k:p[0], x:m ? pct(m[2]) : 50, d:m && m[3] ? depth(m[3]) : 0, ...(go ? {go} : {}), ...(flip ? {flip} : {}), ...(big && big !== 1 ? {big} : {}), ...(on ? {on} : {}), ...(tint ? {tint} : {}), ...(toon ? {toon} : {})}; }).filter(Boolean); },
      write:l => l.filter(p => ScenesEngine.PROP_LIST.some(q => q[0] === p.k)).map(p => `${p.toon ? "कार्टून " : ""}${ScenesEngine.PROP_LIST.find(q => q[0] === p.k)[1]} ${p.x}${p.d ? " " + p.d : ""}${p.go === "right" ? " दाएँ चले" : p.go === "left" ? " बाएँ चले" : p.go === "none" ? p.flip ? " बाएँ मुँह" : " रुका" : ""}${p.big && p.big !== 1 ? ` ${p.big}गुना` : ""}${p.tint && COLORS.find(c => c[0] === p.tint) ? " रंग " + COLORS.find(c => c[0] === p.tint)[2] : ""}${p.on ? " मेज़ पर" : ""}`).join(", ")}],
    pos:    ["खड़े", {read:v => Object.fromEntries(v.split(/[,،]/).map(x => x.trim().match(/^(.+?)\s+(-?\d+)(?:\s+(-?\d+))?$/)).filter(Boolean).map(m => [m[1], {x:pct(m[2]), d:m[3] ? depth(m[3]) : 0}])), write:o => Object.entries(o).map(([k, p]) => `${k} ${p.x}${p.d ? " " + p.d : ""}`).join(", ")}],
    wear:   ["कपड़े", {read:v => Object.fromEntries(pairs(v, t => (CharacterEngine.OPTIONS.outfit.find(o => nfc(o[1]) === t) || [])[0])), write:o => Object.entries(o).map(([k, w]) => `${k} ${label(CharacterEngine.OPTIONS.outfit, w)}`).join(", ")}],
    age:    ["उम्र", {read:v => Object.fromEntries(pairs(v, t => (AGES.find(a => nfc(a[1]) === t) || [])[0])), write:o => Object.entries(o).map(([k, w]) => `${k} ${label(AGES, w)}`).join(", ")}],
  };
  const AGES = [["kid","बच्चा"],["young","जवान"],["aged","बूढ़ा"]], STATES = [["wet","भीगा"],["dust","धूल में सना"],["hurt","चोटिल"]], pct = n => Math.max(0, Math.min(100, +n)), depth = n => Math.max(-10, Math.min(10, +n));
  // "राजू ताली बजाओ, मीना कूदो": नाम एक से ज़्यादा शब्द का भी हो सकता है, इसलिए सबसे छोटा नाम जिसके बाद का हिस्सा समझ आ जाए
  const pairs = (v, f) => v.split(/[,،]/).map(x => { const w = x.trim().split(/\s+/); for (let i = 1; i < w.length; i++){ const r = f(w.slice(i).join(" ")); if (r) return [w.slice(0, i).join(" "), r]; } return null; }).filter(Boolean);
  const isList = d => Array.isArray(d[1]), codec = d => d[1] !== "num" && !isList(d);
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
    cam: [["orbit", /360|३६०|गोल घूम|चारों (?:तरफ़|तरफ|ओर)|orbit/i], ["half", /180|१८०|आधा घूम/i], ["arc", /60|६०/], ["sway", /20|२०|थोड़ा घूम|हल्का घूम/], ["two", /दोनों|two/i], ["over", /कंधे|over/i], ["follow", /साथ चल|पीछे|follow/i], ["face", /चेहर|क्लोज़|क्लोज|close/i], ["out", /धीरे धीरे पास|ज़ूम|जूम|zoom/i], ["pan", /एक तरफ़|घूमता|pan/i], ["shake", /हिल|काँप|shak/i], ["tilt", /तिरछ|tilt/i], ["still", /स्थिर|दूर|पूरा|wide|still/i], ["in", /पास|near/i]],
    mark: [["q", /सवाल|प्रश्न|\?/i], ["idea", /आइडिया|विचार|बल्ब|idea/i], ["heart", /दिल|प्यार|heart/i], ["note", /संगीत|गाना|music/i], ["zzz", /खर्राट|नींद|zzz/i], ["anger", /गुस्स/i], ["sweat", /पसीन|घबरा|sweat/i], ["ex", /चौंक|हैरान|!/i]],
    fx: [["fireworks", /आतिश|पटाख|firework/i], ["hearts", /दिल|heart/i], ["boom", /धमाक|विस्फोट|boom|blast/i], ["speed", /रफ़्तार|तेज़|speed/i], ["flash", /फ़्लैश|फ्लैश|चमक|flash/i], ["sparkle", /जादू|सितारे|magic|spark/i], ["smoke", /धुआँ|धुआं|smoke/i], ["confetti", /कंफ़ेटी|कंफेटी|जश्न|confetti/i]],
    sfx: [["roar", /दहाड़|गुर्रा|roar/i], ["magic", /जादू|magic/i], ["fire", /आग|fire/i], ["ring", /फ़ोन|फोन|मोबाइल|ring/i], ["clap", /ताल|clap|applause/i], ["knock", /दस्तक|खटखट|दरवाज़|दरवाजा|knock/i], ["thunder", /बिजली|गरज|कड़क|thunder/i], ["boom", /धमाक|विस्फोट|गोली|बम|boom/i], ["horn", /हॉर्न|हार्न|गाड़ी|horn/i], ["whistle", /सीटी|whistle/i], ["roll", /ड्रम|ढोल|नगाड़|drum/i], ["bird", /चिड़िय|पक्षी|कोयल|मुर्ग|bird/i], ["tada", /जीत|शहनाई|tada|win/i], ["fail", /हार की|fail/i], ["heart", /धड़कन|heartbeat/i], ["whoosh", /सर्र|हवा|whoosh/i], ["boing", /उछाल|boing/i], ["pop", /पॉप|pop/i], ["ding", /घंट|डिंग|ding|bell/i]],
    trans: [["fade", /धीरे|फ़ेड|फेड|fade/i], ["iris", /गोल/i], ["slide", /पर्द|slide/i], ["white", /सफ़ेद|सफेद|white/i]],
  };
  for (const k in MEAN) for (const x of MEAN[k]) x[1] = new RegExp(nfc(x[1].source), "i");
  const KEYS = Object.fromEntries(Object.entries({view:"नज़ारा नजारा view", mood:"भाव मूड इमोशन भावना चेहरा mood emotion", tone:"लहजा आवाज़ आवाज स्वर टोन अंदाज़ अंदाज tone voice", cam:"कैमरा शॉट camera", mark:"निशान", fx:"असर इफ़ेक्ट इफेक्ट effect", sfx:"साउंड ध्वनि साउंड_इफ़ेक्ट sound sfx", pause:"रुको विराम ठहराव pause", mute:"बंद", rate:"रफ़्तार रफ्तार गति speed", vol:"ज़ोर वॉल्यूम volume", take:"टेक take", big:"पूरी_स्क्रीन big", light:"रोशनी समय वक़्त वक्त पहर टाइम प्रकाश time light", weather:"मौसम weather", trans:"बदलाव ट्रांज़िशन transition", slow:"धीमी_चाल धीमा स्लो slow", mount:"सवारी ride", also:"साथ", look:"ढंग", decor:"सजावट decoration", crowd:"भीड़ crowd", music:"म्यूज़िक संगीत music", card:"कार्ड card", memory:"याद फ़्लैशबैक flashback", split:"दूसरी_तरफ़ split", props:"सामान props", pos:"खड़े", wear:"कपड़े", age:"उम्र", season:"ऋतु", hue:"रंग color", art:"चित्र style", sky:"आसमान sky", city:"शहर city", till:"समय_बीते", pet:"पालतू pet", sign:"बोर्ड sign", state:"हालत", become:"बन_जाओ become", action:"एक्शन ऐक्शन action", scene:"जगह स्थान लोकेशन सीन place location"}).flatMap(([k, v]) => v.split(" ").map(w => [nfc(w).toLowerCase().replace("_", " "), k])));
  const mean = (k, text) => { const l = MEAN[k] && MEAN[k].find(x => x[1].test(nfc(text))); return l ? l[0] : ""; };
  // जो शब्द ऐप नहीं समझा और उपयोगकर्ता ने एक बार बता दिया, वो हमेशा के लिए याद
  let taught = {}; try { taught = JSON.parse(localStorage.getItem("stickman-words")) || {}; } catch {}
  const tidyWord = w => nfc(w).trim().toLowerCase();
  function teach(word, k, v){ taught[tidyWord(word)] = [k, v]; try { localStorage.setItem("stickman-words", JSON.stringify(taught)); } catch {} }
  function unteach(word){ delete taught[tidyWord(word)]; try { localStorage.setItem("stickman-words", JSON.stringify(taught)); } catch {} }
  const relearn = () => { try { taught = JSON.parse(localStorage.getItem("stickman-words")) || {}; } catch {} };
  const known = w => taught[tidyWord(w)] || null;

  // [भाव: खुश] जैसी सेटिंग निकालकर अलग करता है; जो दूसरी तरफ़ की हो (जैसे डायलॉग पर [समय: दोपहर]) वो far में जाती है
  function takeExtras(line, spec, out, far){
    return line.replace(/\[\s*([^\]:：]+)[:：]\s*([^\]]+)\]/g, (all, k, v) => {
      const key = KEYS[tidyWord(k)]; v = v.trim(); if (!key) return `[${v}]`;
      const d = spec[key], o0 = LINE[key] || PLACE[key];
      if (!d){ if (key === "action" || key === "scene" || !far) return `[${v}]`; const id = o0 && isList(o0) ? ((o0[1].find(x => nfc(x[1]) === v || x[0] === v) || [])[0] || mean(key, v)) : ""; if (id) far[key] = id; return id ? " " : `[${v}]`; }
      if (d[1] === "num"){ const n = parseFloat(v); if (n >= d[2] && n <= d[3]) out[key] = n; else if (key === "rate" || key === "vol"){ const m = mean("tone", v); if (m) out.tone = m; } else if (key === "pause") out.pause = 1; }
      else if (codec(d)){ const x = d[1].read(v); if (x && (typeof x === "string" || Object.keys(x).length)) out[key] = x; else return `[${v}]`; }
      else { const t = known(v), o = d[1].find(x => nfc(x[1]) === v || x[0] === v), id = o ? o[0] : t && t[0] === key ? t[1] : mean(key, v); if (id) out[key] = id; else if (/^(?:सामान्य|साफ़|साफ|नॉर्मल|normal|कोई नहीं|कुछ नहीं|नहीं)$/i.test(v)) out[key] = "none"; else return `[${v}]`; }
      return " ";
    });
  }
  // खुले ब्रैकेट वाला एक शब्द या वाक्यांश: क्या क्या मतलब निकला
  function read1(text, it, far){
    if (/^(?:कोई\s*(?:एक्शन\s*)?नहीं|कुछ नहीं)$/.test(text.trim())){ it.action ||= "none"; return true; }
    const t = known(text), exact = ACTIONS.find(a => nfc(a[1]) === text.trim()); let hit = false;
    const set = (o, k, v) => { if (v && !o[k]) o[k] = v; if (v) hit = true; };
    if (t){ set(["light", "weather", "scene", "trans"].includes(t[0]) ? far : it, ...t); return true; }
    if (exact){ if (it.action && it.action !== exact[0]){ (it.then ||= []).length < 3 && it.then.push(exact[0]); return true; } set(it, "action", exact[0]); return true; }
    // "हाथ हिलाओ, फिर कूदो": एक के बाद एक
    const seq = text.split(/\s*[,،]?\s*(?:फिर|उसके बाद)\s+/).map(x => x.trim()).filter(Boolean); if (seq.length > 1){ const l = seq.map(x => find(ACTIONS, x)); if (l.every(Boolean)){ for (const a of l) if (!it.action) it.action = a[0]; else if ((it.then ||= []).length < 3) it.then.push(a[0]); return true; } }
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
  const putExtras = (it, spec) => Object.entries(spec).map(([k, d]) => it[k] === undefined || it[k] === "" ? "" : ` [${d[0]}: ${it[k] === "none" && k !== "music" ? "कुछ नहीं" : d[1] === "num" ? it[k] : codec(d) ? d[1].write(it[k]) : label(d[1], it[k])}]`).join("");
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
      const cd = line.match(/^\[?\s*(?:कार्ड|card)\s*[:：]\s*([^\]]+)\]?$/i); // "कार्ड: 5 साल बाद" अपने आप में नया सीन है, जगह वही
      if (cd){ const last = items.filter(i => i.type === "scene").pop(), {card, trans, ...rest} = last || {type:"scene", scene:"plain"}; items.push({...rest, card:cd[1].trim().slice(0, 60)}); continue; }
      const place = {}, l0 = takeExtras(line, PLACE, place).trim();
      const sc = l0.match(/^\[?\s*(?:सीन|दृश्य|जगह|स्थान|लोकेशन|scene|location)\s*(?:\d+|[०-९]+)?\s*[:：-]\s*(.+?)\]?$/i);
      if (sc){
        // "सीन: घर, दोपहर" में जगह भी है और समय भी। सिर्फ़ "सीन: दोपहर" हो तो जगह वही रहती है जो पहले थी
        const own = api.own?.(sc[1].replace(/[\[\]]/g, " ").trim()); if (own){ items.push({type:"scene", ...own, ...place}); continue; }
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
      if (it.type === "scene") return "सीन: " + (it.mine && api.own?.(it.mine) ? it.mine : it.unknown || label(SCENES, it.scene)) + putExtras(it, PLACE);
      if (it.type === "cast") return "किरदार: " + it.names.join(", ");
      const act = it.action === "none" ? "कोई एक्शन नहीं" : it.action ? label(ACTIONS, it.action) : it.unknown;
      return (it.who ? it.who + ": " : "") + it.say + (act ? ` [${act}${(it.then || []).map(a => ", फिर " + label(ACTIONS, a)).join("")}]` : "") + putExtras(it, LINE);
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
  /* किस लाइन की कौन सी जगह है: उम्र के हिसाब से आवाज़ बदलने में काम आता है */
  const tied = new WeakMap(), tie = items => { let p = null; for (const it of items){ if (it.type === "scene") p = it; else if (it.type === "line") tied.set(it, p); } }, placeOf = it => tied.get(it) || null;
  const SLOW = 2.3;
  const DOWN = ["football", "dribble", "stand", "jump", "dance", "kick", "fall", "sleep", "fly", "spin", "yoga", "squat", "victory", "climb", "push", "pull", "dig", "sweep", "kneel", "shout", "hide", "hurt"];
  function timeline(items, {W, H, cast, clipOf, speed = 1, intro = 0, outro = 0, tail = .5}){
    const all = names(items), u = Math.min(W / 1280, 1), lo = 90, hi = W - 90, off = 160;
    const start = items.findIndex(b => b.type === "scene"), always = start > 0 ? names(items.slice(0, start).filter(b => b.type === "cast")) : [];
    let t = intro, place = {scene:"plain"}, fresh = true, who = [], st = {}, size = 1, home, s0 = intro, scr = 0, boat = null, slots = []; const beats = [];
    // पानी पर कौन: "row" = नाव में, "swim" = तैर रहा है। सीन में जिसका पहला काम ही यही हो, वो शुरू से पानी में है
    const SEA = {row:"row", swim:"swim"}, afloat = (here, k) => { for (const b of here) if (b.type === "line" && !b.mute){ const l = [...(b.who === k ? [b.action, ...(b.then || [])] : []), ...(b.also || []).filter(o => o.who === k).map(o => o.action)].filter(Boolean); if (l.length || b.who === k) return SEA[l[0]] || ""; } return ""; };
    const enter = from => {
      let to = items.findIndex((b, i) => i > from && b.type === "scene"); if (to < 0) to = items.length;
      const here = items.slice(from < 0 ? 0 : from, to), pos = from >= 0 && items[from].pos || {}; who = [...new Set([...names(here), ...(from >= 0 && items[from].with || []).filter(k => all.includes(k)), ...always])];
      const n = who.length, gap = Math.min(W / (n + .4), 420 * Math.max(u, .75));
      const sc = from >= 0 ? items[from] : {}; slots = who.filter(k => (sc.crew || []).includes(k) || here.some(b => b.type === "line" && !b.mute && (b.who === k && [b.action, ...(b.then || [])].includes("row") || (b.also || []).some(o => o.who === k && o.action === "row")))); size = (H > W ? 1.05 : 1.25) * (n > 3 ? .8 : 1) * (n > 5 ? .8 : 1); if (W > H * .9 && (sc.goals || here.some(b => Object.values(b.goals || {}).some(o => o.act === "climb")))) size = Math.min(size, .86); /* पेड़ पर चढ़ा पात्र भी पूरा दिखे */ if (sc.ride) size = Math.min(size, W > H ? .9 : .95); home = i => pos[who[i]] ? pos[who[i]].x / 100 * W : W / 2 + (i - (n - 1) / 2) * gap; st = {};
      who.forEach((k, i) => {
        const first = here.find(b => b.type === "line" && b.who === k && !b.mute), came = here.find(b => b.type === "line" && !b.mute && (b.who === k || (b.also || []).some(o => o.who === k))), arrives = came && (came.who === k ? came.action : came.also.find(o => o.who === k).action) === "enter", right = home(i) >= W / 2 && n > 1;
        st[k] = {x: arrives ? (right ? W + off : -off) : home(i), d: pos[k] ? pos[k].d / 10 : n > 3 ? (i % 2 ? -.55 : .3) : 0, sit:false, mount:"", held:"", form:"", mess:"", sea:sc.aboard && slots.includes(k) && (!Array.isArray(sc.aboard) || sc.aboard.includes(k)) ? "ride" : afloat(here, k), up:sc.goals?.[k]?.up || false};
        if (sc.ride && st[k].sea !== "ride" && !arrives){ const half = Math.min(W * .4, Rides.KIND[sc.ride].long * Rides.fit(sc.ride, size, W) / 2) + 50, sd = st[k].x < W / 2 || st[k].x === W / 2 && i % 2 ? -1 : 1; if (Math.abs(st[k].x - W / 2) < half) st[k].x = Math.max(50, Math.min(W - 50, W / 2 + sd * (half + (i >> 1) * 60))); } // सवारी के आगे कोई खड़ा न हो
        if (st[k].up) st[k].x = sc.goals[k].x / 100 * W;
      });
      boat = slots.length ? {x:sc.boatX != null ? sc.boatX / 100 * W : home(who.indexOf(slots[0]))} : null; for (const k of slots) if (["row", "ride"].includes(st[k].sea)) st[k].x = boat.x;
    };
    // बोलने वाला किससे बात कर रहा है: जिसका नाम लिया, नहीं तो जिसने अभी बोला, नहीं तो जो आगे बोलेगा
    const seen = k => st[k] && st[k].x > 0 && st[k].x < W, talkTo = (index, k, say) => {
      const s = nfc(say || ""), named = who.filter(o => o !== k && seen(o) && [...o].length > 1 && s.includes(nfc(o))).sort((p, q) => s.indexOf(nfc(p)) - s.indexOf(nfc(q)))[0]; if (named) return named;
      for (let i = index - 1; i >= 0 && items[i].type !== "scene"; i--) if (items[i].type === "line" && items[i].who && items[i].who !== k && seen(items[i].who)) return items[i].who;
      for (let i = index + 1; i < items.length && items[i].type !== "scene"; i++) if (items[i].type === "line" && items[i].who && items[i].who !== k && seen(items[i].who)) return items[i].who; return nearest(k); };
    // दो लोग एक दूसरे पर न चढ़ें: पहुँचने की जगह भरी हो तो पास की खाली जगह
    const apart = (k, x0) => { const me = st[k], gap = 104 * size, others = who.filter(o => o !== k && seen(o)).map(o => st[o].x), bad = x => others.some(o => Math.abs(o - x) < gap - 1); if (!bad(me.x)) return; const l = others.flatMap(o => [o - gap, o + gap]).filter(x => x >= lo && x <= hi && !bad(x)).sort((p, q) => Math.abs(p - me.x) - Math.abs(q - me.x) + (Math.abs(p - x0) - Math.abs(q - x0)) * .2); if (l.length) me.x = l[0]; };
    const nearest = k => who.filter(o => o !== k && st[o].x > 0 && st[o].x < W).sort((p, q) => Math.abs(st[p].x - st[k].x) - Math.abs(st[q].x - st[k].x))[0];
    let at = 0, sceneAt = -1; const lastSay = k => { for (let i = at + 1; i < items.length && items[i].type !== "scene"; i++) if (items[i].type === "line" && items[i].who === k) return false; return true; };
    // एक एक्शन से किरदार की नई जगह
    const go = (k, a, mate, b0) => {
      const me = st[k], i = who.indexOf(k), goal = b0?.goals?.[k], wet = SEA[a] || a === "board", near = mate && seen(mate) ? mate : nearest(k), side = near ? Math.sign(st[near].x - me.x) || 1 : (me.x > W / 2 ? -1 : 1), minGap = 150 * size, step = 260 * Math.max(u, .7), x0 = me.x;
      if (a === "goto"){ me.x = goal.x / 100 * W; me.sit = me.up = false; me.sea = ""; return near; }
      if (a === "board"){ me.x = boat.x; me.sit = me.up = false; me.sea = "ride"; return near; }
      if (a === "hug" && near) me.x = st[near].x - side * 52 * size;
      else if (a === "near" && near) me.x = st[near].x - side * minGap;
      else if (a === "far") me.x -= side * step;
      else if (a === "exit") me.x = me.x < W / 2 ? -off : W + off;
      else if (a === "enter") me.x = home(i);
      else if (["walk", "run", "sneak", "cycle", "drive", "crawl", "limp", "swim", "bike", "row", "skate"].includes(a)){ // जिधर खाली जगह हो उधर; एक बार जिधर चला, बेवजह वापस नहीं आता
        const room = d => { const pad = wet ? 60 * (slots.length || 1) * size * .7 : 0; let r = d > 0 ? hi - pad - me.x : me.x - lo - pad; if (!wet) for (const o of who) if (o !== k && seen(o) && Math.sign(st[o].x - me.x) === d) r = Math.min(r, Math.abs(st[o].x - me.x) - minGap); return Math.max(0, r); }, R = room(1), L = room(-1), d = a === "row" && !me.went && R !== L ? (R > L ? 1 : -1) : a === "run" && near ? -side : me.went && room(me.went) > 60 ? me.went : R === L ? -side : R > L ? 1 : -1, far = Math.min(step, room(d)); const jam = who.some(o => o !== k && seen(o) && Math.sign(st[o].x - me.x) === d); if (a === "run" && (far < 150 || jam) && near && lastSay(k)){ me.x = d > 0 ? W + off : -off; me.gone = true; } else if (far > 40 && !(boat && a === "row" && b0?.cam !== "track")){ // नाव की चाल नीचे cruise() देखता है
          me.x += d * far; me.went = d; } }
      if (SEA[a]) me.sea = SEA[a]; else if (MOVES[a] || a === "climb") me.sea = "";
      if (me.gone) delete me.gone; else if (a && a !== "exit" && MOVES[a]) me.x = Math.max(lo, Math.min(hi, me.x)); if (a && MOVES[a] && !["hug", "exit"].includes(a) && !wet && me.x > 0 && me.x < W) apart(k, x0); if (a === "climb" && goal) me.up = goal.seat || true; else if (MOVES[a]) me.up = false;
      if (a === "sit") me.sit = true; else if (DOWN.includes(a) || MOVES[a]) me.sit = false;
      return near;
    };
    if (start !== 0) enter(-1);
    items.forEach((b, index) => { at = index;
      if (b.type === "scene"){
        place = b; sceneAt = index; fresh = true; s0 = t; scr = 0; enter(index);
        if (b.card){ const at = Object.fromEntries(who.map(k => [k, st[k].x])), no = Object.fromEntries(who.map(k => [k, false])); beats.push({index, card:b.card, who:"", say:"", action:"", item:{type:"line", who:"", say:"", action:""}, place, first:true, size, clip:null, t0:t, dur:2.2, talk:0, act:0, from:at, to:at, sit0:no, sit1:no, sea0:{}, sea1:{}, segs:{}, dep:{}, mount:{}, held:{}, form:{}, mess:{}, s0:t}); t += 2.2; s0 = t; }
      }
      if (b.type !== "line" || !(b.who || b.say) || b.mute) return;
      const clip = b.say && clipOf ? clipOf(b) : null, slow = b.slow ? SLOW : 1;
      const talk = !b.say ? 0 : clip ? clip.dur : Math.max(1.3, [...b.say].length * .085 / (speed * (b.rate || 1) * (TONE[b.tone]?.rate || 1)));
      const from = {}, sit0 = {}, act0 = b.who ? b.become && (!b.action || b.action === "transform") ? "transform" : b.action : "", form = {}, mess = {}, track = b.cam === "track" && ["walk", "run", "cycle", "drive", "bike", "skate", "row", "sneak", "limp", "near", "far"].includes(b.action), segs = {}, dep = {}, mount = {}, held = {}, sea0 = {}, sea1 = {}, up0 = {}, up1 = {}, boat0 = boat?.x; let end = 0, give = null, act = 0;
      if (b.who && b.mount) st[b.who].mount = b.mount === "off" ? "" : b.mount;
      who.forEach(k => { from[k] = st[k].x; sit0[k] = st[k].sit; dep[k] = st[k].d; mount[k] = st[k].mount; form[k] = st[k].form; mess[k] = st[k].mess; held[k] = st[k].held; sea0[k] = st[k].sea; up0[k] = st[k].up; });
      // बाद = वो शब्द जिस पर हरकत शुरू हो; असली आवाज़ हो तो उसके बोले हुए हिस्से से समय निकालते हैं
      const cueAt = w => { if (!w || !b.say) return 0; const s = nfc(b.say), i = s.indexOf(nfc(w)); if (i <= 0) return 0; const p = i / s.length, env = clip && clip.env; if (!env) return LEAD + p * talk; const need = p * env.reduce((n, v) => n + (v > .09 ? 1 : 0), 0); let n = 0, f = 0; while (f < env.length && n < need) if (env[f++] > .09) n++; return LEAD + f / 50; };
      const mate = b.who ? (who.includes(b.to) && b.to !== b.who ? b.to : talkTo(index, b.who, b.say)) : "", LOCO = ["run", "walk", "far", "sneak", "limp", "exit"], later = b.say && LOCO.includes(act0) && !(b.then || []).length ? Math.max(0, talk + LEAD - .05) : 0; // पहले बात पूरी, फिर चलना
      const run = (k, l, t0, cues) => { let at = t0; l = l.flatMap(a => a === "row" && boat && !st[k].sea ? ["board", a] : b.goals?.[k]?.act === a && b.goals[k].x != null ? ["goto", a] : [a]); segs[k] = l.map((a, n) => {
        if (cues && cues[n]) at = Math.max(at, cues[n]); const x = st[k].x, near = go(k, a, k === b.who ? mate : b.who, b), dist = Math.abs(st[k].x - x), len = (MOVES[a] ? Math.max(.6, dist / (st[k].mount ? 360 : MOVES[a])) : n < l.length - 1 ? 1.5 : 2) * slow, s = {a, t:at, len, from:x, to:st[k].x, near}; at += len;
        if (a === "hug") at += 1;
        if (a === "give" && near){ give = {from:k, to:near, t:s.t + .7 * slow, kind:""}; }
        // मार पड़ने पर सामने वाला पीछे हटता है
        if (HIT[a] && near && !segs[near] && !(b.also || []).some(o => o.who === near) && Math.abs(st[near].x - st[k].x) < (a === "arrow" ? W : 430 * size)){ const d = Math.sign(st[near].x - st[k].x) || 1, f = st[near].x, to = Math.max(lo, Math.min(hi, f + d * 80 * size)); segs[near] = [{a:HIT[a], t:s.t + (a === "arrow" ? .9 : .45) * slow, len:.5 * slow, from:f, to, push:true, auto:true}]; st[near].x = to; st[near].mess = "dust"; if (HIT[a] === "fall") st[near].sit = false; }
        return s; }); return at - t0; };
      if (track){ for (const [k, a] of [[b.who, act0], ...(b.also || []).map(o => [o.who, o.action])]) if (st[k] && a) st[k].sea = SEA[a] || ""; const v = MOVES[act0] * (mount[b.who] ? 1.3 : 1), len = Math.max(2.4, talk + .2) * slow; segs[b.who] = [{a:act0, t:0, len, from:st[b.who].x, to:st[b.who].x, tread:v}]; end = len; act = len; for (const o of b.also || []) if (st[o.who] && o.who !== b.who && MOVES[o.action]) segs[o.who] = [{a:o.action, t:0, len, from:st[o.who].x, to:st[o.who].x, tread:v}]; }
      else if (b.who && !seen(b.who) && act0 !== "enter"){ end = run(b.who, ["enter", ...(act0 && act0 !== "exit" ? [act0] : [])], 0); act = segs[b.who][0].len; } // पर्दे से बाहर गया किरदार बोले तो पहले अंदर आए
      else if (b.who && act0){ { const t0 = b.goals?.[b.who] ? .2 : b.after ? cueAt(b.after) : later; end = run(b.who, [act0, ...(b.then || [])], t0) + t0; } act = segs[b.who][0].len; }
      const extra = new Map(); for (const o of b.also || []) extra.set(o.who, [...(extra.get(o.who) || []), o]);
      for (const [k, l] of extra) if (st[k] && k !== b.who && !segs[k]?.[0].tread){ const t0 = l[0].after ? cueAt(l[0].after) : LOCO.includes(l[0].action) ? later + .15 : .15; const cues = l.map(o => o.after ? cueAt(o.after) : 0); end = Math.max(end, run(k, l.map(o => o.action), t0, cues) + t0); }
      let sail = null; if (boat){ // नाव एक ही है: जो चलाए उसी के साथ बाकी बैठे लोग भी जाएँ
        const cap = slots.find(k => segs[k]?.some(s => s.a === "row")), s = cap && segs[cap].find(s => s.a === "row"); if (s){ boat.x = st[cap].x; for (const k of slots) if (k !== cap && st[k].sea === "ride"){ const mine = segs[k]; if (!mine || !mine.some(x => x.a === "board")) segs[k] = [{a:"ride", t:s.t, len:s.len, from:st[k].x, to:boat.x, tread:s.tread}]; else { mine[0].to = s.from; mine.push({a:"ride", t:Math.max(s.t, mine[0].t + mine[0].len), len:s.len, from:s.from, to:boat.x}); end = Math.max(end, mine[1].t + mine[1].len); } st[k].x = boat.x; } }
        sail = {from:boat0, to:boat.x, seg:s || null, crew:slots}; } else if (place.cabin) sail = {from:0, to:0, seg:null, crew:[]};
      const dur = Math.max(talk + LEAD, end, CameraEngine.LEAST[b.cam] - .45 || 0) + .45 + (b.pause || 0), to = {}, sit1 = {};
      who.forEach(k => { to[k] = st[k].x; sit1[k] = st[k].sit; sea1[k] = st[k].sea; up1[k] = st[k].up; });
      const bt = {index, sceneAt:sceneAt, mate, who:b.who, say:b.say, action:act0, item:b, place, first:fresh, size, clip, t0:t, dur, talk, act, from, to, sit0, sit1, sea0, sea1, up0, up1, sail, segs, dep, mount, held, form, mess, give, slow, s0, scr0:scr, track, morph:b.become && b.who ? {k:b.who, to:/^(?:खुद|असली|वापस|पहले जैसा)/.test(b.become) ? "" : b.become, t:.9 * slow} : null};
      if (track) scr += segs[b.who][0].tread * segs[b.who][0].len / slow; if (bt.morph) st[b.who].form = bt.morph.to;
      beats.push(bt); if (give){ const c = cast(give.from, all.indexOf(give.from)); give.kind = st[give.from].held && st[give.from].held !== "none" ? st[give.from].held : !st[give.from].held && c.held !== "none" && c.beast === "none" ? c.held : "gift"; if (give.kind !== "gift") st[give.from].held = "none"; st[give.to].held = give.kind; }
      t += dur; fresh = false; for (const k in segs) if (segs[k].some(s => s.a === "vanish")) st[k].x = -off;
    });
    /* नाव पानी में चलती रहती है: जब तक कोई बैठा है, धीरे धीरे; "तेज़" बोला तो तेज़। किनारे पास आए तो मुड़ जाती है।
       किसी के चढ़ते या उतरते समय अपनी शुरू वाली जगह पर होती है। path = शुरू की जगह से कितनी दूर, हर 1/30 सेकंड */
    /* ज़मीन की सवारी: path = दुनिया कितनी पीछे सरकी। सब बैठ जाएँ तब चलती है; कोई नीचे खड़ा बोल रहा हो तो रुकी रहती है; किसी के चढ़ने उतरने से पहले धीरे से रुकती है */
    function drive(beats, i){
      const pl = beats[i].place, IN = {row:1, ride:1}, FPS = 30, l = []; for (let j = i; j < beats.length && beats[j].place === pl; j++) if (beats[j].sail) l.push(beats[j]); const t0 = l[0].t0, last = l[l.length - 1], N = Math.ceil((last.t0 + last.dur - t0) * FPS) + 2, path = new Float32Array(N), vel = new Float32Array(N), f = Math.min(1, Math.max(.6, W / 1280)) * (Rides.KIND[pl.ride]?.v || 1), V = {stop:0, slow:120, go:270, row:270, fast:640}, inside = (n, k) => IN[n.sea1[k]];
      const dock = pl.cabin ? [] : l.flatMap(n => { const k = n.sail.crew.filter(k => !!IN[n.sea0[k]] !== !!IN[n.sea1[k]]); if (!k.length) return []; const e = Math.max(...k.map(k => { const s = (n.segs[k] || []).find(s => s.a === "board" || MOVES[s.a]); return s ? s.t + s.len : 0; })); return [[n.t0 - t0, n.t0 - t0 + Math.min(n.dur, e + .25), k.filter(k => !IN[n.sea1[k]])]]; });
      let free = 0; if (!pl.cabin) l.forEach((n, q) => { if (n.who && !inside(n, n.who) && !IN[n.sea0[n.who]] && l.slice(q + 1).some(m => m.sail.crew.some(k => inside(m, k)))) free = q + 1; }); // नीचे वाले की आख़िरी बात के बाद
      let v = 0, d = 0; for (let m = 1, q = 0; m < N; m++){ const at = m / FPS; while (q < l.length - 1 && l[q + 1].t0 - t0 <= at) q++; const n = l[q], on = pl.cabin || q >= free && n.sail.crew.some(k => inside(n, k)) && !dock.some(([a, b]) => at >= a && at < b), pace = !on ? "stop" : n.item.pace || "go", next = dock.find(([a]) => a > at), A = (pace === "fast" || v > 330 * f ? 420 : 230) * f; let want = V[pace] * f; if (next && next[0] - at <= v / A + .15) want = 0; v = pl.cabin && m === 1 ? want : v + Math.max(-A / FPS, Math.min(A / FPS, want - v)); if (dock.some(([a, b]) => at >= a && at < b)) v = 0; d += v / FPS; path[m] = d; vel[m] = v; }
      const get = (arr, n, at) => { const z = Math.max(0, Math.min(N - 1.001, (n.t0 + at - t0) * FPS)), j = Math.floor(z); return arr[j] + (arr[j + 1] - arr[j]) * (z - j); }, anchor = {}; for (const n of l){ n.sail.path = at => get(path, n, at); n.sail.speed = at => get(vel, n, at); for (const [a, , k] of dock) if (Math.abs(n.t0 - t0 - a) < .01) for (const x of k) anchor[x] = path[Math.min(N - 1, Math.ceil(a * FPS) + 1)]; n.sail.anchor = {...anchor}; n.sail.land = !pl.cabin; }
    }
    const IN = {row:1, ride:1}, SPEED = {stop:0, slow:24, go:46, row:72, fast:200}, FPS = 30;
    for (let i = 0; i < beats.length; i++) if (beats[i].sail && !beats[i].sail.path){
      if (beats[i].place.ride || beats[i].place.cabin){ drive(beats, i); continue; }
      const l = []; for (let j = i; j < beats.length && beats[j].place === beats[i].place; j++) if (beats[j].sail) l.push(beats[j]); const t0 = l[0].t0, last = l[l.length - 1], N = Math.ceil((last.t0 + last.dur - t0) * FPS) + 2, path = new Float32Array(N), vel = new Float32Array(N), f = Math.min(1, Math.max(.6, W / 1280)), lo = W * .17, hi = W * .83;
      const dock = l.flatMap(n => { const k = n.sail.crew.filter(k => !!IN[n.sea0[k]] !== !!IN[n.sea1[k]]); if (!k.length) return []; const e = Math.max(...k.map(k => { const s = (n.segs[k] || []).find(s => s.a === "board" || MOVES[s.a]); return s ? s.t + s.len : 0; })); return [[n.t0 - t0, n.t0 - t0 + Math.min(n.dur, e + .5)]]; });
      const beatAt = at => { let q = 0; while (q < l.length - 1 && l[q + 1].t0 - t0 <= at) q++; return l[q]; }, F = x => Math.max(0, Math.min(N - 1, x));
      // a से b तक की चाल; back = b पर किनारे लगना है, इसलिए वहीं से उल्टा गिनते हैं। इससे "तेज़" वाली लाइन पर नाव सच में तेज़ ही रहती है
      const run = (a, b, back) => { const out = new Map(); let d = 0, v = 0, dir = 0, was = ""; for (let i = 0; i <= b - a; i++){ const m = back ? b - i : a + i, n = beatAt(m / FPS), base = n.sail.to, x = base + d, rowing = Object.values(n.segs).flat().some(s => s.a === "row"), pace = n.track || !n.sail.crew.some(k => IN[n.sea0[k]] || IN[n.sea1[k]]) ? "stop" : n.item.pace || (rowing ? "row" : "go"), V = SPEED[pace] * f, A = (pace === "fast" || Math.abs(v) > 80 * f ? 170 : 70) * f, brake = v * v / 2 / A;
        if (!dir || pace === "fast" && was !== "fast") dir = hi - x > x - lo ? 1 : -1; was = pace; if (dir > 0 && x + brake > hi) dir = -1; else if (dir < 0 && x - brake < lo) dir = 1; out.set(m, d); v += Math.max(-A / FPS, Math.min(A / FPS, dir * V - v)); d += v / FPS; } return out; };
      const stops = dock.map(([a, b]) => [F(Math.floor(a * FPS)), F(Math.ceil(b * FPS))]), gaps = [[0, stops.length ? stops[0][0] : N - 1, false, !!stops.length], ...stops.map((s, i) => [s[1], i < stops.length - 1 ? stops[i + 1][0] : N - 1, true, i < stops.length - 1])];
      for (const [a, b, left, right] of gaps){ if (b <= a) continue; if (!(left && right)){ for (const [m, d] of run(a, b, right)) path[m] = d; continue; }
        const g = run(a, b, false), h = run(a, b, true); let cut = a, gap = 1e9; for (let m = a; m <= b; m++){ const e = Math.abs(g.get(m) - h.get(m)) + Math.abs(m - (a + b) / 2) * .02; if (e < gap){ gap = e; cut = m; } } const miss = h.get(cut) - g.get(cut), raw = []; for (let m = a; m <= b; m++) raw.push(m <= cut ? g.get(m) + miss * (cut > a ? (m - a) / (cut - a) : 1) : h.get(m)); // जहाँ जाना और लौटना मिलें वहीं मोड़
        raw.forEach((_, i) => { const w = Math.min(14, i, raw.length - 1 - i); let sum = 0; for (let j = i - w; j <= i + w; j++) sum += raw[j]; path[a + i] = sum / (w * 2 + 1); }); }
      for (let m = 1; m < N - 1; m++) vel[m] = (path[m + 1] - path[m - 1]) * FPS / 2; if (N > 2){ vel[N - 1] = vel[N - 2]; vel[0] = vel[1]; }
      const get = (arr, n, at) => { const z = Math.max(0, Math.min(N - 1.001, (n.t0 + at - t0) * FPS)), j = Math.floor(z); return arr[j] + (arr[j + 1] - arr[j]) * (z - j); }; for (const n of l){ n.sail.path = at => get(path, n, at); n.sail.speed = at => get(vel, n, at); }
    }
    for (let i = beats.length - 1, e = t, p = null; i >= 0; i--){ if (beats[i].place !== p){ p = beats[i].place; e = beats[i].t0 + beats[i].dur; } beats[i].s1 = e; }
    return {beats, names:all, cast:all.map((k, i) => cast(k, i)), intro, end:t, total:beats.length ? t + tail + outro : 0, W, H};
  }
  // चीज़ों के रंग: [रंग, पहचान, नाम]
  const COLORS = [["#d9362b", /^लाल/, "लाल"], ["#2f6fd6", /^नील/, "नीला"], ["#3f9d4a", /^हर[ाीे]/, "हरा"], ["#f2c230", /^पील/, "पीला"], ["#f4f5f7", /^सफ़?़?ेद/, "सफ़ेद"], ["#2b2f3a", /^काल/, "काला"], ["#ea7fae", /^गुलाबी/, "गुलाबी"], ["#ee8a2a", /^(?:नारंगी|केसरिया)/, "नारंगी"], ["#7f49b5", /^(?:बैंगनी|जामुनी)/, "बैंगनी"], ["#8a5a2f", /^भूर/, "भूरा"], ["#d9a520", /^(?:सुनहर|सोने)/, "सुनहरा"], ["#aab3c0", /^(?:चाँदी|सिल्वर|स्लेटी)/, "स्लेटी"]].map(([h, x, n]) => [h, new RegExp(nfc(x.source)), n]);
  // n लोग कहाँ खड़े होंगे (चीज़ें खाली जगह में रखने के लिए)
  const homes = (n, W, H) => { const u = Math.min(W / 1280, 1), gap = Math.min(W / (n + .4), 420 * Math.max(u, .75)); return {size:(H > W ? 1.05 : 1.25) * (n > 3 ? .8 : 1) * (n > 5 ? .8 : 1), at:Array.from({length:n}, (_, i) => W / 2 + (i - (n - 1) / 2) * gap)}; };
  const api = {COLORS, homes, STATES, relearn, tie, placeOf, AGES, xAt, segAt, glide, codec, heal, TONE, MEAN, mean, teach, unteach, LINE, PLACE, ACTIONS, SCENES, MOVES, LEAD, nfc, label, parse, stringify, names, timeline};
  return api;
})();
