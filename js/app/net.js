"use strict";
/* ऑनलाइन या ऑफ़लाइन:
   Net.bundled = मॉडल और लाइब्रेरी ऐप के साथ offline/ फ़ोल्डर में हैं (डेस्कटॉप)।
   Net.off = सेटिंग का स्विच: Google सिंक, सेंट्रल लाइब्रेरी और इंटरनेट वाले AI बंद। */
const Net = (() => {
  const bundled = typeof BUNDLED !== "undefined" && !!BUNDLED, KEY = "stickman-offline";
  let saved = null; try { saved = localStorage.getItem(KEY); } catch {}
  const off = saved === null ? bundled : saved === "1";
  // बाहर का पता; साथ में रखा हो तो offline/<साइट>/<रास्ता>
  const url = remote => bundled ? new URL("offline/" + remote.replace(/^https:\/\//, ""), location.href).href : remote;
  const setOff = v => { try { localStorage.setItem(KEY, v ? "1" : "0"); } catch {} location.reload(); };
  return {bundled, off, url, setOff};
})();
