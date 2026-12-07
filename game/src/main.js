// main.js — boots The Last Light: canvas setup, the game loop, mouse and
// keyboard input, and the ?shot= poses the screenshots are taken from.
// The game is plain static files: no network request is ever made.

import { Game } from './game.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const game = new Game(canvas);
// Exposed for play-testing and debugging from the browser console.
window.__game = game;

// A screenshot pose (?shot=title|play|lamp|win) freezes the scene clock so
// the render is deterministic; normal play runs on the animation clock.
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) applyShot(game, shot);

function toLogical(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 1280,
    y: ((event.clientY - rect.top) / rect.height) * 800,
  };
}

canvas.addEventListener('pointermove', (event) => {
  const p = toLogical(event);
  game.hoverAt(p.x, p.y);
  canvas.style.cursor =
    game.hoverId !== null || game.hoverSlot >= 0 ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', (event) => {
  const p = toLogical(event);
  game.clickAt(p.x, p.y);
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'm' || event.key === 'M' || event.key === 'Escape' || /^[123]$/.test(event.key)) {
    game.key(event.key);
  }
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  game.update(dt);
  game.render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
