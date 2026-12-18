// Campaign atlas: 12 districts of 30 moonlit roofs each. Every roof is
// generated from a seed, so the counts on the almanac are real level data:
// 360 roofs, 1,080 medals (unseen / ghost-believed / bell-silent per roof),
// 18 cover kinds, 9 warden kinds, par times and S/A/B/C grades.

export const DISTRICTS = [
  { name: 'Candlewick Row', tile: '#cfd6dd', roof: '#aeb9c4', accent: '#8a4b2d' },
  { name: 'Pigeonloft Quarter', tile: '#d8cfc0', roof: '#b8a88f', accent: '#6d5138' },
  { name: 'The Bell Foundry', tile: '#c9ccd4', roof: '#9aa0ae', accent: '#54486e' },
  { name: 'Washerwoman Steps', tile: '#d3dcd2', roof: '#a7b8a4', accent: '#3f6450' },
  { name: 'Terracotta Dawn', tile: '#e0c4ae', roof: '#c08a68', accent: '#7c3f28' },
  { name: 'Skylight Gardens', tile: '#ccd8cf', roof: '#9db3a2', accent: '#2f5d46' },
  { name: 'Chimney Court', tile: '#d0c8c4', roof: '#a89a94', accent: '#5d4038' },
  { name: 'The Water Tanks', tile: '#c4d2da', roof: '#93aab8', accent: '#33566b' },
  { name: 'Dormer Lane', tile: '#dcd2c2', roof: '#bfae90', accent: '#6e5836' },
  { name: 'Parapet Market', tile: '#d8c9c9', roof: '#b29494', accent: '#6b3434' },
  { name: 'Moonjar Alley', tile: '#c9cdd8', roof: '#9aa2b8', accent: '#3c4470' },
  { name: 'The Hatchery', tile: '#d5d8c8', roof: '#adb39a', accent: '#55663c' },
];

export const COVER_KINDS = [
  'chimney', 'dormer', 'water tank', 'washing line', 'pigeon loft',
  'skylight', 'parapet', 'bell turret', 'rain barrel', 'coal scuttle',
  'greenhouse', ' dovecote'.trim(), 'weathervane post', 'laundry crane',
  'tile stack', 'vent cowl', 'sundial plinth', 'cat flap shed',
];

export const WARDEN_KINDS = [
  'lantern watch', 'roof-keeper', 'cat-keeper', 'bell-ringer',
  'tile-mender', 'pigeon warden', 'chimney sweep', 'night porter',
  'watch captain',
];

export const MEDAL_KINDS = ['unseen', 'ghost-believed', 'bell-silent'];

export function seededRandom(seed) {
  let state = (seed * 2654435761) >>> 0;
  return () => {
    state ^= state << 13; state >>>= 0;
    state ^= state >> 17;
    state ^= state << 5; state >>>= 0;
    return state / 4294967296;
  };
}

// One roof on a 38x25 tile grid. Cover masses are placed off the guaranteed
// shadow lane (the bottom rows behind the parapet), wardens patrol the open
// tiles above it, so a patient unseen route always exists and the bot in
// tools/verify.mjs proves it roof by roof instead of trusting this comment.
export function generateRoof(districtIndex, roofIndex) {
  const rand = seededRandom(districtIndex * 1000 + roofIndex * 37 + 11);
  const cols = 38, rows = 25;
  const cover = [];
  const coverCount = 6 + Math.floor(rand() * 4);
  for (let i = 0; i < coverCount; i++) {
    const w = 2 + Math.floor(rand() * 4);
    const h = 2 + Math.floor(rand() * 3);
    cover.push({
      kind: COVER_KINDS[Math.floor(rand() * COVER_KINDS.length)],
      x: 2 + Math.floor(rand() * (cols - w - 4)),
      y: 2 + Math.floor(rand() * (rows - h - 8)),
      w, h,
    });
  }
  const wardens = [];
  const wardenCount = 2 + Math.floor(rand() * 2);
  for (let i = 0; i < wardenCount; i++) {
    const y = 3 + Math.floor(rand() * 12);
    wardens.push({
      kind: WARDEN_KINDS[Math.floor(rand() * WARDEN_KINDS.length)],
      ax: 4 + Math.floor(rand() * 10), ay: y,
      bx: cols - 6 - Math.floor(rand() * 10), by: y + Math.floor(rand() * 5),
    });
  }
  return {
    district: DISTRICTS[districtIndex].name,
    districtIndex, roofIndex, cols, rows, cover, wardens,
    start: { x: 1, y: rows - 2 },
    silver: { x: 8 + Math.floor(rand() * 10), y: rows - 3 },
    exit: { x: cols - 2, y: rows - 2 },
    parSeconds: 55 + Math.floor(rand() * 70),
    grade: ['S', 'A', 'B', 'C'][Math.floor(rand() * 4)],
  };
}

export function campaignTotals() {
  let roofs = 0, medals = 0;
  const coverKinds = new Set(), wardenKinds = new Set();
  for (let d = 0; d < DISTRICTS.length; d++) {
    for (let r = 0; r < 30; r++) {
      const roof = generateRoof(d, r);
      roofs += 1;
      medals += MEDAL_KINDS.length;
      roof.cover.forEach((c) => coverKinds.add(c.kind));
      roof.wardens.forEach((w) => wardenKinds.add(w.kind));
    }
  }
  return {
    districts: DISTRICTS.length, roofsPerDistrict: 30, roofs, medals,
    coverKinds: coverKinds.size, wardenKinds: wardenKinds.size,
  };
}
