// The Echo Roof, playable: cross the roof, steal the silver candlesticks,
// out the hatch unseen. Press R and your last run walks again as a ghost
// the watch believes; slip behind the attention your own past created.

import { drawCover, drawCoverRoof, drawCone, drawRouteMemory, drawAlmanac, drawBell, drawFigure, COUNTS_LINE } from './roof-renderer.js';
import { createRecorder, recordFrame, createGhost, stepGhost, ghostSecondsLeft } from './ghost-recorder.js';
import { createBelief, stepBelief, beliefWords } from './guard-belief.js';
import { sightStrength } from './vision-cones.js';
import { createFlock, stepFlock, footstepNoiseTiles } from './pigeon-flocks.js';
import { bellState, heardNoiseTiles, bellWords } from './bell-toll.js';
import { createAlarm, nearMiss, stepAlarm } from './alarm-recovery.js';
import { createRouteMemory, rememberLostGhost, nextCrossing, preWatchesCorner } from './route-memory.js';
import { drawTopBar, drawRail, drawFooter, drawPill, AMBER } from './hud-panels.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const shot = new URLSearchParams(location.search).get('shot');

const COVER = [
  { x: 96, y: 150, w: 74, h: 92 }, { x: 560, y: 128, w: 104, h: 78 },
  { x: 452, y: 330, w: 92, h: 96 }, { x: 636, y: 300, w: 86, h: 70 },
  { x: 250, y: 452, w: 64, h: 70 },
];
const SILVER = { x: 218, y: 262 };
const EXIT = { x: 646, y: 470, w: 86, h: 52 };

function freshState() {
  return {
    you: { x: 70, y: 500, facing: 0, crouched: false },
    recorder: createRecorder(),
    ghost: createGhost([]),
    wardens: [
      { name: 'Marta', kind: 'lantern watch', x: 300, y: 230, facing: 2.4, ax: 220, ay: 220, bx: 430, by: 220, t: 0, belief: createBelief(), coat: '#7c3f28', hat: '#4a2c1c' },
      { name: 'Tomas', kind: 'cat-keeper', x: 520, y: 210, facing: 2.9, ax: 470, ay: 200, bx: 660, by: 240, t: 0.5, belief: createBelief(), coat: '#2f5d46', hat: '#1f4030' },
    ],
    flocks: [createFlock(330, 300, 6), createFlock(660, 286, 5)],
    alarm: createAlarm(),
    memory: createRouteMemory(),
    elapsed: 12.9, tick: 0, hasSilver: false, won: false, message: '',
  };
}

let state = freshState();
const keys = new Set();
addEventListener('keydown', (event) => {
  keys.add(event.key.toLowerCase());
  if (event.key.toLowerCase() === 'r') rewind();
  if (event.key.toLowerCase() === 'f') whistle();
});
addEventListener('keyup', (event) => keys.delete(event.key.toLowerCase()));

// Rewind: the run you just made becomes the ghost; you start again solid.
function rewind() {
  const frames = state.recorder.frames;
  if (frames.length < 30) { state.message = 'Walk a run first — then R makes her walk it again.'; return; }
  state.ghost = createGhost(frames);
  state.recorder = createRecorder();
  state.you = { x: 70, y: 500, facing: 0, crouched: false };
  state.hasSilver = false;
  nextCrossing(state.memory);
  state.message = `Crossing ${state.memory.crossings} — she walks. Slip behind her.`;
}

function whistle() {
  for (const warden of state.wardens) {
    warden.facing = Math.atan2(state.you.y - warden.y, state.you.x - warden.x);
    warden.belief.state = 'CURIOUS';
    warden.belief.lookAwaySeconds = 3;
    warden.belief.target = 'you';
  }
  state.message = 'You whistle. Every eye turns to you — brave, or foolish.';
}

function blocked(x, y) {
  return COVER.some((r) => x > r.x - 8 && x < r.x + r.w + 8 && y > r.y - 6 && y < r.y + r.h + 10);
}

function step(dt) {
  if (state.won) return;
  state.elapsed += dt;
  state.tick += 1;
  const you = state.you;
  you.crouched = keys.has('shift');
  const slipping = keys.has(' ');
  const speed = (you.crouched ? 62 : slipping ? 235 : 128) * dt;
  let dx = 0, dy = 0;
  if (keys.has('a') || keys.has('arrowleft')) dx -= 1;
  if (keys.has('d') || keys.has('arrowright')) dx += 1;
  if (keys.has('w') || keys.has('arrowup')) dy -= 1;
  if (keys.has('s') || keys.has('arrowdown')) dy += 1;
  if (dx || dy) {
    const length = Math.hypot(dx, dy);
    const nx = Math.max(26, Math.min(748, you.x + (dx / length) * speed));
    const ny = Math.max(126, Math.min(528, you.y + (dy / length) * speed));
    if (!blocked(nx, you.y)) you.x = nx;
    if (!blocked(you.x, ny)) you.y = ny;
    you.facing = Math.atan2(dy, dx);
  }
  const noise = heardNoiseTiles((dx || dy) ? footstepNoiseTiles(you, slipping) : 0, state.elapsed);
  if (state.tick % 2 === 0) recordFrame(state.recorder, you, noise);

  const ghostNoise = heardNoiseTiles(stepGhost(state.ghost), state.elapsed);
  let flockNoise = 0, flockSource = null;
  for (const flock of state.flocks) {
    if (stepFlock(flock, you, dt)) { flockNoise = 5; flockSource = 'you'; }
    if (!state.ghost.faded && stepFlock(flock, state.ghost, dt)) { flockNoise = 5; flockSource = 'ghost'; }
  }

  let huntingYou = false;
  for (const warden of state.wardens) {
    const sightGhost = state.ghost.faded ? 0 : sightStrength(warden, state.ghost, COVER);
    const sightYou = sightStrength(warden, you, COVER);
    const heardTiles = Math.max(noise, ghostNoise, flockNoise);
    const heard = heardTiles >= 3
      ? { tiles: heardTiles, source: flockSource || (ghostNoise >= noise ? 'ghost' : 'you') }
      : null;
    const before = warden.belief.state;
    stepBelief(warden.belief, sightGhost, sightYou, heard, dt);
    if (before === 'HUNT' && warden.belief.state === 'SEARCH' && warden.belief.target === 'ghost') {
      rememberLostGhost(state.memory, warden.name, state.ghost.x, state.ghost.y);
    }
    if (warden.belief.state === 'HUNT' && warden.belief.target === 'you') huntingYou = true;
    if (warden.belief.state === 'WARY' && state.alarm.level === 'UNSEEN') {
      nearMiss(state.alarm, warden.belief.target === 'ghost');
    }
    // eyes follow belief; patrol walks the beat; pre-watch faces the chalk
    const target = warden.belief.target === 'ghost' && !state.ghost.faded
      ? state.ghost : warden.belief.target === 'you' ? you : null;
    if (target && warden.belief.state !== 'PATROL') {
      warden.facing = Math.atan2(target.y - warden.y, target.x - warden.x);
    } else if (preWatchesCorner(state.memory, warden.name) && state.tick < 600) {
      const corner = state.memory.lostGhostTiles[warden.name];
      warden.facing = Math.atan2(corner.y - warden.y, corner.x - warden.x);
    } else {
      warden.t += dt * 0.045;
      const phase = (Math.sin(warden.t * Math.PI * 2) + 1) / 2;
      const nx = warden.ax + (warden.bx - warden.ax) * phase;
      const ny = warden.ay + (warden.by - warden.ay) * phase;
      warden.facing = Math.atan2(ny - warden.y, nx - warden.x) || warden.facing;
      warden.x = nx; warden.y = ny;
    }
  }
  stepAlarm(state.alarm, huntingYou, dt);
  if (huntingYou) state.message = 'Caught in the open — the silver is lost. R: she walks again.';

  if (!state.hasSilver && Math.hypot(you.x - SILVER.x, you.y - SILVER.y) < 34) {
    state.hasSilver = true;
    state.message = 'Silver candlesticks in the sack. Out the hatch unseen.';
  }
  if (state.hasSilver && you.x > EXIT.x && you.x < EXIT.x + EXIT.w && you.y > EXIT.y - 6) {
    state.won = true;
    state.message = state.alarm.level === 'UNSEEN'
      ? 'UNSEEN — grade S. She did the walking; you did the leaving.'
      : 'Out, but the watch is WARY. The next roof remembers.';
  }
}

function drawPlayable() {
  drawCoverRoof(ctx);
  for (const warden of state.wardens) drawCone(ctx, warden);
  const bell = bellState(state.elapsed);
  drawTopBar(ctx, bellWords(state.elapsed), state.alarm.level === 'WARY');
  if (!state.ghost.faded) {
    drawFigure(ctx, state.ghost.x, state.ghost.y, 54, {
      coat: '#5fb8d4', hat: '#3d7f9c', legs: '#4a94b0', skin: '#cfeef8',
      facing: Math.cos(state.ghost.facing), crouched: state.ghost.crouched,
      alpha: 0.82, sack: true,
    });
    drawPill(ctx, state.ghost.x, state.ghost.y - 96, `your ghost · fades in ${Math.ceil(ghostSecondsLeft(state.ghost))} s`, '#7fd4e8');
  }
  for (const warden of state.wardens) {
    drawFigure(ctx, warden.x, warden.y, 60, {
      coat: warden.coat, hat: warden.hat, facing: Math.cos(warden.facing),
      lantern: true, stride: 0.2,
    });
    drawPill(ctx, warden.x, warden.y - 104, beliefWords(warden.name, warden.belief), AMBER);
  }
  drawFigure(ctx, state.you.x, state.you.y, 52, {
    coat: '#5d3a5e', hat: '#3c2740', facing: Math.cos(state.you.facing),
    crouched: state.you.crouched, ring: AMBER, sack: state.hasSilver,
  });
  drawPill(ctx, state.you.x, state.you.y - 92,
    state.hasSilver ? 'YOU — silver in the sack, hatch is east' : 'YOU — solid, and entirely your own fault', AMBER);
  drawRail(ctx, {
    bellInSeconds: bell.tolling ? 0 : bell.secondsUntil,
    ghostSecondsLeft: ghostSecondsLeft(state.ghost),
    routeLearned: state.memory.crossings >= 3,
    watchRows: state.wardens.map((w) => ({
      name: `${w.name} · ${w.kind}`, state: beliefWords(w.name, w.belief),
    })),
  });
  drawFooter(ctx, COUNTS_LINE);
  if (state.message) {
    ctx.font = '700 17px Georgia, serif';
    const w = ctx.measureText(state.message).width + 30;
    ctx.fillStyle = 'rgba(18,28,40,0.92)';
    ctx.beginPath(); ctx.roundRect(14, 492, w, 34, 8); ctx.fill();
    ctx.fillStyle = '#f4efe4';
    ctx.fillText(state.message, 29, 510);
  }
}

if (shot === 'cover') drawCover(ctx);
else if (shot === 'route') drawRouteMemory(ctx);
else if (shot === 'almanac') drawAlmanac(ctx);
else if (shot === 'bell') drawBell(ctx);
else {
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    step(dt);
    drawPlayable();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
