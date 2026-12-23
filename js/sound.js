// 목욕탕 효과음 — 모두 직접 합성(음원 파일 없음): 뽀득뽀득, 보글, 촤아, 푸르르르, 풍덩, 반짝
import { Sound } from './audio.js';

export class GameSound extends Sound {
  _noise(dur, { type = 'bandpass', freq = 1800, q = 1.2, vol = 0.4, when = 0, slideTo = null, attack = 0.005, trem = 0 } = {}) {
    if (!this.ctx || !this.noise) return;
    const t = this.ctx.currentTime + when;
    const src = this.ctx.createBufferSource(); src.buffer = this._flat || (this._flat = this._flatNoise()); src.loop = true;
    const f = this.ctx.createBiquadFilter(); f.type = type; f.Q.value = q; f.frequency.setValueAtTime(freq, t);
    if (slideTo) f.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let out = g;
    if (trem) {   // 부르르 떨리는 소리
      const am = this.ctx.createGain(); am.gain.value = 0.5; const o = this.ctx.createOscillator(), og = this.ctx.createGain();
      o.type = 'square'; o.frequency.value = trem; og.gain.value = 0.5; o.connect(og); og.connect(am.gain); o.start(t); o.stop(t + dur); g.connect(am); out = am;
    }
    src.connect(f); f.connect(g); out.connect(this.master); src.start(t); src.stop(t + dur + 0.05);
  }
  _flatNoise() { const n = this.ctx.sampleRate, b = this.ctx.createBuffer(1, n, n), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return b; }
  // 진흙 문지르기: 쓱
  rub(power = 0.5) { this.sfx(() => this._noise(0.13, { freq: 900 + Math.random() * 500, q: 0.9, vol: 0.1 + power * 0.14, attack: 0.03 })); }
  // 깨끗해질수록 뽀득! (물기 있는 삑 소리)
  squeak(k = 0) { this.sfx(() => { const f = 760 + k * 520 + Math.random() * 160; this.tone(f, 0.075, { type: 'triangle', vol: 0.13, slide: f * 1.55 }); this.tone(f * 1.2, 0.085, { type: 'triangle', vol: 0.12, slide: f * 1.95, when: 0.09 }); }); }
  bubble() { this.sfx(() => { const f = 300 + Math.random() * 500; this.tone(f, 0.07, { vol: 0.09, slide: f * 2.1 }); }); }
  // 진흙이 뽁 떨어짐
  pop() { this.sfx(() => { this.tone(220, 0.12, { vol: 0.35, slide: 880 }); this._noise(0.1, { type: 'lowpass', freq: 1800, slideTo: 300, vol: 0.25 }); }); }
  letter() { this.sfx(() => [659, 988, 1319].forEach((f, i) => this.tone(f, 0.22, { type: 'triangle', vol: 0.2, when: i * 0.07 }))); }
  fill() { this.sfx(() => [0, 1, 2, 3].forEach((i) => this.tone(330 + i * 90, 0.1, { vol: 0.12, slide: 480 + i * 130, when: i * 0.06 }))); }
  // 촤아아
  pour() { this.sfx(() => { this._noise(1.0, { type: 'bandpass', freq: 2600, slideTo: 700, q: 0.5, vol: 0.55, attack: 0.05 }); this._noise(0.8, { type: 'lowpass', freq: 500, vol: 0.4, when: 0.12, attack: 0.08 }); }); }
  // 푸르르르르
  shake() { this.sfx(() => { this._noise(1.25, { type: 'bandpass', freq: 700, slideTo: 1500, q: 0.8, vol: 0.55, attack: 0.08, trem: 21 }); this.tone(150, 1.1, { type: 'sawtooth', vol: 0.05, slide: 230 }); }); }
  sparkle() { this.sfx(() => [1568, 2093, 2637, 3136].forEach((f, i) => this.tone(f, 0.16, { vol: 0.09, when: i * 0.07 }))); }
  // 풍덩
  splash() { this.sfx(() => { this.tone(420, 0.22, { vol: 0.3, slide: 110 }); this._noise(0.6, { type: 'lowpass', freq: 2200, slideTo: 300, vol: 0.45, when: 0.06 }); [0.3, 0.4, 0.52].forEach((w) => this.tone(380 + Math.random() * 300, 0.08, { vol: 0.1, slide: 1100, when: w })); }); }
  // 뒤뚱뒤뚱 걸어 들어옴
  waddle() { this.sfx(() => [0, 0.22, 0.44, 0.66].forEach((w, i) => this.tone(i % 2 ? 330 : 262, 0.1, { type: 'triangle', vol: 0.14, slide: i % 2 ? 392 : 311, when: w }))); }
  nope() { this.sfx(() => [392, 349].forEach((f, i) => this.tone(f, 0.16, { type: 'triangle', vol: 0.14, when: i * 0.14 }))); }
  finish() { this.sfx(() => { [523, 659, 784, 1047, 880, 1047, 1319].forEach((f, i) => this.tone(f, 0.2, { type: 'triangle', vol: 0.22, when: i * 0.11 })); }); }
  click() { this.sfx(() => this.tone(880, 0.06, { type: 'triangle', vol: 0.14 })); }
}
