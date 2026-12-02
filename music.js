/* Jolly Christmas music for the homepage, played by the browser (Web Audio): no audio files.
   Traditional carols, long out of copyright: Jingle Bells (1857), Deck the Halls and We Wish You a Merry Christmas.
   Bright and bouncy: brisk tempo, glockenspiel and piano tune, "oom-pah" bass and piano chords, sleigh bells on every
   half beat, a light drum kit. Each carol has an intro, the tune three times (the third time a step higher, for a lift)
   and a big ending, with a short sleigh-bell interlude between carols (about 5 minutes before it repeats).
   Starts on the visitor's first click, tap or key press anywhere on the page (browsers don't allow sound before
   that). The Music button turns it off and on; once turned off it stays off. Pauses while the tab is hidden, and
   stops for good once the player enters the access code (window.XmasMusic.stop()). */
(function () {
  const btn = document.getElementById("musicBtn");
  if (!btn || !(window.AudioContext || window.webkitAudioContext)) { if (btn) btn.hidden = true; return; }

  const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const midi = n => { const m = /^([A-G])([#b]?)(\d)$/.exec(n); return SEMI[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0) + (+m[3] + 1) * 12; };
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  const line = s => s.trim().split(/\s+/).map(t => { const [n, b] = t.split(":"); return [n, +(b || 1)]; });

  // Bright chords: bass root, bass fifth, then the chord for the piano
  const CH = {
    C: ["C3", "G2", "C4", "E4", "G4"], F: ["F2", "C3", "C4", "F4", "A4"], G: ["G2", "D3", "B3", "D4", "G4"],
    G7: ["G2", "D3", "B3", "D4", "F4"], D7: ["D3", "A2", "C4", "D4", "F#4"], E7: ["E3", "B2", "B3", "D4", "G#4"],
    Am: ["A2", "E3", "C4", "E4", "A4"], Dm: ["D3", "A2", "D4", "F4", "A4"]
  };
  const SONGS = [
    { name: "Jingle Bells", bpm: 132, bar: 4, off: 0,
      tune: line("E5 E5 E5:2 E5 E5 E5:2 E5 G5 C5 D5 E5:4 F5 F5 F5 F5 F5 E5 E5 E5:.5 E5:.5 E5 D5 D5 E5 D5:2 G5:2 " +
                 "E5 E5 E5:2 E5 E5 E5:2 E5 G5 C5 D5 E5:4 F5 F5 F5 F5 F5 E5 E5 E5:.5 E5:.5 G5 G5 F5 D5 C5:4"),
      chords: [["C", 4], ["C", 4], ["C", 4], ["C", 4], ["F", 4], ["C", 4], ["D7", 4], ["G7", 4],
               ["C", 4], ["C", 4], ["C", 4], ["C", 4], ["F", 4], ["C", 4], ["G7", 4], ["C", 4]] },
    { name: "Deck the Halls", bpm: 120, bar: 4, off: 0,
      tune: line("G5:1.5 F5:.5 E5 D5 C5 D5 E5 C5 D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 C5 B4 C5:2 " +
                 "G5:1.5 F5:.5 E5 D5 C5 D5 E5 C5 D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 C5 B4 C5:2 " +
                 "D5:1.5 E5:.5 F5 D5 E5:1.5 F5:.5 G5 D5 E5:.5 F#5:.5 G5 A5:.5 B5:.5 C6 B5 A5 G5:2 " +
                 "G5:1.5 F5:.5 E5 D5 C5 D5 E5 C5 A5:.5 A5:.5 A5:.5 A5:.5 G5:1.5 F5:.5 E5 D5 C5:2"),
      chords: [["C", 4], ["G7", 2], ["C", 2], ["G7", 4], ["C", 1], ["G7", 1], ["C", 2],
               ["C", 4], ["G7", 2], ["C", 2], ["G7", 4], ["C", 1], ["G7", 1], ["C", 2],
               ["G", 4], ["G", 4], ["D7", 2], ["G", 2], ["D7", 2], ["G", 2],
               ["C", 4], ["C", 2], ["G7", 1], ["C", 1], ["F", 2], ["C", 2], ["G7", 2], ["C", 2]] },
    // 3/4 with a one-beat pick-up (off: 1), so bars start one beat in
    { name: "We Wish You a Merry Christmas", bpm: 112, bar: 3, off: 1, reps: 2,
      tune: line("G4 C5 C5:.5 D5:.5 C5:.5 B4:.5 A4 A4 A4 D5 D5:.5 E5:.5 D5:.5 C5:.5 B4 G4 G4 E5 E5:.5 F5:.5 E5:.5 D5:.5 C5 A4 G4:.5 G4:.5 A4 D5 B4 C5:2"),
      chords: [["C", 1], ["C", 3], ["F", 3], ["D7", 3], ["G", 3], ["E7", 3], ["Am", 3], ["F", 1.5], ["G7", 1.5], ["C", 2]] }
  ];

  // One piece = a list of timed events (in beats). "comp" events are expanded beat by beat into oom-pah bass and piano chords.
  function carol(S) {
    const ev = [], b = S.bar, reps = S.reps || 1, len = S.chords.reduce((a, c) => a + c[1], 0);
    let t = 0;
    const chordsAt = (t0, list, tr) => { let x = t0; list.forEach(([c, d]) => { ev.push({ t: x, k: "chord", c, d, tr }); x += d; }); };
    const tuneAt = (t0, tr, glock) => { let x = t0; S.tune.forEach(([n, d]) => { ev.push({ t: x, k: "lead", m: midi(n) + tr, d, glock }); x += d; }); };
    chordsAt(0, [["C", b * 2]], 0);
    for (let i = 0; i < b * 2; i++) ev.push({ t: i, k: "bells", m: midi(["C6", "E6", "G6", "C7"][i % 4]) });   // intro: bell arpeggio
    t = b * 2;
    [[0, false], [0, true], [2, true]].forEach(([tr, glock]) => {        // tune three times: piano, then with glockenspiel, then a step up
      for (let r = 0; r < reps; r++) { chordsAt(t, S.chords, tr); tuneAt(t, tr, glock); t += len; }
    });
    chordsAt(t, [["G7", b]], 0); [67, 71, 74, 77].forEach((m, i) => ev.push({ t: t + i * b / 4, k: "lead", m: m + 12, d: b / 4, glock: true }));   // back home for the ending
    t += b;
    chordsAt(t, [["C", b * 2]], 0); ev.push({ t, k: "lead", m: 72, d: b * 2, glock: true }); ev.push({ t, k: "lead", m: 76, d: b * 2 }); ev.push({ t, k: "lead", m: 79, d: b * 2 });
    t += b * 2;
    return { bpm: S.bpm, bar: b, off: S.off, len: t, ev };
  }
  // Interlude: a jingly bell tune over C - Am - F - G7, twice.
  function interlude() {
    const ev = [], prog = ["C", "Am", "F", "G7", "C", "Am", "F", "G7"];
    prog.forEach((c, i) => { ev.push({ t: i * 4, k: "chord", c, d: 4, tr: 0 }); const v = CH[c].slice(2).map(midi);
      [0, 1, 2, 1, 0, 1, 2, 3].forEach((j, k) => ev.push({ t: i * 4 + k * .5, k: "bells", m: (j === 3 ? v[0] + 12 : v[j]) + 12 })); });
    return { bpm: 132, bar: 4, off: 0, len: 32, ev };
  }
  let order = 0;
  const nextPiece = () => { const p = order % 2 ? interlude() : carol(SONGS[(order / 2) % SONGS.length]); order++; return p; };

  // ---------- Sound ----------
  let ctx = null, bus = null, noise = null;
  function setup() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3;
    const out = ctx.createGain(); out.gain.value = .2;
    comp.connect(out); out.connect(ctx.destination); bus = comp;
    const n = ctx.sampleRate * .5, nb = ctx.createBuffer(1, n, ctx.sampleRate), nd = nb.getChannelData(0);
    for (let i = 0; i < n; i++) nd[i] = Math.random() * 2 - 1;
    noise = nb;
  }
  const osc = (type, f, t, end, g) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.connect(g); o.start(t); o.stop(end); return o; };
  const env = (t, vol, attack, decay, end) => { const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(.0005, end); g.connect(bus); return g; };
  // bright piano: triangle plus a touch of the octave
  function piano(f, t, dur, vol) { const end = t + Math.min(dur, 1.6) + .35, g = env(t, vol, .006, 0, end); osc("triangle", f, t, end, g);
    const h = env(t, vol * .25, .004, 0, t + .5); osc("sine", f * 2, t, t + .5, h); }
  // glockenspiel: pure tone with a bright, fast-fading overtone
  function glock(f, t, vol) { const g = env(t, vol, .002, 0, t + 1.2); osc("sine", f, t, t + 1.2, g); const h = env(t, vol * .4, .002, 0, t + .25); osc("sine", f * 2.76, t, t + .25, h); }
  function bassNote(f, t, dur) { const end = t + Math.min(dur, .9), g = env(t, .3, .01, 0, end); osc("sine", f, t, end, g); const h = env(t, .06, .01, 0, end); osc("square", f, t, end, h); }
  // sleigh bells: a little cluster of high metallic tones and a shimmer of noise
  function sleigh(t, v) { for (let i = 0; i < 3; i++) { const f = 4200 + Math.random() * 3600, g = env(t + i * .008, v * .35, .001, 0, t + .14); osc("sine", f, t, t + .16, g); } hiss(t, "highpass", 8000, v * .9, .09); }
  function hiss(t, type, f, vol, len) { const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; fl.type = type; fl.frequency.value = f; fl.Q.value = .7;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(fl); fl.connect(g); g.connect(bus); s.start(t, Math.random() * .3); s.stop(t + len + .02); }
  function kick(t) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(50, t + .1);
    g.gain.setValueAtTime(.45, t); g.gain.exponentialRampToValueAtTime(.001, t + .22); o.connect(g); g.connect(bus); o.start(t); o.stop(t + .24); }
  const clap = t => { hiss(t, "bandpass", 1500, .16, .12); hiss(t + .012, "bandpass", 2200, .1, .1); };

  // ---------- Scheduling ----------
  let piece = null, p0 = 0, ei = 0, beat = 0, timer = null, playing = false, userOff = false, stopped = false;
  function begin(t) { piece = nextPiece(); p0 = t; ei = 0; beat = 0; piece.ev.sort((a, b) => a.t - b.t); }
  const posIn = x => ((x - piece.off) % piece.bar + piece.bar) % piece.bar;
  function schedule() {
    const ahead = ctx.currentTime + .4, spb = 60 / piece.bpm;
    while (ei < piece.ev.length && p0 + piece.ev[ei].t * spb < ahead) {
      const e = piece.ev[ei++], t = p0 + e.t * spb;
      if (e.k === "chord") {   // oom-pah: bass on the strong beats (root, then fifth), piano chord on the others
        const v = CH[e.c].map(n => midi(n) + e.tr);
        for (let x = e.t; x < e.t + e.d - 1e-6; x++) { const tt = p0 + x * spb, pos = Math.round(posIn(x)), strong = pos === 0 || (piece.bar === 4 && pos === 2);
          if (strong) bassNote(hz(pos === 0 || x === e.t ? v[0] : v[1]), tt, spb * .9);
          else v.slice(2).forEach(m => piano(hz(m), tt, spb * .45, .05)); }
      }
      else if (e.k === "bells") glock(hz(e.m), t, .1);
      else { piano(hz(e.m), t, e.d * spb, .12); if (e.glock) glock(hz(e.m + 12), t, .09); }
    }
    // rhythm: sleigh bells on every half beat (accented on the beat), kick and clap in 4/4, kick on the downbeat in 3/4
    while (beat < piece.len && p0 + beat * spb < ahead) {
      const t = p0 + beat * spb, on = beat % 1 === 0, pos = posIn(beat);
      sleigh(t, on ? .18 : .1);
      if (on && beat >= piece.bar) {
        if (piece.bar === 4) { if (pos === 0 || pos === 2) kick(t); else clap(t); }
        else if (pos === 0) kick(t);
      }
      beat += .5;
    }
    if (ctx.currentTime > p0 + piece.len * spb - .5) begin(p0 + piece.len * spb + .15);
  }


  function ui() { btn.setAttribute("aria-pressed", playing ? "true" : "false"); btn.setAttribute("aria-label", playing ? "Music on. Press to turn it off" : "Music off. Press to turn it on"); }
  async function play() {
    if (!ctx) { setup(); begin(ctx.currentTime + .15); }
    await ctx.resume(); playing = true;
    if (!timer) { timer = setInterval(schedule, 100); schedule(); }
    ui();
  }
  function pause() { playing = false; clearInterval(timer); timer = null; if (ctx) ctx.suspend(); ui(); }
  btn.addEventListener("click", () => { if (playing) { userOff = true; pause(); } else { userOff = false; play(); } });
  // First interaction anywhere on the page starts the music (unless it was the Music button, which handles itself).
  const first = e => {
    if (e.target && e.target.closest && e.target.closest("#musicBtn")) return;
    ["pointerdown", "keydown", "touchend"].forEach(t => document.removeEventListener(t, first, true));
    if (!userOff && !stopped && !playing) play();
  };
  ["pointerdown", "keydown", "touchend"].forEach(t => document.addEventListener(t, first, true));
  document.addEventListener("visibilitychange", () => { if (!ctx || !playing) return; if (document.hidden) ctx.suspend(); else ctx.resume(); });
  // The homepage stops the music once a player has entered the access code and is going into the competition.
  window.XmasMusic = { stop() { stopped = true; if (playing) pause(); btn.hidden = true; } };
  ui();
})();
