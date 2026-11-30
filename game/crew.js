// crew.js — crew stations, cargo hold, trade prices, the captain's orders,
// the four officers, refits, faction standings and notoriety ranks. The
// numbers here are the ones the HUD shows; buying, selling and reassigning
// hands change them, and the ship's performance follows.
(function () {
  'use strict';

  var PRICES = {
    salt:   { name: 'Sea Salt',      price: 12 },
    rum:    { name: 'Dark Rum',      price: 18 },
    powder: { name: 'Powder Kegs',   price: 24 },
    relics: { name: 'Sunken Relics', price: 40 },
  };
  var HOLD_LIMIT = 32;

  // The four officers of the Kestrel — our names, our ship.
  var OFFICERS = [
    { role: 'BOSUN',     name: 'JONAS REEF',  initial: 'JR', color: '#2c4a7c' },
    { role: 'GUNNER',    name: 'PETRA VOSS',  initial: 'PV', color: '#7e241a' },
    { role: 'CARPENTER', name: 'TAM OAK',     initial: 'TO', color: '#3f7a4a' },
    { role: 'NAVIGATOR', name: 'ELI MARSH',   initial: 'EM', color: '#6a5a9a' },
  ];

  // Refit rows for the port screen (ours: prices and effects).
  var REFITS = [
    { name: 'LONG NINES',   price: 450, tons: 8, effect: '+18 PERCENT REACH',   drawback: 'RELOAD 12 PERCENT SLOWER', fitted: true },
    { name: 'COPPER BOTTOM', price: 320, tons: 0, effect: '+2 KNOTS IN A FOLLOWING SEA', drawback: 'CAREEN EVERY PORT', fitted: false },
    { name: 'FLINTLOCKS',   price: 280, tons: 0, effect: 'SHOT FALLS 20 PERCENT TIGHTER', drawback: 'FLINTS COME DEAR', fitted: true },
    { name: 'GUN TACKLES',  price: 190, tons: 2, effect: 'DISMOUNTED GUNS BACK 60 PERCENT SOONER', drawback: 'ROPE AND BLOCKS', fitted: false },
  ];

  // Shipyard classes (ours: prices).
  var SHIPYARD = [
    { name: 'CUTTER', price: 0, action: 'SWAP', speed: 3, guns: 1, hold: 2 },
    { name: 'SLOOP',  price: 0, action: 'YOURS', speed: 2, guns: 2, hold: 2 },
    { name: 'LUGGER', price: 480, action: 'BUY 480', speed: 2, guns: 2, hold: 3 },
    { name: 'BRIG',   price: 900, action: 'BUY 900', speed: 2, guns: 3, hold: 3 },
    { name: 'XEBEC',  price: 760, action: 'BUY 760', speed: 3, guns: 2, hold: 2 },
    { name: 'FLUYT',  price: 640, action: 'BUY 640', speed: 1, guns: 1, hold: 3 },
  ];

  // Faction standings (ours).
  var FACTIONS = [
    { name: 'ADMIRALTY',      standing: 'FRIENDLY', frac: 0.8 },
    { name: 'LEDGER COMPANY', standing: 'NEUTRAL',  frac: 0.5 },
    { name: 'FREE PORTS',     standing: 'WARY',     frac: 0.3 },
  ];

  // Notoriety ranks, lowest first; thresholds are ours.
  var NOTORIETY = [
    { name: 'DECKHAND',             at: 0 },
    { name: 'RAIDER',               at: 40 },
    { name: 'CORSAIR',              at: 90 },
    { name: 'SEA WOLF',             at: 180 },
    { name: 'INK CAPTAIN',          at: 300 },
    { name: 'DREAD OF THE ROADS',   at: 500 },
    { name: 'TERROR OF THE SALT SEA', at: 800 },
  ];

  function newCrewState() {
    return {
      gold: 512,
      cargo: { salt: 6, rum: 5, powder: 7, relics: 2 },
      crew: { gunners: 5, sailors: 5, carpenters: 2 },
      orders: { sinkGorm: 0, loot: 512, lootGoal: 800, reachLeagues: 2 },
      sunk: 0, hostiles: 3,
      day: 4, bells: 7, prizes: 0, broadsides: 0, hits: 0, longestHit: 0,
      squaresInked: 11, notoriety: 90,
    };
  }

  function cargoTonnes(state) {
    return state.cargo.salt + state.cargo.rum + state.cargo.powder + state.cargo.relics;
  }
  function totalHands(state) {
    return state.crew.gunners + state.crew.sailors + state.crew.carpenters;
  }
  function reloadSeconds(state) {
    return Math.max(0.3, 0.6 * (5 / Math.max(1, state.crew.gunners)));
  }
  function sailFactor(state) {
    return 0.7 + 0.06 * state.crew.sailors;
  }
  function repairTick(state, dt, inFight) {
    if (inFight) return 0;
    const mended = 0.8 * state.crew.carpenters * dt;
    state.hull = Math.min(state.hullMax, (state.hull || 0) + mended);
    return mended;
  }
  function buy(state, good) {
    const p = PRICES[good];
    if (!p || state.gold < p.price || cargoTonnes(state) >= HOLD_LIMIT) return false;
    state.gold -= p.price; state.cargo[good] += 1; return true;
  }
  function sell(state, good) {
    const p = PRICES[good];
    if (!p || state.cargo[good] <= 0) return false;
    state.gold += p.price; state.cargo[good] -= 1;
    state.orders.loot = Math.max(state.orders.loot, state.gold); return true;
  }
  function addLoot(state, amount) {
    state.gold += amount;
    state.orders.loot = Math.max(state.orders.loot, state.gold);
  }
  function notorietyRank(score) {
    let rank = NOTORIETY[0].name;
    for (const n of NOTORIETY) if (score >= n.at) rank = n.name;
    return rank;
  }
  function orderLines(state) {
    return [
      { text: 'SINK GORM', done: state.orders.sinkGorm >= 1, num: state.orders.sinkGorm + '/1' },
      { text: 'LOOT ' + state.orders.loot + '/' + state.orders.lootGoal + ' GOLD', done: state.orders.loot >= state.orders.lootGoal, num: state.orders.loot + '/' + state.orders.lootGoal },
      { text: 'REACH TREASURE ISLE ' + state.orders.reachLeagues + ' LEAGUES', done: state.orders.reachLeagues <= 0, num: '' },
    ];
  }

  window.Crew = {
    PRICES, HOLD_LIMIT, OFFICERS, REFITS, SHIPYARD, FACTIONS, NOTORIETY,
    newCrewState, cargoTonnes, totalHands, reloadSeconds, sailFactor,
    repairTick, buy, sell, addLoot, notorietyRank, orderLines,
  };
})();
