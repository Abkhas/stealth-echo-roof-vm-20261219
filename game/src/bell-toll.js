// Bell toll: the clocktower bell tolls every 20 s for 3 s. During the toll
// footsteps are masked ("bell tolling — steps hidden 2.4 s") but cones are
// unaffected: a patience window that changes sound, not sight.

export const BELL_PERIOD_SECONDS = 20;
export const BELL_TOLL_SECONDS = 3;

export function bellState(elapsedSeconds) {
  const phase = elapsedSeconds % BELL_PERIOD_SECONDS;
  if (phase < BELL_TOLL_SECONDS) {
    return { tolling: true, secondsLeft: BELL_TOLL_SECONDS - phase, secondsUntil: 0 };
  }
  return { tolling: false, secondsLeft: 0, secondsUntil: BELL_PERIOD_SECONDS - phase };
}

// Noise a warden actually hears: the bell swallows footsteps whole.
export function heardNoiseTiles(noiseTiles, elapsedSeconds) {
  return bellState(elapsedSeconds).tolling ? 0 : noiseTiles;
}

export function bellWords(elapsedSeconds) {
  const bell = bellState(elapsedSeconds);
  if (bell.tolling) return `bell tolling — steps hidden ${bell.secondsLeft.toFixed(1)} s`;
  return `bell in ${bell.secondsUntil.toFixed(1)} s`;
}
