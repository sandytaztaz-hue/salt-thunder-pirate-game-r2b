// cannons.js — cannon fire visuals: the golden dashed arc, the chain-shot
// link arc, the big fluffy muzzle-smoke cloud (shot 1 only), hit text,
// target rings and small dark pills. Pure drawing; firing rules live in game.js.
(function () {
  'use strict';

  function drawArc(ctx, x0, y0, x1, y1, color) {
    const mx = (x0 + x1) / 2, my = Math.min(y0, y1) - Math.abs(x1 - x0) * 0.16 - 18;
    ctx.save();
    ctx.setLineDash([10, 7]);
    ctx.strokeStyle = color || '#f5c542';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(mx, my, x1, y1);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // Chain-shot arc: the curve drawn as a string of small linked balls.
  function drawChainArc(ctx, x0, y0, x1, y1) {
    const mx = (x0 + x1) / 2, my = Math.min(y0, y1) - Math.abs(x1 - x0) * 0.16 - 18;
    ctx.save();
    for (let i = 0; i <= 16; i++) {
      const t = i / 16, u = 1 - t;
      const x = u * u * x0 + 2 * u * t * mx + t * t * x1;
      const y = u * u * y0 + 2 * u * t * my + t * t * y1;
      ctx.fillStyle = i % 2 ? '#f5c542' : '#ffe9a8';
      ctx.beginPath(); ctx.arc(x, y, 4.2, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(60,40,10,0.7)'; ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawSmoke(ctx, x, y, s, seed) {
    let sd = seed || 7;
    const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
    ctx.save();
    const puffs = [
      [0, 0, 30], [26, -8, 26], [-24, -6, 24], [48, 2, 22], [-44, 4, 20],
      [12, -20, 22], [-10, -18, 20], [66, -6, 17], [-62, -2, 16], [30, 12, 18],
      [-28, 12, 16], [84, 4, 13], [-78, 8, 12], [52, -18, 14], [-48, -16, 13],
    ];
    for (const [dx, dy, r] of puffs) {
      const jx = (rnd() - 0.5) * 6, jy = (rnd() - 0.5) * 5;
      const g = ctx.createRadialGradient(x + dx * s + jx, y + dy * s + jy, r * s * 0.15, x + dx * s + jx, y + dy * s + jy, r * s);
      g.addColorStop(0, 'rgba(255,255,255,0.92)');
      g.addColorStop(0.7, 'rgba(250,250,248,0.55)');
      g.addColorStop(1, 'rgba(250,250,248,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x + dx * s + jx, y + dy * s + jy, r * s, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawWisp(ctx, x, y, s) {
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath(); ctx.arc(x, y, 9 * s, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 10 * s, y - 4 * s, 7 * s, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x - 9 * s, y - 3 * s, 6 * s, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawTargetRing(ctx, x, y, r, color) {
    ctx.save();
    ctx.strokeStyle = color || '#f5c542';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, r * 0.45, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * (r + 3), y + Math.sin(a) * (r + 3));
      ctx.lineTo(x + Math.cos(a) * (r + 11), y + Math.sin(a) * (r + 11));
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawHitText(ctx, x, y, text) {
    ctx.save();
    ctx.font = 'bold 22px Arial, Helvetica, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(20,10,0,0.85)';
    ctx.strokeText(text, x, y);
    ctx.fillStyle = '#ffb52e';
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  function drawPill(ctx, x, y, text, fg, bg) {
    ctx.save();
    ctx.font = 'bold 11px Arial, Helvetica, sans-serif';
    const w = ctx.measureText(text).width + 18;
    ctx.fillStyle = bg || 'rgba(5,22,40,0.9)';
    ctx.beginPath();
    ctx.moveTo(x - w / 2 + 9, y - 10);
    ctx.arcTo(x + w / 2, y - 10, x + w / 2, y + 10, 9);
    ctx.arcTo(x + w / 2, y + 10, x - w / 2, y + 10, 9);
    ctx.arcTo(x - w / 2, y + 10, x - w / 2, y - 10, 9);
    ctx.arcTo(x - w / 2, y - 10, x + w / 2, y - 10, 9);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(217,164,65,0.6)'; ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = fg || '#f2ead8';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y + 0.5);
    ctx.restore();
  }

  // Red range tag (INKWAKE style): red fill, cream bold text.
  function drawRangeTag(ctx, x, y, text) {
    ctx.save();
    ctx.font = 'bold 13px Arial, Helvetica, sans-serif';
    const w = ctx.measureText(text).width + 18;
    ctx.fillStyle = '#c0392b';
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y - 11);
    ctx.lineTo(x + w / 2, y - 11);
    ctx.lineTo(x + w / 2, y + 11);
    ctx.lineTo(x - w / 2, y + 11);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#7e241a'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#ffe9d8';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y + 0.5);
    ctx.restore();
  }

  window.Cannons = { drawArc, drawChainArc, drawSmoke, drawWisp, drawTargetRing, drawHitText, drawPill, drawRangeTag };
})();
