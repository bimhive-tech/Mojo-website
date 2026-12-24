(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
const rootStyle = getComputedStyle(document.documentElement);
const cssUrl = name => { const v = rootStyle.getPropertyValue(name).trim(); const m = v.match(/^url\(["']?(.+?)["']?\)$/); return m ? m[1] : null; };
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[(Math.random() * a.length) | 0];

/* ================= wardrobe ================= */
const LOOK_KEY = 'mojo-look';
const WARD = {
  hat: [['hat_none', 'None'], ['hat_grad', 'Grad cap'], ['hat_chef', 'Chef\'s hat'], ['hat_crown', 'Crown'], ['hat_party', 'Party hat'], ['hat_beanie', 'Beanie'], ['hat_headphones', 'Headphones'], ['hat_poop', 'Questionable']],
  outfit: [['outfit_none', 'None'], ['outfit_suit', 'Suit'], ['outfit_lab', 'Lab coat'], ['outfit_worker', 'Site vest'], ['outfit_bowtie', 'Bow tie'], ['outfit_cape', 'Cape']],
  color: [['color_gold', 'Gold'], ['color_amber', 'Honey'], ['color_mint', 'Mint'], ['color_sky', 'Sky'], ['color_rose', 'Rose'], ['color_obsidian', 'Obsidian'], ['color_diamond', 'Diamond']],
  face: [['face_default', 'Default'], ['face_cool', 'Cool'], ['face_wink', 'Wink'], ['face_stars', 'Stars'], ['face_hearts', 'Hearts'], ['face_angry', 'Angry']],
  trail: [['trail_none', 'Dust'], ['trail_sparkles', 'Sparkles'], ['trail_bubbles', 'Bubbles'], ['trail_bees', 'Bees'], ['trail_rainbow', 'Rainbow']]
};
const look = Object.assign({ hat: 'hat_none', outfit: 'outfit_none', color: 'color_gold', face: 'face_default', trail: 'trail_sparkles' }, store.get(LOOK_KEY, {}));
const nameOf = (cat, id) => (WARD[cat].find(x => x[0] === id) || [id, id])[1];
const baseVar = (c = look.color, f = look.face) => `var(--w-${c}__${f})`;
let lookChanged = () => {};

/* trail particles shared by wardrobe previews and the game */
const TRAIL = {
  spawn(list, id, x, y, vx, vy) {
    if (id === 'trail_sparkles') list.push({ k: 's', x: x + rnd(-6, 6), y: y + rnd(-10, 6), a: 0, life: 0.7, r: rnd(3, 5) });
    else if (id === 'trail_bubbles') list.push({ k: 'b', x: x + rnd(-6, 6), y: y + rnd(-8, 6), a: 0, life: 1.1, r: rnd(2.5, 5.5), vy: rnd(-40, -18) });
    else if (id === 'trail_bees') { if (Math.random() < 0.35) list.push({ k: 'e', x: x + rnd(-14, 14), y: y + rnd(-18, 4), a: 0, life: 1.4, ph: rnd(0, 6) }); }
    else if (id === 'trail_rainbow') list.push({ k: 'r', x, y: y - 12, a: 0, life: 0.55 });
    else if (Math.random() < 0.5 && Math.abs(vx) > 120 && vy === 0) list.push({ k: 'd', x: x + rnd(-4, 4), y, a: 0, life: 0.45, r: rnd(3, 6), vx: -vx * 0.05 });
  },
  step(list, dt) { for (let i = list.length - 1; i >= 0; i--) { const p = list[i]; p.a += dt; if (p.vy) p.y += p.vy * dt; if (p.vx) p.x += p.vx * dt; if (p.k === 'e') { p.x += Math.cos(p.a * 9 + p.ph) * 40 * dt; p.y += Math.sin(p.a * 7 + p.ph) * 30 * dt - 10 * dt; } if (p.a > p.life) list.splice(i, 1); } },
  draw(c, list) {
    const rb = ['#FF5A5A', '#FFB23F', '#FFE14D', '#5BD17A', '#4FA3FF', '#9D6BFF'];
    for (const p of list) {
      const u = 1 - p.a / p.life;
      if (p.k === 's') { c.strokeStyle = `rgba(245,160,0,${u})`; c.lineWidth = 1.6; const r = p.r * (0.6 + u * 0.4); c.beginPath(); c.moveTo(p.x - r, p.y); c.lineTo(p.x + r, p.y); c.moveTo(p.x, p.y - r); c.lineTo(p.x, p.y + r); c.stroke(); }
      else if (p.k === 'b') { c.strokeStyle = `rgba(58,155,240,${u})`; c.lineWidth = 1.2; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 6.28); c.stroke(); c.fillStyle = `rgba(255,255,255,${u * 0.7})`; c.beginPath(); c.arc(p.x - p.r * 0.35, p.y - p.r * 0.35, p.r * 0.25, 0, 6.28); c.fill(); }
      else if (p.k === 'e') { c.save(); c.globalAlpha = Math.min(1, u * 1.4); c.translate(p.x, p.y); c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(-1, -4, 3, 2, -0.5, 0, 6.28); c.ellipse(2, -4, 3, 2, 0.5, 0, 6.28); c.fill(); c.fillStyle = '#FFC93C'; c.beginPath(); c.ellipse(0, 0, 5, 3.4, 0, 0, 6.28); c.fill(); c.fillStyle = '#1E1D22'; c.fillRect(-1.6, -3.2, 1.4, 6.4); c.fillRect(1.4, -3.2, 1.4, 6.4); c.restore(); }
      else if (p.k === 'r') { for (let j = 0; j < rb.length; j++) { c.fillStyle = rb[j]; c.globalAlpha = u * 0.85; c.fillRect(p.x - 3, p.y + j * 3.2, 6, 3.4); } c.globalAlpha = 1; }
      else if (p.k === 'd') { c.fillStyle = `rgba(160,140,110,${u * 0.5})`; c.beginPath(); c.arc(p.x, p.y - 3, p.r * (1.4 - u * 0.5), 0, 6.28); c.fill(); }
    }
  }
};

(function wardrobe(){
  const items = $('#items'), doll = $('#doll');
  let tab = 'hat';
  function apply(pop) {
    $('#dollBase').style.backgroundImage = baseVar();
    $('#dollOutfit').style.backgroundImage = look.outfit === 'outfit_none' ? 'none' : `var(--w-${look.outfit})`;
    $('#dollHat').style.backgroundImage = look.hat === 'hat_none' ? 'none' : `var(--w-${look.hat})`;
    const bits = [nameOf('color', look.color)]; if (look.hat !== 'hat_none') bits.push(nameOf('hat', look.hat)); if (look.outfit !== 'outfit_none') bits.push(nameOf('outfit', look.outfit)); bits.push(nameOf('face', look.face) + ' face'); bits.push(nameOf('trail', look.trail) + ' trail');
    $('#dollLabel').textContent = bits.join(' · ');
    if (pop && !reduce) { doll.classList.remove('pop'); void doll.offsetWidth; doll.classList.add('pop'); }
    store.set(LOOK_KEY, look); lookChanged();
  }
  const previews = [];
  function render() {
    items.innerHTML = ''; previews.length = 0;
    items.setAttribute('aria-labelledby', 'tab-' + tab);
    for (const [id, label] of WARD[tab]) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'item'; b.setAttribute('aria-pressed', String(look[tab] === id));
      if (tab === 'trail') { const c = document.createElement('canvas'); c.width = 124; c.height = 124; b.appendChild(c); previews.push({ c, id, list: [], t: Math.random() * 3 }); }
      else {
        const i = document.createElement('i'); let bg;
        if (tab === 'hat') bg = (id === 'hat_none' ? '' : `var(--w-${id}), `) + baseVar('color_gold', 'face_default');
        else if (tab === 'outfit') bg = (id === 'outfit_none' ? '' : `var(--w-${id}), `) + baseVar('color_gold', 'face_default');
        else if (tab === 'color') bg = baseVar(id, look.face);
        else bg = baseVar(look.color, id);
        i.style.backgroundImage = bg; b.appendChild(i);
      }
      const s = document.createElement('span'); s.textContent = label; b.appendChild(s);
      b.addEventListener('click', () => { look[tab] = id; render(); apply(true); items.querySelector('[aria-pressed=true]').focus({preventScroll:true}); });
      items.appendChild(b);
    }
    animateTrails();
  }
  const tabs = $$('.tab');
  tabs.forEach((t, i) => {
    t.tabIndex = i ? -1 : 0;
    t.setAttribute('aria-controls','items');
    t.addEventListener('click', () => {
      tab = t.dataset.tab;
      tabs.forEach(x => {
        x.tabIndex = x === t ? 0 : -1;
        x.setAttribute('aria-selected', String(x === t));
      });
      render();
    });
    t.onkeydown = e => {
      if (!['ArrowLeft','ArrowRight'].includes(e.key)) return;
      e.preventDefault();
      const next = tabs[(i + (e.key === 'ArrowLeft' ? -1 : 1) + tabs.length) % tabs.length];
      next.click();
      next.focus();
    };
  });
  $('#gradPreset').addEventListener('click', () => { Object.assign(look, { hat: 'hat_grad', outfit: 'outfit_suit', face: 'face_stars', color: 'color_gold', trail: 'trail_sparkles' }); render(); apply(true); });
  $('#randLook').addEventListener('click', () => { for (const k of Object.keys(WARD)) look[k] = pick(WARD[k])[0]; render(); apply(true); });
  // animate trail previews
  let last = 0, vis = false, previewFrame = 0;
  function animateTrails() {
    cancelAnimationFrame(previewFrame);
    if (vis && previews.length) previewFrame = requestAnimationFrame(loop);
  }
  new IntersectionObserver(es => { vis = es[0].isIntersecting; animateTrails(); }).observe(items);
  function loop(t) {
    if (!vis) return; const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
    for (const p of previews) {
      p.t += dt; const c = p.c.getContext('2d'); c.clearRect(0, 0, 124, 124);
      const x = 62 + Math.cos(p.t * 2.2) * 38, y = 70 + Math.sin(p.t * 4.4) * 22;
      if (!reduce) TRAIL.spawn(p.list, p.id === 'trail_none' ? 'trail_dust_preview' : p.id, x, y + 10, 200, 0);
      if (p.id === 'trail_none' && Math.random() < 0.3) p.list.push({ k: 'd', x: x + rnd(-4, 4), y: y + 14, a: 0, life: 0.5, r: rnd(3, 6) });
      TRAIL.step(p.list, dt); TRAIL.draw(c, p.list);
      c.fillStyle = '#EBD07E'; c.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 180 * (60 * i - 90); const px = x + 9 * Math.cos(a), py = y + 9 * Math.sin(a); i ? c.lineTo(px, py) : c.moveTo(px, py); } c.closePath(); c.fill();
    }
    if (!reduce) previewFrame = requestAnimationFrame(loop);
  }
  render(); apply(false);
})();

/* ================= Mojo Climb ================= */
(function climb(){
  const cv = $('#game'), ctx = cv.getContext('2d'), screen = $('#screen');
  const W = 360, WALL = 18, GAP = 64, BODY = 30;
  const GRAV = 2050, ACC_G = 2300, ACC_A = 1150, MAXV = 440, FRIC = 3800;
  const ZONES = [['Gold', '#8FD3FF', '#EBD07E'], ['Honey', '#FFC77A', '#FFC77A'], ['Mint', '#9FE3C3', '#BDEBD5'], ['Sky', '#A9D4FF', '#BFE0FF'], ['Rose', '#FFC2D2', '#FFD3DD'], ['Obsidian', '#6E6E80', '#8A8A98'], ['Diamond', '#BDE6FA', '#D3EEFB']];
  let viewH = 520, scale = 1, dpr = 1;
  let S = null, keys = { left: false, right: false, jump: false }, running = false, paused = false, raf = 0, lastT = 0;
  let best = store.get('mojo-climb-best', 0) | 0, sound = store.get('mojo-climb-sound', false);
  const trail = [];
  /* sprite from the wardrobe */
  let sprite = null, spriteReady = false;
  function buildSprite() {
    const srcs = [cssUrl(`--w-${look.color}__${look.face}`)];
    if (look.outfit !== 'outfit_none') srcs.push(cssUrl(`--w-${look.outfit}`));
    if (look.hat !== 'hat_none') srcs.push(cssUrl(`--w-${look.hat}`));
    const imgs = srcs.filter(Boolean).map(s => { const im = new Image(); im.src = s; return im; });
    Promise.all(imgs.map(im => im.decode ? im.decode().catch(() => {}) : Promise.resolve())).then(() => {
      const c = document.createElement('canvas'); c.width = 340; c.height = 401; const g = c.getContext('2d');
      for (const im of imgs) g.drawImage(im, 0, 0);
      sprite = c; spriteReady = true; if (!running) drawFrame();
    });
  }
  lookChanged = buildSprite; buildSprite();

  function plat(f) {
    if (S.plats.has(f)) return S.plats.get(f);
    let p;
    if (f === 0 || f % 50 === 0) p = { x: WALL, w: W - 2 * WALL, f };
    else { const wmax = Math.max(70, 190 - f * 0.45), wmin = Math.max(56, 110 - f * 0.4); const w = rnd(wmin, wmax); p = { x: WALL + rnd(0, W - 2 * WALL - w), w, f }; }
    S.plats.set(f, p); return p;
  }
  function fresh() {
    return { plats: new Map(), px: W / 2, py: 0, vx: 0, vy: 0, onGround: true, floorOn: 0, jumpFrom: 0, maxFloor: 0, camY: -viewH + 90, camV: 0,
      elapsed: 0, started: false, level: 0, score: 0, bonus: 0, comboCount: 0, comboFloors: 0, comboTimer: 0, jumpBuffer: 0,
      spin: 0, spinning: false, spinDir: 1, squash: 0, banner: '', bannerT: 0, zone: 0, face: 1 };
  }
  function fit() {
    const r = screen.getBoundingClientRect(); const cssW = Math.max(240, r.width);
    const cssH = Math.min(Math.round(cssW * 1.42), Math.max(420, Math.round(innerHeight * 0.72)), 600);
    dpr = Math.min(2, devicePixelRatio || 1); scale = cssW / W; viewH = cssH / scale;
    cv.style.height = cssH + 'px'; cv.width = Math.round(cssW * dpr); cv.height = Math.round(cssH * dpr);
    if (S && !S.started) S.camY = -viewH + 90;
    drawFrame();
  }
  /* sound */
  let ac = null;
  function blip(kind) {
    if (!sound) return;
    try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.connect(g); g.connect(ac.destination);
    const set = { jump: [520, 760, 0.09, 'square'], bigjump: [440, 1180, 0.16, 'square'], land: [180, 120, 0.05, 'triangle'], combo: [660, 1320, 0.22, 'sawtooth'], faster: [300, 600, 0.25, 'triangle'], gameover: [400, 90, 0.5, 'sawtooth'], zone: [520, 1560, 0.35, 'triangle'] }[kind];
    if (!set) return; o.type = set[3]; o.frequency.setValueAtTime(set[0], t); o.frequency.exponentialRampToValueAtTime(set[1], t + set[2]);
    g.gain.setValueAtTime(0.06, t); g.gain.exponentialRampToValueAtTime(0.0001, t + set[2] + 0.04); o.start(t); o.stop(t + set[2] + 0.05);
  }
  function setSound(v) { sound = v; store.set('mojo-climb-sound', v); $('#soundBtn').textContent = v ? 'Sound on (M)' : 'Sound off (M)'; }
  setSound(sound);
  $('#soundBtn').addEventListener('click', () => setSound(!sound));

  function banner(t) { S.banner = t; S.bannerT = 1.4; }
  function endCombo() {
    if (S.comboCount >= 2) { const b = S.comboFloors * S.comboFloors; S.score += b; S.bonus += b; banner(`Combo x${S.comboFloors}  +${b}`); blip('combo'); }
    S.comboCount = 0; S.comboFloors = 0; S.comboTimer = 0;
  }
  function land(f) {
    S.squash = 1; blip('land');
    const jumped = f - S.jumpFrom;
    if (f > S.maxFloor) { S.score += (f - S.maxFloor) * 10; S.maxFloor = f; const z = Math.min(ZONES.length - 1, Math.floor(f / 50)); if (z !== S.zone) { S.zone = z; banner(ZONES[z][0] + ' zone'); blip('zone'); } }
    if (jumped >= 2) { S.comboCount++; S.comboFloors += jumped; S.comboTimer = 3; if (S.comboCount >= 2) banner('Combo x' + S.comboFloors); }
    else if (jumped >= 0) endCombo();
    S.floorOn = f; S.spinning = false; S.spin = 0;
  }
  function update(dt) {
    S.elapsed += dt;
    const dir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    if (dir) {
      const turning = S.vx !== 0 && Math.sign(dir) !== Math.sign(S.vx);
      S.vx += dir * ((S.onGround ? ACC_G : ACC_A) + (turning && S.onGround ? FRIC : 0)) * dt; S.face = dir;
    } else if (S.onGround) { const d = FRIC * dt; S.vx = Math.abs(S.vx) <= d ? 0 : S.vx - Math.sign(S.vx) * d; }
    S.vx = Math.max(-MAXV, Math.min(MAXV, S.vx));
    S.jumpBuffer -= dt;
    if (keys.jump) S.jumpBuffer = Math.max(S.jumpBuffer, 0.0);
    if (S.jumpBuffer > 0 && S.onGround) {
      S.vy = -(650 + 0.62 * Math.abs(S.vx)); S.onGround = false; S.jumpFrom = S.floorOn; S.jumpBuffer = 0; S.started = true;
      const big = Math.abs(S.vx) > 300; if (big) { S.spinning = true; S.spinDir = Math.sign(S.vx) || 1; } blip(big ? 'bigjump' : 'jump');
    }
    if (!S.onGround) S.vy += GRAV * dt;
    const oldY = S.py;
    S.px += S.vx * dt; S.py += S.vy * dt;
    const lo = WALL + BODY / 2, hi = W - WALL - BODY / 2;
    if (S.px < lo) { S.px = lo; if (S.vx < 0) S.vx = -S.vx * 0.92; }
    if (S.px > hi) { S.px = hi; if (S.vx > 0) S.vx = -S.vx * 0.92; }
    if (S.vy >= 0) {
      const f0 = Math.max(0, Math.floor(-oldY / GAP)), f1 = Math.max(0, Math.floor(-S.py / GAP) - 1);
      let landed = false;
      for (let f = f0; f >= Math.max(0, f1); f--) {
        const p = plat(f), y = -f * GAP;
        if (oldY <= y + 0.5 && S.py >= y && S.px >= p.x - 8 && S.px <= p.x + p.w + 8) { S.py = y; S.vy = 0; if (!S.onGround) { S.onGround = true; land(f); } landed = true; break; }
      }
      if (!landed && S.onGround) { const p = plat(S.floorOn); if (S.px < p.x - 8 || S.px > p.x + p.w + 8) { S.onGround = false; S.jumpFrom = S.floorOn; } }
    }
    if (S.spinning) S.spin += S.spinDir * dt * 10.5;
    S.squash = Math.max(0, S.squash - dt * 5);
    if (S.comboTimer > 0) { S.comboTimer -= dt; if (S.comboTimer <= 0) endCombo(); }
    if (S.bannerT > 0) S.bannerT -= dt;
    // camera
    if (S.started) {
      const lvl = Math.floor(S.elapsed / 30);
      if (lvl > S.level) { S.level = lvl; banner('Faster!'); blip('faster'); }
      const speed = 34 + S.level * 22;
      S.camY -= speed * dt;
      const top = S.camY + viewH * 0.32; if (S.py - 40 < top) S.camY -= (top - (S.py - 40)) * Math.min(1, dt * 6);
    }
    for (let f = Math.floor(-S.camY / GAP) + 2; f >= 0 && f > Math.floor(-(S.camY + viewH) / GAP) - 2; f--) plat(f);
    if (Math.random() < 0.9) TRAIL.spawn(trail, look.trail, S.px, S.py - 6, S.vx, S.onGround ? 0 : S.vy);
    TRAIL.step(trail, dt);
    if (S.py > S.camY + viewH + 40) gameOver();
    $('#hudFloor').textContent = S.maxFloor; $('#hudScore').textContent = S.score;
  }
  /* drawing */
  const hexTile = (() => { const c = document.createElement('canvas'); c.width = 36; c.height = 62; const g = c.getContext('2d'); g.fillStyle = '#B48F3A'; g.fillRect(0, 0, 36, 62); g.strokeStyle = '#8A6B26'; g.lineWidth = 2; const R = 12;
    const hp = (x, y) => { g.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 180 * (60 * i); const px = x + R * Math.cos(a), py = y + R * Math.sin(a); i ? g.lineTo(px, py) : g.moveTo(px, py); } g.closePath(); g.fillStyle = '#D9B65C'; g.fill(); g.stroke(); };
    hp(0, 0); hp(36, 0); hp(18, 31 - 10.4 + 10.4); hp(0, 62); hp(36, 62); return c; })();
  let wallPat = null;
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function drawFrame() {
    if (!S) S = fresh();
    ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);
    const z = ZONES[S.zone];
    const bg = ctx.createLinearGradient(0, 0, 0, viewH); bg.addColorStop(0, z[1]); bg.addColorStop(1, '#FFF8E1'); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, viewH);
    // backdrop hexes (parallax)
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 1; const R = 22, dx = R * Math.sqrt(3), dy = R * 1.5, off = (-S.camY * 0.4) % (dy * 2);
    for (let row = -2; row * dy < viewH + dy * 2; row++) { const y = row * dy + off; for (let x = (row & 1) ? dx / 2 : 0; x < W + dx; x += dx) { ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 180 * (60 * i - 90); const px = x + (R - 2) * Math.cos(a), py = y + (R - 2) * Math.sin(a); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.closePath(); ctx.stroke(); } }
    ctx.restore();
    // platforms
    const fTop = Math.floor(-S.camY / GAP) + 1, fBot = Math.max(0, Math.floor(-(S.camY + viewH) / GAP) - 1);
    ctx.font = '600 10px "JetBrains Mono", Consolas, monospace'; ctx.textBaseline = 'middle';
    for (let f = fTop; f >= fBot; f--) {
      const p = plat(f), y = -f * GAP - S.camY; const mile = f % 50 === 0;
      ctx.fillStyle = 'rgba(0,0,0,.25)'; rr(p.x + 4, y + 6, p.w, 12, 6); ctx.fill();
      const g = ctx.createLinearGradient(0, y, 0, y + 14); g.addColorStop(0, mile ? '#FFF1BF' : '#F2DA8E'); g.addColorStop(0.5, mile ? z[2] : '#D9B65C'); g.addColorStop(1, '#9C7A2C');
      ctx.fillStyle = g; rr(p.x, y, p.w, 13, 6); ctx.fill(); ctx.strokeStyle = '#8A6B26'; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(p.x + 8, y + 2.5, Math.max(0, p.w - 16), 1.5);
      if (f % 10 === 0 && f > 0) { ctx.fillStyle = '#2B2418'; ctx.textAlign = 'center'; ctx.fillText(String(f), p.x + p.w / 2, y + 7); }
      if (f % 5 === 0) { ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(42,31,20,.55)'; ctx.fillText(`L${String(f).padStart(2, '0')}  +${(f * 3.5).toFixed(2)}`, WALL + 6, y - 9); }
    }
    // walls
    if (!wallPat) wallPat = ctx.createPattern(hexTile, 'repeat');
    ctx.save(); const wo = (-S.camY) % 62; ctx.translate(0, wo); ctx.fillStyle = wallPat; ctx.fillRect(0, -62, WALL, viewH + 124); ctx.fillRect(W - WALL, -62, WALL, viewH + 124); ctx.restore();
    ctx.fillStyle = 'rgba(120,70,0,.18)'; ctx.fillRect(WALL, 0, 3, viewH); ctx.fillRect(W - WALL - 3, 0, 3, viewH);
    // trail + Mojo
    ctx.save(); ctx.translate(0, -S.camY); TRAIL.draw(ctx, trail); ctx.restore();
    const mx = S.px, my = S.py - S.camY;
    if (sprite) {
      // the picture has room over him for the tallest hat: he himself is 50 high in it, and turns about his middle
      const hgt = 59, wid = hgt * 340 / 401, mid = 22.5, sq = S.squash * 0.18;
      ctx.save(); ctx.translate(mx, my); if (S.spinning) { ctx.translate(0, -mid); ctx.rotate(S.spin); ctx.translate(0, mid); }
      ctx.scale((S.face < 0 ? -1 : 1) * (1 + sq), 1 - sq);
      ctx.drawImage(sprite, -wid / 2, -hgt + 2, wid, hgt); ctx.restore();
    } else { ctx.fillStyle = '#EBD07E'; ctx.beginPath(); ctx.arc(mx, my - 15, 15, 0, 6.28); ctx.fill(); }
    // banner
    if (S.bannerT > 0 && S.banner) {
      const a = Math.min(1, S.bannerT * 2); ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.font = '800 26px "Bricolage Grotesque", "Segoe UI", sans-serif';
      ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(20,17,13,.85)'; ctx.strokeText(S.banner, W / 2, viewH * 0.34); ctx.fillStyle = '#FFE14D'; ctx.fillText(S.banner, W / 2, viewH * 0.34); ctx.restore();
    }
    // speed lines bottom danger hint
    if (S.started) { const g2 = ctx.createLinearGradient(0, viewH - 40, 0, viewH); g2.addColorStop(0, 'rgba(229,72,77,0)'); g2.addColorStop(1, 'rgba(229,72,77,.22)'); ctx.fillStyle = g2; ctx.fillRect(0, viewH - 40, W, 40); }
  }
  function loop(t) {
    raf = 0; if (!running || paused) return;
    const dt = Math.min(0.033, (t - (lastT || t)) / 1000); lastT = t;
    if (dt > 0) update(dt);
    if (running) drawFrame();
    raf = requestAnimationFrame(loop);
  }
  function show(id) { ['ovStart', 'ovPause', 'ovOver'].forEach(x => { $('#' + x).hidden = x !== id; }); }
  function start() { S = fresh(); S.camY = -viewH + 90; trail.length = 0; running = true; paused = false; show(null); lastT = 0; screen.focus({ preventScroll: true }); if (!raf) raf = requestAnimationFrame(loop); }
  function pause(v) { if (!running) return; paused = v; show(v ? 'ovPause' : null); if (!v) { lastT = 0; screen.focus({ preventScroll: true }); if (!raf) raf = requestAnimationFrame(loop); } }
  function gameOver() {
    running = false; endCombo(); blip('gameover');
    const isBest = S.score > best; if (isBest) { best = S.score; store.set('mojo-climb-best', best); }
    $('#overLine').textContent = `${S.score} points, floor ${S.maxFloor}`;
    $('#overSub').textContent = isBest ? 'New best! Mojo is unbearable about it.' : pick(['Mojo believes in you.', 'Bounce off the walls. Trust me.', 'Run faster, jump higher.', 'Even graduates fall sometimes.']);
    updBest(); show('ovOver'); drawFrame();
  }
  function updBest() { $('#bestHud').textContent = 'Best in this browser: ' + best; $('#bestLine').textContent = best ? 'Your best: ' + best : ''; }
  updBest();
  $('#playBtn').addEventListener('click', start); $('#againBtn').addEventListener('click', start); $('#resumeBtn').addEventListener('click', () => pause(false));
  const map = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Space: 'jump', ArrowUp: 'jump', KeyW: 'jump' };
  let inView = false;
  new IntersectionObserver(es => { inView = es[0].isIntersecting; if (!inView && running && !paused) pause(true); }, { threshold: 0.35 }).observe(screen);
  addEventListener('keydown', e => {
    if (!inView) return;
    if (e.code === 'KeyM' && !e.ctrlKey && !e.metaKey) { setSound(!sound); return; }
    if (e.code === 'Escape' && running) { pause(!paused); e.preventDefault(); return; }
    const k = map[e.code]; if (!k) return;
    if (!running) { if (k === 'jump' && document.activeElement === screen) { e.preventDefault(); start(); } return; }
    if (paused) { if (k === 'jump') { e.preventDefault(); pause(false); } return; }
    e.preventDefault(); if (k === 'jump' && !keys.jump) S.jumpBuffer = 0.14; keys[k] = true;
  });
  addEventListener('keyup', e => { const k = map[e.code]; if (k) keys[k] = false; });
  addEventListener('blur', () => { keys = { left: false, right: false, jump: false }; if (running && !paused) pause(true); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && running && !paused) pause(true); });
  $$('.pad').forEach(b => {
    const k = b.dataset.k;
    const down = e => { e.preventDefault(); b.classList.add('on'); if (!running) { start(); return; } if (paused) pause(false); if (k === 'jump') S.jumpBuffer = 0.14; keys[k] = true; };
    const up = e => { e.preventDefault(); b.classList.remove('on'); keys[k] = false; };
    b.addEventListener('pointerdown', down); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('pointerleave', up);
  });
  addEventListener('resize', fit); fit();
})();

})();
