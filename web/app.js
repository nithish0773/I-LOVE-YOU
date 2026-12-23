(() => {
  "use strict";

  // 59 languages from love_letter_ascii.py
  const LANGS = [
    ["ENGLISH", "I love you Babbu ma", "latin"],
    ["HINDI", "मुझे तुमसे प्यार है", "devanagari"],
    ["BENGALI", "আমি তোমাকে ভালোবাসি", "bengali"],
    ["GUJARATI", "હું તને પ્રેમ કરું છું", "gujarati"],
    ["TELUGU", "నేను నిన్ను ప్రేమిస్తున్నాను", "telugu"],
    ["TAMIL", "நான் உன்னை காதலிக்கிறேன்", "tamil"],
    ["KANNADA", "ನಾನು ನಿನ್ನನ್ನು ಪ್ರೀತಿಸುತ್ತೇನೆ", "kannada"],
    ["MALAYALAM", "ഞാൻ നിന്നെ സ്നേഹിക്കുന്നു", "malayalam"],
    ["MARATHI", "मी तुझ्यावर प्रेम करतो", "devanagari"],
    ["PUNJABI", "ਮੈਂ ਤੈਨੂੰ ਪਿਆਰ ਕਰਦਾ ਹਾਂ", "gurmukhi"],
    ["ODIA", "ମୁଁ ତୁମକୁ ଭଲ ପାଏ", "odia"],
    ["URDU", "میں تم سے پیار کرتا ہوں", "arabic"],
    ["NEPALI", "म तिमीलाई माया गर्छु", "devanagari"],
    ["SINHALA", "මම ඔබට ආදරෙයි", "sinhala"],
    ["ARABIC", "أحبك", "arabic"],
    ["PERSIAN", "دوستت دارم", "arabic"],
    ["HEBREW", "אני אוהב אותך", "hebrew"],
    ["THAI", "ฉันรักเธอ", "thai"],
    ["JAPANESE", "愛してる", "cjk"],
    ["CHINESE", "我爱你", "cjk"],
    ["KOREAN", "사랑해", "cjk"],
    ["VIETNAMESE", "Anh yêu em", "latin"],
    ["INDONESIAN", "Aku cinta kamu", "latin"],
    ["FILIPINO", "Mahal kita", "latin"],
    ["MALAY", "Saya cintakan awak", "latin"],
    ["SWAHILI", "Nakupenda", "latin"],
    ["FRENCH", "Je t'aime", "latin"],
    ["SPANISH", "Te quiero", "latin"],
    ["PORTUGUESE", "Eu te amo", "latin"],
    ["ITALIAN", "Ti amo", "latin"],
    ["GERMAN", "Ich liebe dich", "latin"],
    ["DUTCH", "Ik hou van jou", "latin"],
    ["SWEDISH", "Jag älskar dig", "latin"],
    ["NORWEGIAN", "Jeg elsker deg", "latin"],
    ["DANISH", "Jeg elsker dig", "latin"],
    ["FINNISH", "Rakastan sinua", "latin"],
    ["POLISH", "Kocham cię", "latin"],
    ["CZECH", "Miluji tě", "latin"],
    ["HUNGARIAN", "Szeretlek", "latin"],
    ["ROMANIAN", "Te iubesc", "latin"],
    ["TURKISH", "Seni seviyorum", "latin"],
    ["GREEK", "Σ' αγαπώ", "greek"],
    ["RUSSIAN", "Я тебя люблю", "cyrillic"],
    ["UKRAINIAN", "Я тебе кохаю", "cyrillic"],
    ["CROATIAN", "Volim te", "latin"],
    ["ALBANIAN", "Të dua", "latin"],
    ["WELSH", "Dwi'n dy garu", "latin"],
    ["IRISH", "Tá grá agam duit", "latin"],
    ["ICELANDIC", "Ég elska þig", "latin"],
    ["HAWAIIAN", "Aloha au iā ʻoe", "latin"],
    ["ARMENIAN", "Ես քեզ սիրում եմ", "armenian"],
    ["GEORGIAN", "მიყვარხარ", "georgian"],
    ["AMHARIC", "እወድሃለሁ", "ethiopic"],
    ["BASQUE", "Maite zaitut", "latin"],
    ["CATALAN", "T'estimo", "latin"],
    ["ESPERANTO", "Mi amas vin", "latin"],
    ["LATVIAN", "Es tevi mīlu", "latin"],
    ["ESTONIAN", "Ma armastan sind", "latin"],
    ["MALTESE", "Inħobbok", "latin"],
  ];

  const PASTELS = [330, 45, 265, 190, 150, 10, 215, 28];

  // Camera focal points for photo.png (fractions 0..1)
  const FEATURES = {
    eye: { x: 0.46, y: 0.39 },
    lips: { x: 0.52, y: 0.44 },
    earring: { x: 0.41, y: 0.45 },
    hair: { x: 0.45, y: 0.25 },
  };

  const DURATION = 22.0;

  function mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function smoothstep(x) {
    const t = clamp(x, 0, 1);
    return t * t * (3 - 2 * t);
  }

  function hsv2rgb(hDeg, s, v) {
    const h = (((hDeg % 360) + 360) % 360) / 60;
    const i = Math.floor(h);
    const f = h - i;
    const p = v * (1 - s);
    const q = v * (1 - s * f);
    const t = v * (1 - s * (1 - f));
    let r = 0, g = 0, b = 0;
    switch (i) {
      case 0: r = v; g = t; b = p; break;
      case 1: r = q; g = v; b = p; break;
      case 2: r = p; g = v; b = t; break;
      case 3: r = p; g = q; b = v; break;
      case 4: r = t; g = p; b = v; break;
      default: r = v; g = p; b = q; break;
    }
    return [r, g, b];
  }

  function fontForScript(script, px, weight) {
    const w = weight === 2 ? 700 : weight === 1 ? 600 : 400;
    if (script === "latin" || script === "cyrillic" || script === "greek") {
      return `${w} ${px}px "Crimson Text", Georgia, serif`;
    }
    return `${w} ${px}px "Inter", "Segoe UI", system-ui, sans-serif`;
  }

  // DOM elements
  const canvas = document.getElementById("stage");
  const ctx = canvas.getContext("2d", { alpha: false });
  const loader = document.getElementById("loader");
  const statusText = document.getElementById("statusText");
  const povCountEl = document.getElementById("povCount");
  const tourBtn = document.getElementById("tourBtn");
  const replayBtn = document.getElementById("replayBtn");
  const resetZoomBtn = document.getElementById("resetZoomBtn");
  const navChips = Array.from(document.querySelectorAll(".nav-chip"));

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // World / Mosaic state
  let worldW = 2400;
  let worldH = 2400;
  let rowH = 8;
  let words = []; // { cx, cy, w, li, sz, wt, r, g, b, lum, alpha }
  let rowBuckets = [];
  let cloudCanvas = null;
  let bwCanvas = null;
  let colorCanvas = null;
  let colorPhotoCanvas = null;
  let colorRevealCanvas = null; // offscreen scratch for soft radial colour reveal

  const state = {
    autoTour: !reducedMotion,
    tourTime: reducedMotion ? 5.2 : 0.0,
    lastTs: 0,
    camX: 0.5,
    camY: 0.5,
    zoom: 1.0,
    targetCamX: 0.5,
    targetCamY: 0.5,
    targetZoom: 1.0,
    pointerActive: false,
    pointerScreenX: 0,
    pointerScreenY: 0,
    pointerWorldX: 0,
    pointerWorldY: 0,
    lensStrength: 0,
    lensHue: 336,
    lastTapTime: 0,
  };

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width * dpr));
    const h = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      if (!colorRevealCanvas) colorRevealCanvas = document.createElement("canvas");
      colorRevealCanvas.width = w;
      colorRevealCanvas.height = h;
    }
  }

  new ResizeObserver(resizeCanvas).observe(canvas);

  function buildMosaic(img) {
    worldH = 2600;
    worldW = Math.max(600, Math.round((worldH * img.naturalWidth) / img.naturalHeight));
    rowH = 12;

    // 1) Prepare toned colour & B&W photo canvases at full mosaic resolution
    const sampW = 900;
    const sampH = Math.max(150, Math.round((sampW * img.naturalHeight) / img.naturalWidth));
    const sampCanvas = document.createElement("canvas");
    sampCanvas.width = sampW;
    sampCanvas.height = sampH;
    const sctx = sampCanvas.getContext("2d", { willReadFrequently: true });
    sctx.drawImage(img, 0, 0, sampW, sampH);
    const imgData = sctx.getImageData(0, 0, sampW, sampH);
    const px = imgData.data;

    // Build boosted colour & crisp grayscale image data for pixel-accurate masking
    const colorImgData = sctx.createImageData(sampW, sampH);
    const bwImgData = sctx.createImageData(sampW, sampH);
    const cd = colorImgData.data;
    const bd = bwImgData.data;

    for (let i = 0; i < px.length; i += 4) {
      const a = px[i + 3] / 255;
      let r = (px[i] / 255) * a;
      let g = (px[i + 1] / 255) * a;
      let b = (px[i + 2] / 255) * a;

      const lum = 0.299 * r + 0.587 * g + 0.114 * b;

      if (a > 0.05 && lum > 0.04) {
        // Boost clarity & contrast on the subject so face/eyes/smile are unmistakable
        const sat = 1.25;
        r = clamp(lum + (r - lum) * sat, 0, 1);
        g = clamp(lum + (g - lum) * sat, 0, 1);
        b = clamp(lum + (b - lum) * sat, 0, 1);

        // Lift midtones & highlights slightly
        r = clamp(Math.pow(r, 0.78) * 1.15, 0, 1);
        g = clamp(Math.pow(g, 0.78) * 1.15, 0, 1);
        b = clamp(Math.pow(b, 0.78) * 1.15, 0, 1);

        // Crisp B&W luminance with subtle S-curve contrast
        let gray = clamp(Math.pow(lum, 0.76) * 1.18, 0, 1);
        gray = clamp(gray * 0.92 + 0.08, 0, 1);

        cd[i] = Math.round(r * 255);
        cd[i + 1] = Math.round(g * 255);
        cd[i + 2] = Math.round(b * 255);
        cd[i + 3] = 255;

        const gv = Math.round(gray * 255);
        bd[i] = gv;
        bd[i + 1] = gv;
        bd[i + 2] = Math.round(Math.min(255, gv * 1.03)); // cool crisp silver-white
        bd[i + 3] = 255;
      } else {
        // Transparent background -> match canvas black (#05060c) so hidden until mouse hovers
        cd[i] = 5; cd[i + 1] = 6; cd[i + 2] = 12; cd[i + 3] = 255;
        bd[i] = 5; bd[i + 1] = 6; bd[i + 2] = 12; bd[i + 3] = 255;
      }
    }

    const tonedColorSamp = document.createElement("canvas");
    tonedColorSamp.width = sampW;
    tonedColorSamp.height = sampH;
    tonedColorSamp.getContext("2d").putImageData(colorImgData, 0, 0);
    colorPhotoCanvas = tonedColorSamp;

    const tonedBwSamp = document.createElement("canvas");
    tonedBwSamp.width = sampW;
    tonedBwSamp.height = sampH;
    tonedBwSamp.getContext("2d").putImageData(bwImgData, 0, 0);

    function sampleInfo(wx, wy) {
      const sx = clamp(Math.floor((wx / worldW) * sampW), 0, sampW - 1);
      const sy = clamp(Math.floor((wy / worldH) * sampH), 0, sampH - 1);
      const idx = (sy * sampW + sx) * 4;
      const rawLum = (0.299 * px[idx] + 0.587 * px[idx + 1] + 0.114 * px[idx + 2]) / 255;
      const a = (px[idx + 3] / 255) > 0.05 && rawLum > 0.04 ? 1 : 0;
      const r = cd[idx] / 255;
      const g = cd[idx + 1] / 255;
      const b = cd[idx + 2] / 255;
      const lum = bd[idx] / 255;
      return { r, g, b, lum, a };
    }

    // 2) Render dense white text mask + pastel cloud canvas
    const textMaskCanvas = document.createElement("canvas");
    textMaskCanvas.width = worldW;
    textMaskCanvas.height = worldH;
    const mctx = textMaskCanvas.getContext("2d");
    mctx.textBaseline = "middle";

    cloudCanvas = document.createElement("canvas");
    cloudCanvas.width = worldW;
    cloudCanvas.height = worldH;
    const cctx = cloudCanvas.getContext("2d", { alpha: false });
    cctx.fillStyle = "#05060c";
    cctx.fillRect(0, 0, worldW, worldH);
    cctx.textBaseline = "middle";

    const rand = mulberry32(7);
    const nRows = Math.floor(worldH / rowH);
    words = [];
    rowBuckets = Array.from({ length: nRows }, () => []);

    for (let row = 0; row < nRows; row++) {
      const cy = row * rowH + rowH * 0.5;
      let x = -rand() * 18;
      while (x < worldW) {
        const li = Math.floor(rand() * LANGS.length);
        const [, phrase, script] = LANGS[li];
        const sz = Math.round(rowH * (0.86 + rand() * 0.22));
        const cxGuess = clamp(x + sz * 1.5, 0, worldW - 1);
        const samp = sampleInfo(cxGuess, cy);

        const wt = samp.lum > 0.52 ? 2 : samp.lum > 0.22 ? 1 : 0;
        const font = fontForScript(script, sz, wt);
        mctx.font = font;
        const w = Math.max(6, mctx.measureText(phrase).width);
        const cx = x + w * 0.5;

        if (cx > -30 && cx < worldW + 30) {
          const cSamp = sampleInfo(cx, cy);

          // White text onto mask (alpha 1.0)
          mctx.fillStyle = "#ffffff";
          mctx.fillText(phrase, x, cy);

          // Pastel cloud colour
          const hue = PASTELS[li % PASTELS.length];
          const [pr0, pg0, pb0] = hsv2rgb(hue, 0.5, 0.95);
          const cloudGain = cSamp.a > 0.05 ? 0.18 + 0.82 * cSamp.lum : 0.0;
          cctx.font = font;
          cctx.fillStyle = `rgb(${Math.round(pr0 * cloudGain * 255)},${Math.round(pg0 * cloudGain * 255)},${Math.round(pb0 * cloudGain * 255)})`;
          cctx.fillText(phrase, x, cy);

          const idx = words.length;
          words.push({
            cx,
            cy,
            w,
            li,
            sz,
            wt,
            r: cSamp.r,
            g: cSamp.g,
            b: cSamp.b,
            lum: cSamp.lum,
            a: cSamp.a,
          });
          rowBuckets[row].push(idx);
        }
        // Clean breathing space between words so text stays crisp, not blurry
        x += w + rowH * (0.30 + rand() * 0.24);
      }
    }

    // 3) Composite pixel-by-pixel B&W and Colour portraits using textMaskCanvas
    bwCanvas = document.createElement("canvas");
    bwCanvas.width = worldW;
    bwCanvas.height = worldH;
    const bctx = bwCanvas.getContext("2d", { alpha: false });
    bctx.fillStyle = "#05060c";
    bctx.fillRect(0, 0, worldW, worldH);

    // Subtle underlying photo whisper (12% opacity) on subject so face contours are razor-sharp
    bctx.save();
    bctx.globalAlpha = 0.12;
    bctx.drawImage(tonedBwSamp, 0, 0, worldW, worldH);
    bctx.restore();

    const bwMasked = document.createElement("canvas");
    bwMasked.width = worldW;
    bwMasked.height = worldH;
    const bmctx = bwMasked.getContext("2d");
    bmctx.drawImage(textMaskCanvas, 0, 0);
    bmctx.globalCompositeOperation = "source-in";
    bmctx.drawImage(tonedBwSamp, 0, 0, worldW, worldH);
    bctx.drawImage(bwMasked, 0, 0);

    colorCanvas = document.createElement("canvas");
    colorCanvas.width = worldW;
    colorCanvas.height = worldH;
    const colctx = colorCanvas.getContext("2d", { alpha: false });
    colctx.fillStyle = "#05060c";
    colctx.fillRect(0, 0, worldW, worldH);

    colctx.save();
    colctx.globalAlpha = 0.14;
    colctx.drawImage(tonedColorSamp, 0, 0, worldW, worldH);
    colctx.restore();

    const colMasked = document.createElement("canvas");
    colMasked.width = worldW;
    colMasked.height = worldH;
    const cmctx = colMasked.getContext("2d");
    cmctx.drawImage(textMaskCanvas, 0, 0);
    cmctx.globalCompositeOperation = "source-in";
    cmctx.drawImage(tonedColorSamp, 0, 0, worldW, worldH);
    colctx.drawImage(colMasked, 0, 0);

    const rounded = Math.max(100, Math.round(words.length / 100) * 100);
    povCountEl.textContent = `POV: I wrote “I LOVE YOU BABBU MA” ${rounded.toLocaleString()}+ times…`;
  }

  // Tour waypoints
  const CAM_WP = [
    [0.0, [0.5, 0.5], 0.1667],
    [1.0, [0.5, 0.5], 0.1667],
    [3.8, [0.5, 0.5], 1.0],
    [6.0, [0.5, 0.5], 1.0],
    [8.4, [FEATURES.eye.x, FEATURES.eye.y], 0.32],
    [9.6, [FEATURES.eye.x, FEATURES.eye.y], 0.31],
    [10.8, [FEATURES.lips.x, FEATURES.lips.y], 0.31],
    [11.8, [FEATURES.lips.x, FEATURES.lips.y], 0.30],
    [12.8, [FEATURES.earring.x, FEATURES.earring.y], 0.31],
    [13.6, [FEATURES.earring.x, FEATURES.earring.y], 0.30],
    [14.6, [FEATURES.hair.x, FEATURES.hair.y], 0.32],
    [16.0, [FEATURES.hair.x, FEATURES.hair.y], 0.31],
    [19.2, [0.5, 0.5], 1.0],
    [22.0, [0.5, 0.5], 0.1667],
  ];

  const CUR_WP = [
    [5.8, [0.58, 0.55]],
    [8.4, [FEATURES.eye.x + 0.004, FEATURES.eye.y + 0.006]],
    [9.6, [FEATURES.eye.x - 0.005, FEATURES.eye.y + 0.004]],
    [10.8, [FEATURES.lips.x + 0.004, FEATURES.lips.y + 0.005]],
    [11.8, [FEATURES.lips.x - 0.005, FEATURES.lips.y + 0.003]],
    [12.8, [FEATURES.earring.x + 0.004, FEATURES.earring.y + 0.004]],
    [13.6, [FEATURES.earring.x - 0.004, FEATURES.earring.y + 0.005]],
    [14.6, [FEATURES.hair.x + 0.004, FEATURES.hair.y + 0.004]],
    [16.0, [FEATURES.hair.x - 0.006, FEATURES.hair.y + 0.006]],
    [17.4, [0.52, 0.65]],
  ];

  const CAPTIONS = [
    [2.5, 4.7, ["every word, a different language…"]],
    [4.9, 6.5, ["…till the letter became you."]],
    [16.3, 18.2, ["every glow is “I love you”", "in another language."]],
    [18.4, 20.2, ["send this to the one", "you’d write it for ♥"]],
  ];

  function interpVec(wp, t) {
    if (t <= wp[0][0]) return wp[0][1];
    if (t >= wp[wp.length - 1][0]) return wp[wp.length - 1][1];
    for (let i = 0; i < wp.length - 1; i++) {
      if (t <= wp[i + 1][0]) {
        const [ta, a] = wp[i];
        const [tb, b] = wp[i + 1];
        const e = smoothstep((t - ta) / (tb - ta));
        return [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e];
      }
    }
    return wp[0][1];
  }

  function evalTourCam(t, baseScale) {
    let cx, cy, z;
    if (t <= CAM_WP[0][0]) {
      [cx, cy] = CAM_WP[0][1];
      z = CAM_WP[0][2];
    } else if (t >= CAM_WP[CAM_WP.length - 1][0]) {
      [cx, cy] = CAM_WP[CAM_WP.length - 1][1];
      z = CAM_WP[CAM_WP.length - 1][2];
    } else {
      let i = 0;
      while (i < CAM_WP.length - 2 && t > CAM_WP[i + 1][0]) i++;
      const [ta, ca, za] = CAM_WP[i];
      const [tb, cb, zb] = CAM_WP[i + 1];
      const e = smoothstep((t - ta) / (tb - ta));
      const s0 = za * baseScale;
      const s1 = zb * baseScale;
      const s = Math.exp(Math.log(s0) + (Math.log(s1) - Math.log(s0)) * e);
      z = s / baseScale;
      if (s1 <= s0) {
        cx = cb[0] - ((cb[0] - ca[0]) / s0) * (1 - e) * s;
        cy = cb[1] - ((cb[1] - ca[1]) / s0) * (1 - e) * s;
      } else {
        cx = ca[0] - ((ca[0] - cb[0]) / s1) * e * s;
        cy = ca[1] - ((ca[1] - cb[1]) / s1) * e * s;
      }
    }
    return { cx, cy, viewFrac: z };
  }

  function updateNavHighlight(label) {
    for (const chip of navChips) {
      chip.classList.toggle("active", chip.dataset.stop === label);
    }
  }

  function drawHeroText(viewW, viewH, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const cx = viewW * 0.5;
    const cy = viewH * 0.5;

    ctx.shadowColor = "rgba(255, 130, 195, 0.75)";
    ctx.shadowBlur = Math.max(12, viewW * 0.04);

    ctx.fillStyle = "rgba(255, 220, 240, 0.92)";
    ctx.font = `600 ${Math.round(viewW * 0.055)}px "Inter", system-ui, sans-serif`;
    ctx.fillText("હું તને પ્રેમ કરું છું", cx, cy - viewW * 0.095);

    ctx.fillStyle = "#ffffff";
    ctx.font = `600 ${Math.round(viewW * 0.085)}px "Crimson Text", Georgia, serif`;
    ctx.fillText("I LOVE YOU BABBU MA", cx, cy);

    ctx.fillStyle = "rgba(255, 200, 160, 0.9)";
    ctx.font = `600 ${Math.round(viewW * 0.042)}px "Inter", system-ui, sans-serif`;
    ctx.fillText("நான் உன்னை காதலிக்கிறேன்", cx, cy + viewW * 0.09);

    ctx.restore();
  }

  function drawColorRevealAndLens(cwx, cwy, viewX0, viewY0, viewW, viewH, scale, lensStrength, hue) {
    if (lensStrength <= 0.02 || words.length === 0) return;

    const R = Math.min(canvas.width, canvas.height) * 0.11;
    const Rw = R / scale;
    const sx = (cwx - viewX0) * scale;
    const sy = (cwy - viewY0) * scale;

    // 1) Reveal the actual full-colour photo + coloured words softly inside the lens circle
    if (colorRevealCanvas && colorPhotoCanvas) {
      const rctx = colorRevealCanvas.getContext("2d");
      rctx.clearRect(0, 0, colorRevealCanvas.width, colorRevealCanvas.height);
      rctx.save();
      rctx.imageSmoothingEnabled = true;
      rctx.imageSmoothingQuality = "high";

      // Map world view box (viewX0, viewY0, viewW, viewH) to colorPhotoCanvas coordinates
      const sxRatio = colorPhotoCanvas.width / worldW;
      const syRatio = colorPhotoCanvas.height / worldH;
      rctx.drawImage(
        colorPhotoCanvas,
        viewX0 * sxRatio,
        viewY0 * syRatio,
        viewW * sxRatio,
        viewH * syRatio,
        0,
        0,
        colorRevealCanvas.width,
        colorRevealCanvas.height
      );

      // Blend coloured word mosaic subtly on top of the colour photo
      rctx.globalAlpha = 0.45;
      rctx.drawImage(colorCanvas, viewX0, viewY0, viewW, viewH, 0, 0, colorRevealCanvas.width, colorRevealCanvas.height);

      // Soft radial mask around the mouse/finger
      rctx.globalAlpha = 1.0;
      rctx.globalCompositeOperation = "destination-in";
      const maskGrad = rctx.createRadialGradient(sx, sy, R * 0.2, sx, sy, R * 1.25);
      maskGrad.addColorStop(0, `rgba(255,255,255,${lensStrength})`);
      maskGrad.addColorStop(0.65, `rgba(255,255,255,${0.88 * lensStrength})`);
      maskGrad.addColorStop(1, "rgba(255,255,255,0)");
      rctx.fillStyle = maskGrad;
      rctx.fillRect(0, 0, colorRevealCanvas.width, colorRevealCanvas.height);
      rctx.restore();

      ctx.drawImage(colorRevealCanvas, 0, 0);
    }

    // 3) Collect nearby words & magnify them in their true photo colours
    const minRow = clamp(Math.floor((cwy - Rw - rowH) / rowH), 0, rowBuckets.length - 1);
    const maxRow = clamp(Math.floor((cwy + Rw + rowH) / rowH), 0, rowBuckets.length - 1);
    const nearby = [];
    let closestIdx = -1;
    let closestDist = Infinity;

    for (let r = minRow; r <= maxRow; r++) {
      const bucket = rowBuckets[r];
      for (let b = 0; b < bucket.length; b++) {
        const idx = bucket[b];
        const w = words[idx];
        const dx = w.cx - cwx;
        const dy = w.cy - cwy;
        if (Math.abs(dx) > Rw + 50 || Math.abs(dy) > Rw + 25) continue;
        const d = Math.hypot(dx, dy);
        if (d < Rw) {
          nearby.push({ idx, d, dx, dy });
          if (d < closestDist) {
            closestDist = d;
            closestIdx = idx;
          }
        }
      }
    }

    nearby.sort((a, b) => b.d - a.d);

    const [hr, hg, hb] = hsv2rgb(hue, 0.72, 1.0);
    const Fmax = 1 + 0.85 * lensStrength;

    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    for (let i = 0; i < nearby.length; i++) {
      const { idx, d, dx, dy } = nearby[i];
      const w = words[idx];

      const prof = smoothstep(1 - d / Rw);
      const g = 1 + (Fmax - 1) * prof;
      const ncx = cwx + dx * g;
      const ncy = cwy + dy * g;
      const px = (ncx - viewX0) * scale;
      const py = (ncy - viewY0) * scale;

      let cr, cg, cb, alphaMul;
      if (w.a < 0.05) {
        // Hidden background words: reveal softly in lens hue when mouse/touch visits
        const bgBoost = 0.72 * prof * lensStrength;
        cr = Math.round(hr * bgBoost * 255);
        cg = Math.round(hg * bgBoost * 255);
        cb = Math.round(hb * bgBoost * 255);
        alphaMul = 0.85;
      } else {
        // Portrait words: true vibrant photo colour + subtle warm glow
        const tint = prof * lensStrength * 0.22;
        let fr = w.r * (1.2 - tint) + hr * tint;
        let fg = w.g * (1.2 - tint) + hg * tint;
        let fb = w.b * (1.2 - tint) + hb * tint;
        const mx = Math.max(fr, fg, fb, 1.0);
        cr = Math.round((fr / mx) * 255);
        cg = Math.round((fg / mx) * 255);
        cb = Math.round((fb / mx) * 255);
        alphaMul = 0.96;
      }

      const drawSize = w.sz * g * scale;
      const [, phrase, script] = LANGS[w.li];
      ctx.font = fontForScript(script, drawSize, w.wt);
      ctx.globalAlpha = smoothstep(Math.min(1, prof * 2.8)) * alphaMul;
      ctx.fillStyle = `rgb(${cr},${cg},${cb})`;
      ctx.fillText(phrase, px, py);
    }
    ctx.restore();

    // 4) Glowing cursor ring
    ctx.save();
    const ringR = 7 * (canvas.width / 540);
    ctx.strokeStyle = `rgba(${Math.round(hr * 255)}, ${Math.round(hg * 255)}, ${Math.round(hb * 255)}, ${0.85 * lensStrength})`;
    ctx.lineWidth = Math.max(1.5, canvas.width / 320);
    ctx.beginPath();
    ctx.arc(sx, sy, ringR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = `rgba(255, 255, 255, ${0.9 * lensStrength})`;
    ctx.beginPath();
    ctx.arc(sx, sy, ringR * 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 5) Language tooltip pill (only when hovering over the portrait)
    if (closestIdx >= 0 && lensStrength > 0.25) {
      const langName = LANGS[words[closestIdx].li][0];
      const phrase = LANGS[words[closestIdx].li][1];
      const label = `${langName} · ${phrase}`;
      const padX = 12 * (canvas.width / 540);
      const fontSize = Math.max(11, Math.round(12 * (canvas.width / 540)));
      ctx.save();
      ctx.font = `600 ${fontSize}px "Inter", system-ui, sans-serif`;
      const tw = ctx.measureText(label).width;
      const boxW = tw + padX * 2;
      const boxH = fontSize * 1.9;
      let tx = sx + 18 * (canvas.width / 540);
      let ty = sy - boxH - 12 * (canvas.width / 540);
      if (tx + boxW > canvas.width - 12) tx = sx - boxW - 18 * (canvas.width / 540);
      if (ty < 52) ty = sy + 20 * (canvas.width / 540);

      ctx.globalAlpha = lensStrength;
      ctx.fillStyle = "rgba(12, 15, 26, 0.86)";
      ctx.strokeStyle = `rgba(${Math.round(hr * 255)}, ${Math.round(hg * 255)}, ${Math.round(hb * 255)}, 0.65)`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(tx, ty, boxW, boxH, 999);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#f5f5fb";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(label, tx + padX, ty + boxH * 0.5);
      ctx.restore();
    }
  }

  function drawCaptions(t) {
    if (!state.autoTour) return;
    for (const [t0, t1, lines] of CAPTIONS) {
      if (t >= t0 && t <= t1) {
        const fade = Math.min(smoothstep((t - t0) / 0.45), smoothstep((t1 - t) / 0.45));
        if (fade <= 0.01) continue;
        ctx.save();
        ctx.globalAlpha = fade;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const fSize = Math.round(canvas.width * 0.048);
        ctx.font = `italic 500 ${fSize}px "Cormorant Garamond", Georgia, serif`;
        ctx.shadowColor = "rgba(0, 0, 0, 0.9)";
        ctx.shadowBlur = 14;
        ctx.fillStyle = "#fff5fa";
        const baseY = canvas.height * 0.82;
        lines.forEach((line, idx) => {
          ctx.fillText(line, canvas.width * 0.5, baseY + idx * fSize * 1.25);
        });
        ctx.restore();
      }
    }
  }

  function render(ts) {
    requestAnimationFrame(render);
    if (!cloudCanvas || !bwCanvas || !colorCanvas) return;

    const dt = state.lastTs ? Math.min(0.05, (ts - state.lastTs) / 1000) : 0.016;
    state.lastTs = ts;

    const baseScale = Math.max(worldW, worldH * (canvas.width / canvas.height));

    let cxFrac, cyFrac, viewFrac, bwMix, heroAlpha, lensStrength, cwx, cwy, hue;

    if (state.autoTour) {
      state.tourTime = (state.tourTime + dt) % DURATION;
      const t = state.tourTime;
      const cam = evalTourCam(t, baseScale);
      cxFrac = cam.cx;
      cyFrac = cam.cy;
      viewFrac = cam.viewFrac;

      // Pastel cloud -> crisp B&W portrait
      if (t < 1.2) bwMix = 0;
      else if (t < 4.5) bwMix = smoothstep((t - 1.2) / 3.3);
      else if (t < 19.2) bwMix = 1;
      else bwMix = 1 - smoothstep((t - 19.2) / 2.6);

      if (t < 2.2) heroAlpha = 1 - smoothstep((t - 0.8) / 1.4);
      else if (t > 19.5) heroAlpha = smoothstep((t - 19.5) / 2.0);
      else heroAlpha = 0;

      if (t >= 6.0 && t <= 16.6) {
        const [ux, uy] = interpVec(CUR_WP, t);
        cwx = ux * worldW;
        cwy = uy * worldH;
        const fadeIn = smoothstep((t - 6.0) / 0.8);
        const fadeOut = 1 - smoothstep((t - 15.6) / 1.0);
        lensStrength = Math.min(fadeIn, fadeOut);
        hue = 332 + ((t - 6.0) / 10.0) * 78;
      } else {
        lensStrength = 0;
        cwx = worldW * 0.5;
        cwy = worldH * 0.5;
        hue = 336;
      }

      if (t < 3.2) { statusText.textContent = "gathering"; updateNavHighlight("home"); }
      else if (t < 6.2) { statusText.textContent = "portrait (b&w)"; updateNavHighlight("portrait"); }
      else if (t < 9.9) { statusText.textContent = "eye"; updateNavHighlight("eye"); }
      else if (t < 12.0) { statusText.textContent = "lips"; updateNavHighlight("lips"); }
      else if (t < 14.0) { statusText.textContent = "earring"; updateNavHighlight("earring"); }
      else if (t < 16.5) { statusText.textContent = "hair"; updateNavHighlight("hair"); }
      else if (t < 19.6) { statusText.textContent = "portrait (b&w)"; updateNavHighlight("portrait"); }
      else { statusText.textContent = "looping"; updateNavHighlight("home"); }
    } else {
      const k = 1 - Math.exp(-8 * dt);
      state.camX += (state.targetCamX - state.camX) * k;
      state.camY += (state.targetCamY - state.camY) * k;
      state.zoom += (state.targetZoom - state.zoom) * k;

      cxFrac = state.camX;
      cyFrac = state.camY;
      viewFrac = 1.0 / state.zoom;
      bwMix = 1.0;
      heroAlpha = 0.0;

      const targetLens = state.pointerActive ? 1.0 : 0.0;
      state.lensStrength += (targetLens - state.lensStrength) * (1 - Math.exp(-12 * dt));
      lensStrength = state.lensStrength;
      state.lensHue = (state.lensHue + dt * 18) % 360;
      hue = state.lensHue;
      cwx = state.pointerWorldX;
      cwy = state.pointerWorldY;
      statusText.textContent = state.pointerActive ? "colour lens" : "b&w portrait";
    }

    const viewW = viewFrac * baseScale;
    const scale = canvas.width / viewW;
    const viewH = canvas.height / scale;
    const viewX0 = cxFrac * worldW - viewW * 0.5;
    const viewY0 = cyFrac * worldH - viewH * 0.5;

    ctx.fillStyle = "#05060c";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    // Draw pastel cloud -> crisp B&W portrait
    if (bwMix < 0.99) {
      ctx.save();
      ctx.globalAlpha = 1 - bwMix * 0.7;
      ctx.drawImage(cloudCanvas, viewX0, viewY0, viewW, viewH, 0, 0, canvas.width, canvas.height);
      ctx.restore();
    }
    if (bwMix > 0.01) {
      ctx.save();
      ctx.globalAlpha = bwMix;
      ctx.drawImage(bwCanvas, viewX0, viewY0, viewW, viewH, 0, 0, canvas.width, canvas.height);
      ctx.restore();
    }

    if (state.autoTour && state.pointerActive) {
      cwx = state.pointerWorldX;
      cwy = state.pointerWorldY;
      lensStrength = 1.0;
      hue = (332 + ts * 0.02) % 360;
    }

    // Reveal true colours + magnifying word-lens at pointer/cursor
    drawColorRevealAndLens(cwx, cwy, viewX0, viewY0, viewW, viewH, scale, lensStrength, hue);
    drawHeroText(canvas.width, canvas.height, heroAlpha);
    drawCaptions(state.tourTime);

    if (state.pointerActive) {
      state.pointerWorldX = viewX0 + state.pointerScreenX / scale;
      state.pointerWorldY = viewY0 + state.pointerScreenY / scale;
    }
  }

  function updatePointerFromEvent(e) {
    const rect = canvas.getBoundingClientRect();
    const dpr = canvas.width / Math.max(1, rect.width);
    state.pointerScreenX = (e.clientX - rect.left) * dpr;
    state.pointerScreenY = (e.clientY - rect.top) * dpr;
    state.pointerActive = true;
  }

  function stopAutoTourForExplore() {
    if (state.autoTour) {
      state.autoTour = false;
      tourBtn.textContent = "Auto Tour: Off";
      tourBtn.classList.add("is-off");
      const baseScale = Math.max(worldW, worldH * (canvas.width / canvas.height));
      const cam = evalTourCam(state.tourTime, baseScale);
      state.camX = state.targetCamX = cam.cx;
      state.camY = state.targetCamY = cam.cy;
      state.zoom = state.targetZoom = clamp(1.0 / cam.viewFrac, 1.0, 4.5);
    }
  }

  canvas.addEventListener("pointerdown", (e) => {
    canvas.setPointerCapture(e.pointerId);
    updatePointerFromEvent(e);
    stopAutoTourForExplore();

    const now = performance.now();
    if (now - state.lastTapTime < 280) {
      const rect = canvas.getBoundingClientRect();
      const fx = (e.clientX - rect.left) / rect.width;
      const fy = (e.clientY - rect.top) / rect.height;
      if (state.targetZoom > 1.8) {
        state.targetZoom = 1.0;
        state.targetCamX = 0.5;
        state.targetCamY = 0.5;
      } else {
        state.targetZoom = 2.8;
        state.targetCamX = clamp(state.camX + (fx - 0.5) * (1 / state.zoom), 0.15, 0.85);
        state.targetCamY = clamp(state.camY + (fy - 0.5) * (1 / state.zoom), 0.15, 0.85);
      }
      state.lastTapTime = 0;
    } else {
      state.lastTapTime = now;
    }
  });

  canvas.addEventListener("pointermove", (e) => {
    updatePointerFromEvent(e);
  });

  canvas.addEventListener("pointerleave", () => {
    state.pointerActive = false;
  });

  canvas.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      stopAutoTourForExplore();
      const factor = e.deltaY < 0 ? 1.16 : 0.86;
      state.targetZoom = clamp(state.targetZoom * factor, 1.0, 5.0);
      if (state.targetZoom <= 1.05) {
        state.targetCamX = 0.5;
        state.targetCamY = 0.5;
      }
    },
    { passive: false }
  );

  tourBtn.addEventListener("click", () => {
    state.autoTour = !state.autoTour;
    tourBtn.textContent = state.autoTour ? "Auto Tour: On" : "Auto Tour: Off";
    tourBtn.classList.toggle("is-off", !state.autoTour);
  });

  replayBtn.addEventListener("click", () => {
    state.autoTour = true;
    state.tourTime = 0;
    tourBtn.textContent = "Auto Tour: On";
    tourBtn.classList.remove("is-off");
  });

  resetZoomBtn.addEventListener("click", () => {
    stopAutoTourForExplore();
    state.targetCamX = 0.5;
    state.targetCamY = 0.5;
    state.targetZoom = 1.0;
    updateNavHighlight("portrait");
  });

  for (const chip of navChips) {
    chip.addEventListener("click", () => {
      const stop = chip.dataset.stop;
      updateNavHighlight(stop);
      if (stop === "home") {
        state.autoTour = true;
        state.tourTime = 0;
        tourBtn.textContent = "Auto Tour: On";
        tourBtn.classList.remove("is-off");
        return;
      }
      stopAutoTourForExplore();
      if (stop === "portrait") {
        state.targetCamX = 0.5;
        state.targetCamY = 0.5;
        state.targetZoom = 1.0;
      } else if (FEATURES[stop]) {
        state.targetCamX = FEATURES[stop].x;
        state.targetCamY = FEATURES[stop].y;
        state.targetZoom = 3.1;
      }
    });
  }

  const img = new Image();
  img.onload = async () => {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
    resizeCanvas();
    buildMosaic(img);
    loader.classList.add("hidden");
    requestAnimationFrame(render);
  };
  img.onerror = () => {
    loader.querySelector(".loader-text").textContent = "Could not load photo.png";
  };
  img.src = "photo.png";
})();
