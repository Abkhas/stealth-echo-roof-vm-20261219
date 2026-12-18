// Alarm and recovery: a near miss flips the watch to WARY with a plain
// cool-down, never straight to caught. Break line of sight behind the
// chimneys and washing to recover; only sustained clear sight of the
// solid you raises HUNT and costs the roof's silver.

export function createAlarm() {
  return { level: 'UNSEEN', coolSeconds: 0, nearMissLine: '', silverKept: true };
}

export function nearMiss(alarm, ghostTookBlame) {
  alarm.level = 'WARY';
  alarm.coolSeconds = 6;
  alarm.nearMissLine = ghostTookBlame
    ? 'NEAR MISS — the ghost took the blame, watch is WARY, cools in 6 s'
    : 'NEAR MISS — a lantern swung past you, watch is WARY, cools in 6 s';
  return alarm;
}

export function stepAlarm(alarm, anyWardenHuntingYou, dt) {
  if (anyWardenHuntingYou) {
    alarm.level = 'HUNT';
    alarm.silverKept = false;
    return alarm;
  }
  if (alarm.level === 'WARY') {
    alarm.coolSeconds = Math.max(0, alarm.coolSeconds - dt);
    if (alarm.coolSeconds <= 0) {
      alarm.level = 'UNSEEN';
      alarm.nearMissLine = '';
    }
  }
  return alarm;
}

export function alarmWords(alarm) {
  if (alarm.level === 'HUNT') return 'HUNT — caught in the open, silver lost';
  if (alarm.level === 'WARY') return `WARY · cools in ${Math.ceil(alarm.coolSeconds)} s`;
  return 'UNSEEN';
}
