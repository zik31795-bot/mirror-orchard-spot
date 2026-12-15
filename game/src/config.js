// Mirror Orchard — board geometry, scoring rules and the five orchard stops.
export const VIEW_W = 1280;
export const VIEW_H = 800;
export const HUD_H = 104;
export const PANEL_Y = 118;
export const PANEL_W = 596;
export const PANEL_H = 624;
export const PANEL_X = [24, 660]; // left picture, right picture
export const FOOTER_Y = 754;

export const SCORE_FIND = 100;
export const SCORE_WRONG = -25;
export const WRONG_TIME_PENALTY = 5; // seconds docked per wrong click
export const HINT_COST = 50;
export const HINTS_PER_LEVEL = 3;
export const COMBO_WINDOW = 7; // seconds between finds to keep a combo alive

// Difficulty rises stop by stop: more differences, a tighter click radius,
// denser scenes, and less time per difference.
export const LEVELS = [
  { id: 'orchard', name: 'Dawn Orchard', sub: 'Stop 1 · first light', diffs: 5, radius: 48, time: 150, seed: 1103 },
  { id: 'harbor', name: 'Harbor Dusk', sub: 'Stop 2 · lantern tide', diffs: 6, radius: 44, time: 165, seed: 2207 },
  { id: 'market', name: 'Market Morning', sub: 'Stop 3 · awning row', diffs: 7, radius: 40, time: 180, seed: 3313 },
  { id: 'observatory', name: 'Observatory Night', sub: 'Stop 4 · star charts', diffs: 8, radius: 36, time: 200, seed: 4421 },
  { id: 'glasshouse', name: 'The Glasshouse', sub: 'Stop 5 · last light', diffs: 10, radius: 32, time: 225, seed: 5531 },
];

export const INK = '#fff6e8';
export const INK_DIM = '#c9c2e8';
export const AMBER = '#ffb84d';
export const TEAL = '#2ee6a8';
export const CORAL = '#ff6b6b';
export const PANEL_BG = '#221d42';
export const FONT = '"Trebuchet MS", "Segoe UI", Verdana, sans-serif';

export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
