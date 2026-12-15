// input.js — mouse + keyboard: click either chart, or steer the brass cursor.
import { PANEL } from './config.js';

export function panelAt(px, py) {
  const y0 = PANEL.y + PANEL.head, h = PANEL.h - PANEL.head;
  if (py < y0 || py > y0 + h) return null;
  if (px >= PANEL.leftX && px <= PANEL.leftX + PANEL.w)
    return { side: 'left', x: (px - PANEL.leftX) / PANEL.w, y: (py - y0) / h };
  if (px >= PANEL.rightX && px <= PANEL.rightX + PANEL.w)
    return { side: 'right', x: (px - PANEL.rightX) / PANEL.w, y: (py - y0) / h };
  return null;
}

export function bindInput(canvas, game) {
  const toLogical = e => {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * 1024 / r.width, y: (e.clientY - r.top) * 640 / r.height };
  };
  canvas.addEventListener('pointermove', e => { const p = toLogical(e); game.cursor.x = p.x; game.cursor.y = p.y; });
  canvas.addEventListener('pointerdown', e => {
    const p = toLogical(e), hit = panelAt(p.x, p.y);
    if (hit) game.mark(hit.side, hit.x, hit.y);
    else if (p.y > 552) game.routeClick(p.x);   // priced strip is clickable too
  });
  window.addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    const step = e.shiftKey ? 26 : 10;
    if (k === 'arrowleft' || k === 'a') game.cursor.x -= step;
    else if (k === 'arrowright' || k === 'd') game.cursor.x += step;
    else if (k === 'arrowup' || k === 'w') game.cursor.y -= step;
    else if (k === 'arrowdown' || k === 's') game.cursor.y += step;
    else if (k === 'enter' || k === ' ') {
      const hit = panelAt(game.cursor.x, game.cursor.y);
      if (hit) game.mark(hit.side, hit.x, hit.y);
      e.preventDefault();
    }
    else if (k === 'h') game.hint();
    else if (k === '1' || k === '2' || k === '3') game.chooseRoute(Number(k) - 1);
    else if (k === 'p') game.togglePause();
    else if (k === 'm') game.toggleSound();
    else if (k === 'r') game.restart();
  });
}
