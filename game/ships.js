// ships.js — detailed vector ship art for Salt & Thunder (INKWAKE rebuild):
// wooden hulls with planking, bellying cloth sails with seams, rigging,
// flags, wakes, 1–3 readable crew figures on every deck, and Gorm.
// No image assets: everything is drawn with canvas paths.
(function () {
  'use strict';

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function poly(ctx, pts) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
  }

  // One readable deck figure (~18px at scale 1): legs, torso, arms by pose,
  // head with a hat. Poses: helm / haul / gun / look.
  function drawCrew(ctx, x, y, s, shirt, hat, pose) {
    ctx.save();
    ctx.translate(x, y); ctx.scale(s, s);
    ctx.lineCap = 'round';
    const skin = '#e8b98a', dark = '#2b2118';
    ctx.strokeStyle = dark; ctx.lineWidth = 3;
    if (pose === 'gun') {
      ctx.beginPath(); ctx.moveTo(-2, -2); ctx.lineTo(-6, 8); ctx.moveTo(2, -2); ctx.lineTo(6, 6); ctx.stroke();
      ctx.fillStyle = shirt;
      ctx.beginPath(); ctx.ellipse(0, -6, 5.5, 6.5, 0.35, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = skin; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(3, -8); ctx.lineTo(12, -10); ctx.stroke();
      ctx.strokeStyle = '#6b4423'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(11, -11); ctx.lineTo(17, -12); ctx.stroke();
    } else if (pose === 'haul') {
      ctx.beginPath(); ctx.moveTo(-3, 0); ctx.lineTo(-7, 9); ctx.moveTo(2, 0); ctx.lineTo(6, 9); ctx.stroke();
      ctx.fillStyle = shirt;
      ctx.beginPath(); ctx.ellipse(-1, -6, 5.5, 6.5, -0.4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = skin; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(-2, -10); ctx.lineTo(-8, -17); ctx.moveTo(1, -10); ctx.lineTo(-4, -18); ctx.stroke();
      ctx.strokeStyle = '#c9b18a'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-8, -17); ctx.lineTo(-12, -26); ctx.stroke();
    } else if (pose === 'look') {
      ctx.beginPath(); ctx.moveTo(-2, 0); ctx.lineTo(-3, 9); ctx.moveTo(2, 0); ctx.lineTo(3, 9); ctx.stroke();
      ctx.fillStyle = shirt;
      ctx.beginPath(); ctx.ellipse(0, -5, 5.5, 6.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = skin; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(3, -9); ctx.lineTo(10, -13); ctx.stroke();
      ctx.strokeStyle = '#3a2c17'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(9, -14); ctx.lineTo(15, -17); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.moveTo(-2, 0); ctx.lineTo(-3, 9); ctx.moveTo(2, 0); ctx.lineTo(3, 9); ctx.stroke();
      ctx.fillStyle = shirt;
      ctx.beginPath(); ctx.ellipse(0, -5, 5.5, 6.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = skin; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(-3, -9); ctx.lineTo(-9, -6); ctx.moveTo(3, -9); ctx.lineTo(9, -6); ctx.stroke();
    }
    ctx.fillStyle = skin;
    ctx.beginPath(); ctx.arc(0, -15, 4, 0, Math.PI * 2); ctx.fill();
    if (hat === 'tricorn') {
      ctx.fillStyle = '#1d2733';
      ctx.beginPath(); ctx.ellipse(0, -17.5, 6.5, 2.6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-5, -17); ctx.quadraticCurveTo(0, -23, 5, -17); ctx.closePath(); ctx.fill();
    } else if (hat === 'bandana') {
      ctx.fillStyle = '#c0392b';
      ctx.beginPath(); ctx.arc(0, -16, 4.2, Math.PI, 0); ctx.closePath(); ctx.fill();
      ctx.fillRect(3, -17, 3, 2);
    } else if (hat === 'straw') {
      ctx.fillStyle = '#d9c27a';
      ctx.beginPath(); ctx.ellipse(0, -17, 6, 2.2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(0, -17.5, 3, Math.PI, 0); ctx.fill();
    } else {
      ctx.fillStyle = '#24344d';
      ctx.beginPath(); ctx.arc(0, -16.5, 4, Math.PI, 0); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }

  function drawWheel(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.strokeStyle = '#5a3a1c'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 6, Math.sin(a) * 6);
      ctx.lineTo(Math.cos(a) * 9.5, Math.sin(a) * 9.5);
      ctx.stroke();
    }
    ctx.fillStyle = '#7a5228';
    ctx.beginPath(); ctx.arc(0, 0, 2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawDeckCannon(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = '#22262b';
    ctx.beginPath(); ctx.ellipse(0, 0, 7, 3.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#33383f'; ctx.fillRect(-2, -3, 12, 4);
    ctx.fillStyle = '#6b4423'; ctx.fillRect(-7, 2, 4, 3); ctx.fillRect(4, 2, 4, 3);
    ctx.restore();
  }

  function drawSquareSail(ctx, x, y, w, h, light, base, dark, belly) {
    const g = ctx.createLinearGradient(x - w / 2, y, x + w / 2, y);
    g.addColorStop(0, dark); g.addColorStop(0.35, base); g.addColorStop(0.62, light); g.addColorStop(1, dark);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y);
    ctx.quadraticCurveTo(x - w / 2 + w * 0.12, y + h * 0.55, x - w * 0.28, y + h);
    ctx.quadraticCurveTo(x, y + h + belly, x + w * 0.28, y + h);
    ctx.quadraticCurveTo(x + w / 2 - w * 0.12, y + h * 0.55, x + w / 2, y);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(60,40,20,0.35)'; ctx.lineWidth = 1;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(x + (i * w) / 5, y + 2);
      ctx.quadraticCurveTo(x + (i * w) / 5 + belly * 0.3, y + h * 0.6, x + (i * w) / 5.4, y + h - 1);
      ctx.stroke();
    }
    ctx.strokeStyle = '#4a2f16'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - w / 2 - 4, y); ctx.lineTo(x + w / 2 + 4, y); ctx.stroke();
    ctx.strokeStyle = 'rgba(40,26,12,0.6)'; ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x - w * 0.28, y + h);
    ctx.quadraticCurveTo(x, y + h + belly, x + w * 0.28, y + h);
    ctx.stroke();
  }

  function drawJib(ctx, x0, y0, x1, y1, x2, y2, light, base, dark) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, light); g.addColorStop(0.55, base); g.addColorStop(1, dark);
    ctx.fillStyle = g;
    poly(ctx, [[x0, y0], [x1, y1], [x2, y2]]); ctx.fill();
  }

  function drawHull(ctx, s, hull, hullDark, hullLight, trim, gunports, decks) {
    const W = 118 * s, H = 26 * s;
    const g = ctx.createLinearGradient(0, -H, 0, H);
    g.addColorStop(0, hullLight); g.addColorStop(0.45, hull); g.addColorStop(1, hullDark);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-W, -H * 0.72);
    ctx.quadraticCurveTo(-W * 0.4, -H * 0.42, 0, -H * 0.5);
    ctx.quadraticCurveTo(W * 0.55, -H * 0.58, W, -H * 0.34);
    ctx.quadraticCurveTo(W * 1.02, H * 0.1, W * 0.82, H * 0.62);
    ctx.quadraticCurveTo(W * 0.3, H, -W * 0.55, H * 0.86);
    ctx.quadraticCurveTo(-W * 0.94, H * 0.72, -W, -H * 0.72);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(30,18,8,0.45)'; ctx.lineWidth = 1;
    for (let i = 1; i <= 3; i++) {
      const yy = -H * 0.5 + (i * H) / 3.4;
      ctx.beginPath();
      ctx.moveTo(-W * 0.97, yy - H * 0.1);
      ctx.quadraticCurveTo(0, yy + H * 0.22, W * 0.9, yy - H * 0.05);
      ctx.stroke();
    }
    ctx.strokeStyle = trim; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-W, -H * 0.72);
    ctx.quadraticCurveTo(-W * 0.4, -H * 0.42, 0, -H * 0.5);
    ctx.quadraticCurveTo(W * 0.55, -H * 0.58, W, -H * 0.34);
    ctx.stroke();
    for (let i = 0; i < gunports; i++) {
      const gx = gunports === 1 ? 0 : -W * 0.55 + (i * W * 1.1) / (gunports - 1);
      ctx.fillStyle = '#14100c';
      ctx.beginPath(); ctx.arc(gx, H * 0.12, 4.4 * s + 1, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = trim; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(gx, H * 0.12, 4.4 * s + 1, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = hullDark;
    rr(ctx, -W - 2 * s, -H * 1.5, W * 0.3, H * 0.85, 3 * s); ctx.fill();
    ctx.fillStyle = hull;
    rr(ctx, -W - 2 * s, -H * 1.5, W * 0.3, H * 0.4, 3 * s); ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.fillRect(-W * 0.94, -H * 1.34, 4 * s, 5 * s);
    ctx.fillRect(-W * 0.8, -H * 1.34, 4 * s, 5 * s);
    ctx.strokeStyle = trim; ctx.lineWidth = 1.4;
    ctx.strokeRect(-W - 2 * s, -H * 1.5, W * 0.3, H * 0.85);
    if (decks > 1) {
      ctx.fillStyle = hullDark;
      rr(ctx, -W * 0.78, -H * 2.05, W * 0.26, H * 0.6, 3 * s); ctx.fill();
      ctx.fillStyle = '#ffe9a8';
      ctx.fillRect(-W * 0.72, -H * 1.9, 3.4 * s, 4.4 * s);
    }
    ctx.strokeStyle = '#4a2f16'; ctx.lineWidth = 3 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(W * 0.94, -H * 0.3); ctx.lineTo(W * 1.22, -H * 1.05); ctx.stroke();
    ctx.fillStyle = trim;
    ctx.beginPath(); ctx.arc(W * 1.0, -H * 0.42, 3.4 * s, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(20,12,6,0.7)'; ctx.lineWidth = 1.2;
    for (let i = 0; i < 5; i++) {
      const px = -W * 0.8 + (i * W * 1.6) / 4;
      ctx.beginPath(); ctx.moveTo(px, -H * 0.5); ctx.lineTo(px, -H * 0.78); ctx.stroke();
    }
  }

  function drawShip(ctx, ship) {
    const s = ship.s || 1;
    ctx.save();
    ctx.translate(ship.x, ship.y);
    ctx.rotate(ship.heel || 0);
    if (ship.facing < 0) ctx.scale(-1, 1);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath(); ctx.ellipse(-118 * s, 12 * s, 26 * s, 5 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(96 * s, 10 * s, 34 * s, 6 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 2 * s;
    ctx.beginPath(); ctx.moveTo(-118 * s, 14 * s); ctx.quadraticCurveTo(-160 * s, 18 * s, -195 * s, 10 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(96 * s, 12 * s); ctx.quadraticCurveTo(140 * s, 20 * s, 175 * s, 12 * s); ctx.stroke();
    const isGalleon = ship.kind === 'galleon';
    const mastH = isGalleon ? 132 * s : 108 * s;
    const masts = isGalleon
      ? [{ x: -58 * s, top: -mastH * 0.92 }, { x: 6 * s, top: -mastH }, { x: 62 * s, top: -mastH * 0.78 }]
      : [{ x: -14 * s, top: -mastH }, { x: 58 * s, top: -mastH * 0.72 }];
    ctx.strokeStyle = '#4a2f16'; ctx.lineWidth = 3.4 * s; ctx.lineCap = 'round';
    for (const m of masts) {
      ctx.beginPath(); ctx.moveTo(m.x, -10 * s); ctx.lineTo(m.x, m.top); ctx.stroke();
    }
    const sl = ship.sailLight, sb = ship.sail, sd = ship.sailDark;
    if (isGalleon) {
      drawSquareSail(ctx, 6 * s, -mastH * 0.94, 84 * s, 44 * s, sl, sb, sd, 7 * s);
      drawSquareSail(ctx, 6 * s, -mastH * 0.58, 96 * s, 46 * s, sl, sb, sd, 8 * s);
      drawSquareSail(ctx, -58 * s, -mastH * 0.86, 62 * s, 36 * s, sl, sb, sd, 6 * s);
      drawSquareSail(ctx, -58 * s, -mastH * 0.55, 70 * s, 38 * s, sl, sb, sd, 6 * s);
      drawSquareSail(ctx, 62 * s, -mastH * 0.72, 56 * s, 32 * s, sl, sb, sd, 5 * s);
      drawSquareSail(ctx, 62 * s, -mastH * 0.45, 64 * s, 34 * s, sl, sb, sd, 5 * s);
      drawJib(ctx, 118 * s, -16 * s, 62 * s, -mastH * 0.72, 96 * s, -30 * s, sl, sb, sd);
    } else {
      drawSquareSail(ctx, -14 * s, -mastH * 0.92, 78 * s, 42 * s, sl, sb, sd, 7 * s);
      drawSquareSail(ctx, -14 * s, -mastH * 0.56, 92 * s, 46 * s, sl, sb, sd, 9 * s);
      drawSquareSail(ctx, 58 * s, -mastH * 0.66, 58 * s, 34 * s, sl, sb, sd, 6 * s);
      drawSquareSail(ctx, 58 * s, -mastH * 0.4, 68 * s, 36 * s, sl, sb, sd, 6 * s);
      drawJib(ctx, 118 * s, -16 * s, 58 * s, -mastH * 0.66, 98 * s, -30 * s, sl, sb, sd);
    }
    ctx.strokeStyle = 'rgba(25,16,8,0.75)'; ctx.lineWidth = 1;
    for (const m of masts) {
      ctx.beginPath(); ctx.moveTo(m.x, m.top); ctx.lineTo(m.x + 118 * s, -14 * s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(m.x, m.top); ctx.lineTo(m.x - 118 * s, -14 * s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(m.x, m.top - 6 * s); ctx.lineTo(m.x - 26 * s, -12 * s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(m.x, m.top - 6 * s); ctx.lineTo(m.x + 26 * s, -12 * s); ctx.stroke();
    }
    if (masts.length > 1) {
      ctx.beginPath(); ctx.moveTo(masts[0].x, masts[0].top); ctx.lineTo(masts[1].x, masts[1].top + 8 * s); ctx.stroke();
    }
    drawHull(ctx, s, ship.hull, ship.hullDark, ship.hullLight, ship.trim, isGalleon ? 5 : 3, isGalleon ? 2 : 1);
    const mainTop = masts[isGalleon ? 1 : 0];
    ctx.fillStyle = ship.trim;
    ctx.beginPath();
    ctx.moveTo(mainTop.x, mainTop.top - 2 * s);
    ctx.lineTo(mainTop.x + 16 * s, mainTop.top + 1 * s);
    ctx.lineTo(mainTop.x, mainTop.top + 4 * s);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = ship.flag;
    ctx.fillRect(-118 * s, -44 * s, 12 * s, 7 * s);
    if (ship.crippled) {
      ctx.fillStyle = 'rgba(20,16,12,0.85)';
      ctx.beginPath();
      ctx.moveTo(-30 * s, -mastH * 0.5);
      ctx.lineTo(-6 * s, -mastH * 0.42);
      ctx.lineTo(-18 * s, -mastH * 0.3);
      ctx.lineTo(-34 * s, -mastH * 0.38);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#4a2f16'; ctx.lineWidth = 3 * s;
      ctx.beginPath(); ctx.moveTo(58 * s, -mastH * 0.66); ctx.lineTo(78 * s, -mastH * 0.3); ctx.stroke();
    }
    if (ship.struck) { // struck colours: white flag at the stern
      ctx.fillStyle = '#f2ead8';
      ctx.fillRect(-118 * s, -52 * s, 14 * s, 8 * s);
    }
    drawWheel(ctx, -88 * s, -22 * s, s);
    for (const c of ship.crew || []) drawCrew(ctx, c.dx * s, -12 * s, s, c.shirt, c.hat, c.pose);
    drawDeckCannon(ctx, 78 * s, -12 * s, s);
    ctx.restore();
  }

  // Gorm the Tidebreaker: huge teal monster rising from the water, amber eyes,
  // dark dorsal spikes. Daylight version: bright teal, no storm murk.
  function drawGorm(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y);
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, 34 * s, 150 * s, 14 * s, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.3)';
    ctx.beginPath(); ctx.ellipse(0, 38 * s, 185 * s, 18 * s, 0, 0, Math.PI * 2); ctx.stroke();
    const g = ctx.createLinearGradient(0, -120 * s, 0, 40 * s);
    g.addColorStop(0, '#2fa08f'); g.addColorStop(0.55, '#1f7a72'); g.addColorStop(1, '#155e58');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-120 * s, 36 * s);
    ctx.quadraticCurveTo(-135 * s, -40 * s, -88 * s, -88 * s);
    ctx.quadraticCurveTo(-48 * s, -122 * s, 0, -120 * s);
    ctx.quadraticCurveTo(52 * s, -118 * s, 90 * s, -84 * s);
    ctx.quadraticCurveTo(132 * s, -38 * s, 120 * s, 36 * s);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.beginPath(); ctx.ellipse(0, -8 * s, 78 * s, 52 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0e3a35';
    for (let i = -2; i <= 2; i++) {
      const sx = i * 42 * s, sy = -112 * s + Math.abs(i) * 10 * s;
      ctx.beginPath();
      ctx.moveTo(sx - 13 * s, sy + 12 * s);
      ctx.lineTo(sx, sy - 22 * s);
      ctx.lineTo(sx + 13 * s, sy + 12 * s);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#0e3a35';
    ctx.beginPath(); ctx.ellipse(-38 * s, -72 * s, 16 * s, 6 * s, -0.15, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(38 * s, -72 * s, 16 * s, 6 * s, 0.15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffb52e';
    ctx.beginPath(); ctx.arc(-38 * s, -66 * s, 7 * s, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(38 * s, -66 * s, 7 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath(); ctx.arc(-38 * s, -68 * s, 2.6 * s, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(38 * s, -68 * s, 2.6 * s, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#0e3a35'; ctx.lineWidth = 3 * s;
    ctx.beginPath(); ctx.moveTo(-52 * s, -30 * s); ctx.quadraticCurveTo(0, -20 * s, 52 * s, -30 * s); ctx.stroke();
    ctx.fillStyle = '#f4ead2';
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 14 * s - 3 * s, -26 * s);
      ctx.lineTo(i * 14 * s, -19 * s);
      ctx.lineTo(i * 14 * s + 3 * s, -26 * s);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    for (const [px, py, pr] of [[-128, 30, 6], [-108, 36, 4], [126, 30, 6], [108, 36, 4], [-60, 38, 5], [62, 38, 5]]) {
      ctx.beginPath(); ctx.arc(px * s, py * s, pr * s, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  window.Ships = { drawShip, drawGorm, drawCrew };
})();
