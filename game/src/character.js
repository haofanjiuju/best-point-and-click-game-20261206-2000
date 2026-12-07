// character.js — draws the two living things in the cottage: Wren, the young
// lighthouse keeper, and Mackerel, her tabby cat asleep on the rug. Both are
// painted in code and animated from the scene clock.

import { wobble } from './rng.js';

/**
 * Wren stands at (x, feetY), about 230 px tall, facing left toward the lamp.
 * `t` drives her breathing, blinking and hair sway; `facing` is -1 (lamp)
 * or 1 (the player). `speaking` bobs her head a touch while a line types out.
 */
export function drawKeeper(ctx, x, feetY, t, facing = -1, speaking = false) {
  ctx.save();
  const breathe = Math.sin(t * 1.4) * 2;
  const blink = (t % 4.2) < 0.12 ? 0.15 : 1; // a blink every few seconds
  const sway = Math.sin(t * 0.9) * 2;
  const bob = speaking ? Math.sin(t * 9) * 1.5 : 0;

  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(x + 8, feetY + 2, 42, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Boots.
  ctx.fillStyle = '#2c2012';
  ctx.beginPath();
  ctx.ellipse(x - 8, feetY - 8, 14, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x + 22, feetY - 8, 14, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Long skirt: deep teal, swaying a little.
  const skirt = ctx.createLinearGradient(x - 30, feetY - 110, x + 40, feetY);
  skirt.addColorStop(0, '#2e5a5a');
  skirt.addColorStop(1, '#1d3d3d');
  ctx.fillStyle = skirt;
  ctx.beginPath();
  ctx.moveTo(x - 16, feetY - 112);
  ctx.quadraticCurveTo(x - 34 + sway, feetY - 40, x - 30, feetY - 10);
  ctx.lineTo(x + 34, feetY - 10);
  ctx.quadraticCurveTo(x + 40 + sway, feetY - 40, x + 24, feetY - 112);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(220,190,120,0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 30, feetY - 22);
  ctx.quadraticCurveTo(x + 2, feetY - 14, x + 34, feetY - 22);
  ctx.stroke();

  // Apron.
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath();
  ctx.moveTo(x - 12, feetY - 108);
  ctx.lineTo(x + 20, feetY - 108);
  ctx.lineTo(x + 26, feetY - 34);
  ctx.lineTo(x - 18, feetY - 34);
  ctx.closePath();
  ctx.fill();

  // Bodice and arms.
  ctx.fillStyle = '#7a3b2e';
  ctx.beginPath();
  ctx.moveTo(x - 14, feetY - 168 + breathe);
  ctx.quadraticCurveTo(x - 24, feetY - 112, x - 12, feetY - 106);
  ctx.lineTo(x + 22, feetY - 106);
  ctx.quadraticCurveTo(x + 32, feetY - 112, x + 20, feetY - 168 + breathe);
  ctx.closePath();
  ctx.fill();
  // Arms: one resting, one gesturing toward the lamp.
  ctx.strokeStyle = '#7a3b2e';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 16, feetY - 160 + breathe);
  ctx.quadraticCurveTo(x + 30, feetY - 130, x + 22, feetY - 108);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 12, feetY - 160 + breathe);
  ctx.quadraticCurveTo(x - 34, feetY - 138, x - 40 + facing * 8, feetY - 122);
  ctx.stroke();
  // Hands.
  ctx.fillStyle = '#e8b98d';
  ctx.beginPath();
  ctx.arc(x + 22, feetY - 106, 6, 0, Math.PI * 2);
  ctx.arc(x - 40 + facing * 8, feetY - 120, 6, 0, Math.PI * 2);
  ctx.fill();

  // Neck and head.
  ctx.fillStyle = '#e8b98d';
  ctx.fillRect(x - 3, feetY - 186 + breathe, 12, 18);
  const hx = x + 3 + facing * 4;
  const hy = feetY - 208 + breathe + bob;
  // Hair: dark auburn, tied back, swaying.
  ctx.fillStyle = '#4a2418';
  ctx.beginPath();
  ctx.arc(hx, hy, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(hx - 20, hy - 6);
  ctx.quadraticCurveTo(hx - 30 + sway * 2, hy + 34, hx - 16, hy + 46);
  ctx.quadraticCurveTo(hx - 8, hy + 20, hx - 10, hy + 2);
  ctx.closePath();
  ctx.fill();
  // Face.
  ctx.fillStyle = '#f0c49a';
  ctx.beginPath();
  ctx.arc(hx + facing * 3, hy, 19, 0, Math.PI * 2);
  ctx.fill();
  // Hair fringe.
  ctx.fillStyle = '#4a2418';
  ctx.beginPath();
  ctx.arc(hx + facing * 3, hy - 4, 19, Math.PI * 1.05, Math.PI * 1.95);
  ctx.closePath();
  ctx.fill();
  // Eyes (blink by squashing).
  ctx.fillStyle = '#241408';
  ctx.beginPath();
  ctx.ellipse(hx - 6 + facing * 4, hy - 1, 2.4, 3.4 * blink, 0, 0, Math.PI * 2);
  ctx.ellipse(hx + 8 + facing * 4, hy - 1, 2.4, 3.4 * blink, 0, 0, Math.PI * 2);
  ctx.fill();
  // Freckles and a small smile.
  ctx.fillStyle = 'rgba(120,70,30,0.7)';
  ctx.beginPath();
  ctx.arc(hx - 2 + facing * 4, hy + 6, 1, 0, Math.PI * 2);
  ctx.arc(hx + 2 + facing * 4, hy + 7, 1, 0, Math.PI * 2);
  ctx.arc(hx + 6 + facing * 4, hy + 6, 1, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a4a2a';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(hx + 3 + facing * 4, hy + 8, 5, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // Keeper's cap with a tiny brass lamp badge.
  ctx.fillStyle = '#2e5a5a';
  ctx.beginPath();
  ctx.arc(hx, hy - 12, 19, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(hx - 19, hy - 14, 38, 4);
  ctx.fillStyle = '#d9b45a';
  ctx.beginPath();
  ctx.arc(hx + facing * 6, hy - 12, 3.4, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/** Mackerel, asleep on the rug: a striped tabby loaf, breathing slowly. */
export function drawCat(ctx, cx, cy, t, petted = 0) {
  ctx.save();
  const breathe = Math.sin(t * 1.1) * 1.6;
  const earTwitch = (t % 5.7) < 0.25 ? -3 : 0;

  // Tail, curled around the loaf.
  ctx.strokeStyle = '#8a6a45';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx + 52, cy + 4);
  ctx.quadraticCurveTo(cx + 74, cy + 12, cx + 58, cy + 20);
  ctx.stroke();
  ctx.strokeStyle = '#5e4124';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(cx + 66, cy + 8);
  ctx.quadraticCurveTo(cx + 74, cy + 12, cx + 70, cy + 16);
  ctx.stroke();

  // Body: a loaf with stripes.
  const body = ctx.createLinearGradient(cx - 55, cy - 26, cx + 55, cy + 10);
  body.addColorStop(0, '#a5825a');
  body.addColorStop(1, '#7a5c38');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 56, 24 + breathe, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(70,48,20,0.75)';
  ctx.lineWidth = 4;
  for (const dx of [-34, -16, 2, 20]) {
    ctx.beginPath();
    ctx.moveTo(cx + dx, cy - 22);
    ctx.quadraticCurveTo(cx + dx + 4, cy, cx + dx, cy + 20);
    ctx.stroke();
  }

  // Head, resting on paws.
  ctx.fillStyle = '#a5825a';
  ctx.beginPath();
  ctx.arc(cx - 48, cy - 12, 20, 0, Math.PI * 2);
  ctx.fill();
  // Ears.
  ctx.fillStyle = '#8a6a45';
  ctx.beginPath();
  ctx.moveTo(cx - 64, cy - 26);
  ctx.lineTo(cx - 60, cy - 40 + earTwitch);
  ctx.lineTo(cx - 52, cy - 28);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx - 40, cy - 30);
  ctx.lineTo(cx - 34, cy - 42 + earTwitch);
  ctx.lineTo(cx - 28, cy - 28);
  ctx.closePath();
  ctx.fill();
  // Closed eyes: content curves.
  ctx.strokeStyle = '#3a2a16';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx - 54, cy - 12, 4, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.arc(cx - 40, cy - 12, 4, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // Nose and whiskers.
  ctx.fillStyle = '#c97e7a';
  ctx.beginPath();
  ctx.moveTo(cx - 62, cy - 4);
  ctx.lineTo(cx - 56, cy - 4);
  ctx.lineTo(cx - 59, cy + 1);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(240,230,210,0.8)';
  ctx.lineWidth = 1;
  for (const wy of [-6, -2, 2]) {
    ctx.beginPath();
    ctx.moveTo(cx - 62, cy + wy);
    ctx.lineTo(cx - 80, cy + wy - 3);
    ctx.stroke();
  }
  // Front paws tucked under the chin.
  ctx.fillStyle = '#8a6a45';
  ctx.beginPath();
  ctx.ellipse(cx - 44, cy + 14, 12, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // A happy "mrrp" puff when petted recently.
  if (petted > 0) {
    ctx.fillStyle = `rgba(255,240,200,${Math.min(1, petted)})`;
    ctx.font = 'bold 20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('mrrp!', cx - 48, cy - 52);
  }
  ctx.restore();
}
