// node tools/cast/things.cjs <node_modules> <कहाँ रखना है> [पहचान ...] : चीज़ों के चित्र और things.json; फिर pack.py या add.py
const http = require("http"), fs = require("fs"), path = require("path"), {chromium} = require("playwright");
const [nm, out, ...want] = process.argv.slice(2), here = __dirname, TYPE = {".js":"text/javascript", ".html":"text/html"};
(async () => {
  const srv = http.createServer((q, a) => { const u = decodeURIComponent(q.url.split("?")[0]), f = u.startsWith("/nm/") ? path.join(path.resolve(nm), u.slice(4)) : u.startsWith("/scenery/") ? path.join(here, "..", u) : path.join(here, u); if (!fs.existsSync(f)){ a.writeHead(404); return a.end(); } a.writeHead(200, {"content-type":TYPE[path.extname(f)] || "application/octet-stream"}); fs.createReadStream(f).pipe(a); }).listen(0);
  const b = await chromium.launch({args:["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]}), p = await b.newPage(); p.setDefaultTimeout(0); p.on("pageerror", e => console.log("!!", String(e.stack).slice(0, 500))); await p.goto(`http://localhost:${srv.address().port}/things.html`); await p.waitForFunction("window.go"); fs.mkdirSync(out, {recursive:true}); const meta = {};
  for (const id of want.length ? want : await p.evaluate("ids")) try { const o = await p.evaluate(([i, l]) => beast(i, l), [id, +process.env.LONG || 760]); fs.writeFileSync(path.join(out, id + ".webp"), Buffer.from(o.url.split(",")[1], "base64")); meta[id] = o.meta; console.log(id, o.meta.w, o.meta.px, Math.round(fs.statSync(path.join(out, id + ".webp")).size / 1024) + "KB"); } catch (e){ console.log(id, "FAIL", String(e).slice(0, 300)); }
  fs.writeFileSync(path.join(out, "things.json"), JSON.stringify(meta)); await b.close(); srv.close();
})();
