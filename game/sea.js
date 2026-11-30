// sea.js — the INKWAKE sea: warm orange-to-peach sky, teal water with
// whitecaps and wind lines, chart-grid water, islands, squalls, whirlpools,
// and small dark sea-label pills. Daylight throughout.
(function () {
  'use strict';

  var W = 1280, H = 480, SKY = 96;

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  // Warm orange/peach daytime sky with a pale sun and soft clouds.
  function drawSky(ctx, sunX, sunY) {
    const g = ctx.createLinearGradient(0, 0, 0, SKY);
    g.addColorStop(0, '#f5a65b');
    g.addColorStop(0.55, '#fbc98d');
    g.addColorStop(1, '#ffe3b8');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, SKY);
    const halo = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 56);
    halo.addColorStop(0, 'rgba(255,246,190,0.95)');
    halo.addColorStop(0.5, 'rgba(255,240,170,0.4)');
    halo.addColorStop(1, 'rgba(255,240,170,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(sunX - 60, sunY - 60, 120, 120);
    ctx.fillStyle = '#fff6c9';
    ctx.beginPath(); ctx.arc(sunX, sunY, 24, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fffbe0';
    ctx.beginPath(); ctx.arc(sunX, sunY, 17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    cloud(ctx, 150, 34, 46); cloud(ctx, 700, 26, 38); cloud(ctx, 1080, 44, 52); cloud(ctx, 940, 20, 30);
  }

  function cloud(ctx, x, y, s) {
    ctx.beginPath();
    ctx.ellipse(x, y, s, s * 0.32, 0, 0, Math.PI * 2);
    ctx.ellipse(x - s * 0.45, y + 3, s * 0.55, s * 0.26, 0, 0, Math.PI * 2);
    ctx.ellipse(x + s * 0.5, y + 3, s * 0.6, s * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Peach sky variant for the prize screen (warmer, pinker).
  function drawPeachSky(ctx, sunX, sunY) {
    const g = ctx.createLinearGradient(0, 0, 0, SKY);
    g.addColorStop(0, '#f2a08c');
    g.addColorStop(0.55, '#f9c4a8');
    g.addColorStop(1, '#ffe0c2');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, SKY);
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    cloud(ctx, 200, 30, 50); cloud(ctx, 900, 26, 44); cloud(ctx, 1150, 40, 36);
    void sunX; void sunY;
  }

  function drawSea(ctx) {
    const g = ctx.createLinearGradient(0, SKY, 0, H);
    g.addColorStop(0, '#2f96ab');
    g.addColorStop(0.45, '#1e7d92');
    g.addColorStop(1, '#12586d');
    ctx.fillStyle = g;
    ctx.fillRect(0, SKY, W, H - SKY);
    ctx.fillStyle = 'rgba(255,244,180,0.10)';
    for (let i = 0; i < 7; i++) {
      const y = SKY + 14 + i * 12;
      ctx.fillRect(430 + ((i * 37) % 90) - 45, y, 120 - i * 9, 3);
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.09)'; ctx.lineWidth = 1;
    for (let x = 64; x < W; x += 64) { ctx.beginPath(); ctx.moveTo(x, SKY); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = SKY + 32; y < H; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,255,255,0.07)';
    for (const [cx, cy, r] of [[330, 300, 150], [760, 250, 180], [1080, 330, 130], [120, 180, 110]]) {
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    }
    waterRose(ctx, 1080, 350, 26);
    waterRose(ctx, 180, 400, 20);
  }

  function waterRose(ctx, x, y, r) {
    ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, r * 0.55, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      ctx.lineTo(x + Math.cos(a + 0.3) * r * 0.3, y + Math.sin(a + 0.3) * r * 0.3);
      ctx.lineTo(x + Math.cos(a - 0.3) * r * 0.3, y + Math.sin(a - 0.3) * r * 0.3);
      ctx.closePath(); ctx.fill();
    }
  }

  function drawSeaTexture(ctx, amount, seed) {
    let s = seed;
    const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    const caps = Math.floor(26 * amount);
    for (let i = 0; i < caps; i++) {
      const x = 40 + rnd() * 1200, y = 110 + rnd() * 350, w = 8 + rnd() * 16;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + w / 2, y - 3, x + w, y);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 1.2;
    const lines = Math.floor(18 * amount);
    for (let i = 0; i < lines; i++) {
      const x = 40 + rnd() * 1200, y = 110 + rnd() * 350, w = 14 + rnd() * 22;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y - 3); ctx.stroke();
    }
  }

  function drawSquall(ctx, x, y, r) {
    ctx.save();
    ctx.setLineDash([7, 6]);
    ctx.strokeStyle = 'rgba(190,220,235,0.75)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(190,220,235,0.4)';
    ctx.beginPath(); ctx.arc(x, y, r * 0.6, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  function drawWhirlpool(ctx, x, y, r) {
    ctx.save();
    ctx.strokeStyle = 'rgba(220,240,248,0.55)'; ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(x, y, r * (1 - i * 0.28), Math.PI * 0.15 + i * 0.7, Math.PI * 1.5 + i * 0.7);
      ctx.stroke();
    }
    ctx.fillStyle = '#0a3a4a';
    ctx.beginPath(); ctx.ellipse(x, y, r * 0.22, r * 0.13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawSaltquay(ctx, x, y, s) {
    ctx.save();
    ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = '#d9c08a';
    ctx.beginPath(); ctx.ellipse(0, 4, 46, 16, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5da24a';
    ctx.beginPath(); ctx.ellipse(0, 0, 40, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#4a8a3c';
    ctx.beginPath(); ctx.ellipse(-12, -2, 14, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(14, 2, 12, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f4f1e6';
    ctx.fillRect(-4, -34, 8, 32);
    ctx.fillStyle = '#c0392b';
    ctx.fillRect(-4, -28, 8, 5); ctx.fillRect(-4, -16, 8, 5);
    ctx.fillStyle = '#2b2b2b';
    ctx.fillRect(-5, -39, 10, 6);
    ctx.fillStyle = '#ffe98a';
    ctx.beginPath(); ctx.arc(0, -36, 3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(x, y + 4, 52 * s, 18 * s, 0, 0, Math.PI * 2); ctx.stroke();
  }

  function drawWreck(ctx, x, y, s) {
    ctx.save();
    ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = '#8d8578';
    ctx.beginPath();
    ctx.moveTo(-34, 8); ctx.quadraticCurveTo(-30, -14, -8, -16);
    ctx.quadraticCurveTo(16, -18, 30, -6); ctx.quadraticCurveTo(36, 4, 28, 10);
    ctx.quadraticCurveTo(0, 16, -34, 8);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6f675c';
    ctx.beginPath(); ctx.ellipse(4, -6, 16, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#4a2f16'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-6, -14); ctx.lineTo(-14, -34); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(0, 10, 38, 7, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  function drawReef(ctx, x, y, s) {
    ctx.save();
    ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = '#c99a7a';
    const spikes = [[-40, 8, -28, -12], [-22, 6, -10, -20], [-4, 8, 6, -14], [14, 6, 26, -10], [28, 8, 40, -4]];
    for (const [x0, y0, x1, y1] of spikes) {
      ctx.beginPath();
      ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.lineTo(x0 + 12, y0);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#a87a5c';
    ctx.beginPath(); ctx.ellipse(0, 8, 44, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, 9, 48, 10, 0, 0.2, Math.PI - 0.2); ctx.stroke();
    ctx.restore();
  }

  // Green island for the prize screen centre.
  function drawGreenIsle(ctx, x, y, s) {
    ctx.save();
    ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = '#d9c08a';
    ctx.beginPath(); ctx.ellipse(0, 4, 60, 15, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5da24a';
    ctx.beginPath(); ctx.ellipse(0, 0, 54, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#4a8a3c';
    ctx.beginPath(); ctx.ellipse(-18, -3, 16, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(16, 1, 14, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function seaLabel(ctx, x, y, text) {
    ctx.save();
    ctx.font = 'bold 11px Arial, Helvetica, sans-serif';
    const w = ctx.measureText(text).width + 16;
    ctx.fillStyle = 'rgba(5,22,40,0.88)';
    rr(ctx, x - w / 2, y - 10, w, 20, 5); ctx.fill();
    ctx.strokeStyle = 'rgba(217,164,65,0.55)'; ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#f2ead8';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y + 0.5);
    ctx.restore();
  }

  function shipLabel(ctx, x, y, text, hp, maxHp) {
    ctx.save();
    ctx.font = 'bold 11px Arial, Helvetica, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const w = ctx.measureText(text).width + 16;
    ctx.fillStyle = 'rgba(5,22,40,0.88)';
    rr(ctx, x - w / 2, y - 10, w, 20, 5); ctx.fill();
    ctx.strokeStyle = 'rgba(217,164,65,0.55)'; ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#f2ead8';
    ctx.fillText(text, x, y + 0.5);
    if (hp !== undefined) {
      const bw = 92, bh = 6;
      ctx.fillStyle = 'rgba(5,22,40,0.85)';
      ctx.fillRect(x - bw / 2, y + 12, bw, bh);
      ctx.fillStyle = hp / maxHp > 0.5 ? '#58c96b' : hp / maxHp > 0.25 ? '#e8a33a' : '#d94f3d';
      ctx.fillRect(x - bw / 2, y + 12, bw * Math.max(0, hp / maxHp), bh);
    }
    ctx.restore();
  }

  window.Sea = {
    drawSky, drawPeachSky, drawSea, drawSeaTexture,
    drawSquall, drawWhirlpool, drawSaltquay, drawWreck, drawReef, drawGreenIsle,
    seaLabel, shipLabel, SKY,
  };
})();
