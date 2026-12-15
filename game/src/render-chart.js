// render-chart.js — draws one chart panel: the same harbour coastline twice,
// once as an 1897 sepia engraving, once as tonight's dark-teal sonar sweep.
import { PANEL, LANE } from './config.js';
import { coastY } from './charts.js';

export const PALETTES = {
  admiralty: { sea: '#e8d9b0', sea2: '#dcc491', land: '#c9a86a', landEdge: '#6b4a22',
    ink: '#4a3319', faint: 'rgba(107,74,34,.45)', town: '#7a5527', roof: '#8c3b26',
    ship: '#5a3d1e', accent: '#8c3b26', label: '#3d2a12' },
  sonar: { sea: '#06222b', sea2: '#0a3038', land: '#155e52', landEdge: '#2dd4bf',
    ink: '#a7f3ea', faint: 'rgba(45,212,191,.35)', town: '#67e8f9', roof: '#fbbf24',
    ship: '#e0fdfa', accent: '#fbbf24', label: '#ccfbf1' },
};

function landPath(c, x0, y0, w, h) {
  c.beginPath(); c.moveTo(x0, y0);
  for (let i = 0; i <= 40; i++) { const fx = i / 40; c.lineTo(x0 + fx * w, y0 + coastY(fx) * h); }
  c.lineTo(x0 + w, y0); c.closePath();
}

function drawTown(c, x0, y0, w, h, p, rnd) {
  // Harbour town: rows of little houses hugging the coast, church, quay.
  for (let i = 0; i < 46; i++) {
    const fx = 0.03 + rnd() * 0.78, cy = coastY(fx);
    const hx = x0 + fx * w, hy = y0 + (cy - 0.015 - rnd() * 0.075) * h;
    const hw = 7 + rnd() * 9, hh = 6 + rnd() * 8;
    c.fillStyle = p.town; c.globalAlpha = 0.9; c.fillRect(hx, hy, hw, hh);
    c.globalAlpha = 1; c.fillStyle = p.roof;
    c.beginPath(); c.moveTo(hx - 1, hy); c.lineTo(hx + hw / 2, hy - hh * 0.62); c.lineTo(hx + hw + 1, hy); c.fill();
    if (rnd() < 0.45) { c.fillStyle = p.town; c.fillRect(hx + hw - 3, hy - hh * 0.72, 2.4, hh * 0.55); } // chimney
    // lit windows — same seed both panels, so the town itself never differs
    c.fillStyle = '#ffedb0';
    const cols = hw > 11 ? 3 : 2, rows = hh > 10 ? 2 : 1;
    for (let wy = 0; wy < rows; wy++) for (let wx = 0; wx < cols; wx++)
      if (rnd() < 0.72) c.fillRect(hx + 1.6 + wx * (hw - 3.4) / Math.max(1, cols - 1) - 0.9,
                                   hy + 2 + wy * (hh - 4.4) / Math.max(1, rows - 1 || 1), 2.2, 2.8);
  }
  const cx = x0 + 0.30 * w, cy = y0 + (coastY(0.30) - 0.10) * h;   // church spire
  c.fillStyle = p.town; c.fillRect(cx, cy, 10, 26);
  c.fillStyle = p.roof; c.beginPath(); c.moveTo(cx - 2, cy); c.lineTo(cx + 5, cy - 20); c.lineTo(cx + 12, cy); c.fill();
  c.fillStyle = '#ffd97a'; c.fillRect(cx + 3.4, cy + 7, 3.2, 7);    // church window
  c.strokeStyle = p.landEdge; c.lineWidth = 3;                      // quay
  c.beginPath(); c.moveTo(x0 + 0.10 * w, y0 + (coastY(0.10) + 0.012) * h);
  c.lineTo(x0 + 0.42 * w, y0 + (coastY(0.42) + 0.012) * h); c.stroke();
  c.lineWidth = 2;                                                  // quay posts + moored boats
  for (let i = 0; i < 7; i++) { const fx = 0.12 + i * 0.048;
    const qx = x0 + fx * w, qy = y0 + (coastY(fx) + 0.012) * h;
    c.beginPath(); c.moveTo(qx, qy); c.lineTo(qx, qy + 9); c.stroke();
    c.fillStyle = p.roof; c.beginPath(); c.ellipse(qx + 9, qy + 11, 7, 2.6, 0, 0, 7); c.fill(); }
}

function drawLighthouse(c, x0, y0, w, h, p, t) {
  const lx = x0 + 0.865 * w, ly = y0 + (coastY(0.865) - 0.01) * h;
  const beam = 0.5 + 0.5 * Math.sin(t * 0.9);
  const grad = c.createRadialGradient(lx, ly - 34, 2, lx, ly - 34, 150);
  grad.addColorStop(0, `rgba(251,191,36,${0.35 + beam * 0.25})`); grad.addColorStop(1, 'rgba(251,191,36,0)');
  c.fillStyle = grad; c.beginPath(); c.arc(lx, ly - 34, 150, 0, 7); c.fill();
  for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? p.roof : '#f5efe0';
    c.fillRect(lx - 6 + i * 0.7, ly - 10 - i * 8, 12 - i * 1.4, 8); }
  c.fillStyle = '#fbbf24'; c.beginPath(); c.arc(lx, ly - 36, 4.5, 0, 7); c.fill();
  c.fillStyle = p.ink; c.font = 'bold 9px Georgia'; c.textAlign = 'center';
  c.fillText('LIGHT', lx, ly + 12);
}

function drawShip(c, x, y, s, p, flip) {
  c.save(); c.translate(x, y); c.scale(flip * s, s);
  c.fillStyle = p.ship;
  c.beginPath(); c.moveTo(-16, 0); c.lineTo(16, 0); c.lineTo(10, 6); c.lineTo(-10, 6); c.fill();
  c.strokeStyle = p.ship; c.lineWidth = 1.6;
  c.beginPath(); c.moveTo(-6, 0); c.lineTo(-6, -20); c.moveTo(6, 0); c.lineTo(6, -16); c.stroke();
  c.fillStyle = p.roof; c.globalAlpha = 0.9;
  c.beginPath(); c.moveTo(-6, -20); c.lineTo(-6, -3); c.lineTo(4, -3); c.fill();
  c.beginPath(); c.moveTo(6, -16); c.lineTo(6, -3); c.lineTo(14, -3); c.fill();
  c.globalAlpha = 1;
  c.strokeStyle = p.ship; c.lineWidth = 0.8;                        // rigging: stays + shrouds
  c.beginPath();
  c.moveTo(-6, -20); c.lineTo(-16, 0); c.moveTo(-6, -20); c.lineTo(6, -16);
  c.moveTo(6, -16); c.lineTo(16, 0); c.moveTo(-6, -14); c.lineTo(-13, 0);
  c.moveTo(6, -11); c.lineTo(13, 0); c.stroke();
  c.strokeStyle = p.accent; c.lineWidth = 1.4;                      // hull stripe + pennant
  c.beginPath(); c.moveTo(-14, 2.4); c.lineTo(14, 2.4); c.stroke();
  c.fillStyle = p.accent; c.beginPath();
  c.moveTo(-6, -20); c.lineTo(-11, -18.4); c.lineTo(-6, -16.8); c.fill();
  c.restore();
}

function drawCompass(c, x, y, r, p) {
  c.save(); c.translate(x, y); c.strokeStyle = p.faint; c.fillStyle = p.ink;
  c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, L = i % 2 ? r * 0.55 : r;
    c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * L, Math.sin(a) * L); c.stroke(); }
  c.font = 'bold 11px Georgia'; c.textAlign = 'center'; c.fillText('N', 0, -r - 3);
  c.restore();
}

export function drawMark(c, x, y, mark, p, big) {
  const s = big ? 1.45 : 1.18;
  c.save(); c.translate(x, y); c.scale(s, s);
  c.strokeStyle = p.ink; c.fillStyle = p.ink; c.lineWidth = 1.7;
  if (mark.kind === 'BUOY') {
    c.fillStyle = p.accent; c.beginPath(); c.moveTo(0, -8); c.lineTo(6, 4); c.lineTo(-6, 4); c.fill();
    c.strokeStyle = p.ink; c.beginPath(); c.moveTo(-8, 7); c.quadraticCurveTo(0, 11, 8, 7); c.stroke();
  } else if (mark.kind === 'WRECK') {
    c.beginPath(); c.moveTo(-9, 4); c.lineTo(9, 4); c.lineTo(5, 8); c.lineTo(-5, 8); c.closePath(); c.stroke();
    c.beginPath(); c.moveTo(0, 4); c.lineTo(3, -9); c.moveTo(3, -9); c.lineTo(9, -4); c.stroke();
    c.fillStyle = p.accent; c.fillRect(2, -11, 6, 4);
  } else if (mark.kind === 'SHOAL') {
    c.setLineDash([3, 3]); c.beginPath(); c.ellipse(0, 0, 11, 6, 0.4, 0, 7); c.stroke(); c.setLineDash([]);
    c.font = 'bold 9px Georgia'; c.textAlign = 'center'; c.fillText(String(mark.depth), 0, 3);
  } else if (mark.kind === 'ROCK') {
    c.beginPath(); c.moveTo(-8, 6); c.lineTo(-3, -6); c.lineTo(2, -2); c.lineTo(6, -8); c.lineTo(9, 6); c.closePath();
    c.globalAlpha = 0.75; c.fill(); c.globalAlpha = 1;
    c.strokeStyle = p.accent; c.beginPath(); c.moveTo(-7, -7); c.lineTo(7, 7); c.moveTo(7, -7); c.lineTo(-7, 7); c.stroke();
  } else if (mark.kind === 'DEPTH') {
    c.font = 'italic 11px Georgia'; c.textAlign = 'center'; c.globalAlpha = 0.8;
    c.fillText(String(mark.depth), 0, 4); c.globalAlpha = 1;
  } else if (mark.kind === 'ANCHOR') {
    c.beginPath(); c.arc(0, -6, 3, 0, 7); c.stroke();
    c.beginPath(); c.moveTo(0, -3); c.lineTo(0, 7); c.moveTo(-6, 2); c.quadraticCurveTo(0, 10, 6, 2); c.stroke();
  } else if (mark.kind === 'LIGHT') {
    c.fillStyle = '#fbbf24'; c.beginPath(); c.arc(0, 0, 4, 0, 7); c.fill();
    c.strokeStyle = p.faint; c.beginPath(); c.arc(0, 0, 8, 0, 7); c.stroke();
  } else { // KELP
    c.strokeStyle = p.faint; c.lineWidth = 2;
    for (const dx of [-5, 0, 5]) { c.beginPath(); c.moveTo(dx, 7);
      c.quadraticCurveTo(dx - 4, 0, dx, -7); c.stroke(); }
  }
  c.restore();
}


// THE FOG creeps in from the RIGHT edge of BOTH charts: engraved stipple on
// the 1897 sheet, glowing bank on tonight's sweep. Drawn under the marks so
// hazards stay spottable; a faint wisp layer returns over the extreme edge.
function drawFogBank(c, x0, y0, w, h, side, t, over) {
  const drift = Math.sin(t * 0.35) * 10;
  for (let i = 0; i < 16; i++) {
    const fy = y0 + (0.04 + (i % 8) * 0.125) * h + (i > 7 ? 22 : 0);
    const fx = x0 + w - 6 - (i % 4) * 30 + drift * (i % 3 - 1);
    const rx = over ? 62 : 96 - (i % 4) * 13 + (i % 5 === 2 ? 44 : 0), ry = over ? 17 : 27;
    const g = c.createRadialGradient(fx, fy, 2, fx, fy, rx);
    const a = over ? (side === 'left' ? 0.20 : 0.12) : (side === 'left' ? 0.38 : 0.29);
    g.addColorStop(0, side === 'left' ? `rgba(250,244,220,${a})` : `rgba(226,246,244,${a})`);
    g.addColorStop(1, 'rgba(226,246,244,0)');
    c.fillStyle = g; c.beginPath(); c.ellipse(fx, fy, rx, ry, -0.06, 0, 7); c.fill();
  }
  if (!over) { // engraved/sonar stipple dots thickening toward the edge
    let fs = 991; const frnd = () => { fs = (fs * 1664525 + 1013904223) >>> 0; return fs / 4294967296; };
    c.fillStyle = side === 'left' ? 'rgba(107,74,34,.5)' : 'rgba(167,243,234,.55)';
    for (let i = 0; i < 130; i++) {
      const fx = 1 - Math.pow(frnd(), 1.7) * 0.30;               // denser at right edge
      c.globalAlpha = 0.25 + (fx - 0.7) * 2.2;
      c.fillRect(x0 + fx * w, y0 + frnd() * h, 1.7, 1.7);
    }
    c.globalAlpha = 1;
  }
}

export function drawPanel(c, side, crossing, state, t) {
  const p = PALETTES[side === 'left' ? 'admiralty' : 'sonar'];
  const x0 = side === 'left' ? PANEL.leftX : PANEL.rightX;
  const y0 = PANEL.y + PANEL.head, w = PANEL.w, h = PANEL.h - PANEL.head;
  // header
  c.fillStyle = side === 'left' ? '#3d2a12' : '#04202a';
  c.fillRect(x0, PANEL.y, w, PANEL.head);
  c.fillStyle = side === 'left' ? '#f3e2b3' : '#5eead4';
  c.font = 'bold 15px Georgia'; c.textAlign = 'left';
  c.fillText(side === 'left' ? '⚓ ADMIRALTY CHART · 1897' : '◎ SONAR SWEEP · TONIGHT', x0 + 10, PANEL.y + 17);
  c.textAlign = 'right'; c.font = '12px Georgia';
  c.fillText(crossing.name, x0 + w - 10, PANEL.y + 17);
  // sea + land
  const sea = c.createLinearGradient(x0, y0, x0, y0 + h);
  sea.addColorStop(0, p.sea2); sea.addColorStop(1, p.sea);
  c.fillStyle = sea; c.fillRect(x0, y0, w, h);
  c.save(); c.beginPath(); c.rect(x0, y0, w, h); c.clip();
  // depth contours following the coast
  c.strokeStyle = p.faint; c.lineWidth = 1;
  for (const off of [0.05, 0.11, 0.18, 0.27]) {
    c.beginPath();
    for (let i = 0; i <= 40; i++) { const fx = i / 40;
      const px = x0 + fx * w, py = y0 + (coastY(fx) + off) * h;
      i ? c.lineTo(px, py) : c.moveTo(px, py); }
    c.stroke();
  }
  // wave squiggles + extra soundings so neither sea reads empty
  c.strokeStyle = p.faint; c.lineWidth = 1.4;
  let ws = 777; const wrnd = () => { ws = (ws * 1664525 + 1013904223) >>> 0; return ws / 4294967296; };
  for (let i = 0; i < 42; i++) {
    const wx = x0 + (0.04 + wrnd() * 0.92) * w, wy = y0 + (0.30 + wrnd() * 0.66) * h;
    c.beginPath(); c.moveTo(wx - 9, wy); c.quadraticCurveTo(wx - 3, wy - 4, wx + 2, wy);
    c.quadraticCurveTo(wx + 7, wy + 4, wx + 12, wy); c.stroke();
  }
  if (side === 'right') { // sonar: concentric sweep arcs from the ship + range grid
    c.strokeStyle = 'rgba(45,212,191,.16)'; c.lineWidth = 1.2;
    for (let r = 46; r < 560; r += 52) { c.beginPath(); c.arc(x0 + 0.06 * w, y0 + h, r, -1.65, -0.05); c.stroke(); }
    c.fillStyle = 'rgba(103,232,249,.28)';
    for (let gx = 0; gx < 13; gx++) for (let gy = 0; gy < 11; gy++)
      c.fillRect(x0 + (0.04 + gx * 0.078) * w, y0 + (0.05 + gy * 0.09) * h, 1.6, 1.6);
  } else {                // engraving: fine sea hatching under the coast
    c.strokeStyle = 'rgba(107,74,34,.22)'; c.lineWidth = 1;
    for (let i = 0; i < 34; i++) { const fx = i / 33;
      const hx = x0 + fx * w, hy = y0 + (coastY(fx) + 0.028) * h;
      c.beginPath(); c.moveTo(hx - 7, hy + 6); c.lineTo(hx + 3, hy - 3); c.stroke(); }
  }
  landPath(c, x0, y0, w, h); c.fillStyle = p.land; c.fill();
  c.strokeStyle = p.landEdge; c.lineWidth = 2.4; c.stroke();
  // deterministic town (same seed both panels = same town)
  let s = 4242; const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  drawTown(c, x0, y0, w, h, p, rnd);
  drawLighthouse(c, x0, y0, w, h, p, t);
  drawShip(c, x0 + 0.16 * w, y0 + 0.62 * h, 1.25, p, 1);
  drawShip(c, x0 + 0.68 * w, y0 + 0.86 * h, 1.0, p, -1);
  drawShip(c, x0 + 0.44 * w, y0 + 0.38 * h, 0.85, p, 1);
  drawCompass(c, x0 + 0.90 * w, y0 + 0.80 * h, 24, p);
  c.fillStyle = p.label; c.font = 'italic 13px Georgia'; c.textAlign = 'left';
  c.fillText('Gull Harbour', x0 + 0.06 * w, y0 + 0.10 * h);
  c.fillText('the Narrows', x0 + 0.40 * w, y0 + 0.93 * h);
  // short-cut lane + dashed route (both charts, so the lane can be compared)
  const laneY = y0 + ((LANE.y0 + LANE.y1) / 2) * h;
  c.fillStyle = side === 'left' ? 'rgba(140,59,38,.13)' : 'rgba(251,191,36,.13)';
  c.fillRect(x0, y0 + LANE.y0 * h, w, (LANE.y1 - LANE.y0) * h);
  c.strokeStyle = side === 'left' ? 'rgba(140,59,38,.75)' : 'rgba(245,158,11,.85)';
  c.lineWidth = 2; c.setLineDash([7, 6]);                          // lane edges, both charts
  for (const ly of [LANE.y0, LANE.y1]) { c.beginPath();
    c.moveTo(x0 + 4, y0 + ly * h); c.lineTo(x0 + w - 4, y0 + ly * h); c.stroke(); }
  c.setLineDash([]);
  drawFogBank(c, x0, y0, w, h, side, t, false);                    // fog under the marks
  c.strokeStyle = '#f59e0b'; c.lineWidth = 3.4; c.setLineDash([12, 8]);
  c.beginPath(); c.moveTo(x0 + 6, laneY + 26);
  c.bezierCurveTo(x0 + w * 0.35, laneY - 34, x0 + w * 0.62, laneY + 30, x0 + w - 8, laneY - 18);
  c.stroke(); c.setLineDash([]);
  c.strokeStyle = '#f59e0b'; c.lineWidth = 3;                      // chevrons: direction of travel
  for (const fx of [0.24, 0.47, 0.70]) { const cxp = x0 + fx * w, cyp = laneY + (fx < 0.5 ? -8 : 8);
    c.beginPath(); c.moveTo(cxp - 7, cyp - 9); c.lineTo(cxp + 5, cyp); c.lineTo(cxp - 7, cyp + 9); c.stroke(); }
  c.fillStyle = side === 'left' ? 'rgba(61,42,18,.92)' : 'rgba(7,20,26,.92)';
  c.beginPath(); c.roundRect(x0 + 8, y0 + LANE.y0 * h + 5, 148, 21, 6); c.fill();
  c.fillStyle = '#fbbf24'; c.font = 'bold 13px Georgia'; c.textAlign = 'left';
  c.fillText('SHORT CUT LANE →', x0 + 16, y0 + LANE.y0 * h + 20);
  // the 48 marks: hazards at 1897 spot (left) or tonight's spot (right)
  for (const m of crossing.marks) {
    const mx = x0 + (m.x + (side === 'right' ? m.dx : 0)) * w;
    const my = y0 + (m.y + (side === 'right' ? m.dy : 0)) * h;
    drawMark(c, mx, my, m, p, m.hazard);
  }
  // amber warning: unringed lane hazard on tonight's chart, once route looms
  if (side === 'right' && state.warnLane) {
    for (const m of crossing.hazards) {
      if (m.found || (m.y + m.dy) <= LANE.y0 || (m.y + m.dy) >= LANE.y1) continue;
      const mx = x0 + (m.x + m.dx) * w, my = y0 + (m.y + m.dy) * h;
      const pulse = 21 + Math.sin(t * 5) * 3;
      c.strokeStyle = '#f59e0b'; c.lineWidth = 4;
      c.beginPath(); c.arc(mx, my, pulse, 0, 7); c.stroke();
      c.lineWidth = 3.4;                                           // crosshair ticks
      for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) { c.beginPath();
        c.moveTo(mx + dx * (pulse + 3), my + dy * (pulse + 3));
        c.lineTo(mx + dx * (pulse + 13), my + dy * (pulse + 13)); c.stroke(); }
      c.fillStyle = 'rgba(124,45,18,.96)'; c.strokeStyle = '#fbbf24'; c.lineWidth = 1.6;
      c.beginPath(); c.roundRect(mx - 78, my - pulse - 42, 156, 24, 7); c.fill(); c.stroke();
      c.fillStyle = '#fff7dd'; c.font = 'bold 14.5px Georgia'; c.textAlign = 'center';
      c.fillText('⚠ UNRINGED · -1 HULL', mx, my - pulse - 25);
      break; // one loud warning is enough; the rest stay hidden
    }
  }
  // found rings, mirrored on both charts
  for (const m of crossing.hazards) {
    if (!m.found) continue;
    const mx = x0 + (m.x + (side === 'right' ? m.dx : 0)) * w;
    const my = y0 + (m.y + (side === 'right' ? m.dy : 0)) * h;
    c.strokeStyle = '#dc2626'; c.lineWidth = 3.6;
    c.beginPath(); c.arc(mx, my, 17, 0, 7); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1.2;
    c.beginPath(); c.arc(mx, my, 20.5, 0, 7); c.stroke();
    if (m.foundOrder) {                                            // numbered badge, same # both charts
      c.fillStyle = '#dc2626'; c.strokeStyle = '#fff7dd'; c.lineWidth = 1.6;
      c.beginPath(); c.arc(mx + 16, my - 16, 9.5, 0, 7); c.fill(); c.stroke();
      c.fillStyle = '#fff'; c.font = 'bold 12px Georgia'; c.textAlign = 'center';
      c.fillText(String(m.foundOrder), mx + 16, my - 12);
    }
  }
  // wrong-mark smudges
  for (const sm of state.smudges) {
    if (sm.side !== side) continue;
    c.strokeStyle = 'rgba(30,30,30,.75)'; c.lineWidth = 3;
    const sx = x0 + sm.x * w, sy = y0 + sm.y * h;
    c.beginPath(); c.moveTo(sx - 8, sy - 8); c.lineTo(sx + 8, sy + 8);
    c.moveTo(sx + 8, sy - 8); c.lineTo(sx - 8, sy + 8); c.stroke();
  }
  // sounding hint quadrant
  if (state.hint && state.hint.side === side && t < state.hint.until) {
    c.strokeStyle = '#fbbf24'; c.lineWidth = 3; c.setLineDash([8, 6]);
    c.strokeRect(x0 + state.hint.qx * w / 2, y0 + state.hint.qy * h / 2, w / 2, h / 2);
    c.setLineDash([]);
  }
  drawFogBank(c, x0, y0, w, h, side, t, true);                    // wisp over the extreme edge
  c.font = 'bold italic 14px Georgia'; c.textAlign = 'right';
  c.fillStyle = side === 'left' ? 'rgba(61,42,18,.88)' : 'rgba(7,20,26,.82)';
  c.beginPath(); c.roundRect(x0 + w - 118, y0 + h - 30, 108, 22, 7); c.fill();
  c.fillStyle = side === 'left' ? '#f3e2b3' : '#e2f6f4';
  c.fillText('🌫 THE FOG →', x0 + w - 18, y0 + h - 14);
  if (side === 'left') { // engraved hatching on the 1897 land
    c.strokeStyle = 'rgba(107,74,34,.35)'; c.lineWidth = 1;
    for (let i = 0; i < 26; i++) { const hx = x0 + i * w / 25;
      c.beginPath(); c.moveTo(hx, y0 + 4); c.lineTo(hx + 14, y0 + coastY(i / 25) * h - 4); c.stroke(); }
  }
  c.restore();
  c.strokeStyle = side === 'left' ? '#6b4a22' : '#2dd4bf'; c.lineWidth = 2.5;
  c.strokeRect(x0, PANEL.y, w, PANEL.h);
  return { x0, y0, w, h };
}
