// Pulse website 3D scene: a chrome note with a light-spectrum sheen inside a ring of sound
// bars, and particles that re-form as you scroll (halo → sound wave → phone / PC / TV
// outlines → vortex → galaxy). With sound on, an original generated track drives the ring.
import * as THREE from './vendor/three.module.min.js';

const load = (p) => window.pulseLoad && window.pulseLoad(p);
const canvas = document.getElementById('gl');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile = matchMedia('(max-width: 760px)').matches || /Android|iPhone|iPad/i.test(navigator.userAgent);
const BG = 0x020405;

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, powerPreference: 'high-performance' });
} catch (e) {
  window.pulseNoGL && window.pulseNoGL();
  throw e;
}
renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 2));
renderer.setSize(innerWidth, innerHeight, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.setClearColor(BG, 1);
load(0.12);

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(BG, 0.045);
const camera = new THREE.PerspectiveCamera(36, innerWidth / innerHeight, 0.1, 120);
camera.position.set(0, 0, 13);

// ------------------------------------------------------------------ studio with coloured lights (for the chrome)
function makeEnvironment() {
  const env = new THREE.Scene();
  env.add(new THREE.Mesh(new THREE.BoxGeometry(20, 20, 20), new THREE.MeshBasicMaterial({ color: 0x030608, side: THREE.BackSide })));
  const panel = (w, h, rgb, x, y, z, ry = 0, rx = 0) => {
    const mat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
    mat.color.setRGB(rgb[0], rgb[1], rgb[2]);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    m.position.set(x, y, z); m.rotation.set(rx, ry, 0); env.add(m);
  };
  panel(14, 6, [3.6, 3.8, 4.0], 0, 2, 9.5);                     // soft white box in front
  panel(8, 3, [3.5, 3.6, 3.8], 0, 9.5, 2, 0, Math.PI / 2);       // top light
  panel(3, 12, [0.4, 2.6, 3.2], -9.5, 0, 2, Math.PI / 2);        // cyan strip left
  panel(3, 12, [2.2, 1.2, 3.4], 9.5, 1, 0, -Math.PI / 2);        // violet strip right
  panel(12, 3, [2.8, 1.2, 2.2], 0, -9.5, 4, 0, -Math.PI / 2);    // pink bounce from below
  panel(5, 5, [1.6, 2.2, 2.6], 0, 2, -9.5);                      // back light
  const pmrem = new THREE.PMREMGenerator(renderer);
  const rt = pmrem.fromScene(env, 0.03);
  pmrem.dispose();
  return rt.texture;
}
scene.environment = makeEnvironment();
load(0.3);

// ------------------------------------------------------------------ the note (Pulse logo) in iridescent chrome
function noteShape() {
  const s = new THREE.Shape();
  s.moveTo(12, -3);
  s.lineTo(18.5, -3);
  s.quadraticCurveTo(19, -3, 19, -3.5);
  s.lineTo(19, -6.6);
  s.quadraticCurveTo(19, -7.1, 18.5, -7.1);
  s.lineTo(14, -7.1);
  s.lineTo(14, -17);
  s.absarc(10, -17, 4, 0, Math.atan2(3.45, 2), true);
  s.lineTo(12, -3);
  return s;
}
const noteGeo = new THREE.ExtrudeGeometry(noteShape(), {
  depth: 2.2, bevelEnabled: true, bevelThickness: 0.7, bevelSize: 0.45, bevelSegments: mobile ? 6 : 10, curveSegments: mobile ? 32 : 64,
});
noteGeo.center();
noteGeo.computeVertexNormals();
const chrome = new THREE.MeshPhysicalMaterial({
  color: 0xdfe8ee, metalness: 1, roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.06,
  iridescence: 1, iridescenceIOR: 1.55, iridescenceThicknessRange: [180, 820], envMapIntensity: 1.7,
});
const note = new THREE.Mesh(noteGeo, chrome);
note.scale.setScalar(0.135);
const noteGroup = new THREE.Group();
noteGroup.add(note);
scene.add(noteGroup);

const key = new THREE.DirectionalLight(0xe9f6ff, 1.6); key.position.set(4, 6, 6); scene.add(key);
const rimA = new THREE.PointLight(0x37e0ff, 26, 16, 2); rimA.position.set(-3.5, -1, -2.5); scene.add(rimA);
const rimB = new THREE.PointLight(0xa070ff, 22, 16, 2); rimB.position.set(3.5, 1.5, -2.5); scene.add(rimB);
scene.add(new THREE.AmbientLight(0x1a2630, 0.5));

// ------------------------------------------------------------------ ring of sound bars (spectrum colours)
const BARS = mobile ? 72 : 128;
const R = 2.75;
const barGeo = new THREE.BoxGeometry(0.028, 1, 0.028);
barGeo.translate(0, 0.5, 0);
const barMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
const bars = new THREE.InstancedMesh(barGeo, barMat, BARS);
const col = new THREE.Color();
for (let i = 0; i < BARS; i++) {
  const t = i / BARS, tri = 1 - Math.abs(t * 2 - 1); // cyan → violet → pink → violet → cyan around the ring
  col.setHSL((190 + tri * 140) / 360, 0.95, 0.68);
  bars.setColorAt(i, col);
}
noteGroup.add(bars);
const ringLine = new THREE.Mesh(
  new THREE.TorusGeometry(R - 0.12, 0.005, 8, 240),
  new THREE.MeshBasicMaterial({ color: 0xcfefff, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, fog: false }),
);
noteGroup.add(ringLine);
const glowTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'); const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, 'rgba(90,220,255,0.42)'); gr.addColorStop(0.35, 'rgba(140,120,255,0.13)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
})();
const glow = new THREE.Mesh(new THREE.PlaneGeometry(9.5, 9.5), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
glow.position.z = -1.5;
noteGroup.add(glow);
load(0.5);

// ------------------------------------------------------------------ particle formations
const N = mobile ? 3600 : 9000;
const rand = (a, b) => a + Math.random() * (b - a);
const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;

function halo(i) {
  if (i % 5 === 0) return [rand(-22, 22), rand(-14, 14), rand(-30, -4)];
  const u = Math.random() * Math.PI * 2, v = Math.acos(rand(-1, 1));
  const r = 3.4 + Math.pow(Math.random(), 2.2) * 4.5;
  return [r * Math.sin(v) * Math.cos(u), r * Math.cos(v) * 0.72, r * Math.sin(v) * Math.sin(u) * 0.6 - 1];
}
const WAVE_W = 26, WAVE_D = 12;
function wave(i) {
  const cols = Math.ceil(Math.sqrt(N * WAVE_W / WAVE_D));
  const x = ((i % cols) / cols - 0.5) * WAVE_W, z = -(Math.floor(i / cols) / (N / cols)) * WAVE_D;
  return [x + rand(-0.04, 0.04), -2.4, z + 2];
}
const segs = [];
function rrect(cx, cy, w, h, r) {
  const pts = []; const steps = 6;
  const corners = [[cx + w / 2 - r, cy + h / 2 - r, 0], [cx - w / 2 + r, cy + h / 2 - r, Math.PI / 2], [cx - w / 2 + r, cy - h / 2 + r, Math.PI], [cx + w / 2 - r, cy - h / 2 + r, Math.PI * 1.5]];
  for (const [x, y, a0] of corners) for (let k = 0; k <= steps; k++) { const a = a0 + (k / steps) * Math.PI / 2; pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
  for (let k = 0; k < pts.length; k++) segs.push([pts[k], pts[(k + 1) % pts.length]]);
}
const line = (a, b) => segs.push([a, b]);
rrect(-5.6, 0.2, 1.75, 3.5, 0.28); rrect(-5.6, 0.25, 1.48, 2.95, 0.12); line([-5.85, 1.8], [-5.35, 1.8]);
rrect(0, 0.75, 4.3, 2.75, 0.12); rrect(0, 0.78, 3.95, 2.35, 0.04);
line([-2.55, -0.75], [2.55, -0.75]); line([-2.55, -0.75], [-2.8, -1.05]); line([2.55, -0.75], [2.8, -1.05]); line([-2.8, -1.05], [2.8, -1.05]);
line([-0.5, -0.88], [0.5, -0.88]);
rrect(5.75, 0.75, 4.4, 2.65, 0.08); rrect(5.75, 0.75, 4.1, 2.35, 0.02);
line([5.35, -0.6], [5.1, -1.1]); line([6.15, -0.6], [6.4, -1.1]); line([4.7, -1.1], [6.8, -1.1]);
const segLen = segs.map(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1]));
const totalLen = segLen.reduce((a, b) => a + b, 0);
function devicesF(i) {
  if (i % 4 === 0) return [rand(-18, 18), rand(-10, 10), rand(-22, -6)];
  let d = Math.random() * totalLen, k = 0;
  while (d > segLen[k]) d -= segLen[k++];
  const [a, b] = segs[k], f = d / segLen[k];
  return [a[0] + (b[0] - a[0]) * f + gauss() * 0.02, a[1] + (b[1] - a[1]) * f + gauss() * 0.02, gauss() * 0.06];
}
function vortex() {
  const a = Math.random() * Math.PI * 2, r = 6 + gauss() * 1.4, z = rand(-26, 4);
  return [Math.cos(a) * r, Math.sin(a) * r * 0.75, z];
}
function galaxy(i) {
  const arms = 3, arm = i % arms, d = Math.pow(Math.random(), 0.6) * 9;
  const a = arm / arms * Math.PI * 2 + d * 0.55 + gauss() * 0.35;
  return [Math.cos(a) * d, gauss() * 0.25 - 0.2, Math.sin(a) * d - 4];
}
const builders = [halo, wave, devicesF, vortex, galaxy];
const geo = new THREE.BufferGeometry();
builders.forEach((fn, k) => {
  const arr = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { const p = fn(i); arr[i * 3] = p[0]; arr[i * 3 + 1] = p[1]; arr[i * 3 + 2] = p[2]; }
  geo.setAttribute(k === 0 ? 'position' : 'p' + k, new THREE.BufferAttribute(arr, 3));
});
const seed = new Float32Array(N); for (let i = 0; i < N; i++) seed[i] = Math.random();
geo.setAttribute('seed', new THREE.BufferAttribute(seed, 1));
geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 60);

const pMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  uniforms: {
    uTime: { value: 0 }, uW: { value: [1, 0, 0, 0, 0] }, uBeat: { value: 0 }, uPx: { value: renderer.getPixelRatio() },
    uMouse: { value: new THREE.Vector2() }, uDevScale: { value: 1 }, uLevel: { value: 0 },
  },
  vertexShader: /* glsl */`
    attribute vec3 p1; attribute vec3 p2; attribute vec3 p3; attribute vec3 p4; attribute float seed;
    uniform float uTime; uniform float uW[5]; uniform float uBeat; uniform float uPx; uniform vec2 uMouse; uniform float uDevScale; uniform float uLevel;
    varying float vA; varying float vS;
    void main() {
      vec3 w1 = p1;
      float amp = 0.7 + uLevel * 1.4;
      w1.y += sin(w1.x * 0.45 + uTime * 1.3) * amp * cos(w1.z * 0.35 + uTime * 0.6) + sin(w1.x * 1.7 - uTime * 2.2) * 0.12;
      vec3 h = position;
      float a = uTime * 0.05 + seed * 6.28;
      h += vec3(sin(a * 3.0), cos(a * 2.0), sin(a * 2.5)) * 0.12;
      h *= 1.0 + uBeat * 0.05 * uLevel;
      vec3 v = p3; float ang = uTime * 0.06; v.xy = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * v.xy;
      vec3 g = p4; float ga = uTime * 0.04; g.xz = mat2(cos(ga), -sin(ga), sin(ga), cos(ga)) * g.xz;
      vec3 d = p2 * vec3(uDevScale, uDevScale, 1.0); d += vec3(0.0, sin(uTime + seed * 9.0) * 0.015, 0.0);
      vec3 pos = h * uW[0] + w1 * uW[1] + d * uW[2] + v * uW[3] + g * uW[4];
      float travel = 1.0 - max(max(max(uW[0], uW[1]), max(uW[2], uW[3])), uW[4]);
      pos += vec3(sin(seed * 40.0 + uTime), cos(seed * 31.0 + uTime * 0.7), sin(seed * 17.0)) * travel * 1.6;
      pos.xy += uMouse * (0.15 + seed * 0.35) * (1.0 - uW[2]);
      vec4 mv = modelViewMatrix * vec4(pos, 1.0);
      gl_Position = projectionMatrix * mv;
      float size = (0.45 + seed * 1.25) * (1.0 + uBeat * (0.3 + uLevel * 0.6) * uW[0]);
      size *= mix(1.0, 1.35, uW[2]);
      gl_PointSize = size * uPx * (26.0 / -mv.z);
      vA = smoothstep(42.0, 4.0, -mv.z) * (0.18 + seed * 0.55);
      vS = seed;
    }`,
  fragmentShader: /* glsl */`
    varying float vA; varying float vS;
    void main() {
      vec2 c = gl_PointCoord - 0.5; float r = length(c);
      float a = smoothstep(0.5, 0.0, r);
      vec3 cyan = vec3(0.49, 0.94, 1.0), violet = vec3(0.66, 0.6, 1.0), pink = vec3(1.0, 0.7, 0.9), white = vec3(0.92, 0.96, 1.0);
      vec3 col = vS < 0.45 ? mix(white, cyan, vS / 0.45) : (vS < 0.8 ? mix(cyan, violet, (vS - 0.45) / 0.35) : mix(violet, pink, (vS - 0.8) / 0.2));
      gl_FragColor = vec4(col, a * vA);
    }`,
});
const points = new THREE.Points(geo, pMat);
scene.add(points);

const wireArr = [];
for (const [a, b] of segs) wireArr.push(a[0], a[1], 0, b[0], b[1], 0);
const nodes = []; for (let i = 0; i < 160; i++) nodes.push(devicesF(1));
for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
  const a = nodes[i], b = nodes[j];
  if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 1.1 && Math.random() < 0.18) wireArr.push(a[0], a[1], a[2], b[0], b[1], b[2]);
}
const wireGeo = new THREE.BufferGeometry();
wireGeo.setAttribute('position', new THREE.Float32BufferAttribute(wireArr, 3));
const wireMat = new THREE.LineBasicMaterial({ color: 0x8fe9ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
const wires = new THREE.LineSegments(wireGeo, wireMat);
scene.add(wires);
load(0.75);

// ------------------------------------------------------------------ sound: an original track made in the browser
// A soft pad (Am – F – C – G), a gentle kick, hats and an arpeggio, generated with Web Audio.
const audio = { ctx: null, analyser: null, data: null, master: null, timer: null, on: false, next: 0, step: 0 };
const BPM = 96, STEP = 60 / BPM / 4; // 16th notes
const CHORDS = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]; // A minor, F, C, G (MIDI)
const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);
function setupAudio() {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const master = ctx.createGain(); master.gain.value = 0;
  const analyser = ctx.createAnalyser(); analyser.fftSize = 512; analyser.smoothingTimeConstant = 0.78;
  const comp = ctx.createDynamicsCompressor();
  master.connect(comp); comp.connect(analyser); analyser.connect(ctx.destination);
  // a short echo for the arpeggio
  const delay = ctx.createDelay(); delay.delayTime.value = STEP * 3;
  const fb = ctx.createGain(); fb.gain.value = 0.32; const wet = ctx.createGain(); wet.gain.value = 0.35;
  delay.connect(fb); fb.connect(delay); delay.connect(wet); wet.connect(master);
  const noise = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
  const nd = noise.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  Object.assign(audio, { ctx, master, analyser, data: new Uint8Array(analyser.frequencyBinCount), delay, noise });
}
function pad(chord, t, dur) {
  const { ctx, master } = audio;
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.Q.value = 0.6;
  const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.06, t + 1.2); g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.6);
  lp.connect(g); g.connect(master);
  for (const n of chord) for (const det of [-7, 7]) {
    const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = midi(n); o.detune.value = det;
    o.connect(lp); o.start(t); o.stop(t + dur + 0.7);
  }
  const sub = ctx.createOscillator(); sub.type = 'sine'; sub.frequency.value = midi(chord[0] - 24);
  const sg = ctx.createGain(); sg.gain.setValueAtTime(0, t); sg.gain.linearRampToValueAtTime(0.09, t + 0.4); sg.gain.linearRampToValueAtTime(0.0001, t + dur + 0.3);
  sub.connect(sg); sg.connect(master); sub.start(t); sub.stop(t + dur + 0.4);
}
function kick(t) {
  const { ctx, master } = audio;
  const o = ctx.createOscillator(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.22);
  const g = ctx.createGain(); g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.4);
}
function hat(t, v) {
  const { ctx, master, noise } = audio;
  const s = ctx.createBufferSource(); s.buffer = noise;
  const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 7500;
  const g = ctx.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
  s.connect(hp); hp.connect(g); g.connect(master); s.start(t); s.stop(t + 0.08);
}
function pluck(n, t) {
  const { ctx, master, delay } = audio;
  const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = midi(n);
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.07, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
  o.connect(g); g.connect(master); g.connect(delay); o.start(t); o.stop(t + 0.4);
}
function schedule() {
  const { ctx } = audio;
  while (audio.next < ctx.currentTime + 0.15) {
    const t = audio.next, s = audio.step % 128, bar = Math.floor(s / 16), chord = CHORDS[Math.floor(bar / 2) % 4];
    if (s % 32 === 0) pad(chord, t, STEP * 32);
    if (s % 4 === 0) kick(t);
    if (s % 4 === 2) hat(t, 0.05); else if (s % 2 === 1) hat(t, 0.018);
    if (s % 2 === 0 && bar % 2 === 1) { const pat = [0, 1, 2, 1, 2, 0, 1, 2]; pluck(chord[pat[(s / 2) % 8]] + 12, t); }
    audio.next += STEP; audio.step++;
  }
}
function soundOn(on) {
  if (on) {
    if (!audio.ctx) setupAudio();
    audio.ctx.resume();
    if (!audio.on) {
      audio.next = audio.ctx.currentTime + 0.05; audio.step = 0;
      audio.timer = setInterval(schedule, 25);
      audio.master.gain.cancelScheduledValues(audio.ctx.currentTime);
      audio.master.gain.linearRampToValueAtTime(0.9, audio.ctx.currentTime + 1.5);
    }
    audio.on = true;
  } else if (audio.ctx && audio.on) {
    audio.on = false;
    const t = audio.ctx.currentTime;
    audio.master.gain.cancelScheduledValues(t);
    audio.master.gain.setValueAtTime(audio.master.gain.value, t);
    audio.master.gain.linearRampToValueAtTime(0, t + 0.8);
    setTimeout(() => { if (!audio.on) { clearInterval(audio.timer); audio.ctx.suspend(); } }, 900);
  }
}
window.addEventListener('pulse:sound', (e) => soundOn(!!e.detail));
document.addEventListener('visibilitychange', () => { if (document.hidden && audio.on && audio.ctx) audio.ctx.suspend(); else if (!document.hidden && audio.on) audio.ctx.resume(); });

// ------------------------------------------------------------------ layout per section
function noteTargets() {
  const narrow = innerWidth / innerHeight < 0.85;
  const rtl = document.documentElement.dir === 'rtl';
  return [
    narrow ? [0, 2.25, 0, 0.58] : (rtl ? [-2.7, 0.55, 0, 1] : [3.5, 0.7, 0, 0.9]),
    [0, 3.4, -8, 0.0001],
    [0, 3.4, -10, 0.0001],
    [0, 0, -14, 0.0001],
    [0, 5, -8, 0.0001],
  ];
}
let targets = noteTargets();
window.addEventListener('pulse:lang', () => { targets = noteTargets(); });

const mouse = new THREE.Vector2(), mouseS = new THREE.Vector2();
addEventListener('pointermove', (e) => { mouse.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight * 2 - 1)); }, { passive: true });

function resize() {
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  const fitW = 17.5, dist = 15;
  const visibleW = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * dist * camera.aspect;
  pMat.uniforms.uDevScale.value = Math.min(1, visibleW / fitW);
  wires.scale.setScalar(pMat.uniforms.uDevScale.value);
  camera.updateProjectionMatrix();
  targets = noteTargets();
}
addEventListener('resize', resize);
resize();

// ------------------------------------------------------------------ animation
const tmp = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), ps = new THREE.Vector3(), zAxis = new THREE.Vector3(0, 0, 1);
const clock = new THREE.Clock();
let tSmooth = 0, running = true, level = 0, beatS = 0;
document.addEventListener('visibilitychange', () => { running = !document.hidden; if (running) { clock.getDelta(); requestAnimationFrame(frame); } });

const camZ = [13, 13.5, 15, 15.5, 14];
const camY = [0, -0.4, 0.4, 0, 1.2];

function frame() {
  if (!running) return;
  const dt = Math.min(clock.getDelta(), 0.05);
  const time = clock.elapsedTime * (reduceMotion ? 0.25 : 1);
  const target = (window.pulseScroll && window.pulseScroll.t) || 0;
  tSmooth += (target - tSmooth) * (1 - Math.pow(0.02, dt));
  mouseS.lerp(mouse, 1 - Math.pow(0.05, dt));

  const w = [0, 0, 0, 0, 0];
  for (let i = 0; i < 5; i++) w[i] = Math.max(0, 1 - Math.abs(tSmooth - i));
  pMat.uniforms.uW.value = w;
  pMat.uniforms.uTime.value = time;
  pMat.uniforms.uMouse.value.copy(mouseS);

  // the beat: from the real sound when it plays, otherwise a calm idle pulse
  const live = audio.on && audio.analyser;
  if (live) audio.analyser.getByteFrequencyData(audio.data);
  let beat;
  if (live) {
    let low = 0; for (let i = 1; i < 6; i++) low += audio.data[i];
    beat = Math.max(0, (low / 5 - 120) / 135);
    let all = 0; for (let i = 0; i < 96; i++) all += audio.data[i];
    level += (Math.min(1, all / 96 / 140) - level) * 0.1;
  } else {
    const beatPhase = (time * 96 / 60) % 1;
    beat = Math.pow(1 - beatPhase, 6) * 0.6;
    level += (0 - level) * 0.05;
  }
  beatS += (beat - beatS) * 0.35;
  pMat.uniforms.uBeat.value = beatS;
  pMat.uniforms.uLevel.value = level;

  const i0 = Math.min(4, Math.floor(tSmooth)), i1 = Math.min(4, i0 + 1), f = tSmooth - i0;
  const A = targets[i0], B = targets[i1];
  const ease = f * f * (3 - 2 * f);
  noteGroup.position.set(A[0] + (B[0] - A[0]) * ease, A[1] + (B[1] - A[1]) * ease + Math.sin(time * 0.9) * 0.08, A[2] + (B[2] - A[2]) * ease);
  const s = A[3] + (B[3] - A[3]) * ease;
  noteGroup.scale.setScalar(Math.max(0.0001, s * (1 + beatS * 0.02)));
  noteGroup.visible = s > 0.01;
  note.rotation.y = Math.sin(time * 0.45) * 0.6 + mouseS.x * 0.5;
  note.rotation.x = Math.sin(time * 0.3) * 0.12 - mouseS.y * 0.3;
  noteGroup.rotation.z = mouseS.x * -0.05;

  // ring bars: the real spectrum (mirrored around the ring), or a gentle idle wave
  const half = BARS / 2;
  for (let i = 0; i < BARS; i++) {
    const a = (i / BARS) * Math.PI * 2;
    let h;
    if (live) {
      const k = i < half ? i : BARS - 1 - i;             // mirror so the ring is symmetric
      const bin = Math.floor(2 + Math.pow(k / half, 1.6) * 150);
      h = 0.08 + Math.pow(audio.data[bin] / 255, 1.6) * 1.5;
    } else {
      const n = Math.sin(i * 0.37 + time * 2.1) * 0.5 + Math.sin(i * 0.13 - time * 1.3) * 0.5;
      h = 0.1 + Math.max(0, n) * 0.45 + beatS * (0.3 + 0.3 * Math.sin(i * 1.7)) ** 2;
    }
    ps.set(Math.cos(a) * R, Math.sin(a) * R, 0);
    q.setFromAxisAngle(zAxis, a - Math.PI / 2);
    sc.set(1, h, 1);
    tmp.compose(ps, q, sc);
    bars.setMatrixAt(i, tmp);
  }
  bars.instanceMatrix.needsUpdate = true;
  ringLine.material.opacity = 0.25 + beatS * 0.45;
  glow.material.opacity = 0.6 + beatS * 0.4 + level * 0.3;
  rimA.intensity = 20 + beatS * 30; rimB.intensity = 18 + level * 30;
  rimA.position.x = -3.5 + Math.sin(time * 0.4) * 1.2; rimB.position.y = 1.5 + Math.cos(time * 0.5) * 1.2;

  wireMat.opacity = Math.pow(w[2], 3) * 0.5;
  wireGeo.setDrawRange(0, Math.floor(wireArr.length / 3 * Math.min(1, w[2] * 1.4)));

  const cz = camZ[i0] + (camZ[i1] - camZ[i0]) * ease, cy = camY[i0] + (camY[i1] - camY[i0]) * ease;
  camera.position.x += (mouseS.x * 0.9 - camera.position.x) * 0.05;
  camera.position.y += (cy + mouseS.y * 0.6 - camera.position.y) * 0.05;
  camera.position.z += (cz - camera.position.z) * 0.08;
  camera.lookAt(0, cy * 0.5, -2);

  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}

Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise(r => setTimeout(r, 2500))])
  .catch(() => {})
  .then(() => {
    load(0.88);
    renderer.compile(scene, camera);
    renderer.render(scene, camera);
    load(1);
    requestAnimationFrame(frame);
  });
