/* Moderately Annoyed Pigs - The Pharmacy Christmas Competition 2026.
   Pull a round pig back in the slingshot and let go to fling it at the robins' bird houses; knock every robin out to clear the level.
   Wood splinters, snow blocks shatter, stone barely moves and TNT crates explode (setting each other off).
   Physics: Matter.js in 2D (vendor/matter-0.20.0.min.js). Drawing mixes two engines: OGL (vendor/ogl-1.0.11.min.mjs) paints the moving
   night sky with its aurora and twinkling stars, and three.js (vendor/three-r128.min.js) draws the 3D world on a see-through layer on top.
   Controls: press anywhere, drag back and let go (mouse or touch). Esc or Exit leaves.
   Just for fun: nothing is scored or saved, except your own best on this device. */
(function () {
if (window.XmasPigs) return;

const VW = 1600, GY = 960, K = 0.01;                  // physics world in "pixels" (y runs down, ground at 960); 3D units = pixels / 100
const SLING = { x: 250, y: GY - 190 }, PULL = 150, PIG_R = 30, BIRD_R = 24, TNT = 54;
const MAT = {
  wood:  { c: 0xc98c52, d: .0016, f: .85, hp: 16, pts: 100, tex: "wood",  bits: [0xc98c52, 0x8a5a33] },
  snow:  { c: 0xdcecff, d: .0009, f: .45, hp: 6,  pts: 50,  tex: "snow",  bits: [0xeef6ff, 0xb5d4ff] },
  stone: { c: 0x9aa0aa, d: .004,  f: .9,  hp: 0,  pts: 0,   tex: "stone", bits: [0x9aa0aa] },
  tnt:   { c: 0xffffff, d: .0012, f: .8,  hp: 3.5, pts: 200, tex: "tnt",  bits: [0xff9a1a, 0x444444] },
  rock:  { c: 0x5d6a80, d: 0,     f: .9,  hp: 0,  pts: 0,   tex: "stone", bits: [] },
  roof:  { c: 0xc0392b, d: .0018, f: .8,  hp: 14, pts: 100, tex: null,    bits: [0xc0392b, 0x7a1d14] }
};

let T, M, root, renderer, scene, camera, sun, raf = 0, closed = true, last = 0, acc = 0, ro = null;
let engine = null, S = null, SL = {}, TEX = {}, GEO = {}, SKY = {}, OGL = null, best = 0, muted = false;
const CAM = { x: 9, y: 4, d: 15, px: 9, shake: 0, t: 0 };
try { best = +localStorage.getItem("manBest") || 0; muted = localStorage.getItem("manMute") === "1"; } catch (e) {}
const $ = s => root.querySelector(s);

/* ---------- level building blocks (positions from the bottom up, so things sit exactly on each other) ---------- */
// each part: [material, centre x, centre y, width, height] | ["roof", x, baseY, width, height] | ["bird", x, y] | ["rock" (fixed), x, y, w, h]
function blk(mat, cx, bottom, w, h) { return [mat, cx, bottom - h / 2, w, h]; }
// a bird house: posts and a beam per floor, a robin on each floor, a roof on top. Returns { parts, top }.
function house(cx, bottom, w, floorH, mats, opt) {
  const parts = []; let y = bottom; opt = opt || {};
  mats.forEach((m, i) => {
    parts.push(blk(m, cx - w / 2 + 12, y, 24, floorH), blk(m, cx + w / 2 - 12, y, 24, floorH));
    if (opt.birds !== false) parts.push(["bird", cx, y - BIRD_R]);
    if (opt.tnt === i) parts.push(blk("tnt", cx + (opt.tntSide || 0), y, TNT, TNT));
    y -= floorH; parts.push(blk(m === "stone" ? "stone" : "wood", cx, y, w + 24, 24)); y -= 24;
  });
  if (opt.roof !== false) parts.push(["roof", cx, y, w + 30, Math.round(w * .42)]);
  return { parts, top: y };
}
function tower(cx, bottom, n, size, mat, bird) {
  const parts = []; let y = bottom;
  for (let i = 0; i < n; i++) { parts.push(blk(mat, cx, y, size, size)); y -= size; }
  if (bird) parts.push(["bird", cx, y - BIRD_R]);
  return { parts, top: y };
}
const plinth = (cx, w, h) => ["rock", cx, GY - h / 2, w, h];
const P = (...groups) => groups.reduce((a, g) => a.concat(Array.isArray(g) && typeof g[0] === "string" ? [g] : (g.parts || g)), []);

const LEVELS = [
  { name: "A cosy start", pigs: 3, parts: P(house(1240, GY, 200, 150, ["wood"])) },
  { name: "The snow lookout", pigs: 4, parts: P(house(1180, GY, 200, 150, ["wood"]), tower(1430, GY, 3, 60, "snow", true)) },
  { name: "Upstairs, downstairs", pigs: 4, parts: P(house(1250, GY, 230, 140, ["wood", "wood"]), tower(980, GY, 2, 50, "snow", true)) },
  { name: "Handle with care", pigs: 3, parts: P(house(1250, GY, 220, 150, ["wood"], { tnt: 0, tntSide: -65 }), blk("tnt", 1080, GY, TNT, TNT), tower(1450, GY, 2, 60, "wood", true)) },
  { name: "On the rocks", pigs: 4, parts: P(plinth(1250, 360, 120), house(1250, GY - 120, 220, 130, ["stone", "wood"]), tower(960, GY, 4, 50, "snow", true)) },
  { name: "The ice palace", pigs: 4, parts: P(tower(1000, GY, 6, 56, "snow", true), blk("tnt", 1130, GY, TNT, TNT), house(1260, GY, 180, 130, ["snow", "snow"]), blk("tnt", 1400, GY, TNT, TNT), tower(1520, GY, 6, 56, "snow", true)) },
  { name: "Three storeys up", pigs: 5, parts: P(house(1280, GY, 240, 120, ["stone", "wood", "wood"], { tnt: 0, tntSide: 60 }), tower(1040, GY, 3, 54, "wood", true), blk("tnt", 1500, GY, TNT, TNT), tower(1500, GY - TNT, 2, 54, "snow", true)) },
  { name: "Robin village", pigs: 5, parts: P(plinth(1220, 700, 60), house(960, GY - 60, 150, 110, ["wood"]), house(1190, GY - 60, 150, 110, ["wood", "snow"]), house(1420, GY - 60, 150, 110, ["wood"]),
      blk("tnt", 1075, GY - 60, TNT, TNT), blk("tnt", 1305, GY - 60, TNT, TNT)) },
  { name: "The fortress", pigs: 5, parts: P(tower(900, GY, 5, 60, "stone", false), tower(960, GY, 5, 60, "stone", false), blk("tnt", 1060, GY, TNT, TNT), blk("tnt", 1060, GY - TNT, TNT, TNT),
      house(1250, GY, 220, 140, ["wood", "wood"], { tnt: 1, tntSide: 55 }), tower(1470, GY, 3, 60, "stone", false), tower(1470, GY - 180, 1, 60, "wood", true)) },
  { name: "The grand roost", pigs: 6, parts: P(plinth(1300, 420, 80), house(1300, GY - 80, 240, 120, ["stone", "wood", "wood", "snow"], { tnt: 1, tntSide: -60 }),
      house(960, GY, 240, 120, ["wood", "wood"], { tnt: 0, tntSide: 62 }), tower(1540, GY, 4, 50, "snow", true), blk("tnt", 1125, GY - 80, TNT, TNT), blk("tnt", 1470, GY - 80, TNT, TNT)) }
];

/* ---------- sound ---------- */
const AU = (() => {
  let ac = null, nb = null;
  const ctx = () => { if (!ac) try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} return ac; };
  function tone(f, d, type, vol, slide, at) {
    if (muted) return; const a = ctx(); if (!a) return;
    const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + (at || 0);
    o.type = type || "sine"; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
    g.gain.setValueAtTime(vol || .15, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + .02);
  }
  function noise(d, vol, freq) {
    if (muted) return; const a = ctx(); if (!a) return;
    if (!nb) { nb = a.createBuffer(1, a.sampleRate, a.sampleRate); const ch = nb.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1; }
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime;
    s.buffer = nb; f.type = "lowpass"; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(80, t + d);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    s.connect(f); f.connect(g); g.connect(a.destination); s.start(t); s.stop(t + d);
  }
  return {
    stretch() { tone(300, .08, "triangle", .05, 360); },
    launch() { tone(150, .3, "sawtooth", .1, 85); tone(175, .25, "sawtooth", .07, 100, .14); tone(900, .35, "sine", .05, 300); },   // a properly cross grunt and a whoosh
    thud(v) { tone(90 + Math.random() * 30, .12, "triangle", Math.min(.16, .04 + v * .015), 55); },
    crack(snowy) { noise(snowy ? .18 : .22, .18, snowy ? 4000 : 1800); },
    boom() { noise(.9, .5, 1400); tone(70, .7, "sine", .3, 30); },
    pop() { tone(1400, .08, "sine", .12, 2200); tone(1900, .1, "sine", .08, 2600, .07); },
    laugh() { [0, .11, .22, .33, .5].forEach((at, i) => tone(2100 - i * 120 + (i % 2) * 260, .08, "sine", .09, 2600 - i * 150, at)); },   // a chirpy tee-hee-hee
    win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, .25, "triangle", .12, 0, i * .12)); },
    lose() { [392, 330, 262].forEach((f, i) => tone(f, .3, "triangle", .1, 0, i * .16)); },
    stop() { try { if (ac) ac.close(); } catch (e) {} ac = null; nb = null; }
  };
})();


/* ---------- 3D look ---------- */
function canvasTex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t; }
function makeTextures() {
  TEX.wood = canvasTex(256, 64, (x, w, h) => {
    x.fillStyle = "#c98c52"; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) { x.strokeStyle = "rgba(90,50,20," + (.12 + Math.random() * .18) + ")"; x.lineWidth = 1 + Math.random() * 2; x.beginPath(); const y = Math.random() * h; x.moveTo(0, y); for (let k = 0; k <= w; k += 16) x.lineTo(k, y + Math.sin(k * .05 + i) * 3); x.stroke(); }
    x.strokeStyle = "rgba(60,30,10,.5)"; x.lineWidth = 3; x.strokeRect(1.5, 1.5, w - 3, h - 3);
  });
  TEX.stone = canvasTex(128, 128, (x, w, h) => {
    x.fillStyle = "#9aa0aa"; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { const g = 120 + Math.random() * 70 | 0; x.fillStyle = "rgba(" + g + "," + g + "," + (g + 8) + ",.5)"; x.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 3, 2 + Math.random() * 3); }
    x.strokeStyle = "rgba(50,55,65,.55)"; x.lineWidth = 3; x.strokeRect(1.5, 1.5, w - 3, h - 3);
  });
  TEX.snow = canvasTex(128, 128, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#f4f9ff"); g.addColorStop(1, "#c9e0ff"); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.strokeStyle = "rgba(255,255,255,.8)"; x.lineWidth = 4; x.beginPath(); x.moveTo(10, 30); x.lineTo(40, 10); x.moveTo(70, 110); x.lineTo(110, 80); x.stroke();
    x.strokeStyle = "rgba(120,160,220,.5)"; x.lineWidth = 3; x.strokeRect(1.5, 1.5, w - 3, h - 3);
  });
  TEX.tnt = canvasTex(128, 128, (x) => {
    x.fillStyle = "#c62a1e"; x.fillRect(0, 0, 128, 128);
    x.fillStyle = "#8f1a12"; for (let i = 0; i < 128; i += 32) x.fillRect(0, i + 28, 128, 4);
    x.strokeStyle = "#5a1008"; x.lineWidth = 10; x.strokeRect(5, 5, 118, 118);
    x.fillStyle = "#ffd23f"; x.fillRect(14, 40, 100, 48);
    x.fillStyle = "#1a1a1a"; x.font = "900 40px 'Segoe UI', Arial, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("TNT", 64, 66);
  });
}
function std(color, o) { return new T.MeshStandardMaterial(Object.assign({ color: new T.Color(color).convertSRGBToLinear(), roughness: .75, metalness: 0 }, o || {})); }   // colours as written, in sRGB
function buildScenery() {
  // a big moon, snowy hills, trees and falling snow (the sky behind is OGL's)
  const moon = new T.Mesh(new T.SphereGeometry(2.2, 32, 16), new T.MeshBasicMaterial({ color: 0xfff6d8, fog: false })); moon.position.set(22, 16, -40); scene.add(moon);
  const glow = new T.Sprite(new T.SpriteMaterial({ map: canvasTex(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,245,210,.55)"); g.addColorStop(1, "rgba(255,245,210,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }), transparent: true, depthWrite: false, fog: false }));
  glow.scale.set(16, 16, 1); glow.position.copy(moon.position); scene.add(glow);
  const ground = new T.Mesh(new T.PlaneGeometry(220, 120), std(0xf2f7ff, { roughness: .95 })); ground.rotation.x = -Math.PI / 2; ground.position.set(9, 0, -40); ground.receiveShadow = true; scene.add(ground);
  const hillMat = std(0xdfe9f8, { roughness: 1 });
  [[-6, -26, 14], [10, -34, 20], [28, -28, 16], [44, -38, 22], [-20, -36, 18]].forEach(([x, z, r]) => { const h = new T.Mesh(new T.SphereGeometry(r, 24, 12), hillMat); h.scale.y = .35; h.position.set(x, -r * .12, z); scene.add(h); });
  const trunk = std(0x5a3b22), leaf = std(0x17573b, { roughness: .9 }), tip = std(0xffffff);
  const tree = (x, z, s) => { const g = new T.Group(); const tr = new T.Mesh(new T.CylinderGeometry(.12, .16, .6, 8), trunk); tr.position.y = .3; g.add(tr);
    for (let i = 0; i < 3; i++) { const c = new T.Mesh(new T.ConeGeometry(.9 - i * .22, 1.1, 10), leaf); c.position.y = .9 + i * .55; c.castShadow = true; g.add(c); const sn = new T.Mesh(new T.ConeGeometry(.42 - i * .1, .3, 10), tip); sn.position.y = 1.32 + i * .55; g.add(sn); }
    g.scale.setScalar(s); g.position.set(x, 0, z); scene.add(g); };
  [[-3, -14, 2.2], [1, -18, 2.6], [5, -24, 3], [11, -20, 2.4], [15, -26, 3.2], [20, -17, 2.3], [24, -22, 2.8], [29, -16, 2.2], [-8, -22, 2.8], [33, -26, 3.2], [8, -32, 3.4], [19, -34, 3.6]].forEach(t => tree(...t));
  // falling snow
  const n = 900, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { pos[i * 3] = -8 + Math.random() * 36; pos[i * 3 + 1] = Math.random() * 14; pos[i * 3 + 2] = -10 + Math.random() * 14; }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(pos, 3));
  SL.snow = new T.Points(g, new T.PointsMaterial({ color: 0xffffff, size: .07, transparent: true, opacity: .85, depthWrite: false })); scene.add(SL.snow);
  // the slingshot
  const wood = std(0x6b4423, { map: TEX.wood });
  const stick = (x1, y1, x2, y2, r) => { const a = new T.Vector3(x1 * K, (GY - y1) * K, 0), b = new T.Vector3(x2 * K, (GY - y2) * K, 0), m = new T.Mesh(new T.CylinderGeometry(r, r * 1.1, a.distanceTo(b), 10), wood);
    m.position.copy(a).add(b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize()); m.castShadow = true; scene.add(m); };
  stick(SLING.x, GY, SLING.x, SLING.y + 40, .12); stick(SLING.x, SLING.y + 44, SLING.x - 24, SLING.y - 8, .08); stick(SLING.x, SLING.y + 44, SLING.x + 24, SLING.y - 8, .08);
  const bandMat = std(0x3b1f0e, { roughness: .6 }), bandGeo = new T.CylinderGeometry(.035, .035, 1, 6); bandGeo.translate(0, .5, 0);
  SL.bandBack = new T.Mesh(bandGeo, bandMat); SL.bandFront = new T.Mesh(bandGeo, bandMat); scene.add(SL.bandBack, SL.bandFront);
  // aiming dots
  const dotMat = new T.MeshBasicMaterial({ color: 0xffd25a, transparent: true });
  SL.dots = Array.from({ length: 16 }, () => { const m = new T.Mesh(new T.SphereGeometry(.07, 10, 8), dotMat.clone()); scene.add(m); return m; });
  // pigs waiting their turn
  SL.queue = Array.from({ length: 6 }, (_, i) => { const p = pigModel(); p.scale.setScalar(.8); p.position.set((180 - i * 52) * K, PIG_R * .8 * K, .6); p.rotation.y = .35; scene.add(p); return p; });
}
function pigModel() {
  const r = PIG_R * K, g = new T.Group(), face = { brows: [], eyes: [], pups: [] }, pink = std(0xf7a8b8, { roughness: .55 }), dark = std(0x8a3a4c), white = std(0xffffff, { roughness: .3 }), black = std(0x111111, { roughness: .3 }), snout = std(0xf08a9e, { roughness: .5 });
  const body = new T.Mesh(GEO.ball || (GEO.ball = new T.SphereGeometry(1, 32, 20)), pink); body.scale.setScalar(r); body.castShadow = true; g.add(body);
  [-1, 1].forEach(sd => {
    const ear = new T.Mesh(new T.ConeGeometry(r * .3, r * .45, 12), pink); ear.position.set(sd * r * .55, r * .82, 0); ear.rotation.z = -sd * .35; g.add(ear);
    const eye = new T.Mesh(GEO.ball, white); eye.scale.setScalar(r * .2); eye.position.set(sd * r * .36, r * .2, r * .85); g.add(eye); face.eyes.push(eye);
    const pup = new T.Mesh(GEO.ball, black); pup.scale.setScalar(r * .1); pup.position.set(sd * r * .33, r * .14, r * 1.02); g.add(pup); face.pups.push(pup);
    const brow = new T.Mesh(new T.BoxGeometry(r * .42, r * .09, r * .08), dark); brow.position.set(sd * r * .34, r * .47, r * .88); brow.rotation.z = sd * .42; brow.userData.sd = sd; g.add(brow); face.brows.push(brow);   // cross brows, sloping down to the middle
    const nos = new T.Mesh(GEO.ball, dark); nos.scale.set(r * .06, r * .09, r * .04); nos.position.set(sd * r * .12, -r * .16, r * 1.18); g.add(nos);
  });
  const sn = new T.Mesh(new T.CylinderGeometry(r * .34, r * .36, r * .3, 20), snout); sn.rotation.x = Math.PI / 2; sn.position.set(0, -r * .16, r * 1.0); g.add(sn);
  const mouth = new T.Mesh(new T.TorusGeometry(r * .16, r * .03, 6, 12, Math.PI), dark); mouth.position.set(0, -r * .62, r * .8); g.add(mouth);   // a frown
  const shout = new T.Mesh(GEO.ball, std(0x5a1626)); shout.scale.set(r * .2, r * .13, r * .08); shout.position.set(0, -r * .58, r * .84); shout.visible = false; g.add(shout);   // a furious open mouth, for flying
  Object.assign(face, { frown: mouth, shout, skin: pink, r }); g.userData.face = face;
  return g;
}
// Launched pigs go from annoyed to furious: brows slammed down, eyes narrowed, mouth wide open, face flushed red.
function angry(o, on) {
  const f = o.userData.face; if (!f) return; const r = f.r;
  f.brows.forEach(b => { const sd = b.userData.sd; b.rotation.z = sd * (on ? .85 : .42); b.position.y = r * (on ? .36 : .47); b.position.x = sd * r * (on ? .3 : .34); });
  f.eyes.forEach(e => e.scale.set(r * .2, r * (on ? .12 : .2), r * .2));
  f.pups.forEach(p => p.scale.setScalar(r * (on ? .075 : .1)));
  f.frown.visible = !on; f.shout.visible = on;
  f.skin.emissive = new T.Color(on ? 0xd0101c : 0x000000).convertSRGBToLinear(); f.skin.emissiveIntensity = on ? .55 : 0;
}
function robinModel() {
  const r = BIRD_R * K, g = new T.Group(), brown = std(0x7a5233, { roughness: .7 }), red = std(0xe0522a, { roughness: .6 }), cream = std(0xf3e8d4), beak = std(0xf2b631), white = std(0xffffff, { roughness: .3 }), black = std(0x111111);
  const body = new T.Mesh(GEO.ball || (GEO.ball = new T.SphereGeometry(1, 32, 20)), brown); body.scale.setScalar(r); body.castShadow = true; g.add(body);
  const breast = new T.Mesh(GEO.ball, red); breast.scale.set(r * .72, r * .7, r * .55); breast.position.set(-r * .25, -r * .12, r * .55); g.add(breast);
  const belly = new T.Mesh(GEO.ball, cream); belly.scale.set(r * .45, r * .3, r * .4); belly.position.set(0, -r * .62, r * .55); g.add(belly);
  const bk = new T.Mesh(new T.ConeGeometry(r * .16, r * .42, 10), beak); bk.rotation.z = Math.PI / 2; bk.position.set(-r * 1.08, r * .12, r * .3); g.add(bk);
  const eye = new T.Mesh(GEO.ball, white); eye.scale.setScalar(r * .17); eye.position.set(-r * .45, r * .36, r * .76); g.add(eye);
  const pup = new T.Mesh(GEO.ball, black); pup.scale.setScalar(r * .09); pup.position.set(-r * .5, r * .34, r * .9); g.add(pup);
  const brow = new T.Mesh(new T.BoxGeometry(r * .38, r * .08, r * .08), black); brow.position.set(-r * .42, r * .58, r * .82); brow.rotation.z = -.35; g.add(brow);
  const tail = new T.Mesh(new T.BoxGeometry(r * .5, r * .14, r * .4), brown); tail.position.set(r * 1.0, r * .2, 0); tail.rotation.z = .5; g.add(tail);
  return g;
}
function blockModel(mat, w, h, body) {
  let geo;
  if (body.label === "roof") {
    const sh = new T.Shape(), v = body.vertices.map(p => ({ x: (p.x - body.position.x) * K, y: -(p.y - body.position.y) * K }));
    sh.moveTo(v[0].x, v[0].y); v.slice(1).forEach(p => sh.lineTo(p.x, p.y)); sh.closePath();
    geo = new T.ExtrudeGeometry(sh, { depth: .8, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 1 }); geo.translate(0, 0, -.4);
  } else geo = new T.BoxGeometry(w * K, h * K, mat === MAT.tnt ? TNT * K : .7);
  const m = new T.Mesh(geo, std(mat.c, { map: mat.tex ? TEX[mat.tex] : null, roughness: mat === MAT.snow ? .25 : .8, transparent: mat === MAT.snow, opacity: mat === MAT.snow ? .9 : 1 }));
  m.castShadow = true; m.receiveShadow = true; m.userData.base = new T.Color(mat.c).convertSRGBToLinear();
  return m;
}
function place(o, x, y, a, z) { o.position.set(x * K, (GY - y) * K, z == null ? o.position.z : z); o.rotation.z = -(a || 0); }
function drop(o) { scene.remove(o); o.traverse(c => { if (c.geometry && c.geometry !== GEO.ball && c.geometry !== GEO.bit) c.geometry.dispose(); if (c.material) c.material.dispose(); }); }

/* ---------- the sky, painted by OGL on its own layer: deep blue, a slow aurora and twinkling stars ---------- */
const SKY_FRAG = `precision highp float; uniform float uTime; uniform vec2 uRes; varying vec2 vUv;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main(){
  vec2 uv = vUv; float t = uTime;
  vec3 c = mix(vec3(.23, .39, .64), vec3(.024, .07, .165), smoothstep(.15, .95, uv.y));
  // the aurora: three soft ribbons drifting across the top half
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float y = .66 + fi * .07 + .06 * sin(uv.x * 3.1 + t * .17 + fi * 1.7) + .03 * sin(uv.x * 8.3 - t * .29 + fi);
    float band = exp(-pow((uv.y - y) * (13.0 - fi * 2.0), 2.0));
    float rays = .55 + .45 * sin(uv.x * 46.0 + t * .6 + fi * 3.0 + sin(uv.x * 9.0 + t * .2) * 2.0);
    vec3 ac = mix(vec3(.15, .95, .62), vec3(.33, .82, .95), fi * .5);
    c += ac * band * rays * (.34 - fi * .07) * smoothstep(.35, .7, uv.y);
  }
  // stars that twinkle
  vec2 g = uv * uRes / 6.0, cell = floor(g), f = fract(g) - .5; float r = h(cell);
  if (r > .985) c += vec3(1.0) * (1.0 - smoothstep(.0, .18, length(f))) * (.55 + .45 * sin(t * (1.5 + r * 3.0) + r * 40.0)) * smoothstep(.3, .6, uv.y);
  gl_FragColor = vec4(c, 1.0);
}`;
function makeSky() {
  if (!OGL) return;   // without OGL the page's own gradient shows through instead
  try {
    const r = new OGL.Renderer({ canvas: $(".migsky"), dpr: 1, alpha: false }), gl = r.gl;
    const geo = new OGL.Geometry(gl, { position: { size: 2, data: new Float32Array([-1, -1, 3, -1, -1, 3]) }, uv: { size: 2, data: new Float32Array([0, 0, 2, 0, 0, 2]) } });
    const prog = new OGL.Program(gl, { vertex: "attribute vec2 position; attribute vec2 uv; varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position, 0.0, 1.0); }", fragment: SKY_FRAG, uniforms: { uTime: { value: 0 }, uRes: { value: [1, 1] } }, depthTest: false });
    SKY = { r, prog, mesh: new OGL.Mesh(gl, { geometry: geo, program: prog }) };
  } catch (e) { SKY = {}; }
}
function sky(dt) {
  if (!SKY.r) return;
  SKY.prog.uniforms.uTime.value += dt; SKY.prog.uniforms.uRes.value = [SKY.r.gl.canvas.width, SKY.r.gl.canvas.height];
  SKY.r.render({ scene: SKY.mesh });
}

/* ---------- the game ---------- */
function clearWorld() {
  if (!S) return;
  S.things.forEach(t => drop(t.obj)); S.fx.forEach(f => drop(f.o));
  if (engine) { M.World.clear(engine.world, false); M.Engine.clear(engine); }
}
function newRun(level, score) {
  clearWorld();
  S = { level, score: score || 0, startScore: score || 0, things: [], birds: 0, pigsLeft: LEVELS[level].pigs, pig: null, drag: null, aim: { x: 0, y: 0 }, t: 0, calm: 0, mode: "play", fx: [], endT: 0, overlay: null, booms: [] };
  engine = M.Engine.create({ positionIterations: 12, velocityIterations: 10, enableSleeping: true });
  engine.gravity.y = 1;
  M.Composite.add(engine.world, M.Bodies.rectangle(VW / 2, GY + 100, VW * 4, 200, { isStatic: true, friction: .9, label: "ground" }));
  for (const p of LEVELS[level].parts) {
    if (p[0] === "bird") { addBird(p[1], p[2]); continue; }
    if (p[0] === "roof") {
      const [, x, baseY, w, hgt] = p, verts = [{ x: -w / 2, y: 0 }, { x: w / 2, y: 0 }, { x: 0, y: -hgt }];
      const body = M.Bodies.fromVertices(x, baseY - hgt / 3, [verts], { friction: .8, density: MAT.roof.d, label: "roof", sleepThreshold: 30 });
      M.Body.setPosition(body, { x, y: baseY - hgt / 3 });
      addBlock(body, MAT.roof, w, hgt); continue;
    }
    const [k, x, y, w, hgt] = p, mat = MAT[k];
    const body = M.Bodies.rectangle(x, y, w, hgt, k === "rock" ? { isStatic: true, friction: .9, label: "rock" } : { friction: mat.f, density: mat.d, label: k === "tnt" ? "tnt" : "block", chamfer: { radius: 2 }, sleepThreshold: 30 });
    addBlock(body, mat, w, hgt);
  }
  M.Events.on(engine, "collisionStart", onHit);
  loadPig(); hud();
  $("#migN").textContent = LEVELS[level].name;
}
function addBlock(body, mat, w, h) {
  M.Composite.add(engine.world, body);
  const t = { body, mat, dmg: 0, kind: body.label === "tnt" ? "tnt" : "block", obj: blockModel(mat, w, h, body) };
  scene.add(t.obj); place(t.obj, body.position.x, body.position.y, body.angle, 0);
  S.things.push(t);
}
function addBird(x, y) {
  const body = M.Bodies.circle(x, y, BIRD_R, { friction: .6, density: .0012, restitution: .1, label: "bird", sleepThreshold: 30 });
  M.Composite.add(engine.world, body);
  const obj = robinModel(); scene.add(obj); place(obj, x, y, 0, 0);
  S.things.push({ body, obj, kind: "bird" }); S.birds++;
}
function loadPig() {
  if (S.pigsLeft <= 0) { S.pig = null; queue(); return; }
  S.pigsLeft--;
  const body = M.Bodies.circle(SLING.x, SLING.y, PIG_R, { density: .004, friction: .7, restitution: .25, label: "pig", sleepThreshold: Infinity });
  M.Body.setStatic(body, true);   // held in the slingshot (made static after creation so it gets its proper weight back on launch)
  M.Composite.add(engine.world, body);
  const obj = pigModel(); scene.add(obj); place(obj, SLING.x, SLING.y, 0, 0);
  const t = { body, obj, kind: "pig", flying: false, life: 0, slow: 0 };
  S.things.push(t); S.pig = t; S.aim = { x: 0, y: 0 }; hud(); queue();
}
function queue() { SL.queue.forEach((q, i) => { q.visible = i < S.pigsLeft; }); }
function gone(t) { t.gone = true; M.Composite.remove(engine.world, t.body); drop(t.obj); wakeAll(); }
// Resting pieces "sleep" to keep stacks steady. Whenever something is knocked out, wake everything,
// so anything that was resting on it feels gravity again and falls if it's no longer held up.
function wakeAll() { if (engine) M.Composite.allBodies(engine.world).forEach(b => { if (!b.isStatic) M.Sleeping.set(b, false); }); }
function popBird(t) {
  if (t.gone) return; gone(t); S.birds--; S.score += 500;
  burst(t.body.position.x, t.body.position.y, [0xe0522a, 0x7a5233, 0xf3e8d4], 16);
  float("+500", t.body.position.x, t.body.position.y); AU.pop(); hud();
  if (S.birds <= 0 && S.mode === "play") { S.mode = "won"; S.endT = 0; }
}
function breakBlock(t) {
  if (t.gone || !t.mat.hp) return; gone(t);
  const b = t.body, bb = b.bounds;
  for (let i = 0; i < 12; i++) {
    const x = bb.min.x + Math.random() * (bb.max.x - bb.min.x), y = bb.min.y + Math.random() * (bb.max.y - bb.min.y);
    S.fx.push(bit(x, y, t.mat.bits[i % t.mat.bits.length], 4 + Math.random() * 7, (Math.random() - .5) * 300, -80 - Math.random() * 220));
  }
  if (t.mat.pts) { S.score += t.mat.pts; float("+" + t.mat.pts, b.position.x, b.position.y, true); hud(); }
  AU.crack(t.mat === MAT.snow);
}
function explode(t) {
  if (t.gone) return; const c = { x: t.body.position.x, y: t.body.position.y }; gone(t);
  const R = 230;
  S.score += 200; float("BOOM!", c.x, c.y - 30, false, true); hud(); AU.boom(); CAM.shake = .6;
  const ball = new T.Mesh(GEO.ball, new T.MeshBasicMaterial({ color: 0xffa23a, transparent: true, opacity: .95, blending: T.AdditiveBlending, depthWrite: false }));
  const core = new T.Mesh(GEO.ball, new T.MeshBasicMaterial({ color: 0xfff2b0, transparent: true, opacity: 1, blending: T.AdditiveBlending, depthWrite: false }));
  const light = new T.PointLight(0xff9a40, 6, 9, 2); const fire = new T.Group(); fire.add(ball, core, light); scene.add(fire); place(fire, c.x, c.y, 0, .2);
  S.fx.push({ o: fire, life: 0, max: .6, fire: { ball, core, light, R } });
  for (let i = 0; i < 22; i++) { const a = Math.random() * 6.283, s = 220 + Math.random() * 420; S.fx.push(bit(c.x, c.y, i % 3 ? (Math.random() < .5 ? 0xffb02e : 0xff6a1a) : 0x333333, 5 + Math.random() * 9, Math.cos(a) * s, Math.sin(a) * s - 160, (Math.random() - .5) * 400)); }
  for (const o of S.things.slice()) {
    if (o.gone || o === t || o.body.isStatic && o.kind !== "pig") continue;
    const dx = o.body.position.x - c.x, dy = o.body.position.y - c.y, d = Math.hypot(dx, dy); if (d > R) continue;
    const k = 1 - d / R;
    if (o.kind === "bird" && k > .25) { popBird(o); continue; }
    if (o.kind === "tnt") { S.booms.push({ t: o, at: S.t + .12 + Math.random() * .1 }); continue; }   // chain reaction
    if (o.kind === "block" && k > .55) { breakBlock(o); continue; }
    if (o.kind === "block") o.dmg += 14 * k;
    M.Sleeping.set(o.body, false);
    const dv = 20 * k * Math.min(1.5, 7 / Math.max(1, o.body.mass)), l = d || 1;
    M.Body.setVelocity(o.body, { x: o.body.velocity.x + dx / l * dv, y: o.body.velocity.y + dy / l * dv - 4 * k });
    M.Body.setAngularVelocity(o.body, o.body.angularVelocity + (Math.random() - .5) * .25 * k);
  }
}
function removePig(t) { if (t.gone) return; gone(t); burst(t.body.position.x, t.body.position.y, [0xf7a8b8, 0xffffff], 10); if (!t.hit && S.mode === "play" && S.birds > 0) mock(); }
// A pig that touched nothing but snow: the robins hop about and jeer.
const TAUNTS = ["Missed!", "Ha! Not even close!", "Cheep shot!", "Is that all you've got?", "Tweet tweet, try again!", "We're still here!", "Swing and a miss!", "Over here, piggy!", "Nice try!", "Too slow!"];
function mock() {
  const birds = S.things.filter(t => t.kind === "bird" && !t.gone); if (!birds.length) return;
  birds.forEach((b, i) => setTimeout(() => { if (b.gone || !engine) return; M.Sleeping.set(b.body, false); M.Body.setVelocity(b.body, { x: 0, y: -5 - Math.random() * 2 }); }, i * 120));
  const who = birds[Math.floor(Math.random() * birds.length)], p = toScreen(who.body.position.x, who.body.position.y - 70);
  const el = document.createElement("div"); el.className = "migsay"; el.textContent = TAUNTS[Math.floor(Math.random() * TAUNTS.length)];
  el.style.left = p.x + "%"; el.style.top = p.y + "%"; root.appendChild(el); setTimeout(() => el.remove(), 2200);
  AU.laugh();
}
function onHit(ev) {
  if (S.t < 1.2) return;   // let the bird houses settle first
  for (const p of ev.pairs) {
    const a = p.bodyA, b = p.bodyB, rv = Math.hypot(a.velocity.x - b.velocity.x, a.velocity.y - b.velocity.y);
    if (rv > 2.5) AU.thud(rv);
    for (const [me, other] of [[a, b], [b, a]]) {
      const t = S.things.find(x => x.body === me); if (!t || t.gone) continue;
      if (t.kind === "pig" && other.label !== "ground") t.hit = true;   // it reached the bird house (so no jeering)
      if (t.kind === "pig" && other.label === "ground") me.frictionAir = .045;   // pigs slow down in the snow rather than rolling for ever
      const hit = other.label === "pig" ? rv * 1.6 : rv;
      if (t.kind === "bird") { if (rv > (other.label === "pig" ? 1.6 : 3.4)) popBird(t); }
      else if (t.kind === "tnt") { if (hit > t.mat.hp) S.booms.push({ t, at: S.t + .05 }); }
      else if (t.kind === "block" && t.mat.hp && hit > 2.2) {
        t.dmg += hit - 1.5;
        if (t.dmg >= t.mat.hp) breakBlock(t); else t.obj.material.color.copy(t.obj.userData.base).multiplyScalar(1 - .45 * t.dmg / t.mat.hp);   // darker as it cracks
      }
    }
  }
}
function bit(x, y, col, r, vx, vy, vz) {
  const o = new T.Mesh(GEO.bit || (GEO.bit = new T.BoxGeometry(1, 1, 1)), std(col, { roughness: .6 })); o.scale.setScalar(r * K * 1.6); o.castShadow = true; scene.add(o);
  return { o, x, y, z: (Math.random() - .5) * 40, vx, vy, vz: vz || (Math.random() - .5) * 200, spin: (Math.random() - .5) * 14, life: 0, max: .7 + Math.random() * .5, s0: r * K * 1.6 };
}
function burst(x, y, cols, n) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = 140 + Math.random() * 280; S.fx.push(bit(x, y, cols[i % cols.length], 4 + Math.random() * 6, Math.cos(a) * s, Math.sin(a) * s - 140)); } }
function toScreen(x, y) { const v = new T.Vector3(x * K, (GY - y) * K, 0).project(camera); return { x: (v.x + 1) / 2 * 100, y: (1 - v.y) / 2 * 100 }; }
function float(text, x, y, small, big) {
  const p = toScreen(x, y), el = document.createElement("div"); el.className = "migf" + (small ? " sm" : "") + (big ? " boom" : ""); el.textContent = text;
  el.style.left = p.x + "%"; el.style.top = p.y + "%"; root.appendChild(el); setTimeout(() => el.remove(), 1100);
}
function hud() {
  if (!S) return;
  $("#migL").textContent = (S.level + 1) + " of " + LEVELS.length;
  $("#migB").textContent = S.birds;
  $("#migP").textContent = S.pigsLeft + (S.pig && !S.pig.flying ? 1 : 0);
  $("#migS").textContent = S.score.toLocaleString("en-GB");
}

/* ---------- aiming: press anywhere, drag back, let go ---------- */
function pxToWorld() { return (2 * CAM.d * Math.tan(T.MathUtils.degToRad(camera.fov / 2)) / K) / Math.max(1, renderer.domElement.clientHeight); }
function setAim(dx, dy) {
  const d = Math.hypot(dx, dy); if (d > PULL) { dx *= PULL / d; dy *= PULL / d; }
  if (dx > 40) dx = 40;   // you pull back, not forwards
  S.aim = { x: dx, y: dy }; M.Body.setPosition(S.pig.body, { x: SLING.x + dx, y: SLING.y + dy });
}
const canAim = () => S && !S.overlay && S.mode === "play" && S.pig && !S.pig.flying;
function down(e) {
  if (e.target.closest && e.target.closest("button")) return;
  e.preventDefault();
  if (S && S.overlay) return next();
  if (!canAim()) return;
  S.drag = { sx: e.clientX, sy: e.clientY, ax: S.aim.x, ay: S.aim.y };
  try { root.setPointerCapture(e.pointerId); } catch (x) {}
}
function move(e) {
  if (!S || !S.drag || !canAim()) return;
  const f = pxToWorld(); setAim(S.drag.ax + (e.clientX - S.drag.sx) * f * 1.4, S.drag.ay + (e.clientY - S.drag.sy) * f * 1.4);
  if (Math.random() < .12) AU.stretch();
}
function up() { if (!S || !S.drag) return; S.drag = null; fire(); }
function fire() {
  if (!canAim()) return;
  const dx = -S.aim.x, dy = -S.aim.y;
  if (Math.hypot(dx, dy) < 18) { setAim(0, 0); return; }   // barely pulled: put it back
  const t = S.pig; M.Body.setStatic(t.body, false); M.Sleeping.set(t.body, false); M.Body.setVelocity(t.body, { x: dx * .2, y: dy * .2 });   // wake it: a sleeping body would hang in mid-air M.Body.setAngularVelocity(t.body, -.05);
  t.flying = true; S.pig = null; S.aim = { x: 0, y: 0 }; angry(t.obj, true); AU.launch(); hud();
}

function step(dt) {
  S.t += dt;
  acc += dt; let n = 0; while (acc >= 1 / 60 && n < 4) { M.Engine.update(engine, 1000 / 60); acc -= 1 / 60; n++; }
  for (let i = S.booms.length - 1; i >= 0; i--) if (S.t >= S.booms[i].at) { const b = S.booms.splice(i, 1)[0]; explode(b.t); }
  let moving = 0, follow = null;
  for (const t of S.things) {
    if (t.gone) continue; const b = t.body, sp = b.speed;
    if (b.position.y > GY + 400 || b.position.x < -400 || b.position.x > VW + 500) { if (t.kind === "bird") popBird(t); else if (t.kind === "pig") removePig(t); else gone(t); continue; }
    if (sp > .25 && t.kind !== "pig" && !b.isStatic) moving++;
    if (t.kind === "pig" && t.flying) {
      t.life += dt; t.slow = sp < .3 ? t.slow + dt : 0; moving++; follow = b.position;
      if (t.slow > 1 || t.life > 9) removePig(t);
    }
    if (t.kind === "pig" && t.flying && !t.hit) place(t.obj, b.position.x, b.position.y, -Math.atan2(-b.velocity.y, b.velocity.x) * .45);   // a flying pig faces forwards, leaning into its flight, until it hits something
    else if (!b.isStatic || t.kind === "pig") place(t.obj, b.position.x, b.position.y, b.angle);
  }
  S.things = S.things.filter(t => !t.gone);
  const flying = S.things.some(t => t.kind === "pig" && t.flying);
  if (S.mode === "play" && !S.pig && !flying && !S.booms.length) {
    if (S.pigsLeft > 0) { S.calm += dt; if (S.calm > .5) { S.calm = 0; loadPig(); } }
    else { S.calm = moving ? 0 : S.calm + dt; S.endT += dt; if (S.calm > 1.2 || S.endT > 7) lose(); }
  }
  if (S.mode === "won") { S.endT += dt; if (S.endT > 1.4) win(); }
  for (let i = S.fx.length - 1; i >= 0; i--) {
    const f = S.fx[i]; f.life += dt; const k = f.life / f.max;
    if (f.fire) { const s = (40 + f.fire.R * 2 * Math.sqrt(k)) * K * .5; f.fire.ball.scale.setScalar(s); f.fire.core.scale.setScalar(s * .55); f.fire.ball.material.opacity = .95 * (1 - k); f.fire.core.material.opacity = 1 - k; f.fire.light.intensity = 6 * (1 - k); }
    else { f.vy += 700 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; if (f.y > GY - 4) { f.y = GY - 4; f.vy *= -.3; f.vx *= .7; } place(f.o, f.x, f.y, f.life * f.spin, f.z * K); f.o.rotation.x += f.spin * dt; f.o.scale.setScalar(f.s0 * Math.max(0, 1 - k * k)); }
    if (f.life > f.max) { drop(f.o); S.fx.splice(i, 1); }
  }
  // the camera drifts a little after a flying pig, and shakes after a blast
  CAM.px += ((follow ? Math.min(follow.x, 1500) * K * .3 + CAM.x * .7 : CAM.x) - CAM.px) * Math.min(1, dt * 2);
  drawSling();
}
function drawSling() {
  const p = S.pig ? S.pig.body.position : SLING;
  band(SL.bandBack, SLING.x + 24, SLING.y - 8, -.12, p.x, p.y);
  band(SL.bandFront, SLING.x - 24, SLING.y - 8, .12, p.x, p.y);
  const aiming = S.pig && (S.aim.x || S.aim.y);
  let x = p.x, y = p.y, vx = -S.aim.x * .2, vy = -S.aim.y * .2;
  SL.dots.forEach((d, i) => {
    for (let k = 0; k < 3; k++) { x += vx; y += vy; vy += .278; vx *= .99; vy *= .99; }
    d.visible = !!aiming; d.material.opacity = .9 - i * .045; place(d, x, y, 0, 0);
  });
}
function band(m, x1, y1, z, x2, y2) {
  const a = new T.Vector3(x1 * K, (GY - y1) * K, z), b = new T.Vector3(x2 * K, (GY - y2) * K, z * .3), dir = b.clone().sub(a);
  m.position.copy(a); m.scale.set(1, Math.max(.01, dir.length()), 1); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize());
}
function win() {
  S.mode = "over"; const left = S.pigsLeft + (S.pig ? 1 : 0), bonus = left * 1000; S.score += bonus; hud(); AU.win();
  if (S.level === LEVELS.length - 1) return finish("Every bird house is cleared!", "The pigs are finally a little less annoyed.");
  show("Level " + (S.level + 1) + " cleared!", bonus ? "Bonus: " + left + (left === 1 ? " unused pig" : " unused pigs") + " \u00d7 1,000" : "Every robin is out.", S.score.toLocaleString("en-GB") + " points", "Click for level " + (S.level + 2) + ": " + LEVELS[S.level + 1].name, "next");
}
function lose() {
  S.mode = "over"; AU.lose();
  show("The robins are barely bothered", "You ran out of pigs. Have another go at level " + (S.level + 1) + ".", S.birds + (S.birds === 1 ? " robin left" : " robins left"), "Click to try again", "retry");
}
function finish(t, p) {
  S.mode = "over"; if (window.__xmasGameEnded) window.__xmasGameEnded();
  const nb = S.score > best; if (nb) { best = S.score; try { localStorage.setItem("manBest", best); } catch (e) {} }
  show(t, p, S.score.toLocaleString("en-GB") + " points", "Click to play again", "restart", nb && S.score ? "New personal best!" : "Your best: " + best.toLocaleString("en-GB"));
}
function show(t, p, big, hint, what, extra) {
  S.overlay = what; $("#migBy").hidden = true;
  $("#migT").textContent = t; $("#migPp").textContent = p; $("#migBig").textContent = big; $("#migH").textContent = hint;
  $("#migX").textContent = extra || ""; $("#migX").hidden = !extra; $("#migEnd").hidden = false;
}
function next() {
  const what = S && S.overlay; $("#migEnd").hidden = true;
  if (what === "start" || what === "restart") { newRun(0, 0); if (window.__xmasGameStart) window.__xmasGameStart("pigs"); }
  else if (what === "next") newRun(S.level + 1, S.score);
  else if (what === "retry") newRun(S.level, S.startScore);
}

/* ---------- camera and drawing ---------- */
function frameCam() {   // fit the whole play area (slingshot to the furthest bird house) on screen, whatever the screen's shape
  const w = renderer.domElement.clientWidth, h = Math.max(1, renderer.domElement.clientHeight), asp = w / h, t = Math.tan(T.MathUtils.degToRad(camera.fov / 2));
  const halfW = 8.6, halfH = 4.9;   // world span: x about 0.3 to 17.5, height about -0.6 to 9
  CAM.d = Math.max(halfH / t, halfW / (t * asp)); CAM.x = 8.9; CAM.y = 3.6;
  camera.aspect = asp; camera.updateProjectionMatrix();
}
function render(dt) {
  CAM.t += dt; if (CAM.shake > 0) CAM.shake = Math.max(0, CAM.shake - dt);
  const sh = CAM.shake * .35, sx = (Math.random() - .5) * sh, sy = (Math.random() - .5) * sh;
  camera.position.set(CAM.px + sx, CAM.y + .9 + sy, CAM.d); camera.lookAt(CAM.px + sx * .5, CAM.y + sy * .5, 0);
  const p = SL.snow.geometry.attributes.position, a = p.array;   // falling snow
  for (let i = 0; i < a.length; i += 3) { a[i + 1] -= dt * (.5 + (i % 7) * .08); a[i] += Math.sin(CAM.t * .8 + i) * dt * .15; if (a[i + 1] < 0) a[i + 1] += 14; }
  p.needsUpdate = true;
  renderer.render(scene, camera);
}
function loop(ts) { if (closed) return; const dt = Math.min(.05, (ts - last) / 1000 || 0); last = ts; frame(dt); raf = requestAnimationFrame(loop); }
function frame(dt) { if (!S) return; step(dt); sky(dt); render(dt); }
function resize() { if (!renderer || !root) return; renderer.setSize(root.clientWidth, root.clientHeight, false); frameCam(); if (SKY.r) SKY.r.setSize(root.clientWidth, root.clientHeight); }
function kd(e) {   // controls are the mouse (or touch) only: drag back and let go. Esc still leaves.
  if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); closeGame(); return; }
  if (e.target && e.target.closest && e.target.closest("#migRoot button") && (e.key === "Enter" || e.key === " ")) return;
  e.preventDefault(); e.stopPropagation();
}

const CSS = `#migRoot{position:fixed;inset:0;z-index:100000;background:linear-gradient(180deg,#06122a 0%,#1d3a6e 60%,#3a64a3 100%);font-family:'Segoe UI',Arial,sans-serif;color:#f2f7fb;overflow:hidden;user-select:none;-webkit-user-select:none;touch-action:none;cursor:grab}
#migRoot:active{cursor:grabbing}
#migRoot canvas{position:absolute;inset:0;width:100%;height:100%;display:block}#migRoot .migsky{z-index:0}#migRoot .mig3d{z-index:0}
#migRoot .migbar{position:absolute;top:14px;left:20px;right:20px;display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:22px;z-index:2;pointer-events:none}
#migRoot .migbar button{pointer-events:auto}
#migRoot .miglogo{display:inline-flex;flex-direction:column;gap:5px;font:800 26px/1 'Segoe UI',Arial,sans-serif;color:#fff}
#migRoot .miglogo i{font-style:normal;color:#5fd4de}#migRoot .miglogo sup{font-size:11px;font-weight:700;vertical-align:super;margin-left:1px}
#migRoot .miglogo::after{content:"";display:block;height:4px;width:100%;border-radius:2px;background:linear-gradient(90deg,#7fd3da 0 33.3%,#12a0ad 33.3% 66.6%,#4caf50 66.6%)}
#migRoot .migtitle{justify-self:start;font:700 30px/1 'Mountains of Christmas',Georgia,serif;color:#fff;text-shadow:0 2px 0 rgba(0,0,0,.4),0 0 22px rgba(95,212,222,.35);white-space:nowrap}
#migRoot .migbtns{display:flex;gap:8px}
#migRoot .migx{display:inline-flex;align-items:center;height:38px;background:rgba(6,18,42,.55);color:#e3f3f8;border:1px solid rgba(255,255,255,.25);border-radius:999px;padding:0 16px;font:600 14px 'Segoe UI',Arial,sans-serif;cursor:pointer;backdrop-filter:blur(6px)}
#migRoot .migx:hover{background:rgba(255,255,255,.15)}#migRoot .migx:focus-visible{outline:3px solid #5fd4de;outline-offset:2px}
#migRoot .migexit{background:#c8102e;border-color:#c8102e;color:#fff}#migRoot .migexit:hover{background:#a90d26}
#migRoot .mighud{position:absolute;top:72px;left:20px;right:20px;display:flex;gap:26px;z-index:2;pointer-events:none;font:700 14px 'Segoe UI',Arial,sans-serif;color:#dce9f5;text-shadow:0 2px 6px rgba(0,0,0,.7)}
#migRoot .mighud b{display:block;font:800 28px/1.05 'Segoe UI',Arial,sans-serif;color:#fff}#migRoot .mighud .sc{margin-left:auto;text-align:right}#migRoot .mighud .sc b{color:#ffd25a}
#migRoot .mighud .nm{align-self:end;font:700 24px/1 'Mountains of Christmas',Georgia,serif;color:#ffd25a;padding-bottom:2px}
#migRoot .migf{position:absolute;z-index:2;transform:translate(-50%,-50%);font:800 28px 'Segoe UI',Arial,sans-serif;color:#ffd25a;text-shadow:0 2px 0 rgba(0,0,0,.5);pointer-events:none;animation:migf 1.1s ease-out forwards}
#migRoot .migf.sm{font-size:18px;color:#fff}#migRoot .migf.boom{font-size:52px;color:#ff7a1a;text-shadow:0 3px 0 #5a1008,0 0 18px rgba(255,160,40,.8)}
#migRoot .migsay{position:absolute;z-index:2;transform:translate(-50%,-100%);padding:8px 14px;border-radius:16px;background:#fff;color:#13233f;font:800 17px 'Segoe UI',Arial,sans-serif;white-space:nowrap;box-shadow:0 6px 18px rgba(0,0,0,.35);pointer-events:none;animation:migsay 2.2s ease-out forwards}
#migRoot .migsay::after{content:"";position:absolute;left:50%;bottom:-9px;margin-left:-8px;border:9px solid transparent;border-bottom:0;border-top-color:#fff}
@keyframes migsay{0%{opacity:0;margin-top:10px;transform:translate(-50%,-100%) scale(.6)}12%{opacity:1;margin-top:0;transform:translate(-50%,-100%) scale(1.08)}20%{transform:translate(-50%,-100%) scale(1)}85%{opacity:1}100%{opacity:0;margin-top:-16px}}
@keyframes migf{from{opacity:1;margin-top:0}to{opacity:0;margin-top:-70px}}
#migRoot .migo{position:absolute;inset:0;z-index:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;text-align:center;padding:24px;background:rgba(4,10,20,.72);pointer-events:none}
#migRoot .migo[hidden]{display:none}
#migRoot .migo h3{font:700 clamp(44px,6vw,84px)/1.02 'Mountains of Christmas',Georgia,serif;margin:0;color:#fff;text-shadow:0 3px 0 rgba(0,0,0,.35);max-width:18ch}
#migRoot .migo p{margin:0;color:#b9d2de;max-width:46ch;font-size:17px}
#migRoot .migo .fun{display:inline-block;padding:6px 12px;border-radius:999px;background:rgba(242,193,78,.16);border:1px solid rgba(242,193,78,.55);color:#ffd25a;font-weight:700;font-size:15px}
#migRoot .big{font:800 32px/1.1 'Segoe UI',Arial,sans-serif;color:#f2f7fb}
#migRoot .hint{display:inline-block;margin-top:6px!important;padding:11px 24px;border-radius:999px;background:#c8202f;color:#fff!important;font-weight:800;box-shadow:0 4px 0 #7a1d1d}
#migRoot .byedg{color:#e8edf7!important;font:600 14px 'Segoe UI',Arial,sans-serif!important}#migRoot .byedg b{font-weight:800;color:#fff}#migRoot .byedg span{color:#5fd4de}#migRoot .byedg sup{font-size:9px;font-weight:700}
#migRoot .migkeys{position:absolute;left:0;right:0;bottom:14px;z-index:2;display:flex;justify-content:center;flex-wrap:wrap;gap:8px 22px;color:#3a4a66;font-size:14px;font-weight:600;pointer-events:none}
#migRoot .migkeys kbd{display:inline-flex;align-items:center;justify-content:center;min-width:26px;height:24px;margin-right:6px;padding:0 8px;border-radius:6px;background:#13233f;color:#fff;font:700 13px 'Segoe UI',Arial,sans-serif}
@media (max-width:700px){#migRoot .migtitle{display:none}#migRoot .mighud{gap:14px}#migRoot .mighud .nm{display:none}}
@media (max-height:520px){#migRoot .migkeys{display:none}#migRoot .mighud{top:62px}}`;

function loadScript(src) { return new Promise((ok, fail) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = fail; document.head.appendChild(s); }); }
function open() {
  if (window.__pdOpen) return;
  window.__pdOpen = true; closed = false;
  const st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
  root = document.createElement("div"); root.id = "migRoot"; root.setAttribute("role", "dialog"); root.setAttribute("aria-modal", "true"); root.setAttribute("aria-label", "Moderately Annoyed Pigs");
  root.innerHTML = '<canvas class="migsky" aria-hidden="true"></canvas><canvas class="mig3d" aria-hidden="true"></canvas>'
    + '<div class="migbar"><span class="miglogo" aria-label="ED&amp;G\u2122"><span>ED<i>&amp;</i>G<sup>&trade;</sup></span></span><span class="migtitle">Moderately Annoyed Pigs</span><span class="migbtns"><button class="migx migsnd" type="button"></button><button class="migx migexit" type="button">Exit</button></span></div>'
    + '<div class="mighud" aria-hidden="true"><span>Level<b id="migL">1 of 10</b></span><span class="nm" id="migN"></span><span>Robins<b id="migB">0</b></span><span>Pigs<b id="migP">0</b></span><span class="sc">Score<b id="migS">0</b></span></div>'
    + '<div class="migo" id="migEnd"><h3 id="migT">Moderately Annoyed Pigs</h3><p class="byedg" id="migBy">by <b>ED<span>&amp;</span>G</b><sup>&trade;</sup></p><p id="migPp">The robins have built bird houses and the pigs are annoyed about it!! Drag back to pull the pig in the slingshot, aim and let go to knock every robin out.</p><div class="big" id="migBig"></div><p id="migX" hidden></p><p class="fun">Just for fun &middot; not scored</p><p class="hint" id="migH">Click to start</p></div>'
    + '<div class="migo" id="migNo" hidden><h3>Sorry</h3><p>This device or browser can&rsquo;t show this game. Try another browser, or play one of the other games instead.</p></div>'
    + '<div class="migkeys" aria-hidden="true"><span><kbd>Drag back</kbd>and let go to fling the pig</span><span><kbd>Esc</kbd>exit</span></div>';
  const prev = document.body.style.overflow; document.body.style.overflow = "hidden"; document.body.appendChild(root); root._prev = prev; root._st = st;
  const sb = $(".migsnd"), setSb = () => { sb.textContent = muted ? "Sound off" : "Sound on"; };
  setSb(); sb.addEventListener("click", () => { muted = !muted; try { localStorage.setItem("manMute", muted ? "1" : "0"); } catch (e) {} setSb(); sb.blur(); });
  $(".migexit").addEventListener("click", closeGame);
  root.addEventListener("pointerdown", down); root.addEventListener("pointermove", move); root.addEventListener("pointerup", up); root.addEventListener("pointercancel", up);
  document.addEventListener("keydown", kd, true);
  if (matchMedia("(pointer: coarse)").matches) $("#migH").textContent = "Tap to start";
  const fail = () => { if (root) { $("#migEnd").hidden = true; $("#migNo").hidden = false; } };
  Promise.all([window.THREE ? null : loadScript("vendor/three-r128.min.js?v=r128"), window.Matter ? null : loadScript("vendor/matter-0.20.0.min.js?v=2026-12-22"),
    OGL ? null : import(new URL("vendor/ogl-1.0.11.min.mjs?v=2026-12-22", document.baseURI).href).then(m => { OGL = m; }).catch(() => {})]).then(() => {
    if (closed) return; T = window.THREE; M = window.Matter;
    try {
      renderer = new T.WebGLRenderer({ canvas: $(".mig3d"), antialias: true, alpha: true }); renderer.setClearColor(0x000000, 0);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.outputEncoding = T.sRGBEncoding;
    } catch (e) { return fail(); }
    scene = new T.Scene(); scene.fog = new T.Fog(0x3a64a3, 30, 75);
    camera = new T.PerspectiveCamera(34, 1, .1, 200);
    scene.add(new T.HemisphereLight(0xbcd4ff, 0xf4f8ff, .75));
    sun = new T.DirectionalLight(0xfff3dd, .95); sun.position.set(4, 14, 10); sun.target.position.set(10, 0, 0); sun.castShadow = true;
    Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -3, near: 1, far: 40 }); sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0005;
    scene.add(sun, sun.target);
    makeSky(); makeTextures(); GEO.ball = new T.SphereGeometry(1, 32, 20); GEO.bit = new T.BoxGeometry(1, 1, 1);
    buildScenery();
    S = { things: [], fx: [] };
    newRun(0, 0); S.overlay = "start"; $("#migEnd").hidden = false; $("#migBig").textContent = ""; $("#migBy").hidden = false;
    resize(); CAM.px = CAM.x; ro = new ResizeObserver(resize); ro.observe(root);
    last = performance.now(); raf = requestAnimationFrame(loop);
  }).catch(fail);
}
function closeGame() {
  if (closed) return; closed = true; cancelAnimationFrame(raf); AU.stop();
  document.removeEventListener("keydown", kd, true);
  if (ro) { ro.disconnect(); ro = null; }
  if (engine) { try { M.Engine.clear(engine); } catch (e) {} engine = null; }
  if (renderer) { try { renderer.dispose(); renderer.forceContextLoss(); } catch (e) {} }
  if (SKY.r) { try { const x = SKY.r.gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); } catch (e) {} } SKY = {};
  renderer = scene = camera = null; S = null; SL = {}; TEX = {}; GEO = {};
  if (root) { document.body.style.overflow = root._prev || ""; root._st.remove(); root.remove(); root = null; }
  window.__pdOpen = false;
}
window.XmasPigs = {
  open, close: closeGame,
  timeUp: () => { if (S && S.overlay !== "restart" && S.overlay !== "start") finish("Time\u2019s up!", "Five minutes of flinging: well done."); },
  live: () => (S ? S.score || 0 : 0),
  // for previews and tests
  __step: s => { if (S && renderer) frame(s); },
  __level: n => { $("#migEnd").hidden = true; newRun(n, 0); },


  __breakNth: n => { const b = S.things.filter(t => t.kind === "block")[n]; if (b) { b.mat.hp ? breakBlock(b) : gone(b); } },
  __roofY: () => { const r = S.things.find(t => t.body.label === "roof"); return r ? Math.round(r.body.position.y) : null; },
  __pigs: () => S && S.things.filter(t => t.kind === "pig").map(t => [Math.round(t.body.position.x), Math.round(t.body.position.y), +t.body.speed.toFixed(1), t.flying, !!t.hit, +t.slow.toFixed(1), +t.life.toFixed(1)]),
  __state: () => S && { mode: S.mode, overlay: S.overlay, birds: S.birds, pigs: S.pigsLeft, loaded: !!S.pig, level: S.level, score: S.score, blocks: S.things.filter(t => t.kind !== "bird" && t.kind !== "pig").length }
};
})();
