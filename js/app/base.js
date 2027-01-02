"use strict";
/* दोनों पेज (मुख्य और किरदार वाला) में काम आने वाली छोटी चीज़ें */
const $ = id => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter(k => k !== null && k !== undefined)); return e; };
const ICONS = {
  story:"M5 4h14v16H5zM8 8h8M8 12h8M8 16h5", cast:"M9 7a3 3 0 1 0 6 0a3 3 0 1 0-6 0M12 10v6M12 16l-3 5M12 16l3 5M7 13l5-1 5 1", look:"M3 5h18v14H3zM3 15l5-5 5 5 3-3 5 5M16 9h.01", sound:"M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11", files:"M3 6h7l2 2h9v11H3z",
  ai2:"M4 7h9M17 7h3M4 17h3M11 17h9M13 7a2 2 0 1 0 4 0a2 2 0 1 0-4 0M7 17a2 2 0 1 0 4 0a2 2 0 1 0-4 0",
  tools:"M14 6a4 4 0 0 0 5 5l-9 9-4-4 9-9M5 5l4 4M4 8l4-4", video:"M3 6h12v12H3zM15 11l6-4v10l-6-4z",
  user:"M8 8a4 4 0 1 0 8 0a4 4 0 1 0-8 0M4 21c0-4.500 3.500-7 8-7s8 2.500 8 7",
  star:"M12 3l2.7 5.8 6.3.8-4.6 4.3 1.2 6.3L12 17l-5.600 3.200 1.200-6.300L3 9.600l6.300-.8z", help:"M12 21a9 9 0 1 0 0-18a9 9 0 0 0 0 18M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.7.4-1 .8-1 1.700M12 16.800h.01",
  play:"M7 4l13 8-13 8z", pause:"M7 4v16M17 4v16", full:"M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5", small:"M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5", loop:"M4 11a7 7 0 0 1 12-4l3 3M19 5v5h-5M20 13a7 7 0 0 1-12 4l-3-3M5 19v-5h5",
  undo:"M9 6L4 11l5 5M4 11h10a5 5 0 0 1 0 10h-3", redo:"M15 6l5 5-5 5M20 11H10a5 5 0 0 0 0 10h3", back:"M15 5l-7 7 7 7", del:"M6 6l12 12M18 6L6 18", more:"M5 12h.01M12 12h.01M19 12h.01", edit:"M4 20l1-5L16 4l4 4L9 19z", plus:"M12 5v14M5 12h14", mic:"M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM6 11a6 6 0 0 0 12 0M12 17v4", ai:"M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z", paste:"M8 4h8v3H8zM6 5H5v16h14V5h-1M9 12h6M9 16h4", book:"M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14", dice:"M4 4h16v16H4zM8 8h.01M16 8h.01M12 12h.01M8 16h.01M16 16h.01", photo:"M3 7h4l2-3h6l2 3h4v13H3zM8.5 13a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0", lines:"M4 7h16M4 12h16M4 17h10",
};
const icon = name => { const s = document.createElement("span"); s.innerHTML = `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[name]}"/></svg>`; return s.firstChild; };
const keep = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); window.onKept?.(k); return true; } catch { return null; } };
const load = (k, d) => { try { return JSON.parse(keep(k)) ?? d; } catch { return d; } };
const copy = x => JSON.parse(JSON.stringify(x));
const uid = () => Math.random().toString(36).slice(2, 10);
function choose(accept){ return new Promise(res => { const f = $("file"); f.value = ""; f.accept = accept; f.onchange = () => res(f.files[0]); f.oncancel = () => res(null); f.click(); }); }
function save(blob, name){ const u = URL.createObjectURL(blob), a = el("a", {href:u, download:name}); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); }
// वॉइस मॉडल के डाउनलोड की पट्टी; पॉपअप खुला हो तो भी सबसे ऊपर दिखे
AudioEngine.loading = (got, total, end) => {
  const b = $("loading"), f = Math.min(1, got / total), hasPop = typeof b.showPopover === "function", open = hasPop && b.matches(":popover-open"), mb = n => Math.round(n / 1e6);
  if (end){ if (open) setTimeout(() => b.hidePopover(), f > .97 ? 900 : 0); return; }
  if (!open && hasPop) b.showPopover();
  b.querySelector("output").textContent = Math.floor(f * 100) + "%"; b.querySelector("progress").value = f; b.querySelector("small").textContent = `${Math.min(mb(total), mb(got))} / ${Math.max(1, mb(total))} MB। ये बस एक बार होगा, फिर ब्राउज़र में सेव रहेगा।`;
};
function toast(text, back){
  const t = $("toast"), b = t.querySelector("button"); t.querySelector("span").textContent = text;
  b.hidden = !back; b.textContent = "वापस लाओ"; b.onclick = () => { t.hidden = true; back(); };
  t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, 7000);
}
const explain = e => /[\u0900-\u097f]/.test(e.message) ? e.message : "आवाज़ नहीं बन पाई। पेज फिर से खोलकर कोशिश करो, या आवाज़ बंद करके वीडियो बनाओ।";
/* चलती हुई छोटी तस्वीरें: जब तक पेज पर हैं और दिख रही हैं तभी तक चलती हैं */
const Live = (() => {
  const list = new Set(), still = matchMedia("(prefers-reduced-motion: reduce)").matches; let on = false, last = 0;
  const seen = new IntersectionObserver(es => es.forEach(e => { e.target.seen = e.isIntersecting; }));
  const tick = ts => { if (!list.size){ on = false; return; } if (ts - last > 70){ last = ts; for (const x of list){ if (!x.cv.isConnected){ seen.unobserve(x.cv); list.delete(x); continue; } if (x.cv.seen) x.draw(ts / 1000); } } requestAnimationFrame(tick); };
  return (cv, draw) => { draw(.75); if (still) return cv; seen.observe(cv); setTimeout(() => { list.add({cv, draw}); if (!on){ on = true; requestAnimationFrame(tick); } }); return cv; };
})();
