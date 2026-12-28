// Every sound is made on the spot: no files. The music warms up as the Earth does.
globalThis.EarthAudio = (function () {
  'use strict';
  let ac, out, music, next = 0, step = 0, mood = 0, on = { sound: true, music: true };
  function wake() { if (ac) { if (ac.state === 'suspended') ac.resume(); return; } const A = globalThis.AudioContext || globalThis.webkitAudioContext; if (!A) return; ac = new A(); out = ac.createGain(); out.gain.value = .5; out.connect(ac.destination); music = ac.createGain(); music.gain.value = on.music ? .5 : 0; music.connect(ac.destination); next = ac.currentTime + .2; }
  function tone(f, t, d, vol, type = 'triangle', to, bus = out) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(bus); o.start(t); o.stop(t + d + .02); }
  let lastBite = 0;
  const S = {
    star() { const t = ac.currentTime; [1047, 1319, 1568, 2093].forEach((f, i) => tone(f, t + i * .05, .3, .07, 'sine')); }, moon() { const t = ac.currentTime; tone(330, t, .16, .1, 'sine', 520); tone(520, t + .14, .2, .08, 'sine', 390); }, ufo() { const t = ac.currentTime; for (let i = 0; i < 6; i++) tone(300 + i % 2 * 180, t + i * .09, .12, .06, 'sine'); }, eye() { const t = ac.currentTime; tone(520, t, .18, .1, 'square', 180); }, purr() { const t = ac.currentTime; tone(74, t, .5, .16, 'triangle', 88); }, whee() { const t = ac.currentTime; tone(260, t, .5, .09, 'sine', 980); }, friend() { const t = ac.currentTime; tone(660, t, .08, .08); tone(990, t + .07, .14, .08); }, tick() { tone(1200, ac.currentTime, .03, .04, 'square'); },
    bite() { const t = ac.currentTime; if (t - lastBite < .05) return; lastBite = t; tone(190 + Math.random() * 60, t, .09, .16, 'triangle', 90); tone(700 + Math.random() * 300, t + .02, .04, .03, 'square', 300); },
    crave() { const t = ac.currentTime; [523, 659, 988].forEach((f, i) => tone(f, t + i * .06, .18, .1)); }, buy() { const t = ac.currentTime; tone(392, t, .07, .07, 'square'); tone(587, t + .06, .1, .06, 'square'); },
    double() { const t = ac.currentTime; [392, 523, 659, 784].forEach((f, i) => tone(f, t + i * .07, .22, .09)); }, learn() { const t = ac.currentTime; [330, 494, 740].forEach((f, i) => tone(f, t + i * .09, .3, .09)); },
    feast() { const t = ac.currentTime; [523, 523, 784, 1047, 784, 1047].forEach((f, i) => tone(f, t + i * .1, .25, .11, 'square')); }, burp() { const t = ac.currentTime; tone(110, t, .4, .25, 'sawtooth', 62); [880, 1175].forEach((f, i) => tone(f, t + .25 + i * .07, .2, .08)); }, back() { const t = ac.currentTime; [440, 554, 659, 880, 1109].forEach((f, i) => tone(f, t + i * .11, .5, .08, 'sine')); },
  };
  const play = (n) => { if (ac && on.sound && S[n]) S[n](); };
  const DARK = [[110, 131, 165], [87, 131, 175], [98, 147, 175], [82, 123, 165]], WARM = [[131, 165, 196, 247], [110, 165, 196, 262], [87, 131, 220, 262], [98, 147, 196, 247]], PENTA = [523, 587, 659, 784, 880, 1047];
  function beat() { // called often; plans a little ahead
    if (!ac || !on.music || document.hidden) return; if (next < ac.currentTime) next = ac.currentTime + .1;
    while (next < ac.currentTime + .6) { const bar = Math.floor(step / 8) % 4, chord = (mood > .35 ? WARM : DARK)[bar]; if (step % 8 === 0) chord.forEach((f) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, next); g.gain.linearRampToValueAtTime(.05, next + 1.4); g.gain.linearRampToValueAtTime(0, next + 4.6); o.connect(g).connect(music); o.start(next); o.stop(next + 4.7); }); if (Math.random() < .14 + mood * .42) tone(PENTA[Math.floor(Math.random() * 6)] * (Math.random() < .3 ? .5 : 1), next, 1.1, .035, 'sine', null, music); next += .5; step++; }
  }
  return { wake, play, beat, mood(m) { mood = m; }, set(k, v) { on[k] = v; if (k === 'music' && music) music.gain.value = v ? .5 : 0; } };
})();
