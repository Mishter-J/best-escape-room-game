// room.js — draws the whole escape room in a single frame on canvas:
// moonlit window, the three-moons painting (the clue in plain sight),
// the stopped clock, bookshelf, desk, rug, fern, vent, and the door
// carrying all three locks. State changes show in the room itself:
// lifted rug corner, open vent and drawer, padlock shackle sprung,
// keypad lamp green, dial plate lit, and the door swinging open.

const W = 1280;
const H = 720;

function rect(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

function roundRect(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function line(ctx, x1, y1, x2, y2, stroke, width = 2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.stroke();
}

function label(ctx, text, x, y, { size = 15, color = "#e8ddc4", align = "center", italic = false } = {}) {
  ctx.font = `${italic ? "italic " : ""}${size}px Georgia, serif`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

function drawWallsAndFloor(ctx) {
  const wall = ctx.createLinearGradient(0, 0, 0, 540);
  wall.addColorStop(0, "#2c3448");
  wall.addColorStop(0.65, "#232b3e");
  wall.addColorStop(1, "#1b2130");
  rect(ctx, 0, 0, W, 540, wall);
  // damask wallpaper diamonds, barely there
  ctx.fillStyle = "rgba(210,190,140,0.055)";
  for (let row = 0; row < 9; row += 1) {
    for (let col = 0; col < 22; col += 1) {
      const x = col * 62 + (row % 2) * 31;
      const y = 34 + row * 58;
      ctx.beginPath();
      ctx.moveTo(x, y - 9); ctx.lineTo(x + 7, y); ctx.lineTo(x, y + 9); ctx.lineTo(x - 7, y);
      ctx.closePath(); ctx.fill();
    }
  }
  // wainscot + skirting
  rect(ctx, 0, 452, W, 88, "#2a2016");
  rect(ctx, 0, 452, W, 7, "#4a3822");
  for (let x = 26; x < W; x += 118) {
    ctx.strokeStyle = "rgba(0,0,0,0.4)"; ctx.lineWidth = 3;
    ctx.strokeRect(x, 472, 92, 52);
    ctx.strokeStyle = "rgba(220,190,130,0.13)"; ctx.lineWidth = 1;
    ctx.strokeRect(x + 3, 475, 86, 46);
  }
  // floorboards in perspective
  const floor = ctx.createLinearGradient(0, 540, 0, H);
  floor.addColorStop(0, "#3a2a18");
  floor.addColorStop(1, "#191006");
  rect(ctx, 0, 540, W, H - 540, floor);
  for (let i = -6; i <= 14; i += 1) {
    line(ctx, 640 + i * 52, 540, 640 + i * 150, H, "rgba(0,0,0,0.45)", 2);
  }
  for (let i = 0; i < 5; i += 1) {
    const y = 556 + i * i * 9 + i * 14;
    line(ctx, 0, y, W, y, "rgba(0,0,0,0.35)", 2);
  }
}

function drawWindow(ctx, t) {
  roundRect(ctx, 52, 74, 196, 272, 6, "#171d2b");
  const sky = ctx.createLinearGradient(0, 84, 0, 336);
  sky.addColorStop(0, "#101a33"); sky.addColorStop(1, "#27365c");
  rect(ctx, 64, 86, 172, 248, sky);
  // stars, fixed so the room is the same every visit
  ctx.fillStyle = "rgba(255,246,214,0.85)";
  const stars = [[84, 112], [120, 96], [205, 118], [222, 168], [92, 190], [150, 150], [196, 96], [110, 250], [216, 262], [80, 300]];
  for (const [x, y] of stars) ctx.fillRect(x, y, 2, 2);
  circle(ctx, 188, 132, 27, "#f4ead0");
  circle(ctx, 176, 124, 24, "#1a2745");
  // rooftops
  ctx.fillStyle = "#0c1220";
  ctx.beginPath();
  ctx.moveTo(64, 334); ctx.lineTo(64, 292); ctx.lineTo(112, 268); ctx.lineTo(158, 292);
  ctx.lineTo(158, 306); ctx.lineTo(196, 284); ctx.lineTo(236, 306); ctx.lineTo(236, 334);
  ctx.closePath(); ctx.fill();
  rect(ctx, 128, 300, 9, 12, "#ffd98a");
  rect(ctx, 204, 312, 8, 10, "#ffca6a");
  // frame + muntins
  ctx.strokeStyle = "#4a3822"; ctx.lineWidth = 10; ctx.strokeRect(57, 79, 186, 262);
  line(ctx, 150, 86, 150, 334, "#4a3822", 6);
  line(ctx, 64, 210, 236, 210, "#4a3822", 6);
  // moonlight beam across the floor
  const beam = ctx.createLinearGradient(90, 330, 620, 660);
  beam.addColorStop(0, "rgba(190,205,255,0.16)");
  beam.addColorStop(1, "rgba(190,205,255,0)");
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(70, 336); ctx.lineTo(232, 336); ctx.lineTo(660, 672); ctx.lineTo(300, 672);
  ctx.closePath(); ctx.fill();
  // dust motes drifting in the beam
  ctx.fillStyle = "rgba(230,235,255,0.5)";
  for (let i = 0; i < 26; i += 1) {
    const x = 120 + ((i * 173 + t * 9) % 430);
    const y = 350 + ((i * 97 + t * 5) % 280);
    ctx.fillRect(x, y, 2, 2);
  }
}

function drawMoon(ctx, x, y, r, kind, color) {
  if (kind === "full") { circle(ctx, x, y, r, color); return; }
  if (kind === "half") {
    circle(ctx, x, y, r, "rgba(240,226,188,0.22)");
    ctx.beginPath(); ctx.arc(x, y, r, -Math.PI / 2, Math.PI / 2); ctx.closePath();
    ctx.fillStyle = color; ctx.fill();
    return;
  }
  circle(ctx, x, y, r, color);
  circle(ctx, x + r * 0.72, y - r * 0.22, r * 0.88, "#1d2742");
}

function drawPainting(ctx, state) {
  roundRect(ctx, 286, 80, 272, 186, 4, "#6b5322");
  roundRect(ctx, 296, 90, 252, 166, 3, "#a8842f");
  const sky = ctx.createLinearGradient(0, 98, 0, 248);
  sky.addColorStop(0, "#141e38"); sky.addColorStop(1, "#2c3a5e");
  rect(ctx, 304, 98, 236, 150, sky);
  ctx.fillStyle = "rgba(255,246,214,0.8)";
  const stars = [[326, 118], [392, 108], [452, 120], [512, 112], [348, 206], [500, 214], [422, 196]];
  for (const [x, y] of stars) ctx.fillRect(x, y, 2, 2);
  // the clue in plain sight: crescent, full, half — left to right
  drawMoon(ctx, 364, 158, 30, "crescent", "#f0dfae");
  drawMoon(ctx, 422, 146, 34, "full", "#f6ead0");
  drawMoon(ctx, 482, 158, 30, "half", "#f0dfae");
  // hill + a tiny house with one lit window
  ctx.fillStyle = "#101827";
  ctx.beginPath();
  ctx.moveTo(304, 248); ctx.quadraticCurveTo(422, 196, 540, 248); ctx.closePath(); ctx.fill();
  rect(ctx, 408, 216, 26, 20, "#0a0f1a");
  ctx.beginPath(); ctx.moveTo(404, 216); ctx.lineTo(421, 202); ctx.lineTo(438, 216); ctx.closePath();
  ctx.fillStyle = "#0a0f1a"; ctx.fill();
  rect(ctx, 417, 224, 8, 9, "#ffd98a");
  // brass plaque
  roundRect(ctx, 372, 252, 100, 16, 3, "#8a7440");
  label(ctx, state.found.paintingRead ? "“Three moons, in order”" : "three moons", 422, 260, { size: 11, color: "#241a08", italic: true });
}

function drawVent(ctx, state) {
  roundRect(ctx, 352, 318, 104, 66, 5, "#39404e");
  ctx.strokeStyle = "#59627400"; ctx.strokeRect(352, 318, 104, 66);
  if (state.found.ventOpen) {
    rect(ctx, 360, 326, 88, 50, "#05070b");
    label(ctx, "empty now", 404, 351, { size: 12, color: "#5d6a80", italic: true });
    // the grille leans against the wall below, screws beside it
    ctx.save();
    ctx.translate(366, 392); ctx.rotate(-0.1);
    roundRect(ctx, 0, 0, 76, 46, 5, "rgba(80,90,108,0.95)");
    for (let i = 0; i < 3; i += 1) rect(ctx, 8, 8 + i * 12, 60, 5, "#232a36");
    ctx.restore();
    circle(ctx, 452, 428, 3, "#9aa4b4");
    circle(ctx, 462, 434, 3, "#9aa4b4");
  } else {
    for (let i = 0; i < 4; i += 1) rect(ctx, 362, 328 + i * 13, 84, 6, "#20262f");
    for (const [x, y] of [[362, 328], [446, 328], [362, 374], [446, 374]]) {
      circle(ctx, x, y, 5, "#9aa4b4");
      line(ctx, x - 3, y, x + 3, y, "#39404e", 2);
    }
  }
}

function drawClock(ctx, state, t) {
  const x = 592; const w = 118;
  roundRect(ctx, x, 62, w, 402, 8, "#33220f");
  roundRect(ctx, x + 6, 68, w - 12, 390, 6, "#4a3016");
  ctx.beginPath();
  ctx.moveTo(x - 4, 74); ctx.lineTo(x + w / 2, 34); ctx.lineTo(x + w + 4, 74); ctx.closePath();
  ctx.fillStyle = "#33220f"; ctx.fill();
  circle(ctx, x + w / 2, 44, 8, "#c9a75a");
  // face
  circle(ctx, x + w / 2, 132, 47, "#8a7440");
  circle(ctx, x + w / 2, 132, 42, "#efe3c2");
  const numerals = ["XII", "III", "VI", "IX"];
  label(ctx, numerals[0], x + w / 2, 102, { size: 13, color: "#3a2c12" });
  label(ctx, numerals[1], x + w / 2 + 30, 132, { size: 13, color: "#3a2c12" });
  label(ctx, numerals[2], x + w / 2, 163, { size: 13, color: "#3a2c12" });
  label(ctx, numerals[3], x + w / 2 - 30, 132, { size: 13, color: "#3a2c12" });
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    line(ctx, x + w / 2 + Math.sin(a) * 36, 132 - Math.cos(a) * 36,
      x + w / 2 + Math.sin(a) * 40, 132 - Math.cos(a) * 40, "#6b5322", 2);
  }
  // hands stopped at 7:14 — the moment she left
  const hourA = ((7 + 14 / 60) / 12) * Math.PI * 2;
  const minA = (14 / 60) * Math.PI * 2;
  line(ctx, x + w / 2, 132, x + w / 2 + Math.sin(hourA) * 24, 132 - Math.cos(hourA) * 24, "#241a08", 5);
  line(ctx, x + w / 2, 132, x + w / 2 + Math.sin(minA) * 34, 132 - Math.cos(minA) * 34, "#241a08", 3);
  circle(ctx, x + w / 2, 132, 4, "#8a7440");
  if (state.found.clockRead) label(ctx, "7:14", x + w / 2, 196, { size: 15, color: "#ffd98a" });
  // glass case + still pendulum (it stopped with her leaving)
  roundRect(ctx, x + 16, 214, w - 32, 218, 5, "rgba(14,18,28,0.88)");
  ctx.strokeStyle = "rgba(200,215,255,0.28)"; ctx.lineWidth = 2;
  ctx.strokeRect(x + 16, 214, w - 32, 218);
  const sway = state.phase === "escaped" ? Math.sin(t * 2.2) * 0.16 : 0.1;
  const px = x + w / 2 + Math.sin(sway) * 150;
  line(ctx, x + w / 2, 222, px, 372, "#c9a75a", 3);
  circle(ctx, px, 388, 21, "#c9a75a");
  circle(ctx, px - 6, 380, 7, "#ffe9b0");
  if (!state.found.brassKey) {
    // a glint behind the pendulum bob
    const glint = 0.55 + 0.45 * Math.sin(t * 3);
    ctx.fillStyle = `rgba(255,217,138,${glint})`;
    ctx.beginPath();
    const gx = x + w / 2 + 26; const gy = 352;
    ctx.moveTo(gx, gy - 9); ctx.lineTo(gx + 3, gy - 3); ctx.lineTo(gx + 9, gy);
    ctx.lineTo(gx + 3, gy + 3); ctx.lineTo(gx, gy + 9); ctx.lineTo(gx - 3, gy + 3);
    ctx.lineTo(gx - 9, gy); ctx.lineTo(gx - 3, gy - 3); ctx.closePath(); ctx.fill();
  }
  roundRect(ctx, x - 6, 456, w + 12, 16, 4, "#241708");
}

const BOOK_SPINES = [
  ["#6e2f28", "TIDES"], ["#2f4a3a", "MOONS"], ["#31456e", "GEARS"], ["#5e4a1e", "BELLS"],
  ["#4a2f52", "NIGHT"], ["#274b52", "ESCAPES"], ["#713d1e", "KEYS"], ["#3d3d3d", "TIME"],
];

function drawBookshelf(ctx, state) {
  roundRect(ctx, 732, 96, 178, 348, 6, "#2c1e0e");
  for (let shelf = 0; shelf < 3; shelf += 1) {
    const top = 112 + shelf * 112;
    rect(ctx, 744, top, 154, 92, "#1c1308");
    let bx = 750;
    for (let i = 0; i < 6; i += 1) {
      const [color, title] = BOOK_SPINES[(shelf * 6 + i) % BOOK_SPINES.length];
      const bw = 19 + ((shelf * 7 + i * 5) % 7);
      const bh = 74 + ((i * 11 + shelf * 3) % 14);
      const lean = shelf === 1 && i === 3;
      ctx.save();
      if (lean) { ctx.translate(bx + bw / 2, top + 92); ctx.rotate(0.13); ctx.translate(-bw / 2, -bh); }
      else ctx.translate(bx, top + 92 - bh);
      rect(ctx, 0, 0, bw, bh, color);
      rect(ctx, 2, 6, bw - 4, 2, "rgba(255,233,176,0.55)");
      rect(ctx, 2, bh - 10, bw - 4, 2, "rgba(255,233,176,0.55)");
      ctx.save();
      ctx.translate(bw / 2 + 3, bh / 2); ctx.rotate(-Math.PI / 2);
      label(ctx, title, 0, 0, { size: 9, color: "rgba(255,240,205,0.85)" });
      ctx.restore();
      ctx.restore();
      bx += bw + 4;
    }
    rect(ctx, 738, top + 92, 166, 10, "#4a3016");
  }
  if (state.found.bookRead) {
    roundRect(ctx, 806, 238, 58, 15, 3, "#f0e2bc");
    label(ctx, "page 19", 835, 246, { size: 11, color: "#4a3016" });
  }
}

function drawDesk(ctx, state, t) {
  // top + body
  roundRect(ctx, 84, 428, 348, 20, 4, "#54391c");
  rect(ctx, 96, 448, 324, 88, "#3a2812");
  // drawer
  const open = state.found.drawerOpen;
  roundRect(ctx, 138, 468, 196, 58, 5, open ? "#241708" : "#4a3016");
  ctx.strokeStyle = "#8a7440"; ctx.lineWidth = 2; ctx.strokeRect(146, 476, 180, 42);
  if (open) {
    rect(ctx, 150, 492, 172, 26, "#120b04");
    roundRect(ctx, 196, 486, 80, 30, 3, "#e8ddc4");
    label(ctx, "a note", 236, 501, { size: 12, color: "#4a3016", italic: true });
  } else {
    circle(ctx, 236, 497, 7, "#c9a75a");
    circle(ctx, 236, 497, 3, "#241a08");
  }
  rect(ctx, 356, 468, 52, 58, "#33220f");
  for (const lx of [104, 396]) rect(ctx, lx, 536, 14, 26, "#241708");
  // papers, inkwell, a stopped pocket watch
  ctx.save(); ctx.translate(150, 420); ctx.rotate(-0.06);
  rect(ctx, 0, 0, 92, 12, "#e8ddc4"); rect(ctx, 8, 3, 70, 2, "#9b8c66"); rect(ctx, 8, 7, 52, 2, "#9b8c66");
  ctx.restore();
  circle(ctx, 292, 420, 13, "#c9a75a");
  circle(ctx, 292, 420, 10, "#efe3c2");
  line(ctx, 292, 420, 292, 413, "#241a08", 2);
  line(ctx, 292, 420, 297, 423, "#241a08", 2);
  drawCandle(ctx, state, t);
}

function drawCandle(ctx, state, t) {
  const x = 394;
  roundRect(ctx, x - 14, 424, 28, 7, 3, "#8a7440");
  rect(ctx, x - 7, 392, 14, 34, "#efe3c2");
  rect(ctx, x - 7, 392, 5, 34, "#d8c491");
  if (!state.candleLit) {
    line(ctx, x, 392, x + 3, 382, "rgba(180,180,180,0.6)", 2);
    return;
  }
  const flicker = Math.sin(t * 11) * 1.6 + Math.sin(t * 23) * 0.9;
  const glow = ctx.createRadialGradient(x, 378, 4, x, 378, 150);
  glow.addColorStop(0, "rgba(255,190,90,0.34)");
  glow.addColorStop(1, "rgba(255,190,90,0)");
  circle(ctx, x, 378, 150, glow);
  ctx.beginPath();
  ctx.ellipse(x + flicker * 0.4, 380, 6, 13 + flicker, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#ffb84d"; ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x + flicker * 0.4, 384, 3, 7, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#fff3d4"; ctx.fill();
}

function drawPlant(ctx, state) {
  const x = 510;
  ctx.strokeStyle = "#2f5a34"; ctx.lineWidth = 4; ctx.lineCap = "round";
  for (let i = 0; i < 9; i += 1) {
    const a = -Math.PI / 2 + (i - 4) * 0.34;
    const len = 74 - Math.abs(i - 4) * 7;
    ctx.beginPath();
    ctx.moveTo(x, 452);
    ctx.quadraticCurveTo(x + Math.cos(a) * len * 0.6, 452 + Math.sin(a) * len * 0.8,
      x + Math.cos(a) * len, 452 + Math.sin(a) * len + 16);
    ctx.stroke();
    circle(ctx, x + Math.cos(a) * len, 452 + Math.sin(a) * len + 16, 7, i % 2 ? "#3a6e40" : "#2f5a34");
  }
  ctx.beginPath();
  ctx.moveTo(x - 34, 452); ctx.lineTo(x + 34, 452); ctx.lineTo(x + 25, 508); ctx.lineTo(x - 25, 508);
  ctx.closePath(); ctx.fillStyle = "#8a4a2c"; ctx.fill();
  roundRect(ctx, x - 38, 440, 76, 16, 4, "#a55a34");
  if (!state.found.tinyKey) {
    const glint = 0.5 + 0.5 * Math.sin(performance.now() / 420);
    ctx.fillStyle = `rgba(255,233,176,${glint})`;
    circle(ctx, x - 20, 446, 3, ctx.fillStyle);
  }
}

function drawRug(ctx, state) {
  ctx.beginPath();
  ctx.moveTo(470, 560); ctx.lineTo(826, 560); ctx.lineTo(886, 646); ctx.lineTo(408, 646);
  ctx.closePath(); ctx.fillStyle = "#5e2430"; ctx.fill();
  ctx.beginPath();
  ctx.moveTo(492, 572); ctx.lineTo(804, 572); ctx.lineTo(852, 634); ctx.lineTo(442, 634);
  ctx.closePath(); ctx.fillStyle = "#71303e"; ctx.fill();
  ctx.strokeStyle = "rgba(255,217,138,0.5)"; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(516, 584); ctx.lineTo(782, 584); ctx.lineTo(820, 624); ctx.lineTo(476, 624);
  ctx.closePath(); ctx.stroke();
  label(ctx, "☾  ●  ◐", 648, 604, { size: 19, color: "rgba(255,233,176,0.4)" });
  if (state.found.screwdriver) {
    // corner left folded back where the screwdriver lay
    ctx.beginPath();
    ctx.moveTo(408, 646); ctx.lineTo(486, 646); ctx.lineTo(452, 596);
    ctx.closePath(); ctx.fillStyle = "#8a4452"; ctx.fill();
    label(ctx, "folded back", 452, 634, { size: 11, color: "rgba(255,233,176,0.75)", italic: true });
  } else {
    ctx.beginPath();
    ctx.moveTo(408, 646); ctx.lineTo(452, 646); ctx.lineTo(436, 618);
    ctx.closePath(); ctx.fillStyle = "#7d3947"; ctx.fill();
  }
}

function drawPadlock(ctx, state) {
  const x = 1005; const y = 330;
  ctx.strokeStyle = "#b8bec9"; ctx.lineWidth = 9;
  ctx.beginPath();
  if (state.locks.padlock) ctx.arc(x, y - 6, 21, Math.PI * 0.95, Math.PI * 2.15);
  else ctx.arc(x, y - 4, 21, Math.PI, Math.PI * 2);
  ctx.stroke();
  roundRect(ctx, x - 31, y - 6, 62, 54, 9, "#c9a75a");
  roundRect(ctx, x - 31, y - 6, 62, 14, 7, "#e3c37a");
  circle(ctx, x, y + 18, 8, "#241a08");
  rect(ctx, x - 3, y + 20, 6, 13, "#241a08");
  label(ctx, "I", x, y + 64, { size: 16, color: state.locks.padlock ? "#9fe8a8" : "#ffd98a" });
  if (state.locks.padlock) label(ctx, "open", x, y - 44, { size: 13, color: "#9fe8a8", italic: true });
}

function drawKeypadPlate(ctx, state) {
  const x = 1072; const y = 196;
  roundRect(ctx, x, y, 104, 128, 10, "#22262e");
  ctx.strokeStyle = "#596274"; ctx.lineWidth = 2; ctx.strokeRect(x + 3, y + 3, 98, 122);
  roundRect(ctx, x + 14, y + 12, 76, 26, 5, state.locks.keypad ? "#12351c" : "#0a140c");
  label(ctx, state.locks.keypad ? "OPEN" : "• • • • • •", x + 52, y + 26,
    { size: state.locks.keypad ? 15 : 13, color: state.locks.keypad ? "#9fe8a8" : "#5d8a68" });
  for (let r = 0; r < 4; r += 1) {
    for (let c = 0; c < 3; c += 1) {
      roundRect(ctx, x + 16 + c * 26, y + 48 + r * 18, 20, 13, 3, "#3d434f");
    }
  }
  circle(ctx, x + 88, y + 16, 5, state.locks.keypad ? "#51e07a" : "#c94f3d");
  label(ctx, "II", x + 52, y + 142, { size: 16, color: state.locks.keypad ? "#9fe8a8" : "#ffd98a" });
}

function drawDialPlate(ctx, state) {
  const x = 1062; const y = 356;
  roundRect(ctx, x, y, 124, 82, 10, "#3a2d13");
  ctx.strokeStyle = "#c9a75a"; ctx.lineWidth = 2; ctx.strokeRect(x + 3, y + 3, 118, 76);
  const glyphs = { crescent: "☾", full: "●", half: "◐", star: "★", eye: "◉", key: "⚷" };
  state.dials.forEach((symbol, i) => {
    const cx = x + 26 + i * 38;
    circle(ctx, cx, y + 38, 16, "#6b5322");
    circle(ctx, cx, y + 38, 13, "#2c2312");
    label(ctx, glyphs[symbol], cx, y + 39, { size: 17, color: state.locks.dials ? "#9fe8a8" : "#ffe9b0" });
  });
  label(ctx, "III", x + 62, y + 96, { size: 16, color: state.locks.dials ? "#9fe8a8" : "#ffd98a" });
  if (state.locks.dials) label(ctx, "the moons agree", x + 62, y - 14, { size: 12, color: "#9fe8a8", italic: true });
}

function drawDoor(ctx, state) {
  const x = 958; const y = 54; const w = 252; const h = 482;
  roundRect(ctx, x - 12, y - 12, w + 24, h + 18, 8, "#1c1308");
  // light beyond the door grows as it opens
  if (state.doorOpenAmount > 0) {
    const glow = ctx.createLinearGradient(x, y, x + w, y);
    glow.addColorStop(0, "rgba(255,233,176,0.95)");
    glow.addColorStop(1, "rgba(255,190,90,0.55)");
    rect(ctx, x, y, w, h, glow);
    label(ctx, "morning", x + w / 2, y + 120, { size: 22, color: "#7a5a1e", italic: true });
  }
  const swing = state.doorOpenAmount * 0.82;
  ctx.save();
  ctx.translate(x + w, y);
  ctx.transform(1 - swing, swing * 0.06, 0, 1, 0, 0);
  ctx.translate(-w, 0);
  const wood = ctx.createLinearGradient(0, 0, w, 0);
  wood.addColorStop(0, "#4a3016"); wood.addColorStop(0.5, "#5e3f1e"); wood.addColorStop(1, "#3a2812");
  rect(ctx, 0, 0, w, h, wood);
  for (const py of [26, 196, 366]) {
    ctx.strokeStyle = "rgba(0,0,0,0.5)"; ctx.lineWidth = 4;
    ctx.strokeRect(24, py, w - 48, 138);
    ctx.strokeStyle = "rgba(255,220,160,0.14)"; ctx.lineWidth = 2;
    ctx.strokeRect(30, py + 6, w - 60, 126);
  }
  for (let i = 1; i < 5; i += 1) line(ctx, i * (w / 5), 0, i * (w / 5), h, "rgba(0,0,0,0.28)", 2);
  // handle + keyhole escutcheon
  circle(ctx, 34, 268, 15, "#c9a75a");
  circle(ctx, 34, 268, 9, "#8a7440");
  ctx.restore();
  if (state.doorOpenAmount < 0.4) {
    drawPadlock(ctx, state);
    drawKeypadPlate(ctx, state);
    drawDialPlate(ctx, state);
  }
  rect(ctx, x - 18, y + h + 4, w + 36, 12, "#241708");
}

export function drawRoom(ctx, state, t, hover) {
  ctx.clearRect(0, 0, W, H);
  drawWallsAndFloor(ctx);
  drawWindow(ctx, t);
  drawPainting(ctx, state);
  drawVent(ctx, state);
  drawClock(ctx, state, t);
  drawBookshelf(ctx, state);
  drawRug(ctx, state);
  drawDesk(ctx, state, t);
  drawPlant(ctx, state);
  drawDoor(ctx, state);
  // candlelight / darkness grade
  const shade = ctx.createRadialGradient(640, 340, 240, 640, 380, 880);
  shade.addColorStop(0, "rgba(0,0,0,0)");
  shade.addColorStop(1, state.candleLit ? "rgba(2,3,8,0.52)" : "rgba(2,3,8,0.78)");
  rect(ctx, 0, 0, W, H, shade);
  if (hover && state.phase === "playing") {
    ctx.strokeStyle = "rgba(255,217,138,0.85)";
    ctx.lineWidth = 2.5;
    ctx.setLineDash([7, 5]);
    ctx.strokeRect(hover.x + 2, hover.y + 2, hover.w - 4, hover.h - 4);
    ctx.setLineDash([]);
  }
}
