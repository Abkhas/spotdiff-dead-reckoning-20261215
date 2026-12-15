# DEAD RECKONING — 6 Crossings, 72 Moved Hazards on Twin Charts vs the Fog

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/competitions/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Abkhas/spotdiff-dead-reckoning-20261215/rank.svg)](https://make.fun/competitions/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Abkhas/spotdiff-dead-reckoning-20261215/reward.svg)](https://make.fun/competitions/best-spot-the-difference-game-20261215-0400)

Two charts of the same harbour, side by side: the **Admiralty Chart of 1897**
(sepia engraving) and **tonight's sonar sweep** (dark teal). The coastline is
identical — but **12 hazards have moved**: buoys, wrecks, shoals and rocks.
Ring them on either chart with **14 ink** — found rings are numbered on both
charts, THE FOG creeps in from the right edge of both, and the short-cut lane
flags any unringed hazard still in it (−1 hull). Wrong mark −1 ink smudge,
sounding hint −1 ink. Then commit a priced route:

1. **SHORT CUT — 6 fuel**: an unringed hazard in the lane tears the hull (−1).
2. **LONG WAY ROUND — 11 fuel**: safe water, dear fuel.
3. **WAIT FOR TIDE — 0 fuel, −1 tide**: THE FOG closes the harbour at tide 0.

6 crossings · 72 moved hazards · 288 chart marks · 4 hazard kinds · 30 gates.
Fuel 40, hull 3 and tide 6 carry across the campaign. Make all 6 crossings
with hull ≥ 1 and ≥ 20 gates to reach the Last Light.

Play: open `game/index.html` in a desktop browser (offline, keyboard + mouse).
Click either chart to ring a moved hazard; arrows/WASD + Enter steer the brass
cursor; H sounding hint; 1/2/3 commit route; P pause; M sound; R restart.

Hand-in: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` (Node 22).
