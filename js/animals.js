// 목욕탕 손님 18마리. letter = 배에 숨어 있는 알파벳, en = 영어 이름, ko = 우리말 이름
//  c: 몸 색 [몸, 그늘·외곽선, 배, 포인트]  · kind 별 생김새는 js/draw-animal.js
export const ANIMALS = [
  { id: 'bear', letter: 'B', en: 'Bear', ko: '곰', c: ['#b97a45', '#7d4c25', '#f6dfb8', '#e8b987'] },
  { id: 'cat', letter: 'C', en: 'Cat', ko: '고양이', c: ['#ffb25c', '#c4701f', '#fff1d6', '#ff8f7a'] },
  { id: 'dog', letter: 'D', en: 'Dog', ko: '강아지', c: ['#f4d6a0', '#a8763a', '#fffaf0', '#b9783f'] },
  { id: 'duck', letter: 'D', en: 'Duck', ko: '오리', c: ['#ffd84a', '#c79312', '#fff6cf', '#ff8a2b'] },
  { id: 'elephant', letter: 'E', en: 'Elephant', ko: '코끼리', c: ['#9fbdd6', '#5b7f9e', '#e7f1f8', '#f7b8b0'] },
  { id: 'fox', letter: 'F', en: 'Fox', ko: '여우', c: ['#ff8a3c', '#b8500f', '#fff4e4', '#4a2c1c'] },
  { id: 'frog', letter: 'F', en: 'Frog', ko: '개구리', c: ['#7ccf52', '#3f8a26', '#eefbcf', '#ff9d8a'] },
  { id: 'goat', letter: 'G', en: 'Goat', ko: '염소', c: ['#f3efe6', '#9c8f7a', '#ffffff', '#c9b48c'] },
  { id: 'hippo', letter: 'H', en: 'Hippo', ko: '하마', c: ['#a7a3c4', '#6a658c', '#efe9f3', '#f3aeb0'] },
  { id: 'koala', letter: 'K', en: 'Koala', ko: '코알라', c: ['#aab4ba', '#6a767d', '#f4f6f5', '#3b4247'] },
  { id: 'lion', letter: 'L', en: 'Lion', ko: '사자', c: ['#ffcf6b', '#b97a1c', '#fff3d2', '#d9731f'] },
  { id: 'monkey', letter: 'M', en: 'Monkey', ko: '원숭이', c: ['#a5673d', '#683b1d', '#fbdcb4', '#fbdcb4'] },
  { id: 'owl', letter: 'O', en: 'Owl', ko: '부엉이', c: ['#a97c50', '#694527', '#f7e6c6', '#ffb02e'] },
  { id: 'pig', letter: 'P', en: 'Pig', ko: '돼지', c: ['#ffb3b0', '#d2716f', '#ffe6df', '#f88f8d'] },
  { id: 'rabbit', letter: 'R', en: 'Rabbit', ko: '토끼', c: ['#fbf7f0', '#a99b8c', '#ffffff', '#ffb9b0'] },
  { id: 'sheep', letter: 'S', en: 'Sheep', ko: '양', c: ['#fffaf0', '#b3a48c', '#fff6e0', '#e6b98c'] },
  { id: 'tiger', letter: 'T', en: 'Tiger', ko: '호랑이', c: ['#ffa53a', '#a85c0c', '#fff5e0', '#3d2a1c'] },
  { id: 'zebra', letter: 'Z', en: 'Zebra', ko: '얼룩말', c: ['#fbfbf8', '#6b7073', '#ffffff', '#33393d'] },
];
export const byId = (id) => ANIMALS.find((a) => a.id === id);

// 알파벳을 우리말로 읽는 법 (한국어 목소리가 또박또박 읽게)
export const LETTER_KO = { B: '비', C: '씨', D: '디', E: '이', F: '에프', G: '지', H: '에이치', K: '케이', L: '엘', M: '엠', O: '오', P: '피', R: '알', S: '에스', T: '티', Z: '지' };
// 받침에 맞는 '로/으로' (엠 → 엠으로, 엘 → 엘로)
export const letterRo = (L) => { const w = LETTER_KO[L], t = (w.charCodeAt(w.length - 1) - 0xac00) % 28; return w + (t && t !== 8 ? '으로' : '로'); };

// 게임이 읽는 모든 말 (tools/voice-lines.mjs 도 이 표를 그대로 씀)
export const LINES = {
  start: '어서 오세요! 동물 목욕탕이에요!',
  scrub: ['쓱쓱 문질러 주세요!', '진흙투성이예요! 씻겨 주세요!', '뽀득뽀득 문질러요!'],
  pourCam: '두 팔을 번쩍 들었다가, 물을 부어요!',
  pourTouch: '바가지로 물을 부어요!',
  shake: '푸르르르!',
  clean: ['와, 깨끗해졌다!', '반짝반짝해요!', '아이, 시원해!'],
  who: (L) => `${LETTER_KO[L]}! ${letterRo(L)} 시작하는 동물은 누구일까?`,
  yes: '맞았어요!',
  all: '모두 깨끗해졌어요! 참 잘했어요!',
  book: '단골손님 수첩이에요!',
};
