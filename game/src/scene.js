// scene.js — paints the lighthouse keeper's cottage, one canvas layer at a
// time: plaster wall, storm window, cabinet, desk, the great lamp, rug and
// the small props the player can poke at. Everything is drawn in code;
// there are no image assets.

import { mulberry32, wobble } from './rng.js';

export const SCENE = { w: 1280, h: 640, floorY: 560 };

// Hotspot geometry lives here so the painter and the click-handling agree.
export const HOTSPOTS = {
  window:   { kind: 'circle',  cx: 300,  cy: 205, r: 108, label: 'The round window' },
  painting: { kind: 'rect',    x: 520,   y: 100,  w: 150, h: 100, label: 'A seascape painting' },
  lantern:  { kind: 'circle',  cx: 640,  cy: 118, r: 46,  label: 'The hanging lantern' },
  cabinet:  { kind: 'rect',    x: 70,    y: 330,  w: 170, h: 250, label: 'The old cabinet' },
  matches:  { kind: 'rect',    x: 96,    y: 428,  w: 52,  h: 34,  label: 'A box of matches' },
  oilcan:   { kind: 'rect',    x: 168,   y: 420,  w: 56,  h: 44,  label: 'A brass oil can' },
  logbook:  { kind: 'rect',    x: 452,   y: 516,  w: 150, h: 42,  label: "The keeper's logbook" },
  cat:      { kind: 'ellipse', cx: 640,  cy: 606, rx: 78, ry: 30, label: 'Mackerel the cat' },
  lamp:     { kind: 'circle',  cx: 900,  cy: 320, r: 118, label: 'The great lamp' },
  wren:     { kind: 'rect',    x: 1012,  y: 400,  w: 108, h: 240, label: 'Wren, the keeper' },
  keyhook:  { kind: 'circle',  cx: 1172, cy: 252, r: 34,  label: 'A brass key on its hook' },
};

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, cx, cy, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
}

/** Lightning is a deterministic function of time: a brief flash every ~9 s. */
function lightningLevel(t) {
  const cycle = t % 9;
  if (cycle < 0.12) return 0.9;
  if (cycle < 0.3) return 0.35;
  return 0;
}

function drawWall(ctx, lit, t) {
  const g = ctx.createLinearGradient(0, 0, 0, SCENE.floorY);
  if (lit) {
    g.addColorStop(0, '#7a5c3e');
    g.addColorStop(0.6, '#8a6a48');
    g.addColorStop(1, '#6b4e33');
  } else {
    g.addColorStop(0, '#4a4238');
    g.addColorStop(0.6, '#554a3c');
    g.addColorStop(1, '#413627');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, SCENE.w, SCENE.floorY);

  // Faint plaster mottling, seeded once per frame from a fixed seed.
  const rand = mulberry32(20261206);
  ctx.save();
  ctx.globalAlpha = 0.035;
  for (let i = 0; i < 60; i++) {
    const x = rand() * SCENE.w;
    const y = rand() * SCENE.floorY;
    const r = 8 + rand() * 26;
    ctx.fillStyle = rand() > 0.5 ? '#fff2d8' : '#1c1408';
    ellipse(ctx, x, y, r, r * 0.55);
    ctx.fill();
  }
  ctx.restore();

  // Wainscot rail and skirting.
  ctx.fillStyle = lit ? '#5d4126' : '#3a2c1c';
  ctx.fillRect(0, 470, SCENE.w, 10);
  ctx.fillStyle = lit ? '#4a3018' : '#2c2012';
  ctx.fillRect(0, 548, SCENE.w, 12);

  // Floorboards.
  const fg = ctx.createLinearGradient(0, SCENE.floorY, 0, SCENE.h);
  fg.addColorStop(0, lit ? '#7d5a34' : '#4e3a22');
  fg.addColorStop(1, lit ? '#5e4124' : '#38291a');
  ctx.fillStyle = fg;
  ctx.fillRect(0, SCENE.floorY, SCENE.w, SCENE.h - SCENE.floorY);
  ctx.strokeStyle = 'rgba(0,0,0,0.28)';
  ctx.lineWidth = 2;
  for (let x = 40; x < SCENE.w; x += 118) {
    ctx.beginPath();
    ctx.moveTo(x, SCENE.floorY);
    ctx.lineTo(x - 26, SCENE.h);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, 600);
  ctx.lineTo(SCENE.w, 600);
  ctx.stroke();
}

function drawWindow(ctx, t, lit) {
  const { cx, cy, r } = HOTSPOTS.window;
  ctx.save();
  ellipse(ctx, cx, cy, r, r);
  ctx.clip();

  // Night sea and sky.
  const sky = ctx.createLinearGradient(0, cy - r, 0, cy + r);
  sky.addColorStop(0, '#0d1526');
  sky.addColorStop(0.55, '#16283f');
  sky.addColorStop(1, '#0a1a24');
  ctx.fillStyle = sky;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

  // Moon glow.
  const mg = ctx.createRadialGradient(cx + 52, cy - 58, 4, cx + 52, cy - 58, 46);
  mg.addColorStop(0, 'rgba(235,232,200,0.95)');
  mg.addColorStop(0.35, 'rgba(220,215,170,0.5)');
  mg.addColorStop(1, 'rgba(220,215,170,0)');
  ctx.fillStyle = mg;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  ctx.fillStyle = '#efe9c8';
  ellipse(ctx, cx + 52, cy - 58, 15, 15);
  ctx.fill();

  // Sea: rolling dark waves.
  ctx.fillStyle = '#12283a';
  ctx.beginPath();
  ctx.moveTo(cx - r, cy + 34);
  for (let x = -r; x <= r; x += 8) {
    const y = cy + 34 + Math.sin((x + t * 26) * 0.045) * 7 + Math.sin((x + t * 11) * 0.02) * 5;
    ctx.lineTo(cx + x, y);
  }
  ctx.lineTo(cx + r, cy + r);
  ctx.lineTo(cx - r, cy + r);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(190,215,235,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = -r; x <= r; x += 8) {
    const y = cy + 52 + Math.sin((x + t * 30) * 0.05) * 6;
    if (x === -r) ctx.moveTo(cx + x, y);
    else ctx.lineTo(cx + x, y);
  }
  ctx.stroke();

  // Rain streaks, seeded and falling with time.
  ctx.strokeStyle = 'rgba(200,220,240,0.5)';
  ctx.lineWidth = 1.5;
  const rain = mulberry32(77);
  for (let i = 0; i < 46; i++) {
    const rx = cx - r + rain() * r * 2;
    const ry = cy - r + ((rain() * 2 + t * 0.9) % 2) * r;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 4, ry + 13);
    ctx.stroke();
  }

  // Lightning wash.
  const flash = lightningLevel(t);
  if (flash > 0) {
    ctx.fillStyle = `rgba(210,225,255,${flash * 0.5})`;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  }
  ctx.restore();

  // Brass frame and mullions.
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#8a6a2f';
  ellipse(ctx, cx, cy, r, r);
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#6e5222';
  ctx.beginPath();
  ctx.moveTo(cx - r, cy);
  ctx.lineTo(cx + r, cy);
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx, cy + r);
  ctx.stroke();
  ctx.fillStyle = '#a5823c';
  ellipse(ctx, cx, cy, 7, 7);
  ctx.fill();
}

function drawPainting(ctx) {
  const p = HOTSPOTS.painting;
  ctx.save();
  ctx.fillStyle = '#5d4126';
  rr(ctx, p.x - 6, p.y - 6, p.w + 12, p.h + 12, 4);
  ctx.fill();
  const g = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h);
  g.addColorStop(0, '#e8b64c');
  g.addColorStop(0.45, '#c97e3a');
  g.addColorStop(0.55, '#274b63');
  g.addColorStop(1, '#16303f');
  ctx.fillStyle = g;
  ctx.fillRect(p.x, p.y, p.w, p.h);
  // Tiny lighthouse in the painting.
  ctx.fillStyle = '#f3ead2';
  ctx.fillRect(p.x + 66, p.y + 34, 12, 44);
  ctx.fillStyle = '#b03a2a';
  ctx.fillRect(p.x + 62, p.y + 28, 20, 8);
  ctx.fillStyle = 'rgba(255,236,160,0.9)';
  ctx.beginPath();
  ctx.moveTo(p.x + 72, p.y + 30);
  ctx.lineTo(p.x + 108, p.y + 14);
  ctx.lineTo(p.x + 108, p.y + 30);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(240,235,210,0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(p.x + 10, p.y + 82);
  ctx.lineTo(p.x + 140, p.y + 82);
  ctx.stroke();
  ctx.restore();
}

function drawLantern(ctx, t, lit) {
  const sway = Math.sin(t * 0.7) * 6;
  const x = 640 + sway;
  ctx.save();
  ctx.strokeStyle = '#2c2012';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(640, 0);
  ctx.lineTo(x, 92);
  ctx.stroke();
  // Warm halo.
  const flick = 0.85 + wobble(3, t, 2.2) * 0.3;
  const halo = ctx.createRadialGradient(x, 118, 6, x, 118, 90 * flick);
  halo.addColorStop(0, lit ? 'rgba(255,196,90,0.5)' : 'rgba(255,180,80,0.30)');
  halo.addColorStop(1, 'rgba(255,180,80,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(x - 100, 18, 200, 200);
  // Lantern body.
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(x - 4, 88, 8, 8);
  ctx.fillStyle = '#8a6a2f';
  rr(ctx, x - 26, 96, 52, 44, 8);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,214,130,0.95)';
  rr(ctx, x - 19, 102, 38, 32, 6);
  ctx.fill();
  ctx.fillStyle = '#6e5222';
  ctx.fillRect(x - 30, 96, 60, 5);
  ctx.fillRect(x - 30, 135, 60, 5);
  ctx.restore();
}

function drawCabinet(ctx, state, t) {
  const c = HOTSPOTS.cabinet;
  ctx.save();
  // Body.
  ctx.fillStyle = '#4a3018';
  rr(ctx, c.x - 8, c.y - 8, c.w + 16, c.h + 16, 6);
  ctx.fill();
  const wood = ctx.createLinearGradient(c.x, c.y, c.x + c.w, c.y);
  wood.addColorStop(0, '#6b4a26');
  wood.addColorStop(0.5, '#7d5a34');
  wood.addColorStop(1, '#5e4124');
  ctx.fillStyle = wood;
  ctx.fillRect(c.x, c.y, c.w, c.h);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(c.x, c.y, c.w, c.h);
  ctx.beginPath();
  ctx.moveTo(c.x, c.y + 120);
  ctx.lineTo(c.x + c.w, c.y + 120);
  ctx.stroke();

  if (state.cabinetOpen) {
    // Open dark interior.
    ctx.fillStyle = '#171008';
    ctx.fillRect(c.x + 10, c.y + 10, c.w - 20, c.h - 20);
    ctx.fillStyle = '#241708';
    ctx.fillRect(c.x + 10, c.y + 10, c.w - 20, 100);
    // Shelf line.
    ctx.fillStyle = '#4a3018';
    ctx.fillRect(c.x + 10, c.y + 128, c.w - 20, 8);
    if (!state.matchesTaken) drawMatchbox(ctx, 122, 446);
    if (!state.oilTaken) drawOilCan(ctx, 196, 432, 1);
    // Open door swung to the left.
    ctx.save();
    ctx.translate(c.x + 4, c.y);
    ctx.transform(1, 0, -0.35, 1, 0, 0);
    ctx.fillStyle = '#5e4124';
    ctx.fillRect(-58, 0, 58, c.h);
    ctx.strokeStyle = 'rgba(0,0,0,0.4)';
    ctx.strokeRect(-58, 0, 58, c.h);
    ctx.restore();
  } else {
    // Closed doors, brass knob and keyhole.
    ctx.beginPath();
    ctx.moveTo(c.x + c.w / 2, c.y);
    ctx.lineTo(c.x + c.w / 2, c.y + c.h);
    ctx.stroke();
    ctx.fillStyle = '#c9a24a';
    ellipse(ctx, c.x + c.w / 2 - 14, c.y + 130, 7, 7);
    ctx.fill();
    ellipse(ctx, c.x + c.w / 2, c.y + 130, 5, 9);
    ctx.fill();
    ctx.fillRect(c.x + c.w / 2 - 2, c.y + 136, 4, 12);
  }
  ctx.restore();
}

export function drawMatchbox(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#a33327';
  rr(ctx, 0, 0, 52, 34, 3);
  ctx.fill();
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(4, 5, 44, 16);
  ctx.fillStyle = '#7a241c';
  ctx.font = 'bold 10px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('MATCHES', 26, 17);
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(30, 26, 4, 8);
  ctx.fillRect(38, 26, 4, 8);
  ctx.restore();
}

export function drawOilCan(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#b08a35';
  // Body.
  ctx.beginPath();
  ctx.moveTo(0, 14);
  ctx.quadraticCurveTo(0, 0, 16, 0);
  ctx.lineTo(34, 0);
  ctx.quadraticCurveTo(50, 0, 50, 16);
  ctx.lineTo(50, 40);
  ctx.quadraticCurveTo(50, 48, 40, 48);
  ctx.lineTo(10, 48);
  ctx.quadraticCurveTo(0, 48, 0, 38);
  ctx.closePath();
  ctx.fill();
  // Spout.
  ctx.strokeStyle = '#b08a35';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(44, 12);
  ctx.lineTo(62, -8);
  ctx.stroke();
  ctx.fillStyle = '#d9b45a';
  ellipse(ctx, 25, 8, 10, 5);
  ctx.fill();
  ctx.fillStyle = '#8a6a2f';
  ctx.fillRect(4, 20, 42, 3);
  ctx.restore();
}

export function drawKey(ctx, x, y, s = 1, angle = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(s, s);
  ctx.strokeStyle = '#d9b45a';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(34, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-6, 0, 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(26, 0);
  ctx.lineTo(26, 10);
  ctx.moveTo(33, 0);
  ctx.lineTo(33, 8);
  ctx.stroke();
  ctx.restore();
}

function drawDesk(ctx, t) {
  ctx.save();
  ctx.fillStyle = '#5e4124';
  ctx.fillRect(430, 540, 230, 16);
  ctx.fillStyle = '#4a3018';
  ctx.fillRect(442, 556, 12, 84);
  ctx.fillRect(636, 556, 12, 84);
  // Inkwell and candle.
  ctx.fillStyle = '#1c2a3a';
  ellipse(ctx, 610, 538, 12, 7);
  ctx.fill();
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(596, 512, 10, 26);
  const fl = 0.8 + wobble(9, t, 3) * 0.4;
  ctx.fillStyle = `rgba(255,190,90,${0.75 * fl})`;
  ctx.beginPath();
  ctx.ellipse(601, 504, 4, 8 * fl, 0, 0, Math.PI * 2);
  ctx.fill();
  // Logbook.
  ctx.fillStyle = '#7a2e26';
  rr(ctx, 452, 516, 150, 42, 4);
  ctx.fill();
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(458, 522, 62, 30);
  ctx.fillRect(524, 522, 62, 30);
  ctx.strokeStyle = '#8a7a5a';
  ctx.lineWidth = 1;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(462, 528 + i * 6);
    ctx.lineTo(516, 528 + i * 6);
    ctx.moveTo(528, 528 + i * 6);
    ctx.lineTo(582, 528 + i * 6);
    ctx.stroke();
  }
  ctx.restore();
}

function drawRug(ctx) {
  ctx.save();
  ellipse(ctx, 640, 612, 270, 30);
  const g = ctx.createRadialGradient(640, 612, 10, 640, 612, 270);
  g.addColorStop(0, '#8a3b2e');
  g.addColorStop(0.7, '#6e2f26');
  g.addColorStop(1, '#54231d');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = '#c9a24a';
  ctx.lineWidth = 3;
  ellipse(ctx, 640, 612, 240, 24);
  ctx.stroke();
  ctx.lineWidth = 2;
  ellipse(ctx, 640, 612, 150, 15);
  ctx.stroke();
  ctx.restore();
}

function drawLamp(ctx, state, t) {
  ctx.save();
  const lit = state.lit;
  const flick = lit ? 0.9 + wobble(5, t, 2.6) * 0.2 : 1;

  // Pedestal.
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(852, 560, 96, 80);
  ctx.fillStyle = '#54401f';
  ctx.fillRect(838, 548, 124, 16);
  ctx.fillStyle = '#6b4a26';
  ctx.fillRect(884, 420, 32, 130);
  ctx.fillStyle = '#8a6a2f';
  ctx.fillRect(876, 410, 48, 14);
  // Reservoir gauge.
  ctx.fillStyle = '#1c1408';
  rr(ctx, 872, 470, 56, 34, 4);
  ctx.fill();
  if (state.oiled || lit) {
    ctx.fillStyle = '#c98f2e';
    rr(ctx, 876, 490, 48, 10, 3);
    ctx.fill();
  }
  ctx.strokeStyle = '#c9a24a';
  ctx.lineWidth = 2;
  rr(ctx, 872, 470, 56, 34, 4);
  ctx.stroke();

  // The great lens: concentric brass rings and glass.
  const cx = 900;
  const cy = 320;
  if (lit) {
    const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 320 * flick);
    glow.addColorStop(0, 'rgba(255,210,110,0.55)');
    glow.addColorStop(0.5, 'rgba(255,180,70,0.18)');
    glow.addColorStop(1, 'rgba(255,180,70,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 330, cy - 330, 660, 660);
  }
  ctx.fillStyle = '#2c2012';
  ellipse(ctx, cx, cy, 96, 96);
  ctx.fill();
  ctx.fillStyle = lit ? '#ffe9a8' : '#26343f';
  ellipse(ctx, cx, cy, 86, 86);
  ctx.fill();
  if (lit) {
    const core = ctx.createRadialGradient(cx - 14, cy - 16, 4, cx, cy, 84);
    core.addColorStop(0, '#fff6cf');
    core.addColorStop(0.5, '#ffd76a');
    core.addColorStop(1, '#e8a83a');
    ctx.fillStyle = core;
    ellipse(ctx, cx, cy, 84, 84);
    ctx.fill();
  }
  // Fresnel rings.
  ctx.strokeStyle = lit ? 'rgba(120,70,10,0.55)' : 'rgba(190,215,235,0.28)';
  ctx.lineWidth = 3;
  for (const r of [28, 48, 66, 82]) {
    ellipse(ctx, cx, cy, r, r);
    ctx.stroke();
  }
  ctx.strokeStyle = '#8a6a2f';
  ctx.lineWidth = 8;
  ellipse(ctx, cx, cy, 90, 90);
  ctx.stroke();
  // Crossbars.
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx - 90, cy);
  ctx.lineTo(cx + 90, cy);
  ctx.moveTo(cx, cy - 90);
  ctx.lineTo(cx, cy + 90);
  ctx.stroke();

  // Rotating beam when lit: out through the window side and across the room.
  if (lit) {
    const angle = -0.5 + Math.sin(t * 0.35) * 0.55;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    const beam = ctx.createLinearGradient(0, 0, -760, 0);
    beam.addColorStop(0, 'rgba(255,220,130,0.34)');
    beam.addColorStop(1, 'rgba(255,220,130,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(-760, -150);
    ctx.lineTo(-760, 150);
    ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    // Spill of light on the floor.
    ctx.fillStyle = 'rgba(255,205,110,0.10)';
    ellipse(ctx, cx, 622, 210, 20);
    ctx.fill();
  }
  ctx.restore();
}

function drawKeyHook(ctx, state, t) {
  const hx = 1172;
  const hy = 252;
  ctx.save();
  ctx.fillStyle = '#8a6a2f';
  ctx.fillRect(hx - 26, hy - 34, 52, 8);
  ellipse(ctx, hx, hy - 26, 5, 5);
  ctx.fill();
  ctx.strokeStyle = '#6e5222';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(hx, hy - 12, 10, 0.3, Math.PI * 1.2);
  ctx.stroke();
  if (!state.keyTaken) {
    const sway = Math.sin(t * 0.9) * 0.06;
    drawKey(ctx, hx - 2, hy + 6, 1.1, Math.PI / 2 + sway);
  }
  ctx.restore();
}

/** A soft pulsing outline that marks the hotspot the player should try next. */
function drawHintGlow(ctx, id, t) {
  const h = HOTSPOTS[id];
  if (!h) return;
  const pulse = 0.35 + Math.sin(t * 2.4) * 0.18;
  ctx.save();
  ctx.strokeStyle = `rgba(255,205,110,${pulse})`;
  ctx.lineWidth = 3;
  ctx.shadowColor = 'rgba(255,190,80,0.9)';
  ctx.shadowBlur = 18;
  ctx.beginPath();
  if (h.kind === 'circle') ctx.arc(h.cx, h.cy, h.r + 4, 0, Math.PI * 2);
  else if (h.kind === 'ellipse') ctx.ellipse(h.cx, h.cy, h.rx + 5, h.ry + 5, 0, 0, Math.PI * 2);
  else rr(ctx, h.x - 4, h.y - 4, h.w + 8, h.h + 8, 8);
  ctx.stroke();
  ctx.restore();
}

function drawHoverGlow(ctx, id) {
  const h = HOTSPOTS[id];
  if (!h) return;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,225,150,0.95)';
  ctx.lineWidth = 3;
  ctx.shadowColor = 'rgba(255,210,100,1)';
  ctx.shadowBlur = 16;
  ctx.beginPath();
  if (h.kind === 'circle') ctx.arc(h.cx, h.cy, h.r + 2, 0, Math.PI * 2);
  else if (h.kind === 'ellipse') ctx.ellipse(h.cx, h.cy, h.rx + 3, h.ry + 3, 0, 0, Math.PI * 2);
  else rr(ctx, h.x - 2, h.y - 2, h.w + 4, h.h + 4, 8);
  ctx.stroke();
  ctx.restore();
}

/**
 * Paints the whole scene. `state` carries the puzzle flags, `t` is seconds
 * of scene time, `hoverId` the hotspot under the mouse (or null), and
 * `hintId` the hotspot the game is gently nudging the player toward.
 */
export function drawScene(ctx, state, t, hoverId, hintId) {
  drawWall(ctx, state.lit, t);
  drawWindow(ctx, t, state.lit);
  drawPainting(ctx);
  drawCabinet(ctx, state, t);
  drawDesk(ctx, t);
  drawRug(ctx);
  drawLamp(ctx, state, t);
  drawKeyHook(ctx, state, t);
  drawLantern(ctx, t, state.lit);
  if (hintId && !state.lit) drawHintGlow(ctx, hintId, t);
  if (hoverId) drawHoverGlow(ctx, hoverId);

  // Vignette: the room is lamplit, the corners stay dark.
  const v = ctx.createRadialGradient(640, 320, 260, 640, 320, 780);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, state.lit ? 'rgba(10,6,0,0.28)' : 'rgba(0,0,0,0.5)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, SCENE.w, SCENE.h);
}

/** True when the point (x, y) in scene coordinates falls inside hotspot `id`. */
export function hotspotAt(id, x, y) {
  const h = HOTSPOTS[id];
  if (!h) return false;
  if (h.kind === 'circle') {
    const dx = x - h.cx;
    const dy = y - h.cy;
    return dx * dx + dy * dy <= h.r * h.r;
  }
  if (h.kind === 'ellipse') {
    const dx = (x - h.cx) / h.rx;
    const dy = (y - h.cy) / h.ry;
    return dx * dx + dy * dy <= 1;
  }
  return x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h;
}
