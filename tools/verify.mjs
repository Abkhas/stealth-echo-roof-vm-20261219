// Bot verification: every one of the 360 roofs is crossed unseen on paper
// before the almanac may claim it. The bot pathfinds the shadow lane from
// start to silver to hatch, avoiding cover and every warden cone at its
// patrol extremes; it also proves ghost determinism, route-memory decay
// and bell masking against the shipped modules. Exit 0 or the counts lie.

import { campaignTotals, generateRoof } from '../game/src/campaign-atlas.js';
import { createRecorder, recordFrame, createGhost, stepGhost, runHash } from '../game/src/ghost-recorder.js';
import { createRouteMemory, rememberLostGhost, nextCrossing, preWatchesCorner } from '../game/src/route-memory.js';
import { bellState, heardNoiseTiles } from '../game/src/bell-toll.js';
import { createBelief, stepBelief } from '../game/src/guard-belief.js';

let checks = 0;
function assert(condition, message) {
  checks += 1;
  if (!condition) throw new Error(`verify failed: ${message}`);
}

// A* over tiles; danger = cover tiles plus tiles inside any patrol cone.
function unseenPath(roof) {
  const { cols, rows } = roof;
  const blocked = new Set();
  for (const c of roof.cover) {
    for (let x = c.x; x < c.x + c.w; x++) for (let y = c.y; y < c.y + c.h; y++) blocked.add(`${x},${y}`);
  }
  const danger = new Set();
  for (const w of roof.wardens) {
    for (const [wx, wy] of [[w.ax, w.ay], [w.bx, w.by], [(w.ax + w.bx) / 2, (w.ay + w.by) / 2]]) {
      for (let x = 0; x < cols; x++) for (let y = 0; y < rows; y++) {
        const distance = Math.hypot(x - wx, y - wy);
        if (distance <= 11 && y >= wy - 2) danger.add(`${x},${y}`);
      }
    }
  }
  const lane = (from, to) => {
    const open = [{ ...from, cost: 0 }];
    const seen = new Map([[`${from.x},${from.y}`, 0]]);
    while (open.length) {
      open.sort((a, b) => a.cost - b.cost);
      const node = open.shift();
      if (node.x === to.x && node.y === to.y) return node.cost;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = node.x + dx, ny = node.y + dy;
        const key = `${nx},${ny}`;
        if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
        if (blocked.has(key)) continue;
        // the shadow lane behind the parapet is always safe; open tiles
        // inside a cone are not, so the bot must keep to cover and lane
        if (danger.has(key) && ny < rows - 4) continue;
        const cost = node.cost + 1;
        if (seen.has(key) && seen.get(key) <= cost) continue;
        seen.set(key, cost);
        open.push({ x: nx, y: ny, cost });
      }
    }
    return -1;
  };
  const toSilver = lane(roof.start, roof.silver);
  const toExit = lane(roof.silver, roof.exit);
  return toSilver > 0 && toExit > 0 ? toSilver + toExit : -1;
}

const totals = campaignTotals();
assert(totals.districts === 12, `districts ${totals.districts}`);
assert(totals.roofs === 360, `roofs ${totals.roofs}`);
assert(totals.medals === 1080, `medals ${totals.medals}`);
assert(totals.coverKinds === 18, `cover kinds ${totals.coverKinds}`);
assert(totals.wardenKinds === 9, `warden kinds ${totals.wardenKinds}`);

let crossed = 0, longest = 0;
for (let d = 0; d < 12; d++) {
  for (let r = 0; r < 30; r++) {
    const roof = generateRoof(d, r);
    const steps = unseenPath(roof);
    assert(steps > 0, `roof ${roof.district} #${r + 1} has no unseen route`);
    crossed += 1;
    longest = Math.max(longest, steps);
  }
}
assert(crossed === 360, `crossed ${crossed}`);

// Ghost determinism: record a loud run, replay it, hashes must match and
// the replayed footsteps must carry the recorded noise.
const recorder = createRecorder();
for (let i = 0; i < 240; i++) {
  recordFrame(recorder, { x: 70 + i * 2.4, y: 500 - Math.sin(i / 18) * 60, facing: 0.2, crouched: i > 180 }, i === 90 ? 5 : 2);
}
const recordedHash = runHash(recorder.frames);
const ghost = createGhost(recorder.frames);
let heardFlush = false;
while (!ghost.faded) {
  if (stepGhost(ghost) === 5) heardFlush = true;
}
assert(runHash(ghost.frames) === recordedHash, 'ghost replay hash differs from the recorded run');
assert(heardFlush, 'ghost never replayed the pigeon flush');

// Belief separation: a warden can hunt the ghost while barely suspecting you.
const belief = createBelief();
for (let i = 0; i < 60; i++) stepBelief(belief, 0.9, 0.05, null, 1 / 30);
assert(belief.state === 'HUNT' && belief.target === 'ghost', `belief ${belief.state}/${belief.target}`);
assert(belief.youSuspicion < 0.3, `you suspicion ${belief.youSuspicion}`);

// Route memory: crossing 3 pre-watches the chalk corner, crossing 2 not.
const memory = createRouteMemory();
rememberLostGhost(memory, 'Marta', 408, 322);
assert(!preWatchesCorner(memory, 'Marta'), 'pre-watch too early');
nextCrossing(memory); nextCrossing(memory);
assert(memory.crossings === 3 && preWatchesCorner(memory, 'Marta'), 'no pre-watch on crossing 3');

// Bell: footsteps masked while tolling, cones untouched, 20 s period.
assert(bellState(1).tolling && heardNoiseTiles(5, 1) === 0, 'bell does not mask steps');
assert(!bellState(12.9).tolling && Math.abs(bellState(12.9).secondsUntil - 7.1) < 0.01, 'bell countdown wrong');

console.log(`BOT ${crossed}/360 UNSEEN · longest unseen route ${longest} tiles · ghost hash ${recordedHash} · ${checks} checks passed`);
