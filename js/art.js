// GPT(Codex)가 그린 그림 불러오기. assets/art/<이름>.webp → 없으면 .png → 그것도 없으면 코드 그림
//  목록은 assets/art/index.json { "files": ["bath.webp", ...] } — 그림이 하나도 없을 때 헛걸음하지 않게 먼저 목록만 봄
const pics = new Map();
export const art = (name) => pics.get(name) || null;
export async function loadArt() {
  let files = [];
  try { const r = await fetch('assets/art/index.json', { cache: 'no-cache' }); if (r.ok) files = (await r.json()).files || []; } catch { /* 그림 없음 */ }
  await Promise.all(files.map((f) => new Promise((done) => {
    const img = new Image(); img.onload = () => { pics.set(f.replace(/\.\w+$/, ''), img); done(); }; img.onerror = done; img.src = `assets/art/${encodeURIComponent(f)}`;
  })));
  return pics.size;
}
