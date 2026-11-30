// render.js — the INKWAKE look, copied 100% in style: dense cream/parchment
// panels with dark navy headers, big bold condensed titles in yellow with a
// dark outline, teal sea, warm orange/peach sky, mini-map, compass, dotted
// counts, numbered stat boxes, bottom button bars. Every number readable, no
// empty space, no text overlapping. Draws the four shot layouts and the live
// game. SHADING PASS (rev-r2b): nothing flat anywhere — every surface is a
// gradient with a sun-side highlight and a shadow-side dark: hulls get wood
// grain + gunwale highlight + keel shadow, sails get fold bands + belly glow,
// the sea is layered teal with wave highlights + ship reflections + foam,
// smoke is layered radial puffs, the sky is a warm gradient with a soft sun
// glow. Warm sunset light comes from the upper-left. Layout, panels, ship
// positions, colours and text are unchanged — shading only.
(function () {
  'use strict';

  var W = 1280, H = 480;
  var CREAM = '#f2e7c6', EDGE = '#8a7a52', NAVY = '#0e2a3f', GOLD = '#d9a441';
  var AMBER = '#ffb52e', TITLE_Y = '#ffd23e', INK = '#2b2118', PAPER = '#f6efdc';
  var GREEN = '#3f7a4a', RED = '#c0392b';

  // ---------- shading helpers ----------
  // Lighten (amt>0) or darken (amt<0) a #rrggbb colour.
  function shade(hex, amt) {
    var n = parseInt(hex.slice(1), 16);
    var r = Math.max(0, Math.min(255, (n >> 16) + amt));
    var g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
    var b = Math.max(0, Math.min(255, (n & 255) + amt));
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  }
  function vgrad(ctx, x, y, w, h, stops) {
    var g = ctx.createLinearGradient(x, y, x, y + h);
    for (var i = 0; i < stops.length; i++) g.addColorStop(stops[i][0], stops[i][1]);
    return g;
  }
  function hgrad(ctx, x, y, w, h, stops) {
    var g = ctx.createLinearGradient(x, y, x + w, y);
    for (var i = 0; i < stops.length; i++) g.addColorStop(stops[i][0], stops[i][1]);
    return g;
  }
  function rgrad(ctx, x, y, r, stops) {
    var g = ctx.createRadialGradient(x, y, 0, x, y, r);
    for (var i = 0; i < stops.length; i++) g.addColorStop(stops[i][0], stops[i][1]);
    return g;
  }
  // Deterministic pseudo-random so every render is identical.
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Warm sunset sky: peach gradient + soft sun glow upper-left + soft clouds.
  function drawSky3D(ctx, peach) {
    var top = peach ? '#ffb98f' : '#ffcf96';
    var mid = peach ? '#ffd9b8' : '#ffe4b8';
    var hor = peach ? '#ffedd6' : '#fff2d2';
    ctx.fillStyle = vgrad(ctx, 0, 0, W, 110, [[0, top], [0.55, mid], [1, hor]]);
    ctx.fillRect(0, 0, W, 110);
    // Sun glow, upper-left.
    ctx.fillStyle = rgrad(ctx, 210, 34, 260, [[0, 'rgba(255,244,200,0.85)'], [0.4, 'rgba(255,226,160,0.35)'], [1, 'rgba(255,226,160,0)']]);
    ctx.fillRect(0, 0, 560, 110);
    // Soft clouds: layered radial puffs, never hard-edged.
    var clouds = [[150, 48, 70], [1060, 52, 80], [640, 26, 46], [880, 30, 34], [420, 40, 30]];
    for (var i = 0; i < clouds.length; i++) {
      var c = clouds[i];
      ctx.fillStyle = rgrad(ctx, c[0], c[1], c[2], [[0, 'rgba(255,252,244,0.95)'], [0.6, 'rgba(255,248,236,0.55)'], [1, 'rgba(255,248,236,0)']]);
      ctx.beginPath(); ctx.ellipse(c[0], c[1], c[2], c[2] * 0.32, 0, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Layered sea: light teal at the horizon deepening to dark teal at the
  // bottom, deep-water patches, a warm sun-glitter path upper-left, pale
  // wave-highlight arcs scattered across the surface.
  function drawSea3D(ctx) {
    ctx.fillStyle = vgrad(ctx, 0, 96, W, H - 96, [[0, '#3a97a3'], [0.35, '#20778c'], [0.7, '#14586e'], [1, '#0c3f55']]);
    ctx.fillRect(0, 96, W, H - 96);
    // Deep-water patches.
    var patches = [[300, 200, 150, 40], [900, 330, 190, 46], [620, 420, 170, 36], [1150, 180, 120, 30]];
    for (var i = 0; i < patches.length; i++) {
      var p = patches[i];
      ctx.fillStyle = rgrad(ctx, p[0], p[1], p[2], [[0, 'rgba(6,40,60,0.20)'], [1, 'rgba(6,40,60,0)']]);
      ctx.beginPath(); ctx.ellipse(p[0], p[1], p[2], p[3], 0, 0, Math.PI * 2); ctx.fill();
    }
    // Warm sun glitter, upper-left.
    var r = rng(7);
    for (var g = 0; g < 26; g++) {
      var gx = 120 + r() * 220, gy = 108 + r() * 190, gw = 8 + r() * 26;
      ctx.strokeStyle = 'rgba(255,228,170,' + (0.10 + r() * 0.14).toFixed(2) + ')';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(gx - gw / 2, gy); ctx.lineTo(gx + gw / 2, gy); ctx.stroke();
    }
  }

  // Pale wave-highlight arcs + a few long horizon shimmers.
  function seaHighlights(ctx, seed) {
    var r = rng(seed || 11);
    for (var i = 0; i < 46; i++) {
      var x = 20 + r() * 1240, y = 112 + r() * 348, rad = 6 + r() * 15;
      var a0 = r() * Math.PI * 2, a1 = a0 + 1.1 + r() * 1.1;
      ctx.strokeStyle = 'rgba(235,250,252,' + (0.10 + r() * 0.16).toFixed(2) + ')';
      ctx.lineWidth = 1 + r() * 1.2;
      ctx.beginPath(); ctx.arc(x, y, rad, a0, a1); ctx.stroke();
    }
    for (var j = 0; j < 8; j++) {
      var hx = 60 + r() * 1100, hy = 102 + r() * 34, hw = 30 + r() * 60;
      ctx.strokeStyle = 'rgba(255,244,214,' + (0.10 + r() * 0.10).toFixed(2) + ')';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + hw, hy); ctx.stroke();
    }
  }

  // Dark navy port-screen background (INKWAKE port: no sea, no sky).
  function drawNavyBg(ctx) {
    ctx.fillStyle = vgrad(ctx, 0, 0, W, H, [[0, '#10293d'], [0.6, '#0a1f30'], [1, '#071624']]);
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = rgrad(ctx, 640, 240, 620, [[0, 'rgba(60,110,140,0.14)'], [1, 'rgba(60,110,140,0)']]);
    ctx.fillRect(0, 0, W, H);
  }

  // Full-bleed parchment for the chart folio (INKWAKE chart: paper, not sea).
  function drawParchmentBg(ctx) {
    ctx.fillStyle = vgrad(ctx, 0, 0, W, H, [[0, '#f4e9c9'], [0.55, '#ecdcb0'], [1, '#dfc795']]);
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = rgrad(ctx, 640, 240, 640, [[0, 'rgba(255,250,230,0.35)'], [1, 'rgba(255,250,230,0)']]);
    ctx.fillRect(0, 0, W, H);
  }

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  // Cream panel, sunlit: warm gradient top-to-bottom + bright top edge.
  function panel(ctx, x, y, w, h) {
    ctx.fillStyle = vgrad(ctx, x, y, w, h, [[0, '#f8eed2'], [0.5, CREAM], [1, '#e6d5a8']]);
    rr(ctx, x, y, w, h, 4); ctx.fill();
    ctx.strokeStyle = EDGE; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,250,230,0.65)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x + 5, y + 1.5); ctx.lineTo(x + w - 5, y + 1.5); ctx.stroke();
    ctx.strokeStyle = 'rgba(138,122,82,0.5)';
    rr(ctx, x + 3, y + 3, w - 6, h - 6, 3); ctx.stroke();
  }

  function headerBar(ctx, x, y, w, text, size) {
    ctx.fillStyle = vgrad(ctx, x, y, w, size + 10, [[0, '#17435f'], [1, '#0a2233']]);
    rr(ctx, x, y, w, size + 10, 3); ctx.fill();
    ctx.fillStyle = 'rgba(217,164,65,0.9)';
    ctx.fillRect(x + 3, y + size + 8, w - 6, 1.5);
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
    ctx.fillStyle = vgrad(ctx, x, y, w, h, [[0, shade(fill, 22)], [0.5, fill], [1, shade(fill, -18)]]);
    rr(ctx, x, y, w, h, 3); ctx.fill();
    ctx.strokeStyle = 'rgba(20,16,10,0.55)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.moveTo(x + 4, y + 1.5); ctx.lineTo(x + w - 4, y + 1.5); ctx.stroke();
    ctx.fillStyle = fg || '#f2ead8';
    ctx.font = 'bold ' + (size || 12) + 'px Arial, Helvetica, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, x + w / 2, y + h / 2 + 1);
  }

  function statBox(ctx, x, y, w, h, num, label, accent) {
    ctx.fillStyle = vgrad(ctx, x, y, w, h, [[0, '#fbf4e2'], [1, '#eee0b8']]);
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
    ctx.fillStyle = vgrad(ctx, x, y, w, h, [[0, shade(fill, 30)], [1, shade(fill, -10)]]);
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
    ctx.fillStyle = vgrad(ctx, gx, gy, gw, gh, [[0, '#d8e8d4'], [1, '#b9d2c0']]);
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
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.beginPath(); ctx.arc(gx + sh.fx * gw - 1, gy + sh.fy * gh - 1, 1.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = INK;
    ctx.font = 'bold 10px Arial, Helvetica, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(seaName + ' · ' + inked + '/' + total + ' INKED', x + w / 2, y + h - 11);
  }

  // INKWAKE compass: big round dial with a shaded dark-teal face, brass ring,
  // red north / white south needle, cardinal letters, wind lines below it.
  function compassPanel(ctx, x, y, w, h, windDir, windKts, reach, glass) {
    panel(ctx, x, y, w, h);
    const cx = x + w / 2, cy = y + 40, r = 25;
    // Brass outer ring + shaded teal face.
    ctx.fillStyle = vgrad(ctx, cx - r - 5, cy - r - 5, (r + 5) * 2, (r + 5) * 2, [[0, '#f6efdc'], [1, '#d9c795']]);
    ctx.beginPath(); ctx.arc(cx, cy, r + 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8a7a52'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = rgrad(ctx, cx - 7, cy - 8, r + 2, [[0, '#1a6a7c'], [0.6, '#0e4a5c'], [1, '#082e3d']]);
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(242,231,198,0.5)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(cx, cy, r - 3, 0, Math.PI * 2); ctx.stroke();
    // Tick marks.
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8, len = i % 4 === 0 ? 6 : 3;
      ctx.strokeStyle = 'rgba(242,231,198,0.75)'; ctx.lineWidth = i % 4 === 0 ? 1.6 : 1;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * (r - 3), cy + Math.sin(a) * (r - 3));
      ctx.lineTo(cx + Math.cos(a) * (r - 3 - len), cy + Math.sin(a) * (r - 3 - len));
      ctx.stroke();
    }
    // Needle: red north half, cream south half, brass pin.
    ctx.fillStyle = '#d94f3d';
    ctx.beginPath(); ctx.moveTo(cx, cy - r + 6); ctx.lineTo(cx + 5, cy + 3); ctx.lineTo(cx - 5, cy + 3); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f2ead8';
    ctx.beginPath(); ctx.moveTo(cx, cy + r - 6); ctx.lineTo(cx + 5, cy - 3); ctx.lineTo(cx - 5, cy - 3); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#d9a441';
    ctx.beginPath(); ctx.arc(cx, cy, 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 1; ctx.stroke();
    // Cardinal letters, just inside the rim.
    ctx.font = 'bold 9px Arial, Helvetica, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#f2ead8';
    ctx.fillText('N', cx, cy - r + 7);
    ctx.fillText('S', cx, cy + r - 7);
    ctx.fillStyle = '#d9a441';
    ctx.fillText('E', cx + r - 7, cy);
    ctx.fillText('W', cx - r + 7, cy);
    // Wind lines below the dial, centred.
    ctx.fillStyle = INK;
    ctx.font = 'bold 9px Arial, Helvetica, sans-serif';
    ctx.fillText('WIND ' + windDir + ' ' + windKts + ' KTS', cx, y + 80);
    ctx.fillText(reach + ' · GLASS ' + glass, cx, y + 91);
    ctx.fillStyle = '#8a7a52';
    ctx.fillRect(x + 14, y + 97, w - 28, 1);
    ctx.fillStyle = INK;
    ctx.fillText('CLEAR SKIES', cx, y + 104);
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

  // ================= 3D-SHADED SHIP (drawn here in render.js) =================
  // Canonical coords: bow left, stern right, origin at the waterline centre,
  // 1 unit = 1 px at s = 1. The hull flips with facing; masts stay put, the
  // way the approved layout has them.
  function sailPath(ctx, mx, topY, botY, topW, botW, torn) {
    var hw0 = topW / 2, hw1 = botW / 2;
    ctx.beginPath();
    ctx.moveTo(mx - hw0, topY);
    ctx.lineTo(mx + hw0, topY);
    ctx.quadraticCurveTo(mx + hw1 + 3, (topY + botY) / 2, mx + hw1, botY - 4);
    if (torn) {
      ctx.lineTo(mx + hw1 * 0.4, botY - 14);
      ctx.lineTo(mx, botY - 4);
      ctx.lineTo(mx - hw1 * 0.5, botY - 16);
      ctx.lineTo(mx - hw1, botY - 6);
    } else {
      ctx.quadraticCurveTo(mx, botY + 5, mx - hw1, botY - 4);
    }
    ctx.quadraticCurveTo(mx - hw0 - 3, (topY + botY) / 2, mx - hw0, topY);
    ctx.closePath();
  }

  function drawSail(ctx, ship, mx, topY, botY, topW, botW, torn) {
    // Base: sun-side light on the left, shadow on the right.
    sailPath(ctx, mx, topY, botY, topW, botW, torn);
    ctx.fillStyle = hgrad(ctx, mx - topW / 2, topY, topW, botY - topY,
      [[0, ship.sailLight], [0.45, ship.sail], [1, ship.sailDark]]);
    ctx.fill();
    ctx.save();
    sailPath(ctx, mx, topY, botY, topW, botW, torn);
    ctx.clip();
    // Fold bands: alternating light / dark vertical strips, gently curved.
    var bands = 5;
    for (var i = 0; i < bands; i++) {
      var bx0 = mx - topW / 2 + (i * topW) / bands;
      var bx1 = mx - topW / 2 + ((i + 1) * topW) / bands;
      var bw0 = bx0 + (botW - topW) / 2 * ((botY - topY) ? 0 : 0);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.07)' : 'rgba(8,10,32,0.09)';
      ctx.beginPath();
      ctx.moveTo(bx0, topY);
      ctx.lineTo(bx1, topY);
      ctx.lineTo(bx1 + (botW - topW) / 2, botY);
      ctx.lineTo(bx0 + (botW - topW) / 2, botY);
      ctx.closePath(); ctx.fill();
      // Seam shadow line at each band boundary.
      ctx.strokeStyle = 'rgba(10,10,30,0.14)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(bx1, topY); ctx.lineTo(bx1 + (botW - topW) / 2, botY); ctx.stroke();
    }
    // Belly glow on the sunlit side + shade at the foot of the sail.
    ctx.fillStyle = rgrad(ctx, mx - topW * 0.18, (topY + botY) / 2 + 6, topW * 0.6,
      [[0, 'rgba(255,255,255,0.20)'], [1, 'rgba(255,255,255,0)']]);
    ctx.fillRect(mx - topW / 2, topY, topW, botY - topY);
    ctx.fillStyle = vgrad(ctx, mx, topY, topW, botY - topY,
      [[0, 'rgba(8,10,32,0.10)'], [0.6, 'rgba(8,10,32,0)'], [1, 'rgba(8,10,32,0.22)']]);
    ctx.fillRect(mx - topW / 2, topY, topW, botY - topY);
    ctx.restore();
    // Sun-side edge highlight.
    ctx.strokeStyle = shade(ship.sailLight, 46); ctx.globalAlpha = 0.85; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(mx - topW / 2, topY + 2);
    ctx.quadraticCurveTo(mx - topW / 2 - 3, (topY + botY) / 2, mx - botW / 2, botY - 4); ctx.stroke();
    ctx.globalAlpha = 1;
    // Outline.
    ctx.strokeStyle = 'rgba(20,16,10,0.45)'; ctx.lineWidth = 1;
    sailPath(ctx, mx, topY, botY, topW, botW, torn); ctx.stroke();
  }

  function drawYard(ctx, mx, y, w) {
    ctx.fillStyle = vgrad(ctx, mx - w / 2, y - 3, w, 6, [[0, '#7a5a34'], [0.5, '#54371a'], [1, '#2e1e0c']]);
    ctx.beginPath();
    ctx.moveTo(mx - w / 2, y - 2.5);
    ctx.quadraticCurveTo(mx, y + 1.5, mx + w / 2, y - 2.5);
    ctx.lineTo(mx + w / 2, y + 2);
    ctx.quadraticCurveTo(mx, y + 5, mx - w / 2, y + 2);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,220,160,0.35)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(mx - w / 2 + 3, y - 2.5); ctx.quadraticCurveTo(mx, y + 0.5, mx + w / 2 - 3, y - 2.5); ctx.stroke();
  }

  function drawMast(ctx, mx, topY, botY) {
    ctx.fillStyle = hgrad(ctx, mx - 2.5, topY, 5, botY - topY, [[0, '#2e1e0c'], [0.45, '#7a5a34'], [1, '#241608']]);
    ctx.fillRect(mx - 2.5, topY, 5, botY - topY);
    ctx.fillStyle = 'rgba(255,230,180,0.5)';
    ctx.fillRect(mx - 1.5, topY, 1, botY - topY);
  }

  function drawCrewFigure(ctx, x, deckY, shirt, hat, pose) {
    var s = 1;
    ctx.save();
    ctx.translate(x, deckY);
    // Legs.
    ctx.strokeStyle = '#241a10'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-1, -7); ctx.lineTo(-2.5, 0); ctx.moveTo(1, -7); ctx.lineTo(2.5, 0); ctx.stroke();
    // Body: shaded shirt, light on the sun side.
    ctx.fillStyle = hgrad(ctx, -3.5, -15, 7, 8, [[0, shade(shirt, 34)], [0.55, shirt], [1, shade(shirt, -34)]]);
    ctx.beginPath();
    ctx.moveTo(-3.5, -7); ctx.lineTo(-3, -14); ctx.quadraticCurveTo(0, -16, 3, -14); ctx.lineTo(3.5, -7); ctx.closePath(); ctx.fill();
    // Arms by pose.
    ctx.strokeStyle = shade(shirt, -20); ctx.lineWidth = 1.6;
    ctx.beginPath();
    if (pose === 'haul') { ctx.moveTo(-3, -13); ctx.lineTo(-6, -19); ctx.moveTo(3, -13); ctx.lineTo(6, -19); }
    else if (pose === 'gun') { ctx.moveTo(2, -13); ctx.lineTo(8, -11); }
    else if (pose === 'look') { ctx.moveTo(2, -13); ctx.lineTo(6, -17); }
    else { ctx.moveTo(-3, -13); ctx.lineTo(-6, -10); ctx.moveTo(3, -13); ctx.lineTo(6, -16); }
    ctx.stroke();
    // Head.
    ctx.fillStyle = '#e8b88a';
    ctx.beginPath(); ctx.arc(0, -18, 2.6, 0, Math.PI * 2); ctx.fill();
    // Hat.
    ctx.fillStyle = hat === 'straw' ? '#d9b96a' : hat === 'bandana' ? '#c0392b' : '#1d2733';
    if (hat === 'tricorn') {
      ctx.beginPath(); ctx.moveTo(-4.5, -19); ctx.quadraticCurveTo(0, -23.5, 4.5, -19); ctx.lineTo(3, -18); ctx.lineTo(-3, -18); ctx.closePath(); ctx.fill();
    } else if (hat === 'straw') {
      ctx.beginPath(); ctx.ellipse(0, -20, 4.5, 1.8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(-2, -22.5, 4, 2.5);
    } else if (hat === 'bandana') {
      ctx.beginPath(); ctx.arc(0, -19.5, 2.8, Math.PI, 0); ctx.fill();
      ctx.fillRect(2.4, -20.5, 3, 1.2);
    } else {
      ctx.beginPath(); ctx.arc(0, -20, 2.6, Math.PI, 0); ctx.fill();
    }
    ctx.restore();
  }

  function drawShadedShip(ctx, ship, opts) {
    opts = opts || {};
    var onWater = opts.water !== false;
    var s = ship.s, dir = -ship.facing; // canonical: bow left; facing -1 keeps it, +1 flips hull
    var gal = ship.kind === 'galleon';
    var mastMain = gal ? -15 : -30, mastFore = gal ? 35 : 55;
    var topMain = gal ? -112 : -108, topFore = gal ? -96 : -92;
    var botMain = -16, botFore = -18;
    var wMain = gal ? 100 : 96, wFore = gal ? 82 : 76;
    ctx.save();
    ctx.translate(ship.x, ship.y);
    ctx.rotate(ship.heel || 0);
    ctx.scale(s, s);
    if (onWater) {
      // Soft drop shadow on the water + sail-coloured reflection streaks.
      ctx.fillStyle = rgrad(ctx, 0, 26, 120, [[0, 'rgba(4,26,40,0.42)'], [0.7, 'rgba(4,26,40,0.18)'], [1, 'rgba(4,26,40,0)']]);
      ctx.beginPath(); ctx.ellipse(0, 26, 118, 8, 0, 0, Math.PI * 2); ctx.fill();
      var r = rng(Math.round(ship.x * 7 + ship.y));
      ctx.lineWidth = 2;
      for (var i = 0; i < 6; i++) {
        var rx = -85 + r() * 170, rl = 10 + r() * 18;
        ctx.strokeStyle = 'rgba(255,255,255,' + (0.08 + r() * 0.10).toFixed(2) + ')';
        ctx.beginPath(); ctx.moveTo(rx, 32 + r() * 6); ctx.lineTo(rx + (r() - 0.5) * 6, 32 + rl); ctx.stroke();
      }
      // Foam at the bow + wake behind the stern.
      var bowX = 118 * ship.facing;
      ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(bowX, 14, 7, -0.6, 1.4); ctx.stroke();
      ctx.beginPath(); ctx.arc(bowX, 18, 11, -0.4, 1.1); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(-bowX - 6, 16); ctx.quadraticCurveTo(-bowX - 22, 20, -bowX - 38, 17); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-bowX - 6, 21); ctx.quadraticCurveTo(-bowX - 20, 25, -bowX - 32, 22); ctx.stroke();
    }
    // ---- hull (flips with facing) ----
    ctx.save();
    ctx.scale(dir, 1);
    var keel = gal ? 22 : 19;
    ctx.beginPath();
    ctx.moveTo(-118, -3);
    ctx.quadraticCurveTo(0, -10, 112, -7);
    ctx.lineTo(110, 10);
    ctx.quadraticCurveTo(0, keel + 3, -108, 6);
    ctx.quadraticCurveTo(-122, 2, -118, -3);
    ctx.closePath();
    ctx.fillStyle = vgrad(ctx, 0, -16, 1, keel + 18, [[0, ship.hullLight], [0.35, ship.hull], [1, ship.hullDark]]);
    ctx.fill();
    ctx.save();
    ctx.clip();
    // Keel shadow band at the bottom of the hull.
    ctx.fillStyle = vgrad(ctx, 0, keel - 8, 1, 10, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.38)']]);
    ctx.fillRect(-122, keel - 8, 240, 12);
    // Wood grain: thin darker strokes following the planks.
    ctx.strokeStyle = 'rgba(20,10,4,0.30)'; ctx.lineWidth = 1;
    var gy = [-2, 4, 10];
    for (var g = 0; g < gy.length; g++) {
      ctx.beginPath();
      ctx.moveTo(-110, gy[g]);
      ctx.quadraticCurveTo(0, gy[g] + 3, 104, gy[g] - 1);
      ctx.stroke();
    }
    // Warm sun wash on the upper hull.
    ctx.fillStyle = rgrad(ctx, -60, -4, 110, [[0, 'rgba(255,220,160,0.16)'], [1, 'rgba(255,220,160,0)']]);
    ctx.fillRect(-122, -16, 240, 40);
    ctx.restore();
    // Hull outline.
    ctx.strokeStyle = 'rgba(20,12,4,0.6)'; ctx.lineWidth = 1.2; ctx.stroke();
    // Gunwale highlight (sun side, top edge) + gold trim stripe.
    ctx.strokeStyle = shade(ship.hullLight, 52); ctx.globalAlpha = 0.9; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-114, -4.5); ctx.quadraticCurveTo(0, -10.5, 110, -8); ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = ship.trim; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-112, -0.5); ctx.quadraticCurveTo(0, -5, 108, -3.5); ctx.stroke();
    // Gunports: dark inset + thin lit rim on the sun side.
    var ports = gal ? [-80, -40, 0, 40, 80] : [-60, -5, 50];
    for (var p = 0; p < ports.length; p++) {
      var px = ports[p], py = 6;
      ctx.fillStyle = '#160f08';
      ctx.beginPath(); ctx.arc(px, py, 5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = shade(ship.trim, -30); ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(px, py, 5, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,230,170,0.85)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(px, py, 5, Math.PI * 0.9, Math.PI * 1.7); ctx.stroke();
    }
    // Stern castle: shaded, gold trim, dark windows.
    var casTop = gal ? -24 : -16;
    ctx.fillStyle = vgrad(ctx, 84, casTop, 28, -casTop + 2, [[0, shade(ship.hullLight, 12)], [1, ship.hullDark]]);
    ctx.beginPath();
    ctx.moveTo(84, -6); ctx.lineTo(84, casTop); ctx.lineTo(112, casTop); ctx.lineTo(112, -6); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(20,12,4,0.55)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.strokeStyle = ship.trim; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(84, casTop + 1); ctx.lineTo(112, casTop + 1); ctx.stroke();
    ctx.fillStyle = 'rgba(10,8,4,0.8)';
    ctx.fillRect(92, casTop + 6, 6, 6);
    if (gal) ctx.fillRect(102, casTop + 6, 6, 6);
    // Bowsprit.
    ctx.strokeStyle = '#4a3016'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-116, -3); ctx.lineTo(-136, -13); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,230,180,0.5)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(-116, -4.5); ctx.lineTo(-134, -13.5); ctx.stroke();
    ctx.restore();
    // ---- rigging (behind sails) ----
    ctx.strokeStyle = 'rgba(24,16,8,0.55)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(mastMain, topMain + 2); ctx.lineTo(118 * ship.facing, -4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(mastFore, topFore + 2); ctx.lineTo(-118 * ship.facing, -6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(mastMain, topMain + 2); ctx.lineTo(mastFore, topFore + 10); ctx.stroke();
    // ---- sails ----
    drawMast(ctx, mastMain, topMain - 4, -6);
    drawMast(ctx, mastFore, topFore - 4, -6);
    // Jib: faint triangle from the fore stay down to the bow.
    ctx.beginPath();
    ctx.moveTo(mastFore, topFore + 4);
    ctx.lineTo(118 * ship.facing, -4);
    ctx.lineTo(mastFore, -14);
    ctx.closePath();
    ctx.fillStyle = hgrad(ctx, mastFore - 40, topFore, 80, 1, [[0, ship.sailLight], [1, ship.sailDark]]);
    ctx.globalAlpha = 0.85; ctx.fill(); ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(20,16,10,0.4)'; ctx.lineWidth = 1; ctx.stroke();
    drawSail(ctx, ship, mastMain, topMain, botMain, wMain, wMain - 16, ship.crippled);
    drawSail(ctx, ship, mastFore, topFore, botFore, wFore, wFore - 12, false);
    // Yards across each sail.
    drawYard(ctx, mastMain, topMain + 2, wMain + 12);
    drawYard(ctx, mastFore, topFore + 2, wFore + 10);
    drawYard(ctx, mastMain, topMain + (botMain - topMain) * 0.48, wMain - 8);
    drawYard(ctx, mastFore, topFore + (botFore - topFore) * 0.48, wFore - 6);
    // Flag at the main mast top (white when struck).
    var flagCol = ship.struck ? '#f2ead8' : ship.flag;
    ctx.beginPath();
    ctx.moveTo(mastMain, topMain - 4);
    ctx.lineTo(mastMain + 16 * ship.facing, topMain + 1);
    ctx.lineTo(mastMain, topMain + 5);
    ctx.closePath();
    ctx.fillStyle = vgrad(ctx, mastMain, topMain - 4, 16, 10, [[0, shade(flagCol, 30)], [1, shade(flagCol, -25)]]);
    ctx.fill();
    // Crew on deck.
    for (var c = 0; c < ship.crew.length; c++) {
      var cr = ship.crew[c];
      drawCrewFigure(ctx, cr.dx * ship.facing, -7, cr.shirt, cr.hat, cr.pose);
    }
    ctx.restore();
  }

  // Volumetric muzzle smoke: layered radial puffs, white core fading to
  // transparent, warm-lit on the sun side, grey shadow underneath.
  function drawSmoke3D(ctx, x, y, s, seed) {
    var r = rng(seed * 31 + 5);
    var puffs = [
      [0, 0, 26], [-24, 8, 20], [22, 6, 22], [-12, -14, 18], [14, -12, 17],
      [32, 12, 14], [-34, 12, 13], [4, 10, 20], [-4, -4, 24],
    ];
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    for (var i = 0; i < puffs.length; i++) {
      var p = puffs[i];
      var wob = (r() - 0.5) * 6;
      ctx.fillStyle = rgrad(ctx, p[0] + wob, p[1], p[2],
        [[0, 'rgba(255,255,255,0.92)'], [0.55, 'rgba(250,246,238,0.55)'], [1, 'rgba(250,246,238,0)']]);
      ctx.beginPath(); ctx.arc(p[0] + wob, p[1], p[2], 0, Math.PI * 2); ctx.fill();
    }
    // Warm sun-lit edge on the upper-left puffs.
    ctx.fillStyle = rgrad(ctx, -16, -12, 30, [[0, 'rgba(255,222,170,0.34)'], [1, 'rgba(255,222,170,0)']]);
    ctx.beginPath(); ctx.arc(-16, -12, 30, 0, Math.PI * 2); ctx.fill();
    // Grey shadow under the cloud.
    ctx.fillStyle = rgrad(ctx, 6, 16, 30, [[0, 'rgba(110,120,132,0.20)'], [1, 'rgba(110,120,132,0)']]);
    ctx.beginPath(); ctx.arc(6, 16, 30, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // ================= SHOT 1 — BROADSIDE! =================
  function drawShot1(ctx, state) {
    drawSky3D(ctx, false);
    drawSea3D(ctx);
    seaHighlights(ctx, 11);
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
    drawShadedShip(ctx, blackTide(1030, 190, 0.55, -1, 0.05));
    Sea.shipLabel(ctx, 1030, 150, 'BLACK TIDE', 160, 160);
    Ships.drawGorm(ctx, 650, 340, 0.42);
    Sea.shipLabel(ctx, 650, 286, 'GORM · DEPTH 42m');
    drawShadedShip(ctx, redEel(380, 252, 0.9, 1, -0.03));
    Sea.shipLabel(ctx, 380, 196, 'RED EEL', 96, 160);
    drawShadedShip(ctx, kestrel(800, 262, 0.95, -1, 0.04));
    Sea.shipLabel(ctx, 800, 196, 'KESTREL', 133, 160);
    Cannons.drawChainArc(ctx, 700, 235, 460, 240);
    Cannons.drawTargetRing(ctx, 380, 252, 46);
    Cannons.drawHitText(ctx, 500, 178, 'HIT! −18 HULL');
    drawSmoke3D(ctx, 700, 232, 1.0, 7);
    Cannons.drawRangeTag(ctx, 580, 195, 'RANGE 212 YD');
    Cannons.drawPill(ctx, 720, 315, 'RELOADING 66%', '#f2ead8', 'rgba(5,22,40,0.9)');
    crewPanel(ctx, 8, 322, 210, 124, state);
    cargoPanel(ctx, 226, 322, 210, 124, state);
    gunsPanel(ctx, 844, 322, 428, 124, state, 0.66, 133, 160, 0.82, 1.0);
    bottomStrip(ctx, 'SLOOP · KESTREL — 2 OF 12 REFITS · OFFICERS: J. REEF · P. VOSS · T. OAK · E. MARSH');
  }

  // ================= SHOT 2 — PRIZE TAKEN! =================
  function drawShot2(ctx, state) {
    drawSky3D(ctx, true);
    drawSea3D(ctx);
    seaHighlights(ctx, 23);
    topStrip(ctx, state);
    bigTitle(ctx, 640, 62, 'PRIZE TAKEN!', 46);
    subTitle(ctx, 640, 94, 'THE RED EEL STRUCK HER COLOURS', 13);
    // Sea strip on the right: Kestrel alongside the struck Red Eel, Gorm.
    Sea.drawGreenIsle(ctx, 1110, 400, 0.7);
    drawShadedShip(ctx, redEel(1060, 300, 0.62, 1, 0.05, [
      { dx: -88, shirt: '#3a3d44', hat: 'cap', pose: 'helm' },
    ], { struck: true, crippled: true }));
    Sea.shipLabel(ctx, 1060, 258, 'RED EEL · STRUCK', 0, 160);
    drawShadedShip(ctx, kestrel(1180, 330, 0.55, -1, -0.04, [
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
    drawNavyBg(ctx);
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
    drawShadedShip(ctx, kestrel(640, 230, 0.62, 1, 0.02), { water: false });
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
    drawParchmentBg(ctx);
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
    drawSky3D(ctx, false);
    drawSea3D(ctx);
    seaHighlights(ctx, 5);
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
      drawShadedShip(ctx, ship);
      Sea.shipLabel(ctx, f.x, f.y - 110, f.name, f.hp, f.maxHp);
    }
    const aim = g.aim;
    if (aim.active) {
      Cannons.drawArc(ctx, g.player.x, g.player.y - 20, aim.x, aim.y, '#f5c542');
      Cannons.drawTargetRing(ctx, aim.x, aim.y, 26);
      const d = Math.round(Math.hypot(aim.x - g.player.x, aim.y - g.player.y) / 3);
      Cannons.drawRangeTag(ctx, (g.player.x + aim.x) / 2, (g.player.y + aim.y) / 2 - 24, 'RANGE ' + d + ' YD');
    }
    for (const s of g.smokes) drawSmoke3D(ctx, s.x, s.y, s.s, s.seed);
    for (const s of g.shots) Cannons.drawArc(ctx, s.x, s.y, s.tx, s.ty, s.color || '#f5c542');
    for (const h of g.hitTexts) Cannons.drawHitText(ctx, h.x, h.y, h.text);
    drawShadedShip(ctx, kestrel(g.player.x, g.player.y, 0.95, g.player.facing, g.player.heel));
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
