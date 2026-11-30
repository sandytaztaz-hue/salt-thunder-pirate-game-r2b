// ai.js — enemy ship AI and the hazards: hostile sloops and the galleon
// manoeuvre to a broadside and fire back, Gorm rises on a slam timer, and
// whirlpools pull ships off course. Plain arithmetic, no engine.
(function () {
  'use strict';

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function angDiff(a, b) {
    let d = b - a;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return d;
  }

  // One enemy update step. Returns shot events {x, y, tx, ty, damage}.
  function updateFoe(foe, player, dt, bounds) {
    const shots = [];
    if (foe.mode === 'crippled') return shots;
    const dx = player.x - foe.x, dy = player.y - foe.y;
    const dist = Math.hypot(dx, dy) || 1;
    const toPlayer = Math.atan2(dy, dx);
    let want;
    if (foe.hp < foe.maxHp * 0.3) foe.mode = 'flee';
    if (foe.mode === 'flee') want = Math.atan2(-dy, -dx);
    else if (dist > 320) want = toPlayer;
    else if (dist < 170) want = toPlayer + Math.PI / 2;
    else want = toPlayer + Math.PI / 2.4;
    foe.heading += clamp(angDiff(foe.heading, want), -foe.turnRate * dt, foe.turnRate * dt);
    const spd = foe.mode === 'flee' ? foe.speed * 1.25 : foe.speed;
    foe.x += Math.cos(foe.heading) * spd * dt;
    foe.y += Math.sin(foe.heading) * spd * dt * 0.55;
    foe.x = clamp(foe.x, 60, bounds.w - 60);
    foe.y = clamp(foe.y, 120, bounds.h - 30);
    foe.fireCooldown -= dt;
    const abeam = Math.abs(Math.abs(angDiff(foe.heading, toPlayer)) - Math.PI / 2) < 0.5;
    if (foe.fireCooldown <= 0 && abeam && dist < 420) {
      foe.fireCooldown = 4.5 + Math.random() * 2;
      shots.push({ x: foe.x, y: foe.y, tx: player.x, ty: player.y, damage: 6 + Math.floor(Math.random() * 8) });
    }
    return shots;
  }

  // Gorm's rise-and-slam cycle: dormant → rising (slamIn counts down) →
  // slamming (damages the player if close) → dormant.
  function updateGorm(gorm, player, dt) {
    let slammed = false;
    if (gorm.state === 'dormant') {
      gorm.timer -= dt;
      if (gorm.timer <= 0) {
        gorm.state = 'rising'; gorm.slamIn = 3;
        gorm.x = player.x + 190; gorm.y = player.y - 70;
      }
    } else if (gorm.state === 'rising') {
      gorm.slamIn -= dt;
      gorm.x += (player.x - gorm.x) * 0.1 * dt;
      gorm.y += (player.y - gorm.y) * 0.1 * dt;
      if (gorm.slamIn <= 0) {
        gorm.state = 'slamming'; gorm.timer = 1.2;
        if (Math.hypot(player.x - gorm.x, player.y - gorm.y) < 240) { player.hull -= 22; slammed = true; }
      }
    } else if (gorm.state === 'slamming') {
      gorm.timer -= dt;
      if (gorm.timer <= 0) { gorm.state = 'dormant'; gorm.timer = 26 + Math.random() * 10; }
    }
    return slammed;
  }

  function whirlpoolPull(ship, pool, dt) {
    const dx = pool.x - ship.x, dy = pool.y - ship.y;
    const d = Math.hypot(dx, dy) || 1;
    if (d < pool.r) {
      const pull = (1 - d / pool.r) * 26 * dt;
      ship.x += (dx / d) * pull;
      ship.y += (dy / d) * pull;
      ship.heading += 0.12 * dt * (1 - d / pool.r);
      if (d < 26) ship.hull -= 6 * dt;
    }
  }

  // Wind speed factor: 1.0 running downwind, 0.55 beating into it.
  function windFactor(heading, windDir) {
    const rel = Math.abs(angDiff(heading, windDir));
    return 0.55 + 0.45 * Math.cos(rel * 0.5);
  }

  window.AI = { updateFoe, updateGorm, whirlpoolPull, windFactor, clamp, angDiff };
})();
