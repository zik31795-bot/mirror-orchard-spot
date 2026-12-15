// The difference-maker: picks well-spread objects, mutates the right-hand
// copy (recolour, vanish, resize, shift, pattern, or a newcomer appears),
// and records where each difference lives for hit-testing and markers.
import { PANEL_W, PANEL_H } from './config.js';
import { PATTERN_KINDS } from './painters.js';
import { clamp, dist2 } from './random.js';

export function centreOf(it) {
  return { x: it.x, y: it.y + (it.cy || 0) };
}

function allowedTypes(it) {
  if (it.only) return it.only;
  const types = ['recolor'];
  if (it.s <= 46) types.push('vanish', 'resize', 'shift');
  if (PATTERN_KINDS.has(it.kind)) types.push('pattern');
  return types;
}

function mutate(it, type, rng) {
  if (type === 'recolor') {
    [it.c, it.alt] = [it.alt, it.c];
  } else if (type === 'resize') {
    it.s = Math.round(it.s * (it.s > 32 ? 0.62 : rng.pick([1.5, 0.64])));
  } else if (type === 'shift') {
    const dx = rng.pick([-1, 1]) * rng.range(30, 42);
    const dy = rng.range(-14, 14);
    it.x = clamp(it.x + dx, 36, PANEL_W - 36);
    it.y = clamp(it.y + dy, 36, PANEL_H - 36);
  } else if (type === 'pattern') {
    it.v = (it.kind === 'flag' || it.kind === 'sign') ? ((it.v || 0) + 1) % 3 : (it.v ? 0 : 1);
  }
}

export function makeDifferences(scene, count, radius, rng) {
  const left = scene.items;
  const right = scene.items.map((it) => ({ ...it }));
  const appearCount = count >= 8 ? 2 : 1;
  const targetCount = count - appearCount;

  const candidates = rng.shuffle(left.filter((it) => {
    if (it.lock) return false;
    const c = centreOf(it);
    return c.x > 42 && c.x < PANEL_W - 42 && c.y > 42 && c.y < PANEL_H - 38;
  }));

  // Greedy spread: differences should reward scanning the whole picture.
  const chosen = [];
  for (const minDist of [104, 88, 72, 0]) {
    for (const it of candidates) {
      if (chosen.length >= targetCount) break;
      if (chosen.includes(it)) continue;
      const c = centreOf(it);
      if (chosen.every((o) => { const oc = centreOf(o); return dist2(c.x, c.y, oc.x, oc.y) >= minDist * minDist; })) {
        chosen.push(it);
      }
    }
    if (chosen.length >= targetCount) break;
  }

  const diffs = [];
  const typeDeck = rng.shuffle(['recolor', 'vanish', 'resize', 'shift', 'pattern', 'recolor', 'pattern', 'vanish']);
  const usedTypes = new Set();
  for (const it of chosen) {
    const allowed = allowedTypes(it);
    let type = typeDeck.find((t) => allowed.includes(t) && !usedTypes.has(t))
      || typeDeck.find((t) => allowed.includes(t))
      || allowed[0];
    usedTypes.add(type);
    const idx = left.indexOf(it);
    const before = centreOf(it);
    if (type === 'vanish') {
      right[idx] = null;
    } else {
      mutate(right[idx], type, rng);
    }
    const after = type === 'vanish' ? before : centreOf(right[idx]);
    diffs.push({
      x: (before.x + after.x) / 2,
      y: (before.y + after.y) / 2,
      r: radius + (type === 'shift' ? 16 : 0),
      type, kind: it.kind, found: false, foundAt: -10,
    });
  }

  // Newcomers: objects that exist only in the right-hand picture.
  for (let n = 0; n < appearCount; n++) {
    const spec = rng.pick(scene.appear);
    let spot = null;
    for (let tries = 0; tries < 80 && !spot; tries++) {
      const x = rng.range(spec.zone[0], spec.zone[2]);
      const y = rng.range(spec.zone[1], spec.zone[3]);
      if (diffs.every((d) => dist2(x, y, d.x, d.y) > 96 * 96)) spot = { x, y };
    }
    if (!spot) continue;
    const c = rng.pick(spec.palette);
    const newcomer = {
      kind: spec.kind, x: spot.x, y: spot.y, s: spec.s, c,
      alt: spec.palette[0], c2: spec.c2, v: spec.v || 0, flip: rng.chance(0.5),
    };
    right.push(newcomer);
    diffs.push({ x: spot.x, y: spot.y, r: radius, type: 'appear', kind: spec.kind, found: false, foundAt: -10 });
  }

  return { leftItems: left, rightItems: right.filter(Boolean), diffs };
}
