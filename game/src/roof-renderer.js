// Roof renderer: a living moonlit place first, a system second. Pale tiled
// floor, dark cover masses with cool-blue shadow sides, amber cones, big
// drawn figures with hats, coats and lanterns — never discs. The ghost is
// pale cyan with a dotted footprint trail; you carry a warm ring.

import { conePolygon } from './vision-cones.js';
import { drawPill, drawTopBar, drawRail, drawFooter, roundedRect, INK, PAPER, AMBER } from './hud-panels.js';
import { DISTRICTS } from './campaign-atlas.js';

export const COUNTS_LINE = '360 ROOFS · 12 DISTRICTS · 1,080 MEDALS · BOT 360/360 UNSEEN';

function roofFloor(ctx, tile, roof, sky) {
  ctx.fillStyle = sky;
  ctx.fillRect(0, 42, 772, 522);
  ctx.fillStyle = roof;
  ctx.fillRect(8, 96, 756, 460);
  ctx.fillStyle = tile;
  for (let row = 0; row < 12; row++) {
    for (let col = 0; col < 20; col++) {
      if ((row + col) % 2 === 0) ctx.fillRect(8 + col * 38, 96 + row * 38, 38, 38);
    }
  }
  ctx.strokeStyle = 'rgba(60,74,90,0.35)';
  ctx.lineWidth = 1;
  for (let x = 8; x <= 764; x += 38) { ctx.beginPath(); ctx.moveTo(x, 96); ctx.lineTo(x, 556); ctx.stroke(); }
  for (let y = 96; y <= 556; y += 38) { ctx.beginPath(); ctx.moveTo(8, y); ctx.lineTo(764, y); ctx.stroke(); }
  // parapet along the bottom edge, the shadow lane you slip through
  ctx.fillStyle = '#46586c';
  ctx.fillRect(8, 536, 756, 20);
  ctx.fillStyle = '#5d728a';
  for (let x = 16; x < 760; x += 42) ctx.fillRect(x, 530, 26, 10);
}

function shadowSide(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(70,110,160,0.55)';
  ctx.beginPath();
  ctx.moveTo(x + w, y + 8); ctx.lineTo(x + w + 26, y + 30);
  ctx.lineTo(x + w + 26, y + h + 18); ctx.lineTo(x + w, y + h);
  ctx.closePath(); ctx.fill();
}

function chimney(ctx, x, y, w, h) {
  shadowSide(ctx, x, y, w, h);
  ctx.fillStyle = '#7a4a3a';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#8f5a46';
  for (let yy = y + 8; yy < y + h; yy += 14) ctx.fillRect(x, yy, w, 3);
  ctx.fillStyle = '#4a342c';
  ctx.fillRect(x - 4, y - 8, w + 8, 10);
  ctx.fillStyle = '#a06850';
  const pots = Math.max(2, Math.floor(w / 26));
  for (let i = 0; i < pots; i++) {
    const px = x + 8 + i * ((w - 16) / Math.max(1, pots - 1)) - 7;
    ctx.fillRect(px, y - 30, 14, 24);
    ctx.fillStyle = '#2e201b';
    ctx.fillRect(px + 2, y - 30, 10, 5);
    ctx.fillStyle = '#a06850';
  }
}

function waterTank(ctx, x, y) {
  shadowSide(ctx, x, y + 20, 92, 96);
  ctx.strokeStyle = '#33424f'; ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x + 10, y + 116); ctx.lineTo(x + 30, y + 52);
  ctx.moveTo(x + 82, y + 116); ctx.lineTo(x + 62, y + 52);
  ctx.stroke();
  ctx.fillStyle = '#51606e';
  ctx.fillRect(x, y + 8, 92, 58);
  ctx.fillStyle = '#64778a';
  ctx.fillRect(x, y + 8, 92, 12);
  ctx.beginPath();
  ctx.moveTo(x - 6, y + 10); ctx.lineTo(x + 46, y - 26); ctx.lineTo(x + 98, y + 10);
  ctx.closePath();
  ctx.fillStyle = '#3d4a5c'; ctx.fill();
  ctx.strokeStyle = 'rgba(20,30,42,0.6)'; ctx.lineWidth = 2;
  for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x + i * 23, y + 10); ctx.lineTo(x + i * 23, y + 66); ctx.stroke(); }
}

function dormer(ctx, x, y) {
  shadowSide(ctx, x, y, 104, 78);
  ctx.fillStyle = '#5d4a38';
  ctx.fillRect(x, y + 18, 104, 60);
  ctx.beginPath();
  ctx.moveTo(x - 8, y + 22); ctx.lineTo(x + 52, y - 24); ctx.lineTo(x + 112, y + 22);
  ctx.closePath();
  ctx.fillStyle = '#37424f'; ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(x + 36, y + 34, 32, 34);
  ctx.strokeStyle = '#4a342c'; ctx.lineWidth = 3;
  ctx.strokeRect(x + 36, y + 34, 32, 34);
  ctx.beginPath(); ctx.moveTo(x + 52, y + 34); ctx.lineTo(x + 52, y + 68); ctx.stroke();
}

function washingLine(ctx, x1, y1, x2, y2) {
  ctx.strokeStyle = '#33424f'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x1, y1 - 58); ctx.lineTo(x1, y1 + 26); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x2, y2 - 58); ctx.lineTo(x2, y2 + 26); ctx.stroke();
  ctx.strokeStyle = 'rgba(40,52,66,0.8)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x1, y1 - 54);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) - 34, x2, y2 - 54); ctx.stroke();
  const sheets = ['#f2ead8', '#dfe8f0', '#f0dcd2', '#e6efdc'];
  for (let i = 0; i < 4; i++) {
    const t = 0.14 + i * 0.22;
    const sx = x1 + (x2 - x1) * t;
    const sy = y1 + (y2 - y1) * t - 50 + Math.sin(t * Math.PI) * 10;
    ctx.fillStyle = sheets[i];
    ctx.beginPath();
    ctx.moveTo(sx - 24, sy); ctx.lineTo(sx + 24, sy + 3);
    ctx.lineTo(sx + 20, sy + 52); ctx.lineTo(sx - 18, sy + 48);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(90,100,112,0.5)'; ctx.lineWidth = 1; ctx.stroke();
  }
}

function pigeonLoft(ctx, x, y) {
  shadowSide(ctx, x, y, 86, 70);
  ctx.fillStyle = '#6d5138';
  ctx.fillRect(x, y, 86, 70);
  ctx.beginPath();
  ctx.moveTo(x - 6, y + 2); ctx.lineTo(x + 43, y - 28); ctx.lineTo(x + 92, y + 2);
  ctx.closePath(); ctx.fillStyle = '#46392c'; ctx.fill();
  ctx.fillStyle = '#2e2620';
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
    ctx.beginPath(); ctx.arc(x + 18 + c * 25, y + 22 + r * 26, 8, 0, Math.PI * 2); ctx.fill();
  }
  drawPigeons(ctx, x + 16, y - 34, 5);
}

export function drawPigeons(ctx, x, y, count, flushed) {
  for (let i = 0; i < count; i++) {
    const px = x + i * 17, py = y + (i % 2) * 5 - (flushed ? i * 9 : 0);
    ctx.fillStyle = flushed ? '#8fa3b5' : '#7d8fa3';
    ctx.beginPath(); ctx.ellipse(px, py, 9, 6, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(px + 8, py - 5, 4, 0, Math.PI * 2); ctx.fill();
    if (flushed) {
      ctx.strokeStyle = '#aebfd0'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(px - 2, py - 4); ctx.lineTo(px - 16, py - 18); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(px + 2, py - 4); ctx.lineTo(px + 14, py - 20); ctx.stroke();
    }
  }
}

function cone(ctx, warden) {
  const points = conePolygon(warden);
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  points.slice(1).forEach((p) => ctx.lineTo(p.x, p.y));
  ctx.closePath();
  ctx.fillStyle = 'rgba(245,176,65,0.42)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(214,132,28,0.85)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

// A drawn figure, never a disc: coat, hat, legs mid-stride, lantern or sack.
export function drawFigure(ctx, x, y, height, options) {
  const o = options || {};
  const facing = o.facing >= 0 ? 1 : -1;
  const crouch = o.crouched ? 0.72 : 1;
  const h = height * crouch;
  const coat = o.coat || '#31435c';
  const alpha = o.alpha === undefined ? 1 : o.alpha;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = 'rgba(30,42,56,0.35)';
  ctx.beginPath(); ctx.ellipse(x, y + 4, height * 0.34, 7, 0, 0, Math.PI * 2); ctx.fill();
  if (o.ring) {
    ctx.strokeStyle = o.ring; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(x, y + 4, height * 0.46, 10, 0, 0, Math.PI * 2); ctx.stroke();
  }
  const hipY = y - h * 0.42;
  ctx.strokeStyle = o.legs || '#232f3e';
  ctx.lineWidth = Math.max(5, height * 0.11);
  ctx.lineCap = 'round';
  const stride = o.stride === undefined ? 0.3 : o.stride;
  ctx.beginPath(); ctx.moveTo(x, hipY); ctx.lineTo(x + facing * height * stride, y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, hipY); ctx.lineTo(x - facing * height * stride * 0.8, y - 2); ctx.stroke();
  // coat: a trapezoid with a belt, wider at the hem
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(x - height * 0.17, y - h * 0.86);
  ctx.lineTo(x + height * 0.17, y - h * 0.86);
  ctx.lineTo(x + height * 0.26, y - h * 0.34);
  ctx.lineTo(x - height * 0.26, y - h * 0.34);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(x - height * 0.2, y - h * 0.52, height * 0.4, 5);
  // arm reaching forward, lantern or empty hand
  ctx.strokeStyle = coat;
  ctx.lineWidth = Math.max(5, height * 0.1);
  ctx.beginPath();
  ctx.moveTo(x + facing * height * 0.1, y - h * 0.78);
  ctx.lineTo(x + facing * height * 0.34, y - h * 0.52);
  ctx.stroke();
  if (o.lantern) {
    const lx = x + facing * height * 0.38, ly = y - h * 0.46;
    const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 34);
    glow.addColorStop(0, 'rgba(255,214,120,0.85)');
    glow.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(lx, ly, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3a2c1c';
    ctx.fillRect(lx - 6, ly - 9, 12, 16);
    ctx.fillStyle = '#ffd98a';
    ctx.fillRect(lx - 4, ly - 6, 8, 10);
  }
  if (o.sack) {
    ctx.fillStyle = '#8a6d46';
    ctx.beginPath(); ctx.ellipse(x - facing * height * 0.24, y - h * 0.62, height * 0.16, height * 0.2, 0.3, 0, Math.PI * 2); ctx.fill();
  }
  // head and hat
  ctx.fillStyle = o.skin || '#e8b98f';
  ctx.beginPath(); ctx.arc(x + facing * 2, y - h * 0.94, height * 0.13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = o.hat || '#243447';
  ctx.beginPath(); ctx.ellipse(x + facing * 2, y - h * 1.0, height * 0.2, height * 0.055, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(x + facing * 2 - height * 0.12, y - h * 1.14, height * 0.24, height * 0.15);
  ctx.restore();
}

function drawCat(ctx, x, y) {
  ctx.fillStyle = '#2c2c34';
  ctx.beginPath(); ctx.ellipse(x, y - 8, 15, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 14, y - 15, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 9, y - 20); ctx.lineTo(x + 11, y - 28); ctx.lineTo(x + 15, y - 21);
  ctx.moveTo(x + 15, y - 21); ctx.lineTo(x + 19, y - 28); ctx.lineTo(x + 20, y - 19);
  ctx.fill();
  ctx.strokeStyle = '#2c2c34'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 14, y - 10); ctx.quadraticCurveTo(x - 26, y - 24, x - 20, y - 34); ctx.stroke();
}

function ghostTrail(ctx, points) {
  points.forEach((p, i) => {
    ctx.fillStyle = `rgba(90,190,220,${0.25 + (i / points.length) * 0.55})`;
    ctx.beginPath(); ctx.ellipse(p.x, p.y, 7, 4, 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(p.x + 9, p.y + 7, 7, 4, 0.5, 0, Math.PI * 2); ctx.fill();
  });
}

function exitHatch(ctx, x, y) {
  ctx.fillStyle = '#2f4a3a';
  ctx.fillRect(x, y, 86, 52);
  ctx.strokeStyle = '#57b57e'; ctx.lineWidth = 3;
  ctx.strokeRect(x, y, 86, 52);
  ctx.beginPath(); ctx.moveTo(x, y + 26); ctx.lineTo(x + 86, y + 26); ctx.stroke();
  ctx.fillStyle = '#b9f0cd';
  ctx.font = '700 19px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('EXIT', x + 43, y + 20);
  ctx.font = '14px Georgia, serif';
  ctx.fillText('hatch', x + 43, y + 42);
  ctx.textAlign = 'left';
}

function candlesticks(ctx, x, y) {
  ctx.fillStyle = '#46586c';
  ctx.fillRect(x - 34, y + 16, 76, 14);
  [-18, 0, 18].forEach((dx, i) => {
    ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x + dx, y + 16); ctx.lineTo(x + dx, y - 14 - (i === 1 ? 8 : 0)); ctx.stroke();
    ctx.fillStyle = '#f6e7c8';
    ctx.fillRect(x + dx - 3, y - 26 - (i === 1 ? 8 : 0), 6, 12);
    const glow = ctx.createRadialGradient(x + dx, y - 30 - (i === 1 ? 8 : 0), 1, x + dx, y - 30, 18);
    glow.addColorStop(0, 'rgba(255,220,140,0.95)');
    glow.addColorStop(1, 'rgba(255,220,140,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x + dx, y - 30 - (i === 1 ? 8 : 0), 18, 0, Math.PI * 2); ctx.fill();
  });
  ctx.fillStyle = INK;
  ctx.font = '700 15px Georgia, serif';
  ctx.fillText('silver', x - 20, y + 48);
}

function headline(ctx, text) {
  ctx.font = '700 20px Georgia, serif';
  const w = Math.min(700, ctx.measureText(text).width + 28);
  ctx.fillStyle = 'rgba(18,28,40,0.9)';
  roundedRect(ctx, 14, 52, w, 36, 8); ctx.fill();
  ctx.fillStyle = PAPER;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 28, 71);
}

function nearMissRibbon(ctx, text) {
  ctx.font = '700 17px Georgia, serif';
  const w = ctx.measureText(text).width + 30;
  ctx.fillStyle = 'rgba(120,52,18,0.94)';
  roundedRect(ctx, 14, 492, w, 34, 8); ctx.fill();
  ctx.fillStyle = '#fff3e2';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 29, 510);
}

function suspicionArc(ctx, x, y, fraction, color) {
  ctx.strokeStyle = 'rgba(20,30,42,0.35)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(x, y, 15, Math.PI * 0.85, Math.PI * 2.15); ctx.stroke();
  ctx.strokeStyle = color;
  ctx.beginPath(); ctx.arc(x, y, 15, Math.PI * 0.85, Math.PI * (0.85 + 1.3 * fraction)); ctx.stroke();
}

const railState = (over) => Object.assign({
  bellInSeconds: 7.1, ghostSecondsLeft: 9, routeLearned: false,
  watchRows: [
    { name: 'Marta · lantern watch', state: 'chasing ghost · forgets 10.1 s', accent: '#7fd4e8' },
    { name: 'Tomas · cat-keeper', state: 'wary · cools 6 s', accent: AMBER },
  ],
}, over || {});

export function drawCone(ctx, warden) { cone(ctx, warden); }

// The cover roof itself, shared by the staged cover and live play.
export function drawCoverRoof(ctx) {
  roofFloor(ctx, '#c3cedb', '#b7c2d0', '#26384c');
  chimney(ctx, 96, 150, 74, 92);
  dormer(ctx, 560, 128);
  waterTank(ctx, 452, 330);
  washingLine(ctx, 150, 392, 330, 372);
  pigeonLoft(ctx, 636, 300);
  chimney(ctx, 250, 452, 64, 70);
  candlesticks(ctx, 218, 262);
  exitHatch(ctx, 646, 470);
}

// Shot 1, the cover: both cones bent to the ghost, you already past them.
export function drawCover(ctx) {
  const marta = { x: 306, y: 222, facing: Math.PI * 0.78 };
  const tomas = { x: 498, y: 204, facing: Math.PI * 0.92 };
  roofFloor(ctx, '#c3cedb', '#b7c2d0', '#26384c');
  cone(ctx, marta); cone(ctx, tomas);
  chimney(ctx, 96, 150, 74, 92);
  dormer(ctx, 560, 128);
  waterTank(ctx, 452, 330);
  washingLine(ctx, 150, 392, 330, 372);
  pigeonLoft(ctx, 636, 300);
  chimney(ctx, 250, 452, 64, 70);
  candlesticks(ctx, 218, 262);
  ghostTrail(ctx, [
    { x: 96, y: 470 }, { x: 150, y: 448 }, { x: 208, y: 424 },
    { x: 268, y: 398 }, { x: 322, y: 372 },
  ]);
  drawFigure(ctx, 362, 356, 60, {
    coat: '#5fb8d4', hat: '#3d7f9c', legs: '#4a94b0', skin: '#cfeef8',
    facing: -1, stride: 0.32, alpha: 0.82, sack: true,
  });
  drawPigeons(ctx, 396, 292, 6, true);
  exitHatch(ctx, 646, 470);
  drawFigure(ctx, 592, 456, 62, {
    coat: '#5d3a5e', hat: '#3c2740', facing: 1, crouched: true,
    stride: 0.18, ring: AMBER, sack: true,
  });
  drawFigure(ctx, marta.x, marta.y, 66, {
    coat: '#7c3f28', hat: '#4a2c1c', facing: -1, lantern: true, stride: 0.22,
  });
  drawFigure(ctx, tomas.x, tomas.y, 66, {
    coat: '#2f5d46', hat: '#1f4030', facing: -1, lantern: true, stride: 0.1,
  });
  drawCat(ctx, tomas.x + 44, tomas.y + 6);
  suspicionArc(ctx, marta.x, marta.y - 76, 0.8, '#7fd4e8');
  suspicionArc(ctx, tomas.x, tomas.y - 76, 0.45, AMBER);
  drawTopBar(ctx, 'bell in 7.1 s', true);
  headline(ctx, 'Your last run still walks — the watch chases your ghost.');
  drawPill(ctx, marta.x - 40, 108, 'chasing your ghost · forgets in 10.1 s', '#7fd4e8');
  drawPill(ctx, tomas.x + 30, 108, 'heard the pigeons · looks away in 0.9 s', AMBER);
  drawPill(ctx, 592, 368, 'YOU — unseen, ghost holds both eyes', AMBER);
  nearMissRibbon(ctx, 'NEAR MISS — the ghost took the blame, watch is WARY, cools in 6 s');
  drawRail(ctx, railState());
  drawFooter(ctx, COUNTS_LINE);
}

// Shot 2: dawn terracotta, route memory chalked, Marta pre-watches.
export function drawRouteMemory(ctx) {
  roofFloor(ctx, '#dbb294', '#cfa27e', '#e8b48c');
  const marta = { x: 560, y: 250, facing: Math.PI * 0.55 };
  const keeper = { x: 210, y: 190, facing: Math.PI * 0.15 };
  cone(ctx, marta); cone(ctx, keeper);
  chimney(ctx, 120, 300, 80, 96);
  washingLine(ctx, 300, 420, 520, 396);
  dormer(ctx, 96, 130);
  waterTank(ctx, 620, 380);
  pigeonLoft(ctx, 420, 140);
  // chalk X where the ghost was lost last crossing
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(392, 306); ctx.lineTo(424, 338);
  ctx.moveTo(424, 306); ctx.lineTo(392, 338);
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = '700 15px Georgia, serif';
  ctx.fillText('lost her here · crossing 2', 330, 366);
  ghostTrail(ctx, [
    { x: 120, y: 470 }, { x: 190, y: 438 }, { x: 262, y: 408 },
    { x: 330, y: 372 }, { x: 386, y: 336 },
  ]);
  drawFigure(ctx, 408, 322, 54, {
    coat: '#5fb8d4', hat: '#3d7f9c', legs: '#4a94b0', skin: '#cfeef8',
    facing: 1, stride: 0.3, alpha: 0.82, sack: true,
  });
  exitHatch(ctx, 646, 470);
  drawFigure(ctx, 262, 492, 52, {
    coat: '#5d3a5e', hat: '#3c2740', facing: 1, crouched: true, ring: AMBER, sack: true,
  });
  drawFigure(ctx, marta.x, marta.y, 66, {
    coat: '#7c3f28', hat: '#4a2c1c', facing: -1, lantern: true, stride: 0.05,
  });
  drawFigure(ctx, keeper.x, keeper.y, 60, {
    coat: '#33566b', hat: '#223a4a', facing: 1, lantern: true, stride: 0.2,
  });
  drawTopBar(ctx, 'bell in 12.4 s', false);
  headline(ctx, 'Crossing 3 — the watch has learned your corner.');
  drawPill(ctx, marta.x - 60, 158, 'Marta remembers this corner — she watches it first', AMBER);
  drawPill(ctx, 262, 414, 'YOU — take the washing-line shadow instead', AMBER);
  drawRail(ctx, railState({
    bellInSeconds: 12.4, ghostSecondsLeft: 6, routeLearned: true,
    watchRows: [
      { name: 'Marta · lantern watch', state: 'pre-watching the chalk corner', accent: AMBER },
      { name: 'Silas · roof-keeper', state: 'patrol · eyes on the tiles' },
    ],
  }));
  drawFooter(ctx, COUNTS_LINE);
}

// Shot 3: the roof almanac, sparse and giant, scale lives here only.
export function drawAlmanac(ctx) {
  ctx.fillStyle = '#22303f';
  ctx.fillRect(0, 0, 1024, 640);
  ctx.fillStyle = PAPER;
  ctx.font = '700 34px Georgia, serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('THE ROOF ALMANAC', 36, 48);
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = '#c8d2dc';
  ctx.fillText('Twelve districts of moonlit roofs. Your ghost walks every one of them first.', 36, 82);
  const counts = [
    ['360', 'ROOFS'], ['12', 'DISTRICTS'], ['30', 'ROOFS EACH'],
    ['1,080', 'MEDALS'], ['18', 'COVER KINDS'], ['9', 'WARDEN KINDS'],
  ];
  counts.forEach((count, i) => {
    const x = 36 + i * 162;
    ctx.fillStyle = '#2c3e50';
    roundedRect(ctx, x, 108, 146, 96, 10); ctx.fill();
    ctx.fillStyle = AMBER;
    ctx.font = '700 40px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(count[0], x + 73, 146);
    ctx.fillStyle = PAPER;
    ctx.font = '700 15px Georgia, serif';
    ctx.fillText(count[1], x + 73, 182);
    ctx.textAlign = 'left';
  });
  DISTRICTS.forEach((district, i) => {
    const x = 36 + (i % 6) * 162, y = 228 + Math.floor(i / 6) * 128;
    ctx.fillStyle = district.roof;
    roundedRect(ctx, x, y, 146, 82, 8); ctx.fill();
    ctx.fillStyle = district.tile;
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) {
      if ((r + c + i) % 2 === 0) ctx.fillRect(x + 6 + c * 34, y + 6 + r * 34, 34, 34);
    }
    ctx.fillStyle = district.accent;
    ctx.fillRect(x + 18 + (i % 3) * 30, y + 22, 30, 38);
    ctx.beginPath();
    ctx.moveTo(x + 14 + (i % 3) * 30, y + 24);
    ctx.lineTo(x + 33 + (i % 3) * 30, y + 6);
    ctx.lineTo(x + 52 + (i % 3) * 30, y + 24);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(127,212,232,0.9)';
    ctx.beginPath(); ctx.arc(x + 104, y + 52, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PAPER;
    ctx.font = '600 14px Georgia, serif';
    ctx.fillText(district.name, x + 2, y + 102);
  });
  ctx.fillStyle = '#2c3e50';
  roundedRect(ctx, 36, 492, 952, 112, 10); ctx.fill();
  ctx.fillStyle = AMBER;
  ctx.font = '700 19px Georgia, serif';
  ctx.fillText("KEEPER'S GUIDE — priced in seconds, not coin", 56, 522);
  ctx.fillStyle = PAPER;
  ctx.font = '16px Georgia, serif';
  ctx.fillText('REWIND watch learns your corner · WHISTLE eyes to you 3 s · PIGEONS noise 5 tiles', 56, 552);
  ctx.fillText('BELL steps hidden 3 s · CROUCH silent and slow · SLIP 2.6 s in the open, loud', 56, 578);
  ctx.fillStyle = '#9fd8a8';
  ctx.font = '700 17px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('UNSEEN GRADE S · BOT 360/360', 968, 522);
  ctx.textAlign = 'left';
}

// Shot 4: the bell tolls, you slip inside the sound, search begins.
export function drawBell(ctx) {
  roofFloor(ctx, '#b9c6d4', '#aab9c9', '#1c2a3c');
  // clocktower at the left edge, bell rings rolling over the tiles
  ctx.fillStyle = '#33424f';
  ctx.fillRect(8, 96, 104, 460);
  ctx.beginPath();
  ctx.moveTo(2, 100); ctx.lineTo(60, 44); ctx.lineTo(118, 100);
  ctx.closePath(); ctx.fillStyle = '#243447'; ctx.fill();
  ctx.fillStyle = '#f4efe4';
  ctx.beginPath(); ctx.arc(60, 168, 34, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(60, 168); ctx.lineTo(60, 142); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(60, 168); ctx.lineTo(80, 176); ctx.stroke();
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.moveTo(38, 262); ctx.quadraticCurveTo(60, 226, 82, 262);
  ctx.lineTo(88, 276); ctx.lineTo(32, 276); ctx.closePath(); ctx.fill();
  [70, 120, 175].forEach((r, i) => {
    ctx.strokeStyle = `rgba(245,208,120,${0.65 - i * 0.18})`;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(60, 258, r, -0.7, 0.9); ctx.stroke();
  });
  const warden = { x: 560, y: 220, facing: Math.PI * 0.62 };
  cone(ctx, warden);
  chimney(ctx, 430, 330, 76, 92);
  dormer(ctx, 620, 130);
  washingLine(ctx, 250, 300, 420, 282);
  pigeonLoft(ctx, 640, 330);
  ghostTrail(ctx, [
    { x: 180, y: 470 }, { x: 240, y: 444 }, { x: 300, y: 420 }, { x: 352, y: 398 },
  ]);
  drawFigure(ctx, 386, 388, 54, {
    coat: '#5fb8d4', hat: '#3d7f9c', legs: '#4a94b0', skin: '#cfeef8',
    facing: 1, stride: 0.34, alpha: 0.45, sack: true,
  });
  exitHatch(ctx, 646, 470);
  drawFigure(ctx, 520, 470, 52, {
    coat: '#5d3a5e', hat: '#3c2740', facing: 1, stride: 0.42, ring: AMBER, sack: true,
  });
  // your solid footprints beside her dotted ones
  [[452, 492], [486, 486]].forEach((p) => {
    ctx.fillStyle = 'rgba(40,30,40,0.75)';
    ctx.beginPath(); ctx.ellipse(p[0], p[1], 8, 4.5, 0.4, 0, Math.PI * 2); ctx.fill();
  });
  drawFigure(ctx, warden.x, warden.y, 60, {
    coat: '#54486e', hat: '#3a3350', facing: -1, lantern: true, stride: 0.15,
  });
  suspicionArc(ctx, warden.x, warden.y - 76, 0.62, AMBER);
  drawTopBar(ctx, 'steps hidden 2.4 s', true);
  headline(ctx, 'The bell covers your feet. It does not cover her.');
  drawPill(ctx, warden.x - 30, 128, 'lost you — searching the chimney corner', AMBER);
  drawPill(ctx, 386, 318, 'ghost fades in 4 s', '#7fd4e8');
  drawPill(ctx, 520, 402, 'YOU — slipping inside the toll', AMBER);
  drawRail(ctx, railState({
    bellInSeconds: 0, ghostSecondsLeft: 4,
    watchRows: [
      { name: 'Odile · bell-ringer', state: 'searching the chimney corner', accent: AMBER },
      { name: 'Tomas · cat-keeper', state: 'wary · cools 4 s', accent: AMBER },
    ],
  }));
  drawFooter(ctx, COUNTS_LINE);
}
