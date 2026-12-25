(() => {
  'use strict';

  const TARGET_YEAR = 2027;
  const TARGET_DATE = new Date(TARGET_YEAR, 0, 1, 0, 0, 0, 0);
  const STORAGE_KEY = 'nye_2027_sky_wishes_v1';

  const WISH_LIBRARY = {
    friends: [
      'Here is to another year of spontaneous plans, late-night laughter, and memories we will still be talking about in ten years. Happy New Year 2027!',
      'Thank you for making ordinary days unforgettable. Wishing you bold adventures, good health, and endless reasons to smile in 2027.',
      'May 2027 bring you new places to explore, calm mornings, wild wins, and even more time together. Cheers to us!'
    ],
    family: [
      'Wishing our home warmth, laughter around every table, and good health for everyone we love. Happy New Year 2027!',
      'No matter how fast the years move, you remain my anchor and my joy. May 2027 bless you with peace and bright moments every single day.',
      'Grateful beyond words for another year with you. Here is to gentle days, shared meals, and happy milestones in 2027.'
    ],
    love: [
      'Every year feels richer simply because I get to step into it with you. Happy New Year 2027, my favorite adventure.',
      'May 2027 hold a thousand quiet mornings, deeper laughter, and every dream we are building side by side.',
      'Thank you for being my calm in busy seasons and my spark in every celebration. I cannot wait to spend 2027 with you.'
    ],
    work: [
      'Thank you for a collaborative and inspiring year. Wishing you fresh momentum, meaningful wins, and well-earned rest in 2027.',
      'Cheers to everything we built together this year. May 2027 bring sharp ideas, smooth launches, and continued success!',
      'Grateful to work alongside someone so thoughtful and dedicated. Wishing you a rewarding and energizing New Year 2027.'
    ],
    inspirational: [
      'Step into 2027 gently and bravely. May you leave behind what feels heavy and make generous room for what lights you up.',
      'New chapters do not ask for perfection—only curiosity and courage. Wishing you clarity, joy, and steady growth in 2027.',
      'May 2027 surprise you with open doors, kinder moments, and proof that your quietest efforts were blooming all along.'
    ]
  };

  const TONE_LABELS = {
    friends: 'Friends',
    family: 'Family',
    love: 'Love',
    work: 'Work',
    inspirational: 'Inspiring'
  };

  const CARD_THEMES = {
    'midnight-gold': {
      bg1: '#0e1633', bg2: '#090d20', bg3: '#12172f',
      glow1: 'rgba(243, 210, 137, 0.28)', glow2: 'rgba(200, 148, 56, 0.20)',
      accent: '#f3d289', text: '#fbf6ec', muted: '#d6c9b2', border: 'rgba(243, 210, 137, 0.45)'
    },
    'rose-champagne': {
      bg1: '#2d1424', bg2: '#160a14', bg3: '#2a1222',
      glow1: 'rgba(247, 183, 198, 0.30)', glow2: 'rgba(217, 140, 108, 0.22)',
      accent: '#f7b7c6', text: '#fff5f7', muted: '#e3c3cc', border: 'rgba(247, 183, 198, 0.45)'
    },
    'emerald-gala': {
      bg1: '#0b2b25', bg2: '#061816', bg3: '#0c2623',
      glow1: 'rgba(141, 224, 196, 0.26)', glow2: 'rgba(243, 210, 137, 0.20)',
      accent: '#8de0c4', text: '#f2fbf7', muted: '#b9d9ce', border: 'rgba(141, 224, 196, 0.42)'
    },
    'starlight-violet': {
      bg1: '#1f143c', bg2: '#100924', bg3: '#1d1238',
      glow1: 'rgba(203, 178, 255, 0.30)', glow2: 'rgba(126, 176, 255, 0.20)',
      accent: '#cbb2ff', text: '#f7f4ff', muted: '#cec2e6', border: 'rgba(203, 178, 255, 0.45)'
    }
  };

  const DEFAULT_WALL_WISHES = [
    {
      id: 'seed-1',
      text: 'Take more slow weekend walks, read twenty books, and call the people I miss right when I think of them.',
      author: 'Maya',
      sparks: 18,
      sparked: false,
      custom: false
    },
    {
      id: 'seed-2',
      text: 'Good health, loud laughter around the dinner table, and one unforgettable family trip.',
      author: 'Rohan',
      sparks: 24,
      sparked: false,
      custom: false
    },
    {
      id: 'seed-3',
      text: 'Be braver about starting imperfect things and gentler with myself along the way.',
      author: 'Elena',
      sparks: 15,
      sparked: false,
      custom: false
    }
  ];

  // App state
  const state = {
    to: '',
    from: '',
    tone: 'friends',
    wishIndex: 0,
    msg: WISH_LIBRARY.friends[0],
    theme: 'midnight-gold',
    autoFireworks: true,
    soundOn: false,
    previewMidnight: false,
    audioCtx: null,
    wishes: []
  };

  // DOM helpers
  const $ = (id) => document.getElementById(id);
  const skyCanvas = $('sky-canvas');
  const ctx = skyCanvas.getContext('2d');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) {
    state.autoFireworks = false;
  }

  // Toast helper
  let toastTimer = null;
  function showToast(message) {
    const toast = $('toast');
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
    }, 2800);
  }

  // Audio chimes (Web Audio API, strictly optional & user-triggered)
  function ensureAudio() {
    if (!state.audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      state.audioCtx = new AudioCtx();
    }
    if (state.audioCtx && state.audioCtx.state === 'suspended') {
      state.audioCtx.resume().catch(() => {});
    }
  }

  function playBurstChime() {
    if (!state.soundOn) return;
    ensureAudio();
    if (!state.audioCtx) return;
    const now = state.audioCtx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    const freq = notes[Math.floor(Math.random() * notes.length)];

    const osc = state.audioCtx.createOscillator();
    const gain = state.audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.65, now + 0.35);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.045, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.42);

    osc.connect(gain);
    gain.connect(state.audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.45);
  }

  function playLanternChord() {
    if (!state.soundOn) return;
    ensureAudio();
    if (!state.audioCtx) return;
    const now = state.audioCtx.currentTime;
    [392.0, 493.88, 587.33].forEach((freq, i) => {
      const osc = state.audioCtx.createOscillator();
      const gain = state.audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.06);
      gain.gain.setValueAtTime(0.001, now + i * 0.06);
      gain.gain.linearRampToValueAtTime(0.032, now + i * 0.06 + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.06 + 0.9);
      osc.connect(gain);
      gain.connect(state.audioCtx.destination);
      osc.start(now + i * 0.06);
      osc.stop(now + i * 0.06 + 0.95);
    });
  }

  // Fireworks, Stars & Sky Lanterns Canvas Engine
  const FIREWORK_PALETTES = [
    ['#fff4d2', '#f6d27a', '#e3a83d'],
    ['#ffe0ea', '#ff99b4', '#ffd89c'],
    ['#dffaf0', '#89e3c2', '#f7df9d'],
    ['#efe4ff', '#c6a5ff', '#93c8ff'],
    ['#fff1cc', '#ffb27d', '#ff8aa3']
  ];

  let viewW = 0;
  let viewH = 0;
  let dpr = 1;
  const stars = [];
  const rockets = [];
  const particles = [];
  const lanterns = [];

  function resizeCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    viewW = window.innerWidth;
    viewH = window.innerHeight;
    skyCanvas.width = Math.floor(viewW * dpr);
    skyCanvas.height = Math.floor(viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    stars.length = 0;
    const count = Math.min(130, Math.floor((viewW * viewH) / 11000));
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * viewW,
        y: Math.random() * viewH,
        r: Math.random() * 1.45 + 0.35,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.02 + 0.008,
        tint: Math.random() > 0.72 ? '#f7dfa0' : '#dde6ff'
      });
    }
  }

  function spawnExplosion(x, y, palette = null) {
    const colors = palette || FIREWORK_PALETTES[Math.floor(Math.random() * FIREWORK_PALETTES.length)];
    const count = 48 + Math.floor(Math.random() * 34);
    const speedScale = 0.8 + Math.random() * 0.5;
    const isRing = Math.random() < 0.22;

    for (let i = 0; i < count; i++) {
      const angle = isRing
        ? (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.05
        : Math.random() * Math.PI * 2;
      const speed = isRing
        ? (2.6 + Math.random() * 0.45) * speedScale
        : (0.7 + Math.pow(Math.random(), 0.7) * 3.8) * speedScale;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        prevX: x,
        prevY: y,
        life: 1,
        decay: 0.011 + Math.random() * 0.014,
        gravity: 0.042 + Math.random() * 0.016,
        color: colors[i % colors.length],
        size: 1.5 + Math.random() * 1.8,
        sparkle: Math.random() < 0.35
      });
    }

    // Soft core flash particle
    particles.push({
      x, y, vx: 0, vy: 0, prevX: x, prevY: y,
      life: 0.55, decay: 0.06, gravity: 0,
      color: '#fff9e6', size: 22, flash: true
    });

    playBurstChime();
  }

  function launchRocket(targetX, targetY) {
    const x = typeof targetX === 'number' ? targetX : viewW * (0.14 + Math.random() * 0.72);
    const ty = typeof targetY === 'number' ? targetY : viewH * (0.14 + Math.random() * 0.34);
    const colors = FIREWORK_PALETTES[Math.floor(Math.random() * FIREWORK_PALETTES.length)];
    rockets.push({
      x: x + (Math.random() - 0.5) * 60,
      y: viewH + 10,
      vx: (x - (x + (Math.random() - 0.5) * 40)) * 0.015,
      vy: -(6.8 + Math.random() * 2.2),
      targetY: ty,
      color: colors[0],
      palette: colors
    });
  }

  function launchSalvo(count = 5) {
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        const tx = viewW * (0.15 + (i / Math.max(count - 1, 1)) * 0.7 + (Math.random() - 0.5) * 0.06);
        const ty = viewH * (0.15 + Math.random() * 0.25);
        launchRocket(tx, ty);
      }, i * 190);
    }
  }

  function releaseSkyLantern(xPos = null) {
    lanterns.push({
      x: xPos !== null ? xPos : viewW * (0.16 + Math.random() * 0.68),
      y: viewH + 24,
      vy: -(0.65 + Math.random() * 0.45),
      driftPhase: Math.random() * Math.PI * 2,
      driftAmp: 0.35 + Math.random() * 0.45,
      size: 11 + Math.random() * 7,
      alpha: 0.95
    });
  }

  let lastAutoLaunch = 0;
  function animateSky(now) {
    ctx.clearRect(0, 0, viewW, viewH);

    // Draw twinkling stars
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      s.phase += s.speed;
      const alpha = 0.25 + (Math.sin(s.phase) * 0.5 + 0.5) * 0.65;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = s.tint;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Auto fireworks loop
    const interval = state.previewMidnight ? 650 : 2100;
    if (state.autoFireworks && now - lastAutoLaunch > interval && rockets.length < 4) {
      lastAutoLaunch = now;
      launchRocket();
      if (state.previewMidnight && Math.random() < 0.55) {
        launchRocket();
      }
    }

    // Update & draw rising sky lanterns
    for (let i = lanterns.length - 1; i >= 0; i--) {
      const l = lanterns[i];
      l.y += l.vy;
      l.driftPhase += 0.018;
      l.x += Math.sin(l.driftPhase) * l.driftAmp;
      if (l.y < viewH * 0.22) {
        l.alpha -= 0.004;
      }
      if (l.y < -40 || l.alpha <= 0) {
        lanterns.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = Math.max(0, l.alpha);
      const glow = ctx.createRadialGradient(l.x, l.y, 1, l.x, l.y, l.size * 2.4);
      glow.addColorStop(0, 'rgba(255, 224, 150, 0.7)');
      glow.addColorStop(0.5, 'rgba(245, 166, 72, 0.22)');
      glow.addColorStop(1, 'rgba(245, 166, 72, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(l.x, l.y, l.size * 2.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffe29c';
      ctx.beginPath();
      ctx.roundRect(l.x - l.size * 0.45, l.y - l.size * 0.62, l.size * 0.9, l.size * 1.15, 4);
      ctx.fill();

      ctx.fillStyle = '#ff9c42';
      ctx.beginPath();
      ctx.arc(l.x, l.y + l.size * 0.3, l.size * 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Update & draw rockets
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.x += r.vx;
      r.y += r.vy;
      r.vy += 0.04;

      ctx.strokeStyle = r.color;
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.moveTo(r.x, r.y);
      ctx.lineTo(r.x - r.vx * 2.5, r.y + 14);
      ctx.stroke();

      ctx.fillStyle = '#fff9e6';
      ctx.beginPath();
      ctx.arc(r.x, r.y, 2.2, 0, Math.PI * 2);
      ctx.fill();

      if (r.y <= r.targetY || r.vy >= -0.6) {
        spawnExplosion(r.x, r.y, r.palette);
        rockets.splice(i, 1);
      }
    }

    // Update & draw burst particles
    ctx.globalCompositeOperation = 'lighter';
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.prevX = p.x;
      p.prevY = p.y;
      p.vx *= 0.975;
      p.vy = p.vy * 0.975 + p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.life -= p.decay;

      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }

      if (p.flash) {
        ctx.globalAlpha = p.life * 0.4;
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
        g.addColorStop(0, p.color);
        g.addColorStop(1, 'transparent');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        continue;
      }

      const twinkle = p.sparkle && Math.random() < 0.25 ? 0.25 : 1;
      ctx.globalAlpha = Math.max(0, p.life * twinkle);
      ctx.strokeStyle = p.color;
      ctx.lineWidth = p.size;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(p.prevX, p.prevY);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;

    requestAnimationFrame(animateSky);
  }

  // Click anywhere on background to launch firework burst
  document.addEventListener('click', (event) => {
    const interactive = event.target.closest('a, button, input, textarea, form, .wish-card, .wish-note, .shared-spotlight, .topbar, .modal-content');
    if (interactive) return;
    spawnExplosion(event.clientX, event.clientY);
  });

  // Countdown logic
  let prevSeconds = '';
  let arrivedCelebrated = false;

  function pad2(n) {
    return String(Math.max(0, n)).padStart(2, '0');
  }

  function setCountdownDisplay(isMidnight) {
    const countdownWrap = $('countdown-wrap');
    const midnightBanner = $('midnight-banner');
    const heroKicker = $('hero-kicker');
    const eyebrowText = $('hero-eyebrow-text');
    const previewBtn = $('btn-preview-midnight');

    if (isMidnight) {
      countdownWrap.classList.add('hidden');
      midnightBanner.classList.remove('hidden');
      heroKicker.textContent = 'Happy New Year';
      eyebrowText.textContent = state.previewMidnight
        ? 'Midnight celebration preview · Tap anywhere for fireworks'
        : 'Welcome to 2027 · Tap anywhere for fireworks';
      previewBtn.textContent = state.previewMidnight ? 'Back to Countdown' : 'Replay Finale';
    } else {
      countdownWrap.classList.remove('hidden');
      midnightBanner.classList.add('hidden');
      heroKicker.textContent = 'Welcome to';
      eyebrowText.textContent = 'Counting down to midnight · Tap anywhere for fireworks';
      previewBtn.textContent = 'Preview Midnight';
    }
  }

  function updateCountdown() {
    const now = Date.now();
    const diff = TARGET_DATE.getTime() - now;
    const isRealMidnight = diff <= 0;

    if (isRealMidnight || state.previewMidnight) {
      setCountdownDisplay(true);
      if (isRealMidnight && !arrivedCelebrated) {
        arrivedCelebrated = true;
        launchSalvo(6);
      }
      return;
    }

    setCountdownDisplay(false);
    const totalSeconds = Math.floor(diff / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    $('cd-days').textContent = pad2(days);
    $('cd-hours').textContent = pad2(hours);
    $('cd-minutes').textContent = pad2(minutes);

    const secStr = pad2(seconds);
    const secEl = $('cd-seconds');
    if (secStr !== prevSeconds) {
      secEl.textContent = secStr;
      secEl.classList.remove('tick');
      void secEl.offsetWidth;
      secEl.classList.add('tick');
      prevSeconds = secStr;
    }
  }

  // Wish Studio & Card Preview
  function syncPreview() {
    const card = $('wish-card');
    card.dataset.theme = state.theme;

    const toText = state.to.trim() ? `Dear ${state.to.trim()},` : 'Dear Friend,';
    const fromText = state.from.trim() ? `With warmth, ${state.from.trim()}` : 'With warmth & cheer';
    const msgText = state.msg.trim() || WISH_LIBRARY[state.tone][0];

    $('preview-to').textContent = toText;
    $('preview-msg').textContent = msgText;
    $('preview-from').textContent = fromText;
    $('preview-tone').textContent = TONE_LABELS[state.tone] || 'New Year';
    $('msg-count').textContent = `${state.msg.length} / 260`;

    // Sync active tone pill & theme swatch
    document.querySelectorAll('#tone-pills .pill').forEach((btn) => {
      const active = btn.dataset.tone === state.tone;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-checked', String(active));
    });

    document.querySelectorAll('#theme-swatches .swatch').forEach((btn) => {
      const active = btn.dataset.theme === state.theme;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-checked', String(active));
    });
  }

  function buildShareUrl() {
    const url = new URL(window.location.href);
    url.hash = '';
    const params = new URLSearchParams();
    if (state.to.trim()) params.set('to', state.to.trim());
    if (state.from.trim()) params.set('from', state.from.trim());
    if (state.msg.trim()) params.set('msg', state.msg.trim());
    params.set('tone', state.tone);
    params.set('theme', state.theme);
    url.search = params.toString();
    return url.toString();
  }

  async function copyToClipboard(text, successMsg) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        showToast(successMsg);
        return;
      }
    } catch (_) {
      // Fallback below
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast(successMsg);
    } catch (_) {
      showToast('Could not copy automatically — please copy from the address bar.');
    }
    document.body.removeChild(ta);
  }

  // Offscreen Canvas High-Res PNG Wish Card Generator (1200 x 675)
  function wrapCanvasText(context, text, maxWidth) {
    const paragraphs = text.split('\n');
    const lines = [];
    for (const para of paragraphs) {
      const words = para.split(/\s+/).filter(Boolean);
      if (words.length === 0) {
        lines.push('');
        continue;
      }
      let current = words[0];
      for (let i = 1; i < words.length; i++) {
        const next = `${current} ${words[i]}`;
        if (context.measureText(next).width <= maxWidth) {
          current = next;
        } else {
          lines.push(current);
          current = words[i];
        }
      }
      lines.push(current);
    }
    return lines;
  }

  function downloadCardPng() {
    const W = 1200;
    const H = 675;
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const g = c.getContext('2d');
    const palette = CARD_THEMES[state.theme] || CARD_THEMES['midnight-gold'];

    // Background gradient
    const bgGrad = g.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, palette.bg1);
    bgGrad.addColorStop(0.55, palette.bg2);
    bgGrad.addColorStop(1, palette.bg3);
    g.fillStyle = bgGrad;
    g.fillRect(0, 0, W, H);

    // Ambient radial glows
    const g1 = g.createRadialGradient(220, 120, 10, 220, 120, 440);
    g1.addColorStop(0, palette.glow1);
    g1.addColorStop(1, 'transparent');
    g.fillStyle = g1;
    g.fillRect(0, 0, W, H);

    const g2 = g.createRadialGradient(980, 560, 10, 980, 560, 420);
    g2.addColorStop(0, palette.glow2);
    g2.addColorStop(1, 'transparent');
    g.fillStyle = g2;
    g.fillRect(0, 0, W, H);

    // Subtle twinkling stars
    for (let i = 0; i < 60; i++) {
      const sx = (i * 197.3) % W;
      const sy = (i * 113.7 + 41) % H;
      const sr = (i % 3 === 0) ? 2 : 1.1;
      g.fillStyle = palette.accent;
      g.globalAlpha = 0.14 + (i % 5) * 0.05;
      g.beginPath();
      g.arc(sx, sy, sr, 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 1;

    // Outer & inner decorative borders
    g.strokeStyle = palette.border;
    g.lineWidth = 2;
    g.beginPath();
    g.roundRect(28, 28, W - 56, H - 56, 26);
    g.stroke();

    g.globalAlpha = 0.55;
    g.lineWidth = 1;
    g.beginPath();
    g.roundRect(42, 42, W - 84, H - 84, 18);
    g.stroke();
    g.globalAlpha = 1;

    // Corner sparkles
    const drawStar = (cx, cy, r) => {
      g.fillStyle = palette.accent;
      g.beginPath();
      for (let k = 0; k < 8; k++) {
        const rad = k % 2 === 0 ? r : r * 0.34;
        const ang = (k * Math.PI) / 4;
        const px = cx + Math.cos(ang) * rad;
        const py = cy + Math.sin(ang) * rad;
        if (k === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      g.closePath();
      g.fill();
    };
    drawStar(86, 86, 12);
    drawStar(W - 86, 86, 12);
    drawStar(86, H - 86, 12);
    drawStar(W - 86, H - 86, 12);

    // Header
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = palette.accent;
    g.font = '700 18px "Plus Jakarta Sans", "Segoe UI", sans-serif';
    g.fillText('H A P P Y   N E W   Y E A R', W / 2, 118);

    g.fillStyle = palette.text;
    g.font = '700 108px "Cormorant Garamond", Georgia, serif';
    g.fillText('2027', W / 2, 198);

    // Salutation
    const toText = state.to.trim() ? `Dear ${state.to.trim()},` : 'Dear Friend,';
    g.fillStyle = palette.accent;
    g.font = 'italic 500 38px "Cormorant Garamond", Georgia, serif';
    g.fillText(toText, W / 2, 286);

    // Message body wrapped cleanly
    const msgText = state.msg.trim() || WISH_LIBRARY[state.tone][0];
    g.fillStyle = palette.text;
    g.font = '400 28px "Plus Jakarta Sans", "Segoe UI", sans-serif';
    const lines = wrapCanvasText(g, msgText, 840).slice(0, 6);
    const lineHeight = 42;
    const startY = 398 - ((lines.length - 1) * lineHeight) / 2;
    lines.forEach((line, idx) => {
      g.fillText(line, W / 2, startY + idx * lineHeight);
    });

    // Divider line
    const divGrad = g.createLinearGradient(W / 2 - 90, 0, W / 2 + 90, 0);
    divGrad.addColorStop(0, 'transparent');
    divGrad.addColorStop(0.5, palette.accent);
    divGrad.addColorStop(1, 'transparent');
    g.strokeStyle = divGrad;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(W / 2 - 90, 528);
    g.lineTo(W / 2 + 90, 528);
    g.stroke();

    // Sign-off
    const fromText = state.from.trim() ? `With warmth, ${state.from.trim()}` : 'With warmth & cheer';
    g.fillStyle = palette.muted;
    g.font = '500 32px "Cormorant Garamond", Georgia, serif';
    g.fillText(fromText, W / 2, 574);

    // Export download
    const safeName = (state.to.trim() || '2027').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || '2027';
    const link = document.createElement('a');
    link.download = `happy-new-year-2027-${safeName}.png`;
    link.href = c.toDataURL('image/png');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast('Wish card PNG downloaded!');
    spawnExplosion(viewW * 0.5, viewH * 0.25);
  }

  // Modal Full-Screen Card Presentation
  function openCardModal() {
    const modal = $('card-modal');
    const slot = $('modal-card-slot');
    slot.innerHTML = '';
    const clone = $('wish-card').cloneNode(true);
    clone.removeAttribute('id');
    clone.setAttribute('aria-label', 'Full-screen preview of your New Year 2027 greeting card');
    clone.style.transform = '';
    clone.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
    slot.appendChild(clone);
    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    launchSalvo(3);
  }

  function closeCardModal() {
    $('card-modal').classList.add('hidden');
    document.body.style.overflow = '';
  }

  // Load Personalized Shared Wish from URL params
  function applyUrlParams() {
    const params = new URLSearchParams(window.location.search);
    const to = params.get('to');
    const from = params.get('from');
    const msg = params.get('msg');
    const tone = params.get('tone');
    const theme = params.get('theme');

    if (tone && WISH_LIBRARY[tone]) state.tone = tone;
    if (theme && CARD_THEMES[theme]) state.theme = theme;
    if (to) state.to = to.slice(0, 40);
    if (from) state.from = from.slice(0, 40);
    if (msg) state.msg = msg.slice(0, 260);
    else state.msg = WISH_LIBRARY[state.tone][0];

    $('input-to').value = state.to;
    $('input-from').value = state.from;
    $('input-msg').value = state.msg;

    if (to || from || msg) {
      $('shared-spotlight').classList.remove('hidden');
      $('spotlight-to').textContent = state.to ? `Dear ${state.to},` : 'Dear Friend,';
      $('spotlight-msg').textContent = state.msg;
      $('spotlight-from').textContent = state.from ? `— With warmth, ${state.from}` : '— Wishing you a radiant 2027';
      setTimeout(() => launchSalvo(4), 450);
    }
  }

  // Wishing Wall (localStorage persisted)
  function loadWishes() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          state.wishes = parsed;
          return;
        }
      }
    } catch (_) {
      // Ignore storage errors
    }
    state.wishes = DEFAULT_WALL_WISHES.map((w) => ({ ...w }));
  }

  function saveWishes() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.wishes));
    } catch (_) {
      // Ignore storage errors
    }
  }

  function renderWall() {
    const grid = $('wall-grid');
    grid.innerHTML = '';

    state.wishes.forEach((wish) => {
      const card = document.createElement('article');
      card.className = 'wish-note';

      const lantern = document.createElement('span');
      lantern.className = 'wish-note-lantern';
      lantern.setAttribute('aria-hidden', 'true');
      lantern.textContent = '✦';

      const text = document.createElement('p');
      text.className = 'wish-note-text';
      text.textContent = `“${wish.text}”`;

      const footer = document.createElement('div');
      footer.className = 'wish-note-footer';

      const meta = document.createElement('span');
      meta.className = 'wish-note-meta';
      meta.textContent = `— ${wish.author || 'Anonymous'}`;

      const actions = document.createElement('div');
      actions.className = 'wish-note-actions';

      const sparkBtn = document.createElement('button');
      sparkBtn.type = 'button';
      sparkBtn.className = `spark-btn${wish.sparked ? ' active' : ''}`;
      sparkBtn.setAttribute('aria-pressed', String(Boolean(wish.sparked)));
      sparkBtn.setAttribute('aria-label', `Send a sparkle to wish by ${wish.author || 'Anonymous'}`);
      sparkBtn.textContent = `✦ ${wish.sparks}`;
      sparkBtn.addEventListener('click', () => {
        wish.sparked = !wish.sparked;
        wish.sparks += wish.sparked ? 1 : -1;
        saveWishes();
        renderWall();
        if (wish.sparked) {
          releaseSkyLantern();
          playBurstChime();
        }
      });
      actions.appendChild(sparkBtn);

      if (wish.custom) {
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'delete-btn';
        delBtn.setAttribute('aria-label', 'Remove your wish');
        delBtn.textContent = 'Remove';
        delBtn.addEventListener('click', () => {
          state.wishes = state.wishes.filter((item) => item.id !== wish.id);
          saveWishes();
          renderWall();
          showToast('Wish removed from your wall.');
        });
        actions.appendChild(delBtn);
      }

      footer.append(meta, actions);
      card.append(lantern, text, footer);
      grid.appendChild(card);
    });
  }

  // Event Binding
  function bindEvents() {
    window.addEventListener('resize', resizeCanvas);

    // Topbar toggles
    const fwBtn = $('toggle-auto-fw');
    fwBtn.setAttribute('aria-pressed', String(state.autoFireworks));
    fwBtn.addEventListener('click', () => {
      state.autoFireworks = !state.autoFireworks;
      fwBtn.setAttribute('aria-pressed', String(state.autoFireworks));
      showToast(state.autoFireworks ? 'Ambient fireworks on.' : 'Ambient fireworks paused.');
    });

    const soundBtn = $('toggle-sound');
    soundBtn.addEventListener('click', () => {
      state.soundOn = !state.soundOn;
      soundBtn.setAttribute('aria-pressed', String(state.soundOn));
      $('sound-icon-off').classList.toggle('hidden', state.soundOn);
      $('sound-icon-on').classList.toggle('hidden', !state.soundOn);
      if (state.soundOn) {
        ensureAudio();
        playLanternChord();
        showToast('Chime audio enabled.');
      } else {
        showToast('Chime audio muted.');
      }
    });

    // Hero buttons
    $('btn-salvo').addEventListener('click', () => {
      launchSalvo(6);
      releaseSkyLantern();
      releaseSkyLantern();
    });

    $('btn-preview-midnight').addEventListener('click', () => {
      const isRealMidnight = Date.now() >= TARGET_DATE.getTime();
      if (isRealMidnight) {
        launchSalvo(7);
        return;
      }
      state.previewMidnight = !state.previewMidnight;
      updateCountdown();
      if (state.previewMidnight) {
        launchSalvo(7);
        for (let i = 0; i < 4; i++) {
          setTimeout(() => releaseSkyLantern(), i * 240);
        }
        showToast('Happy New Year 2027! Showing midnight finale.');
      } else {
        showToast('Returned to live countdown.');
      }
    });

    $('spotlight-open-card').addEventListener('click', openCardModal);
    $('spotlight-reply').addEventListener('click', () => {
      const prevFrom = state.from;
      state.to = prevFrom;
      state.from = '';
      state.msg = WISH_LIBRARY.friends[0];
      $('input-to').value = state.to;
      $('input-from').value = state.from;
      $('input-msg').value = state.msg;
      syncPreview();
      $('studio').scrollIntoView({ behavior: 'smooth' });
      $('input-from').focus({ preventScroll: true });
    });

    // Wish Studio inputs
    $('input-to').addEventListener('input', (e) => {
      state.to = e.target.value;
      syncPreview();
    });
    $('input-from').addEventListener('input', (e) => {
      state.from = e.target.value;
      syncPreview();
    });
    $('input-msg').addEventListener('input', (e) => {
      state.msg = e.target.value;
      syncPreview();
    });

    // Tone pills
    document.querySelectorAll('#tone-pills .pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tone = btn.dataset.tone;
        if (!WISH_LIBRARY[tone]) return;
        state.tone = tone;
        state.wishIndex = 0;
        state.msg = WISH_LIBRARY[tone][0];
        $('input-msg').value = state.msg;
        syncPreview();
      });
    });

    // Shuffle wish
    $('btn-shuffle-wish').addEventListener('click', () => {
      const list = WISH_LIBRARY[state.tone] || WISH_LIBRARY.friends;
      state.wishIndex = (state.wishIndex + 1) % list.length;
      state.msg = list[state.wishIndex];
      $('input-msg').value = state.msg;
      syncPreview();
    });

    // Theme swatches
    document.querySelectorAll('#theme-swatches .swatch').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.theme = btn.dataset.theme;
        syncPreview();
      });
    });

    // Card Actions
    $('btn-copy-link').addEventListener('click', () => {
      copyToClipboard(buildShareUrl(), 'Shareable wish link copied! Send it to someone special.');
    });
    $('btn-copy-text').addEventListener('click', () => {
      const toLine = state.to.trim() ? `Dear ${state.to.trim()},\n\n` : '';
      const fromLine = state.from.trim() ? `\n\n— With warmth, ${state.from.trim()}` : '';
      const formatted = `Happy New Year 2027!\n\n${toLine}${state.msg.trim() || WISH_LIBRARY[state.tone][0]}${fromLine}`;
      copyToClipboard(formatted, 'Wish text copied — ready to paste anywhere!');
    });
    $('btn-download-card').addEventListener('click', downloadCardPng);
    $('btn-fullscreen-card').addEventListener('click', openCardModal);

    // Subtle 3D tilt & foil shimmer on card preview
    const tiltWrap = $('card-tilt-wrap');
    const card = $('wish-card');
    if (!prefersReducedMotion) {
      tiltWrap.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        const rx = (0.5 - py) * 7;
        const ry = (px - 0.5) * 9;
        card.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
        card.style.setProperty('--mx', `${px * 100}%`);
        card.style.setProperty('--my', `${py * 100}%`);
      });
      tiltWrap.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    }

    // Modal controls
    $('modal-backdrop').addEventListener('click', closeCardModal);
    $('modal-close').addEventListener('click', closeCardModal);
    $('modal-celebrate').addEventListener('click', () => launchSalvo(6));
    $('modal-download').addEventListener('click', downloadCardPng);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !$('card-modal').classList.contains('hidden')) {
        closeCardModal();
      }
    });

    // Sky Wishes Wall form
    $('wall-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const wishInput = $('wall-wish');
      const authorInput = $('wall-author');
      const text = wishInput.value.trim();
      if (!text) {
        showToast('Write a wish first before releasing a lantern.');
        wishInput.focus();
        return;
      }

      state.wishes.unshift({
        id: `wish-${Date.now()}`,
        text,
        author: authorInput.value.trim() || 'Anonymous',
        sparks: 1,
        sparked: true,
        custom: true
      });
      saveWishes();
      renderWall();
      wishInput.value = '';
      authorInput.value = '';

      releaseSkyLantern(viewW * 0.5);
      releaseSkyLantern(viewW * 0.35);
      spawnExplosion(viewW * 0.5, viewH * 0.28);
      playLanternChord();
      showToast('Your wish lantern is rising into the 2027 sky!');
    });
  }

  // Initialize
  function init() {
    resizeCanvas();
    applyUrlParams();
    syncPreview();
    loadWishes();
    renderWall();
    updateCountdown();
    bindEvents();
    setInterval(updateCountdown, 1000);
    requestAnimationFrame(animateSky);

    if (!prefersReducedMotion) {
      setTimeout(() => launchRocket(viewW * 0.26, viewH * 0.22), 350);
      setTimeout(() => launchRocket(viewW * 0.74, viewH * 0.2), 750);
      setTimeout(() => releaseSkyLantern(viewW * 0.22), 900);
      setTimeout(() => releaseSkyLantern(viewW * 0.78), 1400);
    }
  }

  init();
})();
