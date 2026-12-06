// All the art: one painted cottage scene, drawn in code — no images, no assets.
// The scene is laid out at 1280 x 800 and scaled to the window. The window with
// the stormy sea is the focal point; the warm lantern answers it when it is lit.
import { HOTSPOTS } from './scene.js';
import { INVENTORY_ITEMS, STRIP, slotRect, PLAY_AGAIN } from './inventory.js';

const W = 1280;
const H = 800;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line !== '') lines.push(line);
  return lines;
}

function drawWallAndFloor(ctx, state) {
  // Stone wall, cool blue-grey; warm floorboards below.
  const wall = ctx.createLinearGradient(0, 0, 0, 560);
  wall.addColorStop(0, '#2c3550');
  wall.addColorStop(1, '#3a4158');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, 560);
  // Stone courses.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (let y = 70; y < 560; y += 70) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  for (let row = 0; row < 8; row += 1) {
    const off = row % 2 === 0 ? 0 : 90;
    for (let x = off; x < W; x += 180) {
      ctx.beginPath(); ctx.moveTo(x, row * 70); ctx.lineTo(x, row * 70 + 70); ctx.stroke();
    }
  }
  // Floorboards.
  const floor = ctx.createLinearGradient(0, 560, 0, H);
  floor.addColorStop(0, '#6b4a2f');
  floor.addColorStop(1, '#4a2f1d');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 560, W, H - 560);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  for (let y = 590; y < H; y += 42) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  // Rug under the cat, the warm heart of the room.
  ctx.fillStyle = '#7a2e2e';
  rr(ctx, 220, 612, 320, 96, 18);
  ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 4;
  rr(ctx, 234, 624, 292, 72, 12);
  ctx.stroke();
}

function drawWindow(ctx, state) {
  const lit = state.flags.lit;
  // Arched window frame, the focal point.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(380, 400);
  ctx.lineTo(380, 200);
  ctx.arc(540, 200, 160, Math.PI, 0);
  ctx.lineTo(700, 400);
  ctx.closePath();
  ctx.clip();
  // Storm sky and sea.
  const sky = ctx.createLinearGradient(0, 60, 0, 400);
  sky.addColorStop(0, lit ? '#3d4a6b' : '#232c44');
  sky.addColorStop(0.55, '#31405e');
  sky.addColorStop(0.56, '#1d2f33');
  sky.addColorStop(1, '#16211f');
  ctx.fillStyle = sky;
  ctx.fillRect(360, 40, 360, 380);
  // Moon, dim behind cloud until the lamp is lit.
  ctx.fillStyle = lit ? 'rgba(240,220,170,0.9)' : 'rgba(200,205,220,0.35)';
  ctx.beginPath(); ctx.arc(650, 130, 26, 0, Math.PI * 2); ctx.fill();
  // Sea waves.
  ctx.strokeStyle = 'rgba(180,200,210,0.5)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i += 1) {
    const y = 268 + i * 32;
    ctx.beginPath();
    for (let x = 380; x <= 700; x += 20) {
      const yy = y + Math.sin((x + state.time * 40 + i * 40) / 34) * 5;
      if (x === 380) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // The ship: a dark silhouette feeling for the rocks. When the lamp is lit it
  // turns toward the light and rides higher in the water.
  const shipX = lit ? 470 : 560;
  const shipY = lit ? 296 : 306;
  const tilt = lit ? -0.1 : 0.08;
  ctx.save();
  ctx.translate(shipX, shipY);
  ctx.rotate(tilt);
  ctx.fillStyle = '#0d1117';
  ctx.beginPath();
  ctx.moveTo(-58, 0); ctx.lineTo(58, 0); ctx.lineTo(40, 22); ctx.lineTo(-40, 22); ctx.closePath(); ctx.fill();
  ctx.fillRect(-6, -52, 5, 52);
  ctx.beginPath(); ctx.moveTo(0, -50); ctx.lineTo(34, -14); ctx.lineTo(0, -14); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-2, -44); ctx.lineTo(-30, -12); ctx.lineTo(-2, -12); ctx.closePath(); ctx.fill();
  ctx.restore();
  if (lit) {
    // A warm path of light on the water, leading the ship home.
    ctx.fillStyle = 'rgba(255,190,90,0.25)';
    ctx.beginPath();
    ctx.moveTo(500, 330); ctx.lineTo(620, 330); ctx.lineTo(660, 400); ctx.lineTo(470, 400); ctx.closePath(); ctx.fill();
  }
  // Rain on the glass.
  ctx.strokeStyle = 'rgba(190,210,230,0.45)';
  ctx.lineWidth = 2;
  for (const drop of state.rain) {
    const y = 80 + ((drop.y - 80 + state.time * drop.speed) % 320);
    ctx.beginPath(); ctx.moveTo(drop.x, y); ctx.lineTo(drop.x - 3, y + drop.len); ctx.stroke();
  }
  ctx.restore();
  // Frame and mullions.
  ctx.strokeStyle = '#1c1410';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(380, 400); ctx.lineTo(380, 200);
  ctx.arc(540, 200, 160, Math.PI, 0);
  ctx.lineTo(700, 400);
  ctx.closePath(); ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(540, 44); ctx.lineTo(540, 400); ctx.moveTo(380, 240); ctx.lineTo(700, 240); ctx.stroke();
  // Sill.
  ctx.fillStyle = '#241a12';
  ctx.fillRect(360, 396, 360, 16);
}

function drawDoor(ctx) {
  ctx.fillStyle = '#3d2a1a';
  rr(ctx, 60, 380, 160, 180, 10);
  ctx.fill();
  ctx.strokeStyle = '#241a12';
  ctx.lineWidth = 5;
  rr(ctx, 60, 380, 160, 180, 10);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(140, 390); ctx.lineTo(140, 550); ctx.stroke();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath(); ctx.arc(196, 478, 7, 0, Math.PI * 2); ctx.fill();
  // A small sign: stairs up to the lamp room.
  ctx.fillStyle = '#e8d9b0';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('LAMP ROOM', 140, 416);
}

function drawCoat(ctx, state) {
  // The old coat on its hook, matches in its pocket.
  ctx.strokeStyle = '#241a12';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(120, 176); ctx.lineTo(120, 196); ctx.stroke();
  ctx.fillStyle = '#5a3a5e';
  ctx.beginPath();
  ctx.moveTo(120, 196);
  ctx.lineTo(84, 220); ctx.lineTo(76, 400); ctx.lineTo(164, 400); ctx.lineTo(156, 220);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#4a2f4e';
  ctx.beginPath(); ctx.moveTo(84, 220); ctx.lineTo(60, 330); ctx.lineTo(76, 336); ctx.lineTo(92, 250); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(156, 220); ctx.lineTo(180, 330); ctx.lineTo(164, 336); ctx.lineTo(148, 250); ctx.closePath(); ctx.fill();
  if (!state.flags.matchesTaken) {
    // The matchbox, peeking from the pocket.
    ctx.fillStyle = '#c8442c';
    rr(ctx, 108, 306, 40, 28, 3);
    ctx.fill();
    ctx.fillStyle = '#f2e3c2';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('MATCH', 128, 324);
  }
}

function drawShelf(ctx, state) {
  ctx.fillStyle = '#3d2a1a';
  ctx.fillRect(1060, 226, 200, 14);
  ctx.fillStyle = '#241a12';
  ctx.fillRect(1072, 240, 10, 18);
  ctx.fillRect(1238, 240, 10, 18);
  if (!state.flags.oilTaken) drawOilCan(ctx, 1172, 196, 1);
  // A jar and a book, for company.
  ctx.fillStyle = '#7a8a99';
  rr(ctx, 1090, 192, 26, 34, 4); ctx.fill();
  ctx.fillStyle = '#8a3a2a';
  ctx.fillRect(1210, 188, 34, 38);
  ctx.fillStyle = '#e8d9b0';
  ctx.fillRect(1210, 188, 34, 8);
}

function drawOilCan(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#c9973f';
  ctx.beginPath(); ctx.moveTo(-22, 6); ctx.lineTo(18, 6); ctx.lineTo(18, -18); ctx.lineTo(-18, -18); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(18, -12); ctx.lineTo(34, -26); ctx.lineTo(38, -20); ctx.lineTo(22, -2); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#8a6a1e';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(-20, -6, 12, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#8a6a1e';
  ctx.fillRect(-6, -26, 12, 10);
  ctx.restore();
}

function drawTableAndLantern(ctx, state) {
  // Table.
  ctx.fillStyle = '#4a2f1d';
  ctx.fillRect(760, 440, 320, 16);
  ctx.fillRect(780, 456, 18, 104);
  ctx.fillRect(1042, 456, 18, 104);
  // A logbook and a mug on the table.
  ctx.fillStyle = '#e8d9b0';
  ctx.save(); ctx.translate(800, 428); ctx.rotate(-0.06); ctx.fillRect(0, 0, 64, 10); ctx.restore();
  ctx.fillStyle = '#3a6a8a';
  ctx.fillRect(1020, 408, 26, 32);
  drawLantern(ctx, state);
}

function drawLantern(ctx, state) {
  const x = 920;
  const y = 372;
  const lit = state.flags.lit;
  if (lit) {
    // The glow that answers the storm.
    const flicker = 1 + Math.sin(state.time * 7) * 0.04 + Math.sin(state.time * 13) * 0.03;
    const glow = ctx.createRadialGradient(x, y, 10, x, y, 260 * flicker);
    glow.addColorStop(0, 'rgba(255,200,100,0.55)');
    glow.addColorStop(0.5, 'rgba(255,170,70,0.18)');
    glow.addColorStop(1, 'rgba(255,170,70,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x, y, 260 * flicker, 0, Math.PI * 2); ctx.fill();
  }
  // Brass frame and glass.
  ctx.fillStyle = '#2a2018';
  ctx.fillRect(x - 34, y - 58, 68, 8);
  ctx.fillRect(x - 34, y + 50, 68, 8);
  ctx.fillStyle = '#c9973f';
  ctx.fillRect(x - 6, y - 72, 12, 16);
  ctx.beginPath(); ctx.arc(x, y - 74, 12, Math.PI, 0); ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = lit ? 'rgba(255,220,140,0.9)' : 'rgba(160,180,200,0.35)';
  ctx.fillRect(x - 28, y - 50, 56, 100);
  ctx.strokeStyle = '#8a6a1e';
  ctx.lineWidth = 4;
  ctx.strokeRect(x - 34, y - 58, 68, 116);
  ctx.beginPath(); ctx.moveTo(x, y - 58); ctx.lineTo(x, y + 58); ctx.stroke();
  if (lit) {
    // The flame.
    const fl = 1 + Math.sin(state.time * 9) * 0.12;
    ctx.fillStyle = '#ffb63d';
    ctx.beginPath();
    ctx.moveTo(x, y + 26);
    ctx.quadraticCurveTo(x - 12 * fl, y + 2, x, y - 26 * fl);
    ctx.quadraticCurveTo(x + 12 * fl, y + 2, x, y + 26);
    ctx.fill();
    ctx.fillStyle = '#fff3c2';
    ctx.beginPath();
    ctx.moveTo(x, y + 22);
    ctx.quadraticCurveTo(x - 6, y + 6, x, y - 12);
    ctx.quadraticCurveTo(x + 6, y + 6, x, y + 22);
    ctx.fill();
  } else if (state.flags.oilIn) {
    // Oil in, waiting for a flame: the wick shows dark and ready.
    ctx.fillStyle = '#2a2018';
    ctx.fillRect(x - 4, y + 18, 8, 32);
  }
}

// ---- characters ----

function drawCat(ctx, state) {
  const x = 372;
  const y = 652;
  // Cushion.
  ctx.fillStyle = '#4a6a8a';
  ctx.beginPath(); ctx.ellipse(x, y + 26, 96, 26, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5a7a9a';
  ctx.beginPath(); ctx.ellipse(x, y + 20, 88, 20, 0, 0, Math.PI * 2); ctx.fill();
  // Curled orange tabby, one good eye.
  ctx.fillStyle = '#d98a3d';
  ctx.beginPath(); ctx.ellipse(x, y, 78, 34, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#a85e1e';
  ctx.lineWidth = 4;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath(); ctx.moveTo(x + i * 22, y - 30); ctx.lineTo(x + i * 22, y - 8); ctx.stroke();
  }
  // Head, resting on his paws.
  ctx.fillStyle = '#e89a4d';
  ctx.beginPath(); ctx.arc(x + 58, y - 12, 30, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + 38, y - 34); ctx.lineTo(x + 44, y - 52); ctx.lineTo(x + 54, y - 36); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + 66, y - 38); ctx.lineTo(x + 74, y - 54); ctx.lineTo(x + 80, y - 36); ctx.closePath(); ctx.fill();
  // The one good eye: open and watching, or a happy shut curve when the lamp is lit.
  ctx.strokeStyle = '#2a2018';
  ctx.lineWidth = 3;
  if (state.flags.lit) {
    ctx.beginPath(); ctx.arc(x + 62, y - 16, 7, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.arc(x + 64, y - 16, 5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#c25a6a';
  ctx.beginPath(); ctx.moveTo(x + 84, y - 6); ctx.lineTo(x + 90, y - 6); ctx.lineTo(x + 87, y - 1); ctx.closePath(); ctx.fill();
  // Tail, curled around.
  ctx.strokeStyle = '#d98a3d';
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x - 40, y + 8, 34, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke();
  ctx.lineCap = 'butt';
}

function drawPip(ctx, state) {
  const p = state.pip;
  const x = p.x;
  const bob = p.walking ? Math.abs(Math.sin(p.bob)) * 4 : 0;
  const y = p.y - bob;
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(x, p.y + 4, 26, 6, 0, 0, Math.PI * 2); ctx.fill();
  // Legs, stepping when he walks.
  const step = p.walking ? Math.sin(p.bob) * 10 : 0;
  ctx.strokeStyle = '#2e2a33';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 6, y - 34); ctx.lineTo(x - 8 + step, y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 6, y - 34); ctx.lineTo(x + 8 - step, y); ctx.stroke();
  ctx.lineCap = 'butt';
  // Blue keeper's coat, the silhouette that reads at a glance.
  ctx.fillStyle = '#2f5d8a';
  ctx.beginPath();
  ctx.moveTo(x - 20, y - 30);
  ctx.quadraticCurveTo(x - 24, y - 66, x, y - 68);
  ctx.quadraticCurveTo(x + 24, y - 66, x + 20, y - 30);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(x - 20, y - 34, 40, 5);
  // Arms.
  ctx.strokeStyle = '#2f5d8a';
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(x - 16, y - 58); ctx.lineTo(x - 26, y - 34); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 16, y - 58); ctx.lineTo(x + 26, y - 34); ctx.stroke();
  // Head, hair, and the yellow scarf.
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath(); ctx.arc(x, y - 80, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2a1a';
  ctx.beginPath(); ctx.arc(x, y - 84, 15, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2c230';
  ctx.fillRect(x - 14, y - 70, 28, 7);
  ctx.fillRect(x - 12, y - 64, 8, 16);
  // Eyes, looking where he walks.
  ctx.fillStyle = '#2a2018';
  ctx.beginPath(); ctx.arc(x - 5 + p.face * 2, y - 82, 2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 5 + p.face * 2, y - 82, 2, 0, Math.PI * 2); ctx.fill();
}

// ---- markers, speech, strip, win ----

function drawSparkle(ctx, x, y, size, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.quadraticCurveTo(x, y, x + size, y);
  ctx.quadraticCurveTo(x, y, x, y + size);
  ctx.quadraticCurveTo(x, y, x - size, y);
  ctx.quadraticCurveTo(x, y, x, y - size);
  ctx.fill();
  ctx.restore();
}

function drawHotspotMarkers(ctx, state) {
  const t = state.time;
  for (const spot of HOTSPOTS) {
    const taken =
      (spot.id === 'oilcan' && state.flags.oilTaken) ||
      (spot.id === 'matches' && state.flags.matchesTaken);
    if (taken) continue;
    const isHover = state.hover === spot.id;
    const isFocus = HOTSPOTS[state.focusIndex] && HOTSPOTS[state.focusIndex].id === spot.id;
    const isFlash = state.flashId === spot.id && state.flashT > 0;
    // A small golden sparkle, always on, so every hotspot looks usable.
    const pulse = 0.65 + Math.sin(t * 3 + spot.x) * 0.25;
    drawSparkle(ctx, spot.x + spot.r * 0.55, spot.y - spot.r * 0.55, 9, pulse);
    if (isHover || isFocus || isFlash) {
      ctx.strokeStyle = isFlash ? 'rgba(255,215,106,0.95)' : 'rgba(255,215,106,0.75)';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.beginPath(); ctx.arc(spot.x, spot.y, spot.r + 4, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    }
    if (isHover) {
      ctx.fillStyle = 'rgba(16,20,32,0.9)';
      ctx.font = 'bold 15px Georgia, serif';
      const text = spot.hint;
      const w = ctx.measureText(text).width + 24;
      const bx = Math.max(8, Math.min(W - w - 8, spot.x - w / 2));
      const by = spot.y - spot.r - 42;
      rr(ctx, bx, by, w, 30, 8);
      ctx.fill();
      ctx.fillStyle = '#ffe9a8';
      ctx.textAlign = 'center';
      ctx.fillText(text, bx + w / 2, by + 20);
    }
  }
}

function drawSpeechBubble(ctx, state) {
  const text = state.catLine;
  ctx.font = '16px Georgia, serif';
  const lines = wrapText(ctx, text, 300);
  const w = 324;
  const h = lines.length * 21 + 22;
  const x = 430;
  const y = 500;
  ctx.fillStyle = 'rgba(250,244,226,0.97)';
  rr(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = '#2a2018';
  ctx.lineWidth = 2;
  rr(ctx, x, y, w, h, 12);
  ctx.stroke();
  // Tail pointing down at Biscuit.
  ctx.fillStyle = 'rgba(250,244,226,0.97)';
  ctx.beginPath(); ctx.moveTo(x + 30, y + h - 2); ctx.lineTo(x + 8, y + h + 26); ctx.lineTo(x + 58, y + h - 2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2a2018';
  ctx.textAlign = 'left';
  lines.forEach((line, i) => ctx.fillText(line, x + 14, y + 26 + i * 21));
}

function drawNarration(ctx, state) {
  ctx.fillStyle = 'rgba(10,14,24,0.72)';
  ctx.fillRect(0, 690, W, 28);
  ctx.fillStyle = '#e8dcc0';
  ctx.font = 'italic 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.narration, W / 2, 709);
}

function drawInventoryStrip(ctx, state) {
  ctx.fillStyle = '#1a2233';
  ctx.fillRect(0, STRIP.y - 6, W, STRIP.height + 12);
  // Two slots: what Pip carries, both usable in the story. Icon on top, name below.
  for (let i = 0; i < 2; i += 1) {
    const r = slotRect(i);
    const item = state.inventory[i];
    ctx.fillStyle = '#28304a';
    rr(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.strokeStyle = state.selected === i ? '#ffd76a' : 'rgba(232,220,192,0.4)';
    ctx.lineWidth = state.selected === i ? 3 : 1.5;
    rr(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.stroke();
    if (item === 'oil') drawOilCan(ctx, r.x + r.w / 2, r.y + 24, 0.7);
    if (item === 'matches') {
      ctx.fillStyle = '#c8442c';
      rr(ctx, r.x + 28, r.y + 10, 40, 24, 3); ctx.fill();
      ctx.fillStyle = '#f2e3c2';
      ctx.font = 'bold 10px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('MATCH', r.x + 48, r.y + 26);
    }
    ctx.textAlign = 'center';
    if (item) {
      ctx.fillStyle = '#e8dcc0';
      ctx.font = 'bold 12px Georgia, serif';
      ctx.fillText(INVENTORY_ITEMS[item].name, r.x + r.w / 2, r.y + 52);
    } else {
      ctx.fillStyle = '#5a6a8a';
      ctx.font = 'italic 13px Georgia, serif';
      ctx.fillText('empty', r.x + r.w / 2, r.y + 52);
    }
  }
  // The carried item, named at the right of the strip.
  ctx.fillStyle = '#9aa5bd';
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'right';
  const held = state.selected !== null ? INVENTORY_ITEMS[state.inventory[state.selected]].name : 'nothing';
  ctx.fillText(`Carrying: ${held}  ·  Tab: choose hotspot  ·  1/2: carry item`, W - 24, STRIP.y + 36);
}

function drawWinOverlay(ctx, state) {
  if (!state.flags.won) return;
  const since = state.time - state.flags.winAt;
  if (since < 0.9) return;
  const alpha = Math.min(1, (since - 0.9) / 0.6);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = 'rgba(10,14,24,0.55)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 52px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE LIGHT IS BACK', W / 2, 340);
  ctx.fillStyle = '#f2e9d2';
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText('The ship turns for home, safe at last.', W / 2, 392);
  ctx.font = '17px Georgia, serif';
  ctx.fillText('Pip relit the lantern. Biscuit approves. The coast is safe tonight.', W / 2, 428);
  ctx.fillStyle = '#2f5d8a';
  rr(ctx, PLAY_AGAIN.x, PLAY_AGAIN.y, PLAY_AGAIN.w, PLAY_AGAIN.h, 10);
  ctx.fill();
  ctx.strokeStyle = '#ffd76a';
  ctx.lineWidth = 2;
  rr(ctx, PLAY_AGAIN.x, PLAY_AGAIN.y, PLAY_AGAIN.w, PLAY_AGAIN.h, 10);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('Play again', W / 2, PLAY_AGAIN.y + 36);
  ctx.restore();
}

// ---- the frame ----

/** Draw one whole frame of the game. */
export function drawGame(ctx, state) {
  ctx.clearRect(0, 0, W, H);
  drawWallAndFloor(ctx, state);
  drawWindow(ctx, state);
  drawDoor(ctx);
  drawCoat(ctx, state);
  drawShelf(ctx, state);
  drawTableAndLantern(ctx, state);
  drawCat(ctx, state);
  drawPip(ctx, state);
  drawHotspotMarkers(ctx, state);
  drawSpeechBubble(ctx, state);
  drawNarration(ctx, state);
  drawInventoryStrip(ctx, state);
  drawWinOverlay(ctx, state);
}
