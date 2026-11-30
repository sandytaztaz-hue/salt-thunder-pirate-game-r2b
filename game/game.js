// game.js — Salt & Thunder game state, loop and screens. Steer with A/D,
// trim sails with W/S, aim the cannon arc with the mouse, click to fire,
// M chart, Tab crew stations, E board/salvage, Q tide surge, P pause.
// Win: 800 gold and reach Treasure Isle. Lose: hull 0 or crew 0.
// ?shot=1..4 renders one deterministic showcase frame (used for screenshots).
(function () {
  'use strict';

  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');

  var params = new URLSearchParams(window.location.search);
  var shotNum = parseInt(params.get('shot') || '0', 10) || 0;

  function newGame() {
    var crew = Crew.newCrewState();
    return {
      screen: 'battle',
      crew: crew,
      player: { x: 640, y: 300, heading: -Math.PI / 2, speed: 0, hull: 133, maxHull: 160, sails: 82, facing: -1, heel: 0.04, sailTrim: 1 },
      foes: [
        { name: 'RED EEL', kind: 'sloop', x: 340, y: 260, heading: Math.PI / 2, speed: 34, turnRate: 0.7, hp: 96, maxHp: 160, fireCooldown: 3, mode: 'hunt', s: 0.9 },
        { name: 'BLACK TIDE', kind: 'galleon', x: 1050, y: 190, heading: Math.PI, speed: 26, turnRate: 0.5, hp: 160, maxHp: 160, fireCooldown: 5, mode: 'hunt', s: 0.62 },
        { name: 'STORM GALE', kind: 'sloop', x: 980, y: 330, heading: -Math.PI / 2, speed: 38, turnRate: 0.8, hp: 120, maxHp: 160, fireCooldown: 4, mode: 'hunt', s: 0.7 },
      ],
      gorm: { state: 'dormant', timer: 14, slamIn: 3, x: 0, y: 0 },
      whirl: { x: 560, y: 380, r: 30 },
      reload: 0, reloadMax: 1,
      aim: { active: false, x: 0, y: 0 },
      smokes: [], shots: [], hitTexts: [],
      banner: 'Full canvas raised — red sails sighted off Treasure Isle!',
      bannerT: 6,
      surge: 0, surgeCd: 0,
      crewMode: false,
      paused: false, over: null,
      salvageTaken: false,
      time: 0,
    };
  }

  var g = newGame();

  Input.attach(canvas, {
    onKey: function (k) {
      AudioFX.unlock();
      if (shotNum) return;
      if (k === 'p') { g.paused = !g.paused; return; }
      if (k === 'r' && g.over) { g = newGame(); return; }
      if (k === 'm') { g.screen = g.screen === 'chart' ? 'battle' : 'chart'; return; }
      if (k === 'tab') { g.crewMode = !g.crewMode; return; }
      if (k === 'q' && g.surgeCd <= 0) {
        g.surge = 3; g.surgeCd = 30;
        AudioFX.surge();
        g.banner = 'TIDE SURGE! The current takes the Kestrel.';
        g.bannerT = 3;
      }
      if (k === 'e') boardOrSalvage();
      if (g.crewMode && (k === '1' || k === '2' || k === '3')) reassign(k);
    },
  });

  function reassign(k) {
    var c = g.crew.crew;
    if (k === '1' && c.sailors > 0) { c.sailors--; c.gunners++; }
    if (k === '2' && c.gunners > 0) { c.gunners--; c.sailors++; }
    if (k === '3' && c.sailors > 0) { c.sailors--; c.carpenters++; }
    AudioFX.click();
  }

  function boardOrSalvage() {
    for (const f of g.foes) {
      if (f.mode === 'crippled' && Math.hypot(f.x - g.player.x, f.y - g.player.y) < 190) {
        Crew.addLoot(g.crew, 140);
        g.crew.sunk += 1; g.crew.prizes += 1;
        g.banner = 'BOARDING! Prize crew over the rail — +140 GOLD from the ' + f.name + '.';
        g.bannerT = 4;
        AudioFX.coins();
        f.hp = 0;
        return;
      }
    }
    if (!g.salvageTaken && Math.hypot(330 - g.player.x, 320 - g.player.y) < 120) {
      g.salvageTaken = true;
      Crew.addLoot(g.crew, 120);
      g.banner = 'SALVAGE! +120 GOLD from the Wreck of the Meridian.';
      g.bannerT = 4;
      AudioFX.coins();
    }
  }

  function fire() {
    var p = g.player;
    if (g.reload > 0 || g.paused || g.over) return;
    g.reloadMax = Crew.reloadSeconds(g.crew);
    g.reload = g.reloadMax;
    g.crew.broadsides += 1;
    var mx = p.x + (p.facing < 0 ? -100 : 100), my = p.y - 20;
    g.smokes.push({ x: mx, y: my, s: 1, seed: Math.floor(Math.random() * 900) + 1 });
    var tx = g.aim.x || mx - 200, ty = g.aim.y || my;
    g.shots.push({ x: mx, y: my - 10, tx: tx, ty: ty, color: '#f5c542', t: 0.5 });
    AudioFX.boom();
    var best = null, bestD = 1e9;
    for (const f of g.foes) {
      if (f.hp <= 0) continue;
      const d = Math.hypot(f.x - tx, f.y - ty);
      if (d < bestD) { bestD = d; best = f; }
    }
    var rangeYd = Math.round(Math.hypot(tx - p.x, ty - p.y) / 3);
    if (best && bestD < 90) {
      var dmg = 14 + Math.floor(Math.random() * 10);
      best.hp -= dmg;
      g.crew.hits += 1;
      g.crew.longestHit = Math.max(g.crew.longestHit, rangeYd);
      g.hitTexts.push({ x: best.x, y: best.y - 60, text: 'HIT! −' + dmg + ' HULL', t: 1.4 });
      if (best.hp <= 0) {
        best.hp = 0;
        best.mode = 'crippled';
        g.banner = best.name + ' crippled — board her [E] for the prize!';
        g.bannerT = 4;
      }
    } else {
      g.hitTexts.push({ x: tx, y: ty - 30, text: 'SPLASH — ' + rangeYd + ' YD', t: 1.0 });
      AudioFX.splash();
    }
  }

  function update(dt) {
    g.time += dt;
    if (g.bannerT > 0) { g.bannerT -= dt; if (g.bannerT <= 0) g.banner = ''; }
    g.reload = Math.max(0, g.reload - dt);
    g.surgeCd = Math.max(0, g.surgeCd - dt);
    g.surge = Math.max(0, g.surge - dt);
    for (const s of g.shots) s.t -= dt;
    g.shots = g.shots.filter(function (s) { return s.t > 0; });
    for (const h of g.hitTexts) h.t -= dt;
    g.hitTexts = g.hitTexts.filter(function (h) { return h.t > 0; });
    for (const s of g.smokes) s.s += dt * 0.4;
    g.smokes = g.smokes.filter(function (s) { return s.s < 2.2; });
    if (g.paused || g.over) return;
    var p = g.player;
    var turn = (Input.isDown('a') || Input.isDown('arrowleft') ? -1 : 0) + (Input.isDown('d') || Input.isDown('arrowright') ? 1 : 0);
    var trim = (Input.isDown('w') || Input.isDown('arrowup') ? 1 : 0) + (Input.isDown('s') || Input.isDown('arrowdown') ? -1 : 0);
    p.sailTrim = Math.max(0.3, Math.min(1, p.sailTrim + trim * 0.4 * dt));
    p.heading += turn * 0.9 * dt * (0.5 + p.speed / 60);
    var windDir = Math.PI / 4;
    var windF = AI.windFactor(p.heading, windDir);
    var base = 46 * Crew.sailFactor(g.crew) * p.sailTrim * windF;
    if (g.surge > 0) base *= 1.7;
    p.speed += (base - p.speed) * 0.8 * dt;
    p.x += Math.cos(p.heading) * p.speed * dt;
    p.y += Math.sin(p.heading) * p.speed * dt * 0.55;
    p.x = Math.max(70, Math.min(1210, p.x));
    p.y = Math.max(130, Math.min(450, p.y));
    p.facing = Math.cos(p.heading) >= 0 ? 1 : -1;
    p.heel = 0.04 + Math.sin(g.time * 1.4) * 0.012;
    AI.whirlpoolPull(p, g.whirl, dt);
    p.hull = Math.max(0, p.hull);
    g.aim.active = Input.mouse.x > 0;
    g.aim.x = Input.mouse.x; g.aim.y = Input.mouse.y;
    if (Input.consumeClick()) fire();
    for (const f of g.foes) {
      if (f.hp <= 0) continue;
      const shots = AI.updateFoe(f, p, dt, { w: 1280, h: 480 });
      for (const s of shots) {
        p.hull -= s.damage;
        g.hitTexts.push({ x: p.x, y: p.y - 60, text: 'HIT! −' + s.damage + ' HULL', t: 1.2 });
        AudioFX.distantBoom();
      }
      AI.whirlpoolPull(f, g.whirl, dt);
    }
    if (AI.updateGorm(g.gorm, p, dt)) {
      g.hitTexts.push({ x: p.x, y: p.y - 60, text: 'GORM SLAMS! −22 HULL', t: 1.4 });
      AudioFX.splash();
    }
    if (g.gorm.state === 'rising') {
      g.banner = 'GORM THE TIDEBREAKER RISES — brace for the slam!';
      g.bannerT = 0.2;
    }
    var distTreasure = Math.hypot(1150 - p.x, 230 - p.y);
    if (distTreasure < 90) g.crew.orders.reachLeagues = 0;
    else g.crew.orders.reachLeagues = Math.max(1, Math.ceil(distTreasure / 300));
    Crew.repairTick(g.crew, dt, false);
    g.crew.hull = p.hull; g.crew.hullMax = p.maxHull;
    if (p.hull <= 0) {
      g.over = { win: false, text: 'The Kestrel went down with all hands — hull torn open off Shatter Reef.' };
    } else if (Crew.totalHands(g.crew) <= 0) {
      g.over = { win: false, text: 'No hands left to work the ship — the Kestrel drifts, crewless.' };
    } else if (g.crew.gold >= 800 && g.crew.orders.reachLeagues <= 0) {
      g.over = { win: true, text: '800 gold in the chest and Treasure Isle under the bow. Admiral Mara Voss, legend of the Salt Sea.' };
    }
  }

  function drawShot() {
    var state = Crew.newCrewState();
    if (shotNum === 1) Render.drawShot1(ctx, state);
    else if (shotNum === 2) Render.drawShot2(ctx, state);
    else if (shotNum === 3) Render.drawShot3(ctx, state);
    else if (shotNum === 4) Render.drawShot4(ctx, state);
  }

  var last = 0;
  function frame(ts) {
    var dt = Math.min(0.05, (ts - last) / 1000 || 0.016);
    last = ts;
    if (shotNum) {
      drawShot();
    } else {
      update(dt);
      if (g.screen === 'chart') Render.drawChartOverlay(ctx, g.crew);
      else Render.drawLive(ctx, g);
      if (g.crewMode) {
        ctx.fillStyle = 'rgba(14,42,63,0.9)';
        ctx.fillRect(430, 452, 420, 22);
        ctx.fillStyle = '#ffd23e';
        ctx.font = 'bold 12px Arial, Helvetica, sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('CREW STATIONS — 1 GUNNERS · 2 SAILORS · 3 CARPENTERS · TAB TO CLOSE', 640, 463);
      }
    }
    window.requestAnimationFrame(frame);
  }

  if (shotNum) {
    var help = document.getElementById('help');
    if (help) help.style.display = 'none';
    drawShot();
    window.requestAnimationFrame(frame);
  } else {
    window.requestAnimationFrame(frame);
  }
})();
