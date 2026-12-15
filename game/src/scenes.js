// Scene builders: each stop hand-places its landmarks, then scatters the
// small objects the difference-maker may mutate. Every item carries an
// alternate colour (`alt`) so a recolour difference always has somewhere
// clearly different to go.
import { PANEL_W } from './config.js';

function item(kind, x, y, s, c, alt, extra = {}) {
  return { kind, x, y, s, c, alt, v: 0, ...extra };
}
function coloured(rng, palette) {
  const c = rng.pick(palette);
  let alt = rng.pick(palette);
  if (alt === c) alt = palette[(palette.indexOf(c) + 2) % palette.length];
  return [c, alt];
}
function scatter(rng, n, zone, minDist, placed) {
  const out = [];
  let guard = 0;
  while (out.length < n && guard++ < n * 60) {
    const x = rng.range(zone[0], zone[2]), y = rng.range(zone[1], zone[3]);
    if (placed.some((p) => (p[0] - x) ** 2 + (p[1] - y) ** 2 < minDist * minDist)) continue;
    placed.push([x, y]); out.push([x, y]);
  }
  return out;
}

const FRUIT = ['#e63946', '#ff9f1c', '#9b5de5', '#ffd94d', '#f15bb5'];
const FLOWER = ['#ff8fab', '#ffd94d', '#c77dff', '#ff6b6b', '#ffffff', '#ff9f1c'];
const BIRD = ['#4cc9f0', '#ff8fab', '#ffd94d', '#7bd88a', '#c77dff'];
const LANTERN = ['#ff6b6b', '#ffb84d', '#ff8fab', '#4cc9f0', '#ffd94d'];
const FLAG = ['#e63946', '#ffb84d', '#2ec4b6', '#4cc9f0', '#f15bb5', '#ffd94d'];

function orchardScene(rng) {
  const items = [], placed = [];
  for (const [x, y, s] of [[150, 74, 30], [392, 56, 36], [516, 118, 26], [66, 168, 22]]) {
    items.push(item('cloud', x, y, s, '#fff8ec', '#ffd9c2'));
  }
  items.push(item('kite', 468, 128, 25, '#e63946', '#2ec4b6', { c2: '#ffd94d' }));
  for (const [x, y] of scatter(rng, 5, [60, 60, 540, 210], 90, placed)) {
    const [c, alt] = coloured(rng, BIRD);
    items.push(item('bird', x, y, rng.range(13, 17), c, alt, { c2: '#ffffff', flip: rng.chance(0.5) }));
  }
  for (const [tx, ty, ts, canopy, canopy2] of [
    [112, 244, 92, '#3f9e4d', '#57b95e'], [300, 218, 106, '#35924a', '#4cab58'], [486, 248, 90, '#439e4a', '#5cbc63'],
  ]) {
    items.push(item('tree', tx, ty, ts, canopy, '#2f7d3a', { c2: canopy2, lock: true }));
    const fruitPts = [];
    for (const [x, y] of scatter(rng, 8, [tx - ts * 0.72, ty - ts * 0.72, tx + ts * 0.72, ty + ts * 0.62], 34, fruitPts)) {
      if ((x - tx) ** 2 + (y - ty) ** 2 > (ts * 0.82) ** 2) continue;
      const [c, alt] = coloured(rng, FRUIT);
      items.push(item('fruit', x, y, 13, c, alt));
    }
    for (const side of [-1, 1]) {
      const [c, alt] = coloured(rng, LANTERN);
      items.push(item('lantern', tx + side * ts * 0.78, ty + ts * 0.72, 14, c, alt, { c2: '#d94f4f' }));
    }
  }
  for (const x of [52, 168, 238, 420, 548]) {
    items.push(item('bush', x, 458, rng.range(26, 34), '#2f8f4e', '#57b95e', { c2: '#ff8fab' }));
  }
  for (const [x, y] of scatter(rng, 15, [36, 502, 248, 596], 52, placed)) {
    const [c, alt] = coloured(rng, FLOWER);
    items.push(item('flower', x, y, rng.range(11, 14), c, alt, { c2: '#ffd94d', v: rng.range(0, 1) }));
  }
  for (const [x, y] of scatter(rng, 13, [392, 502, 566, 596], 52, placed)) {
    const [c, alt] = coloured(rng, FLOWER);
    items.push(item('flower', x, y, rng.range(11, 14), c, alt, { c2: '#ff9f1c', v: rng.range(0, 1) }));
  }
  for (const [x, y] of [[86, 540], [206, 580], [452, 548], [540, 588]]) {
    const [c, alt] = coloured(rng, ['#e63946', '#9b5de5', '#ff9f1c']);
    items.push(item('mushroom', x, y, rng.range(15, 19), c, alt, { v: 1 }));
  }
  items.push(item('basket', 176, 486, 24, '#c98a4b', '#a06a3c', { c2: '#8a5a33' }));
  items.push(item('basket', 428, 492, 21, '#d9a05b', '#b57e3e', { c2: '#8a5a33' }));
  items.push(item('can', 330, 520, 19, '#2ec4b6', '#e63946', { c2: '#8a97a8' }));
  for (const [x, y, s] of [[44, 596, 20], [566, 520, 16], [258, 600, 15]]) {
    items.push(item('rock', x, y, s, '#a8a29e', '#78716c'));
  }
  return {
    items,
    appear: [
      { kind: 'flower', s: 13, palette: FLOWER, c2: '#ffd94d', zone: [40, 506, 560, 592] },
      { kind: 'bird', s: 15, palette: BIRD, c2: '#ffffff', zone: [70, 70, 530, 190] },
      { kind: 'fruit', s: 13, palette: FRUIT, zone: [60, 170, 540, 300] },
      { kind: 'mushroom', s: 17, palette: ['#e63946', '#9b5de5'], v: 1, zone: [50, 516, 550, 592] },
    ],
  };
}

function harborScene(rng) {
  const items = [], placed = [];
  for (const [x, y, s] of [[110, 84, 30], [330, 60, 36], [500, 130, 24]]) {
    items.push(item('cloud', x, y, s, '#f7c8d8', '#c9a8e8'));
  }
  for (const [x, y] of scatter(rng, 6, [50, 90, 470, 250], 84, placed)) {
    items.push(item('bird', x, y, rng.range(13, 17), '#ffffff', '#ffd94d', { c2: '#c9d4e8', flip: rng.chance(0.5) }));
  }
  items.push(item('lighthouse', 518, 402, 26, '#e63946', '#2a9d8f', { cy: -150, only: ['recolor', 'pattern'] }));
  for (const [x, y, s, sail, stripe, hull] of [
    [118, 456, 34, '#fff3df', '#e63946', '#7a4a2e'], [272, 490, 43, '#ffe3b3', '#2a9d8f', '#5a3a5e'],
    [414, 448, 30, '#fff3df', '#4361ee', '#7a4a2e'], [176, 532, 25, '#ffd9c2', '#e63946', '#4a5a7a'],
    [462, 522, 24, '#fff3df', '#f15bb5', '#6b4a33'],
  ]) {
    items.push(item('boat', x, y, s, sail, '#ffd94d', { c2: stripe, hull, v: rng.int(0, 1), flip: rng.chance(0.4), cy: -s * 0.9 }));
  }
  for (const [x, y] of scatter(rng, 5, [46, 428, 430, 540], 86, placed)) {
    const [c, alt] = coloured(rng, ['#e63946', '#ff9f1c', '#2ec4b6']);
    items.push(item('buoy', x, y, rng.range(15, 19), c, alt, { c2: '#ffd94d', v: rng.int(0, 1) }));
  }
  for (const [x, y] of scatter(rng, 4, [60, 452, 400, 536], 92, placed)) {
    const [c, alt] = coloured(rng, ['#4cc9f0', '#ff9f1c', '#f15bb5']);
    items.push(item('fish', x, y, rng.range(14, 17), c, alt, { c2: '#ffffff', flip: rng.chance(0.5) }));
  }
  items.push(item('lamp', 66, 558, 16, '#ffe29a', '#ffb84d', { cy: -60, only: ['recolor', 'resize'] }));
  items.push(item('lamp', 532, 558, 16, '#ffe29a', '#ff8fab', { cy: -60, only: ['recolor', 'resize'] }));
  const flagPts = [];
  for (let i = 0; i <= 8; i++) {
    const x = 92 + i * 51.5, y = 478 + Math.sin((i / 8) * Math.PI) * 30;
    flagPts.push([x, y - 12]);
    if (i > 0 && i < 8) {
      const [c, alt] = coloured(rng, FLAG);
      items.push(item('flag', x, y, 15, c, alt, { v: rng.int(0, 2) }));
    }
  }
  items.splice(items.length - 7, 0, item('bunting', 0, 0, 1, '#000', '#000', { pts: flagPts, sag: 16, lock: true }));
  for (const [x, s] of [[120, 23], [176, 19], [330, 24], [388, 18]]) {
    items.push(item('crate', x, 594, s, '#c98a4b', '#a06a3c', { c2: '#e63946', v: rng.int(0, 1) }));
  }
  items.push(item('basket', 252, 598, 21, '#c98a4b', '#a06a3c', { c2: '#8a5a33' }));
  items.push(item('cat', 452, 588, 20, '#f4a259', '#5b5ea6', { c2: '#fff3df', cy: -8 }));
  for (const [x, y] of [[214, 606], [300, 612], [500, 608]]) {
    const [c, alt] = coloured(rng, ['#f7c8d8', '#ffd9a0', '#c9a8e8']);
    items.push(item('shell', x, y, 14, c, alt, { c2: '#ffffff' }));
  }
  return {
    items,
    appear: [
      { kind: 'buoy', s: 17, palette: ['#e63946', '#ff9f1c', '#2ec4b6'], c2: '#ffd94d', v: 1, zone: [50, 436, 420, 532] },
      { kind: 'bird', s: 15, palette: ['#ffffff', '#ffd94d'], c2: '#c9d4e8', zone: [60, 100, 460, 240] },
      { kind: 'shell', s: 14, palette: ['#f7c8d8', '#ffd9a0'], c2: '#ffffff', zone: [60, 592, 540, 612] },
      { kind: 'fish', s: 15, palette: ['#4cc9f0', '#f15bb5'], c2: '#ffffff', zone: [60, 460, 400, 530] },
    ],
  };
}

function marketScene(rng) {
  const items = [], placed = [];
  for (const [x, y, s] of [[96, 66, 27], [300, 48, 32]]) {
    items.push(item('cloud', x, y, s, '#ffffff', '#ffe3b3'));
  }
  for (const [x, y] of scatter(rng, 3, [70, 96, 530, 170], 130, placed)) {
    const [c, alt] = coloured(rng, BIRD);
    items.push(item('bird', x, y, 14, c, alt, { c2: '#ffffff', flip: rng.chance(0.5) }));
  }
  for (const [yBase, sag] of [[118, 34], [176, 28]]) {
    const pts = [];
    for (let i = 0; i <= 10; i++) {
      const x = 22 + i * 55.2, y = yBase + Math.sin((i / 10) * Math.PI) * sag;
      pts.push([x, y - 12]);
      if (i > 0 && i < 10) {
        const [c, alt] = coloured(rng, FLAG);
        items.push(item('flag', x, y, 15, c, alt, { v: rng.int(0, 2) }));
      }
    }
    items.push(item('bunting', 0, 0, 1, '#000', '#000', { pts, sag: 14, lock: true }));
  }
  const awnings = [['#e63946', '#2a9d8f'], ['#2a9d8f', '#e63946'], ['#f4a259', '#4361ee']];
  [104, 298, 492].forEach((cx, i) => {
    items.push(item('awning', cx, 296, 97, awnings[i][0], awnings[i][1], { v: i % 2, only: ['recolor', 'pattern'], cy: -6 }));
    for (const side of [-1, 1]) {
      const [c, alt] = coloured(rng, LANTERN);
      items.push(item('lantern', cx + side * 80, 344, 13, c, alt, { c2: '#d94f4f' }));
    }
    const pileColors = [['#e63946', '#ff9f1c'], ['#ff9f1c', '#9b5de5'], ['#7bd88a', '#e63946'], ['#ffd94d', '#f15bb5']];
    for (const side of [-1, 1]) {
      const [c, alt] = coloured(rng, pileColors[(i * 2 + (side > 0 ? 1 : 0)) % 4]);
      items.push(item('pile', cx + side * 46, 366, 30, c, alt));
    }
    const [jc, jalt] = coloured(rng, ['#2a9d8f', '#e76f51', '#4361ee', '#9b5de5']);
    items.push(item('jar', cx, 362, 17, jc, jalt, { c2: '#8a5a33', v: rng.int(0, 1) }));
    const [sc, salt] = coloured(rng, ['#7a4a2e', '#2a6f6f', '#8a3a5e']);
    items.push(item('sign', cx, 448, 21, sc, salt, { v: i % 3 }));
    const [gc, galt] = coloured(rng, ['#f4a259', '#7bd88a', '#ffd94d']);
    items.push(item('gourd', cx - 62, 532, 21, gc, galt));
    items.push(item('basket', cx + 64, 540, 22, '#c98a4b', '#a06a3c', { c2: '#8a5a33' }));
    for (const side of [-1, 1]) {
      const [bc, balt] = coloured(rng, ['#2a9d8f', '#9b5de5', '#e76f51', '#4361ee']);
      items.push(item('bottle', cx + side * 82, 508, 16, bc, balt, { c2: '#c98a4b' }));
    }
  });
  items.push(item('cat', 196, 560, 20, '#5b5ea6', '#f4a259', { c2: '#e8e6ff', cy: -8, flip: true }));
  for (const [x, y] of scatter(rng, 6, [40, 540, 560, 600], 84, placed)) {
    const [c, alt] = coloured(rng, FLOWER);
    items.push(item('flower', x, y, 12, c, alt, { c2: '#ffd94d' }));
  }
  return {
    items,
    appear: [
      { kind: 'jar', s: 17, palette: ['#2a9d8f', '#e76f51', '#9b5de5'], c2: '#8a5a33', v: 1, zone: [50, 500, 546, 560] },
      { kind: 'flower', s: 12, palette: FLOWER, c2: '#ffd94d', zone: [40, 546, 556, 600] },
      { kind: 'gourd', s: 20, palette: ['#f4a259', '#7bd88a'], zone: [50, 516, 546, 566] },
      { kind: 'bottle', s: 16, palette: ['#2a9d8f', '#e76f51'], c2: '#c98a4b', zone: [50, 496, 546, 540] },
    ],
  };
}

function observatoryScene(rng) {
  const items = [], placed = [];
  items.push(item('moon', 98, 102, 40, '#ffeec2', '#ffd98a', { sky: '#14173c', only: ['pattern', 'resize'] }));
  items.push(item('planet', 468, 116, 26, '#e8a87c', '#9b5de5', { c2: '#e8c98a' }));
  items.push(item('comet', 322, 84, 13, '#cdeffd', '#ffd94d', { only: ['recolor', 'vanish', 'shift'] }));
  for (const [x, y] of scatter(rng, 11, [44, 44, 556, 330], 76, placed)) {
    const [c, alt] = coloured(rng, ['#ffeec2', '#bcd2ff', '#ffc8dd']);
    items.push(item('star', x, y, rng.range(12, 17), c, alt, { v: rng.range(0, 0.7) }));
  }
  items.push(item('dome', 488, 356, 64, '#8a97c8', '#5b5ea6', { c2: '#3a3560', cy: -96, only: ['recolor'] }));
  for (const [x, y] of [[436, 430], [540, 430], [436, 478], [540, 478]]) {
    items.push(item('window', x, y, 16, '#ffd98a', '#8ad8ff', { v: 0 }));
  }
  items.push(item('telescope', 148, 492, 31, '#c98a4b', '#2a9d8f', { c2: '#ffb84d', cy: -52, only: ['recolor', 'resize'] }));
  items.push(item('pine', 52, 548, 58, '#1e4a44', '#2a6f5e', { c2: '#256355', cy: -78 }));
  items.push(item('owl', 104, 414, 20, '#8a5a8e', '#f4a259', { c2: '#f3e5cf' }));
  for (const [x, y, s] of [[196, 560, 46], [352, 548, 52], [566, 556, 56], [286, 572, 38]]) {
    items.push(item('pine', x, y, s, '#1e4a44', '#2a6f5e', { c2: '#256355', cy: -s * 1.3 }));
  }
  items.push(item('lamp', 232, 556, 15, '#ffe29a', '#8ad8ff', { cy: -56, only: ['recolor', 'resize'] }));
  items.push(item('lamp', 388, 528, 15, '#ffe29a', '#ff8fab', { cy: -56, only: ['recolor', 'resize'] }));
  for (const [x, y] of [[286, 522], [352, 566], [258, 588]]) {
    const [c, alt] = coloured(rng, LANTERN);
    items.push(item('lantern', x, y, 14, c, alt, { c2: '#d94f4f' }));
  }
  for (const [x, y] of [[96, 576], [452, 540], [140, 604]]) {
    items.push(item('mushroom', x, y, 16, '#2ec4b6', '#f15bb5', { v: 1 }));
  }
  items.push(item('bush', 330, 606, 30, '#1e4a44', '#2a6f5e', { c2: '#8ad8ff' }));
  items.push(item('rock', 512, 596, 20, '#5a5e7a', '#3a3e5c'));
  items.push(item('cat', 420, 592, 19, '#33304d', '#f4a259', { c2: '#8a97c8', cy: -8 }));
  return {
    items,
    appear: [
      { kind: 'star', s: 15, palette: ['#ffeec2', '#ffc8dd'], zone: [50, 50, 550, 320] },
      { kind: 'lantern', s: 14, palette: LANTERN, c2: '#d94f4f', zone: [60, 500, 540, 590] },
      { kind: 'mushroom', s: 16, palette: ['#2ec4b6', '#f15bb5'], v: 1, zone: [50, 530, 550, 600] },
      { kind: 'comet', s: 13, palette: ['#cdeffd', '#ffd94d'], zone: [120, 60, 480, 180] },
    ],
  };
}

function glasshouseScene(rng) {
  const items = [], placed = [];
  for (let i = 0; i < 6; i++) {
    const x = 58 + i * 96 + rng.range(-12, 12);
    items.push(item('vine', x, -4, rng.range(19, 24), '#2f8f4e', '#7bd88a', { c2: '#3fae5f', cy: 52, only: ['recolor', 'resize', 'vanish'] }));
  }
  for (const [x, y] of [[150, 128], [446, 108], [298, 150]]) {
    const [c, alt] = coloured(rng, LANTERN);
    items.push(item('lantern', x, y, 15, c, alt, { c2: '#d94f4f' }));
  }
  const potPalette = ['#c96f4a', '#2a9d8f', '#e8dcc8', '#8a5a8e', '#4361ee', '#e76f51'];
  for (const sy of [252, 372, 492]) {
    for (let i = 0; i < 6; i++) {
      const x = 66 + i * 93 + rng.range(-10, 10);
      const [c, alt] = coloured(rng, potPalette);
      items.push(item('pot', x, sy - 28, rng.range(19, 23), c, alt, { c2: '#8a5a33', v: rng.int(0, 1), cy: -8 }));
      if (rng.chance(0.55)) {
        const [fc, falt] = coloured(rng, FLOWER);
        items.push(item('flower', x + rng.range(-16, 16), sy - 78, 12, fc, falt, { c2: '#ffd94d' }));
      }
    }
  }
  for (const [x, y] of scatter(rng, 6, [56, 120, 544, 470], 96, placed)) {
    const [c, alt] = coloured(rng, ['#f15bb5', '#4cc9f0', '#ff9f1c', '#9b5de5']);
    items.push(item('butterfly', x, y, rng.range(14, 18), c, alt, { c2: '#ffd94d', flip: rng.chance(0.5) }));
  }
  items.push(item('bird', 84, 330, 14, '#4cc9f0', '#ff8fab', { c2: '#ffffff' }));
  items.push(item('sign', 298, 330, 20, '#2a6f6f', '#8a3a5e', { v: 1 }));
  const [jc, jalt] = coloured(rng, ['#2a9d8f', '#e76f51', '#9b5de5']);
  items.push(item('jar', 512, 448, 18, jc, jalt, { c2: '#8a5a33', v: 1 }));
  items.push(item('can', 96, 578, 21, '#e76f51', '#2ec4b6', { c2: '#8a97a8' }));
  items.push(item('can', 486, 584, 19, '#4361ee', '#ff9f1c', { c2: '#8a97a8', flip: true }));
  items.push(item('basket', 208, 584, 23, '#c98a4b', '#a06a3c', { c2: '#8a5a33' }));
  items.push(item('cat', 372, 586, 20, '#f4a259', '#5b5ea6', { c2: '#fff3df', cy: -8 }));
  for (const [x, y] of [[160, 606], [540, 556]]) {
    items.push(item('mushroom', x, y, 15, '#e63946', '#9b5de5', { v: 1 }));
  }
  void PANEL_W;
  return {
    items,
    appear: [
      { kind: 'butterfly', s: 16, palette: ['#f15bb5', '#4cc9f0', '#ff9f1c'], c2: '#ffd94d', zone: [60, 130, 540, 460] },
      { kind: 'flower', s: 12, palette: FLOWER, c2: '#ffd94d', zone: [50, 180, 546, 470] },
      { kind: 'lantern', s: 15, palette: LANTERN, c2: '#d94f4f', zone: [70, 96, 526, 180] },
      { kind: 'mushroom', s: 15, palette: ['#e63946', '#9b5de5'], v: 1, zone: [50, 540, 546, 604] },
    ],
  };
}

const BUILDERS = {
  orchard: orchardScene,
  harbor: harborScene,
  market: marketScene,
  observatory: observatoryScene,
  glasshouse: glasshouseScene,
};

export function buildScene(themeId, rng) {
  return BUILDERS[themeId](rng);
}
