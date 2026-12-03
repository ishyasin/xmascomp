/* Christmas music for the homepage: a warm orchestral arrangement played live by the browser (Web Audio), no audio files.
   Traditional carols, long out of copyright: Jingle Bells (1857), Silent Night (1818), Deck the Halls and
   We Wish You a Merry Christmas. Strings, flute and harp with pizzicato bass and a soft timpani on the big moments,
   in a concert-hall echo; no drums or ticking. Each carol has a short intro, the tune twice (a lower flute joins the
   second time) and an ending.
   Starts on the visitor's first click, tap or key press anywhere on the page (browsers don't allow sound before
   that). The Music button turns it off and on; once turned off it stays off. Pauses while the tab is hidden, and
   stops for good once the player enters the access code (window.XmasMusic.stop()). */
(function () {
  const btn = document.getElementById("musicBtn");
  if (!btn || !(window.AudioContext || window.webkitAudioContext)) { if (btn) btn.hidden = true; return; }
  // ---------- tunes (traditional) ----------
  const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const midi = n => { const m = /^([A-G])([#b]?)(\d)$/.exec(n); return SEMI[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0) + (+m[3] + 1) * 12; };
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  const line = s => s.trim().split(/\s+/).map(t => { const [n, b] = t.split(":"); return [midi(n), +(b || 1)]; });
  const CH = { C: ["C3", "C4", "E4", "G4"], F: ["F2", "C4", "F4", "A4"], G: ["G2", "B3", "D4", "G4"], G7: ["G2", "B3", "D4", "F4"], D7: ["D3", "C4", "D4", "F#4"],
    E7: ["E3", "B3", "D4", "G#4"], Am: ["A2", "C4", "E4", "A4"], Dm: ["D3", "D4", "F4", "A4"] };
  for (const k in CH) CH[k] = CH[k].map(midi);
  const SONG = {
    jingle: { name: "Jingle Bells", bpm: 120, bar: 4, off: 0,
      tune: line("E5 E5 E5:2 E5 E5 E5:2 E5 G5 C5 D5 E5:4 F5 F5 F5 F5 F5 E5 E5 E5:.5 E5:.5 E5 D5 D5 E5 D5:2 G5:2 E5 E5 E5:2 E5 E5 E5:2 E5 G5 C5 D5 E5:4 F5 F5 F5 F5 F5 E5 E5 E5:.5 E5:.5 G5 G5 F5 D5 C5:4"),
      ch: [["C",4],["C",4],["C",4],["C",4],["F",4],["C",4],["D7",4],["G7",4],["C",4],["C",4],["C",4],["C",4],["F",4],["C",4],["G7",4],["C",4]] },
    silent: { name: "Silent Night", bpm: 72, bar: 3, off: 0,
      tune: line("G4:1.5 A4:.5 G4 E4:3 G4:1.5 A4:.5 G4 E4:3 D5:2 D5 B4:3 C5:2 C5 G4:3 A4:2 A4 C5:1.5 B4:.5 A4 G4:1.5 A4:.5 G4 E4:3 A4:2 A4 C5:1.5 B4:.5 A4 G4:1.5 A4:.5 G4 E4:3 D5:2 D5 F5:1.5 D5:.5 B4 C5:3 E5:3 C5:1.5 G4:.5 E4 G4:1.5 F4:.5 D4 C4:6"),
      ch: [["C",12],["G7",6],["C",6],["F",6],["C",6],["F",6],["C",6],["G7",6],["C",3],["Am",3],["C",3],["G7",3],["C",6]] },
    deck: { name: "Deck the Halls", bpm: 112, bar: 4, off: 0,
      tune: line("G5:1.5 F5:.5 E5 D5 C5 D5 E5 C5 D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 C5 B4 C5:2 G5:1.5 F5:.5 E5 D5 C5 D5 E5 C5 D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 C5 B4 C5:2 D5:1.5 E5:.5 F5 D5 E5:1.5 F5:.5 G5 D5 E5:.5 F#5:.5 G5 A5:.5 B5:.5 C6 B5 A5 G5:2 G5:1.5 F5:.5 E5 D5 C5 D5 E5 C5 A5:.5 A5:.5 A5:.5 A5:.5 G5:1.5 F5:.5 E5 D5 C5:2"),
      ch: [["C",4],["G7",2],["C",2],["G7",4],["C",1],["G7",1],["C",2],["C",4],["G7",2],["C",2],["G7",4],["C",1],["G7",1],["C",2],["G",4],["G",4],["D7",2],["G",2],["D7",2],["G",2],["C",4],["C",2],["G7",1],["C",1],["F",2],["C",2],["G7",2],["C",2]] },
    wish: { name: "We Wish You a Merry Christmas", bpm: 108, bar: 3, off: 1, reps: 2,
      tune: line("G4 C5 C5:.5 D5:.5 C5:.5 B4:.5 A4 A4 A4 D5 D5:.5 E5:.5 D5:.5 C5:.5 B4 G4 G4 E5 E5:.5 F5:.5 E5:.5 D5:.5 C5 A4 G4:.5 G4:.5 A4 D5 B4 C5:2"),
      ch: [["C",1],["C",3],["F",3],["D7",3],["G",3],["E7",3],["Am",3],["F",1.5],["G7",1.5],["C",2]] }
  };
  const PLAYLIST = ["jingle", "silent", "deck", "wish"], TEMPO = .92;

  // ---------- sound ----------
  let ctx = null, out, dry, wet, noise, piece = null, p0 = 0, ei = 0, order = 0;
  function setup() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3;
    out = ctx.createGain(); out.gain.value = .32; comp.connect(out); out.connect(ctx.destination);
    dry = ctx.createGain(); dry.connect(comp);
    const rev = ctx.createConvolver(), len = ctx.sampleRate * 2.8, ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
    rev.buffer = ir; wet = ctx.createGain(); wet.connect(rev); rev.connect(comp);
    const nb = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1; noise = nb;
  }
  // a voice: sends to the dry mix and to the hall
  function voice(t, vol, a, hold, rel, send) { const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + a);
    if (hold > 0) g.gain.setValueAtTime(vol, t + a + hold); g.gain.exponentialRampToValueAtTime(.0004, t + a + Math.max(hold, 0) + rel);
    g.connect(dry); const s = ctx.createGain(); s.gain.value = send; g.connect(s); s.connect(wet); return [g, t + a + Math.max(hold, 0) + rel + .05]; }
  const osc = (type, f, t, end, dest, det = 0) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = det; o.connect(dest); o.start(t); o.stop(end); return o; };
  function filt(type, f, q, dest) { const x = ctx.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q; x.connect(dest); return x; }
  const I = {
    flute(f, t, d, v) { const [g, end] = voice(t, v, .07, d * .85, .25, .45); const o = osc("sine", f, t, end, g), o2 = osc("triangle", f * 2, t, end, (() => { const h = ctx.createGain(); h.gain.value = .12; h.connect(g); return h; })());
      const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 5.2; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(9, t + .35); lfo.connect(lg); lg.connect(o.detune); lg.connect(o2.detune); lfo.start(t); lfo.stop(end); },
    strings(fs, t, d, v) { const [g, end] = voice(t, v, .45, d - .3, .9, .5); const lp = filt("lowpass", 1700, .4, g); fs.forEach(f => [-8, 0, 8].forEach(dt => osc("sawtooth", f, t, end, lp, dt))); },
    harp(f, t, v) { const [g, end] = voice(t, v, .004, 0, 1.4, .5); osc("triangle", f, t, end, filt("lowpass", 2600, .3, g)); },
    pizz(f, t, v) { const [g, end] = voice(t, v, .005, 0, .45, .3); osc("triangle", f, t, end, g); osc("sine", f, t, end, g); },
    timp(f, t, v) { const [g, end] = voice(t, v, .005, 0, 1.3, .4); const o = osc("sine", f, t, end, g); o.frequency.setValueAtTime(f * 1.06, t); o.frequency.exponentialRampToValueAtTime(f, t + .12); },
  };

  // ---------- arrangements ----------
  function build(style, key) {
    const S = SONG[key], b = S.bar, reps = S.reps || 1, len = S.ch.reduce((a, c) => a + c[1], 0), ev = []; let t = 0;
    const chords = (t0, tr) => { let x = t0; S.ch.forEach(([c, d]) => { ev.push({ t: x, k: "chord", c, d, tr }); x += d; }); };
    const tune = (t0, tr, pass) => { let x = t0; S.tune.forEach(([m, d]) => { ev.push({ t: x, k: "lead", m: m + tr, d, pass }); x += d; }); };
    ev.push({ t: 0, k: "chord", c: "C", d: b * 2, tr: 0, intro: true }); t = b * 2;
    const passes = [[0, 0], [0, 1]];   // the tune, then again with a lower flute joining in
    passes.forEach(([tr, pass]) => { for (let r = 0; r < reps; r++) { chords(t, tr); tune(t, tr, pass); t += len; } });
    ev.push({ t, k: "chord", c: "G7", d: b, tr: 0 }); t += b;
    ev.push({ t, k: "chord", c: "C", d: b * 2, tr: 0, end: true }); ev.push({ t, k: "lead", m: 72, d: b * 2, pass: 1 }); t += b * 2;
    ev.sort((x, y) => x.t - y.t);
    return { key, name: S.name, bpm: S.bpm * TEMPO, bar: b, off: S.off, len: t, ev, swing: 0 };
  }
  const pos = x => ((x - piece.off) % piece.bar + piece.bar) % piece.bar;
  function note(e, t, spb) {
    const d = e.d * spb;
    if (e.k === "lead") { const f = hz(e.m); I.flute(f, t, d, .11); if (e.pass) I.flute(f / 2, t, d, .05); return; }
    const v = CH[e.c].map(m => m + e.tr), fs = v.slice(1).map(hz), root = hz(v[0]);
    I.strings(fs, t, d, .012);
    for (let x = e.t; x < e.t + e.d - 1e-6; x += .5) {   // half-beat steps: pizzicato bass, harp arpeggio, timpani on the big moments
      const tt = p0 + x * spb, p = pos(x), on = x % 1 === 0, strong = p === 0 || (piece.bar === 4 && p === 2);
      if (on && strong) I.pizz(p === 0 ? root : root * 1.5, tt, .16);
      I.harp(fs[Math.floor(x * 2) % fs.length] * (x % 1 ? 2 : 1), tt, .045);
      if (on && p === 0 && (e.end || Math.round(x / piece.bar) % 4 === 0)) I.timp(root / 2, tt, .22);
    }
  }

  function begin(t) { piece = build("orch", PLAYLIST[order % PLAYLIST.length]); order++; p0 = t; ei = 0; }
  function schedule() {
    const ahead = ctx.currentTime + .4, spb = 60 / piece.bpm;
    while (ei < piece.ev.length && p0 + piece.ev[ei].t * spb < ahead) { const e = piece.ev[ei++]; note(e, p0 + e.t * spb, spb); }
    if (ctx.currentTime > p0 + piece.len * spb - .3) begin(p0 + piece.len * spb + .8);
  }

  let timer = null, playing = false, userOff = false, stopped = false;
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
