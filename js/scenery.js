// 목욕탕 배경·탕·바가지·때수건·김 (코드 그림). assets/art/ 에 그림이 있으면 그걸 씀 (js/art.js)
import { art } from './art.js';
const TAU = Math.PI * 2;
export const INK = '#23413f', CORAL = '#ff5a4a', MUD = '#8a5a34';
export const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
const rnd = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

// 배경 그림을 벽과 바닥으로 나눠, 그림의 바닥선(line, 0~1)이 게임 바닥선에 오게 깖
function backdrop(c, img, W, H, floorY, line) {
  const cut = img.height * line, k = Math.max(W / img.width, floorY / cut), w = img.width * k, x = (W - w) / 2;
  c.drawImage(img, 0, 0, img.width, cut, x, floorY - cut * k, w, cut * k);
  if (floorY < H) c.drawImage(img, 0, cut, img.width, img.height - cut, x, floorY - 1, w, Math.max(H - floorY + 1, (img.height - cut) * k * 0.8));
}

// 목욕탕 안: 타일 벽 + 젖은 바닥
export function drawRoom(c, W, H, floorY) {
  const img = art('bath'); if (img) { backdrop(c, img, W, H, floorY, 0.743); return; }
  const s = Math.max(34, Math.min(W, H) / 9);
  c.fillStyle = '#f4fbf6'; c.fillRect(0, 0, W, H);
  const tints = ['#bfe9dc', '#b3e2d5', '#c9eee3', '#bbe6d9'];
  const x0 = (W / 2) % s - s;
  for (let r = 0, y = floorY - s; y > -s; r++, y -= s) for (let i = 0, x = x0; x < W; i++, x += s) {
    const band = r === Math.floor(floorY / s) - 1;
    c.fillStyle = band ? (i % 2 ? '#ffd65a' : '#ffffff') : tints[Math.floor(rnd(r * 53 + i * 7) * 4)];
    rr(c, x + 2, y + 2, s - 4, s - 4, s * 0.09); c.fill();
    if (band) { c.fillStyle = i % 2 ? CORAL : '#45b7a0'; c.beginPath(); c.moveTo(x + s / 2, y + s * 0.22); c.lineTo(x + s * 0.78, y + s / 2); c.lineTo(x + s / 2, y + s * 0.78); c.lineTo(x + s * 0.22, y + s / 2); c.fill(); }
    else if (rnd(r * 31 + i * 17) > 0.8) { c.fillStyle = 'rgba(255,255,255,.55)'; rr(c, x + s * 0.16, y + s * 0.14, s * 0.12, s * 0.4, s * 0.06); c.fill(); }
  }
  // 바닥: 젖은 파란 타일
  c.fillStyle = '#dcebf0'; c.fillRect(0, floorY, W, H - floorY);
  const rows = 5; let y = floorY;
  for (let r = 0; r < rows; r++) {
    const h = (H - floorY) * (0.12 + r * 0.04) / 1.0, w = s * (1.1 + r * 0.32);
    for (let i = -1, x = W / 2 - Math.ceil(W / 2 / w + 1) * w + (r % 2 ? w / 2 : 0); x < W; i++, x += w) { c.fillStyle = ['#79b9cf', '#6fb0c8', '#83c1d5'][Math.floor(rnd(r * 91 + i * 13) * 3)]; rr(c, x + 2, y + 2, w - 4, h - 3, 6); c.fill(); }
    y += h;
  }
  c.fillStyle = 'rgba(35,65,63,.16)'; c.fillRect(0, floorY, W, 8);
}

// 손님 고르는 탈의실: 따뜻한 크림색 벽 + 나무 사물함
export function drawLobby(c, W, H, floorY) {
  const img = art('lobby'); if (img) { backdrop(c, img, W, H, floorY, 0.756); return; }
  c.fillStyle = '#ffeab8'; c.fillRect(0, 0, W, H);
  const s = Math.min(W, H) / 5.2, cols = Math.ceil(W / s) + 1, x0 = (W - cols * s) / 2;
  const top = floorY - s * 2.5;
  c.fillStyle = '#9a6231'; c.fillRect(0, top - 14, W, floorY - top + 14);
  for (let r = 0; r < 2; r++) for (let i = 0; i < cols; i++) {
    const x = x0 + i * s, y = top + r * s * 1.25;
    c.fillStyle = (i + r) % 2 ? '#d99a55' : '#cf8f4b'; rr(c, x + 5, y + 5, s - 10, s * 1.25 - 10, 12); c.fill();
    c.fillStyle = 'rgba(255,255,255,.2)'; rr(c, x + 14, y + 13, s - 28, 8, 4); c.fill();
    c.fillStyle = '#ffd65a'; c.beginPath(); c.arc(x + s * 0.8, y + s * 0.66, s * 0.055, 0, TAU); c.fill();
    c.fillStyle = [CORAL, '#45b7a0', '#4aa3df'][(i + r * 2) % 3]; c.beginPath(); c.arc(x + s * 0.5, y + s * 0.34, s * 0.09, 0, TAU); c.fill();
  }
  c.fillStyle = '#e7b877'; c.fillRect(0, floorY, W, H - floorY);
  c.strokeStyle = '#cf9a57'; c.lineWidth = 4;
  for (let i = 0, y = floorY; y < H; i++, y += H * 0.055) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); for (let x = (i % 2) * s; x < W; x += s * 2) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + H * 0.055); c.stroke(); } }
}

// 탕의 물 (동물 뒤)
export function drawTubWater(c, W, y, h, t) {
  c.fillStyle = '#6fcbe8'; c.fillRect(0, y, W, h);
  c.fillStyle = '#9adff3'; wave(c, W, y, h * 0.2 + 10, t, 7); c.fill();
}
function wave(c, W, y, h, t, a) {
  c.beginPath(); c.moveTo(0, y + h); c.lineTo(0, y);
  for (let x = 0; x <= W + 20; x += 20) c.lineTo(x, y + Math.sin(x * 0.018 + t * 1.6) * a * 0.6 + Math.sin(x * 0.041 - t * 1.1) * a * 0.4);
  c.lineTo(W, y + h); c.closePath();
}
// 탕 앞면: 물결 한 줄 + 흰 테두리 + 파란 타일
export function drawTubFront(c, W, rim, h, t) {
  const u = Math.max(12, h * 0.17);
  c.fillStyle = '#86d8ef'; wave(c, W, rim - u * 0.9, u * 2, t, u * 0.32); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = Math.max(3, u * 0.16); c.beginPath();
  for (let x = 0; x <= W + 20; x += 20) { const y = rim - u * 0.9 + Math.sin(x * 0.018 + t * 1.6) * u * 0.19 + Math.sin(x * 0.041 - t * 1.1) * u * 0.13; x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
  const s = h / 3.1;
  c.fillStyle = '#eaf6fb'; c.fillRect(0, rim, W, h);
  for (let r = 0; r < 4; r++) for (let i = 0, x = (W / 2) % s - s; x < W; i++, x += s) { c.fillStyle = ['#3f93c9', '#3787be', '#4a9ed3'][Math.floor(rnd(r * 17 + i * 5) * 3)]; rr(c, x + 1.5, rim + r * s + 1.5, s - 3, s - 3, s * 0.12); c.fill(); }
  c.save(); c.beginPath(); c.rect(0, rim + h, W, 1); c.restore();
  c.fillStyle = '#ffffff'; rr(c, -20, rim - 2, W + 40, u, u / 2); c.fill();
  c.fillStyle = '#cfe3ea'; c.fillRect(0, rim + u * 0.68, W, u * 0.26);
}

// 빨간 바가지. fill 0~1 물, tilt 라디안(왼쪽으로 기울어 붓기)
export function drawBucket(c, x, y, r, { fill = 1, tilt = 0, glow = 0, t = 0 } = {}) {
  c.save(); c.translate(x, y); c.rotate(tilt);
  if (glow) { c.strokeStyle = '#ffd65a'; c.lineWidth = 7 + Math.sin(t * 6) * 3; c.beginPath(); c.arc(0, 0, r * 1.38, 0, TAU); c.stroke(); }
  const img = art('bucket');
  if (img) { const w = r * 3.12; c.drawImage(img, -r * 1.03, -r * 0.94, w, w * img.height / img.width); c.restore(); return; }   // 그릇 한가운데가 (0,0)
  c.lineJoin = 'round'; c.strokeStyle = '#b32c20'; c.lineWidth = r * 0.075;
  c.fillStyle = '#e8463a'; rr(c, r * 0.78, -r * 0.42, r * 0.72, r * 0.27, r * 0.13); c.fill(); c.stroke();   // 손잡이
  c.fillStyle = CORAL; c.beginPath(); c.moveTo(-r, -r * 0.42); c.quadraticCurveTo(-r * 0.92, r * 0.72, -r * 0.45, r * 0.74); c.lineTo(r * 0.45, r * 0.74); c.quadraticCurveTo(r * 0.92, r * 0.72, r, -r * 0.42); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.4)'; rr(c, -r * 0.68, -r * 0.12, r * 0.17, r * 0.52, r * 0.08); c.fill();
  c.fillStyle = '#c93a2e'; c.beginPath(); c.ellipse(0, -r * 0.42, r, r * 0.27, 0, 0, TAU); c.fill(); c.stroke();
  if (fill > 0.05) { c.fillStyle = '#7fd6f2'; c.beginPath(); c.ellipse(0, -r * 0.42 + (1 - fill) * r * 0.12, r * 0.86 * (0.7 + fill * 0.3), r * 0.2 * (0.6 + fill * 0.4), 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(-r * 0.3, -r * 0.47, r * 0.24, r * 0.05, 0, 0, TAU); c.fill(); }
  c.restore();
}

// 초록 때수건 (손 표시)
export function drawTowelMitt(c, x, y, r, { rot = 0, foam = 1, dim = false } = {}) {
  c.save(); c.translate(x, y); c.rotate(rot); c.globalAlpha = dim ? 0.45 : 1;
  const img = art('mitt');
  if (img) { const h = r * 2.9, w = h * img.width / img.height; c.drawImage(img, -w / 2, -h / 2, w, h); c.restore(); return; }
  c.fillStyle = '#ffffff'; rr(c, -r * 1.08, -r * 1.24, r * 2.16, r * 2.48, r * 0.42); c.fill();
  c.fillStyle = '#2fa05a'; rr(c, -r * 0.94, -r * 1.1, r * 1.88, r * 2.2, r * 0.32); c.fill();
  c.strokeStyle = '#1f7a41'; c.lineWidth = r * 0.09; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * r * 0.26, -r * 0.86); c.lineTo(i * r * 0.26, r * 0.7); c.stroke(); }
  c.fillStyle = '#ffd65a'; c.fillRect(-r * 0.94, r * 0.64, r * 1.88, r * 0.24);
  if (foam) for (const [a, d, q] of [[0.4, 0.9, 0.34], [1.5, 1.05, 0.26], [2.6, 0.95, 0.38], [3.9, 1.0, 0.28], [5.2, 1.0, 0.36]]) bubble(c, Math.cos(a) * r * d, Math.sin(a) * r * d * 1.1, r * q);
  c.restore();
}
export function bubble(c, x, y, r) {
  c.fillStyle = '#ffffff'; c.strokeStyle = '#a9d9ea'; c.lineWidth = Math.max(1.5, r * 0.11);
  c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.stroke();
  c.fillStyle = '#d3eef7'; c.beginPath(); c.arc(x + r * 0.22, y + r * 0.26, r * 0.44, 0, TAU); c.fill();
}

// 하얀 김
let puffCv = null;
function puffSprite() { if (puffCv) return puffCv; puffCv = document.createElement('canvas'); puffCv.width = puffCv.height = 128; const c = puffCv.getContext('2d'), g = c.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(0.5, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); return puffCv; }
export function drawSteam(c, W, y, H, t, n = 9) {
  const s = puffSprite();
  for (let i = 0; i < n; i++) { const p = (t * (0.07 + rnd(i) * 0.05) + rnd(i + 40)) % 1, r = H * (0.09 + p * 0.16); const x = (rnd(i + 9) * 1.1 - 0.05) * W + Math.sin(t * 0.6 + i * 2) * H * 0.03; c.globalAlpha = Math.sin(p * Math.PI) * 0.6; c.drawImage(s, x - r, y - p * H * 0.42 - r, r * 2, r * 2); }
  c.globalAlpha = 1;
}

// 이름판 'Dog 강아지' (첫 글자만 빨강)
export function drawPlate(c, x, y, h, a, { max = 9999, ko = true } = {}) {
  c.save(); c.textBaseline = 'middle'; c.textAlign = 'left';
  let f1 = h * 0.62, f2 = h * 0.4;
  const F = (f) => `900 ${f}px Pretendard, sans-serif`;
  const meas = () => { c.font = F(f1); const w0 = c.measureText(a.letter).width, w1 = c.measureText(a.en.slice(1)).width; c.font = F(f2); return [w0, w1, ko ? c.measureText(a.ko).width + f2 * 0.55 : 0]; };
  let m = meas(), w = m[0] + m[1] + m[2] + h * 0.7;
  if (w > max) { const k = max / w; f1 *= k; f2 *= k; h *= Math.max(k, 0.8); m = meas(); w = m[0] + m[1] + m[2] + h * 0.5; }
  c.translate(x, y);
  c.fillStyle = 'rgba(35,65,63,.25)'; rr(c, -w / 2, -h / 2 + h * 0.09, w, h, h * 0.3); c.fill();
  c.fillStyle = '#ffffff'; rr(c, -w / 2, -h / 2, w, h, h * 0.3); c.fill(); c.strokeStyle = '#ffd65a'; c.lineWidth = h * 0.085; c.stroke();
  let px = -(m[0] + m[1] + m[2]) / 2; const by = h * 0.03;
  c.font = F(f1); c.fillStyle = CORAL; c.fillText(a.letter, px, by); px += m[0]; c.fillStyle = INK; c.fillText(a.en.slice(1), px, by); px += m[1];
  if (ko) { c.font = F(f2); c.fillStyle = '#4b7a76'; c.fillText(a.ko, px + f2 * 0.55, by + h * 0.03); }
  c.restore(); return w;
}
