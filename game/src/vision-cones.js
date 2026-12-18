// Vision cones: a warden sees inside a warm amber cone, half-angle about
// 0.48 rad and range about 218 px at cover scale, unless a chimney, dormer
// or water tank stands between the lantern and the thief.

export const CONE_HALF_ANGLE = 0.48;
export const CONE_RANGE_PX = 218;

export function angleBetween(ax, ay, bx, by) {
  return Math.atan2(by - ay, bx - ax);
}

export function angleGap(a, b) {
  let gap = Math.abs(a - b) % (Math.PI * 2);
  if (gap > Math.PI) gap = Math.PI * 2 - gap;
  return gap;
}

// Segment against rectangle, for line of sight past cover masses.
export function segmentHitsRect(x1, y1, x2, y2, rect) {
  const steps = 24;
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const x = x1 + (x2 - x1) * t;
    const y = y1 + (y2 - y1) * t;
    if (x > rect.x && x < rect.x + rect.w && y > rect.y && y < rect.y + rect.h) return true;
  }
  return false;
}

export function lineOfSightClear(x1, y1, x2, y2, cover) {
  return !cover.some((rect) => segmentHitsRect(x1, y1, x2, y2, rect));
}

// How clearly a warden sees a thief: 0 unseen, 1 fully lit in the cone.
// Crouching behind the parapet line halves it; distance softens the edge.
export function sightStrength(warden, thief, cover) {
  const dx = thief.x - warden.x, dy = thief.y - warden.y;
  const distance = Math.hypot(dx, dy);
  if (distance > CONE_RANGE_PX) return 0;
  if (angleGap(warden.facing, Math.atan2(dy, dx)) > CONE_HALF_ANGLE) return 0;
  if (!lineOfSightClear(warden.x, warden.y, thief.x, thief.y, cover)) return 0;
  let strength = 1 - distance / (CONE_RANGE_PX * 1.6);
  if (thief.crouched) strength *= 0.55;
  return Math.max(0, Math.min(1, strength));
}

export function conePolygon(warden) {
  const points = [{ x: warden.x, y: warden.y }];
  for (let i = 0; i <= 10; i++) {
    const angle = warden.facing - CONE_HALF_ANGLE + (2 * CONE_HALF_ANGLE * i) / 10;
    points.push({
      x: warden.x + Math.cos(angle) * CONE_RANGE_PX,
      y: warden.y + Math.sin(angle) * CONE_RANGE_PX,
    });
  }
  return points;
}
