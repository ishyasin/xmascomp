/* Christmas music for the homepage, played by the browser (Web Audio): no audio files.
   Traditional carols, long out of copyright: Jingle Bells (1857), Deck the Halls and We Wish You a Merry Christmas.
   Music box melody, soft chords, a gentle bass and sleigh bells. Off until the visitor presses the button
   (browsers don't allow sound to start by itself); pauses while the tab is hidden. */
(function () {
  const btn = document.getElementById("musicBtn");
  if (!btn || !(window.AudioContext || window.webkitAudioContext)) { if (btn) btn.hidden = true; return; }

  const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const hz = n => { const m = /^([A-G])([#b]?)(\d)$/.exec(n); const s = SEMI[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0) + (+m[3] + 1) * 12; return 440 * Math.pow(2, (s - 69) / 12); };
  const CH = { C: ["C3", "E3", "G3"], F: ["F3", "A3", "C4"], G: ["G2", "B2", "D3"], D: ["D3", "F#3", "A3"], E: ["E3", "G#3", "B3"], Am: ["A2", "C3", "E3"] };
  const line = s => s.trim().split(/\s+/).map(t => { const [n, b] = t.split(":"); return [n, +(b || 1)]; });

  // [note:beats ...], chords as [chord, beats], tempo in beats per minute, beats per bar
  const SONGS = [
    { name: "Jingle Bells", bpm: 152, bar: 4,
      tune: line("E5 E5 E5:2 E5 E5 E5:2 E5 G5 C5 D5 E5:4 F5 F5 F5 F5 F5 E5 E5 E5:.5 E5:.5 E5 D5 D5 E5 D5:2 G5:2 " +
                 "E5 E5 E5:2 E5 E5 E5:2 E5 G5 C5 D5 E5:4 F5 F5 F5 F5 F5 E5 E5 E5:.5 E5:.5 G5 G5 F5 D5 C5:4"),
      chords: [["C", 16], ["F", 4], ["C", 4], ["D", 4], ["G", 4], ["C", 16], ["F", 4], ["C", 4], ["G", 4], ["C", 4]] },
    { name: "Deck the Halls", bpm: 132, bar: 4,
      tune: line("G5:1.5 F5:.5 E5 D5 C5 D5 E5 C5 D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 C5 B4 C5:2 " +
                 "G5:1.5 F5:.5 E5 D5 C5 D5 E5 C5 D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 C5 B4 C5:2 " +
                 "D5:1.5 E5:.5 F5 D5 E5:1.5 F5:.5 G5 D5 E5:.5 F#5:.5 G5 A5:.5 B5:.5 C6 B5 A5 G5:2 " +
                 "G5:1.5 F5:.5 E5 D5 C5 D5 E5 C5 A5:.5 A5:.5 A5:.5 A5:.5 G5:1.5 F5:.5 E5 D5 C5:2"),
      chords: [["C", 4], ["G", 2], ["C", 2], ["G", 4], ["C", 1], ["G", 1], ["C", 2],
               ["C", 4], ["G", 2], ["C", 2], ["G", 4], ["C", 1], ["G", 1], ["C", 2],
               ["G", 4], ["G", 4], ["D", 2], ["G", 2], ["D", 2], ["G", 2],
               ["C", 4], ["C", 2], ["G", 1], ["C", 1], ["F", 2], ["C", 2], ["G", 2], ["C", 2]] },
    { name: "We Wish You a Merry Christmas", bpm: 150, bar: 3,
      tune: line("G4 C5 C5:.5 D5:.5 C5:.5 B4:.5 A4 A4 A4 D5 D5:.5 E5:.5 D5:.5 C5:.5 B4 G4 G4 E5 E5:.5 F5:.5 E5:.5 D5:.5 C5 A4 G4:.5 G4:.5 A4 D5 B4 C5:3"),
      chords: [["C", 1], ["C", 3], ["F", 3], ["D", 3], ["G", 3], ["E", 3], ["Am", 3], ["F", 1.5], ["G", 1.5], ["C", 3]] }
  ];

  let ctx = null, out = null, noise = null, playing = false, timer = null;
  let song = 0, ni = 0, ci = 0, tNote = 0, tChord = 0, beatT = 0, beatN = 0;

  function setup() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    out = ctx.createGain(); out.gain.value = .16; out.connect(ctx.destination);
    const len = ctx.sampleRate * .3, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    noise = buf;
  }
  // music box: a sine with a faint octave, struck and fading
  function bell(f, t, dur) {
    [[1, .5], [2, .12], [3, .05]].forEach(([k, v]) => {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = "sine"; o.frequency.value = f * k;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + Math.max(.5, dur * 1.6));
      o.connect(g); g.connect(out); o.start(t); o.stop(t + Math.max(.55, dur * 1.7));
    });
  }
  function pad(notes, t, dur) {
    notes.forEach(n => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = "triangle"; o.frequency.value = hz(n);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.045, t + .08); g.gain.setValueAtTime(.045, t + dur - .12); g.gain.linearRampToValueAtTime(0, t + dur);
      o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + .02); });
    const b = ctx.createOscillator(), bg = ctx.createGain(); b.type = "sine"; b.frequency.value = hz(notes[0]) / 2;
    bg.gain.setValueAtTime(0, t); bg.gain.linearRampToValueAtTime(.22, t + .02); bg.gain.exponentialRampToValueAtTime(.001, t + Math.min(dur, 1.2));
    b.connect(bg); bg.connect(out); b.start(t); b.stop(t + Math.min(dur, 1.2) + .02);
  }
  function jingle(t, loud) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise;
    f.type = "highpass"; f.frequency.value = 7000; g.gain.setValueAtTime(loud ? .22 : .12, t); g.gain.exponentialRampToValueAtTime(.001, t + .16);
    s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + .18);
  }
  function startSong(t) { ni = 0; ci = 0; tNote = t; tChord = t; beatT = t; beatN = 0; }
  // schedule a little ahead of time so the music stays steady
  function schedule() {
    const S = SONGS[song], spb = 60 / S.bpm, ahead = ctx.currentTime + .35;
    while (ni < S.tune.length && tNote < ahead) { const [n, b] = S.tune[ni++]; bell(hz(n), tNote, b * spb); tNote += b * spb; }
    while (ci < S.chords.length && tChord < ahead) { const [c, b] = S.chords[ci++]; pad(CH[c], tChord, b * spb); tChord += b * spb; }
    while (beatT < Math.min(ahead, tNote)) { if (beatN % S.bar) jingle(beatT, false); else jingle(beatT, true); beatT += spb; beatN++; }
    if (ni >= S.tune.length && ci >= S.chords.length && ctx.currentTime > tNote - .1) {
      song = (song + 1) % SONGS.length; startSong(tNote + 2 * spb);   // two beats' rest, then the next carol
    }
  }
  function ui() {
    btn.setAttribute("aria-pressed", playing ? "true" : "false");
    btn.querySelector(".mlabel").textContent = playing ? "Music on" : "Christmas music";
    btn.setAttribute("aria-label", playing ? "Pause the Christmas music" : "Play Christmas music");
  }
  async function play() {
    if (!ctx) setup();
    await ctx.resume(); playing = true;
    if (!timer) { if (tNote < ctx.currentTime) startSong(ctx.currentTime + .1); timer = setInterval(schedule, 100); schedule(); }
    ui();
  }
  function pause() { playing = false; clearInterval(timer); timer = null; if (ctx) ctx.suspend(); ui(); }
  btn.addEventListener("click", () => (playing ? pause() : play()));
  document.addEventListener("visibilitychange", () => { if (!ctx || !playing) return; if (document.hidden) ctx.suspend(); else ctx.resume(); });
  ui();
})();
