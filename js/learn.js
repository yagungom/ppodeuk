// 따라 하기 (처음 한 번): 첫 손님을 씻기는 동안 어린이(카메라)·손가락이 문지르기와 물 붓기를 같이 해 보여 줌.  틀은 js/coach.js
//  말은 놀이가 스스로 해 주므로 여기서는 그림만
import { Coach, at } from './coach.js';

export const KEY = 'ppodeuk.learned';

export function startLearn(B, opts) {
  const touch = opts.input === 'touch', shirt = '#ffd23f', on = (p) => ({ x: p.x / B.W, y: p.y / B.H });
  const over = () => (B.round || 0) > 0 || ['shake', 'show', 'leave', 'party'].includes(B.state);
  const steps = [
    { id: 'rub', now: () => B.state === 'scrub', done: () => over() || B.state === 'rinse', loop: 1.8,
      kid: (q) => { const s = Math.sin(q * 7); return { shirt, L: [-70 + s * 22, 6 + Math.cos(q * 7) * 18], R: [70 + s * 22, 6 - Math.cos(q * 7) * 18], tilt: s * 0.05, face: 'open' }; },
      finger: () => { const s = Math.sin(B.guide.t * 5); return B.t - B.lastRub < 0.5 ? null : { ...on(B.toScreen(300 + s * 130, 400 + Math.sin(B.guide.t * 2.1) * 110)), press: 0.9 }; } },
    { id: 'pour', now: () => B.state === 'rinse' && B.bucket.mode !== 'pour', done: over, loop: 2.4,
      kid: (q) => { const k = at(q, 0.2, 0, 0.7, 1, 1.4, 1, 1.65, 0); return { shirt, L: [-58 + 4 * k, 74 - 168 * k], R: [58 - 4 * k, 74 - 168 * k], face: k > 0.5 ? 'smile' : 'open' }; },
      finger: () => { if (B.bucket.mode !== 'rest') return null; const a = on(B.rest), b = on(B.toScreen(330, 60)); return { ...a, x2: b.x, y2: b.y }; } },
  ];
  return new Coach({ ...opts, key: KEY, beside: true, here: () => touch || B.people > 0, steps: steps.map((s) => ({ ...s, kid: touch ? null : s.kid, finger: touch ? s.finger : null })) });
}
