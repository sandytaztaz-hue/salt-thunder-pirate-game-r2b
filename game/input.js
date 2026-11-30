// input.js — keyboard helm/sails and mouse cannon aim. Holds the live key
// set and the mouse position in canvas pixels; game.js reads it each tick.
(function () {
  'use strict';

  var keys = {};
  var mouse = { x: 640, y: 300, down: false, clicked: false };
  var pressed = {};

  function keyName(e) {
    if (e.key === ' ') return 'space';
    return e.key.toLowerCase();
  }

  function attach(canvas, hooks) {
    window.addEventListener('keydown', function (e) {
      const k = keyName(e);
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'tab'].indexOf(k) >= 0 || k === ' ') e.preventDefault();
      if (!keys[k]) pressed[k] = true;
      keys[k] = true;
      if (hooks && hooks.onKey) hooks.onKey(k, e);
    });
    window.addEventListener('keyup', function (e) { keys[e.key.toLowerCase()] = false; });
    canvas.addEventListener('mousemove', function (e) {
      const r = canvas.getBoundingClientRect();
      mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
      mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
    });
    canvas.addEventListener('mousedown', function (e) {
      if (e.button === 0) { mouse.down = true; mouse.clicked = true; }
    });
    window.addEventListener('mouseup', function () { mouse.down = false; });
    canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  }

  function isDown(k) { return !!keys[k]; }
  function wasPressed(k) {
    const v = !!pressed[k];
    if (v) pressed[k] = false;
    return v;
  }
  function consumeClick() {
    const v = mouse.clicked;
    mouse.clicked = false;
    return v;
  }

  window.Input = { attach, isDown, wasPressed, consumeClick, keys, mouse };
})();
