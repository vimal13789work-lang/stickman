"use strict";
/* जीव इंजन: जानवर, पक्षी, डायनासोर, ड्रैगन और राक्षस जैसे जीव, जिनका ढाँचा इंसान जैसा नहीं है।
   हर एक्शन का इनका अपना रूप है: शेर दहाड़ते समय सिर उठाता है, पक्षी पंख मारता है, ड्रैगन आग उगलता है। */
const Creatures = (() => {
  const S = Math.sin, C = Math.cos, PI = Math.PI, TAU = PI * 2, INK = "#15181f";
  const ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  const rgb = h => { const x = h.length === 4 ? h[1] + h[1] + h[2] + h[2] + h[3] + h[3] : h.slice(1); return [0, 2, 4].map(i => parseInt(x.slice(i, i + 2), 16) || 0); };
  const shade = (h, k) => `rgb(${rgb(h).map(v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)).join()})`;

  /* चार पैर वाले: L लंबाई, D मोटाई, H पैर, N गर्दन, a गर्दन का कोण, R सिर, sn थूथन, w पैर की मोटाई */
  const q = o => ({f:"quad", L:100, D:46, H:52, N:26, a:.9, R:24, sn:14, w:11, ear:"round", tail:"long", ...o});
  const b = o => ({f:"bird", s:1, beak:14, leg:30, tail:"fan", ...o});
  const SPEC = {
    cat:q({n:"बिल्ली", g:"pet", c:"#e39a4a", L:78, D:34, H:40, N:14, R:24, sn:7, w:8, ear:"tri", tail:"up", wh:1, pat:"stripes", pc:"#b86f24"}),
    dog:q({n:"कुत्ता", g:"pet", c:"#c98f55", L:86, D:38, H:48, N:20, R:24, sn:17, w:9, ear:"flop", tail:"wag"}),
    rabbit:q({n:"खरगोश", g:"pet", c:"#e9e4dd", L:58, D:40, H:24, N:10, R:21, sn:6, w:8, ear:"hare", tail:"puff", wh:1, hop:1}),
    mouse:q({n:"चूहा", g:"pet", c:"#a9adb5", L:52, D:30, H:18, N:6, R:18, sn:12, w:5, ear:"big", tail:"thin", wh:1}),
    squirrel:q({n:"गिलहरी", g:"pet", c:"#b9773d", L:50, D:28, H:24, N:12, R:17, sn:8, w:6, ear:"tri", tail:"bushy", pat:"back", pc:"#5e3a1c"}),
    cow:q({n:"गाय", g:"pet", c:"#ffffff", L:134, D:64, H:62, N:24, a:.5, R:25, sn:20, w:13, ear:"side", tail:"tuft", horn:"short", pat:"patch", pc:"#4a3a30", nose:"#e7a9a4"}),
    buffalo:q({n:"भैंस", g:"pet", c:"#4d4f58", L:138, D:70, H:56, N:22, a:.35, R:26, sn:20, w:15, ear:"side", tail:"tuft", horn:"curl"}),
    goat:q({n:"बकरी", g:"pet", c:"#efe6d8", L:84, D:40, H:52, N:26, R:20, sn:16, w:8, ear:"flop", tail:"short", horn:"back", goatee:1}),
    sheep:q({n:"भेड़", g:"pet", c:"#f4f1ea", L:86, D:54, H:38, N:12, R:19, sn:13, w:8, ear:"side", tail:"puff", wool:1, hc:"#3a3d45"}),
    horse:q({n:"घोड़ा", g:"pet", c:"#9a5f33", L:128, D:54, H:82, N:58, a:1, R:22, sn:27, w:12, ear:"tri", tail:"hair", mane:"horse", mc:"#3c2415"}),
    donkey:q({n:"गधा", g:"pet", c:"#8f939c", L:108, D:48, H:64, N:42, a:.9, R:22, sn:24, w:11, ear:"hare", tail:"tuft", mane:"horse", mc:"#3f424a", nose:"#e8e4de"}),
    pig:q({n:"सुअर", g:"pet", c:"#f0a9a9", L:96, D:58, H:28, N:8, a:.3, R:26, sn:15, w:12, ear:"tri", tail:"curl", snout:"pig"}),
    camel:q({n:"ऊँट", g:"wild", c:"#d8ab6b", L:124, D:54, H:92, N:72, a:.85, R:21, sn:22, w:12, ear:"side", tail:"tuft", hump:1}),
    elephant:q({n:"हाथी", g:"wild", c:"#9aa1ad", L:160, D:100, H:78, N:16, a:.5, R:42, sn:0, w:27, ear:"huge", tail:"tuft", trunk:1}),
    lion:q({n:"शेर", g:"wild", c:"#e0a94e", L:116, D:50, H:58, N:24, R:29, sn:15, w:14, ear:"round", tail:"tuft", mane:"lion", mc:"#9a5a22", wh:1, roar:1}),
    lioness:q({n:"शेरनी", g:"wild", c:"#dcae63", L:112, D:46, H:56, N:24, R:27, sn:15, w:12, ear:"round", tail:"tuft", wh:1, roar:1}),
    tiger:q({n:"बाघ", g:"wild", c:"#ec9436", L:120, D:50, H:56, N:22, R:29, sn:14, w:14, ear:"round", tail:"long", pat:"stripes", pc:"#2a2118", wh:1, roar:1}),
    leopard:q({n:"चीता", g:"wild", c:"#e6b860", L:112, D:40, H:60, N:24, R:23, sn:12, w:10, ear:"round", tail:"long", pat:"spots", pc:"#4a3318", wh:1, roar:1}),
    bear:q({n:"भालू", g:"wild", c:"#6e4a30", L:120, D:74, H:42, N:14, a:.6, R:31, sn:16, w:19, ear:"round", tail:"puff", roar:1}),
    panda:q({n:"पांडा", g:"wild", c:"#ffffff", L:104, D:70, H:36, N:12, a:.6, R:31, sn:11, w:18, ear:"round", tail:"puff", lc:"#25272e", panda:1}),
    wolf:q({n:"भेड़िया", g:"wild", c:"#7c828d", L:108, D:44, H:58, N:26, R:24, sn:22, w:10, ear:"tri", tail:"bushlow", roar:1}),
    fox:q({n:"लोमड़ी", g:"wild", c:"#e0762c", L:88, D:34, H:44, N:22, R:21, sn:21, w:8, ear:"tri", tail:"brush"}),
    deer:q({n:"हिरन", g:"wild", c:"#c98a4b", L:98, D:42, H:76, N:46, a:1.1, R:19, sn:17, w:8, ear:"side", tail:"short", horn:"antler", pat:"dots", pc:"#f6e6cd"}),
    giraffe:q({n:"जिराफ़", g:"wild", c:"#efc257", L:112, D:52, H:104, N:138, a:1.2, R:20, sn:20, w:12, ear:"side", tail:"tuft", horn:"knob", pat:"spots", pc:"#a8672a"}),
    zebra:q({n:"ज़ेबरा", g:"wild", c:"#ffffff", L:118, D:50, H:70, N:48, a:1, R:21, sn:22, w:11, ear:"tri", tail:"tuft", mane:"horse", mc:"#20232b", pat:"stripes", pc:"#20232b"}),
    monkey:q({n:"बंदर", g:"wild", c:"#95633c", L:62, D:36, H:48, N:14, R:24, sn:9, w:8, ear:"big", tail:"loop", face:"#f0cfa6"}),
    rhino:q({n:"गैंडा", g:"wild", c:"#8b919b", L:142, D:78, H:46, N:18, a:.25, R:30, sn:26, w:20, ear:"tri", tail:"tuft", horn:"nose"}),
    hippo:q({n:"दरियाई घोड़ा", g:"wild", c:"#a48b9a", L:142, D:88, H:32, N:12, a:.3, R:32, sn:28, w:22, ear:"round", tail:"short"}),
    croc:q({n:"मगरमच्छ", g:"wild", c:"#6f9150", L:150, D:36, H:18, N:12, a:.1, R:18, sn:52, w:12, ear:"none", tail:"thick", spikes:1, teeth:1, roar:1}),
    turtle:q({n:"कछुआ", g:"wild", c:"#8db36a", L:76, D:28, H:20, N:26, a:.5, R:16, sn:6, w:11, ear:"none", tail:"short", shell:"#7a6a3a"}),
    lizard:q({n:"छिपकली", g:"wild", c:"#7fae5a", L:76, D:22, H:14, N:10, a:.2, R:13, sn:12, w:6, ear:"none", tail:"thick"}),
    calf:q({n:"बछड़ा", g:"pet", c:"#e8c9a0", L:78, D:38, H:52, N:18, a:.7, R:20, sn:14, w:9, ear:"side", tail:"tuft", nose:"#e7a9a4"}),
    bull:q({n:"साँड", g:"pet", c:"#5a3d2c", L:142, D:76, H:62, N:18, a:.35, R:29, sn:20, w:16, ear:"side", tail:"tuft", horn:"short", nose:"#c98f8a", roar:1}),
    puppy:q({n:"पिल्ला", g:"pet", c:"#f0d2a4", L:56, D:32, H:26, N:10, R:22, sn:11, w:8, ear:"flop", tail:"wag", pat:"patch", pc:"#a8703c"}),
    kitten:q({n:"बिल्ली का बच्चा", g:"pet", c:"#c9ccd4", L:50, D:26, H:22, N:8, R:21, sn:5, w:6, ear:"tri", tail:"up", wh:1, pat:"stripes", pc:"#8a8f9c"}),
    lamb:q({n:"मेमना", g:"pet", c:"#fffdf8", L:56, D:38, H:28, N:9, R:16, sn:10, w:6, ear:"side", tail:"puff", wool:1, hc:"#f0d9c4", hop:1}),
    nilgai:q({n:"नीलगाय", g:"wild", c:"#7f8ea3", L:118, D:54, H:80, N:46, a:1, R:20, sn:22, w:10, ear:"side", tail:"tuft", horn:"back", goatee:1}),
    stag:q({n:"बारहसिंगा", g:"wild", c:"#9a6236", L:116, D:50, H:86, N:52, a:1.1, R:21, sn:20, w:10, ear:"side", tail:"short", horn:"antler"}),
    fawn:q({n:"हिरन का बच्चा", g:"wild", c:"#dba063", L:62, D:30, H:52, N:26, a:1.1, R:17, sn:11, w:6, ear:"side", tail:"short", pat:"dots", pc:"#fdf3e0"}),
    yak:q({n:"याक", g:"wild", c:"#4a3a34", L:138, D:80, H:44, N:18, a:.3, R:28, sn:18, w:16, ear:"side", tail:"hair", horn:"curl", wool:1, hc:"#4a3a34"}),
    boar:q({n:"जंगली सुअर", g:"wild", c:"#5f5148", L:104, D:58, H:34, N:8, a:.25, R:27, sn:22, w:11, ear:"tri", tail:"tuft", snout:"pig", mane:"horse", mc:"#2f2723", roar:1}),
    panther:q({n:"काला तेंदुआ", g:"wild", c:"#33343f", L:116, D:42, H:58, N:22, R:24, sn:12, w:11, ear:"round", tail:"long", wh:1, roar:1}),
    whitetiger:q({n:"सफ़ेद बाघ", g:"wild", c:"#fbfaf6", L:120, D:50, H:56, N:22, R:29, sn:14, w:14, ear:"round", tail:"long", pat:"stripes", pc:"#3a3a44", wh:1, roar:1}),
    jackal:q({n:"सियार", g:"wild", c:"#b08a5a", L:92, D:36, H:50, N:24, R:20, sn:20, w:8, ear:"tri", tail:"brush", roar:1}),
    langur:q({n:"लंगूर", g:"wild", c:"#b9bcc4", L:66, D:34, H:58, N:16, R:22, sn:8, w:8, ear:"big", tail:"loop", face:"#2f3038"}),
    gorilla:q({n:"गोरिल्ला", g:"wild", c:"#3f4049", L:98, D:72, H:58, N:14, a:.8, R:32, sn:12, w:21, ear:"round", tail:"none", face:"#7d7a80", roar:1}),
    mongoose:q({n:"नेवला", g:"wild", c:"#a3825a", L:78, D:22, H:18, N:16, R:14, sn:13, w:6, ear:"round", tail:"brush"}),
    otter:q({n:"ऊदबिलाव", g:"wild", c:"#7a5338", L:84, D:32, H:18, N:16, R:19, sn:9, w:9, ear:"round", tail:"thick", wh:1}),
    porcupine:q({n:"साही", g:"wild", c:"#6b5a4c", L:72, D:46, H:20, N:6, R:18, sn:14, w:7, ear:"round", tail:"short", spikes:1, plates:1}),
    unicorn:q({n:"यूनिकॉर्न", g:"magic", c:"#fdf4fa", L:124, D:52, H:80, N:58, a:1, R:22, sn:25, w:11, ear:"tri", tail:"hair", mane:"horse", mc:"#d86bb0", horn:"uni"}),
    pegasus:q({n:"उड़ने वाला घोड़ा", g:"magic", c:"#f4f7fb", L:126, D:52, H:80, N:58, a:1, R:22, sn:26, w:11, ear:"tri", tail:"hair", mane:"horse", mc:"#8aa3c8", wings:"feather"}),
    dragon:q({n:"ड्रैगन", g:"dino", c:"#c23b2e", L:140, D:62, H:62, N:78, a:1, R:26, sn:28, w:17, ear:"none", tail:"spade", horn:"dragon", wings:"bat", spikes:1, belly:"#f2c97a", fire:1, teeth:1, roar:1}),
    greendragon:q({n:"हरा ड्रैगन", g:"dino", c:"#3f9a5a", L:124, D:70, H:46, N:58, a:1.1, R:30, sn:20, w:18, ear:"none", tail:"spade", horn:"dragon", wings:"bat", spikes:1, belly:"#e6efb0", fire:1, roar:1}),
    icedragon:q({n:"बर्फ़ वाला ड्रैगन", g:"dino", c:"#6fb3dc", L:144, D:54, H:66, N:88, a:1, R:24, sn:30, w:14, ear:"none", tail:"spade", horn:"dragon", wings:"bat", spikes:1, belly:"#eef8ff", fire:"ice", teeth:1, roar:1}),
    trike:q({n:"तीन सींग वाला डायनासोर", g:"dino", c:"#7fa06a", L:150, D:82, H:46, N:12, a:.2, R:34, sn:24, w:20, ear:"none", tail:"thick", horn:"trike", roar:1}),
    longneck:q({n:"लंबी गर्दन वाला डायनासोर", g:"dino", c:"#6d9fb0", L:170, D:88, H:74, N:178, a:1.05, R:22, sn:17, w:24, ear:"none", tail:"thick"}),
    stego:q({n:"काँटों वाला डायनासोर", g:"dino", c:"#c08a4a", L:160, D:84, H:44, N:22, a:.1, R:20, sn:20, w:19, ear:"none", tail:"thick", plates:1, roar:1}),
    trex:{f:"rex", n:"टी-रेक्स डायनासोर", g:"dino", c:"#6f9a4b", belly:"#dfe6b4", s:1.12, roar:1, tall:262},
    raptor:{f:"rex", n:"छोटा डायनासोर", g:"dino", c:"#c0703a", belly:"#f2ddb0", s:.72, roar:1, tall:168},
    ptero:b({n:"उड़ने वाला डायनासोर", g:"dino", c:"#a07a55", s:1.35, beak:46, leg:26, tail:"none", crest:"bone", wing:"bat", fly:1}),
    parrot:b({n:"तोता", g:"bird", c:"#3fa34d", beak:12, hook:1, bc:"#d8402f", tail:"long", ring:"#d8402f"}),
    crow:b({n:"कौआ", g:"bird", c:"#33363f", beak:20, bc:"#15181f"}),
    sparrow:b({n:"चिड़िया", g:"bird", c:"#b98352", s:.78, beak:10, belly:"#f3e6d2"}),
    pigeon:b({n:"कबूतर", g:"bird", c:"#8f9db3", beak:11, ring:"#4b9a7a"}),
    peacock:b({n:"मोर", g:"bird", c:"#1f6fb5", s:1.12, beak:13, neck:36, leg:44, tail:"peacock", crest:"fan"}),
    owl:b({n:"उल्लू", g:"bird", c:"#94704a", s:1.05, beak:8, owl:1, belly:"#e6d3b3"}),
    hen:b({n:"मुर्गी", g:"bird", c:"#f3ede2", s:1.02, beak:11, comb:1, tail:"up"}),
    rooster:b({n:"मुर्गा", g:"bird", c:"#c4552a", s:1.15, beak:12, comb:2, tail:"cock", leg:36}),
    chick:b({n:"चूज़ा", g:"bird", c:"#ffd84f", s:.62, beak:8, tail:"none"}),
    duck:b({n:"बत्तख", g:"bird", c:"#fbf6e8", s:1, beak:20, flat:1, neck:18, leg:18, tail:"up"}),
    swan:b({n:"हंस", g:"bird", c:"#ffffff", s:1.15, beak:17, neck:58, leg:18, tail:"up"}),
    eagle:b({n:"गरुड़ या चील", g:"bird", c:"#6b4527", s:1.35, beak:17, hook:1, hc:"#ffffff"}),
    vulture:b({n:"गिद्ध", g:"bird", c:"#4a4038", s:1.3, beak:20, hook:1, neck:24, hc:"#e2b29b", ruff:1}),
    penguin:b({n:"पेंगुइन", g:"bird", c:"#262b36", s:1.15, beak:13, leg:10, belly:"#ffffff", upright:1, tail:"none"}),
    ostrich:b({n:"शुतुरमुर्ग", g:"bird", c:"#3b3532", s:1.4, beak:15, neck:84, leg:84, hc:"#e2b8a2", tail:"up"}),
    cuckoo:b({n:"कोयल", g:"bird", c:"#23262f", s:.86, beak:13, bc:"#9fb36a", tail:"long"}),
    myna:b({n:"मैना", g:"bird", c:"#6a4630", s:.86, beak:11, bc:"#f2b82e", hc:"#2b2622", belly:"#c9a080"}),
    egret:b({n:"बगुला", g:"bird", c:"#ffffff", s:1.05, beak:26, bc:"#f2b82e", neck:50, leg:62, tail:"none"}),
    crane:b({n:"सारस", g:"bird", c:"#b9c2cf", s:1.3, beak:24, neck:72, leg:80, hc:"#d8402f", tail:"up"}),
    woodpecker:b({n:"कठफोड़वा", g:"bird", c:"#d9a23a", s:.9, beak:25, bc:"#3a404c", hc:"#d8402f", belly:"#f7f1e2"}),
    kingfisher:b({n:"किंगफ़िशर", g:"bird", c:"#2a8fc9", s:.84, beak:28, bc:"#d8402f", belly:"#e58a3a", tail:"none"}),
    hawk:b({n:"बाज़", g:"bird", c:"#8a5f3a", s:1.2, beak:15, hook:1, belly:"#ecd9b8"}),
    flamingo:b({n:"फ्लेमिंगो", g:"bird", c:"#f59ab0", s:1.2, beak:18, hook:1, bc:"#3a404c", neck:74, leg:84, tail:"up"}),
    toucan:b({n:"टूकन", g:"bird", c:"#25272f", s:1, beak:42, bc:"#f59a2e", belly:"#fff6d8"}),
    bat:b({n:"चमगादड़", g:"bird", c:"#4c4256", s:.9, beak:0, wing:"bat", fly:1, ears:1, tail:"none", leg:10}),
    snake:{f:"snake", n:"साँप", g:"wild", c:"#6f8f3a", pc:"#c9d58a", s:1, tall:150},
    python:{f:"snake", n:"अजगर", g:"wild", c:"#8a7440", pc:"#4a3a1c", s:1.45, tall:215},
    cobra:{f:"snake", n:"नाग", g:"magic", c:"#4a4336", pc:"#d9b25a", s:1.25, hood:1, gem:1, tall:190},
    fish:{f:"fish", n:"मछली", g:"sea", c:"#ee8a35", s:1, tall:140},
    goldfish:{f:"fish", n:"सुनहरी मछली", g:"sea", c:"#f7b52c", s:.8, tall:112},
    bluefish:{f:"fish", n:"नीली मछली", g:"sea", c:"#3f8fe0", s:.95, tall:133},
    shark:{f:"fish", n:"शार्क", g:"sea", c:"#8a98a8", s:1.7, shark:1, roar:1, tall:180},
    whale:{f:"fish", n:"व्हेल", g:"sea", c:"#4f7fae", s:2, whale:1, tall:210},
    dolphin:{f:"fish", n:"डॉल्फ़िन", g:"sea", c:"#7fa7c4", s:1.35, dolphin:1, tall:170},
    octopus:{f:"octo", n:"ऑक्टोपस", g:"sea", c:"#b2549a", s:1, tall:170},
    crab:{f:"crab", n:"केकड़ा", g:"sea", c:"#d9482f", s:1, tall:100},
    frog:{f:"frog", n:"मेंढक", g:"pet", c:"#5fa84a", s:1, tall:100},
    butterfly:{f:"bug", n:"तितली", g:"bug", c:"#e06aa0", s:1, wing:"butter", tall:170},
    bee:{f:"bug", n:"मधुमक्खी", g:"bug", c:"#f3bf2c", s:.85, wing:"bee", stripe:1, tall:160},
    bluefly:{f:"bug", n:"नीली तितली", g:"bug", c:"#3f8fe0", s:.95, wing:"butter", tall:165},
    firefly:{f:"bug", n:"जुगनू", g:"bug", c:"#d8ea4a", s:.75, wing:"bee", tall:145},
    ant:{f:"ant", n:"चींटी", g:"bug", c:"#5a3326", s:1, tall:80},
    spider:{f:"spider", n:"मकड़ी", g:"bug", c:"#3b3541", s:1, tall:120},
    slime:{f:"blob", n:"चिपचिपा राक्षस", g:"monster", c:"#6cc04a", s:1, eyes:2, tall:150},
    eyeblob:{f:"blob", n:"कई आँखों वाला राक्षस", g:"monster", c:"#9a5cc0", s:1.2, eyes:5, tent:1, teeth:1, roar:1, tall:180},
    furball:{f:"blob", n:"बालों वाला राक्षस", g:"monster", c:"#3f8fc4", s:1.25, eyes:1, fur:1, horns:1, teeth:1, legs:1, roar:1, tall:200},
    toothy:{f:"blob", n:"बड़े मुँह वाला राक्षस", g:"monster", c:"#d95a3a", s:1.2, eyes:3, legs:1, horns:1, teeth:2, roar:1, tall:180},
    sheet:{f:"ghost", n:"सफ़ेद भूत", g:"ghost", c:"#f7f8fc", s:1, tall:210},
    shadow:{f:"ghost", n:"काला साया", g:"ghost", c:"#2b2b3d", s:1.2, dark:1, roar:1, tall:240},
    golem:{f:"bulk", n:"पत्थर का राक्षस", g:"monster", c:"#8d939c", s:1.2, rock:1, roar:1, tall:270},
    yeti:{f:"bulk", n:"बर्फ़ का राक्षस", g:"monster", c:"#e8f0f6", s:1.2, fur:1, face:"#9fc0d8", roar:1, tall:270},
    lava:{f:"bulk", n:"आग का राक्षस", g:"monster", c:"#5a2a22", s:1.2, lava:1, fire:1, horns:1, roar:1, tall:275},
    treeman:{f:"tree", n:"पेड़ वाला राक्षस", g:"monster", c:"#7a5534", s:1, tall:300, roar:1},
    hydra:{f:"hydra", n:"तीन सिर वाला ड्रैगन", g:"dino", c:"#4a8a6a", belly:"#dfeac0", s:1, fire:1, teeth:1, roar:1, tall:250},
  };
  for (const k in SPEC) if (!SPEC[k].tall){ const s = SPEC[k]; s.tall = s.f === "quad" ? s.H + s.D * .75 + S(s.a) * s.N + s.R * 1.6 : (s.leg + 74 + (s.neck || 0)) * s.s + (s.fly ? 66 : 0); }
  const GROUPS = [["pet", "पालतू और छोटे"], ["wild", "जंगल के जानवर"], ["bird", "पक्षी"], ["sea", "पानी के जीव"], ["bug", "कीड़े"], ["dino", "ड्रैगन और डायनासोर"], ["monster", "राक्षस"], ["ghost", "भूत"], ["magic", "जादुई जीव"]];

  /* एक्शन को जीव की हरकत में बदलना। लौटाता है: gait चाल, lift ऊपर, pitch आगे पीछे झुकाव, low नीचे दबना,
     head सिर का कोण, nod, shake, paw आगे का पैर, flap पंख, roar मुँह, fire आग, shut आँखें बंद */
  function motion(f, sp){
    const t = f.t, qa = f.q ?? t, m = {gait:0, ph:0, lift:0, pitch:0, low:0, head:S(t * 1.1) * .04, dx:0, paw:0, flap:0, roar:0, fire:0, shut:0, wag:S(t * 3) * .35, rot:0, tremble:0, sway:S(t * 1.9) * .012, sit:0};
    const a = f.act || "", go = k => ease(Math.min(qa / .3, 1)) * k, beat = v => Math.abs(S(qa * v));
    if (f.moving || /^(walk|near|far|enter|exit|run|sneak|limp|crawl|cycle|drive)$/.test(a)){ m.gait = a === "run" || a === "drive" || a === "cycle" ? 1.5 : a === "sneak" || a === "crawl" ? .7 : 1; m.ph = f.dist !== undefined && f.moving ? f.dist * (a === "run" ? .042 : .06) : qa * (a === "run" ? 15 : 8.5); if (a === "sneak" || a === "crawl"){ m.low = 14; m.head -= .3; } m.flap = .5; if (sp.fly || a === "fly"){ m.lift = 60; m.flap = 1; } if (!f.moving) m.gait *= .8; return m; }
    switch (a){
      case "jump": case "victory": m.lift = beat(4.6) * 70; m.pitch = -.12 * beat(4.6); m.head += .25; m.flap = 1; m.wag = S(t * 12) * .8; break;
      case "dance": case "clap": case "drum": case "guitar": case "flute": case "sing": m.lift = beat(6) * 16; m.pitch = S(qa * 6) * .1; m.paw = beat(6) * .8; m.head += S(qa * 6) * .2; m.wag = S(t * 10) * .8; m.flap = .7; if (a === "sing" || a === "flute") m.roar = .5 + .4 * S(qa * 5); break;
      case "fly": m.lift = go(sp.wings || sp.f === "bird" || sp.f === "bug" ? 130 : 70) + S(t * 3) * 10; m.flap = 1.2; m.pitch = -.1; m.gait = .5; m.ph = qa * 6; break;
      case "sit": case "kneel": case "yoga": case "type": case "read": case "write": m.sit = go(1); if (a !== "sit") m.head -= .25; break;
      case "sleep": m.low = go(1) * 99; m.shut = 1; m.head = -.55; m.sway = S(t * 1.6) * .03; m.wag = 0; break;
      case "fall": case "dizzy": if (a === "fall"){ if (sp.f === "quad" || sp.f === "hydra"){ m.low = ease(qa * 2.4) * 99; m.head = -.5; m.lift = Math.max(0, S(Math.min(1, qa * 2.4) * PI)) * 14; } else m.rot = -ease(qa * 2.4) * 1.5; m.shut = qa > .3 ? 1 : 0; } else { m.pitch = S(qa * 3) * .14; m.head = S(qa * 3) * .4; } break;
      case "eat": case "drink": case "dig": case "sweep": case "cook": m.head = -go(1.05) + S(qa * 9) * .1; m.roar = beat(8) * .4; if (a === "dig") m.paw = beat(9); break;
      case "shout": case "roar": m.head = go(.45); m.roar = go(1); m.pitch = -.06; m.tremble = .6; break;
      case "firebreath": m.head = go(.1); m.roar = go(1); m.fire = go(1); m.pitch = -.04; break;
      case "angry": case "attack": case "punch": case "kick": case "push": case "swordfight": m.pitch = -go(.12) * beat(5); m.paw = beat(5) * 1.4; m.dx = beat(5) * 26; m.roar = .45; m.head += .05; m.flap = .5; break;
      case "wave": case "thumbs": case "point": case "salute": case "bless": case "stop": case "beckon": case "give": case "shake": case "comfort": case "knock": case "photo": case "phone": case "selfie": case "throw": case "catch": case "magic": case "arrow": m.paw = go(1.5) + S(qa * 9) * .25; m.pitch = -.05; m.head += .1; m.flap = .5; break;
      case "namaste": case "bow": case "pray": case "stretch": m.pitch = go(.3); m.head = -go(.5); break;
      case "scared": case "shiver": case "hide": case "cough": case "sneeze": m.low = go(12); m.tremble = 1; m.head -= .2; m.wag = -.6; break;
      case "yes": m.head += S(qa * 8) * .28; break;
      case "no": case "search": m.dx = 0; m.shake = S(qa * (a === "no" ? 9 : 2.6)); break;
      case "cry": case "shy": case "lookdown": case "ache": case "tired": case "facepalm": m.head = -go(.6); m.wag = -.2; if (a === "tired") m.roar = .3; break;
      case "lookup": case "surprise": m.head = go(.5); if (a === "surprise") m.lift = qa < .4 ? S(qa / .4 * PI) * 24 : 0; break;
      case "laugh": m.head = .2 + S(qa * 14) * .05; m.roar = .5; m.lift = beat(13) * 3; break;
      case "hug": case "whisper": m.dx = go(14); m.head -= .1; break;
      case "climb": m.pitch = -go(.7); m.gait = .8; m.ph = qa * 7; m.lift = go(30); break;
      case "swim": m.gait = 1; m.ph = qa * 8; m.lift = -14 + S(t * 3) * 5; break;
      case "wag": m.wag = S(t * 16) * 1.1; m.pitch = S(t * 16) * .02; m.head += .1; break;
      case "spin": case "proud": m.head += .2; break;
      default: if (a) m.head += S(qa * 5) * .12;
    }
    return m;
  }

  function draw(c, {x, ground, z, dir = 1, face, look, name, font}){
    const sp = SPEC[look.beast], size = {tiny:.5, kid:.7, normal:1, tall:1.15, giant:1.5}[look.size] || 1, k = z * size, t = face.t || 0, m = motion(face, sp);
    const col = look.skin && look.skin.toLowerCase() !== "#ffffff" ? look.skin : sp.c, mood = face.mood, open = Math.max(m.roar, Math.min(1, (face.open || 0) * 1.05));
    const turn = face.turn ? (C(face.turn) < 0 ? -1 : 1) * Math.max(.12, Math.abs(C(face.turn))) : 1, jit = m.tremble ? S(t * 42) * 1.6 * m.tremble : 0;
    const P = {}; // हर ढाँचा यहाँ सिर की जगह और नाप बताता है: hx, hy, hr, top
    c.save(); c.translate(x, ground); c.scale(k, k);
    const air = Math.max(0, m.lift) + ((sp.fly || sp.f === "bug") && !m.lift ? 60 + S(t * 3) * 7 : 0), wide = sp.L ? sp.L * .52 : 48 * (sp.s || 1);
    c.fillStyle = "rgba(20,25,35,.10)"; c.beginPath(); c.ellipse(0, 3, Math.max(16, wide - air * .15), 6, 0, 0, 7); c.fill();
    c.translate(jit + m.dx * dir, -m.lift); c.scale(dir * turn, 1); c.lineCap = c.lineJoin = "round"; c.strokeStyle = INK;
    if (m.rot){ c.translate(0, -8); c.rotate(m.rot); }
    const K = {c, sp, col, m, t, mood, open, blink:face.blink, look, P, hold:face, wide};
    K.flames = flames; if (!(RealCast.beastOn(look) && RealCast.beast(K, look.beast))) FORM[sp.f](K);
    c.restore();
    // सिर की जगह दुनिया के हिसाब से
    let hx = P.hx, hy = P.hy; if (m.rot){ const a = m.rot, X = hx * C(a) - hy * S(a), Y = hx * S(a) + hy * C(a) - 8; hx = X; hy = Y; }
    const at = {x:x + (hx * dir * turn + m.dx * dir) * k, y:ground + (hy - m.lift) * k, r:Math.max(26, P.hr * 1.15) * k}, topY = Math.min(hy - P.hr - (P.up || 6), P.top ?? 1e9);
    if (name){
      c.font = `700 ${24 * z}px ${font}`; c.textAlign = "center"; c.lineWidth = 6 * z; c.strokeStyle = "rgba(255,255,255,.92)"; c.fillStyle = CharacterEngine.textColor(look.color); c.lineJoin = "round";
      const y = ground + (topY - m.lift) * k - 12 * z; c.strokeText(name, at.x, y); c.fillText(name, at.x, y); at.top = y - 26 * z;
    } else at.top = ground + (topY - m.lift) * k - 8 * z;
    return at;
  }

  /* ---- मिलकर काम आने वाले टुकड़े ---- */
  function tools(K){
    const {c} = K, path = p => { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); }, line = (p, w = 4, col = INK) => { c.lineWidth = w; c.strokeStyle = col; path(p); c.stroke(); };
    const limb = (p, w, col) => { line(p, w + 6); line(p, w, col); }, poly = (p, col, w = 4) => { path(p); c.closePath(); c.fillStyle = col; c.fill(); if (w){ c.lineWidth = w; c.strokeStyle = INK; c.stroke(); } };
    const oval = (x, y, a, b, col, r = 0, w = 4) => { c.beginPath(); c.ellipse(x, y, a, b, r, 0, 7); c.fillStyle = col; c.fill(); if (w){ c.lineWidth = w; c.strokeStyle = INK; c.stroke(); } };
    const curve = (a, b, d, w, col) => { for (const [ww, cc] of [[w + 6, INK], [w, col]]){ c.lineWidth = ww; c.strokeStyle = cc; c.beginPath(); c.moveTo(...a); c.quadraticCurveTo(...b, ...d); c.stroke(); } };
    return {path, line, limb, poly, oval, curve};
  }
  // आँखें: हर भाव के लिए; (x, y) पीछे वाली आँख, g = दूरी, s = नाप
  function eyes(K, x, y, g, s, n = 2){
    const {c, mood, blink, m} = K; const shut = m.shut || mood === "sleep", list = n === 1 ? [x + g / 2] : [x, x + g]; c.strokeStyle = K.eye || INK; c.fillStyle = K.eye || INK;
    for (const e of list){
      const r = n === 1 ? s * 2 : s; c.lineWidth = 3;
      if (shut || mood === "cry" || mood === "laugh" || mood === "shy"){ c.beginPath(); shut || mood === "cry" ? c.arc(e, y - r * .3, r, 0, PI) : c.arc(e, y + r * .3, r, PI, 0); c.stroke(); }
      else if (mood === "love"){ c.save(); c.fillStyle = "#d6336c"; c.translate(e, y); c.scale(r / 7, r / 7); c.beginPath(); c.moveTo(0, 8); c.bezierCurveTo(-13, -2, -5, -11, 0, -4); c.bezierCurveTo(5, -11, 13, -2, 0, 8); c.fill(); c.restore(); }
      else if (n === 1 || mood === "surprise" || mood === "scared" || K.big){ c.fillStyle = "#fff"; c.lineWidth = 2.6; c.strokeStyle = INK; c.beginPath(); c.arc(e, y, r * 1.45, 0, 7); c.fill(); c.stroke(); c.fillStyle = INK; c.beginPath(); c.ellipse(e + r * .3, y, r * .6, blink ? 1 : r * .6, 0, 0, 7); c.fill(); }
      else { if (mood === "wink" && e === x){ c.beginPath(); c.moveTo(e - r, y); c.lineTo(e + r, y + 1); c.stroke(); continue; } c.beginPath(); c.ellipse(e, y, r * .75, blink ? .9 : r, 0, 0, 7); c.fill(); if (!blink && !K.eye){ c.fillStyle = "#fff"; c.beginPath(); c.arc(e + r * .22, y - r * .35, r * .3, 0, 7); c.fill(); c.fillStyle = INK; } }
    }
    c.lineWidth = 3.4; c.strokeStyle = K.eye || INK; const L = list[0], R = list[list.length - 1], q = s * 1.9;
    if (mood === "angry"){ c.beginPath(); c.moveTo(L - q * .6, y - q * 1.35); c.lineTo(L + q * .6, y - q * .75); c.moveTo(R + q * .7, y - q * 1.35); c.lineTo(R - q * .5, y - q * .75); c.stroke(); }
    if (mood === "sad" || mood === "scared"){ c.beginPath(); c.moveTo(L - q * .7, y - q * .8); c.lineTo(L + q * .5, y - q * 1.35); c.moveTo(R + q * .7, y - q * .8); c.lineTo(R - q * .4, y - q * 1.35); c.stroke(); }
    if (mood === "cry"){ c.strokeStyle = "#2f7fd0"; const d = K.t * 26 % 14; for (const e of list){ c.beginPath(); c.moveTo(e, y + s + d); c.lineTo(e, y + s + d + 5); c.stroke(); } }
    c.strokeStyle = INK;
  }
  function flames(K, x, y, power, ice){
    const {c, t} = K; for (let i = 0; i < 16; i++){ const u = (i / 16 + t * 1.7) % 1, d = u * 170 * power, w = (6 + u * 26) * power, yy = y + S(i * 7.3 + t * 9) * u * 24; c.globalAlpha = (1 - u) * .85; c.fillStyle = ice ? ["#cfeeff", "#8fd0f5", "#ffffff"][i % 3] : ["#f2c230", "#f08a24", "#d8402f"][i % 3]; c.beginPath(); c.arc(x + d, yy, w, 0, 7); c.fill(); } c.globalAlpha = 1;
  }
  function wing(K, x, y, len, kind, col, back){
    const {c, m, t} = K, f = m.flap ? S(t * 11 * Math.min(1.2, m.flap + .3)) * .75 * m.flap : S(t * 1.6) * .05, up = m.flap ? -.2 + f : (back ? -.5 : -.3) + f;
    c.save(); c.translate(x, y); c.rotate(up); c.strokeStyle = INK; c.lineWidth = 4; c.fillStyle = col; c.beginPath(); c.moveTo(0, 0);
    if (kind === "bat"){ c.lineTo(-len * .35, -len * .75); c.lineTo(-len * 1.05, -len * .8); c.quadraticCurveTo(-len * .92, -len * .5, -len * 1.1, -len * .28); c.quadraticCurveTo(-len * .75, -len * .35, -len * .68, -len * .02); c.quadraticCurveTo(-len * .45, -len * .2, -len * .22, len * .1); c.closePath(); c.fill(); c.stroke(); c.lineWidth = 2.6; c.beginPath(); c.moveTo(-len * .35, -len * .75); c.lineTo(-len * 1.08, -len * .28); c.moveTo(-len * .35, -len * .75); c.lineTo(-len * .68, -len * .02); c.stroke(); }
    else { c.quadraticCurveTo(-len * .1, -len * .8, -len * .95, -len * .85); c.quadraticCurveTo(-len * 1.02, -len * .55, -len * .82, -len * .45); c.quadraticCurveTo(-len * .9, -len * .25, -len * .62, -len * .18); c.quadraticCurveTo(-len * .6, 0, -len * .3, len * .04); c.closePath(); c.fill(); c.stroke(); c.lineWidth = 2.4; for (const [a, b] of [[-.82, -.45], [-.62, -.18]]){ c.beginPath(); c.moveTo(len * a, len * b); c.lineTo(len * a * .55, len * b * 1.25); c.stroke(); } }
    c.restore();
  }

  const FORM = {
    quad(K){
      const {c, sp, col, m, t, P} = K, {limb, poly, oval, line, curve, path} = tools(K), dark = shade(col, -.22), leg = sp.lc || col, D = sp.D, L = sp.L;
      const lying = m.low > 50, H = lying ? 4 : Math.max(8, sp.H - m.low), pit = m.pitch - m.sit * .42, bob = m.gait ? Math.abs(S(m.ph)) * 3 * m.gait : (1 + S(t * 1.9)) * .8;
      const cy = -(H + D / 2) - bob + m.sit * -2, rotAt = (px, py) => { const X = px + L * .38, Y = py; return [X * C(pit) - Y * S(pit) - L * .38, X * S(pit) + Y * C(pit) + cy + m.sit * sp.H * .5]; };
      // पैर: [कहाँ से, सामने का है, दूर वाला है, चाल का पल]
      const foot = (bx, front, far, ph) => {
        const h = rotAt(bx, D * .22), s = m.gait * S(m.ph + ph), up = m.gait * Math.max(0, C(m.ph + ph)) * sp.H * .22, w = sp.w, g = far ? shade(leg, -.18) : leg;
        if (lying){ limb([h, [h[0] + (front ? 24 : 10), -w * .45], [h[0] + (front ? 40 : 34), -w * .45]], w, g); return; }
        if (m.sit > .5 && !front){ limb([h, [h[0] + sp.H * .34, h[1] + 4], [h[0] + sp.H * .1, -w * .4], [h[0] + sp.H * .42, -w * .4]], w, g); return; }
        const paw = front && !far ? m.paw : 0, y1 = -w * .3 - up; if (paw > .05){ const a = Math.min(1.7, paw), k = [h[0] + S(a) * sp.H * .5, h[1] + C(a) * sp.H * .45]; limb([h, k, [k[0] + S(a + .5) * sp.H * .45, k[1] + C(a + .5) * sp.H * .4]], w, g); return; }
        const fx = h[0] + s * sp.H * .34 + (m.sit > .5 ? 6 : 0), kx = (h[0] + fx) / 2 + (front ? 3 : -5) * (1 + up * .1); limb([h, [kx, (h[1] + y1) / 2], [fx, y1]], w, g);
      };
      const tail = rotAt(-L * .5, -D * .12), W = m.wag, tl = sp.tail;
      if (sp.wings) wing(K, ...rotAt(L * .12, -D * .35), 96, sp.wings, sp.wings === "bat" ? shade(col, -.28) : shade(col, -.08), true);
      if (tl === "long" || tl === "tuft" || tl === "thin" || tl === "loop" || tl === "up" || tl === "wag"){ const u = tl === "up" ? -1 : tl === "wag" ? -.75 : tl === "loop" ? -.9 : tl === "tuft" ? .85 : .25, len = tl === "tuft" ? D * .9 : L * .55, e = [tail[0] - len * (tl === "tuft" ? .35 : .75) + W * 10, tail[1] + len * u + W * 8]; curve(tail, [tail[0] - len * .75, tail[1] + (u > 0 ? 0 : 10)], e, tl === "thin" ? 2 : Math.max(4, sp.w * .5), tl === "thin" ? "#e0a0a0" : col); if (tl === "tuft") oval(e[0], e[1] + 6, 6, 10, sp.mc || shade(col, -.45), W * .4, 3); if (tl === "loop") curve(e, [e[0] - 6, e[1] - 22], [e[0] + 14, e[1] - 14], 5, col); }
      if (tl === "puff" || tl === "short") oval(tail[0] - 4, tail[1], tl === "puff" ? 10 : 7, tl === "puff" ? 10 : 6, shade(col, .4), 0, 3.5);
      if (tl === "curl"){ c.lineWidth = 5; c.beginPath(); c.arc(tail[0] - 9, tail[1], 8, 0, 5.2); c.stroke(); }
      if (tl === "hair") poly([[tail[0] + 2, tail[1] - 4], [tail[0] - 26 + W * 8, tail[1] + 14], [tail[0] - 30 + W * 14, tail[1] + 66], [tail[0] - 12 + W * 10, tail[1] + 58], [tail[0] + 2, tail[1] + 16]], sp.mc);
      if (tl === "brush" || tl === "bushlow" || tl === "bushy"){ const up = tl === "bushy", e = up ? [tail[0] - 20, tail[1] - 62] : [tail[0] - 58, tail[1] + (tl === "brush" ? 14 : 34) + W * 10]; c.fillStyle = col; c.lineWidth = 4; c.beginPath(); c.moveTo(tail[0] + 4, tail[1] - 5); if (up){ c.bezierCurveTo(tail[0] - 40, tail[1] + 12, tail[0] - 38, tail[1] - 34, tail[0] - 24, tail[1] - 48); c.bezierCurveTo(tail[0] + 2, tail[1] - 54, tail[0] - 14, tail[1] - 12, tail[0] + 6, tail[1] + 8); } else { c.quadraticCurveTo(tail[0] - 34, tail[1] - 18, ...e); c.quadraticCurveTo(tail[0] - 26, tail[1] + 34, tail[0] + 4, tail[1] + 9); } c.closePath(); c.fill(); c.stroke(); if (tl === "brush") oval(e[0] + 8, e[1], 9, 7, "#fff", 0, 0); }
      if (tl === "thick" || tl === "spade"){ const n = L * (tl === "spade" ? .75 : .62), e = [tail[0] - n, -10 + W * 8 - (tl === "spade" ? 26 : 0)]; c.fillStyle = col; c.lineWidth = 4; c.beginPath(); c.moveTo(tail[0] + 16, tail[1] - D * .28); c.quadraticCurveTo(tail[0] - n * .45, tail[1] - 4, ...e); c.quadraticCurveTo(tail[0] - n * .4, tail[1] + D * .55, tail[0] + 16, tail[1] + D * .42); c.closePath(); c.fill(); c.stroke(); if (tl === "spade") poly([[e[0] + 6, e[1] - 2], [e[0] - 10, e[1] - 18], [e[0] - 34, e[1] - 4], [e[0] - 12, e[1] + 12]], shade(col, -.25)); }
      foot(L * .3, true, true, PI); foot(-L * .3, false, true, 0);
      // पीठ के काँटे
      if (sp.spikes || sp.plates) for (let i = 0; i < (sp.plates ? 6 : 7); i++){ const u = -.42 + i * (sp.plates ? .165 : .13), h = sp.plates ? 34 - Math.abs(i - 2.5) * 6 : 12, p0 = rotAt(L * u - (sp.plates ? 13 : 7), -D * (.42 - Math.abs(u) * .2)), p1 = rotAt(L * u + (sp.plates ? 13 : 7), -D * (.42 - Math.abs(u) * .2)), p2 = rotAt(L * u - 3, -D * .46 - h); poly([p0, p2, p1], shade(col, -.32), 3.5); }
      if (sp.hump) { const p = rotAt(-4, -D * .42); oval(p[0], p[1], 28, 24, col, 0, 4); }
      // गर्दन
      const nb = rotAt(L * .36, -D * .12), ang = sp.a * (1 - m.sit * .1) + m.head * (sp.N > 60 ? .55 : 1) - pit * .4 - (lying ? .5 : 0), hd = [nb[0] + C(ang) * (sp.N + sp.R * .55), nb[1] - S(ang) * (sp.N + sp.R * .55)]; if (hd[1] > -sp.R) hd[1] = -sp.R;
      const nw = Math.min(D * .62, sp.R * 1.25), n1 = [nb[0] + C(ang + .25) * sp.N * .5 + (sp.N > 40 ? 4 : 0), nb[1] - S(ang + .25) * sp.N * .5];
      const neck = (w, cc) => { c.lineWidth = w; c.strokeStyle = cc; c.beginPath(); c.moveTo(...nb); c.quadraticCurveTo(n1[0] + 6, n1[1] + 8, ...hd); c.stroke(); };
      neck(nw + 7, INK);
      // शरीर
      const mid = rotAt(0, 0); c.save(); c.translate(...mid); c.rotate(pit + m.sway); c.beginPath();
      if (sp.wool){ for (let i = 0; i < 14; i++){ const a = i / 14 * TAU, X = C(a) * L * .48, Y = S(a) * D * .46; c.moveTo(X + 15, Y); c.arc(X, Y, 15, 0, 7); } c.fillStyle = col; c.lineWidth = 8; c.strokeStyle = INK; c.stroke(); c.fill(); c.beginPath(); c.ellipse(0, 0, L * .5, D * .5, 0, 0, 7); c.fill(); c.lineWidth = 2.5; for (let i = 0; i < 6; i++){ c.beginPath(); c.arc(-L * .3 + i * L * .12, (i % 2 ? 6 : -8), 8, .4, 2.8); c.stroke(); } }
      else { c.ellipse(0, 0, L * .55, D * .5, 0, 0, 7); c.fillStyle = col; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); c.save(); c.clip();
        if (sp.belly){ c.fillStyle = sp.belly; c.beginPath(); c.ellipse(6, D * .42, L * .46, D * .3, 0, 0, 7); c.fill(); }
        c.fillStyle = c.strokeStyle = sp.pc || INK;
        if (sp.pat === "stripes"){ c.lineWidth = Math.max(4, L * .045); for (let i = -4; i < 5; i++){ c.beginPath(); c.moveTo(i * L * .125, -D * .55); c.quadraticCurveTo(i * L * .125 + 8, -D * .1, i * L * .125 - 2, D * (.05 + (i % 2) * .14)); c.stroke(); } }
        if (sp.pat === "spots" || sp.pat === "dots") for (let i = 0; i < 16; i++){ const X = (i * 37 % 100 / 100 - .5) * L, Y = ((i * 53 % 80) / 80 - .55) * D * .85, r = sp.pat === "dots" ? 3 : D * .09 + i % 3; c.beginPath(); c.ellipse(X, Y, r * 1.2, r, i, 0, 7); c.fill(); }
        if (sp.pat === "patch"){ for (const [X, Y, r] of [[-.3, -.2, .3], [.12, .1, .24], [.38, -.35, .2]]){ c.beginPath(); c.ellipse(X * L, Y * D, r * L * .7, r * D * 1.3, X, 0, 7); c.fill(); } }
        if (sp.pat === "back"){ c.lineWidth = 5; for (const Y of [-.36, -.2]){ c.beginPath(); c.moveTo(-L * .5, Y * D + 4); c.quadraticCurveTo(0, Y * D - 6, L * .5, Y * D + 4); c.stroke(); } }
        if (sp.panda){ c.fillStyle = sp.lc; c.fillRect(L * .16, -D, L * .22, D * 2); }
        c.restore(); }
      c.restore();
      if (sp.shell){ const p = rotAt(-4, 2); c.fillStyle = sp.shell; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.ellipse(p[0], p[1], L * .56, D * 1.05, pit, PI, 0); c.closePath(); c.fill(); c.stroke(); c.lineWidth = 2.6; for (const u of [-.28, 0, .28]){ c.beginPath(); c.moveTo(p[0] + u * L * .5, p[1]); c.lineTo(p[0] + u * L, p[1] - D * .9 * (1 - Math.abs(u) * .8)); c.stroke(); } }
      foot(L * .38, true, false, 0); foot(-L * .38, false, false, PI);
      neck(nw, sp.hc && !sp.wool ? sp.hc : sp.panda ? "#ffffff" : col); if (sp.pat === "spots" && sp.N > 60){ c.fillStyle = sp.pc; for (let i = 1; i < 6; i++){ const u = i / 6.5; c.beginPath(); c.ellipse(nb[0] + (hd[0] - nb[0]) * u + (i % 2 ? 4 : -4), nb[1] + (hd[1] - nb[1]) * u, 6, 8, .4, 0, 7); c.fill(); } }
      if (sp.pat === "stripes" && sp.N > 40){ c.strokeStyle = sp.pc; c.lineWidth = 5; for (let i = 1; i < 5; i++){ const u = i / 5; c.beginPath(); c.moveTo(nb[0] + (hd[0] - nb[0]) * u - 13, nb[1] + (hd[1] - nb[1]) * u - 4); c.lineTo(nb[0] + (hd[0] - nb[0]) * u + 9, nb[1] + (hd[1] - nb[1]) * u + 4); c.stroke(); } }
      if (sp.mane === "horse"){ const p = []; for (let i = 0; i <= 5; i++){ const u = i / 5; p.push([nb[0] + (hd[0] - nb[0]) * u - 14 - S(u * PI) * 8 + S(t * 3 + i) * 2, nb[1] + (hd[1] - nb[1]) * u - 12]); } poly([...p, [hd[0] - 2, hd[1] - 20], [nb[0] + 4, nb[1] - 14]], sp.mc, 3.5); }
      if (sp.wings) wing(K, ...rotAt(L * .16, -D * .3), 108, sp.wings, sp.wings === "bat" ? shade(col, -.12) : "#ffffff");
      FORM.head(K, hd, sp, col, sp.a * .15 + m.head * .7 - (lying ? .1 : 0));
    },
    // चार पैर वालों का सिर; ड्रैगन और तीन सिर वाले में भी यही
    head(K, hd, sp, col, tilt){
      const {c, m, t, P, open} = K, {poly, oval, line, curve} = tools(K), R = sp.R, sn = sp.sn, hc = sp.hc || col, hx = hd[0], hy = hd[1];
      c.save(); c.translate(hx, hy); c.rotate(-tilt * .8 + (m.shake || 0) * .06); const shift = (m.shake || 0) * 3;
      const er = sp.ear, ear = (X, far) => { const f = far ? shade(hc, -.2) : hc;
        if (er === "tri") poly([[X - R * .36, -R * .62], [X - R * .1, -R * 1.62], [X + R * .4, -R * .78]], f); if (er === "round") oval(X, -R * .86, R * .36, R * .36, f); if (er === "big") oval(X - R * .2, -R * .78, R * .56, R * .56, f);
        if (er === "hare") oval(X - R * .15, -R * 1.65 + S(t * 2.2) * 1.5, R * .27, R * .95, f, -.14); if (er === "flop") oval(X - R * .5, -R * .05, R * .27, R * .66, shade(hc, -.25), .2); if (er === "side") oval(X - R * .75, -R * .52, R * .55, R * .25, f, .45);
        if (er === "huge"){ const fl = S(t * 2.4) * .08; c.save(); c.translate(X - R * .3, -R * .1); c.rotate(fl); oval(-R * .48, 0, R * .78, R * 1.05, shade(hc, far ? -.25 : -.1)); c.restore(); } };
      if (sp.mane === "lion"){ c.fillStyle = sp.mc; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); for (let i = 0; i <= 26; i++){ const a = i / 26 * TAU, r = R * (i % 2 ? 1.36 : 1.68) + S(t * 2 + i) * .8; c.lineTo(C(a) * r - R * .12, S(a) * r); } c.closePath(); c.fill(); c.stroke(); }
      const hr = sp.horn; c.strokeStyle = INK;
      if (hr === "curl") for (const X of [-.1, .35]) curve([X * R, -R * .8], [X * R - R * 1.1, -R * 1.5], [X * R - R * 1.2, -R * .5], 7, "#6a6257"); if (hr === "back") for (const X of [0, .3]) curve([X * R, -R * .8], [X * R - 4, -R * 1.9], [X * R - R, -R * 1.7], 5, "#b7aa94"); if (hr === "antler") for (const X of [-.05, .35]){ line([[X * R, -R * .8], [X * R - 8, -R * 2.2], [X * R - 24, -R * 3]], 5, "#7a5534"); line([[X * R - 6, -R * 1.8], [X * R + 12, -R * 2.6]], 4.5, "#7a5534"); line([[X * R - 12, -R * 2.4], [X * R + 2, -R * 3.3]], 4.5, "#7a5534"); }
      if (hr === "knob") for (const X of [-.1, .4]){ line([[X * R, -R * .8], [X * R - 2, -R * 1.6]], 5, shade(col, -.3)); oval(X * R - 2, -R * 1.7, 5, 5, "#5a3a20", 0, 2.5); } if (hr === "dragon") for (const X of [-.25, .25]) poly([[X * R - 6, -R * .7], [X * R - R * 1.1, -R * 1.85], [X * R + 7, -R * .85]], "#f0e2c0"); if (hr === "short") for (const X of [-.15, .4]) curve([X * R, -R * .85], [X * R - 6, -R * 1.35], [X * R + 6, -R * 1.55], 4.5, "#efe4cc");
      if (hr === "trike"){ poly([[-R * .1, -R * .9], [-R * .9, -R * 1.7], [-R * 1.5, -R * .6], [-R * 1.45, R * .5], [-R * .7, R * 1]], shade(col, -.2)); for (const X of [0, .45]) poly([[X * R - 6, -R * .7], [X * R + R * .75, -R * 1.75], [X * R + 9, -R * .55]], "#f0e6cf"); }
      ear(R * .32, true); if (er === "huge") ear(-R * .1, false);
      // जबड़ा, थूथन, सिर
      const gap = open * (sp.roar ? .5 : .32), nose = R * .62 + sn, sh = Math.max(7, R * (sp.snout === "pig" ? .5 : .46)); K.eye = "";
      if (sp.trunk){ oval(0, 0, R, R * .95, hc); const up = m.paw > .3 || m.roar > .5 ? 1 : 0, w = S(t * 1.8) * 6; if (!up) curve([R * .78, R * .15], [R * 1.5, R * .9], [R * 1.12 + w, R * 1.95], 15, hc); else curve([R * .78, R * .15], [R * 1.9, R * .5], [R * 1.8, -R * 1.1 + w], 14, hc); curve([R * .45, R * .55], [R * 1.05, R * .95], [R * 1.4, R * .5], 5, "#fff"); if (open > .12) oval(R * .42, R * .72, 8, 4 + open * 7, "#7a2230", 0, 3); }
      else {
        if (sn > 0){ c.save(); c.translate(R * .1, R * .3); c.rotate(gap); c.beginPath(); c.ellipse(nose * .52, 2, nose * .56, sh * .72, 0, 0, 7); c.fillStyle = open > .1 ? "#7a2230" : hc; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); if (open > .1){ c.fillStyle = shade(hc, -.06); c.beginPath(); c.ellipse(nose * .52, 6, nose * .5, sh * .5, 0, 0, PI); c.fill(); } if (sp.teeth && open > .1){ c.fillStyle = "#fff"; for (let i = 0; i < 4; i++){ c.beginPath(); c.moveTo(nose * (.35 + i * .17), 1); c.lineTo(nose * (.4 + i * .17), -6); c.lineTo(nose * (.45 + i * .17), 1); c.fill(); } } c.restore(); }
        oval(0, 0, R, R * .95, hc); if (sp.pat === "stripes"){ c.strokeStyle = sp.pc; c.lineWidth = 3.5; for (const X of [-.3, 0, .28]){ c.beginPath(); c.moveTo(X * R, -R * .88); c.lineTo(X * R + 2, -R * .55); c.stroke(); } }
        if (sp.face) oval(R * .3, R * .06, R * .66, R * .7, sp.face, 0, 0);
        const mc = sp.nose || (sp.mane === "lion" || sp.wh || sp.roar && !sp.horn ? shade(hc, .55) : hc); c.save(); c.translate(R * .1, R * .14); c.rotate(-gap * .35); oval(nose * .55, 2, nose * .56, sh * .8, mc, 0, 4); if (!sp.face && sn > 9 && mc === hc) { c.fillStyle = hc; c.beginPath(); c.ellipse(nose * .22, 0, nose * .4, sh * .74, 0, 0, 7); c.fill(); }
        if (sp.snout === "pig"){ oval(nose * 1.02, 0, 7, 11, shade(hc, -.12), 0, 3); c.fillStyle = INK; for (const Y of [-4, 4]){ c.beginPath(); c.arc(nose * 1.02 + 1, Y, 2, 0, 7); c.fill(); } } else if (hr === "nose"){ poly([[nose * .72, -sh * .7], [nose * 1.02, -sh * 2.9], [nose * 1.06, -sh * .3]], "#efe6d0"); poly([[nose * .4, -sh * .7], [nose * .55, -sh * 1.7], [nose * .66, -sh * .7]], "#efe6d0", 3); } else { c.fillStyle = INK; c.beginPath(); if (sp.f === "quad" && (sp.wh || sp.tail === "wag" || sp.tail === "brush" || sp.tail === "bushlow" || sp.mane === "lion" || sp.panda || sp.ear === "round")) c.ellipse(nose * 1.04, -sh * .28, 5.5, 4.2, 0, 0, 7); else c.ellipse(nose * .98, -sh * .2, 2.2, 3, 0, 0, 7); c.fill(); }
        if (sp.teeth){ c.fillStyle = "#fff"; c.strokeStyle = INK; c.lineWidth = 1.6; for (let i = 0; i < 4; i++){ const X = nose * (.5 + i * .15); c.beginPath(); c.moveTo(X, sh * .62); c.lineTo(X + 4, sh * .62 + 8); c.lineTo(X + 8, sh * .55); c.fill(); c.stroke(); } }
        if (sp.wh){ c.strokeStyle = INK; c.lineWidth = 1.8; for (const Y of [-1, 4]){ c.beginPath(); c.moveTo(nose * .7, Y + 2); c.lineTo(nose * .7 + 25, Y * 3 - 1); c.stroke(); } }
        if (open <= .1 && sn > 0){ c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); const sad = /sad|cry|angry/.test(K.mood || ""); c.arc(nose * .72, sad ? sh * 1.1 : sh * .1, nose * .24, sad ? PI * 1.15 : .2 * PI, sad ? PI * 1.85 : .8 * PI); c.stroke(); }
        c.restore(); }
      if (er !== "huge") ear(-R * .28, false);
      if (sp.goatee) poly([[R * .3, R * .8], [R * .62, R * 1.7], [R * .8, R * .7]], "#fff", 3);
      if (sp.panda) for (const X of [.02, .56]) oval(X * R, -R * .16, R * .24, R * .3, "#25272e", .3, 0);
      if (sp.panda) K.big = 1; eyes(K, R * .04 + shift, -R * .2, R * .52, Math.max(3.6, Math.min(6.5, R * .19))); K.big = 0;
      if (hr === "uni"){ poly([[R * .1, -R * .85], [R * .85, -R * 2.7], [R * .5, -R * .72]], "#f7d774", 3.5); line([[R * .25, -R * 1.25], [R * .55, -R * 1.15]], 2.5); line([[R * .42, -R * 1.7], [R * .66, -R * 1.62]], 2.5); }
      if (m.fire && sp.fire) flames(K, nose + 14, R * .3, m.fire, sp.fire === "ice");
      c.restore();
      P.hx = hx; P.hy = hy; P.hr = R; P.up = {antler:R * 2.3, knob:R * .9, dragon:R, trike:R * .8, uni:R * 1.8, curl:R * .6, back:R}[hr] || {hare:R * 1.7, tri:R * .7, big:R * .4}[er] || (sp.mane === "lion" ? R * .7 : 4);
    },
    bird(K){
      const {c, sp, col, m, t, P, open} = K, {limb, poly, oval, line} = tools(K), s = sp.s, hc = sp.hc || col, air = m.lift > 25 || sp.fly, y0 = -(sp.leg + 32) * 1, up = sp.upright ? 1.25 : .35;
      c.save(); c.scale(s, s); if (sp.fly && !m.lift) c.translate(0, -60 / s + S(t * 3) * 7);
      const lying = m.low > 50, by = lying || m.sit > .5 ? -30 : y0 - m.low * -.6, bob = m.gait ? Math.abs(S(m.ph)) * 3 : S(t * 1.9), tilt = m.pitch + (air ? .1 : 0), cy = by - bob;
      // पैर
      if (!lying && m.sit < .5) for (const f of [1, 0]){ const s1 = m.gait * S(m.ph + f * PI), X = f ? -7 : 6, lift = m.gait * Math.max(0, C(m.ph + f * PI)) * 10; if (air) line([[X, cy + 24], [X - 14, cy + 34]], 5, "#d9862b"); else { const fx = X + s1 * 15, fy = -2 - lift; line([[X, cy + 24], [(X + fx) / 2 - 3, (cy + 24 + fy) / 2], [fx, fy]], 5, "#d9862b"); line([[fx - 5, fy], [fx + 11, fy]], 5, "#d9862b"); } }
      c.save(); c.translate(0, cy); c.rotate(tilt - (sp.upright ? .9 : 0) * 0);
      const T = sp.tail;
      if (T === "peacock"){ const spread = K.hold.act && !m.gait ? 1 : .25; for (let i = 0; i < 11; i++){ const a = PI + (i - 5) * .22 * spread + (1 - spread) * -.1 + .35 * spread, len = 118; const X = C(a) * len - 14, Y = S(a) * len * (spread > .5 ? 1 : .3) + (spread > .5 ? 0 : 16); line([[-20, 0], [X, Y]], 5, "#2f9a63"); oval(X, Y, 12, 15, "#3fb173", a, 3); oval(X, Y, 6, 8, "#1f4fa5", a, 0); } }
      if (T === "fan") poly([[-26, -4], [-62, -10 + m.wag * 6], [-64, 10 + m.wag * 6], [-24, 14]], shade(col, -.2)); if (T === "long") poly([[-22, 0], [-84, 34 + m.wag * 8], [-74, 46 + m.wag * 8], [-14, 18]], shade(col, -.2)); if (T === "up") poly([[-24, 6], [-58, -28 + m.wag * 5], [-46, -34 + m.wag * 5], [-36, -38], [-14, -14]], shade(col, -.08));
      if (T === "cock") for (const [i, cc] of [[0, "#1f6f4a"], [1, "#24483a"], [2, "#7a2a18"]]){ c.strokeStyle = INK; c.lineWidth = 13; c.beginPath(); c.moveTo(-22, 0); c.quadraticCurveTo(-60 - i * 6, -64 + i * 16, -74, -14 + i * 18 + m.wag * 6); c.stroke(); c.strokeStyle = cc; c.lineWidth = 7; c.stroke(); }
      if (sp.wing === "bat" || air) wing(K, 4, -14, sp.wing === "bat" ? 78 : 72, sp.wing === "bat" ? "bat" : "feather", shade(col, -.28), true);
      if (sp.upright) oval(0, -8, 32, 44, col); else oval(0, 0, 40, 29, col, -.18);
      if (sp.belly) oval(sp.upright ? 9 : 10, sp.upright ? 0 : 8, sp.upright ? 21 : 24, sp.upright ? 33 : 17, sp.belly, -.18, 0);
      const nk = sp.neck || 0, hx = 30 + nk * .22 + (sp.upright ? -20 : 0), hy = -30 - nk - (sp.upright ? 26 : 0) - m.head * 26 + (m.head < -.5 && nk < 40 ? 24 : 0);
      if (nk || !sp.upright) { c.lineWidth = nk > 40 ? 15 : 28; c.strokeStyle = INK; c.beginPath(); c.moveTo(22, -8); c.quadraticCurveTo(38, -16 - nk * .4, hx, hy); c.stroke(); c.lineWidth -= 7; c.strokeStyle = nk > 40 && sp.hc ? hc : col; c.stroke(); }
      if (sp.ruff) oval(24, -18, 16, 10, "#efe6d8", -.5, 3.5);
      if (sp.wing === "bat" || air || m.flap) wing(K, 2, -8, sp.wing === "bat" ? 84 : 66, sp.wing === "bat" ? "bat" : "feather", shade(col, -.1)); else { c.save(); c.translate(sp.upright ? -8 : -4, sp.upright ? -14 : -2); c.rotate((sp.upright ? 1.2 : -.1) + (m.paw ? -m.paw * .6 : S(t * 1.6) * .03)); oval(-6, 2, 27, 14, shade(col, -.16), 0, 3.5); c.restore(); }
      c.translate(hx, hy); c.rotate(-m.head * .5); const R = sp.owl ? 27 : 19, bc = sp.bc || "#eda12e", j = open * 9, B = sp.beak;
      if (sp.comb) for (const X of sp.comb === 2 ? [-10, 0, 10] : [-4, 6]) oval(X, -R - 3, 7, sp.comb === 2 ? 10 : 7, "#d8402f", 0, 3); if (sp.crest === "fan") for (let i = -1; i < 2; i++){ line([[0, -R], [i * 9 - 4, -R - 22]], 3, "#1f4fa5"); oval(i * 9 - 4, -R - 24, 4, 4, "#3fb173", 0, 2); } if (sp.crest === "bone") poly([[2, -R * .8], [-46, -R * 1.7], [-12, 2]], shade(col, -.2)); if (sp.ears) for (const X of [-9, 9]) poly([[X - 8, -R * .6], [X, -R * 1.9], [X + 8, -R * .7]], col); if (sp.owl) for (const X of [-15, 15]) poly([[X - 9, -R * .7], [X + (X > 0 ? 6 : -6), -R * 1.4], [X + 8, -R * .75]], col);
      oval(0, 0, R, R * .95, hc); if (sp.ring){ c.strokeStyle = sp.ring; c.lineWidth = 4; c.beginPath(); c.arc(-2, 2, R * .85, .9, 2.5); c.stroke(); }
      if (B){ if (sp.flat){ oval(R + B * .4, 6 + j * .8, B * .62, 4.5, shade(bc, -.15), .1 + open * .3, 3); oval(R + B * .42, 2 - j * .2, B * .7, 5.5, bc, -.04, 3); } else { poly([[R * .72, 3], [R + B * .85, 6 + j], [R * .62, 9 + j * .6]], shade(bc, -.2), 3); poly(sp.hook ? [[R * .6, -7], [R + B, -3], [R + B * .95, 9], [R + B * .6, 4], [R * .72, 5]] : [[R * .66, -6], [R + B, 2 - j * .25], [R * .72, 5]], bc, 3); } } else if (open > .12) oval(8, 9, 5, 2 + open * 6, "#7a2230", 0, 2.5); else line([[3, 9], [13, 9]], 3);
      if (sp.comb) oval(R * .75, 13, 4, 7, "#d8402f", 0, 2.5); if (sp.owl){ K.big = 1; oval(-4, -2, 12, 12, sp.belly, 0, 2.5); oval(14, -2, 12, 12, sp.belly, 0, 2.5); eyes(K, -4, -2, 18, 5.5); K.big = 0; } else { if (rgb(hc.startsWith("#") ? hc : "#ffffff").reduce((a, b) => a + b, 0) < 260){ oval(1, -4, 6, 6, "#fff", 0, 0); oval(11, -4, 5, 6, "#fff", 0, 0); } eyes(K, 1, -4, 10, 3.9); }
      c.restore(); c.restore();
      P.hx = (hx * C(tilt) - hy * S(tilt)) * s; P.hy = (cy + hy * C(tilt) + hx * S(tilt)) * s - (sp.fly && !m.lift ? 60 : 0); P.hr = R * s; P.up = (sp.comb ? 10 : sp.crest ? 24 : sp.owl || sp.ears ? 14 : 4) * s;
    },
    rex(K){
      const {c, sp, col, m, t, P} = K, {limb, poly, oval} = tools(K), s = sp.s, W = m.wag; c.save(); c.scale(s, s); const low = m.low > 50 ? 62 : m.low, by = -92 + low + m.sit * 40 - (m.gait ? Math.abs(S(m.ph)) * 5 : (1 + S(t * 1.9)));
      const leg = (X, ph, far) => { const a = m.gait * S(m.ph + ph), up = m.gait * Math.max(0, C(m.ph + ph)) * 16, g = far ? shade(col, -.2) : col, kick = !far && m.paw > .6 && K.hold.act === "kick" ? 34 : 0; limb([[X, by + 14], [X + 15 + a * 18, by + 46 + low * -.3], [X - 6 + a * 34 + kick, Math.min(-14 - up, -6)], [X + 12 + a * 34 + kick, -6 - up]], 15, g); };
      leg(6, PI, true); c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = 4; c.save(); c.translate(0, by); c.rotate(m.pitch - .05);
      c.beginPath(); c.moveTo(-10, -34); c.quadraticCurveTo(-70, -26, -142, 6 + W * 16); c.quadraticCurveTo(-70, 26, -14, 34); c.quadraticCurveTo(34, 42, 40, 4); c.quadraticCurveTo(46, -34, 56, -76 - m.head * 20); c.lineTo(24, -86 - m.head * 20); c.quadraticCurveTo(14, -48, -10, -34); c.closePath(); c.fill(); c.stroke();
      c.save(); c.clip(); c.fillStyle = sp.belly; c.beginPath(); c.ellipse(34, 10, 24, 52, .12, 0, 7); c.fill(); c.restore();
      for (let i = 0; i < 6; i++) poly([[-96 + i * 19, -19 - i * 2.4], [-92 + i * 19, -33 - i * 3], [-82 + i * 19, -21 - i * 2.4]], shade(col, -.3), 3);
      const a = m.paw ? -m.paw * .7 : S(t * 2) * .1; limb([[38, -14], [56, -4 + a * 20], [68, -14 + a * 34]], 8, col); const hd = [48, -98 - m.head * 24]; c.restore();
      const sq = {...sp, R:27, sn:38, ear:"none", teeth:1, horn:"", f:"rex"}, r = m.pitch - .05; leg(-4, 0, false); FORM.head(K, [hd[0] * C(r) - hd[1] * S(r), by + hd[0] * S(r) + hd[1] * C(r)], sq, col, m.head * .5); c.restore(); P.hx *= s; P.hy *= s; P.hr *= s;
    },
    hydra(K){
      const {c, col, m, t, sp, P} = K, body = {...SPEC.greendragon, ...sp, f:"quad", L:150, D:72, H:50, N:70, a:1.15, R:22, sn:24, w:18, wings:"", tail:"spade", horn:"dragon", spikes:1, ear:"none"}, open = K.open, fire = m.fire; K.sp = body;
      const {curve} = tools(K); K.open = open * .7; for (const [a, d] of [[1.75, 0], [.55, 2]]){ const bx = 52, by = -96, X = bx + C(a) * 92, Y = by - S(a) * 78 + S(t * 2 + d) * 6; curve([bx, by], [bx + C(a) * 40 + 10, by - 40], [X, Y], 21, shade(col, a > 1 ? -.14 : -.07)); FORM.head(K, [X, Y], body, shade(col, a > 1 ? -.14 : -.07), S(t * 1.7 + d) * .1); }
      K.open = open; m.fire = fire; FORM.quad(K); P.top = P.hy - P.hr * 2.4;
    },
    snake(K){
      const {c, sp, col, m, t, P, open} = K, {oval, poly, line} = tools(K), s = sp.s; c.save(); c.scale(s, s); const lying = m.low > 50, up = lying ? 16 : 82 + m.head * 26 - m.low, p = []; const sl = m.gait ? m.ph * .8 : t * 1.2;
      for (let i = 0; i <= 22; i++){ const u = i / 22; p.push([-96 + u * 120, -12 + S(u * 9 + sl) * 9]); } const hx = 40 + S(t * 1.6) * 6 + (m.paw ? m.paw * 14 : 0), hy = -up;
      for (const [w, cc] of [[24, INK], [17, col]]){ c.strokeStyle = cc; c.lineWidth = w; c.beginPath(); p.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.bezierCurveTo(62, -16, 6, hy * .55, hx, hy); c.stroke(); }
      c.fillStyle = sp.pc; for (let i = 1; i < 11; i++){ const q = p[i * 2]; c.beginPath(); c.ellipse(q[0], q[1], 5, 3.4, 0, 0, 7); c.fill(); }
      if (sp.hood){ oval(hx - 2, hy + 12, 27, 36, col); c.strokeStyle = sp.pc; c.lineWidth = 3.5; c.beginPath(); c.arc(hx - 4, hy + 20, 11, 2.6, .6); c.stroke(); }
      c.save(); c.translate(hx, hy); c.rotate(-m.head * .5); if (open > .12){ c.save(); c.rotate(open * .4); oval(16, 5, 20, 8, "#7a2230", 0, 3.5); c.restore(); } oval(8, 0, 25, 15, col); if (!open && t % 1.6 < .5) { line([[32, 3], [46, 4]], 2.5, "#d8402f"); line([[46, 4], [52, 0]], 2.2, "#d8402f"); line([[46, 4], [52, 8]], 2.2, "#d8402f"); }
      if (rgb(col.startsWith("#") ? col : "#888888").reduce((a, b) => a + b, 0) < 260) for (const X of [6, 18]) oval(X, -5, 6, 6, "#fff", 0, 0); eyes(K, 6, -5, 12, 4.2); if (sp.gem) oval(2, -17, 6, 6, "#ff5a6a", 0, 2.5); c.restore(); c.restore(); P.hx = hx * s; P.hy = hy * s; P.hr = (sp.hood ? 26 : 18) * s;
    },
    fish(K){
      const {c, sp, col, m, t, P, open} = K, {oval, poly, line} = tools(K), s = sp.s, y = -74 / Math.sqrt(s) - 8 + S(t * 2.2) * 6 + (m.low > 50 ? 48 : 0), wag = S(t * (m.gait ? 13 : 5)) * 9; c.save(); c.scale(s, s); c.translate(0, y); c.rotate(-m.head * .4 + m.pitch); const L = sp.whale ? 58 : 48, D = sp.whale ? 36 : sp.shark || sp.dolphin ? 22 : 30;
      poly([[-L + 8, 0], [-L - 30, -24 + wag], [-L - 18, wag * .5], [-L - 30, 24 + wag]], shade(col, -.15)); poly(sp.shark || sp.dolphin ? [[-10, -D + 4], [-14, -D - 24], [16, -D + 3]] : [[-24, -D + 6], [-10, -D - 15], [18, -D + 4]], shade(col, -.15));
      oval(0, 0, L, D, col); c.save(); c.beginPath(); c.ellipse(0, 0, L - 2, D - 2, 0, 0, 7); c.clip(); c.fillStyle = sp.shark || sp.whale || sp.dolphin ? "#f2f6fa" : "rgba(255,255,255,.75)"; if (sp.shark || sp.whale || sp.dolphin){ c.beginPath(); c.ellipse(8, D * .95, L, D * .75, 0, 0, 7); c.fill(); } else for (const X of [-14, 12]) c.fillRect(X, -D, 9, D * 2); c.restore(); if (sp.dolphin) oval(L + 2, 5, 15, 6, col, .1, 3.5);
      poly([[4, 8], [-12 - m.paw * 8, 28 + wag * .4], [18, 14]], shade(col, -.2), 3.5); if (sp.shark) for (const X of [14, 20, 26]) line([[X - 6, -8], [X - 8, 4]], 2.5);
      const mx = L - 12; if (open > .12){ oval(mx, 8, 7 + (sp.shark ? 6 : 0), 3 + open * (sp.shark ? 13 : 7), "#7a2230", 0, 3); if (sp.shark){ c.fillStyle = "#fff"; for (let i = 0; i < 4; i++){ c.beginPath(); c.moveTo(mx - 10 + i * 6, 8 - open * 10); c.lineTo(mx - 7 + i * 6, 14 - open * 10); c.lineTo(mx - 4 + i * 6, 8 - open * 10); c.fill(); } } } else { c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(mx - 2, 5, 7, .2, 1.8); c.stroke(); } eyes(K, L * .42, -7, 13, 4.8);
      if (sp.whale){ c.strokeStyle = "#4f9ad8"; c.lineWidth = 4; const h = 18 + S(t * 4) * 5; for (const d of [-1, 1]){ c.beginPath(); c.moveTo(0, -D); c.quadraticCurveTo(d * 4, -D - h, d * 20, -D - h + 8); c.stroke(); } } for (let i = 0; i < 3; i++){ const u = (t * .5 + i / 3) % 1; c.globalAlpha = 1 - u; c.strokeStyle = "#4f9ad8"; c.lineWidth = 2; c.beginPath(); c.arc(L + 12 + i * 5, -4 - u * 46, 3 + i, 0, 7); c.stroke(); } c.globalAlpha = 1;
      c.restore(); P.hx = 14 * s; P.hy = y * s; P.hr = (D + 6) * s; P.up = sp.whale ? 26 * s : 14;
    },
    octo(K){ const {c, col, m, t, P, open} = K, {oval, curve} = tools(K), y = -96 + S(t * 2) * 4 + (m.low > 50 ? 40 : m.low); for (let i = 0; i < 6; i++){ const X = -40 + i * 16, a = S(t * (m.gait ? 8 : 2.4) + i * 1.1) * (10 + m.gait * 8), lift = m.paw && i > 3 ? m.paw * 44 : 0; curve([X * .7, y + 24], [X * 1.3 + a, y + 58 - lift * .5], [X * 1.9 + a * 1.5, -7 - lift], 11, i % 2 ? shade(col, -.14) : col); } oval(0, y, 42, 46, col); for (const [X, Y] of [[-24, -20], [-14, -32], [24, -24]]) oval(X, y + Y, 5, 5, shade(col, .3), 0, 0); K.big = 1; eyes(K, -2, y - 4, 24, 6.5); K.big = 0; open > .12 ? oval(12, y + 20, 8, 3 + open * 8, "#7a2230", 0, 3) : tools(K).line([[5, y + 19], [13, y + 23], [21, y + 19]], 3); P.hx = 0; P.hy = y; P.hr = 44; },
    crab(K){ const {c, col, m, t, P, open} = K, {oval, limb, line, poly} = tools(K), y = -34 + (m.low > 50 ? 12 : 0) - (m.gait ? Math.abs(S(m.ph)) * 3 : 0); for (const d of [-1, 1]) for (let i = 0; i < 3; i++){ const a = m.gait * S(m.ph + i * 2 + d) * 7; limb([[d * 26, y + 6], [d * (50 + i * 7), y - 6 + i * 9], [d * (56 + i * 9) + a, -4]], 5, shade(col, -.15)); } for (const d of [-1, 1]){ const up = 26 + m.paw * 26 + S(t * 3 + d) * 4; limb([[d * 30, y - 6], [d * 54, y - 14], [d * 50, y - 14 - up]], 7, col); c.save(); c.translate(d * 50, y - 26 - up); c.rotate(d * .3); oval(0, 0, 16, 13, col); poly([[-3, -4], [2, -18], [7, -4]], "#fff", 3); c.restore(); } oval(0, y, 42, 25, col); for (const X of [-8, 12]) line([[X, y - 22], [X, y - 34]], 4); K.big = 1; eyes(K, -8, y - 38, 20, 5); K.big = 0; open > .12 ? oval(2, y + 6, 9, 3 + open * 6, "#7a2230", 0, 3) : line([[-6, y + 5], [2, y + 9], [10, y + 5]], 3); P.hx = 0; P.hy = y - 24; P.hr = 30; },
    frog(K){ const {c, col, m, t, P, open} = K, {oval, limb, line} = tools(K), air = m.lift > 8, y = -38 - (m.gait ? Math.abs(S(m.ph)) * 22 : S(t * 1.9)); limb([[-20, y + 8], [-44, y + 6 + (air ? 26 : 0)], [-22, -6 + (air ? 24 : 0)], [-4, -5 + (air ? 30 : 0)]], 10, shade(col, -.15)); oval(0, y, 38, 28, col, -.25); oval(12, y + 10, 22, 14, "#e9f3c8", -.2, 0); limb([[20, y + 10], [28 + m.paw * 18, y + 24 - m.paw * 26], [36 + m.paw * 24, -5 - m.paw * 34]], 8, col); oval(24, y - 20, 27, 20, col); for (const X of [12, 32]) oval(X, y - 38, 10, 10, col, 0, 3.5); K.big = 1; eyes(K, 12, y - 39, 20, 4.4); K.big = 0; const b = open > .1 ? open * 12 : 0; if (b) oval(28, y - 12, 19, 3 + b, "#7a2230", 0, 3); else { c.lineWidth = 3; c.strokeStyle = INK; c.beginPath(); c.arc(28, y - 24, 18, .3, 2.5); c.stroke(); } if (K.hold.act === "sing" || m.roar > .3) oval(30, y + 4, 17, 13, "#f4f9dc", 0, 3); P.hx = 22; P.hy = y - 22; P.hr = 28; },
    bug(K){
      const {c, sp, col, m, t, P, open} = K, {oval, line, poly} = tools(K), s = sp.s, y = -60 - 66 + S(t * 3) * 7, f = Math.abs(S(t * (sp.wing === "bee" ? 34 : 9))) * .75 + .25; c.save(); c.translate(0, y); c.scale(s, s); c.rotate(-m.head * .3 + m.pitch);
      if (sp.wing === "butter") for (const [a, b, w, h, r, cc] of [[-10, -30, 40, 32, -.5, col], [-16, 12, 28, 24, .4, shade(col, .35)]]) for (const d of [.55, 1]){ c.save(); c.scale(1, d === 1 ? f : f * .8); oval(a - w * .5 * d, b, w, h, d === 1 ? cc : shade(cc.startsWith("#") ? cc : col, -.2), r); oval(a - w * .6 * d, b, w * .4, h * .4, "#ffe58a", r, 0); c.restore(); } else for (const d of [0, 14]){ c.save(); c.translate(-6 + d, -14); c.rotate(-.6 - f * .8); oval(-6, -16, 11, 24, "rgba(220,238,252,.85)", 0, 3); c.restore(); }
      if (sp.stripe){ oval(-8, 2, 34, 22, col); c.save(); c.beginPath(); c.ellipse(-8, 2, 32, 20, 0, 0, 7); c.clip(); c.fillStyle = INK; for (const X of [-30, -14, 2]) c.fillRect(X, -24, 8, 50); c.restore(); poly([[-40, -4], [-54, 3], [-40, 8]], INK, 0); } else { c.lineWidth = 16; c.strokeStyle = INK; c.beginPath(); c.moveTo(-26, 16); c.lineTo(14, -4); c.stroke(); c.lineWidth = 10; c.strokeStyle = "#5a4030"; c.stroke(); }
      const hx = 28; for (const X of [0, 10]){ c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(hx + X - 4, -20); c.quadraticCurveTo(hx + X, -40, hx + X + 10, -42 + S(t * 4 + X) * 2); c.stroke(); oval(hx + X + 10, -43, 4, 4, INK, 0, 0); } oval(hx, -8, 19, 18, sp.stripe ? shade(col, .2) : "#ffe9cf"); eyes(K, hx + 1, -11, 10, 4.4); open > .12 ? oval(hx + 8, 1, 5, 2 + open * 6, "#7a2230", 0, 2.5) : line([[hx + 3, 0], [hx + 8, 3], [hx + 13, 0]], 2.6); c.restore(); P.hx = 28 * s; P.hy = y - 8 * s; P.hr = 20 * s; P.up = 26 * s;
    },
    ant(K){ const {c, col, m, t, P, open} = K, {oval, limb, line} = tools(K), y = -34 + (m.low > 50 ? 16 : 0); for (let i = 0; i < 3; i++){ const a = (m.gait || .0) * S(m.ph * 1.6 + i * 2.1) * 9, X = -6 + i * 12; line([[X, y + 6], [X - 10 + i * 10, y - 4], [X - 20 + i * 20 + a, -2]], 4.5, INK); } if (m.paw) line([[16, y], [36, y - 14 * m.paw], [46, y - 30 * m.paw]], 4.5, INK); oval(-36, y - 2, 25, 18, col, .15); oval(-4, y, 13, 11, col); oval(26, y - 14, 22, 20, col); for (const X of [18, 30]) { c.strokeStyle = INK; c.lineWidth = 3.4; c.beginPath(); c.moveTo(X, y - 32); c.quadraticCurveTo(X + 4, y - 54, X + 18, y - 54 + S(t * 4 + X) * 3); c.stroke(); } for (const X of [26, 38]) oval(X, y - 17, 6.5, 7, "#fff", 0, 0); eyes(K, 26, y - 17, 12, 4.4); open > .12 ? oval(36, y - 4, 5, 2 + open * 6, "#e88", 0, 2.5) : line([[31, y - 5], [36, y - 3], [41, y - 5]], 2.6, "#fff"); P.hx = 26; P.hy = y - 14; P.hr = 22; P.up = 22; },
    spider(K){ const {c, col, m, t, P, open} = K, {oval, line} = tools(K), y = -48 + (m.low > 50 ? 24 : m.low * .8) + S(t * 2) * 1.5; for (const d of [-1, 1]) for (let i = 0; i < 4; i++){ const a = (m.gait || .12) * S((m.gait ? m.ph * 1.5 : t * 2) + i * 1.7 + (d > 0 ? 1 : 0)) * 9, up = m.paw && i === 0 && d > 0 ? m.paw * 44 : 0; line([[d * 14, y + 4], [d * (44 + i * 9), y - 34 + i * 11 - up * .6], [d * (56 + i * 13) + a, -3 - up]], 6, INK); } oval(-22, y - 8, 36, 31, col); oval(-26, y - 14, 9, 9, "#c23b2e", 0, 0); oval(20, y, 23, 21, shade(col, .1)); K.big = 1; eyes(K, 15, y - 5, 15, 5); K.big = 0; for (const X of [8, 32]) oval(X, y - 14, 3, 3, "#fff", 0, 0); open > .12 ? oval(23, y + 11, 6, 2 + open * 5, "#7a2230", 0, 2.5) : 0; for (const X of [18, 27]) line([[X, y + 14], [X + 1, y + 21]], 3.5, "#fff"); P.hx = 14; P.hy = y - 4; P.hr = 30; },
    blob(K){
      const {c, sp, col, m, t, P, open} = K, {oval, poly, limb, line} = tools(K), s = sp.s; c.save(); c.scale(s, s); const sq = 1 + S(t * 3.2) * .04 + (m.gait ? S(m.ph * 2) * .06 : 0), hop = m.gait ? Math.abs(S(m.ph)) * 12 : 0, h = (m.low > 50 ? 56 : 104 - m.low) * sq, w = 52 / Math.sqrt(sq), y0 = sp.legs ? -26 : 0; if (sp.legs) for (const d of [-1, 1]) limb([[d * 20, y0 - 8 - hop], [d * 20 + m.gait * S(m.ph + (d > 0 ? 0 : PI)) * 14, -6 - Math.max(0, C(m.ph + (d > 0 ? 0 : PI))) * 8 * m.gait], [d * 20 + 12 + m.gait * S(m.ph + (d > 0 ? 0 : PI)) * 14, -6]], 12, col);
      c.translate(0, y0 - hop); c.rotate(m.pitch); if (sp.tent) for (const d of [-1, 1]) for (const i of [0, 1]) tools(K).curve([d * 36, -40 - i * 26], [d * 74, -60 - i * 30 + S(t * 3 + i + d) * 12], [d * (72 + i * 12), -12 - i * 62 - m.paw * 26 + S(t * 3 + i) * 10], 10, shade(col, -.1)); else for (const d of [-1, 1]) limb([[d * 44, -46], [d * 66, -40 - (d > 0 ? m.paw * 26 : 0)], [d * 70, -20 - (d > 0 ? m.paw * 62 : 0) + S(t * 2.4 + d) * 4]], 11, col);
      if (sp.horns) for (const d of [-1, 1]) poly([[d * 18, -h + 6], [d * 40, -h - 30], [d * 36, -h + 16]], "#f0e2c0"); c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath();
      if (sp.fur){ const n = 34; for (let i = 0; i <= n; i++){ const a = i / n * TAU, r = i % 2 ? 1 : 1.16; c.lineTo(C(a) * w * r, -h * .5 + S(a) * h * .52 * r); } } else { c.moveTo(-w, -4); c.bezierCurveTo(-w * 1.15, -h * .75, -w * .7, -h, 0, -h); c.bezierCurveTo(w * .7, -h, w * 1.15, -h * .75, w, -4); if (sp.legs) c.quadraticCurveTo(0, 14, -w, -4); else for (let i = 0; i < 5; i++) c.quadraticCurveTo(w - i * w * .4 - w * .1, 12 + S(t * 4 + i) * 3, w - (i + 1) * w * .4, -2); } c.closePath(); c.fill(); c.stroke(); if (!sp.fur) oval(-w * .5, -h * .74, 7, 12, "rgba(255,255,255,.45)", .5, 0);
      const ey = -h * .66, n = sp.eyes; K.big = 1; if (n === 1) eyes(K, -2, ey, 16, 9, 1); else if (n === 2) eyes(K, -4, ey, 26, 6); else { eyes(K, -8, ey, 30, 5.6); for (const [X, Y, r] of n > 3 ? [[8, -20, 6], [-26, -12, 5], [40, -14, 5]] : [[8, -20, 6.5]]){ oval(X, ey + Y, r * 1.4, r * 1.4, "#fff", 0, 2.4); oval(X + 1.5, ey + Y, r * .55, r * .55, INK, 0, 0); } } K.big = 0;
      const big = sp.teeth === 2 ? 1.5 : 1, my = -h * .36, oh = 4 + open * 15 * big, ow = 17 * big; if (open > .1 || sp.teeth){ oval(8, my, ow, oh, "#5a1626", 0, 3.5); c.fillStyle = "#fff"; if (sp.teeth) for (let i = 0; i < 5; i++){ const X = 8 - ow * .75 + i * ow * .32, k = Math.sqrt(Math.max(0, 1 - ((X + ow * .15 - 8) / ow) ** 2)); c.beginPath(); c.moveTo(X, my - oh * k); c.lineTo(X + ow * .15, my - oh * k + Math.min(9 * big, oh * .8)); c.lineTo(X + ow * .3, my - oh * k); c.fill(); } } else { c.strokeStyle = INK; c.lineWidth = 3.4; c.beginPath(); c.arc(8, my - 8, 13, .3, 2.8); c.stroke(); } c.restore(); P.hx = 4 * s; P.hy = (y0 - hop - h * .62) * s; P.hr = 42 * s; P.up = (sp.horns ? 26 : 6) * s;
    },
    ghost(K){
      const {c, sp, col, m, t, P, open} = K, {oval, limb} = tools(K), s = sp.s, y = -26 + S(t * 2.4) * 9 + (m.low > 50 ? 16 : 0); c.save(); c.scale(s, s); c.translate(0, y); c.rotate(m.pitch + S(t * 1.5) * .04); c.globalAlpha = .93; for (const d of [-1, 1]) limb([[d * 34, -84], [d * 58, -72 - m.paw * 24 - 8], [d * 66, -92 - m.paw * 34 + S(t * 3 + d) * 7]], 13, col);
      c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(-44, 6); c.bezierCurveTo(-46, -90, -44, -150, 0, -150); c.bezierCurveTo(44, -150, 46, -90, 44, 6); for (let i = 0; i < 4; i++) c.quadraticCurveTo(33 - i * 22, (i % 2 ? -14 : 20) + S(t * 5 + i) * 4, 22 - i * 22, 4); c.closePath(); c.fill(); c.stroke(); c.globalAlpha = 1; K.eye = sp.dark ? "#ff4b3a" : ""; if (sp.dark){ c.fillStyle = "#ff4b3a"; for (const X of [-2, 22]){ c.beginPath(); c.ellipse(X, -112, 6, K.blink ? 1 : 9, X ? -.2 : .2, 0, 7); c.fill(); } } else eyes(K, -2, -112, 22, 7); oval(11, -84, 7 + open * 3, 4 + open * 13, sp.dark ? "#ff4b3a" : "#2b2b3d", 0, 0); K.eye = ""; c.restore(); P.hx = 4 * s; P.hy = (y - 108) * s; P.hr = 42 * s;
    },
    bulk(K){
      const {c, sp, col, m, t, P, open} = K, {oval, limb, poly, line} = tools(K), s = sp.s; c.save(); c.scale(s, s); const low = m.low > 50 ? 70 : m.low, bob = m.gait ? Math.abs(S(m.ph)) * 5 : (1 + S(t * 1.9)) * 1.4, hip = -62 + low * .6 + m.sit * 28 - bob;
      for (const [d, ph] of [[-1, 0], [1, PI]]){ const a = m.gait * S(m.ph + ph) * 24; limb([[d * 24, hip], [d * 27 + a * .6, (hip - 8) / 2], [d * 26 + a, -13]], 27, shade(col, d < 0 ? -.16 : 0)); }
      c.translate(0, hip); c.rotate(m.pitch * 1.3 + S(m.ph) * m.gait * .04); const arm = (d, k) => { const up = d > 0 ? m.paw * 1.15 : m.roar > .6 ? .9 : 0, sw = m.gait * S(m.ph + (d > 0 ? 0 : PI)) * 20, e = [d * 66, -58 - up * 34], h = [d * 72 + sw + (d > 0 ? m.paw * 14 : 0), -8 - up * 118]; limb([[d * 46, -98], e, h], 25, shade(col, k)); oval(h[0], h[1], 17, 16, shade(col, k)); }; arm(-1, -.14);
      c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); if (sp.fur){ for (let i = 0; i <= 40; i++){ const a = i / 40 * TAU, r = i % 2 ? 1 : 1.1; c.lineTo(C(a) * 58 * r, -60 + S(a) * 66 * r); } } else if (sp.rock || sp.lava) [[-40, 8], [-62, -40], [-56, -104], [-24, -124], [34, -122], [60, -96], [58, -36], [38, 10]].forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); else c.ellipse(0, -60, 56, 66, 0, 0, 7); c.closePath(); c.fill(); c.stroke();
      if (sp.rock) { line([[-40, -70], [-12, -60], [-20, -30]], 3); line([[20, -104], [34, -78], [22, -56]], 3); line([[-4, 2], [10, -16]], 3); } if (sp.lava){ const g = .6 + S(t * 6) * .4; for (const p of [[[-44, -84], [-18, -70], [-28, -44], [-6, -22]], [[40, -100], [20, -76], [34, -48], [16, -10]], [[-20, -118], [-6, -96]]]) line(p, 5, `rgba(255,${120 + g * 60 | 0},40,1)`); for (let i = 0; i < 6; i++){ const u = (t * .8 + i / 6) % 1; c.globalAlpha = 1 - u; oval(-46 + i * 19, -122 - u * 44, 9 * (1 - u) + 3, 12 * (1 - u) + 4, ["#f2c230", "#f08a24"][i % 2], 0, 0); } c.globalAlpha = 1; }
      const hy = -138 - m.head * 12; c.save(); c.translate(8, hy); c.rotate(-m.head * .4); if (sp.horns) for (const d of [-1, 1]) poly([[d * 16, -20], [d * 42, -46], [d * 28, -8]], "#f0e2c0"); if (sp.fur){ c.fillStyle = col; c.beginPath(); for (let i = 0; i <= 26; i++){ const a = i / 26 * TAU, r = i % 2 ? 1 : 1.15; c.lineTo(C(a) * 33 * r, S(a) * 32 * r); } c.closePath(); c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); } else sp.rock || sp.lava ? poly([[-30, 24], [-34, -14], [-14, -32], [22, -30], [36, -8], [32, 24], [8, 32]], shade(col, .08)) : oval(0, 0, 32, 30, col); if (sp.face) oval(6, 3, 22, 20, sp.face, 0, 0); if (sp.lava){ K.big = 0; for (const X of [2, 20]) oval(X, -6, 6, K.blink ? 1 : 7, "#ffd23f", 0, 0); } else { if (sp.rock) for (const X of [0, 20]) oval(X, -5, 7, 7, "#fff", 0, 0); eyes(K, 0, -5, 20, 5); } const o = open * 14; if (o > 1.4) oval(12, 14, 12, 2 + o * .7, "#5a1626", 0, 3); else line([[2, 14], [22, 14]], 3.4); for (const X of [5, 19]) poly([[X - 3, 14 - o * .5], [X, 24 - o * .3], [X + 3, 14 - o * .5]], "#fff", 2); if (m.fire && sp.fire) flames(K, 30, 14, m.fire); c.restore(); arm(1, .04); c.restore(); P.hx = 8 * s; P.hy = (hip + hy) * s; P.hr = 34 * s; P.up = (sp.horns ? 22 : 6) * s;
    },
    tree(K){
      const {c, col, m, t, P, open} = K, {oval, line, limb, poly} = tools(K), sway = S(t * 1.3) * .03 + m.pitch; for (const [d, ph] of [[-1, 0], [1, PI]]){ const a = m.gait * S(m.ph + ph) * 18; limb([[d * 14, -34], [d * 22 + a, -8], [d * 46 + a, -5]], 15, shade(col, d < 0 ? -.15 : 0)); } c.save(); c.translate(0, -24 - (m.gait ? Math.abs(S(m.ph)) * 4 : 0)); c.rotate(sway); for (const d of [-1, 1]){ const up = (d > 0 ? m.paw * 40 : 0) + m.roar * 26; limb([[d * 24, -118], [d * 62, -128 - up * .6], [d * 90, -96 - up * 1.6]], 13, col); for (const q of [-14, 0, 14]) line([[d * 90, -96 - up * 1.6], [d * 90 + d * 14, -84 + q - up * 1.6]], 5); }
      poly([[-30, 6], [-24, -80], [-34, -176], [32, -176], [24, -80], [34, 6]], col); for (const p of [[[-14, -20], [-10, -60]], [[12, -10], [10, -48]], [[-18, -150], [-14, -168]]]) line(p, 3); c.fillStyle = "#5fa84a"; c.strokeStyle = INK; c.lineWidth = 4; const L = [[-52, -196, 36], [48, -198, 38], [-22, -228, 40], [24, -232, 40], [0, -196, 40]]; c.beginPath(); for (const [X, Y, r] of L){ c.moveTo(X + r, Y); c.arc(X, Y, r, 0, 7); } c.stroke(); c.fill(); for (const X of [-4, 16]) oval(X, -126, 7, 8, "#fff", 0, 2.6); eyes(K, -4, -126, 20, 4.6); oval(7, -98, 13, 4 + open * 14, "#3a2414", 0, 3); c.restore(); P.hx = 4; P.hy = -150; P.hr = 34; P.top = -300;
    },
  };
  // एक दहाड़ वाले जीव को ही "दहाड़ो" की आवाज़ मिलती है
  const list = Object.entries(SPEC).map(([id, s]) => [id, s.n]);
  return {SPEC, GROUPS, list, draw, tall:id => SPEC[id].tall, wide:id => { const s = SPEC[id]; return s.f === "quad" ? s.L * 1.25 + s.N * .8 + s.sn + s.R * 2 + (s.tail === "thick" || s.tail === "spade" ? s.L * .6 : 0) : s.f === "rex" ? 250 * s.s : s.f === "hydra" ? 400 : s.f === "bird" ? (s.tail === "peacock" ? 260 : 150) * s.s : 170 * (s.s || 1); }};
})();
