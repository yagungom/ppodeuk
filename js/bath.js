// 목욕탕 놀이 화면: 손님 입장 → 문질러 씻기기 → 배에 알파벳 → 물 붓기 → 푸르르르 → 탕에 풍덩
//  state: title · enter · scrub · rinse · shake · show · leave · choose · party · idle
import { BOX, BELLY, drawFace, drawTowel, eyesOf } from './draw-animal.js';
import { Dirt, bodyCanvas } from './dirt.js';
import * as S from './scenery.js';
import { handsFrom } from './vision.js';
import { Juice } from './juice.js';

const TAU = Math.PI * 2, FEET = 645;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, k) => a + (b - a) * k;
const ease = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3), back = (t) => { t = clamp(t, 0, 1); const q = t - 1; return 1 + 2.7 * q * q * q + 1.7 * q * q; };
const pick = (a) => a[Math.floor(Math.random() * a.length)];

// 놀이 기준값 (실제 거실에서 맞춰 볼 숫자들)
export const RULES = {
  normal: { touchR: 64, handR: 84, power: 0.13, handPower: 0.17, clean: 0.92, pours: 2, liftScrub: 1.05, liftRinse: 0.7 },
  baby: { touchR: 100, handR: 125, power: 0.34, handPower: 0.4, clean: 0.6, pours: 1, liftScrub: 1.0, liftRinse: 0.45 },
  rubSpeed: 0.22,      // 손이 이만큼은 움직여야 문지르기 (동물 키 / 초)
  holdMs: 220,         // 두 팔을 이만큼 들고 있으면 바가지가 들림
};

export class Bath {
  constructor(canvas, handsCanvas, cb = {}) {
    this.cv = canvas; this.ctx = canvas.getContext('2d'); this.hc = handsCanvas; this.hctx = handsCanvas.getContext('2d'); this.cb = cb;
    this.state = 'idle'; this.t = 0; this.st = 0; this.last = performance.now();
    this.brushes = new Map(); this.hands = []; this.people = 0; this.vision = null; this.visionSeq = -1;
    this.parts = []; this.pops = []; this.bubbles = []; this.lens = []; this.tub = []; this.party = []; this.trio = [];
    this.baby = false; this.input = 'touch'; this.raise = new Map(); this.bg = null; this.bgKey = '';
    this.bucket = { mode: 'rest', x: 0, y: 0, fill: 1, tilt: 0, t: 0 };
    this.juice = new Juice({ ink: S.INK }); // 깨끗해지는 순간 손맛 (js/juice.js)
    this.logo = null; this.titleRect = null;
    this.resize(); addEventListener('resize', () => this.resize());
    this._bind(); requestAnimationFrame((t) => this._frame(t));
  }
  get R() { return this.baby ? RULES.baby : RULES.normal; }
  setState(s) { this.state = s; this.st = 0; this.cb.onState?.(s); }

  // ── 크기·자리 ──
  resize() {
    this.dpr = Math.min(2, devicePixelRatio || 1); this.W = innerWidth; this.H = innerHeight;
    for (const c of [this.cv, this.hc]) { c.width = Math.round(this.W * this.dpr); c.height = Math.round(this.H * this.dpr); }
    this.layout(); this.bgKey = ''; this.logo = null;
  }
  layout() {
    const { W, H } = this, land = this.land = W >= H * 1.05;
    if (land) {
      this.k = Math.min(H * 0.82 / 745, W * 0.5 / 700); this.feet = H * 0.965; this.floorY = H * 0.75; this.rim = H * 0.57; this.tubH = H * 0.18;
      this.k2 = Math.min(H * 0.00058, W * 0.00034); this.rest = { x: W - H * 0.23, y: H * 0.85, r: H * 0.105 };
      const side = (W - 520 * this.k) / 2, xs = [0.72, 0.42, 0.13];
      this.slots = xs.flatMap((q) => [side * q, W - side * q]);
    } else {
      this.k = Math.min(W * 0.98 / 700, H * 0.5 / 745); this.feet = H * 0.83; this.floorY = H * 0.42; this.rim = H * 0.27; this.tubH = H * 0.15;
      this.k2 = W / 6 / 380; this.rest = { x: W - Math.min(W * 0.125, H * 0.06) * 2.2, y: H * 0.915, r: Math.min(W * 0.125, H * 0.06) };
      this.slots = [2, 3, 1, 4, 0, 5].map((i) => W * (i + 0.5) / 6);
    }
    this.ax = W / 2;
    if (this.bucket.mode === 'rest') Object.assign(this.bucket, { x: this.rest.x, y: this.rest.y });
    this.R0 = this.rest.r;
    if (this.trio.length) this._placeTrio();
    if (this.party.length) this._placeParty();
  }
  toLocal(x, y) { return { x: (x - this.ax) / this.k + 300, y: (y - this.feet) / this.k + FEET }; }
  toScreen(x, y) { return { x: (x - 300) * this.k + this.ax, y: (y - FEET) * this.k + this.feet }; }

  // ── 진행 ──
  title(animals) { this.party = animals.map((a) => ({ a })); this.trio = []; this.cur = null; this.titleMode = true; this._placeParty(); this.setState('title'); this.logo = null; }
  newGame({ baby, input }) { this.baby = baby; this.input = input; this.tub = []; this.party = []; this.trio = []; this.cur = null; this.titleMode = false; this.parts = []; this.pops = []; this.lens = []; this._resetBucket(); this.layout(); }
  _resetBucket() { this.bucket = { mode: 'rest', x: this.rest.x, y: this.rest.y, fill: 1, tilt: 0, t: 0 }; this.raise.clear(); }
  enter(a, fromX = null) {
    this.cur = a; this.dirt = new Dirt(a); this.trio = []; this.pours = 0; this.wet = 0; this.wobble = 0; this.lean = 0; this.lastRub = -9; this.squeakAcc = 0; this.mudFade = 1; this.letterT = -1; this.fromX = fromX;
    this._resetBucket(); this.setState('enter');
  }
  choose(target, three) {
    this.cur = null; this.target = target; this.wrong = 0;
    this.trio = three.map((a) => ({ a, dirt: new Dirt(a, { light: true }), shake: -9, named: false }));
    this._placeTrio(); this.setState('choose');
  }
  _placeTrio() {
    const { W, H, land } = this, k = land ? Math.min(H * 0.6 / 745, W * 0.3 / 700) : Math.min(W / 3 / 570, H * 0.4 / 745);
    this.trio.forEach((q, i) => { q.k = k; q.x = land ? W * (0.5 + (i - 1) * 0.29) : W * (i + 0.5) / 3; q.y = land ? H * 0.94 : H * 0.8; });
  }
  showParty() { this.party = this.tub.map((q) => ({ a: q.a, hop: -9 })); this.cur = null; this._placeParty(); this.setState('party'); }
  _placeParty() {
    const { W, H, land } = this, n = this.party.length, title = this.titleMode;
    const cols = title && land ? Math.max(5, n) : 3;
    const cell = Math.min(W * (land ? 0.94 : 0.98) / cols, title ? 9999 : H * 0.52); this.pk = Math.min(cell / (land ? 440 : 400), H * (title ? 0.23 : land ? 0.255 : 0.22) / 330);
    this.prim = title ? H * (land ? 0.93 : 0.94) : H * (land ? (H < 480 ? 0.71 : 0.755) : 0.7);
    const rows = Math.ceil(n / cols);
    this.party.forEach((q, i) => { const r = rows - 1 - Math.floor(i / cols), inRow = Math.min(cols, n - Math.floor(i / cols) * cols); q.row = r; q.x = W / 2 + (i % cols - (inRow - 1) / 2) * cell; q.y = this.prim - r * 430 * this.pk; });
    this.pcell = cell;
  }

  // ── 손가락 ──
  _bind() {
    const cv = this.cv;
    cv.addEventListener('pointerdown', (e) => {
      const x = e.clientX, y = e.clientY;
      try { cv.setPointerCapture(e.pointerId); } catch { /* noop */ }
      const b = { key: `p${e.pointerId}`, x, y, touch: true, x0: x, y0: y };
      this.brushes.set(b.key, b);
      if (this.state === 'title') { this._logoRub(x, y); return; }
      if (this.bucketOn && this.bucket.mode === 'rest' && Math.hypot(x - this.bucket.x, y - this.bucket.y) < this.R0 * 1.6) { b.bucket = true; this.bucket.mode = 'held'; this.bucket.key = b.key; this.cb.onGrab?.(); return; }
      if (this._tap(x, y)) return;
      if (this.state === 'scrub') this._rubTo(b, x, y, true);
      if (this.state === 'rinse' && this.bucket.mode === 'rest' && Math.abs(x - this.ax) < 330 * this.k) this._autoPour();   // 동물을 톡 해도 물이 쏟아짐
    });
    cv.addEventListener('pointermove', (e) => {
      const b = this.brushes.get(`p${e.pointerId}`); if (!b) return;
      const x = e.clientX, y = e.clientY;
      if (this.state === 'title') { this._logoRub(x, y, b.x, b.y); b.x = x; b.y = y; return; }
      if (b.bucket) { b.x = x; b.y = y; if (this.bucket.mode === 'held') { this.bucket.x = x; this.bucket.y = y - this.R0 * 0.3; const top = this.toScreen(0, 330).y; if (Math.abs(x - this.ax) < 210 * this.k && y < top) this._pour(); } return; }
      this._rubTo(b, x, y, false);
    });
    const up = (e) => { const k = `p${e.pointerId}`, b = this.brushes.get(k); this.brushes.delete(k); if (b?.bucket && this.bucket.mode === 'held') this._autoPour(); };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  }
  get bucketOn() { return this.state === 'scrub' || this.state === 'rinse'; }

  // 누를 수 있는 것: 고르기의 동물, 잔치의 동물
  _hot(x, y) {
    if (this.state === 'choose' && this.st > 0.5) for (const q of this.trio) if (Math.abs(x - q.x) < 250 * q.k && y < q.y + 20 && y > q.y - 740 * q.k) return q;
    if (this.state === 'party') for (const q of this.party) if (Math.abs(x - q.x) < this.pcell / 2 && y < q.y + this.H * 0.12 && y > q.y - 400 * this.pk && (q.row === 0 || y < q.y)) return q;
    return null;
  }
  _tap(x, y) {
    const q = this._hot(x, y); if (!q) return false;
    if (this.state === 'party') { q.hop = this.t; this.cb.onName?.(q.a); return true; }
    if (q.a === this.target) { if (this.picked) return true; this.picked = q; q.shake = -9; this._sparkle(q.x, q.y - 380 * q.k, 26); this.juice.hit(q.x, q.y - 380 * q.k, { c: '#ffd23f', p: 0.8, word: '딩동!', dy: 0 }); this.juice.cheer(40); this.cb.onPick?.(true, q.a); const tx = q.x; setTimeout(() => { this.picked = null; this.enter(q.a, tx); }, 1500); }
    else if (!this.picked && this.t - q.shake > 1) { q.shake = this.t; q.named = true; this.wrong++; this.cb.onPick?.(false, q.a); }
    return true;
  }

  // ── 문지르기 ──
  _rubTo(b, x, y, first) {
    const dx = x - b.x, dy = y - b.y, d = Math.hypot(dx, dy), step = 14 * this.k, n = Math.max(first ? 1 : 0, Math.floor(d / step));
    if (this.state !== 'scrub') { b.x = x; b.y = y; return; }
    if (!n) return;   // 조금 움직인 건 모아서
    const r = b.touch ? this.R.touchR : this.R.handR, pw = (b.touch ? this.R.power : this.R.handPower) * (this.wet > this.t ? 1.6 : 1);
    let got = 0, on = false;
    for (let i = 1; i <= n; i++) { const p = this.toLocal(b.x + dx * i / n, b.y + dy * i / n); if (p.x < BOX.x - 30 || p.x > BOX.x + BOX.w + 30 || p.y < BOX.y - 30 || p.y > 700) continue; if (Math.abs(p.x - 300) < 290) on = true; got += this.dirt.scrub(p.x, p.y, r, Math.min(0.8, pw)); if (Math.random() < 0.3) this.dirt.addFoam(p.x, p.y, r, 1); }
    b.x = x; b.y = y;
    if (!on) return;
    this.lastRub = this.t; this.lean = clamp(this.lean + dx / (260 * this.k), -1, 1);
    const p = this.toLocal(x, y);
    if (got) { this.dirt.addFoam(p.x, p.y, r, Math.min(5, 1 + got)); for (let i = 0; i < Math.min(4, got); i++) this._drop(x, y, pick(['#94623a', '#6b4224', '#a87448']), 0.7); }
    this.squeakAcc += d;
    if (this.squeakAcc > 90 * this.k) { this.squeakAcc = 0; this.cb.onRub?.(this.dirt.progress, got > 0); if (Math.random() < 0.35) this.bubbles.push({ x, y, r: (12 + Math.random() * 22) * this.k * 1.3, vx: (Math.random() - 0.5) * 40, vy: -50 - Math.random() * 60, t: 0, life: 2 + Math.random() * 1.6 }); }
    if (this.t - (this.lastWord || -9) > 1.5 && Math.random() < 0.05) { this.lastWord = this.t; this.pop(pick(['뽀득!', '뽀득뽀득!', '간질간질~', '히히!', '쓱쓱!']), { x: clamp(x + 40 * this.k, 90, this.W - 90), y: y - 90 * this.k, size: 0.5, color: pick(['#2fa05a', '#ff5a4a', '#2e86c1']) }); }
    this._checkClean();
  }
  _checkClean() {
    const d = this.dirt;
    if (!d.revealed && d.bellyProgress > (this.baby ? 0.5 : 0.8)) { d.clearBelly(); this.letterT = this.t; const p = this.toScreen(BELLY.x, BELLY.y); this._sparkle(p.x, p.y, 22); this.juice.hit(p.x, p.y, { c: S.CORAL, p: 0.7, r: 150 * this.k, pow: false }); this.juice.wave(p.x, p.y, { r: 150 * this.k, n: 3 }); this.cb.onLetter?.(this.cur); }
    if (d.revealed && this.t - this.letterT > 0.6 && d.progress >= this.R.clean && this.state === 'scrub') {
      const tops = d.cells.filter((q) => q.v > 0); for (const q of tops) if (Math.random() < 0.6) { const p = this.toScreen(q.x, q.y); this._drop(p.x, p.y, '#94623a', 1.2); }
      this.mudFade = 0.999; this.setState('rinse'); this.cb.onClean?.(this.cur);
    }
  }

  // ── 물 붓기 ──
  _autoPour() { const b = this.bucket; if (b.mode === 'pour' || b.mode === 'fly') return; b.mode = 'fly'; b.t = 0; b.x0 = b.x; b.y0 = b.y; }
  _pour() { const b = this.bucket; b.mode = 'pour'; b.t = 0; b.done = false; b.hit = false; b.x = clamp(b.x, this.ax - 170 * this.k, this.ax + 170 * this.k); this.cb.onPour?.(); }
  _bucketStep(dt) {
    const b = this.bucket; b.t += dt; const top = Math.max(this.R0 * 1.3, this.toScreen(0, -90).y);
    if (b.mode === 'rest') { b.x = lerp(b.x, this.rest.x, 1 - Math.pow(0.002, dt)); b.y = lerp(b.y, this.rest.y, 1 - Math.pow(0.002, dt)); b.fill = Math.min(1, b.fill + dt * 2.2); b.tilt = lerp(b.tilt, 0, 1 - Math.pow(0.001, dt)); }
    else if (b.mode === 'fly') { const k = ease(b.t / 0.38); b.x = lerp(b.x0, this.ax + 40 * this.k, k); b.y = lerp(b.y0, top, k) - Math.sin(k * Math.PI) * 40; if (b.t > 0.4) this._pour(); }
    else if (b.mode === 'raise') { b.tilt = Math.sin(this.t * 5) * 0.06; b.fill = Math.min(1, b.fill + dt * 3); }
    else if (b.mode === 'pour') {
      b.y = lerp(b.y, top, 1 - Math.pow(0.001, dt)); b.tilt = -2.25 * back(b.t / 0.3); b.fill = clamp(1 - (b.t - 0.1) / 0.7, 0, 1);
      const front = (b.t - 0.15) / 0.42;   // 0~1 물이 발끝까지 내려옴
      if (front > 0 && b.t < 1.15) {
        const ly = lerp(BOX.y, 690, clamp(front, 0, 1)), last = this.state === 'rinse' && this.pours + 1 >= this.R.pours && !b.done || b.last;
        if (this.state === 'rinse' || b.last) { this.dirt.rinse(ly, last); if (last) b.last = true; } else if (Math.random() < 0.6) this.dirt.rinse(ly, false);
        const p = this.toScreen(300, ly);
        for (let i = 0; i < 3; i++) this._drop(b.x + (Math.random() - 0.5) * 420 * this.k, Math.min(p.y, this.feet - Math.random() * 60), pick(['#8fdcf5', '#5fc3e6', '#ffffff']), 1);
      }
      if (front > 0.5 && !b.hit) { b.hit = true; this.wobble = this.t; this.wet = this.t + 5; const q = this.toScreen(300, 130); this.juice.hit(q.x, q.y, { c: '#5fc3e6', p: 0.65, word: '촤아!', dir: -Math.PI / 2, pow: false, r: 130 * this.k, dy: -this.juice.u * 4 }); }
      if (b.t > 1.0 && !b.done) { b.done = true; if (this.state === 'rinse') { this.pours++; if (this.pours >= this.R.pours) { setTimeout(() => { if (this.state === 'rinse') this._shake(); }, 380); } else this.cb.onMore?.(); } }
      if (b.t > 1.2) { b.mode = 'rest'; b.last = false; b.t = 0; }
    }
  }
  _shake() { this.dirt.rinse(700, true); this.dirt.clearMud(); this.setState('shake'); this.cb.onShake?.(this.cur); }

  // ── 손 (카메라) ──
  setVision(v) { this.vision = v; this.visionSeq = -1; if (!v) { this.hands = []; for (const [k, b] of this.brushes) if (b.hand) this.brushes.delete(k); } }
  handPoints() { return this.hands.filter((b) => b.active && !b.lifting).map((b) => ({ x: b.x, y: b.y, key: b.key })); }
  _updateHands(dt) {
    const v = this.vision; if (!v?.running) { if (this.hands.length) this.setVision(null); return; }
    const now = performance.now();
    if (v.seq !== this.visionSeq) {
      this.visionSeq = v.seq; const raw = handsFrom(v.persons, this.W, this.H, this.reachMul || 1), seen = new Set(), lifts = new Map();
      for (const h of raw) {
        const key = `h${h.key}`; seen.add(key); let b = this.brushes.get(key);
        if (!b) { b = { key, hand: true, x: h.x, y: h.y, sx: h.x, sy: h.y, dwell: 0, dw2: 0 }; this.brushes.set(key, b); }
        b.tx = clamp(h.x, 8, this.W - 8); b.ty = clamp(h.y, 8, this.H - 8); b.active = h.active; b.person = h.person; b.seen = now;
        if (!lifts.has(h.person)) lifts.set(h.person, []); lifts.get(h.person).push({ lift: h.lift, x: b.tx });
      }
      for (const [k, b] of this.brushes) if (b.hand && !seen.has(k) && now - b.seen > 400) this.brushes.delete(k);
      if (lifts.size !== this.people) { this.people = lifts.size; this.cb.onPeople?.(this.people); }
      this._raise(lifts, now);
    }
    const list = [];
    for (const b of this.brushes.values()) {
      if (!b.hand) continue;
      const k = 1 - Math.pow(0.0006, dt), px = b.sx, py = b.sy; b.sx += (b.tx - b.sx) * k; b.sy += (b.ty - b.sy) * k;
      const sp = Math.hypot(b.sx - px, b.sy - py) / Math.max(dt, 0.001) / (745 * this.k); b.speed = lerp(b.speed || 0, sp, 0.3);
      b.lifting = this.raise.get(b.person)?.up && this.bucketOn;
      if (this.state === 'scrub' && b.active && !b.lifting && b.speed > RULES.rubSpeed) this._rubTo(b, b.sx, b.sy, false); else { b.x = b.sx; b.y = b.sy; }
      // 고르기·잔치: 손을 대고 잠깐 머무르기
      const q = b.active ? this._hot(b.sx, b.sy) : null;
      if (q && b.hot === q && now > (b.cool || 0)) { b.dw2 = (now - b.hotT) / 1000; if (b.dw2 >= 1) { b.dw2 = 0; b.cool = now + 1400; b.hotT = now + 1400; this._tap(b.sx, b.sy); } } else if (b.hot !== q) { b.hot = q; b.hotT = now; b.dw2 = 0; } else if (now <= (b.cool || 0)) { b.dw2 = 0; b.hotT = now; }
      list.push(b);
    }
    this.hands = list;
  }
  // 두 손을 번쩍 → 바가지가 들리고, 내리면 촤아 (아기 모드는 한 손도 됨)
  _raise(lifts, now) {
    if (!this.bucketOn) { this.raise.clear(); return; }
    const th = this.state === 'rinse' ? this.R.liftRinse : this.R.liftScrub, b = this.bucket;
    for (const [pid, hs] of lifts) {
      const s = this.raise.get(pid) || { t0: 0, up: false }; this.raise.set(pid, s);
      const two = hs.length > 1, v = two ? (this.baby && this.state === 'rinse' ? Math.max(hs[0].lift, hs[1].lift) : Math.min(hs[0].lift, hs[1].lift)) : this.baby && this.state === 'rinse' ? hs[0].lift : -9;
      const x = hs.reduce((q, h) => q + h.x, 0) / hs.length;
      if (!s.up) { if (v > th) { s.t0 ||= now; if (now - s.t0 > RULES.holdMs && b.mode === 'rest') { s.up = true; s.at = now; b.mode = 'raise'; b.t = 0; b.owner = pid; this.cb.onRaise?.(); } } else s.t0 = 0; }
      else if (b.owner === pid && b.mode === 'raise') { this.raiseX = clamp(x, this.ax - 150 * this.k, this.ax + 150 * this.k); if (v < th - 0.35 || (this.state === 'rinse' && now - s.at > 2200)) { s.up = false; s.t0 = now + 700; this._pour(); } }
      else { s.up = false; s.t0 = 0; }
      if (s.t0 > now) s.t0 = v > th ? s.t0 : 0;
    }
    if (b.mode === 'raise' && !lifts.has(b.owner)) { b.mode = 'rest'; this.raise.clear(); }
  }

  // ── 효과 ──
  _drop(x, y, c, p = 1) { if (this.parts.length > 260) return; const A = Math.random() * TAU, v = (80 + Math.random() * 260) * p * this.k * 1.3; this.parts.push({ x, y, vx: Math.cos(A) * v, vy: Math.sin(A) * v - 130 * p, r: (4 + Math.random() * 9) * this.k * 1.2, c, t: 0, life: 0.5 + Math.random() * 0.4, g: 900 }); }
  _sparkle(x, y, n) { for (let i = 0; i < n; i++) { const A = Math.random() * TAU, v = (200 + Math.random() * 420) * this.k * 1.4; this.parts.push({ x, y, vx: Math.cos(A) * v, vy: Math.sin(A) * v, r: (9 + Math.random() * 15) * this.k * 1.2, c: pick(['#ffd65a', '#ffffff', '#ff8f80', '#7fd6f2']), t: 0, life: 0.7 + Math.random() * 0.5, g: 120, star: true, rot: A }); } }
  pop(text, { x = this.W / 2, y = this.H * 0.25, size = 1, color = S.CORAL } = {}) { this.pops.push({ text, x, y, size, color, t: 0 }); if (this.pops.length > 4) this.pops.shift(); }

  // ── 매 프레임 ──
  _frame(now) {
    requestAnimationFrame((t) => this._frame(t));   // 먼저 다음 장면을 잡아 둠 (한 장면에서 오류가 나도 놀이가 멈추지 않게)
    const dt = Math.min(0.05, (now - this.last) / 1000); this.last = now; this.t += dt; this.st += dt;
    this._updateHands(dt); this._step(dt); this.guide?.update(dt); this.juice.update(dt); this._draw(dt); this._drawHands();
  }
  _step(dt) {
    this.lean *= Math.pow(0.02, dt);
    if (this.bucketOn || this.state === 'shake') { if (this.bucket.mode === 'raise') { this.bucket.x = lerp(this.bucket.x, this.raiseX ?? this.ax, 0.2); this.bucket.y = lerp(this.bucket.y, Math.max(this.R0 * 1.3, this.toScreen(0, -90).y), 0.2); } this._bucketStep(dt); }
    if (this.mudFade < 1 && this.mudFade > 0) this.mudFade = Math.max(0, this.mudFade - dt * 3);
    const s = this.state;
    if (s === 'enter' && this.st > 1.15) { this.setState('scrub'); this.lastRub = this.t; this.cb.onReady?.(this.cur); }
    if (s === 'scrub' && this.t - this.lastRub > 7) { this.lastRub = this.t; this.cb.onIdle?.('scrub'); }
    if (s === 'scrub') this._checkClean();
    if (s === 'rinse' && this.st > 0 && Math.floor(this.st / 9) !== Math.floor((this.st - dt) / 9)) this.cb.onIdle?.('rinse');
    if (s === 'shake') {
      if (this.st < 1.25) for (let i = 0; i < 4; i++) { const p = this.toScreen(80 + Math.random() * 440, 40 + Math.random() * 540), out = Math.sign(p.x - this.ax) || 1; this.parts.push({ x: p.x, y: p.y, vx: out * (200 + Math.random() * 800) * this.k * 1.4, vy: -300 * this.k - Math.random() * 500 * this.k, r: (5 + Math.random() * 10) * this.k, c: pick(['#7fd6f2', '#bdeaf8', '#ffffff']), t: 0, life: 0.9, g: 1100 }); }
      if (this.st < 1.1 && Math.random() < 0.28 && this.lens.length < 14) this.lens.push({ x: Math.random() * this.W, y: Math.random() * this.H * 0.8, r: (14 + Math.random() * 26) * Math.max(0.6, this.k), t: 0, life: 1.6 + Math.random() });
      if (this.st > 1.55) { this.setState('show'); const p = this.toScreen(300, 260); this._sparkle(p.x, p.y, 34); this.juice.wave(p.x, p.y, { r: 240 * this.k, n: 4, grow: 1.6 }); this.juice.kick(0.6, Math.PI / 2); this.juice.cheer(80); this.cb.onShow?.(this.cur); }
    }
    if (s === 'leave' && this.st > 0.95) { const i = this.tub.length; this.tub.push({ a: this.cur, x: this.slots[i % this.slots.length], t0: this.t }); for (let j = 0; j < 26; j++) this._drop(this.slots[i % this.slots.length], this.rim, pick(['#8fdcf5', '#ffffff', '#5fc3e6']), 1.5); this.cur = null; this.setState('idle'); this.cb.onSplash?.(); }
  }
  leave() { if (this.state === 'show') this.setState('leave'); }

  _background(kind) {
    const key = `${kind}${this.W}x${this.H}`; if (this.bgKey === key) return;
    this.bgKey = key; this.bg = document.createElement('canvas'); this.bg.width = Math.round(this.W * this.dpr); this.bg.height = Math.round(this.H * this.dpr);
    const c = this.bg.getContext('2d'); c.scale(this.dpr, this.dpr);
    if (kind === 'lobby') S.drawLobby(c, this.W, this.H, this.land ? this.H * 0.72 : this.H * 0.66); else S.drawRoom(c, this.W, this.H, kind === 'party' ? this.H * 1.02 : this.floorY);
  }
  _animal(c, a, x, y, k, { rot = 0, sx = 1, sy = 1, skew = 0, face = {}, dirt = null, mudA = 1, letter = -1, towel = false, clipTo = null } = {}) {
    c.save(); if (clipTo != null) { c.beginPath(); c.rect(-50, -500, this.W + 100, clipTo + 500); c.clip(); }
    c.translate(x, y); c.rotate(rot); c.transform(1, 0, skew, 1, 0, 0); c.scale(k * sx, k * sy); c.translate(-300, -FEET);
    c.drawImage(bodyCanvas(a), BOX.x, BOX.y);
    if (letter >= 0) this._letter(c, a, letter);
    drawFace(c, a, face);
    if (dirt) { if (mudA > 0) { c.globalAlpha = mudA; c.drawImage(dirt.mud, BOX.x, BOX.y); c.globalAlpha = 1; } c.drawImage(dirt.foam, BOX.x, BOX.y); }
    if (towel) drawTowel(c, a);
    c.restore();
  }
  _letter(c, a, age) {
    const k = age < 0.5 ? back(age / 0.45) * (1 + 0.35 * Math.sin(clamp(age / 0.45, 0, 1) * Math.PI)) : 1 + Math.sin(this.t * 3) * 0.02;
    c.save(); c.translate(BELLY.x, BELLY.y + 6); c.scale(k, k); c.rotate(Math.sin(this.t * 2) * 0.03);
    c.font = '900 176px Pretendard, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.strokeStyle = 'rgba(120,40,20,.28)'; c.lineWidth = 26; c.strokeText(a.letter, 0, 9); c.strokeStyle = '#fff'; c.lineWidth = 26; c.strokeText(a.letter, 0, 0); c.fillStyle = S.CORAL; c.fillText(a.letter, 0, 0); c.restore();
  }

  _draw(dt) {
    const c = this.ctx, { W, H } = this, s = this.state; c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.juice.fit(W, H); this.juice.push(c);
    const lobby = s === 'choose' || (s === 'enter' && this.fromX != null && this.st < 0.02), party = s === 'party' || s === 'title';
    this._background(lobby ? 'lobby' : party ? 'party' : 'room'); c.drawImage(this.bg, 0, 0, W, H);
    if (party) this._drawParty(c); else if (lobby) this._drawChoose(c); else this._drawBath(c, dt);
    this._drawParts(c, dt); this.juice.draw(c); this._drawPops(c, dt);
  }

  _drawBath(c, dt) {
    const { W, H, t } = this, s = this.state;
    // 뒤의 탕과 먼저 씻은 친구들
    S.drawTubWater(c, W, this.rim - this.tubH * 0.62, this.tubH * 0.7, t);
    for (const [i, q] of this.tub.entries()) { const age = t - q.t0, bob = Math.sin(t * 1.7 + i * 1.3) * 6 * this.k2 - (age < 0.7 ? Math.sin(age / 0.7 * Math.PI) * 60 * this.k2 : 0); this._animal(c, q.a, q.x, this.rim + 262 * this.k2 + bob, this.k2, { rot: Math.sin(t * 1.1 + i) * 0.03, face: { eyes: (t * 0.4 + i * 0.37) % 1 < 0.75 ? 'happy' : 'open', mouth: 'smile' }, towel: true, clipTo: this.rim }); }
    S.drawTubFront(c, W, this.rim, this.tubH, t); S.drawSteam(c, W, this.rim, H, t);
    if (!this.cur) return;
    const a = this.cur, x = this.ax, y = this.feet, k = this.k, d = this.dirt;
    // 그림자
    c.fillStyle = 'rgba(25,60,75,.22)'; if (s !== 'leave') { c.beginPath(); c.ellipse(s === 'enter' ? this._enterX() : x, y - 6 * k, 235 * k, 34 * k, 0, 0, TAU); c.fill(); }
    if (s === 'enter') { const wob = Math.sin(this.st * 14) * 0.07 * (1 - ease(this.st)); this._animal(c, a, this._enterX(), y - Math.abs(Math.sin(this.st * 14)) * 14 * k * (1 - ease(this.st)), k, { rot: wob, dirt: d, face: { eyes: 'open', mouth: 'sad' } }); return; }
    if (s === 'leave') {
      const q = clamp(this.st / 0.95, 0, 1), i = this.tub.length % this.slots.length, tx = this.slots[i], kk = lerp(k, this.k2, ease(q));
      this._animal(c, a, lerp(x, tx, q), lerp(y, this.rim + 262 * this.k2, q) - Math.sin(q * Math.PI) * H * 0.22, kk, { rot: Math.sin(q * Math.PI) * 0.25 * Math.sign(tx - x), face: { eyes: 'happy', mouth: 'laugh' }, letter: 9 }); return;
    }
    const near = [...this.brushes.values()].find((b) => !b.bucket && (b.touch || b.active)), p = near && this.toLocal(near.x, near.y), e = eyesOf(a);
    const look = this.bucket.mode === 'raise' || this.bucket.mode === 'held' ? { x: 0, y: -1 } : p ? { x: clamp((p.x - 300) / 220, -1, 1), y: clamp((p.y - e.y) / 260, -1, 1) } : { x: Math.sin(t * 0.7) * 0.6, y: 0.1 };
    const rubbing = t - this.lastRub < 0.45 && s === 'scrub', blink = t % 3.4 < 0.13;
    let face = { eyes: blink ? 'blink' : 'open', look, mouth: rubbing ? 'laugh' : d.progress > 0.5 ? 'smile' : 'sad' }, rot = this.lean * 0.05, skew = this.lean * -0.05, sx = 1 + Math.sin(t * 2.2) * 0.006, sy = 1 - Math.sin(t * 2.2) * 0.006;
    if (rubbing && d.progress > 0.35 && Math.sin(t * 3) > 0) face.eyes = 'happy';
    if (s === 'rinse') face.mouth = 'smile';
    const pouring = this.bucket.mode === 'pour' && this.bucket.t > 0.3;
    if (pouring) { face = { eyes: 'squint', mouth: 'o' }; sy = 0.97; sx = 1.03; }
    if (s === 'shake') { const A = Math.sin(clamp(this.st / 1.3, 0, 1) * Math.PI); skew = Math.sin(this.st * 46) * 0.2 * A; rot = Math.sin(this.st * 46 + 1) * 0.06 * A; sx = 1 + A * 0.05; face = { eyes: 'squint', mouth: 'laugh' }; }
    if (s === 'show') { const q = this.st; face = { eyes: 'happy', mouth: 'laugh' }; const j = q < 0.5 ? Math.sin(q / 0.5 * Math.PI) : 0; sy = 1 + j * 0.07; sx = 1 - j * 0.05; rot = Math.sin(q * 5) * 0.03; }
    this._animal(c, a, x, y, k, { rot, skew, sx, sy, face, dirt: s === 'shake' || s === 'show' ? null : d, mudA: s === 'scrub' ? 1 : this.mudFade, letter: d.revealed ? t - this.letterT : -1 });
    this._drawWater(c);
    // 바가지
    if (this.bucketOn || s === 'shake') {
      const b = this.bucket, ready = s === 'rinse' && b.mode === 'rest';
      if (b.mode === 'rest') { c.fillStyle = 'rgba(25,60,75,.2)'; c.beginPath(); c.ellipse(this.rest.x, this.rest.y + this.R0 * 0.8, this.R0 * 0.9, this.R0 * 0.2, 0, 0, TAU); c.fill(); }
      S.drawBucket(c, b.x, b.y - (ready ? Math.abs(Math.sin(t * 4)) * this.R0 * 0.22 : 0), this.R0 * (b.mode === 'rest' ? 1 : 1.25), { fill: b.fill, tilt: b.tilt, glow: ready ? 1 : 0, t });
    }
    this._guide(c);
    if (s === 'show' && this.st > 0.03) { const q = back(this.st / 0.4), h = Math.min(H * 0.17, W * 0.2); if (this.land) S.drawPlate(c, W - (W / 2 - 150 * k) / 2 - 8, H * 0.25, h * 1.1 * q, a, { max: W / 2 - 190 * k }); else S.drawPlate(c, W / 2, this.feet + h * 0.75 + (1 - q) * h, h * 1.25, a, { max: W * 0.92 }); }
    for (const b of this.bubbles) { b.t += dt; b.x += (b.vx + Math.sin(b.t * 3 + b.r) * 18) * dt; b.y += b.vy * dt; if (b.t < b.life) { c.globalAlpha = 0.9; c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.beginPath(); c.arc(b.x, b.y, b.r, 0, TAU); c.fillStyle = 'rgba(190,235,250,.35)'; c.fill(); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(b.x - b.r * 0.35, b.y - b.r * 0.35, b.r * 0.2, 0, TAU); c.fill(); c.globalAlpha = 1; } }
    this.bubbles = this.bubbles.filter((b) => b.t < b.life);
    // 화면에 튄 물방울
    for (const q of this.lens) { q.t += dt; const f = 1 - clamp((q.t - q.life * 0.6) / (q.life * 0.4), 0, 1); q.y += q.t > 0.5 ? 60 * dt : 0; c.globalAlpha = f * 0.8; c.fillStyle = 'rgba(170,225,245,.55)'; c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.ellipse(q.x, q.y, q.r, q.r * 1.15, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(q.x - q.r * 0.35, q.y - q.r * 0.45, q.r * 0.22, q.r * 0.14, -0.6, 0, TAU); c.fill(); }
    c.globalAlpha = 1; this.lens = this.lens.filter((q) => q.t < q.life);
  }
  _enterX() { const from = this.fromX != null ? this.fromX : -300 * this.k; return lerp(from, this.ax, ease(this.st / 1.05)); }

  _drawWater(c) {
    const b = this.bucket; if (b.mode !== 'pour') return; const f = clamp((b.t - 0.15) / 0.42, 0, 1), tail = clamp((b.t - 0.8) / 0.35, 0, 1); if (f <= 0 || tail >= 1) return;
    const y0 = b.y + this.R0 * 0.2, y1 = lerp(y0, this.feet, f), ys = lerp(y0, this.feet, tail), t = this.t, w = 190 * this.k;
    const half = (y) => (0.42 + 0.58 * ease((y - y0) / (this.feet - y0) * 1.7)) * w, cx = (y) => lerp(b.x - this.R0 * 0.5, this.ax, clamp((y - y0) / (this.H * 0.3), 0, 1));
    const N = 14, pts = Array.from({ length: N + 1 }, (_, i) => lerp(ys, y1, i / N));
    c.fillStyle = 'rgba(98,200,236,.72)'; c.beginPath();
    pts.forEach((y, i) => c.lineTo(cx(y) - half(y) - Math.sin(y * 0.03 + t * 22) * 9 * this.k, y)); for (let i = N; i >= 0; i--) { const y = pts[i]; c.lineTo(cx(y) + half(y) + Math.sin(y * 0.034 - t * 20) * 9 * this.k, y); } c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineCap = 'round';
    for (let i = 0; i < 7; i++) { const u = (i / 6 - 0.5) * 1.6; c.lineWidth = (5 + (i % 3) * 5) * this.k; c.beginPath(); const sh = ((t * 2.4 + i * 0.37) % 1) * 0.4; for (let j = 0; j <= 6; j++) { const y = lerp(ys, y1, clamp(sh + j / 6 * 0.6, 0, 1)); const x = cx(y) + half(y) * u; j ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
  }

  // 어떻게 하는지 모를 때 보여 주는 손 그림
  _guide(c) {
    if (this.guide) return; // 따라 하기 그림이 대신 보여 줌
    const { t, k } = this, show = (this.state === 'scrub' && (this.round || 0) < 2 && this.dirt.progress < 0.1 && t - this.lastRub > 0.8) || (this.state === 'scrub' && t - this.lastRub > 4);
    if (show) { const p = this.toScreen(300 + Math.sin(t * 6) * 120, 440); c.globalAlpha = 0.85; S.drawTowelMitt(c, p.x, p.y, 52 * k, { rot: Math.sin(t * 6) * 0.2 }); c.globalAlpha = 1; }
    if (this.state === 'rinse' && this.bucket.mode === 'rest' && this.st > 1.6) {
      if (this.input === 'camera') { const q = (t * 0.8) % 1, up = q < 0.5, x = this.land ? this.ax - 420 * k : this.W * 0.2, y = this.land ? this.feet - 250 * k : this.H * 0.93, r = this.land ? 100 * k : this.W * 0.1; this._stick(c, x, y, r, up); }
      else { const q = (t * 0.9) % 1, r = this.rest, x = lerp(r.x, this.ax + 40 * k, ease(q)), y = lerp(r.y, this.toScreen(0, 40).y, ease(q)) - Math.sin(q * Math.PI) * 30; c.globalAlpha = Math.sin(q * Math.PI) * 0.75; S.drawBucket(c, x, y, this.R0 * 0.8, { tilt: q > 0.75 ? -(q - 0.75) * 6 : 0 }); c.globalAlpha = 1; }
    }
  }
  _stick(c, x, y, r, up) {   // 두 팔 번쩍 그림
    c.save(); c.translate(x, y); c.lineCap = 'round'; c.lineJoin = 'round';
    c.fillStyle = '#fff'; S.rr(c, -r * 1.5, -r * 2.1, r * 3, r * 3.3, r * 0.5); c.fill(); c.strokeStyle = '#ffd65a'; c.lineWidth = r * 0.12; c.stroke();
    c.strokeStyle = S.INK; c.lineWidth = r * 0.34; c.beginPath(); c.moveTo(0, -r * 0.1); c.lineTo(0, r * 0.75); for (const s of [-1, 1]) { c.moveTo(0, r * 0.05); if (up) { c.lineTo(s * r * 0.55, -r * 0.5); c.lineTo(s * r * 0.36, -r * 1.1); } else { c.lineTo(s * r * 0.62, r * 0.1); c.lineTo(s * r * 0.85, r * 0.55); } } c.stroke();
    c.fillStyle = S.INK; c.beginPath(); c.arc(0, -r * 0.6, r * 0.34, 0, TAU); c.fill();
    if (up) S.drawBucket(c, 0, -r * 1.5, r * 0.42); else { c.strokeStyle = '#4db7dd'; c.lineWidth = r * 0.13; c.beginPath(); for (const s of [-1, 0, 1]) { c.moveTo(s * r * 0.3, -r * 1.75); c.lineTo(s * r * 0.36, -r * 1.2); } c.stroke(); }
    c.restore();
  }

  _drawChoose(c) {
    const { W, H, t } = this, L = this.target?.letter; if (!this.trio.length) return;
    this.trio.forEach((q, i) => {
      const sh = t - q.shake, no = sh < 0.7 ? Math.sin(sh * 26) * 0.07 * (1 - sh / 0.7) : 0, hint = this.wrong >= 2 && q.a === this.target, win = this.picked === q;
      const hop = win ? Math.abs(Math.sin(t * 8)) * 50 * q.k : hint ? Math.abs(Math.sin(t * 5)) * 30 * q.k : Math.sin(t * 2.4 + i) * 4 * q.k, inn = back(clamp((this.st - i * 0.12) / 0.5, 0, 1));
      c.fillStyle = 'rgba(90,50,10,.2)'; c.beginPath(); c.ellipse(q.x, q.y, 220 * q.k, 30 * q.k, 0, 0, TAU); c.fill();
      this._animal(c, q.a, q.x, q.y - hop + (1 - inn) * H * 0.5, q.k, { rot: no, dirt: q.dirt, face: { eyes: win ? 'happy' : 'open', mouth: win ? 'laugh' : sh < 1.2 ? 'o' : 'smile', look: { x: (1 - i) * 0.5, y: -0.7 } } });
      if (q.named || win) S.drawPlate(c, q.x, this.land ? Math.min(q.y - 30 * q.k, H * 0.83, H - 100) : q.y + H * 0.05, Math.min(H * 0.1, W * 0.09), q.a, { max: this.land ? W * 0.27 : W * 0.32, ko: this.land });
    });
    // 알파벳 간판
    const s = Math.min(H * (this.land ? 0.27 : 0.2), W * 0.42), y = this.land ? H * 0.185 : H * 0.23, sw = Math.sin(t * 1.8) * 0.05;
    c.save(); c.translate(W / 2, y - s * 0.9); c.rotate(sw); c.translate(0, s * 0.9);
    c.strokeStyle = '#8a5a2b'; c.lineWidth = s * 0.035; c.beginPath(); c.moveTo(-s * 0.4, -s * 0.5); c.lineTo(-s * 0.3, -s * 1.6); c.moveTo(s * 0.4, -s * 0.5); c.lineTo(s * 0.3, -s * 1.6); c.stroke();
    c.fillStyle = '#b32c20'; S.rr(c, -s * 0.62, -s * 0.48, s * 1.24, s, s * 0.18); c.fill(); c.fillStyle = S.CORAL; S.rr(c, -s * 0.62, -s * 0.54, s * 1.24, s, s * 0.18); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = s * 0.045; S.rr(c, -s * 0.55, -s * 0.47, s * 1.1, s * 0.86, s * 0.13); c.stroke();
    c.font = `900 ${s * 0.74}px Pretendard, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(L, 0, s * 0.005); c.restore();
  }

  _drawParty(c) {
    const { W, H, t } = this, rows = Math.max(0, ...this.party.map((q) => q.row)), pk = this.pk, th = H - this.prim + 10, lineH = Math.max(20, th * (this.titleMode ? 1 : 0.42));
    for (let r = rows; r >= 0; r--) {
      const wy = this.prim - r * 430 * pk; S.drawTubWater(c, W, wy - (r === rows ? 90 * pk : 16 * pk), H, t + r);
      this.party.forEach((q, i) => { if (q.row !== r) return; const hop = t - (q.hop ?? -9), h = hop < 0.6 ? Math.sin(hop / 0.6 * Math.PI) * 70 * pk : 0; this._animal(c, q.a, q.x, q.y + 262 * pk + Math.sin(t * 1.6 + i * 1.4) * 8 * pk - h, pk, { rot: Math.sin(t * 1.2 + i) * 0.035, towel: true, clipTo: wy, face: { eyes: hop < 1.4 ? 'open' : (t * 0.35 + i * 0.31) % 1 < 0.7 ? 'happy' : 'open', mouth: hop < 1.4 ? 'laugh' : 'smile' } }); });
      if (r) { c.fillStyle = 'rgba(255,255,255,.6)'; S.rr(c, 0, wy - 5, W, 6, 3); c.fill(); }
    }
    S.drawTubFront(c, W, this.prim, Math.max(lineH, 40), t);
    if (!this.titleMode) { c.fillStyle = '#79b9cf'; c.fillRect(0, this.prim + lineH, W, H); c.fillStyle = 'rgba(35,65,63,.16)'; c.fillRect(0, this.prim + lineH, W, 7); this.party.forEach((q) => { if (q.row) S.drawPlate(c, q.x, q.y + 26 * pk, Math.min(H * 0.072, W * 0.085), q.a, { max: this.pcell * 0.94, ko: this.land }); else S.drawPlate(c, q.x, this.prim + lineH * 0.58, Math.min(H * 0.085, W * 0.09), q.a, { max: this.pcell * 0.94, ko: this.land }); }); }
    S.drawSteam(c, W, this.prim - H * (this.titleMode ? 0 : 0.2), H, t, this.titleMode ? 9 : 5);
    if (this.titleMode) this._drawLogo(c);
  }

  // ── 첫 화면 제목: 진흙 묻은 글자를 때수건이 닦음 (손가락으로 문질러도 됨) ──
  _makeLogo() {
    const q = this.titleRect?.(); if (!q || q.width < 40) return; const m = 24, w = q.width + m * 2, h = q.height + m * 2, d = this.dpr;
    const mk = () => { const x = document.createElement('canvas'); x.width = Math.round(w * d); x.height = Math.round(h * d); const g = x.getContext('2d'); g.scale(d, d); return [x, g]; };
    const [text, g] = mk(), [mud, mg] = mk(); const T = '뽀득뽀득!', cx = w / 2; let f = q.height / 1.98; const F = (z) => `900 ${z}px Pretendard, sans-serif`;
    g.font = F(f); const tw = g.measureText(T).width; if (tw > q.width * 0.96) f *= q.width * 0.96 / tw;
    g.font = F(f); g.textBaseline = 'middle'; g.textAlign = 'left'; g.lineJoin = 'round';
    const ws = [...T].map((z) => g.measureText(z).width), tot = ws.reduce((a, b) => a + b, 0), by = h / 2 - f * 0.29; let x = cx - tot / 2;
    const each = (fn) => { let xx = x; [...T].forEach((z, i) => { g.save(); g.translate(xx + ws[i] / 2, by + (i % 2 ? 1 : -1) * f * 0.03); g.rotate((i % 2 ? 1 : -1) * 0.045); g.textAlign = 'center'; fn(z, i); g.restore(); xx += ws[i]; }); };
    g.lineWidth = f * 0.26; each((z) => { g.strokeStyle = S.INK; g.strokeText(z, 0, f * 0.05); }); g.lineWidth = f * 0.17; each((z) => { g.strokeStyle = '#fff'; g.strokeText(z, 0, 0); }); each((z) => { g.fillStyle = S.CORAL; g.fillText(z, 0, 0); });
    const f2 = f * 0.4, s2 = '동물 목욕탕', y2 = by + f * 0.92; g.font = F(f2); g.textAlign = 'center'; const w2 = g.measureText(s2).width + f2 * 1.1;
    g.fillStyle = S.INK; S.rr(g, cx - w2 / 2 - 5, y2 - f2 * 0.72, w2 + 10, f2 * 1.56, f2 * 0.78); g.fill(); g.fillStyle = '#ffd65a'; S.rr(g, cx - w2 / 2, y2 - f2 * 0.7, w2, f2 * 1.4, f2 * 0.7); g.fill(); g.fillStyle = S.INK; g.fillText(s2, cx, y2 + f2 * 0.04);
    this.logo = { text, mud, mg, w, h, x: q.left - m, y: q.top - m, f, by, x0: cx - tot / 2, x1: cx + tot / 2, d, t0: this.t, foam: [] }; this._logoMud();
  }
  _logoMud() {
    const l = this.logo, g = l.mg; g.save(); g.setTransform(l.d, 0, 0, l.d, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, l.w, l.h);
    const sp = Array.from({ length: 20 }, (_, i) => [lerp(l.x0, l.x1, (i + 0.5) / 20) + (Math.random() - 0.5) * 20, l.by + (Math.random() - 0.5) * l.f * 0.75, l.f * (0.1 + Math.random() * 0.15)]);
    for (const [col, o] of [['#6b4224', 4], ['#94623a', 0], ['#a87448', -1]]) { g.fillStyle = col; for (const [x, y, r] of sp) { g.beginPath(); g.arc(x - (o < 0 ? r * 0.2 : 0), y - (o < 0 ? r * 0.25 : 0), o < 0 ? r * 0.5 : r + o, 0, TAU); g.fill(); } }
    g.fillStyle = '#6b4224'; for (const [x, y, r] of sp.slice(0, 9)) { S.rr(g, x - r * 0.16, y, r * 0.32, r * 2.1, r * 0.16); g.fill(); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-in'; g.drawImage(l.text, 0, 0); g.restore(); l.t0 = this.t;
  }
  _logoRub(x, y, px = x, py = y) {
    const l = this.logo; if (!l) return; const g = l.mg, r = l.f * 0.3; g.save(); g.globalCompositeOperation = 'destination-out'; g.lineCap = 'round'; g.lineWidth = r * 2; g.beginPath(); g.moveTo(px - l.x, py - l.y); g.lineTo(x - l.x + 0.1, y - l.y); g.stroke(); g.restore();
    if (y > l.y && y < l.y + l.h && Math.random() < 0.6 && l.foam.length < 60) l.foam.push({ x: x + (Math.random() - 0.5) * r * 1.6, y: y + (Math.random() - 0.5) * r * 1.6, r: l.f * (0.04 + Math.random() * 0.07), t: this.t });
  }
  _drawLogo(c) {
    if (!this.logo) this._makeLogo(); const l = this.logo; if (!l) return;
    const q = this.titleRect(); l.x = q.left - 24; l.y = q.top - 24;
    const cyc = this.t - l.t0; if (cyc > 9.5) this._logoMud();
    c.drawImage(l.text, l.x, l.y, l.w, l.h); c.drawImage(l.mud, l.x, l.y, l.w, l.h);
    const k = (cyc - 0.9) / 3.6; let mitt = null;
    if (k > 0 && k < 1) { mitt = [l.x + lerp(l.x0 - l.f * 0.1, l.x1 + l.f * 0.1, k), l.y + l.by + Math.sin(cyc * 15) * l.f * 0.42]; if (l.mx != null) this._logoRub(mitt[0], mitt[1], l.mx, l.my); [l.mx, l.my] = mitt; } else l.mx = null;
    for (const b of l.foam) { const a = this.t - b.t, z = a < 0.15 ? a / 0.15 : 1; if (a < 2.2) { c.globalAlpha = a > 1.6 ? (2.2 - a) / 0.6 : 1; S.bubble(c, b.x, b.y - a * 8, b.r * z); } } c.globalAlpha = 1; l.foam = l.foam.filter((b) => this.t - b.t < 2.2);
    if (mitt) S.drawTowelMitt(c, mitt[0], mitt[1], l.f * 0.26, { rot: Math.sin(cyc * 15) * 0.25 });
  }

  _drawParts(c, dt) {
    for (const p of this.parts) { p.t += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; const a = 1 - p.t / p.life; if (a <= 0) continue; c.globalAlpha = Math.min(1, a * 1.8); c.fillStyle = p.c;
      if (p.star) { c.save(); c.translate(p.x, p.y); c.rotate(p.rot + p.t * 3); c.beginPath(); for (let i = 0; i < 8; i++) { const A = i * TAU / 8, r = i % 2 ? p.r * 0.32 : p.r; c.lineTo(Math.cos(A) * r, Math.sin(A) * r); } c.closePath(); c.fill(); c.restore(); } else { c.beginPath(); c.arc(p.x, p.y, p.r * (0.5 + a * 0.5), 0, TAU); c.fill(); } }
    c.globalAlpha = 1; this.parts = this.parts.filter((p) => p.t < p.life);
  }
  _drawPops(c, dt) {
    for (const p of this.pops) { p.t += dt; if (p.t > 1.3) continue; const k = back(p.t / 0.25), f = Math.min(this.W * 0.13, this.H * 0.15) * p.size; c.save(); c.globalAlpha = p.t > 1 ? (1.3 - p.t) / 0.3 : 1; c.translate(p.x, p.y - p.t * 26); c.scale(k, k); c.rotate(-0.06); c.font = `900 ${f}px Pretendard, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = f * 0.32; c.strokeStyle = S.INK; c.strokeText(p.text, 0, f * 0.04); c.lineWidth = f * 0.2; c.strokeStyle = '#fff'; c.strokeText(p.text, 0, 0); c.fillStyle = p.color; c.fillText(p.text, 0, 0); c.restore(); }
    this.pops = this.pops.filter((p) => p.t < 1.3);
  }
  _drawHands() {
    const c = this.hctx; c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); c.clearRect(0, 0, this.W, this.H);
    const r = Math.max(20, Math.min(this.W, this.H) * 0.052);
    for (const b of this.brushes.values()) {
      if (b.bucket || (b.touch && this.state !== 'scrub')) continue; if (b.lifting) continue;
      const x = b.hand ? b.sx : b.x, y = b.hand ? b.sy : b.y; S.drawTowelMitt(c, x, y, r, { rot: this.lean * 0.4, dim: b.hand && !b.active });
      if (b.hand && b.person > 0) { c.strokeStyle = '#ffb02e'; c.lineWidth = 6; c.beginPath(); c.arc(x, y, r * 1.6, 0, TAU); c.stroke(); }
      const d = Math.max(b.dwell || 0, b.dw2 || 0); if (d > 0) { c.lineCap = 'round'; c.lineWidth = 16; c.strokeStyle = '#fff'; c.beginPath(); c.arc(x, y, r * 1.75, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, d)); c.stroke(); c.lineWidth = 9; c.strokeStyle = S.CORAL; c.stroke(); }
    }
  }
}
