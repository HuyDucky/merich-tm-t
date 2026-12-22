/* ============================================================================
   js/animations.js
   - Layer 0 Arctic Sky: Offscreen-Blurred Aurora Borealis, Stars, Shooting Stars,
     Detailed Santa Claus + 4 Galloping Reindeer (Rudolph Glowing Nose)
   - Layer 3 Foreground FX: 4 Crystal Snowflake Sprites, Glowing Butterflies,
     Stardust Trail, Starlight Gala Panoramic Effects (Sky Lanterns, Fireworks,
     Meteor Shower, Aurora Surge)
   - Web Audio API: Offline Music-Box Jingle Bells + Bell/Chime Sound Effects
   ============================================================================ */

export const soundEngine = (() => {
  let ctx = null;
  let isPlaying = false;
  let timerId = null;
  let stepIndex = 0;

  const F = {
    C3: 130.81, F3: 174.61, G3: 196.00, A3: 220.00,
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.00, C6: 1046.50
  };

  const melody = [
    ['E5', 'C4', 1], ['E5', null, 1], ['E5', 'G3', 2],
    ['E5', 'C4', 1], ['E5', null, 1], ['E5', 'G3', 2],
    ['E5', 'C4', 1], ['G5', null, 1], ['C5', 'G3', 1.5], ['D5', null, 0.5],
    ['E5', 'C4', 3.5], [null, null, 0.5],
    ['F5', 'F3', 1], ['F5', null, 1], ['F5', 'C4', 1.5], ['F5', null, 0.5],
    ['F5', 'C4', 1], ['E5', null, 1], ['E5', 'G3', 1], ['E5', null, 0.5], ['E5', null, 0.5],
    ['E5', 'D4', 1], ['D5', null, 1], ['D5', 'G3', 1], ['E5', null, 1],
    ['D5', 'G3', 2], ['G5', 'G3', 2],
    ['E5', 'C4', 1], ['E5', null, 1], ['E5', 'G3', 2],
    ['E5', 'C4', 1], ['E5', null, 1], ['E5', 'G3', 2],
    ['E5', 'C4', 1], ['G5', null, 1], ['C5', 'G3', 1.5], ['D5', null, 0.5],
    ['E5', 'C4', 3.5], [null, null, 0.5],
    ['F5', 'F3', 1], ['F5', null, 1], ['F5', 'C4', 1.5], ['F5', null, 0.5],
    ['F5', 'C4', 1], ['E5', null, 1], ['E5', 'G3', 1], ['E5', null, 0.5], ['E5', null, 0.5],
    ['G5', 'G3', 1], ['G5', null, 1], ['F5', 'G3', 1], ['D5', null, 1],
    ['C5', 'C4', 4]
  ];

  function ensureCtx() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function playTone(freq, duration, volume = 0.11, type = 'sine', delay = 0) {
    if (!ctx || !freq) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();
    const ovGain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(freq * 2, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration * 1.45);

    ovGain.gain.setValueAtTime(0.0001, now);
    ovGain.gain.linearRampToValueAtTime(volume * 0.24, now + 0.015);
    ovGain.gain.exponentialRampToValueAtTime(0.0005, now + duration * 0.8);

    osc.connect(gain);
    overtone.connect(ovGain);
    ovGain.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + duration * 1.5);
    overtone.stop(now + duration * 0.9);
  }

  function scheduleLoop() {
    if (!isPlaying) return;
    const [mNote, bNote, beats] = melody[stepIndex];
    const beatMs = 295;
    const durSec = (beats * beatMs) / 1000;
    if (mNote && F[mNote]) playTone(F[mNote], Math.max(0.45, durSec), 0.1, 'sine');
    if (bNote && F[bNote]) playTone(F[bNote], Math.max(0.6, durSec * 1.2), 0.045, 'triangle');
    stepIndex = (stepIndex + 1) % melody.length;
    timerId = setTimeout(scheduleLoop, beats * beatMs);
  }

  return {
    get playing() { return isPlaying; },
    startMusic() {
      if (!ensureCtx() || isPlaying) return false;
      isPlaying = true;
      scheduleLoop();
      return true;
    },
    stopMusic() {
      isPlaying = false;
      clearTimeout(timerId);
    },
    toggleMusic() {
      if (isPlaying) { this.stopMusic(); return false; }
      return this.startMusic();
    },
    playWishChime() {
      if (!ctx || ctx.state !== 'running') return;
      // Warm ascending Christmas bell triad
      playTone(F.C5, 0.55, 0.14, 'sine', 0);
      playTone(F.E5, 0.55, 0.14, 'sine', 0.09);
      playTone(F.G5, 0.65, 0.15, 'sine', 0.18);
      playTone(F.C6, 0.95, 0.16, 'sine', 0.28);
    },
    playSecretSparkle() {
      if (!ctx || ctx.state !== 'running') return;
      playTone(F.G5, 0.35, 0.08, 'sine', 0);
      playTone(F.A5, 0.45, 0.07, 'sine', 0.08);
    }
  };
})();

/* ============================================================================
   ATMOSPHERE & FOREGROUND FX ENGINE
   ============================================================================ */
export class AtmosphereEngine {
  constructor(bgCanvas, fxCanvas) {
    this.bgCanvas = bgCanvas;
    this.fxCanvas = fxCanvas;
    this.bgCtx = bgCanvas.getContext('2d');
    this.fxCtx = fxCanvas.getContext('2d');

    this.W = window.innerWidth;
    this.H = window.innerHeight;
    this.perf = this.detectDefaultPerformance();

    // Offscreen Aurora Layers (Inherited smooth blur technique)
    this.auroraLayer = document.createElement('canvas');
    this.auroraCtx = this.auroraLayer.getContext('2d');
    this.auroraBlur = document.createElement('canvas');
    this.auroraBlurCtx = this.auroraBlur.getContext('2d');
    this.auroraScale = 0.2;
    this.auroraLastT = -1e9;
    this.auroraBoost = 0;

    this.stars = [];
    this.shootingStars = [];
    this.santa = { x: -280, speed: 1.35, trail: [] };
    this.snowSprites = [];
    this.crystalSnow = [];
    this.butterflies = [];
    this.stardust = [];
    this.galaParticles = [];

    this.createSnowflakeSprites();
    this.resize();
    this.initButterflies();

    window.addEventListener('resize', () => this.resize());
    window.addEventListener('pointermove', (e) => {
      if (this.perf !== 'lite' && Math.random() < 0.45) {
        this.spawnStardust(e.clientX, e.clientY, 1, false);
      }
    });
  }

  detectDefaultPerformance() {
    const cores = navigator.hardwareConcurrency || 4;
    const mem = navigator.deviceMemory || 4;
    if (window.innerWidth < 480 || cores <= 2 || mem <= 2) return 'balanced';
    return 'high';
  }

  setPerformance(level) {
    this.perf = level;
    document.body.classList.remove('perf-high', 'perf-balanced', 'perf-lite');
    document.body.classList.add(`perf-${level}`);
    this.initStars();
    this.initSnow();
  }

  resize() {
    this.W = window.innerWidth;
    this.H = window.innerHeight;
    this.bgCanvas.width = this.W;
    this.bgCanvas.height = this.H;
    this.fxCanvas.width = this.W;
    this.fxCanvas.height = this.H;
    this.auroraLastT = -1e9;
    this.initStars();
    this.initSnow();
  }

  createSnowflakeSprites() {
    this.snowSprites = [];
    const size = 56;
    const c = size / 2;
    for (let variant = 0; variant < 4; variant++) {
      const off = document.createElement('canvas');
      off.width = size;
      off.height = size;
      const g = off.getContext('2d');
      const halo = g.createRadialGradient(c, c, 2, c, c, c * 0.9);
      halo.addColorStop(0, 'rgba(224,242,254,0.34)');
      halo.addColorStop(1, 'rgba(186,230,253,0)');
      g.fillStyle = halo;
      g.beginPath(); g.arc(c, c, c * 0.9, 0, Math.PI * 2); g.fill();

      g.save();
      g.translate(c, c);
      g.strokeStyle = '#ffffff';
      g.lineCap = 'round';
      const armLen = 19;
      for (let arm = 0; arm < 6; arm++) {
        g.save();
        g.rotate((arm * Math.PI) / 3);
        g.lineWidth = variant === 2 ? 1.9 : 1.5;
        g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -armLen); g.stroke();
        const branches = variant % 2 === 0
          ? [{ y: -7, l: 5.5 }, { y: -13, l: 6.5 }]
          : [{ y: -9, l: 7 }, { y: -15, l: 4.5 }];
        g.lineWidth = 1.2;
        branches.forEach((b) => {
          g.beginPath();
          g.moveTo(0, b.y); g.lineTo(-b.l * 0.72, b.y - b.l * 0.68);
          g.moveTo(0, b.y); g.lineTo(b.l * 0.72, b.y - b.l * 0.68);
          g.stroke();
        });
        g.restore();
      }
      g.restore();
      this.snowSprites.push(off);
    }
  }

  initStars() {
    const count = this.perf === 'high' ? 140 : this.perf === 'balanced' ? 85 : 45;
    this.stars = Array.from({ length: count }, () => ({
      x: Math.random() * this.W,
      y: Math.random() * this.H * 0.65,
      r: 0.5 + Math.random() * 1.35,
      phase: Math.random() * Math.PI * 2,
      speed: 0.4 + Math.random() * 1.3
    }));
  }

  initSnow() {
    const count = this.perf === 'high' ? 68 : this.perf === 'balanced' ? 40 : 20;
    this.crystalSnow = Array.from({ length: count }, () => {
      const layer = Math.random() < 0.4 ? 0 : Math.random() < 0.85 ? 1 : 2;
      return {
        x: Math.random() * this.W,
        y: Math.random() * this.H,
        spriteIdx: Math.floor(Math.random() * 4),
        size: layer === 0 ? 10 + Math.random() * 6 : layer === 1 ? 16 + Math.random() * 10 : 24 + Math.random() * 11,
        vy: layer === 0 ? 0.45 + Math.random() * 0.35 : layer === 1 ? 0.85 + Math.random() * 0.55 : 1.25 + Math.random() * 0.65,
        vxBase: layer === 0 ? 0.2 : layer === 1 ? 0.45 : 0.7,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.02,
        tumble: Math.random() * Math.PI * 2,
        sway: Math.random() * Math.PI * 2,
        alpha: layer === 0 ? 0.3 + Math.random() * 0.2 : layer === 1 ? 0.55 + Math.random() * 0.25 : 0.42 + Math.random() * 0.24
      };
    });
  }

  initButterflies() {
    const palette = ['#fde047', '#67e8f9', '#f472b6', '#6ee7b7'];
    this.butterflies = palette.map((color, i) => ({
      angle: (i / palette.length) * Math.PI * 2,
      speed: 0.0065 + Math.random() * 0.004,
      orbitX: 150 + Math.random() * 120,
      orbitY: 70 + Math.random() * 75,
      yOffset: (Math.random() - 0.5) * 140,
      wingPhase: Math.random() * Math.PI * 2,
      wingSpeed: 0.14 + Math.random() * 0.06,
      size: 13 + Math.random() * 5,
      color
    }));
  }

  auroraNoise(x, t) {
    return Math.sin(x + t) * 0.5 + Math.sin(x * 2.3 - t * 1.4 + 1.7) * 0.3 + Math.sin(x * 4.7 + t * 0.8 + 3.1) * 0.2;
  }

  drawAurora(time) {
    const horizonY = this.H * 0.66;
    const lw = Math.max(2, Math.ceil(this.W * this.auroraScale));
    const lh = Math.max(2, Math.ceil(horizonY * this.auroraScale));
    if (this.auroraLayer.width !== lw || this.auroraLayer.height !== lh) {
      this.auroraLayer.width = lw;
      this.auroraLayer.height = lh;
      this.auroraBlur.width = lw;
      this.auroraBlur.height = lh;
      this.auroraLastT = -1e9;
    }

    const interval = this.perf === 'high' ? 50 : this.perf === 'balanced' ? 80 : 120;
    if (time - this.auroraLastT >= interval) {
      this.auroraLastT = time;
      const c = this.auroraCtx;
      c.clearRect(0, 0, lw, lh);
      c.globalCompositeOperation = 'lighter';
      const t = time * 0.00022;
      const boost = 1 + this.auroraBoost * 0.9;

      const bands = [
        { base: 0.36, h: 0.36, amp: 0.07, k: 0.0105, ph: 0.0, a: 0.58 * boost, g: [40, 255, 170], p: [150, 70, 240] },
        { base: 0.28, h: 0.32, amp: 0.09, k: 0.0075, ph: 2.4, a: 0.52 * boost, g: [30, 230, 150], p: [170, 60, 230] },
        { base: 0.42, h: 0.28, amp: 0.06, k: 0.0135, ph: 4.6, a: 0.40 * boost, g: [60, 255, 200], p: [120, 90, 255] }
      ];

      bands.forEach((b, bi) => {
        for (let x = 0; x < lw; x += 2) {
          const X = x / this.auroraScale;
          const sway = this.auroraNoise(X * b.k * 6.0, t * 3 + b.ph) * b.amp * lh;
          const bottom = b.base * lh + sway;
          const ray = 0.5 + 0.5 * this.auroraNoise(X * b.k * 28 + b.ph, t * 5.5 - bi);
          const swell = 0.5 + 0.5 * this.auroraNoise(X * b.k * 3.2, t * 2 + b.ph * 1.3);
          const hgt = b.h * lh * (0.55 + 0.75 * swell) * (0.7 + 0.5 * ray);
          const I = Math.min(1, b.a * Math.pow(ray, 1.35) * (0.35 + 0.65 * swell));
          if (I < 0.01) continue;
          const bias = Math.min(1, Math.max(0, 0.5 + 0.5 * Math.sin((X / this.W) * 3.2 + t * 2.2 + b.ph)));
          const gr = b.g, pu = b.p;
          const top = bottom - hgt;
          const grad = c.createLinearGradient(0, bottom + 3, 0, top);
          grad.addColorStop(0.00, `rgba(${gr[0]},${gr[1]},${gr[2]},0)`);
          grad.addColorStop(0.12, `rgba(${gr[0]},${gr[1]},${gr[2]},${(I * 0.92).toFixed(3)})`);
          grad.addColorStop(0.45, `rgba(${(gr[0]*(1-bias)+pu[0]*bias*0.6)|0},${(gr[1]*(1-bias*0.7))|0},${(gr[2]*(1-bias)+pu[2]*bias*0.7)|0},${(I * 0.52).toFixed(3)})`);
          grad.addColorStop(0.78, `rgba(${pu[0]},${pu[1]},${pu[2]},${(I * 0.28).toFixed(3)})`);
          grad.addColorStop(1.00, `rgba(${pu[0]},${pu[1]},${pu[2]},0)`);
          c.fillStyle = grad;
          c.fillRect(x, top, 2.6, hgt + 3);
        }
      });

      this.auroraBlurCtx.clearRect(0, 0, lw, lh);
      try { this.auroraBlurCtx.filter = 'blur(1.6px)'; } catch (_) {}
      this.auroraBlurCtx.drawImage(this.auroraLayer, 0, 0);
      try { this.auroraBlurCtx.filter = 'none'; } catch (_) {}
    }

    if (this.auroraBoost > 0) this.auroraBoost = Math.max(0, this.auroraBoost - 0.008);

    this.bgCtx.save();
    this.bgCtx.globalCompositeOperation = 'screen';
    this.bgCtx.imageSmoothingEnabled = true;
    this.bgCtx.drawImage(this.auroraBlur, 0, 0, lw, lh, -10, -10, this.W + 20, horizonY + 20);
    this.bgCtx.restore();
  }

  drawReindeer(ctx, rx, ry, phase, isRudolph) {
    ctx.save();
    ctx.translate(rx, ry);
    const frontLegA = Math.sin(phase) * 0.52;
    const backLegA = -Math.sin(phase + 0.7) * 0.52;
    ctx.rotate(Math.cos(phase) * 0.05);

    ctx.strokeStyle = '#7c4a21';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';

    ctx.save(); ctx.translate(-7, 3); ctx.rotate(backLegA); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-3, 9); ctx.stroke(); ctx.restore();
    ctx.save(); ctx.translate(7, 2); ctx.rotate(frontLegA); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(4, 9); ctx.stroke(); ctx.restore();

    ctx.fillStyle = '#9a5b25';
    ctx.beginPath(); ctx.ellipse(0, 0, 10.5, 4.8, -0.06, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(6, -2); ctx.lineTo(12, -10); ctx.lineTo(16, -8); ctx.lineTo(10, 2); ctx.closePath(); ctx.fill();

    ctx.fillStyle = '#a86428';
    ctx.beginPath(); ctx.ellipse(15.5, -10.5, 4.8, 3, 0.16, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = '#e5c199';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(13.5, -13); ctx.lineTo(11.5, -19.5); ctx.lineTo(9.5, -21.5);
    ctx.moveTo(11.5, -19.5); ctx.lineTo(14.5, -21.5);
    ctx.stroke();

    if (isRudolph) {
      const ng = ctx.createRadialGradient(20, -9.5, 0.5, 20, -9.5, 7);
      ng.addColorStop(0, '#ff1e42'); ng.addColorStop(1, 'rgba(255,30,66,0)');
      ctx.fillStyle = ng; ctx.beginPath(); ctx.arc(20, -9.5, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ff3b5c'; ctx.beginPath(); ctx.arc(20, -9.5, 2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  drawSantaFlight(time) {
    const scale = this.W < 640 ? 0.6 : 0.84;
    this.santa.x += this.santa.speed;
    if (this.santa.x > this.W + 320) this.santa.x = -320;

    const sy = this.H * 0.21 + Math.sin(this.santa.x * 0.004) * (this.H * 0.045);
    const tilt = Math.atan2(Math.cos(this.santa.x * 0.004) * this.H * 0.045 * 0.004, 1);

    if (Math.random() < 0.7) {
      this.santa.trail.push({
        x: this.santa.x - 36 * scale,
        y: sy + 10 * scale + (Math.random() - 0.5) * 8,
        vx: -0.6 - Math.random() * 0.6,
        vy: (Math.random() - 0.5) * 0.3,
        r: 1.2 + Math.random() * 1.8,
        life: 1
      });
    }

    for (let i = this.santa.trail.length - 1; i >= 0; i--) {
      const p = this.santa.trail[i];
      p.x += p.vx; p.y += p.vy; p.life -= 0.018;
      if (p.life <= 0) { this.santa.trail.splice(i, 1); continue; }
      this.bgCtx.fillStyle = `rgba(253,224,71,${p.life * 0.85})`;
      this.bgCtx.beginPath(); this.bgCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2); this.bgCtx.fill();
    }

    const ctx = this.bgCtx;
    ctx.save();
    ctx.translate(this.santa.x, sy);
    ctx.rotate(tilt);
    ctx.scale(scale, scale);

    const deer = [
      { x: 60, y: 3, ph: time * 0.011 },
      { x: 94, y: -2, ph: time * 0.011 + 1.1 },
      { x: 128, y: 2, ph: time * 0.011 + 2.2 },
      { x: 162, y: -3, ph: time * 0.011 + 3.3, rudolph: true }
    ];
    ctx.strokeStyle = 'rgba(253,224,71,0.72)';
    ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(14, -7);
    deer.forEach((d) => ctx.lineTo(d.x + 10, d.y - 4));
    ctx.stroke();

    deer.forEach((d) => this.drawReindeer(ctx, d.x, d.y, d.ph, !!d.rudolph));

    // Gift Sack & Santa & Sleigh
    ctx.fillStyle = '#92400e';
    ctx.beginPath(); ctx.ellipse(-20, -12, 13, 10, -0.2, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#dc2626';
    ctx.beginPath(); ctx.ellipse(2, -11, 8, 9, 0.1, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fed7aa'; ctx.beginPath(); ctx.arc(4, -22, 4.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.moveTo(2, -21); ctx.quadraticCurveTo(9, -20, 8, -14); ctx.quadraticCurveTo(3, -15, 2, -19); ctx.fill();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath(); ctx.moveTo(-1, -24); ctx.quadraticCurveTo(4, -32, -8, -27); ctx.lineTo(8, -24); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(-8.5, -27, 2.2, 0, Math.PI * 2); ctx.fill();

    // Sleigh
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(-34, 11); ctx.lineTo(22, 11); ctx.quadraticCurveTo(34, 11, 34, 1); ctx.stroke();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.moveTo(-32, -10); ctx.quadraticCurveTo(-30, 6, -16, 6); ctx.lineTo(16, 6);
    ctx.quadraticCurveTo(26, 6, 26, -7); ctx.lineTo(-8, -4); ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#fde047'; ctx.lineWidth = 1.5; ctx.stroke();

    ctx.restore();
  }

  spawnStardust(x, y, count = 2, burst = false) {
    const colors = ['#fde047', '#fef08a', '#ffffff', '#67e8f9', '#f472b6'];
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = burst ? 1.5 + Math.random() * 4.5 : 0.3 + Math.random() * 1.1;
      this.stardust.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - (burst ? 0.5 : 0.15),
        r: burst ? 1.8 + Math.random() * 2.2 : 1.1 + Math.random() * 1.5,
        life: 1,
        decay: burst ? 0.018 + Math.random() * 0.012 : 0.028,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }
  }

  triggerStarlightEffect(effectType) {
    if (effectType === 'aurora_burst') {
      this.auroraBoost = 1.25;
      this.spawnStardust(this.W * 0.5, this.H * 0.45, 45, true);
      return;
    }
    if (effectType === 'golden_sleigh') {
      this.santa.x = -120;
      this.spawnStardust(this.W * 0.35, this.H * 0.25, 35, true);
      return;
    }
    if (effectType === 'sky_lanterns') {
      for (let i = 0; i < 18; i++) {
        this.galaParticles.push({
          kind: 'lantern',
          x: this.W * (0.15 + Math.random() * 0.7),
          y: this.H + 20 + Math.random() * 160,
          vx: (Math.random() - 0.5) * 0.6,
          vy: -(1.1 + Math.random() * 1.2),
          size: 14 + Math.random() * 10,
          life: 1,
          decay: 0.0028
        });
      }
      return;
    }
    if (effectType === 'meteor_shower') {
      for (let i = 0; i < 12; i++) {
        setTimeout(() => {
          this.shootingStars.push({
            x: Math.random() * this.W * 0.8 + this.W * 0.1,
            y: Math.random() * this.H * 0.22,
            vx: 11 + Math.random() * 6,
            vy: 4 + Math.random() * 3,
            life: 1
          });
        }, i * 160);
      }
      return;
    }
    if (effectType === 'fireworks') {
      const centers = [
        [this.W * 0.28, this.H * 0.28],
        [this.W * 0.72, this.H * 0.26],
        [this.W * 0.5, this.H * 0.22]
      ];
      const palette = ['#fde047', '#f43f5e', '#38bdf8', '#34d399', '#f472b6'];
      centers.forEach(([cx, cy], idx) => {
        setTimeout(() => {
          const col = palette[idx % palette.length];
          for (let k = 0; k < 36; k++) {
            const a = (k / 36) * Math.PI * 2 + Math.random() * 0.15;
            const sp = 2 + Math.random() * 4.2;
            this.galaParticles.push({
              kind: 'spark',
              x: cx, y: cy,
              vx: Math.cos(a) * sp,
              vy: Math.sin(a) * sp,
              size: 2.2 + Math.random() * 1.8,
              color: k % 3 === 0 ? '#ffffff' : col,
              life: 1,
              decay: 0.015 + Math.random() * 0.01
            });
          }
        }, idx * 320);
      });
    }
  }

  step(time) {
    // --- LAYER 0: ARCTIC SKY ---
    const bg = this.bgCtx;
    bg.clearRect(0, 0, this.W, this.H);
    const sky = bg.createLinearGradient(0, 0, 0, this.H);
    sky.addColorStop(0, '#02050c');
    sky.addColorStop(0.6, '#051022');
    sky.addColorStop(1, '#09192e');
    bg.fillStyle = sky;
    bg.fillRect(0, 0, this.W, this.H);

    for (let i = 0; i < this.stars.length; i++) {
      const s = this.stars[i];
      const a = 0.28 + 0.72 * Math.abs(Math.sin(time * s.speed * 0.001 + s.phase));
      bg.fillStyle = `rgba(255,255,255,${a})`;
      bg.beginPath(); bg.arc(s.x, s.y, s.r, 0, Math.PI * 2); bg.fill();
    }

    this.drawAurora(time);

    if (Math.random() < 0.0032 && this.shootingStars.length < 2) {
      this.shootingStars.push({
        x: Math.random() * this.W * 0.6 + this.W * 0.1,
        y: Math.random() * this.H * 0.25 + 15,
        vx: 9 + Math.random() * 5,
        vy: 3.2 + Math.random() * 2.2,
        life: 1
      });
    }
    for (let i = this.shootingStars.length - 1; i >= 0; i--) {
      const st = this.shootingStars[i];
      const g = bg.createLinearGradient(st.x, st.y, st.x - st.vx * 12, st.y - st.vy * 12);
      g.addColorStop(0, `rgba(255,255,255,${st.life})`);
      g.addColorStop(1, 'rgba(186,230,253,0)');
      bg.strokeStyle = g;
      bg.lineWidth = 2;
      bg.beginPath(); bg.moveTo(st.x, st.y); bg.lineTo(st.x - st.vx * 12, st.y - st.vy * 12); bg.stroke();
      st.x += st.vx; st.y += st.vy; st.life -= 0.024;
      if (st.life <= 0) this.shootingStars.splice(i, 1);
    }

    if (this.perf !== 'lite') this.drawSantaFlight(time);

    // --- LAYER 3: FOREGROUND SNOW, BUTTERFLIES, STARDUST & GALA FX ---
    const fx = this.fxCtx;
    fx.clearRect(0, 0, this.W, this.H);

    const wind = 0.55 + Math.sin(time * 0.0005) * 0.45;
    const cx = this.W * 0.5;
    const cy = this.H * 0.48;

    for (let i = 0; i < this.crystalSnow.length; i++) {
      const s = this.crystalSnow[i];
      const dx = s.x - cx, dy = s.y - cy;
      const dist = Math.hypot(dx, dy);
      let swX = 0, swY = 0;
      const r = Math.min(this.W, this.H) * 0.34;
      if (dist < r && dist > 12) {
        const str = (1 - dist / r) * 0.65;
        swX = (-dy / dist) * str;
        swY = (dx / dist) * str * 0.18;
      }
      s.x += s.vxBase * wind + Math.sin(time * 0.001 + s.sway) * 0.5 + swX;
      s.y += s.vy + swY;
      s.rot += s.rotSpeed;
      s.tumble += 0.018;
      if (s.y > this.H + s.size) { s.y = -s.size; s.x = Math.random() * this.W; }
      if (s.x > this.W + s.size) s.x = -s.size;
      if (s.x < -s.size) s.x = this.W + s.size;

      fx.save();
      fx.translate(s.x, s.y);
      fx.rotate(s.rot);
      fx.scale(0.45 + 0.55 * Math.abs(Math.cos(s.tumble)), 1);
      fx.globalAlpha = s.alpha;
      fx.drawImage(this.snowSprites[s.spriteIdx], -s.size / 2, -s.size / 2, s.size, s.size);
      fx.restore();
    }

    // Glowing Particle Butterflies
    if (this.perf !== 'lite') {
      this.butterflies.forEach((b) => {
        b.angle += b.speed;
        b.wingPhase += b.wingSpeed;
        const bx = cx + Math.cos(b.angle) * Math.min(b.orbitX, this.W * 0.38);
        const by = cy + b.yOffset + Math.sin(b.angle * 1.4) * Math.min(b.orbitY, this.H * 0.22);
        const flap = Math.max(0.24, Math.abs(Math.cos(b.wingPhase)));
        fx.save();
        fx.translate(bx, by);
        fx.rotate(Math.sin(b.angle) * 0.3);
        fx.fillStyle = b.color;
        fx.shadowColor = b.color;
        fx.shadowBlur = 8;
        for (const side of [-1, 1]) {
          for (let t = 0; t <= Math.PI; t += 0.45) {
            fx.beginPath(); fx.arc(side * Math.sin(t) * b.size * flap, -Math.sin(t * 2) * b.size * 0.5, 1.2, 0, Math.PI * 2); fx.fill();
            fx.beginPath(); fx.arc(side * Math.sin(t) * b.size * 0.7 * flap, Math.sin(t) * b.size * 0.55, 1.0, 0, Math.PI * 2); fx.fill();
          }
        }
        fx.restore();
      });
    }

    // Starlight Gala Panoramic Particles
    for (let i = this.galaParticles.length - 1; i >= 0; i--) {
      const gp = this.galaParticles[i];
      gp.x += gp.vx;
      gp.y += gp.vy;
      if (gp.kind === 'spark') gp.vy += 0.045;
      gp.life -= gp.decay;
      if (gp.life <= 0) { this.galaParticles.splice(i, 1); continue; }

      fx.save();
      fx.globalAlpha = Math.min(1, gp.life);
      if (gp.kind === 'lantern') {
        const lg = fx.createRadialGradient(gp.x, gp.y, 2, gp.x, gp.y, gp.size * 1.6);
        lg.addColorStop(0, '#fffbeb');
        lg.addColorStop(0.35, 'rgba(251,146,60,0.85)');
        lg.addColorStop(1, 'rgba(234,88,12,0)');
        fx.fillStyle = lg;
        fx.beginPath(); fx.arc(gp.x, gp.y, gp.size * 1.6, 0, Math.PI * 2); fx.fill();
        fx.fillStyle = '#fb923c';
        fx.beginPath(); fx.roundRect(gp.x - gp.size * 0.35, gp.y - gp.size * 0.48, gp.size * 0.7, gp.size * 0.9, 4); fx.fill();
        fx.fillStyle = '#fef08a';
        fx.beginPath(); fx.arc(gp.x, gp.y + gp.size * 0.15, gp.size * 0.22, 0, Math.PI * 2); fx.fill();
      } else {
        fx.fillStyle = gp.color;
        fx.shadowColor = gp.color;
        fx.shadowBlur = 10;
        fx.beginPath(); fx.arc(gp.x, gp.y, gp.size, 0, Math.PI * 2); fx.fill();
      }
      fx.restore();
    }

    // Cursor / Click Stardust
    for (let i = this.stardust.length - 1; i >= 0; i--) {
      const d = this.stardust[i];
      d.x += d.vx; d.y += d.vy; d.vy += 0.02; d.life -= d.decay;
      if (d.life <= 0) { this.stardust.splice(i, 1); continue; }
      fx.save();
      fx.globalAlpha = d.life;
      fx.fillStyle = d.color;
      fx.shadowColor = d.color;
      fx.shadowBlur = 8;
      fx.beginPath(); fx.arc(d.x, d.y, d.r, 0, Math.PI * 2); fx.fill();
      fx.restore();
    }
  }
}
