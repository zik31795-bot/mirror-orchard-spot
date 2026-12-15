// Game state and rules: loading a stop, judging guesses, combo scoring,
// hints, the clock, and win/lose settlement.
import {
  LEVELS, PANEL_X, PANEL_Y, PANEL_W, PANEL_H, SCORE_FIND, SCORE_WRONG,
  WRONG_TIME_PENALTY, HINT_COST, HINTS_PER_LEVEL, COMBO_WINDOW,
} from './config.js';
import { makeRng, clamp, dist2 } from './random.js';
import { buildScene } from './scenes.js';
import { makeDifferences } from './differences.js';
import { paintBackdrop, drawItem } from './painters.js';
import { sfx, setMuted } from './audio.js';

function loadStars() {
  try { return JSON.parse(localStorage.getItem('mirror-orchard-stars') || '[]'); }
  catch { return []; }
}
function saveStars(stars) {
  try { localStorage.setItem('mirror-orchard-stars', JSON.stringify(stars)); } catch { /* private mode */ }
}

function prerender(themeId, items, seed) {
  const canvas = document.createElement('canvas');
  canvas.width = PANEL_W; canvas.height = PANEL_H;
  const ctx = canvas.getContext('2d');
  paintBackdrop(ctx, themeId, makeRng(seed ^ 0x51ab));
  for (const it of items) drawItem(ctx, it);
  return canvas;
}

export function createGame(announce) {
  const G = {
    screen: 'title',
    levelIndex: 0,
    diffs: [],
    leftCanvas: null, rightCanvas: null,
    score: 0, combo: 0, comboAt: -10, lastFindAt: -10,
    timeLeft: 0, hints: HINTS_PER_LEVEL, found: 0,
    hintDiff: null, wrongMarks: [], floaters: [],
    crosshair: { x: PANEL_W / 2, y: PANEL_H / 2, side: 0, visible: false },
    mouse: { x: 0, y: 0, inside: false },
    shake: { side: -1, at: -10 },
    message: null, reveal: false, muted: false, frozen: false,
    stars: loadStars(), attempts: 0, buttons: [],
    stats: { guesses: 0, wrong: 0, hintsUsed: 0 },
    result: { stars: 0, timeUsed: 0, accuracy: 1, bonus: 0, at: 0 },
    now: 0, lastTickSecond: -1,
  };

  G.loadLevel = (index, seedOverride = null) => {
    const level = LEVELS[index];
    G.levelIndex = index;
    const seed = seedOverride ?? (level.seed + G.attempts * 7919);
    const scene = buildScene(level.id, makeRng(seed));
    const made = makeDifferences(scene, level.diffs, level.radius, makeRng(seed ^ 0x9e37));
    G.diffs = made.diffs;
    G.leftCanvas = prerender(level.id, made.leftItems, seed);
    G.rightCanvas = prerender(level.id, made.rightItems, seed);
    G.found = 0; G.combo = 0; G.hints = HINTS_PER_LEVEL;
    G.timeLeft = level.time; G.hintDiff = null;
    G.wrongMarks = []; G.floaters = []; G.reveal = false;
    G.stats = { guesses: 0, wrong: 0, hintsUsed: 0 };
    G.crosshair = { x: PANEL_W / 2, y: PANEL_H / 2, side: 0, visible: false };
    G.lastTickSecond = -1;
  };

  G.startLevel = (index, seedOverride = null) => {
    G.loadLevel(index, seedOverride);
    G.screen = 'playing';
    announce(`${LEVELS[index].name}: find ${G.diffs.length} differences.`);
  };

  G.toTitle = () => { G.screen = 'title'; G.loadLevel(G.levelIndex); };

  function accuracy() {
    return G.stats.guesses === 0 ? 1 : (G.stats.guesses - G.stats.wrong) / G.stats.guesses;
  }

  function completeLevel() {
    const level = LEVELS[G.levelIndex];
    const bonus = Math.ceil(G.timeLeft) * 5;
    G.score += bonus;
    const acc = accuracy();
    const stars = acc >= 0.9 && G.timeLeft > level.time * 0.22 ? 3 : acc >= 0.68 ? 2 : 1;
    G.result = { stars, timeUsed: level.time - G.timeLeft, accuracy: acc, bonus, at: G.now };
    if (stars > (G.stars[G.levelIndex] || 0)) {
      G.stars[G.levelIndex] = stars;
      saveStars(G.stars);
    }
    G.screen = 'complete';
    sfx.complete();
    announce(`${level.name} complete with ${stars} stars.`);
  }

  function failLevel() {
    G.timeLeft = 0;
    G.reveal = true;
    G.result = { stars: 0, timeUsed: LEVELS[G.levelIndex].time, accuracy: accuracy(), bonus: 0, at: G.now };
    G.screen = 'failed';
    sfx.fail();
    announce(`Time's up. You found ${G.found} of ${G.diffs.length}.`);
  }

  G.guess = (side, x, y) => {
    if (G.screen !== 'playing') return;
    const already = G.diffs.find((d) => d.found && dist2(x, y, d.x, d.y) <= d.r * d.r);
    if (already) {
      G.message = { text: 'Already found that one — keep scanning!', at: G.now };
      sfx.click();
      return;
    }
    const hit = G.diffs
      .filter((d) => !d.found && dist2(x, y, d.x, d.y) <= d.r * d.r)
      .sort((a, b) => dist2(x, y, a.x, a.y) - dist2(x, y, b.x, b.y))[0];
    G.stats.guesses++;
    if (hit) {
      hit.found = true;
      hit.foundAt = G.now;
      G.found++;
      G.combo = G.now - G.lastFindAt <= COMBO_WINDOW ? G.combo + 1 : 1;
      G.lastFindAt = G.now;
      G.comboAt = G.now;
      const points = SCORE_FIND * G.combo;
      G.score += points;
      G.floaters.push({ side, x: hit.x, y: hit.y - 34, text: `+${points}`, color: '#2ee6a8', at: G.now });
      if (G.hintDiff === hit) G.hintDiff = null;
      sfx.find(G.combo);
      const remaining = G.diffs.length - G.found;
      announce(remaining === 0 ? 'Last one found!' : `Found one. ${remaining} left.`);
      if (remaining === 0) completeLevel();
    } else {
      G.stats.wrong++;
      G.combo = 0;
      G.score = Math.max(0, G.score + SCORE_WRONG);
      G.timeLeft -= WRONG_TIME_PENALTY;
      G.wrongMarks.push({ side, x, y, at: G.now });
      G.floaters.push({ side, x, y: y - 30, text: `-${WRONG_TIME_PENALTY}s`, color: '#ff6b6b', at: G.now });
      G.shake = { side, at: G.now };
      sfx.wrong();
      announce(`Not a difference. Minus ${WRONG_TIME_PENALTY} seconds.`);
      if (G.timeLeft <= 0) failLevel();
    }
  };

  G.useHint = () => {
    if (G.screen !== 'playing') return;
    const unfound = G.diffs.filter((d) => !d.found);
    if (G.hints <= 0 || unfound.length === 0) {
      G.message = { text: G.hints <= 0 ? 'No hints left on this stop.' : 'Nothing left to hint!', at: G.now };
      return;
    }
    G.hints--;
    G.stats.hintsUsed++;
    G.score = Math.max(0, G.score - HINT_COST);
    G.hintDiff = unfound[Math.floor(Math.random() * unfound.length)];
    G.message = { text: 'The amber ring is circling a difference…', at: G.now };
    sfx.hint();
  };

  G.togglePause = () => {
    if (G.screen === 'playing') { G.screen = 'paused'; sfx.click(); }
    else if (G.screen === 'paused') { G.screen = 'playing'; sfx.click(); }
  };
  G.toggleMute = () => { G.muted = !G.muted; setMuted(G.muted); if (!G.muted) sfx.click(); };

  G.pressButton = (id) => {
    sfx.unlock();
    if (id === 'play') G.startLevel(G.levelIndex);
    else if (id.startsWith('level-')) { G.loadLevel(Number(id.slice(6))); sfx.click(); }
    else if (id === 'hint') G.useHint();
    else if (id === 'pause') G.togglePause();
    else if (id === 'mute') G.toggleMute();
    else if (id === 'resume') G.togglePause();
    else if (id === 'next') { G.attempts++; G.startLevel(Math.min(LEVELS.length - 1, G.levelIndex + 1)); }
    else if (id === 'again') { G.score = 0; G.attempts++; G.startLevel(0); }
    else if (id === 'replay' || id === 'retry' || id === 'restart') { G.attempts++; G.startLevel(G.levelIndex); }
    else if (id === 'map') { sfx.click(); G.toTitle(); }
  };

  G.clickAt = (sx, sy) => {
    sfx.unlock();
    const button = [...G.buttons].reverse().find(
      (b) => sx >= b.x && sx <= b.x + b.w && sy >= b.y && sy <= b.y + b.h,
    );
    if (button) { G.pressButton(button.id); return; }
    if (G.screen !== 'playing') return;
    for (let side = 0; side < 2; side++) {
      const lx = sx - PANEL_X[side], ly = sy - PANEL_Y;
      if (lx >= 0 && lx <= PANEL_W && ly >= 0 && ly <= PANEL_H) {
        G.crosshair = { x: lx, y: ly, side, visible: true };
        G.guess(side, lx, ly);
        return;
      }
    }
  };

  G.hoverAt = (sx, sy) => {
    G.mouse = { x: sx, y: sy, inside: true };
    if (G.screen !== 'playing') return;
    for (let side = 0; side < 2; side++) {
      const lx = sx - PANEL_X[side], ly = sy - PANEL_Y;
      if (lx >= 0 && lx <= PANEL_W && ly >= 0 && ly <= PANEL_H) {
        G.crosshair = { x: lx, y: ly, side, visible: true };
        return;
      }
    }
  };

  G.key = (name, shift = false) => {
    sfx.unlock();
    const step = shift ? 4 : 16;
    if (G.screen === 'title') {
      if (name === 'Enter' || name === ' ') G.startLevel(G.levelIndex);
      else if (name === 'ArrowRight') { G.loadLevel(Math.min(LEVELS.length - 1, G.levelIndex + 1)); }
      else if (name === 'ArrowLeft') { G.loadLevel(Math.max(0, G.levelIndex - 1)); }
      else if (/^[1-5]$/.test(name)) G.loadLevel(Number(name) - 1);
      else if (name === 'm' || name === 'M') G.toggleMute();
      return;
    }
    if (name === 'p' || name === 'P' || name === 'Escape') { G.togglePause(); return; }
    if (name === 'm' || name === 'M') { G.toggleMute(); return; }
    if (G.screen === 'complete' && (name === 'Enter' || name === ' ')) {
      G.pressButton(G.levelIndex === LEVELS.length - 1 ? 'again' : 'next'); return;
    }
    if (G.screen === 'failed' && (name === 'Enter' || name === 'r' || name === 'R')) {
      G.pressButton('retry'); return;
    }
    if (G.screen !== 'playing') return;
    const c = G.crosshair;
    c.visible = true;
    if (name === 'ArrowLeft') c.x = clamp(c.x - step, 8, PANEL_W - 8);
    else if (name === 'ArrowRight') c.x = clamp(c.x + step, 8, PANEL_W - 8);
    else if (name === 'ArrowUp') c.y = clamp(c.y - step, 8, PANEL_H - 8);
    else if (name === 'ArrowDown') c.y = clamp(c.y + step, 8, PANEL_H - 8);
    else if (name === 'Tab') { c.side = 1 - c.side; sfx.click(); }
    else if (name === 'Enter' || name === ' ') G.guess(c.side, c.x, c.y);
    else if (name === 'h' || name === 'H') G.useHint();
    else if (name === 'r' || name === 'R') { G.attempts++; G.startLevel(G.levelIndex); }
  };

  G.update = (dt, now) => {
    G.now = now;
    if (G.screen !== 'playing' || G.frozen) return;
    G.timeLeft -= dt;
    if (G.combo > 0 && now - G.lastFindAt > COMBO_WINDOW) G.combo = 0;
    const whole = Math.ceil(G.timeLeft);
    if (whole <= 10 && whole > 0 && whole !== G.lastTickSecond) {
      G.lastTickSecond = whole;
      sfx.tick();
    }
    if (G.timeLeft <= 0) failLevel();
  };

  G.loadLevel(0);
  return G;
}
