// Screenshot staging: ?shot=<name>&seed=<n> freezes a real game state so
// screenshots/ are honest renders of play, never composites.
//   cover   — Harbor Dusk mid-hunt: 3 found and ringed, 3 still hiding
//   hint    — Market Morning: hint ring circling, a wrong-click cross, combo
//   night   — Observatory Night, the dark stop, 2 found
//   victory — the settlement card: stars, time, accuracy, next stop
//   glass   — The Glasshouse, the final stop (maker's check)
//   title   — the orchard map
function markFound(game, indexes) {
  for (const i of indexes) {
    const d = game.diffs[i];
    if (d && !d.found) { d.found = true; d.foundAt = -10; game.found++; }
  }
}

export function applyShot(game, name, seed) {
  game.frozen = true;
  game.now = performance.now() / 1000;
  if (name === 'cover') {
    game.startLevel(1, seed);
    markFound(game, [0, 2, 4]);
    game.score = 1250; game.combo = 3; game.comboAt = game.now - 1;
    game.timeLeft = 107; game.hints = 2;
    game.crosshair = { x: 168, y: 318, side: 0, visible: true };
    game.message = { text: 'Three ringed — three still hiding in the harbor light.', at: game.now + 0.4 };
  } else if (name === 'hint') {
    game.startLevel(2, seed);
    markFound(game, [1, 3]);
    game.score = 940; game.combo = 2; game.comboAt = game.now - 1;
    game.timeLeft = 132; game.hints = 2;
    const target = game.diffs
      .filter((d) => !d.found && d.x > 120 && d.x < 480 && d.y > 110 && d.y < 500)
      .sort((a, b) => (a.x - 298) ** 2 + (a.y - 300) ** 2 - ((b.x - 298) ** 2 + (b.y - 300) ** 2))[0]
      || game.diffs.find((d) => !d.found);
    game.hintDiff = target;
    game.wrongMarks.push({ side: 0, x: 150, y: 448, at: game.now + 0.5 });
    game.floaters.push({ side: 0, x: 150, y: 410, text: '-5s', color: '#ff6b6b', at: game.now + 0.5 });
    game.crosshair = { x: 150, y: 448, side: 0, visible: true };
    game.message = { text: 'The amber ring is circling a difference…', at: game.now + 0.4 };
  } else if (name === 'night') {
    game.startLevel(3, seed);
    markFound(game, [0, 3]);
    game.score = 1680; game.combo = 2; game.comboAt = game.now - 1;
    game.timeLeft = 148; game.hints = 3;
    game.crosshair = { x: 402, y: 262, side: 1, visible: true };
  } else if (name === 'victory') {
    game.startLevel(1, seed);
    markFound(game, game.diffs.map((_, i) => i));
    game.score = 2485; game.timeLeft = 87; game.hints = 1;
    game.result = { stars: 3, timeUsed: 78, accuracy: 0.93, bonus: 435, at: game.now - 1.4 };
    game.stars[1] = 3;
    game.screen = 'complete';
  } else if (name === 'glass') {
    game.startLevel(4, seed);
    markFound(game, [0, 2, 5]);
    game.score = 2100; game.combo = 3; game.comboAt = game.now - 1;
    game.timeLeft = 171; game.hints = 2;
    game.crosshair = { x: 300, y: 300, side: 0, visible: true };
  } else if (name === 'title') {
    game.loadLevel(0, seed);
    game.screen = 'title';
  }
}
