// Pigeon flocks: roosting birds on the chimneys. Walking (not crouching)
// within two tiles flushes them in a burst of wings, a noise ring five
// tiles wide. Your ghost flushes them too, so a loud first run can be
// weaponised as the decoy on the second.

export const PIGEON_FLUSH_TILES = 2;
export const PIGEON_NOISE_TILES = 5;
export const TILE_PX = 20;

export function createFlock(x, y, birds) {
  return { x, y, birds: birds || 7, flushed: false, flushSeconds: 0 };
}

// Returns the noise in tiles if this thief (solid or ghost) flushes the
// flock this tick, else 0. Crouching past the roost keeps them settled.
export function stepFlock(flock, thief, dt) {
  if (flock.flushed) {
    flock.flushSeconds += dt;
    if (flock.flushSeconds > 8) { flock.flushed = false; flock.flushSeconds = 0; }
    return 0;
  }
  const distance = Math.hypot(thief.x - flock.x, thief.y - flock.y);
  if (!thief.crouched && distance < PIGEON_FLUSH_TILES * TILE_PX) {
    flock.flushed = true;
    flock.flushSeconds = 0;
    return PIGEON_NOISE_TILES;
  }
  return 0;
}

export function footstepNoiseTiles(thief, slipping) {
  if (thief.crouched) return 0;
  if (slipping) return 4;
  return 2;
}
