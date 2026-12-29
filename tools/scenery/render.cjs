// node tools/scenery/render.cjs <node_modules> <कहाँ रखना है> [जगह:नज़ारा ...] : सीन के चित्र दोबारा बनाना
const http = require("http"), fs = require("fs"), path = require("path"), {chromium} = require("playwright");
const [nm, out, ...want] = process.argv.slice(2), here = __dirname, TYPE = {".js":"text/javascript", ".html":"text/html", ".json":"application/json"};
(async () => {
  const srv = http.createServer((q, a) => { const u = decodeURIComponent(q.url.split("?")[0]), root = u.startsWith("/nm/") ? path.resolve(nm) : here, f = path.join(root, u.startsWith("/nm/") ? u.slice(4) : u === "/" ? "index.html" : u); if (!f.startsWith(root) || !fs.existsSync(f)){ a.writeHead(404); return a.end(); } a.writeHead(200, {"content-type":TYPE[path.extname(f)] || "application/octet-stream"}); fs.createReadStream(f).pipe(a); }).listen(0);
  const b = await chromium.launch({args:["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]}), W = +process.env.W || 1920, H = Math.round(W * 9 / 16); fs.mkdirSync(out, {recursive:true});
  for (const w of want){ const [n, v] = w.split(":"), t = Date.now(), p = await b.newPage(); p.setDefaultTimeout(0); p.on("console", m => m.type() === "error" && console.log("  !", m.text().slice(0, 600))); p.on("pageerror", e => console.log("  !!", String(e.stack).slice(0, 600))); await p.goto(`http://localhost:${srv.address().port}/`); await p.waitForFunction("window.go");
    try { const u = await p.evaluate(([n, v, W, H]) => n === "sky" ? sky(v, W, H) : scene(n, +v, W, H), [n, v, W, H]); fs.writeFileSync(path.join(out, `${n}-${v}.webp`), Buffer.from(u.split(",")[1], "base64")); console.log(w, ((Date.now() - t) / 1000).toFixed(0) + "s", Math.round(fs.statSync(path.join(out, `${n}-${v}.webp`)).size / 1024) + "KB"); } catch (e){ console.log(w, "FAIL", String(e).slice(0, 500)); } await p.close(); }
  await b.close(); srv.close();
})();
