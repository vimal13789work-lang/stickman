"use strict";
/* Stickman v34 Director Max Lens & Namecard Engine:
   18 लाइव Canvas2D लेंस/लाइटिंग/ऑप्टिकल FX + 6 डायनामिक स्पीकर नेम कार्ड स्टाइल। */
const TransitionEngine = (() => {
  const TAU = Math.PI * 2;
  const LENS = [
    ["none", "कोई लेंस FX नहीं"], ["light_leak", "वॉर्म लाइट लीक"], ["film_burn", "सिनेमा फ़िल्म बर्न"],
    ["rgb_split", "RGB क्रोमैटिक एज"], ["glitch_bar", "डिजिटल ग्लिच बार"], ["speed_lines", "एनीमे स्पीड लाइन्स"],
    ["radial_zoom", "एक्शन ज़ूम लाइन्स"], ["comic_dots", "कॉमिक हाफ़टोन डॉट्स"], ["anamorphic_flare", "सिनेमा लेंस फ़्लेयर"],
    ["prism_glow", "प्रिज़्म रेनबो ग्लो"], ["kaleido_edge", "कैलाइडोस्कोप बॉर्डर"], ["rain_glass", "शीशे पर बारिश बूँदें"],
    ["fog_drift", "रहस्यमयी कोहरा"], ["heat_wave", "गर्मी चमक वेव"], ["flash_strobe", "स्ट्रोब फ़्लैश पल्स"],
    ["spotlight", "थिएटर स्पॉटलाइट"], ["crt_curve", "CRT स्कैन ग्लो"], ["halftone_edge", "विंटेज हाफ़टोन एज"],
    ["golden_flare", "गोल्डन सन फ़्लेयर"],
  ];
  const NAMECARDS = [
    ["none", "नेम कार्ड बंद"], ["pill", "मॉडर्न पिल बैज"], ["bar", "सिनेमा साइड बार"],
    ["broadcast", "टीवी ब्रॉडकास्ट"], ["neon", "नियॉन ग्लो कार्ड"], ["minimal", "मिनिमल लाइन टैग"],
    ["comic", "कॉमिक बैनर"],
  ];

  function drawLens(c, kind, t, W, H, amt = .65){
    if (!kind || kind === "none") return;
    const a = Math.max(.05, Math.min(1, +amt || .65));
    c.save();
    if (kind === "light_leak" || kind === "golden_flare"){
      const x = W * (.15 + .7 * Math.abs(Math.sin(t * .45))), y = H * (kind === "golden_flare" ? .18 : .35);
      const g = c.createRadialGradient(x, y, 10, x, y, W * .55);
      g.addColorStop(0, kind === "golden_flare" ? `rgba(255,220,120,${.48 * a})` : `rgba(255,120,40,${.42 * a})`);
      g.addColorStop(.5, `rgba(255,180,80,${.18 * a})`); g.addColorStop(1, "rgba(255,120,40,0)");
      c.globalCompositeOperation = "screen"; c.fillStyle = g; c.fillRect(0, 0, W, H);
    } else if (kind === "film_burn"){
      const g = c.createLinearGradient(0, 0, W * .45, H * .3);
      g.addColorStop(0, `rgba(255,60,10,${.55 * a})`); g.addColorStop(.45, `rgba(255,190,40,${.25 * a})`); g.addColorStop(1, "rgba(255,190,40,0)");
      c.globalCompositeOperation = "screen"; c.fillStyle = g; c.fillRect(0, 0, W, H);
    } else if (kind === "anamorphic_flare"){
      const y = H * (.28 + Math.sin(t * .7) * .04), g = c.createLinearGradient(0, y - 34, 0, y + 34);
      g.addColorStop(0, "rgba(70,190,255,0)"); g.addColorStop(.5, `rgba(120,220,255,${.48 * a})`); g.addColorStop(1, "rgba(70,190,255,0)");
      c.globalCompositeOperation = "screen"; c.fillStyle = g; c.fillRect(0, y - 34, W, 68);
      c.fillStyle = `rgba(255,255,255,${.55 * a})`; c.fillRect(W * .12, y - 2, W * .76, 4);
    } else if (kind === "rgb_split"){
      c.strokeStyle = `rgba(255,0,90,${.4 * a})`; c.lineWidth = 10; c.strokeRect(4, 4, W - 8, H - 8);
      c.strokeStyle = `rgba(0,240,255,${.4 * a})`; c.lineWidth = 10; c.strokeRect(12, 8, W - 24, H - 16);
    } else if (kind === "glitch_bar"){
      for (let i = 0; i < 6; i++){
        const y = ((Math.floor(t * 14 + i * 37) * 53) % H), h = 4 + ((i * 11) % 14);
        c.fillStyle = i % 2 ? `rgba(0,255,240,${.26 * a})` : `rgba(255,40,120,${.26 * a})`;
        c.fillRect(0, y, W, h);
      }
    } else if (kind === "speed_lines" || kind === "radial_zoom"){
      const cx = W / 2, cy = H / 2, maxR = Math.hypot(W, H) * .58;
      c.strokeStyle = `rgba(255,255,255,${.42 * a})`; c.lineWidth = kind === "radial_zoom" ? 3 : 2;
      for (let i = 0; i < 36; i++){
        const ang = i / 36 * TAU + Math.sin(t * 12 + i) * .02, r0 = maxR * (.52 + ((i * 7 + Math.floor(t * 16)) % 10) * .025);
        c.beginPath(); c.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0); c.lineTo(cx + Math.cos(ang) * maxR, cy + Math.sin(ang) * maxR); c.stroke();
      }
    } else if (kind === "comic_dots" || kind === "halftone_edge"){
      c.fillStyle = kind === "comic_dots" ? `rgba(21,24,31,${.22 * a})` : `rgba(90,60,30,${.22 * a})`;
      const sp = 28;
      for (let y = 12; y < H; y += sp) for (let x = 12; x < W; x += sp){
        const edge = Math.max(Math.abs(x / W - .5), Math.abs(y / H - .5)) * 2;
        if (edge > .58){ c.beginPath(); c.arc(x, y, (edge - .55) * 9, 0, TAU); c.fill(); }
      }
    } else if (kind === "prism_glow"){
      const g = c.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, `rgba(255,0,128,${.2 * a})`); g.addColorStop(.5, `rgba(255,230,0,${.12 * a})`); g.addColorStop(1, `rgba(0,220,255,${.2 * a})`);
      c.globalCompositeOperation = "screen"; c.fillStyle = g; c.fillRect(0, 0, W, H);
    } else if (kind === "kaleido_edge"){
      const cols = ["#ffd23f", "#ff6b9d", "#00f5d4", "#7b8cff"];
      for (let i = 0; i < 4; i++){
        c.strokeStyle = cols[i]; c.globalAlpha = .35 * a; c.lineWidth = 6;
        c.strokeRect(i * 7, i * 7, W - i * 14, H - i * 14);
      }
    } else if (kind === "rain_glass"){
      c.fillStyle = `rgba(220,240,255,${.38 * a})`; c.strokeStyle = `rgba(255,255,255,${.45 * a})`; c.lineWidth = 1;
      for (let i = 0; i < 24; i++){
        const x = ((i * 197 + 40) % W), y = ((i * 97 + t * 22 * (1 + i % 3)) % H), r = 4 + (i % 5) * 2;
        c.beginPath(); c.ellipse(x, y, r * .75, r * 1.15, 0, 0, TAU); c.fill(); c.stroke();
      }
    } else if (kind === "fog_drift"){
      const g = c.createLinearGradient(0, H * .4, 0, H);
      g.addColorStop(0, "rgba(235,240,248,0)"); g.addColorStop(1, `rgba(235,240,248,${.52 * a})`);
      c.fillStyle = g; c.fillRect(0, H * .4, W, H * .6);
    } else if (kind === "heat_wave"){
      const g = c.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, `rgba(255,170,60,${.22 * a})`); g.addColorStop(1, `rgba(255,90,20,${.14 * a})`);
      c.globalCompositeOperation = "overlay"; c.fillStyle = g; c.fillRect(0, 0, W, H);
    } else if (kind === "flash_strobe"){
      const p = Math.pow(Math.max(0, Math.sin(t * 7.5)), 8) * .55 * a;
      if (p > .02){ c.fillStyle = `rgba(255,255,255,${p})`; c.fillRect(0, 0, W, H); }
    } else if (kind === "spotlight"){
      const g = c.createRadialGradient(W * (.5 + Math.sin(t * .6) * .08), H * .46, Math.min(W, H) * .12, W * .5, H * .46, Math.max(W, H) * .55);
      g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, `rgba(5,8,14,${.78 * a})`);
      c.fillStyle = g; c.fillRect(0, 0, W, H);
    } else if (kind === "crt_curve"){
      c.fillStyle = `rgba(0,0,0,${.14 * a})`; for (let y = 0; y < H; y += 4) c.fillRect(0, y, W, 1.5);
      c.strokeStyle = `rgba(25,30,40,${.65 * a})`; c.lineWidth = 30; c.beginPath(); c.roundRect(0, 0, W, H, 36); c.stroke();
    }
    c.restore();
  }

  function drawNamecard(c, style, who, color, W, H, letterbox){
    if (!style || style === "none" || !who) return;
    const x = 24, y = letterbox ? Math.max(24, (H - W / 2.39) / 2 + 18) : 24;
    const col = color || "#ffd23f";
    c.save();
    c.font = `700 20px Mukta,system-ui,sans-serif`;
    const tw = Math.max(92, c.measureText(who).width + 36);
    if (style === "pill"){
      c.fillStyle = "rgba(21,24,31,.86)"; c.beginPath(); c.roundRect(x, y, tw, 40, 99); c.fill();
      c.fillStyle = col; c.beginPath(); c.arc(x + 18, y + 20, 6, 0, TAU); c.fill();
      c.fillStyle = "#fff"; c.textAlign = "left"; c.fillText(who, x + 32, y + 27);
    } else if (style === "bar"){
      c.fillStyle = "rgba(21,24,31,.85)"; c.fillRect(x, y, tw, 42);
      c.fillStyle = col; c.fillRect(x, y, 7, 42);
      c.fillStyle = "#fff"; c.textAlign = "left"; c.fillText(who, x + 18, y + 28);
    } else if (style === "broadcast"){
      c.fillStyle = "#b71c1c"; c.fillRect(x, y, tw + 20, 40);
      c.fillStyle = "#ffd23f"; c.fillRect(x, y + 36, tw + 20, 5);
      c.fillStyle = "#fff"; c.textAlign = "left"; c.fillText("MIC: " + who, x + 12, y + 26);
    } else if (style === "neon"){
      c.shadowColor = col; c.shadowBlur = 14; c.strokeStyle = col; c.lineWidth = 3;
      c.fillStyle = "rgba(10,12,20,.82)"; c.beginPath(); c.roundRect(x, y, tw, 40, 8); c.fill(); c.stroke();
      c.shadowBlur = 0; c.fillStyle = "#fff"; c.textAlign = "center"; c.fillText(who, x + tw / 2, y + 27);
    } else if (style === "minimal"){
      c.fillStyle = "rgba(255,255,255,.9)"; c.textAlign = "left"; c.fillText(who.toUpperCase(), x, y + 24);
      c.fillStyle = col; c.fillRect(x, y + 30, tw * .65, 3);
    } else if (style === "comic"){
      c.fillStyle = "#ffd23f"; c.strokeStyle = "#15181f"; c.lineWidth = 4;
      c.beginPath(); c.roundRect(x, y, tw, 42, 6); c.fill(); c.stroke();
      c.fillStyle = "#15181f"; c.textAlign = "center"; c.fillText(who, x + tw / 2, y + 28);
    }
    c.restore();
  }

  return {LENS, NAMECARDS, drawLens, drawNamecard};
})();
