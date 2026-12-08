/* Sleigh Ride (The Pharmacy Christmas Competition 2026). Self-contained 3D game: Santa, already in the air over
   St Richard's Hospital, Chichester, flies out to the coast, past Worthing Pier, the West Pier and the i360, then turns
   left inland over the Royal Pavilion and on over the Downs to the Princess Royal Hospital, Haywards Heath.
   Keyboard or touch. With flight-stick keyboard controls, down arrow / S climbs, up arrow / W dives, left/right or A/D steer, Space boosts.
   The tutorial is compulsory; open({ canSkip: true }) lets it be skipped (admin testing, or a player who has done it).
   three.js r128 is in vendor/. */
(function () {
"use strict";
if (window.XmasSleigh) return;
let root = null, stopFn = null, loading = false;
const CSS = `
#cfRoot .cfg{position:relative;width:100%;aspect-ratio:16/10;max-height:72vh;border-radius:14px;overflow:hidden;background:#000;box-shadow:0 18px 40px -20px #000;touch-action:none;user-select:none;cursor:default}
#cfRoot canvas{display:block;width:100%;height:100%}
#cfRoot .hud{position:absolute;left:14px;right:14px;top:10px;display:flex;justify-content:space-between;align-items:flex-start;gap:10px;font-weight:800;font-size:17px;text-shadow:0 2px 6px rgba(0,0,0,.7);pointer-events:none;color:#fff}
#cfRoot .hud small{display:block;font-weight:600;font-size:11px;opacity:.8}
#cfRoot .meter{width:120px;height:10px;border-radius:6px;background:rgba(255,255,255,.25);overflow:hidden;margin-top:4px}
#cfRoot .meter i{display:block;height:100%;width:100%;background:linear-gradient(90deg,#00b8e6,#4caf50)}
#cfRoot .loc{position:absolute;left:14px;top:58px;font-weight:700;font-size:12.5px;color:#fff;text-shadow:0 2px 6px rgba(0,0,0,.8);pointer-events:none;max-width:40%}
#cfRoot .banner{position:absolute;left:50%;top:24%;transform:translate(-50%,-8px);opacity:0;transition:opacity .35s,transform .35s;background:rgba(10,24,60,.74);border:1px solid rgba(255,255,255,.35);padding:8px 18px;border-radius:999px;font-weight:800;font-size:clamp(14px,2.6vw,19px);color:#fff;pointer-events:none;white-space:nowrap;max-width:94%;overflow:hidden;text-overflow:ellipsis}
#cfRoot .banner.on{opacity:1;transform:translate(-50%,0)}
#cfRoot .ahi{position:absolute;right:14px;bottom:12px;width:min(118px,20vw);pointer-events:none;z-index:3;filter:drop-shadow(0 2px 6px rgba(0,0,0,.45));border-radius:14px}.ahi.flash{animation:ahiF .6s ease-in-out 3}@keyframes ahiF{0%,100%{box-shadow:0 0 0 0 rgba(255,214,107,0);transform:scale(1)}50%{box-shadow:0 0 0 5px rgba(255,214,107,.95),0 0 28px 8px rgba(255,214,107,.7);transform:scale(1.08)}}
#cfRoot .ahi svg{display:block;width:100%;height:auto}
#cfRoot .ahi .ahn{font:700 6px system-ui,sans-serif;fill:#fff}
#cfRoot @keyframes cfPulse{0%,100%{opacity:.55}50%{opacity:1}}.ahr{display:flex;flex-direction:column;align-items:flex-end;gap:3px;margin-top:4px;font:800 12px system-ui,sans-serif;color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.7);font-variant-numeric:tabular-nums;white-space:nowrap}.ahr #cfahs{font-size:13px;opacity:.9}.ahr #cfaha{font-size:clamp(20px,2.6vw,26px);line-height:1;color:#ffd66b;background:rgba(8,16,32,.78);border:2px solid #ffd66b;border-radius:10px;padding:5px 10px;letter-spacing:.01em;box-shadow:0 2px 10px rgba(0,0,0,.4)}
#cfRoot .route{position:absolute;left:50%;bottom:32px;width:min(320px,66%);height:4px;background:rgba(255,255,255,.35);border-radius:3px;transform:translateX(-50%);pointer-events:none}
#cfRoot .route b{position:absolute;top:-3px;width:2px;height:10px;background:#fff}
#cfRoot .route u{position:absolute;top:10px;font-size:9.5px;font-weight:700;text-decoration:none;white-space:nowrap;transform:translateX(-50%);color:#fff;text-shadow:0 1px 4px #000}
#cfRoot .route u.up{top:-22px}
#cfRoot .route .dot{position:absolute;top:-5px;left:0;width:12px;height:12px;border-radius:50%;background:#00b8e6;border:2px solid #fff;transform:translateX(-50%)}
#cfRoot .ov{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;background:rgba(10,18,44,.7);padding:16px;color:#fff}
#cfRoot .ov[hidden]{display:none}#cfRoot .puff{position:absolute;inset:0;pointer-events:none;opacity:0;z-index:2;background:radial-gradient(ellipse at 50% 45%,#ffffff 0,#eef3ff 38%,rgba(214,226,255,.92) 70%,rgba(170,190,235,.75) 100%)}
#cfRoot .ov h2{margin:0;font-size:32px;letter-spacing:-.5px}
#cfRoot .ov .sub{color:#c9d6f5;max-width:46ch}#cfRoot .ov .sub .fun{display:inline-block;margin-top:10px;padding:6px 12px;border-radius:999px;background:rgba(242,193,78,.16);border:1px solid rgba(242,193,78,.55);color:#ffd25a;font-weight:700}
#cfRoot button{font:inherit;font-weight:800;padding:10px 24px;border-radius:10px;border:0;background:#00b8e6;color:#fff;cursor:pointer}
#cfRoot .rule{display:flex;height:3px;width:90px;border-radius:2px;overflow:hidden}
#cfRoot .rule span{flex:1}
#cfRoot .rule span:nth-child(1){background:#fff}
#cfRoot .rule span:nth-child(2){background:#00b8e6}
#cfRoot .rule span:nth-child(3){background:#4caf50}
#cfRoot .keys{font-size:12.5px;color:#c9d6f5}
#cfRoot{position:fixed;inset:0;z-index:100000;background:radial-gradient(ellipse at 50% 30%,#14235c 0,#070d26 75%);display:flex;align-items:center;justify-content:center;font-family:'Segoe UI',Arial,sans-serif;color:#eef2ff}
#cfRoot .cfx{position:absolute;top:14px;right:14px;background:rgba(255,255,255,.08);color:#dfe6ff;border:1px solid rgba(255,255,255,.25);border-radius:8px;padding:8px 14px;font:600 14px 'Segoe UI',Arial,sans-serif;cursor:pointer;z-index:3}
#cfRoot .cfx:hover{background:rgba(255,255,255,.18)}
#cfRoot .cfs{position:absolute;top:14px;right:84px;background:rgba(255,255,255,.08);color:#dfe6ff;border:1px solid rgba(255,255,255,.25);border-radius:8px;padding:8px 14px;font:600 14px 'Segoe UI',Arial,sans-serif;cursor:pointer;z-index:3}
#cfRoot .cfs:hover{background:rgba(255,255,255,.18)}
#cfRoot .cfg{position:absolute;left:0;right:0;top:58px;bottom:0;width:auto;height:auto;max-height:none;aspect-ratio:auto;border-radius:0;border:0;border-top:2px solid #1d2c6b;box-shadow:none}/* the game fills the whole screen below the top bar (timer, Sound, Exit) */
#cfRoot .ov{background:rgba(12,22,64,.78)}
#cfRoot .ov .brand{font:800 15px 'Segoe UI',Arial,sans-serif;letter-spacing:.08em;color:#fff}
#cfRoot .cfh{color:#9fb0d6;font-size:12px;letter-spacing:.08em;text-transform:uppercase;margin-bottom:4px}
#cfRoot .cfr{display:flex;justify-content:space-between;gap:18px;color:#d5defa;font-size:14px;padding:1px 0}
#cfRoot .cfr.me{color:#00cfff}
#cfRoot .cfb{min-width:210px}
#cfRoot .ov .btns{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}
#cfRoot button.ghost{background:transparent;border:1px solid rgba(255,255,255,.55)}
#cfRoot button[hidden]{display:none}
#cfRoot .tut{position:absolute;left:50%;bottom:52px;transform:translateX(-50%);background:rgba(10,24,60,.84);border:1px solid rgba(255,255,255,.35);border-radius:14px;padding:10px 18px 10px;color:#fff;text-align:center;width:min(470px,86%);pointer-events:none}
#cfRoot .tut[hidden]{display:none}
#cfRoot .tut b{display:block;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:#7fe3ff}
#cfRoot .tut p{margin:3px 0 9px;font-weight:800;font-size:clamp(14px,2.3vw,19px)}
#cfRoot .kb{display:flex;gap:16px;justify-content:center;align-items:flex-end}

#cfRoot .kc{display:grid;grid-template-columns:repeat(3,30px);gap:4px}
#cfRoot .kc i,#cfRoot .sp{display:flex;align-items:center;justify-content:center;height:28px;border-radius:6px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.3);font-style:normal;font-weight:800;font-size:13px;color:#dfe6ff;transition:background .08s,transform .08s}
#cfRoot .kc i.e{visibility:hidden}
#cfRoot .sp{width:120px}
#cfRoot .kc i.hl,#cfRoot .sp.hl{border-color:#f2c14e;box-shadow:0 0 0 1px #f2c14e;color:#fff}
#cfRoot .kc i.on,#cfRoot .sp.on{background:#00b8e6;border-color:#fff;color:#fff;transform:translateY(2px)}
#cfRoot .tbar{height:4px;background:rgba(255,255,255,.2);border-radius:3px;margin-top:9px;overflow:hidden}
#cfRoot .tbar i{display:block;height:100%;width:0;background:#4caf50;transition:width .1s}
#cfRoot .tut small{display:block;margin-top:6px;font-size:11px;color:#c9d6f5}
#cfRoot .land{position:absolute;left:50%;top:12%;transform:translateX(-50%);background:rgba(0,48,30,.85);border:2px solid #7dff8a;border-radius:10px;padding:6px 16px;color:#d9ffe0;font-weight:800;font-size:clamp(13px,2.2vw,17px);pointer-events:none;white-space:nowrap;display:none;z-index:4}
#cfRoot .land em{font-style:normal;color:#fff;font-size:1.35em;margin-left:10px;letter-spacing:.1em}
#cfRoot{color-scheme:dark}
#cfRoot .hud{z-index:2}
#cfRoot .hud>div{background:#09182ded;border:1px solid #718bb079;border-radius:12px;padding:7px 12px}
#cfRoot .hud>div:nth-child(2){color:#ffd7ca}
#cfRoot .loc{top:83px;background:#09182ded;border-radius:8px;padding:6px 9px}
#cfRoot .ov{z-index:7;overflow:auto;box-sizing:border-box;background:radial-gradient(ellipse at 50% 38%,#101b3d 0%,#101b3dec 43%,#060d22a8 100%);gap:15px}
#cfRoot .ov h2{font:700 clamp(40px,7vw,96px)/.95 Georgia,serif;letter-spacing:-.045em;color:#fff3dc}
#cfRoot .ov button:not(.ghost){background:#ffdc91;color:#18233c}
#cfRoot button:focus-visible{outline:3px solid #fff;outline-offset:3px}
#cfRoot .ov .sub{line-height:1.5}
#cfRoot .masthead{position:absolute;left:16px;top:18px;font:700 14px system-ui;letter-spacing:.1em;color:#ffdc91}
#cfRoot .touch{position:absolute;z-index:6;left:12px;right:12px;bottom:12px;display:none;justify-content:space-between;align-items:end;pointer-events:none}
#cfRoot .touch button{pointer-events:auto;touch-action:none;padding:9px 13px;background:#0d213cec;border:1px solid #a5bdda;min-width:44px;min-height:44px}
#cfRoot .touch button:active{background:#247286}
#cfRoot [hidden]{display:none!important}
@media (pointer:coarse){#cfRoot .touch:not([hidden]){display:flex}#cfRoot .touchpad-hide,#cfRoot .route,#cfRoot .ahi{display:none!important}#cfRoot .tut{bottom:68px}#cfRoot .kb{display:none}}
@media (max-width:600px){#cfRoot .touchpad-hide,#cfRoot .route{display:none!important}#cfRoot .ov{padding:14px;gap:9px}#cfRoot .ov .keys{max-width:33ch}#cfRoot .land{top:25%;white-space:normal;text-align:center}#cfRoot .banner{white-space:normal;width:max-content;box-sizing:border-box;text-align:center}}
/* the same shell as Dispensary Dash: ED&G logo left, the title centred in the festive font, Sound and a red Exit as pills */
#cfRoot{background:radial-gradient(ellipse at 50% 0%,#14324a 0,#0a1828 45%,#050a14 100%)}
#cfRoot .masthead{left:20px;top:13px;font:800 24px/1 'Segoe UI',Arial,sans-serif;letter-spacing:.01em;color:#fff;display:inline-flex;flex-direction:column;gap:4px}
#cfRoot .masthead i{font-style:normal;color:#5fd4de}#cfRoot .masthead sup{font-size:10px;font-weight:700;vertical-align:super;margin-left:1px}
#cfRoot .masthead::after{content:"";display:block;height:4px;width:100%;border-radius:2px;background:linear-gradient(90deg,#7fd3da 0 33.3%,#12a0ad 33.3% 66.6%,#4caf50 66.6%)}
#cfRoot .cftitle{position:absolute;left:50%;top:10px;transform:translateX(-50%);font:700 30px/1.2 'Mountains of Christmas',Georgia,serif;color:#fff;text-shadow:0 2px 0 rgba(0,0,0,.4),0 0 22px rgba(95,212,222,.35);white-space:nowrap;pointer-events:none}
#cfRoot .cfx,#cfRoot .cfs{top:10px;height:38px;display:inline-flex;align-items:center;padding:0 16px;border-radius:999px;font:600 14px 'Segoe UI',Arial,sans-serif;background:rgba(255,255,255,.07);color:#e3f3f8;border:1px solid rgba(255,255,255,.18)}
#cfRoot .cfx{right:16px;background:#c8202f;border-color:#c8202f;color:#fff}#cfRoot .cfx:hover{background:#a90d26}
#cfRoot .cfs{right:92px}#cfRoot .cfs:hover{background:rgba(255,255,255,.15)}
#cfRoot .cfg{border-top:1px solid rgba(127,211,218,.35)}
/* start and game-over screens, as in Dispensary Dash */
#cfRoot .ov h2{font:700 clamp(46px,7vw,88px)/1 'Mountains of Christmas',Georgia,serif;letter-spacing:0;color:#fff;text-shadow:0 3px 0 rgba(0,0,0,.35)}
#cfRoot .ov .byedg{margin:-6px 0 0;color:#e8edf7;font:600 14px 'Segoe UI',Arial,sans-serif}#cfRoot .ov .byedg b{font-weight:800;color:#fff}#cfRoot .ov .byedg span{color:#5fd4de}#cfRoot .ov .byedg sup{font-size:9px;font-weight:700}
#cfRoot .ov button:not(.ghost){background:#c8202f;color:#fff;border:0;border-radius:999px;font-weight:800;box-shadow:0 4px 0 #7a1d1d}
#cfRoot .ov button:not(.ghost):hover{background:#d92b3a}
#cfRoot .ov button.ghost{border-radius:999px}
@media (max-width:700px){#cfRoot .cftitle{display:none}}
`;
const HTML = `<div class="masthead" aria-label="ED&amp;G\u2122"><span>ED<i>&amp;</i>G<sup>&trade;</sup></span></div><div class="cftitle">Sleigh Ride</div><button class="cfx" type="button">Exit</button><button class="cfs snd" type="button">Sound on</button><div class="cfg" id="cfstage"><div class="hud"><div><span id="cfsc">0</span><small>Score</small></div><div style="text-align:center"><span id="cfhp">&hearts;&hearts;&hearts;</span><div class="meter"><i id="cfbo"></i></div><small>boost (Space)</small></div><div style="text-align:right"><span id="cfal">0</span> m<small id="cfbest">Best 0</small></div></div><div class="loc" id="cfloc"></div><div class="banner" id="cfbn"></div><div class="touch" id="cftouch" hidden><div><button data-control="arrowleft" aria-label="Steer left">←</button> <button data-control="arrowright" aria-label="Steer right">→</button></div><div><button data-control="arrowdown" aria-label="Climb">Climb</button> <button data-control="arrowup" aria-label="Dive">Dive</button> <button data-control=" " aria-label="Take off or boost">Boost</button></div></div><div class="puff" id="cfpuff"></div><div class="land" id="cfland"></div><div class="tut" id="cftut" hidden><b id="cftstep">Tutorial</b><p id="cfttxt"></p><div class="kb"><div class="kc"><i class="e"></i><i data-k="w">W</i><i class="e"></i><i data-k="a">A</i><i data-k="s">S</i><i data-k="d">D</i></div><div class="sp" data-k=" ">SPACE</div><div class="kc"><i class="e"></i><i data-k="arrowup">&uarr;</i><i class="e"></i><i data-k="arrowleft">&larr;</i><i data-k="arrowdown">&darr;</i><i data-k="arrowright">&rarr;</i></div></div><div class="tbar"><i id="cftbar"></i></div><small id="cftnote">Practice only. The real flight starts as soon as you finish. The Sleigh Ride is just for fun and isn't part of your competition score.</small></div><div class="ahi" aria-hidden="true"><svg viewBox="-50 -50 100 100"><defs><clipPath id="cfahc"><circle r="40"/></clipPath></defs><g clip-path="url(#cfahc)"><g id="cfahg"><rect x="-120" y="-120" width="240" height="120" fill="#3b82c4"/><rect x="-120" y="0" width="240" height="120" fill="#7a5532"/><line x1="-120" y1="0" x2="120" y2="0" stroke="#fff" stroke-width="1.4"/><line x1="-10" y1="-24" x2="10" y2="-24" stroke="#fff" stroke-width=".8"/><line x1="-6" y1="-12" x2="6" y2="-12" stroke="#fff" stroke-width=".8"/><line x1="-6" y1="12" x2="6" y2="12" stroke="#fff" stroke-width=".8"/><line x1="-10" y1="24" x2="10" y2="24" stroke="#fff" stroke-width=".8"/><text x="13" y="-21" class="ahn">20</text><text x="13" y="-9" class="ahn">10</text><text x="13" y="15" class="ahn">10</text><text x="13" y="27" class="ahn">20</text></g></g><circle r="40" fill="none" stroke="#0b1a40" stroke-width="3"/><circle r="45" fill="none" stroke="#c9d6f5" stroke-width="7" opacity=".9"/><line x1="0" y1="-41.5" x2="0" y2="-47" stroke="#0b1a40" stroke-width="1.6" transform="rotate(-60)"/><line x1="0" y1="-41.5" x2="0" y2="-44.5" stroke="#0b1a40" stroke-width="1.6" transform="rotate(-45)"/><line x1="0" y1="-41.5" x2="0" y2="-47" stroke="#0b1a40" stroke-width="1.6" transform="rotate(-30)"/><line x1="0" y1="-41.5" x2="0" y2="-44.5" stroke="#0b1a40" stroke-width="1.6" transform="rotate(-20)"/><line x1="0" y1="-41.5" x2="0" y2="-44.5" stroke="#0b1a40" stroke-width="1.6" transform="rotate(-10)"/><line x1="0" y1="-41.5" x2="0" y2="-47" stroke="#0b1a40" stroke-width="1.6" transform="rotate(0)"/><line x1="0" y1="-41.5" x2="0" y2="-44.5" stroke="#0b1a40" stroke-width="1.6" transform="rotate(10)"/><line x1="0" y1="-41.5" x2="0" y2="-44.5" stroke="#0b1a40" stroke-width="1.6" transform="rotate(20)"/><line x1="0" y1="-41.5" x2="0" y2="-47" stroke="#0b1a40" stroke-width="1.6" transform="rotate(30)"/><line x1="0" y1="-41.5" x2="0" y2="-44.5" stroke="#0b1a40" stroke-width="1.6" transform="rotate(45)"/><line x1="0" y1="-41.5" x2="0" y2="-47" stroke="#0b1a40" stroke-width="1.6" transform="rotate(60)"/><path d="M0 -40 l-3.2 6 h6.4z" fill="#f2c14e"/><path d="M-26 1 h14 l4 6 l4 -6 h0 M4 1 h0 l4 6 l4 -6 h14" fill="none" stroke="#f2c14e" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><circle r="2" fill="#f2c14e"/></svg></div><div class="route" id="cfroute"><span class="dot" id="cfrdot"></span></div><div class="ov" id="cfov"><h2>Sleigh Ride</h2><p class="byedg">by <b>ED<span>&amp;</span>G</b><sup>&trade;</sup></p><div class="sub">Take off from Christmas Village and fly the Sussex coast, from St Richard’s past Worthing Pier and Brighton to the Princess Royal. Fly through wreaths to build a streak, collect presents to refill boost, and hit a golden wreath to roll.<br><b class="fun">Just for fun · not scored</b></div><div class="cfb" id="cfboard"></div><div class="btns"><button id="cftutgo" type="button">Start the tutorial (Space)</button><button id="cfgo" class="ghost" type="button" hidden>Skip tutorial (Enter)</button></div><div class="keys">&darr;/S climb &middot; &uarr;/W dive &middot; &larr; &rarr; or A D steer &middot; Space boosts &middot; H hyperspace (over the sea) &middot; Esc to exit</div></div></div>`;
function build() {
  const $ = id => root.querySelector("#cf" + id);
  const stage = root.querySelector(".cfg"), ov = $("ov");
  const scEl = $("sc"), hpEl = $("hp"), boEl = $("bo"), alEl = $("al"), bestEl = $("best"), locEl = $("loc"), bnEl = $("bn"), rdot = $("rdot");
  // GPWS-style low-altitude warning: "Terrain, terrain. Pull up."
  // ---------- Cockpit warnings ----------
  // ALTITUDE (amber panel by the artificial horizon) is about height against reference levels:
  //   caution below the 400 ft minimum safe altitude (a single chime);
  //   warning when too low, below 275 ft (flashing, with a repeating beep).
  // TERRAIN (red, bottom left, fast repeating double beep) is forward-looking: something solid on the flight path.
  const gpEl = document.createElement("div"); gpEl.setAttribute("role", "alert");
  gpEl.style.cssText = "position:absolute;left:22px;bottom:70px;padding:8px 18px;border:3px solid #ff2a2a;border-radius:8px;background:rgba(40,0,0,.88);color:#ff4040;font:800 22px/1.1 'Barlow Condensed','Arial Narrow',system-ui,sans-serif;letter-spacing:.08em;text-align:center;pointer-events:none;display:none;text-shadow:0 0 12px rgba(255,40,40,.8);z-index:5";
  gpEl.innerHTML = "TERRAIN AHEAD<br><span style='font-size:30px'>PULL UP</span>";
  const altEl = document.createElement("div"); altEl.setAttribute("role", "alert");
  altEl.style.cssText = "position:absolute;right:22px;bottom:178px;padding:6px 14px;border:2px solid #ffb020;border-radius:6px;background:rgba(40,24,0,.88);color:#ffc040;font:800 20px/1.1 'Barlow Condensed','Arial Narrow',system-ui,sans-serif;letter-spacing:.1em;text-align:center;pointer-events:none;display:none;z-index:5;text-shadow:0 0 10px rgba(255,170,30,.6)";
  bnEl.parentNode.appendChild(gpEl); bnEl.parentNode.appendChild(altEl);
  gpEl.style.bottom = "262px";   // the terrain warning sits just above the radar
  // AESA-style array radar, bottom left: a 120-degree sector 500 m ahead, with an electronically scanned beam sweeping
  // across it. Presents are gold diamonds, hazards red, landmarks white.
  // Small arrows show whether a contact is above or below Santa.
  const radEl = document.createElement("div"); radEl.setAttribute("aria-hidden", "true");
  radEl.style.cssText = "position:absolute;left:16px;bottom:16px;width:240px;height:186px;border:1px solid rgba(90,255,170,.45);border-radius:10px;background:rgba(2,16,12,.78);box-shadow:0 0 24px rgba(0,0,0,.4);z-index:4;overflow:hidden";
  radEl.innerHTML = "<canvas width='480' height='372' style='width:240px;height:186px;display:block'></canvas><div style='position:absolute;left:8px;top:6px;font:700 10px/1 ui-monospace,Consolas,monospace;color:#5dffae;letter-spacing:.12em'>AESA RADAR</div><div style='position:absolute;right:8px;top:6px;font:700 10px/1 ui-monospace,Consolas,monospace;color:#5dffae;letter-spacing:.08em'>RNG 500 M</div>";
  bnEl.parentNode.appendChild(radEl);
  radEl.classList.add("touchpad-hide");
  gpEl.classList.add("touchpad-hide");
  const rc = radEl.querySelector("canvas").getContext("2d");
  let radT = 0;
  function drawRadar(dt) {
    radT += dt; const W = 480, H = 372, ox = W / 2, oy = H - 22, R = 320, RNG = 500, half = Math.PI / 3, sc = R / RNG;
    rc.clearRect(0, 0, W, H); rc.lineWidth = 2;
    rc.strokeStyle = "rgba(93,255,174,.22)"; rc.fillStyle = "rgba(93,255,174,.06)";
    rc.beginPath(); rc.moveTo(ox, oy); rc.arc(ox, oy, R, -Math.PI / 2 - half, -Math.PI / 2 + half); rc.closePath(); rc.fill(); rc.stroke();
    for (let k = 1; k <= 4; k++) { rc.beginPath(); rc.arc(ox, oy, R * k / 4, -Math.PI / 2 - half, -Math.PI / 2 + half); rc.stroke(); }
    [-half / 2, 0, half / 2].forEach(a => { rc.beginPath(); rc.moveTo(ox, oy); rc.lineTo(ox + Math.sin(a) * R, oy - Math.cos(a) * R); rc.stroke(); });
    const sw = Math.sin(radT * 1.7) * half, dir = Math.cos(radT * 1.7) > 0 ? 1 : -1;   // the scanning beam, with a fading wedge behind it
    for (let k = 0; k < 10; k++) { const a = sw - dir * k * .03; rc.strokeStyle = "rgba(93,255,174," + (.5 - k * .05) + ")"; rc.beginPath(); rc.moveTo(ox, oy); rc.lineTo(ox + Math.sin(a) * R, oy - Math.cos(a) * R); rc.stroke(); }
    for (const o of things) { const u = o.userData, lz = -o.position.z, dx = o.position.x - px; if (u.kind === "ring" || u.kind === "gold" || lz < 2 || lz > RNG) continue;
      const a = Math.atan2(dx, lz); if (Math.abs(a) > half) continue; const x = ox + dx * sc, y = oy - lz * sc, dy = o.position.y - py, k = u.kind;
      if (k === "cap") { const pul = 6 + Math.sin(radT * 8) * 2; rc.fillStyle = "#ffd66b"; rc.beginPath(); rc.moveTo(x, y - pul - 2); rc.lineTo(x + pul, y); rc.lineTo(x, y + pul + 2); rc.lineTo(x - pul, y); rc.closePath(); rc.fill(); }
      else if (k === "heart") { rc.fillStyle = "#ff7a9a"; rc.beginPath(); rc.arc(x, y, 4, 0, 6.29); rc.fill(); }
      else if (k === "lm") { rc.fillStyle = "rgba(235,245,255,.85)"; rc.fillRect(x - 5, y - 5, 10, 10); }
      else { rc.fillStyle = "#ff5a4a"; rc.fillRect(x - 3.5, y - 3.5, 7, 7); }
      if (k !== "lm" && Math.abs(dy) > 2.5) { rc.fillStyle = "rgba(235,245,255,.9)"; rc.font = "bold 16px monospace"; rc.fillText(dy > 0 ? "\u25B2" : "\u25BC", x + 8, y + 5); } }
    rc.fillStyle = "#ffffff"; rc.beginPath(); rc.moveTo(ox, oy - 12); rc.lineTo(ox + 8, oy + 6); rc.lineTo(ox - 8, oy + 6); rc.closePath(); rc.fill();   // Santa
  }
  // FLIR (thermal camera, white-hot): opens when a present is within 260 m ahead and locks on to it.
  const flirEl = document.createElement("div"); flirEl.setAttribute("aria-hidden", "true");
  flirEl.style.cssText = "position:absolute;left:16px;top:112px;width:248px;height:170px;border:1px solid rgba(230,240,255,.55);border-radius:6px;z-index:4;display:none;pointer-events:none;overflow:hidden;" +
    "background:repeating-linear-gradient(0deg,rgba(255,255,255,.05) 0 1px,transparent 1px 3px);box-shadow:0 0 0 1px rgba(0,0,0,.6)";
  flirEl.innerHTML = "<div style='position:absolute;left:8px;top:6px;font:700 10px/1 ui-monospace,Consolas,monospace;color:#e8eef8;letter-spacing:.12em'>FLIR &middot; WHT HOT</div>" +
    "<div class='fr' style='position:absolute;right:8px;top:6px;font:700 10px/1 ui-monospace,Consolas,monospace;color:#e8eef8'></div>" +
    "<div style='position:absolute;left:50%;top:50%;width:56px;height:56px;margin:-28px 0 0 -28px;border:2px solid rgba(255,255,255,.85);border-radius:2px'></div>" +
    "<div style='position:absolute;left:50%;top:50%;width:1px;height:20px;margin:-10px 0 0 0;background:rgba(255,255,255,.7)'></div><div style='position:absolute;left:50%;top:50%;width:20px;height:1px;margin:0 0 0 -10px;background:rgba(255,255,255,.7)'></div>" +
    "<div style='position:absolute;left:8px;bottom:6px;font:700 10px/1 ui-monospace,Consolas,monospace;color:#e8eef8;letter-spacing:.1em'>TGT PRESENT &middot; TRK</div>";
  bnEl.parentNode.appendChild(flirEl);
  flirEl.classList.add("touchpad-hide");
  const flirCam = new THREE.PerspectiveCamera(8, 248 / 170, .5, 600), flirCold = new THREE.MeshBasicMaterial({ color: 0x2c2c2c }), flirHot = new THREE.MeshBasicMaterial({ color: 0xffffff }), flirBg = new THREE.Color(0x0b0b0b), tv = new THREE.Vector3();
  let flirOn = null;
  const ALT = ["", "ALTITUDE<br><span style='font-size:13px;letter-spacing:.04em'>BELOW 400 FT MINIMUM</span>", "ALTITUDE &middot; TOO LOW<br><span style='font-size:26px'>CLIMB</span>"];
  ALT[3] = "CLIMB TO 12,000 FT<br><span style='font-size:13px;letter-spacing:.04em'>HOLD &darr; OR S</span>";
  ALT[4] = "ALTITUDE &middot; MAX 4,500 FT<br><span style='font-size:22px'>DESCEND &uarr;/W</span>";
  let gpT = 0, gpSay = 0, gpOn = false, altT = 0, altLv = 0, altSay = 0, altOff = 9, altSaid = false;
  // ahead: terrain on the flight path; lv: altitude level (0 fine, 1 below the minimum, 2 too low)
  function gpws(dt, ahead, lv, run) {
    gpT = ahead && run ? gpT + dt : 0; gpSay = Math.max(0, gpSay - dt); altSay = Math.max(0, altSay - dt);
    const on = gpT > .1;
    if (on) { gpEl.style.display = "block"; gpEl.style.opacity = (Math.floor(performance.now() / 260) % 2) ? "1" : ".7"; if (gpSay <= 0) { try { AU.terrain(); } catch (e) {} gpSay = .45; } }
    else if (gpOn) { gpEl.style.display = "none"; gpSay = 0; }
    gpOn = on;
    altT = lv && run ? altT + dt : 0; altOff = lv && run ? 0 : altOff + dt; if (altOff > 1.5) altSaid = false;
    const a = altT > (lv === 2 ? .3 : .25) ? lv : 0;
    if (a !== altLv) { altEl.innerHTML = ALT[a]; altEl.style.display = a ? "block" : "none"; altEl.style.borderWidth = a >= 2 ? "3px" : "2px"; altEl.style.fontSize = a === 2 ? "24px" : "20px";
      altEl.style.borderColor = a === 3 ? "#7fd8ff" : "#ffb020"; altEl.style.color = a === 3 ? "#bfeaff" : "#ffc040"; altEl.style.background = a === 3 ? "rgba(0,24,40,.85)" : "rgba(40,24,0,.88)";
      if (a === 4) { altSay = 0; try { AU.alert(); } catch (e) {} }
      if (a === 1 && altLv === 0 && !altSaid) { altSaid = true; try { AU.alert(); } catch (e) {} }
      if (a === 2) altSay = 0; altLv = a; }
    if (a === 2 || a === 4) { altEl.style.opacity = (Math.floor(performance.now() / 300) % 2) ? "1" : ".65"; if (altSay <= 0 && !on) { try { AU.low(); } catch (e) {} altSay = a === 4 ? 1.4 : .7; } }
    else altEl.style.opacity = "1"; }
  // Forward-looking terrain check: anything solid on the current flight path within about 1.6 seconds.
  function terrainAhead() {
    const look = Math.max(18, speed * 1.6);
    for (const o of things) { const u = o.userData, lz = -o.position.z;
      if (u.kind === "lm") {
        if (u.boxes) for (const b of u.boxes) if (lz > b.z1 + .8 && lz < b.z1 + look && px > b.x0 - .5 && px < b.x1 + .5 && py > b.y0 - .4 && py < b.y1 + .4) return true;
        if (u.circs) for (const c of u.circs) if (lz > c.zh + .8 && lz < c.zh + look && Math.hypot(px - c.x, py - c.y) < c.r + .5) return true;
      } else if (u.kind === "turb" && lz > 1.7 && lz < look) { const dx = o.position.x - px; if ((Math.abs(dx) < 1.6 && py < u.h + .6) || Math.hypot(dx, py - u.h) < 3.6) return true; }
    }
    return false; }
  let dead = false, raf = 0, bonus = 0; const offs = [];
  const on = (t, ev, fn, o) => { t.addEventListener(ev, fn, o); offs.push(() => t.removeEventListener(ev, fn, o)); };
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .82; renderer.outputEncoding = THREE.sRGBEncoding;
  stage.insertBefore(renderer.domElement, stage.firstChild); renderer.domElement.style.transition = "filter .3s ease";   // the slight boost blur eases in and out
  const scene = new THREE.Scene();
  // world = everything on the ground; it swings round during a turn. skyG = sky, moon and stars; they keep the new heading after a turn.
  const world = new THREE.Group(), skyG = new THREE.Group(); scene.add(world, skyG);
  const JETY = 33000 / 120;   // 33,000 ft (120 ft per unit)
  // Airliners cruising at 33,000 ft with contrails: seen overhead once Santa climbs above 12,000 ft over the sea.
  const jetG = new THREE.Group(); jetG.visible = false; scene.add(jetG); const jets = [];
  { const mF = new THREE.MeshBasicMaterial({ color: 0xe9eef5, fog: false }), mW = new THREE.MeshBasicMaterial({ color: 0xb9c3d1, fog: false }), mT = new THREE.MeshBasicMaterial({ color: 0x1d4fa0, fog: false }),
      mC = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .55, fog: false, depthWrite: false }), mC2 = [.4, .26, .13].map(o => new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: o, fog: false, depthWrite: false })), mR = new THREE.MeshBasicMaterial({ color: 0xff3b3b, fog: false }), mG = new THREE.MeshBasicMaterial({ color: 0x3bff7a, fog: false });
    const bx = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); return o; };
    for (let i = 0; i < 3; i++) { const j = new THREE.Group(), a = new THREE.Group(); j.add(a);
      const f = new THREE.Mesh(new THREE.CylinderGeometry(.9, .9, 16, 10), mF); f.rotation.z = Math.PI / 2; a.add(f);
      const nose = new THREE.Mesh(new THREE.SphereGeometry(.9, 10, 8), mF); nose.position.x = 8; nose.scale.x = 1.8; a.add(nose);
      a.add(bx(4, .25, 17, mW, .5, -.3, 0)); a.add(bx(2.2, 3.2, .3, mT, -7, 1.8, 0)); a.add(bx(1.6, .2, 6, mW, -7, .4, 0));
      [-3.5, 3.5].forEach(z => { const e = new THREE.Mesh(new THREE.CylinderGeometry(.45, .45, 2.4, 8), mW); e.rotation.z = Math.PI / 2; e.position.set(1.5, -.9, z); a.add(e);
        for (let q = 0; q < 4; q++) a.add(bx(180, .7 + q * .25, .7 + q * .25, q ? mC2[q - 1] : mC, -98 - q * 180, -.9, z)); });   // long contrails, spreading and fading behind   // two contrails streaming back from the engines
      const l1 = bx(.4, .4, .4, mR, .5, -.3, -8.6), l2 = bx(.4, .4, .4, mG, .5, -.3, 8.6); a.add(l1, l2); j.userData = { lights: [l1, l2] };
      jetG.add(j); jets.push(j); } }
  function jetPlace(j, first) { const dir = Math.random() < .5 ? 1 : -1; j.userData.dir = dir; j.userData.v = rnd(34, 46);
    j.position.set(first ? rnd(-380, 380) : -dir * 520, JETY, rnd(-700, -540)); j.scale.setScalar(2.2); j.rotation.y = dir > 0 ? rnd(-.35, .35) : Math.PI + rnd(-.35, .35); }
  const FOG = 0x304664;
  const skyC = document.createElement("canvas");
  skyC.width = 1024;
  skyC.height = 512;
  const sx = skyC.getContext("2d");
  const skyGradient = sx.createLinearGradient(0, 0, 0, skyC.height);
  skyGradient.addColorStop(0, "#040613");
  skyGradient.addColorStop(.30, "#101d3c");
  skyGradient.addColorStop(.45, "#1b3458");
  skyGradient.addColorStop(.51, "#304664");
  skyGradient.addColorStop(1, "#304664");
  sx.fillStyle = skyGradient;
  sx.fillRect(0, 0, skyC.width, skyC.height);

  // Paint seamless aurora curtains into the sky dome texture.
  for (let x = 0; x < skyC.width; x++) {
    const angle = x / skyC.width * Math.PI * 2;
    const fold = .55 + .45 * Math.sin(angle * 24 + 3 * Math.sin(angle * 3));
    const strength = (.55 + .45 * Math.cos(angle * 3 + .5)) * (.5 + .5 * fold);
    const lower = 206 + 12 * Math.sin(angle * 3) + 7 * Math.cos(angle * 5);
    const upper = lower - 49 - 25 * fold;
    const curtain = sx.createLinearGradient(0, upper, 0, lower + 13);
    curtain.addColorStop(0, "rgba(104,89,236,0)");
    curtain.addColorStop(.44, "rgba(146,100,240," + .24 * strength + ")");
    curtain.addColorStop(.77, "rgba(94,243,201," + .76 * strength + ")");
    curtain.addColorStop(1, "rgba(43,219,182,0)");
    sx.fillStyle = curtain;
    sx.fillRect(x, upper, 1, lower + 13 - upper);
  }
  const skyMap = new THREE.CanvasTexture(skyC);
  skyMap.encoding = THREE.sRGBEncoding;
  const sky = new THREE.Mesh(new THREE.SphereGeometry(180, 48, 24),
    new THREE.MeshBasicMaterial({ map: skyMap, side: THREE.BackSide, fog: false, depthWrite: false, depthTest: false, toneMapped: false }));
  sky.renderOrder = -10;
  skyG.add(sky);
  scene.fog = new THREE.Fog(FOG, 70, 250);
  const cam = new THREE.PerspectiveCamera(65, 16 / 10, .1, 260);
  scene.add(new THREE.HemisphereLight(0xa8cdff, 0x476067, .82));
  const sun = new THREE.DirectionalLight(0xcfe5ff, 1.08); sun.position.set(12, 22, -30); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 22, bottom: -22, far: 120 }); scene.add(sun); scene.add(sun.target);
  const moonCanvas = document.createElement("canvas");
  moonCanvas.width = moonCanvas.height = 256;
  const mx = moonCanvas.getContext("2d");
  const halo = mx.createRadialGradient(128, 128, 32, 128, 128, 128);
  halo.addColorStop(0, "rgba(205,226,255,.66)");
  halo.addColorStop(.34, "rgba(149,200,255,.19)");
  halo.addColorStop(1, "rgba(107,165,255,0)");
  mx.fillStyle = halo;
  mx.fillRect(0, 0, 256, 256);
  mx.save();
  mx.beginPath();
  mx.arc(128, 128, 34, 0, 2 * Math.PI);
  mx.clip();
  const moonlight = mx.createLinearGradient(100, 98, 155, 159);
  moonlight.addColorStop(0, "#fff7e7");
  moonlight.addColorStop(1, "#a6bedd");
  mx.fillStyle = moonlight;
  mx.fillRect(94, 94, 68, 68);
  for (const [x, y, radius] of [[111,118,8],[132,113,10],[119,137,6],[144,141,12],[135,128,3],[156,121,5]]) {
    const crater = mx.createRadialGradient(x, y, 0, x, y, radius);
    crater.addColorStop(0, "rgba(85,110,145,.32)");
    crater.addColorStop(1, "rgba(85,110,145,0)");
    mx.fillStyle = crater;
    mx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }
  mx.restore();
  const moonMap = new THREE.CanvasTexture(moonCanvas);
  moonMap.encoding = THREE.sRGBEncoding;
  const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: moonMap, fog: false, depthWrite: false, toneMapped: false }));
  moon.position.set(59, 31, -170);
  moon.scale.set(75, 75, 1);
  skyG.add(moon);

  { const n = 500, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const th = Math.random() * Math.PI * 2, ph = Math.random() * Math.PI * .52; p[i * 3] = 170 * Math.sin(ph) * Math.cos(th); p[i * 3 + 1] = 170 * Math.cos(ph); p[i * 3 + 2] = 170 * Math.sin(ph) * Math.sin(th); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3)); const st = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: .9, sizeAttenuation: true, fog: false, depthWrite: false })); st.renderOrder = -9; skyG.add(st); }
  // ---------- GRAEMe ----------
  const M = {
    white: new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .2, clearcoat: 1, clearcoatRoughness: .12 }),
    black: new THREE.MeshPhysicalMaterial({ color: 0x07090e, roughness: .3, metalness: .2, clearcoat: .9, clearcoatRoughness: .15 }),
    visor: new THREE.MeshPhysicalMaterial({ color: 0x020306, roughness: .05, metalness: .5, clearcoat: 1 }),
    cyan: new THREE.MeshBasicMaterial({ color: 0x00cfff }),
    cyanSoft: new THREE.MeshStandardMaterial({ color: 0x00cfff, emissive: 0x00b8e6, emissiveIntensity: 1.6, roughness: .3 }),
    metal: new THREE.MeshStandardMaterial({ color: 0x9aa0ad, roughness: .35, metalness: .85 })
  };
  const S = (geo, mat, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; return m; };
  const sph = new THREE.SphereGeometry(1, 36, 24);
  // ---------- Reindeer pulling a small sleigh (faces -z, away from the camera) ----------
  const R = { fur: new THREE.MeshStandardMaterial({ color: 0x8a5a36, roughness: .85 }), furD: new THREE.MeshStandardMaterial({ color: 0x5e3b22, roughness: .9 }), cream: new THREE.MeshStandardMaterial({ color: 0xf1e3c8, roughness: .9 }),
    antler: new THREE.MeshStandardMaterial({ color: 0xd9c19a, roughness: .7 }), hoof: new THREE.MeshStandardMaterial({ color: 0x2a1c12, roughness: .6 }), eye: new THREE.MeshStandardMaterial({ color: 0x101010, roughness: .2 }),
    nose: new THREE.MeshStandardMaterial({ color: 0xff2020, emissive: 0xff1010, emissiveIntensity: 2.2, roughness: .3 }), red: new THREE.MeshStandardMaterial({ color: 0xba1532, roughness: .26, metalness: .12 }),
    gold: new THREE.MeshStandardMaterial({ color: 0xe8b830, metalness: .7, roughness: .3, emissive: 0x6a4a00, emissiveIntensity: .4 }), green: new THREE.MeshStandardMaterial({ color: 0x1f7a3a, roughness: .6 }) };
  const robot = new THREE.Group(), bodyG = new THREE.Group(); robot.add(bodyG); robot.scale.setScalar(.8);
  const deer = new THREE.Group(); deer.position.set(0, .1, -1.9); bodyG.add(deer);
  deer.add(S(sph, R.fur, 0, 0, 0, .62, .58, 1.15)); deer.add(S(sph, R.cream, 0, -.18, -.1, .5, .42, .95));
  deer.add(S(sph, R.cream, 0, .12, 1.08, .2, .26, .14)); // tail
  const neck = S(new THREE.CylinderGeometry(.26, .36, 1.0, 14), R.fur, 0, .62, -.92); neck.rotation.x = -.75; deer.add(neck);
  const head = new THREE.Group(); head.position.set(0, 1.08, -1.38); deer.add(head);
  head.add(S(sph, R.fur, 0, 0, 0, .36, .38, .44)); const snout = S(sph, R.furD, 0, -.12, -.4, .24, .22, .3); head.add(snout);
  const nose = S(new THREE.SphereGeometry(.12, 16, 12), R.nose, 0, -.08, -.68); head.add(nose);
  [-1, 1].forEach(s => { head.add(S(new THREE.SphereGeometry(.07, 10, 8), R.eye, s * .22, .1, -.28));
    const ear = S(sph, R.fur, s * .38, .2, .05, .08, .18, .06); ear.rotation.z = s * -1.0; head.add(ear);
    const an = new THREE.Group(); an.position.set(s * .16, .3, .05); an.rotation.z = s * -.45; head.add(an);
    const main = S(new THREE.CylinderGeometry(.04, .06, .9, 8), R.antler, 0, .42, 0); main.rotation.x = .25; an.add(main);
    [[.25, .5, -.6], [.5, .45, .7], [.72, .35, -.5]].forEach(([y, l, rz]) => { const t = S(new THREE.CylinderGeometry(.025, .04, l, 6), R.antler, s * l * .3, y + l * .35, -.05); t.rotation.z = s * rz; an.add(t); }); });
  const eyes = new THREE.Group();
  // harness and bells
  const band = S(new THREE.TorusGeometry(.6, .06, 8, 24), R.red, 0, .02, -.55); band.scale.set(1.02, .98, 1); deer.add(band);
  [-.45, 0, .45].forEach(x => deer.add(S(new THREE.SphereGeometry(.09, 10, 8), R.gold, x, -.3 + Math.abs(x) * .4, -.62)));
  // legs: front pair reach forward, back pair stretch back (flying gallop)
  function leg(x, z, front) { const g = new THREE.Group(); g.position.set(x, -.3, z); deer.add(g); const up = new THREE.Group(); g.add(up);
    up.add(S(new THREE.CylinderGeometry(.12, .09, .62, 10), R.fur, 0, -.3, 0)); const el = new THREE.Group(); el.position.set(0, -.6, 0); up.add(el);
    el.add(S(new THREE.CylinderGeometry(.08, .06, .55, 10), R.fur, 0, -.27, 0)); el.add(S(new THREE.CylinderGeometry(.08, .09, .12, 10), R.hoof, 0, -.58, 0));
    up.rotation.x = front ? 1.15 : -1.1; el.rotation.x = front ? -1.2 : .5; return { g, up, el }; }
  const aL = leg(-.32, -.65, true), aR = leg(.32, -.65, true), hL = leg(-.32, .7, false), hR = leg(.32, .7, false);
  // sleigh with Santa, behind the reindeer
  const sl = new THREE.Group(); sl.position.set(0, -.35, 1.9); bodyG.add(sl);
  sl.add(S(new THREE.BoxGeometry(1.7, .6, 1.8), R.red, 0, .1, 0)); sl.add(S(new THREE.BoxGeometry(1.7, 1.0, .22), R.red, 0, .55, .85));
  const curl = S(new THREE.TorusGeometry(.35, .14, 10, 18, Math.PI), R.red, 0, .45, -.9); curl.rotation.y = Math.PI / 2; curl.rotation.z = Math.PI / 2; sl.add(curl);
  sl.add(S(new THREE.BoxGeometry(1.76, .08, 1.86), R.gold, 0, .42, 0)); sl.add(S(new THREE.BoxGeometry(1.76, .08, .26), R.gold, 0, 1.06, .85));
  [-.72, .72].forEach(x => { sl.add(S(new THREE.BoxGeometry(.09, .09, 2.3), R.gold, x, -.45, -.15)); const c = S(new THREE.TorusGeometry(.26, .045, 8, 16, Math.PI), R.gold, x, -.2, -1.3); c.rotation.y = Math.PI / 2; c.rotation.z = Math.PI; sl.add(c);
    [.55, -.55].forEach(z => sl.add(S(new THREE.CylinderGeometry(.035, .035, .5, 6), R.gold, x, -.2, z))); });
  // Gold relief on the backboard, visible from the chase camera.
  const backTrim = new THREE.Mesh(new THREE.TorusGeometry(.24, .026, 8, 24), R.gold);
  backTrim.position.set(0, .58, .967);
  sl.add(backTrim);
  for (const angle of [0, Math.PI / 3, Math.PI * 2 / 3]) {
    const spoke = S(new THREE.BoxGeometry(.025, .40, .025), R.gold, 0, .58, .982);
    spoke.rotation.z = angle;
    sl.add(spoke);
  }
  for (const x of [-.68, .68]) {
    for (const y of [.32, .82]) sl.add(S(sph, R.gold, x, y, .971, .054, .054, .021));
  }
  // sack of presents behind Santa
  sl.add(S(sph, R.furD, 0, .75, .45, .55, .5, .4));
  [[-.4, .95, .35, 0xffd34d], [.35, 1.0, .4, 0x2a5bd7], [0, 1.22, .5, 0x1f7a3a], [.15, .9, .1, 0xb620c9]].forEach(([x, y, z, c]) => { const b = S(new THREE.BoxGeometry(.34, .32, .34), new THREE.MeshStandardMaterial({ color: c, roughness: .5 }), x, y, z); b.rotation.y = x * 2; sl.add(b); b.add(S(new THREE.BoxGeometry(.36, .34, .06), R.gold)); });
  // Santa
  const skin = new THREE.MeshStandardMaterial({ color: 0xf1c8a8, roughness: .8 }), fur = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 }), blk = new THREE.MeshStandardMaterial({ color: 0x151515, roughness: .5 });
  const santa = new THREE.Group(); santa.position.set(0, .4, -.15); sl.add(santa);
  santa.add(S(sph, R.red, 0, .45, 0, .52, .55, .45)); santa.add(S(new THREE.TorusGeometry(.48, .07, 8, 20), blk, 0, .38, 0)); santa.children[1].rotation.x = Math.PI / 2;
  santa.add(S(new THREE.BoxGeometry(.18, .14, .05), R.gold, 0, .38, -.47));
  santa.add(S(new THREE.CylinderGeometry(.06, .06, .9, 6), fur, 0, .5, -.42));
  const sh = new THREE.Group(); sh.position.set(0, 1.18, 0); santa.add(sh);
  sh.add(S(sph, skin, 0, 0, 0, .3, .3, .3)); sh.add(S(sph, fur, 0, -.18, -.12, .3, .32, .24)); sh.add(S(sph, fur, 0, -.04, -.27, .14, .06, .06));
  sh.add(S(new THREE.SphereGeometry(.05, 8, 6), skin, 0, .02, -.3)); [-1, 1].forEach(k => sh.add(S(new THREE.SphereGeometry(.035, 8, 6), blk, k * .1, .08, -.26)));
  sh.add(S(new THREE.TorusGeometry(.28, .07, 8, 20), fur, 0, .2, 0)); sh.children[sh.children.length - 1].rotation.x = Math.PI / 2;
  const hc = S(new THREE.ConeGeometry(.29, .6, 18), R.red, .06, .48, .08); hc.rotation.z = -.5; hc.rotation.x = .4; sh.add(hc); sh.add(S(new THREE.SphereGeometry(.09, 10, 8), fur, .26, .66, .26));
  [-1, 1].forEach(k => { const ar = S(new THREE.CylinderGeometry(.11, .1, .6, 10), R.red, k * .45, .62, -.25); ar.rotation.x = 1.1; ar.rotation.z = k * .25; santa.add(ar); santa.add(S(new THREE.SphereGeometry(.11, 10, 8), blk, k * .38, .5, -.52)); });
  const reins = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-.3, .55, 1.4), new THREE.Vector3(-.35, .2, -.6), new THREE.Vector3(-.2, .12, -2.4), new THREE.Vector3(.2, .12, -2.4), new THREE.Vector3(.35, .2, -.6), new THREE.Vector3(.3, .55, 1.4)]), new THREE.LineBasicMaterial({ color: 0xe8b830 })); bodyG.add(reins);
  // magic sparkle trail from the runners (kept as "flames" so the boost code still works)
  const flames = [], trail = new THREE.Group(); trail.position.set(0, -.45, 1.0); trail.visible = false; sl.add(trail);
  [-.62, .62].forEach(x => { const f = new THREE.Mesh(new THREE.ConeGeometry(.14, 1.6, 10), new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: .75 })); f.rotation.x = Math.PI / 2; f.position.set(x * 1.16, 0, .95); trail.add(f);
    const f2 = new THREE.Mesh(new THREE.ConeGeometry(.06, .9, 8), new THREE.MeshBasicMaterial({ color: 0xffffff })); f2.rotation.x = Math.PI / 2; f2.position.set(x * 1.16, 0, .55); trail.add(f2); flames.push(f, f2); });
  const DN = 320, dP = new Float32Array(DN * 3), dA = []; for (let i = 0; i < DN; i++) dA.push({ x: 0, y: 0, z: 99, vy: 0, vx: 0 });
  const dG = new THREE.BufferGeometry(); dG.setAttribute("position", new THREE.BufferAttribute(dP, 3));
  const dust = new THREE.Points(dG, new THREE.PointsMaterial({ color: 0xffc94a, size: .18, transparent: true, opacity: .95, depthWrite: false, blending: THREE.AdditiveBlending, map: (() => { const c = document.createElement("canvas"); c.width = c.height = 32; const x = c.getContext("2d"); const g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(.25, "rgba(255,215,110,.95)"); g.addColorStop(1, "rgba(255,170,40,0)"); x.fillStyle = g; x.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); })() }));
  dust.frustumCulled = false; scene.add(dust); let dI = 0;
  const jetL = new THREE.PointLight(0xff3020, 1.4, 10); jetL.position.set(0, 1.1, -2.1); bodyG.add(jetL);
  bodyG.rotation.x = -.04; robot.rotation.y = 0;   // straight on: nose of the team points along the flight path
  { const sc = new THREE.Group(); sc.position.set(0, .7, -.85); deer.add(sc); sc.add(S(new THREE.TorusGeometry(.33, .1, 8, 20), R.green, 0, 0, 0)); sc.children[0].rotation.x = Math.PI / 2 - .7; const tl = S(new THREE.BoxGeometry(.18, .55, .06), R.green, .28, -.3, .1); tl.rotation.z = .3; sc.add(tl); }
  const player = new THREE.Group(), trickG = new THREE.Group(); trickG.add(robot); player.add(trickG); scene.add(player);
  // Put the roll axis through the middle of the team and sleigh (nose to tail), so the golden-wreath trick is a true aileron roll.
  { robot.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(robot), c = bb.getCenter(new THREE.Vector3()); robot.position.x -= c.x; robot.position.y -= c.y; trickG.position.set(c.x, c.y, 0); }
  const flameMats = flames.map(f => f.material);
  const shield = new THREE.Mesh(new THREE.SphereGeometry(1.6, 20, 14), new THREE.MeshBasicMaterial({ color: 0xff5a5a, transparent: true, opacity: 0, depthWrite: false })); player.add(shield);
  // ---------- Supersonic vapour (boosting with Space) ----------
  // A condensation "shock collar" like a jet's going through the sound barrier: a bell of white vapour that starts at a
  // crisp front round the middle of the team and streams back past the sleigh, rippling and flickering; two shells
  // for depth. Breaking through sets off a shock ring and a sonic boom.
  const vapour = (() => {
    const vb = new THREE.Box3().setFromObject(player), zF = vb.min.z, zB = vb.max.z, yC = (vb.min.y + vb.max.y) / 2, len = zB - zF;
    const c = document.createElement("canvas"); c.width = 256; c.height = 256; const x = c.getContext("2d"), im = x.createImageData(256, 256);
    const col = []; for (let u = 0; u < 256; u++) col.push(.55 + .45 * Math.pow(Math.abs(Math.sin(u * .37) * Math.sin(u * .113 + 1.3) + Math.sin(u * .05) * .4), .6) * (.7 + Math.random() * .3));
    for (let v = 0; v < 256; v++) { const s = v / 255;   // canvas top = the front of the cone
      const a = s < .06 ? 0 : s < .12 ? (s - .06) / .06 : Math.pow(1 - (s - .12) / .88, 1.1);   // crisp shock front, then thinning out behind
      for (let u = 0; u < 256; u++) { const i = (v * 256 + u) * 4, n = col[u] * (.85 + .15 * Math.sin(v * .21 + u * .05)); im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = Math.max(0, Math.min(255, a * n * 255)); } }
    x.putImageData(im, 0, 0);
    const tex = new THREE.CanvasTexture(c); tex.wrapS = THREE.RepeatWrapping; tex.flipY = false;
    const g = new THREE.Group(); g.position.set(0, yC, 0); player.add(g);
    const shells = [[1, 1, 0], [1.18, .86, .5]].map(([rk, lk, off]) => {
      const pts = [], N = 24, L = len * 1.05 * lk, R = 2.3 * rk;
      for (let i = 0; i <= N; i++) { const s = i / N; pts.push(new THREE.Vector2(.18 + (R - .18) * Math.pow(s, .5), L * s)); }   // i = 0 is the front (narrow), widening backwards
      const geo = new THREE.LatheGeometry(pts, 40); geo.rotateX(Math.PI / 2);   // the bell's axis along the flight path: front at z = 0, flaring back towards +z
      const t2 = tex.clone(); t2.needsUpdate = true; t2.offset.x = off;
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: t2, color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, fog: false }));
      m.position.z = zF + len * (.28 + (1 - lk) * .3); m.renderOrder = 5; m.frustumCulled = false; g.add(m); return m; });
    const ring = new THREE.Mesh(new THREE.RingGeometry(1, 1.35, 48), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
    ring.position.z = zF + len * .28; g.add(ring);
    let k = 0, ringT = 9, was = false;
    return { update(dt, on, tt) {
      if (on && !was) { ringT = 0; try { AU.boom(); } catch (e) {} shake = Math.max(shake, .25); }   // breaking the sound barrier
      was = on; k += ((on ? 1 : 0) - k) * Math.min(1, dt * (on ? 5 : 2.5));
      shells.forEach((m, i) => { const fl = .78 + .22 * Math.sin(tt * (31 + i * 17)) * Math.sin(tt * (7 + i * 5)) + Math.random() * .08;
        m.material.opacity = Math.min(1, k * (i ? .55 : .85) * fl); m.visible = k > .01;
        m.material.map.offset.x += dt * (i ? -.35 : .25); m.material.map.offset.y = Math.sin(tt * 9 + i) * .02;
        const sc = .65 + .35 * k; m.scale.set(sc * (1 + Math.sin(tt * 23 + i) * .03), sc * (1 + Math.cos(tt * 19 + i) * .03), .8 + .2 * k); });
      ringT += dt; const rk = Math.min(1, ringT / .55); ring.visible = rk < 1; if (ring.visible) { ring.scale.setScalar(1 + rk * 7); ring.material.opacity = .85 * (1 - rk) * (1 - rk); }
    } };
  })();

  // ---------- Helpers ----------
  const rnd = (a, b) => a + Math.random() * (b - a);
  const col = (c, r = .9, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
  const B = (w, h, d, mat, x = 0, y = 0, z = 0, cast = false) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = cast; return m; };
  const CY = (r0, r1, h, mat, x = 0, y = 0, z = 0, seg = 12) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), mat); m.position.set(x, y, z); return m; };
  const mSand = col(0xd9dde6, 1), mWet = col(0xbda57a, 1), mProm = col(0xcfc9bf), mRoad = col(0x464952, .95), mLand = col(0xe8eef6, 1), mHill = col(0xdde6f2, 1), mSlate = col(0x4a4f5a, .8);
  const mWood = col(0x8a6a4a), mIron = col(0x2e3440, .6, .4), mWhite = col(0xf4f1ea, .6), mCream = col(0xf1e2c4, .7), mTeal = col(0x2aa6a0, .5), mRust = col(0x5b3a2a, .9, .3), mGoldM = col(0xd8a52a, .4, .7);
  const mBulb = new THREE.MeshBasicMaterial({ color: 0xfff0b0 }), mCyanB = new THREE.MeshBasicMaterial({ color: 0x00cfff });
  const bulbG = new THREE.SphereGeometry(.16, 8, 6);
  // shared pieces for the inland scenery and new landmarks
  const gBox = new THREE.BoxGeometry(1, 1, 1), gCone = new THREE.ConeGeometry(1, 1, 7), gRoof = new THREE.ConeGeometry(.75, 1, 4), hillG = new THREE.SphereGeometry(1, 18, 10), prismG = new THREE.CylinderGeometry(1, 1, 1, 3); gRoof.rotateY(Math.PI / 4);
  const mHouseV = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85 });
  const HOUSES = (() => {
    const walls = [0xe8dcc4, 0xf3efe6, 0xa8614a, 0xd9c29c, 0xc9b8a6, 0xb8735a], roofs = [0xb3372a, 0xa33a28, 0xc44b33], out = [];
    const part = (geo, c, sx, sy, sz, x, y, z) => { const g = geo.clone().toNonIndexed(); g.scale(sx, sy, sz); g.translate(x, y, z); const n = g.attributes.position.count, cl = new THREE.Color(c), a = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { a[i * 3] = cl.r; a[i * 3 + 1] = cl.g; a[i * 3 + 2] = cl.b; } g.setAttribute("color", new THREE.BufferAttribute(a, 3)); g.deleteAttribute("uv"); g.deleteAttribute("normal"); return g; };
    const box = new THREE.BoxGeometry(1, 1, 1), roof = new THREE.ConeGeometry(.75, 1, 4); roof.rotateY(Math.PI / 4);
    for (let v = 0; v < 6; v++) {
      const ps = [part(box, walls[v], 1, 1, 1, 0, .5, 0), part(roof, roofs[v % 3], 1.02, .62, 1.02, 0, 1.31, 0), part(roof, 0xe2efff, .86, .55, .86, 0, 1.40, 0), part(box, 0x6b3a2c, .12, .34, .12, .24, 1.42, .14),
        part(box, 0x5a3a28, .16, .42, .03, 0, .21, .505), part(box, 0xffd98a, .16, .16, .03, -.28, .58, .505), part(box, 0xffd98a, .16, .16, .03, .28, .58, .505), part(box, 0xffd98a, .03, .16, .16, .505, .58, 0)];
      const len = ps.reduce((a, g) => a + g.attributes.position.count, 0), P = new Float32Array(len * 3), C = new Float32Array(len * 3); let o = 0;
      ps.forEach(g => { P.set(g.attributes.position.array, o * 3); C.set(g.attributes.color.array, o * 3); o += g.attributes.position.count; });
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("color", new THREE.BufferAttribute(C, 3)); g.computeVertexNormals(); out.push(g); }
    return out; })();
  const redHouse = (x, z, k = 1) => { const m = new THREE.Mesh(HOUSES[Math.floor(Math.random() * HOUSES.length)], mHouseV), w = rnd(5, 8) * k;
    m.scale.set(w, rnd(3.6, 5.4) * k, w * rnd(.8, 1.15)); m.position.set(x, .4, z); m.rotation.y = [0, Math.PI / 2, Math.PI, -Math.PI / 2][Math.floor(Math.random() * 4)] + rnd(-.15, .15); m.castShadow = true; return m; };
  // a small village: a handful of red-roofed houses round a centre point
  const village = (g, cx, cz, n, list) => { for (let i = 0; i < n; i++) { const h = redHouse(cx + rnd(-16, 16), Math.max(-SEG / 2 + 4, Math.min(SEG / 2 - 4, cz + rnd(-14, 14)))); g.add(h); if (list) list.push(h); } };
  const SM = (geo, mat, x, y, z, sx, sy, sz) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); return m; };
  const prism = (len, w, h, mat, x, yb, z) => { const m = new THREE.Mesh(prismG, mat); m.rotation.x = -Math.PI / 2; const sz = h / 1.5; m.scale.set(w / 1.732, len, sz); m.position.set(x, yb + .5 * sz, z); return m; };
  const sideX = (a, b) => (Math.random() < .5 ? -1 : 1) * rnd(a, b);
  const mHedge = col(0x2f4a35, .9), mTrunk = col(0x4a3426, .9), mPine = col(0x1f4a33, .9), mSnowC = col(0xffffff, .8), mRoofS = col(0xe6ecf5, .9), mLead = col(0x5d6670, .7, .2);
  const mHouse = [0xb9876a, 0xd8cdb8, 0x9a5a44, 0xe4ddd0, 0x8c7a6b].map(c => col(c, .85)), mWinL = new THREE.MeshBasicMaterial({ color: 0xffd98a }), mWinG = new THREE.MeshBasicMaterial({ color: 0xffc266 });
  const mStone = col(0xcfc8b8, .85), mStoneD = col(0x9a948a, .9), mBrick = col(0x9a5a44, .85), mHosp = col(0xe9edf2, .7), mPad = col(0x2b2f36, .9), mPyl = col(0x9aa3ad, .6, .5);
  const mYel = new THREE.MeshBasicMaterial({ color: 0xf2c14e }), mWhiteB = new THREE.MeshBasicMaterial({ color: 0xffffff }), mGreenL = new THREE.MeshBasicMaterial({ color: 0x7dff8a }), mRedL = new THREE.MeshBasicMaterial({ color: 0xff3030 }), mNhs = new THREE.MeshBasicMaterial({ color: 0x005eb8 });

  // ---------- Sea ----------
  function seaTex() { const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d"); x.fillStyle = "#2c4466"; x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 320; i++) { const px = Math.random() * 230, py = Math.random() * 256, l = 8 + Math.random() * 24; x.strokeStyle = Math.random() < .5 ? "rgba(200,215,255,.28)" : "rgba(10,20,45,.45)"; x.lineWidth = 1 + Math.random() * 1.6; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + l / 2, py - 3, px + l, py); x.stroke(); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(36, 64); t.anisotropy = 4; t.encoding = THREE.sRGBEncoding; return t; }
  const seaT = seaTex();
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(520, 720), new THREE.MeshPhongMaterial({ color: 0x5577a0, map: seaT, specular: 0x3a596b, shininess: 16 }));
  sea.rotation.x = -Math.PI / 2; sea.position.set(60, 0, -210); sea.receiveShadow = true;
  const base = SM(gBox, mLand, 0, -.5, -100, 3000, .2, 3000); scene.add(base);   // snow under everything, so a bend never shows a gap
  // ---------- Shore ----------
  function facade(base, floors) { const c = document.createElement("canvas"); c.width = 128; c.height = floors * 42; const x = c.getContext("2d"); x.fillStyle = base; x.fillRect(0, 0, 128, c.height);
    for (let f = 0; f < floors; f++) { x.fillStyle = "rgba(255,255,255,.6)"; x.fillRect(0, f * 42, 128, 3);
      for (let q = 0; q < 3; q++) { const wx = 12 + q * 38, wy = f * 42 + 9; x.fillStyle = "#ffffff"; x.fillRect(wx - 3, wy - 3, 28, 34); x.fillStyle = Math.random() < .6 ? (Math.random() < .5 ? "#ffd98a" : "#ffc266") : "#1c2440"; x.fillRect(wx, wy, 22, 28); x.fillStyle = "rgba(255,255,255,.35)"; x.fillRect(wx + 10, wy, 2, 28); } }
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; t.encoding = THREE.sRGBEncoding; return t; }
  const pastel = ["#8f8aa0", "#9a8794", "#7f8ea6", "#a3a0a6", "#9c9478", "#83988a"];
  const terr = pastel.map(c => [3, 4, 5, 7].map(f => { const t = facade(c, f); return new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0x806040, emissiveIntensity: .55, roughness: .85 }); }));
  const hutCols = [0xe8575a, 0x3aa6b9, 0xf2c14e, 0x7bc47f, 0xf28ab2, 0xffffff, 0x6a7fd6].map(c => col(c, .7));
  const mLamp = col(0x2a2f3a, .6, .5), mSail = col(0xffffff, .7), mHull = [col(0xd6483a), col(0x2d4f9e), col(0x222831), col(0xf2c14e)];
  const SEG = 90, NSEG = 6, DET_NEAR = 200, segs = [], LANE_E = -51.6, LANE_W = -47.4;   // the seafront road and the country road share one line, so traffic flows between them
  function farTurbine(x, z) { const g = new THREE.Group(); g.add(CY(.5, .8, 34, mWhite, 0, 17, 0, 8)); for (let k = 0; k < 3; k++) { const b = B(.5, 15, .2, mWhite, 0, 7.5, 0); const h = new THREE.Group(); h.add(b); h.rotation.z = k * 2.094 + Math.random(); h.position.set(0, 34, 1); g.add(h); } g.position.set(x, 0, z); return g; }
  // ---------- Traffic ----------
  const mTyre = col(0x15171c, .9), mGlass = col(0x25303f, .3, .4), mTail = new THREE.MeshBasicMaterial({ color: 0xff2a2a }), mHead = new THREE.MeshBasicMaterial({ color: 0xfff6c8 });
  const carCols = [0xc0392b, 0x2d4f9e, 0xf2f2f2, 0x222831, 0x8d99a6, 0xf2c14e, 0x3a8f5a, 0xd9d9d9, 0x7a3b8f].map(c => col(c, .35, .3));
  const busCols = [0x1d4fa0, 0x2e8b57, 0xf2f2f2].map(c => col(c, .5, .2)), mBusStripe = col(0xff7a1a, .5, .2);
  const wheelG = new THREE.CylinderGeometry(.36, .36, .28, 12);
  function car(kind) {
    const g = new THREE.Group();
    if (kind === "bus") {
      const m = busCols[Math.floor(Math.random() * busCols.length)]; g.add(B(2.5, 4.6, 10.5, m, 0, 2.7, 0)); g.add(B(2.54, .32, 10.54, mBusStripe, 0, 1.45, 0)); g.add(B(2.52, .9, 10.4, mGlass, 0, 2.2, 0)); g.add(B(2.52, .9, 10.4, mGlass, 0, 4.1, 0));
      [[-1.1, -5.3], [1.1, -5.3]].forEach(([x, z]) => g.add(B(.4, .25, .05, mHead, x, 1.1, z))); [-1.1, 1.1].forEach(x => g.add(B(.4, .25, .05, mTail, x, 1.1, 5.3)));
      [[-1.25, -3.3], [1.25, -3.3], [-1.25, 3.2], [1.25, 3.2]].forEach(([x, z]) => { const w = new THREE.Mesh(wheelG, mTyre); w.rotation.z = Math.PI / 2; w.position.set(x, .5, z); w.scale.set(1.4, 1, 1.4); g.add(w); });
    } else {
      const m = carCols[Math.floor(Math.random() * carCols.length)], van = kind === "van";
      g.add(B(1.9, .75, 4.3, m, 0, .65, 0)); g.add(B(1.65, van ? 1.2 : .7, van ? 2.8 : 2.2, van ? m : mGlass, 0, van ? 1.5 : 1.3, van ? .7 : .2));
      if (!van) g.add(B(1.7, .08, 2.0, m, 0, 1.68, .2));
      [-.7, .7].forEach(x => { g.add(B(.4, .2, .05, mHead, x, .75, -2.16)); g.add(B(.4, .2, .05, mTail, x, .75, 2.16)); });
      [[-.95, -1.4], [.95, -1.4], [-.95, 1.4], [.95, 1.4]].forEach(([x, z]) => { const w = new THREE.Mesh(wheelG, mTyre); w.rotation.z = Math.PI / 2; w.position.set(x, .36, z); g.add(w); });
    }
    return g;
  }
  function makeSeg() {
    const g = new THREE.Group(), land = new THREE.Group(), tl = []; land.position.x = -16; g.add(land); g.userData.terr = tl;
    land.add(B(8, .41, SEG, mSand, -18, 0, 0)); land.add(B(2.6, .42, SEG, mWet, -15.3, 0, 0));
    const foam = new THREE.Mesh(new THREE.BoxGeometry(1.8, .04, SEG), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .5 })); foam.position.set(-14.4, .06, 0); land.add(foam);
    land.add(B(7, .9, SEG, mProm, -25.5, .25, 0)); land.add(B(8, .5, SEG, mRoad, -33.5, 0, 0)); land.add(B(1.6, .55, SEG, mProm, -38.3, .05, 0)); land.add(B(160, .8, SEG, mLand, -132, 0, 0));
    for (let z = -SEG / 2 + 3; z < SEG / 2; z += 7) land.add(B(.18, .02, 3, mWhite, -33.5, .27, z));
    for (let z = -SEG / 2 + 5; z < SEG / 2; z += 15) { land.add(CY(.08, .11, 3.4, mLamp, -22.3, 2.4, z, 6)); const b = new THREE.Mesh(bulbG, mBulb); b.position.set(-22.3, 4.2, z); land.add(b); }
    for (let i = 0; i < 3; i++) land.add(B(7, .5, .5, mWood, -17.5, .45, rnd(-SEG / 2 + 4, SEG / 2 - 4)));
    for (let i = 0; i < 6; i++) { const z = rnd(-SEG / 2 + 3, SEG / 2 - 3), x = rnd(-21, -16.5); land.add(B(1.9, 2.2, 2.3, hutCols[Math.floor(Math.random() * hutCols.length)], x, 1.3, z)); land.add(B(2.2, .22, 2.6, mSlate, x, 2.5, z)); }
    for (let z = -SEG / 2 + 6; z < SEG / 2 - 2; z += 10.5) {
      if (Math.random() < .12) continue;
      const fl = Math.random() < .12 ? 3 : Math.floor(Math.random() * 3), floors = [3, 4, 5, 7][fl], h = floors * 4.2, ci = Math.floor(Math.random() * 6), bw = 9.6, zz = z + rnd(-.4, .4);
      const t1 = B(10, h, bw, terr[ci][fl], -44, h / 2 + .3, zz), t2 = B(10.4, .5, bw + .1, mSlate, -44, h + .55, zz); land.add(t1, t2); tl.push(t1, t2);
    }
    const k0 = land.children.length;
    village(land, rnd(-80, -130), rnd(-SEG / 2 + 18, SEG / 2 - 18), 6, tl); for (let i = 0; i < 3; i++) { const h = redHouse(rnd(-62, -150), rnd(-SEG / 2 + 5, SEG / 2 - 5)); land.add(h); tl.push(h); }
    for (let i = 0; i < 3; i++) { const r = rnd(30, 48), top = rnd(16, 28), sy = .55, h = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 10), mHill); h.scale.set(1.4, sy, 1.1); h.position.set(rnd(-170, -118), top - r * sy, rnd(-SEG / 2, SEG / 2)); land.add(h); }
    land.children.slice(k0).forEach(c => { c.userData.clut = true; });
    // traffic: eastbound (same way as GRAEMe) on the left lane, westbound on the right
    g.userData.cars = [];
    for (const east of [true, false]) { const sp = east ? -12 : 15; for (let k = 0; k < 4; k++) {
      const kind = k === 2 ? "bus" : k === 1 ? "van" : "car", c = car(kind);
      c.position.set(east ? LANE_E : LANE_W, .25, -SEG / 2 + (k + .5) * SEG / 4 + rnd(-3, 3)); if (!east) c.rotation.y = Math.PI;
      c.userData = { v: sp }; g.add(c); g.userData.cars.push(c); } }
    for (let i = 0; i < 2; i++) { const bt = new THREE.Group(); bt.add(B(1.4, .6, 4, mHull[Math.floor(Math.random() * 4)], 0, .3, 0)); bt.add(CY(.05, .05, 5, mSail, 0, 3, -.2, 6)); const sl = B(.06, 4.2, 2.4, mSail, 0, 3, .9); bt.add(sl); bt.position.set(rnd(-14, 70), 0, rnd(-SEG / 2, SEG / 2)); bt.rotation.y = rnd(-.4, .4); g.add(bt); }
    for (let i = 0; i < 3; i++) g.add(farTurbine(rnd(85, 160), rnd(-SEG / 2, SEG / 2)));
    return g;
  }
  // Inland strip: snowy fields, hedges, villages and the Downs (Chichester at the start, Kemp Town to Haywards Heath at the end)
  // Open sea (between Christmas Village and the Sussex coast): water to every horizon, white caps, a few boats and buoys.
  const mBuoy = col(0xd8262f, .6);
  function makeOpenSea() {
    const g = new THREE.Group();
    g.add(B(900, .1, SEG, sea.material, 0, 0, 0));
    for (let i = 0; i < 26; i++) g.add(B(rnd(2, 5), .12, .35, mWhite, rnd(-200, 200), .08, rnd(-SEG / 2, SEG / 2)));   // white caps
    for (let i = 0; i < 2; i++) { const bt = new THREE.Group(); bt.add(B(1.4, .6, 4, mHull[Math.floor(Math.random() * 4)], 0, .3, 0)); bt.add(CY(.05, .05, 5, mSail, 0, 3, -.2, 6)); bt.add(B(.06, 4.2, 2.4, mSail, 0, 3, .9));
      bt.position.set((Math.random() < .5 ? -1 : 1) * rnd(24, 120), 0, rnd(-SEG / 2, SEG / 2)); bt.rotation.y = rnd(-.6, .6); g.add(bt); }
    if (Math.random() < .5) { const by = new THREE.Group(); by.add(CY(.5, .7, 1.2, mBuoy, 0, .5, 0, 10)); by.add(CY(.08, .08, 1.4, mIron, 0, 1.8, 0, 6)); by.position.set(rnd(-60, 60), 0, rnd(-SEG / 2, SEG / 2)); g.add(by); }
    return g;
  }
  // Inland Sussex laid out like real countryside: the country road with its lamps and roadside cottages; fields bounded by
  // hedgerows that run on from one stretch to the next (on fixed lines, with gateways, broken where the cross road goes
  // through); trees along the hedgerows; a farm, a hamlet or a copse in some fields; hills well out to the sides.
  // Nothing is placed on a road or across a hedge. Small details (trunks, snow caps, lamps, lit windows) are marked "det":
  // they are only shown on the nearer stretches, so the far distance is drawn in simple shapes behind the fog.
  const HEDGE_X = [-124, -88, -16, 18, 52, 88, 124], CELLS = [[-106, 16], [35, 15], [70, 16], [106, 16]];
  function makeInland() {
    const g = new THREE.Group(), det = o => { o.userData.det = true; return o; };
    g.add(SM(gBox, mLand, 0, 0, 0, 560, .8, SEG));
    g.add(SM(gBox, mRoad, -49.5, .42, 0, 6, .06, SEG));
    g.userData.cars = [];
    const xrz = rnd(-SEG / 2 + 14, SEG / 2 - 14);
    const xr = SM(gBox, mRoad, 0, .42, xrz, 560, .06, 5); xr.userData.clear = true; g.add(xr);   // cross road (kept off the runway)
    for (let z = -SEG / 2 + 8; z < SEG / 2; z += 22) { g.add(det(SM(gBox, mLamp, -54, 2, z, .15, 3.6, .15))); const bl = new THREE.Mesh(bulbG, mBulb); bl.position.set(-54, 3.9, z); g.add(det(bl)); }
    const k0 = g.children.length;
    const hedge = (x0, x1, z0, z1) => { const w = x1 - x0, d = z1 - z0; if (w < 2.5 && d < 2.5) return; const h = SM(gBox, mHedge, (x0 + x1) / 2, .55, (z0 + z1) / 2, Math.max(w, 1.1), .75, Math.max(d, 1.1)); h.userData.clear = true; g.add(h); };
    const tree = (x, z, k) => { g.add(det(SM(gBox, mTrunk, x, 1, z, .5, 1.2, .5))); g.add(SM(gCone, mPine, x, 1.5 + k, z, k * .55, k * 2, k * .55)); g.add(det(SM(gCone, mSnowC, x, 1.5 + k * 1.75, z, k * .3, k * .7, k * .3))); };
    const cottage = (x, z, i) => { const w = rnd(5, 7), d = rnd(6, 8), h = rnd(3.5, 5);
      g.add(SM(gBox, mHouse[i % mHouse.length], x, h / 2 + .4, z, w, h, d)); g.add(SM(gRoof, mRoofS, x, h + 1.9, z, w * .95, 3, d * .95)); g.add(det(SM(gBox, Math.random() < .7 ? mWinL : mSlate, x + (x < -49.5 ? w / 2 + .02 : -w / 2 - .02), h * .55 + .4, z, .05, .9, d * .5))); };
    // hedgerows along the fixed lines, broken for the cross road; cross hedges at the end of the stretch, with a gateway
    for (const x of HEDGE_X) { hedge(x - .55, x + .55, -SEG / 2, xrz - 4); hedge(x - .55, x + .55, xrz + 4, SEG / 2); }
    for (let i = 0; i < HEDGE_X.length - 1; i++) { const a = HEDGE_X[i], b = HEDGE_X[i + 1]; if (a < -49.5 && b > -49.5) continue;   // the road strip has no cross hedges
      if (Math.random() < .65) { const gate = rnd(a + 4, b - 9), z = -SEG / 2 + .6; hedge(a, gate, z - .55, z + .55); hedge(gate + 5, b, z - .55, z + .55); } }
    // trees along the hedgerows
    for (const x of HEDGE_X) for (let z = -SEG / 2 + 5; z < SEG / 2; z += 10) if (Math.random() < .3 && Math.abs(z - xrz) > 7) tree(x + rnd(-.4, .4), z, rnd(2.2, 3.8));
    // cottages along both sides of the country road, facing it, clear of the cross road
    let ci = 0; for (let z = -SEG / 2 + 7; z < SEG / 2 - 4; z += 13) { if (Math.abs(z - xrz) < 9) continue; if (Math.random() < .55) cottage(-63 - rnd(0, 3), z, ci++); if (Math.random() < .3) cottage(-37 + rnd(0, 3), z, ci++); }
    // in each field: a farm, a hamlet, a copse, or open snowy field
    for (const [cx, hw] of CELLS) { const r = Math.random(), zc = rnd(-SEG / 2 + 16, SEG / 2 - 16), zok = z => Math.abs(z - xrz) > 7;
      if (r < .22) { for (let i = 0; i < 5; i++) { const z = Math.max(-SEG / 2 + 5, Math.min(SEG / 2 - 5, zc + rnd(-14, 14))); if (zok(z)) g.add(redHouse(cx + rnd(-hw + 6, hw - 6), z)); } }
      else if (r < .5) { if (zok(zc)) { g.add(redHouse(cx - 3, zc)); g.add(SM(gBox, mBrick, cx + 6, 2.4, zc + 6, 6, 4, 9)); g.add(SM(gRoof, mRoofS, cx + 6, 5.8, zc + 6, 6.2, 2.6, 9.2)); } }
      else if (r < .72) { for (let i = 0; i < 7; i++) { const z = zc + rnd(-10, 10); if (zok(z)) tree(cx + rnd(-hw + 4, hw - 4), z, rnd(2.4, 4.2)); } } }
    for (let i = 0; i < 3; i++) { const r = rnd(30, 48), top = rnd(14, 26); g.add(SM(hillG, mHill, sideX(150, 200), top - r * .55, rnd(-SEG / 2, SEG / 2), r * 1.4, r * .55, r * 1.1)); }
    g.children.slice(k0).forEach(c => { if (!c.userData.clear && Math.abs(c.position.x + 49.5) > 5) c.userData.clut = true; });   // houses, trees and hills (not the road)
    return g;
  }
  // Long strips (roads, beach, fields) are cut into 15 m pieces so they can follow a bend.
  const containers = new Set();
  function splitLong(g) { for (const m of g.children.slice()) { if (!m.isMesh || !m.geometry.parameters) continue; const L = (m.geometry.parameters.depth || 0) * m.scale.z, W = (m.geometry.parameters.width || 0) * m.scale.x; if (L < 30 || m.rotation.y) continue;
      const n = Math.ceil(L / (W <= 20 ? 6 : 15)), w = W > 60 ? Math.ceil(W / 56) : 1;   // narrow strips (roads, kerbs, prom) in 6 m pieces   // wide fields are also cut across, so the outside of a bend stays covered
      for (let k = 0; k < n; k++) for (let q = 0; q < w; q++) { const c = m.clone(); c.scale.z = m.scale.z / n; c.scale.x = m.scale.x / w; c.position.z = m.position.z - L / 2 + L / n * (k + .5); c.position.x = m.position.x - W / 2 + W / w * (q + .5); c.userData.strip = true; g.add(c); }
      g.remove(m); } }
  // Each stretch of coast carries its own sea, so the sea follows the bends too.
  for (let i = 0; i < NSEG; i++) { const s = new THREE.Group(), c = makeSeg(), n = makeInland(), o = makeOpenSea(); o.visible = false; s.add(c, n, o); containers.add(s).add(c).add(n).add(o).add(c.children[0]); c.add(B(420, .1, SEG, sea.material, 180, 0, 0)); [c, n, o, c.children[0]].forEach(splitLong); n.children.forEach(m => { if ((m.material === mRoad && Math.abs(m.position.x + 49.5) < 1) || Math.abs(m.position.x + 54) < .2) m.userData.rd = true; }); c.children[0].children.forEach(m => { if (m.material === mRoad && Math.abs(m.position.x + 33.5) < 1) m.userData.rd = true; }); s.userData = { coast: c, inland: n, open: o, cars: c.userData.cars.slice(), terr: c.userData.terr, carsOn: true }; s.position.z = 40 - i * SEG; world.add(s); segs.push(s); }
  // drifting clouds
  const clouds = [], mCloud = new THREE.MeshBasicMaterial({ color: 0x4a557f, transparent: true, opacity: .7, fog: true });
  for (let i = 0; i < 18; i++) { const c = new THREE.Group(); for (let k = 0; k < 5; k++) { const s = new THREE.Mesh(new THREE.SphereGeometry(3 + Math.random() * 3, 10, 8), mCloud); s.position.set(k * 3.2 - 6, Math.random() * 1.2, Math.random() * 2); s.scale.y = .5; c.add(s); } c.position.set((Math.random() - .5) * 220, 30 + Math.random() * 18, -Math.random() * 300 + 20); world.add(c); clouds.push(c); }
  // speed streaks
  const NS = 100, stP = new Float32Array(NS * 6), stG = new THREE.BufferGeometry(); stG.setAttribute("position", new THREE.BufferAttribute(stP, 3));
  const streaks = new THREE.LineSegments(stG, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .4 }));
  const SN = 900, snP = new Float32Array(SN * 3), snG = new THREE.BufferGeometry(); for (let i = 0; i < SN; i++) { snP[i * 3] = (Math.random() - .5) * 90; snP[i * 3 + 1] = Math.random() * 30; snP[i * 3 + 2] = -Math.random() * 110 + 10; } snG.setAttribute("position", new THREE.BufferAttribute(snP, 3));
  const snow = new THREE.Points(snG, new THREE.PointsMaterial({ color: 0xffffff, size: .3, transparent: true, opacity: .95, depthWrite: false, alphaTest: .05, map: (() => { const c = document.createElement("canvas"); c.width = c.height = 32; const x = c.getContext("2d"); const g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(.5, "rgba(255,255,255,.8)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); })() })); snow.frustumCulled = false; scene.add(snow); streaks.frustumCulled = false; scene.add(streaks);
  const stI = []; for (let i = 0; i < NS; i++) stI.push({ x: (Math.random() - .5) * 70, y: Math.random() * 18, z: -Math.random() * 80 });

  // ---------- Pick-ups and hazards ----------
  const things = [];
  const mRing = new THREE.MeshStandardMaterial({ color: 0x00cfff, emissive: 0x00a6d6, emissiveIntensity: 1.3, roughness: .3 });
  const mWreath = new THREE.MeshStandardMaterial({ color: 0x1f7a3a, emissive: 0x0d4a20, emissiveIntensity: .6, roughness: .8 }), mBerry = new THREE.MeshStandardMaterial({ color: 0xff2030, emissive: 0xc00018, emissiveIntensity: 1.2 }), mBulbW = [0xffd34d, 0xff4d6d, 0x5ad1ff, 0x7dff8a].map(c => new THREE.MeshBasicMaterial({ color: c }));
  function ring() { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.TorusGeometry(2.1, .42, 10, 36), mWreath));
    for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2, b = new THREE.Mesh(new THREE.SphereGeometry(k % 2 ? .13 : .1, 8, 6), k % 2 ? mBerry : mBulbW[(k >> 1) % 4]); b.position.set(Math.cos(a) * 2.1, Math.sin(a) * 2.1, .4); g.add(b); }
    const bow = new THREE.Group(); bow.position.set(0, -2.25, .45); [-1, 1].forEach(s => { const l = new THREE.Mesh(new THREE.ConeGeometry(.35, .8, 4), mBerry); l.rotation.z = s * Math.PI / 2; l.position.x = s * .38; bow.add(l); }); g.add(bow);
    g.userData = { kind: "ring" }; return g; }
  const mGold = new THREE.MeshStandardMaterial({ color: 0xe8a200, emissive: 0xff9500, emissiveIntensity: 1.4, roughness: .3, metalness: .6, fog: false });
  function goldRing() { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.TorusGeometry(3.1, .38, 14, 44), mGold)); const i2 = new THREE.Mesh(new THREE.TorusGeometry(2.5, .08, 8, 44), new THREE.MeshBasicMaterial({ color: 0xfff1a6, transparent: true, opacity: .8 })); g.add(i2);
    const gl = new THREE.Mesh(new THREE.CircleGeometry(3, 32), new THREE.MeshBasicMaterial({ color: 0xffd34d, transparent: true, opacity: .13, side: THREE.DoubleSide, depthWrite: false })); g.add(gl); g.userData = { kind: "gold" }; return g; }
  const presCols = [0xd4162c, 0x1f7a3a, 0x2a5bd7, 0xb620c9];
  function capsule() { const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: presCols[Math.floor(Math.random() * 4)], emissive: 0x220000, emissiveIntensity: .4, roughness: .5 }), rib = new THREE.MeshStandardMaterial({ color: 0xffd34d, emissive: 0xb88a00, emissiveIntensity: .8, metalness: .4 });
    g.add(new THREE.Mesh(new THREE.BoxGeometry(.9, .8, .9), m), new THREE.Mesh(new THREE.BoxGeometry(.94, .82, .16), rib), new THREE.Mesh(new THREE.BoxGeometry(.16, .82, .94), rib));
    [-1, 1].forEach(s => { const l = new THREE.Mesh(new THREE.TorusGeometry(.18, .06, 6, 12), rib); l.position.set(s * .17, .5, 0); l.rotation.y = Math.PI / 2; g.add(l); }); g.userData = { kind: "cap" }; g.traverse(c => c.layers.enable(1)); return g; }   // layer 1: white hot in the FLIR view
  function capsuleOld() { const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: 0x4caf50, emissive: 0x2fb35a, emissiveIntensity: .9, roughness: .3 });
    const a = new THREE.Mesh(new THREE.CylinderGeometry(.4, .4, .7, 14), m), b = new THREE.Mesh(new THREE.SphereGeometry(.4, 14, 10), m), c = b.clone(); a.rotation.z = Math.PI / 2; b.position.x = .35; c.position.x = -.35;
    const w = new THREE.Mesh(new THREE.CylinderGeometry(.41, .41, .35, 14), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .3 })); w.rotation.z = Math.PI / 2; g.add(a, b, c, w); g.userData = { kind: "cap" }; return g; }
  function heart() { const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: 0xff4d6d, emissive: 0xd01f45, emissiveIntensity: .8 });
    const a = new THREE.Mesh(new THREE.SphereGeometry(.45, 14, 10), m), b = a.clone(); a.position.set(-.3, .2, 0); b.position.set(.3, .2, 0); const t = new THREE.Mesh(new THREE.ConeGeometry(.68, .9, 4), m); t.rotation.z = Math.PI; t.position.y = -.35; t.rotation.y = Math.PI / 4; g.add(a, b, t); g.userData = { kind: "heart" }; return g; }
  // offshore wind turbine (Rampion style)
  function turbine(hub) { const g = new THREE.Group(); const p = CY(.22, .45, hub, mWhite, 0, hub / 2, 0, 10); p.castShadow = true; g.add(p); g.add(B(.55, .55, 1.4, mWhite, 0, hub, .2));
    const rot = new THREE.Group(); rot.position.set(0, hub, .95); g.add(rot); rot.add(new THREE.Mesh(new THREE.SphereGeometry(.34, 10, 8), mWhite));
    for (let k = 0; k < 3; k++) { const bl = new THREE.Group(); bl.add(B(.3, 2.9, .07, mWhite, 0, 1.55, 0)); bl.rotation.z = k * 2.094; rot.add(bl); }
    g.add(B(2.6, .5, 2.6, col(0xd8483a), 0, .25, 0)); g.userData = { kind: "turb", h: hub, rot }; return g; }
  // electricity pylon (inland version of the turbine row; same collision shape)
  function pylon(h) { const g = new THREE.Group(); g.add(CY(.3, 1.2, h, mPyl, 0, h / 2, 0, 4)); g.add(B(6.2, .3, .3, mPyl, 0, h - .5, 0)); g.add(B(4.4, .3, .3, mPyl, 0, h - 2, 0));
    [-2.9, 2.9, -2, 2].forEach((x, k) => g.add(CY(.06, .06, .8, mWhite, x, (k < 2 ? h - .5 : h - 2) - .45, 0, 5))); g.add(CY(.05, .3, 1.6, mPyl, 0, h + .8, 0, 4));
    g.userData = { kind: "turb", h, rot: new THREE.Group() }; return g; }
  // seagull
  const mGull = col(0xf6f6f2, .7), mGullG = col(0x8f98a5, .7), mBeak = col(0xf2a31a, .6);
  function gull() { const g = new THREE.Group(); const body = new THREE.Mesh(new THREE.SphereGeometry(.5, 12, 10), mGull); body.scale.set(.62, .5, 1.15); g.add(body);
    const hd = new THREE.Mesh(new THREE.SphereGeometry(.27, 10, 8), mGull); hd.position.set(0, .14, -.72); g.add(hd); const bk = new THREE.Mesh(new THREE.ConeGeometry(.07, .34, 6), mBeak); bk.rotation.x = -Math.PI / 2; bk.position.set(0, .1, -1.05); g.add(bk);
    g.add(B(.3, .06, .6, mGullG, 0, .02, .9)); const w = [];
    for (const s of [-1, 1]) { const a = new THREE.Group(); a.position.set(s * .25, .1, -.05); const inner = B(1.2, .06, .75, mGull, s * .6, 0, 0); a.add(inner); const o = new THREE.Group(); o.position.set(s * 1.2, 0, 0); o.add(B(1.1, .05, .55, mGullG, s * .55, 0, .05)); a.add(o); g.add(a); w.push({ a, o, s }); }
    g.userData = { kind: "gull", ph: Math.random() * 6, w }; return g; }

  // ---------- Landmarks ----------
  function signTex(txt, bg, fg) { const c = document.createElement("canvas"); c.width = 512; c.height = 128; const x = c.getContext("2d"); x.fillStyle = bg; x.fillRect(0, 0, 512, 128); x.strokeStyle = fg; x.lineWidth = 6; x.strokeRect(8, 8, 496, 112);
    let fs = 60; x.textAlign = "center"; x.textBaseline = "middle"; do { fs -= 2; x.font = "800 " + fs + "px system-ui,sans-serif"; } while (x.measureText(txt).width > 450 && fs > 16);
    x.fillStyle = fg; x.fillText(txt, 256, 66); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t; }
  const sign = (txt, bg, fg, w, h) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: signTex(txt, bg, fg), fog: false }));
  const dome = (r, hh, mat) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat); m.scale.y = hh / r; return m; };
  const onionPts = [[.001, 0], [.7, 0], [1, .35], [1.05, .7], [.8, 1.1], [.4, 1.5], [.1, 1.9], [.001, 2.15]].map(p => new THREE.Vector2(p[0], p[1]));
  const onion = (r, h, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.LatheGeometry(onionPts, 22), mat); m.scale.set(r, h / 2.15, r); m.position.set(x, y, z); m.castShadow = true; return m; };

  function pier(o) {
    const g = new THREE.Group(), boxes = [], xs = -54, xe = o.xe, Dd = o.Dd, len = xe - xs, cx = (xs + xe) / 2;
    const deck = B(len, .6, Dd, mWood, cx, 4.5, 0, true); g.add(deck); g.add(B(len, .3, Dd - .4, mIron, cx, 4.05, 0));
    [-1, 1].forEach(s => { g.add(B(len, .1, .1, mWhite, cx, 5.55, s * (Dd / 2 - .12))); g.add(B(len, .1, .1, mWhite, cx, 5.15, s * (Dd / 2 - .12))); });
    for (let x = xs + 1; x < xe; x += 3) { [-1, 1].forEach(s => g.add(B(.1, 1.1, .1, mWhite, x, 5.1, s * (Dd / 2 - .12)))); const b = new THREE.Mesh(bulbG, mBulb); b.position.set(x, 5.8, ((x / 3 | 0) % 2 ? 1 : -1) * (Dd / 2 - .12)); g.add(b); }
    for (let x = xs + 2; x < xe; x += 6) { [-1, 1].forEach(s => g.add(CY(.28, .36, 4.2, mIron, x, 2.1, s * (Dd / 2 - .7), 8))); if (x > -18 && x < 18) boxes.push({ x0: x - .4, x1: x + .4, y0: 0, y1: 4.2, z0: -Dd / 2, z1: Dd / 2 }); }
    boxes.push({ x0: xs, x1: xe, y0: 3.8, y1: 5.7, z0: -Dd / 2, z1: Dd / 2 });
    const gz = Dd / 2 - .02;
    if (o.name === "w") {
      const sg = sign("WORTHING PIER", "#12306b", "#ffffff", 9, 2.25); sg.position.set(-34, 9.2, 0); g.add(sg); [-38.5, -29.5].forEach(x => g.add(CY(.14, .14, 5, mIron, x, 7.3, 0, 6)));
      const pv = new THREE.Group(); pv.position.set(20, 4.8, 0);
      pv.add(B(10, 3.2, 6.2, mWhite, 0, 1.6, 0, true)); pv.add(B(10.4, .35, 6.6, mTeal, 0, 3.4, 0)); const dm = dome(3.2, 2, mWhite); dm.scale.x = 1.55; dm.position.y = 3.5; pv.add(dm);
      pv.add(B(8.4, .6, .1, mCyanB, 0, 1.9, 3.12)); pv.add(B(1.7, 5.2, 1.7, mWhite, 4.3, 2.6, 0)); pv.add(B(2, .3, 2, mTeal, 4.3, 5.3, 0)); pv.add(CY(.05, .05, 2.2, mIron, 4.3, 6.4, 0, 5)); g.add(pv);
      [[-6, 4.8, 3.6], [-3, 4.8, 3.6]].forEach(() => {}); g.add(B(2.4, 2, 2.2, mCream, -26, 5.9, 0)); g.add(B(2.8, .3, 2.6, mTeal, -26, 7, 0)); boxes.push({ x0: 14.8, x1: 25.2, y0: 4.6, y1: 8.8, z0: -3.4, z1: 3.4 });
    } else if (o.name !== "b") {
      const sg = sign(o.sign, "#12306b", "#ffffff", 10, 2.5); sg.position.set(-44, 9.5, 0); g.add(sg); [-48.5, -39.5].forEach(x => g.add(CY(.14, .14, 5, mIron, x, 7.3, 0, 6)));
      g.add(B(6, 3, Dd - .4, mCream, xe - 4, 6.3, 0)); g.add(B(6.4, .3, Dd, mTeal, xe - 4, 7.9, 0));
    } else {
      const sg = sign("BRIGHTON PALACE PIER", "#0f5c57", "#fff3c9", 11, 2.75); sg.position.set(-40, 10.7, Dd / 2 - .3); g.add(sg);
      g.add(B(13, 5, Dd - 1, mCream, -40, 7.3, 0, true)); const dm = dome(3.6, 3.4, mTeal); dm.position.set(-40, 9.8, 0); g.add(dm); [-45, -35].forEach(x => { const t = CY(.3, .3, 3, mWhite, x, 11.8, 0, 8); g.add(t); g.add(B(1.8, .8, .05, col(0xe8575a), x + 1, 12.9, 0)); });
      [[14, 0xe86a8c], [21, 0x2aa6a0], [29, 0xf2c14e]].forEach(([x, c]) => { const m = col(c, .5); g.add(B(4, 2.4, 4, mWhite, x, 6, 0)); const d = dome(2.7, 2.2, m); d.position.set(x, 7.2, 0); g.add(d); g.add(CY(.06, .06, 1.6, mIron, x, 9.3, 0, 5)); });
      const wh = new THREE.Group(); wh.position.set(2, 11.2, 0); const wr = new THREE.Group(); wh.add(wr);
      [-.6, .6].forEach(z => { const r = new THREE.Mesh(new THREE.TorusGeometry(4.6, .14, 8, 40), mWhite); r.position.z = z; wr.add(r); const r2 = new THREE.Mesh(new THREE.TorusGeometry(3.1, .07, 6, 32), mCyanB); r2.position.z = z; wr.add(r2); });
      const gcol = [0xe8575a, 0x00b8e6, 0xf2c14e, 0x4caf50]; const gond = [];
      for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; const sp = B(4.6, .08, .08, mWhite, Math.cos(a) * 2.3, Math.sin(a) * 2.3, .6); sp.rotation.z = a; wr.add(sp); const sp2 = sp.clone(); sp2.position.z = -.6; wr.add(sp2);
        const gp = new THREE.Group(); gp.position.set(Math.cos(a) * 4.6, Math.sin(a) * 4.6, 0); gp.add(B(1, .8, 1.5, col(gcol[k % 4], .5), 0, -.6, 0)); wr.add(gp); gond.push(gp); }
      wh.add(new THREE.Mesh(new THREE.SphereGeometry(.5, 10, 8), mWhite));
      g.add(wh);
      [[-1.9, -1.2], [5.9, 1.2]].forEach(([x, dx]) => { const ln = Math.hypot(4, 6.9); const l = CY(.22, .26, ln, mWhite, (x + 2) / 2 + .0, 8, 0, 6); l.position.set((x + 2) / 2, (4.8 + 11.2) / 2, 0); l.rotation.z = -Math.atan2(2 - x, 6.4); g.add(l); });
      boxes.push({ x0: -2.6, x1: -1.0, y0: 4.8, y1: 8.8, z0: -1.4, z1: 1.4 }, { x0: 5.0, x1: 6.6, y0: 4.8, y1: 8.8, z0: -1.4, z1: 1.4 });
      boxes.push({ x0: 12, x1: 16, y0: 4.6, y1: 9.8, z0: -2.2, z1: 2.2 }); g.userData.circs = [{ x: 2, y: 11.2, r: 4.7, zh: 1.1 }]; g.userData.dyn = (o2, t) => { wr.rotation.z = -t * .28; gond.forEach(gp => gp.rotation.z = t * .28); };
    }
    g.userData.kind = "lm"; g.userData.D = Math.max(Dd, 8); g.userData.boxes = boxes; g.userData.under = o.name === "w" || o.name === "b" ? { x0: xs, x1: xe, z0: -Dd / 2, z1: Dd / 2, pts: o.name === "w" ? 60 : 90 } : null; return g;
  }
  function westPier() {
    const g = new THREE.Group(); const boxes = [];
    [-6, 6].forEach(x => [-4, 0, 4].forEach(z => g.add(CY(.26, .34, 8.6, mRust, x, 4.3, z, 8))));
    [-4, 0, 4].forEach(z => { [[-7.6, -2.2], [2.2, 7.6]].forEach(([a, b]) => { if (Math.random() < .85) g.add(B(b - a, .32, .32, mRust, (a + b) / 2, 8.5, z)); }); g.add(B(13, .2, .2, mRust, 0, 4.4, z)); });
    [1, -1].forEach(s => [-4, 0, 4].forEach(z => { const a = new THREE.Mesh(new THREE.TorusGeometry(6.4, .2, 6, 14, Math.PI * .34), mRust); a.position.set(0, 2.1, z); a.rotation.z = s > 0 ? Math.PI * .5 - Math.PI * .34 : Math.PI * .5; g.add(a); }));
    g.add(B(15, .4, 10, mRust, 0, .8, 0)); g.add(B(6, 3, 3, mRust, 0, 2.2, 0)); 
    boxes.push({ x0: -7.6, x1: -3.2, y0: 0, y1: 9.2, z0: -4.6, z1: 4.6 }, { x0: 3.2, x1: 7.6, y0: 0, y1: 9.2, z0: -4.6, z1: 4.6 });
    g.scale.x = 1.7; g.userData = { kind: "lm", D: 10, boxes: boxes.map(q => ({ x0: q.x0 * 1.7, x1: q.x1 * 1.7, y0: q.y0, y1: q.y1, z0: q.z0, z1: q.z1 })) }; return g;
  }
  // on the promenade by the West Pier, on land rather than in the sea
  function i360() {
    const g = new THREE.Group(); g.add(B(7, .7, 7, mCream, -42, .35, 0)); const tw = CY(.6, 1.05, 58, mWhite, -42, 29.7, 0, 14); tw.castShadow = true; g.add(tw);
    const pod = new THREE.Group(); const tr = new THREE.Mesh(new THREE.TorusGeometry(2.2, .95, 12, 28), mWhite); tr.rotation.x = Math.PI / 2; tr.scale.z = .6; pod.add(tr);
    const gl = new THREE.Mesh(new THREE.CylinderGeometry(3.12, 3.12, .85, 28, 1, true), new THREE.MeshStandardMaterial({ color: 0x6fd6f2, emissive: 0x1196c0, emissiveIntensity: .6, roughness: .1, transparent: true, opacity: .8 })); pod.add(gl);
    pod.position.set(-42, 20, 0); g.add(pod); g.add(B(.9, .9, .9, mCyanB, -42, 59.3, 0));
    const boxes = [{ x0: -43.2, x1: -40.8, y0: 0, y1: 60, z0: -1.3, z1: 1.3 }, { x0: -45.3, x1: -38.7, y0: 0, y1: 0, z0: -3.2, z1: 3.2 }];
    const ph = Math.random() * 6; g.userData = { kind: "lm", D: 8, boxes, dyn: (o, t) => { const y = 21 + 15 * Math.sin(t * .5 + ph); pod.position.y = y; boxes[1].y0 = y - 1.4; boxes[1].y1 = y + 1.4; } }; return g;
  }
  function pavilion(sc) {
    const g = new THREE.Group(), cr = col(0xf3e6c8, .7), dm = col(0xf7f0de, .5), win = col(0x7a5a46, .8), gold = mGoldM;
    g.add(B(12, 4.6, 34, cr, 0, 2.3, 0, true)); for (let z = -14; z <= 14; z += 4) g.add(B(.2, 2.6, 1.7, win, 6.05, 2.4, z));
    g.add(B(12.6, .5, 34.6, col(0xc99b7a), 0, 4.85, 0));
    g.add(CY(3.4, 3.4, 3.4, cr, 0, 6.7, 0, 20)); g.add(onion(3.7, 5.2, dm, 0, 8.4, 0)); g.add(CY(.12, .12, 3, gold, 0, 15.2, 0, 6)); { const fb = new THREE.Mesh(new THREE.SphereGeometry(.4, 8, 6), gold); fb.position.set(0, 16.9, 0); g.add(fb); }
    [-9, 9].forEach(z => { g.add(CY(2.3, 2.3, 2.6, cr, 0, 6.2, z, 16)); g.add(onion(2.5, 3.6, dm, 0, 7.5, z)); g.add(CY(.08, .08, 1.8, gold, 0, 11.3, z, 6)); });
    [-15, 15].forEach(z => { g.add(CY(1.6, 1.6, 2.2, cr, 0, 6, z, 14)); g.add(onion(1.8, 2.8, dm, 0, 7.1, z)); });
    [[-5, -16], [-5, 16], [5, -16], [5, 16], [5, -4.5], [5, 4.5], [-5, -4.5], [-5, 4.5]].forEach(([x, z]) => { g.add(CY(.4, .5, 7.5, cr, x, 6.1, z, 10)); g.add(onion(.75, 1.6, dm, x, 9.8, z)); g.add(CY(.05, .05, 1, gold, x, 11.8, z, 5)); });
    g.scale.setScalar(sc || 2.7); g.userData = { kind: "lm", D: 34 * (sc || 2.7) + 4, boxes: [] };
    if (sc) {  // flown over: solid body and domes, bonus for clearing the top
      const k = sc, top = 13.7 * k;
      g.add(B(30, .12, 48, col(0x4a5260, .9), 0, .06, 0)); g.add(B(30.4, .1, .6, col(0x2f4a35, .9), 0, .1, 24)); g.add(B(30.4, .1, .6, col(0x2f4a35, .9), 0, .1, -24));
      for (let z = -14; z <= 14; z += 4) [6.07, -6.07].forEach(x => g.add(B(.12, 2.2, 1.3, mWinG, x, 2.4, z)));
      for (let z = -21; z <= 21; z += 7) [-13, 13].forEach(x => { g.add(SM(gBox, mLamp, x, 1.5, z, .15, 3, .15)); const bl = new THREE.Mesh(bulbG, mBulb); bl.position.set(x, 3.1, z); g.add(bl); });
      g.userData.boxes = [{ x0: -6.3 * k, x1: 6.3 * k, y0: 0, y1: 5.1 * k, z0: -17.3 * k, z1: 17.3 * k }, { x0: -3.8 * k, x1: 3.8 * k, y0: 0, y1: top, z0: -3.8 * k, z1: 3.8 * k },
        { x0: -2.6 * k, x1: 2.6 * k, y0: 0, y1: 11.1 * k, z0: -11.6 * k, z1: -6.4 * k }, { x0: -2.6 * k, x1: 2.6 * k, y0: 0, y1: 11.1 * k, z0: 6.4 * k, z1: 11.6 * k }];
      g.userData.over = { x0: -6.3 * k, x1: 6.3 * k, y: top + .6, pts: 100 };
    }
    return g;
  }

  // ---------- New landmarks ----------
  function helipad(r) { const g = new THREE.Group(); g.add(CY(r, r, .2, mPad, 0, .1, 0, 32)); const ri = new THREE.Mesh(new THREE.RingGeometry(r * .78, r * .88, 40), mYel); ri.rotation.x = -Math.PI / 2; ri.position.y = .22; g.add(ri);
    const w = r * .12; [-1, 1].forEach(k => g.add(B(w, .05, r * .9, mWhiteB, k * r * .28, .23, 0))); g.add(B(r * .56, .05, w, mWhiteB, 0, .23, 0));
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2, b = new THREE.Mesh(bulbG, mGreenL); b.position.set(Math.cos(a) * r * .97, .32, Math.sin(a) * r * .97); b.scale.setScalar(1.5); g.add(b); } return g; }
  const beacon = (x, y, z) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.7, .7, 44, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0x7dff8a, transparent: true, opacity: .16, depthWrite: false, fog: false })); m.position.set(x, y + 22, z); return m; };
  function windows(g, mat, x, y0, y1, z0, z1, dz, dy) { for (let z = z0; z <= z1; z += dz) for (let y = y0; y <= y1; y += dy) g.add(B(.12, 1.3, dz * .55, Math.random() < .65 ? mWinL : mat, x, y, z)); }
  function stRichards() {
    const g = new THREE.Group();
    g.add(B(16, 12, 46, mHosp, -44, 6, -25, true)); g.add(B(16.4, .5, 46.4, mSlate, -44, 12.25, -25)); windows(g, mGlass, -35.93, 2.4, 10.5, -45, -5, 4, 3);
    g.add(B(14, 8, 24, mHosp, -64, 4, -36)); g.add(B(26, 6, 10, mHosp, -50, 3, -54));
    const sg = sign("ST RICHARD'S HOSPITAL", "#005eb8", "#ffffff", 22, 3.4); sg.position.set(-44, 15.2, -1.9); g.add(sg);
    g.userData = { kind: "lm", D: 120, boxes: [] }; return g;
  }
  function cathedral() {
    const g = new THREE.Group();
    g.add(B(11, 10, 64, mStone, 0, 5, 0, true)); g.add(prism(64, 11.6, 5, mLead, 0, 10, 0)); g.add(B(30, 9, 10, mStone, 0, 4.5, -6)); { const tr = new THREE.Group(); tr.add(prism(30, 10.6, 4.5, mLead, 0, 9, 0)); tr.rotation.y = Math.PI / 2; tr.position.z = -6; g.add(tr); }
    for (let z = -28; z <= 28; z += 7) { if (Math.abs(z + 6) < 6) continue; g.add(B(.1, 5, 2, mWinG, 5.56, 5.2, z)); g.add(B(1.2, 9, 1, mStone, 5.9, 4.5, z + 3.5)); }
    g.add(B(10, 11, 10, mStone, 0, 15, -6)); [[-4.6, -1.4], [4.6, -1.4], [-4.6, -10.6], [4.6, -10.6]].forEach(([x, z]) => g.add(CY(.25, .55, 4, mStone, x, 22.5, z, 6)));
    g.add(CY(.15, 4.4, 34, mStoneD, 0, 37.5, -6, 8)); { const c = new THREE.Mesh(new THREE.SphereGeometry(.45, 8, 6), mGoldM); c.position.set(0, 54.8, -6); g.add(c); }
    g.add(B(9, 22, 9, mStone, 15, 11, 26)); for (let k = 0; k < 4; k++) g.add(B(1.6, 1.2, 1.6, mStone, 15 + (k % 2 ? 3.8 : -3.8), 22.6, 26 + (k < 2 ? 3.8 : -3.8)));
    const sg = sign("CHICHESTER CATHEDRAL", "#2a2f3a", "#f3e6c8", 12, 2); sg.position.set(0, 3, 32.1); g.add(sg);
    g.userData = { kind: "lm", D: 80, boxes: [] }; return g;
  }
  function arundel() {
    const g = new THREE.Group(), st = mStoneD;
    g.add(SM(hillG, mHill, 0, -6, 0, 60, 22, 46));
    const by = 13; g.add(CY(7, 7.6, 10, st, 0, by + 5, 0, 18)); for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; g.add(B(1.5, 1.6, 1.3, st, Math.cos(a) * 7, by + 10.6, Math.sin(a) * 7)); }
    g.add(B(40, 8, 2.5, st, 14, by + 2, 15)); g.add(B(2.5, 8, 30, st, 34, by + 2, 0)); windows(g, st, 35.3, by + 1, by + 4, -12, 12, 4, 3);
    [[-6, 15], [34, 15], [34, -15]].forEach(([x, z]) => { g.add(CY(3, 3.2, 13, st, x, by + 4.5, z, 12)); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; g.add(B(1, 1.2, 1, st, x + Math.cos(a) * 3, by + 11.6, z + Math.sin(a) * 3)); } });
    g.add(CY(.08, .08, 5, mIron, 0, by + 13.5, 0, 5)); g.add(B(2.6, 1.5, .06, col(0xc0392b, .7), 1.3, by + 15.2, 0));
    g.userData = { kind: "lm", D: 90, boxes: [] }; return g;
  }
  function lancing() {
    const g = new THREE.Group(); g.add(SM(hillG, mHill, 0, -4, 0, 50, 14, 40));
    g.add(B(9, 26, 44, mStone, 0, 21, 0, true)); g.add(prism(44, 9.4, 7, mLead, 0, 34, 0));
    for (let z = -18; z <= 18; z += 6) { g.add(B(2.4, 24, 1, mStone, 5.2, 20, z)); g.add(CY(.2, .45, 4, mStone, 6.2, 34, z, 6)); if (z < 18) g.add(B(.1, 12, 2.6, mWinG, 4.56, 22, z + 3)); }
    const rose = new THREE.Mesh(new THREE.CircleGeometry(3.2, 28), mWinG); rose.position.set(0, 26, 22.06); g.add(rose); [-4.3, 4.3].forEach(x => g.add(CY(.3, .7, 9, mStone, x, 38, 22, 6)));
    g.userData = { kind: "lm", D: 60, boxes: [] }; return g;
  }
  function shoreham() {
    const g = new THREE.Group(), mB = col(0x7d4a3a, .85);
    g.add(CY(1.5, 2.3, 62, col(0x9a9fa6, .7), 0, 31, 0, 14)); [12, 30, 48, 61].forEach(y => { const l = new THREE.Mesh(bulbG, mRedL); l.position.set(1.8, y, 0); l.scale.setScalar(2); g.add(l); });
    g.add(B(30, 18, 40, mB, -26, 9, 0, true)); g.add(B(30.4, .6, 40.4, mSlate, -26, 18.3, 0)); windows(g, mGlass, -10.93, 3, 15, -16, 16, 4, 3);
    const sg = sign("SHOREHAM PORT", "#2a2f3a", "#ffffff", 10, 2); sg.position.set(-26, 20, 20.1); g.add(sg);
    g.userData = { kind: "lm", D: 50, boxes: [] }; return g;
  }
  // Ouse Valley Viaduct: brick arches across the flight path. Fly through an arch (the deck is too high to clear).
  function viaduct() {
    const g = new THREE.Group(), br = col(0xa0553f, .85), st = col(0xd9cdb5, .8), H = 10.5, D = 4;
    [-1, 1].forEach(k => {
      g.add(B(5, H + 3, D + 1.2, st, k * 77, (H + 3) / 2, 0));                 // stone abutment where the arches start and finish
      g.add(B(62, H + 3, D + 12, mHill, k * 110, (H + 3) / 2, 0));             // snowy embankment carrying the line on to the valley side
      g.add(B(62, .3, 3, col(0x5a5048, .9), k * 110, H + 3.15, 0));            // ballast and track on top
      g.add(SM(hillG, mHill, k * 158, -10, 0, 48, H + 13, 46));                // the valley side the embankment runs into
    });
    g.add(B(150, 3, D, br, 0, H + 1.5, 0, true)); g.add(B(150.4, .6, D + .6, st, 0, H + 3.3, 0));
    for (let x = -73; x <= 73; x += 1.6) g.add(B(.25, 1, .25, st, x, H + 4.1, D / 2));
    g.add(B(150, .2, .2, st, 0, H + 4.6, D / 2));
    const boxes = [{ x0: -75, x1: 75, y0: H, y1: H + 4.6, z0: -D / 2, z1: D / 2 }];
    const arch = new THREE.TorusGeometry(2.8, .55, 6, 14, Math.PI);
    for (let x = -70 + 3.5; x <= 70; x += 7) {
      g.add(B(1.4, H, D, br, x, H / 2, 0)); g.add(B(1.8, .5, D + .3, st, x, 1.2, 0));
      if (x < 70) { const a = new THREE.Mesh(arch, br); a.position.set(x + 3.5, H - 2.9, D / 2 - .3); g.add(a); const a2 = a.clone(); a2.position.z = -D / 2 + .3; g.add(a2); }
      if (Math.abs(x) < 24) boxes.push({ x0: x - .7, x1: x + .7, y0: 0, y1: H, z0: -D / 2, z1: D / 2 });
    }
    [-1, 1].forEach(k => [-1, 1].forEach(z => { const px0 = k * 70; g.add(B(3, 4, 2.6, st, px0, H + 5.3, z * 1.4)); g.add(prism(2.6, 3.4, 1.6, mSlate, px0, H + 7.3, z * 1.4)); }));
    const sg = sign("OUSE VALLEY VIADUCT", "#2a2f3a", "#ffffff", 12, 2); sg.position.set(-32, H + 6.4, D / 2 + .1); g.add(sg);
    g.userData = { kind: "lm", D: D + 2, boxes, thru: { y: H - .7, pts: 150 } }; return g;
  }
  function sails() { const s = new THREE.Group(); for (let k = 0; k < 4; k++) { const b = new THREE.Group(); b.add(B(1.3, 8, .12, mWhite, .5, 4.4, 0)); b.add(B(.18, 8.8, .18, mWood, 0, 4.4, 0)); b.rotation.z = k * Math.PI / 2 + .3; s.add(b); } return s; }
  function windmills() {
    const g = new THREE.Group(); g.add(SM(hillG, mHill, -20, -8, 0, 70, 16, 44));
    const jack = new THREE.Group(); jack.position.set(0, 6, 0); jack.add(CY(2.3, 3.6, 12, col(0x1d1f24, .8), 0, 6, 0, 12)); jack.add(CY(.15, 2.7, 2.6, col(0x30343b, .7), 0, 13.3, 0, 12)); const sj = sails(); sj.position.set(0, 11, 3.2); jack.add(sj); g.add(jack);
    const jill = new THREE.Group(); jill.position.set(-20, 6, 12); jill.add(CY(.45, .45, 4.5, mWood, 0, 2.25, 0, 8)); jill.add(B(4, 5, 4.6, mWhite, 0, 7, 0)); jill.add(prism(4.6, 4.4, 2, mSlate, 0, 9.5, 0)); const sl2 = sails(); sl2.position.set(0, 8, 2.6); jill.add(sl2); g.add(jill);
    const sg = sign("JACK & JILL WINDMILLS", "#2a2f3a", "#ffffff", 10, 1.8); sg.position.set(-10, 3.2, 24); g.add(sg);
    g.userData = { kind: "lm", D: 70, boxes: [], dyn: (o, t) => { sj.rotation.z = t * .9; sl2.rotation.z = t * .7 + 1; } }; return g;
  }
  // Royal Sussex County Hospital, Kemp Town: the main hospital up the hill and the Louisa Martindale building with its rooftop
  // helipad. On the first lap Santa lands on the helipad to deliver presents; on later laps he flies on past.
  function rsch(land) {
    const g = new THREE.Group();
    g.add(B(20, 8.6, 20, mHosp, -12, 4.3, 0, true)); g.add(B(20.4, .4, 20.4, mSlate, -12, 8.7, 0)); windows(g, mGlass, -1.93, 1.8, 7, -8, 8, 3, 2.6);
    const hp = helipad(5.5); hp.position.set(-12, 8.9, 0); g.add(hp);
    g.add(B(44, 16, 50, mHosp, -50, 8, -14, true)); g.add(B(44.4, .5, 50.4, mSlate, -50, 16.25, -14)); windows(g, mGlass, -27.93, 2.4, 14.5, -36, 8, 4, 3);
    const sg = sign("ROYAL SUSSEX COUNTY HOSPITAL", "#005eb8", "#ffffff", 24, 3.2); sg.position.set(-50, 19.4, 11.1); g.add(sg);
    g.userData = { kind: "lm", D: 30, boxes: [{ x0: -22, x1: -2, y0: 0, y1: 8.8, z0: -10, z1: 10 }, { x0: -72, x1: -28, y0: 0, y1: 16.5, z0: -39, z1: 11 }] };
    if (land) g.userData.pad = { x0: -17.5, x1: -6.5, y: 8.9, z0: -5.5, z1: 5.5, stop: 0, pts: 200, name: "the Royal Sussex County Hospital" };
    return g;
  }
  // Christmas Village Airfield: where every real flight starts. A snowy runway with blinking edge lights and a dashed
  // centre line, a candy-striped control tower, a wind sock, a big decorated tree and red-roofed village houses either side.
  const mRunway = col(0x3b4150, .9), mRunLine = new THREE.MeshBasicMaterial({ color: 0xffffff }), mEdgeL = new THREE.MeshBasicMaterial({ color: 0xffd66b }), mCandyR = col(0xd8262f, .6), mCandyW = col(0xffffff, .6);
  const edgeLights = [];
  const RWY_L = 520, TAXI_X0 = 34, TAXI_R = 8;   // runway length; where Santa starts on taxiway Alpha, and the radius of his turn onto the runway
  const mShoulder = col(0x6d7380, .95), mAsphalt = col(0x22262e, .95), mRwyW = new THREE.MeshBasicMaterial({ color: 0xfff6e0 }), mRwyG = new THREE.MeshBasicMaterial({ color: 0x3dff7a }), mRwyR = new THREE.MeshBasicMaterial({ color: 0xff3030 }),
    mRwyAmb = new THREE.MeshBasicMaterial({ color: 0xffc04a }), mRwyStrobe = new THREE.MeshBasicMaterial({ color: 0xffffff }), mBeacon = new THREE.MeshBasicMaterial({ color: 0xffa000 }),
    mPlough = col(0xf07a12, .6), mBlade = col(0xffd02a, .5, .3), mCab = col(0x2b3240, .4, .2), mTyreP = col(0x1b1d22, .9);
  const rwyFx = { ploughs: [], beacons: [], rabbit: [], spray: [], chutes: [] };
  function flatText(txt, w, h) { const c = document.createElement("canvas"); c.width = 256; c.height = 360; const x = c.getContext("2d"); x.fillStyle = "#fff"; x.font = "bold 300px Arial, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(txt, 128, 190);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; return m; }
  // a low-poly snow plough (orange truck, yellow blade, flashing amber beacons); one is a snow blower with a spout
  function plough(blower) { const v = new THREE.Group();
    v.add(B(2.4, 1.6, 5.2, mPlough, 0, 1.3, .6)); v.add(B(2.3, 1.5, 2, mPlough, 0, 2.2, -2.1)); v.add(B(2.34, .7, 1.4, mCab, 0, 2.5, -2.4));
    v.add(B(3.6, 1.2, .3, mBlade, 0, .7, -4.2)); [-1, 1].forEach(k => { v.add(B(.2, .2, 1.2, mLead, k * .8, .9, -3.6)); });
    [[-1.2, -1.6], [1.2, -1.6], [-1.2, 1.8], [1.2, 1.8]].forEach(([x, z]) => { const w = CY(.55, .55, .45, mTyreP, x, .55, z, 10); w.rotation.z = Math.PI / 2; v.add(w); });
    [-.6, .6].forEach(x => { const b = new THREE.Mesh(new THREE.SphereGeometry(.18, 8, 6), mBeacon); b.position.set(x, 3.05, -2.1); v.add(b); rwyFx.beacons.push(b); });
    if (blower) { const ch = new THREE.Group(); v.add(ch); rwyFx.chutes.push(ch); ch.userData.truck = v;   // the chute and its spray (turned to face away from the runway)
      const sp = CY(.25, .25, 2.2, mPlough, 1.2, 2.4, -3.4, 8); sp.rotation.z = -.9; ch.add(sp);
      for (let i = 0; i < 26; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(.22 + Math.random() * .2, 6, 4), mSnowC); f.userData.ph = Math.random(); ch.add(f); rwyFx.spray.push(f); } }
    return v; }
  function airfield() {
    // A proper runway, 26: Santa lines up at the threshold (z = +L/2 - 24) and takes off towards -z.
    const g = new THREE.Group(), L = RWY_L, W = 24, T0 = L / 2, Y = .52;
    rwyFx.ploughs.length = rwyFx.beacons.length = rwyFx.rabbit.length = rwyFx.chutes.length = 0; rwyFx.spray = [];
    g.add(B(W, .3, L, mAsphalt, 0, .5, 0));                                                  // asphalt
    [-1, 1].forEach(k => g.add(B(3, .3, L + 40, mShoulder, k * (W / 2 + 1.5), .48, 0)));      // ploughed shoulders
    // taxiway Alpha: joins from the right at the hold point; Santa taxis along it, swings right onto the centreline and lines up
    { const TZ = T0 - 24, R = TAXI_R, mY = new THREE.MeshBasicMaterial({ color: 0xffc62a }), mBl = new THREE.MeshBasicMaterial({ color: 0x3d7bff });
      g.add(B(TAXI_X0 - W / 2 + 8, .3, 10, mAsphalt, (TAXI_X0 + W / 2 + 8) / 2, .5, TZ));                                  // the taxiway itself
      g.add(B(TAXI_X0 - R + 6, .04, .3, mY, (TAXI_X0 + 6 + R) / 2, Y + .17, TZ));                                     // yellow centre line...
      for (let i = 0; i < 12; i++) { const a = (i + .5) / 12 * Math.PI / 2, m = B(.3, .04, R * Math.PI / 2 / 12 + .05, mY, R - R * Math.sin(a), Y + .17, TZ - R + R * Math.cos(a)); m.rotation.y = -a + Math.PI / 2; g.add(m); }   // ...curving onto the runway centreline
      for (const dx of [0, .7, 1.8, 2.5]) g.add(B(.2, .04, 9, mY, W / 2 + 4 + dx, Y + .17, TZ));                       // runway holding point (two solid, two dashed in real life)
      for (let x = W / 2 + 3; x <= TAXI_X0 + 6; x += 4) for (const k of [-1, 1]) { const l = new THREE.Mesh(new THREE.SphereGeometry(.2, 8, 6), mBl); l.position.set(x, .78, TZ + k * 5.6); g.add(l); } }   // blue taxiway edge lights
    g.add(B(W, .3, 60, mShoulder, 0, .48, T0 + 30));                                          // the ploughed area behind the threshold
    // markings
    [-1, 1].forEach(k => g.add(B(.45, .04, L - 4, mRunLine, k * (W / 2 - .9), Y + .16, 0)));  // edge lines
    for (let z = T0 - 50; z > -T0 + 10; z -= 15) g.add(B(.45, .04, 9, mRunLine, 0, Y + .16, z));   // centreline dashes
    for (const k of [-1, 1]) for (let i = 0; i < 4; i++) g.add(B(1.1, .04, 12, mRunLine, k * (2.2 + i * 2.3), Y + .16, T0 - 9));   // threshold piano keys
    g.add(B(W - 2, .04, .8, mRunLine, 0, Y + .16, T0 - 1.5));                                  // threshold bar
    const des = flatText("26", 9, 13); des.position.set(0, Y + .17, T0 - 46); g.add(des);   // runway designator
    [[T0 - 62, 3], [T0 - 82, 2], [T0 - 102, 2], [T0 - 122, 1], [T0 - 142, 1]].forEach(([z, n]) => { for (const k of [-1, 1]) for (let i = 0; i < n; i++) g.add(B(.8, .04, 7, mRunLine, k * (3.6 + i * 1.6), Y + .16, z)); });   // touchdown zone
    [-1, 1].forEach(k => g.add(B(2.4, .04, 16, mRunLine, k * 5.6, Y + .16, T0 - 92)));        // aiming point
    for (const z of [-T0 + 9, -T0 + 22]) for (const k of [-1, 1]) for (let i = 0; i < 4; i++) g.add(B(1.1, .04, 6, mRunLine, k * (2.2 + i * 2.3), Y + .16, z));   // far-end keys
    // lights: white edge lights on stalks, green threshold, red at the far end, centreline lights, PAPI, approach lights
    const bulb = (m, x, y, z, r = .22) => { const l = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), m); l.position.set(x, y, z); g.add(l); return l; };
    for (let z = T0 - 4; z > -T0; z -= 12) for (const k of [-1, 1]) { if (k > 0 && Math.abs(z - (T0 - 24)) < 7) continue; g.add(B(.12, .5, .12, mLead, k * (W / 2 + .6), .75, z)); bulb(z < -T0 + 180 ? mRwyAmb : mRwyW, k * (W / 2 + .6), 1.1, z, .34); }
    for (let x = -W / 2; x <= W / 2; x += 1.6) { bulb(mRwyG, x, .78, T0 + .6, .26); bulb(mRwyR, x, .78, -T0 - .6, .26); }
    for (let z = T0 - 6; z > -T0; z -= 6) bulb(mRwyW, .9, .7, z, .12);
    for (let i = 0; i < 4; i++) { const b = B(1, .7, .7, mLead, -W / 2 - 6 - i * 1.6, .9, T0 - 92); g.add(b); bulb(i < 2 ? mRwyW : mRwyR, -W / 2 - 6 - i * 1.6, .95, T0 - 92.4, .3); }   // PAPI: two white, two red
    for (let i = 1; i <= 9; i++) { const z = T0 + 4 + i * 7; g.add(B(.2, 1.2 + i * .05, .2, mLead, 0, .6, z)); g.add(B(9, .18, .2, mLead, 0, 1.25 + i * .05, z));
      for (let x = -4; x <= 4; x += 2) bulb(mRwyW, x, 1.45 + i * .05, z, .2); rwyFx.rabbit.push(bulb(mRwyStrobe, 0, 1.75 + i * .05, z, .34)); }   // approach lights with the running "rabbit" strobe
    // snow banks the ploughs have pushed up along both sides
    for (const k of [-1, 1]) for (let z = -T0 - 10; z < T0 + 50; z += 9) if (!(k > 0 && Math.abs(z - (T0 - 24)) < 10)) g.add(SM(hillG, mSnowC, k * (W / 2 + 5.2 + Math.random() * .8), -.2, z + Math.random() * 3, 3.4, 1.7 + Math.random() * .7, 6));
    // snow-clearing machinery: ploughs working up and down the shoulders, a snow blower throwing snow off to the side
    [[-1, T0 - 40, 1], [1, 40, -1], [-1, -T0 + 90, -1], [1, -T0 + 30, 1]].forEach(([k, z, dir], i) => { const v = plough(i === 1); v.position.set(k * (W / 2 + 1.6), .5, z); v.rotation.y = dir > 0 ? 0 : Math.PI; v.userData = { dir, z0: z, k, blower: i === 1 }; g.add(v); rwyFx.ploughs.push(v); });
    g.userData = { kind: "lm", D: L + 60, boxes: [] };
    // control tower with candy stripes and a glowing cab
    const tw = new THREE.Group(); tw.position.set(-24, 0, -20); g.add(tw);
    for (let i = 0; i < 8; i++) tw.add(CY(1.5, 1.5, 1.4, i % 2 ? mCandyW : mCandyR, 0, .7 + i * 1.4, 0, 16));
    tw.add(CY(2.6, 2.3, 2.4, mWinL, 0, 12.4, 0, 16)); const roof = new THREE.Mesh(new THREE.ConeGeometry(3.1, 2.2, 16), mCandyR); roof.position.set(0, 14.7, 0); tw.add(roof); tw.add(SM(gCone, mSnowC, 0, 15.5, 0, 1.6, 1, 1.6));
    const sg = sign("CHRISTMAS VILLAGE AIRFIELD", "#c62f3a", "#ffffff", 22, 3); sg.position.set(-26, 3.2, 40); sg.rotation.y = Math.PI / 2; g.add(sg);
    [[-26, 40], [-26, 51]].forEach(([x, z]) => g.add(B(.4, 3, .4, mTrunk, x, 1.5, z - 5.5)));
    // wind sock
    g.add(CY(.12, .12, 6, mLead, 18, 3, 30, 6)); const ws = new THREE.Mesh(new THREE.ConeGeometry(.6, 3, 10, 1, true), mCandyR); ws.rotation.z = Math.PI / 2; ws.position.set(19.5, 5.6, 30); g.add(ws);
    // the big village tree, with lights
    g.add(SM(gBox, mTrunk, 26, 1, -50, .9, 2, .9)); [0, 1, 2].forEach(i => g.add(SM(gCone, mPine, 26, 4 + i * 3.2, -50, 6 - i * 1.6, 5, 6 - i * 1.6)));
    g.add(SM(gCone, mGold, 26, 13.6, -50, .8, 1.4, .8));
    for (let i = 0; i < 24; i++) { const a = i * 2.4, h = 2.5 + (i % 8) * 1.2, r = 5.4 - h * .38, l = new THREE.Mesh(new THREE.SphereGeometry(.25, 6, 5), [mEdgeL, mRunLine, mCandyR][i % 3]); l.position.set(26 + Math.cos(a) * r, h, -50 + Math.sin(a) * r); g.add(l); edgeLights.push(l); }
    // the village: red-roofed houses either side of the runway
    for (let side of [-1, 1]) { village(g, side * rnd(40, 55), rnd(-80, -30), 7); village(g, side * rnd(40, 60), rnd(10, 70), 6); for (let i = 0; i < 6; i++) g.add(redHouse(side * rnd(28, 90), rnd(-L / 2, L / 2))); }
    for (let i = 0; i < 18; i++) { const x = (Math.random() < .5 ? -1 : 1) * rnd(22, 100), z = rnd(-L / 2, L / 2), k = rnd(1.8, 3.2); g.add(SM(gBox, mTrunk, x, 1, z, .5, 1.2, .5)); g.add(SM(gCone, mPine, x, 1.5 + k, z, k * .55, k * 2, k * .55)); }
    g.userData = { kind: "lm", D: L + 40, boxes: [] };
    return g;
  }
  function prh() {
    const g = new THREE.Group();
    g.add(B(14, 10, 50, mBrick, -8, 5, -10, true)); g.add(B(14.4, .4, 50.4, mSlate, -8, 10.2, -10)); windows(g, mGlass, -.93, 2, 8.5, -32, 12, 4, 3);
    g.add(B(30, 7, 14, mBrick, -26, 3.5, 20)); g.add(B(18, 13, 18, mHosp, -34, 6.5, -24));
    const sg = sign("PRINCESS ROYAL HOSPITAL", "#005eb8", "#ffffff", 20, 3); sg.position.set(-20, 9, 27.1); g.add(sg);
    g.userData = { kind: "lm", D: 70, boxes: [] }; return g;
  }

  // ---------- Route (distance along one journey: St Richard's, the coast, Worthing, Brighton, inland to Haywards Heath) ----------
  const LAP = 7020, SPZ = 190, COAST_IN = 700, COAST_OUT = 4100, TURN = 4100, PAV = 3712, VIA = 6320, TURN2 = 6420;
  // ---------- The route in 3D ----------
  // Three left turns of 90 degrees (Middleton-on-Sea, Brighton, the viaduct), each a smooth bend about 340 m long centred on
  // its waypoint. Hd(d) is Santa's heading after d metres. Before each frame is drawn, everything on the ground is placed along
  // the curved route (bend), so the road ahead visibly curves away and Santa flies round it: no cuts or fades. The game itself
  // works in straight route coordinates, so steering, wreaths and collisions are unchanged.
  const ARC = 340, TURNS = [COAST_IN, TURN, TURN2], PEAK = 1.5 * (Math.PI / 2) / ARC;
  const sm = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
  const Hlap = d => TURNS.reduce((a, w) => a + Math.PI / 2 * sm((d - w + ARC / 2) / ARC), 0);
  const Hd = x => { const k = Math.max(0, Math.floor(x / LAP)); if (x < 0) return 0; return k * TURNS.length * Math.PI / 2 + Hlap(x - k * LAP); };
  const RS0 = -120, RSN = 141, RSD = 4, bTh = new Float32Array(RSN), bX = new Float32Array(RSN), bZ = new Float32Array(RSN), bent = [];
  // After the Palace Pier Santa heads slightly inland over Kemp Town to the RSCH: the seafront slides away to his right.
  const KEMP0 = 3570, KEMPW = 56;   // the seafront slides 56 m south from just after the i360, so from the Palace Pier on Santa flies inland along Eastern Road
  const kemp = d => { const m = ((d % LAP) + LAP) % LAP; return m < KEMP0 || m > COAST_OUT + 100 ? 0 : KEMPW * sm((m - KEMP0) / 90); };
  function bendOne(o, ox, oz, coast) {   // o's route position (ox + its x, oz + its z) -> its place on the curve
    const s = -(oz + o.position.z), lx = ox + o.position.x + (coast ? kemp(dist + s) : 0), f = Math.max(0, Math.min(RSN - 1.001, (s - RS0) / RSD)), i = Math.floor(f), u = f - i;
    const th = bTh[i] + (bTh[i + 1] - bTh[i]) * u, cx = bX[i] + (bX[i + 1] - bX[i]) * u, cz = bZ[i] + (bZ[i + 1] - bZ[i]) * u;
    bent.push(o, o.position.x, o.position.z, o.rotation.y, o.scale.z);
    let yaw = th; if (coast) { const k = (kemp(dist + s + 3) - kemp(dist + s - 3)) / 6; if (k) { yaw -= Math.atan(k); if (o.userData.strip) o.scale.z *= Math.sqrt(1 + k * k); } }   // the seafront's sideways slide past Kemp Town
    o.position.x = cx + lx * Math.cos(th) - ox; o.position.z = cz - lx * Math.sin(th) - oz; o.rotation.y += yaw;
    if (o.userData.strip) { const k = (bTh[i + 1] - bTh[i]) / RSD; if (k) o.scale.z *= Math.max(.05, 1 + lx * k) * 1.08; } }
  function bendIn(g, ox, oz, coast) { for (const c of g.children) { if (!c.visible) continue; if (containers.has(c)) bendIn(c, ox + c.position.x, oz + c.position.z, coast || !!c.userData.terr); else bendOne(c, ox, oz, coast); } }
  function bend() {
    bent.length = 0; if (tut) return;
    const h0 = Hd(dist), m0 = ((dist % LAP) + LAP) % LAP, kIn = m0 + RS0 + RSD * (RSN - 1) > KEMP0 && m0 + RS0 < COAST_OUT + 100;
    if (!kIn && Hd(dist + RS0 + RSD * (RSN - 1)) - Hd(dist + RS0) < 1e-5) return;   // no bend or Kemp Town shift in sight
    const i0 = -RS0 / RSD; bTh[i0] = 0; bX[i0] = 0; bZ[i0] = 0;
    for (let i = 0; i < RSN; i++) bTh[i] = Hd(dist + RS0 + i * RSD) - h0;
    for (let i = i0 + 1; i < RSN; i++) { const th = (bTh[i] + bTh[i - 1]) / 2; bX[i] = bX[i - 1] - Math.sin(th) * RSD; bZ[i] = bZ[i - 1] - Math.cos(th) * RSD; }
    for (let i = i0 - 1; i >= 0; i--) { const th = (bTh[i] + bTh[i + 1]) / 2; bX[i] = bX[i + 1] + Math.sin(th) * RSD; bZ[i] = bZ[i + 1] + Math.cos(th) * RSD; }
    for (const c of world.children) { if (!c.visible) continue; if (containers.has(c)) bendIn(c, c.position.x, c.position.z); else bendOne(c, 0, 0); } }
  function flirRender() {
    const r = flirEl.getBoundingClientRect(), cr = renderer.domElement.getBoundingClientRect(), x = r.left - cr.left, y = cr.bottom - r.bottom, w = r.width, h = r.height;
    flirOn.getWorldPosition(tv); flirCam.position.set(player.position.x, player.position.y + .8, player.position.z - 2); flirCam.lookAt(tv);
    const d = flirCam.position.distanceTo(tv); flirCam.fov = Math.max(2.5, Math.min(30, 2 * Math.atan(4 / d) * 180 / Math.PI)); flirCam.aspect = w / h; flirCam.updateProjectionMatrix();
    const bg = scene.background, fog = scene.fog, sv = skyG.visible, snv = snow.visible, ac = renderer.autoClear;
    scene.background = flirBg; scene.fog = null; skyG.visible = false; snow.visible = false;
    renderer.setScissorTest(true); renderer.setViewport(x, y, w, h); renderer.setScissor(x, y, w, h);
    scene.overrideMaterial = flirCold; flirCam.layers.set(0); renderer.render(scene, flirCam);           // the cool world in dark greys
    renderer.autoClear = false; scene.overrideMaterial = flirHot; flirCam.layers.set(1); renderer.render(scene, flirCam);   // the present, white hot
    scene.overrideMaterial = null; renderer.autoClear = ac; renderer.setScissorTest(false); renderer.setViewport(0, 0, cr.width, cr.height);
    scene.background = bg; scene.fog = fog; skyG.visible = sv; snow.visible = snv;
  }
  function unbend() { for (let i = bent.length - 5; i >= 0; i -= 5) { const o = bent[i]; o.position.x = bent[i + 1]; o.position.z = bent[i + 2]; o.rotation.y = bent[i + 3]; o.scale.z = bent[i + 4]; } bent.length = 0; }
  // Before the first lap: Christmas Village (land), then open sea, then landfall on the Sussex coast near Chichester.
  // A longer sea crossing, and a long gentle glide down to 4,500 ft that is finished well out to sea (GLIDE_END), so Santa is
  // low before any land comes into view. DESC: where the glide starts.
  const PRE = 2800, SEA_FROM = -PRE + 560, SEA_TO = -260, GLIDE_END = SEA_TO - 220, DESC = GLIDE_END - 900;
  const modeAt = d => { if (d < 0 && d > -PRE - 400) return d >= SEA_FROM && d < SEA_TO ? "sea" : "in"; d = ((d % LAP) + LAP) % LAP; return d < COAST_IN || d >= COAST_OUT ? "in" : "coast"; };
  const D2 = u => (u.D || 0) / 2;
  // Fade in: anything that appears during the flight fades up from clear over about a second instead of popping in.
  // Each object gets its own see-through copies of its materials while it fades, then its own materials back.
  const fades = [];
  function fadeIn(objs, dur = 1.2) { const map = new Map(), meshes = [];
    for (const o of objs) o.traverse(m => { if (!m.isMesh || !m.material || Array.isArray(m.material) || m.userData.fadeOrig) return;
      let c = map.get(m.material); if (!c) { c = m.material.clone(); c.userData.to = m.material.transparent ? m.material.opacity : 1; c.transparent = true; c.opacity = 0; map.set(m.material, c); }
      m.userData.fadeOrig = m.material; m.material = c; meshes.push(m); });
    if (meshes.length) fades.push({ meshes, mats: [...map.values()], t: 0, dur }); }
  function runFades(dt) { for (let i = fades.length - 1; i >= 0; i--) { const f = fades[i]; f.t += dt; const k = Math.min(1, f.t / f.dur);
      f.mats.forEach(m => { m.opacity = m.userData.to * k * k; });
      if (k >= 1) { f.meshes.forEach(m => { if (m.userData.fadeOrig) { m.material = m.userData.fadeOrig; m.userData.fadeOrig = null; } }); f.mats.forEach(m => m.dispose()); fades.splice(i, 1); } } }
  const _bb = new THREE.Box3();
  function roadBlock(o) { o.updateMatrixWorld(true); let z0 = Infinity, z1 = -Infinity; const wz = o.getWorldPosition(new THREE.Vector3()).z;
    const d = dist - o.position.z, rk = modeAt(d) === "coast" ? kemp(d) : 0;   // where the road actually is here
    o.traverse(m => { if (!m.isMesh) return; _bb.setFromObject(m); if (_bb.max.y < 1.2) return; const ox = world.position.x + rk;
      if (_bb.max.x - ox > -55 && _bb.min.x - ox < -44) { z0 = Math.min(z0, _bb.min.z - wz); z1 = Math.max(z1, _bb.max.z - wz); } });
    if (z0 < z1) o.userData.road = [z0 - 5, z1 + 5]; }
  const add = (o, x, y, z) => { o.position.set(x, y, z); world.add(o); things.push(o); if (o.userData.kind === "lm") roadBlock(o); if (running && !tko) fadeIn([o]); return o; };
  const TL = [
    { at: 0, fn: z => add(stRichards(), 0, 0, z) },
    { at: 330, quiet: [250, 420], fn: z => add(cathedral(), -72, 0, z) },
    { at: 1150, fn: z => add(arundel(), -125, 0, z) },
    { at: 2000, quiet: [1930, 2060], fn: z => add(pier({ name: "w", xe: 27, Dd: 3.4 }), 0, 0, z) },
    { at: 2500, fn: z => add(lancing(), -100, 0, z) },
    { at: 2850, fn: z => add(shoreham(), -40, 0, z) },
    { at: 3400, quiet: [3330, 3580], fn: z => add(westPier(), 0, 0, z) },
    { at: 3520, quiet: [3330, 3580], fn: z => add(i360(), 0, 0, z) },
    { at: 3700, quiet: [3630, 3790], fn: z => add(pier({ name: "b", xe: 32, Dd: 5 }), KEMPW + 14, 0, z) },   // the pier runs out to sea south of Santa (on his right)
    { at: 3880, quiet: [3800, 3980], fn: z => add(rsch(lapS === 0), 0, 0, z) },
    { at: PAV, quiet: [3630, 3790], fn: z => add(pavilion(), -37, 0, z) },   // the Royal Pavilion just north of the pier, across the Old Steine (on his left)
    { at: 5120, fn: z => add(windmills(), -62, 0, z) },
    { at: VIA, ahead: 230, quiet: [6120, 6440], fn: z => add(viaduct(), 0, 0, z) },
    { at: 6820, quiet: [6690, 6920], fn: z => add(prh(), -40, 0, z) }
  ];
  // One present at each landmark: it floats in the flight path just before the landmark. No other presents.
  TL.forEach(e => { const f = e.fn; e.fn = z => { f(z); const p = add(capsule(), rnd(-7, 7), rnd(6, 11), z + 40); p.userData.lm = true; }; });
  for (let i = 0; i < 6; i++) TL.push({ at: 6710 + i * 14, fn: z => { const x = Math.sin(i * .9) * 5; add(ring(), x, 6.5 + Math.cos(i * .9) * 2.5, z); } });
  TL.push({ at: 6800, fn: z => add(goldRing(), 0, 7.5, z) });
  TL.forEach(e => { e.ahead = e.ahead || SPZ; }); TL.sort((a, b) => (a.at - a.ahead) - (b.at - b.ahead));
  const PASS = [
    { at: 0, text: "St Richard's Hospital, Chichester" }, { at: 330, text: "Chichester Cathedral" }, { at: 700, text: "Middleton-on-Sea", turn: true },
    { at: 1150, text: "Littlehampton · Arundel Castle to the north" }, { at: 1500, text: "Rustington and East Preston" }, { at: 1850, text: "Worthing" }, { at: 2000, text: "Worthing Pier" },
    { at: 2500, text: "Lancing College Chapel" }, { at: 2850, text: "Shoreham-by-Sea" }, { at: 3150, text: "Hove seafront" }, { at: 3400, text: "West Pier (ruins)" }, { at: 3520, text: "The i360" }, { at: 3690, text: "Between the Palace Pier and the Royal Pavilion" },
    { at: 3730, text: "Royal Sussex County Hospital, Kemp Town", text1: "Land on the helipad at the Royal Sussex County Hospital!" },
    { at: TURN, text: "Brighton", turn: true }, { at: 4770, text: "Falmer" },
    { at: 5120, text: "Jack and Jill windmills over to the west" }, { at: 5370, text: "Past Ditchling Beacon" }, { at: 5670, text: "Wivelsfield" }, { at: 5920, text: "Scaynes Hill" },
    { at: VIA - 220, text: "Ouse Valley Viaduct ahead · fly through an arch!" }, { at: TURN2, text: "Haywards Heath", turn: true },
    { at: 6820, text: "Princess Royal Hospital, Haywards Heath · journey complete +250", bonus: 250 }, { at: 6960, text: "Back to Chichester for another lap" }
  ];
  const LOC = [[0, "Chichester"], [700, "Middleton-on-Sea"], [1050, "Littlehampton"], [1450, "Rustington"], [1800, "Worthing"], [2350, "Lancing"], [2750, "Shoreham-by-Sea"], [3100, "Hove"], [3350, "Brighton"], [3790, "Kemp Town"], [3990, "Brighton"],
    [4720, "Falmer"], [5270, "Ditchling"], [5620, "Wivelsfield"], [5870, "Scaynes Hill"], [6170, "Ouse Valley"], [6470, "Haywards Heath"]];
  const STOPS = [[0, "St Richard's"], [2000, "Worthing Pier"], [PAV, "Pavilion"], [3880, "RSCH"], [VIA, "Viaduct"], [6820, "Princess Royal"]];
  STOPS.forEach((s, i) => { const b = document.createElement("b"), u = document.createElement("u"); b.style.left = u.style.left = (s[0] / LAP * 100) + "%"; u.textContent = s[1]; if (i % 2) u.className = "up"; $("route").append(b, u); });
  const esc = t => String(t == null ? "" : t).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
  function loadBoard() { const el = $("board"); if (!el || typeof sb === "undefined") return; try { Promise.resolve(sb.rpc("get_coast_weekly", { p_weeks_ago: 0 })).then(r => { const d = (r && r.data) || []; if (dead || !el.isConnected) return;
    el.innerHTML = d.length ? '<div class="cfh">This week</div>' + d.slice(0, 5).map(x => '<div class="cfr' + (x.is_me ? " me" : "") + '"><span>' + x.rank + ". " + esc(x.display_name) + "</span><span>" + Number(x.score).toLocaleString("en-GB") + "</span></div>").join("") : ""; }).catch(() => {}); } catch (e) {} }

  // ---------- Spawning ----------
  const BX = 16, BYMIN = 1.6, BYMAX = 40;   // ceiling about 4,800 ft
  // Ceilings: up to about 12,600 ft over the village and the sea (cruise at 12,000 ft), then a 4,500 ft maximum from the coast on.
  const CRUISE = 100, MAXR = 37.5, MAXH = 20000 / 120;   // 12,000 ft, 4,500 ft, 20,000 ft max, airliners at 33,000 ft (120 ft per unit)
  // The ceiling over the sea: 20,000 ft, then a gentle straight glide slope from DESC down to 4,500 ft at GLIDE_END.
  // Above the slope Santa is eased down along it (never dropped), so the descent is always gentle.
  const ceilAt = d => d < DESC ? MAXH : d < GLIDE_END ? MAXH + (MAXR - MAXH) * (d - DESC) / (GLIDE_END - DESC) : MAXR;
  const ceil = () => tut ? BYMAX : ceilAt(lapD);
  let lapOff = 0, li = 0, lapS = 0, pi = 0, lapNo = 1;
  const zoneAt = P => { P = ((P % LAP) + LAP) % LAP; return TL.find(e => e.quiet && P >= e.quiet[0] && P <= e.quiet[1]); };
  // landmarks come in on an absolute schedule so the next lap's St Richard's is already in place when a lap ends
  function spawnTL() { while (lapS * LAP + TL[li].at - TL[li].ahead <= dist) { const e = TL[li]; e.fn(-(lapS * LAP + e.at - dist)); if (++li >= TL.length) { li = 0; lapS++; } } }
  // High-level wreaths (about 1,800 to 2,600 ft), worth more, sometimes finished with a golden wreath.
  function highSet(z) { const n = 2 + Math.floor(Math.random() * 3), x0 = rnd(-11, 11), y0 = rnd(15, 34), dx = rnd(-4, 4), dy = rnd(-1.5, 1.5);
    for (let i = 0; i < n; i++) { const r = add(ring(), Math.max(-BX + 2, Math.min(BX - 2, x0 + dx * i)), Math.max(14.5, Math.min(MAXR - 1.5, y0 + dy * i)), z - i * 16); r.userData.high = true; }
    if (Math.random() < .35) add(goldRing(), Math.max(-9, Math.min(9, x0 + dx * n)), Math.max(15, Math.min(MAXR - 1.5, y0 + dy * n)), z - n * 16 - 10); }
  function spawn(lapD) {
    // cruising over the sea: wreaths up at Santa's height
    if (!tut && lapD < SEA_TO - 150) { if (py <= 42) return; const n = 2 + Math.floor(Math.random() * 3), x0 = rnd(-10, 10), cap = ceilAt(lapD + SPZ) - 2, y0 = Math.min(cap - 1, py + rnd(-5, 5)), dx = rnd(-4, 4), dy = rnd(-2, 2);
      for (let i = 0; i < n; i++) { const r = add(ring(), Math.max(-BX + 2, Math.min(BX - 2, x0 + dx * i)), Math.max(MAXR - 6, Math.min(ceilAt(lapD + SPZ + i * 16) - 2, y0 + dy * i)), -SPZ - i * 16); r.userData.high = true; }
      if (Math.random() < .3) add(goldRing(), rnd(-8, 8), Math.max(MAXR - 6, Math.min(ceilAt(lapD + SPZ + n * 16 + 12) - 2, py + rnd(-3, 3))), -SPZ - n * 16 - 12);
      return; }
    const z = -SPZ, r = Math.random(), zone = zoneAt(lapD + SPZ), inl = modeAt(lapD + SPZ) === "in";
    if (zone && TL.some(e => e.calm && e.quiet && e.quiet === zone.quiet)) return;
    if (Math.random() < .3) highSet(-SPZ - 30);
    if (zone) {
      const q = Math.random();
      if (q < .06) add(goldRing(), rnd(-9, 9), Math.random() < .4 ? rnd(15, 34) : rnd(5, 10.5), z);
      else if (q < .7) { const n = 1 + Math.floor(Math.random() * 3), x0 = rnd(-11, 11), y0 = rnd(4, 11), dx = rnd(-4, 4), dy = rnd(-1.5, 1.5); for (let i = 0; i < n; i++) add(ring(), Math.max(-BX + 2, Math.min(BX - 2, x0 + dx * i)), Math.max(3.5, Math.min(12, y0 + dy * i)), z - i * 16); }
      else if (q < .9) add(ring(), rnd(-11, 11), rnd(4, 11), z); else add(heart(), rnd(-11, 11), rnd(4, 11), z);
      return;
    }
    if (r < .1) { add(goldRing(), rnd(-9, 9), Math.random() < .4 ? rnd(15, 34) : rnd(5, 10.5), z); }
    else if (r < .45) { const n = 1 + Math.floor(Math.random() * 3), x0 = rnd(-11, 11), y0 = rnd(4, 11), dx = rnd(-4, 4), dy = rnd(-1.5, 1.5); for (let i = 0; i < n; i++) add(ring(), Math.max(-BX + 2, Math.min(BX - 2, x0 + dx * i)), Math.max(3.5, Math.min(12, y0 + dy * i)), z - i * 16); }
    else if (r < .68) { const gap = Math.floor(Math.random() * 6); for (let i = 0; i < 6; i++) { if (i === gap) continue; if (Math.random() < .3) continue; add(inl ? pylon(rnd(10, 12.5)) : turbine(rnd(10, 12.5)), -12.5 + i * 5, 0, z); } if (Math.random() < .7) add(ring(), -12.5 + gap * 5, rnd(4, 9), z); }
    else if (r < .9) { const n = 2 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) add(gull(), rnd(-BX + 1, BX - 1), rnd(3, 12), z - i * 9); }
    else { add(goldRing(), rnd(-9, 9), rnd(5, 10.5), z); if (Math.random() < .25) add(heart(), rnd(-11, 11), rnd(4, 11), z - 12); }
  }

  // ---------- State and controls ----------
  const TAXI_A = 3.6, TAXI_B = 2.8;   // seconds along the taxiway, then round the turn onto the runway
  const TD = 3.4; let turnT = 0, tu = 0, turnSnap = false, skyYaw = 0, pavDone = false, trick = 0, rollDir = 1, surge = 0, sparks = null, bt = 0, ldg = null, appr = null, tut = null;
  const ahG = $("ahg");
  // ---------- Flight HUD (head-up display), drawn over the view like a fighter's: a compass heading tape across the top,
  // speed (knots) and altitude (feet) tapes either side, a pitch ladder and flight path marker that roll with the bank,
  // and readouts for Mach, G force, pitch, bank and vertical speed. Presents coming up get a red target circle with a
  // distance countdown in metres. ----------
  const hudCv = document.createElement("canvas"); hudCv.setAttribute("aria-hidden", "true"); hudCv.className = "touchpad-hide";
  hudCv.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3";
  stage.appendChild(hudCv);
  const hx = hudCv.getContext("2d"), pv = new THREE.Vector3(), hudT = [], HUDC = "rgba(120,255,180,.95)", TGT = 380;
  // ---------- Hyperspace: over the sea after take-off, from a quarter of the way across, H (or tapping the prompt) sends Santa
  // through a wormhole and out near the Sussex coast. Once per flight. The world is fast-forwarded under the wormhole, so everything
  // stays where it should be; the skipped distance doesn't score. ----------
  const wpCv = document.createElement("canvas"); wpCv.setAttribute("aria-hidden", "true");
  wpCv.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:6;display:none";
  stage.appendChild(wpCv);
  const wpx = wpCv.getContext("2d");
  const hyEl = document.createElement("button"); hyEl.type = "button"; hyEl.hidden = true;
  hyEl.style.cssText = "position:absolute;left:50%;bottom:118px;transform:translateX(-50%);z-index:5;padding:10px 18px;border-radius:999px;border:2px solid #5fd4de;background:rgba(10,20,50,.82);color:#fff;font:700 15px/1.3 Inter,'Segoe UI',system-ui,sans-serif;box-shadow:0 0 18px rgba(95,212,222,.55);cursor:pointer;white-space:nowrap;animation:cfPulse 1.6s ease-in-out infinite";
  hyEl.innerHTML = "Keep flying, or press <b style='display:inline-block;min-width:1.6em;padding:0 .35em;margin:0 .15em;border-radius:6px;background:#f3c14b;color:#2b1d12'>H</b> for hyperspace to skip ahead";
  stage.appendChild(hyEl);
  let warp = null, warpUsed = false, warpSkip = 0, warpOpen = false;
  const WARP_FROM = () => SEA_FROM + .25 * (SEA_TO - SEA_FROM), WARP_DEST = () => SEA_TO - 420;
  const WSTARS = Array.from({ length: 170 }, () => ({ a: Math.random() * Math.PI * 2, r: Math.random(), v: .5 + Math.random() * 1.2, c: ["#ffffff", "#ffffff", "#ffffff", "#dbe8ff", "#b9d2ff", "#9fc0ff", "#ffffff", "#f3c14b"][Math.floor(Math.random() * 8)] }));
  const canWarp = () => running && alive && !dead && !tut && !tko && !ldg && !appr && !warp && !warpUsed && lapD >= WARP_FROM() && lapD < DESC - 60;
  function clearAhead() { for (let i = things.length - 1; i >= 0; i--) { const o = things[i]; if (o.userData.kind !== "lm") { world.remove(o); things.splice(i, 1); } } }
  function tryWarp() {
    if (!canWarp()) { if (running && alive && !tut && !warpUsed && lapD > SEA_FROM - 100 && lapD < WARP_FROM()) showBanner("Hyperspace opens a quarter of the way across the sea"); return; }
    warp = { ph: "in", t: 0 }; warpUsed = true; hyEl.hidden = true; invul = Math.max(invul, 4); clearAhead(); boosting = false;
    try { AU.warp(); } catch (e) {} showBanner("Hyperspace!");
  }
  on(hyEl, "click", e => { e.preventDefault(); hyEl.blur(); tryWarp(); });
  // The jump to lightspeed, with Santa and the reindeer flying through it. Engaging: the stars stretch into streaks over the scene.
  // At the jump (a blue-white flash) the world disappears and the streaking starfield becomes the 3D scene's background, so Santa
  // stays in view flying through it. Dropping out: a second flash, the world returns and the streaks shrink back to points.
  const wbCv = document.createElement("canvas"); wbCv.width = 1280; wbCv.height = 800; const wbx = wbCv.getContext("2d");
  const warpTex = new THREE.CanvasTexture(wbCv);
  function starfield(c, W, H, k, st, dt, fill, d) {
    const cx = W / 2, cy = H * .46, R = Math.hypot(W, H) * .62, sp = .25 + 3.2 * st;
    c.clearRect(0, 0, W, H);
    if (k > 0) { c.fillStyle = "rgba(2,4,14," + k + ")"; c.fillRect(0, 0, W, H); }
    const g = c.createRadialGradient(cx, cy, 0, cx, cy, R * .55); g.addColorStop(0, "rgba(90,150,255," + .3 * st * Math.max(k, fill ? 1 : 0) + ")"); g.addColorStop(1, "rgba(90,150,255,0)");
    c.fillStyle = g; c.fillRect(0, 0, W, H); c.lineCap = "round";
    for (const s of WSTARS) { if (dt) { s.r += s.v * sp * dt * (s.r + .02); if (s.r > 1.05) { s.r = .01 + Math.random() * .08; s.a = Math.random() * Math.PI * 2; } }
      const r0 = s.r * s.r * R, len = r0 * (.015 + 1.4 * st) + 1, x = Math.cos(s.a), y = Math.sin(s.a);
      c.strokeStyle = s.c; c.globalAlpha = Math.min(1, s.r * 6) * (fill ? 1 : Math.min(1, .25 + st)); c.lineWidth = (.7 + s.r * 2.6) * d;
      c.beginPath(); c.moveTo(cx + x * r0, cy + y * r0); c.lineTo(cx + x * (r0 + len), cy + y * (r0 + len)); c.stroke(); }
    c.globalAlpha = 1;
  }
  const warpBg = () => warp && (warp.ph === "tun" || (warp.ph === "out" && warp.t < .2));   // the world is hidden: Santa flies through the starfield
  function drawWarp(dt) {
    if (!warp) { if (wpCv.style.display !== "none") wpCv.style.display = "none"; hudCv.style.visibility = ""; return; }
    const r = stage.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1), W = Math.round(r.width * d), H = Math.round(r.height * d);
    if (wpCv.width !== W || wpCv.height !== H) { wpCv.width = W; wpCv.height = H; }
    wpCv.style.display = "block"; hudCv.style.visibility = "hidden";
    const ph = warp.ph, T = warp.t;
    const st = ph === "in" ? Math.pow(Math.min(1, T / .7), 2) : ph === "tun" ? 1 : Math.max(0, 1 - T / .45);   // how far the stars have stretched
    if (warpBg()) {   // starfield behind Santa (the 3D background); the overlay only carries the flash
      if (wbCv.width !== Math.round(W / d) || wbCv.height !== Math.round(H / d)) { wbCv.width = Math.round(W / d); wbCv.height = Math.round(H / d); }
      starfield(wbx, wbCv.width, wbCv.height, 1, st, dt, true, 1); warpTex.needsUpdate = true; wpx.clearRect(0, 0, W, H);
    } else {   // over the scene: a darkening tint and the stretching stars, Santa still visible beneath
      const k = ph === "in" ? .6 * Math.min(1, T / .6) : .6 * Math.max(0, 1 - (T - .2) / .6);
      starfield(wpx, W, H, k, st, dt, false, d);
    }
    // the flash: a long horizontal blue-white flare and a burst of light, on the jump and again on the way out
    const fl = ph === "tun" ? Math.max(0, 1 - T / .4) : ph === "out" ? Math.max(0, 1 - T / .35) : 0;
    if (fl > 0) { const cx = W / 2, cy = H * .46, R = Math.hypot(W, H) * .62;
      wpx.save(); wpx.translate(cx, cy); wpx.scale(1, .05);
      const f = wpx.createRadialGradient(0, 0, 0, 0, 0, W * .7); f.addColorStop(0, "rgba(255,255,255," + fl + ")"); f.addColorStop(.25, "rgba(160,200,255," + .8 * fl + ")"); f.addColorStop(1, "rgba(80,140,255,0)");
      wpx.fillStyle = f; wpx.beginPath(); wpx.arc(0, 0, W * .7, 0, Math.PI * 2); wpx.fill(); wpx.restore();
      const b = wpx.createRadialGradient(cx, cy, 0, cx, cy, R * .5); b.addColorStop(0, "rgba(255,255,255," + fl + ")"); b.addColorStop(.3, "rgba(190,215,255," + .5 * fl + ")"); b.addColorStop(1, "rgba(120,170,255,0)");
      wpx.fillStyle = b; wpx.fillRect(0, 0, W, H);
      wpx.fillStyle = "rgba(235,242,255," + .4 * fl * fl + ")"; wpx.fillRect(0, 0, W, H); }
  }

  // Headings for each leg of the route, as flown on the map (degrees true)
  const HDG_LEGS = [[0, 125], [COAST_IN, 83], [TURN, 5], [TURN2, 160]];   // St Richard's to Middleton-on-Sea SE; along the coast just N of E; Brighton north to the viaduct; back SSE to the Princess Royal
  const angDiff = (a, b) => ((a - b + 540) % 360) - 180;
  function trueHdg(d, lap) {
    let h = lap < 0 ? 15 : 160;   // first time in from the sea, heading NNE for Chichester; later laps start from the Princess Royal
    for (const [at, to] of HDG_LEGS) h += angDiff(to, h) * sm((d - at + ARC / 2) / ARC);
    return h;
  }
  let blurOn = false, hdgS = 260, altFlashAt = -9e9, hW = 0, hH = 0, hD = 1, gF = 1, gMax = 1, gamS = 0, pyPrev = null, vsS = 0;
  function hudText(t, x, y, size, al, col, w) { hx.font = (w || 700) + " " + size + "px ui-monospace,Consolas,'Courier New',monospace"; hx.textAlign = al || "left"; hx.fillStyle = col || HUDC; hx.fillText(t, x, y); }
  function drawHud(dt) {
    const w = stage.clientWidth, h = stage.clientHeight, d = Math.min(2, window.devicePixelRatio || 1);
    if (w !== hW || h !== hH || d !== hD) { hW = w; hH = h; hD = d; hudCv.width = Math.round(w * d); hudCv.height = Math.round(h * d); }
    hx.setTransform(hD, 0, 0, hD, 0, 0); hx.clearRect(0, 0, w, h);
    if (!running || w < 600) { pyPrev = null; return; }
    hx.save(); hx.shadowColor = "rgba(0,0,0,.75)"; hx.shadowBlur = 3; hx.strokeStyle = HUDC; hx.lineWidth = 1.6; hx.textBaseline = "middle";
    // the numbers: the same speed (knots) and altitude (feet) as the cockpit instruments
    const kt = speed * 15, ft = py * 120, vy = ty - py, vx = tx - px;
    const bankRad = (robot.rotation.z + player.rotation.z) * 1.4 + trickG.rotation.z, bankDeg = bankRad * 180 / Math.PI;
    // real compass headings: runway Two-Six on the ground, then each leg of the route as it lies on the map, swinging
    // smoothly through the turns (and through the climb-out turn after take-off)
    let want;
    if (tko) want = 260 - player.rotation.y * 180 / Math.PI;   // on the taxiway Santa faces the runway (170), then lines up on 260
    else if (tut) want = 260;
    else { const lap = dist < 0 ? -1 : Math.floor(dist / LAP), ld = dist < 0 ? dist : dist - lap * LAP; want = trueHdg(ld, lap) + vx * 3; }
    hdgS += angDiff(want, hdgS) * Math.min(1, dt * (tko ? 8 : 1.4));
    const hdg = ((hdgS % 360) + 360) % 360;
    // climb rate -> flight path angle (pitch); how fast that angle changes at this speed, plus the bank, gives the G load
    if (pyPrev === null) pyPrev = py; const vs = dt > 0 ? (py - pyPrev) / dt : 0; pyPrev = py; vsS += (vs * 120 * 60 - vsS) * Math.min(1, dt * 3);
    const gam = Math.atan2(vsS / 60, Math.max(1, kt * 1.688)), gRate = dt > 0 ? (gam - gamS) / dt : 0; gamS += (gam - gamS) * Math.min(1, dt * 4);
    const pitchDeg = Math.max(-30, Math.min(30, gamS * 180 / Math.PI));
    const gT = Math.cos(gamS) / Math.max(.3, Math.cos(Math.max(-1.25, Math.min(1.25, bankRad)))) + Math.max(-2.5, Math.min(6.5, kt * .514 * gRate / 9.81 * .35)) + (trick > 0 ? 2.5 : 0);
    gF += ((tko ? Math.max(.95, Math.min(1.4, gT)) : gT) - gF) * Math.min(1, dt * 2.5);   // a gentle rotation on take-off, not a fighter's pull gF = Math.max(-1.5, Math.min(9, gF)); gMax = Math.max(gMax, gF);
    const cx = w / 2, cy = h * .40, side = Math.min(w * .3, 360), tapeH = Math.min(200, h * .3);
    // compass heading tape (top centre)
    { const tw = Math.min(380, w * .34), ty0 = 104, ppd = tw / 60;
      hx.save(); hx.beginPath(); hx.rect(cx - tw / 2, ty0 - 24, tw, 44); hx.clip();
      for (let a = Math.floor((hdg - 32) / 5) * 5; a <= hdg + 32; a += 5) { const x = cx + (a - hdg) * ppd, n = ((a % 360) + 360) % 360, big = n % 10 === 0;
        hx.beginPath(); hx.moveTo(x, ty0 + 10); hx.lineTo(x, ty0 + (big ? -2 : 4)); hx.stroke();
        if (big) hudText(n % 90 === 0 ? "NESW"[n / 90] : String(n / 10).padStart(2, "0"), x, ty0 - 12, 12, "center"); }
      hx.restore();
      hx.beginPath(); hx.moveTo(cx - tw / 2, ty0 + 10); hx.lineTo(cx + tw / 2, ty0 + 10); hx.stroke();
      hx.beginPath(); hx.moveTo(cx, ty0 + 12); hx.lineTo(cx - 6, ty0 + 20); hx.lineTo(cx + 6, ty0 + 20); hx.closePath(); hx.fillStyle = HUDC; hx.fill();
      hx.strokeRect(cx - 26, ty0 + 23, 52, 20); hudText(String(Math.round(hdg) % 360).padStart(3, "0"), cx, ty0 + 33.5, 14, "center"); }
    // speed (left) and altitude (right) tapes
    function tape(x, val, step, lab, right, fmt, unit) {
      const top = cy - tapeH / 2, bw = 74, x0 = right ? x : x - bw, ppu = tapeH / (step * 6);
      hx.save(); hx.beginPath(); hx.rect(x0 - 2, top, bw + 4, tapeH); hx.clip();
      for (let v = Math.floor((val - step * 3.5) / (step / 2)) * (step / 2); v <= val + step * 3.5; v += step / 2) { if (v < 0) continue;
        const y = cy - (v - val) * ppu, major = Math.abs(v / step - Math.round(v / step)) < 1e-6, tx0 = right ? x0 : x0 + bw, dir = right ? 1 : -1;
        hx.beginPath(); hx.moveTo(tx0, y); hx.lineTo(tx0 + dir * (major ? 12 : 6), y); hx.stroke();
        if (major) hudText(fmt(v), tx0 + dir * 16, y, 12, right ? "left" : "right"); }
      hx.restore();
      hx.beginPath(); hx.moveTo(right ? x0 : x0 + bw, top); hx.lineTo(right ? x0 : x0 + bw, top + tapeH); hx.stroke();
      const bx = right ? x0 - 8 : x0 - 2, bww = bw + 10;   // the boxed current value, pointing at the tape
      const fl = right && (performance.now() - altFlashAt) < 1800 && ((performance.now() - altFlashAt) % 600) < 340;   // 3 flashes on a climb or descend instruction
      hx.fillStyle = fl ? "rgba(255,214,107,.95)" : "rgba(0,20,10,.55)"; hx.fillRect(bx, cy - 13, bww, 26); if (fl) { hx.save(); hx.strokeStyle = "#ffd66b"; hx.lineWidth = 3; hx.strokeRect(bx - 2, cy - 15, bww + 4, 30); hx.restore(); } else hx.strokeRect(bx, cy - 13, bww, 26);
      hudText(fmt(Math.max(0, val), true), right ? bx + 8 : bx + bww - 8, cy + .5, 16, right ? "left" : "right", fl ? "#1b2440" : undefined, 800);
      hudText(lab, right ? x0 : x0 + bw, top - 14, 12, right ? "left" : "right"); hudText(unit, right ? x0 : x0 + bw, top + tapeH + 14, 11, right ? "left" : "right"); }
    tape(cx - side, kt, 100, "SPD", false, (v, big) => Math.round(v).toLocaleString("en-GB"), "KT");
    tape(cx + side, ft, 500, "ALT", true, (v, big) => big ? (Math.round(v / 10) * 10).toLocaleString("en-GB") : (v / 1000).toFixed(1).replace(/\.0$/, "") + "k", "FT");
    // readouts under the tapes
    { const ly = cy + tapeH / 2 + 38, lx = cx - side - 74, rx = cx + side;
      hudText("M " + (kt / 661.5).toFixed(2), lx, ly, 14); hudText("G " + gF.toFixed(1), lx, ly + 20, 14, "left", gF > 6 ? "#ffb020" : undefined); hudText("MAX " + gMax.toFixed(1), lx, ly + 40, 12);
      hudText("PITCH " + (pitchDeg >= 0 ? "+" : "") + pitchDeg.toFixed(0) + "°", rx, ly, 14);
      hudText("BANK " + Math.abs(bankDeg).toFixed(0) + "°" + (Math.abs(bankDeg) >= 1 ? (bankDeg > 0 ? " L" : " R") : ""), rx, ly + 20, 14);
      hudText("VS " + (vsS >= 0 ? "+" : "−") + Math.abs(Math.round(vsS / 10) * 10).toLocaleString("en-GB"), rx, ly + 40, 12); }
    hx.restore();
    // presents coming up: a red target circle with a distance countdown
    for (let i = 0; i < hudT.length; i += 2) { const o = hudT[i], lz = hudT[i + 1];
      o.getWorldPosition(pv); pv.project(cam); if (pv.z > 1) continue;
      let sx = (pv.x + 1) / 2 * w, sy = (1 - pv.y) / 2 * h; const off = sx < 20 || sx > w - 20 || sy < 70 || sy > h - 20;
      sx = Math.max(30, Math.min(w - 30, sx)); sy = Math.max(80, Math.min(h - 30, sy));
      const near = i === 0, rr = Math.max(18, Math.min(64, 2600 / Math.max(lz, 1))), pul = 1 + .08 * Math.sin(performance.now() / 120);
      hx.save(); hx.shadowColor = "rgba(0,0,0,.7)"; hx.shadowBlur = 4;
      hx.strokeStyle = near ? "#ff2b2b" : "rgba(255,60,60,.75)"; hx.lineWidth = near ? 3.2 : 2;
      hx.beginPath(); hx.arc(sx, sy, rr * pul, 0, Math.PI * 2); hx.stroke();
      if (near) [0, 1, 2, 3].forEach(k => { const a = k * Math.PI / 2; hx.beginPath(); hx.moveTo(sx + Math.cos(a) * (rr * pul + 3), sy + Math.sin(a) * (rr * pul + 3)); hx.lineTo(sx + Math.cos(a) * (rr * pul + 11), sy + Math.sin(a) * (rr * pul + 11)); hx.stroke(); });
      hx.textBaseline = "middle"; hx.font = "800 " + (near ? 16 : 13) + "px ui-monospace,Consolas,monospace"; hx.textAlign = "center";
      const lab = Math.max(0, Math.round(lz)) + " m", ly2 = sy + rr * pul + (near ? 22 : 18);
      hx.lineWidth = 4; hx.strokeStyle = "rgba(0,0,0,.75)"; hx.strokeText(lab, sx, ly2); hx.fillStyle = near ? "#ff4545" : "rgba(255,110,110,.9)"; hx.fillText(lab, sx, ly2);
      if (near && !off) { hx.font = "800 11px ui-monospace,Consolas,monospace"; hx.lineWidth = 3; hx.strokeText("PRESENT", sx, sy - rr * pul - 16); hx.fillStyle = "#ff4545"; hx.fillText("PRESENT", sx, sy - rr * pul - 16); }
      hx.restore(); }
  }
  const REST = 1.45, puffEl = $("puff"), landEl = $("land"), tutEl = $("tut"), tutGo = $("tutgo"), keyEls = Array.from(root.querySelectorAll("[data-k]"));
  let speed, dist, score, hearts, boost, alive, running = false, t = 0, best = 0, nextAt, invul, shake, boosting = false, combo, tx = 0, ty = 6, px = 0, py = 6;
  try { best = +localStorage.getItem("cfbest") || 0; } catch (e) {}
  bestEl.textContent = "Best " + best;
  const heartsTxt = () => { hpEl.textContent = "\u2665".repeat(Math.max(0, hearts)) + "\u2661".repeat(Math.max(0, 3 - hearts)); };
  const ahiEl = root.querySelector(".ahi"); let lvAPrev = 0, vInstr = "";
  function altFlash() { altFlashAt = performance.now(); }   // the HUD altitude box flashes 3 times
  function showBanner(txt) { if (/climb|descend|\bdown to\b/i.test(txt) && !/\+\d/.test(txt)) altFlash(); bnEl.textContent = txt; bnEl.classList.add("on"); clearTimeout(bt); bt = setTimeout(() => bnEl.classList.remove("on"), 3000); }
  // A proper turn: the whole landscape swings 90° round as Santa banks hard and the camera leans into it, then a snow cloud
  // carries him onto the new heading. Things close by are cleared first so nothing can be hit while the view swings.
  function startTurn() { return;
    for (let i = things.length - 1; i >= 0; i--) { const o = things[i]; if (o.userData.kind !== "lm") { world.remove(o); things.splice(i, 1); } } }
  // Takeoff from the village runway (real flight only): scripted, no steering until airborne.
  let tko = null, ppi = 0, cruise = 0;   // cruise: 0 climbing to 12,000 ft, 1 reached, 2 descent done
  const PREP = [[SEA_FROM - 20, "Out over the sea"], [SEA_FROM + 500, "Keep going: Sussex is ahead"], [DESC, "Descend to 4,500 ft"], [SEA_TO - 40, "Land ahoy! The Sussex coast"], [-120, "Chichester ahead"]];
  function reset() { warp = null; warpUsed = false; warpSkip = 0; warpOpen = false; hyEl.hidden = true; tko = null; turnT = 0; tu = 0; skyYaw = 0; world.rotation.y = 0; skyG.rotation.y = 0; puffEl.style.opacity = 0; things.forEach(o => world.remove(o)); things.length = 0; speed = 28; dist = 0; score = 0; hearts = 3; boost = 1; alive = true; nextAt = 40; invul = 0; shake = 0; combo = 0; trick = 0; surge = 0; trickG.rotation.set(0, 0, 0); tx = 0; ty = 6; px = 0; py = 6; player.position.set(0, 6, 0); lapOff = 0; li = 0; lapS = 0; pi = 0; lapNo = 1; lapD = 0; ldg = null; appr = null; speed = 30; nextAt = 150; turnT = 0; pavDone = false;
    bnEl.classList.remove("on"); landEl.style.display = "none"; heartsTxt(); spawnTL(); segs.forEach(sg => setMode(sg)); }
  // The seafront terraces open up where an inland landmark should be in view (Arundel, Lancing, Shoreham).
  const VIEW = [[1040, 1260], [2320, 2540], [2680, 2900], [3560, 4100]];   // seafront terraces hidden here (from the Palace Pier through Kemp Town Santa is inland)
  // Traffic belongs to the road, not to a stretch of scenery: a car that reaches the end of its stretch carries on into the next
  // one (cars leaving behind the camera rejoin far ahead in the haze), so the road is one continuous road round every bend.
  function carHome(c, sg) { const g = sg.userData.coast.visible ? sg.userData.coast : sg.userData.inland; if (c.parent !== g) g.add(c); c.position.y = g === sg.userData.coast ? .25 : .45; c.visible = sg.userData.carsOn; }
  // Where a landmark stands across the road, the road stops short of it (both sides) and the traffic turns round there,
  // swinging across into the other lane, instead of driving through the building.
  let closures = [];
  function roadClose() {
    closures = things.filter(o => o.userData.road && o.parent).map(o => [o.position.z + o.userData.road[0], o.position.z + o.userData.road[1]]);
    const shut = z => closures.some(([a, b]) => z > a && z < b);
    for (const s of segs) { const far = !!s.userData.far;
      s.userData.inland.children.forEach(m => { if (m.userData.rd) m.visible = !shut(s.position.z + m.position.z) && !(m.userData.det && far); });
      s.userData.coast.children[0].children.forEach(m => { if (m.userData.rd) m.visible = !shut(s.position.z + m.position.z); }); }
  }
  function uTurn(c) { const u = c.userData; if (u.turn) return; const east = u.v < 0;
    u.turn = { t: 0, x0: c.position.x, x1: east ? LANE_W : LANE_E, r0: c.rotation.y, r1: c.rotation.y + Math.PI, v: east ? 15 : -12 }; }
  function traffic(dt) {
    for (const s of segs) for (const c of s.userData.cars.slice()) {
      const u = c.userData;
      if (u.turn) { const T = u.turn; T.t = Math.min(1, T.t + dt / 1.6); const e = T.t * T.t * (3 - 2 * T.t);
        c.position.x = T.x0 + (T.x1 - T.x0) * e; c.rotation.y = T.r0 + (T.r1 - T.r0) * e; c.position.z += Math.sin(T.t * Math.PI) * (u.v < 0 ? -2.5 : 2.5) * dt;
        if (T.t >= 1) { u.v = T.v; c.rotation.y = T.r1 % (Math.PI * 2); u.turn = null; } continue; }
      const nz = s.position.z + c.position.z + u.v * dt * 8;   // look a little ahead
      const blk = closures.find(([a, b]) => nz > a && nz < b);
      if (blk) { const wz = s.position.z + c.position.z; if (wz > blk[0] && wz < blk[1]) c.position.z = (u.v < 0 ? blk[1] + 1 : blk[0] - 1) - s.position.z;   // already inside (it appeared there): put it outside
        uTurn(c); continue; }
      c.position.z += u.v * dt; if (Math.abs(c.position.z) <= SEG / 2) continue;
      let wz = s.position.z + c.position.z, t = segs.find(q => Math.abs(wz - q.position.z) <= SEG / 2);
      if (!t) { wz += wz > s.position.z ? -SEG * NSEG : SEG * NSEG; t = segs.find(q => Math.abs(wz - q.position.z) <= SEG / 2); }
      if (!t) continue; s.userData.cars.splice(s.userData.cars.indexOf(c), 1); t.userData.cars.push(c); c.position.z = wz - t.position.z; carHome(c, t);
    }
  }
  // Scenery is cleared round the landmarks so nothing is buried in hills, houses or trees.
  const LMX = [[0, 1], [330, 1], [1150, 1], [2500, 1], [2850, 1], [PAV, 1], [5120, 1], [6820, 1], [VIA, 2]];   // 1: clear the left side; 2: both sides
  function applyVis(sg, fade) { const far = !!sg.userData.far, terr = sg.userData.terr, shown = [],
      f = c => { const u = c.userData; if (u.v !== undefined || u.rd || terr.indexOf(c) >= 0) return; const v = !u.hideF && !u.hideL && !u.hideT && !(u.det && far); if (v && !c.visible && fade) shown.push(c); c.visible = v; };
    sg.userData.inland.children.forEach(f); sg.userData.coast.children[0].children.forEach(f); if (shown.length) fadeIn(shown, 1.4); }
  function setMode(sg) { const d = lapD - sg.position.z, md = modeAt(d), inl = md === "in"; sg.userData.open.visible = md === "sea"; if (md === "sea") { sg.userData.coast.visible = sg.userData.inland.visible = false; return; }
    // at Christmas Village Airfield the runway stays clear: no hedges or cross roads across it
    const field = d > -PRE - 170 && d < -PRE + RWY_L + 40; sg.userData.inland.children.forEach(c => { if (c.userData.clear) c.userData.hideF = field; });
    // ...and nothing stands on taxiway Alpha or where Santa turns onto the runway: houses, trees and hills there are cleared
    const taxi = c => { if (!c.userData.clut) return; const r = d - c.position.z; c.userData.hideT = d > -PRE - 200 && d < -PRE + 200 && Math.abs(r + PRE) < 26 && c.position.x > 4 && c.position.x < TAXI_X0 + 40; };
    sg.userData.inland.children.forEach(taxi); sg.userData.coast.children[0].children.forEach(taxi);
    const m = ((d % LAP) + LAP) % LAP, open = VIEW.some(([a, b]) => m + SEG / 2 >= a && m - SEG / 2 <= b);
    sg.userData.coast.visible = !inl; sg.userData.inland.visible = inl; sg.userData.terr.forEach(t => { t.visible = !open; });
    const lm = d < -100 ? null : LMX.find(([a]) => Math.abs(m - a) < SEG / 2 + 90), clr = c => { if (c.userData.clut) c.userData.hideL = !!(lm && (lm[1] === 2 || c.position.x < 0)); };
    sg.userData.inland.children.forEach(clr); sg.userData.coast.children[0].children.forEach(clr); applyVis(sg);
    sg.userData.carsOn = d >= SEA_TO;   // no traffic at Christmas Village: the cars start on the Sussex roads
    sg.userData.cars.forEach(c => carHome(c, sg)); }
  const keys = {};
  const touchEl = $("touch");
  const keyVis = (k, v) => keyEls.forEach(el => { if (el.dataset.k === k) el.classList.toggle("on", v); });
  function setControl(k, pressed, repeat = false) {
    keys[k] = pressed;
    keyVis(k, pressed);
    if (k !== " ") return;
    if (!pressed) { boosting = false; return; }
    if (tko) {   // on the ground Space only releases the brakes; boost (and the supersonic effects) wait until Santa is airborne
      if (!tko.go && tko.said && running && !repeat) {
        tko.go = tko.t;
        AU.boost();
        bnEl.classList.remove("on");
      }
      return;
    }
    boosting = true;
  }
  on(window, "keydown", e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (k === " " || k === "enter") {
      if (!ov.hidden && e.target instanceof HTMLButtonElement && root && root.contains(e.target)) return;   // a focused button in the game itself; a button on the host page (e.g. the one that opened the game) must not swallow Enter/Space
      e.preventDefault();
      if (!ov.hidden) {
        if (!e.repeat) (!tutGo.hidden && (k === " " || $("go").hidden) ? tutGo : $("go")).click();
        return;
      }
      if (k === "enter" && tut && OPTS.canSkip) { startReal(false); return; }
    }
    if (k.startsWith("arrow")) e.preventDefault();
    if (k === "h") { if (ov.hidden && running) { e.preventDefault(); if (!e.repeat) tryWarp(); } return; }
    setControl(k, true, e.repeat);
  });
  on(window, "keyup", e => setControl(e.key.toLowerCase(), false));
  on(window, "blur", () => Object.keys(keys).forEach(k => setControl(k, false)));
  for (const button of touchEl.querySelectorAll("button")) {
    const k = button.dataset.control;
    on(button, "pointerdown", e => {
      e.preventDefault();
      button.setPointerCapture(e.pointerId);
      setControl(k, true);
    });
    for (const event of ["pointerup", "pointercancel", "lostpointercapture"]) {
      on(button, event, () => setControl(k, false));
    }
  }
  function resize() { const w = stage.clientWidth, h = stage.clientHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  on(window, "resize", resize); resize();
  // ---------- Sound (Web Audio, no files). M or the Sound button mutes; the choice is remembered. ----------
  const AU = (() => {
    let ac = null, master = null, on = true, nzb = null, wg = null, wf = null, eg = null, e1 = null, e2 = null, ef = null, sg = null, so = null, kg = null, kf = null, hg = null, ho = null, rg = null, rf = null, ag = null, af = null, abOn = false;
    try { on = localStorage.getItem("pdSound") !== "off"; } catch (e) {}
    const btn = root.querySelector(".snd"), label = () => { if (btn) btn.textContent = on ? "Sound on" : "Sound off"; };
    const noise = (dur, type, f, v, t0, q) => { if (!ac) return; const s = ac.createBufferSource(); s.buffer = nzb; const fl = ac.createBiquadFilter(); fl.type = type; fl.frequency.value = f; if (q) fl.Q.value = q; const g = ac.createGain(); const t = t0 || ac.currentTime; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(fl); fl.connect(g); g.connect(master); s.start(t, Math.random()); s.stop(t + dur + .05); };
    const tone = (f, t, d, type, v, to) => { if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(master); o.start(t); o.stop(t + d + .03); };
    const loopNoise = (type, f, q) => { const s = ac.createBufferSource(); s.buffer = nzb; s.loop = true; const fl = ac.createBiquadFilter(); fl.type = type; fl.frequency.value = f; if (q) fl.Q.value = q; const g = ac.createGain(); g.gain.value = 0; s.connect(fl); fl.connect(g); g.connect(master); s.start(); return [g, fl]; };
    const osc = (type, f) => { const o = ac.createOscillator(); o.type = type; o.frequency.value = f; o.start(); return o; };
    const set = (p, v, k) => { if (ac) p.setTargetAtTime(v, ac.currentTime, k || .08); };
    const T = () => ac.currentTime;
    // Magical sleigh sound: a soft shimmering chord (drifting through Christmassy chords) and jingling sleigh bells that quicken with speed.
    let pg = null, po = [], nb = 0, ci = -1, ct = 0;
    const PAD = [[523.25, 659.25, 783.99, 987.77], [440, 523.25, 659.25, 783.99], [349.23, 440, 523.25, 659.25], [392, 493.88, 587.33, 698.46]];
    const setup = () => {
      pg = ac.createGain(); pg.gain.value = 0; const pf = ac.createBiquadFilter(); pf.type = "lowpass"; pf.frequency.value = 2600; pf.connect(pg); pg.connect(master);
      const trem = osc("sine", .23), tg = ac.createGain(); tg.gain.value = .25; trem.connect(tg);
      PAD[0].forEach(f => [1, 1.0035].forEach(d => { const o = osc("sine", f * d), g = ac.createGain(); g.gain.value = .25; tg.connect(g.gain); o.connect(g); g.connect(pf); o.d = d; po.push(o); })); };
    const bell = (f, t, v) => { tone(f, t, .32, "sine", v); tone(f * 2.76, t, .14, "sine", v * .45); tone(f * 5.4, t, .06, "sine", v * .25); noise(.035, "highpass", 7500, v * .5, t); };
    const api = {
      init() { if (ac) { try { ac.resume(); } catch (e) {} return; }
        try { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = on ? .55 : 0; master.connect(ac.destination);
          nzb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = nzb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
          [wg, wf] = loopNoise("bandpass", 600, .7); setup(); label(); } catch (e) { ac = null; } },
      toggle() { on = !on; try { localStorage.setItem("pdSound", on ? "on" : "off"); } catch (e) {} if (master) set(master.gain, on ? .55 : 0, .02); label(); },
      close() { try { if (ac) ac.close(); } catch (e) {} ac = null; },
      get ok() { return !!ac; }, tone, noise, set, T, label,
      nodes: () => ({ ac, master, wg, wf }), osc, loopNoise
    };
        Object.assign(api, {
      fly(sp, bo, run) { if (!ac) return; const k = run ? 1 : 0, t = T();
        set(wg.gain, k * (.035 + sp * .0012 + (bo ? .03 : 0)), .2); set(wf.frequency, 1300 + sp * 18 + (bo ? 700 : 0), .25);
        set(pg.gain, k * (bo ? .075 : .045), .5);
        if (t > ct) { ci = (ci + 1) % PAD.length; ct = t + 5; po.forEach((o, i) => o.frequency.setTargetAtTime(PAD[ci][i >> 1] * o.d, t, .6)); }
        if (k && t >= nb) { const n = bo ? 3 : 2; for (let i = 0; i < n; i++) bell(2400 + Math.random() * 1900, t + .02 + i * .04 + Math.random() * .02, bo ? .05 : .035);
          nb = t + Math.max(.09, (bo ? .11 : .28) - sp * .003) + Math.random() * .06; } },
      ring(c) { if (!ac) return; const t = T(), f = 523 * Math.pow(2, Math.min(c, 12) / 12 * .9); tone(f, t, .18, "triangle", .16); tone(f * 1.5, t + .07, .22, "triangle", .14); noise(.12, "highpass", 5000, .04, t); },
      miss() { if (ac) tone(260, T(), .2, "triangle", .07, 150); },
      gold() { if (!ac) return; const t = T(); [1047, 1319, 1568, 2093, 2637, 3136].forEach((f, i) => bell(f, t + i * .06, .09)); noise(.6, "highpass", 6000, .04, t); },
      cap() { if (!ac) return; const t = T(); bell(1760, t, .1); bell(2637, t + .07, .09); },
      heart() { if (ac) [659, 880, 1175].forEach((f, i) => tone(f, T() + i * .09, .18, "sine", .16)); },
      bonus() { if (!ac) return; const t = T(); [1568, 1976, 2349, 3136].forEach((f, i) => bell(f, t + i * .05, .08)); },
      boom() { if (!ac) return; const t = T(); tone(62, t, .7, "sine", .55, 28); tone(110, t, .25, "triangle", .25, 45); noise(.9, "lowpass", 380, .7, t); noise(.18, "bandpass", 1400, .3, t, .8); noise(.5, "lowpass", 900, .25, t + .09); },   // sonic boom: a double thump and a rolling rumble
      boost() { if (!ac) return; const t = T();   // magic sparkle: a rising twinkle of bells over a soft whoosh
        [1047, 1319, 1568, 2093, 2637, 3136, 4186].forEach((f, i) => bell(f, t + i * .045, .06));
        const o = ac.createBufferSource(); o.buffer = nzb; const fl = ac.createBiquadFilter(); fl.type = "bandpass"; fl.Q.value = 2; fl.frequency.setValueAtTime(1500, t); fl.frequency.exponentialRampToValueAtTime(6000, t + .5);
        const g = ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.12, t + .12); g.gain.exponentialRampToValueAtTime(.0001, t + .7); o.connect(fl); fl.connect(g); g.connect(master); o.start(t, Math.random()); o.stop(t + .75); },
      hit() { if (!ac) return; const t = T(); noise(.3, "lowpass", 700, .25, t); tone(180, t, .35, "triangle", .2, 70); },
      warp() { if (!ac) return; const t = T();   // the jump: a deep hum winding up, then a bright "whoom" as Santa goes (at the flash)
        tone(55, t, .75, "sawtooth", .07, 240); tone(110, t, .75, "sine", .08, 480);
        const o = ac.createBufferSource(); o.buffer = nzb; const fl = ac.createBiquadFilter(); fl.type = "bandpass"; fl.Q.value = 4; fl.frequency.setValueAtTime(400, t); fl.frequency.exponentialRampToValueAtTime(3800, t + .7);
        const g = ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.12, t + .65); g.gain.exponentialRampToValueAtTime(.0001, t + .95); o.connect(fl); fl.connect(g); g.connect(master); o.start(t); o.stop(t + 1);
        tone(900, t + .68, .55, "sine", .22, 90); noise(.7, "lowpass", 1600, .35, t + .68); bell(2637, t + .7, .05); bell(3520, t + .74, .04); },
      warpOut() { if (!ac) return; const t = T();   // dropping out: a falling "whoom" and a soft shimmer
        tone(420, t, .45, "sine", .2, 70); noise(.45, "lowpass", 900, .28, t); [2093, 1568, 1319].forEach((f, i) => bell(f, t + .08 + i * .05, .05)); },
      alert() { if (!ac) return; const t = T(); [523, 659, 784].forEach((f, i) => tone(f, t + i * .12, .5, "sine", .14)); },
      // cockpit warning beeps: terrain = fast, high double beep; too low = slower single beep
      terrain() { if (!ac) return; const t = T(); [0, .13].forEach(d => tone(1250, t + d, .09, "square", .07)); },
      low() { if (!ac) return; const t = T(); tone(880, t, .16, "square", .06); },
      over() { if (ac) [392, 330, 262, 196].forEach((f, i) => tone(f, T() + i * .18, .3, "triangle", .14)); }
    });
    label(); return api;
  })();
  if (root.querySelector(".snd")) on(root.querySelector(".snd"), "click", () => AU.toggle());
  on(window, "keydown", e => { if (e.key && e.key.toLowerCase() === "m" && !e.ctrlKey && !e.metaKey && !e.altKey) AU.toggle(); });
  let boWas = false;

  function hurt() {
    if (invul > 0 || trick > 0 || ldg || turnT > 0 || tko) return;   // nothing can hurt Santa mid-turn
    if (tut) { AU.hit(); invul = 1; shake = .4; showBanner("Ouch! In the real flight that costs a heart"); return; }
    AU.hit(); hearts--; invul = 1.6; shake = .5; combo = 0; heartsTxt();
    if (hearts <= 0) gameOver("", "Santa needs a cup of tea.");
  }
  // The end of a flight: out of hearts, or the 5-minute game clock running out. The page's clock stops either way.
  function gameOver(head, why) { alive = false; AU.over(); const total = score; if (total > best) { best = total; try { localStorage.setItem("cfbest", best); } catch (e) {} bestEl.textContent = "Best " + best; }
      ov.querySelector("h2").textContent = head + "Score " + total.toLocaleString("en-GB"); ov.querySelector(".sub").innerHTML = Math.floor(Math.max(0, dist + PRE)) + " m flown. " + why + "<br><b class=\"fun\">Just for fun · not scored</b>"; $("go").textContent = "Fly again (Enter)"; $("go").hidden = false; $("go").classList.remove("ghost"); tutGo.hidden = true; landEl.style.display = "none"; ov.hidden = false; $("board").innerHTML = "";
      if (total > 0 && typeof sb !== "undefined") { try { Promise.resolve(sb.rpc("submit_coast_score", { p_score: total, p_metres: Math.floor(Math.max(0, dist + PRE)) })).then(() => { if (!dead) loadBoard(); }).catch(() => {}); } catch (e) {} } else loadBoard();  try { window.__xmasGameEnded && window.__xmasGameEnded("flight"); } catch (e) {} }
  function timeUp() { if (running && alive && !tut && !dead) gameOver("Time's up! ", "Five minutes of flying: well done."); }
  function burst() {
    if (sparks) { scene.remove(sparks.p); }
    const n = 90, pos = new Float32Array(n * 3), vel = []; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, b = Math.random() * 3.14 - 1.57, sp = 4 + Math.random() * 9; vel.push([Math.cos(a) * Math.cos(b) * sp, Math.sin(b) * sp, Math.sin(a) * Math.cos(b) * sp]); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const p = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffd34d, size: .5, transparent: true, opacity: 1, depthWrite: false })); p.frustumCulled = false; p.position.copy(player.position); scene.add(p); sparks = { p, vel, age: 0 };
  }
  // Golden wreath: a 360-degree aileron roll about the direction of flight, plus a speed surge
  function startTrick() { AU.gold(); trick = 1.1; rollDir = tx - px > .3 ? -1 : 1; surge = appr ? 0 : 3.2; boost = 1; shake = .2; bonus = (bonus || 0) + 50; if (!appr) flameMats.forEach(m => m.color.set(0xffc928)); burst(); showBanner("Aileron roll +50"); }
  // ---------- Tutorial (practice flight before the real one; nothing is scored) ----------
  const STEER = ["a", "d", "arrowleft", "arrowright"], PITCH = ["w", "s", "arrowup", "arrowdown"];
  const TUT = [
    { txt: "Steer left and right with the touch arrows or \u2190 \u2192 or A D", keys: STEER, need: { l: .45, r: .45 } },
    { txt: "Use Climb or Dive on touch. On the keyboard, S or ↓ climbs and W or ↑ dives.", keys: PITCH, need: { u: .45, d: .45 } },
    { txt: "Hold Space or the Boost button", keys: [" "], need: { b: 1 } },
    { txt: "Fly through the wreath", keys: STEER.concat(PITCH), spawn: "ring" },
    { txt: "Golden wreath: aileron roll and a speed surge", keys: STEER.concat(PITCH), spawn: "gold" },
    { txt: "Dodge pylons and gulls. Amber ALTITUDE: below 400 ft, flashing TOO LOW below 275 ft. Red TERRAIN AHEAD, PULL UP: about to hit something", keys: STEER.concat(PITCH), spawn: "hazard", wait: 5 },
    { txt: "Tutorial complete. Real flight starting\u2026", keys: [], wait: 2.2, end: true }
  ];
  function tutEnter(i) {
    tut.i = i; tut.t = 0; tut.l = tut.r = tut.u = tut.d = tut.b = 0; tut.retry = 0; tut.after = 0; const st = TUT[i];
    $("tstep").textContent = i < TUT.length - 1 ? "Tutorial \u00b7 step " + (i + 1) + " of " + (TUT.length - 1) : "Tutorial"; $("ttxt").textContent = st.txt; $("tbar").style.width = "0%";
    keyEls.forEach(el => el.classList.toggle("hl", st.keys.indexOf(el.dataset.k) >= 0));
    if (st.spawn === "ring") add(ring(), rnd(-6, 6), rnd(5, 9), -150).userData.tut = true;
    else if (st.spawn === "gold") add(goldRing(), rnd(-5, 5), rnd(6, 9), -150).userData.tut = true;
    else if (st.spawn === "hazard") { const gap = 1 + Math.floor(Math.random() * 4); for (let k = 0; k < 6; k++) if (k !== gap) add(pylon(11), -12.5 + k * 5, 0, -170); for (let k = 0; k < 3; k++) add(gull(), rnd(-12, 12), rnd(4, 10), -260 - k * 10); }
  }
  const tutNext = () => { $("tbar").style.width = "100%"; if (tut) tut.after = .5; };
  const tutRetry = msg => { showBanner(msg || "Missed. Have another go"); if (tut) tut.retry = .7; };
  function tutTick(dt, kx, ky) {
    const st = TUT[tut.i]; tut.t += dt;
    if (tut.after > 0) { tut.after -= dt; if (tut.after <= 0) { if (tut.i + 1 < TUT.length) tutEnter(tut.i + 1); } return; }
    if (tut.retry > 0) { tut.retry -= dt; if (tut.retry <= 0) tutEnter(tut.i); return; }
    if (st.need) { if (kx < 0) tut.l += dt; if (kx > 0) tut.r += dt; if (ky > 0) tut.u += dt; if (ky < 0) tut.d += dt; if (boosting) tut.b += dt;
      let f = 0, n = 0; for (const k in st.need) { f += Math.min(1, tut[k] / st.need[k]); n++; } $("tbar").style.width = Math.round(f / n * 100) + "%"; if (f / n >= 1) tutNext(); }
    else if (st.wait) { $("tbar").style.width = Math.min(100, tut.t / st.wait * 100) + "%"; if (tut.t >= st.wait) { if (st.end) { try { OPTS.onTutorialDone && OPTS.onTutorialDone(); } catch (e) {} startReal(true); } else tutNext(); } }
  }
  let last = performance.now(), lapD = 0, locNow = "";
  function frame(now) {
    if (dead) return; raf = requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt;
    const run = running && alive;
    touchEl.hidden = !run;
    let wv = 0;   // extra speed while fast-forwarding through hyperspace
    if (warp && run) { warp.t += dt;
      if (warp.ph === "in" && warp.t >= .7) { warp.ph = "tun"; warp.t = 0; warp.from = lapD; }
      else if (warp.ph === "tun") { const rem = WARP_DEST() - lapD, step = Math.max(0, Math.min(rem, (WARP_DEST() - warp.from) / 1.3 * dt)); wv = step / dt;
        if (rem - step <= .5 && warp.t >= 1.2) { warp.ph = "out"; warp.t = 0; warp.arrive = true; } }
      else if (warp.ph === "out" && warp.t >= .8) warp = null; }
    if (run) {
      const kx = (keys.arrowright || keys.d ? 1 : 0) - (keys.arrowleft || keys.a ? 1 : 0), ky = (keys.arrowdown || keys.s ? 1 : 0) - (keys.arrowup || keys.w ? 1 : 0);   // like a plane joystick: down/S climbs, up/W dives
      if ((kx || ky) && !ldg && !tko) { tx = Math.max(-BX, Math.min(BX, tx + kx * dt * 20)); ty = Math.max(BYMIN, Math.min(ceil(), ty + ky * dt * 11)); }
      if (ty > ceil()) ty = Math.max(ceil(), ty - dt * 4);   // above the glide slope: eased gently down onto it
      if (!tut && lapD >= DESC && lapD < GLIDE_END && ty > ceil() - .1) ty = ceil();   // on the slope: ride it down (the slope itself is gentle)
      let target = 30 + Math.min(22, Math.max(0, dist) / 60);
      if (tko) {
        // Hold on the runway until the tower clears Santa; the player presses SPACE once to go. Then roll, lift off and climb,
        // "you're airborne", and hand over control.
        tko.t += dt;
        if (!tko.go && tko.tx < TAXI_A + TAXI_B) {
          // Taxi: along taxiway Alpha to the runway, then a right turn onto the centreline, lined up for runway Two-Six
          if (tko.tx === 0) showBanner("Tower to Santa, taxi to runway Two-Six via Alpha. Line up and wait.");
          tko.tx += dt; let x, yaw;
          if (tko.tx <= TAXI_A) { const u = tko.tx / TAXI_A, e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; x = TAXI_X0 - (TAXI_X0 - TAXI_R) * e; yaw = Math.PI / 2; speed = 0; }
          else { const u = Math.min(1, (tko.tx - TAXI_A) / TAXI_B), th = u * Math.PI / 2; x = TAXI_R - TAXI_R * Math.sin(th); yaw = Math.PI / 2 - th; speed = TAXI_R * Math.sin(th) * (Math.PI / 2) / TAXI_B; }
          if (tko.tx >= TAXI_A + TAXI_B) { x = 0; yaw = 0; speed = 0; }
          tx = px = x; ty = py = 1.45; player.rotation.y = yaw;
        } else if (!tko.go) {
          speed = 0; ty = 1.45; tx = 0; player.rotation.y = 0; tko.hold += dt;
          if (tko.hold > .8 && !tko.said) { tko.said = true; clearTimeout(bt); bnEl.classList.add("on");
            bnEl.innerHTML = "Tower to Santa, runway Two-Six, cleared for immediate takeoff.<br><small style='display:block;text-align:center;margin-top:6px;font-size:.72em;opacity:.9;animation:cfPulse 1s ease-in-out infinite'>Press Space or tap Boost to take off</small>"; }
        } else {
          const T = tko.t - tko.go;
          speed = Math.min(34, T * 9);
          const up = Math.max(0, Math.min(1, (T - 2.8) / 2.6)), e = up * up * (3 - 2 * up); ty = 1.45 + e * 5.8; tx = 0;
          if (T > 5.6) { tko = null; ty = py; nextAt = 60; showBanner("Tower to Santa, you\u2019re airborne. Merry Christmas!"); AU.bonus();
            const after = tut ? "You have control" : "You have control \u00b7 climb to 12,000 ft"; setTimeout(() => { if (running && alive && !dead) showBanner(after); }, 3200); }
        }
      } else if (ldg) {
        // touchdown: stop on the pad, deliver, then lift straight up before flying on
        ldg.t += dt;
        if (ldg.stage === "stop") { ty = ldg.y + 1.05; tx += (ldg.cx - tx) * Math.min(1, dt * 3); speed = Math.max(0, speed - dt * 40);
          if (speed <= 0) { ldg.stage = "hold"; ldg.t = 0; AU.bonus(); if (ldg.pts) bonus = (bonus || 0) + ldg.pts; showBanner(tut ? "Lovely landing!" : "Landed on " + ldg.name + " +" + ldg.pts + " \u00b7 presents delivered"); } }
        else if (ldg.stage === "hold") { speed = 0; if (ldg.t > (tut ? 1 : 1.6)) { ldg.stage = "lift"; ldg.t = 0; ty = ldg.y + 6.5; invul = Math.max(invul, 1.6); AU.boost(); } }
        else { speed = 0; if (ldg.t > .6) { const was = ldg; ldg = null; if (tut && was.tut) tutNext(); } }
      } else {
        if (appr) { target = 24; surge = 0; } else if (surge > 0) { target += 34; surge -= dt; if (surge <= 0) flameMats.forEach(m => m.color.set(0xffe08a)); }
        if (!appr && surge <= 0) { if (boosting && boost > 0) { target += 22; boost = Math.max(0, boost - dt * .3); } else if (!boosting) boost = Math.min(1, boost + dt * .03); }
        speed += (target - speed) * Math.min(1, dt * (appr ? 2.5 : 1.5));
      }
      if (tut) { if (!tko) { if (tut.pending) { tut.pending = false; tutEl.hidden = false; tutEnter(0); } else tutTick(dt, kx, ky); } scEl.textContent = "Practice"; }
      else {
        dist += (speed + wv) * dt; nextAt -= speed * dt; lapD = dist - lapOff; warpSkip += wv * dt;
        if (warp && warp.arrive) { warp.arrive = false; clearAhead();   // out of the wormhole near the coast, on the glide slope down to 4,500 ft
          ty = py = Math.min(py, ceilAt(lapD) - 3); if (cruise === 0) cruise = 1; while (ppi < PREP.length && PREP[ppi][0] <= lapD) ppi++;
          invul = Math.min(invul, 1.2); shake = Math.max(shake, .3); try { AU.warpOut(); } catch (e) {} showBanner("Out of hyperspace! Sussex is ahead: descend to 4,500 ft"); }
        { const ok = canWarp(); if (ok && !warpOpen) { warpOpen = true; try { AU.bonus(); } catch (e) {} } hyEl.hidden = !ok; }
        if (lapD >= LAP) { lapOff += LAP; lapD -= LAP; pi = 0; lapNo++; skyYaw = 0; skyG.rotation.y = 0; }
        spawnTL();
        while (pi < PASS.length && lapD >= PASS[pi].at) { const p = PASS[pi++]; if (p.turn) startTurn(); showBanner((lapNo === 1 && p.text1 || p.text) + (p.at === 0 && lapNo > 1 ? " \u00b7 lap " + lapNo : "")); if (p.bonus) bonus = (bonus || 0) + p.bonus; }
        if (nextAt <= 0 && turnT <= 0 && !tko && !warp) { spawn(lapD); nextAt = 38 + Math.random() * 16 - Math.min(16, dist / 150); }
        let ln = LOC[0][1]; LOC.forEach(l => { if (lapD >= l[0]) ln = l[1]; }); if (lapD < 0) ln = lapD < SEA_FROM ? "Christmas Village" : lapD < SEA_TO ? "Over the sea" : "Sussex coast, near Chichester";
        while (ppi < PREP.length && lapD >= PREP[ppi][0]) { const m = PREP[ppi++][1]; if (!warp) showBanner(m); }   // nothing announced mid-wormhole
        if (!tko && cruise === 0 && py * 120 >= 11900) { cruise = 1; bonus = (bonus || 0) + 100; AU.bonus(); showBanner("Cruising at 12,000 ft +100"); }
        if (cruise < 2 && lapD >= DESC && lapD < SEA_TO && py <= MAXR + .2) { cruise = 2; bonus = (bonus || 0) + 100; AU.bonus(); showBanner("Down to 4,500 ft for the coast +100"); } if (ln !== locNow) { locNow = ln; locEl.textContent = ln; }
        rdot.style.left = (Math.max(0, lapD) / LAP * 100) + "%";
        score = Math.floor(Math.max(0, dist + PRE - warpSkip) / 4) + (bonus || 0); scEl.textContent = score; alEl.textContent = Math.floor(Math.max(0, dist + PRE));
      }
      // landing guidance
      if (appr && !ldg) { const p = appr.p, cx = appr.o.position.x + (p.x0 + p.x1) / 2, ex = cx - px, ey = p.y + 1.4 - py;
        const arr = [ex < -1.5 ? "\u2190 LEFT" : ex > 1.5 ? "RIGHT \u2192" : "", ey < -.8 ? "DESCEND: \u2191/W" : ey > 1.6 ? "CLIMB: \u2193/S" : ""].filter(Boolean).join(" \u00b7 ");
        { const vi = ey < -.8 ? "d" : ey > 1.6 ? "c" : ""; if (vi && vi !== vInstr) altFlash(); vInstr = vi; }
        landEl.innerHTML = "LAND ON " + esc(p.name).toUpperCase() + "<em>" + (arr || "\u2713") + "</em>"; landEl.style.display = "block"; }
      else if (ldg) { landEl.innerHTML = ldg.stage === "lift" ? "TAKE OFF" : "TOUCHDOWN"; landEl.style.display = "block"; }
      else landEl.style.display = "none";
    }
    const mv = (run ? speed : running ? Math.max(0, speed - dt * 40) : 0) + wv;
    boEl.style.width = Math.round(boost * 100) + "%";
    segs.forEach(s => { s.position.z += mv * dt; while (s.position.z > 40 + SEG) { s.position.z -= SEG * NSEG; setMode(s); }
      const far = s.position.z < -DET_NEAR; if (far !== s.userData.far) { s.userData.far = far; applyVis(s, true); } });   // detail fades in as a stretch comes closer
    roadClose(); traffic(dt);
    { const hi = running && !tut && py * 120 > 12000; jetG.visible = hi; const far = py > 80 ? 860 : 260; if (cam.far !== far) { cam.far = far; cam.updateProjectionMatrix(); }
      if (hi) jets.forEach(j => { const u = j.userData; if (u.v === undefined) jetPlace(j, true); j.position.x += Math.cos(j.rotation.y) * u.v * dt; j.position.z -= Math.sin(j.rotation.y) * u.v * dt; j.position.z += mv * dt * .12; j.position.y = JETY;
        u.lights.forEach(l => { l.visible = Math.floor(t * 1.6 + j.id) % 2 === 0; }); if (Math.abs(j.position.x) > 540 || j.position.z > -420) jetPlace(j, false); }); }
    clouds.forEach(c => { c.position.z += mv * dt * .5; if (c.position.z > 40) { c.position.z = -280; c.position.x = (Math.random() - .5) * 220; } });
    seaT.offset.y += mv * dt / 11.25;
    // player
    px += (tx - px) * Math.min(1, dt * 7); py += (ty - py) * Math.min(1, dt * 7); const quietW = !!(appr || ldg || turnT > 0 || tko), pre = !tut && lapD < SEA_TO;
    const lvA = quietW ? 0 : py < 2.3 ? 2 : py < 3.34 ? 1 : (!tut && lapD >= DESC && py > ceil() + 3) ? 4 : (pre && cruise === 0 && lapD < DESC) ? 3 : 0;
    if ((lvA === 3 || lvA === 4) && lvA !== lvAPrev && running) altFlash(); lvAPrev = lvA;
    gpws(dt, !quietW && terrainAhead(), lvA, running && alive);
    const vx = (tx - px), vy = (ty - py);
    player.position.set(px, py + (ldg || !running ? 0 : Math.sin(t * 3) * .12), 0);
    // turns are real bends in the route (see bend): Santa banks and the camera leans as the road curves round
    const turnK = tut ? 0 : Math.min(1, (Hd(dist + 16) - Hd(dist + 14)) / 2 / PEAK);
    skyG.rotation.y = tut ? 0 : -Hd(dist);   // the sky, moon and stars stay put while Santa's heading changes
    const bk = Math.max(-.6, Math.min(.6, -vx * .22));   // Santa and the sleigh lean into each turn
    robot.rotation.z = bk * .6 + turnK * 1.05; player.rotation.x = vy * .05; player.rotation.z = bk;
    // artificial horizon: the horizon turns against the sleigh's bank (and spins with the aileron roll) and drops as the nose rises
    { const bankDeg = ((robot.rotation.z + player.rotation.z) * 1.4 + trickG.rotation.z) * 180 / Math.PI, pitchDeg = Math.max(-25, Math.min(25, vy * 2.6));   // bank and climb exaggerated so they read clearly
      ahG.setAttribute("transform", "rotate(" + bankDeg.toFixed(1) + ") translate(0 " + (pitchDeg * 1.2).toFixed(1) + ")");
      }
    { const k = .55 + .45 * Math.abs(Math.sin(t * 3)); mEdgeL.color.setRGB(1, .84 * k + .1, .42 * k); }   // airfield lights pulse
    if (rwyFx.ploughs.length) {
      rwyFx.beacons.forEach((b, i) => { b.visible = Math.floor(t * 4 + i) % 2 === 0; });
      const r = Math.floor(t * 18) % (rwyFx.rabbit.length + 4); rwyFx.rabbit.forEach((l, i) => { l.visible = rwyFx.rabbit.length - 1 - i === r; });
      rwyFx.ploughs.forEach(v => { const u = v.userData; v.position.z -= u.dir * dt * 4; if (Math.abs(v.position.z - u.z0) > 70) { u.dir = -u.dir; v.rotation.y = u.dir > 0 ? 0 : Math.PI; } });
      rwyFx.chutes.forEach(ch => { const u = ch.userData.truck.userData; ch.scale.x = u.k * (u.dir > 0 ? 1 : -1); });   // local +x points outward, whichever way the truck faces
      rwyFx.spray.forEach(f => { const ph = (f.userData.ph + t * .7) % 1; f.position.set(1.8 + ph * 9, 3.2 + ph * 5 - ph * ph * 9, -3.6 - ph * 2); f.scale.setScalar(1 - ph * .5); });
    }
    snow.visible = tut ? false : lapD >= SEA_TO - 40;   // the snowfall begins as Santa reaches the Sussex coast
    runFades(dt);
    radEl.style.display = running ? "block" : "none"; if (running) drawRadar(dt);
    flirOn = null; if (running && !tko) { let best = 261; for (const o of things) { if (o.userData.kind !== "cap") continue; const lz = -o.position.z; if (lz > 6 && lz < best) { best = lz; flirOn = o; } } }
    // presents for the HUD target circles, nearest first (taken here, before the route is bent for drawing)
    { const tl = []; if (running) for (const o of things) { if (o.userData.kind !== "cap" || !o.visible) continue; const lz = -o.position.z; if (lz > 2 && lz < TGT) tl.push([lz, o]); }
      tl.sort((a, b) => a[0] - b[0]); hudT.length = 0; tl.forEach(([lz, o]) => hudT.push(o, lz)); }
    flirEl.style.display = flirOn ? "block" : "none"; if (flirOn) flirEl.querySelector(".fr").textContent = "RNG " + Math.round(-flirOn.position.z) + " M";
    skyG.position.y = Math.max(0, py - 12);   // the sky, moon and stars stay above Santa however high he flies
    scene.fog.far = 250 + Math.max(0, py - 30) * .8; scene.fog.near = 70 + Math.max(0, py - 30) * .3;
    { const overSea = !tut && lapD > SEA_FROM - 60 && lapD < SEA_TO - 40; if (base.material !== (overSea ? sea.material : mLand)) base.material = overSea ? sea.material : mLand; }   // open water to the horizon over the sea if (cam.far < scene.fog.far + 20) { cam.far = scene.fog.far + 20; cam.updateProjectionMatrix(); }
    head.rotation.y = Math.sin(t * .9) * .12; head.rotation.x = Math.sin(t * 1.3) * .06;
    // Flying gallop, all four legs in one stride cycle: the front legs reach forward while the hind legs stretch back
    // (extended), then both pairs gather under the body. Each leg folds at its joint as it swings back into place:
    // front knees fold backwards, hind hocks fold forwards, like a real deer. Left and right are slightly out of step
    // (hind left, hind right, then front left, front right), and the body rocks gently with the stride.
    { const ph = t * (boosting && boost > 0 && run ? 9.5 : 7), gait = (lg, front, o) => { const p = ph + o, sw = Math.sin(p), c = Math.cos(p);
        if (front) { lg.up.rotation.x = .62 + .62 * sw; lg.el.rotation.x = -(.2 + 1.15 * Math.max(0, c)); }
        else { lg.up.rotation.x = -.6 - .55 * sw; lg.el.rotation.x = .3 + 1.05 * Math.max(0, -c); } };
      gait(hL, false, 0); gait(hR, false, -.45); gait(aL, true, -.25); gait(aR, true, -.7);
      deer.rotation.x = Math.sin(ph - .4) * .07; deer.position.y = .1 + Math.cos(ph * 2) * .035; }
    const bo = (surge > 0 || (boosting && boost > 0)) && run && !tko; AU.fly(Math.min(mv, 90), bo, run); if (bo && !boWas) AU.boost(); boWas = bo; vapour.update(dt, bo, t);
    if (bo) shake = Math.max(shake, .1);   // boosting: a gentle, steady buffet...
    if (bo !== blurOn) { blurOn = bo; renderer.domElement.style.filter = bo ? "blur(.6px)" : ""; }   // ...and the view blurs ever so slightly (the HUD stays sharp)
    flames.forEach((f, i) => { const k = (bo ? 1.7 : 1) * (1 + Math.sin(t * 40 + i) * .12 + Math.random() * .1); f.scale.set(1, k, 1); }); jetL.intensity = (bo ? 2.6 : 1.4) + Math.random() * .4;
    if (trick > 0) { trick = Math.max(0, trick - dt); const k = 1 - trick / 1.1, e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      trickG.rotation.set(0, 0, rollDir * Math.PI * 2 * e); if (trick === 0) trickG.rotation.set(0, 0, 0); }
    if (sparks) { sparks.age += dt; const pa = sparks.p.geometry.attributes.position.array; sparks.vel.forEach((v, i) => { pa[i * 3] += v[0] * dt; pa[i * 3 + 1] += v[1] * dt; pa[i * 3 + 2] += v[2] * dt + mv * dt; v[1] -= 6 * dt; }); sparks.p.geometry.attributes.position.needsUpdate = true; sparks.p.material.opacity = Math.max(0, 1 - sparks.age); if (sparks.age >= 1) { scene.remove(sparks.p); sparks = null; } }
    if (!alive) { player.rotation.z += dt * 4; player.position.y = Math.max(.8, player.position.y - dt * 8); }
    invul = Math.max(0, invul - dt); robot.visible = invul > 0 && !warp ? Math.floor(t * 18) % 2 === 0 : true; shield.material.opacity = invul > 0 && !warp ? .18 : 0;
    // things
    let apprNext = null;
    for (let i = things.length - 1; i >= 0; i--) {
      const o = things[i], u = o.userData; o.position.z += mv * dt;
      if (u.kind === "ring") o.rotation.z += dt * 1.2; else if (u.kind === "gold") o.rotation.z += dt * 1.6; else if (u.kind === "cap") { o.rotation.y += dt * 3; o.rotation.z += dt * 1.5; } else if (u.kind === "heart") o.rotation.y += dt * 2.5;
      else if (u.kind === "turb") u.rot.rotation.z += dt * 1.3;
      else if (u.kind === "gull") { o.position.y += Math.sin(t * 1.6 + u.ph) * dt * .8; u.w.forEach(w => { w.a.rotation.z = w.s * Math.sin(t * 9 + u.ph) * .55; w.o.rotation.z = w.s * Math.sin(t * 9 + u.ph - .9) * .45; }); }
      else if (u.dyn) u.dyn(o, t);
      if (o.position.z - (u.D || 0) / 2 > 14) { world.remove(o); things.splice(i, 1); continue; }
      if (!run) continue;
      const dx = o.position.x - px, dy = o.position.y - py, dz = Math.abs(o.position.z);
      const crossed = o.position.z >= 0 && o.position.z - mv * dt < 0;
      if (u.kind === "ring") { if (crossed && !u.done) { u.done = true; if (Math.hypot(dx, dy) < 2.4) { combo++; const points = 10 + Math.min(combo, 10) * 5 + (u.high ? 15 : 0); bonus += points; mRing.emissiveIntensity = 3; setTimeout(() => mRing.emissiveIntensity = 1.3, 150); AU.ring(combo); world.remove(o); things.splice(i, 1); if (u.tut) { showBanner("Great, through the wreath!"); tutNext(); } } else { combo = 0; AU.miss(); if (u.tut) tutRetry(); } } }
      else if (u.kind === "gold") { if (crossed && !u.done) { u.done = true; if (Math.hypot(dx, dy) < 3.3) { startTrick(); world.remove(o); things.splice(i, 1); if (u.tut) { tutNext(); tut.after = 1.3; } } else if (u.tut) tutRetry(); } }
      else if (u.kind === "cap") { if ((dz < 1.4 || crossed) && Math.hypot(dx, dy) < 2) { boost = Math.min(1, boost + .4); bonus = (bonus || 0) + 75; AU.cap(); showBanner("Present collected +75"); world.remove(o); things.splice(i, 1); } }
      else if (u.kind === "heart") { if ((dz < 1.4 || crossed) && Math.hypot(dx, dy) < 1.8) { hearts = Math.min(3, hearts + 1); heartsTxt(); AU.heart(); world.remove(o); things.splice(i, 1); } }
      else if (u.kind === "turb") { if (dz < 1.7) { if (Math.abs(dx) < 1.3 && py < u.h + .4) hurt(); else if (Math.hypot(dx, dy - u.h) < 3.3) hurt(); } }
      else if (u.kind === "gull") { if (dz < 1.5 && Math.hypot(dx, dy * 1.5) < 2.0) hurt(); }
      else if (u.kind === "lm") {
        const lz = -o.position.z;
        if (u.thru && !u.thru.done && lz < -D2(u)) { u.thru.done = true; if (py < u.thru.y && invul <= 0) { bonus = (bonus || 0) + u.thru.pts; AU.bonus(); showBanner("Through the Ouse Valley Viaduct +" + u.thru.pts); } }
        if (u.over && !u.over.done && lz < 0) { u.over.done = true; if (px > o.position.x + u.over.x0 && px < o.position.x + u.over.x1 && py > u.over.y) { bonus = (bonus || 0) + u.over.pts; AU.bonus(); showBanner("Over the Royal Pavilion +" + u.over.pts); } }
        if (u.pad && !u.pad.done) { const p = u.pad, x0 = o.position.x + p.x0, x1 = o.position.x + p.x1;
          if (lz > p.z1) { if (lz < p.z1 + 340 && !ldg) apprNext = { p, o }; }
          else if (lz >= p.z0 + p.stop) { if (!ldg) { apprNext = { p, o }; if (px > x0 && px < x1 && py < p.y + 2.6 && py > p.y - .5) { p.done = true; apprNext = null; ldg = { stage: "stop", t: 0, y: p.y, cx: Math.max(x0 + 1, Math.min(x1 - 1, px)), pts: p.pts, name: p.name, tut: p.tut }; AU.cap(); combo = 0; } } }
          else { p.done = true; AU.miss(); if (p.tut) tutRetry("Missed the pad. Line up and push forward (\u2191/W) sooner"); else showBanner("Missed the landing at " + p.name + " \u00b7 no bonus"); } }
        if (ldg) continue;
        for (const b of u.boxes) { if (lz > b.z0 - .8 && lz < b.z1 + .8 && px > b.x0 - .8 && px < b.x1 + .8 && py > b.y0 - .7 && py < b.y1 + .7) { hurt(); break; } }
        if (u.under && !u.underDone && lz > u.under.z0 && lz < u.under.z1 && px > u.under.x0 && px < u.under.x1 && py < 3.0) { u.underDone = true; AU.bonus(); bonus += u.under.pts; showBanner("Under the pier +" + u.under.pts); }
        if (u.circs) for (const c of u.circs) { if (Math.abs(lz) < c.zh + .8 && Math.hypot(px - c.x, py - c.y) < c.r + .5) { hurt(); break; } }
      }
    }
    appr = run ? apprNext : null;
    // streaks
    const sp = stG.attributes.position.array, len = 2 + mv * .1;
    stI.forEach((s, i) => { s.z += mv * dt * 1.4; if (s.z > 12) { s.z = -80; s.x = (Math.random() - .5) * 70; s.y = Math.random() * 18; } sp[i * 6] = s.x; sp[i * 6 + 1] = s.y; sp[i * 6 + 2] = s.z; sp[i * 6 + 3] = s.x; sp[i * 6 + 4] = s.y; sp[i * 6 + 5] = s.z - len; });
    { const q = snG.attributes.position.array, tt = performance.now() / 1000; snow.position.y = Math.max(0, py - 14);   // the snowfall rises with Santa
    for (let i = 0; i < SN; i++) { q[i * 3 + 1] -= dt * (2.2 + (i % 5) * .4); q[i * 3] += Math.sin(tt + i) * dt * .6; q[i * 3 + 2] += mv * dt; if (q[i * 3 + 1] < 0 || q[i * 3 + 2] > 12) { q[i * 3] = (Math.random() - .5) * 90; q[i * 3 + 1] = 8 + Math.random() * 24; q[i * 3 + 2] = -100 - Math.random() * 10; } } snG.attributes.position.needsUpdate = true; }
    { const wp = new THREE.Vector3(), airborne = running && !tko && !(ldg && ldg.stage !== "lift");   // the magic trail only once Santa has taken off (not on the runway or parked on a pad)
      for (let k = 0; k < (airborne ? 8 : 0); k++) { const d = dA[dI]; dI = (dI + 1) % DN; sl.localToWorld(wp.set((Math.random() < .5 ? -.72 : .72) + (Math.random() - .5) * .3, -.45, .9 + Math.random() * .3)); d.x = wp.x; d.y = wp.y; d.z = wp.z; d.vy = -.3 - Math.random() * .6; d.vx = (Math.random() - .5) * .8; }
      for (let i = 0; i < DN; i++) { const d = dA[i]; d.z += dt * (6 + mv * .35); d.y += d.vy * dt; d.x += d.vx * dt; dP[i * 3] = d.x; dP[i * 3 + 1] = d.y; dP[i * 3 + 2] = d.z; } dG.attributes.position.needsUpdate = true; dust.material.size = .12 + Math.random() * .1; }
    stG.attributes.position.needsUpdate = true; streaks.material.opacity = .15 + Math.min(.4, (mv - 25) * .012);
    // camera
    if (warp) { cam.fov = 65 + 18 * (warp.ph === "in" ? Math.min(1, warp.t / .7) : warp.ph === "tun" ? 1 : Math.max(0, 1 - warp.t / .8)); cam.updateProjectionMatrix(); }
    else { const fov = 65 + (bo ? 12 : 0) + (surge > 0 ? 8 : 0) + Math.max(0, mv - 30) * .2; cam.fov += (fov - cam.fov) * Math.min(1, dt * 4); cam.updateProjectionMatrix(); }
    drawWarp(dt);
    shake = Math.max(0, shake - dt);
    // chase camera: directly behind Santa, a little above so the reindeer team shows over the sleigh
    cam.position.set(px * .9 + turnK * 3.2 + (shake ? (Math.random() - .5) * shake : 0), py + 4.6 + (shake ? (Math.random() - .5) * shake : 0), 12.5);
    cam.lookAt(px * .9, py - 1.8, -16); if (turnK) { cam.rotateY(turnK * .32); cam.rotateZ(turnK * .2); }   // look into the turn and lean with it
    sky.position.x = cam.position.x;
    bend();
    if (warpBg()) { const bg = scene.background, fog = scene.fog, hid = [];
      scene.children.forEach(c => { if (c !== player && !c.isLight && c.visible) { c.visible = false; hid.push(c); } });
      scene.background = warpTex; scene.fog = null; renderer.render(scene, cam); scene.background = bg; scene.fog = fog; hid.forEach(c => { c.visible = true; }); }
    else renderer.render(scene, cam);
    drawHud(dt);
    if (flirOn && flirEl.getClientRects().length) flirRender();
    unbend();
  }
  window.__xmasLive = () => (running && alive && !tut ? score : 0);
  // The real flight (and the competition clock) starts here.
  // Line up on the runway at Christmas Village Airfield, stationary, before the route to Chichester.
  function onRunway(quiet) {
    things.forEach(o => world.remove(o)); things.length = 0; li = 0; lapS = 0; pi = 0;   // nothing from the route yet: St Richard's comes into view as he nears Chichester
    ppi = 0; cruise = 0; dist = -PRE; lapD = -PRE; speed = 0; tx = px = 0; ty = py = 1.45; nextAt = 1e9; tko = { t: 0, said: false, tx: 0, hold: 0 }; segs.forEach(sg => setMode(sg));
    tx = px = TAXI_X0; player.position.set(px, py, 0); player.rotation.y = Math.PI / 2;   // waiting on taxiway Alpha, facing the runway
    add(airfield(), 0, 0, -(RWY_L / 2 - 24)); locNow = ""; if (!quiet) showBanner("Christmas Village Airfield");
  }
  // The real flight. Straight after the tutorial Santa is already airborne over the village and flies on to Chichester;
  // otherwise (tutorial skipped in admin testing, or a player who has done it before) he takes off from the runway first.
  function startReal(afterTut) { AU.init(); player.rotation.y = 0; tut = null; tutEl.hidden = true; keyEls.forEach(el => el.classList.remove("hl")); bonus = 0; things.forEach(o => world.remove(o)); things.length = 0; reset(); running = true; ov.hidden = true;
    if (afterTut === true) { things.forEach(o => world.remove(o)); things.length = 0; li = 0; lapS = 0; pi = 0; ppi = 0; cruise = 0; dist = lapD = -PRE + 140; speed = 30; tx = px = 0; ty = py = 7; player.position.set(0, py, 0); nextAt = 80;
      segs.forEach(sg => setMode(sg)); locNow = ""; showBanner("The real flight starts now \u00b7 head for Chichester"); }
    else onRunway();
    window.__xmasTimeUp = timeUp; try { window.__xmasGameStart && window.__xmasGameStart("flight"); } catch (e) {} }
  // The tutorial starts on the runway too: Santa takes off, then the practice steps begin in the air.
  function startTut() { AU.init(); bonus = 0; reset(); running = true; ov.hidden = true; tut = { pending: true }; tutEl.hidden = true; onRunway(); scEl.textContent = "Practice"; }
  $("go").onclick = startReal; tutGo.onclick = startTut;
  // the tutorial can only be skipped when the page allows it (admin testing, or a player who has already done it)
  $("go").hidden = !OPTS.canSkip; if (OPTS.canSkip) $("tnote").textContent = "Practice only: nothing is scored. Enter skips to the real flight.";
  loadBoard();
  reset(); onRunway(true); last = performance.now(); raf = requestAnimationFrame(frame);   // the start screen shows Santa waiting on the runway
  return function close() {
    dead = true; AU.close(); try { window.speechSynthesis && speechSynthesis.cancel(); } catch (e) {} cancelAnimationFrame(raf); clearTimeout(bt); offs.forEach(f => f());
    try { scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { if (m.map) m.map.dispose(); m.dispose(); }); }); renderer.dispose(); renderer.forceContextLoss(); } catch (e) {}
  };
}

function ensureThree(cb, fail) {
  if (window.THREE) return cb();
  const s = document.createElement("script"); s.src = "vendor/three-r128.min.js?v=r128"; s.onload = cb; s.onerror = fail; document.head.appendChild(s);
}
function onKeyEsc(e) { if (e.key === "Escape" && root) { e.preventDefault(); e.stopPropagation(); closeGame(); } }
let OPTS = {};
function open(opts) {
  if (window.__pdOpen || loading) return;
  OPTS = opts || {};
  window.__pdOpen = true; loading = true;
  if (!document.getElementById("cfCss")) { const st = document.createElement("style"); st.id = "cfCss"; st.textContent = CSS; document.head.appendChild(st); }
  root = document.createElement("div"); root.id = "cfRoot"; root.setAttribute("role", "dialog"); root.setAttribute("aria-modal", "true"); root.setAttribute("aria-label", "Sleigh Ride");
  root.innerHTML = HTML; document.body.appendChild(root);
  root.querySelector(".cfx").addEventListener("click", closeGame);
  window.addEventListener("keydown", onKeyEsc, true);
  ensureThree(() => { loading = false; if (!root) return; try { stopFn = build(); } catch (e) { closeGame(); if (OPTS.onError) OPTS.onError(e); } }, () => { loading = false; closeGame(); if (OPTS.onError) OPTS.onError(); });
}
function closeGame() {
  window.removeEventListener("keydown", onKeyEsc, true);
  if (stopFn) { try { stopFn(); } catch (e) {} stopFn = null; }
  if (root) { root.remove(); root = null; }
  loading = false; window.__pdOpen = false;
}
window.XmasSleigh = { open, close: () => { window.__xmasLive = null; closeGame(); }, timeUp: () => { try { window.__xmasTimeUp && window.__xmasTimeUp(); } catch (e) {} } };
})();
