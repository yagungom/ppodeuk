// 동물 손님 그림 (코드 그림). 앞을 보고 앉은 모습, 배는 비워 둠(알파벳 자리)
//  좌표: 가로 0~600, 발바닥 y=645. 귀·갈기까지 하면 x -50~650, y -100~680
//  drawBody = 움직이지 않는 몸(진흙이 묻는 모양과 똑같음), drawFace = 눈·입(표정이 바뀜)
import { art } from './art.js';
import { animalArt } from './animal-art.js';
export const BOX = { x: -50, y: -110, w: 700, h: 790 };
export const BELLY = { x: 300, y: 474, r: 112 };
const TAU = Math.PI * 2;

const HEAD = { x: 300, y: 212, rx: 166, ry: 142 };
const EYES = {
  default: { y: 200, dx: 66, r: 18 },
  frog: { y: 92, dx: 92, r: 24, white: 44 },
  owl: { y: 196, dx: 72, r: 30, white: 60 },
  zebra: { y: 176, dx: 78, r: 18 },
  hippo: { y: 150, dx: 74, r: 17 },
  goat: { y: 186, dx: 78, r: 17 },
  sheep: { y: 206, dx: 52, r: 16 },
  monkey: { y: 196, dx: 54, r: 18 },
  elephant: { y: 186, dx: 74, r: 17 },
  duck: { y: 178, dx: 76, r: 19 },
};
export const eyesOf = (a) => animalArt(a)?.eyes || EYES[a.id] || EYES.default;

export function drawBody(c, a) {
  const pic = animalArt(a); if (pic) { pic.draw(c, false); return; }
  const [body, line, belly, pt] = a.c, id = a.id;
  c.save();
  c.lineJoin = 'round'; c.lineCap = 'round';
  const LW = 9;
  const paint = (fill, stroke = line, w = LW) => { if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = w; c.stroke(); } };
  const ell = (x, y, rx, ry, rot = 0, fill = body, stroke = line, w) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); paint(fill, stroke, w); };
  const both = (fn) => { fn(); c.save(); c.translate(600, 0); c.scale(-1, 1); fn(); c.restore(); };
  const poly = (pts, r, fill = body, stroke = line) => { c.beginPath(); const n = pts.length; for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; if (!i) c.moveTo((pts[n - 1][0] + p[0]) / 2, (pts[n - 1][1] + p[1]) / 2); c.arcTo(p[0], p[1], q[0], q[1], r); } c.closePath(); paint(fill, stroke); };
  const curve = (d, fill, stroke = line, w = LW) => { const p = new Path2D(d); if (fill) { c.fillStyle = fill; c.fill(p); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = w; c.stroke(p); } };
  // 울퉁불퉁 구름 모양 (양털·갈기)
  const puff = (x, y, rx, ry, n, bump, fill, stroke = line) => {
    c.beginPath();
    for (let i = 0; i <= n; i++) {
      const A = (i / n) * TAU - Math.PI / 2, x1 = x + Math.cos(A) * rx, y1 = y + Math.sin(A) * ry;
      if (!i) { c.moveTo(x1, y1); continue; }
      const M = ((i - 0.5) / n) * TAU - Math.PI / 2;
      c.quadraticCurveTo(x + Math.cos(M) * (rx + bump * 2), y + Math.sin(M) * (ry + bump * 2), x1, y1);
    }
    c.closePath(); paint(fill, stroke);
  };
  const inHead = (fn) => { c.save(); c.beginPath(); c.ellipse(HEAD.x, HEAD.y, HEAD.rx - 4, HEAD.ry - 4, 0, 0, TAU); c.clip(); fn(); c.restore(); };
  const inBody = (fn) => { c.save(); c.beginPath(); c.ellipse(300, 460, 172, 164, 0, 0, TAU); c.clip(); fn(); c.restore(); };

  // ── 꼬리 (뒤) ──
  if (id === 'fox') { curve('M430 560 C560 600 640 500 610 380 C600 330 560 350 556 390 C545 460 500 480 430 470 Z', body); curve('M612 392 C606 330 566 344 556 390 C574 408 594 404 612 392 Z', '#fff'); }
  if (id === 'cat' || id === 'tiger' || id === 'monkey') { curve('M440 570 C560 590 600 500 560 420', null, line, 46); curve('M440 570 C560 590 600 500 560 420', null, body, 30); }
  if (id === 'dog') { curve('M450 540 C540 520 560 460 540 420', null, line, 48); curve('M450 540 C540 520 560 460 540 420', null, body, 31); }
  if (id === 'lion') { curve('M440 580 C560 600 600 520 566 450', null, line, 34); curve('M440 580 C560 600 600 520 566 450', null, body, 18); puff(562, 430, 26, 30, 7, 8, pt); }
  if (id === 'rabbit') ell(470, 580, 44, 42);

  // ── 귀·뿔·갈기 (머리 뒤) ──
  switch (id) {
    case 'bear': both(() => { ell(160, 98, 56, 54); ell(162, 102, 31, 30, 0, pt, null); }); break;
    case 'cat': case 'tiger':
      if (id === 'cat') both(() => { poly([[118, 210], [124, 20], [262, 92]], 24); poly([[146, 160], [147, 62], [216, 100]], 14, pt, null); });
      else both(() => { ell(162, 98, 54, 52); ell(165, 103, 30, 29, 0, '#fff5e0', null); });
      break;
    case 'fox': both(() => { poly([[112, 220], [104, -26], [272, 90]], 22); poly([[108, 80], [105, -14], [172, 38]], 12, pt, null); poly([[146, 150], [142, 62], [212, 100]], 12, '#fff4e4', null); }); break;
    case 'koala': both(() => { puff(118, 130, 82, 80, 9, 9, body); puff(122, 138, 46, 44, 7, 6, '#f4dcd8', null); }); break;
    case 'lion': puff(300, 212, 206, 190, 15, 22, pt, '#8f430c'); both(() => { ell(168, 88, 46, 44); ell(170, 92, 25, 24, 0, '#fff3d2', null); }); break;
    case 'monkey': both(() => { ell(128, 206, 58, 60); ell(130, 208, 35, 37, 0, pt, null); }); break;
    case 'rabbit': both(() => { ell(206, 6, 46, 118, -0.12); ell(208, 14, 24, 88, -0.12, pt, null); }); break;
    case 'pig': both(() => { poly([[134, 180], [100, 38], [250, 84]], 26); poly([[142, 138], [126, 66], [204, 92]], 16, pt, null); }); break;
    case 'elephant': both(() => { curve('M190 110 C90 20 -44 60 -38 190 C-34 310 70 350 170 300 Z', body); curve('M160 134 C90 76 6 100 8 190 C10 270 80 296 150 268 Z', pt, null); }); break;
    case 'hippo': both(() => { ell(176, 84, 36, 38, -0.4); ell(178, 88, 18, 20, -0.4, pt, null); }); break;
    case 'zebra': both(() => { ell(186, 60, 36, 72, -0.35); ell(188, 66, 17, 46, -0.35, '#f1c9bf', null); }); puff(300, 90, 48, 84, 11, 10, pt, '#1e2326'); break;
    case 'goat': both(() => { curve('M232 96 C222 20 180 -30 124 -40 C134 10 146 70 184 120 Z', pt, '#8a744a'); curve('M150 -4 L176 -16 M164 38 L196 22 M182 78 L216 62', null, '#8a744a', 6); c.save(); c.translate(106, 190); c.rotate(-0.25); ell(0, 0, 74, 33); ell(4, 2, 46, 17, 0, '#f6cfc2', null); c.restore(); }); break;
    case 'owl': both(() => poly([[142, 180], [112, 20], [282, 82]], 18)); break;
    case 'sheep': both(() => { c.save(); c.translate(112, 238); c.rotate(-0.3); ell(0, 0, 62, 29, 0, pt, '#9b6f45'); c.restore(); }); break;
    case 'duck': curve('M296 84 C250 40 268 0 304 -4 C290 24 320 18 330 -12 C362 10 340 60 312 84 Z', body); break;
    default:
  }

  // ── 발 ──
  const bird = id === 'duck' || id === 'owl';
  both(() => {
    if (bird) curve('M150 640 C140 600 180 580 216 582 C262 584 280 610 268 640 C254 654 238 640 230 646 C218 656 204 656 194 646 C184 656 160 656 150 640 Z', pt, id === 'duck' ? '#b5560f' : '#b0720a');
    else if (id === 'frog') curve('M116 640 C100 604 160 572 214 582 C262 590 276 624 262 642 C240 656 226 640 214 646 C200 656 186 656 176 646 C160 656 130 656 116 640 Z', body);
    else {
      const hoof = id === 'goat' || id === 'zebra' || id === 'sheep' || id === 'pig';
      ell(198, 598, 74, 48, -0.08, id === 'sheep' ? pt : body, id === 'sheep' ? '#9b6f45' : line);
      if (hoof) { c.save(); c.beginPath(); c.ellipse(198, 598, 70, 44, -0.08, 0, TAU); c.clip(); c.fillStyle = id === 'zebra' ? '#33393d' : id === 'pig' ? '#e98481' : '#8b7758'; c.fillRect(110, 616, 180, 60); c.restore(); }
      else { ell(196, 606, 34, 22, 0, id === 'koala' ? '#6a767d' : belly, null); for (const dx of [-36, -4, 28]) ell(198 + dx, 574, 10, 10, 0, id === 'koala' ? '#6a767d' : belly, null); }
    }
  });

  // ── 몸통 ──
  if (id === 'sheep') puff(300, 462, 168, 158, 15, 20, body);
  else ell(300, 460, 176, 168);
  if (id === 'tiger') inBody(() => { c.fillStyle = pt; both(() => { for (const y of [380, 440, 500, 556]) { c.beginPath(); c.moveTo(110, y - 16); c.quadraticCurveTo(170, y - 8, 204, y + 8); c.quadraticCurveTo(160, y + 14, 110, y + 12); c.fill(); } }); });
  if (id === 'zebra') inBody(() => { c.fillStyle = pt; both(() => { for (const y of [360, 412, 464, 516, 568]) { c.beginPath(); c.moveTo(100, y - 14); c.quadraticCurveTo(170, y - 10, 212, y + 8); c.quadraticCurveTo(160, y + 16, 100, y + 14); c.fill(); } }); });
  // 배
  ell(BELLY.x, BELLY.y, 122, 118, 0, belly, null);

  // ── 팔 (양옆으로 벌려 씻을 준비) ──
  both(() => {
    if (bird) { curve('M150 360 C80 380 50 450 66 520 C74 546 96 536 104 516 C110 540 134 536 140 512 C160 520 176 470 172 420 Z', body); }
    else {
      c.save(); c.translate(134, 420); c.rotate(0.55);
      ell(0, 0, 45, 88, 0, id === 'sheep' ? pt : body, id === 'sheep' ? '#9b6f45' : line);
      if (id === 'tiger' || id === 'zebra') { c.fillStyle = pt; for (const y of [-26, 8]) { c.beginPath(); c.moveTo(-42, y); c.quadraticCurveTo(-10, y + 4, 8, y + 14); c.quadraticCurveTo(-16, y + 20, -42, y + 16); c.fill(); } }
      if (id === 'monkey' || id === 'bear' || id === 'koala') ell(0, 52, 25, 24, 0, id === 'koala' ? '#6a767d' : belly, null);
      c.restore();
    }
  });

  // ── 머리 ──
  if (id === 'goat') curve('M256 320 C264 384 288 416 306 424 C324 400 342 370 344 320 Z', '#fff', line, 7);
  if (id === 'frog') both(() => ell(208, 98, 62, 60));
  if (id === 'sheep') { puff(300, 196, 158, 132, 14, 20, body); ell(300, 236, 116, 106, 0, pt, '#9b6f45'); puff(300, 118, 84, 38, 9, 14, body); }
  else if (id === 'hippo') { ell(300, 168, 146, 112); ell(300, 268, 182, 96); }
  else if (id === 'zebra' || id === 'goat') { ell(300, 206, 150, 146); }
  else ell(HEAD.x, HEAD.y, HEAD.rx, HEAD.ry);

  // ── 머리 무늬·주둥이 ──
  switch (id) {
    case 'bear': ell(300, 262, 72, 56, 0, belly, null); break;
    case 'cat':
      inHead(() => { c.fillStyle = '#e8862c'; for (const [x, w] of [[300, 15], [258, 12], [342, 12]]) { c.beginPath(); c.moveTo(x - w, 60); c.lineTo(x + w, 60); c.quadraticCurveTo(x + w * 0.6, 118, x, 132 - Math.abs(x - 300) * 0.3); c.quadraticCurveTo(x - w * 0.6, 118, x - w, 60); c.fill(); } });
      both(() => ell(268, 262, 42, 34, 0, belly, null));
      both(() => curve('M196 252 L96 236 M198 274 L98 284', null, line, 6)); break;
    case 'tiger':
      inHead(() => { c.fillStyle = pt; for (const [y, w] of [[92, 66], [122, 48], [150, 28]]) { c.beginPath(); c.moveTo(300 - w, y - 4); c.quadraticCurveTo(300, y + 14, 300 + w, y - 4); c.quadraticCurveTo(300, y + 32, 300 - w, y - 4); c.fill(); } both(() => { for (const y of [196, 236, 274]) { c.beginPath(); c.moveTo(130, y - 10); c.quadraticCurveTo(170, y - 4, 192, y + 6); c.quadraticCurveTo(164, y + 14, 130, y + 12); c.fill(); } }); });
      both(() => ell(268, 266, 44, 36, 0, belly, null)); break;
    case 'dog':
      inHead(() => ell(372, 190, 66, 76, 0.2, pt, null)); ell(300, 266, 74, 54, 0, belly, null);
      both(() => curve('M172 92 C96 84 58 170 76 262 C88 316 148 312 158 256 C166 206 170 170 206 124 Z', pt, '#7a4a20')); break;
    case 'fox': inHead(() => both(() => curve('M120 214 C190 206 262 250 300 280 L300 380 L110 380 Z', '#fff4e4', null))); break;
    case 'duck': curve('M206 240 C230 206 370 206 394 240 C408 268 356 284 300 284 C244 284 192 268 206 240 Z', pt, '#b5560f'); curve('M216 250 C260 262 340 262 384 250', null, '#b5560f', 6); both(() => ell(272, 228, 6, 4, 0, '#b5560f', null)); break;
    case 'frog': break;
    case 'elephant':
      curve('M256 222 C252 276 262 330 318 342 C372 352 402 322 398 286 C396 262 362 262 362 286 C362 300 348 304 338 294 C330 284 340 250 342 222', body);
      curve('M262 258 C284 266 316 266 336 256 M270 292 C290 298 312 294 330 284', null, line, 5); break;
    case 'hippo': both(() => { ell(248, 238, 13, 17, 0.2, line, null); }); both(() => { c.beginPath(); c.roundRect(244, 316, 26, 30, 8); paint('#fff', line, 6); }); break;
    case 'koala': c.beginPath(); c.roundRect(266, 196, 68, 92, 34); paint(pt, null); ell(284, 218, 9, 14, 0.3, 'rgba(255,255,255,.45)', null); break;
    case 'lion': both(() => ell(268, 266, 44, 36, 0, belly, null)); break;
    case 'monkey': c.beginPath(); c.moveTo(300, 128); c.bezierCurveTo(260, 84, 166, 118, 188, 206); c.bezierCurveTo(150, 280, 220, 338, 300, 338); c.bezierCurveTo(380, 338, 450, 280, 412, 206); c.bezierCurveTo(434, 118, 340, 84, 300, 128); c.closePath(); paint(pt, null); both(() => ell(286, 246, 5, 7, 0.4, line, null)); break;
    case 'owl': both(() => ell(228, 196, 78, 76, 0, belly, line, 7)); poly([[272, 226], [328, 226], [300, 284]], 12, pt, '#b0720a'); break;
    case 'pig': ell(300, 254, 66, 48, 0, pt, line, 7); both(() => ell(278, 254, 10, 16, 0, line, null)); break;
    case 'rabbit': both(() => ell(276, 262, 34, 27, 0, '#fff', null)); break;
    case 'zebra':
      c.save(); c.beginPath(); c.ellipse(300, 206, 146, 142, 0, 0, TAU); c.clip(); c.fillStyle = pt;
      both(() => { for (const y of [120, 166, 212, 254]) { c.beginPath(); c.moveTo(140, y - 12); c.quadraticCurveTo(190, y - 8, 214, y + 4); c.quadraticCurveTo(180, y + 14, 140, y + 12); c.fill(); } });
      for (const [y, w] of [[84, 44], [116, 30]]) { c.beginPath(); c.moveTo(300 - w, y); c.quadraticCurveTo(300, y + 22, 300 + w, y); c.quadraticCurveTo(300, y + 40, 300 - w, y); c.fill(); }
      c.restore(); ell(300, 282, 92, 62, 0, '#59636a', '#33393d', 8); both(() => ell(262, 268, 9, 13, 0.2, '#23282b', null)); break;
    case 'goat': ell(300, 272, 74, 56, 0, '#fff', null); break;
    default:
  }
  // 볼터치
  if (!['koala', 'zebra', 'owl', 'duck'].includes(id)) {
    const y = id === 'hippo' ? 250 : id === 'frog' ? 196 : id === 'monkey' ? 252 : 250, x = id === 'sheep' ? 224 : id === 'monkey' ? 220 : id === 'hippo' ? 164 : 176;
    c.globalAlpha = 0.6; both(() => ell(x, y, 23, 15, 0, id === 'fox' ? '#ffb08a' : '#ff9d8a', null)); c.globalAlpha = 1;
  }
  c.restore();
}

// GPT 그림의 표정: 웃는 그림에서 머리(배 위쪽)만, 깜빡임은 눈 자리만 덮음. 눈동자는 움직이지 않음
function artFace(c, pic, eyes, mouth) {
  const happy = eyes === 'happy' || eyes === 'squint' || mouth === 'laugh', { y, dx, r } = pic.eyes;
  if (!happy && eyes !== 'blink') return;
  c.save(); c.beginPath();
  if (happy) c.rect(BOX.x, BOX.y, BOX.w, 362 - BOX.y);
  else for (const s of [-1, 1]) c.rect(300 + s * dx - r * 1.9, y - r * 1.7, r * 3.8, r * 3.2);
  c.clip(); pic.draw(c, true); c.restore();
}

// 표정. eyes: open·happy(^^)·squint(><)·blink, look: {x,y} -1~1, mouth: smile·laugh·sad·o
export function drawFace(c, a, { eyes = 'open', look = null, mouth = 'smile' } = {}) {
  const pic = animalArt(a); if (pic) { artFace(c, pic, eyes, mouth); return; }
  const id = a.id, e = eyesOf(a), dark = '#2b2320', line = a.c[1];
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  const lx = (look?.x || 0) * (e.white ? 12 : 8), ly = (look?.y || 0) * (e.white ? 12 : 7);
  for (const s of [-1, 1]) {
    const x = 300 + s * e.dx, y = e.y;
    if (e.white) { c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, e.white * (id === 'owl' ? 0.86 : 0.9), 0, TAU); c.fill(); }
    if (eyes === 'open') {
      c.fillStyle = dark; c.beginPath(); c.ellipse(x + lx, y + ly, e.r, e.r * 1.15, 0, 0, TAU); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(x + lx + e.r * 0.32, y + ly - e.r * 0.42, e.r * 0.36, 0, TAU); c.fill();
      c.beginPath(); c.arc(x + lx - e.r * 0.34, y + ly + e.r * 0.46, e.r * 0.17, 0, TAU); c.fill();
    } else {
      c.strokeStyle = dark; c.lineWidth = 9; c.beginPath(); const r = Math.max(20, e.r * 1.1);
      if (eyes === 'happy') { c.moveTo(x - r, y + 7); c.quadraticCurveTo(x, y - r - 6, x + r, y + 7); }
      else if (eyes === 'blink') { c.moveTo(x - r, y); c.quadraticCurveTo(x, y + 12, x + r, y); }
      else { c.moveTo(x - s * -r * 0.8, y - r * 0.75); c.lineTo(x + s * -r * 0.7, y); c.lineTo(x - s * -r * 0.8, y + r * 0.75); }
      c.stroke();
    }
  }
  // 코
  const nose = { bear: 240, cat: 240, tiger: 244, dog: 240, fox: 272, lion: 244, rabbit: 244, goat: 246, sheep: 250 }[id];
  if (nose) {
    const pink = id === 'cat' || id === 'rabbit' || id === 'tiger' || id === 'sheep' || id === 'goat';
    c.fillStyle = pink ? '#f0776f' : dark; const w = id === 'bear' || id === 'dog' ? 23 : 17;
    c.beginPath(); c.moveTo(300 - w, nose - w * 0.5); c.quadraticCurveTo(300, nose - w, 300 + w, nose - w * 0.5); c.quadraticCurveTo(300 + w * 0.8, nose + w * 0.5, 300, nose + w * 0.8); c.quadraticCurveTo(300 - w * 0.8, nose + w * 0.5, 300 - w, nose - w * 0.5); c.fill();
  }
  // 입
  if (id === 'duck' || id === 'owl') { if (mouth === 'laugh' && id === 'duck') { c.fillStyle = '#a33b20'; c.beginPath(); c.ellipse(300, 278, 48, 20, 0, 0, Math.PI); c.fill(); } c.restore(); return; }
  const my = { frog: 214, elephant: 0, hippo: 300, koala: 304, monkey: 280, pig: 314, zebra: 304, fox: 292, goat: 270, sheep: 272 }[id] ?? 264;
  if (id === 'elephant') { if (mouth !== 'sad') { c.strokeStyle = line; c.lineWidth = 7; c.beginPath(); c.moveTo(214, 292); c.quadraticCurveTo(228, 312, 250, 310); c.stroke(); } c.restore(); return; }
  const wide = id === 'frog' ? 86 : id === 'hippo' ? 70 : 30, col = id === 'zebra' ? '#15191b' : id === 'koala' || id === 'pig' || id === 'hippo' || id === 'frog' || id === 'monkey' ? line : dark;
  c.strokeStyle = col; c.lineWidth = 7;
  if (mouth === 'laugh') {
    const w = Math.min(wide, 62), h = id === 'frog' ? 62 : 38;
    c.fillStyle = '#8c2f27'; c.beginPath(); c.moveTo(300 - w, my); c.quadraticCurveTo(300, my + 10, 300 + w, my); c.quadraticCurveTo(300 + w * 0.8, my + h, 300, my + h); c.quadraticCurveTo(300 - w * 0.8, my + h, 300 - w, my); c.closePath(); c.fill(); c.stroke();
    c.save(); c.clip(); c.fillStyle = '#ff8f80'; c.beginPath(); c.ellipse(300, my + h, w * 0.62, h * 0.42, 0, 0, TAU); c.fill(); c.restore();
  } else if (mouth === 'o') { c.fillStyle = '#8c2f27'; c.beginPath(); c.ellipse(300, my + 14, 14, 17, 0, 0, TAU); c.fill(); c.stroke(); }
  else if (mouth === 'sad') { c.beginPath(); c.moveTo(300 - wide * 0.8, my + 18); c.quadraticCurveTo(300, my - 4, 300 + wide * 0.8, my + 18); c.stroke(); }
  else if (wide > 40) { c.beginPath(); c.moveTo(300 - wide, my - 4); c.quadraticCurveTo(300, my + 34, 300 + wide, my - 4); c.stroke(); }
  else { c.beginPath(); c.moveTo(300 - wide, my + 4); c.quadraticCurveTo(300 - wide / 2, my + 22, 300, my + 4); c.quadraticCurveTo(300 + wide / 2, my + 22, 300 + wide, my + 4); c.stroke(); }
  c.restore();
}

// 양머리 수건: 머리 위에 얹음 (탕에 들어갈 때)
export function drawTowel(c, a) {
  const pic = animalArt(a), y = pic ? pic.eyes.y - 98 : { frog: 22, hippo: 92, sheep: 82, zebra: 88, rabbit: 104, duck: 92, owl: 96, goat: 96 }[a.id] ?? 102;
  const img = art('towel'); if (img) { const w = 424; c.drawImage(img, 300 - w / 2, y - 92, w, w * img.height / img.width); return; }
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = '#c9a24a'; c.lineWidth = 8;
  c.fillStyle = '#fff3c4';
  c.beginPath(); c.moveTo(158, y + 34); c.quadraticCurveTo(180, y - 52, 300, y - 56); c.quadraticCurveTo(420, y - 52, 442, y + 34); c.quadraticCurveTo(300, y - 6, 158, y + 34); c.closePath(); c.fill(); c.stroke();
  for (const x of [150, 450]) {
    c.beginPath(); c.arc(x, y + 22, 45, 0, TAU); c.fillStyle = '#fff3c4'; c.fill(); c.stroke();
    c.beginPath(); for (let i = 0; i < 26; i++) { const A = i * 0.42, r = 4 + i * 1.15; const px = x + Math.cos(A) * r, py = y + 22 + Math.sin(A) * r; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.lineWidth = 6; c.stroke(); c.lineWidth = 8;
  }
  c.strokeStyle = '#ff6a55'; c.lineWidth = 9; c.beginPath(); c.moveTo(196, y - 2); c.quadraticCurveTo(300, y - 48, 404, y - 2); c.stroke();
  c.restore();
}
