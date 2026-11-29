/* Lo-fi Christmas music for the homepage, played by the browser (Web Audio): no audio files.
   Traditional carols, long out of copyright: Jingle Bells (1857), Silent Night (1818), Deck the Halls and
   We Wish You a Merry Christmas. Lo-fi style: slow swung tempo, electric piano with jazzy seventh chords, soft bass,
   mellow drums, vinyl crackle, a muffled filter and a little tape wobble. Each carol has an intro, the tune twice
   and an ending, with a short improvised chord interlude between carols (about 8 minutes before it repeats).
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

  // Jazzy voicings (bass root, then the chord in the middle of the keyboard)
  const CH = {
    Cmaj7: ["C2", "E3", "G3", "B3", "D4"], Am7: ["A2", "C3", "E3", "G3", "B3"], Dm7: ["D2", "F3", "A3", "C4", "E4"],
    G7: ["G2", "F3", "A3", "B3", "E4"], Fmaj7: ["F2", "E3", "A3", "C4", "G4"], D7: ["D2", "F#3", "A3", "C4", "E4"],
    E7: ["E2", "D3", "G#3", "B3", "C#4"], Em7: ["E2", "D3", "G3", "B3", "F#4"]
  };
  const SONGS = [
    { name: "Jingle Bells", bpm: 84, bar: 4,
      tune: line("E5 E5 E5:2 E5 E5 E5:2 E5 G5 C5 D5 E5:4 F5 F5 F5 F5 F5 E5 E5 E5:.5 E5:.5 E5 D5 D5 E5 D5:2 G5:2 " +
                 "E5 E5 E5:2 E5 E5 E5:2 E5 G5 C5 D5 E5:4 F5 F5 F5 F5 F5 E5 E5 E5:.5 E5:.5 G5 G5 F5 D5 C5:4"),
      chords: [["Cmaj7", 4], ["Am7", 4], ["Dm7", 4], ["G7", 4], ["Fmaj7", 4], ["Cmaj7", 4], ["D7", 4], ["G7", 4],
               ["Cmaj7", 4], ["Am7", 4], ["Dm7", 4], ["G7", 4], ["Fmaj7", 4], ["Cmaj7", 4], ["G7", 4], ["Cmaj7", 4]] },
    { name: "Silent Night", bpm: 66, bar: 3,
      tune: line("G4:1.5 A4:.5 G4 E4:3 G4:1.5 A4:.5 G4 E4:3 D5:2 D5 B4:3 C5:2 C5 G4:3 " +
                 "A4:2 A4 C5:1.5 B4:.5 A4 G4:1.5 A4:.5 G4 E4:3 A4:2 A4 C5:1.5 B4:.5 A4 G4:1.5 A4:.5 G4 E4:3 " +
                 "D5:2 D5 F5:1.5 D5:.5 B4 C5:3 E5:3 C5:1.5 G4:.5 E4 G4:1.5 F4:.5 D4 C4:6"),
      chords: [["Cmaj7", 12], ["G7", 6], ["Cmaj7", 6], ["Fmaj7", 6], ["Cmaj7", 6], ["Fmaj7", 6], ["Cmaj7", 6], ["G7", 6],
               ["Cmaj7", 3], ["Am7", 3], ["Cmaj7", 3], ["G7", 3], ["Cmaj7", 6]] },
    { name: "Deck the Halls", bpm: 80, bar: 4,
      tune: line("G5:1.5 F5:.5 E5 D5 C5 D5 E5 C5 D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 C5 B4 C5:2 " +
                 "G5:1.5 F5:.5 E5 D5 C5 D5 E5 C5 D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 C5 B4 C5:2 " +
                 "D5:1.5 E5:.5 F5 D5 E5:1.5 F5:.5 G5 D5 E5:.5 F#5:.5 G5 A5:.5 B5:.5 C6 B5 A5 G5:2 " +
                 "G5:1.5 F5:.5 E5 D5 C5 D5 E5 C5 A5:.5 A5:.5 A5:.5 A5:.5 G5:1.5 F5:.5 E5 D5 C5:2"),
      chords: [["Cmaj7", 4], ["G7", 2], ["Cmaj7", 2], ["G7", 4], ["Cmaj7", 1], ["G7", 1], ["Cmaj7", 2],
               ["Cmaj7", 4], ["G7", 2], ["Cmaj7", 2], ["G7", 4], ["Cmaj7", 1], ["G7", 1], ["Cmaj7", 2],
               ["G7", 4], ["G7", 4], ["D7", 2], ["G7", 2], ["D7", 2], ["G7", 2],
               ["Cmaj7", 4], ["Cmaj7", 2], ["G7", 1], ["Cmaj7", 1], ["Fmaj7", 2], ["Cmaj7", 2], ["G7", 2], ["Cmaj7", 2]] },
    { name: "We Wish You a Merry Christmas", bpm: 96, bar: 3,
      tune: line("G4 C5 C5:.5 D5:.5 C5:.5 B4:.5 A4 A4 A4 D5 D5:.5 E5:.5 D5:.5 C5:.5 B4 G4 G4 E5 E5:.5 F5:.5 E5:.5 D5:.5 C5 A4 G4:.5 G4:.5 A4 D5 B4 C5:3"),
      chords: [["Cmaj7", 1], ["Cmaj7", 3], ["Fmaj7", 3], ["D7", 3], ["G7", 3], ["E7", 3], ["Am7", 3], ["Fmaj7", 1.5], ["G7", 1.5], ["Cmaj7", 3]] }
  ];
  const PENTA = ["C5", "D5", "E5", "G5", "A5", "C6", "D6"].map(midi);

  // Build one piece as a list of timed events (in beats). Carol: intro, tune, tune an octave lower, ending.
  function carol(S) {
    const ev = [], b = S.bar;
    let t = 0;
    const chordsAt = (t0, list) => { let x = t0; list.forEach(([c, d]) => { ev.push({ t: x, k: "chord", c, d }); x += d; }); return x; };
    const tuneAt = (t0, oct) => { let x = t0; S.tune.forEach(([n, d]) => { ev.push({ t: x, k: "lead", m: midi(n) + oct, d, low: oct < 0 }); x += d; }); return x; };
    t = chordsAt(0, [[S.chords[S.chords[0][1] < b ? 1 : 0][0], b * 2]]);                // intro: two bars on the home chord
    const len = S.chords.reduce((a, c) => a + c[1], 0);
    chordsAt(t, S.chords); tuneAt(t, 0); t += len;
    chordsAt(t, S.chords); tuneAt(t, -12); t += len;
    chordsAt(t, [["Cmaj7", b * 2]]); ev.push({ t, k: "lead", m: midi("C5"), d: b * 2, low: true }); t += b * 2;   // ending
    return { bpm: S.bpm, bar: b, len: t, ev };
  }
  // Interlude: ii-V-I-vi twice, with a few improvised notes on top.
  function interlude() {
    const ev = [], prog = ["Dm7", "G7", "Cmaj7", "Am7", "Dm7", "G7", "Cmaj7", "Cmaj7"];
    prog.forEach((c, i) => {
      ev.push({ t: i * 4, k: "chord", c, d: 4 });
      let x = i * 4 + (Math.random() < .5 ? .5 : 1);
      while (x < i * 4 + 3.5) { const d = [.5, 1, 1.5][Math.floor(Math.random() * 3)]; if (Math.random() < .75) ev.push({ t: x, k: "lead", m: PENTA[Math.floor(Math.random() * PENTA.length)], d, soft: true }); x += d; }
    });
    return { bpm: 80, bar: 4, len: 32, ev };
  }
  let order = 0;
  const nextPiece = () => { const p = order % 2 ? interlude() : carol(SONGS[(order / 2) % SONGS.length]); order++; return p; };

  // ---------- Sound ----------
  let ctx = null, bus = null, wobble = null, noise = null, crackle = null;
  function setup() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 3400; lp.Q.value = .4;   // muffled, warm
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3;
    const out = ctx.createGain(); out.gain.value = .3;
    lp.connect(comp); comp.connect(out); out.connect(ctx.destination); bus = lp;
    // tape wobble: a slow drift in pitch on everything tuned
    const lfo = ctx.createOscillator(); lfo.frequency.value = .33; wobble = ctx.createGain(); wobble.gain.value = 7; lfo.connect(wobble); lfo.start();
    const n = ctx.sampleRate * .5, nb = ctx.createBuffer(1, n, ctx.sampleRate), nd = nb.getChannelData(0);
    for (let i = 0; i < n; i++) nd[i] = Math.random() * 2 - 1;
    noise = nb;
    // vinyl crackle: faint hiss with the odd pop, looped
    const c = ctx.sampleRate * 4, cb = ctx.createBuffer(1, c, ctx.sampleRate), cd = cb.getChannelData(0);
    for (let i = 0; i < c; i++) { cd[i] = (Math.random() * 2 - 1) * .012; if (Math.random() < .0006) { const a = (Math.random() * .2 + .08) * (Math.random() < .5 ? -1 : 1); for (let k = 0; k < 40 && i + k < c; k++) cd[i + k] += a * Math.exp(-k / 6); } }
    crackle = ctx.createBufferSource(); crackle.buffer = cb; crackle.loop = true;
    const hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 900; const cg = ctx.createGain(); cg.gain.value = .35;
    crackle.connect(hp); hp.connect(cg); cg.connect(ctx.destination); crackle.start();
  }
  const osc = (type, f, t, end, g) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; wobble.connect(o.detune); o.connect(g); o.start(t); o.stop(end); return o; };
  // electric piano: two slightly detuned sines and a quick bell-like "tine"
  function epiano(f, t, dur, vol) {
    const g = ctx.createGain(), end = t + dur + .6;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(vol * .45, t + .5);
    g.gain.setValueAtTime(vol * .45, Math.max(t + .5, t + dur)); g.gain.exponentialRampToValueAtTime(.0005, end);
    g.connect(bus); osc("sine", f, t, end, g); osc("sine", f * 1.003, t, end, g);
    const tg = ctx.createGain(); tg.gain.setValueAtTime(vol * .35, t); tg.gain.exponentialRampToValueAtTime(.0005, t + .25); tg.connect(bus); osc("sine", f * 4, t, t + .3, tg);
  }
  function bass(f, t, dur) {
    const g = ctx.createGain(), end = t + Math.min(dur, 2) + .1;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.32, t + .02); g.gain.exponentialRampToValueAtTime(.08, t + Math.min(dur, 2)); g.gain.linearRampToValueAtTime(0, end);
    g.connect(bus); osc("sine", f, t, end, g); osc("triangle", f * 2, t, end, (() => { const h = ctx.createGain(); h.gain.value = .12; h.connect(g); return h; })());
  }
  function kick(t) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(115, t); o.frequency.exponentialRampToValueAtTime(42, t + .14);
    g.gain.setValueAtTime(.6, t); g.gain.exponentialRampToValueAtTime(.001, t + .32); o.connect(g); g.connect(bus); o.start(t); o.stop(t + .34); }
  function hiss(t, type, f, vol, len) { const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; fl.type = type; fl.frequency.value = f; fl.Q.value = .7;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(fl); fl.connect(g); g.connect(bus); s.start(t, Math.random() * .3); s.stop(t + len + .02); }
  const snare = t => { hiss(t, "bandpass", 1700, .22, .2); const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = 185; g.gain.setValueAtTime(.08, t); g.gain.exponentialRampToValueAtTime(.001, t + .1); o.connect(g); g.connect(bus); o.start(t); o.stop(t + .12); };
  const hat = (t, v) => hiss(t, "highpass", 7500, v, .05);

  // ---------- Scheduling ----------
  let piece = null, p0 = 0, ei = 0, beat = 0, timer = null, playing = false, userOff = false, stopped = false;
  const SWING = .12;   // lazy off-beats
  const when = b => { const f = b % 1; return p0 + (b + (Math.abs(f - .5) < 1e-6 ? SWING : 0)) * 60 / piece.bpm + (Math.random() - .5) * .012; };
  function begin(t) { piece = nextPiece(); p0 = t; ei = 0; beat = 0; piece.ev.sort((a, b) => a.t - b.t); }
  function schedule() {
    const ahead = ctx.currentTime + .4, spb = 60 / piece.bpm;
    while (ei < piece.ev.length && p0 + piece.ev[ei].t * spb < ahead) {
      const e = piece.ev[ei++], t = when(e.t), d = e.d * spb;
      if (e.k === "chord") { const v = CH[e.c]; bass(hz(midi(v[0])), t, d); v.slice(1).forEach(n => epiano(hz(midi(n)), t + .015, d * .95, .045)); }
      else epiano(hz(e.m), t, d, e.soft ? .07 : e.low ? .09 : .11);
    }
    // drums: boom-bap in 4/4, a lazy waltz in 3/4; quiet in the first bar so each piece eases in
    while (beat < piece.len && p0 + beat * spb < ahead) {
      const t = p0 + beat * spb, pos = Math.round(beat * 2) % (piece.bar * 2), intro = beat < piece.bar;
      if (piece.bar === 4) {
        if (!intro && (pos === 0 || pos === 5)) kick(t);
        if (!intro && (pos === 2 || pos === 6)) snare(t);
      } else {
        if (!intro && pos === 0) kick(t);
        if (!intro && pos === 4) snare(t);
      }
      hat(beat % 1 ? t + SWING * spb : t, beat % 1 ? .035 : .05);
      beat += .5;
    }
    if (ctx.currentTime > p0 + piece.len * spb - .5) begin(p0 + piece.len * spb + .3);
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
