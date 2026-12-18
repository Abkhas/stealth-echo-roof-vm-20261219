// Guard belief: each warden believes in the ghost and in you separately.
// States are words with plain timers ("looks away in 0.9 s", "forgets the
// ghost in 10.1 s"), never one merged percentage. A warden can be chasing
// your ghost while genuinely suspicious of the solid you behind the tank.

export const BELIEF_STATES = ['PATROL', 'CURIOUS', 'WARY', 'HUNT', 'SEARCH', 'FORGET'];

export function createBelief() {
  return {
    state: 'PATROL',
    ghostSuspicion: 0, // 0..1, shown as a thin arc, spoken as words
    youSuspicion: 0,
    target: null, // 'ghost' | 'you' | null: who the eyes follow
    lastSeenGhost: null, lastSeenYou: null,
    stateSeconds: 0, forgetSeconds: 0, lookAwaySeconds: 0,
  };
}

// One tick of belief. sightGhost/sightYou are 0..1 cone strengths, heard is
// the loudest noise this tick in tiles with its source position.
export function stepBelief(belief, sightGhost, sightYou, heard, dt) {
  belief.stateSeconds += dt;
  const decay = belief.state === 'WARY' ? 0.16 : 0.10;
  belief.ghostSuspicion = clamp01(belief.ghostSuspicion + sightGhost * dt * 1.4 - (sightGhost ? 0 : decay * dt));
  belief.youSuspicion = clamp01(belief.youSuspicion + sightYou * dt * 1.4 - (sightYou ? 0 : decay * dt));
  if (heard && heard.tiles >= 3 && belief.state === 'PATROL') {
    belief.state = 'CURIOUS';
    belief.stateSeconds = 0;
    belief.lookAwaySeconds = 0.9;
    belief.target = heard.source;
  }
  if (belief.lookAwaySeconds > 0) belief.lookAwaySeconds = Math.max(0, belief.lookAwaySeconds - dt);

  if (belief.youSuspicion >= 1) {
    belief.state = 'HUNT'; belief.target = 'you';
  } else if (belief.ghostSuspicion >= 0.55) {
    belief.state = 'HUNT'; belief.target = 'ghost';
    belief.forgetSeconds = 10.1;
  } else if (belief.ghostSuspicion >= 0.25 || belief.youSuspicion >= 0.25) {
    if (belief.state !== 'SEARCH') belief.state = 'WARY';
    belief.target = belief.ghostSuspicion >= belief.youSuspicion ? 'ghost' : 'you';
  } else if (belief.state === 'HUNT' || belief.state === 'WARY') {
    belief.state = 'SEARCH'; belief.stateSeconds = 0;
  } else if (belief.state === 'SEARCH' && belief.stateSeconds > 6) {
    belief.state = 'FORGET'; belief.stateSeconds = 0; belief.target = null;
  } else if (belief.state === 'FORGET' && belief.stateSeconds > 2) {
    belief.state = 'PATROL'; belief.stateSeconds = 0;
  } else if (belief.state === 'CURIOUS' && belief.lookAwaySeconds <= 0) {
    belief.state = 'PATROL'; belief.stateSeconds = 0; belief.target = null;
  }
  if (belief.forgetSeconds > 0 && sightGhost === 0) {
    belief.forgetSeconds = Math.max(0, belief.forgetSeconds - dt);
  }
  return belief;
}

function clamp01(value) { return Math.max(0, Math.min(1, value)); }

// The words over a warden's head, INKPAW-plain: state plus seconds.
export function beliefWords(name, belief) {
  if (belief.state === 'HUNT' && belief.target === 'ghost') {
    return `chasing your ghost · forgets in ${belief.forgetSeconds.toFixed(1)} s`;
  }
  if (belief.state === 'HUNT') return 'sees YOU — break the line of sight';
  if (belief.state === 'CURIOUS') return `heard the pigeons · looks away in ${belief.lookAwaySeconds.toFixed(1)} s`;
  if (belief.state === 'WARY') return `wary · cools in ${Math.ceil(6 - belief.stateSeconds)} s`;
  if (belief.state === 'SEARCH') return 'lost her — searching the chimney corner';
  if (belief.state === 'FORGET') return 'forgets the ghost · back to patrol';
  return `${name} · patrol · eyes on the tiles`;
}
