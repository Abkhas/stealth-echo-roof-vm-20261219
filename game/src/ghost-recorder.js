// Ghost recorder: your last run still walks. Every crossing is recorded at
// a fixed timestep (position, facing, crouch, noise); on rewind the record
// replays as a pale ghost thief the watch believes, footsteps and all.

export const GHOST_TICK_SECONDS = 1 / 30;

export function createRecorder() {
  return { frames: [], tick: 0 };
}

export function recordFrame(recorder, thief, noiseTiles) {
  recorder.frames.push({
    tick: recorder.tick,
    x: Math.round(thief.x * 10) / 10,
    y: Math.round(thief.y * 10) / 10,
    facing: Math.round(thief.facing * 100) / 100,
    crouched: !!thief.crouched,
    noiseTiles: noiseTiles || 0,
  });
  recorder.tick += 1;
}

// A short hash of the whole run; replay must reproduce it exactly or the
// ghost the watch chases is not the run you actually made.
export function runHash(frames) {
  let hash = 2166136261;
  for (const f of frames) {
    const text = `${f.tick}:${f.x},${f.y},${f.facing},${f.crouched ? 1 : 0},${f.noiseTiles};`;
    for (let i = 0; i < text.length; i++) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 16777619) >>> 0;
    }
  }
  return hash.toString(16).padStart(8, '0');
}

export function createGhost(frames) {
  return {
    frames, tick: 0, x: frames.length ? frames[0].x : 0,
    y: frames.length ? frames[0].y : 0, facing: 0, crouched: false,
    noiseTiles: 0, faded: frames.length === 0, trail: [],
  };
}

// Advance the ghost one tick. Returns the noise it makes this tick, in
// tiles, so pigeons flush and wardens turn exactly as they did for you.
export function stepGhost(ghost) {
  if (ghost.tick >= ghost.frames.length) {
    ghost.faded = true;
    ghost.noiseTiles = 0;
    return 0;
  }
  const frame = ghost.frames[ghost.tick];
  ghost.x = frame.x; ghost.y = frame.y;
  ghost.facing = frame.facing; ghost.crouched = frame.crouched;
  ghost.noiseTiles = frame.noiseTiles;
  if (ghost.tick % 6 === 0) ghost.trail.push({ x: frame.x, y: frame.y });
  if (ghost.trail.length > 40) ghost.trail.shift();
  ghost.tick += 1;
  return ghost.noiseTiles;
}

export function ghostSecondsLeft(ghost) {
  return Math.max(0, (ghost.frames.length - ghost.tick) * GHOST_TICK_SECONDS);
}
