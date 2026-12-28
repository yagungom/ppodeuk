// 뽀득뽀득! 동물 목욕탕 — 화면 흐름: 시작 → (카메라 준비) → 손님 씻기기 → 다 같이 탕에 → 단골손님 수첩
import { $, $$, store, el } from './util.js';
import { letterRo, ANIMALS, LINES, byId } from './animals.js';
import { Bath } from './bath.js';
import { bodyCanvas, Dirt } from './dirt.js';
import { BOX, drawFace } from './draw-animal.js';
import { CameraVision, FakeVision } from './vision.js';
import { GameSound } from './sound.js';
import { speech } from './speech.js';
import { loadArt } from './art.js';
import * as fs from './fullscreen.js';
import { wantsPractice, askPractice } from './coach.js';
import { startLearn, KEY as LEARN } from './learn.js';

const SET_KEY = 'ppodeuk.settings', BOOK_KEY = 'ppodeuk.book';
const settings = Object.assign({ sfx: true, bgm: true, voice: true, mirror: true, reach: '1', cam: '', mode: 'normal' }, store.get(SET_KEY, {}));
const save = () => store.set(SET_KEY, settings);
const book = () => { const b = store.get(BOOK_KEY, {}); return b && typeof b === 'object' ? b : {}; };
const q = new URLSearchParams(location.search);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const sound = new GameSound();
const app = { screen: 'title', input: 'touch', vision: null, queue: [], i: 0, talk: 0, run: 0 };

// ── 말하기: 앞의 말은 끊고 새 말을 차례로 ──
async function say(...lines) {
  const id = ++app.talk; if (!settings.voice) return;
  speech.stop();
  for (const l of lines) {
    if (id !== app.talk) return;
    if (typeof l === 'number') { await wait(l); continue; }
    const isEn = typeof l === 'object';
    await speech.say(isEn ? l.en : l, isEn ? { lang: 'en-US', rate: 0.85, pitch: 1.1, maxMs: 2500 } : { lang: 'ko-KR', rate: 0.95, pitch: 1.15, maxMs: 5000 });
  }
}
const en = (t) => ({ en: t });
const nameLines = (a) => [en(`${a.letter}!`), 120, en(`${a.en}!`), 120, `${a.ko}!`];

let hintTimer = 0;
function hint(text, ms = 5000) {
  const h = $('#hint'); clearTimeout(hintTimer);
  if (text) { h.textContent = text; hintTimer = setTimeout(() => h.classList.remove('on'), ms); }
  h.classList.toggle('on', !!text);
}

const cam = () => app.input === 'camera';
const rubHint = () => hint(cam() ? '팔을 쓱쓱 움직여서 문질러요' : '손가락으로 쓱쓱 문질러요');
const pourHint = () => hint(cam() ? '두 팔을 번쩍 들었다가 내리면 촤아!' : '바가지를 끌어다 부어요 (톡 눌러도 돼요)', 6000);
const pourLine = () => (cam() ? LINES.pourCam : LINES.pourTouch);
// 둘이면 비누칠·물 붓기를 나눠 맡고 손님마다 바꿈 (안내만, 누가 해도 됨)
const roles = () => (cam() && bath.people > 1 ? (app.i % 2 ? '왼쪽은 물 붓기, 오른쪽은 비누칠!' : '왼쪽은 비누칠, 오른쪽은 물 붓기!') : '');

const bath = new Bath($('#game'), $('#hands'), {
  onState(s) { document.body.dataset.state = s; },
  onReady() { const r = roles(); if (r) hint(r); else rubHint(); say(pick(LINES.scrub)); },
  onRub(k, got) { if (got) sound.rub(k); if (k > 0.35 || !got) sound.squeak(k); else if (Math.random() < 0.4) sound.bubble(); },
  onLetter(a) { sound.pop(); sound.letter(); hint(''); say(...nameLines(a)); },
  onClean() { sound.pop(); pourHint(); const id = app.run; setTimeout(() => { if (id === app.run && bath.state === 'rinse' && bath.pours === 0 && bath.bucket.mode === 'rest') say(pourLine()); }, 1900); },
  onGrab() { sound.fill(); },
  onRaise() { sound.fill(); },
  onPour() { sound.pour(); },
  onMore() { hint('한 번 더!', 2500); },
  onShake() { hint(''); sound.shake(); say(LINES.shake); bath.pop('푸르르르!', { y: innerHeight * 0.2, size: 1.05, color: '#2e86c1' }); },
  onShow(a) { sound.sparkle(); addBook(a); const id = app.run; say(pick(LINES.clean), 150, en(`${a.en}!`), 100, `${a.ko}!`); setTimeout(() => { if (id === app.run) bath.leave(); }, 3900); },
  onSplash() { sound.splash(); const id = app.run; app.i++; dots(); setTimeout(() => { if (id === app.run) next(); }, 1000); },
  onIdle(s) { if (s === 'scrub') { rubHint(); say(LINES.scrub[2]); } else { pourHint(); say(pourLine()); } },
  onPick(ok, a) { if (ok) { sound.letter(); hint(''); say(LINES.yes, 100, ...nameLines(a)); } else { sound.nope(); say(en(`${a.en}!`), 100, `${a.ko}!`); } },
  onName(a) { sound.bubble(); say(...nameLines(a)); },
  onPeople() { if (app.screen === 'play' && bath.bucketOn && roles()) hint(roles()); },
});

// ── 화면 ──
const SCREENS = ['title', 'setup', 'loading', 'camerr', 'play', 'done', 'book'];
function show(name) {
  for (const s of SCREENS) $(`#scr-${s}`).classList.toggle('on', s === name);
  document.body.dataset.screen = name; app.screen = name; hint('');
}
const overlay = (id, on) => $(`#scr-${id}`).classList.toggle('on', on);
const unlock = () => { sound.unlock(); speech.unlock(); };
const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

function goTitle() {
  endGuide();
  app.run++; app.talk++; speech.stop(); sound.stopBgm(); stopCamera();
  show('title'); bath.title(shuffle(ANIMALS).slice(0, bath.land ? 5 : 3)); updateCount();
}
function setMode(m) {
  settings.mode = m; save();
  $$('.mode-btn').forEach((b) => { const on = b.dataset.mode === m; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
}
$$('.mode-btn').forEach((b) => b.addEventListener('click', () => { unlock(); sound.click(); setMode(b.dataset.mode); }));
let want = 'touch';   // 고르기 창을 연 단추 (카메라로 / 폰으로)
function openSetup(input) { unlock(); sound.click(); want = input; $('#scr-setup .privacy').hidden = input !== 'camera'; show('setup'); }
$('#btn-touch').addEventListener('click', () => openSetup('touch'));
$('#btn-cam').addEventListener('click', () => openSetup('camera'));
$('#btn-setup-back').addEventListener('click', () => { sound.click(); show('title'); });
$('#btn-go').addEventListener('click', () => { unlock(); if (want === 'camera') { startCamera(); return; } stopCamera(); app.input = 'touch'; startGame(); });
$('#btn-camerr-touch').addEventListener('click', () => { unlock(); app.input = 'touch'; startGame(); });
$('#btn-camerr-back').addEventListener('click', goTitle);
$('#btn-load-cancel').addEventListener('click', goTitle);

async function startCamera() {
  show('loading'); const msg = $('#loading-msg'); msg.textContent = '카메라를 켜고 있어요…';
  try {
    if (!app.vision) app.vision = q.has('fake') ? new FakeVision(Number(q.get('fake')) || 1) : new CameraVision();
    await app.vision.init((m) => { msg.textContent = m; });
    if (app.screen !== 'loading') return;
    msg.textContent = '카메라를 켜고 있어요…';
    await app.vision.start(settings.cam || null);
    if (app.screen !== 'loading') { app.vision.stop(); return; }
    bath.setVision(app.vision); app.input = 'camera'; fillCameras(); startGame();
  } catch (e) {
    console.warn(e); const n = e?.name || '';
    $('#camerr-msg').textContent = n === 'NotAllowedError' ? '카메라 사용을 허락해 주세요. 주소창 옆 자물쇠(또는 설정)에서 카메라를 허용으로 바꾼 뒤 다시 눌러요.'
      : n === 'NotFoundError' ? '이 기기에서 카메라를 찾지 못했어요.'
        : n === 'NotReadableError' ? '다른 앱이 카메라를 쓰고 있어요. 그 앱을 닫고 다시 해 보세요.'
          : '카메라나 손 찾기 엔진을 준비하지 못했어요. 손가락으로도 씻길 수 있어요.';
    show('camerr');
  }
}
function stopCamera() { app.vision?.stop(); bath.setVision(null); }
async function fillCameras() {
  const list = await CameraVision.listCameras(), sel = $('#set-cam'); sel.textContent = '';
  list.forEach((c, i) => sel.append(el('option', { value: c.deviceId, text: c.label || `카메라 ${i + 1}` })));
  sel.value = app.vision?.deviceId || settings.cam || ''; $('#cam-row').hidden = list.length < 2;
}

// ── 놀이 ──
// 손님 순서: 덜 씻긴 동물 먼저. 앞의 셋은 그냥 씻기고, 넷째·여섯째는 알파벳을 보고 고르기 (아기 모드는 고르기 없음)
function makeQueue() {
  const b = book(), n = settings.mode === 'baby' ? 5 : 6, used = new Set(), out = [];
  const first = q.get('animal') && byId(q.get('animal'));
  for (const a of [...(first ? [first] : []), ...shuffle(ANIMALS).sort((x, y) => (b[x.id] || 0) - (b[y.id] || 0))]) {
    if (used.has(a.letter)) continue;
    used.add(a.letter); out.push(a); if (out.length === n) break;
  }
  return out;
}
function endGuide() { bath.guide?.close(); bath.guide = null; }
function startGame() {
  app.run++; app.i = 0; app.queue = makeQueue();
  bath.newGame({ baby: settings.mode === 'baby', input: app.input }); bath.reachMul = Number(settings.reach) || 1;
  show('play'); dots(); bath.setState('idle');
  // 처음이면 첫 손님을 씻기는 동안 어린이·손가락 그림이 같이 해 보여 줌 (카메라와 손가락은 따로)
  endGuide(); if (wantsPractice(LEARN, app.input)) bath.guide = startLearn(bath, { host: document.body, input: app.input, onDone: () => { bath.guide = null; } });
  if (settings.bgm) sound.startBgm(5, 100);
  say(LINES.start);
  const id = app.run; setTimeout(() => { if (id === app.run) next(); }, 1500);
}
function next() {
  const a = app.queue[app.i]; bath.round = app.i;
  if (!a) { finish(); return; }
  if ((settings.mode !== 'baby' && (app.i === 3 || app.i === 5)) || q.get('quiz') === '1') {
    const others = shuffle(ANIMALS.filter((x) => x.letter !== a.letter)).filter((x, i, l) => l.findIndex((y) => y.letter === x.letter) === i).slice(0, 2);
    bath.choose(a, shuffle([a, ...others])); hint(`${a.letter}${letterRo(a.letter).endsWith('으로') ? '으로' : '로'} 시작하는 동물은 누구일까?`, 7000);
    say(en(`${a.letter}!`), 150, LINES.who(a.letter));
  } else { bath.enter(a); sound.waddle(); }
}
function dots() {
  const d = $('#dots'); d.textContent = '';
  app.queue.forEach((a, i) => d.append(el('i', { class: i < app.i ? 'on' : i === app.i ? 'now' : '' })));
}
function finish() { show('done'); bath.showParty(); sound.finish(); say(LINES.all); }
$('#btn-again').addEventListener('click', () => { sound.click(); startGame(); });
$('#btn-done-book').addEventListener('click', () => { sound.click(); openBook('done'); });
$('#btn-done-home').addEventListener('click', () => { sound.click(); goTitle(); });
$('#btn-play-back').addEventListener('click', () => { sound.click(); goTitle(); });

// ── 단골손님 수첩 ──
function addBook(a) { const b = book(); b[a.id] = Math.min(999, (Number(b[a.id]) || 0) + 1); store.set(BOOK_KEY, b); }
const metCount = () => { const b = book(); return ANIMALS.filter((a) => b[a.id]).length; };
function updateCount() { const n = metCount(); $('#book-count').textContent = n ? `${n}/${ANIMALS.length}` : ''; }
function openBook(from) {
  app.from = from; show('book'); say(LINES.book);
  const b = book(), box = $('#book'); box.textContent = ''; $('#book-n').textContent = `${metCount()}/${ANIMALS.length}`;
  for (const a of ANIMALS) {
    const n = Number(b[a.id]) || 0;
    const card = el('button', { type: 'button', class: `guest${n ? '' : ' muddy'}`, 'data-hand': '', 'aria-label': n ? a.ko : '아직 안 씻은 손님' });
    const cv = el('canvas', { width: 280, height: 316 }), c = cv.getContext('2d');
    c.scale(0.4, 0.4); c.drawImage(bodyCanvas(a), 0, 0); c.translate(-BOX.x, -BOX.y);
    drawFace(c, a, { eyes: 'open', mouth: n ? 'laugh' : 'sad' });
    if (!n) c.drawImage(new Dirt(a).mud, BOX.x, BOX.y);
    card.append(cv, el('span', { class: 'gname' }, el('b', { text: a.letter }), a.en.slice(1)), el('span', { class: 'gko', text: n ? a.ko : '씻겨 주세요' }));
    if (n > 1) card.append(el('span', { class: 'gn', text: `${n}번` }));
    card.addEventListener('click', () => { sound.bubble(); say(...nameLines(a)); });
    box.append(card);
  }
}
$('#btn-book').addEventListener('click', () => { unlock(); sound.click(); openBook('title'); });
$('#btn-book-back').addEventListener('click', () => { sound.click(); if (app.from === 'done') show('done'); else goTitle(); });

// ── 설정 ──
const chk = (id, key, fn) => { const c = $(id); c.checked = !!settings[key]; c.addEventListener('change', () => { settings[key] = c.checked; save(); fn?.(c.checked); }); };
chk('#set-sfx', 'sfx', (v) => { sound.sfxOn = v; });
chk('#set-bgm', 'bgm', (v) => { sound.bgmOn = v; if (!v) sound.stopBgm(); });
chk('#set-voice', 'voice', (v) => { speech.on = v; if (!v) speech.stop(); });
chk('#set-mirror', 'mirror');
for (const [id, key] of [['#set-reach', 'reach'], ['#set-cam', 'cam']]) {
  const s = $(id); if (settings[key]) s.value = settings[key];
  s.addEventListener('change', () => { settings[key] = s.value; save(); if (key === 'reach') bath.reachMul = Number(s.value) || 1; });
}
sound.sfxOn = settings.sfx; sound.bgmOn = settings.bgm; speech.on = settings.voice;
$('#btn-settings').addEventListener('click', () => { unlock(); $('#voice-credit').textContent = speech.credit || ''; overlay('settings', true); });
$('#btn-practice').addEventListener('click', () => { sound.click(); askPractice(); overlay('settings', false); goTitle(); hint('카메라나 손가락을 고르면 같이 해 봐요', 4500); });
$('#btn-settings-close').addEventListener('click', () => overlay('settings', false));
const fsBtn = $('#btn-fs');
if (!fs.supported() || fs.isStandalone()) fsBtn.hidden = true;
fsBtn.addEventListener('click', () => { fs.toggle().catch(() => {}); });

// ── 손으로 버튼 누르기(1초 머무르기) + 욕실 거울(카메라 작은 화면) ──
const dwell = new Map(), mirror = $('#mirror'), mctx = mirror.getContext('2d');
function handLoop() {
  const now = performance.now(), pts = cam() ? bath.handPoints() : [], seen = new Set();
  for (const h of pts) {
    seen.add(h.key);
    const hit = document.elementFromPoint(h.x, h.y)?.closest?.('[data-hand]'), target = hit && hit.closest('.screen.on') ? hit : null;
    let d = dwell.get(h.key);
    if (!d || d.el !== target) { d = { el: target, t0: now, cool: d?.cool || 0 }; dwell.set(h.key, d); }
    const b = bath.brushes.get(h.key);
    if (target && now > d.cool) {
      const p = (now - d.t0) / (Number(target.dataset.handMs) || 1000); if (b) b.dwell = Math.min(1, p);
      if (p >= 1) { d.cool = now + 900; d.t0 = now + 900; if (b) b.dwell = 0; target.click(); }
    } else if (b) b.dwell = 0;
  }
  for (const k of dwell.keys()) if (!seen.has(k)) dwell.delete(k);
  const over = new Set([...dwell.values()].map((d) => d.el));
  $$('.hand-hover').forEach((e) => { if (!over.has(e)) e.classList.remove('hand-hover'); });
  over.forEach((e) => e?.classList.add('hand-hover'));
  const on = cam() && settings.mirror && app.screen === 'play' && app.vision?.running;
  mirror.classList.toggle('on', !!on);
  if (on) {
    const w = mirror.width, h = mirror.height; app.vision.drawVideo(mctx, 0, 0, w, h);
    for (const a of app.vision.persons) for (const i of [15, 16]) {
      if (a[i * 3 + 2] < 0.3) continue;
      mctx.fillStyle = '#2fa05a'; mctx.strokeStyle = '#fff'; mctx.lineWidth = 4;
      mctx.beginPath(); mctx.arc(a[i * 3] * w, a[i * 3 + 1] * h, 11, 0, Math.PI * 2); mctx.fill(); mctx.stroke();
    }
  }
  requestAnimationFrame(handLoop);
}
requestAnimationFrame(handLoop);
document.addEventListener('visibilitychange', () => { if (document.hidden) { sound.stopBgm(); speech.stop(); } else if (app.screen === 'play' && settings.bgm) sound.startBgm(5, 100); });

// ── 처음 ──
let logoRect = null;   // 고르기 창이 뜨면 첫 화면이 숨어서 크기가 0이 됨 → 마지막 자리를 그대로 씀
bath.titleRect = () => { const r = $('#logo-space').getBoundingClientRect(); if (r.width) logoRect = r; return logoRect || r; };
setMode(settings.mode);
const letters = `뽀득!동물 목욕탕${ANIMALS.map((a) => a.ko + a.en + a.letter).join('')}간질히쓱푸르~`;
Promise.allSettled([document.fonts.load('900 60px Pretendard', letters), document.fonts.load('700 20px Pretendard', '가'), loadArt()]).then(() => { bath.logo = null; bath.bgKey = ''; });
goTitle();
if (q.has('test')) window.__t = { bath, app, startGame, finish, settings };
