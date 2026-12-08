import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { bakeSitting } from './people.js';
import * as S from './sets.js';
import { SLIDES } from './slides.js';
import { initUI } from './ui.js';
import { initLinkViz } from './linkviz.js';

const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer;
const canvas = document.getElementById('stage');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x03040a); scene.fog = new THREE.FogExp2(0x04050c, 0.03);
const camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.03, 300);
const env = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
const composer = new EffectComposer(renderer); composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.65, 0.45, 0.28); composer.addPass(bloom); composer.addPass(new OutputPass());

const U = { uTime: { value: 0 }, uDim: { value: 0 }, uSpot: { value: new THREE.Vector3(0, 10, 0) }, uSpotOn: { value: 0 } };
const H = S.helpers(env);
const loader = new GLTFLoader();
const parsed = async () => Promise.all(CHARS.map(n => loader.parseAsync(b64(ASSETS[n]), '')));
const variants = (await parsed()).map(g => bakeSitting(g, 'sit'));
const raised = (await parsed()).map(g => bakeSitting(g, 'raise'));
const prof = bakeSitting((await parsed())[13], 'point');
const ctx = { H, U, env, variants, raised, prof };

const builders = { hall: S.hallSet, tiles: S.tileSet, stack: S.stackSet, graph: S.graphSet, hero: S.heroSet, cube: S.cubeSet, podiums: S.podiumSet, seatmap: S.seatmapSet, timeline: S.timelineSet, skyline: S.skylineSet };
const sets = {};
for (const [k, f] of Object.entries(builders)) { const s = f(ctx); s.group.visible = false; scene.add(s.group); sets[k] = s; }
const anchors = { ...sets.hall.anchors, ...(sets.tiles.anchors || {}), ...(sets.skyline.anchors || {}) };
const K = SLIDES.map(s => ({ set: s.set, p: s.p || {}, fog: s.fog ?? 0.03, drift: s.drift ?? 1, ...s.cam(anchors), path: s.path ? s.path(anchors) : null, pathDur: s.pathDur || 10 }));

// ---------------- camera + transitions ----------------
const dipEl = document.getElementById('flash');
const cur = { pos: new THREE.Vector3(), tgt: new THREE.Vector3(), fov: 40 };
const tr = { from: null, to: null, t0: 0, dur: 2.2, dip: false, swapped: true, i: 0 };
const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
let activeSet = null;
function showSet(name, p) {
  for (const k in sets) sets[k].group.visible = k === name;
  activeSet = sets[name]; activeSet.enter?.(p);
}
function goTo(i, instant) {
  const to = K[i], prev = K[tr.i];
  tr.from = { pos: cur.pos.clone(), tgt: cur.tgt.clone(), fov: cur.fov, fog: scene.fog.density };
  tr.to = to; tr.i = i; tr.t0 = performance.now() / 1000;
  tr.dip = !instant && prev.set !== to.set;
  tr.dur = instant ? 1e-4 : tr.dip ? 1.8 : 2.3;
  tr.swapped = !tr.dip;
  if (!tr.dip) { showSet(to.set, to.p); }
  settle0 = performance.now() / 1000; const sl = SLIDES[i]; bloomT.s = GLOW * (sl.bloom ?? (to.set === 'hall' ? 0.65 : 0.38)); bloomT.th = sl.bloomTh ?? (to.set === 'hall' ? 0.28 : 0.42);
  if (instant) { cur.pos.copy(to.pos); cur.tgt.copy(to.tgt); cur.fov = to.fov; scene.fog.density = to.fog; bloom.strength = bloomT.s; bloom.threshold = bloomT.th; }
}
const bloomT = { s: 0.65, th: 0.28 };
const GLOW = 0.55; // global bloom damping (less glow on content slides)
let animT = 0, settle0 = 0; // animation clock: runs during transitions, then eases to a stop
const snap = document.getElementById('snap'), snapCtx = snap.getContext('2d');
function camUpdate(now) {
  const t = Math.min(1, (now - tr.t0) / tr.dur), fr = tr.from, to = tr.to; if (!to) return;
  if (to.path && tr.swapped) {
    const el = now - tr.t0, P = to.path(Math.min(1, el / to.pathDur)), w = tr.dip ? 1 : Math.min(1, el / 1.4), wb = w * w * (3 - 2 * w);
    cur.pos.lerpVectors(fr.pos, P.pos, wb); cur.tgt.lerpVectors(fr.tgt, P.tgt, wb); cur.fov = fr.fov + (P.fov - fr.fov) * wb; scene.fog.density = to.fog;
    if (tr.dip) { const f = Math.min(1, el / 0.55), sm = f * f * (3 - 2 * f); snap.style.opacity = (1 - sm).toFixed(3); snap.style.transform = `scale(${(1 + 0.07 * sm).toFixed(4)})`; snap.style.filter = `blur(${(sm * 8).toFixed(1)}px)`; } else snap.style.opacity = 0;
    dipEl.style.opacity = 0; return;
  }
  dipEl.style.opacity = 0;
  if (tr.dip) {
    // cross-scene: freeze the old frame, cross-fade it away while the new scene glides in (no black)
    if (!tr.swapped) return;
    const k = ease(t); const back = to.pos.clone().sub(to.tgt).multiplyScalar(1.28).add(to.tgt);
    cur.pos.lerpVectors(back, to.pos, k); cur.tgt.copy(to.tgt); cur.fov = to.fov + (1 - k) * 6;
    const f = Math.min(1, t / 0.55), sm = f * f * (3 - 2 * f);
    snap.style.opacity = (1 - sm).toFixed(3); snap.style.transform = `scale(${(1 + 0.07 * sm).toFixed(4)})`; snap.style.filter = `blur(${(sm * 8).toFixed(1)}px)`;
  } else {
    snap.style.opacity = 0;
    const k = ease(t);
    cur.pos.lerpVectors(fr.pos, to.pos, k); cur.pos.y += Math.sin(k * Math.PI) * Math.min(3, fr.pos.distanceTo(to.pos) * 0.15);
    { // rotate the view direction along an arc (slerp) instead of dragging the target point across the scene
      const d0 = fr.tgt.clone().sub(fr.pos), d1 = to.tgt.clone().sub(to.pos), L0 = d0.length(), L1 = d1.length();
      if (L0 < 1e-4 || L1 < 1e-4 || t >= 1) cur.tgt.lerpVectors(fr.tgt, to.tgt, t >= 1 ? 1 : k); else {
      const q = new THREE.Quaternion().setFromUnitVectors(d0.clone().normalize(), d1.clone().normalize()), kr = t * t * (3 - 2 * t);
      const dir = d0.normalize().applyQuaternion(new THREE.Quaternion().slerp(q, kr));
      cur.tgt.copy(cur.pos).addScaledVector(dir, L0 + (L1 - L0) * k); } }
    cur.fov = fr.fov + (to.fov - fr.fov) * k;
    scene.fog.density = fr.fog + (to.fog - fr.fog) * k;
  }
}
function takeSnap() {
  const c = renderer.domElement; snap.width = c.width; snap.height = c.height; snapCtx.drawImage(c, 0, 0);
  snap.style.opacity = 1; snap.style.transform = 'scale(1)'; snap.style.filter = 'blur(0px)';
  showSet(tr.to.set, tr.to.p); scene.fog.density = tr.to.fog; tr.swapped = true; tr.t0 = performance.now() / 1000; settle0 = tr.t0;
}

const ui = initUI({ slides: SLIDES, onGo: i => goTo(i) });
window.__frame = () => { const fw = Math.min(innerWidth, innerHeight * 16 / 9), fh = fw * 9 / 16; return { fw, fh, fl: (innerWidth - fw) / 2, ft: (innerHeight - fh) / 2, p: fw / 1920 }; };
window.__proj = v => { const p = v.clone().project(camera), F = window.__frame(); return [F.fl + (p.x + 1) / 2 * F.fw, F.ft + (1 - p.y) / 2 * F.fh]; };
initLinkViz('matrix');
function resize() { const F = window.__frame(), w = Math.round(F.fw), h = Math.round(F.fh); renderer.setSize(w, h, false); composer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();

const start = Math.max(0, SLIDES.findIndex(s => s.id === location.hash.slice(1)));
goTo(start, true);
if (start === 0) { // opening swoop
  cur.pos.set(0, 30, 40); cur.tgt.set(0, 0, -2); cur.fov = 50;
  tr.from = { pos: cur.pos.clone(), tgt: cur.tgt.clone(), fov: 50, fog: 0.015 }; tr.t0 = performance.now() / 1000; tr.dur = 5.5; tr.dip = false;
}
const clock = new THREE.Clock(); let driftCur = K[tr.i].drift;
function frame() {
  const dt = Math.min(0.05, clock.getDelta()), now = performance.now() / 1000;
  const since = now - settle0, rate = SLIDES[tr.i].live ? 1 : Math.max(0, Math.min(1, 1 - (since - 2.6) / 1.4));
  animT += dt * rate * rate * (3 - 2 * rate);
  U.uTime.value = animT;
  camUpdate(now);
  activeSet?.update(animT, dt, camera);
  driftCur += (K[tr.i].drift - driftCur) * (1 - Math.exp(-dt * 1.6)); const d = driftCur;
  camera.position.copy(cur.pos).add(new THREE.Vector3(Math.sin(animT * 0.21) * 0.18, Math.sin(animT * 0.17) * 0.1, Math.cos(animT * 0.19) * 0.18).multiplyScalar(d));
  camera.fov = cur.fov; camera.updateProjectionMatrix(); camera.lookAt(cur.tgt);
  bloom.strength += (bloomT.s - bloom.strength) * 0.05; bloom.threshold += (bloomT.th - bloom.threshold) * 0.05;
  composer.render();
  if (tr.dip && !tr.swapped) takeSnap();
  requestAnimationFrame(frame);
}
ui.ready(); window.DONE = 1; frame();
