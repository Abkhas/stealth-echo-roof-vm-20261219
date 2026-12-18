// Route memory: wardens learn. The tile where a warden last lost your
// ghost is chalked in memory; on the third crossing she watches that
// corner first, so the same decoy decays and routes must vary.

export function createRouteMemory() {
  return { lostGhostTiles: {}, crossings: 1 };
}

export function rememberLostGhost(memory, wardenName, x, y) {
  memory.lostGhostTiles[wardenName] = { x, y, crossing: memory.crossings };
}

export function rememberedCorner(memory, wardenName) {
  return memory.lostGhostTiles[wardenName] || null;
}

// From crossing 3 the remembered corner is pre-watched: the warden starts
// the roof already facing it, and the chalk X is drawn on the tiles.
export function preWatchesCorner(memory, wardenName) {
  return memory.crossings >= 3 && !!rememberedCorner(memory, wardenName);
}

export function memoryWords(memory, wardenName) {
  const corner = rememberedCorner(memory, wardenName);
  if (!corner) return '';
  if (preWatchesCorner(memory, wardenName)) {
    return `${wardenName} remembers this corner — she watches it first`;
  }
  return `lost her here · crossing ${corner.crossing}`;
}

export function nextCrossing(memory) {
  memory.crossings += 1;
  return memory.crossings;
}
