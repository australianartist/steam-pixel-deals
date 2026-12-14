/* ==========================================================================
   KEY//DELTA — STRICT ARCHITECTURAL 1-BIT PIXEL GLYPHS & DOT-MATRIX ENGINE
   ========================================================================== */

window.PixelSprites = (function () {
  function renderMatrix(matrix, palette, size = 20) {
    const h = matrix.length;
    const w = matrix[0].length;
    let rects = '';
    for (let y = 0; y < h; y++) {
      const row = matrix[y];
      for (let x = 0; x < w; x++) {
        const ch = row[x];
        if (ch !== '.' && ch !== ' ' && palette[ch]) {
          rects += `<rect x="${x}" y="${y}" width="1" height="1" fill="${palette[ch]}"/>`;
        }
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${size}" height="${size}" shape-rendering="crispEdges" style="image-rendering:pixelated;display:block;">${rects}</svg>`;
  }

  const PAL = {
    W: '#f4f4f6', // Crisp White
    L: '#d4ff00', // Signal Acid Lime
    M: '#8e8e9e', // Zinc Grey
    D: '#383846', // Dark Grid Grey
    C: '#00e5ff', // Technical Cyan
  };

  // 12x12 Architectural Delta / Prism Mark
  const DELTA_MARK = [
    '.....LL.....',
    '....LLLL....',
    '...LL..LL...',
    '..LL....LL..',
    '..LL.WW.LL..',
    '.LL..WW..LL.',
    '.LL.WWWW.LL.',
    'LL..WWWW..LL',
    'LL........LL',
    'LLLLLLLLLLLL',
    'WWWWWWWWWWWW',
    '............',
  ];

  // 12x12 Minimal 1-Bit Key Glyph
  const KEY_GLYPH = [
    '..LLLLLL....',
    '.LL....LL...',
    '.LL.LL.LL...',
    '.LL....LL...',
    '..LLLLLL....',
    '....LL......',
    '....LL.WWW..',
    '....LL......',
    '....LL.WW...',
    '....LL.WWW..',
    '....LL......',
    '............',
  ];

  // 12x12 Strict Geometric Steam Node Glyph
  const STEAM_GLYPH = [
    '....WWWWWW..',
    '...WW....WW.',
    '...WW.WW.WW.',
    '...WW....WW.',
    '..WWWWWWWW..',
    '.WW..WW.....',
    'WW..WW......',
    'WWWWWW......',
    '.WWWW.......',
    '............',
    '............',
    '............',
  ];

  // 12x12 Spread / Delta Bar Chart Glyph
  const SPREAD_GLYPH = [
    '.........LL.',
    '.........LL.',
    '.....WW..LL.',
    '.....WW..LL.',
    '.....WW..LL.',
    '.MM..WW..LL.',
    '.MM..WW..LL.',
    '.MM..WW..LL.',
    '.MM..WW..LL.',
    'WWWWWWWWWWWW',
    '............',
    '............',
  ];

  // 12x12 Combined Index Grid Glyph
  const GRID_GLYPH = [
    'LLLL..WWWW..',
    'L..L..W..W..',
    'L..L..W..W..',
    'LLLL..WWWW..',
    '............',
    'WWWW..LLLL..',
    'W..W..L..L..',
    'W..W..L..L..',
    'WWWW..LLLL..',
    '............',
    '............',
    '............',
  ];

  // 12x12 Watchlist Bookmark / Tag Glyph
  const BOOKMARK_GLYPH = [
    '..WWWWWWWW..',
    '..W......W..',
    '..W.LLLL.W..',
    '..W......W..',
    '..W.WWWW.W..',
    '..W......W..',
    '..W......W..',
    '..W..WW..W..',
    '..W.W..W.W..',
    '..WW....WW..',
    '............',
    '............',
  ];

  // 12x12 Crosshair Search Reticle
  const SEARCH_GLYPH = [
    '...WWWWWW...',
    '..W......W..',
    '.W...LL...W.',
    '.W..LLLL..W.',
    '.W...LL...W.',
    '..W......W..',
    '...WWWWWW...',
    '........WW..',
    '.........WW.',
    '..........WW',
    '............',
    '............',
  ];

  function createFallbackCover(title = 'INDEXED TITLE') {
    const clean = (title || 'INDEXED TITLE').replace(/[<>&"']/g, '').slice(0, 22).toUpperCase();
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="460" height="215" viewBox="0 0 460 215">
      <rect width="460" height="215" fill="#0b0b0e"/>
      <rect x="12" y="12" width="436" height="191" fill="none" stroke="#2c2c38" stroke-width="2"/>
      <line x1="12" y1="44" x2="448" y2="44" stroke="#2c2c38" stroke-width="1"/>
      <rect x="24" y="24" width="8" height="8" fill="#d4ff00"/>
      <text x="42" y="32" fill="#8e8e9e" font-family="monospace" font-size="11">KEY//DELTA ARCHIVE</text>
      <text x="230" y="118" text-anchor="middle" fill="#f4f4f6" font-family="monospace" font-weight="bold" font-size="16">${clean}</text>
      <text x="230" y="144" text-anchor="middle" fill="#d4ff00" font-family="monospace" font-size="11">[STEAM / KEY ENTRY]</text>
    </svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }

  return {
    deltaMark: (size = 22) => renderMatrix(DELTA_MARK, PAL, size),
    goldenKey: (size = 18) => renderMatrix(KEY_GLYPH, PAL, size),
    steamIcon: (size = 18) => renderMatrix(STEAM_GLYPH, PAL, size),
    crossedSwords: (size = 18) => renderMatrix(SPREAD_GLYPH, PAL, size),
    gridIcon: (size = 18) => renderMatrix(GRID_GLYPH, PAL, size),
    lootBag: (size = 16) => renderMatrix(BOOKMARK_GLYPH, PAL, size),
    searchLens: (size = 16) => renderMatrix(SEARCH_GLYPH, PAL, size),
    fallbackCartridge: createFallbackCover,
  };
})();

/* ==========================================================================
   MINIMAL TACTILE UI AUDIO SYNTHESIZER (PRECISION HARDWARE CLICKS)
   ========================================================================== */
window.PixelAudio = (function () {
  let ctx = null;
  let enabled = true;

  function getCtx() {
    if (!enabled) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function clickPulse(freq, durationMs, type = 'triangle', volume = 0.025, delayMs = 0) {
    const audio = getCtx();
    if (!audio) return;
    const start = audio.currentTime + delayMs / 1000;
    const dur = durationMs / 1000;

    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0008, start + dur);

    osc.connect(gain);
    gain.connect(audio.destination);

    osc.start(start);
    osc.stop(start + dur);
  }

  return {
    isEnabled: () => enabled,
    setEnabled: (val) => {
      enabled = Boolean(val);
    },
    blip: () => {
      clickPulse(1100, 18, 'triangle', 0.022, 0);
    },
    coin: () => {
      clickPulse(1320, 22, 'sine', 0.025, 0);
      clickPulse(1760, 35, 'sine', 0.025, 24);
    },
    fanfare: () => {
      clickPulse(880, 22, 'triangle', 0.025, 0);
      clickPulse(1320, 28, 'triangle', 0.025, 28);
    },
    crit: () => {
      clickPulse(960, 20, 'triangle', 0.025, 0);
      clickPulse(1440, 32, 'sine', 0.025, 22);
    },
  };
})();

/* ==========================================================================
   ARCHITECTURAL DOT-MATRIX WAVE CANVAS & PIXEL TELEMETRY FX
   ========================================================================== */
window.PixelFX = (function () {
  function initBackgroundCanvas() {
    const canvas = document.getElementById('bg-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let cols = 60;
    let rows = 36;
    const cell = 24;
    let t = 0;

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      cols = Math.ceil(canvas.width / cell);
      rows = Math.ceil(canvas.height / cell);
      ctx.imageSmoothingEnabled = false;
    }

    resize();
    window.addEventListener('resize', resize);

    function tick() {
      t += 0.018;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const wave =
            Math.sin(x * 0.18 + t) * Math.cos(y * 0.22 - t * 0.7) +
            Math.sin((x + y) * 0.12 - t * 0.5);

          if (wave > 1.25) {
            ctx.fillStyle = 'rgba(212, 255, 0, 0.16)';
            ctx.fillRect(x * cell, y * cell, 2, 2);
          } else if (wave > 0.65) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
            ctx.fillRect(x * cell, y * cell, 2, 2);
          }
        }
      }

      requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  /**
   * Spawns a clean pixel-matrix telemetry tag & geometric 4px square particles
   */
  function spawnBurst(clientX, clientY, label = 'INDEXED', color = '#d4ff00') {
    const layer = document.getElementById('fx-layer');
    if (!layer) return;

    const tag = document.createElement('div');
    tag.className = 'floating-crit';
    tag.style.left = `${Math.max(16, Math.min(window.innerWidth - 140, clientX - 24))}px`;
    tag.style.top = `${Math.max(16, clientY - 14)}px`;
    tag.style.background = color;
    tag.textContent = label;
    layer.appendChild(tag);
    setTimeout(() => tag.remove(), 700);

    const palette = ['#d4ff00', '#f4f4f6', '#8e8e9e'];
    for (let i = 0; i < 6; i++) {
      const p = document.createElement('div');
      p.className = 'pixel-particle';
      p.style.background = palette[i % palette.length];
      p.style.left = `${clientX}px`;
      p.style.top = `${clientY}px`;
      layer.appendChild(p);

      const angle = (Math.PI * 2 * i) / 6;
      const dist = 18 + Math.random() * 22;
      const dx = Math.round(Math.cos(angle) * dist);
      const dy = Math.round(Math.sin(angle) * dist);

      p.animate(
        [
          { transform: 'translate(0, 0)', opacity: 1 },
          { transform: `translate(${dx}px, ${dy}px)`, opacity: 0 },
        ],
        { duration: 380, easing: 'steps(4, end)' }
      ).onfinish = () => p.remove();
    }
  }

  /**
   * Dot-Matrix Text Scramble / Decode Effect for strict terminal readouts
   */
  function scrambleText(element, finalText, durationMs = 360) {
    if (!element) return;
    const glyphs = '0123456789/:-+%$#=[]';
    const steps = 9;
    const interval = Math.floor(durationMs / steps);
    let frame = 0;

    if (element._scrambleTimer) clearInterval(element._scrambleTimer);

    element._scrambleTimer = setInterval(() => {
      frame++;
      const progress = frame / steps;
      const revealCount = Math.floor(finalText.length * progress);
      let out = finalText.slice(0, revealCount);
      for (let i = revealCount; i < Math.min(finalText.length, revealCount + 14); i++) {
        out += finalText[i] === ' ' ? ' ' : glyphs[(i + frame) % glyphs.length];
      }
      element.textContent = out;
      if (frame >= steps) {
        clearInterval(element._scrambleTimer);
        element.textContent = finalText;
      }
    }, interval);
  }

  return {
    initBackgroundCanvas,
    spawnBurst,
    scrambleText,
  };
})();
