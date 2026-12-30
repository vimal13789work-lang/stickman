# Stickman डेस्कटॉप ऐप (ऑफ़लाइन)

Node.js 20 या नया चाहिए। एक बार इंटरनेट चाहिए, फ़ाइलें उतारने के लिए।

    cd desktop
    npm install
    npm run fetch     # मॉडल, लाइब्रेरी और Whisper offline/ में उतरते हैं
    npm start         # ऐप चलाओ
    npm run dist      # इंस्टॉलर dist/ में (जिस सिस्टम पर चलाओ, उसी का)

## AI (बिना इंटरनेट)

1. https://ollama.com/download से Ollama लगाओ।
2. `ollama pull gemma3` (या कोई और मॉडल)। हिंदी की क्वालिटी अलग अलग होती है, दो-तीन आज़माकर देखो।
3. ऐप में सेटिंग > Ollama > जोड़ो।

साइट (ऑनलाइन) से Ollama चलाना हो तो Ollama चालू करने से पहले
`OLLAMA_ORIGINS=https://stickman.privacy360.online` सेट करो।

## ध्यान रहे

- डेस्कटॉप ऐप में Google साइन इन नहीं होता (Google ऐप के अंदर वाली विंडो में लॉगिन रोकता है)।
  Google सिंक साइट पर पहले जैसा चलता है। काम ले जाने के लिए "पूरा बैकअप" वाली फ़ाइल इस्तेमाल करो।
