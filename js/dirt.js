// 진흙과 거품 — 동물 몸 모양 그대로 진흙을 씌우고, 문지른 자리만 지움
import { BOX, BELLY, drawBody, eyesOf } from './draw-animal.js';
import { animalArt } from './animal-art.js';
import { bubble } from './scenery.js';
const TAU = Math.PI * 2;
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const STEP = 24;

// 몸 그림을 한 번만 그려 둠 (매 프레임 다시 안 그리게)
const bodies = new Map();
export function bodyCanvas(a) {
  const key = animalArt(a) ? `${a.id}*` : a.id;   // 그림이 늦게 오면 다시 그림
  let cv = bodies.get(key);
  if (!cv) { cv = mk(BOX.w, BOX.h); const c = cv.getContext('2d'); c.translate(-BOX.x, -BOX.y); drawBody(c, a); bodies.set(key, cv); }
  return cv;
}

let eraser = null;
function eraserSprite() { if (eraser) return eraser; eraser = mk(128, 128); const c = eraser.getContext('2d'), g = c.createRadialGradient(64, 64, 30, 64, 64, 64); g.addColorStop(0, '#000'); g.addColorStop(0.75, 'rgba(0,0,0,.8)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); return eraser; }

export class Dirt {
  // light = 손님 고르기용(조금만 묻음, 누군지 잘 보이게)
  constructor(a, { light = false } = {}) {
    this.a = a;
    this.mud = mk(BOX.w, BOX.h); this.foam = mk(BOX.w, BOX.h);
    this.mc = this.mud.getContext('2d', { willReadFrequently: true }); this.fc = this.foam.getContext('2d');
    for (const c of [this.mc, this.fc]) c.translate(-BOX.x, -BOX.y);
    this._makeMud(light); if (!light) this._makeCells();
    this.fade = 1; this.revealed = false;
  }

  _makeMud(light) {
    const c = this.mc, R = Math.random;
    const spots = [];
    if (light) for (const [x, y, r] of [[190, 560, 70], [420, 600, 66], [430, 400, 58], [150, 430, 48], [330, 520, 60], [400, 96, 46], [170, 290, 34]]) spots.push([x + R() * 20, y + R() * 20, r]);
    else {
      spots.push([300, 474, 140], [210, 420, 90], [400, 420, 90], [230, 560, 90], [380, 560, 90]);
      for (let i = 0; i < 34; i++) spots.push([40 + R() * 520, 40 + R() * 600, 40 + R() * 52]);
      for (let i = 0; i < 5; i++) spots.push([80 + R() * 440, -70 + R() * 130, 36 + R() * 30]);
    }
    const blob = (x, y, r, seed) => { c.beginPath(); const n = 9; for (let i = 0; i <= n; i++) { const A = i / n * TAU, q = r * (0.86 + 0.2 * Math.sin(seed + i * 2.3)); const M = (i - 0.5) / n * TAU, qm = r * (1.06 + 0.12 * Math.sin(seed * 2 + i)); i ? c.quadraticCurveTo(x + Math.cos(M) * qm, y + Math.sin(M) * qm, x + Math.cos(A) * q, y + Math.sin(A) * q) : c.moveTo(x + Math.cos(A) * q, y + Math.sin(A) * q); } c.closePath(); };
    spots.forEach((s, i) => { s[3] = i * 1.7 + R() * 5; });
    c.fillStyle = '#6b4224'; for (const [x, y, r, k] of spots) { blob(x, y + 5, r + 7, k); c.fill(); }
    c.fillStyle = '#94623a'; for (const [x, y, r, k] of spots) { blob(x, y, r, k); c.fill(); }
    c.fillStyle = '#a87448'; for (const [x, y, r, k] of spots) { blob(x - r * 0.12, y - r * 0.16, r * 0.56, k + 1); c.fill(); }
    c.fillStyle = '#7d5030'; for (let i = 0; i < spots.length * 3; i++) { const s = spots[i % spots.length], A = R() * TAU, d = R() * s[2] * 0.8; c.beginPath(); c.ellipse(s[0] + Math.cos(A) * d, s[1] + Math.sin(A) * d, 4 + R() * 7, 3 + R() * 5, R() * 3, 0, TAU); c.fill(); }
    c.fillStyle = 'rgba(255,240,214,.5)'; for (const [x, y, r] of spots) { c.beginPath(); c.ellipse(x - r * 0.4, y - r * 0.46, r * 0.17, r * 0.08, -0.6, 0, TAU); c.fill(); }
    // 몸 모양(살짝 부풀려서) 안에만 남기기
    const sil = mk(BOX.w, BOX.h), s = sil.getContext('2d'), b = bodyCanvas(this.a);
    for (let i = 0; i < 12; i++) s.drawImage(b, Math.cos(i / 12 * TAU) * 7, Math.sin(i / 12 * TAU) * 7 + 2);
    s.drawImage(b, 0, 0);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'destination-in'; c.drawImage(sil, 0, 0); c.restore();
    // 눈은 늘 보이게
    const e = eyesOf(this.a); c.save(); c.globalCompositeOperation = 'destination-out';
    for (const q of [-1, 1]) { c.beginPath(); c.ellipse(300 + q * e.dx, e.y, (e.white || e.r + 13) + 3, (e.white || e.r + 13) + 5, 0, 0, TAU); c.fill(); }
    c.restore();
  }

  _makeCells() {
    const d = this.mc.getImageData(0, 0, BOX.w, BOX.h).data; this.cells = [];
    for (let y = STEP / 2; y < BOX.h; y += STEP) for (let x = STEP / 2; x < BOX.w; x += STEP) {
      if (d[(Math.floor(y) * BOX.w + Math.floor(x)) * 4 + 3] < 128) continue;
      const lx = x + BOX.x, ly = y + BOX.y;
      this.cells.push({ x: lx, y: ly, v: 1, belly: Math.hypot(lx - BELLY.x, ly - BELLY.y) < BELLY.r * 0.95 });
    }
    this.total = this.cells.length; this.left = this.total;
    this.bellyTotal = this.cells.filter((q) => q.belly).length; this.bellyLeft = this.bellyTotal;
  }
  get progress() { return 1 - this.left / this.total; }
  get bellyProgress() { return 1 - this.bellyLeft / Math.max(1, this.bellyTotal); }

  // (x,y) 를 반지름 r 로 한 번 문지름. 새로 깨끗해진 칸 수를 돌려줌
  scrub(x, y, r, power) {
    const c = this.mc; let n = 0;
    c.save(); c.globalCompositeOperation = 'destination-out'; c.globalAlpha = power; c.drawImage(eraserSprite(), x - r, y - r, r * 2, r * 2); c.globalAlpha = 1;
    for (const q of this.cells) {
      if (q.v <= 0) continue;
      const d = Math.hypot(q.x - x, q.y - y); if (d > r * 0.94) continue;
      q.v *= 1 - power;
      if (q.v < 0.34) { q.v = 0; n++; this.left--; if (q.belly) this.bellyLeft--; c.beginPath(); c.arc(q.x, q.y, STEP * 0.86, 0, TAU); c.fill(); }
    }
    c.restore();
    return n;
  }
  addFoam(x, y, r, n) {
    for (let i = 0; i < n; i++) {
      const A = Math.random() * TAU, d = Math.sqrt(Math.random()) * r * 0.9, bx = x + Math.cos(A) * d, by = y + Math.sin(A) * d, br = 9 + Math.random() * 19;
      if (Math.hypot(bx - BELLY.x, by - BELLY.y) < BELLY.r * 0.92 + br * 0.4) continue;
      const e = eyesOf(this.a), rr = (e.white || e.r + 10) + br; if (Math.abs(by - e.y) < rr && (Math.abs(bx - 300 - e.dx) < rr || Math.abs(bx - 300 + e.dx) < rr)) continue;
      if (!this._inside(bx, by)) continue;
      bubble(this.fc, bx, by, br); this.foamy = true;
    }
  }
  _inside(x, y) {   // 진흙이 있던 칸 근처에만 거품
    if (!this._in) { this._in = new Set(this.cells.map((q) => `${Math.floor((q.x - BOX.x) / STEP)},${Math.floor((q.y - BOX.y) / STEP)}`)); }
    return this._in.has(`${Math.floor((x - BOX.x) / STEP)},${Math.floor((y - BOX.y) / STEP)}`);
  }
  // 배의 진흙을 한꺼번에 걷어 냄 (알파벳 짠!)
  clearBelly() {
    this.revealed = true; const c = this.mc; c.save(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(BELLY.x, BELLY.y, BELLY.r * 1.1, 0, TAU); c.fill(); c.restore();
    for (const q of this.cells) if (q.v > 0 && Math.hypot(q.x - BELLY.x, q.y - BELLY.y) < BELLY.r * 1.1) { q.v = 0; this.left--; if (q.belly) this.bellyLeft--; }
  }
  clearMud() { this.left = 0; this.mc.clearRect(BOX.x, BOX.y, BOX.w, BOX.h); for (const q of this.cells) q.v = 0; }
  // 물이 y 까지 내려오며 거품을 쓸어 감. all = 남김없이
  rinse(yTo, all) {
    const c = this.fc; c.save(); c.globalCompositeOperation = 'destination-out';
    if (all) { c.beginPath(); c.moveTo(BOX.x, BOX.y); c.lineTo(BOX.x, yTo); for (let x = BOX.x; x <= BOX.x + BOX.w; x += 30) c.lineTo(x, yTo + Math.sin(x * 0.05) * 26); c.lineTo(BOX.x + BOX.w, BOX.y); c.fill(); }
    else for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(60 + Math.random() * 480, BOX.y + Math.random() * (yTo - BOX.y), 24 + Math.random() * 22, 0, TAU); c.fill(); }
    c.restore(); if (all && yTo > 660) this.foamy = false;
  }
}
