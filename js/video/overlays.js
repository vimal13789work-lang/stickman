"use strict";
/* Stickman v33 Ultra Overlay Engine: 26 लाइव एनिमेटेड पार्टिकल माहौल, 22 सिनेमा/HUD फ़्रेम, और 10 लोअर-थर्ड/इक्वलाइज़र ओवरले।
   सभी इफ़ेक्ट लाइव प्रीव्यू और MP4 एक्सपोर्ट दोनों में Canvas2D से असली रेंडर होते हैं। */
const OverlayEngine = (() => {
  const TAU = Math.PI * 2;
  const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  const PARTICLES = [
    ["none", "कोई पार्टिकल नहीं"], ["dust", "सुनहरी धूल"], ["fireflies", "जुगनू चमक"],
    ["petals", "गुलाब की पंखुड़ियाँ"], ["confetti", "रंगीन कंफ़ेटी"], ["sparks", "आग की चिंगारियाँ"],
    ["hearts", "तैरते दिल"], ["notes", "संगीत के स्वर"], ["stars", "टिमटिमाते तारे"],
    ["embers", "अंगारे ऊपर"], ["leaves", "पतझड़ के पत्ते"], ["bubbles", "साबुन के बुलबुले"],
    ["butterflies", "रंगीन तितलियाँ"], ["bats", "डरावने चमगादड़"], ["rain_streaks", "तिरछी बारिश की धार"],
    ["snow_drift", "बर्फ़ के फ़ाहे"], ["sakura", "चेरी ब्लॉसम"], ["gold_dust", "गोल्डन स्पार्कल"],
    ["neon_dots", "नियॉन बोकेह डॉट्स"], ["matrix_code", "मैट्रिक्स डिजिटल"], ["ash", "ज्वालामुखी राख"],
    ["feathers", "हल्के पंख"], ["glitter", "सिल्वर ग्लिटर"], ["fireworks_bg", "दूर आतिशबाज़ी"],
    ["smoke_wisps", "हल्का धुआँ"], ["dandelions", "उड़ते फूल बीज"], ["ribbons", "उत्सव रिबन"],
  ];
  const FRAMES = [
    ["none", "कोई फ़्रेम नहीं"], ["vhs", "VHS 90s रेट्रो"], ["cctv", "CCTV सुरक्षा कैमरा"],
    ["cinema_sprocket", "फ़िल्म रील स्प्रॉकेट"], ["polaroid", "पोलरॉइड फ़ोटो"], ["comic_border", "कॉमिक बुक बॉर्डर"],
    ["neon_pink", "नियॉन पिंक ग्लो"], ["neon_cyan", "नियॉन सियान ग्लो"], ["gold_royal", "रॉयल गोल्ड फ़्रेम"],
    ["newspaper", "अख़बार कटिंग"], ["blueprint", "ब्लूप्रिंट ग्रिड"], ["viewfinder", "DSLR व्यूफ़ाइंडर"],
    ["mirror_frame", "ग्लास मिरर बॉर्डर"], ["vintage_burn", "पुरानी फ़िल्म बर्न"], ["tv_crt", "CRT पुराना टीवी"],
    ["arcade", "आर्केड 8-बिट"], ["notebook", "कॉपी पेज स्पाइरल"], ["chalk_frame", "ब्लैकबोर्ड चॉक"],
    ["watercolor", "वॉटरकलर किनारा"], ["breaking_news", "ब्रेकिंग न्यूज़ फ्रेम"], ["live_stream", "लाइव स्ट्रीम बॉर्डर"],
    ["podcast_wave", "पॉडकास्ट स्टूडियो"], ["split_glow", "डुअल टोन ग्लो"],
  ];
  const OVERLAYS = [
    ["none", "कोई HUD नहीं"], ["eq_bars", "म्यूज़िक EQ बार"], ["eq_circle", "गोलाकार ऑडियो पल्स"],
    ["timecode", "सिनेमा टाइमकोड"], ["scene_badge", "सीन टैग बैज"], ["rec_dot", "REC लाल लाइट"],
    ["news_ticker", "नीचे न्यूज़ टिकर"], ["live_badge", "LIVE बैज"], ["chapter_pill", "चैप्टर पिल"],
    ["subscribe_cta", "Subscribe पॉप-अप"], ["audio_pulse", "वॉइस वेव पट्टी"],
  ];

  function drawParticles(c, kind, t, W, H){
    if (!kind || kind === "none") return;
    c.save();
    if (kind === "matrix_code"){
      c.font = `700 ${Math.max(12, Math.floor(W / 64))}px monospace`;
      c.fillStyle = "rgba(0,255,110,.32)";
      const cols = Math.floor(W / 24), ch = "01अकनमवशसXYZ";
      for (let i = 0; i < cols; i++){
        const x = i * 24 + 8, sp = 55 + rnd(i) * 90, y = ((t * sp + rnd(i + 9) * H) % (H + 60)) - 30;
        for (let j = 0; j < 4; j++){
          c.globalAlpha = .36 - j * .08;
          c.fillText(ch[(i * 7 + j * 3 + Math.floor(t * 6)) % ch.length], x, y - j * 20);
        }
      }
      c.restore(); return;
    }
    if (kind === "rain_streaks"){
      c.strokeStyle = "rgba(210,235,255,.42)"; c.lineWidth = 1.6;
      for (let i = 0; i < 65; i++){
        const sp = 520 + rnd(i) * 260, x = ((rnd(i + 1) * W * 1.4 - t * 140) % W + W) % W, y = (rnd(i + 3) * H + t * sp) % H;
        c.beginPath(); c.moveTo(x, y); c.lineTo(x - 10, y + 28); c.stroke();
      }
      c.restore(); return;
    }
    if (kind === "fireworks_bg"){
      for (let k = 0; k < 3; k++){
        const ph = ((t * .7 + k * .33) % 1), cx = W * (.2 + k * .3 + (rnd(k + Math.floor(t * .7 + k * .33)) - .5) * .1), cy = H * (.2 + rnd(k + 5) * .22);
        const col = ["#ffd23f", "#ff6b9d", "#5ce1e6"][k];
        c.fillStyle = col; c.globalAlpha = (1 - ph) * .75;
        for (let j = 0; j < 14; j++){
          const a = j / 14 * TAU, r = ph * Math.min(W, H) * .16;
          c.beginPath(); c.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r + ph * ph * 22, 3 * (1 - ph * .6), 0, TAU); c.fill();
        }
      }
      c.restore(); return;
    }
    if (kind === "smoke_wisps"){
      for (let i = 0; i < 12; i++){
        const x = ((rnd(i) * W + t * (16 + rnd(i + 2) * 20)) % (W + 200)) - 100, y = H * (.55 + rnd(i + 4) * .45) - Math.sin(t * .6 + i) * 25;
        const r = 60 + rnd(i + 6) * 70, g = c.createRadialGradient(x, y, 5, x, y, r);
        g.addColorStop(0, "rgba(235,238,245,.16)"); g.addColorStop(1, "rgba(235,238,245,0)");
        c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
      }
      c.restore(); return;
    }
    const n = kind === "snow_drift" || kind === "confetti" || kind === "dust" || kind === "gold_dust" ? 48 : 28;
    const up = ["fireflies", "sparks", "hearts", "notes", "embers", "bubbles", "dandelions", "glitter"].includes(kind);
    const colors = {
      confetti:["#ffd23f", "#ff5e7e", "#4cd4cb", "#7c83fd", "#ffa552"],
      petals:["#ff99b8", "#ff6b9d", "#ffc6d9"],
      sakura:["#ffd6e7", "#ffb3cf", "#fff0f6"],
      leaves:["#d96b27", "#c44536", "#e9a23b"],
      ribbons:["#ffd23f", "#38bdf8", "#f472b6", "#4ade80"],
      neon_dots:["#00f5d4", "#f15bb5", "#fee440", "#00bbf9"],
      sparks:["#ffb703", "#fb8500", "#ffd166"],
      embers:["#ff4d00", "#ff9e00", "#ffdd55"],
      hearts:["#ff4d6d", "#ff758f", "#ffb3c1"],
      notes:["#ffd23f", "#fff", "#7cc4ff"],
      stars:["#fff", "#ffe066", "#bde0fe"],
      gold_dust:["#ffd700", "#ffeaa7", "#fff3b0"],
      glitter:["#fff", "#e0f2fe", "#fef08a"],
    }[kind] || ["rgba(255,250,225,.85)"];

    for (let i = 0; i < n; i++){
      const r0 = rnd(i), r1 = rnd(i + 17), r2 = rnd(i + 41);
      const sp = (up ? 28 : 42) + r1 * (kind === "sparks" || kind === "embers" ? 95 : 52);
      const drift = Math.sin(t * (1.2 + r2 * 2) + i) * (kind === "butterflies" || kind === "bats" ? 36 : 22);
      const x = ((r0 * W + drift + (up ? 0 : t * (r2 - .5) * 40)) % W + W) % W;
      const y = up ? H - ((r1 * H + t * sp) % (H + 30)) : ((r1 * H + t * sp) % (H + 30)) - 15;
      const sz = (kind === "neon_dots" ? 10 : 4) + r2 * (kind === "neon_dots" ? 18 : 6);
      const col = colors[i % colors.length];
      c.fillStyle = col; c.strokeStyle = col;
      c.globalAlpha = kind === "fireflies" || kind === "stars" || kind === "glitter" ? .35 + .6 * Math.abs(Math.sin(t * 3 + i * 2.1)) : kind === "neon_dots" ? .28 : kind === "dust" ? .45 : .82;
      if (kind === "hearts"){
        c.font = `${Math.round(sz * 2.6)}px serif`; c.fillText("♥", x, y);
      } else if (kind === "notes"){
        c.font = `700 ${Math.round(sz * 2.8)}px serif`; c.fillText(i % 2 ? "♪" : "♫", x, y);
      } else if (kind === "stars"){
        c.font = `${Math.round(sz * 2.2)}px serif`; c.fillText("✦", x, y);
      } else if (kind === "butterflies"){
        const flap = Math.abs(Math.sin(t * 10 + i)); c.fillStyle = i % 2 ? "#ff9dbb" : "#7cc4ff";
        c.beginPath(); c.ellipse(x - 4, y, 7 * flap + 2, 5, -.4, 0, TAU); c.ellipse(x + 4, y, 7 * flap + 2, 5, .4, 0, TAU); c.fill();
      } else if (kind === "bats"){
        const flap = Math.sin(t * 12 + i) * 5; c.fillStyle = "#111";
        c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - 10, y - 8 + flap, x - 18, y + 2); c.lineTo(x - 6, y + 4); c.lineTo(x, y + 7); c.lineTo(x + 6, y + 4); c.lineTo(x + 18, y + 2); c.quadraticCurveTo(x + 10, y - 8 + flap, x, y); c.fill();
      } else if (kind === "bubbles"){
        c.lineWidth = 1.6; c.strokeStyle = "rgba(220,245,255,.8)"; c.fillStyle = "rgba(220,245,255,.15)";
        c.beginPath(); c.arc(x, y, sz * 1.4, 0, TAU); c.fill(); c.stroke();
      } else if (kind === "confetti" || kind === "ribbons"){
        c.save(); c.translate(x, y); c.rotate(t * 3 + i); c.fillRect(-sz, -sz * (kind === "ribbons" ? .28 : .48), sz * 2, sz * (kind === "ribbons" ? .56 : .96)); c.restore();
      } else if (kind === "petals" || kind === "sakura" || kind === "leaves" || kind === "feathers"){
        c.save(); c.translate(x, y); c.rotate(Math.sin(t * 2 + i) + i); c.beginPath(); c.ellipse(0, 0, sz * (kind === "feathers" ? 1.8 : 1.1), sz * .48, 0, 0, TAU); c.fill(); c.restore();
      } else if (kind === "ash"){
        c.fillStyle = "rgba(180,180,185,.6)"; c.beginPath(); c.arc(x, y, sz * .55, 0, TAU); c.fill();
      } else if (kind === "dandelions"){
        c.strokeStyle = "rgba(255,255,255,.7)"; c.beginPath(); c.arc(x, y, 2, 0, TAU); c.fill(); for (let j = 0; j < 6; j++){ const a = j * TAU / 6 + t; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 8, y + Math.sin(a) * 8); c.stroke(); }
      } else {
        c.beginPath(); c.arc(x, y, sz * (kind === "dust" ? .45 : .7), 0, TAU); c.fill();
      }
    }
    c.restore();
  }

  function drawFrame(c, kind, t, W, H){
    if (!kind || kind === "none") return;
    c.save();
    if (kind === "vhs"){
      c.fillStyle = "rgba(255,255,255,.06)";
      for (let y = 0; y < H; y += 4) c.fillRect(0, y, W, 1.5);
      const hy = ((t * 90) % H); c.fillStyle = "rgba(255,255,255,.1)"; c.fillRect(0, hy, W, 6);
      c.font = `700 ${Math.max(16, Math.round(H * .036))}px monospace`; c.fillStyle = "rgba(255,255,255,.9)";
      c.textAlign = "left"; c.fillText("▶ PLAY", 26, 44); c.textAlign = "right"; c.fillText("SP  " + new Date().getFullYear(), W - 26, 44);
      c.textAlign = "left"; c.fillText(`00:${String(Math.floor(t / 60)).padStart(2, "0")}:${String(Math.floor(t % 60)).padStart(2, "0")}`, 26, H - 24);
    } else if (kind === "cctv"){
      c.fillStyle = "rgba(0,255,140,.06)"; c.fillRect(0, 0, W, H);
      c.strokeStyle = "rgba(255,255,255,.78)"; c.lineWidth = 3;
      const m = 22, l = 36;
      for (const [x, y, dx, dy] of [[m, m, l, l], [W - m, m, -l, l], [m, H - m, l, -l], [W - m, H - m, -l, -l]]){ c.beginPath(); c.moveTo(x + dx, y); c.lineTo(x, y); c.lineTo(x, y + dy); c.stroke(); }
      c.fillStyle = Math.sin(t * 5) > 0 ? "#ff2d2d" : "rgba(255,45,45,.25)"; c.beginPath(); c.arc(44, 42, 7, 0, TAU); c.fill();
      c.font = `700 ${Math.max(15, Math.round(H * .03))}px monospace`; c.fillStyle = "#fff"; c.textAlign = "left"; c.fillText("CAM-01 REC", 60, 48);
    } else if (kind === "cinema_sprocket"){
      const bw = Math.max(26, W * .034); c.fillStyle = "#111"; c.fillRect(0, 0, bw, H); c.fillRect(W - bw, 0, bw, H);
      c.fillStyle = "#f4f5f9"; const off = (t * 60) % 44;
      for (let y = -44 + off; y < H + 44; y += 44){ c.beginPath(); c.roundRect(6, y, bw - 12, 24, 4); c.roundRect(W - bw + 6, y, bw - 12, 24, 4); c.fill(); }
    } else if (kind === "polaroid"){
      c.strokeStyle = "#faf8f4"; c.lineWidth = 32; c.strokeRect(16, 16, W - 32, H - 32); c.fillStyle = "#faf8f4"; c.fillRect(0, H - 72, W, 72);
      c.strokeStyle = "rgba(0,0,0,.18)"; c.lineWidth = 2; c.strokeRect(32, 32, W - 64, H - 104);
    } else if (kind === "comic_border"){
      c.strokeStyle = "#15181f"; c.lineWidth = 18; c.strokeRect(9, 9, W - 18, H - 18);
      c.strokeStyle = "#ffd23f"; c.lineWidth = 5; c.strokeRect(20, 20, W - 40, H - 40);
    } else if (kind === "neon_pink" || kind === "neon_cyan" || kind === "split_glow"){
      const col = kind === "neon_pink" ? "#ff2e97" : kind === "neon_cyan" ? "#00f5ff" : "#7b8cff";
      c.shadowColor = col; c.shadowBlur = 22; c.strokeStyle = col; c.lineWidth = 8; c.strokeRect(10, 10, W - 20, H - 20);
      if (kind === "split_glow"){ c.shadowColor = "#ff9933"; c.strokeStyle = "#ff9933"; c.beginPath(); c.moveTo(W / 2, 10); c.lineTo(W - 10, 10); c.lineTo(W - 10, H - 10); c.lineTo(W / 2, H - 10); c.stroke(); }
    } else if (kind === "gold_royal"){
      c.strokeStyle = "#d4af37"; c.lineWidth = 14; c.strokeRect(7, 7, W - 14, H - 14);
      c.strokeStyle = "#fff1a8"; c.lineWidth = 2; c.strokeRect(20, 20, W - 40, H - 40);
    } else if (kind === "newspaper"){
      c.strokeStyle = "#2b241d"; c.lineWidth = 10; c.strokeRect(12, 12, W - 24, H - 24);
      c.strokeStyle = "#5c4d3e"; c.lineWidth = 2; c.strokeRect(24, 24, W - 48, H - 48);
      c.fillStyle = "rgba(43,36,29,.88)"; c.fillRect(24, 24, W - 48, 36);
      c.font = `700 18px serif`; c.fillStyle = "#f5efe6"; c.textAlign = "center"; c.fillText("★ THE STICKMAN CHRONICLE ★", W / 2, 48);
    } else if (kind === "blueprint"){
      c.strokeStyle = "rgba(120,210,255,.18)"; c.lineWidth = 1;
      for (let x = 0; x < W; x += 48){ c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
      for (let y = 0; y < H; y += 48){ c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
      c.strokeStyle = "rgba(160,230,255,.72)"; c.lineWidth = 4; c.strokeRect(12, 12, W - 24, H - 24);
    } else if (kind === "viewfinder"){
      c.strokeStyle = "rgba(255,255,255,.8)"; c.lineWidth = 2;
      c.strokeRect(W / 2 - 42, H / 2 - 28, 84, 56); c.beginPath(); c.moveTo(W / 2 - 8, H / 2); c.lineTo(W / 2 + 8, H / 2); c.moveTo(W / 2, H / 2 - 8); c.lineTo(W / 2, H / 2 + 8); c.stroke();
      c.font = "700 15px monospace"; c.fillStyle = "#fff"; c.textAlign = "left"; c.fillText("ISO 400  1/60  f/2.8", 24, H - 22);
    } else if (kind === "mirror_frame"){
      c.strokeStyle = "rgba(255,255,255,.58)"; c.lineWidth = 18; c.strokeRect(9, 9, W - 18, H - 18);
      c.strokeStyle = "rgba(255,255,255,.25)"; c.lineWidth = 2; c.strokeRect(24, 24, W - 48, H - 48);
    } else if (kind === "vintage_burn"){
      const g = c.createRadialGradient(W * .12, H * .15, 10, W * .12, H * .15, W * .45);
      g.addColorStop(0, `rgba(255,110,30,${.28 + Math.sin(t * 3) * .08})`); g.addColorStop(1, "rgba(255,110,30,0)");
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.strokeStyle = "rgba(60,30,10,.65)"; c.lineWidth = 16; c.strokeRect(8, 8, W - 16, H - 16);
    } else if (kind === "tv_crt"){
      c.fillStyle = "rgba(0,0,0,.08)"; for (let y = 0; y < H; y += 3) c.fillRect(0, y, W, 1);
      c.strokeStyle = "#111"; c.lineWidth = 26; c.beginPath(); c.roundRect(0, 0, W, H, 42); c.stroke();
    } else if (kind === "arcade"){
      c.strokeStyle = "#ffd23f"; c.lineWidth = 8; c.setLineDash([14, 6]); c.strokeRect(10, 10, W - 20, H - 20); c.setLineDash([]);
      c.font = "700 16px monospace"; c.fillStyle = "#ffd23f"; c.textAlign = "left"; c.fillText("1UP  009840", 24, 38); c.textAlign = "right"; c.fillText("HI 099990", W - 24, 38);
    } else if (kind === "notebook"){
      c.fillStyle = "#e8d5b7"; c.fillRect(0, 0, 26, H); c.fillStyle = "#333";
      for (let y = 26; y < H; y += 34){ c.beginPath(); c.arc(13, y, 6, 0, TAU); c.fill(); }
      c.strokeStyle = "rgba(200,50,50,.45)"; c.lineWidth = 2; c.beginPath(); c.moveTo(56, 0); c.lineTo(56, H); c.stroke();
    } else if (kind === "chalk_frame"){
      c.strokeStyle = "rgba(255,255,255,.72)"; c.lineWidth = 5; c.setLineDash([12, 8]); c.strokeRect(16, 16, W - 32, H - 32); c.setLineDash([]);
    } else if (kind === "watercolor"){
      c.strokeStyle = "rgba(180,210,245,.45)"; c.lineWidth = 28; c.strokeRect(0, 0, W, H);
    } else if (kind === "breaking_news"){
      c.fillStyle = "#c62828"; c.fillRect(0, 0, W, 42); c.fillStyle = "#fff"; c.font = "700 20px sans-serif"; c.textAlign = "left"; c.fillText("● BREAKING NEWS", 18, 28);
      c.fillStyle = "#b71c1c"; c.fillRect(0, H - 40, W, 40);
      c.fillStyle = "#ffd23f"; c.fillRect(0, H - 40, 150, 40); c.fillStyle = "#111"; c.font = "700 16px sans-serif"; c.fillText("ताज़ा ख़बर", 28, H - 14);
    } else if (kind === "live_stream"){
      c.strokeStyle = "#e53935"; c.lineWidth = 6; c.strokeRect(3, 3, W - 6, H - 6);
      c.fillStyle = "#e53935"; c.beginPath(); c.roundRect(18, 18, 86, 30, 8); c.fill();
      c.fillStyle = "#fff"; c.font = "700 15px sans-serif"; c.textAlign = "center"; c.fillText("● LIVE", 61, 39);
    } else if (kind === "podcast_wave"){
      c.strokeStyle = "#ff9933"; c.lineWidth = 6; c.strokeRect(12, 12, W - 24, H - 24);
      c.fillStyle = "rgba(255,153,51,.55)";
      for (let i = 0; i < 24; i++){ const h = 10 + Math.abs(Math.sin(t * 7 + i * .6)) * 28; c.fillRect(W / 2 - 144 + i * 12, H - 22 - h, 7, h); }
    }
    c.restore();
  }

  function drawOverlay(c, kind, t, W, H, meta = {}){
    if (!kind || kind === "none") return;
    c.save();
    if (kind === "eq_bars" || kind === "audio_pulse"){
      const n = 28, bw = Math.max(6, Math.floor(W * .011)), gap = 4, tw = n * (bw + gap);
      const sx = W / 2 - tw / 2, by = H - (meta.letterbox ? 115 : 22);
      for (let i = 0; i < n; i++){
        const h = 8 + Math.abs(Math.sin(t * 8 + i * .55) * Math.cos(t * 3.1 + i * .25)) * (kind === "audio_pulse" ? 56 : 38);
        c.fillStyle = i % 2 ? "#ffd23f" : "#ff9933"; c.globalAlpha = .82;
        c.beginPath(); c.roundRect(sx + i * (bw + gap), by - h, bw, h, 3); c.fill();
      }
    } else if (kind === "eq_circle"){
      const cx = W - 76, cy = 76, r = 34;
      for (let i = 0; i < 24; i++){
        const a = i / 24 * TAU, l = 6 + Math.abs(Math.sin(t * 9 + i * .7)) * 16;
        c.strokeStyle = "#ffd23f"; c.lineWidth = 3; c.beginPath(); c.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); c.lineTo(cx + Math.cos(a) * (r + l), cy + Math.sin(a) * (r + l)); c.stroke();
      }
    } else if (kind === "timecode"){
      const hh = String(Math.floor(t / 3600)).padStart(2, "0"), mm = String(Math.floor(t / 60) % 60).padStart(2, "0"), ss = String(Math.floor(t % 60)).padStart(2, "0"), ff = String(Math.floor((t % 1) * 30)).padStart(2, "0");
      c.fillStyle = "rgba(15,18,26,.72)"; c.beginPath(); c.roundRect(18, H - 54, 152, 34, 6); c.fill();
      c.font = "700 18px monospace"; c.fillStyle = "#ffd23f"; c.textAlign = "left"; c.fillText(`${hh}:${mm}:${ss}:${ff}`, 30, H - 31);
    } else if (kind === "scene_badge"){
      const txt = meta.scene || "SCENE";
      c.fillStyle = "rgba(21,24,31,.78)"; c.beginPath(); c.roundRect(18, 18, Math.max(120, txt.length * 14 + 34), 38, 99); c.fill();
      c.font = "700 18px sans-serif"; c.fillStyle = "#ffd23f"; c.textAlign = "left"; c.fillText("● " + txt, 34, 43);
    } else if (kind === "rec_dot"){
      const on = Math.sin(t * 5) > -0.2;
      c.fillStyle = "rgba(15,18,26,.7)"; c.beginPath(); c.roundRect(W - 108, 18, 90, 34, 99); c.fill();
      c.fillStyle = on ? "#ff2e2e" : "rgba(255,46,46,.3)"; c.beginPath(); c.arc(W - 86, 35, 7, 0, TAU); c.fill();
      c.font = "700 16px monospace"; c.fillStyle = "#fff"; c.textAlign = "left"; c.fillText("REC", W - 72, 41);
    } else if (kind === "news_ticker"){
      const msg = meta.text || "Stickman Studio Ultra — लाइव हिंदी कार्टून न्यूज़ अपडेट • अभी सब्सक्राइब करें • ";
      c.fillStyle = "#b71c1c"; c.fillRect(0, H - 34, W, 34);
      c.font = "700 18px sans-serif"; c.fillStyle = "#fff"; c.textAlign = "left";
      const tw = Math.max(400, c.measureText(msg).width), ox = W - ((t * 110) % (W + tw));
      c.fillText(msg, ox, H - 10);
    } else if (kind === "live_badge"){
      c.fillStyle = "#e53935"; c.beginPath(); c.roundRect(18, 18, 86, 32, 6); c.fill();
      c.font = "700 16px sans-serif"; c.fillStyle = "#fff"; c.textAlign = "center"; c.fillText("● LIVE", 61, 40);
    } else if (kind === "chapter_pill"){
      const txt = meta.title || "अध्याय 1";
      c.fillStyle = "rgba(255,210,63,.92)"; c.beginPath(); c.roundRect(W / 2 - 90, 18, 180, 34, 99); c.fill();
      c.font = "700 16px sans-serif"; c.fillStyle = "#15181f"; c.textAlign = "center"; c.fillText(txt.slice(0, 22), W / 2, 40);
    } else if (kind === "subscribe_cta"){
      const pulse = 1 + Math.sin(t * 6) * .04;
      c.translate(W - 116, H - (meta.letterbox ? 116 : 46)); c.scale(pulse, pulse);
      c.fillStyle = "#ff0000"; c.beginPath(); c.roundRect(-84, -20, 168, 40, 10); c.fill();
      c.font = "700 17px sans-serif"; c.fillStyle = "#fff"; c.textAlign = "center"; c.fillText("▶ SUBSCRIBE", 0, 6);
    }
    c.restore();
  }

  function draw(c, set, t, W, H, meta){
    drawParticles(c, set.particles, t, W, H);
    drawFrame(c, set.frame, t, W, H);
    drawOverlay(c, set.overlay, t, W, H, meta);
  }

  return {PARTICLES, FRAMES, OVERLAYS, drawParticles, drawFrame, drawOverlay, draw};
})();
