/* Moderately Annoyed Pigs - The Pharmacy Christmas Competition 2026.
   Pull a round pig back in the slingshot and let go to fling it at the robins' bird houses.
   Knock every robin out to clear the level. Ten levels, each a little harder: wood splinters, snow blocks shatter,
   stone doesn't budge much, and TNT crates explode (and set each other off).
   Physics by Matter.js (vendor/matter-0.20.0.min.js), drawn with OGL (vendor/ogl-1.0.11.min.mjs).
   Mouse or touch to aim; Esc or Exit leaves. Just for fun: nothing is scored or saved, except your own best on this device. */
(function () {
if (window.XmasPigs) return;

const VW = 1600, VH = 1050, GY = 960;                 // the world: 1600 wide, ground surface at y 960 (y runs down, like Matter)
const SLING = { x: 250, y: GY - 190 }, PULL = 150, PIG_R = 30, BIRD_R = 24, TNT = 54;
const OUT = [0.23, 0.14, 0.07];
// materials: colour, density, friction, strength (how much hitting it takes to break; 0 = never), score when broken
const MAT = {
  wood:  { c: [0.78, 0.55, 0.32], d: .0016, f: .85, hp: 16, pts: 100, kind: 0, bits: [[.78, .55, .32], [.55, .36, .2]] },
  snow:  { c: [0.84, 0.92, 1.0],  d: .0009, f: .45, hp: 6,  pts: 50,  kind: 1, bits: [[.9, .96, 1], [.7, .85, 1]] },
  stone: { c: [0.58, 0.6, 0.66],  d: .004,  f: .9,  hp: 0,  pts: 0,   kind: 2, bits: [[.6, .62, .68]] },
  tnt:   { c: [0.82, 0.16, 0.12], d: .0012, f: .8,  hp: 3.5, pts: 200, kind: 3, bits: [[1, .6, .1], [.3, .3, .3]] },
  rock:  { c: [0.36, 0.4, 0.5],   d: 0,     f: .9,  hp: 0,  pts: 0,   kind: 2, bits: [] },
  roof:  { c: [0.74, 0.2, 0.18],  d: .0018, f: .8,  hp: 14, pts: 100, kind: 0, bits: [[.74, .2, .18], [.5, .12, .1]] }
};

let M, OGL, root, renderer, gl, camera, scene, progWood, progFlat, progBall, progBg, plane, tntTex, raf = 0, closed = true, last = 0, acc = 0, ro = null;
let engine = null, S = null, SL = {}, best = 0, muted = false;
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
    win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, .25, "triangle", .12, 0, i * .12)); },
    lose() { [392, 330, 262].forEach((f, i) => tone(f, .3, "triangle", .1, 0, i * .16)); },
    stop() { try { if (ac) ac.close(); } catch (e) {} ac = null; nb = null; }
  };
})();

/* ---------- shaders ---------- */
const V_LOCAL = `attribute vec3 position; attribute vec2 uv; uniform mat4 modelViewMatrix, projectionMatrix;
varying vec2 vUv; varying vec2 vL; void main(){ vUv = uv; vL = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
// blocks: 0 wood grain, 1 snow, 2 stone, 3 TNT crate (texture); cracks show as they take damage
const F_BLOCK = `precision highp float; uniform vec3 uColor; uniform float uKind, uDir, uDmg; uniform sampler2D tMap; varying vec2 vL; varying vec2 vUv;
float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){
  vec3 c = uColor;
  if (uKind < .5) { vec2 p = uDir > .5 ? vL.yx : vL; float g = sin(p.y * .55 + sin(p.x * .045) * 3.0) * .5 + .5; c *= .86 + .16 * g; }
  else if (uKind < 1.5) { c *= .94 + .08 * smoothstep(-30.0, 30.0, vL.y) ; c += .06 * smoothstep(.8, 1.0, sin((vL.x + vL.y) * .08)); }
  else if (uKind < 2.5) { vec2 cell = floor(vL / 6.0); c *= .9 + .14 * h(cell); }
  else { c = texture2D(tMap, vUv).rgb; }
  if (uDmg > 0.0) { float k = abs(sin(vL.x * .21 + vL.y * .37) * sin(vL.x * .13 - vL.y * .29)); c *= 1.0 - uDmg * .55 * (1.0 - smoothstep(.0, .06, k)); }
  gl_FragColor = vec4(c, 1.0);
}`;
const F_FLAT = `precision highp float; uniform vec3 uColor; uniform float uAlpha; void main(){ gl_FragColor = vec4(uColor, uAlpha); }`;
// round things drawn in the shader: 0 pig, 1 robin, 2 bit or dot, 3 explosion
const F_BALL = `precision highp float; uniform float uKind, uAlpha; uniform vec3 uColor; varying vec2 vUv;
float disc(vec2 p, vec2 c, vec2 r){ vec2 q = (p - c) / r; return 1.0 - smoothstep(.9, 1.0, length(q)); }
void main(){
  vec2 p = vUv * 2.0 - 1.0; vec4 col = vec4(0.0);
  if (uKind < .5) {   // a round, moderately annoyed pig
    vec3 pink = vec3(.98, .66, .72), dark = vec3(.55, .25, .32);
    col = mix(col, vec4(dark, 1.0), max(disc(p, vec2(-.5, .66), vec2(.27)), disc(p, vec2(.5, .66), vec2(.27))));
    col = mix(col, vec4(pink * .9, 1.0), max(disc(p, vec2(-.5, .66), vec2(.19)), disc(p, vec2(.5, .66), vec2(.19))));
    col = mix(col, vec4(dark, 1.0), disc(p, vec2(0.0, -.06), vec2(.88)));
    col = mix(col, vec4(pink, 1.0), disc(p, vec2(0.0, -.06), vec2(.8)));
    col.rgb = mix(col.rgb, pink * 1.06, disc(p, vec2(-.2, .25), vec2(.3)) * .35);
    col.rgb = mix(col.rgb, vec3(.93, .5, .58), disc(p, vec2(0.0, -.24), vec2(.32, .24)));
    col.rgb = mix(col.rgb, dark, max(disc(p, vec2(-.11, -.24), vec2(.06, .09)), disc(p, vec2(.11, -.24), vec2(.06, .09))));
    for (int i = 0; i < 2; i++) {
      float sd = i == 0 ? -1.0 : 1.0; vec2 e = vec2(.33 * sd, .16);
      col.rgb = mix(col.rgb, vec3(1.0), disc(p, e, vec2(.17)));
      col.rgb = mix(col.rgb, vec3(.08), disc(p, e + vec2(.03, -.05), vec2(.075)));
      // cross brows, slanting down towards the snout
      float by = e.y + .2 - (p.x * sd - .33) * -.55;
      col.rgb = mix(col.rgb, dark, (1.0 - smoothstep(.035, .06, abs(p.y - by))) * step(abs(p.x - e.x), .2));
    }
    col.rgb = mix(col.rgb, dark, (1.0 - smoothstep(.0, .025, abs(p.y + .5 + .25 * p.x * p.x))) * step(abs(p.x), .2));   // a grumpy frown
  } else if (uKind < 1.5) {   // a Christmas robin
    vec3 brown = vec3(.45, .3, .19), red = vec3(.88, .32, .16), ink = vec3(.2, .12, .07);
    col = mix(col, vec4(ink, 1.0), disc(p, vec2(.0), vec2(.92)));
    col = mix(col, vec4(brown, 1.0), disc(p, vec2(.0), vec2(.84)));
    col.rgb = mix(col.rgb, red, disc(p, vec2(-.16, -.14), vec2(.56, .52)));
    col.rgb = mix(col.rgb, vec3(.95, .9, .82), disc(p, vec2(.0, -.62), vec2(.4, .2)));
    vec2 b = p - vec2(-.78, .12);
    col = mix(col, vec4(.95, .72, .18, 1.0), step(b.x, .0) * step(-.22, b.x) * step(abs(b.y), (b.x + .22) * .6));
    vec2 e = vec2(-.36, .32);
    col.rgb = mix(col.rgb, vec3(1.0), disc(p, e, vec2(.15)));
    col.rgb = mix(col.rgb, vec3(.05), disc(p, e + vec2(-.03, -.02), vec2(.07)));
    col.rgb = mix(col.rgb, ink, (1.0 - smoothstep(.0, .03, abs(p.y - (.53 + (p.x + .36) * .35)))) * step(abs(p.x + .36), .2));
  } else if (uKind < 2.5) {
    col = vec4(uColor, 1.0) * disc(p, vec2(.0), vec2(1.0));
  } else {   // a fireball: hot centre, orange rim, fading out
    float r = length(p); vec3 c = mix(vec3(1.0, .95, .6), vec3(1.0, .45, .08), smoothstep(.0, .7, r));
    col = vec4(c, 1.0 - smoothstep(.55, 1.0, r));
  }
  col.a *= uAlpha; if (col.a < .01) discard; gl_FragColor = col;
}`;
// the sky, snowy hills, falling snow and the ground
const F_BG = `precision highp float; uniform float uTime; uniform vec2 uWorld; uniform float uGround; varying vec2 vUv;
float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
void main(){
  vec2 w = vec2(vUv.x, 1.0 - vUv.y) * uWorld;
  vec3 c = mix(vec3(.04, .1, .22), vec3(.2, .38, .62), smoothstep(0.0, uGround, w.y));
  vec2 mo = w - vec2(1350.0, 170.0); c += vec3(1.0, .97, .85) * (1.0 - smoothstep(58.0, 62.0, length(mo))) * .9 + vec3(.5, .6, .8) * .25 * exp(-length(mo) / 120.0);
  float h1 = uGround - 140.0 - 70.0 * sin(w.x * .004 + 1.0) - 40.0 * sin(w.x * .011);
  float h2 = uGround - 60.0 - 40.0 * sin(w.x * .006 + 3.0) - 20.0 * sin(w.x * .017);
  if (w.y > h1) c = mix(vec3(.62, .72, .88), c, .25);
  if (w.y > h2) c = vec3(.78, .86, .96);
  if (w.y > uGround) c = mix(vec3(.93, .96, 1.0), vec3(.8, .87, .97), smoothstep(uGround, uGround + 90.0, w.y)) * (w.y < uGround + 6.0 ? .88 : 1.0);
  for (int i = 0; i < 2; i++) {
    float s = i == 0 ? 60.0 : 34.0, sp = i == 0 ? 40.0 : 24.0;
    vec2 q = w + vec2(sin(uTime * .3 + float(i)) * 20.0, -uTime * sp);
    vec2 cell = floor(q / s), f = fract(q / s) - .5;
    if (h(cell + float(i) * 7.0) > .55) c = mix(c, vec3(1.0), (1.0 - smoothstep(.04, .09, length(f - (vec2(h(cell + 1.3), h(cell + 2.1)) - .5) * .6))) * (i == 0 ? .9 : .5));
  }
  gl_FragColor = vec4(c, 1.0);
}`;
function tntCanvas() {
  const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d");
  x.fillStyle = "#c62a1e"; x.fillRect(0, 0, 128, 128);
  x.fillStyle = "#8f1a12"; for (let i = 0; i < 128; i += 32) x.fillRect(0, i + 28, 128, 4);
  x.strokeStyle = "#5a1008"; x.lineWidth = 10; x.strokeRect(5, 5, 118, 118);
  x.fillStyle = "#ffd23f"; x.fillRect(14, 40, 100, 48);
  x.fillStyle = "#1a1a1a"; x.font = "900 40px 'Segoe UI', Arial, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("TNT", 64, 66);
  return c;
}

/* ---------- meshes ---------- */
function polyGeo(local, grow) {
  const pos = [], uv = [], n = local.length;
  const xs = local.map(p => p.x), ys = local.map(p => p.y), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0 || 1, hh = Math.max(...ys) - y0 || 1;
  const v = local.map(p => { if (!grow) return p; const l = Math.hypot(p.x, p.y) || 1; return { x: p.x + p.x / l * grow, y: p.y + p.y / l * grow }; });
  for (let i = 1; i < n - 1; i++) [v[0], v[i], v[i + 1]].forEach(p => { pos.push(p.x, -p.y, 0); uv.push((p.x - x0) / w, 1 - (p.y - y0) / hh); });
  return new OGL.Geometry(gl, { position: { size: 3, data: new Float32Array(pos) }, uv: { size: 2, data: new Float32Array(uv) } });
}
function flatMesh(geo, color, alpha, z) {
  const m = new OGL.Mesh(gl, { geometry: geo, program: progFlat }); m.col = color; m.alpha = alpha == null ? 1 : alpha;
  m.onBeforeRender(() => { progFlat.uniforms.uColor.value = m.col; progFlat.uniforms.uAlpha.value = m.alpha; });
  m.position.z = z || 0; m.setParent(scene); return m;
}
function ballMesh(r, kind, color, z) {
  const m = new OGL.Mesh(gl, { geometry: plane, program: progBall }); m.kind = kind; m.col = color || [1, 1, 1]; m.alpha = 1;
  m.onBeforeRender(() => { progBall.uniforms.uKind.value = m.kind; progBall.uniforms.uColor.value = m.col; progBall.uniforms.uAlpha.value = m.alpha; });
  m.scale.set(r * 2, r * 2, 1); m.position.z = z || 0; m.setParent(scene); return m;
}
function blockMeshes(body, mat, t) {
  const local = body.vertices.map(v => ({ x: v.x - body.position.x, y: v.y - body.position.y }));
  const o = new OGL.Mesh(gl, { geometry: polyGeo(local, 4), program: progFlat });
  o.onBeforeRender(() => { progFlat.uniforms.uColor.value = OUT; progFlat.uniforms.uAlpha.value = 1; });
  const b = body.bounds, dir = (b.max.y - b.min.y) > (b.max.x - b.min.x) ? 1 : 0;
  const f = new OGL.Mesh(gl, { geometry: polyGeo(local, 0), program: progWood });
  f.onBeforeRender(() => { const u = progWood.uniforms; u.uColor.value = mat.c; u.uKind.value = mat.kind; u.uDir.value = dir; u.uDmg.value = t && mat.hp ? Math.min(1, t.dmg / mat.hp) : 0; u.tMap.value = tntTex; });
  o.setParent(scene); f.setParent(scene); o.position.z = -.2; f.position.z = 0;
  return [o, f];
}
const place = (m, x, y, a, z) => { m.position.set(x, -y, z == null ? m.position.z : z); m.rotation.z = -(a || 0); };

/* ---------- the game ---------- */
function clearWorld() {
  if (!S) return;
  S.things.forEach(t => t.meshes.forEach(m => m.setParent(null)));
  S.fx.forEach(f => f.m.setParent(null));
  if (engine) { M.World.clear(engine.world, false); M.Engine.clear(engine); }
}
function newRun(level, score) {
  clearWorld();
  S = { level, score: score || 0, startScore: score || 0, things: [], birds: 0, pigsLeft: LEVELS[level].pigs, pig: null, drag: null, t: 0, calm: 0, mode: "play", fx: [], endT: 0, overlay: null, shake: 0, booms: [] };
  engine = M.Engine.create({ positionIterations: 12, velocityIterations: 10, enableSleeping: true });
  engine.gravity.y = 1;
  M.Composite.add(engine.world, M.Bodies.rectangle(VW / 2, GY + 100, VW * 3, 200, { isStatic: true, friction: .9, label: "ground" }));
  for (const p of LEVELS[level].parts) {
    if (p[0] === "bird") { addBird(p[1], p[2]); continue; }
    if (p[0] === "roof") {
      const [, x, baseY, w, hgt] = p, verts = [{ x: -w / 2, y: 0 }, { x: w / 2, y: 0 }, { x: 0, y: -hgt }];
      const body = M.Bodies.fromVertices(x, baseY - hgt / 3, [verts], { friction: .8, density: MAT.roof.d, label: "block", sleepThreshold: 30 });
      M.Body.setPosition(body, { x, y: baseY - hgt / 3 });
      addBlock(body, MAT.roof); continue;
    }
    const [k, x, y, w, hgt] = p, mat = MAT[k];
    const body = M.Bodies.rectangle(x, y, w, hgt, k === "rock" ? { isStatic: true, friction: .9, label: "rock" } : { friction: mat.f, density: mat.d, label: k === "tnt" ? "tnt" : "block", chamfer: { radius: 2 }, sleepThreshold: 30 });
    addBlock(body, mat);
  }
  M.Events.on(engine, "collisionStart", onHit);
  loadPig(); hud();
  $("#migN").textContent = LEVELS[level].name;
}
function addBlock(body, mat) {
  M.Composite.add(engine.world, body);
  const t = { body, mat, dmg: 0, kind: body.label === "tnt" ? "tnt" : "block" };
  t.meshes = blockMeshes(body, mat, t); if (body.isStatic) t.meshes.forEach(m => place(m, body.position.x, body.position.y, 0));
  S.things.push(t);
}
function addBird(x, y) {
  const body = M.Bodies.circle(x, y, BIRD_R, { friction: .6, density: .0012, restitution: .1, label: "bird", sleepThreshold: 30 });
  M.Composite.add(engine.world, body);
  S.things.push({ body, meshes: [ballMesh(BIRD_R, 1, null, .5)], kind: "bird" }); S.birds++;
}
function loadPig() {
  if (S.pigsLeft <= 0) { S.pig = null; return; }
  S.pigsLeft--;
  const body = M.Bodies.circle(SLING.x, SLING.y, PIG_R, { density: .004, friction: .7, restitution: .25, label: "pig" });
  M.Body.setStatic(body, true);   // held in the slingshot (made static after creation so it gets its proper weight back on launch)
  M.Composite.add(engine.world, body);
  const t = { body, meshes: [ballMesh(PIG_R, 0, null, 1)], kind: "pig", flying: false, life: 0, slow: 0 };
  S.things.push(t); S.pig = t; hud();
}
function gone(t) { t.gone = true; M.Composite.remove(engine.world, t.body); t.meshes.forEach(m => m.setParent(null)); }
function popBird(t) {
  if (t.gone) return; gone(t); S.birds--; S.score += 500;
  burst(t.body.position.x, t.body.position.y, [[.88, .32, .16], [.45, .3, .19], [.95, .9, .82]], 14);
  float("+500", t.body.position.x, t.body.position.y); AU.pop(); hud();
  if (S.birds <= 0 && S.mode === "play") { S.mode = "won"; S.endT = 0; }
}
function breakBlock(t) {
  if (t.gone || !t.mat.hp) return; gone(t);
  const b = t.body, bb = b.bounds;
  for (let i = 0; i < 10; i++) {   // splinters / snow chunks
    const x = bb.min.x + Math.random() * (bb.max.x - bb.min.x), y = bb.min.y + Math.random() * (bb.max.y - bb.min.y);
    S.fx.push(bit(x, y, t.mat.bits[i % t.mat.bits.length], 4 + Math.random() * 6, (Math.random() - .5) * 260, -60 - Math.random() * 200));
  }
  if (t.mat.pts) { S.score += t.mat.pts; float("+" + t.mat.pts, b.position.x, b.position.y, true); hud(); }
  AU.crack(t.mat === MAT.snow);
}
function explode(t) {
  if (t.gone) return; const c = { x: t.body.position.x, y: t.body.position.y }; gone(t);
  const R = 230;
  S.score += 200; float("BOOM!", c.x, c.y - 30, false, true); hud(); AU.boom(); S.shake = .55;
  S.fx.push({ m: ballMesh(40, 3, null, 4), x: c.x, y: c.y, vx: 0, vy: 0, life: 0, max: .55, grow: R * 1.1 });
  for (let i = 0; i < 18; i++) { const a = Math.random() * 6.283, s = 200 + Math.random() * 380; S.fx.push(bit(c.x, c.y, i % 3 ? [1, .55 + Math.random() * .3, .1] : [.25, .25, .28], 5 + Math.random() * 8, Math.cos(a) * s, Math.sin(a) * s - 150)); }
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
function removePig(t) { if (t.gone) return; gone(t); burst(t.body.position.x, t.body.position.y, [[.98, .66, .72], [1, 1, 1]], 8); }
function onHit(ev) {
  if (S.t < 1.2) return;   // let the bird houses settle first
  for (const p of ev.pairs) {
    const a = p.bodyA, b = p.bodyB, rv = Math.hypot(a.velocity.x - b.velocity.x, a.velocity.y - b.velocity.y);
    if (rv > 2.5) AU.thud(rv);
    for (const [me, other] of [[a, b], [b, a]]) {
      const t = S.things.find(x => x.body === me); if (!t || t.gone) continue;
      const hit = other.label === "pig" ? rv * 1.6 : rv;
      if (t.kind === "bird") { if (rv > (other.label === "pig" ? 1.6 : 3.4)) popBird(t); }
      else if (t.kind === "tnt") { if (hit > t.mat.hp) S.booms.push({ t, at: S.t + .05 }); }
      else if (t.kind === "block" && t.mat.hp && hit > 2.2) { t.dmg += hit - 1.5; if (t.dmg >= t.mat.hp) breakBlock(t); }
    }
  }
}
function bit(x, y, col, r, vx, vy) { return { m: ballMesh(r, 2, col, 3), x, y, vx, vy, life: 0, max: .6 + Math.random() * .5 }; }
function burst(x, y, cols, n) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = 120 + Math.random() * 260; S.fx.push(bit(x, y, cols[i % cols.length], 5 + Math.random() * 7, Math.cos(a) * s, Math.sin(a) * s - 120)); } }
function float(text, x, y, small, big) {
  const el = document.createElement("div"); el.className = "migf" + (small ? " sm" : "") + (big ? " boom" : ""); el.textContent = text;
  el.style.left = (x / VW * 100) + "%"; el.style.top = (y / VH * 100) + "%"; $(".migg").appendChild(el); setTimeout(() => el.remove(), 1100);
}
function hud() {
  if (!S) return;
  $("#migL").textContent = (S.level + 1) + " of " + LEVELS.length;
  $("#migB").textContent = S.birds;
  $("#migP").textContent = S.pigsLeft + (S.pig && !S.pig.flying ? 1 : 0);
  $("#migS").textContent = S.score.toLocaleString("en-GB");
}

/* aiming: drag the pig back from the slingshot and let go */
function toWorld(e) { const r = $(".migg").getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * VW, y: (e.clientY - r.top) / r.height * VH }; }
function aimFrom(w) { let dx = w.x - SLING.x, dy = w.y - SLING.y; const d = Math.hypot(dx, dy); if (d > PULL) { dx *= PULL / d; dy *= PULL / d; } return { dx, dy }; }
function down(e) {
  e.preventDefault();
  if (S && S.overlay) return next();
  if (!S || S.mode !== "play" || !S.pig || S.pig.flying) return;
  const w = toWorld(e), p = S.pig.body.position;
  if (Math.hypot(w.x - p.x, w.y - p.y) > 110) return;
  S.drag = { id: e.pointerId }; try { $(".migg").setPointerCapture(e.pointerId); } catch (x) {}
}
function move(e) {
  if (!S || !S.drag || !S.pig) return;
  const a = aimFrom(toWorld(e)); M.Body.setPosition(S.pig.body, { x: SLING.x + a.dx, y: SLING.y + a.dy });
  if (Math.random() < .15) AU.stretch();
}
function up() {
  if (!S || !S.drag || !S.pig) return; S.drag = null;
  const p = S.pig.body.position, dx = SLING.x - p.x, dy = SLING.y - p.y, d = Math.hypot(dx, dy);
  if (d < 18) { M.Body.setPosition(S.pig.body, SLING); return; }
  const t = S.pig; M.Body.setStatic(t.body, false); M.Body.setVelocity(t.body, { x: dx * .2, y: dy * .2 }); M.Body.setAngularVelocity(t.body, -.05);
  t.flying = true; S.pig = null; AU.launch(); hud();
}

function step(dt) {
  S.t += dt;
  acc += dt; let n = 0; while (acc >= 1 / 60 && n < 4) { M.Engine.update(engine, 1000 / 60); acc -= 1 / 60; n++; }
  for (let i = S.booms.length - 1; i >= 0; i--) if (S.t >= S.booms[i].at) { const b = S.booms.splice(i, 1)[0]; explode(b.t); }
  let moving = 0;
  for (const t of S.things) {
    if (t.gone) continue; const b = t.body, sp = b.speed;
    if (b.position.y > VH + 200 || b.position.x < -300 || b.position.x > VW + 300) { if (t.kind === "bird") popBird(t); else if (t.kind === "pig") removePig(t); else gone(t); continue; }
    if (sp > .25 && t.kind !== "pig" && !b.isStatic) moving++;
    if (t.kind === "pig" && t.flying) {
      t.life += dt; t.slow = sp < .3 ? t.slow + dt : 0; moving++;
      if (t.slow > 1 || t.life > 9) removePig(t);
    }
    if (!b.isStatic || t.kind === "pig") t.meshes.forEach(m => place(m, b.position.x, b.position.y, b.angle));
  }
  S.things = S.things.filter(t => !t.gone);
  const flying = S.things.some(t => t.kind === "pig" && t.flying);
  if (S.mode === "play" && !S.pig && !flying && !S.booms.length) {
    if (S.pigsLeft > 0) { S.calm += dt; if (S.calm > .5) { S.calm = 0; loadPig(); } }
    else { S.calm = moving ? 0 : S.calm + dt; S.endT += dt; if (S.calm > 1.2 || S.endT > 7) lose(); }
  }
  if (S.mode === "won") { S.endT += dt; if (S.endT > 1.4) win(); }
  for (let i = S.fx.length - 1; i >= 0; i--) {
    const f = S.fx[i]; f.life += dt;
    if (f.grow) { const k = f.life / f.max; f.m.scale.set(40 + f.grow * 2 * Math.sqrt(k), 40 + f.grow * 2 * Math.sqrt(k), 1); f.m.alpha = 1 - k * k; }
    else { f.vy += 600 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.m.alpha = Math.max(0, 1 - f.life / f.max); }
    place(f.m, f.x, f.y, 0);
    if (f.life > f.max) { f.m.setParent(null); S.fx.splice(i, 1); }
  }
  // camera shake after a blast
  if (S.shake > 0) S.shake = Math.max(0, S.shake - dt);
  const k = S.shake * 22; camera.position.x = (Math.random() - .5) * k; camera.position.y = (Math.random() - .5) * k;
  drawSling();
}
function drawSling() {
  const p = S.pig ? S.pig.body.position : SLING;
  band(SL.bandBack, SLING.x + 18, SLING.y - 6, p.x, p.y);
  band(SL.bandFront, SLING.x - 18, SLING.y - 6, p.x, p.y);
  const aiming = S.drag && S.pig;
  let x = p.x, y = p.y, vx = (SLING.x - p.x) * .2, vy = (SLING.y - p.y) * .2;
  SL.dots.forEach((d, i) => {
    for (let k = 0; k < 3; k++) { x += vx; y += vy; vy += .278; vx *= .99; vy *= .99; }
    d.alpha = aiming ? .8 - i * .045 : 0; place(d, x, y, 0);
  });
}
function band(m, x1, y1, x2, y2) { const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy); m.scale.set(Math.max(1, l), 9, 1); place(m, (x1 + x2) / 2, (y1 + y2) / 2, Math.atan2(dy, dx)); }
function win() {
  S.mode = "over"; const left = S.pigsLeft + (S.pig ? 1 : 0), bonus = left * 1000; S.score += bonus; hud(); AU.win();
  if (S.level === LEVELS.length - 1) return finish("Every bird house is cleared!", "Ten bird houses, and the pigs are finally a little less annoyed.");
  show("Level " + (S.level + 1) + " cleared!", bonus ? "Bonus: " + left + (left === 1 ? " unused pig" : " unused pigs") + " \u00d7 1,000" : "Every robin is out.", S.score.toLocaleString("en-GB") + " points", "Click or press Space for level " + (S.level + 2) + ": " + LEVELS[S.level + 1].name, "next");
}
function lose() {
  S.mode = "over"; AU.lose();
  show("The robins are barely bothered", "You ran out of pigs. Have another go at level " + (S.level + 1) + ".", S.birds + (S.birds === 1 ? " robin left" : " robins left"), "Click or press Space to try again", "retry");
}
function finish(t, p) {
  S.mode = "over"; if (window.__xmasGameEnded) window.__xmasGameEnded();
  const nb = S.score > best; if (nb) { best = S.score; try { localStorage.setItem("manBest", best); } catch (e) {} }
  show(t, p, S.score.toLocaleString("en-GB") + " points", "Click or press Space to play again", "restart", nb && S.score ? "New personal best!" : "Your best: " + best.toLocaleString("en-GB"));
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

function loop(ts) { if (closed) return; const dt = Math.min(.05, (ts - last) / 1000 || 0); last = ts; frame(dt); raf = requestAnimationFrame(loop); }
function frame(dt) { if (!S) return; step(dt); progBg.uniforms.uTime.value += dt; renderer.render({ scene, camera }); }
function resize() { if (!renderer || !root) return; const g = $(".migg"); renderer.setSize(g.clientWidth, g.clientHeight); }
function kd(e) {
  if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); closeGame(); return; }
  if (e.target && e.target.closest && e.target.closest("#migRoot button") && (e.key === "Enter" || e.key === " ")) return;
  e.preventDefault(); e.stopPropagation();
  if ((e.key === " " || e.key === "Enter") && !e.repeat && S && S.overlay) next();
}

const CSS = `#migRoot{position:fixed;inset:0;z-index:100000;background:radial-gradient(ellipse at 50% 0%,#14324a 0,#0a1828 45%,#050a14 100%);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;font-family:'Segoe UI',Arial,sans-serif;color:#f2f7fb;--mw:min(96vw,calc((100vh - 128px)*1600/1050))}
#migRoot .migbar{width:var(--mw);display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:22px}
#migRoot .miglogo{justify-self:start;display:inline-flex;flex-direction:column;gap:5px;font:800 26px/1 'Segoe UI',Arial,sans-serif;color:#fff}
#migRoot .miglogo i{font-style:normal;color:#5fd4de}#migRoot .miglogo sup{font-size:11px;font-weight:700;vertical-align:super;margin-left:1px}
#migRoot .miglogo::after{content:"";display:block;height:4px;width:100%;border-radius:2px;background:linear-gradient(90deg,#7fd3da 0 33.3%,#12a0ad 33.3% 66.6%,#4caf50 66.6%)}
#migRoot .migtitle{justify-self:start;font:700 30px/1 'Mountains of Christmas',Georgia,serif;color:#fff;text-shadow:0 2px 0 rgba(0,0,0,.4),0 0 22px rgba(95,212,222,.35);white-space:nowrap}
#migRoot .migbtns{justify-self:end;display:flex;gap:8px}
#migRoot .migx{display:inline-flex;align-items:center;height:38px;background:rgba(255,255,255,.07);color:#e3f3f8;border:1px solid rgba(255,255,255,.18);border-radius:999px;padding:0 16px;font:600 14px 'Segoe UI',Arial,sans-serif;cursor:pointer}
#migRoot .migx:hover{background:rgba(255,255,255,.15)}#migRoot .migx:focus-visible{outline:3px solid #5fd4de;outline-offset:2px}
#migRoot .migexit{background:#c8102e;border-color:#c8102e;color:#fff}#migRoot .migexit:hover{background:#a90d26}
#migRoot .migg{position:relative;width:var(--mw);aspect-ratio:1600/1050;background:#0b1f3f;border-radius:16px;overflow:hidden;border:1px solid rgba(127,211,218,.35);box-shadow:0 0 0 1px #000,0 24px 60px -20px rgba(0,0,0,.8),0 0 50px rgba(25,195,230,.18);user-select:none;-webkit-user-select:none;touch-action:none;cursor:grab}
#migRoot canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
#migRoot .mighud{position:absolute;top:12px;left:16px;right:16px;display:flex;gap:22px;pointer-events:none;font:700 14px 'Segoe UI',Arial,sans-serif;color:#dce9f5;text-shadow:0 2px 6px rgba(0,0,0,.6)}
#migRoot .mighud b{display:block;font:800 26px/1.05 'Segoe UI',Arial,sans-serif;color:#fff}#migRoot .mighud .sc{margin-left:auto;text-align:right}#migRoot .mighud .sc b{color:#ffd25a}
#migRoot .mighud .nm{align-self:end;font:700 22px/1 'Mountains of Christmas',Georgia,serif;color:#ffd25a;padding-bottom:2px}
#migRoot .migf{position:absolute;transform:translate(-50%,-50%);font:800 26px 'Segoe UI',Arial,sans-serif;color:#ffd25a;text-shadow:0 2px 0 rgba(0,0,0,.5);pointer-events:none;animation:migf 1.1s ease-out forwards}
#migRoot .migf.sm{font-size:17px;color:#fff}#migRoot .migf.boom{font-size:44px;color:#ff7a1a;text-shadow:0 3px 0 #5a1008,0 0 18px rgba(255,160,40,.8)}
@keyframes migf{from{opacity:1;margin-top:0}to{opacity:0;margin-top:-60px}}
#migRoot .migo{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;padding:24px;background:rgba(4,10,20,.82);pointer-events:none}
#migRoot .migo[hidden]{display:none}
#migRoot .migo h3{font:700 clamp(40px,5.4vw,70px)/1.02 'Mountains of Christmas',Georgia,serif;margin:0;color:#fff;text-shadow:0 3px 0 rgba(0,0,0,.35);max-width:18ch}
#migRoot .migo p{margin:0;color:#a9c6d4;max-width:46ch}
#migRoot .migo .fun{display:inline-block;padding:6px 12px;border-radius:999px;background:rgba(242,193,78,.16);border:1px solid rgba(242,193,78,.55);color:#ffd25a;font-weight:700}
#migRoot .big{font:800 30px/1.1 'Segoe UI',Arial,sans-serif;color:#f2f7fb}
#migRoot .hint{display:inline-block;margin-top:6px!important;padding:10px 22px;border-radius:999px;background:#c8202f;color:#fff!important;font-weight:800;box-shadow:0 4px 0 #7a1d1d}
#migRoot .byedg{color:#e8edf7!important;font:600 14px 'Segoe UI',Arial,sans-serif}#migRoot .byedg b{font-weight:800;color:#fff}#migRoot .byedg span{color:#5fd4de}#migRoot .byedg sup{font-size:9px;font-weight:700}
#migRoot .migkeys{width:var(--mw);display:flex;justify-content:center;flex-wrap:wrap;gap:8px 22px;color:#9fc3d2;font-size:14px}
#migRoot .migkeys kbd{display:inline-flex;align-items:center;justify-content:center;min-width:26px;height:24px;margin-right:6px;padding:0 8px;border-radius:6px;background:#f2f7fb;color:#13233f;font:700 14px 'Segoe UI',Arial,sans-serif;box-shadow:0 2px 0 #8fa3b1}
@media (max-height:520px){#migRoot .migkeys{display:none}#migRoot{--mw:min(96vw,calc((100vh - 76px)*1600/1050))}}`;

function loadScript(src) { return new Promise((ok, fail) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = fail; document.head.appendChild(s); }); }
function open() {
  if (window.__pdOpen) return;
  window.__pdOpen = true; closed = false;
  const st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
  root = document.createElement("div"); root.id = "migRoot"; root.setAttribute("role", "dialog"); root.setAttribute("aria-modal", "true"); root.setAttribute("aria-label", "Moderately Annoyed Pigs");
  root.innerHTML = '<div class="migbar"><span class="miglogo" aria-label="ED&amp;G\u2122"><span>ED<i>&amp;</i>G<sup>&trade;</sup></span></span><span class="migtitle">Moderately Annoyed Pigs</span><span class="migbtns"><button class="migx migsnd" type="button"></button><button class="migx migexit" type="button">Exit</button></span></div>'
    + '<div class="migg"><canvas aria-hidden="true"></canvas>'
    + '<div class="mighud" aria-hidden="true"><span>Level<b id="migL">1 of 10</b></span><span class="nm" id="migN"></span><span>Robins<b id="migB">0</b></span><span>Pigs<b id="migP">0</b></span><span class="sc">Score<b id="migS">0</b></span></div>'
    + '<div class="migo" id="migEnd"><h3 id="migT">Moderately Annoyed Pigs</h3><p class="byedg" id="migBy">by <b>ED<span>&amp;</span>G</b><sup>&trade;</sup></p><p id="migPp">The robins have built bird houses, and the pigs are annoyed about it. Pull a pig back in the slingshot, aim, and let go to knock every robin out. Wood splinters, snow shatters, stone holds firm, and TNT goes bang. Ten levels.</p><div class="big" id="migBig"></div><p id="migX" hidden></p><p class="fun">Just for fun &middot; not scored</p><p class="hint" id="migH">Click or press Space to start</p></div>'
    + '<div class="migo" id="migNo" hidden><h3>Sorry</h3><p>This device or browser can&rsquo;t show this game. Try another browser, or play one of the other games instead.</p></div></div>'
    + '<div class="migkeys" aria-hidden="true"><span><kbd>Drag</kbd>the pig back and let go</span><span><kbd>Esc</kbd>Exit</span></div>';
  const prev = document.body.style.overflow; document.body.style.overflow = "hidden"; document.body.appendChild(root); root._prev = prev; root._st = st;
  const sb = $(".migsnd"), setSb = () => { sb.textContent = muted ? "Sound off" : "Sound on"; };
  setSb(); sb.addEventListener("click", () => { muted = !muted; try { localStorage.setItem("manMute", muted ? "1" : "0"); } catch (e) {} setSb(); sb.blur(); });
  $(".migexit").addEventListener("click", closeGame);
  const g = $(".migg"); g.addEventListener("pointerdown", down); g.addEventListener("pointermove", move); g.addEventListener("pointerup", up); g.addEventListener("pointercancel", up);
  document.addEventListener("keydown", kd, true);
  if (matchMedia("(pointer: coarse)").matches) $("#migH").textContent = "Tap to start";
  const fail = () => { if (root) { $("#migEnd").hidden = true; $("#migNo").hidden = false; } };
  const libs = [OGL ? null : import(new URL("vendor/ogl-1.0.11.min.mjs?v=2026-12-22", document.baseURI).href).then(m => { OGL = m; }),
    window.Matter ? null : loadScript("vendor/matter-0.20.0.min.js?v=2026-12-22")];
  Promise.all(libs).then(() => {
    if (closed) return; M = window.Matter;
    try {
      renderer = new OGL.Renderer({ canvas: $(".migg canvas"), dpr: Math.min(window.devicePixelRatio || 1, 2), antialias: true });
      gl = renderer.gl; gl.clearColor(.04, .1, .22, 1);
      camera = new OGL.Camera(gl, { left: 0, right: VW, bottom: -VH, top: 0, near: .1, far: 100 }); camera.position.z = 50;
      scene = new OGL.Transform();
      plane = new OGL.Plane(gl);
      tntTex = new OGL.Texture(gl, { image: tntCanvas(), generateMipmaps: false, minFilter: gl.LINEAR });
      const opts = { cullFace: false };
      progWood = new OGL.Program(gl, Object.assign({ vertex: V_LOCAL, fragment: F_BLOCK, uniforms: { uColor: { value: [1, 1, 1] }, uKind: { value: 0 }, uDir: { value: 0 }, uDmg: { value: 0 }, tMap: { value: tntTex } } }, opts));
      progFlat = new OGL.Program(gl, Object.assign({ vertex: V_LOCAL, fragment: F_FLAT, transparent: true, uniforms: { uColor: { value: OUT }, uAlpha: { value: 1 } } }, opts));
      progBall = new OGL.Program(gl, Object.assign({ vertex: V_LOCAL, fragment: F_BALL, transparent: true, uniforms: { uKind: { value: 0 }, uColor: { value: [1, 1, 1] }, uAlpha: { value: 1 } } }, opts));
      progBg = new OGL.Program(gl, Object.assign({ vertex: V_LOCAL, fragment: F_BG, depthWrite: false, uniforms: { uTime: { value: 0 }, uWorld: { value: [VW, VH] }, uGround: { value: GY } } }, opts));
    } catch (e) { return fail(); }
    const bg = new OGL.Mesh(gl, { geometry: plane, program: progBg }); bg.scale.set(VW * 1.1, VH * 1.1, 1); bg.position.set(VW / 2, -VH / 2, -10); bg.setParent(scene);
    const stick = (x, y, w, h, a) => { const b = { vertices: [{ x: x - w / 2, y: y - h / 2 }, { x: x + w / 2, y: y - h / 2 }, { x: x + w / 2, y: y + h / 2 }, { x: x - w / 2, y: y + h / 2 }], position: { x, y }, bounds: { min: { x: 0, y: 0 }, max: { x: 0, y: 1 } } };
      blockMeshes(b, { c: [.5, .32, .17], kind: 0, hp: 0 }, null).forEach(m => { place(m, x, y, a || 0); m.position.z -= 3; }); };
    stick(SLING.x, GY - 85, 26, 170); stick(SLING.x - 22, SLING.y + 10, 18, 70, -.35); stick(SLING.x + 22, SLING.y + 10, 18, 70, .35);
    S = { things: [], fx: [] };
    const bandGeo = new OGL.Plane(gl);
    SL.bandBack = flatMesh(bandGeo, [.3, .16, .08], 1, -2.5); SL.bandFront = flatMesh(bandGeo, [.36, .19, .09], 1, 2);
    SL.dots = Array.from({ length: 14 }, () => ballMesh(9, 2, [1, .82, .3], 2.5));   // gold, so they stand out from the snow
    newRun(0, 0); S.overlay = "start"; $("#migEnd").hidden = false; $("#migBig").textContent = ""; $("#migBy").hidden = false;
    resize(); ro = new ResizeObserver(resize); ro.observe($(".migg"));
    last = performance.now(); raf = requestAnimationFrame(loop);
  }).catch(fail);
}
function closeGame() {
  if (closed) return; closed = true; cancelAnimationFrame(raf); AU.stop();
  document.removeEventListener("keydown", kd, true);
  if (ro) { ro.disconnect(); ro = null; }
  if (engine) { try { M.Engine.clear(engine); } catch (e) {} engine = null; }
  if (gl) { try { const x = gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); } catch (e) {} }
  renderer = gl = camera = scene = null; S = null; SL = {};
  if (root) { document.body.style.overflow = root._prev || ""; root._st.remove(); root.remove(); root = null; }
  window.__pdOpen = false;
}
window.XmasPigs = {
  open, close: closeGame,
  timeUp: () => { if (S && S.overlay !== "restart" && S.overlay !== "start") finish("Time\u2019s up!", "Five minutes of flinging: well done."); },
  live: () => (S ? S.score || 0 : 0),
  // for previews and tests
  __step: s => { if (S && gl) frame(s); },
  __level: n => { $("#migEnd").hidden = true; newRun(n, 0); },
  __hold: (dx, dy) => { if (!S || !S.pig || S.pig.flying) return false; S.drag = {}; M.Body.setPosition(S.pig.body, { x: SLING.x + dx, y: SLING.y + dy }); return true; },
  __release: () => up(),
  __state: () => S && { mode: S.mode, overlay: S.overlay, birds: S.birds, pigs: S.pigsLeft, loaded: !!S.pig, level: S.level, score: S.score, blocks: S.things.filter(t => t.kind !== "bird" && t.kind !== "pig").length }
};
})();
