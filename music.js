/* Christmas music for the homepage: Jingle Bells (assets/music/jingle-bells.mp3), looping gently in the background.
   Starts on the visitor's first click, tap or key press anywhere on the page (browsers don't allow sound before
   that). The Music button turns it off and on; once turned off it stays off. Pauses while the tab is hidden, and
   stops for good once the player enters the access code (window.XmasMusic.stop()). */
(function () {
  const btn = document.getElementById("musicBtn");
  if (!btn) return;
  const VOL = .35;   // the recording is mastered loud: keep it in the background
  const audio = new Audio("assets/music/jingle-bells.mp3?v=1");
  audio.loop = true; audio.preload = "none"; audio.volume = VOL;
  let playing = false, userOff = false, stopped = false, fadeId = null;

  function ui() { btn.setAttribute("aria-pressed", playing ? "true" : "false"); btn.setAttribute("aria-label", playing ? "Music on. Press to turn it off" : "Music off. Press to turn it on"); }
  // a short fade in and out, so the music never starts or stops with a jolt
  function fade(to, ms, then) {
    clearInterval(fadeId); const from = audio.volume, t0 = performance.now();
    fadeId = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / ms); audio.volume = Math.max(0, Math.min(1, from + (to - from) * k));
      if (k >= 1) { clearInterval(fadeId); fadeId = null; if (then) then(); } }, 30);
  }
  async function play() {
    if (stopped) return;
    try { audio.volume = 0; await audio.play(); playing = true; fade(VOL, 800); }
    catch (e) { playing = false; }   // blocked or couldn't load: the button stays off and can be pressed again
    ui();
  }
  function pause(quick) { playing = false; ui(); if (quick) { clearInterval(fadeId); audio.pause(); } else fade(0, 400, () => audio.pause()); }
  btn.addEventListener("click", () => { if (playing) { userOff = true; pause(); } else { userOff = false; play(); } });
  // First interaction anywhere on the page starts the music (unless it was the Music button, which handles itself).
  const first = e => {
    if (e.target && e.target.closest && e.target.closest("#musicBtn")) return;
    ["pointerdown", "keydown", "touchend"].forEach(t => document.removeEventListener(t, first, true));
    if (!userOff && !stopped && !playing) play();
  };
  ["pointerdown", "keydown", "touchend"].forEach(t => document.addEventListener(t, first, true));
  // pause while the tab is hidden; carry on when it comes back (if it was playing)
  let hiddenWhilePlaying = false;
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { if (playing) { hiddenWhilePlaying = true; pause(true); } }
    else if (hiddenWhilePlaying) { hiddenWhilePlaying = false; if (!userOff && !stopped) play(); }
  });
  // The homepage stops the music once a player has entered the access code and is going into the competition.
  window.XmasMusic = { stop() { stopped = true; if (playing) pause(); btn.hidden = true; } };
  ui();
})();
