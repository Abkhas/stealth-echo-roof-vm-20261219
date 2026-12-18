// HUD panels: three cleanly named jobs on the right rail (NEXT MOVE,
// THE ROOF WATCH, TRICKS), one top bar, one footer strip. Words and
// seconds only, minimum 15 px for anything meant to be read, no
// percentage chips and no label wallpaper over the roof.

import { nextMoveOptions, TRICKS } from './next-move.js';

export const INK = '#17222e';
export const PAPER = '#f4efe4';
export const AMBER = '#f5b041';
export const GHOST_CYAN = '#7fd4e8';

export function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// A speech/state pill over an actor: dark, white 15 px text, one line.
export function drawPill(ctx, cx, y, text, accent) {
  ctx.font = '600 15px Georgia, serif';
  const w = ctx.measureText(text).width + 22;
  const x = Math.max(10, Math.min(cx - w / 2, 764 - w - 4));
  ctx.fillStyle = 'rgba(18,28,40,0.92)';
  roundedRect(ctx, x, y, w, 26, 13);
  ctx.fill();
  if (accent) {
    ctx.fillStyle = accent;
    ctx.beginPath(); ctx.arc(x + 13, y + 13, 4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2 + (accent ? 6 : 0), y + 14);
  ctx.textAlign = 'left';
}

export function drawTopBar(ctx, bellText, wary) {
  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, 1024, 42);
  ctx.fillStyle = PAPER;
  ctx.font = '700 22px Georgia, serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('THE ECHO ROOF', 14, 22);
  ctx.font = '16px Georgia, serif';
  ctx.fillText('1 Steal the silver candlesticks · 2 Out the hatch unseen', 238, 22);
  ctx.font = '600 16px Georgia, serif';
  ctx.fillStyle = AMBER;
  ctx.fillText(bellText, 792, 22);
  if (wary) {
    ctx.fillStyle = '#b3541e';
    roundedRect(ctx, 936, 8, 76, 26, 13); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('WARY', 974, 22);
    ctx.textAlign = 'left';
  }
}

function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = '#22303f';
  roundedRect(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(244,239,228,0.25)';
  ctx.stroke();
  ctx.fillStyle = AMBER;
  ctx.font = '700 15px Georgia, serif';
  ctx.fillText(title, x + 14, y + 22);
}

export function drawRail(ctx, state) {
  const x = 772, w = 244;
  panel(ctx, x, 44, w, 184, 'NEXT MOVE');
  const options = nextMoveOptions(state);
  options.forEach((option, i) => {
    const y = 84 + i * 50;
    ctx.fillStyle = PAPER;
    ctx.font = '700 16px Georgia, serif';
    ctx.fillText(`${option.key} ${option.verb}`, x + 14, y);
    ctx.font = '15px Georgia, serif';
    ctx.fillStyle = '#c8d2dc';
    wrapText(ctx, option.price, x + 30, y + 19, w - 42, 17);
  });

  panel(ctx, x, 238, w, 118, 'THE ROOF WATCH');
  state.watchRows.forEach((row, i) => {
    const y = 276 + i * 44;
    ctx.fillStyle = PAPER;
    ctx.font = '700 16px Georgia, serif';
    ctx.fillText(row.name, x + 14, y);
    ctx.font = '15px Georgia, serif';
    ctx.fillStyle = row.accent || '#c8d2dc';
    ctx.fillText(row.state, x + 14, y + 20);
  });

  panel(ctx, x, 366, w, 190, 'TRICKS');
  const trickLines = [
    'REWIND R · last run walks again',
    'CROUCH Shift · silent, slow',
    'WHISTLE F · eyes to you, brave',
    'PIGEONS walk · noise 5 tiles',
    'BELL wait · steps hidden',
    'SLIP Space · dash, loud',
  ];
  trickLines.forEach((line, i) => {
    const y = 414 + i * 24;
    ctx.fillStyle = PAPER;
    ctx.font = '600 15px Georgia, serif';
    ctx.fillText(line, x + 14, y);
  });
}

export function drawFooter(ctx, countsLine) {
  ctx.fillStyle = INK;
  ctx.fillRect(0, 564, 1024, 76);
  ctx.fillStyle = PAPER;
  ctx.font = '15px Georgia, serif';
  ctx.fillText('WASD move · Shift crouch · Space slip · R rewind · F whistle', 14, 592);
  ctx.font = '700 15px Georgia, serif';
  ctx.fillStyle = AMBER;
  ctx.textAlign = 'right';
  ctx.fillText(countsLine, 1010, 592);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#93a5b5';
  ctx.font = '14px Georgia, serif';
  ctx.fillText('Your ghost is believed. You are not. Spend her wisely — the watch learns.', 14, 618);
}

export function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '', yy = y;
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      ctx.fillText(line, x, yy);
      line = word; yy += lineHeight;
    } else line = trial;
  }
  if (line) ctx.fillText(line, x, yy);
  return yy;
}
