// config.js — every priced number in DEAD RECKONING, in one place.
export const W = 1024, H = 640;
export const PANEL = { y: 92, h: 452, w: 496, leftX: 8, rightX: 520, head: 24 };
export const CROSSINGS = [
  { name: 'GULL HARBOUR', seed: 1897, fog: 'thin' },
  { name: 'WRECKER\'S REACH', seed: 2741, fog: 'rising' },
  { name: 'THE NARROWS', seed: 3907, fog: 'thick' },
  { name: 'SAINT BRINE\'S TEETH', seed: 4513, fog: 'thick' },
  { name: 'LOW WATER MAZE', seed: 5279, fog: 'closing' },
  { name: 'THE LAST LIGHT', seed: 6131, fog: 'at the gate' },
];
export const MARKS_PER_PANEL = 48;          // 6 crossings x 48 = 288 chart marks
export const HAZARDS_PER_CROSSING = 12;     // 6 x 12 = 72 moved hazards
export const HAZARD_KINDS = ['BUOY', 'WRECK', 'SHOAL', 'ROCK'];
export const INK_PER_CROSSING = 14;         // ring 12 hazards with 14 ink: 2 mistakes spare
export const START = { fuel: 40, hull: 3, tide: 6 };
export const ROUTES = [
  { key: '1', name: 'SHORT CUT', fuel: 6, tide: 0, note: 'unringed lane hazard = -1 HULL' },
  { key: '2', name: 'LONG WAY ROUND', fuel: 11, tide: 0, note: 'safe water, dear fuel' },
  { key: '3', name: 'WAIT FOR TIDE', fuel: 0, tide: 1, note: 'THE FOG closes at tide 0' },
];
export const GATES_PER_CROSSING = 5;        // 6 x 5 = 30 gates; 2 ringed hazards open a gate
export const CROSSING_SECONDS = 150;
export const LANE = { y0: 0.46, y1: 0.72 }; // short-cut lane, fraction of panel height
