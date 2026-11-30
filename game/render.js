// render.js — the INKWAKE look: dense cream/parchment panels with dark navy
// headers, big bold condensed titles in yellow with a dark outline, teal sea,
// warm orange/peach sky, mini-map, compass, dotted counts, numbered stat
// boxes, bottom button bars. Every number readable, no empty space, no text
// overlapping. Draws the four shot layouts and the live game.
(function () {
  'use strict';

  var W = 1280, H = 480;
  var CREAM = '#f2e7c6', EDGE = '#8a7a52', NAVY = '#0e2a3f', GOLD = '#d9a441';
  var AMBER = '#ffb52e', TITLE_Y = '#ffd23e', INK = '#2b2118', PAPER = '#f6efdc';
  var GREEN = '#3f7a4a', RED = '#c0392b';

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function panel(ctx, x, y, w, h) {
    ctx.fillStyle = CREAM;
    rr(ctx, x, y, w, h, 4); ctx.fill();
    ctx.strokeStyle = EDGE; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = 'rgba(138,122,82,0.5)'; ctx.lineWidth = 1;
    rr(ctx, x + 3, y + 3, w - 6, h - 6, 3); ctx.stroke();
  }

  function headerBar(ctx, x, y, w, text, size) {
    ctx.fillStyle = NAVY;
    rr(ctx, x, y, w, size + 10, 3); ctx.fill();
    ctx.fillStyle = TITLE_Y;
    ctx.font = 'bold ' + size + 'px Arial, Helvetica, sans-serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(text, x + 8, y + (size + 10) / 2 + 1);
  }

  function bigTitle(ctx, x, y, text, size) {
    ctx.save();
    ctx.font = 'bold ' + size + 'px Arial, Helvetica, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = size / 6; ctx.strokeStyle = NAVY; ctx.lineJoin = 'round';
    ctx.strokeText(text, x, y);
    ctx.fillStyle = TITLE_Y;
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  function subTitle(ctx, x, y, text, size) {
    ctx.save();
    ctx.font = 'bold ' + size + 'px Arial, Helvetica, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = NAVY;
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  // Dotted leader between a label and its value, INKWAKE style.
  function dottedRow(ctx, x, y, w, label, value, labelColor, valueColor, size) {
    size = size || 12;
    ctx.save();
    ctx.font = 'bold ' + size + 'px Arial, Helvetica, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = labelColor || INK;
    ctx.textAlign = 'left';
    ctx.fillText(label, x, y);
    const lw = ctx.measureText(label).width;
    ctx.fillStyle = valueColor || INK;
    ctx.textAlign = 'right';
    ctx.fillText(value, x + w, y);
    const vw = ctx.measureText(value).width;
    const x0 = x + lw + 4, x1 = x + w - vw - 4;
    ctx.fillStyle = '#8a7a52';
    for (let dx = x0; dx < x1; dx += 6) { ctx.fillRect(dx, y - 1, 2, 2); }
    ctx.restore();
  }

  function button(ctx, x, y, w, h, text, fill, fg, size) {
    ctx.fillStyle = fill;
    rr(ctx, x, y, w, h, 3); ctx.fill();
    ctx.strokeStyle = 'rgba(20,16,10,0.55)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = fg || '#f2ead8';
    ctx.font = 'bold ' + (size || 12) + 'px Arial, Helvetica, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, x + w / 2, y + h / 2 + 1);
  }

  function statBox(ctx, x, y, w, h, num, label, accent) {
    ctx.fillStyle = PAPER;
    rr(ctx, x, y, w, h, 3); ctx.fill();
    ctx.strokeStyle = EDGE; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = accent || NAVY;
    ctx.font = 'bold ' + Math.floor(h * 0.42) + 'px Arial, Helvetica, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(num, x + w / 2, y + h * 0.34);
    ctx.fillStyle = INK;
    ctx.font = 'bold ' + Math.max(9, Math.floor(h * 0.24)) + 'px Arial, Helvetica, sans-serif';
    ctx.fillText(label, x + w / 2, y + h * 0.76);
  }

  function bar(ctx, x, y, w, h, frac, fill, bg) {
    ctx.fillStyle = bg || 'rgba(5,22,40,0.85)';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, w * Math.max(0, Math.min(1, frac)), h);
    ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  }

  function topStrip(ctx, state) {
    ctx.fillStyle = NAVY;
    ctx.fillRect(0, 0, W, 30);
    ctx.fillStyle = GOLD;
    ctx.fillRect(0, 30, W, 2);
    ctx.font = 'bold 13px Arial, Helvetica, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#f2ead8';
    ctx.textAlign = 'left';
    ctx.fillText('VOYAGE DAY ' + state.day + '  ·  ' + state.bells + ' BELLS', 12, 16);
    ctx.textAlign = 'center';
    ctx.fillText('RANK 19 OF 75', W / 2, 16);
    ctx.textAlign = 'right';
    ctx.fillStyle = AMBER;
    ctx.fillText('GOLD ' + state.gold, W - 12, 16);
    ctx.fillStyle = '#f2ead8';
    ctx.textAlign = 'left';
  }

  function bottomStrip(ctx, text) {
    ctx.fillStyle = NAVY;
    ctx.fillRect(0, H - 26, W, 26);
    ctx.fillStyle = GOLD;
    ctx.fillRect(0, H - 28, W, 2);
    ctx.fillStyle = '#f2ead8';
    ctx.font = 'bold 12px Arial, Helvetica, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, W / 2, H - 12);
  }

  function miniMap(ctx, x, y, w, h, seaName, inked, total, ships) {
    panel(ctx, x, y, w, h);
    headerBar(ctx, x + 4, y + 4, w - 8, 'CHART', 11);
    const gx = x + 10, gy = y + 26, gw = w - 20, gh = h - 52;
    ctx.fillStyle = '#cfe3d8';
    ctx.fillRect(gx, gy, gw, gh);
    ctx.strokeStyle = 'rgba(14,42,63,0.35)'; ctx.lineWidth = 1;
    for (let i = 1; i < 8; i++) {
      ctx.beginPath(); ctx.moveTo(gx + (gw * i) / 8, gy); ctx.lineTo(gx + (gw * i) / 8, gy + gh); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(gx, gy + (gh * i) / 8); ctx.lineTo(gx + gw, gy + (gh * i) / 8); ctx.stroke();
    }
    const cells = [[1, 2], [2, 2], [3, 3], [4, 2], [2, 4], [5, 4], [1, 5], [3, 5], [6, 3], [4, 6], [2, 6]];
    ctx.fillStyle = 'rgba(14,42,63,0.55)';
    for (const [cx, cy] of cells) ctx.fillRect(gx + (cx * gw) / 8 + 1, gy + (cy * gh) / 8 + 1, gw / 8 - 2, gh / 8 - 2);
    for (const sh of ships || []) {
      ctx.fillStyle = sh.color || RED;
      ctx.beginPath(); ctx.arc(gx + sh.fx * gw, gy + sh.fy * gh, 3.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = INK;
    ctx.font = 'bold 10px Arial, Helvetica, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(seaName + ' · ' + inked + '/' + total + ' INKED', x + w / 2, y + h - 11);
  }

  function compassPanel(ctx, x, y, w, h, windDir, windKts, reach, glass) {
    panel(ctx, x, y, w, h);
    headerBar(ctx, x + 4, y + 4, w - 8, 'COMPASS', 11);
    const cx = x + 34, cy = y + 58, r = 24;
    ctx.fillStyle = PAPER;
    ctx.beginPath(); ctx.arc(cx, cy, r + 4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = EDGE; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = NAVY;
    ctx.beginPath();
    ctx.moveTo(cx, cy - r); ctx.lineTo(cx + 5, cy + 4); ctx.lineTo(cx - 5, cy + 4);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = RED;
    ctx.beginPath();
    ctx.moveTo(cx, cy + r); ctx.lineTo(cx + 5, cy - 4); ctx.lineTo(cx - 5, cy - 4);
    ctx.closePath(); ctx.fill();
    ctx.font = 'bold 10px Arial, Helvetica, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = INK;
    ctx.fillText('N', cx, cy - r - 9);
    ctx.fillText('S', cx, cy + r + 9);
    ctx.fillText('E', cx + r + 9, cy);
    ctx.fillText('W', cx - r - 9, cy);
    ctx.textAlign = 'left';
    ctx.font = 'bold 10px Arial, Helvetica, sans-serif';
    ctx.fillText('WIND ' + windDir + ' ' + windKts + ' KTS', x + 66, y + 34);
    ctx.fillText(reach, x + 66, y + 52);
    ctx.fillText('GLASS ' + glass, x + 66, y + 70);
    ctx.fillStyle = '#8a7a52';
    ctx.fillRect(x + 66, y + 80, w - 76, 1);
    ctx.fillStyle = INK;
    ctx.font = 'bold 10px Arial, Helvetica, sans-serif';
    ctx.fillText('CLEAR SKIES', x + 66, y + 94);
  }

  function crewPanel(ctx, x, y, w, h, state) {
    panel(ctx, x, y, w, h);
    headerBar(ctx, x + 4, y + 4, w - 8, 'CREW · ' + Crew.totalHands(state) + ' HANDS', 11);
    dottedRow(ctx, x + 10, y + 34, w - 20, 'GUNNERS', String(state.crew.gunners), INK, INK, 12);
    dottedRow(ctx, x + 10, y + 54, w - 20, 'SAILORS', String(state.crew.sailors), INK, INK, 12);
    dottedRow(ctx, x + 10, y + 74, w - 20, 'CARPENTERS', String(state.crew.carpenters), INK, INK, 12);
    ctx.fillStyle = '#8a7a52';
    ctx.fillRect(x + 10, y + 88, w - 20, 1);
    ctx.fillStyle = INK;
    ctx.font = 'bold 11px Arial, Helvetica, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('ALL STATIONS MANNED', x + w / 2, y + h - 10);
  }

  function cargoPanel(ctx, x, y, w, h, state) {
    panel(ctx, x, y, w, h);
    headerBar(ctx, x + 4, y + 4, w - 8, 'CARGO · ' + Crew.cargoTonnes(state) + '/' + Crew.HOLD_LIMIT + ' T', 11);
    dottedRow(ctx, x + 10, y + 34, w - 20, 'SEA SALT', state.cargo.salt + ' T', INK, INK, 12);
    dottedRow(ctx, x + 10, y + 54, w - 20, 'DARK RUM', state.cargo.rum + ' T', INK, INK, 12);
    dottedRow(ctx, x + 10, y + 74, w - 20, 'POWDER KEGS', state.cargo.powder + ' T', INK, INK, 12);
    dottedRow(ctx, x + 10, y + 94, w - 20, 'SUNKEN RELICS', state.cargo.relics + ' T', INK, INK, 12);
    ctx.fillStyle = INK;
    ctx.font = 'bold 11px Arial, Helvetica, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('HOLD ' + Crew.cargoTonnes(state) + ' OF ' + Crew.HOLD_LIMIT + ' TONS', x + w / 2, y + h - 10);
  }

  function gunsPanel(ctx, x, y, w, h, state, reloadFrac, hull, maxHull, sailFrac, crewFrac) {
    panel(ctx, x, y, w, h);
    headerBar(ctx, x + 4, y + 4, w - 8, 'GUNS · CHAIN SHOT', 11);
    const ready = reloadFrac >= 1;
    ctx.font = 'bold 12px Arial, Helvetica, sans-serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = ready ? GREEN : INK;
    ctx.fillText('PORT GUNS — ' + (ready ? 'READY' : 'LOADING ' + Math.round(reloadFrac * 100) + '%'), x + 10, y + 32);
    ctx.fillStyle = INK;
    ctx.fillText('STARBOARD GUNS — ' + (ready ? 'READY' : 'LOADING ' + Math.round(reloadFrac * 100) + '%'), x + 10, y + 50);
    dottedRow(ctx, x + 10, y + 70, w - 20, 'HULL', hull + '/' + maxHull, INK, INK, 12);
    bar(ctx, x + 10, y + 78, w - 20, 7, hull / maxHull, hull / maxHull > 0.5 ? '#58c96b' : hull / maxHull > 0.25 ? AMBER : RED);
    dottedRow(ctx, x + 10, y + 92, w - 20, 'SAILS', Math.round(sailFrac * 100) + '%', INK, INK, 12);
    bar(ctx, x + 10, y + 100, w - 20, 7, sailFrac, '#2f7fb8');
    ctx.fillStyle = '#5a4a32';
    ctx.font = 'bold 11px Arial, Helvetica, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('RELOAD 0.6s · POWDER 24 · CREW ' + Math.round(crewFrac * 100) + '%', x + w / 2, y + h - 10);
  }

  // ---- ship presets (our palettes: Kestrel teal/blue, Red Eel crimson,
  // Black Tide black-violet, Storm Gale sun-yellow) ----
  function kestrel(x, y, s, facing, heel, crew) {
    return {
      x, y, s, facing, heel: heel || 0, kind: 'sloop',
      hull: '#9a6a33', hullDark: '#6e4a22', hullLight: '#c08d4e', trim: '#e8c33a',
      sail: '#2f7fb8', sailLight: '#8ec9ee', sailDark: '#1d5a86', flag: '#2f7fb8',
      crew: crew || [
        { dx: -88, shirt: '#2c4a7c', hat: 'tricorn', pose: 'helm' },
        { dx: -30, shirt: '#c0392b', hat: 'bandana', pose: 'haul' },
        { dx: 78, shirt: '#3f7a4a', hat: 'straw', pose: 'gun' },
      ],
    };
  }
  function redEel(x, y, s, facing, heel, crew, opts) {
    const o = opts || {};
    return {
      x, y, s, facing, heel: heel || 0, kind: 'sloop', crippled: !!o.crippled, struck: !!o.struck,
      hull: '#4a2c1c', hullDark: '#33200f', hullLight: '#6b4128', trim: '#e8a33a',
      sail: '#c0392b', sailLight: '#e87a6a', sailDark: '#7e241a', flag: '#1d2733',
      crew: crew || [
        { dx: -88, shirt: '#3a3d44', hat: 'cap', pose: 'helm' },
        { dx: -30, shirt: '#8a7a52', hat: 'bandana', pose: 'haul' },
        { dx: 78, shirt: '#c0392b', hat: 'straw', pose: 'gun' },
      ],
    };
  }
  function blackTide(x, y, s, facing, heel, crew) {
    return {
      x, y, s, facing, heel: heel || 0, kind: 'galleon',
      hull: '#3a3d44', hullDark: '#26282c', hullLight: '#55595f', trim: '#e8c33a',
      sail: '#3a2c5a', sailLight: '#6a5a9a', sailDark: '#221a38', flag: '#6a5a9a',
      crew: crew || [
        { dx: -88, shirt: '#6a5a9a', hat: 'tricorn', pose: 'helm' },
        { dx: -30, shirt: '#3a3d44', hat: 'bandana', pose: 'haul' },
      ],
    };
  }
  function stormGale(x, y, s, facing, heel, crew) {
    return {
      x, y, s, facing, heel: heel || 0, kind: 'sloop',
      hull: '#a97c46', hullDark: '#7a5a30', hullLight: '#c99a5e', trim: '#ffd23e',
      sail: '#e6c23a', sailLight: '#f5dd7a', sailDark: '#b8931f', flag: '#c0392b',
      crew: crew || [
        { dx: -88, shirt: '#e6c23a', hat: 'straw', pose: 'helm' },
        { dx: 78, shirt: '#2c4a7c', hat: 'cap', pose: 'look' },
      ],
    };
  }

  // ================= SHOT 1 — BROADSIDE! =================
  function drawShot1(ctx, state) {
    Sea.drawSky(ctx, 640, 48);
    Sea.drawSea(ctx);
    Sea.drawSeaTexture(ctx, 0.6, 11);
    topStrip(ctx, state);
    Sea.drawSaltquay(ctx, 215, 205, 0.9);
    Sea.seaLabel(ctx, 215, 163, 'SALTQUAY');
    Sea.drawWreck(ctx, 500, 300, 0.8);
    Sea.seaLabel(ctx, 520, 345, 'MERIDIAN WRECK');
    Sea.drawReef(ctx, 1150, 300, 0.85);
    Sea.seaLabel(ctx, 1150, 336, 'SHATTER REEF');
    Sea.drawSquall(ctx, 920, 215, 34);
    Sea.seaLabel(ctx, 920, 173, 'SQUALL');
    Sea.drawWhirlpool(ctx, 740, 405, 30);
    Sea.seaLabel(ctx, 740, 436, 'WHIRLPOOL');
    bigTitle(ctx, 640, 62, 'BROADSIDE!', 46);
    subTitle(ctx, 640, 94, 'THE RED EEL OFF TREASURE ISLE — CHAIN SHOT AWAY', 13);
    ctx.fillStyle = NAVY;
    rr(ctx, 290, 104, 700, 24, 4); ctx.fill();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = AMBER;
    ctx.font = 'bold 12px Arial, Helvetica, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('COMMISSION: LETTER 3 OF 6 — SINK THE RED EEL · 4 DAYS LEFT', 640, 116);
    miniMap(ctx, 8, 132, 150, 108, 'SALT SEA', 11, 64, [
      { fx: 0.3, fy: 0.55, color: '#2f7fb8' }, { fx: 0.62, fy: 0.5, color: '#c0392b' }, { fx: 0.85, fy: 0.3, color: '#3a2c5a' },
    ]);
    compassPanel(ctx, 1122, 132, 150, 108, 'NE', 15, 'BEAM REACH', '30.1');
    Ships.drawShip(ctx, blackTide(1030, 190, 0.55, -1, 0.05));
    Sea.shipLabel(ctx, 1030, 150, 'BLACK TIDE', 160, 160);
    Ships.drawGorm(ctx, 650, 340, 0.42);
    Sea.shipLabel(ctx, 650, 286, 'GORM · DEPTH 42m');
    Ships.drawShip(ctx, redEel(380, 252, 0.9, 1, -0.03));
    Sea.shipLabel(ctx, 380, 196, 'RED EEL', 96, 160);
    Ships.drawShip(ctx, kestrel(800, 262, 0.95, -1, 0.04));
    Sea.shipLabel(ctx, 800, 196, 'KESTREL', 133, 160);
    Cannons.drawChainArc(ctx, 700, 235, 460, 240);
    Cannons.drawTargetRing(ctx, 380, 252, 46);
    Cannons.drawHitText(ctx, 500, 178, 'HIT! −18 HULL');
    Cannons.drawSmoke(ctx, 700, 232, 1.0, 7);
    Cannons.drawRangeTag(ctx, 580, 195, 'RANGE 212 YD');
    Cannons.drawPill(ctx, 720, 315, 'RELOADING 66%', '#f2ead8', 'rgba(5,22,40,0.9)');
    crewPanel(ctx, 8, 322, 210, 124, state);
    cargoPanel(ctx, 226, 322, 210, 124, state);
    gunsPanel(ctx, 844, 322, 428, 124, state, 0.66, 133, 160, 0.82, 1.0);
    bottomStrip(ctx, 'SLOOP · KESTREL — 2 OF 12 REFITS · OFFICERS: J. REEF · P. VOSS · T. OAK · E. MARSH');
  }

  // ================= SHOT 2 — PRIZE TAKEN! =================
  function drawShot2(ctx, state) {
    Sea.drawPeachSky(ctx, 640, 48);
    Sea.drawSea(ctx);
    Sea.drawSeaTexture(ctx, 0.5, 23);
    topStrip(ctx, state);
    bigTitle(ctx, 640, 62, 'PRIZE TAKEN!', 46);
    subTitle(ctx, 640, 94, 'THE RED EEL STRUCK HER COLOURS', 13);
    // Sea strip on the right: Kestrel alongside the struck Red Eel, Gorm.
    Sea.drawGreenIsle(ctx, 1110, 400, 0.7);
    Ships.drawShip(ctx, redEel(1060, 300, 0.62, 1, 0.05, [
      { dx: -88, shirt: '#3a3d44', hat: 'cap', pose: 'helm' },
    ], { struck: true, crippled: true }));
    Sea.shipLabel(ctx, 1060, 258, 'RED EEL · STRUCK', 0, 160);
    Ships.drawShip(ctx, kestrel(1180, 330, 0.55, -1, -0.04, [
      { dx: -30, shirt: '#c0392b', hat: 'bandana', pose: 'haul' },
    ]));
    Ships.drawGorm(ctx, 990, 405, 0.35);
    Sea.shipLabel(ctx, 990, 348, 'GORM · DEPTH 42m');
    ctx.strokeStyle = '#c9b18a'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(1110, 296); ctx.quadraticCurveTo(1130, 310, 1148, 318); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(1110, 306); ctx.quadraticCurveTo(1132, 318, 1150, 322); ctx.stroke();
    // THE PLUNDER table (left).
    panel(ctx, 8, 112, 320, 176);
    headerBar(ctx, 12, 116, 312, 'THE PLUNDER', 13);
    dottedRow(ctx, 20, 152, 296, 'SEA SALT · 6 T', '72 GOLD', INK, INK, 13);
    dottedRow(ctx, 20, 176, 296, 'DARK RUM · 5 T', '90 GOLD', INK, INK, 13);
    dottedRow(ctx, 20, 200, 296, 'POWDER KEGS · 7 T', '168 GOLD', INK, INK, 13);
    dottedRow(ctx, 20, 224, 296, 'SUNKEN RELICS · 1 T', '40 GOLD', INK, INK, 13);
    ctx.fillStyle = '#8a7a52'; ctx.fillRect(20, 238, 296, 1);
    dottedRow(ctx, 20, 262, 296, 'WORTH', '370 GOLD', NAVY, NAVY, 15);
    // COMMISSION DONE (left, below).
    panel(ctx, 8, 296, 320, 68);
    headerBar(ctx, 12, 300, 312, 'COMMISSION DONE', 13);
    ctx.fillStyle = INK;
    ctx.font = 'bold 12px Arial, Helvetica, sans-serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText('LETTER 3 OF 6 — SINK THE RED EEL', 20, 338);
    ctx.fillStyle = GREEN;
    ctx.fillText('PAID · +370 GOLD', 20, 356);
    // Faction standings (left, bottom).
    panel(ctx, 8, 372, 320, 68);
    headerBar(ctx, 12, 376, 312, 'FACTION STANDINGS', 13);
    ctx.font = 'bold 12px Arial, Helvetica, sans-serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = INK;
    ctx.fillText('ADMIRALTY', 20, 406);
    ctx.fillText('LEDGER COMPANY', 20, 419);
    ctx.fillText('FREE PORTS', 20, 432);
    ctx.textAlign = 'right';
    ctx.fillStyle = GREEN; ctx.fillText('FRIENDLY', 310, 406);
    ctx.fillStyle = INK; ctx.fillText('NEUTRAL', 310, 419);
    ctx.fillStyle = AMBER; ctx.fillText('WARY', 310, 432);
    // Stat boxes (middle top).
    const boxes = [
      ['7', 'BROADSIDES'], ['18', 'HITS'], ['212 YD', 'LONGEST HIT'],
    ];
    for (let i = 0; i < 3; i++) statBox(ctx, 344 + i * 200, 112, 192, 64, boxes[i][0], boxes[i][1]);
    // NOTORIETY panel (middle).
    panel(ctx, 344, 184, 592, 256);
    headerBar(ctx, 348, 188, 584, 'NOTORIETY', 13);
    const ranks = [
      ['TERROR OF THE SALT SEA', '800'], ['DREAD OF THE ROADS', '500'],
      ['INK CAPTAIN', '300'], ['SEA WOLF', '180'], ['CORSAIR', '90'],
      ['RAIDER', '40'], ['DECKHAND', '0'],
    ];
    for (let i = 0; i < ranks.length; i++) {
      const y = 224 + i * 30;
      const hi = ranks[i][0] === 'CORSAIR';
      if (hi) {
        ctx.fillStyle = 'rgba(217,164,65,0.35)';
        ctx.fillRect(352, y - 13, 576, 26);
      }
      dottedRow(ctx, 360, y, 560, ranks[i][0], ranks[i][1], hi ? NAVY : INK, hi ? NAVY : INK, 13);
    }
    // Buttons (right, below the sea strip).
    button(ctx, 952, 368, 150, 34, 'PLUNDER [ENTER]', NAVY, '#f2ead8', 13);
    button(ctx, 1110, 368, 80, 34, 'TAKE HER [T]', GREEN, '#f2ead8', 12);
    button(ctx, 1198, 368, 74, 34, 'SINK HER [K]', RED, '#f2ead8', 12);
    ctx.fillStyle = NAVY;
    ctx.font = 'bold 12px Arial, Helvetica, sans-serif';
    const gw = ctx.measureText('GOLD 652 · +140 FROM THE RED EEL').width + 20;
    rr(ctx, 1112 - gw / 2, 414, gw, 22, 4); ctx.fill();
    ctx.fillStyle = AMBER;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('GOLD 652 · +140 FROM THE RED EEL', 1112, 425);
    bottomStrip(ctx, 'VOYAGE: DAY 4 · 1 PRIZE · 11 SQUARES INKED · NOTORIETY 90 · CORSAIR');
  }

  // ================= SHOT 3 — PORT: SALTQUAY =================
  function drawShot3(ctx, state) {
    Sea.drawSky(ctx, 640, 48);
    Sea.drawSea(ctx);
    Sea.drawSeaTexture(ctx, 0.4, 31);
    topStrip(ctx, state);
    bigTitle(ctx, 640, 62, 'PORT: SALTQUAY', 44);
    subTitle(ctx, 640, 94, 'THE FREE PORT OF THE SALT SEA — ALL HANDS ASHORE', 13);
    // REFITS panel.
    panel(ctx, 8, 112, 400, 278);
    headerBar(ctx, 12, 116, 392, 'REFITS', 13);
    const tabs = ['HULL', 'RIG', 'GUNS', 'QUARTERS'];
    for (let i = 0; i < 4; i++) {
      const bx = 16 + i * 96;
      button(ctx, bx, 140, 88, 22, tabs[i], i === 2 ? '#e8a33a' : '#d9cdb0', i === 2 ? '#2b2118' : '#5a4a32', 11);
    }
    const refits = Crew.REFITS;
    for (let i = 0; i < 4; i++) {
      const r = refits[i], y = 176 + i * 48;
      ctx.fillStyle = INK;
      ctx.font = 'bold 12px Arial, Helvetica, sans-serif';
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText(r.name + ' · ' + r.price + ' GOLD', 16, y);
      ctx.font = 'bold 10px Arial, Helvetica, sans-serif';
      ctx.fillStyle = '#5a4a32';
      ctx.fillText(r.effect, 16, y + 14);
      ctx.fillText(r.drawback, 16, y + 26);
      button(ctx, 320, y - 10, 80, 22, r.fitted ? 'REMOVE' : 'FIT ' + r.price, r.fitted ? GREEN : NAVY, '#f2ead8', 11);
      if (i < 3) { ctx.fillStyle = '#8a7a52'; ctx.fillRect(16, y + 34, 384, 1); }
    }
    // YOUR SLOOP panel.
    panel(ctx, 416, 112, 448, 278);
    headerBar(ctx, 420, 116, 440, 'YOUR SLOOP · KESTREL', 13);
    Ships.drawShip(ctx, kestrel(640, 230, 0.62, 1, 0.02));
    dottedRow(ctx, 428, 276, 424, 'CARGO', '20/32 T · SALT 6 · RUM 5 · POWDER 7 · RELICS 2', INK, INK, 11);
    dottedRow(ctx, 428, 296, 424, 'COSTS', 'SAILS 40 · GUNS 55 · REPAIR 30', INK, INK, 11);
    dottedRow(ctx, 428, 316, 424, 'VICTUALS', 'FRESH · 12 DAYS', INK, INK, 11);
    dottedRow(ctx, 428, 336, 424, 'TRIM / RELOAD / PUMPS', 'EVEN · 0.6S · DRY', INK, INK, 11);
    ctx.fillStyle = '#8a7a52'; ctx.fillRect(428, 344, 424, 1);
    ctx.fillStyle = INK;
    ctx.font = 'bold 11px Arial, Helvetica, sans-serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText('OFFICERS', 428, 356);
    for (let i = 0; i < 4; i++) {
      const o = Crew.OFFICERS[i], ox = 428 + i * 108;
      ctx.fillStyle = o.color;
      rr(ctx, ox, 364, 100, 12, 2); ctx.fill();
      ctx.fillStyle = '#f2ead8';
      ctx.font = 'bold 9px Arial, Helvetica, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(o.role, ox + 50, 370);
      ctx.fillStyle = INK;
      ctx.font = 'bold 10px Arial, Helvetica, sans-serif';
      ctx.fillText(o.name, ox + 50, 384);
    }
    // SHIPYARD panel.
    panel(ctx, 872, 112, 400, 278);
    headerBar(ctx, 876, 116, 392, 'SHIPYARD', 13);
    const yards = Crew.SHIPYARD;
    for (let i = 0; i < 6; i++) {
      const sh = yards[i], y = 152 + i * 36;
      ctx.fillStyle = INK;
      ctx.font = 'bold 12px Arial, Helvetica, sans-serif';
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText(sh.name, 880, y);
      ctx.font = 'bold 10px Arial, Helvetica, sans-serif';
      ctx.fillStyle = '#5a4a32';
      ctx.fillText('SPEED ' + sh.speed + ' · GUNS ' + sh.guns + ' · HOLD ' + sh.hold, 980, y);
      const act = sh.action;
      button(ctx, 1176, y - 10, 88, 20, act, act === 'YOURS' ? GREEN : act === 'SWAP' ? '#e8a33a' : NAVY, act === 'SWAP' ? '#2b2118' : '#f2ead8', 10);
    }
    // Refits table strip.
    panel(ctx, 8, 396, 1264, 28);
    ctx.fillStyle = INK;
    ctx.font = 'bold 11px Arial, Helvetica, sans-serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText('REFITS FITTED 2 OF 12:  LONG NINES ✓ · FLINTLOCKS ✓ · COPPER BOTTOM · GUN TACKLES · SHOT GARLAND · STORM JIB · CHAIN PLATES · POWDER MAGAZINE · SAIL PLAN · CROW’S NEST · OAK KNEES · TILLER ROPE', 16, 410);
    // Bottom buttons.
    const btns = ['MARKET', 'CREW', 'SHIPYARD', 'REFITS', 'CHARTS', 'TAVERN'];
    for (let i = 0; i < 6; i++) button(ctx, 8 + i * 132, 430, 124, 22, btns[i], '#d9cdb0', '#2b2118', 12);
    button(ctx, 800, 430, 472, 22, 'SET SAIL [ENTER]', NAVY, AMBER, 13);
  }

  // ================= SHOT 4 — THE CHART OF THE SALT SEA =================
  function drawShot4(ctx, state) {
    Sea.drawSky(ctx, 640, 48);
    Sea.drawSea(ctx);
    Sea.drawSeaTexture(ctx, 0.4, 41);
    topStrip(ctx, state);
    bigTitle(ctx, 640, 62, 'THE CHART OF THE SALT SEA', 40);
    subTitle(ctx, 640, 94, 'ADMIRALTY FOLIO · CHARTED SEA & TRADE WINDS', 13);
    // Main parchment chart.
    panel(ctx, 8, 112, 940, 296);
    ctx.fillStyle = '#e9dcb8';
    rr(ctx, 12, 116, 932, 288, 3); ctx.fill();
    ctx.strokeStyle = 'rgba(14,42,63,0.3)'; ctx.lineWidth = 1;
    for (let x = 76; x < 944; x += 64) { ctx.beginPath(); ctx.moveTo(x, 116); ctx.lineTo(x, 404); ctx.stroke(); }
    for (let y = 180; y < 404; y += 64) { ctx.beginPath(); ctx.moveTo(12, y); ctx.lineTo(944, y); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(14,42,63,0.18)';
    ctx.beginPath(); ctx.arc(300, 260, 120, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(700, 240, 140, 0, Math.PI * 2); ctx.stroke();
    // Islands.
    Sea.drawSaltquay(ctx, 130, 260, 0.9);
    chartLabel(ctx, 130, 300, 'SALTQUAY');
    Sea.drawWreck(ctx, 330, 250, 0.85);
    chartLabel(ctx, 330, 288, 'WRECK OF THE MERIDIAN');
    Sea.drawReef(ctx, 540, 290, 0.9);
    chartLabel(ctx, 540, 330, 'SHATTER REEF');
    ctx.fillStyle = '#d9c08a';
    ctx.beginPath(); ctx.ellipse(790, 230, 62, 20, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#b8a06a';
    ctx.beginPath(); ctx.ellipse(790, 224, 50, 15, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5da24a';
    ctx.beginPath(); ctx.ellipse(778, 220, 16, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(806, 226, 12, 5, 0, 0, Math.PI * 2); ctx.fill();
    chartLabel(ctx, 790, 268, 'TREASURE ISLE');
    Sea.drawSquall(ctx, 440, 160, 26);
    chartLabel(ctx, 440, 134, 'SQUALL');
    Sea.drawWhirlpool(ctx, 660, 330, 24);
    chartLabel(ctx, 660, 366, 'WHIRLPOOL');
    // Trade-wind arrows.
    ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 2.4;
    windArrow(ctx, 200, 180, 280, 168);
    windArrow(ctx, 480, 350, 560, 336);
    windArrow(ctx, 700, 150, 780, 140);
    windArrow(ctx, 860, 300, 900, 260);
    // Route: Kestrel → waypoint → Treasure Isle.
    ctx.setLineDash([8, 6]);
    ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(130, 250); ctx.lineTo(430, 210); ctx.lineTo(790, 224); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#c0392b';
    ctx.beginPath(); ctx.arc(130, 250, 6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(430, 200); ctx.lineTo(440, 210); ctx.lineTo(430, 220); ctx.lineTo(420, 210);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8a6a3a';
    ctx.beginPath(); ctx.arc(790, 224, 7, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 1.5; ctx.stroke();
    // Compass roses on the chart.
    chartRose(ctx, 890, 150, 22);
    chartRose(ctx, 90, 370, 18);
    // Depth numbers.
    ctx.fillStyle = '#5a4a32';
    ctx.font = 'bold 11px Arial, Helvetica, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('14', 240, 200); ctx.fillText('21', 380, 320);
    ctx.fillText('9', 620, 180); ctx.fillText('16', 700, 300);
    ctx.fillText('7', 850, 340);
    // Annotations.
    chartNote(ctx, 330, 310, 'SALVAGE [E] 120g');
    chartNote(ctx, 790, 290, 'RUM SELLS HIGH · 18g');
    chartNote(ctx, 130, 330, 'SALT CHEAP HERE · 12g');
    chartNote(ctx, 540, 352, 'SHALLOWS · SLOW GOING');
    // Right panel: seas list.
    panel(ctx, 956, 112, 316, 296);
    headerBar(ctx, 960, 116, 308, 'SEAS OF THE SALT SEA', 13);
    const seas = [
      ['THE SALT SEA', 'SELLS RUM · BUYS SALT', 'SQUALLS OFF SHATTER REEF'],
      ['THE MERIDIAN DEEP', 'SELLS RELICS · BUYS POWDER', 'GORM HAUNTS THE DEEP'],
      ['THE SHALLOW ROADS', 'SELLS SALT · BUYS RUM', 'REEFS · SLOW GOING'],
      ['THE FREE PORTS', 'SELLS POWDER · BUYS RELICS', 'NO ADMIRALTY PATROL'],
    ];
    for (let i = 0; i < 4; i++) {
      const y = 156 + i * 60;
      ctx.fillStyle = NAVY;
      ctx.font = 'bold 12px Arial, Helvetica, sans-serif';
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText(seas[i][0], 968, y);
      ctx.fillStyle = INK;
      ctx.font = 'bold 11px Arial, Helvetica, sans-serif';
      ctx.fillText(seas[i][1], 968, y + 16);
      ctx.fillStyle = '#8a6a3a';
      ctx.fillText('HAZARD: ' + seas[i][2], 968, y + 30);
      if (i < 3) { ctx.fillStyle = '#8a7a52'; ctx.fillRect(968, y + 42, 292, 1); }
    }
    // Stat boxes.
    const stats = [
      ['6', 'PORTS'], ['4', 'GOODS'], ['6', 'SHIPS'],
      ['1', 'SEAS'], ['6', 'COMMISSIONS'], ['11/64', 'SQUARES'],
    ];
    for (let i = 0; i < 6; i++) statBox(ctx, 8 + i * 212, 410, 204, 36, stats[i][0], stats[i][1]);
    bottomStrip(ctx, '6 PORTS · 4 GOODS · 6 SHIPS · 1 SEA · 6 COMMISSIONS · 11 OF 64 SQUARES INKED');
  }

  function chartLabel(ctx, x, y, text) {
    ctx.save();
    ctx.font = 'bold 11px Arial, Helvetica, sans-serif';
    const w = ctx.measureText(text).width + 14;
    ctx.fillStyle = 'rgba(14,42,63,0.85)';
    rr(ctx, x - w / 2, y - 9, w, 18, 4); ctx.fill();
    ctx.fillStyle = '#f2ead8';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y + 0.5);
    ctx.restore();
  }

  function chartNote(ctx, x, y, text) {
    ctx.save();
    ctx.font = 'italic bold 11px Georgia, serif';
    ctx.fillStyle = '#5a4a32';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  function windArrow(ctx, x0, y0, x1, y1) {
    const a = Math.atan2(y1 - y0, x1 - x0);
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    ctx.fillStyle = '#8a6a3a';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x1 - 10 * Math.cos(a - 0.4), y1 - 10 * Math.sin(a - 0.4));
    ctx.lineTo(x1 - 10 * Math.cos(a + 0.4), y1 - 10 * Math.sin(a + 0.4));
    ctx.closePath(); ctx.fill();
  }

  function chartRose(ctx, x, y, r) {
    ctx.strokeStyle = 'rgba(14,42,63,0.6)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, r * 0.55, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(14,42,63,0.7)';
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      ctx.lineTo(x + Math.cos(a + 0.25) * r * 0.3, y + Math.sin(a + 0.25) * r * 0.3);
      ctx.lineTo(x + Math.cos(a - 0.25) * r * 0.3, y + Math.sin(a - 0.25) * r * 0.3);
      ctx.closePath(); ctx.fill();
    }
    ctx.font = 'bold 10px Arial, Helvetica, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('N', x, y - r - 8);
  }

  // ================= LIVE GAME VIEW =================
  function drawLive(ctx, g) {
    Sea.drawSky(ctx, 640, 48);
    Sea.drawSea(ctx);
    Sea.drawSeaTexture(ctx, 0.6, 5);
    topStrip(ctx, g.crew);
    Sea.drawSaltquay(ctx, 215, 205, 0.9);
    Sea.seaLabel(ctx, 215, 163, 'SALTQUAY');
    Sea.drawWreck(ctx, 470, 305, 0.8);
    Sea.seaLabel(ctx, 470, 342, 'WRECK OF THE MERIDIAN');
    Sea.drawReef(ctx, 1150, 300, 0.85);
    Sea.seaLabel(ctx, 1150, 336, 'SHATTER REEF');
    Sea.drawSquall(ctx, 960, 210, 34);
    Sea.seaLabel(ctx, 960, 168, 'SQUALL');
    Sea.drawWhirlpool(ctx, g.whirl.x, g.whirl.y, g.whirl.r);
    Sea.seaLabel(ctx, g.whirl.x, g.whirl.y + 52, 'WHIRLPOOL');
    bigTitle(ctx, 640, 62, 'BROADSIDE!', 40);
    subTitle(ctx, 640, 92, 'ADMIRAL MARA VOSS · THE KESTREL', 12);
    miniMap(ctx, 8, 132, 150, 108, 'SALT SEA', g.crew.squaresInked, 64, [
      { fx: g.player.x / 1280, fy: (g.player.y - 96) / 384, color: '#2f7fb8' },
      { fx: g.foes[0].x / 1280, fy: (g.foes[0].y - 96) / 384, color: '#c0392b' },
    ]);
    compassPanel(ctx, 1122, 132, 150, 108, 'NE', 15, 'BEAM REACH', '30.1');
    if (g.gorm.state !== 'dormant') {
      Ships.drawGorm(ctx, g.gorm.x, g.gorm.y, 0.6);
      Sea.shipLabel(ctx, g.gorm.x, g.gorm.y - 90, 'GORM · DEPTH 42m');
      ctx.fillStyle = RED;
      ctx.font = 'bold 13px Arial, Helvetica, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('GORM THE TIDEBREAKER · SLAM IN ' + Math.max(0, Math.ceil(g.gorm.slamIn)) + 's', 640, 118);
      bar(ctx, 520, 126, 240, 7, Math.max(0, g.gorm.slamIn) / 3, RED);
    }
    for (const f of g.foes) {
      if (f.hp <= 0) continue;
      const ship = f.kind === 'galleon' ? blackTide(f.x, f.y, f.s, f.heading > Math.PI / 2 || f.heading < -Math.PI / 2 ? -1 : 1, 0) : redEel(f.x, f.y, f.s, f.heading > Math.PI / 2 || f.heading < -Math.PI / 2 ? -1 : 1, 0);
      ship.crippled = f.mode === 'crippled';
      Ships.drawShip(ctx, ship);
      Sea.shipLabel(ctx, f.x, f.y - 110, f.name, f.hp, f.maxHp);
    }
    const aim = g.aim;
    if (aim.active) {
      Cannons.drawArc(ctx, g.player.x, g.player.y - 20, aim.x, aim.y, '#f5c542');
      Cannons.drawTargetRing(ctx, aim.x, aim.y, 26);
      const d = Math.round(Math.hypot(aim.x - g.player.x, aim.y - g.player.y) / 3);
      Cannons.drawRangeTag(ctx, (g.player.x + aim.x) / 2, (g.player.y + aim.y) / 2 - 24, 'RANGE ' + d + ' YD');
    }
    for (const s of g.smokes) Cannons.drawSmoke(ctx, s.x, s.y, s.s, s.seed);
    for (const s of g.shots) Cannons.drawArc(ctx, s.x, s.y, s.tx, s.ty, s.color || '#f5c542');
    for (const h of g.hitTexts) Cannons.drawHitText(ctx, h.x, h.y, h.text);
    Ships.drawShip(ctx, kestrel(g.player.x, g.player.y, 0.95, g.player.facing, g.player.heel));
    Sea.shipLabel(ctx, g.player.x, g.player.y - 118, 'KESTREL', g.player.hull, g.player.maxHull);
    if (g.banner) {
      ctx.fillStyle = NAVY;
      rr(ctx, 290, 104, 700, 24, 4); ctx.fill();
      ctx.strokeStyle = GOLD; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = AMBER;
      ctx.font = 'bold 12px Arial, Helvetica, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(g.banner, 640, 116);
    }
    crewPanel(ctx, 8, 322, 210, 124, g.crew);
    cargoPanel(ctx, 226, 322, 210, 124, g.crew);
    const reloadFrac = 1 - g.reload / g.reloadMax;
    gunsPanel(ctx, 844, 322, 428, 124, g.crew, reloadFrac, g.player.hull, g.player.maxHull, g.player.sails / 100, g.crew.crew.gunners / 5);
    bottomStrip(ctx, 'A/D HELM · W/S SAILS · MOUSE: CANNON ARC · CLICK: FIRE · M CHART · TAB CREW · E BOARD · Q TIDE SURGE · P PAUSE');
    if (g.paused) {
      ctx.fillStyle = 'rgba(5,22,40,0.7)';
      ctx.fillRect(0, 0, W, H);
      bigTitle(ctx, 640, 220, 'BECALMED — PAUSED', 44);
      subTitle(ctx, 640, 260, 'PRESS P TO SAIL ON', 14);
    }
    if (g.over) {
      ctx.fillStyle = 'rgba(5,22,40,0.78)';
      ctx.fillRect(0, 0, W, H);
      bigTitle(ctx, 640, 210, g.over.win ? 'THE TREASURE IS OURS!' : 'THE KESTREL IS LOST', 44);
      subTitle(ctx, 640, 252, g.over.text, 14);
      subTitle(ctx, 640, 280, 'PRESS R TO SAIL AGAIN', 13);
    }
  }

  // Chart overlay for live play (M key) — the full folio.
  function drawChartOverlay(ctx, state) {
    ctx.fillStyle = 'rgba(5,22,40,0.55)';
    ctx.fillRect(0, 0, W, H);
    drawShot4(ctx, state);
  }

  window.Render = {
    drawShot1, drawShot2, drawShot3, drawShot4, drawLive, drawChartOverlay,
    kestrel, redEel, blackTide, stormGale,
    panel, headerBar, bigTitle, subTitle, dottedRow, button, statBox, bar,
    topStrip, bottomStrip, miniMap, compassPanel, crewPanel, cargoPanel, gunsPanel,
  };
})();
