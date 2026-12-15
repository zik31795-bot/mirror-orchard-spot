// All artwork is drawn in code: five painted backdrops and a cast of small
// orchard/harbor/market/night/glasshouse objects. Nothing is loaded.
import { PANEL_W, PANEL_H } from './config.js';

const TAU = Math.PI * 2;
function circ(ctx, x, y, r, fill) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = fill; ctx.fill(); }
function ell(ctx, x, y, rx, ry, fill, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); ctx.fillStyle = fill; ctx.fill(); }
function rr(ctx, x, y, w, h, r, fill) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill();
}
function poly(ctx, pts, fill) {
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
function line(ctx, x1, y1, x2, y2, stroke, w = 2) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke();
}
function grad(ctx, y0, y1, stops) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}
function outline(ctx, alpha = 0.16) { ctx.strokeStyle = `rgba(30,18,40,${alpha})`; ctx.lineWidth = 1.4; ctx.stroke(); }

// ---------- small object painters (one per kind) ----------
const PAINTERS = {
  fruit(ctx, it) {
    const { x, y, s } = it;
    line(ctx, x, y - s * 0.7, x + s * 0.25, y - s * 1.25, '#6b4a2b', 2.4);
    ell(ctx, x + s * 0.55, y - s * 1.15, s * 0.5, s * 0.26, '#3f9e4d', -0.5);
    circ(ctx, x, y, s, it.c); outline(ctx);
    ell(ctx, x - s * 0.35, y - s * 0.35, s * 0.32, s * 0.2, 'rgba(255,255,255,0.55)', -0.6);
  },
  flower(ctx, it) {
    const { x, y, s } = it;
    line(ctx, x, y + s * 0.4, x, y + s * 2.1, '#2f7d3a', 2.6);
    ell(ctx, x + s * 0.45, y + s * 1.5, s * 0.5, s * 0.22, '#3f9e4d', -0.5);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + (it.v || 0);
      ell(ctx, x + Math.cos(a) * s * 0.72, y + Math.sin(a) * s * 0.72, s * 0.55, s * 0.38, it.c, a);
    }
    circ(ctx, x, y, s * 0.45, it.c2 || '#ffd94d'); outline(ctx, 0.1);
  },
  bird(ctx, it) {
    const { x, y, s } = it, f = it.flip ? -1 : 1;
    ell(ctx, x, y, s * 1.15, s * 0.78, it.c, -0.15 * f);
    circ(ctx, x + f * s * 0.95, y - s * 0.55, s * 0.55, it.c);
    poly(ctx, [[x + f * s * 1.4, y - s * 0.6], [x + f * s * 1.95, y - s * 0.38], [x + f * s * 1.38, y - s * 0.25]], '#ffb84d');
    poly(ctx, [[x - f * s * 1.05, y - s * 0.1], [x - f * s * 1.8, y - s * 0.65], [x - f * s * 1.65, y + s * 0.35]], it.c2 || it.c);
    ell(ctx, x - f * s * 0.1, y - s * 0.05, s * 0.72, s * 0.42, it.c2 || 'rgba(255,255,255,0.35)', -0.35 * f);
    circ(ctx, x + f * s * 1.05, y - s * 0.65, s * 0.13, '#241a30');
    ell(ctx, x + f * s * 0.55, y - s * 0.15, s * 0.34, s * 0.24, 'rgba(255,255,255,0.75)');
  },
  cloud(ctx, it) {
    const { x, y, s } = it;
    ctx.fillStyle = it.c;
    for (const [dx, dy, r] of [[-1.1, 0.25, 0.62], [-0.45, -0.2, 0.85], [0.35, -0.32, 0.95], [1.05, 0.15, 0.66], [0, 0.35, 0.8]]) {
      ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, TAU); ctx.fill();
    }
    ell(ctx, x, y + s * 0.55, s * 1.5, s * 0.34, 'rgba(120,90,160,0.18)');
  },
  lantern(ctx, it) {
    const { x, y, s } = it;
    const glow = ctx.createRadialGradient(x, y, s * 0.2, x, y, s * 2.6);
    glow.addColorStop(0, 'rgba(255,196,90,0.5)'); glow.addColorStop(1, 'rgba(255,196,90,0)');
    circ(ctx, x, y, s * 2.6, glow);
    line(ctx, x, y - s * 2.1, x, y - s * 1.05, 'rgba(40,26,50,0.7)', 2);
    rr(ctx, x - s * 0.42, y - s * 1.18, s * 0.84, s * 0.3, 3, '#5a3a2e');
    ell(ctx, x, y, s * 0.92, s * 1.05, it.c); outline(ctx, 0.2);
    if (it.v) { // ribbed variant
      ctx.strokeStyle = 'rgba(90,40,20,0.4)'; ctx.lineWidth = 1.6;
      for (const k of [-0.55, -0.28, 0, 0.28, 0.55]) {
        ctx.beginPath(); ctx.ellipse(x, y, Math.abs(k) * s * 1.5 + s * 0.12, s * 1.02, 0, 0, TAU); ctx.stroke();
      }
    } else {
      ell(ctx, x, y, s * 0.42, s * 0.62, 'rgba(255,240,200,0.85)');
    }
    rr(ctx, x - s * 0.42, y + s * 0.92, s * 0.84, s * 0.28, 3, '#5a3a2e');
    line(ctx, x, y + s * 1.2, x, y + s * 1.75, it.c2 || '#d94f4f', 3);
  },
  tree(ctx, it) {
    const { x, y, s } = it; // y = canopy centre, s = canopy radius
    poly(ctx, [[x - s * 0.14, y + s * 1.9], [x - s * 0.05, y + s * 0.5], [x + s * 0.05, y + s * 0.5], [x + s * 0.16, y + s * 1.9]], '#6b4a2b');
    line(ctx, x, y + s * 0.9, x - s * 0.62, y + s * 0.25, '#6b4a2b', s * 0.11);
    line(ctx, x, y + s * 0.8, x + s * 0.66, y + s * 0.15, '#6b4a2b', s * 0.11);
    for (const [dx, dy, r, tone] of [[-0.55, 0.18, 0.62, 0], [0.55, 0.14, 0.64, 0], [0, -0.42, 0.78, 1], [-0.28, -0.1, 0.7, 1], [0.3, -0.08, 0.72, 0], [0, 0.34, 0.66, 0]]) {
      circ(ctx, x + dx * s, y + dy * s, r * s, tone ? it.c2 || it.c : it.c);
    }
    ell(ctx, x - s * 0.3, y - s * 0.55, s * 0.42, s * 0.24, 'rgba(255,255,255,0.22)', -0.4);
  },
  pine(ctx, it) {
    const { x, y, s } = it; // y = base
    rr(ctx, x - s * 0.07, y - s * 0.35, s * 0.14, s * 0.35, 2, '#4a3226');
    for (let i = 0; i < 3; i++) {
      const w = s * (0.72 - i * 0.17), top = y - s * (0.55 + i * 0.62);
      poly(ctx, [[x - w, top + s * 0.72], [x, top], [x + w, top + s * 0.72]], i === 1 ? it.c2 || it.c : it.c);
    }
    ell(ctx, x - s * 0.18, y - s * 1.5, s * 0.3, s * 0.1, 'rgba(255,255,255,0.35)', -0.3);
  },
  bush(ctx, it) {
    const { x, y, s } = it;
    for (const [dx, dy, r] of [[-0.6, 0.15, 0.55], [0, -0.2, 0.72], [0.6, 0.15, 0.55], [0, 0.3, 0.62]]) {
      circ(ctx, x + dx * s, y + dy * s, r * s, it.c);
    }
    for (const [dx, dy] of [[-0.4, -0.1], [0.15, -0.42], [0.45, 0.05], [-0.05, 0.18]]) {
      circ(ctx, x + dx * s, y + dy * s, s * 0.13, it.c2 || '#ff8fab');
    }
  },
  mushroom(ctx, it) {
    const { x, y, s } = it;
    rr(ctx, x - s * 0.34, y - s * 0.1, s * 0.68, s * 0.95, s * 0.3, '#f3e5cf');
    ctx.beginPath(); ctx.arc(x, y, s, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = it.c; ctx.fill(); outline(ctx, 0.2);
    if (it.v) for (const [dx, dy, r] of [[-0.45, -0.35, 0.16], [0.05, -0.62, 0.2], [0.5, -0.3, 0.14]]) {
      circ(ctx, x + dx * s, y + dy * s, r * s, '#fff6e8');
    }
  },
  kite(ctx, it) {
    const { x, y, s } = it;
    poly(ctx, [[x, y - s * 1.3], [x + s * 0.85, y], [x, y + s * 1.45], [x - s * 0.85, y]], it.c);
    poly(ctx, [[x, y - s * 1.3], [x + s * 0.85, y], [x, y]], it.c2 || 'rgba(255,255,255,0.4)');
    if (it.v) { line(ctx, x - s * 0.85, y, x + s * 0.85, y, 'rgba(255,255,255,0.85)', 3); line(ctx, x, y - s * 1.3, x, y + s * 1.45, 'rgba(255,255,255,0.85)', 3); }
    ctx.beginPath(); ctx.moveTo(x, y + s * 1.45);
    ctx.quadraticCurveTo(x + s * 0.7, y + s * 2.2, x - s * 0.2, y + s * 3.0);
    ctx.strokeStyle = 'rgba(60,40,80,0.65)'; ctx.lineWidth = 1.8; ctx.stroke();
    for (let i = 0; i < 3; i++) {
      const bx = x + Math.sin(i * 1.7) * s * 0.45, by = y + s * (1.85 + i * 0.5);
      poly(ctx, [[bx - 7, by - 5], [bx + 7, by - 5], [bx, by + 6]], i % 2 ? '#ffd94d' : '#ff8fab');
    }
  },
  basket(ctx, it) {
    const { x, y, s } = it;
    for (const [dx, c] of [[-0.5, '#e63946'], [0, '#ffb84d'], [0.5, '#e63946'], [-0.25, '#ffd94d'], [0.28, '#ff8fab']]) {
      circ(ctx, x + dx * s, y - s * 0.55, s * 0.34, c);
    }
    poly(ctx, [[x - s, y - s * 0.45], [x + s, y - s * 0.45], [x + s * 0.78, y + s * 0.75], [x - s * 0.78, y + s * 0.75]], it.c);
    ctx.strokeStyle = 'rgba(90,55,25,0.45)'; ctx.lineWidth = 2;
    for (const k of [-0.55, -0.2, 0.15, 0.5]) line(ctx, x + k * s, y - s * 0.4, x + k * s * 0.8, y + s * 0.7, 'rgba(90,55,25,0.45)', 2);
    line(ctx, x - s, y - s * 0.45, x + s, y - s * 0.45, it.c2 || '#8a5a33', 5);
  },
  boat(ctx, it) {
    const { x, y, s } = it, f = it.flip ? -1 : 1; // y = waterline
    line(ctx, x, y - s * 0.1, x, y - s * 2.5, '#5a3a2e', 3.4);
    // mainsail
    ctx.beginPath();
    ctx.moveTo(x + f * 3, y - s * 2.45);
    ctx.quadraticCurveTo(x + f * s * 1.25, y - s * 1.5, x + f * s * 1.05, y - s * 0.45);
    ctx.lineTo(x + f * 3, y - s * 0.45); ctx.closePath();
    ctx.fillStyle = it.c; ctx.fill(); outline(ctx, 0.18);
    if (it.v) { // striped sail
      ctx.save(); ctx.clip();
      ctx.fillStyle = it.c2 || '#e63946';
      for (let i = 0; i < 3; i++) ctx.fillRect(x - s * 1.4, y - s * (2.2 - i * 0.62), s * 2.8, s * 0.3);
      ctx.restore();
    }
    poly(ctx, [[x - f * 3, y - s * 2.3], [x - f * s * 0.85, y - s * 0.5], [x - f * 3, y - s * 0.5]], '#fff3df');
    poly(ctx, [[x, y - s * 2.5], [x + f * s * 0.62, y - s * 2.32], [x, y - s * 2.14]], it.c2 || '#e63946');
    poly(ctx, [[x - s * 1.35, y - s * 0.28], [x + s * 1.35, y - s * 0.28], [x + s * 0.95, y + s * 0.42], [x - s * 0.95, y + s * 0.42]], it.hull || '#7a4a2e');
    line(ctx, x - s * 1.35, y - s * 0.28, x + s * 1.35, y - s * 0.28, it.c2 || '#e63946', 4);
    ell(ctx, x, y + s * 0.62, s * 1.25, s * 0.16, 'rgba(255,255,255,0.28)');
  },
  buoy(ctx, it) {
    const { x, y, s } = it;
    ell(ctx, x, y + s * 0.75, s * 1.05, s * 0.22, 'rgba(255,255,255,0.3)');
    poly(ctx, [[x - s * 0.62, y + s * 0.7], [x - s * 0.34, y - s * 0.85], [x + s * 0.34, y - s * 0.85], [x + s * 0.62, y + s * 0.7]], it.c);
    if (it.v) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x - s * 0.62, y + s * 0.7); ctx.lineTo(x - s * 0.34, y - s * 0.85);
      ctx.lineTo(x + s * 0.34, y - s * 0.85); ctx.lineTo(x + s * 0.62, y + s * 0.7); ctx.closePath(); ctx.clip();
      ctx.fillStyle = '#fff6e8'; ctx.fillRect(x - s, y - s * 0.28, s * 2, s * 0.42);
      ctx.restore();
    }
    circ(ctx, x, y - s * 1.05, s * 0.24, it.c2 || '#ffd94d');
    line(ctx, x, y - s * 0.85, x, y - s * 1.0, '#5a3a2e', 3);
  },
  crate(ctx, it) {
    const { x, y, s } = it;
    rr(ctx, x - s, y - s * 0.8, s * 2, s * 1.6, 4, it.c); outline(ctx, 0.25);
    ctx.strokeStyle = 'rgba(70,42,20,0.55)'; ctx.lineWidth = 3;
    ctx.strokeRect(x - s * 0.82, y - s * 0.62, s * 1.64, s * 1.24);
    line(ctx, x - s * 0.82, y - s * 0.62, x + s * 0.82, y + s * 0.62, 'rgba(70,42,20,0.45)', 3);
    line(ctx, x + s * 0.82, y - s * 0.62, x - s * 0.82, y + s * 0.62, 'rgba(70,42,20,0.45)', 3);
    if (it.v) circ(ctx, x, y, s * 0.3, it.c2 || '#e63946');
  },
  flag(ctx, it) {
    const { x, y, s } = it;
    poly(ctx, [[x - s, y - s * 0.8], [x + s, y - s * 0.8], [x, y + s * 1.15]], it.c);
    if (it.v === 1) circ(ctx, x, y - s * 0.28, s * 0.34, '#fff6e8');
    if (it.v === 2) { line(ctx, x - s * 0.62, y - s * 0.32, x + s * 0.62, y - s * 0.32, '#fff6e8', s * 0.3); }
  },
  fish(ctx, it) {
    const { x, y, s } = it, f = it.flip ? -1 : 1;
    ell(ctx, x, y, s * 1.15, s * 0.55, it.c);
    poly(ctx, [[x - f * s * 1.0, y], [x - f * s * 1.75, y - s * 0.62], [x - f * s * 1.75, y + s * 0.62]], it.c2 || it.c);
    circ(ctx, x + f * s * 0.62, y - s * 0.12, s * 0.14, '#1c2438');
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x + f * s * 0.25, y, s * 0.42, -1.1, 1.1); ctx.stroke();
  },
  shell(ctx, it) {
    const { x, y, s } = it;
    ctx.beginPath(); ctx.arc(x, y + s * 0.4, s, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = it.c; ctx.fill(); outline(ctx, 0.2);
    for (const k of [-0.7, -0.35, 0, 0.35, 0.7]) {
      line(ctx, x, y + s * 0.4, x + k * s * 1.25, y - s * 0.52, 'rgba(160,90,110,0.5)', 2);
    }
    ell(ctx, x, y + s * 0.45, s * 0.95, s * 0.2, it.c2 || '#f7c8d8');
  },
  lamp(ctx, it) {
    const { x, y, s } = it; // y = base
    line(ctx, x, y, x, y - s * 3.4, '#33304d', 5);
    rr(ctx, x - s * 0.32, y - s * 0.12, s * 0.64, s * 0.14, 3, '#33304d');
    const glow = ctx.createRadialGradient(x, y - s * 3.7, 2, x, y - s * 3.7, s * 2.2);
    glow.addColorStop(0, 'rgba(255,214,120,0.55)'); glow.addColorStop(1, 'rgba(255,214,120,0)');
    circ(ctx, x, y - s * 3.7, s * 2.2, glow);
    poly(ctx, [[x - s * 0.55, y - s * 4.15], [x, y - s * 4.55], [x + s * 0.55, y - s * 4.15]], '#33304d');
    rr(ctx, x - s * 0.4, y - s * 4.15, s * 0.8, s * 0.85, 5, it.c);
    line(ctx, x, y - s * 4.15, x, y - s * 3.3, 'rgba(51,48,77,0.7)', 2.4);
  },
  lighthouse(ctx, it) {
    const { x, y, s } = it; // y = base, s = half width
    const glow = ctx.createRadialGradient(x, y - s * 6.4, 4, x, y - s * 6.4, s * 4.4);
    glow.addColorStop(0, 'rgba(255,226,150,0.6)'); glow.addColorStop(1, 'rgba(255,226,150,0)');
    circ(ctx, x, y - s * 6.4, s * 4.4, glow);
    poly(ctx, [[x - s * 1.7, y], [x - s * 0.6, y - s * 0.9], [x + s * 0.9, y - s * 0.8], [x + s * 1.9, y]], '#4a4258');
    poly(ctx, [[x - s * 0.85, y - s * 0.7], [x - s * 0.55, y - s * 5.6], [x + s * 0.55, y - s * 5.6], [x + s * 0.85, y - s * 0.7]], '#fff3df');
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x - s * 0.85, y - s * 0.7); ctx.lineTo(x - s * 0.55, y - s * 5.6);
    ctx.lineTo(x + s * 0.55, y - s * 5.6); ctx.lineTo(x + s * 0.85, y - s * 0.7); ctx.closePath(); ctx.clip();
    ctx.fillStyle = it.c;
    const bands = it.v ? [1.5, 3.1, 4.7] : [2.2, 4.1];
    for (const b of bands) ctx.fillRect(x - s, y - s * (b + 0.75), s * 2, s * 0.78);
    ctx.restore();
    rr(ctx, x - s * 0.72, y - s * 6.0, s * 1.44, s * 0.42, 3, '#33304d');
    rr(ctx, x - s * 0.42, y - s * 6.75, s * 0.84, s * 0.78, 4, '#ffe29a');
    poly(ctx, [[x - s * 0.62, y - s * 6.75], [x, y - s * 7.5], [x + s * 0.62, y - s * 6.75]], it.c);
    rr(ctx, x - s * 0.2, y - s * 1.7, s * 0.4, s * 0.85, 6, '#5a3a2e');
  },
  awning(ctx, it) {
    const { x, y, s } = it; // s = half width
    const w = s * 2, h = s * 0.62;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x - s, y + h * 0.4); ctx.lineTo(x - s * 0.82, y - h);
    ctx.lineTo(x + s * 0.82, y - h); ctx.lineTo(x + s, y + h * 0.4);
    for (let i = 0; i < 6; i++) {
      const cx = x + s - (i + 0.5) * (w / 6);
      ctx.arc(cx, y + h * 0.4, w / 12, 0, Math.PI);
    }
    ctx.closePath(); ctx.clip();
    ctx.fillStyle = '#fff6e8'; ctx.fillRect(x - s, y - h, w, h * 1.9);
    ctx.fillStyle = it.c;
    const stripes = it.v ? 9 : 5;
    for (let i = 0; i < stripes; i += 2) ctx.fillRect(x - s + (i * w) / stripes, y - h, w / stripes, h * 1.9);
    ctx.restore();
    line(ctx, x - s * 0.82, y - h, x + s * 0.82, y - h, 'rgba(90,50,30,0.35)', 3);
  },
  jar(ctx, it) {
    const { x, y, s } = it;
    ctx.beginPath();
    ctx.moveTo(x - s * 0.42, y - s * 1.15);
    ctx.quadraticCurveTo(x - s * 0.95, y - s * 0.5, x - s * 0.8, y + s * 0.45);
    ctx.quadraticCurveTo(x - s * 0.6, y + s * 1.05, x, y + s * 1.05);
    ctx.quadraticCurveTo(x + s * 0.6, y + s * 1.05, x + s * 0.8, y + s * 0.45);
    ctx.quadraticCurveTo(x + s * 0.95, y - s * 0.5, x + s * 0.42, y - s * 1.15);
    ctx.closePath(); ctx.fillStyle = it.c; ctx.fill(); outline(ctx, 0.2);
    rr(ctx, x - s * 0.5, y - s * 1.32, s, s * 0.3, 4, it.c2 || '#8a5a33');
    if (it.v) { ell(ctx, x, y + s * 0.05, s * 0.72, s * 0.2, 'rgba(255,246,232,0.9)'); }
    ell(ctx, x - s * 0.38, y - s * 0.35, s * 0.18, s * 0.42, 'rgba(255,255,255,0.4)', 0.25);
  },
  pile(ctx, it) {
    const { x, y, s } = it;
    poly(ctx, [[x - s * 1.25, y + s * 0.75], [x + s * 1.25, y + s * 0.75], [x + s * 0.95, y + s * 1.15], [x - s * 0.95, y + s * 1.15]], '#8a5a33');
    const rows = [[-0.75, 0.35], [-0.25, 0.35], [0.25, 0.35], [0.75, 0.35], [-0.5, -0.12], [0, -0.12], [0.5, -0.12], [-0.25, -0.58], [0.25, -0.58], [0, -1.0]];
    for (const [dx, dy] of rows) { circ(ctx, x + dx * s, y + dy * s, s * 0.34, it.c); outline(ctx, 0.12); }
    ell(ctx, x - s * 0.1, y - s * 1.12, s * 0.12, s * 0.08, 'rgba(255,255,255,0.6)', -0.5);
  },
  sign(ctx, it) {
    const { x, y, s } = it;
    line(ctx, x, y + s * 0.6, x, y + s * 2.0, '#6b4a2b', 5);
    rr(ctx, x - s * 1.15, y - s * 0.95, s * 2.3, s * 1.6, 7, it.c); outline(ctx, 0.25);
    ctx.fillStyle = '#fff6e8'; ctx.strokeStyle = '#fff6e8';
    if (it.v === 1) { // heart
      ctx.beginPath();
      ctx.moveTo(x, y + s * 0.42);
      ctx.bezierCurveTo(x - s * 0.85, y - s * 0.25, x - s * 0.4, y - s * 0.78, x, y - s * 0.3);
      ctx.bezierCurveTo(x + s * 0.4, y - s * 0.78, x + s * 0.85, y - s * 0.25, x, y + s * 0.42);
      ctx.fill();
    } else if (it.v === 2) { // crescent
      circ(ctx, x, y - s * 0.15, s * 0.42, '#fff6e8');
      circ(ctx, x + s * 0.22, y - s * 0.3, s * 0.36, it.c);
    } else { // star
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? s * 0.24 : s * 0.52;
        const px = x + Math.cos(a) * r, py = y - s * 0.15 + Math.sin(a) * r;
        i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.closePath(); ctx.fill();
    }
  },
  gourd(ctx, it) {
    const { x, y, s } = it;
    ell(ctx, x, y + s * 0.35, s * 0.85, s * 0.72, it.c);
    ell(ctx, x, y - s * 0.5, s * 0.52, s * 0.5, it.c);
    ctx.strokeStyle = 'rgba(90,60,20,0.35)'; ctx.lineWidth = 2;
    for (const k of [-0.45, 0, 0.45]) {
      ctx.beginPath(); ctx.ellipse(x + k * s * 0.6, y + s * 0.1, s * 0.3, s * 0.95, 0, 0, TAU); ctx.stroke();
    }
    line(ctx, x, y - s * 0.95, x + s * 0.18, y - s * 1.3, '#4a7d3a', 3.4);
  },
  bottle(ctx, it) {
    const { x, y, s } = it;
    rr(ctx, x - s * 0.42, y - s * 0.25, s * 0.84, s * 1.45, s * 0.3, it.c); outline(ctx, 0.2);
    rr(ctx, x - s * 0.17, y - s * 1.05, s * 0.34, s * 0.9, 3, it.c);
    rr(ctx, x - s * 0.2, y - s * 1.28, s * 0.4, s * 0.3, 3, it.c2 || '#c98a4b');
    rr(ctx, x - s * 0.42, y + s * 0.35, s * 0.84, s * 0.5, 2, 'rgba(255,246,232,0.92)');
    circ(ctx, x, y + s * 0.6, s * 0.16, it.c);
  },
  cat(ctx, it) {
    const { x, y, s } = it, f = it.flip ? -1 : 1;
    ctx.beginPath();
    ctx.moveTo(x - f * s * 0.7, y + s * 0.9);
    ctx.quadraticCurveTo(x + f * s * 1.5, y + s * 0.8, x + f * s * 1.35, y - s * 0.5);
    ctx.strokeStyle = it.c; ctx.lineWidth = s * 0.34; ctx.lineCap = 'round'; ctx.stroke();
    ell(ctx, x, y + s * 0.35, s * 0.78, s * 0.85, it.c);
    circ(ctx, x + f * s * 0.18, y - s * 0.75, s * 0.58, it.c);
    poly(ctx, [[x + f * s * 0.18 - s * 0.5, y - s * 1.05], [x + f * s * 0.18 - s * 0.42, y - s * 1.62], [x + f * s * 0.18 - s * 0.02, y - s * 1.22]], it.c);
    poly(ctx, [[x + f * s * 0.18 + s * 0.5, y - s * 1.05], [x + f * s * 0.18 + s * 0.42, y - s * 1.62], [x + f * s * 0.18 + s * 0.02, y - s * 1.22]], it.c);
    ell(ctx, x + f * s * 0.18, y + s * 0.55, s * 0.42, s * 0.55, it.c2 || 'rgba(255,255,255,0.55)');
    circ(ctx, x + f * s * 0.18 - s * 0.2, y - s * 0.8, s * 0.09, '#241a30');
    circ(ctx, x + f * s * 0.18 + s * 0.2, y - s * 0.8, s * 0.09, '#241a30');
    poly(ctx, [[x + f * s * 0.18 - 4, y - s * 0.58], [x + f * s * 0.18 + 4, y - s * 0.58], [x + f * s * 0.18, y - s * 0.44]], '#ff8fab');
  },
  star(ctx, it) {
    const { x, y, s } = it;
    const glow = ctx.createRadialGradient(x, y, 1, x, y, s * 2.2);
    glow.addColorStop(0, 'rgba(255,240,190,0.55)'); glow.addColorStop(1, 'rgba(255,240,190,0)');
    circ(ctx, x, y, s * 2.2, glow);
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + (it.v || 0), r = i % 2 ? s * 0.34 : s;
      const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath(); ctx.fillStyle = it.c; ctx.fill();
    circ(ctx, x, y, s * 0.2, '#fffdf2');
  },
  moon(ctx, it) {
    const { x, y, s } = it;
    const glow = ctx.createRadialGradient(x, y, s * 0.4, x, y, s * 2.6);
    glow.addColorStop(0, 'rgba(255,244,200,0.4)'); glow.addColorStop(1, 'rgba(255,244,200,0)');
    circ(ctx, x, y, s * 2.6, glow);
    circ(ctx, x, y, s, it.c);
    circ(ctx, x + s * (it.v ? 0.55 : 0.42), y - s * 0.22, s * 0.86, it.sky || '#1b1e42');
    for (const [dx, dy, r] of [[-0.45, 0.3, 0.16], [-0.2, -0.45, 0.12], [-0.62, -0.1, 0.1]]) {
      circ(ctx, x + dx * s, y + dy * s, r * s, 'rgba(190,170,120,0.5)');
    }
  },
  planet(ctx, it) {
    const { x, y, s } = it;
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.32);
    ell(ctx, 0, 0, s * 1.85, s * 0.5, 'rgba(0,0,0,0)');
    ctx.strokeStyle = it.c2 || '#e8c98a'; ctx.lineWidth = s * 0.3;
    ctx.beginPath(); ctx.ellipse(0, 0, s * 1.8, s * 0.48, 0, Math.PI * 0.95, Math.PI * 2.05); ctx.stroke();
    ctx.restore();
    circ(ctx, x, y, s, it.c); outline(ctx, 0.15);
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, s, 0, TAU); ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillRect(x - s, y - s * 0.45, s * 2, s * 0.3);
    ctx.fillRect(x - s, y + s * 0.25, s * 2, s * 0.22);
    ctx.restore();
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.32);
    ctx.strokeStyle = it.c2 || '#e8c98a'; ctx.lineWidth = s * 0.3;
    ctx.beginPath(); ctx.ellipse(0, 0, s * 1.8, s * 0.48, 0, Math.PI * 0.05, Math.PI * 0.95); ctx.stroke();
    ctx.restore();
  },
  comet(ctx, it) {
    const { x, y, s } = it, f = it.flip ? -1 : 1;
    const tail = ctx.createLinearGradient(x, y, x - f * s * 6, y + s * 2.6);
    tail.addColorStop(0, 'rgba(190,240,255,0.85)'); tail.addColorStop(1, 'rgba(190,240,255,0)');
    poly(ctx, [[x, y - s * 0.55], [x - f * s * 6, y + s * 3.1], [x - f * s * 5.2, y + s * 1.4], [x, y + s * 0.55]], tail);
    circ(ctx, x, y, s * 0.72, it.c);
    circ(ctx, x, y, s * 0.4, '#ffffff');
  },
  window(ctx, it) {
    const { x, y, s } = it;
    rr(ctx, x - s * 0.72, y - s, s * 1.44, s * 2, 5, '#2c2748');
    rr(ctx, x - s * 0.56, y - s * 0.84, s * 1.12, s * 1.68, 3, it.v ? '#232038' : it.c);
    if (!it.v) {
      const glow = ctx.createRadialGradient(x, y, 2, x, y, s * 2.4);
      glow.addColorStop(0, 'rgba(255,210,120,0.4)'); glow.addColorStop(1, 'rgba(255,210,120,0)');
      circ(ctx, x, y, s * 2.4, glow);
    }
    line(ctx, x, y - s * 0.84, x, y + s * 0.84, '#2c2748', 3);
    line(ctx, x - s * 0.56, y, x + s * 0.56, y, '#2c2748', 3);
  },
  dome(ctx, it) {
    const { x, y, s } = it; // y = base of the drum
    rr(ctx, x - s, y - s * 1.15, s * 2, s * 1.15, 4, it.c2 || '#3a3560');
    ctx.beginPath(); ctx.arc(x, y - s * 1.15, s, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = it.c; ctx.fill(); outline(ctx, 0.2);
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y - s * 1.15, s, Math.PI, 0); ctx.closePath(); ctx.clip();
    poly(ctx, [[x + s * 0.12, y - s * 2.3], [x + s * 0.62, y - s * 2.3], [x + s * 0.42, y - s * 1.1], [x + s * 0.05, y - s * 1.1]], '#14122e');
    ctx.restore();
    line(ctx, x + s * 0.34, y - s * 1.85, x + s * 1.25, y - s * 2.75, '#c9c2e8', s * 0.17);
    line(ctx, x + s * 1.25, y - s * 2.75, x + s * 1.42, y - s * 2.9, '#ffb84d', s * 0.22);
    circ(ctx, x, y - s * 2.28, s * 0.12, '#ffb84d');
  },
  telescope(ctx, it) {
    const { x, y, s } = it, f = it.flip ? -1 : 1; // y = ground
    line(ctx, x, y - s * 1.5, x - s * 0.85, y, '#8a7a5c', 5);
    line(ctx, x, y - s * 1.5, x + s * 0.85, y, '#8a7a5c', 5);
    line(ctx, x, y - s * 1.5, x, y, '#8a7a5c', 5);
    ctx.save(); ctx.translate(x, y - s * 1.7); ctx.rotate(f * -0.62);
    rr(ctx, -s * 1.5, -s * 0.3, s * 3.0, s * 0.6, s * 0.28, it.c); outline(ctx, 0.2);
    rr(ctx, s * 1.15, -s * 0.38, s * 0.42, s * 0.76, 4, it.c2 || '#ffb84d');
    rr(ctx, -s * 1.78, -s * 0.16, s * 0.34, s * 0.32, 3, '#33304d');
    ctx.restore();
    circ(ctx, x, y - s * 1.5, s * 0.22, '#5a4a35');
  },
  owl(ctx, it) {
    const { x, y, s } = it;
    ell(ctx, x, y, s * 0.82, s * 1.0, it.c);
    ell(ctx, x, y + s * 0.32, s * 0.52, s * 0.62, it.c2 || '#f3e5cf');
    poly(ctx, [[x - s * 0.72, y - s * 0.72], [x - s * 0.55, y - s * 1.25], [x - s * 0.18, y - s * 0.88]], it.c);
    poly(ctx, [[x + s * 0.72, y - s * 0.72], [x + s * 0.55, y - s * 1.25], [x + s * 0.18, y - s * 0.88]], it.c);
    circ(ctx, x - s * 0.34, y - s * 0.42, s * 0.3, '#fff6e8');
    circ(ctx, x + s * 0.34, y - s * 0.42, s * 0.3, '#fff6e8');
    circ(ctx, x - s * 0.34, y - s * 0.42, s * 0.14, '#241a30');
    circ(ctx, x + s * 0.34, y - s * 0.42, s * 0.14, '#241a30');
    poly(ctx, [[x - 5, y - s * 0.12], [x + 5, y - s * 0.12], [x, y + s * 0.08]], '#ffb84d');
    line(ctx, x - s * 0.3, y + s * 1.0, x - s * 0.3, y + s * 1.22, '#ffb84d', 3);
    line(ctx, x + s * 0.3, y + s * 1.0, x + s * 0.3, y + s * 1.22, '#ffb84d', 3);
  },
  pot(ctx, it) {
    const { x, y, s } = it; // y = rim centre
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI / 2 + (i - 3) * 0.42;
      ell(ctx, x + Math.cos(a) * s * 0.72, y - s * 0.55 + Math.sin(a) * s * 0.55, s * 0.52, s * 0.24, i % 2 ? '#2f8f4e' : '#3fae5f', a);
    }
    poly(ctx, [[x - s * 0.85, y], [x + s * 0.85, y], [x + s * 0.62, y + s * 1.35], [x - s * 0.62, y + s * 1.35]], it.c);
    rr(ctx, x - s * 0.95, y - s * 0.28, s * 1.9, s * 0.36, 4, it.c2 || it.c); outline(ctx, 0.18);
    if (it.v) {
      ctx.fillStyle = 'rgba(255,246,232,0.92)';
      for (let i = -2; i <= 2; i++) circ(ctx, x + i * s * 0.34, y + s * 0.72, s * 0.11, 'rgba(255,246,232,0.92)');
    }
  },
  butterfly(ctx, it) {
    const { x, y, s } = it, f = it.flip ? -1 : 1;
    ell(ctx, x - s * 0.62, y - s * 0.42, s * 0.68, s * 0.46, it.c, -0.55);
    ell(ctx, x + s * 0.62, y - s * 0.42, s * 0.68, s * 0.46, it.c, 0.55);
    ell(ctx, x - s * 0.55, y + s * 0.45, s * 0.55, s * 0.4, it.c2 || it.c, 0.5);
    ell(ctx, x + s * 0.55, y + s * 0.45, s * 0.55, s * 0.4, it.c2 || it.c, -0.5);
    circ(ctx, x - s * 0.68, y - s * 0.48, s * 0.16, 'rgba(255,255,255,0.8)');
    circ(ctx, x + s * 0.68, y - s * 0.48, s * 0.16, 'rgba(255,255,255,0.8)');
    ell(ctx, x, y, s * 0.16, s * 0.78, '#33304d');
    ctx.strokeStyle = '#33304d'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(x, y - s * 0.7); ctx.quadraticCurveTo(x - s * 0.5, y - s * 1.25, x - s * 0.75, y - s * 1.2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y - s * 0.7); ctx.quadraticCurveTo(x + s * 0.5, y - s * 1.25, x + s * 0.75, y - s * 1.2); ctx.stroke();
    void f;
  },
  can(ctx, it) { // watering can
    const { x, y, s } = it, f = it.flip ? -1 : 1;
    rr(ctx, x - s * 0.75, y - s * 0.55, s * 1.5, s * 1.25, s * 0.28, it.c); outline(ctx, 0.2);
    poly(ctx, [[x + f * s * 0.6, y + s * 0.45], [x + f * s * 1.75, y - s * 0.55], [x + f * s * 1.95, y - s * 0.25], [x + f * s * 0.75, y + s * 0.72]], it.c);
    ell(ctx, x + f * s * 1.88, y - s * 0.42, s * 0.3, s * 0.2, it.c2 || '#8a97a8', f * 0.5);
    ctx.beginPath(); ctx.arc(x - f * s * 0.35, y - s * 0.55, s * 0.62, Math.PI, 0);
    ctx.strokeStyle = it.c; ctx.lineWidth = s * 0.2; ctx.stroke();
    circ(ctx, x - s * 0.25, y + s * 0.05, s * 0.2, 'rgba(255,255,255,0.5)');
  },
  vine(ctx, it) { // hanging leaf strand
    const { x, y, s } = it; // y = top
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + s * 0.5, y + s * 1.6, x - s * 0.15, y + s * 3.1);
    ctx.strokeStyle = '#2f7d3a'; ctx.lineWidth = 3; ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const t = i / 5, lx = x + Math.sin(t * 2.4) * s * 0.34, ly = y + s * (0.35 + t * 2.6);
      ell(ctx, lx - s * 0.34, ly, s * 0.42, s * 0.2, i % 2 ? it.c : it.c2 || it.c, -0.6);
      ell(ctx, lx + s * 0.34, ly + s * 0.22, s * 0.42, s * 0.2, i % 2 ? it.c2 || it.c : it.c, 0.6);
    }
  },
  rock(ctx, it) {
    const { x, y, s } = it;
    poly(ctx, [[x - s, y + s * 0.55], [x - s * 0.6, y - s * 0.4], [x + s * 0.1, y - s * 0.75], [x + s * 0.85, y - s * 0.15], [x + s, y + s * 0.55]], it.c);
    poly(ctx, [[x - s * 0.6, y - s * 0.4], [x + s * 0.1, y - s * 0.75], [x + s * 0.2, y + s * 0.55], [x - s * 0.35, y + s * 0.55]], 'rgba(255,255,255,0.22)');
  },
};

PAINTERS.bunting = function bunting(ctx, it) {
  // The string the flags hang from; identical on both sides, never a difference.
  ctx.beginPath();
  ctx.moveTo(it.pts[0][0], it.pts[0][1]);
  for (let i = 1; i < it.pts.length; i++) {
    const [x, y] = it.pts[i], [px, py] = it.pts[i - 1];
    ctx.quadraticCurveTo(px, py + it.sag, (px + x) / 2, (py + y) / 2 + it.sag * 0.72);
  }
  const last = it.pts[it.pts.length - 1];
  ctx.lineTo(last[0], last[1]);
  ctx.strokeStyle = 'rgba(70,50,60,0.65)'; ctx.lineWidth = 2.2; ctx.stroke();
};

export function drawItem(ctx, it) {
  const painter = PAINTERS[it.kind];
  if (painter) painter(ctx, it);
}
export const PATTERN_KINDS = new Set([
  'awning', 'boat', 'buoy', 'flag', 'pot', 'jar', 'kite', 'mushroom',
  'sign', 'window', 'lantern', 'lighthouse', 'crate',
]);

// ---------- painted backdrops (identical on both sides) ----------
function speckle(ctx, rng, n, x0, y0, x1, y1, colors, rLo, rHi) {
  for (let i = 0; i < n; i++) {
    circ(ctx, rng.range(x0, x1), rng.range(y0, y1), rng.range(rLo, rHi), rng.pick(colors));
  }
}
function grassTufts(ctx, rng, n, y0, y1, color) {
  ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const x = rng.range(8, PANEL_W - 8), y = rng.range(y0, y1), h = rng.range(7, 15);
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x - 4, y - h);
    ctx.moveTo(x + 3, y); ctx.lineTo(x + 3, y - h - 3);
    ctx.moveTo(x + 6, y); ctx.lineTo(x + 10, y - h);
    ctx.stroke();
  }
}

const BACKDROPS = {
  orchard(ctx, rng) {
    ctx.fillStyle = grad(ctx, 0, PANEL_H, [[0, '#ffe3b3'], [0.42, '#ffd9a0'], [0.62, '#cde7a8'], [1, '#8fce6e']]);
    ctx.fillRect(0, 0, PANEL_W, PANEL_H);
    const sun = ctx.createRadialGradient(92, 86, 8, 92, 86, 150);
    sun.addColorStop(0, 'rgba(255,236,170,0.95)'); sun.addColorStop(1, 'rgba(255,236,170,0)');
    circ(ctx, 92, 86, 150, sun); circ(ctx, 92, 86, 40, '#ffdf8a');
    ell(ctx, 60, 392, 300, 92, '#a5d97e'); ell(ctx, 520, 386, 320, 104, '#97cf72');
    ell(ctx, 298, 640, 420, 210, '#7cc45c');
    poly(ctx, [[252, PANEL_H], [322, 452], [356, 452], [452, PANEL_H]], '#e8cf9e');
    speckle(ctx, rng, 46, 262, 470, 430, 612, ['rgba(180,145,90,0.5)', 'rgba(255,240,200,0.6)'], 2, 5);
    // picket fence
    ctx.fillStyle = '#f3e5cf';
    for (let x = 6; x < PANEL_W; x += 34) {
      if (x > 300 && x < 372) continue;
      poly(ctx, [[x, 448], [x + 7, 432], [x + 14, 448], [x + 14, 486], [x, 486]], '#f3e5cf');
    }
    ctx.fillStyle = '#e2cda6'; ctx.fillRect(0, 454, PANEL_W, 6); ctx.fillRect(0, 472, PANEL_W, 6);
    grassTufts(ctx, rng, 90, 470, 616, 'rgba(46,120,52,0.55)');
    speckle(ctx, rng, 60, 10, 480, 586, 614, ['#fff6e8', '#ffd94d', '#ff8fab'], 1.6, 3);
  },
  harbor(ctx, rng) {
    ctx.fillStyle = grad(ctx, 0, PANEL_H, [[0, '#3d2b5e'], [0.34, '#8a4a7d'], [0.52, '#e8765a'], [0.6, '#f7a56b'], [0.62, '#2e5f7a'], [1, '#1d4258']]);
    ctx.fillRect(0, 0, PANEL_W, PANEL_H);
    const sun = ctx.createRadialGradient(298, 372, 6, 298, 372, 190);
    sun.addColorStop(0, 'rgba(255,214,140,0.9)'); sun.addColorStop(1, 'rgba(255,214,140,0)');
    circ(ctx, 298, 372, 190, sun); circ(ctx, 298, 372, 44, '#ffd98a');
    speckle(ctx, rng, 70, 6, 8, 590, 210, ['rgba(255,246,232,0.85)', 'rgba(255,220,170,0.7)'], 1, 2.2);
    poly(ctx, [[0, 386], [120, 330], [230, 386]], '#4a3566');
    poly(ctx, [[PANEL_W, 386], [470, 322], [372, 386]], '#543d70');
    // sun glitter path on the water
    for (let i = 0; i < 90; i++) {
      const y = rng.range(392, 548), spread = 26 + (y - 392) * 0.55;
      const x = 298 + rng.range(-spread, spread);
      rr(ctx, x, y, rng.range(8, 30), 3, 2, `rgba(255,${rng.int(180, 220)},130,${rng.range(0.25, 0.7).toFixed(2)})`);
    }
    ctx.strokeStyle = 'rgba(190,230,255,0.35)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    for (let i = 0; i < 42; i++) {
      const x = rng.range(10, 560), y = rng.range(398, 552), w = rng.range(14, 38);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + w / 2, y - 4, x + w, y); ctx.stroke();
    }
    // pier
    ctx.fillStyle = '#6b4a33'; ctx.fillRect(0, 556, PANEL_W, PANEL_H - 556);
    ctx.fillStyle = '#7d583c';
    for (let x = 0; x < PANEL_W; x += 52) ctx.fillRect(x + 2, 556, 48, PANEL_H - 556);
    ctx.fillStyle = 'rgba(40,24,14,0.5)';
    for (let x = 0; x < PANEL_W; x += 52) ctx.fillRect(x, 556, 3, PANEL_H - 556);
    ctx.fillRect(0, 556, PANEL_W, 7);
    speckle(ctx, rng, 26, 10, 566, 586, 616, ['rgba(255,220,180,0.35)'], 1.4, 3);
  },
  market(ctx, rng) {
    ctx.fillStyle = grad(ctx, 0, PANEL_H, [[0, '#bfe6f2'], [0.4, '#fdf0d0'], [0.66, '#f7ddae'], [1, '#e0b47e']]);
    ctx.fillRect(0, 0, PANEL_W, PANEL_H);
    const sun = ctx.createRadialGradient(516, 74, 8, 516, 74, 140);
    sun.addColorStop(0, 'rgba(255,244,190,0.95)'); sun.addColorStop(1, 'rgba(255,244,190,0)');
    circ(ctx, 516, 74, 140, sun); circ(ctx, 516, 74, 34, '#ffe89a');
    // rooftops behind the stalls
    for (const [x, w, h, c] of [[-10, 150, 210, '#e8a87c'], [128, 130, 160, '#d98d68'], [246, 150, 196, '#eab086'], [384, 120, 150, '#d98d68'], [492, 130, 204, '#e8a87c']]) {
      ctx.fillStyle = c; ctx.fillRect(x, 330 - h, w, h + 60);
      poly(ctx, [[x - 8, 330 - h], [x + w / 2, 330 - h - 44], [x + w + 8, 330 - h]], '#a8553f');
      ctx.fillStyle = 'rgba(255,246,220,0.85)';
      for (let wy = 330 - h + 26; wy < 330; wy += 52) {
        for (let wx = x + 18; wx < x + w - 24; wx += 44) ctx.fillRect(wx, wy, 22, 30);
      }
    }
    // cobbles
    ctx.fillStyle = '#d9b98c'; ctx.fillRect(0, 486, PANEL_W, PANEL_H - 486);
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 12; col++) {
        ell(ctx, col * 52 + (row % 2) * 26 + 8, 504 + row * 28, 24, 11, row % 2 ? '#cfa978' : '#e4c491');
      }
    }
    // stall counters (awnings and goods are separate objects)
    for (const cx of [104, 298, 492]) {
      ctx.fillStyle = '#8a5a33'; ctx.fillRect(cx - 88, 402, 176, 92);
      ctx.fillStyle = '#a06a3c'; ctx.fillRect(cx - 94, 390, 188, 16);
      ctx.fillStyle = 'rgba(70,42,20,0.4)';
      for (let x = cx - 76; x < cx + 80; x += 26) ctx.fillRect(x, 410, 3, 78);
      line(ctx, cx - 84, 402, cx - 84, 300, '#6b4a2b', 6);
      line(ctx, cx + 84, 402, cx + 84, 300, '#6b4a2b', 6);
    }
    speckle(ctx, rng, 30, 10, 496, 586, 614, ['rgba(150,105,60,0.4)'], 1.6, 3.4);
  },
  observatory(ctx, rng) {
    ctx.fillStyle = grad(ctx, 0, PANEL_H, [[0, '#0d1030'], [0.55, '#1b1e42'], [0.78, '#2a2a55'], [1, '#232046']]);
    ctx.fillRect(0, 0, PANEL_W, PANEL_H);
    // milky way band
    ctx.save(); ctx.translate(298, 210); ctx.rotate(-0.5);
    const mw = ctx.createLinearGradient(0, -90, 0, 90);
    mw.addColorStop(0, 'rgba(190,200,255,0)'); mw.addColorStop(0.5, 'rgba(190,200,255,0.20)'); mw.addColorStop(1, 'rgba(190,200,255,0)');
    ctx.fillStyle = mw; ctx.fillRect(-420, -90, 840, 180);
    ctx.restore();
    speckle(ctx, rng, 240, 4, 4, 592, 440, ['#ffffff', '#ffe9b8', '#bcd2ff'], 0.7, 1.9);
    ell(ctx, 40, 560, 340, 150, '#1d2b3a'); ell(ctx, 560, 574, 360, 160, '#182635');
    ell(ctx, 298, 660, 460, 190, '#1e3347');
    poly(ctx, [[238, PANEL_H], [300, 486], [336, 486], [430, PANEL_H]], '#31435c');
    speckle(ctx, rng, 40, 252, 500, 416, 614, ['rgba(200,220,255,0.35)'], 1.6, 3.6);
    // observatory building block (dome and windows are objects)
    ctx.fillStyle = '#33305c'; ctx.fillRect(404, 356, 168, 150);
    ctx.fillStyle = '#3d3970'; ctx.fillRect(404, 356, 168, 14);
    rr(ctx, 470, 442, 36, 64, 14, '#241f45');
    circ(ctx, 497, 476, 3.4, '#ffb84d');
    grassTufts(ctx, rng, 46, 500, 616, 'rgba(90,140,150,0.5)');
    speckle(ctx, rng, 34, 10, 496, 586, 614, ['rgba(255,232,160,0.8)'], 1.2, 2.2); // fireflies
  },
  glasshouse(ctx, rng) {
    ctx.fillStyle = grad(ctx, 0, PANEL_H, [[0, '#dff2d8'], [0.5, '#c4e8c2'], [1, '#9ed1a0']]);
    ctx.fillRect(0, 0, PANEL_W, PANEL_H);
    const sun = ctx.createRadialGradient(298, 60, 10, 298, 60, 300);
    sun.addColorStop(0, 'rgba(255,250,205,0.85)'); sun.addColorStop(1, 'rgba(255,250,205,0)');
    circ(ctx, 298, 60, 300, sun);
    // glass panes
    ctx.strokeStyle = 'rgba(90,140,120,0.45)'; ctx.lineWidth = 4;
    for (let x = 0; x <= PANEL_W; x += 74.5) line(ctx, x, 0, x, 470, 'rgba(90,140,120,0.45)', 4);
    for (let y = 0; y <= 470; y += 94) line(ctx, 0, y, PANEL_W, y, 'rgba(90,140,120,0.45)', 4);
    ctx.beginPath(); ctx.arc(298, 470, 298, Math.PI, 0); ctx.strokeStyle = 'rgba(70,120,100,0.6)'; ctx.lineWidth = 7; ctx.stroke();
    // shelves
    for (const sy of [252, 372, 492]) {
      ctx.fillStyle = '#7a5a3e'; ctx.fillRect(18, sy, PANEL_W - 36, 12);
      ctx.fillStyle = '#93714e'; ctx.fillRect(18, sy, PANEL_W - 36, 4);
      line(ctx, 44, sy + 12, 44, sy + 44, '#6b4a2b', 6);
      line(ctx, PANEL_W - 44, sy + 12, PANEL_W - 44, sy + 44, '#6b4a2b', 6);
    }
    // tiled floor
    ctx.fillStyle = '#cfe3c8'; ctx.fillRect(0, 540, PANEL_W, PANEL_H - 540);
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 10; col++) {
        if ((row + col) % 2 === 0) { ctx.fillStyle = '#b7d8b2'; ctx.fillRect(col * 60, 540 + row * 28, 60, 28); }
      }
    }
    speckle(ctx, rng, 44, 10, 60, 586, 520, ['rgba(255,255,240,0.5)'], 1.2, 2.6);
  },
};

export function paintBackdrop(ctx, themeId, rng) {
  BACKDROPS[themeId](ctx, rng);
}
