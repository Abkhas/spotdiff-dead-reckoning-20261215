// main.js — DEAD RECKONING: 6 crossings, 72 moved hazards on twin charts vs
// the fog. Ring 12 hazards with 14 ink, then commit a priced route:
// short cut for 6 fuel and risk the hull, long way round for 11, or wait
// for tide and lose the harbour to THE FOG.
import { W, H, START, ROUTES, INK_PER_CROSSING, CROSSING_SECONDS } from './config.js';
import { buildCrossing, laneHazards, gatesOpened } from './charts.js';
import { drawPanel } from './render-chart.js';
import { drawTop, drawBottom, drawToast, drawOverlay } from './render-hud.js';
import { bindInput } from './input.js';
import { sfx, toggleMute, isMuted } from './audio.js';

const canvas = document.getElementById('sea');
const c = canvas.getContext('2d');
const shot = new URLSearchParams(location.search).get('shot');

const game = {
  phase: 'mark',            // mark | route | grounded | campaign | won | lost | paused
  crossingIndex: 0, crossing: buildCrossing(0),
  ink: INK_PER_CROSSING, fuel: START.fuel, hull: START.hull, tide: START.tide,
  gates: 0, gatesBanked: 0, timeLeft: CROSSING_SECONDS, timeTotal: CROSSING_SECONDS,
  smudges: [], toast: null, hint: null, overlay: null, warnLane: false,
  cursor: { x: 770, y: 470 }, lastRoute: '',
  get remain() { return this.crossing.hazards.filter(m => !m.found).length; },
  get headline() {
    if (this.phase === 'route') return 'COMMIT YOUR ROUTE — 1 SHORT CUT · 2 LONG WAY · 3 WAIT FOR TIDE';
    if (this.phase === 'grounded') return 'AGROUND! THE UNRINGED HAZARD TORE THE HULL';
    return `SHORT CUT FOR 6 FUEL OR THE FOG CLOSES THE HARBOUR IN ${this.tide} TIDES`;
  },
  say(text, secs = 2.6) { this.toast = { text, until: performance.now() / 1000 + secs }; },

  mark(side, x, y) {
    if (this.phase !== 'mark' || this.ink <= 0) return;
    const hit = this.crossing.hazards.find(m => !m.found &&
      Math.hypot((m.x + (side === 'right' ? m.dx : 0)) - x,
                 ((m.y + (side === 'right' ? m.dy : 0)) - y) * 1.15) < 0.055);
    this.ink--;
    if (hit) {
      hit.found = true;
      hit.foundOrder = this.crossing.hazards.filter(m => m.found).length; sfx.ring();
      this.gates = this.gatesBanked + gatesOpened(this.crossing);
      this.say(`✓ ${hit.kind} MOVED — ringed on both charts · ${this.remain} remain · ink ${this.ink}`);
    } else {
      this.smudges.push({ side, x, y }); sfx.smudge();
      this.say(`✗ SMUDGE — no hazard moved there · ink ${this.ink} (blind clicking burns ink)`);
    }
    if (this.remain === 0) this.toRoute('ALL 12 HAZARDS RINGED — the lane is yours. Commit a route.');
    else if (this.ink === 0) this.toRoute('INK GONE — commit a route with hazards still unringed.');
  },

  hint() {
    if (this.phase !== 'mark' || this.ink <= 0) return;
    const left = this.crossing.hazards.filter(m => !m.found);
    if (!left.length) return;
    this.ink--; sfx.hint();
    const m = left[(Math.random() * left.length) | 0];
    this.hint = { side: 'right', qx: (m.x + m.dx) > 0.5 ? 1 : 0, qy: (m.y + m.dy) > 0.5 ? 1 : 0,
                  until: performance.now() / 1000 + 4 };
    this.say(`◎ SOUNDING — a moved ${m.kind} lies in the dashed quadrant · ink ${this.ink}`);
    if (this.ink === 0 && this.remain > 0) this.toRoute('INK GONE — commit a route.');
  },

  toRoute(msg) {
    this.phase = 'route'; this.warnLane = true; sfx.bell(); this.say(msg, 4);
  },

  routeClick(px) { if (this.phase === 'route') this.chooseRoute(Math.min(2, Math.max(0, ((px - 12) / 336) | 0))); },

  chooseRoute(i) {
    if (this.phase !== 'route') return;
    const r = ROUTES[i];
    if (r.fuel > this.fuel) { this.say(`✗ NOT ENOUGH FUEL for ${r.name} — wait for tide or ground her.`); return; }
    this.fuel -= r.fuel; this.tide -= r.tide; this.lastRoute = r.name;
    const lane = laneHazards(this.crossing).filter(m => !m.found);
    if (i === 0 && lane.length) {
      this.hull--; this.phase = 'grounded'; sfx.ground();
      this.overlay = { title: '⚠ AGROUND ON THE SHORT CUT',
        lines: [`An unringed ${lane[0].kind} in the lane tore the hull: HULL ${this.hull}/3.`,
                `Fuel ${this.fuel} · Tide ${this.tide} · Gates ${this.gates}/30`,
                'Ring the lane hazards first, or pay 11 fuel for safe water.'],
        prompt: 'Press ENTER to sail on' };
      if (this.hull <= 0) return this.finish(false, 'THE HULL GAVE WAY');
      return;
    }
    this.completeCrossing(r);
  },

  completeCrossing(r) {
    this.gatesBanked += gatesOpened(this.crossing);
    this.gates = this.gatesBanked;
    if (this.tide <= 0 && this.crossingIndex < 5) return this.finish(false, 'THE FOG CLOSED THE HARBOUR');
    if (this.crossingIndex >= 5) {
      const win = this.hull >= 1 && this.gates >= 20;
      return this.finish(win, win ? '🏮 THE LAST LIGHT — HARBOUR MADE' : 'IN, BUT THE GATES STAY SHUT');
    }
    this.phase = 'campaign'; sfx.bell();
    this.overlay = { title: `CROSSING ${this.crossingIndex + 1} MADE — ${r.name}`,
      lines: [`${this.crossing.name} astern · gates ${this.gates}/30 · fuel ${this.fuel} · hull ${this.hull}/3 · tide ${this.tide}`,
              `Next: ${buildCrossing(this.crossingIndex + 1).name} — 12 more hazards have moved.`,
              'Fuel, hull and tide carry. The fog does not wait.'],
      prompt: 'Press ENTER for the next crossing' };
  },

  finish(win, title) {
    this.phase = win ? 'won' : 'lost';
    win ? sfx.win() : sfx.lose();
    this.overlay = { title,
      lines: [`6 crossings · 72 moved hazards · gates ${this.gates}/30`,
              `Fuel ${this.fuel} · Hull ${this.hull}/3 · Tide ${this.tide}`,
              win ? 'Dead reckoning, done right. The fog keeps the rest.'
                  : 'The charts were honest. The reckoning was not.'],
      prompt: 'Press R to sail the six crossings again' };
  },

  advance() {
    if (this.phase === 'grounded') {
      const r = ROUTES[0]; this.overlay = null; return this.completeCrossing(r);
    }
    if (this.phase !== 'campaign') return;
    this.crossingIndex++;
    this.crossing = buildCrossing(this.crossingIndex);
    this.ink = INK_PER_CROSSING; this.smudges = []; this.warnLane = false;
    this.timeLeft = CROSSING_SECONDS; this.phase = 'mark'; this.overlay = null;
    this.say(`Crossing ${this.crossingIndex + 1}: ${this.crossing.name} — 12 hazards moved · ink 14`, 3.4);
  },

  togglePause() {
    if (this.phase === 'paused') { this.phase = this.beforePause; this.overlay = null; }
    else if (this.phase === 'mark' || this.phase === 'route') {
      this.beforePause = this.phase; this.phase = 'paused';
      this.overlay = { title: '⏸ HOVE TO', lines: ['The fog waits. This once.'], prompt: 'Press P to sail on' };
    }
  },
  toggleSound() { this.say(toggleMute() ? '🔇 Sound off (M)' : '🔔 Sound on (M)'); },
  restart() { location.search = ''; },
};
window.addEventListener('keydown', e => {
  if (e.key === 'Enter' && (game.phase === 'campaign' || game.phase === 'grounded')) game.advance();
});
bindInput(canvas, game);

// Deterministic screenshot states (?shot=cover|route|ground|campaign):
// real game states, reached by the game's own rules, frozen for the camera.
function stageShot(name) {
  if (!name) { game.say('Ring the 12 hazards that MOVED since 1897 — click either chart · ink 14 · H = sounding', 5); return; }
  game.crossingIndex = 2; game.crossing = buildCrossing(2);
  game.fuel = 28; game.hull = 3; game.tide = 2; game.gatesBanked = 10;
  const laneFirst = [...game.crossing.hazards].sort((a, b) =>
    ((b.y + b.dy > 0.46 && b.y + b.dy < 0.72) ? 1 : 0) - ((a.y + a.dy > 0.46 && a.y + a.dy < 0.72) ? 1 : 0));
  const ring = n => laneFirst.slice(0, n).forEach((m, i) => { m.found = true; m.foundOrder = i + 1; });
  if (name === 'cover') {          // 5 ringed, 7 remain, ink 9/14, lane hazard warned
    // ring 5 that are NOT the warned lane hazard: keep one lane hazard unringed
    const keep = laneHazards(game.crossing)[0];
    game.crossing.hazards.filter(m => m !== keep)
      .sort((a, b) => Math.hypot(b.x + b.dx - keep.x - keep.dx, b.y + b.dy - keep.y - keep.dy)
                    - Math.hypot(a.x + a.dx - keep.x - keep.dx, a.y + a.dy - keep.y - keep.dy))
      .slice(0, 5).forEach((m, i) => { m.found = true; m.foundOrder = i + 1; });
    game.ink = 9; game.warnLane = true; game.timeLeft = 96;
    game.gates = 10 + gatesOpened(game.crossing);
    game.say('✓ WRECK MOVED — ringed on both charts · 7 remain · ink 9', 9999);
  } else if (name === 'route') {
    ring(9); game.ink = 5; game.phase = 'route'; game.warnLane = true; game.timeLeft = 41;
    game.gates = 10 + gatesOpened(game.crossing);
    game.say('INK LOW — commit: 1 short cut 6 fuel · 2 long way 11 · 3 wait, tide 2 left', 9999);
  } else if (name === 'ground') {
    ring(8); game.ink = 6; game.hull = 2; game.fuel = 22; game.phase = 'grounded'; game.warnLane = true;
    game.gates = 10 + gatesOpened(game.crossing);
    game.overlay = { title: '⚠ AGROUND ON THE SHORT CUT',
      lines: ['An unringed SHOAL in the lane tore the hull: HULL 2/3.',
              'Fuel 22 · Tide 2 · Gates 14/30',
              'Ring the lane hazards first, or pay 11 fuel for safe water.'],
      prompt: 'Press ENTER to sail on' };
  } else if (name === 'campaign') {
    ring(12); game.ink = 2; game.phase = 'campaign'; game.gates = 15; game.gatesBanked = 15;
    game.overlay = { title: 'CROSSING 3 MADE — SHORT CUT',
      lines: ['THE NARROWS astern · gates 15/30 · fuel 28 · hull 3/3 · tide 2',
              'Next: SAINT BRINE\'S TEETH — 12 more hazards have moved.',
              'Fuel, hull and tide carry. The fog does not wait.'],
      prompt: 'Press ENTER for the next crossing' };
  }
}
stageShot(shot);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const t = now / 1000;
  if (!shot && game.phase === 'mark') {
    game.timeLeft -= dt;
    if (game.timeLeft <= 0) { game.tide--; game.timeLeft = CROSSING_SECONDS;
      game.say(`🌫 THE FOG TOOK A TIDE — tide ${game.tide} left`, 4);
      if (game.tide <= 0) game.finish(false, 'THE FOG CLOSED THE HARBOUR'); }
  }
  c.fillStyle = '#07141a'; c.fillRect(0, 0, W, H);
  drawPanel(c, 'left', game.crossing, game, t);
  drawPanel(c, 'right', game.crossing, game, t);
  drawTop(c, game);
  drawBottom(c, game);
  // brass keyboard cursor
  c.strokeStyle = '#fbbf24'; c.lineWidth = 2;
  c.beginPath(); c.arc(game.cursor.x, game.cursor.y, 13, 0, 7); c.stroke();
  c.beginPath(); c.moveTo(game.cursor.x - 18, game.cursor.y); c.lineTo(game.cursor.x + 18, game.cursor.y);
  c.moveTo(game.cursor.x, game.cursor.y - 18); c.lineTo(game.cursor.x, game.cursor.y + 18); c.stroke();
  drawToast(c, game, t);
  if (game.overlay) drawOverlay(c, game);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
