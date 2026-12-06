// Pip & the Last Light: bootstrap and game loop. The canvas is laid out at
// 1280 x 800 and scaled to the window; the game plays with mouse and keyboard,
// and ?shot=cover|puzzle|dialogue|win freezes one staged moment for screenshots.
import { createState } from './state.js';
import { drawGame } from './art.js';
import { handleClick, handleHover, handleKey, stepWalk, toScene } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const state = createState();
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let frozen = false;
if (shot) {
  stageShot(shot, state);
  frozen = true;
}

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = 1280 * dpr;
  canvas.height = 800 * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  // The canvas fills the window; drawGame scales the 1280x800 scene into it.
  const scale = Math.min(canvas.clientWidth / 1280, canvas.clientHeight / 800);
  const ox = (canvas.clientWidth - 1280 * scale) / 2;
  const oy = (canvas.clientHeight - 800 * scale) / 2;
  ctx.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * ox, dpr * oy);
}

window.addEventListener('resize', resize);
resize();

canvas.addEventListener('pointermove', (event) => {
  const p = toScene(canvas, event);
  handleHover(state, canvas, p.x, p.y);
});
canvas.addEventListener('pointerdown', (event) => {
  const p = toScene(canvas, event);
  handleClick(state, canvas, p.x, p.y);
});
window.addEventListener('keydown', (event) => handleKey(state, event));

let last = performance.now();
let lastNarration = '';

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!frozen) {
    state.time += dt;
    stepWalk(state, dt);
    if (state.flashT > 0) state.flashT -= dt;
    if (state.narration !== lastNarration) {
      lastNarration = state.narration;
      status.textContent = state.narration;
    }
  }
  drawGame(ctx, state);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
