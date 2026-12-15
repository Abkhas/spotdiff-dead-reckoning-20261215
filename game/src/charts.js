// charts.js — builds one crossing: 48 marks a panel, 12 of them moved hazards.
// The coastline is identical on both charts; only the 12 hazards have shifted
// between the 1897 Admiralty chart (left) and tonight's sonar sweep (right).
import { CROSSINGS, MARKS_PER_PANEL, HAZARDS_PER_CROSSING, HAZARD_KINDS, LANE } from './config.js';

export function seededRandom(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

// Coastline: land across the top, a harbour bay biting down at the left,
// a headland with the lighthouse at the right. Same path on both panels.
export function coastY(x) { // x in 0..1 -> land/water boundary, fraction of panel height
  return 0.175 + 0.042 * Math.sin(x * 4.2 + 0.5) + 0.095 * Math.exp(-Math.pow((x - 0.22) / 0.13, 2))
       - 0.055 * Math.exp(-Math.pow((x - 0.86) / 0.10, 2));
}

const DECOY_KINDS = ['BUOY', 'WRECK', 'SHOAL', 'ROCK', 'DEPTH', 'ANCHOR', 'LIGHT', 'KELP'];

export function buildCrossing(index) {
  const rnd = seededRandom(CROSSINGS[index].seed);
  const marks = [];
  let guard = 0;
  while (marks.length < MARKS_PER_PANEL && guard++ < 4000) {
    const x = 0.05 + rnd() * 0.90;
    const y = 0.16 + rnd() * 0.79;
    if (y < coastY(x) + 0.045) continue;                       // keep marks in the water
    if (marks.some(m => Math.hypot(m.x - x, (m.y - y) * 1.1) < 0.085)) continue;
    marks.push({ x, y, kind: DECOY_KINDS[(rnd() * DECOY_KINDS.length) | 0],
                 depth: 2 + ((rnd() * 28) | 0), hazard: false, found: false, dx: 0, dy: 0 });
  }
  // Choose 12 hazards, 3 of each kind; guarantee some sit in the short-cut lane
  // so the route decision always has teeth.
  const inLane = marks.filter(m => m.y > LANE.y0 && m.y < LANE.y1);
  const shuffled = [...marks].sort(() => rnd() - 0.5);
  const chosen = [];
  for (const m of [...inLane.sort(() => rnd() - 0.5).slice(0, 5), ...shuffled]) {
    if (chosen.length >= HAZARDS_PER_CROSSING) break;
    if (!chosen.includes(m)) chosen.push(m);
  }
  chosen.forEach((m, i) => {
    m.hazard = true;
    m.kind = HAZARD_KINDS[i % HAZARD_KINDS.length];
    const ang = rnd() * Math.PI * 2, dist = 0.10 + rnd() * 0.09;   // a clear, spottable shift
    m.dx = Math.cos(ang) * dist;
    m.dy = Math.sin(ang) * dist * 0.8;
    if (m.x + m.dx < 0.04 || m.x + m.dx > 0.96) m.dx = -m.dx;
    if (m.y + m.dy < coastY(m.x) + 0.05 || m.y + m.dy > 0.96) m.dy = -m.dy;
  });
  return { index, name: CROSSINGS[index].name, fog: CROSSINGS[index].fog, marks,
           hazards: chosen };
}

export function laneHazards(crossing) {
  // Hazards whose TONIGHT position lies in the short-cut lane: ground on these.
  return crossing.hazards.filter(m => (m.y + m.dy) > LANE.y0 && (m.y + m.dy) < LANE.y1);
}
export function gatesOpened(crossing) {
  return Math.min(5, (crossing.hazards.filter(m => m.found).length / 2) | 0);
}
