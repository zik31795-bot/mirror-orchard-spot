// Rendering: HUD with the big remaining counter, the twin pictures with
// found markers on both sides, hint pulses, wrong-click crosses, combo
// banners, the title map and the settlement cards.
import {
  VIEW_W, VIEW_H, PANEL_X, PANEL_Y, PANEL_W, PANEL_H, FOOTER_Y, LEVELS,
  INK, INK_DIM, AMBER, TEAL, CORAL, FONT, formatClock,
} from './config.js';
import { clamp } from './random.js';

const TAU = Math.PI * 2;
function rr(ctx, x, y, w, h, r, fill) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill();
}
function circ(ctx, x, y, r, fill) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = fill; ctx.fill(); }
function text(ctx, str, x, y, size, color, align = 'left', weight = 700) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
function star(ctx, x, y, r, fill) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rad = i % 2 ? r * 0.46 : r;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
function magnifier(ctx, x, y, r, color) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU);
  ctx.strokeStyle = color; ctx.lineWidth = r * 0.32; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + r * 0.72, y + r * 0.72); ctx.lineTo(x + r * 1.5, y + r * 1.5);
  ctx.lineWidth = r * 0.42; ctx.lineCap = 'round'; ctx.stroke();
  ctx.beginPath(); ctx.arc(x - r * 0.34, y - r * 0.34, r * 0.42, Math.PI * 0.9, Math.PI * 1.5);
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = r * 0.18; ctx.stroke();
}

function registerButton(G, id, x, y, w, h) { G.buttons.push({ id, x, y, w, h }); }
function drawButton(ctx, G, id, x, y, w, h, label, opts = {}) {
  registerButton(G, id, x, y, w, h);
  const hover = G.mouse.inside && G.mouse.x >= x && G.mouse.x <= x + w && G.mouse.y >= y && G.mouse.y <= y + h;
  const fill = opts.primary ? (hover ? '#ffc46b' : AMBER) : (hover ? '#3a3266' : '#2c2652');
  rr(ctx, x, y, w, h, h / 2, fill);
  ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2);
  ctx.strokeStyle = opts.primary ? '#ffe1ae' : '#554a8a'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, opts.size || 19, opts.primary ? '#3a2410' : INK, 'center', 800);
}

function drawBackdrop(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, '#1d1838'); g.addColorStop(0.55, '#171330'); g.addColorStop(1, '#120e28');
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // drifting orchard motes behind everything
  for (let i = 0; i < 42; i++) {
    const seed = i * 137.5;
    const x = (seed % VIEW_W) + Math.sin(t * 0.24 + i) * 16;
    const y = ((seed * 1.7) % VIEW_H) + Math.cos(t * 0.19 + i * 1.3) * 12;
    circ(ctx, x, y, 1.6 + (i % 3), `rgba(255,214,150,${0.1 + (i % 4) * 0.05})`);
  }
}

function drawHud(ctx, G, t) {
  const level = LEVELS[G.levelIndex];
  rr(ctx, 0, 0, VIEW_W, 104, 0, 'rgba(34,28,66,0.92)');
  ctx.fillStyle = AMBER; ctx.fillRect(0, 102, VIEW_W, 2);
  magnifier(ctx, 46, 40, 15, AMBER);
  text(ctx, 'MIRROR ORCHARD', 76, 36, 23, INK, 'left', 900);
  text(ctx, `${level.sub} — ${level.name}`, 76, 66, 16, INK_DIM, 'left', 600);
  for (let i = 0; i < LEVELS.length; i++) {
    const x = 76 + i * 26;
    circ(ctx, x + 8, 88, 7, i < G.levelIndex ? TEAL : i === G.levelIndex ? AMBER : '#453d75');
    if (i < G.levelIndex) text(ctx, '✓', x + 8, 89, 10, '#123524', 'center', 900);
  }

  // The remaining counter: the number the whole hunt is about.
  const remaining = G.diffs.length - G.found;
  const pulse = remaining > 0 && remaining <= 2 ? 1 + Math.sin(t * 6) * 0.035 : 1;
  ctx.save(); ctx.translate(640, 52); ctx.scale(pulse, pulse);
  rr(ctx, -124, -40, 248, 80, 40, '#241d4a');
  ctx.beginPath(); ctx.roundRect(-124, -40, 248, 80, 40);
  ctx.strokeStyle = AMBER; ctx.lineWidth = 3; ctx.stroke();
  magnifier(ctx, -82, -4, 17, TEAL);
  text(ctx, String(remaining), -22, 2, 58, AMBER, 'center', 900);
  text(ctx, remaining === 1 ? 'LEFT' : 'LEFT TO FIND', 62, -12, 16, INK, 'center', 800);
  text(ctx, `found ${G.found}/${G.diffs.length}`, 62, 16, 15, TEAL, 'center', 700);
  ctx.restore();

  text(ctx, 'SCORE', 792, 30, 13, INK_DIM, 'left', 800);
  text(ctx, G.score.toLocaleString('en-US'), 792, 60, 30, INK, 'left', 900);
  if (G.combo > 1 && G.screen === 'playing') {
    text(ctx, `COMBO ×${G.combo}`, 792, 88, 16, AMBER, 'left', 900);
  }

  const frac = clamp(G.timeLeft / level.time, 0, 1);
  const urgent = G.timeLeft <= 20 && G.screen === 'playing';
  text(ctx, formatClock(G.timeLeft), 1068, 36, 27, urgent ? CORAL : INK, 'right', 900);
  rr(ctx, 884, 56, 184, 13, 7, '#332b5e');
  const barColor = urgent ? (Math.sin(t * 8) > 0 ? CORAL : '#ff9a8a') : frac < 0.35 ? AMBER : TEAL;
  if (frac > 0) rr(ctx, 884, 56, Math.max(13, 184 * frac), 13, 7, barColor);

  drawButton(ctx, G, 'hint', 1088, 18, 92, 40, `Hint · ${G.hints}`, { size: 17 });
  drawButton(ctx, G, 'pause', 1188, 18, 40, 40, G.screen === 'paused' ? '▶' : '❚❚', { size: 15 });
  drawButton(ctx, G, 'mute', 1188, 64, 40, 32, G.muted ? '✕♪' : '♪', { size: 16 });
  text(ctx, 'H', 1134, 82, 12, INK_DIM, 'center', 700);
}

function panelShake(G, side, t) {
  const age = t - G.shake.at;
  if (G.shake.side !== side || age > 0.4) return 0;
  return Math.sin(age * 55) * 7 * (1 - age / 0.4);
}

function drawPanels(ctx, G, t) {
  const labels = ['ORCHARD', 'MIRROR'];
  for (let side = 0; side < 2; side++) {
    const x = PANEL_X[side] + panelShake(G, side, t);
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 8;
    rr(ctx, x, PANEL_Y, PANEL_W, PANEL_H, 18, '#000');
    ctx.restore();
    ctx.save();
    ctx.beginPath(); ctx.roundRect(x, PANEL_Y, PANEL_W, PANEL_H, 18); ctx.clip();
    ctx.drawImage(side === 0 ? G.leftCanvas : G.rightCanvas, x, PANEL_Y);
    // identical drifting motes on both pictures (pure atmosphere)
    for (let i = 0; i < 16; i++) {
      const mx = ((i * 173.3) % PANEL_W) + Math.sin(t * 0.5 + i * 1.7) * 10;
      const my = ((i * 251.7) % PANEL_H) + Math.cos(t * 0.4 + i) * 8;
      circ(ctx, x + mx, PANEL_Y + my, 2, 'rgba(255,246,220,0.35)');
    }
    drawMarkers(ctx, G, side, x, t);
    ctx.restore();
    ctx.beginPath(); ctx.roundRect(x, PANEL_Y, PANEL_W, PANEL_H, 18);
    ctx.strokeStyle = side === G.crosshair.side && G.screen === 'playing' ? AMBER : '#554a8a';
    ctx.lineWidth = side === G.crosshair.side && G.screen === 'playing' ? 3.5 : 2.5;
    ctx.stroke();
    rr(ctx, x + 14, PANEL_Y + 12, 104, 28, 14, 'rgba(24,19,48,0.78)');
    text(ctx, labels[side], x + 66, PANEL_Y + 27, 14, side === 0 ? TEAL : AMBER, 'center', 900);
  }
  // divider progress pips
  const n = G.diffs.length;
  const gap = Math.min(44, 460 / Math.max(1, n));
  const y0 = PANEL_Y + PANEL_H / 2 - ((n - 1) * gap) / 2;
  G.diffs.forEach((d, i) => {
    const y = y0 + i * gap;
    circ(ctx, 640, y, 13, d.found ? TEAL : 'rgba(69,61,117,0.9)');
    ctx.beginPath(); ctx.arc(640, y, 13, 0, TAU);
    ctx.strokeStyle = d.found ? '#b8ffe2' : '#6a5fa8'; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, d.found ? '✓' : '?', 640, y + 1, 15, d.found ? '#0d3d28' : INK_DIM, 'center', 900);
  });
}

function drawMarkers(ctx, G, side, panelX, t) {
  const ox = panelX, oy = PANEL_Y;
  for (const d of G.diffs) {
    if (d.found) {
      const age = t - d.foundAt;
      const pop = age < 0.35 ? 1 + Math.sin((age / 0.35) * Math.PI) * 0.35 : 1;
      const r = Math.max(27, d.r * 0.74) * pop;
      const x = ox + d.x, y = oy + d.y;
      ctx.beginPath(); ctx.arc(x, y, r, 0, TAU);
      ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 6; ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, r, 0, TAU);
      ctx.strokeStyle = TEAL; ctx.lineWidth = 3.4; ctx.stroke();
      const bx = x + r * 0.78, by = y - r * 0.78;
      circ(ctx, bx, by, 13, TEAL);
      ctx.beginPath(); ctx.arc(bx, by, 13, 0, TAU);
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.4; ctx.stroke();
      text(ctx, '✓', bx, by + 1, 16, '#0d3d28', 'center', 900);
    } else if (G.reveal && (G.screen === 'failed')) {
      const r = Math.max(27, d.r * 0.74);
      ctx.beginPath(); ctx.arc(ox + d.x, oy + d.y, r, 0, TAU);
      ctx.setLineDash([8, 7]); ctx.strokeStyle = AMBER; ctx.lineWidth = 4; ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  if (G.hintDiff && !G.hintDiff.found && G.screen === 'playing') {
    const d = G.hintDiff;
    const phase = (t * 0.9) % 1;
    const r = 74 - phase * 38;
    ctx.beginPath(); ctx.arc(ox + d.x, oy + d.y, r, 0, TAU);
    ctx.setLineDash([10, 8]); ctx.lineDashOffset = -t * 40;
    ctx.strokeStyle = AMBER; ctx.lineWidth = 4.5; ctx.stroke();
    ctx.setLineDash([]);
    circ(ctx, ox + d.x, oy + d.y, 5, AMBER);
  }
  for (const w of G.wrongMarks) {
    if (w.side !== side) continue;
    const age = t - w.at;
    if (age > 0.95) continue;
    const a = 1 - age / 0.95, x = ox + w.x, y = oy + w.y, r = 17;
    ctx.globalAlpha = a;
    circ(ctx, x, y, r + 5, 'rgba(255,80,80,0.25)');
    ctx.strokeStyle = CORAL; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - r * 0.62, y - r * 0.62); ctx.lineTo(x + r * 0.62, y + r * 0.62);
    ctx.moveTo(x + r * 0.62, y - r * 0.62); ctx.lineTo(x - r * 0.62, y + r * 0.62);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  for (const f of G.floaters) {
    if (f.side !== side) continue;
    const age = t - f.at;
    if (age > 1.25) continue;
    ctx.globalAlpha = 1 - age / 1.25;
    text(ctx, f.text, ox + f.x, oy + f.y - age * 46, 25, f.color, 'center', 900);
    ctx.globalAlpha = 1;
  }
  // crosshair / magnifier, mirrored on both pictures
  if (G.screen === 'playing' && G.crosshair.visible) {
    const x = ox + G.crosshair.x, y = oy + G.crosshair.y;
    const active = side === G.crosshair.side;
    ctx.globalAlpha = active ? 1 : 0.55;
    ctx.beginPath(); ctx.arc(x, y, 24, 0, TAU);
    ctx.strokeStyle = active ? AMBER : INK; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, 24, 0, TAU);
    ctx.strokeStyle = 'rgba(20,16,40,0.55)'; ctx.lineWidth = 6.5;
    ctx.globalAlpha *= 0.5; ctx.stroke(); ctx.globalAlpha = active ? 1 : 0.55;
    for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
      ctx.beginPath();
      ctx.moveTo(x + dx * 15, y + dy * 15); ctx.lineTo(x + dx * 31, y + dy * 31);
      ctx.strokeStyle = active ? AMBER : INK; ctx.lineWidth = 3.4; ctx.lineCap = 'round'; ctx.stroke();
    }
    circ(ctx, x, y, 3, active ? AMBER : INK);
    if (active) {
      ctx.beginPath();
      ctx.moveTo(x + 17, y + 17); ctx.lineTo(x + 36, y + 36);
      ctx.strokeStyle = AMBER; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
}

function drawFooter(ctx, G, t) {
  text(ctx, 'Click either picture · Arrows + Enter · Tab switches side',
    24, FOOTER_Y + 24, 15, INK_DIM, 'left', 600);
  text(ctx, 'H hint · P pause · R restart · M mute', 762, FOOTER_Y + 24, 15, INK_DIM, 'left', 600);
  if (G.combo > 1 && G.screen === 'playing') {
    const age = t - G.comboAt;
    const pop = age < 0.3 ? 1 + Math.sin((age / 0.3) * Math.PI) * 0.22 : 1;
    ctx.save(); ctx.translate(640, FOOTER_Y + 23); ctx.scale(pop, pop);
    rr(ctx, -104, -19, 208, 38, 19, AMBER);
    text(ctx, `COMBO ×${G.combo}  +${100 * G.combo}`, 0, 1, 19, '#3a2410', 'center', 900);
    ctx.restore();
  } else if (G.message && t - G.message.at < 2.6) {
    text(ctx, G.message.text, 640, FOOTER_Y + 24, 17, AMBER, 'center', 800);
  }
  const stars = G.stars[G.levelIndex] || 0;
  for (let i = 0; i < 3; i++) star(ctx, 1172 + i * 34, FOOTER_Y + 23, 13, i < stars ? AMBER : '#453d75');
}

function drawCard(ctx, w, h) {
  ctx.fillStyle = 'rgba(10,8,26,0.62)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const x = (VIEW_W - w) / 2, y = (VIEW_H - h) / 2;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 34; ctx.shadowOffsetY = 12;
  rr(ctx, x, y, w, h, 26, '#262052');
  ctx.restore();
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 26);
  ctx.strokeStyle = '#6a5fa8'; ctx.lineWidth = 2.5; ctx.stroke();
  return { x, y };
}

function statRow(ctx, cx, y, label, value) {
  text(ctx, label, cx - 170, y, 18, INK_DIM, 'left', 600);
  text(ctx, value, cx + 170, y, 20, INK, 'right', 900);
}

function drawComplete(ctx, G, t) {
  const { x, y } = drawCard(ctx, 560, 470);
  const cx = VIEW_W / 2, r = G.result;
  const last = G.levelIndex === LEVELS.length - 1;
  text(ctx, last ? 'The whole orchard, mirrored!' : `${LEVELS[G.levelIndex].name} complete!`,
    cx, y + 58, 33, INK, 'center', 900);
  for (let i = 0; i < 3; i++) {
    const born = r.at + 0.25 + i * 0.28;
    const age = clamp((t - born) / 0.35, 0, 1);
    const scale = age <= 0 ? 0.001 : 1 + Math.sin(age * Math.PI) * 0.45;
    star(ctx, cx + (i - 1) * 92, y + 132, 40 * scale, i < r.stars ? AMBER : '#453d75');
  }
  statRow(ctx, cx, y + 208, 'Time used', formatClock(r.timeUsed));
  statRow(ctx, cx, y + 246, 'Accuracy', `${Math.round(r.accuracy * 100)}%`);
  statRow(ctx, cx, y + 284, 'Time bonus', `+${r.bonus}`);
  statRow(ctx, cx, y + 322, 'Score', G.score.toLocaleString('en-US'));
  if (!last) drawButton(ctx, G, 'next', cx - 252, y + 362, 238, 56, `Next: ${LEVELS[G.levelIndex + 1].name} →`, { primary: true, size: 18 });
  else drawButton(ctx, G, 'again', cx - 252, y + 362, 238, 56, 'Play the orchard again', { primary: true, size: 18 });
  drawButton(ctx, G, 'replay', cx + 14, y + 362, 112, 56, 'Replay', { size: 18 });
  drawButton(ctx, G, 'map', cx + 140, y + 362, 112, 56, 'Map', { size: 18 });
  void x;
}

function drawFailed(ctx, G) {
  const { y } = drawCard(ctx, 540, 400);
  const cx = VIEW_W / 2;
  text(ctx, "Time's up!", cx, y + 62, 38, CORAL, 'center', 900);
  text(ctx, `You found ${G.found} of ${G.diffs.length} differences in ${LEVELS[G.levelIndex].name}.`,
    cx, y + 112, 19, INK, 'center', 600);
  text(ctx, 'The amber rings show where the rest were hiding.', cx, y + 146, 16, INK_DIM, 'center', 600);
  statRow(ctx, cx, y + 202, 'Score', G.score.toLocaleString('en-US'));
  statRow(ctx, cx, y + 240, 'Accuracy', `${Math.round(G.result.accuracy * 100)}%`);
  drawButton(ctx, G, 'retry', cx - 232, y + 292, 220, 56, 'Try again', { primary: true });
  drawButton(ctx, G, 'map', cx + 12, y + 292, 220, 56, 'Map');
}

function drawPaused(ctx, G) {
  const { y } = drawCard(ctx, 460, 380);
  const cx = VIEW_W / 2;
  text(ctx, 'Paused', cx, y + 60, 36, INK, 'center', 900);
  text(ctx, `${LEVELS[G.levelIndex].name} · ${G.diffs.length - G.found} left · ${formatClock(G.timeLeft)} on the clock`,
    cx, y + 104, 16, INK_DIM, 'center', 600);
  drawButton(ctx, G, 'resume', cx - 150, y + 140, 300, 54, 'Resume', { primary: true });
  drawButton(ctx, G, 'restart', cx - 150, y + 208, 300, 54, 'Restart stop');
  drawButton(ctx, G, 'map', cx - 150, y + 276, 300, 54, 'Back to map');
}

const CARD_HUES = ['#ffb84d', '#e8765a', '#2ec4b6', '#8a97c8', '#7bd88a'];
function drawTitle(ctx, G, t) {
  magnifier(ctx, 268, 88, 27, AMBER);
  text(ctx, 'MIRROR ORCHARD', 640, 92, 64, INK, 'center', 900);
  text(ctx, 'Two pictures, one orchard — spot every difference before the light runs out.',
    640, 140, 20, INK_DIM, 'center', 600);
  // live preview of the first stop, with one difference already ringed
  for (let side = 0; side < 2; side++) {
    const x = side === 0 ? 252 : 660, y = 172, w = 368, h = 385;
    ctx.save();
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.clip();
    ctx.drawImage(side === 0 ? G.leftCanvas : G.rightCanvas, x, y, w, h);
    const d = G.diffs[0];
    if (d) {
      const mx = x + (d.x / PANEL_W) * w, my = y + (d.y / PANEL_H) * h;
      ctx.beginPath(); ctx.arc(mx, my, 24 + Math.sin(t * 3) * 3, 0, TAU);
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.stroke();
      ctx.beginPath(); ctx.arc(mx, my, 24 + Math.sin(t * 3) * 3, 0, TAU);
      ctx.strokeStyle = TEAL; ctx.lineWidth = 3; ctx.stroke();
    }
    ctx.restore();
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 16);
    ctx.strokeStyle = '#554a8a'; ctx.lineWidth = 2.5; ctx.stroke();
  }
  text(ctx, 'vs', 640, 364, 26, AMBER, 'center', 900);
  drawButton(ctx, G, 'play', 490, 578, 300, 58, `▶  Play ${LEVELS[G.levelIndex].name}`, { primary: true, size: 21 });
  LEVELS.forEach((level, i) => {
    const w = 232, x = 24 + i * (w + 18), y = 656, h = 104;
    registerButton(G, `level-${i}`, x, y, w, h);
    const selected = i === G.levelIndex;
    rr(ctx, x, y, w, h, 16, selected ? '#372e68' : '#241d4a');
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 16);
    ctx.strokeStyle = selected ? AMBER : '#453d75'; ctx.lineWidth = selected ? 3 : 2; ctx.stroke();
    circ(ctx, x + 26, y + 30, 13, CARD_HUES[i]);
    text(ctx, String(i + 1), x + 26, y + 31, 16, '#241a30', 'center', 900);
    text(ctx, level.name, x + 48, y + 30, 18, INK, 'left', 900);
    text(ctx, `${level.diffs} differences · ${formatClock(level.time)}`, x + 20, y + 62, 15, INK_DIM, 'left', 600);
    for (let s = 0; s < 3; s++) star(ctx, x + 30 + s * 30, y + 86, 11, s < (G.stars[i] || 0) ? AMBER : '#453d75');
  });
  text(ctx, 'Click a difference on either picture — wrong clicks cost 5 seconds.  Arrows + Enter work too.',
    640, 786, 15, INK_DIM, 'center', 600);
}

export function draw(ctx, G, t) {
  G.buttons = [];
  drawBackdrop(ctx, t);
  if (G.screen === 'title') {
    drawTitle(ctx, G, t);
    return;
  }
  drawHud(ctx, G, t);
  drawPanels(ctx, G, t);
  drawFooter(ctx, G, t);
  if (G.timeLeft <= 10 && G.screen === 'playing') {
    const a = 0.1 + Math.sin(t * 6) * 0.06;
    const g = ctx.createRadialGradient(640, 400, 380, 640, 400, 780);
    g.addColorStop(0, 'rgba(255,70,70,0)'); g.addColorStop(1, `rgba(255,70,70,${a})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
  if (G.screen === 'complete') drawComplete(ctx, G, t);
  else if (G.screen === 'failed') drawFailed(ctx, G);
  else if (G.screen === 'paused') drawPaused(ctx, G);
}
