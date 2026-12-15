// Mouse and keyboard wiring: canvas coordinates are mapped back into the
// fixed 1280x800 board so hit-testing never depends on window size.
import { VIEW_W, VIEW_H } from './config.js';

export function attachInput(canvas, game) {
  const toBoard = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
      y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
    };
  };
  canvas.addEventListener('mousemove', (event) => {
    const p = toBoard(event);
    game.hoverAt(p.x, p.y);
  });
  canvas.addEventListener('mousedown', (event) => {
    const p = toBoard(event);
    game.clickAt(p.x, p.y);
  });
  canvas.addEventListener('mouseleave', () => { game.mouse.inside = false; });
  window.addEventListener('keydown', (event) => {
    const handled = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Tab', ' '];
    if (handled.includes(event.key)) event.preventDefault();
    if (event.repeat && !event.key.startsWith('Arrow')) return;
    game.key(event.key, event.shiftKey);
  });
}

export function fitCanvas(canvas) {
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  canvas.style.width = `${Math.floor(VIEW_W * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW_H * scale)}px`;
  canvas.style.left = `${Math.floor((window.innerWidth - VIEW_W * scale) / 2)}px`;
  canvas.style.top = `${Math.floor((window.innerHeight - VIEW_H * scale) / 2)}px`;
  canvas.style.position = 'fixed';
}
