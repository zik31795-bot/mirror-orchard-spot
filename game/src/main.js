// Mirror Orchard boot: fixed 1280x800 board, requestAnimationFrame loop,
// and a small window.__game hook the maker's headless tests drive.
import { createGame } from './game.js';
import { draw } from './render.js';
import { attachInput, fitCanvas } from './input.js';
import { applyShot } from './shots.js';
import { PANEL_X, PANEL_Y, PANEL_W, PANEL_H } from './config.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const game = createGame((text) => { status.textContent = text; });

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) applyShot(game, shot, Number(params.get('seed')) || undefined);

attachInput(canvas, game);
fitCanvas(canvas);
window.addEventListener('resize', () => fitCanvas(canvas));

let last = performance.now() / 1000;
function frame(nowMs) {
  const now = nowMs / 1000;
  const dt = Math.min(0.05, now - last);
  last = now;
  game.update(dt, now);
  draw(ctx, game, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

window.__game = {
  state: () => ({
    screen: game.screen,
    levelIndex: game.levelIndex,
    found: game.found,
    total: game.diffs.length,
    remaining: game.diffs.length - game.found,
    score: game.score,
    combo: game.combo,
    hints: game.hints,
    timeLeft: Math.round(game.timeLeft * 10) / 10,
    muted: game.muted,
    crosshair: { ...game.crosshair },
    stats: { ...game.stats },
    result: { ...game.result },
  }),
  diffs: () => game.diffs.map((d) => ({ x: d.x, y: d.y, r: d.r, type: d.type, kind: d.kind, found: d.found })),
  buttons: () => game.buttons.map((b) => ({ ...b })),
  layout: { panelX: PANEL_X, panelY: PANEL_Y, panelW: PANEL_W, panelH: PANEL_H },
  start: (index, seed) => game.startLevel(index, seed),
  setTime: (seconds) => { game.timeLeft = seconds; },
  guess: (side, x, y) => game.guess(side, x, y),
  hint: () => game.useHint(),
  hintTarget: () => (game.hintDiff ? { x: game.hintDiff.x, y: game.hintDiff.y } : null),
};
