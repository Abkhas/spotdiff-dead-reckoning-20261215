// render-hud.js — headline, giant counter, priced route strip, footer scale.
import { W, H, ROUTES } from './config.js';

export function drawTop(c, s) {
  c.fillStyle = '#07141a'; c.fillRect(0, 0, W, 92);
  c.fillStyle = '#f3e2b3'; c.font = 'bold 18px Georgia'; c.textAlign = 'left';
  c.fillText('⚓ DEAD RECKONING', 12, 27);
  c.fillStyle = '#7dd3d8'; c.font = '12px Georgia';
  c.fillText(`Crossing ${s.crossingIndex + 1}/6 · ${s.crossing.name} · fog ${s.crossing.fog}`, 12, 46);
  // giant counter — the number the whole game turns on
  c.textAlign = 'right'; c.fillStyle = '#fff7dd'; c.font = 'bold 22px Georgia';
  c.fillText(`${s.remain} HAZARDS REMAIN · INK ${s.ink}/14 · GATES ${s.gates}/30 · FUEL ${s.fuel} · HULL ${s.hull} · TIDE ${s.tide}`, W - 12, 32);
  // headline decision
  c.textAlign = 'center'; c.fillStyle = '#fbbf24'; c.font = 'bold 22px Georgia';
  c.fillText(s.headline, W / 2, 66);
  // tide / timer bar
  const frac = Math.max(0, s.timeLeft / s.timeTotal);
  c.fillStyle = '#12333d'; c.beginPath(); c.roundRect(12, 74, W - 24, 14, 7); c.fill();
  c.fillStyle = frac < 0.25 ? '#dc2626' : '#14b8a6';
  c.beginPath(); c.roundRect(12, 74, Math.max(18, (W - 24) * frac), 14, 7); c.fill();
  c.fillStyle = '#04202a'; c.font = 'bold 12.5px Georgia'; c.textAlign = 'left';
  c.fillText(`⏳ TIDE ${Math.ceil(s.timeLeft)}s — the fog takes a tide at 0`, 20, 85);
  c.fillStyle = frac > 0.82 ? '#04202a' : '#a7f3ea'; c.textAlign = 'right';
  c.fillText('ring the 12 that moved', W - 20, 85);
}

export function drawBottom(c, s) {
  const y = 552;
  c.fillStyle = '#07141a'; c.fillRect(0, y, W, H - y);
  // priced route options, always visible: the decision is never hidden
  ROUTES.forEach((r, i) => {
    const x = 12 + i * 336, w = 324;
    const active = s.phase === 'route';
    c.fillStyle = active ? '#7c2d12' : '#0e2a33';
    c.strokeStyle = active ? '#fbbf24' : '#2dd4bf'; c.lineWidth = active ? 3 : 1.6;
    c.beginPath(); c.roundRect(x, y + 8, w, 48, 8); c.fill(); c.stroke();
    c.fillStyle = '#fff7dd'; c.font = 'bold 17px Georgia'; c.textAlign = 'left';
    const price = r.fuel ? `${r.fuel} FUEL` : '-1 TIDE';
    c.fillText(`${r.key}  ${r.name} — ${price}`, x + 12, y + 30);
    c.fillStyle = '#a7f3ea'; c.font = '12.5px Georgia';
    c.fillText(r.note, x + 12, y + 49);
  });
  c.fillStyle = '#cbd5e1'; c.font = 'bold 15px Georgia'; c.textAlign = 'center';
  c.fillText('6 crossings · 72 hazards · 288 marks · wrong mark −1 ink', W / 2, y + 77);
}

export function drawToast(c, s, t) {
  if (!s.toast || t > s.toast.until) return;
  c.font = 'bold 19px Georgia';
  const w = c.measureText(s.toast.text).width + 36;
  c.fillStyle = 'rgba(7,20,26,.92)'; c.strokeStyle = '#fbbf24'; c.lineWidth = 2;
  c.beginPath(); c.roundRect(W / 2 - w / 2, 498, w, 36, 10); c.fill(); c.stroke();
  c.fillStyle = '#fff7dd'; c.textAlign = 'center'; c.fillText(s.toast.text, W / 2, 522);
}

export function drawOverlay(c, s) {
  c.fillStyle = 'rgba(4,14,19,.78)'; c.fillRect(0, 92, W, 452);
  c.textAlign = 'center';
  c.fillStyle = '#fbbf24'; c.font = 'bold 44px Georgia';
  c.fillText(s.overlay.title, W / 2, 238);
  c.fillStyle = '#fff7dd'; c.font = '20px Georgia';
  s.overlay.lines.forEach((line, i) => c.fillText(line, W / 2, 288 + i * 32));
  c.fillStyle = '#5eead4'; c.font = 'bold 18px Georgia';
  c.fillText(s.overlay.prompt, W / 2, 288 + s.overlay.lines.length * 32 + 26);
}
