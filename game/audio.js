// audio.js — WebAudio sound effects, synthesized in code, no audio files.
// Guarded: with no AudioContext (headless capture) the calls are silent
// no-ops. Sound starts only after a user gesture.
(function () {
  'use strict';

  var ctx = null, enabled = true, master = null;

  function ensure() {
    if (ctx) return ctx;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.25;
      master.connect(ctx.destination);
    } catch (err) { ctx = null; }
    return ctx;
  }

  function unlock() {
    var c = ensure();
    if (c && c.state === 'suspended') c.resume();
  }

  function tone(freq, dur, type, vol, slideTo) {
    if (!enabled) return;
    var c = ensure();
    if (!c) return;
    try {
      const o = c.createOscillator(), g = c.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(freq, c.currentTime);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + dur);
      g.gain.setValueAtTime(vol || 0.4, c.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
      o.connect(g); g.connect(master);
      o.start(); o.stop(c.currentTime + dur);
    } catch (err) { /* silent */ }
  }

  function noise(dur, vol, lowFreq) {
    if (!enabled) return;
    var c = ensure();
    if (!c) return;
    try {
      const len = Math.floor(c.sampleRate * dur);
      const buf = c.createBuffer(1, len, c.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = c.createBufferSource();
      src.buffer = buf;
      const f = c.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = lowFreq || 400;
      const g = c.createGain();
      g.gain.value = vol || 0.5;
      src.connect(f); f.connect(g); g.connect(master);
      src.start();
    } catch (err) { /* silent */ }
  }

  function boom() { tone(70, 0.5, 'sine', 0.8, 32); noise(0.35, 0.6, 300); }
  function distantBoom() { tone(60, 0.4, 'sine', 0.35, 30); noise(0.25, 0.25, 220); }
  function crack() { noise(0.12, 0.5, 900); tone(180, 0.12, 'square', 0.2, 90); }
  function coins() { tone(880, 0.09, 'sine', 0.35); setTimeout(function () { tone(1320, 0.14, 'sine', 0.35); }, 90); }
  function splash() { noise(0.7, 0.45, 800); }
  function surge() { noise(0.5, 0.35, 1200); tone(220, 0.5, 'sine', 0.2, 660); }
  function click() { tone(660, 0.05, 'square', 0.15); }
  function setEnabled(v) { enabled = !!v; }
  function isEnabled() { return enabled; }

  window.AudioFX = { unlock, boom, distantBoom, crack, coins, splash, surge, click, setEnabled, isEnabled };
})();
