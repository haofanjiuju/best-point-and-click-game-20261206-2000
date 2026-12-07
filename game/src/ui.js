// ui.js — the chrome around the painted scene: the dialogue bar where Wren
// talks, the inventory strip, the objective plaque, tooltips, and the title
// and ending screens. All drawn on the same canvas as the scene.

import { drawKey, drawMatchbox, drawOilCan } from './scene.js';

export const UI = {
  dialogueY: 640,
  dialogueH: 80,
  inventoryY: 720,
  inventoryH: 80,
  slotSize: 62,
  slotsX: [556, 636, 716],
};

function panel(ctx, x, y, w, h, fill, stroke) {
  ctx.save();
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

/** Draws one inventory item's icon inside a slot, centred on (cx, cy). */
export function drawItemIcon(ctx, itemId, cx, cy) {
  ctx.save();
  if (itemId === 'key') drawKey(ctx, cx - 20, cy, 0.9, 0);
  else if (itemId === 'matches') drawMatchbox(ctx, cx - 26, cy - 16);
  else if (itemId === 'oil') drawOilCan(ctx, cx - 30, cy - 22, 0.85);
  ctx.restore();
}

const ITEM_NAMES = { key: 'Brass Key', matches: 'Matches', oil: 'Oil Can' };

export function drawInventory(ctx, items, selected, hoverSlot) {
  const { inventoryY: y, inventoryH: h, slotSize: s, slotsX } = UI;
  ctx.save();
  // Wood strip.
  const wood = ctx.createLinearGradient(0, y, 0, y + h);
  wood.addColorStop(0, '#5e4124');
  wood.addColorStop(1, '#3a2a16');
  ctx.fillStyle = wood;
  ctx.fillRect(0, y, 1280, h);
  ctx.fillStyle = '#2c2012';
  ctx.fillRect(0, y, 1280, 3);
  ctx.fillStyle = '#c9a24a';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Satchel', 28, y + h / 2);
  ctx.fillStyle = 'rgba(232,220,192,0.75)';
  ctx.font = '13px Georgia, serif';
  ctx.fillText('click an object, then click where to use it  ·  M mutes sound', 28, y + h / 2 + 20);

  slotsX.forEach((sx, i) => {
    const sy = y + 9;
    const item = items[i] || null;
    ctx.fillStyle = '#241708';
    ctx.beginPath();
    ctx.roundRect(sx, sy, s, s, 8);
    ctx.fill();
    ctx.strokeStyle = selected === i ? '#ffd76a' : '#8a6a2f';
    ctx.lineWidth = selected === i ? 3 : 2;
    if (hoverSlot === i) ctx.shadowColor = 'rgba(255,210,100,0.9)';
    if (hoverSlot === i) ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.roundRect(sx, sy, s, s, 8);
    ctx.stroke();
    ctx.shadowBlur = 0;
    if (item) {
      drawItemIcon(ctx, item.id, sx + s / 2, sy + s / 2 - 2);
      ctx.fillStyle = '#e8dcc0';
      ctx.font = '11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(ITEM_NAMES[item.id] || item.id, sx + s / 2, sy + s - 4);
    } else {
      ctx.fillStyle = 'rgba(232,220,192,0.25)';
      ctx.font = '11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('—', sx + s / 2, sy + s / 2 + 4);
    }
  });
  ctx.restore();
}

/** The dialogue bar: speaker name, typewriter text, a "more" chevron. */
export function drawDialogueBar(ctx, line, t) {
  const { dialogueY: y, dialogueH: h } = UI;
  ctx.save();
  const parchment = ctx.createLinearGradient(0, y, 0, y + h);
  parchment.addColorStop(0, '#efe4c2');
  parchment.addColorStop(1, '#d9c69a');
  ctx.fillStyle = '#2c2012';
  ctx.fillRect(0, y, 1280, h);
  panel(ctx, 14, y + 7, 1252, h - 14, parchment, '#8a6a2f');
  ctx.fillStyle = '#7a3b2e';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText((line.speaker || 'WREN').toUpperCase(), 34, y + 30);
  ctx.fillStyle = '#2c2012';
  ctx.font = '19px Georgia, serif';
  wrapText(ctx, line.text, 34, y + 54, 1200, 24);
  if (line.done && line.hasMore) {
    const bob = Math.sin(t * 4) * 2;
    ctx.fillStyle = '#7a3b2e';
    ctx.font = '16px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('▼', 1246, y + h - 18 + bob);
  }
  ctx.restore();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, cy);
}

/** Top-left objective plaque with a small progress row of the four tasks. */
export function drawObjective(ctx, steps) {
  ctx.save();
  ctx.globalAlpha = 0.92;
  panel(ctx, 14, 12, 362, 52, 'rgba(20,14,6,0.72)', 'rgba(201,162,74,0.6)');
  ctx.fillStyle = '#e8dcc0';
  ctx.font = 'italic 14px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('Light the great lamp before the ships come in.', 26, 32);
  steps.forEach((step, i) => {
    const cx = 30 + i * 22;
    ctx.beginPath();
    ctx.arc(cx, 50, 6, 0, Math.PI * 2);
    ctx.fillStyle = step.done ? '#ffd76a' : 'rgba(232,220,192,0.3)';
    ctx.fill();
    ctx.strokeStyle = '#c9a24a';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  });
  ctx.fillStyle = 'rgba(232,220,192,0.85)';
  ctx.font = '12px Georgia, serif';
  ctx.fillText(steps.filter((s) => s.done).length + ' of ' + steps.length + ' done', 126, 54);
  ctx.restore();
}

/** Small floating label that follows the mouse over a hotspot. */
export function drawTooltip(ctx, x, y, text) {
  ctx.save();
  ctx.font = '14px Georgia, serif';
  const w = ctx.measureText(text).width + 20;
  const tx = Math.min(Math.max(8, x - w / 2), 1280 - w - 8);
  const ty = Math.max(8, y - 34);
  panel(ctx, tx, ty, w, 26, 'rgba(20,14,6,0.88)', '#c9a24a');
  ctx.fillStyle = '#f0e6c8';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, tx + w / 2, ty + 14);
  ctx.restore();
}

export function drawTitle(ctx, t) {
  ctx.save();
  ctx.fillStyle = 'rgba(8,6,4,0.62)';
  ctx.fillRect(0, 0, 1280, 640);
  const glow = ctx.createRadialGradient(640, 250, 20, 640, 250, 420);
  glow.addColorStop(0, 'rgba(255,205,110,0.16)');
  glow.addColorStop(1, 'rgba(255,205,110,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1280, 640);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f0e6c8';
  ctx.font = 'italic 26px Georgia, serif';
  ctx.fillText('a tiny point-and-click adventure', 640, 158);
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 84px Georgia, serif';
  ctx.shadowColor = 'rgba(255,190,80,0.6)';
  ctx.shadowBlur = 30;
  ctx.fillText('THE LAST LIGHT', 640, 250);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#e8dcc0';
  ctx.font = '19px Georgia, serif';
  ctx.fillText('The lamp has gone out on a stormy night, and the ships are coming in.', 640, 306);
  ctx.fillText('Help Wren the keeper find what she needs — and light the lamp.', 640, 336);
  const pulse = 0.65 + Math.sin(t * 2.2) * 0.35;
  ctx.fillStyle = `rgba(255,215,106,${pulse})`;
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('— click anywhere to begin —', 640, 420);
  ctx.fillStyle = 'rgba(232,220,192,0.75)';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Click things to look closer · collect what you find · M mutes the sound', 640, 470);
  ctx.restore();
}

export function drawEnding(ctx, t) {
  ctx.save();
  ctx.fillStyle = 'rgba(8,6,4,0.45)';
  ctx.fillRect(0, 0, 1280, 640);
  panel(ctx, 340, 150, 600, 260, 'rgba(24,16,6,0.94)', '#c9a24a');
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText('The light is lit.', 640, 228);
  ctx.fillStyle = '#f0e6c8';
  ctx.font = '20px Georgia, serif';
  ctx.fillText('Out on the black water, the ships turn toward home.', 640, 276);
  ctx.fillText('Wren hangs the key back on its hook,', 640, 308);
  ctx.fillText('and Mackerel goes back to sleep.', 640, 340);
  const pulse = 0.65 + Math.sin(t * 2.2) * 0.35;
  ctx.fillStyle = `rgba(255,215,106,${pulse})`;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('— click to play again —', 640, 384);
  ctx.restore();
}
