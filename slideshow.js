/* Christmas slideshow for the homepage. Original illustrations (inline SVG), so there's nothing to download or license.
   Fades every 5 seconds; pauses on hover or keyboard focus, has a pause button, and starts paused if the
   visitor has asked for reduced motion. */
(function () {
  const box = document.getElementById("slideshow");
  if (!box) return;
  const SKY = '<defs><linearGradient id="ssSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14254f"/><stop offset="1" stop-color="#24407a"/></linearGradient></defs><rect width="400" height="300" fill="url(#ssSky)"/>';
  const FLAKES = '<g fill="#fff" opacity=".75"><circle cx="30" cy="40" r="2.5"/><circle cx="90" cy="20" r="1.8"/><circle cx="150" cy="60" r="2"/><circle cx="250" cy="30" r="2.4"/><circle cx="330" cy="55" r="1.8"/><circle cx="370" cy="20" r="2.6"/><circle cx="60" cy="110" r="1.6"/><circle cx="350" cy="120" r="2"/><circle cx="20" cy="180" r="2"/><circle cx="385" cy="200" r="1.6"/></g>';
  const SNOWGROUND = '<path d="M0 250 Q100 228 200 246 T400 240 V300 H0z" fill="#e9eff8"/><path d="M0 262 Q120 246 230 262 T400 258 V300 H0z" fill="#ffffff"/>';
  const SLIDES = [
    { cap: "Something's under wraps…", svg: SKY + FLAKES +
      '<g stroke="#e8b830" stroke-width="3" stroke-linecap="round"><path d="M320 70v14M313 77h14"/><path d="M70 100v10M65 105h10"/></g>' +
      '<rect x="110" y="140" width="180" height="125" rx="9" fill="#12a0ad"/><rect x="98" y="114" width="204" height="38" rx="9" fill="#5fd4de"/><rect x="188" y="114" width="24" height="151" fill="#e8b830"/>' +
      '<path d="M200 114c-21-35-58-37-62-16-3 17 32 21 62 16z" fill="#e8b830"/><path d="M200 114c21-35 58-37 62-16 3 17-32 21-62 16z" fill="#e8b830"/><circle cx="200" cy="114" r="9" fill="#c99a1c"/>' +
      '<path d="M262 152l26 40" stroke="#e8edf7" stroke-width="2"/><g transform="rotate(-12 284 206)"><rect x="258" y="186" width="54" height="42" rx="6" fill="#fff"/><text x="285" y="219" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="30" font-weight="800" fill="#1a2744">?</text></g>' },
    { cap: "Deck the halls", svg: SKY + FLAKES + SNOWGROUND +
      '<rect x="190" y="225" width="20" height="28" fill="#6b4226"/>' +
      '<path d="M200 50 L262 135 H232 L282 195 H248 L300 245 H100 L152 195 H118 L168 135 H138z" fill="#1f7a4d"/>' +
      '<path d="M200 50 L230 92 H170z" fill="#249158"/>' +
      '<path d="M150 150 Q200 170 250 148 M128 210 Q200 232 272 208" stroke="#e8b830" stroke-width="3" fill="none"/>' +
      '<g><circle cx="170" cy="120" r="7" fill="#e5006e"/><circle cx="228" cy="140" r="7" fill="#5fd4de"/><circle cx="160" cy="185" r="8" fill="#e8b830"/><circle cx="240" cy="190" r="8" fill="#e5006e"/><circle cx="200" cy="172" r="7" fill="#fff"/><circle cx="135" cy="232" r="8" fill="#5fd4de"/><circle cx="265" cy="230" r="8" fill="#e8b830"/><circle cx="205" cy="222" r="7" fill="#e5006e"/></g>' +
      '<path d="M200 28 l7 15 16 2 -12 11 3 16 -14-8 -14 8 3-16 -12-11 16-2z" fill="#f2c14e"/>' +
      '<rect x="92" y="240" width="44" height="34" rx="4" fill="#e5006e"/><rect x="110" y="240" width="8" height="34" fill="#f2c14e"/><rect x="262" y="236" width="50" height="38" rx="4" fill="#12a0ad"/><rect x="283" y="236" width="8" height="38" fill="#fff"/>' },
    { cap: "Santa's on his way", svg: '<rect width="400" height="300" fill="#0f1d40"/>' + FLAKES +
      '<circle cx="250" cy="130" r="90" fill="#f4ecd0"/><circle cx="228" cy="108" r="12" fill="#e6dcb8"/><circle cx="280" cy="160" r="8" fill="#e6dcb8"/><circle cx="270" cy="95" r="6" fill="#e6dcb8"/>' +
      '<g fill="#0f1d40">' +
        [0, 1, 2].map(i => { const x = 300 - i * 44, y = 120 + i * 8; return `<ellipse cx="${x}" cy="${y}" rx="15" ry="7"/><path d="M${x + 12} ${y - 3} l8 -10 4 2 -6 9z"/><path d="M${x + 18} ${y - 12} l-3 -9 M${x + 20} ${y - 12} l4 -8 M${x + 18} ${y - 14} l-6 -5" stroke="#0f1d40" stroke-width="2"/><path d="M${x - 10} ${y + 5} l-6 9 M${x - 4} ${y + 5} l2 10 M${x + 6} ${y + 5} l-4 10 M${x + 11} ${y + 4} l5 9" stroke="#0f1d40" stroke-width="2.4"/>`; }).join("") +
        '<path d="M120 150 Q110 152 118 160 H178 Q190 158 186 138 L178 140 Q176 150 166 150z"/><path d="M112 166 H192 Q200 166 202 158" stroke="#0f1d40" stroke-width="3" fill="none"/><circle cx="150" cy="134" r="9"/><path d="M142 130 l8 -14 8 14z"/>' +
        '<path d="M186 142 L212 136 L256 128" stroke="#0f1d40" stroke-width="1.5" fill="none"/>' +
      '</g>' +
      '<g fill="#e8b830" opacity=".85"><circle cx="100" cy="166" r="2.5"/><circle cx="82" cy="172" r="2"/><circle cx="64" cy="180" r="1.6"/><circle cx="46" cy="190" r="1.2"/></g>' +
      '<path d="M0 260 Q80 238 160 254 T320 248 T400 252 V300 H0z" fill="#1b2b52"/>' },
    { cap: "Let it snow", svg: SKY + FLAKES + SNOWGROUND +
      '<circle cx="200" cy="212" r="52" fill="#fff"/><circle cx="200" cy="140" r="38" fill="#fff"/><circle cx="200" cy="86" r="27" fill="#fff"/>' +
      '<rect x="174" y="52" width="52" height="8" rx="2" fill="#1a2744"/><rect x="182" y="22" width="36" height="34" rx="3" fill="#1a2744"/><rect x="182" y="44" width="36" height="6" fill="#e5006e"/>' +
      '<circle cx="190" cy="82" r="3.4" fill="#1a2744"/><circle cx="210" cy="82" r="3.4" fill="#1a2744"/><path d="M200 90 l22 5 -22 4z" fill="#f08c1e"/>' +
      '<path d="M170 112 Q200 124 230 112 L232 122 Q200 136 168 122z" fill="#e5006e"/><path d="M214 122 l8 34 12 -3 -8 -32z" fill="#e5006e"/>' +
      '<circle cx="200" cy="140" r="3.4" fill="#1a2744"/><circle cx="200" cy="158" r="3.4" fill="#1a2744"/><circle cx="200" cy="200" r="3.8" fill="#1a2744"/>' +
      '<path d="M164 136 L120 110 M128 115 l-10 -2 M126 116 l-3 -9" stroke="#6b4226" stroke-width="4" stroke-linecap="round"/><path d="M236 136 L282 112 M274 116 l10 -1 M276 117 l4 -9" stroke="#6b4226" stroke-width="4" stroke-linecap="round"/>' },
    { cap: "Fresh from the oven", svg: '<rect width="400" height="300" fill="#7a2a3a"/><g fill="#fff" opacity=".12">' + Array.from({ length: 30 }, (_, i) => `<circle cx="${(i * 53) % 400}" cy="${(i * 37) % 300}" r="5"/>`).join("") + '</g>' +
      '<ellipse cx="200" cy="262" rx="150" ry="20" fill="#e9eff8"/>' +
      '<g fill="#c47a3a"><circle cx="170" cy="92" r="34"/><rect x="138" y="118" width="64" height="86" rx="26"/><rect x="96" y="128" width="62" height="28" rx="14" transform="rotate(-18 127 142)"/><rect x="182" y="128" width="62" height="28" rx="14" transform="rotate(18 213 142)"/><rect x="132" y="186" width="30" height="72" rx="15" transform="rotate(12 147 222)"/><rect x="178" y="186" width="30" height="72" rx="15" transform="rotate(-12 193 222)"/></g>' +
      '<g fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"><path d="M104 138 q6 -6 12 0 M216 150 q6 -6 12 0 M138 244 q6 -6 12 0 M190 244 q6 -6 12 0"/><path d="M156 104 q14 12 28 0"/></g>' +
      '<circle cx="158" cy="86" r="4" fill="#3a1f10"/><circle cx="182" cy="86" r="4" fill="#3a1f10"/><circle cx="170" cy="150" r="5" fill="#e5006e"/><circle cx="170" cy="172" r="5" fill="#5fd4de"/>' +
      '<g transform="rotate(14 300 160)"><path d="M290 250 V110 a26 26 0 0 1 52 0 v6" stroke="#fff" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M290 250 V110 a26 26 0 0 1 52 0 v6" stroke="#e5006e" stroke-width="16" fill="none" stroke-linecap="round" stroke-dasharray="14 14"/></g>' },
    { cap: "Warm up with a hot chocolate", svg: '<rect width="400" height="300" fill="#24407a"/>' + FLAKES +
      '<rect x="0" y="238" width="400" height="62" fill="#5a3a2a"/><rect x="0" y="234" width="400" height="8" fill="#6e4a36"/>' +
      '<path d="M130 120 H270 L260 240 Q258 252 246 252 H154 Q142 252 140 240z" fill="#e5006e"/><path d="M268 140 q48 0 44 40 q-4 36 -50 34" stroke="#e5006e" stroke-width="14" fill="none"/>' +
      '<path d="M140 160 Q200 176 260 160" stroke="#fff" stroke-width="10" fill="none" opacity=".9"/>' +
      '<ellipse cx="200" cy="122" rx="70" ry="12" fill="#6b3a22"/><g fill="#fff"><rect x="160" y="108" width="20" height="16" rx="5"/><rect x="186" y="104" width="20" height="16" rx="5" transform="rotate(14 196 112)"/><rect x="212" y="110" width="20" height="16" rx="5"/></g>' +
      '<g stroke="#fff" stroke-width="4" fill="none" opacity=".7" stroke-linecap="round"><path d="M170 92 q-10 -16 0 -30 q10 -14 0 -28"/><path d="M200 88 q-10 -16 0 -30 q10 -14 0 -28"/><path d="M230 92 q-10 -16 0 -30 q10 -14 0 -28"/></g>' },
    { cap: "Wreaths at the ready", svg: '<rect width="400" height="300" fill="#7a2a3a"/><rect x="110" y="20" width="180" height="280" rx="6" fill="#12306b"/><rect x="126" y="36" width="148" height="110" rx="4" fill="none" stroke="#1d4590" stroke-width="5"/><rect x="126" y="164" width="148" height="120" rx="4" fill="none" stroke="#1d4590" stroke-width="5"/><circle cx="256" cy="180" r="7" fill="#e8b830"/>' +
      '<circle cx="200" cy="118" r="62" fill="none" stroke="#1f7a4d" stroke-width="30"/>' +
      Array.from({ length: 18 }, (_, i) => { const a = i / 18 * Math.PI * 2, x = 200 + Math.cos(a) * 62, y = 118 + Math.sin(a) * 62; return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="15" ry="7" fill="${i % 2 ? "#249158" : "#17663f"}" transform="rotate(${(a * 180 / Math.PI + 60).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`; }).join("") +
      [20, 75, 130, 200, 265, 320].map((d, i) => { const a = d * Math.PI / 180; return `<circle cx="${(200 + Math.cos(a) * 62).toFixed(1)}" cy="${(118 + Math.sin(a) * 62).toFixed(1)}" r="6" fill="${i % 2 ? "#e5006e" : "#e8b830"}"/>`; }).join("") +
      '<path d="M200 176 l-26 22 8 4 18 -14 18 14 8 -4z" fill="#e5006e"/><path d="M200 176 c-20 -18 -40 -10 -30 2 c8 8 20 4 30 -2 c10 6 22 10 30 2 c10 -12 -10 -20 -30 -2z" fill="#e5006e"/><circle cx="200" cy="177" r="6" fill="#b3004f"/>' },
    { cap: "Silent night", svg: '<rect width="400" height="300" fill="#0f1d40"/>' + FLAKES + '<circle cx="330" cy="60" r="26" fill="#f4ecd0"/>' +
      '<path d="M0 200 Q100 170 200 190 T400 180 V300 H0z" fill="#1b2b52"/>' +
      [[40, 210, 70, 50, "#9a5a44"], [120, 200, 60, 62, "#d8cdb8"], [190, 214, 80, 46, "#b9876a"], [282, 204, 66, 56, "#e4ddd0"]].map(([x, y, w, h, c]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/><path d="M${x - 6} ${y} L${x + w / 2} ${y - h * .6} L${x + w + 6} ${y}z" fill="#fff"/><rect x="${x + w * .2}" y="${y + h * .25}" width="${w * .22}" height="${h * .28}" fill="#ffd98a"/><rect x="${x + w * .58}" y="${y + h * .25}" width="${w * .22}" height="${h * .28}" fill="#ffd98a"/><rect x="${x + w * .4}" y="${y + h * .58}" width="${w * .2}" height="${h * .42}" fill="#5a3a2a"/>`).join("") +
      '<path d="M0 262 Q120 246 230 262 T400 258 V300 H0z" fill="#ffffff"/>' +
      '<path d="M340 258 L356 180 L372 258z" fill="#1f7a4d"/><path d="M356 172 l3 7 7 1 -5 5 1 7 -6 -3 -6 3 1 -7 -5 -5 7 -1z" fill="#f2c14e"/>' }
  ];

  const stage = box.querySelector(".ss-stage"), dots = box.querySelector(".ss-dots"), live = box.querySelector(".ss-live");
  const pauseBtn = box.querySelector(".ss-pause");
  const figs = SLIDES.map((s, i) => {
    const f = document.createElement("figure"); f.className = "ss-slide" + (i === 0 ? " on" : "");
    f.setAttribute("role", "group"); f.setAttribute("aria-roledescription", "slide"); f.setAttribute("aria-label", (i + 1) + " of " + SLIDES.length);
    f.innerHTML = '<svg viewBox="0 0 400 300" role="img" aria-label="' + s.cap.replace(/"/g, "&quot;") + '">' + s.svg + "</svg><figcaption>" + s.cap + "</figcaption>";
    if (i) f.setAttribute("aria-hidden", "true");
    stage.appendChild(f);
    const d = document.createElement("button"); d.type = "button"; d.className = "ss-dot"; d.setAttribute("aria-label", "Slide " + (i + 1) + ": " + s.cap);
    d.addEventListener("click", () => { go(i); stopAuto(true); }); dots.appendChild(d);
    return f;
  });
  let cur = 0, timer = null, userPaused = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches, hover = false;
  function go(i) {
    cur = (i + figs.length) % figs.length;
    figs.forEach((f, k) => { f.classList.toggle("on", k === cur); if (k === cur) f.removeAttribute("aria-hidden"); else f.setAttribute("aria-hidden", "true"); });
    Array.from(dots.children).forEach((d, k) => d.setAttribute("aria-current", k === cur ? "true" : "false"));
  }
  function startAuto() { clearInterval(timer); timer = null; if (!userPaused && !hover) timer = setInterval(() => go(cur + 1), 5000); live.setAttribute("aria-live", timer ? "off" : "polite"); }
  function stopAuto(byUser) { if (byUser) { userPaused = true; syncPause(); } clearInterval(timer); timer = null; live.setAttribute("aria-live", "polite"); }
  function syncPause() { pauseBtn.textContent = userPaused ? "Play" : "Pause"; pauseBtn.setAttribute("aria-label", userPaused ? "Play slideshow" : "Pause slideshow"); }
  box.querySelector(".ss-prev").addEventListener("click", () => { go(cur - 1); stopAuto(true); });
  box.querySelector(".ss-next").addEventListener("click", () => { go(cur + 1); stopAuto(true); });
  pauseBtn.addEventListener("click", () => { userPaused = !userPaused; syncPause(); startAuto(); });
  box.addEventListener("mouseenter", () => { hover = true; startAuto(); });
  box.addEventListener("mouseleave", () => { hover = false; startAuto(); });
  box.addEventListener("focusin", () => { hover = true; startAuto(); });
  box.addEventListener("focusout", e => { if (!box.contains(e.relatedTarget)) { hover = false; startAuto(); } });
  document.addEventListener("visibilitychange", () => { if (document.hidden) { clearInterval(timer); timer = null; } else startAuto(); });
  go(0); syncPause(); startAuto();
})();
