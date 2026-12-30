"use strict";
/* डेस्कटॉप ऐप: साइट की फ़ाइलें इसी कंप्यूटर के एक छोटे सर्वर से चलती हैं (file:// पर वर्कर और कई कोर नहीं चलते)। */
const {app, BrowserWindow, shell, dialog} = require("electron");
const http = require("node:http"), fs = require("node:fs"), path = require("node:path");

const ROOT = app.isPackaged ? path.join(process.resourcesPath, "web") : path.join(__dirname, "..");
const PORT = 47831; // पता बदले तो सेव की हुई कहानियाँ नहीं दिखेंगी, इसलिए पोर्ट तय है
const HOME = `http://127.0.0.1:${PORT}/`;
const TYPES = {".html":"text/html; charset=utf-8", ".js":"text/javascript", ".mjs":"text/javascript", ".css":"text/css", ".json":"application/json", ".wasm":"application/wasm", ".webmanifest":"application/manifest+json", ".png":"image/png", ".webp":"image/webp", ".woff2":"font/woff2", ".txt":"text/plain; charset=utf-8"};

const server = http.createServer((req, res) => {
  if (req.headers.host !== `127.0.0.1:${PORT}`){ res.writeHead(403); return res.end(); }
  let name; try { name = decodeURIComponent(new URL(req.url, HOME).pathname); } catch { res.writeHead(400); return res.end(); }
  if (name === "/") name = "/index.html";
  const file = path.join(ROOT, name), head = {"Cross-Origin-Opener-Policy":"same-origin", "Cross-Origin-Embedder-Policy":"credentialless"};
  if (!file.startsWith(ROOT + path.sep)){ res.writeHead(403); return res.end(); }
  if (name === "/js/bundle.js"){ res.writeHead(200, {...head, "Content-Type":"text/javascript"}); return res.end(`var BUNDLED = ${fs.existsSync(path.join(ROOT, "offline", "manifest.json"))};`); }
  fs.stat(file, (e, s) => {
    if (e || !s.isFile()){ res.writeHead(404); return res.end(); }
    res.writeHead(200, {...head, "Content-Type":TYPES[path.extname(file)] || "application/octet-stream", "Content-Length":s.size});
    fs.createReadStream(file).pipe(res);
  });
});

function open(){
  const win = new BrowserWindow({width:1360, height:860, autoHideMenuBar:true, webPreferences:{contextIsolation:true, sandbox:true, nodeIntegration:false, backgroundThrottling:false}});
  // बाहर के लिंक कंप्यूटर के ब्राउज़र में खुलें
  const outside = url => { if (/^https:\/\//.test(url)) shell.openExternal(url); };
  win.webContents.setWindowOpenHandler(({url}) => { outside(url); return {action:"deny"}; });
  win.webContents.on("will-navigate", (e, url) => { if (!url.startsWith(HOME)){ e.preventDefault(); outside(url); } });
  win.loadURL(HOME);
}

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on("second-instance", () => { const w = BrowserWindow.getAllWindows()[0]; if (w){ w.restore(); w.focus(); } });
  app.whenReady().then(() => {
    server.once("error", e => { dialog.showErrorBox("Stickman", `ऐप नहीं खुला: ${e.message}`); app.quit(); });
    server.listen(PORT, "127.0.0.1", open);
  });
  app.on("window-all-closed", () => app.quit());
}
