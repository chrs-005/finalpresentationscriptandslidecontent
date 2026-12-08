import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { clayMaterial } from './people.js';

export const CYAN = new THREE.Color(0x2ff3e0), VIOLET = new THREE.Color(0x8b5cff), RED = new THREE.Color(0xff3355), GREEN = new THREE.Color(0x3dff7a);
const rnd = (() => { let s = 11; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- shared helpers ----------
export function helpers(env) {
  const glow = (c, i = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), toneMapped: false });
  const glass = (c = 0x9fdcff, op = 0.16) => new THREE.MeshPhysicalMaterial({ color: new THREE.Color(c).multiplyScalar(0.35), metalness: 0.2, roughness: 0.12, envMap: env, envMapIntensity: 0.4, transparent: true, opacity: op * 0.8, depthWrite: false, side: THREE.DoubleSide });
  const edges = (geo, c, i = 1.2, th = 20) => new THREE.LineSegments(new THREE.EdgesGeometry(geo, th), new THREE.LineBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), toneMapped: false, transparent: true }));
  const dark = (c = 0x0b0c15, r = 0.5) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: 0.3, envMap: env, envMapIntensity: 0.35 });
  const rr = (w, h, r) => { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; };
  const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const hazeTex = canvasTex(256, 256, (x) => { const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); });
  const haze = (c, s, op = 0.25) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: hazeTex, color: c, transparent: true, opacity: op * 0.6, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false })); sp.scale.set(s, s * 0.6, 1); return sp; };
  const floor = (r = 40, c = 0x030308) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 64), new THREE.MeshStandardMaterial({ color: c, roughness: 0.2, metalness: 0.65, envMap: env, envMapIntensity: 0.12 })); m.rotation.x = -Math.PI / 2; return m; };
  const screenTex = canvasTex(600, 1240, (x) => {
    const g = x.createLinearGradient(0, 0, 600, 1240); g.addColorStop(0, '#0b0a2a'); g.addColorStop(0.5, '#1b0f4a'); g.addColorStop(1, '#090a22'); x.fillStyle = g; x.fillRect(0, 0, 600, 1240);
    const sw = (cx, cy, r, col, w) => { x.strokeStyle = col; x.lineWidth = w; x.shadowColor = col; x.shadowBlur = 60; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.stroke(); };
    x.globalAlpha = 0.9; sw(700, 150, 520, '#7a3cff', 30); sw(-150, 1350, 600, '#5a2bd8', 40); sw(850, 1100, 420, '#2fd0ff', 8); x.globalAlpha = 0.5; sw(300, 620, 330, '#2ff3e0', 4);
    x.shadowBlur = 0; x.globalAlpha = 1; x.fillStyle = '#000'; x.beginPath(); x.roundRect(220, 34, 160, 46, 23); x.fill();
  });
  // a believable phone at any scale (height = 1.6 units at s=1)
  const phone = (s = 1, screenColor = 0x9a94d8) => {
    const g = new THREE.Group();
    const bodyG = new THREE.ExtrudeGeometry(rr(0.74, 1.56, 0.1), { depth: 0.05, bevelEnabled: true, bevelThickness: 0.018, bevelSize: 0.02, bevelSegments: 5, curveSegments: 20 }); bodyG.center();
    const body = new THREE.Mesh(bodyG, new THREE.MeshPhysicalMaterial({ color: 0x9a92c8, metalness: 1, roughness: 0.22, envMap: env, envMapIntensity: 1.3, clearcoat: 0.6 }));
    const bez = new THREE.Mesh(new THREE.ShapeGeometry(rr(0.745, 1.565, 0.105), 20), new THREE.MeshBasicMaterial({ color: 0x020205 }));
    const scrG = new THREE.ShapeGeometry(rr(0.72, 1.54, 0.09), 20);
    { const uv = scrG.attributes.uv, ps = scrG.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, ps.getX(i) / 0.72 + 0.5, ps.getY(i) / 1.54 + 0.5); }
    const scr = new THREE.Mesh(scrG, new THREE.MeshBasicMaterial({ map: screenTex, color: screenColor }));
    bez.position.z = 0.0435; scr.position.z = 0.0445;
    g.add(body, bez, scr); g.scale.setScalar(s); g.userData.screen = scr; g.userData.body = body;
    return g;
  };
  // flowing light along a polyline (tube with animated pulse)
  const flowMat = (c, speed = 0.5, base = 0.25) => new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uC: { value: new THREE.Color(c) }, uSpeed: { value: speed }, uBase: { value: base }, uA: { value: 1 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `uniform float uTime; uniform vec3 uC; uniform float uSpeed; uniform float uBase; uniform float uA; varying vec2 vUv;
      void main(){ float s = fract(vUv.x*2.0 - uTime*uSpeed); float p = smoothstep(0.8,1.0,s)*2.5; gl_FragColor = vec4(uC*(uBase+p)*uA, 1.0); }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const tube = (pts, r, mat) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), Math.max(16, pts.length * 12), r, 6), mat);
  return { glow, glass, edges, dark, rr, canvasTex, haze, floor, phone, flowMat, tube, screenTex };
}

const lightRig = (g, hemi = 0.5) => { g.add(new THREE.HemisphereLight(0x7f88ff, 0x120c1a, hemi)); const k = new THREE.DirectionalLight(0xc9d0ff, 1.0); k.position.set(-4, 8, 6); g.add(k); };

// =====================================================================================
// HALL — the lecture hall with clay students. Supports focus: none | rogue | pair | all
// =====================================================================================
export function hallSet(ctx) {
  const { H, U, variants, env } = ctx;
  const g = new THREE.Group();
  const STAGE_Z = -6.2, CENTER = V(0, 0, STAGE_Z - 3), ROWS = 6, SEATS = 11, ARC = 0.95;
  const rowR = r => 7.4 + r * 1.35, rowY = r => r * 0.5;
  const darkMat = H.dark(0x0b0c15, 0.55), deskMat = new THREE.MeshStandardMaterial({ color: 0x3a2a30, roughness: 0.45, metalness: 0.1, envMap: env, envMapIntensity: 0.3 }), seatMat = H.dark(0x12141f, 0.7);
  const fadeMats = [darkMat, deskMat, seatMat].map(m => ({ m, c: m.color.clone(), e: m.envMapIntensity }));
  const glows = []; const G = (c, i) => { const m = H.glow(c, i); m.userData.base = m.color.clone(); glows.push(m); return m; };
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.MeshStandardMaterial({ color: 0x05060c, roughness: 0.35, metalness: 0.4, envMap: env, envMapIntensity: 0.2 }));
  fadeMats.push({ m: fl.material, c: fl.material.color.clone(), e: fl.material.envMapIntensity });
  fl.rotation.x = -Math.PI / 2; fl.position.y = -0.02; g.add(fl);
  for (let r = 0; r < ROWS; r++) {
    const R0 = rowR(r) - 0.7, R1 = rowR(r) + 0.65;
    const tier = new THREE.Mesh(new THREE.RingGeometry(R0, R1, 64, 1, Math.PI / 2 - ARC / 2 - 0.12, ARC + 0.24), darkMat); tier.rotation.x = -Math.PI / 2; tier.position.set(CENTER.x, rowY(r) + 0.001, CENTER.z); g.add(tier);
    if (r > 0) { const ris = new THREE.Mesh(new THREE.CylinderGeometry(R0, R0, 0.5, 64, 1, true, Math.PI - ARC / 2 - 0.12, ARC + 0.24), darkMat); ris.position.set(CENTER.x, rowY(r) - 0.25, CENTER.z); g.add(ris); }
    const edge = new THREE.Mesh(new THREE.TorusGeometry(R0, 0.01, 4, 96, ARC + 0.24), G(r % 2 ? VIOLET : CYAN, 0.7)); edge.rotation.x = -Math.PI / 2; edge.rotation.z = Math.PI / 2 - ARC / 2 - 0.12; edge.position.set(CENTER.x, rowY(r) + 0.01, CENTER.z); g.add(edge);
  }
  for (const side of [-1, 1]) { const a = Math.PI / 2 + side * (ARC / 2 + 0.07); for (let r = 0; r < ROWS; r++) { const R = rowR(r) - 0.1; const m = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.015, 0.03), G(VIOLET, 1.2)); m.position.set(CENTER.x + Math.cos(a) * R, rowY(r) + 0.02, CENTER.z + Math.sin(a) * R); m.rotation.y = -a + Math.PI / 2; g.add(m); } }
  const stage = new THREE.Mesh(new THREE.BoxGeometry(16, 0.5, 5), darkMat); stage.position.set(0, 0.2, STAGE_Z - 2.5); g.add(stage);
  const se = new THREE.Mesh(new THREE.BoxGeometry(16, 0.02, 0.03), G(CYAN, 1.4)); se.position.set(0, 0.46, STAGE_Z); g.add(se);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(40, 14), H.dark(0x090a12, 0.9)); back.position.set(0, 6.5, STAGE_Z - 5); g.add(back);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(9, 4.5), new THREE.MeshBasicMaterial({ map: H.canvasTex(512, 256, (x) => { const gr = x.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#04181e'); gr.addColorStop(1, '#0d4652'); x.fillStyle = gr; x.fillRect(0, 0, 512, 256); x.globalAlpha = 0.18; x.strokeStyle = '#2ff3e0'; for (let i = 0; i < 26; i++) { x.beginPath(); x.moveTo(0, i * 10); x.lineTo(512, i * 10); x.stroke(); } }), toneMapped: false }));
  scr.position.set(0, 4.2, STAGE_Z - 4.9); g.add(scr);
  const scrMap0 = scr.material.map;
  const flowCv = document.createElement('canvas'); flowCv.width = 2048; flowCv.height = 1024; const fx = flowCv.getContext('2d');
  const flowTex = new THREE.CanvasTexture(flowCv); flowTex.colorSpace = THREE.SRGBColorSpace; flowTex.anisotropy = 4;
  const drawFlow = (A) => { // A(i) -> alpha of build step i
    const x = fx; x.globalAlpha = 1; { const gr = x.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, '#121a3c'); gr.addColorStop(1, '#0b1230'); x.fillStyle = gr; x.fillRect(0, 0, 2048, 1024); }
    const F = (w, sz) => `${w} ${sz}px Inter, system-ui, sans-serif`;
    const box = (X, Y, W, Hh, n, t1, t2, o = {}) => {
      x.save(); x.fillStyle = o.fill || 'rgba(24,34,72,1)'; x.strokeStyle = o.stroke || '#2ff3e0'; x.lineWidth = 4; if (o.dash) x.setLineDash([16, 12]);
      x.beginPath(); x.roundRect(X, Y, W, Hh, 22); x.fill(); x.stroke(); x.restore();
      x.textAlign = 'center'; const tx = X + W / 2;
      if (n) { x.fillStyle = '#e8ecff'; x.beginPath(); x.roundRect(X + 18, Y + 18, 50, 50, 10); x.fill(); x.fillStyle = '#0a0c1c'; x.font = F(700, 30); x.fillText(n, X + 43, Y + 54); }
      const ty = Y + Hh / 2 + (t2 ? -4 : 14) + (n ? 12 : 0); x.fillStyle = '#fff'; x.font = F(700, o.fs || 34); x.fillText(t1, tx, ty);
      if (t2) { x.fillStyle = '#b8c0e6'; x.font = F(500, 26); x.fillText(t2, tx, ty + 40); }
    };
    const arrow = (pts, col = '#2ff3e0', lab, lx, ly) => { x.save(); x.strokeStyle = col; x.fillStyle = col; x.lineWidth = 5; x.beginPath(); x.moveTo(...pts[0]); pts.slice(1).forEach(q => x.lineTo(...q)); x.stroke();
      const [a, b] = [pts[pts.length - 2], pts[pts.length - 1]], ang = Math.atan2(b[1] - a[1], b[0] - a[0]); x.beginPath(); x.moveTo(b[0], b[1]); x.lineTo(b[0] - 24 * Math.cos(ang - 0.45), b[1] - 24 * Math.sin(ang - 0.45)); x.lineTo(b[0] - 24 * Math.cos(ang + 0.45), b[1] - 24 * Math.sin(ang + 0.45)); x.closePath(); x.fill();
      if (lab) { x.font = F(500, 28); x.textAlign = 'center'; x.fillText(lab, lx, ly); } x.restore(); };
    const step = (i, fn) => { const a = A(i); if (a <= 0) return; x.save(); x.globalAlpha = a; x.translate(0, (1 - a) * 18); fn(); x.restore(); };
    step(0, () => { x.textAlign = 'left'; x.fillStyle = '#fff'; x.font = F(700, 60); x.fillText('How one session works', 70, 100); x.fillStyle = '#8f98c9'; x.font = F(500, 30); x.fillText('Bluetooth picks who gets asked · classmates provide the proof', 70, 148); });
    step(1, () => box(70, 220, 380, 200, '', 'Start of semester', 'everyone uploads a photo', { dash: true, stroke: '#b9a2ff' }));
    step(2, () => { arrow([[450, 320], [516, 320]], '#b9a2ff'); box(520, 220, 440, 200, '1', 'Open the app', 'at the start of class'); });
    step(3, () => { arrow([[960, 320], [1026, 320]]); box(1030, 220, 440, 200, '2', 'Phones hear each other', 'a short Bluetooth recording'); });
    step(4, () => { arrow([[1470, 320], [1536, 320]]); box(1540, 220, 440, 200, '3', 'Find who sits near you', 'computed on the server'); });
    step(5, () => { arrow([[1760, 420], [1760, 556]]); box(1540, 560, 440, 200, '4', 'Neighbours get your photo', '“Do you see this person?”', { fs: 29 }); });
    step(6, () => { arrow([[1540, 660], [1474, 660]]); box(1030, 560, 440, 200, '5', 'They answer', 'Yes · Not seen · Unsure'); });
    step(7, () => { arrow([[1030, 660], [960, 660]]);
      x.save(); x.translate(790, 660); x.fillStyle = 'rgba(24,34,72,1)'; x.strokeStyle = '#ffb84d'; x.lineWidth = 4; x.beginPath(); x.moveTo(0, -120); x.lineTo(170, 0); x.lineTo(0, 120); x.lineTo(-170, 0); x.closePath(); x.fill(); x.stroke();
      x.fillStyle = '#fff'; x.font = F(700, 34); x.textAlign = 'center'; x.fillText('Enough', 0, -6); x.fillText('answers?', 0, 36); x.restore(); });
    step(8, () => { arrow([[620, 640], [540, 600], [458, 562]], '#2ff3e0', 'Yes', 560, 575); box(70, 480, 380, 150, '', 'Present ✓', 'verified by classmates', { stroke: '#2ff3e0', fill: 'rgba(10,52,58,1)' }); });
    step(9, () => arrow([[790, 780], [790, 900], [1760, 900], [1760, 764]], '#ffb84d', 'Not yet → another round, aimed at uncertain students', 1275, 950));
    step(10, () => { arrow([[620, 680], [540, 720], [458, 762]], '#a9b0d8'); box(70, 690, 380, 150, '', 'Instructor review', 'still unclear at the end', { stroke: '#a9b0d8' }); });
    flowTex.needsUpdate = true;
  };
  const FLOW_N = 11; let flowSig = '';
  let flowOn = 0, flow0 = 0, flowOut = 0; let flowStep = 1; const flowRev = new Array(11).fill(Infinity); addEventListener('deckstep', e => { if (e.detail.id === 'flow') flowStep = e.detail.step; });
  const ss = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.05, 0.05), G(CYAN, 1.6)); ss.position.set(0, 1.9, STAGE_Z - 4.85); g.add(ss);
  for (const x of [-7, 7]) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.08, 7, 0.08), G(VIOLET, 1.3)); s.position.set(x, 3.9, STAGE_Z - 4.8); g.add(s); const L = new THREE.PointLight(VIOLET, 6, 12, 1.6); L.position.set(x, 3, STAGE_Z - 3.8); L.userData.base = 6; g.add(L); }
  const hemi = new THREE.HemisphereLight(0x7f88ff, 0x1a1020, 1.1); g.add(hemi);
  const key = new THREE.DirectionalLight(0xc9d0ff, 1.3); key.position.set(-4, 10, 6); g.add(key);
  const spot = new THREE.SpotLight(0xdfe8ff, 0, 9, 0.32, 0.55, 1.2); g.add(spot, spot.target);

  // seats & students
  const seats = [];
  for (let r = 0; r < ROWS; r++) for (let s = 0; s < SEATS; s++) {
    const a = Math.PI / 2 + ((s + 0.5) / SEATS - 0.5) * ARC, R = rowR(r);
    const p = V(CENTER.x + Math.cos(a) * R, rowY(r), CENTER.z + Math.sin(a) * R);
    seats.push({ r, s, p, yaw: Math.atan2(CENTER.x - p.x, CENTER.z - p.z), empty: rnd() < 0.1 });
  }
  const rogueSeat = seats.find(s => s.r === 2 && s.s === 7); rogueSeat.empty = true; rogueSeat.rogue = true;
  const pairA = seats.find(s => s.r === 1 && s.s === 4), pairB = seats.find(s => s.r === 1 && s.s === 5); pairA.empty = pairB.empty = false;
  const scanSeats = [[0, 7], [0, 8], [0, 9], [1, 8]].map(([r, c]) => seats.find(x => x.r === r && x.s === c)); scanSeats.forEach(x => x.empty = false);
  { // furniture
    const n = seats.length, o = new THREE.Object3D(), m = new THREE.Matrix4();
    const parts = [[new THREE.BoxGeometry(0.92, 0.05, 0.42), deskMat, [0, 0.78, 0.55]], [new THREE.BoxGeometry(0.92, 0.75, 0.03), darkMat, [0, 0.4, 0.75]], [new THREE.BoxGeometry(0.48, 0.06, 0.46), seatMat, [0, 0.43, 0]], [new THREE.BoxGeometry(0.48, 0.5, 0.06), seatMat, [0, 0.72, -0.24]]];
    for (const [geo, mat, off] of parts) { const im = new THREE.InstancedMesh(geo, mat, n); seats.forEach((st, i) => { o.position.copy(st.p); o.rotation.set(0, st.yaw, 0); o.updateMatrix(); im.setMatrixAt(i, m.copy(o.matrix).multiply(new THREE.Matrix4().makeTranslation(...off))); }); g.add(im); }
  }
  const students = []; seats.forEach(st => { if (!st.empty) students.push({ seat: st, v: Math.floor(rnd() * variants.length) }); });
  pairA.student = students.find(s => s.seat === pairA); pairB.student = students.find(s => s.seat === pairB);
  const clay = clayMaterial(U);
  const meshes = variants.map((vr, vi) => {
    const list = students.filter(s => s.v === vi); if (!list.length) return null;
    const geo = vr.geometry.clone();
    const foc = new Float32Array(list.length), seed = new Float32Array(list.length).map(() => rnd());
    geo.setAttribute('aFocus', new THREE.InstancedBufferAttribute(foc, 1)); geo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seed, 1));
    const im = new THREE.InstancedMesh(geo, clay, list.length); im.frustumCulled = false;
    const o = new THREE.Object3D();
    list.forEach((s, k) => { s.mesh = im; s.k = k; o.position.copy(s.seat.p); o.rotation.set(0, s.seat.yaw, 0); o.updateMatrix(); im.setMatrixAt(k, o.matrix); s.mat = o.matrix.clone(); s.phone = vr.phone.clone().applyMatrix4(o.matrix); s.head = vr.head.clone().applyMatrix4(o.matrix); });
    g.add(im); return im;
  }).filter(Boolean);
  // phones
  const holders = [...students];
  const NP = holders.length;
  const pScr = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.07, 0.14), new THREE.MeshBasicMaterial({ toneMapped: false }), NP);
  pScr.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(NP * 3), 3);
  { const o = new THREE.Object3D(); holders.forEach((h, i) => { o.position.copy(h.phone); o.rotation.set(h.rogue ? -Math.PI / 2 : -Math.PI / 2 + 0.85, 0, 0, 'YXZ'); o.rotation.y = h.seat.yaw; o.updateMatrix(); pScr.setMatrixAt(i, o.matrix); }); }
  g.add(pScr);
  // ---- QR attendance scene: professor, QR on screen, students scanning ----
  const { raised, prof } = ctx;
  const qrGroup = new THREE.Group(); qrGroup.visible = false; g.add(qrGroup);
  // POV: a student looking at the quiz on their phone; the person asked about sits far away
  const povViewer = () => students.find(x => x.seat.r === 5 && x.seat.s === 2) || students[0];
  const povTarget = () => students.find(x => x.seat.r === 1 && x.seat.s === 9) || students.at(-1);
  const povG = new THREE.Group(); povG.visible = false; g.add(povG);
  const scanners = students.filter(s => scanSeats.includes(s.seat));
  const mkClay = (geo) => { const gg = geo.clone(); gg.setAttribute('aFocus', new THREE.InstancedBufferAttribute(new Float32Array([1]), 1)); gg.setAttribute('aSeed', new THREE.InstancedBufferAttribute(new Float32Array([0.4]), 1)); const im = new THREE.InstancedMesh(gg, clay, 1); im.frustumCulled = false; return im; };
  const qrTex = H.canvasTex(512, 512, (x) => { x.fillStyle = '#021417'; x.fillRect(0, 0, 512, 512); x.fillStyle = '#9ffcff'; x.shadowColor = '#2ff3e0'; x.shadowBlur = 14; const N = 25, c = 16, o = 56;
    const finder = (fx, fy) => { x.fillRect(o + fx * c, o + fy * c, 7 * c, 7 * c); x.fillStyle = '#021417'; x.fillRect(o + (fx + 1) * c, o + (fy + 1) * c, 5 * c, 5 * c); x.fillStyle = '#9ffcff'; x.fillRect(o + (fx + 2) * c, o + (fy + 2) * c, 3 * c, 3 * c); };
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const inF = (i < 8 && j < 8) || (i > 16 && j < 8) || (i < 8 && j > 16); if (!inF && (Math.abs(Math.sin(i * 12.9898 + j * 78.233) * 43758.5453) % 1) < 0.48) x.fillRect(o + i * c, o + j * c, c - 1, c - 1); }
    finder(0, 0); finder(18, 0); finder(0, 18); });
  const qrMat = new THREE.MeshBasicMaterial({ map: qrTex, toneMapped: false, transparent: true, opacity: 0, color: new THREE.Color(1.15, 1.15, 1.15) });
  const SCR = V(0, 4.2, STAGE_Z - 4.88);
  const qrPlane = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 4.2), qrMat); qrPlane.position.copy(SCR); g.add(qrPlane);
  const qrScan = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 0.03), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.8, 2.4, 2.3), toneMapped: false, transparent: true, opacity: 0 })); qrScan.position.copy(SCR).add(V(0, 0, 0.02)); g.add(qrScan);
  const qrLight = new THREE.PointLight(CYAN, 0, 14, 1.4); qrLight.position.copy(SCR).add(V(0, -1, 2.5)); g.add(qrLight);
  const clayM = clayMaterial(U, true), ZM = new THREE.Matrix4().makeScale(0, 0, 0);
  const mkMorph = s => { if (s.morph) return; const gg = variants[s.v].geometry.clone(); gg.setAttribute('position2', raised[s.v].geometry.attributes.position.clone());
    for (const [n, v] of [['aFocus', 0], ['aSeed', 0.4], ['aMix', 0]]) gg.setAttribute(n, new THREE.InstancedBufferAttribute(new Float32Array([v]), 1));
    const im = new THREE.InstancedMesh(gg, clayM, 1); im.frustumCulled = false; im.setMatrixAt(0, s.mat); g.add(im); s.mesh.setMatrixAt(s.k, ZM); s.mesh.instanceMatrix.needsUpdate = true; s.morph = im; s.mix = 0; s.mixT = 0; };
  scanners.forEach(sc => { mkMorph(sc); sc.raisedPhone = raised[sc.v].phone.clone().applyMatrix4(sc.mat); });
  const beams = []; scanners.forEach((sc, k) => {
    const ph = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.18), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.9, 3.0, 2.9), toneMapped: false, side: THREE.DoubleSide })); ph.material.transparent = true; ph.material.opacity = 0; ph.position.copy(sc.raisedPhone); ph.lookAt(SCR); ph.visible = false; g.add(ph); sc.ph = ph;
  });
  const profMesh = mkClay(prof.geometry); { const o = new THREE.Object3D(); o.position.set(2.7, 0.45, STAGE_Z - 0.9); o.rotation.y = -0.75; o.scale.setScalar(1.15); o.updateMatrix(); profMesh.setMatrixAt(0, o.matrix); } const profMat = clayMaterial(U); profMat.uniforms.uBright.value = 0; profMesh.material = profMat; profMesh.visible = false; g.add(profMesh);
  // rings
  const RP = 3, ringGeo = new THREE.InstancedBufferGeometry().copy(new THREE.RingGeometry(0.93, 1.0, 64)); ringGeo.instanceCount = NP * RP;
  const rc = new Float32Array(NP * RP * 3), rph = new Float32Array(NP * RP), rk = new Float32Array(NP * RP), rf = new Float32Array(NP * RP);
  holders.forEach((h, i) => { for (let k = 0; k < RP; k++) { const j = i * RP + k; rc.set(h.phone.toArray(), j * 3); rph[j] = k / RP + (i * 0.137 % 1); rk[j] = h.rogue ? 1 : 0; } });
  ringGeo.setAttribute('aC', new THREE.InstancedBufferAttribute(rc, 3)); ringGeo.setAttribute('aPhase', new THREE.InstancedBufferAttribute(rph, 1)); ringGeo.setAttribute('aKind', new THREE.InstancedBufferAttribute(rk, 1));
  const ringFocus = new THREE.InstancedBufferAttribute(rf, 1); ringGeo.setAttribute('aFocus', ringFocus);
  const ringU = { uTime: U.uTime, uAll: { value: 1 }, uFoc: { value: 0 }, uRogue: { value: 0 }, uC: { value: CYAN }, uR: { value: RED } };
  const rings = new THREE.Mesh(ringGeo, new THREE.ShaderMaterial({
    uniforms: ringU,
    vertexShader: `attribute vec3 aC; attribute float aPhase; attribute float aKind; attribute float aFocus; uniform float uTime; uniform float uAll; uniform float uFoc; uniform float uRogue;
      varying float vA; varying float vK;
      void main(){ float s = fract(uTime*0.42 + aPhase); float R = mix(0.5, 0.95, aFocus) * s + 0.03;
        vec3 p = aC + vec3(position.x, 0.0, -position.y) * R;
        vA = (1.0 - s) * (aKind > 0.5 ? uRogue * 1.6 : (uAll*0.35 + aFocus*uFoc*0.9)); vK = aKind;
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
    fragmentShader: `uniform vec3 uC; uniform vec3 uR; varying float vA; varying float vK; void main(){ gl_FragColor = vec4(mix(uC, uR, vK) * vA * 1.5, 1.0); }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  })); rings.frustumCulled = false; g.add(rings);
  // arcs between neighbours (static curves, one merged geometry with per-vertex focus)
  const pairs = [];
  students.forEach((a, i) => { const d = students.map((b, j) => [j, a.phone.distanceTo(b.phone)]).filter(x => x[0] !== i).sort((x, y) => x[1] - y[1]); for (let k = 0; k < 2; k++) { const j = d[k][0]; if (!pairs.some(p => (p[0] === i && p[1] === j) || (p[0] === j && p[1] === i))) pairs.push([i, j]); } });
  const arcPos = [], arcUv = [], arcIdx = [], arcPh = [];
  const SEG = 32; let base = 0;
  for (const [i, j] of pairs) {
    const A = students[i].phone, C = students[j].phone, B = A.clone().add(C).multiplyScalar(0.5); B.y += 0.35 + A.distanceTo(C) * 0.3;
    const curve = new THREE.QuadraticBezierCurve3(A, B, C), ph = rnd();
    const tg = new THREE.TubeGeometry(curve, SEG, 0.006, 4);
    arcPos.push(...tg.attributes.position.array); arcUv.push(...tg.attributes.uv.array); for (let k = 0; k < tg.attributes.position.count; k++) arcPh.push(ph);
    arcIdx.push(...Array.from(tg.index.array, v => v + base)); base += tg.attributes.position.count;
  }
  const ag = new THREE.BufferGeometry(); ag.setAttribute('position', new THREE.Float32BufferAttribute(arcPos, 3)); ag.setAttribute('uv', new THREE.Float32BufferAttribute(arcUv, 2)); ag.setAttribute('aPh', new THREE.Float32BufferAttribute(arcPh, 1)); ag.setIndex(arcIdx);
  const arcU = { uTime: U.uTime, uA: { value: 1 }, uC: { value: CYAN } };
  const arcs = new THREE.Mesh(ag, new THREE.ShaderMaterial({ uniforms: arcU,
    vertexShader: `attribute float aPh; varying float vT; varying float vP; void main(){ vT = uv.x; vP = aPh; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `uniform float uTime; uniform float uA; uniform vec3 uC; varying float vT; varying float vP; void main(){ float s = fract(vT - uTime*0.45 - vP); float p = smoothstep(0.86,1.0,s)*2.0; gl_FragColor = vec4(uC*(0.18+p)*uA*smoothstep(0.0,0.06,vT)*smoothstep(1.0,0.94,vT), 1.0); }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); g.add(arcs);
  // handshake particle stream between the focus pair
  const pa = pairA.student.phone, pb = pairB.student.phone;
  const hsCurve = new THREE.QuadraticBezierCurve3(pa, pa.clone().add(pb).multiplyScalar(0.5).add(V(0, 0.28, 0)), pb);
  const NPart = 260, pp = new Float32Array(NPart * 3), poff = new Float32Array(NPart);
  for (let i = 0; i < NPart; i++) poff[i] = rnd();
  const pgeo = new THREE.BufferGeometry(); pgeo.setAttribute('position', new THREE.BufferAttribute(pp, 3));
  const parts = new THREE.Points(pgeo, new THREE.PointsMaterial({ color: new THREE.Color(0x8ffcff).multiplyScalar(2), size: 0.022, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  parts.frustumCulled = false; g.add(parts);
  const hsLine = H.tube(hsCurve.getPoints(30), 0.004, H.flowMat(CYAN, 0.8, 0.3)); hsLine.material.uniforms.uA.value = 0; g.add(hsLine);

  // QR slide extras: a passed-around sign-in sheet and an ID card reader at the door
  {
    const fc = V(-4.0, 4.1, 2.4), ft = V(-2.5, 1.45, -7.0);
    const fwd = ft.clone().sub(fc).normalize(), right = fwd.clone().cross(V(0, 1, 0)).normalize(), up = right.clone().cross(fwd).normalize();
    const at3 = (d, r, u) => fc.clone().addScaledVector(fwd, d).addScaledVector(right, r).addScaledVector(up, u);
    const sheetTex = H.canvasTex(700, 900, (x) => {
      x.fillStyle = '#e9e6dc'; x.fillRect(0, 0, 700, 900);
      x.fillStyle = '#2b2b33'; x.font = '600 40px Inter, sans-serif'; x.fillText('EECE 331 · Sign-in sheet', 40, 70);
      x.strokeStyle = '#9a978d'; x.lineWidth = 2; x.font = '26px Inter, sans-serif'; x.fillStyle = '#55545c'; x.fillText('Name', 40, 130); x.fillText('ID', 330, 130); x.fillText('Signature', 470, 130);
      const names = ['Rami K.', 'Lea H.', 'Omar S.', 'Nour A.', 'Karim F.', 'Maya T.', 'Jad B.', 'Sara M.', 'Hadi R.', 'Yara N.'];
      names.forEach((n, i) => { const y = 180 + i * 70; x.beginPath(); x.moveTo(30, y + 18); x.lineTo(670, y + 18); x.stroke();
        x.fillStyle = '#1f3c88'; x.font = 'italic 30px "Segoe Script", "Brush Script MT", cursive'; x.fillText(n, 40, y); x.font = '24px Inter, sans-serif'; x.fillStyle = '#3a3a44'; x.fillText('2023' + (4100 + i * 37), 330, y);
        x.strokeStyle = '#1f3c88'; x.lineWidth = 3; x.beginPath(); for (let k = 0; k < 9; k++) { const px = 480 + k * 18, py = y - 8 + Math.sin(k * 1.7 + i) * 10; k ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); x.strokeStyle = '#9a978d'; x.lineWidth = 2; });
    });
    const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.8), new THREE.MeshBasicMaterial({ map: sheetTex, color: new THREE.Color(0.42, 0.42, 0.42), depthTest: false }));
    sheet.position.copy(at3(3.0, 0.44, -0.5)); sheet.scale.setScalar(1.5); sheet.lookAt(fc); sheet.rotateZ(0.16); sheet.rotateX(-0.3); sheet.renderOrder = 21; qrGroup.add(sheet); qrGroup.userData.sheet = sheet; qrGroup.userData.sheetTex = sheetTex;
    // ID reader on a post + a card tapping it
    const rd = new THREE.Group(); rd.position.copy(at3(3.3, 2.05, -0.3)); rd.scale.setScalar(1.5); rd.lookAt(fc.clone().setY(rd.position.y)); qrGroup.add(rd); qrGroup.userData.rd = rd; rd.userData.p0 = rd.position.clone(); rd.userData.out = right.clone().multiplyScalar(1.6).addScaledVector(up, -0.4);
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.0, 0.08), H.dark(0x1a1c28, 0.6)); post.position.y = -0.62; rd.add(post);
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.24, 0.07), new THREE.MeshStandardMaterial({ color: 0x23263a, roughness: 0.4, metalness: 0.5, envMap: env, envMapIntensity: 0.4 })); rd.add(box);
    const rdTex = H.canvasTex(256, 180, (x) => { x.fillStyle = '#04181b'; x.fillRect(0, 0, 256, 180); x.strokeStyle = '#2ff3e0'; x.lineWidth = 6; for (let r = 18; r <= 54; r += 18) { x.beginPath(); x.arc(128, 82, r, -1.0, 1.0); x.stroke(); }
      x.fillStyle = '#2ff3e0'; x.font = '600 28px Inter, sans-serif'; x.textAlign = 'center'; x.fillText('TAP AUB ID', 128, 160); });
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.19), new THREE.MeshBasicMaterial({ map: rdTex, toneMapped: false, color: new THREE.Color(0.9, 0.9, 0.9) })); scr.position.z = 0.037; rd.add(scr);
    const cardTex = H.canvasTex(340, 214, (x) => { x.fillStyle = '#7a1f2b'; x.fillRect(0, 0, 340, 214); x.fillStyle = '#f2e6d8'; x.font = '600 30px Inter, sans-serif'; x.fillText('AUB', 22, 44); x.font = '20px Inter, sans-serif'; x.fillText('STUDENT ID', 22, 72);
      x.fillStyle = '#d8c3a5'; x.fillRect(22, 92, 90, 100); x.fillStyle = '#f2e6d8'; x.font = '22px Inter, sans-serif'; x.fillText('Karim F.', 130, 128); x.fillText('202341xx', 130, 160); });
    const card = new THREE.Mesh(new THREE.PlaneGeometry(0.27, 0.17), new THREE.MeshBasicMaterial({ map: cardTex, side: THREE.DoubleSide, color: new THREE.Color(0.7, 0.7, 0.7) })); card.position.set(-0.3, 0.06, 0.25); card.rotation.set(0, 0, 0.1); rd.add(card);
    const led = new THREE.Mesh(new THREE.CircleGeometry(0.018, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.4, 2.5, 0.8), toneMapped: false })); led.position.set(0.13, -0.09, 0.037); rd.add(led);
    qrGroup.userData.card = card; qrGroup.userData.led = led;
  }
  // FORM: the dull EECE 331 seat-occupancy form, floating in front of the camera
  const formG = new THREE.Group(); formG.visible = false; g.add(formG);
  {
    const pairM = pa.clone().add(pb).multiplyScalar(0.5), fc = pairM.clone().add(V(-1.1, 0.55, -2.6)), ft = pairM.clone().add(V(0.75, 0.05, 0));
    const fwd = ft.clone().sub(fc).normalize(), right = fwd.clone().cross(V(0, 1, 0)).normalize(), up = right.clone().cross(fwd).normalize();
    const tex = H.canvasTex(900, 1100, (x) => {
      x.fillStyle = '#c9ccd6'; x.fillRect(0, 0, 900, 1100); x.fillStyle = '#7a7f93'; x.fillRect(0, 0, 900, 120);
      x.fillStyle = '#eef0f5'; x.font = '600 46px Inter, sans-serif'; x.fillText('EECE 331 · Attendance', 50, 78);
      x.fillStyle = '#3a3e4e'; x.font = '600 44px Inter, sans-serif'; x.fillText('Are the seats around you occupied?', 50, 210);
      x.fillStyle = '#5c6072'; x.font = '30px Inter, sans-serif'; x.fillText('Name: ____________________   ID: __________', 50, 270);
      const S = 170, ox = 195, oy = 330; const lab = { '1,0': 'Front', '0,1': 'Left', '2,1': 'Right', '1,2': 'Behind' }, chk = { '1,0': 1, '0,1': 1, '2,1': 0, '1,2': 1 };
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const X = ox + i * (S + 10), Y = oy + j * (S + 10), k = i + ',' + j;
        x.strokeStyle = '#8a8fa3'; x.lineWidth = 4; x.setLineDash(lab[k] || (i === 1 && j === 1) ? [] : [10, 10]); x.strokeRect(X, Y, S, S); x.setLineDash([]);
        if (i === 1 && j === 1) { x.fillStyle = '#6a6f84'; x.fillRect(X, Y, S, S); x.fillStyle = '#eef0f5'; x.font = '600 38px Inter, sans-serif'; x.textAlign = 'center'; x.fillText('YOU', X + S / 2, Y + S / 2 + 14); x.textAlign = 'left'; }
        else if (lab[k]) { x.fillStyle = '#4a4e60'; x.font = '600 30px Inter, sans-serif'; x.textAlign = 'center'; x.fillText(lab[k], X + S / 2, Y + 60); x.textAlign = 'left';
          x.strokeStyle = '#4a4e60'; x.lineWidth = 4; x.strokeRect(X + S / 2 - 22, Y + 88, 44, 44); if (chk[k]) { x.beginPath(); x.moveTo(X + S / 2 - 14, Y + 110); x.lineTo(X + S / 2 - 3, Y + 122); x.lineTo(X + S / 2 + 16, Y + 96); x.stroke(); } } }
            x.fillStyle = '#7a7f93'; x.fillRect(560, 960, 290, 80); x.fillStyle = '#eef0f5'; x.font = '600 32px Inter, sans-serif'; x.fillText('Submit', 655, 1010);
    });
    const card = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.1), new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(0.72, 0.72, 0.75), depthTest: false }));
    card.position.copy(fc).addScaledVector(fwd, 1.9).addScaledVector(right, 0.5).addScaledVector(up, 0.06); card.lookAt(fc); card.rotateY(-0.22); card.renderOrder = 21;
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 1.18), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.45, depthTest: false }));
    shadow.position.copy(card.position).addScaledVector(fwd, 0.02).addScaledVector(up, -0.02); shadow.quaternion.copy(card.quaternion); shadow.renderOrder = 20;
    card.material.transparent = true; shadow.material.transparent = true; formG.add(shadow, card); formG.userData.tex = tex; formG.userData.card = card; formG.userData.shadow = shadow; formG.userData.dir = right.clone().multiplyScalar(-1).addScaledVector(up, -0.6).normalize();
  }
  // FLIP: the sign-in sheet turns over and becomes the 331 form (slide 5 -> 6)
  const flipG = new THREE.Group(); flipG.visible = false; g.add(flipG); const flip = { on: false, t0: 0 };
  { const sh = qrGroup.userData.sheet, fc = formG.userData.card;
    const a = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.8), new THREE.MeshBasicMaterial({ map: qrGroup.userData.sheetTex, color: sh.material.color.clone(), depthTest: false, transparent: true })); a.scale.setScalar(1.5); a.renderOrder = 22;
    const b = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.1), new THREE.MeshBasicMaterial({ map: formG.userData.tex, color: fc.material.color.clone(), depthTest: false, transparent: true })); b.rotation.y = Math.PI; b.renderOrder = 22;
    a.material.side = THREE.FrontSide; b.material.side = THREE.FrontSide; flipG.add(a, b);
    flip.p0 = sh.position.clone(); flip.q0 = sh.quaternion.clone(); flip.p1 = fc.position.clone(); flip.q1 = fc.quaternion.clone().multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.PI)); }
  // PILOT MAP: the 19-seat pilot readings as glowing towers on the real seats (YOU = the empty red seat)
  const pilotG = new THREE.Group(); pilotG.visible = false; g.add(pilotG); const pilotTowers = []; const pilotSeats = new Set();
  {
    const PV = { 2: { R1: -47, R2: -46, R3: -50 }, 3: { L1: -44, R1: -43, R2: -41, R3: -41 }, 4: { L3: -52, L2: -44, L1: -44, R1: -28, R3: -41 }, 5: { L1: -44, R1: -44, R2: -49, R3: -46 }, 6: { R1: -47, R2: -51, R3: -49 } };
    const NBR = ['3R2', '4R1', '4R3', '5R2'];
    const colS = { R3: 3, R2: 4, R1: 5, L1: 7, L2: 8, L3: 9 };
    for (const r in PV) for (const c in PV[r]) {
      const seat = seats.find(x => x.r === +r - 2 && x.s === colS[c]); if (!seat) continue; pilotSeats.add(seat);
      const v = PV[r][c], k = Math.max(0.04, Math.min(1, (v + 55) / 27)), h = 0.035, nb = NBR.includes(r + c);
      const geo = new RoundedBoxGeometry(0.62, h, 0.62, 2, 0.015); geo.translate(0, h / 2, 0);
      const col = new THREE.Color(0x2ff3e0);
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: new THREE.Color(0x0a1424).lerp(col, 0.08 + k * k * 0.92), transparent: true, opacity: 0.92, depthWrite: false, toneMapped: true }));
      const tw = new THREE.Group(); tw.position.copy(seat.p).add(V(0, 1.75, 0)); m.renderOrder = 22; m.material.depthTest = false; tw.add(m); tw.add(H.edges(geo, nb ? 0xffffff : 0x7ffcf0, nb ? 1.6 : 0.7));
      const tex = H.canvasTex(256, 128, (x) => { x.fillStyle = nb ? '#ffffff' : '#bff9f4'; x.font = '700 70px Inter, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(v, 128, 64); });
      const lab = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, toneMapped: false })); lab.scale.set(0.56, 0.28, 1); lab.position.y = h + 0.02; lab.renderOrder = 25; tw.add(lab);
      if (nb) { const ring = new THREE.Mesh(new THREE.RingGeometry(0.4, 0.45, 4, 1, Math.PI / 4), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })); ring.rotation.x = -Math.PI / 2; ring.position.y = h + 0.01; tw.add(ring); }
      tw.userData.h = h; pilotG.add(tw); pilotTowers.push(tw);
    }
    const youSeat = seats.find(x => x.r === 2 && x.s === 4); pilotG.userData.you = youSeat.p.clone();
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.3, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.55, 0.35, 1.1), toneMapped: false, transparent: true, opacity: 0.8 })); disc.rotation.x = -Math.PI / 2; disc.position.copy(youSeat.p).add(V(0, 1.77, 0)); disc.material.depthTest = false; disc.renderOrder = 22; pilotG.add(disc);
    const yt = H.canvasTex(256, 128, (x) => { x.fillStyle = '#d9c9ff'; x.font = '700 64px Inter, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('YOU', 128, 64); });
    const ys = new THREE.Sprite(new THREE.SpriteMaterial({ map: yt, transparent: true, depthTest: false, toneMapped: false })); ys.scale.set(0.5, 0.25, 1); ys.position.copy(youSeat.p).add(V(0, 1.85, 0)); ys.renderOrder = 26; pilotG.add(ys);
  }
  // SCAN: zoom on one student's face with a biometric scan overlay
  let povOff = 0, farOn = false, far0 = 0, farOut0 = 0, farS = 0;
  let formT = 0, formA = 0, scanA = 0, pilotOn = 0, pilotA = 0;
  const scanG = new THREE.Group(); scanG.visible = false; g.add(scanG);
  const scanStu = pairA.student, sHead = scanStu.head.clone();
  const sFront = CENTER.clone().sub(scanStu.seat.p).setY(0).normalize(), sSide = sFront.clone().cross(V(0, 1, 0)).normalize();
  const scanCam = sHead.clone().addScaledVector(sFront, 1.7).add(V(0, 0.42, 0)).addScaledVector(sSide, -0.6);
  const scanTgt = sHead.clone().addScaledVector(sSide, -0.62).add(V(0, 0.1, 0));
  {
    const gridTex = H.canvasTex(256, 256, (x) => { x.strokeStyle = 'rgba(255,70,100,1)'; x.lineWidth = 2; for (let i = 0; i <= 256; i += 21) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 256); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(256, i); x.stroke(); } });
    gridTex.wrapS = gridTex.wrapT = THREE.RepeatWrapping;
    const mk = (geo, mat, o) => { mat.userData.o = o; const m = new THREE.Mesh(geo, mat); return m; };
    const add = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
    const gm = add(new THREE.Color(1.1, 0.25, 0.35)); gm.map = gridTex; gm.userData.o = 0.32;
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.15, 24, 16, Math.PI * 0.15, Math.PI * 0.7, 0.15, Math.PI * 0.75), gm);
    const o1 = add(new THREE.Color(2.2, 0.4, 0.6)); o1.userData.o = 1; const line = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.006), o1);
    const o2 = add(new THREE.Color(1.8, 0.35, 0.5)); o2.userData.o = 0.9;
    const br = new THREE.Group(); [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([sx, sy]) => { const L = 0.06, w = 0.006; const a = new THREE.Mesh(new THREE.PlaneGeometry(L, w), o2); a.position.set(sx * (0.16 - L / 2), sy * 0.2, 0); const b = new THREE.Mesh(new THREE.PlaneGeometry(w, L), o2); b.position.set(sx * 0.16, sy * (0.2 - L / 2), 0); br.add(a, b); });
    const tagTex = H.canvasTex(512, 96, (x) => { x.fillStyle = '#ff5c7a'; x.font = '600 44px Inter, sans-serif'; x.fillText('FACE SCAN · 87%', 10, 62); });
    const o3 = new THREE.MeshBasicMaterial({ map: tagTex, transparent: true, opacity: 0, depthTest: false, toneMapped: false }); o3.userData.o = 0.95; const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.056), o3); tag.position.set(0.02, -0.26, 0);
    const holder = new THREE.Group(); holder.position.copy(sHead).addScaledVector(sFront, 0.18).add(V(0, 0.15, 0)); holder.lookAt(scanCam); holder.scale.setScalar(0.72); holder.add(br, line, tag); scanG.add(holder);
    mesh.position.copy(sHead).add(V(0, 0.07, 0)).addScaledVector(sFront, 0.03); mesh.scale.setScalar(0.75); mesh.lookAt(scanCam); scanG.add(mesh);
    [mesh, line, tag, ...br.children].forEach(m => m.renderOrder = 30);
    scanG.userData = { line, grid: gm, mats: [gm, o1, o2, o3] };
    const sl = new THREE.SpotLight(0xffd0d8, 0, 4, 0.35, 0.6); sl.position.copy(scanCam).add(V(0, 0.4, 0)); sl.target.position.copy(sHead); scanG.add(sl, sl.target); scanG.userData.light = sl;
  }
  const pv = povViewer(), pt_ = povTarget();
  let povPhone, karimTex, gridTex2, farMarks, quizCam, quizTgt, scrTarget = 0.5, scrT0 = 0, scrFrom = 0.5;
  const povCam = pv.head.clone().add(V(0, 0.32, 0)).add(pt_.head.clone().sub(pv.head).setY(0).normalize().multiplyScalar(0.05));
  const povTgt = (() => { const t0 = pt_.head.clone().add(V(0, 0.15, 0)), d = t0.clone().sub(povCam); d.applyAxisAngle(V(0, 1, 0), 0.24); return povCam.clone().add(d); })();
  {
    const fwd = povTgt.clone().sub(povCam).normalize(), right = fwd.clone().cross(V(0, 1, 0)).normalize(), up = right.clone().cross(fwd).normalize();
    const ph = H.phone(0.095);
    const drawKarim = (x) => {
      const gr = x.createLinearGradient(0, 0, 0, 1240); gr.addColorStop(0, '#0b0d26'); gr.addColorStop(1, '#140b34'); x.fillStyle = gr; x.fillRect(0, 0, 600, 1240);
      x.fillStyle = '#000'; x.beginPath(); x.roundRect(220, 34, 160, 46, 23); x.fill();
      x.textAlign = 'center'; x.fillStyle = '#8f98c9'; x.font = '30px Inter, sans-serif'; x.fillText('Question 3 of 5', 300, 170);
      x.fillStyle = '#e8ecff'; x.font = '600 52px Inter, sans-serif'; x.fillText('Do you see', 300, 260); x.fillText('Karim?', 300, 325);
      const cx = 300, cy = 590, r = 175; x.save(); x.beginPath(); x.arc(cx, cy, r, 0, 7); x.clip(); x.fillStyle = '#2a2c66'; x.fillRect(cx - r, cy - r, 2 * r, 2 * r);
      x.fillStyle = '#b98a68'; x.beginPath(); x.ellipse(cx, cy + 210, 150, 120, 0, 0, 7); x.fill(); x.beginPath(); x.arc(cx, cy - 15, 72, 0, 7); x.fill();
      x.fillStyle = '#1b1410'; x.beginPath(); x.arc(cx, cy - 38, 75, Math.PI, 0); x.fill(); x.restore();
      x.lineWidth = 6; x.strokeStyle = 'rgba(150,160,220,.5)'; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.stroke();
      x.fillStyle = '#2ff3e0'; x.beginPath(); x.roundRect(60, 900, 480, 100, 50); x.fill(); x.fillStyle = '#04151a'; x.font = '600 40px Inter, sans-serif'; x.fillText('I see them', 300, 965);
      x.strokeStyle = 'rgba(200,210,255,.5)'; x.lineWidth = 4; x.beginPath(); x.roundRect(60, 1030, 480, 100, 50); x.stroke(); x.fillStyle = '#c9d0ff'; x.fillText('I don’t', 300, 1095);
    };
    povPhone = ph;
    const drawGrid = (x) => {
      const gr = x.createLinearGradient(0, 0, 0, 1240); gr.addColorStop(0, '#0b0d26'); gr.addColorStop(1, '#130b33'); x.fillStyle = gr; x.fillRect(0, 0, 600, 1240);
      x.fillStyle = '#000'; x.beginPath(); x.roundRect(220, 34, 160, 46, 23); x.fill();
      x.textAlign = 'center'; x.fillStyle = '#e8ecff'; x.font = '600 46px Inter, sans-serif'; x.fillText('Who do you see?', 300, 190);
      x.fillStyle = '#8f98c9'; x.font = '28px Inter, sans-serif'; x.fillText('Tap the classmates around you', 300, 236);
      const cols = ['#c9a27e', '#8d5a3b', '#e0b896', '#6b4a35', '#d9b08c', '#a87452', '#f0c8a8', '#7b5640', '#b98a68'], hair = ['#1b1410', '#3a2618', '#121212', '#5a3a22', '#2a1c14', '#0e0b09', '#6b4a2b', '#1d1d1d', '#402a1a'], sel = [0, 4, 5, 7];
      for (let k = 0; k < 9; k++) { const cx = 120 + (k % 3) * 180, cy = 380 + Math.floor(k / 3) * 210, r = 72;
        x.save(); x.beginPath(); x.arc(cx, cy, r, 0, 7); x.clip(); x.fillStyle = '#26285a'; x.fillRect(cx - r, cy - r, 2 * r, 2 * r);
        x.fillStyle = cols[k]; x.beginPath(); x.ellipse(cx, cy + 92, 64, 50, 0, 0, 7); x.fill(); x.beginPath(); x.arc(cx, cy - 6, 30, 0, 7); x.fill();
        x.fillStyle = hair[k]; x.beginPath(); x.arc(cx, cy - 16, 31, Math.PI, 0); x.fill(); if (k % 3 === 1) { x.fillRect(cx - 31, cy - 18, 12, 40); x.fillRect(cx + 19, cy - 18, 12, 40); } x.restore();
        const on = sel.includes(k); x.lineWidth = on ? 7 : 3; x.strokeStyle = on ? '#2ff3e0' : 'rgba(150,160,220,.35)'; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.stroke();
        if (on) { x.fillStyle = '#2ff3e0'; x.beginPath(); x.arc(cx + 52, cy + 52, 20, 0, 7); x.fill(); x.strokeStyle = '#06222a'; x.lineWidth = 6; x.beginPath(); x.moveTo(cx + 42, cy + 52); x.lineTo(cx + 50, cy + 60); x.lineTo(cx + 63, cy + 44); x.stroke(); } }
      x.fillStyle = '#2ff3e0'; x.beginPath(); x.roundRect(60, 1040, 480, 92, 46); x.fill(); x.fillStyle = '#04151a'; x.font = '600 38px Inter, sans-serif'; x.fillText('Submit', 300, 1100);
    };
    const dual = H.canvasTex(1200, 1240, (x) => { drawGrid(x); x.save(); x.translate(600, 0); drawKarim(x); x.restore(); }); dual.repeat.set(0.5, 1); dual.offset.set(0.5, 0);
    karimTex = gridTex2 = dual; ph.userData.screen.material.map = dual; ph.userData.screen.material.color.setScalar(0.62);
    ph.position.copy(povCam).addScaledVector(fwd, 0.36).addScaledVector(up, -0.1).addScaledVector(right, 0.12);
    ph.lookAt(povCam.clone().addScaledVector(up, 0.12)); povG.add(ph);
    { const n = povCam.clone().addScaledVector(up, 0.12).sub(ph.position).normalize(); quizCam = ph.position.clone().addScaledVector(n, 0.3).addScaledVector(right, -0.07); quizTgt = ph.position.clone().addScaledVector(right, -0.085); }
    farMarks = new THREE.Group(); povG.add(farMarks);
    const pl = new THREE.PointLight(0xbfc8ff, 0.6, 1.2); pl.position.copy(ph.position).addScaledVector(fwd, -0.15); povG.add(pl);
    // marker over the far person
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.56, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.0, 0.5, 0.7), toneMapped: false, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false }));
    ring.position.copy(pt_.seat.p).add(V(0, 0.03, 0)); ring.rotation.x = -Math.PI / 2; farMarks.add(ring);
    const tagTex = H.canvasTex(512, 256, (x) => { x.fillStyle = 'rgba(40,6,16,.85)'; x.strokeStyle = '#ff4d6d'; x.lineWidth = 8; x.beginPath(); x.roundRect(16, 40, 480, 130, 65); x.fill(); x.stroke();
      x.beginPath(); x.moveTo(236, 170); x.lineTo(256, 210); x.lineTo(276, 170); x.fillStyle = '#ff4d6d'; x.fill();
      x.fillStyle = '#ffd6de'; x.font = '600 64px Inter, sans-serif'; x.textAlign = 'center'; x.fillText('Karim?', 256, 128); });
    const tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: tagTex, depthTest: false, transparent: true, toneMapped: false }));
    tag.scale.set(1.3, 0.65, 1); tag.position.copy(pt_.head).add(V(0, 0.75, 0)); tag.renderOrder = 10; farMarks.add(tag); farMarks.userData = { tag, ring }; farMarks.visible = false;
  }
  // NEAR: floating 3D Bluetooth badge + links from the target to its nearest classmates
  const nearG = new THREE.Group(); nearG.visible = false; g.add(nearG);
  const nC = students.find(x => x.seat.r === 2 && x.seat.s === 4) || students[0];
  const nN = students.filter(x => x !== nC).map(x => [x, x.seat.p.distanceTo(nC.seat.p)]).sort((a, b) => a[1] - b[1]).slice(0, 5).map(x => x[0]);
  const bt = new THREE.Group();
  { const P = [[-0.5, -0.5], [0.5, 0.5], [0, 1], [0, -1], [0.5, -0.5], [-0.5, 0.5]].map(([x, y]) => V(x * 0.55, y * 0.75, 0));
    const path = new THREE.CurvePath(); for (let i = 0; i < P.length - 1; i++) path.add(new THREE.LineCurve3(P[i], P[i + 1]));
    bt.add(new THREE.Mesh(new THREE.TubeGeometry(path, 160, 0.07, 10, false), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0, 1.15, 1.25), toneMapped: false })));
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.12, 64), new THREE.MeshPhysicalMaterial({ color: 0x1b4fd6, emissive: 0x0a2a9a, emissiveIntensity: 0.25, metalness: 0.2, roughness: 0.25, envMap: env, envMapIntensity: 0.6, transparent: true, opacity: 0.85 }));
    disc.rotation.x = Math.PI / 2; disc.position.z = -0.1; bt.add(disc);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.17, 0.035, 12, 96), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 1.1, 1.6), toneMapped: false })); rim.position.z = -0.1; bt.add(rim); }
  bt.position.copy(nC.seat.p).add(V(0, 2.6, 0)); bt.scale.setScalar(0.8); nearG.add(bt);
  const btLight = new THREE.PointLight(0x5aa0ff, 2.5, 6); btLight.position.copy(bt.position); nearG.add(btLight);
  const nearLinks = nN.map(o => { const A = nC.phone, C = o.phone, B = A.clone().add(C).multiplyScalar(0.5).add(V(0, 0.45, 0)); const m = H.tube(new THREE.QuadraticBezierCurve3(A, B, C).getPoints(24), 0.012, H.flowMat(CYAN, 0.7, 0.35)); nearG.add(m); return m; });
  // SOCIAL (slide 7): the real students around the scanned one rise out of their seats into a trust network
  const SG = new THREE.Group(); SG.visible = false; g.add(SG);
  const NP7 = [V(0, 0.4, 0), V(-1.7, 1.3, -0.3), V(1.5, 1.4, 0.2), V(-2.6, -0.3, 0.4), V(2.4, -0.2, -0.2), V(-1.1, -1.0, 0.6), V(1.0, -0.9, 0.3), V(0.1, 2.1, -0.6), V(-3.3, 1.2, -1), V(3.0, 1.3, -1.1), V(-0.6, 1.0, 1.2), V(0.9, 0.3, -1.4), V(-2.0, 2.4, -1.5), V(1.9, 2.5, -1.6), V(-3.6, -1.0, -1.4), V(3.4, -1.0, -1.6), V(0.0, -1.6, -1.0)];
  const E7 = [[0, 1], [0, 2], [0, 5], [0, 6], [0, 10], [0, 11], [1, 3], [1, 7], [1, 8], [1, 10], [2, 4], [2, 7], [2, 9], [2, 11], [3, 5], [3, 8], [3, 14], [4, 6], [4, 9], [4, 15], [5, 6], [5, 16], [6, 16], [7, 12], [7, 13], [8, 12], [9, 13], [14, 16], [15, 16], [12, 1], [13, 2]];
  const sUpV = V(0, 1, 0), sFwd = sFront.clone(), sRightW = sFwd.clone().cross(sUpV).normalize().negate();
  const SC = sHead.clone().add(V(0, 2.6, 0)).addScaledVector(sFwd, 1.2), SS = 0.85;
  const nodeW = NP7.map(p => SC.clone().addScaledVector(sRightW, p.x * SS).addScaledVector(sUpV, p.y * SS).addScaledVector(sFwd, p.z * SS));
  const socStu = students.filter(x => x !== scanStu).map(x => [x, x.seat.p.distanceTo(scanStu.seat.p)]).sort((a, b) => a[1] - b[1]).slice(0, 17).map(x => x[0]);
  socStu[0] = scanStu; // the scanned student becomes the centre of the network
  const rogueStu = students.filter(x => !socStu.includes(x)).map(x => [x, x.seat.p.distanceTo(scanStu.seat.p)]).sort((a, b) => a[1] - b[1])[0][0];
  const rogueW = SC.clone().addScaledVector(sRightW, 1.2 * SS).addScaledVector(sUpV, -2.1 * SS).addScaledVector(sFwd, 1.6 * SS);
  const sphMat = (c) => new THREE.ShaderMaterial({ uniforms: { uC: { value: c } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `varying vec3 vN; varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.0); vW=w.xyz; vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform vec3 uC; varying vec3 vN; varying vec3 vW; void main(){ vec3 V=normalize(cameraPosition-vW); float f=pow(1.0-abs(dot(normalize(vN),V)),2.6); float sp=pow(max(dot(reflect(-V,normalize(vN)),normalize(vec3(-0.4,0.8,0.5))),0.0),50.0); gl_FragColor=vec4(uC*(0.03+f*0.85)+sp*0.35,1.0); }` });
  const sphR = NP7.map((_, i) => (i < 7 ? 0.52 : 0.36) * SS);
  const sphs = nodeW.map((p, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), sphMat(CYAN)); m.position.copy(p); m.scale.setScalar(0.001); SG.add(m); return m; });
  const rogueSph = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), sphMat(RED)); rogueSph.position.copy(rogueW); rogueSph.scale.setScalar(0.001); SG.add(rogueSph);
  const socLinks = E7.map(([a, b]) => { const m = H.tube([nodeW[a], nodeW[b]], 0.010, H.flowMat(CYAN, 0.22, 0.3)); m.material.uniforms.uA.value = 0; SG.add(m); return m; });
  const failMat7 = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.1, 0.2, 0.28), toneMapped: false, transparent: true, opacity: 0 });
  const fail7 = H.tube([rogueW, rogueW.clone().lerp(nodeW[4], 0.5).add(V(0, 0.2, 0)), nodeW[4]], 0.014, failMat7); fail7.visible = false;

  // SOCIAL v2: classmates stay seated; links between neighbours, then ✓ marks
  const SG2 = new THREE.Group(); SG.add(SG2);
  const socHead = socStu.map(x => x.head.clone().add(V(0, 0.12, 0)));
  const socCen = socHead.reduce((a, b) => a.add(b), V(0, 0, 0)).multiplyScalar(1 / socHead.length);
  const sEdges = []; socStu.forEach((a, i) => { socStu.map((b, j) => [j, a.seat.p.distanceTo(b.seat.p)]).filter(([j]) => j !== i).sort((x, y) => x[1] - y[1]).slice(0, 3).forEach(([j]) => { const k = i < j ? i + ',' + j : j + ',' + i; if (!sEdges.includes(k)) sEdges.push(k); }); });
  const sLinks = sEdges.map(k => { const [i, j] = k.split(',').map(Number), A = socHead[i], B = socHead[j], M = A.clone().lerp(B, 0.5).add(V(0, 0.25 + 0.1 * A.distanceTo(B), 0));
    const m = H.tube(new THREE.QuadraticBezierCurve3(A, M, B).getPoints(20), 0.011, H.flowMat(CYAN, 0.25, 0.35)); m.material.uniforms.uA.value = 0; m.userData.d = Math.min(socHead[0].distanceTo(A), socHead[0].distanceTo(B)); SG2.add(m); return m; });
  const chkTex = H.canvasTex(128, 128, (x) => { x.fillStyle = 'rgba(47,243,224,0.95)'; x.beginPath(); x.arc(64, 64, 56, 0, 7); x.fill(); x.strokeStyle = '#04151a'; x.lineWidth = 14; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(36, 66); x.lineTo(56, 86); x.lineTo(92, 44); x.stroke(); });
  const chks = socHead.map((h, i) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: chkTex, transparent: true, depthTest: false, toneMapped: false })); sp.position.copy(h).add(V(0, 0.32, 0)); sp.scale.setScalar(0.001); sp.userData.d = h.distanceTo(socHead[0]); SG2.add(sp); return sp; });
  const faceCam = Math.atan2(sFwd.x, sFwd.z);
  let soc0 = 0;
  const sm = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  const eOut = x => { x = Math.max(0, Math.min(1, x)); return 1 - Math.pow(1 - x, 3); };
  const eIO = x => { x = Math.max(0, Math.min(1, x)); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const socPose = (stu, u, to, scl, fromP) => { const o = new THREE.Object3D();
    const from = fromP || stu.seat.p, end = to.clone().addScaledVector(sUpV, -0.55 * scl);
    const tr = eOut(u), lift = fromP ? 0 : Math.sin(Math.PI * Math.min(1, u * 1.3)) * 0.25;
    const p = from.clone().lerp(end, tr); p.y += lift;
    const yaw = fromP ? 1 : sm(u / 0.7), sc = fromP ? 1 : sm((u - 0.15) / 0.7);
    o.position.copy(p); o.rotation.set(0, stu.seat.yaw + (faceCam - stu.seat.yaw) * yaw, 0); o.scale.setScalar(fromP ? scl : 1 + (scl - 1) * sc); o.updateMatrix(); if (stu.morph) { stu.morph.setMatrixAt(0, o.matrix); stu.morph.instanceMatrix.needsUpdate = true; } else { stu.mesh.setMatrixAt(stu.k, o.matrix); stu.mesh.instanceMatrix.needsUpdate = true; } };
  const rogueFrom = rogueW.clone().addScaledVector(sRightW, 7 * SS).addScaledVector(sUpV, -0.55 * 0.55 * SS);
  const socReset = () => { socStu.forEach(stu => { if (stu.morph) { stu.morph.setMatrixAt(0, stu.mat); stu.morph.instanceMatrix.needsUpdate = true; } else { stu.mesh.setMatrixAt(stu.k, stu.mat); stu.mesh.instanceMatrix.needsUpdate = true; } }); };

  // END: a student holding the quiz phone (last slide)
  const EG = new THREE.Group(); EG.visible = false; g.add(EG);
  const endStu = students.find(x => x.seat.r === 3 && x.seat.s === 5) || students.find(x => x.seat.r === 3) || students[0];
  const eFwd = V(0, 0, 1).applyAxisAngle(V(0, 1, 0), endStu.seat.yaw).negate(), eUp = V(0, 1, 0), eRight = eFwd.clone().cross(eUp).normalize();
  { const toStage = V(0, 0, STAGE_Z).sub(endStu.seat.p).setY(0).normalize(); if (eFwd.dot(toStage) < 0) { eFwd.negate(); eRight.negate(); } }
  const endP = endStu.head.clone().addScaledVector(eFwd, 0.42).addScaledVector(eUp, -0.22).addScaledVector(eRight, 0.05);
  const endD = eFwd.clone().multiplyScalar(-0.45).addScaledVector(eUp, 0.6).addScaledVector(eRight, 0.65).normalize();
  const drawEnd = (x, tapped) => {
    const gr = x.createLinearGradient(0, 0, 0, 1240); gr.addColorStop(0, '#0b0d26'); gr.addColorStop(1, '#140b34'); x.fillStyle = gr; x.fillRect(0, 0, 600, 1240);
    x.fillStyle = '#000'; x.beginPath(); x.roundRect(220, 34, 160, 46, 23); x.fill();
    x.textAlign = 'center'; x.fillStyle = '#8f98c9'; x.font = '30px Inter, sans-serif'; x.fillText('Question 1 of 1', 300, 170);
    x.fillStyle = '#e8ecff'; x.font = '700 76px Inter, sans-serif'; x.fillText('Questions?', 300, 290);
    const cx = 300, cy = 590, r = 175; const rg = x.createRadialGradient(cx, cy - 40, 10, cx, cy, r); rg.addColorStop(0, '#34377a'); rg.addColorStop(1, '#1c1d4a'); x.fillStyle = rg; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill();
    x.lineWidth = 6; x.strokeStyle = 'rgba(150,160,220,.5)'; x.stroke();
    x.fillStyle = '#2ff3e0'; x.font = '700 220px Inter, sans-serif'; x.fillText('?', cx, cy + 78);
    x.fillStyle = tapped ? '#7ffff2' : '#2ff3e0'; x.beginPath(); x.roundRect(60, 900, 480, 104, 52); x.fill();
    if (tapped) { x.lineWidth = 8; x.strokeStyle = 'rgba(255,255,255,.85)'; x.stroke(); }
    x.fillStyle = '#04151a'; x.font = '600 42px Inter, sans-serif'; x.fillText(tapped ? 'I see the vision  ✓' : 'I see the vision', 300, 967);
    x.strokeStyle = 'rgba(200,210,255,.5)'; x.lineWidth = 4; x.beginPath(); x.roundRect(60, 1034, 480, 104, 52); x.stroke(); x.fillStyle = '#c9d0ff'; x.fillText('I don’t see it', 300, 1101);
  };
  const endTex = H.canvasTex(1200, 1240, (x) => { drawEnd(x, false); x.save(); x.translate(600, 0); drawEnd(x, true); x.restore(); }); endTex.repeat.set(0.5, 1); endTex.offset.set(0, 0);
  const endPh = H.phone(0.09); endPh.userData.body.material = new THREE.MeshStandardMaterial({ color: 0x15161f, metalness: 0.5, roughness: 0.45, envMap: env, envMapIntensity: 0.35 }); endPh.userData.screen.material.map = endTex; endPh.userData.screen.material.color.setScalar(0.9);
  endPh.position.copy(endP); endPh.lookAt(endP.clone().add(endD)); EG.add(endPh);
  const endLight = new THREE.PointLight(0x9ff8ff, 0, 1.4); endLight.position.copy(endP).addScaledVector(endD, 0.25); EG.add(endLight);
  let end0 = 0;
  const CC = students.reduce((a, x) => a.add(x.seat.p), V(0, 0, 0)).multiplyScalar(1 / students.length);
  let scanT0 = -1;
  // LINKS (slide 13): six classmates; every phone hears every other phone
  const lkStu = [nC, ...nN].sort((a, b) => (a.seat.r - b.seat.r) || (a.seat.p.x - b.seat.p.x));
  const lkG = new THREE.Group(); lkG.visible = false; g.add(lkG);
  const lkMats = [], lkMids = [];
  for (let i = 0; i < lkStu.length; i++) for (let j = i + 1; j < lkStu.length; j++) {
    const A = lkStu[i].phone, C = lkStu[j].phone, B = A.clone().add(C).multiplyScalar(0.5).add(V(0, 0.3 + 0.12 * A.distanceTo(C), 0));
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.25, 0.8, 0.78), toneMapped: false, transparent: true, opacity: 0, depthWrite: false, depthTest: false });
    lkG.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(A, B, C), 28, 0.008, 6, false), mat)); lkMats.push(mat);
    lkMids.push(A.clone().multiplyScalar(0.25).addScaledVector(B, 0.5).addScaledVector(C, 0.25));
  }
  window.__linkPts = { phones: lkStu.map(x => x.phone.clone()), heads: lkStu.map(x => x.head.clone()), seats: lkStu.map(x => x.seat.p.clone()), mids: lkMids };
  let lkT = 0, lkF = 0, lkClock = 0;
  let lk0 = 0, lkOff = 0; addEventListener('deckstep', e => { const d = e.detail, on = d.id === 'matrix' && d.step === 1 ? 1 : 0; lkOff = 0; if (on && !lkT && lkF < 0.02) lk0 = performance.now(); if (!on && lkT && d.id === 'matrix' && d.step === 2) { lkOff = performance.now() + 1500; return; } lkT = on; });
  const st = { fade: 0, dim: 0, rings: 1, arcs: 1, rogue: 0, pair: 0, spot: 0, qr: 0 };
  const target = { ...st };
  let focusMode = 'none', rollIdx = -1;
  // roll call: the student whose name was called raises a hand
  const rollStu = students.filter(x => !scanners.includes(x)).map(x => [x, x.seat.p.distanceTo(V(-3.0, 0, 0.8))]).sort((a, b) => a[1] - b[1])[0][0];
  mkMorph(rollStu);
  const rollOrder = [...students].sort((a, b) => (a.seat.r - b.seat.r) || (a.seat.s - b.seat.s));
  function setFocus(mode) {
    const prevMode = focusMode; focusMode = mode;
    if (mode === 'form' && prevMode === 'qr') { flip.on = true; flip.t0 = performance.now(); flipG.visible = true; } else if (mode !== 'form') { flip.on = false; flipG.visible = false; }
    const zero = new THREE.Matrix4().makeScale(0, 0, 0);
    scanners.forEach((sc, i) => { sc.mixT = 0; sc.mixD = mode === 'qr' ? 0.5 + i * 0.22 : 0; sc.mix0 = performance.now(); });
    { const o = new THREE.Object3D(); holders.forEach((h, i) => { if (!scanners.includes(h)) return; o.position.copy(h.phone); o.rotation.set(-Math.PI / 2 + 0.85, h.seat.yaw, 0, 'YXZ'); }); }
    const nearC = students.find(x => x.seat.r === 2 && x.seat.s === 4) || students[0];
    const nearSet = new Set(students.map(x => [x, x.seat.p.distanceTo(nearC.seat.p)]).sort((a, b) => a[1] - b[1]).slice(0, 6).map(x => x[0]));
    const farT = povTarget(); { const on = mode === 'far' || mode === 'quiz'; if (on) { povOff = 0; povG.visible = true; } else if (povG.visible && !povOff) povOff = performance.now() + 2600; } formT = mode === 'form' ? 1 : 0; pilotG.visible = mode === 'pilot' || mode === 'pilotTop'; pilotOn = mode === 'pilotTop' ? 1 : 0; if (formT) formG.visible = true; scanG.visible = mode === 'scan'; if (mode === 'far' && !farOn) far0 = performance.now(); if (mode !== 'far' && farOn) farOut0 = performance.now(); farOn = mode === 'far'; nearG.visible = mode === 'near'; lkG.visible = mode === 'links'; SG.visible = mode === 'social'; EG.visible = mode === 'end'; { const was = flowOn; flowOn = mode === 'flow' ? 1 : 0; if (flowOn) { flow0 = performance.now(); flowOut = 0; flowRev.fill(Infinity); flowSig = ''; drawFlow(() => 0); scr.material.map = flowTex; scr.material.needsUpdate = true; } else if (was) flowOut = performance.now(); } if (mode === 'end') { end0 = performance.now(); endTex.offset.x = 0; } if (mode === 'social') soc0 = performance.now(); else socReset();
    scrTarget = mode === 'quiz' ? 0 : 0.5; scrT0 = 0; if (karimTex && ((mode === 'quiz' && prevMode !== 'far') || (mode === 'far' && prevMode !== 'quiz'))) karimTex.offset.x = scrTarget;
    if (mode === 'far' || mode === 'quiz') { const v = povViewer(); v.mesh.setMatrixAt(v.k, zero); v.mesh.instanceMatrix.needsUpdate = true; }
    students.forEach(s => { const f = (mode === 'pair' && (s.seat === pairA || s.seat === pairB)) || (mode === 'near' && nearSet.has(s)) || (mode === 'links' && lkStu.includes(s)) || (mode === 'social' && socStu.includes(s)) || (mode === 'end' && s === endStu) || (mode === 'far' && s === farT) || (mode === 'scan' && s === pairA.student) || ((mode === 'pilot') && pilotSeats.has(s.seat)) ? 1 : 0; s.fT = f; s.f = f; });
    rollIdx = -1;
    { const roll = mode === 'roll'; if (!scanners.includes(rollStu)) { rollStu.mixT = roll ? 1 : 0; rollStu.mixD = roll ? 0.9 : 0; rollStu.mix0 = performance.now(); }
      if (roll) { rollStu.fT = 1; rollStu.f = 1; } }
    holders.forEach((h, i) => { for (let k = 0; k < RP; k++) ringFocus.setX(i * RP + k, h.f || 0); }); ringFocus.needsUpdate = true;
    const sp = mode === 'links' ? nC.seat.p : mode === 'roll' ? rollStu.seat.p : mode === 'rogue' ? rogueSeat.p : mode === 'pair' ? pairA.p.clone().add(pairB.p).multiplyScalar(0.5) : mode === 'near' ? nearC.seat.p : mode === 'far' ? farT.seat.p : (mode === 'pilot' || mode === 'pilotTop') ? pilotG.userData.you : null;
    if (sp) { spot.position.copy(sp).add(V(0, 4.2, 0.4)); spot.target.position.copy(sp).add(V(0, 0.6, 0.3)); U.uSpot.value.copy(spot.position); }
  }
  return {
    group: g,
    anchors: { socCen: socCen.clone(), endP: endP.clone(), endD: endD.clone(), endRight: eRight.clone(), endCC: CC.clone(), socC: SC.clone(), socFwd: sFwd.clone(), socRight: sRightW.clone(), lk: nC.seat.p.clone(), rollHead: rollStu.head.clone(), pilotYou: pilotG.userData.you.clone(), scanCam: scanCam.clone(), scanTgt: scanTgt.clone(), quizCam: quizCam.clone(), quizTgt: quizTgt.clone(), povCam: povCam.clone(), povTgt: povTgt.clone(), near: (students.find(x => x.seat.r === 2 && x.seat.s === 4) || students[0]).seat.p.clone(), rogue: rogueSeat.p.clone(), rogueDesk: holders.at(-1).phone.clone(), pair: pa.clone().add(pb).multiplyScalar(0.5), pairHead: pairA.student.head.clone().add(pairB.student.head).multiplyScalar(0.5) },
    enter(p = {}) { Object.assign(target, { fade: 0, dim: 0, rings: 0, arcs: 1, rogue: 0, pair: 0, spot: 0, qr: 0, pilot: 0 }, p); setFocus(p.focus || 'none'); },
    update(t, dt) {
      { const kf = 1 - Math.exp(-(dt || 0.016) * 2.4), dirty = new Set();
        students.forEach(s => { const ft = s.fT || 0, fv = s.fv || 0; if (Math.abs(ft - fv) > 1e-3) { s.fv = fv + (ft - fv) * kf; } else if (fv !== ft) s.fv = ft; else return;
          if (s.morph) { s.morph.geometry.attributes.aFocus.setX(0, s.fv); s.morph.geometry.attributes.aFocus.needsUpdate = true; } else { s.mesh.geometry.attributes.aFocus.setX(s.k, s.fv); dirty.add(s.mesh); } });
        dirty.forEach(m => m.geometry.attributes.aFocus.needsUpdate = true);
        const now = performance.now(), o = new THREE.Object3D();
        students.forEach(s => { if (!s.morph) return; const el = (now - (s.mix0 || 0)) / 1000 - (s.mixD || 0); if (el < 0 && s.mixT) return;
          const sp = s.mixT ? 1.15 : 1.6; s.mix += Math.sign(s.mixT - s.mix) * Math.min(Math.abs(s.mixT - s.mix), (dt || 0.016) * sp);
          const e = s.mix * s.mix * (3 - 2 * s.mix); s.morph.geometry.attributes.aMix.setX(0, e); s.morph.geometry.attributes.aMix.needsUpdate = true;
          if (s.ph) { s.ph.visible = e > 0.02; s.ph.material.opacity = Math.max(0, (e - 0.6) / 0.4); s.ph.position.copy(s.phone).lerp(s.raisedPhone, e); }
          const hi = holders.indexOf(s); if (hi >= 0 && s.ph) { o.position.copy(s.phone); o.rotation.set(-Math.PI / 2 + 0.85, s.seat.yaw, 0, 'YXZ'); o.scale.setScalar(Math.max(0.0001, 1 - e * 1.6)); o.updateMatrix(); pScr.setMatrixAt(hi, o.matrix); pScr.instanceMatrix.needsUpdate = true; } });
        profMesh.visible = st.qr > 0.01; profMat.uniforms.uBright.value = st.qr; }
      const k = 1 - Math.exp(-dt * 2.2);
      for (const key in st) st[key] += (target[key] - st[key]) * k;
      U.uDim.value = st.dim; U.uSpotOn.value = st.spot;
      qrMat.opacity = st.qr; qrLight.intensity = st.qr * 8; qrScan.material.opacity = 0; beams.forEach(m => { m.uniforms.uTime.value = t; m.uniforms.uA.value = st.qr; });
      spot.intensity = st.spot * 6;
      hemi.intensity = 1.1 * (1 - st.dim * 0.9); key.intensity = 1.3 * (1 - st.dim * 0.85);
      glows.forEach(m => m.color.copy(m.userData.base).multiplyScalar((1 - st.dim * 0.75) * (1 - st.fade)));
      fadeMats.forEach(o => { o.m.color.copy(o.c).multiplyScalar(1 - st.fade * 0.8); o.m.envMapIntensity = o.e * (1 - st.fade * 0.9); });
      ringU.uAll.value = st.rings * (1 - st.dim); ringU.uFoc.value = st.pair; ringU.uRogue.value = st.rogue;
      if (povG.visible) { const o = karimTex.offset.x; if (Math.abs(o - scrTarget) > 1e-4) { if (scrT0 === 0) { scrT0 = t; scrFrom = o; } const u = Math.min(1, Math.max(0, (t - scrT0 - 0.35) / 0.75)), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; karimTex.offset.x = scrFrom + (scrTarget - scrFrom) * e; if (u >= 1) { karimTex.offset.x = scrTarget; scrT0 = 0; } } }
      { const q = st.qr, ud = qrGroup.userData; qrGroup.visible = q > 0.01;
        if (!ud.mats) { ud.mats = []; qrGroup.traverse(o => { if (o.material) { o.material.transparent = true; ud.mats.push(o.material); } }); }
        ud.mats.forEach(m => m.opacity = q); ud.sheet.visible = !(focusMode === 'form');
        const e = q * q * (3 - 2 * q); ud.rd.position.copy(ud.rd.userData.p0).addScaledVector(ud.rd.userData.out, 1 - e); }
      if (qrGroup.visible && qrGroup.userData.card) { const c = qrGroup.userData.card, tap = 1; c.position.x = -0.3 + 0.3 * tap; c.position.y = 0.06 - 0.04 * tap; c.position.z = 0.09 + 0.16 * (1 - tap); qrGroup.userData.led.material.color.setRGB(0.4, 0.6 + 2.0 * 1, 0.8); }
      { const now = performance.now();
        if (povOff && now > povOff) { povOff = 0; povG.visible = false; const v = povViewer(); v.mesh.setMatrixAt(v.k, v.mat); v.mesh.instanceMatrix.needsUpdate = true; }
        if (farOn) { const u = (now - far0) / 1000 - 0.7, x = Math.min(1, Math.max(0, u / 0.5)), c1 = 1.70158, c3 = c1 + 1; farS = x <= 0 ? 0 : 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); }
        else if (farS > 0) { const x = Math.min(1, (now - farOut0) / 280); farS = x >= 1 ? 0 : (1 - x * x) * (1 + 0.15 * Math.sin(Math.PI * x)); }
        const fm = farMarks.userData; farMarks.visible = farS > 0.001; fm.tag.scale.set(1.3 * farS, 0.65 * farS, 1); fm.ring.material.opacity = 0.9 * Math.min(1, Math.max(0, farS)); fm.ring.scale.setScalar(Math.max(0.001, Math.min(1.2, farS))); }
      if (flip.on) { const u = Math.min(1, (performance.now() - flip.t0) / 1800), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
        flipG.position.lerpVectors(flip.p0, flip.p1, e); flipG.position.y += Math.sin(Math.PI * e) * 0.18 + Math.sin(t * 0.9) * 0.012 * e; flipG.quaternion.slerpQuaternions(flip.q0, flip.q1, e);
        formG.visible = true; formA = 0; formG.position.set(0, 0, 0); formG.rotation.z = 0; formG.userData.card.material.opacity = 0; formG.userData.shadow.material.opacity = 0.45 * e;
        if (u >= 1) { flip.on = false; flipG.visible = false; formA = 1; formG.position.set(0, Math.sin(t * 0.9) * 0.012, 0); formG.userData.card.material.opacity = 1; formG.userData.shadow.material.opacity = 0.45; } }
      else if (formG.visible) { formA += (formT - formA) * (formT ? 0.08 : 0.045); const e = formA * formA * (3 - 2 * formA);
        formG.position.copy(formG.userData.dir).multiplyScalar((1 - e) * 2.2); formG.position.y += Math.sin(t * 0.9) * 0.012; formG.rotation.z = (1 - e) * 0.25;
        formG.userData.card.material.opacity = e; formG.userData.shadow.material.opacity = 0.45 * e; if (formT === 0 && formA < 0.01) formG.visible = false; }
      if (pilotG.visible) { pilotA += (pilotOn - pilotA) * 0.04; pilotTowers.forEach((tw, i) => { const d = Math.min(1, Math.max(0, pilotA * 1.6 - i * 0.03)); const e = d * d * (3 - 2 * d); tw.visible = e > 0.01; tw.scale.setScalar(Math.max(0.001, e)); }); } else pilotA = 0;
      if (scanG.visible) { scanA += (1 - scanA) * 0.03; if (scanT0 < 0) scanT0 = t; const su = Math.min(1, Math.max(0, (t - scanT0 - 0.6) / 1.8)), se = su * su * (3 - 2 * su); scanG.userData.line.position.y = 0.11 - 0.22 * se; scanG.userData.mats.forEach(m => m.opacity = m.userData.o * Math.min(1, scanA * 1.6) * (m === scanG.userData.line.material ? Math.sin(Math.PI * su) : 1)); } else { scanA = 0; scanT0 = -1; }
      if (nearG.visible) { { const rt = performance.now() / 1000; bt.rotation.y = Math.sin(rt * 0.6) * 0.22; bt.rotation.z = Math.sin(rt * 0.45) * 0.04; bt.position.y = nC.seat.p.y + 2.6 + Math.sin(rt * 0.9) * 0.07; btLight.position.copy(bt.position); } nearLinks.forEach(m => m.material.uniforms.uTime.value = 0); }
      if (lkG.visible) { lkF += (lkT - lkF) * Math.min(1, dt * 6); lkClock = (performance.now() - lk0) / 1000; if (lkOff && performance.now() > lkOff) { lkT = 0; lkOff = 0; } lkMats.forEach((m, k) => m.opacity = Math.max(0, Math.min(1, (lkClock - 2.2 - k * 0.07) / 0.4)) * 0.6 * lkF); }
      if (flowOn) { const t = (performance.now() - flow0) / 1000, k = Math.min(1, Math.max(0, (t - 1.0) / 0.6)); scr.material.color.setScalar(0.35 + 0.9 * k);
        for (let i = 0; i < FLOW_N; i++) { const want = i <= flowStep; if (want && flowRev[i] === Infinity) flowRev[i] = Math.max(t, 1.6) + (t < 1.6 ? Math.min(i, 1) * 0.32 : 0); if (!want) flowRev[i] = Infinity; }
        const al = i => { const v = Math.min(1, Math.max(0, (t - flowRev[i]) / 0.35)); return v * v * (3 - 2 * v); };
        const sig = Array.from({ length: FLOW_N }, (_, i) => al(i).toFixed(2)).join(','); if (sig !== flowSig) { flowSig = sig; drawFlow(al); } }
      else if (flowOut) { const el = (performance.now() - flowOut) / 1000, sm = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
        if (scr.material.map === flowTex) { const u = sm(el / 1.3); scr.material.color.setScalar(1.25 * (1 - u) + 0.02 * u); if (el >= 1.3) { scr.material.map = scrMap0; scr.material.needsUpdate = true; scr.material.color.setScalar(0.02); } }
        else { const u = sm((el - 1.3) / 1.2); scr.material.color.setScalar(0.02 + 0.98 * u); if (u >= 1) flowOut = 0; } }
      if (EG.visible) { const el = (performance.now() - end0) / 1000; endLight.intensity = 0.5; endTex.offset.x = el > 3.4 ? 0.5 : 0; }
      if (SG.visible) { const el = (performance.now() - soc0) / 1000;
        sphs.forEach(m => m.visible = false); socLinks.forEach(m => m.visible = false); rogueSph.visible = false; fail7.visible = false;
        sLinks.forEach(m => { m.material.uniforms.uA.value = sm((el - 0.5 - m.userData.d * 0.35) / 0.6); });
        chks.forEach(c => { const v = Math.max(0, Math.min(1, (el - 1.8 - c.userData.d * 0.3) / 0.35)), b = v < 1 ? v * 1.15 : 1; c.scale.setScalar(Math.max(0.001, 0.26 * Math.min(1, b))); });
      }
      arcU.uA.value = st.arcs * (1 - st.dim * 0.92);
      holders.forEach((h, i) => { const f = h.rogue ? 0 : (h.f || 0); const lit = (h.rogue ? (0.15 + st.rogue) : (1 - st.dim * (1 - f) * 0.97)) * (1 - st.fade); const c = h.rogue ? RED : CYAN; pScr.instanceColor.setXYZ(i, c.r * 1.6 * lit + 0.2 * lit, c.g * 1.6 * lit + 0.2 * lit, c.b * 1.6 * lit + 0.2 * lit); });
      pScr.instanceColor.needsUpdate = true;
      for (let i = 0; i < NPart; i++) { const u = (poff[i] + t * 0.35) % 1; const q = hsCurve.getPoint(u); const j = Math.sin(i * 12.9 + t * 3) * 0.012; pp.set([q.x + j, q.y + Math.cos(i * 7.1 + t * 2.3) * 0.012, q.z + j], i * 3); }
      pgeo.attributes.position.needsUpdate = true; parts.material.opacity = st.pair; hsLine.material.uniforms.uA.value = st.pair; hsLine.material.uniforms.uTime.value = t;
    },
  };
}

// =====================================================================================
// PEDESTALS — prior work: QR kiosk, RFID gate, face scan
// =====================================================================================
export function pedestalSet(ctx) {
  const { H, variants, U } = ctx; const g = new THREE.Group(); lightRig(g, 0.35);
  g.add(H.floor()); const ring = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.01, 4, 160), H.glow(CYAN, 0.8)); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.01; g.add(ring);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(3.9, 0.006, 4, 160), H.glow(VIOLET, 0.6)); ring2.rotation.x = -Math.PI / 2; ring2.position.y = 0.01; g.add(ring2);
  const rotor = new THREE.Group(); g.add(rotor);
  const pos = [V(0, 0.9, -1.6), V(-1.9, 0.35, 1.0), V(1.9, 0.35, 1.0)];
  const qrTex = H.canvasTex(256, 256, (x) => { x.fillStyle = '#021014'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#7ffcff'; for (let i = 0; i < 21; i++) for (let j = 0; j < 21; j++) if (((i * 7 + j * 13 + i * j) % 5 < 2) || ((i < 7 || i > 13) && (j < 7) && (i % 6 === 0 || j % 6 === 0 || (i % 6 > 1 && i % 6 < 5 && j > 1 && j < 5))) ) x.fillRect(20 + i * 10.5, 20 + j * 10.5, 10, 10); });
  const peds = pos.map((p, i) => {
    const pg = new THREE.Group(); pg.position.copy(p); rotor.add(pg);
    const base = new THREE.CylinderGeometry(0.95, 1.0, 0.22, 6); const bm = new THREE.Mesh(base, H.glass(0x9fdcff, 0.22)); pg.add(bm); pg.add(H.edges(base, i === 0 ? CYAN : VIOLET, 1.4));
    const under = new THREE.Mesh(new THREE.CircleGeometry(0.85, 6), H.glow(i === 0 ? CYAN : VIOLET, 0.35)); under.rotation.x = -Math.PI / 2; under.position.y = -0.115; pg.add(under);
    const top = new THREE.Group(); top.position.y = 0.11; pg.add(top);
    if (i === 0) { // QR kiosk
      const post = new THREE.Mesh(new RoundedBoxGeometry(0.3, 0.9, 0.22, 3, 0.04), H.dark(0x1a1d2a, 0.35)); post.position.y = 0.45; top.add(post);
      const head = new THREE.Mesh(new RoundedBoxGeometry(0.55, 0.6, 0.08, 3, 0.035), H.dark(0x1a1d2a, 0.35)); head.position.set(0, 1.12, 0); head.rotation.x = -0.3; top.add(head);
      const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.44), new THREE.MeshBasicMaterial({ map: qrTex, toneMapped: false })); sc.position.set(0, 1.135, 0.045); sc.rotation.x = -0.3; top.add(sc);
    } else if (i === 1) { // RFID gate
      for (const x of [-0.42, 0.42]) { const pl = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.8, 0.5, 3, 0.03), H.dark(0x1a1d2a, 0.35)); pl.position.set(x, 0.4, 0); top.add(pl); const st = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.02, 0.4), H.glow(CYAN, 1.4)); st.position.set(x, 0.78, 0); top.add(st); }
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.7), H.glass(0xffffff, 0.5)); arm.rotation.z = Math.PI / 2; arm.position.set(0, 0.55, 0.05); top.add(arm);
      const card = new THREE.Mesh(new RoundedBoxGeometry(0.34, 0.22, 0.012, 2, 0.005), H.glow(VIOLET, 1.2)); card.position.set(0.42, 1.05, 0.15); card.rotation.set(-0.5, 0.3, 0.1); top.add(card); pg.userData.card = card;
    } else { // face scan
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.9), H.dark(0x1a1d2a, 0.35)); post.position.set(-0.45, 0.45, 0); top.add(post);
      const cam = new THREE.Mesh(new RoundedBoxGeometry(0.26, 0.16, 0.16, 2, 0.03), H.dark(0x1a1d2a, 0.35)); cam.position.set(-0.45, 0.95, 0.02); cam.rotation.y = 0.6; top.add(cam);
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.045, 24), H.glow(CYAN, 2)); lens.position.set(-0.39, 0.95, 0.105); lens.rotation.y = 0.6; top.add(lens);
      // clay bust being scanned
      const vr = variants[3 % variants.length]; const bust = new THREE.InstancedMesh(vr.geometry.clone(), clayMaterial({ ...U, uDim: { value: 0 } }), 1);
      bust.geometry.setAttribute('aFocus', new THREE.InstancedBufferAttribute(new Float32Array([1]), 1)); bust.geometry.setAttribute('aSeed', new THREE.InstancedBufferAttribute(new Float32Array([0.3]), 1));
      bust.material.uniforms.uClip.value = vr.chest.y - 0.12;
      const s = 0.85; const o = new THREE.Object3D(); o.position.set(0.25 - vr.chest.x * s, 0.55 - (vr.chest.y - 0.12) * s, -vr.chest.z * s); o.rotation.y = -0.5; o.scale.setScalar(s); o.updateMatrix(); bust.setMatrixAt(0, o.matrix); top.add(bust);
      const frame = new THREE.Group(); const fm = H.glow(CYAN, 1.6);
      for (const [x, y, r] of [[-1, 1, 0], [1, 1, Math.PI / 2], [1, -1, Math.PI], [-1, -1, -Math.PI / 2]]) { const c = new THREE.Group(); const a = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.012, 0.012), fm), b = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.1, 0.012), fm); a.position.x = 0.05; b.position.y = -0.05; c.add(a, b); c.position.set(x * 0.2, y * 0.24, 0); c.rotation.z = r; frame.add(c); }
      frame.position.set(0.25, 0.98, 0.2); frame.rotation.y = -0.5; top.add(frame); pg.userData.frame = frame;
      const scan = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.006), H.glow(CYAN, 2.4)); scan.position.set(0.25, 0.98, 0.21); scan.rotation.y = -0.5; top.add(scan); pg.userData.scan = scan;
    }
    return pg;
  });
  for (const [x, y, z, s, c] of [[-4, 1, -3, 7, VIOLET], [3, 0.4, -2, 6, CYAN], [0, 2.5, -6, 12, new THREE.Color(0x1a2a6a)]]) { const h = H.haze(c, s, 0.18); h.position.set(x, y, z); g.add(h); }
  return {
    group: g, enter() { },
    update(t) {
      rotor.rotation.y = Math.sin(t * 0.12) * 0.25;
      peds.forEach((p, i) => { p.position.y = pos[i].y + Math.sin(t * 0.9 + i * 2) * 0.05; });
      if (peds[1].userData.card) peds[1].userData.card.position.y = 1.05 + Math.sin(t * 1.5) * 0.04;
      const sc = peds[2].userData.scan; if (sc) sc.position.y = 0.98 + Math.sin(t * 2.2) * 0.22;
    },
  };
}

// =====================================================================================
// TILES — the gap: a grid with one missing tile filled by a beam
// =====================================================================================
export function tileSet(ctx) {
  const { H } = ctx; const g = new THREE.Group(); lightRig(g, 0.2);
  const NX = 7, NZ = 6, hole = [3, 3], S = 1.04, Y = 0.32;
  const geo = new RoundedBoxGeometry(0.9, 0.14, 0.9, 5, 0.06);
  const list = [];
  for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) { if (i === hole[0] && j === hole[1]) continue; list.push({ i, j, x: (i - hole[0]) * S, z: (j - hole[1]) * S, d: Math.hypot(i - hole[0], j - hole[1]) }); }
  const col = new Float32Array(list.length * 3), glw = new Float32Array(list.length);
  list.forEach((t, k) => { const c = CYAN.clone().lerp(VIOLET, Math.min(1, Math.max(0, (t.d - 0.9) / 2.2))); if ((t.i + t.j) % 4 === 0 && t.d > 1.5) c.copy(VIOLET); col.set([c.r, c.g, c.b], k * 3); glw[k] = Math.max(0.0, 1.15 - t.d * 0.3); });
  const acrylic = (refl) => new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uRefl: { value: refl ? 1 : 0 } },
    vertexShader: `attribute vec3 aCol; attribute float aGlow; varying vec3 vP; varying vec3 vN; varying vec3 vW; varying vec3 vCol; varying float vGlow;
      void main(){ vP = position; vN = normal; vCol = aCol; vGlow = aGlow; vec4 w = modelMatrix*instanceMatrix*vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform float uTime; uniform float uRefl; varying vec3 vP; varying vec3 vN; varying vec3 vW; varying vec3 vCol; varying float vGlow;
      void main(){
        vec3 n = normalize(vN);
        float side = 1.0 - abs(n.y);
        float e = max(abs(vP.x), abs(vP.z)) / 0.45;
        float top = step(0.6, n.y);
        float rim = smoothstep(0.80, 0.99, e) * top;
        float inner = (1.0 - length(vP.xz) / 0.64) * top;
        vec3 V = normalize(cameraPosition - vW);
        vec3 wn = normalize(n);
        float fres = pow(clamp(1.0 - abs(dot(wn, V)), 0.0, 1.0), 2.0);
        float sheen = 0.0;
        vec3 base = vec3(0.015, 0.016, 0.04);
        vec3 c = base + vCol * (side * 1.6 + rim * 1.2 + max(inner,0.0) * 0.015 + fres * 0.02) * vGlow;
        c *= mix(1.0, 0.32, uRefl);
        gl_FragColor = vec4(c, 1.0);
      }`,
  });
  const mk = (refl) => { const gg = geo.clone(); gg.setAttribute('aCol', new THREE.InstancedBufferAttribute(col, 3)); gg.setAttribute('aGlow', new THREE.InstancedBufferAttribute(glw, 1)); const im = new THREE.InstancedMesh(gg, acrylic(refl), list.length); im.frustumCulled = false; return im; };
  const tiles = mk(false), refl = mk(true); g.add(refl, tiles);
  // floor: semi-transparent dark glass over the mirrored tiles = glossy reflection
  const floorM = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshBasicMaterial({ color: 0x020208, transparent: true, opacity: 0.62, depthWrite: true }));
  floorM.rotation.x = -Math.PI / 2; floorM.renderOrder = 5; g.add(floorM);
  const under = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshBasicMaterial({ color: 0x010104 })); under.rotation.x = -Math.PI / 2; under.position.y = -3; g.add(under);
  // beam
  const beamMat = new THREE.ShaderMaterial({ uniforms: { uTime: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `uniform float uTime; varying vec2 vUv; void main(){ float x = clamp(1.0 - abs(vUv.x-0.5)*2.0, 0.0, 1.0); float core = pow(x, 12.0)*1.3; float halo = pow(x, 2.5)*0.28; float h = smoothstep(0.0,0.06,vUv.y)*smoothstep(1.0,0.35,vUv.y); float n = 0.88+0.12*sin(vUv.y*36.0-uTime*5.0); gl_FragColor = vec4(vec3(0.25,0.95,1.0)*(core+halo)*h*n,1.0); }` });
  for (let k = 0; k < 3; k++) { const b = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 10), beamMat); b.position.set(0, 5.2 + Y, 0); b.rotation.y = k * Math.PI / 3; g.add(b); }
  const holeGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.86), H.glow(CYAN, 0.9)); holeGlow.rotation.x = -Math.PI / 2; holeGlow.position.set(0, 0.01, 0); holeGlow.renderOrder = 6; g.add(holeGlow);
  const holeRim = H.edges(new THREE.BoxGeometry(0.9, 0.14, 0.9), CYAN, 2.4); holeRim.position.set(0, Y, 0); g.add(holeRim);
  const hz = H.haze(CYAN, 2.2, 0.22); hz.position.set(0, Y + 0.2, 0); g.add(hz);
  const hz2 = H.haze(VIOLET, 10, 0.08); hz2.position.set(2, 0.5, -4); g.add(hz2);
  const o = new THREE.Object3D();
  const place = (t) => { list.forEach((tl, k) => { const y = Y + Math.sin(t * 1.1 - tl.d * 0.8) * 0.035; o.position.set(tl.x, y, tl.z); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); o.updateMatrix(); tiles.setMatrixAt(k, o.matrix); o.position.y = -y; o.scale.set(1, -1, 1); o.updateMatrix(); refl.setMatrixAt(k, o.matrix); }); tiles.instanceMatrix.needsUpdate = refl.instanceMatrix.needsUpdate = true; };
  return { group: g, anchors: { hole: V(0, Y, 0) }, enter() { },
    update(t) { beamMat.uniforms.uTime.value = t; tiles.material.uniforms.uTime.value = refl.material.uniforms.uTime.value = t; place(t); holeRim.material.opacity = 0.6 + 0.4 * Math.sin(t * 2.2); } };
}

// =====================================================================================
// STACK — methodology: exploded layers phone → handshake → graph → server
// =====================================================================================
export function stackSet(ctx) {
  const { H } = ctx; const g = new THREE.Group(); lightRig(g, 0.35); g.add(H.floor());
  const tower = new THREE.Group(); g.add(tower);
  const plateG = new RoundedBoxGeometry(2.6, 0.06, 1.9, 3, 0.025);
  const ys = [0.5, 1.45, 2.4, 3.35];
  ys.forEach((y, i) => { const c = i % 2 ? VIOLET : CYAN; const p = new THREE.Group(); p.add(new THREE.Mesh(plateG, H.glass(0xa8d8ff, 0.12)), H.edges(plateG, c, 1.1, 30)); p.position.y = y; p.userData.y = y; tower.add(p); });
  // L0 phone lying
  const ph = H.phone(0.55); ph.rotation.x = -Math.PI / 2; ph.rotation.z = 0.5; ph.position.set(0, ys[0] + 0.07, 0); tower.add(ph);
  // L1 bluetooth handshake: two glyph discs + link
  const btTex = H.canvasTex(256, 256, (x) => { x.strokeStyle = '#7ffcff'; x.lineWidth = 10; x.shadowColor = '#2ff3e0'; x.shadowBlur = 20; x.beginPath(); x.arc(128, 128, 110, 0, 7); x.stroke(); x.lineWidth = 12; x.beginPath(); x.moveTo(84, 92); x.lineTo(168, 164); x.lineTo(128, 200); x.lineTo(128, 56); x.lineTo(168, 92); x.lineTo(84, 164); x.stroke(); });
  for (const x of [-0.75, 0.75]) { const d = new THREE.Mesh(new THREE.CircleGeometry(0.28, 40), new THREE.MeshBasicMaterial({ map: btTex, transparent: true, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending })); d.position.set(x, ys[1] + 0.35, 0); tower.add(d); d.userData.bb = true; }
  const link = H.tube([V(-0.45, ys[1] + 0.35, 0), V(0, ys[1] + 0.45, 0), V(0.45, ys[1] + 0.35, 0)], 0.012, H.flowMat(CYAN, 0.9, 0.35)); tower.add(link);
  // L2 mini graph
  const nodes = []; for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; const p = i === 0 ? V(0, ys[2] + 0.28, 0) : V(Math.cos(a) * 0.75, ys[2] + 0.22 + (i % 2) * 0.12, Math.sin(a) * 0.55); nodes.push(p); const s = new THREE.Mesh(new THREE.SphereGeometry(i ? 0.09 : 0.13, 24, 16), H.glow(i % 2 ? VIOLET : CYAN, 1.3)); s.position.copy(p); tower.add(s); }
  for (let i = 1; i < 7; i++) { tower.add(H.tube([nodes[0], nodes[i]], 0.006, H.flowMat(i % 2 ? VIOLET : CYAN, 0.6, 0.35))); tower.add(H.tube([nodes[i], nodes[i % 6 + 1]], 0.004, H.flowMat(CYAN, 0.4, 0.2))); }
  // L3 server + shield
  for (let k = 0; k < 3; k++) { const b = new THREE.Mesh(new RoundedBoxGeometry(0.9, 0.18, 0.6, 2, 0.03), H.dark(0x1a1d2c, 0.3)); b.position.set(0, ys[3] + 0.13 + k * 0.2, 0); tower.add(b); const l = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.015, 0.01), H.glow(k === 1 ? GREEN : CYAN, 1.6)); l.position.set(-0.1, ys[3] + 0.13 + k * 0.2, 0.305); tower.add(l); }
  const hex = new THREE.Shape(); for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; i ? hex.lineTo(Math.cos(a) * 0.22, Math.sin(a) * 0.22) : hex.moveTo(Math.cos(a) * 0.22, Math.sin(a) * 0.22); }
  const shG = new THREE.ShapeGeometry(hex); const sh = new THREE.Group(); sh.add(new THREE.Mesh(shG, H.glass(0x3fd8e8, 0.25)), H.edges(shG, CYAN, 1.4));
  const ck = H.tube([V(-0.08, 0, 0.01), V(-0.02, -0.06, 0.01), V(0.1, 0.08, 0.01)], 0.014, new THREE.MeshBasicMaterial({ color: GREEN.clone().multiplyScalar(1.6), toneMapped: false })); sh.add(ck);
  sh.position.set(0.55, ys[3] + 0.85, 0.2); tower.add(sh); sh.userData.bb = true;
  // vertical beams
  const beams = [];
  for (const [x, z] of [[-1.15, -0.8], [1.15, -0.8], [-1.15, 0.8], [1.15, 0.8], [0, 0]]) { const b = H.tube([V(x, ys[0], z), V(x, ys[3], z)], x === 0 ? 0.01 : 0.004, H.flowMat(x === 0 ? CYAN : VIOLET, 0.35, 0.15)); tower.add(b); beams.push(b); }
  const h1 = H.haze(VIOLET, 8, 0.18); h1.position.set(0, 1.5, -2); g.add(h1); const h2 = H.haze(CYAN, 4, 0.2); h2.position.set(0, 0.3, 0.5); g.add(h2);
  const flows = []; tower.traverse(o => { if (o.material?.uniforms?.uTime) flows.push(o.material); });
  return { group: g, enter() { },
    update(t, dt, cam) { tower.rotation.y = Math.sin(t * 0.15) * 0.35 + 0.35; flows.forEach(m => m.uniforms.uTime.value = t);
      tower.children.forEach(c => { if (c.userData.y) c.position.y = c.userData.y + Math.sin(t + c.userData.y) * 0.02; if (c.userData.bb && cam) c.quaternion.copy(cam.quaternion).premultiply(tower.quaternion.clone().invert()); }); } };
}

// =====================================================================================
// GRAPH — trust constellation with clay busts; rogue rejected
// =====================================================================================
export function graphSet(ctx) {
  const { H, variants, U } = ctx; const g = new THREE.Group(); lightRig(g, 0.3); const fl = H.floor(); fl.position.y = -3.4; g.add(fl);
  const N = 17, nodes = [];
  const pts = [V(0, 0.4, 0), V(-1.7, 1.3, -0.3), V(1.5, 1.4, 0.2), V(-2.6, -0.3, 0.4), V(2.4, -0.2, -0.2), V(-1.1, -1.0, 0.6), V(1.0, -0.9, 0.3), V(0.1, 2.1, -0.6), V(-3.3, 1.2, -1), V(3.0, 1.3, -1.1), V(-0.6, 1.0, 1.2), V(0.9, 0.3, -1.4), V(-2.0, 2.4, -1.5), V(1.9, 2.5, -1.6), V(-3.6, -1.0, -1.4), V(3.4, -1.0, -1.6), V(0.0, -1.6, -1.0)];
  const clay = clayMaterial({ ...U, uDim: { value: 0 } }); clay.uniforms.uClip = { value: -10 };
  const byV = {}; pts.forEach((p, i) => { const v = i % variants.length; (byV[v] = byV[v] || []).push(i); });
  const spheres = [];
  pts.forEach((p, i) => {
    const r = i < 7 ? 0.52 : 0.36, c = CYAN;
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 40, 28), new THREE.ShaderMaterial({ uniforms: { uC: { value: c } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `varying vec3 vN; varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.0); vW=w.xyz; vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*w; }`,
      fragmentShader: `uniform vec3 uC; varying vec3 vN; varying vec3 vW; void main(){ vec3 V=normalize(cameraPosition-vW); float f=pow(1.0-abs(dot(normalize(vN),V)),2.6); float sp=pow(max(dot(reflect(-V,normalize(vN)),normalize(vec3(-0.4,0.8,0.5))),0.0),50.0); gl_FragColor=vec4(uC*(0.05+f*1.5)+sp*0.7,1.0); }` }));
    m.position.copy(p); m.userData = { p: p.clone(), r }; g.add(m); spheres.push(m); nodes.push(p);
  });
  Object.entries(byV).forEach(([v, ids]) => {
    const vr = variants[v]; const im = new THREE.InstancedMesh(vr.geometry.clone(), clay, ids.length);
    im.geometry.setAttribute('aFocus', new THREE.InstancedBufferAttribute(new Float32Array(ids.length).fill(1), 1)); im.geometry.setAttribute('aSeed', new THREE.InstancedBufferAttribute(new Float32Array(ids.length).fill(0.5), 1));
    im.userData.ids = ids; im.userData.vr = vr; g.add(im); spheres.forEach(() => { }); im.frustumCulled = false; g.userData.busts = (g.userData.busts || []).concat(im);
  });
  clay.uniforms.uClip.value = Math.min(...variants.map(v => v.chest.y)) - 0.1;
  const E = [[0, 1], [0, 2], [0, 5], [0, 6], [0, 10], [0, 11], [1, 3], [1, 7], [1, 8], [1, 10], [2, 4], [2, 7], [2, 9], [2, 11], [3, 5], [3, 8], [3, 14], [4, 6], [4, 9], [4, 15], [5, 6], [5, 16], [6, 16], [7, 12], [7, 13], [8, 12], [9, 13], [14, 16], [15, 16], [12, 1], [13, 2]];
  const flows = [];
  E.forEach(([a, b], i) => { const m = H.flowMat(CYAN, 0.35 + (i % 4) * 0.08, 0.3); flows.push(m); g.add(H.tube([nodes[a], nodes[b]], 0.012, m)); });
  // rogue
  const rp = V(3.0, -1.8, 1.6);
  const rs = new THREE.Mesh(new THREE.SphereGeometry(0.42, 40, 28), spheres[0].material.clone()); rs.material.uniforms = { uC: { value: RED } }; rs.position.copy(rp); g.add(rs);
  const rl = new THREE.PointLight(RED, 6, 4); rl.position.copy(rp); g.add(rl);
  const fail = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 0.25, 0.35), toneMapped: false, transparent: true, opacity: 0.85 }); fail.uniforms = { uTime: { value: 0 }, uA: { value: 1 } }; const failT = H.tube([rp, rp.clone().lerp(nodes[4], 0.5).add(V(0, 0.2, 0)), nodes[4]], 0.012, fail); g.add(failT);
  const ghostMat = clayMaterial({ ...U, uDim: { value: 0 } }); ghostMat.uniforms.uClip.value = clay.uniforms.uClip.value; ghostMat.uniforms.uBright.value = 0.5;
  const gv = variants[0]; const ghost = new THREE.InstancedMesh(gv.geometry.clone(), ghostMat, 1); ghost.geometry.setAttribute('aFocus', new THREE.InstancedBufferAttribute(new Float32Array([0.3]), 1)); ghost.geometry.setAttribute('aSeed', new THREE.InstancedBufferAttribute(new Float32Array([0.1]), 1)); g.add(ghost);
  const h1 = H.haze(VIOLET, 10, 0.12); h1.position.set(-2, 0, -4); g.add(h1); const h2 = H.haze(RED, 2.5, 0.25); h2.position.copy(rp); g.add(h2);
  const o = new THREE.Object3D();
  // "students become bubbles": on entering from the hall, busts start seated in rows and fly into the network
  const seatPos = pts.map((p, i) => { const row = Math.floor(i / 6), col = i % 6; return V(-0.8 + col * 1.15 + (row % 2) * 0.4, -2.0 + row * 0.75, 3.2 - row * 1.4); });
  let asm = 1, asm0 = -1, blank = false;
  const tubes = []; g.traverse(m => { if (m.material && m.material.uniforms && m.material.uniforms.uA && m.material !== fail) tubes.push(m.material); });
  return { group: g, enter(p = {}) { asm = p.assemble ? 0 : 1; asm0 = -1; blank = !!p.blank; g.children.forEach(c => { if (c !== fl) c.visible = !blank; }); },
    update(t, dt = 0.016) {
      if (asm < 1) { if (asm0 < 0) asm0 = performance.now(); asm = Math.min(1, (performance.now() - asm0) / 2600); }
      const ease = u => u * u * (3 - 2 * u);
      spheres.forEach((s, i) => { const u = Math.max(0, Math.min(1, (asm * 1.45 - i * 0.022) )), e = ease(Math.min(1, u)); const home = s.userData.p.clone(); home.y += Math.sin(t * 0.8 + i) * 0.07;
        s.position.copy(seatPos[i]).lerp(home, e); s.scale.setScalar(Math.max(0.001, Math.max(0, (e - 0.55) / 0.45))); });
      tubes.forEach(m => m.uniforms.uA.value = Math.max(0, (asm - 0.75) / 0.25));
      rs.visible = rl.visible = ghost.visible = h2.visible = asm > 0.9 && !blank; failT.visible = asm > 0.95 && !blank;
      g.userData.busts.forEach(im => { const vr = im.userData.vr, s0 = 0.62; im.userData.ids.forEach((id, k) => { const sp = spheres[id]; const sc = s0 * sp.userData.r / 0.52; o.position.copy(sp.position).sub(vr.chest.clone().multiplyScalar(sc)).add(V(0, -0.05, 0)); o.rotation.set(0, Math.sin(id * 1.7) * 0.4 + Math.sin(t * 0.3 + id) * 0.08, 0); o.scale.setScalar(sc); o.updateMatrix(); im.setMatrixAt(k, o.matrix); }); im.instanceMatrix.needsUpdate = true; });
      const rpp = rp.clone().add(V(Math.sin(t * 0.9) * 0.15, Math.sin(t * 1.3) * 0.1, 0)); rs.position.copy(rpp); rl.position.copy(rpp);
      o.position.copy(rpp).sub(gv.chest.clone().multiplyScalar(0.5)); o.rotation.set(0, -0.7, 0); o.scale.setScalar(0.5); o.updateMatrix(); ghost.setMatrixAt(0, o.matrix); ghost.instanceMatrix.needsUpdate = true;
      flows.forEach(m => m.uniforms.uTime.value = 0); fail.uniforms.uTime.value = 0; fail.uniforms.uA.value = 0.8;
    } };
}

// =====================================================================================
// HERO — phone + privacy shield
// =====================================================================================
export function heroSet(ctx) {
  const { H } = ctx; const g = new THREE.Group(); const fl = H.floor(); fl.position.y = -1.05; g.add(fl);
  const phone = H.phone(1); phone.rotation.set(0.05, -0.28, 0.06); g.add(phone);
  const hex = new THREE.Shape(); for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; i ? hex.lineTo(Math.cos(a) * 0.36, Math.sin(a) * 0.36) : hex.moveTo(Math.cos(a) * 0.36, Math.sin(a) * 0.36); }
  const shG = new THREE.ExtrudeGeometry(hex, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.025, bevelSegments: 4 }); shG.center();
  const shield = new THREE.Group(); shield.add(new THREE.Mesh(shG, new THREE.MeshPhysicalMaterial({ color: 0x1a8a99, metalness: 0.2, roughness: 0.15, envMap: ctx.env, envMapIntensity: 0.35, transparent: true, opacity: 0.22, emissive: 0x05252c, emissiveIntensity: 0.4, depthWrite: false })), H.edges(shG, 0x7ffcff, 0.9));
  shield.add(H.tube([V(-0.12, 0, 0.07), V(-0.03, -0.09, 0.07), V(0.15, 0.12, 0.07)], 0.022, new THREE.MeshBasicMaterial({ color: GREEN.clone().multiplyScalar(1.8), toneMapped: false })));
  shield.position.set(0.03, 0.06, 0.16); phone.add(shield);
  const rg = new THREE.Group(); g.add(rg);
  for (let i = 0; i < 5; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.9 + i * 0.42, 0.012, 8, 160), new THREE.MeshBasicMaterial({ color: CYAN.clone().multiplyScalar(1.3), toneMapped: false, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); t.position.z = -0.6 - i * 0.05; rg.add(t); }
  for (const [x, y, z, s, c] of [[-2.6, -0.6, -1, 3.5, VIOLET], [2.8, -0.7, -1.2, 3.8, VIOLET], [0, -1.0, 0.3, 2.6, CYAN]]) { const h = H.haze(c, s, 0.22); h.position.set(x, y, z); g.add(h); }
  const L1 = new THREE.PointLight(CYAN, 10, 8); L1.position.set(-1.5, 0.5, 1.5); const L2 = new THREE.PointLight(VIOLET, 14, 8); L2.position.set(1.8, -0.5, 1.2); const L3 = new THREE.PointLight(0xffffff, 4, 6); L3.position.set(0, 2, 2); g.add(L1, L2, L3);
  // alternate screens: biometric face scan, photo quiz
  const scrMesh = phone.userData.screen, defMap = scrMesh.material.map, defCol = scrMesh.material.color.clone();
  const faceTex = H.canvasTex(600, 1240, (x) => {
    x.fillStyle = '#12040a'; x.fillRect(0, 0, 600, 1240); x.fillStyle = '#000'; x.beginPath(); x.roundRect(220, 34, 160, 46, 23); x.fill();
    x.strokeStyle = '#ff3355'; x.shadowColor = '#ff3355'; x.shadowBlur = 25; x.lineWidth = 6;
    x.beginPath(); x.ellipse(300, 560, 170, 225, 0, 0, 7); x.stroke();
    x.lineWidth = 3; x.globalAlpha = 0.75;
    for (let i = 0; i < 9; i++) { x.beginPath(); x.ellipse(300, 560, 170 - i * 19, 225, 0, 0, 7); x.stroke(); }
    for (let j = -4; j <= 4; j++) { x.beginPath(); x.moveTo(140, 560 + j * 50); x.lineTo(460, 560 + j * 50); x.stroke(); }
    x.globalAlpha = 1; x.lineWidth = 7; const c = (cx, cy, a, b) => { x.beginPath(); x.moveTo(cx, cy + b); x.lineTo(cx, cy); x.lineTo(cx + a, cy); x.stroke(); };
    c(80, 260, 70, 70); c(520, 260, -70, 70); c(80, 860, 70, -70); c(520, 860, -70, -70);
    x.shadowBlur = 0; x.fillStyle = '#ff6680'; x.font = '600 44px Inter, sans-serif'; x.textAlign = 'center'; x.fillText('FACE SCAN', 300, 1000); x.font = '30px Inter, sans-serif'; x.fillStyle = '#ff99aa'; x.fillText('collecting biometric data', 300, 1050);
  });
  const quizTex = H.canvasTex(600, 1240, (x) => {
    const gr = x.createLinearGradient(0, 0, 0, 1240); gr.addColorStop(0, '#0b0d26'); gr.addColorStop(1, '#130b33'); x.fillStyle = gr; x.fillRect(0, 0, 600, 1240);
    x.fillStyle = '#000'; x.beginPath(); x.roundRect(220, 34, 160, 46, 23); x.fill();
    x.textAlign = 'center'; x.fillStyle = '#e8ecff'; x.font = '600 46px Inter, sans-serif'; x.fillText('Who do you see?', 300, 190);
    x.fillStyle = '#8f98c9'; x.font = '28px Inter, sans-serif'; x.fillText('Tap the classmates around you', 300, 236);
    const cols = ['#c9a27e', '#8d5a3b', '#e0b896', '#6b4a35', '#d9b08c', '#a87452', '#f0c8a8', '#7b5640', '#b98a68'];
    const hair = ['#1b1410', '#3a2618', '#121212', '#5a3a22', '#2a1c14', '#0e0b09', '#6b4a2b', '#1d1d1d', '#402a1a'];
    const sel = [0, 4, 5, 7];
    for (let k = 0; k < 9; k++) { const cx = 120 + (k % 3) * 180, cy = 380 + Math.floor(k / 3) * 210, r = 72;
      x.save(); x.beginPath(); x.arc(cx, cy, r, 0, 7); x.clip(); x.fillStyle = '#26285a'; x.fillRect(cx - r, cy - r, 2 * r, 2 * r);
      x.fillStyle = cols[k]; x.beginPath(); x.ellipse(cx, cy + 92, 64, 50, 0, 0, 7); x.fill(); x.beginPath(); x.arc(cx, cy - 6, 30, 0, 7); x.fill();
      x.fillStyle = hair[k]; x.beginPath(); x.arc(cx, cy - 16, 31, Math.PI, 0); x.fill(); if (k % 3 === 1) { x.fillRect(cx - 31, cy - 18, 12, 40); x.fillRect(cx + 19, cy - 18, 12, 40); }
      x.restore();
      x.lineWidth = sel.includes(k) ? 7 : 3; x.strokeStyle = sel.includes(k) ? '#2ff3e0' : 'rgba(150,160,220,.35)'; x.shadowColor = '#2ff3e0'; x.shadowBlur = sel.includes(k) ? 18 : 0; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.stroke(); x.shadowBlur = 0;
      if (sel.includes(k)) { x.fillStyle = '#2ff3e0'; x.beginPath(); x.arc(cx + 52, cy + 52, 20, 0, 7); x.fill(); x.strokeStyle = '#06222a'; x.lineWidth = 6; x.beginPath(); x.moveTo(cx + 42, cy + 52); x.lineTo(cx + 50, cy + 60); x.lineTo(cx + 63, cy + 44); x.stroke(); }
    }
    x.fillStyle = '#2ff3e0'; x.beginPath(); x.roundRect(60, 1040, 480, 92, 46); x.fill(); x.fillStyle = '#04151a'; x.font = '600 38px Inter, sans-serif'; x.fillText('Submit', 300, 1100);
  });
  const scanG = new THREE.Group(); phone.add(scanG);
  const gridTex = H.canvasTex(256, 256, (x) => { x.strokeStyle = 'rgba(255,60,90,1)'; x.lineWidth = 2; for (let i = 0; i <= 256; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 256); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(256, i); x.stroke(); } });
  gridTex.wrapS = gridTex.wrapT = THREE.RepeatWrapping; gridTex.repeat.set(3, 6);
  const grid = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.0), new THREE.MeshBasicMaterial({ map: gridTex, color: new THREE.Color(1.2, 0.25, 0.35), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); grid.position.z = 0.35; scanG.add(grid);
  const sline = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.025), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 0.4, 0.6), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); sline.position.z = 0.36; scanG.add(sline);
  let showShield = true, scanOn = 0, scanA = 0; const pose = { x: 0.05, y: -0.28, z: 0.06 }, poseT = { ...pose };
  return { group: g, enter(p = {}) { showShield = p.shield !== false; scanOn = p.scan ? 1 : 0; Object.assign(poseT, { x: 0.05, y: -0.28, z: 0.06 }, p.pose || {});
      const m = p.screen === 'face' ? faceTex : p.screen === 'quiz' ? quizTex : defMap; scrMesh.material.map = m; scrMesh.material.color.copy(m === defMap ? defCol : new THREE.Color(1, 1, 1)); scrMesh.material.needsUpdate = true;
      rg.visible = p.rings !== false; },
    update(t) { for (const k in pose) pose[k] += (poseT[k] - pose[k]) * 0.05; phone.rotation.set(pose.x, pose.y + Math.sin(t * 0.5) * 0.08, pose.z); phone.position.y = Math.sin(t * 0.9) * 0.04;
      rg.children.forEach((r, i) => { const s = (t * 0.35 + i / 5) % 1; r.scale.setScalar(0.6 + s * 1.2); r.material.opacity = (1 - s) * 0.9; });
      const k = shield.scale.x + ((showShield ? 1 : 0.001) - shield.scale.x) * 0.08; shield.scale.setScalar(k); shield.visible = k > 0.01;
      scanA += (scanOn - scanA) * 0.06; grid.material.opacity = scanA * 0.35; sline.material.opacity = scanA; sline.position.y = Math.sin(t * 1.6) * 0.8; gridTex.offset.y = -t * 0.05; } };
}

// =====================================================================================
// CUBE — constraints: phone in a glass cube, BLE range dome, battery gauge
// =====================================================================================
export function cubeSet(ctx) {
  const { H } = ctx; const g = new THREE.Group(); lightRig(g, 0.3); g.add(H.floor());
  const C = V(0, 1.3, 0);
  const cubeG = new RoundedBoxGeometry(1.7, 1.7, 1.7, 4, 0.06);
  const cube = new THREE.Group(); cube.add(new THREE.Mesh(cubeG, H.glass(0xbfe8ff, 0.18)), H.edges(cubeG, 0xbfefff, 1.1, 40)); cube.position.copy(C); g.add(cube);
  const ph = H.phone(0.78); ph.rotation.set(-0.15, -1.0, 0.08); cube.add(ph); const pl = new THREE.PointLight(0xffffff, 3, 3); pl.position.set(0.6, 0.6, 1.2); cube.add(pl);
  const batTex = H.canvasTex(256, 128, (x) => { x.strokeStyle = '#7ffcff'; x.lineWidth = 8; x.shadowColor = '#2ff3e0'; x.shadowBlur = 16; x.strokeRect(20, 24, 196, 80); x.fillStyle = '#7ffcff'; x.fillRect(220, 48, 16, 32); for (let i = 0; i < 4; i++) { x.globalAlpha = i < 3 ? 1 : 0.25; x.fillRect(34 + i * 46, 38, 36, 52); } });
  const bat = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.18), new THREE.MeshBasicMaterial({ map: batTex, transparent: true, toneMapped: false, depthWrite: false })); bat.position.set(0.48, -0.6, 0.86); cube.add(bat);
  const mkDome = () => new THREE.ShaderMaterial({ uniforms: { uTime: { value: 0 }, uA: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `varying vec3 vN; varying vec3 vW; varying vec3 vP; void main(){ vP=position; vec4 w=modelMatrix*vec4(position,1.0); vW=w.xyz; vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform float uTime; uniform float uA; varying vec3 vN; varying vec3 vW; varying vec3 vP; void main(){ vec3 V=normalize(cameraPosition-vW); float f=pow(1.0-abs(dot(normalize(vN),V)),2.0);
      float lat = smoothstep(0.96,1.0,abs(sin(asin(clamp(vP.y/3.0,0.0,1.0))*12.0)));
      float lon = smoothstep(0.985,1.0,abs(sin(atan(vP.z,vP.x)*10.0)));
      float wave = smoothstep(0.08,0.0,abs(fract(vP.y/3.0 - uTime*0.15) - 0.5)*0.4);
      gl_FragColor=vec4(vec3(0.18,0.95,0.88)*(f*0.16+ (lat+lon)*0.06 + wave*0.12)*uA,1.0); }` });
  const domeMat = mkDome();
  const dome = new THREE.Mesh(new THREE.SphereGeometry(3, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2), domeMat); g.add(dome);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(3, 0.012, 4, 200), H.glow(CYAN, 1.4)); rim.material.transparent = true; rim.rotation.x = -Math.PI / 2; rim.position.y = 0.01; g.add(rim);
  const rings = []; for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(new THREE.RingGeometry(0.97, 1, 96), new THREE.MeshBasicMaterial({ color: CYAN.clone().multiplyScalar(1.2), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); r.rotation.x = -Math.PI / 2; r.position.y = 0.012; g.add(r); rings.push(r); }
  const h1 = H.haze(CYAN, 6, 0.15); h1.position.set(0, 1, -1); g.add(h1); const h2 = H.haze(VIOLET, 10, 0.12); h2.position.set(3, 1, -4); g.add(h2);
  // pulse mode: expanding signal shells leave the phone; dome mode: they settle into the dome
  const shells = [0, 1, 2, 3].map(() => { const sh = new THREE.Mesh(new THREE.TorusGeometry(1, 0.014, 8, 160), new THREE.MeshBasicMaterial({ color: CYAN.clone().multiplyScalar(1.3), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); ph.add(sh); return sh; });
  let domeT = 1, domeA = 1;
  return { group: g, enter(p = {}) { domeT = p.mode === 'pulse' ? 0 : 1; },
    update(t) { domeA += (domeT - domeA) * 0.035; const e = domeA * domeA * (3 - 2 * domeA);
      dome.scale.setScalar(0.12 + 0.88 * e); domeMat.uniforms.uA.value = e; rim.scale.setScalar(0.12 + 0.88 * e); rim.material.opacity = e;
      shells.forEach((sh, i) => { const s = (t * 0.35 + i / 4) % 1; sh.scale.setScalar(1.15 + s * 2.6); sh.material.opacity = (1 - s) * 0.95 * (1 - e); sh.visible = e < 0.98; });
      domeMat.uniforms.uTime.value = t; cube.rotation.y = 0.5 + Math.sin(t * 0.2) * 0.25; cube.position.y = C.y + Math.sin(t * 0.9) * 0.05; ph.rotation.y = -1.0 + Math.sin(t * 0.6) * 0.2;
      rings.forEach((r, i) => { const s = (t * 0.25 + i / 3) % 1; r.scale.setScalar(0.3 + s * 2.7); r.material.opacity = (1 - s) * 0.7; }); bat.material.opacity = 0.8 + 0.2 * Math.sin(t * 3); } };
}

// =====================================================================================
// PODIUMS — design alternatives: wifi | BLE (chosen) | QR
// =====================================================================================
export function podiumSet(ctx) {
  const { H } = ctx; const g = new THREE.Group(); lightRig(g, 0.25); g.add(H.floor());
  const xs = [-2.4, 0, 2.4]; const pods = [];
  xs.forEach((x, i) => {
    const pg = new THREE.Group(); pg.position.x = x; g.add(pg);
    const podG = new THREE.CylinderGeometry(0.7, 0.78, 0.7, 48); const pod = new THREE.Mesh(podG, H.dark(0x0d0e18, 0.35)); pod.position.y = 0.35; pg.add(pod);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.012, 4, 96), H.glow(i === 1 ? CYAN : 0x6670a0, i === 1 ? 1.8 : 0.5)); rim.rotation.x = -Math.PI / 2; rim.position.y = 0.71; pg.add(rim);
    const ph = H.phone(0.62, i === 1 ? 0x9a94d8 : 0x3a3850); ph.position.y = 1.25; ph.rotation.y = -x * 0.12; pg.add(ph);
    const fx = new THREE.Group(); fx.position.y = 1.25; pg.add(fx);
    const dimC = new THREE.Color(0x5a6488);
    if (i === 0) { for (let k = 0; k < 3; k++) { const a = new THREE.Mesh(new THREE.TorusGeometry(0.3 + k * 0.18, 0.012, 6, 48, Math.PI / 2), new THREE.MeshBasicMaterial({ color: dimC, transparent: true, toneMapped: false, depthWrite: false })); a.rotation.z = Math.PI / 4; a.position.y = 0.55; fx.add(a); } }
    if (i === 1) { for (let k = 0; k < 4; k++) { const r = new THREE.Mesh(new THREE.TorusGeometry(1, 0.012, 8, 120), new THREE.MeshBasicMaterial({ color: CYAN.clone().multiplyScalar(1.6), transparent: true, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending })); fx.add(r); } const sp = new THREE.SpotLight(0xe6f0ff, 30, 7, 0.4, 0.5); sp.position.set(0, 5, 1.5); sp.target.position.set(0, 0.8, 0); pg.add(sp, sp.target); const hz = H.haze(CYAN, 3, 0.25); hz.position.set(0, 1.1, -0.3); pg.add(hz); }
    if (i === 2) { const beam = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.6, 4, 1, true), new THREE.MeshBasicMaterial({ color: dimC, transparent: true, opacity: 0.25, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); beam.rotation.z = Math.PI / 2; beam.position.set(0.95, 0, 0.1); fx.add(beam); const qr = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.55), new THREE.MeshBasicMaterial({ color: dimC, transparent: true, opacity: 0.35, toneMapped: false, wireframe: true })); qr.position.set(1.75, 0, 0.1); qr.rotation.y = -Math.PI / 2; fx.add(qr); }
    pods.push({ pg, fx, ph });
  });
  return { group: g, enter() { },
    update(t) { pods.forEach((p, i) => { p.ph.position.y = 1.25 + Math.sin(t * 0.9 + i) * 0.04; p.fx.position.y = p.ph.position.y;
        if (i === 1) p.fx.children.forEach((r, k) => { const s = (t * 0.4 + k / 4) % 1; r.scale.setScalar(0.4 + s * 1.4); r.material.opacity = (1 - s); });
        if (i === 0) p.fx.children.forEach((a, k) => { a.material.opacity = 0.25 + 0.25 * Math.max(0, Math.sin(t * 2 - k)); }); }); } };
}

// =====================================================================================
// SEATMAP — testing: holographic floor plan with reconstructed positions
// =====================================================================================
export function seatmapSet(ctx) {
  const { H } = ctx; const g = new THREE.Group(); lightRig(g, 0.25); g.add(H.floor());
  const slab = new THREE.Group(); slab.position.y = 0.9; slab.rotation.x = -0.08; g.add(slab);
  const baseG = new RoundedBoxGeometry(6.4, 0.06, 4.4, 3, 0.03); slab.add(new THREE.Mesh(baseG, H.glass(0x9fdcff, 0.08)), H.edges(baseG, CYAN, 0.9, 30));
  const C = V(0, 0.04, -3.4), arcs = [], dots = [];
  for (let r = 0; r < 6; r++) { const R = 3.5 + r * 0.55; const geo = new THREE.TorusGeometry(R, 0.006, 3, 80, 1.0); const m = new THREE.Mesh(geo, H.glow(CYAN, 0.7)); m.rotation.x = -Math.PI / 2; m.rotation.z = Math.PI / 2 - 0.5; m.position.copy(C); slab.add(m);
    for (let s = 0; s < 11; s++) { const a = Math.PI / 2 + ((s + 0.5) / 11 - 0.5) * 0.9; dots.push(V(C.x + Math.cos(a) * (R + 0.25), 0.05, C.z + Math.sin(a) * (R + 0.25))); } }
  const stageL = new THREE.Mesh(new THREE.BoxGeometry(3, 0.01, 0.02), H.glow(CYAN, 1.6)); stageL.position.set(0, 0.05, -1.75); slab.add(stageL);
  const dg = new THREE.InstancedMesh(new THREE.CircleGeometry(0.06, 16), new THREE.MeshBasicMaterial({ toneMapped: false }), dots.length); dg.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(dots.length * 3), 3);
  const o = new THREE.Object3D(); const hot = []; dots.forEach((p, i) => { o.position.copy(p); o.rotation.x = -Math.PI / 2; o.updateMatrix(); dg.setMatrixAt(i, o.matrix); const on = ((i * 37) % 7) < 4; if (on) hot.push(p); const c = on ? CYAN : new THREE.Color(0x3a4166); dg.instanceColor.setXYZ(i, c.r * (on ? 1.6 : 1), c.g * (on ? 1.6 : 1), c.b * (on ? 1.6 : 1)); });
  slab.add(dg);
  const heatU = { uTime: { value: 0 }, uP: { value: hot.slice(0, 24).map(p => new THREE.Vector2(p.x, p.z)) } };
  const heat = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 4.2), new THREE.ShaderMaterial({ uniforms: heatU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `varying vec2 vXZ; void main(){ vec4 w = vec4(position,1.0); vXZ = vec2(position.x, -position.y); gl_Position=projectionMatrix*modelViewMatrix*w; }`,
    fragmentShader: `uniform float uTime; uniform vec2 uP[24]; varying vec2 vXZ; void main(){ float h=0.0; for(int i=0;i<24;i++){ float d=distance(vXZ,uP[i]); h+=exp(-d*d*9.0)*(0.6+0.4*sin(uTime*1.5+float(i))); }
      float scan = smoothstep(0.03,0.0,abs(fract(vXZ.x*0.16 + 0.5 - uTime*0.12)-0.5)*0.3);
      float hh = 1.0 - exp(-h*0.9); vec3 col = mix(vec3(0.35,0.2,0.9), vec3(0.2,1.0,0.9), hh) * hh * 0.18 + vec3(0.2,0.9,1.0)*scan*0.25;
      gl_FragColor=vec4(col,1.0); }` }));
  heat.rotation.x = -Math.PI / 2; heat.position.y = 0.045; slab.add(heat);
  const h1 = H.haze(VIOLET, 10, 0.12); h1.position.set(0, 1, -4); g.add(h1);
  // floating RSSI matrix M_ij (directed phone-to-phone readings) feeding the reconstruction
  const NM = 14, mat = new THREE.Group(); mat.position.set(3.3, 2.25, -2.4); mat.rotation.set(-0.15, -0.45, 0); mat.scale.setScalar(0.85); g.add(mat);
  const cellG = new THREE.BoxGeometry(0.16, 0.16, 0.05);
  const cells = new THREE.InstancedMesh(cellG, new THREE.MeshBasicMaterial({ toneMapped: false }), NM * NM); cells.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(NM * NM * 3), 3);
  const seatsXY = Array.from({ length: NM }, (_, i) => [Math.cos(i * 2.4) * (1 + (i % 4)), Math.sin(i * 2.4) * (1 + (i % 4))]);
  const mvals = [];
  for (let i = 0; i < NM; i++) for (let j = 0; j < NM; j++) { const d = Math.hypot(seatsXY[i][0] - seatsXY[j][0], seatsXY[i][1] - seatsXY[j][1]); const v = i === j ? -1 : Math.max(0, 1 - Math.log10(1 + d) * 0.9) + (rnd() - 0.5) * 0.15; mvals.push(v);
    o.position.set((j - NM / 2) * 0.18, (NM / 2 - i) * 0.18, 0); o.rotation.set(0, 0, 0); o.scale.set(1, 1, i === j ? 0.2 : 1 + Math.max(0, v) * 4); o.updateMatrix(); cells.setMatrixAt(i * NM + j, o.matrix); }
  mat.add(cells);
  const frameG = new THREE.PlaneGeometry(NM * 0.18 + 0.2, NM * 0.18 + 0.2); mat.add(H.edges(frameG, CYAN, 0.9));
  const back = new THREE.Mesh(frameG, H.glass(0x9fdcff, 0.1)); back.position.z = -0.05; mat.add(back);
  const feed = H.tube([V(2.9, 1.25, -2.0), V(2.2, 1.35, -1.4), V(1.2, 1.0, -0.6)], 0.012, H.flowMat(CYAN, 0.7, 0.25)); g.add(feed);
  const cyan = CYAN, vio = VIOLET;
  return { group: g, enter() { }, update(t) { heatU.uTime.value = t; slab.position.y = 0.9 + Math.sin(t * 0.7) * 0.03; feed.material.uniforms.uTime.value = t; mat.position.y = 2.25 + Math.sin(t * 0.8) * 0.06;
      const scan = Math.floor(t * 3) % NM;
      mvals.forEach((v, k) => { const i = Math.floor(k / NM); const c = v < 0 ? new THREE.Color(0x10121c) : vio.clone().lerp(cyan, Math.min(1, v * 1.2)).multiplyScalar(0.1 + v * 0.55 + (i === scan ? 0.35 : 0)); cells.instanceColor.setXYZ(k, c.r, c.g, c.b); }); cells.instanceColor.needsUpdate = true; } };
}

// =====================================================================================
// TIMELINE — schedule: a light road with milestone monoliths
// =====================================================================================
export function timelineSet(ctx) {
  const { H } = ctx; const g = new THREE.Group(); lightRig(g, 0.25); g.add(H.floor());
  const pts = []; for (let i = 0; i <= 40; i++) { const u = i / 40; pts.push(V(-6 + u * 12, 0.03, 2 - u * 6 + Math.sin(u * 5) * 0.8)); }
  const curve = new THREE.CatmullRomCurve3(pts);
  const road = H.tube(curve.getPoints(160), 0.03, H.flowMat(CYAN, 0.15, 0.45)); g.add(road);
  const road2 = H.tube(curve.getPoints(160).map(p => p.clone().add(V(0, 0, 0.18))), 0.008, H.flowMat(VIOLET, 0.2, 0.3)); g.add(road2);
  const mons = [];
  [0.1, 0.3, 0.5, 0.7, 0.9].forEach((u, i) => {
    const p = curve.getPoint(u); const h = 0.9 + i * 0.25; const geo = new RoundedBoxGeometry(0.42, h, 0.16, 3, 0.03);
    const m = new THREE.Group(); m.add(new THREE.Mesh(geo, H.glass(i <= 1 ? 0x7ffcff : 0xb9a2ff, 0.16)), H.edges(geo, i <= 1 ? CYAN : VIOLET, i <= 1 ? 1.6 : 0.8, 30)); m.position.set(p.x, h / 2 + 0.05, p.z); m.userData.h = h; m.rotation.y = -0.5; g.add(m);
    const base = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.34, 48), H.glow(i <= 1 ? CYAN : VIOLET, 1.2)); base.rotation.x = -Math.PI / 2; base.position.set(p.x, 0.04, p.z); g.add(base); mons.push(m);
  });
  const dot = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), H.glow(0xffffff, 2)); g.add(dot);
  const h1 = H.haze(VIOLET, 10, 0.14); h1.position.set(2, 1, -4); g.add(h1);
  const flows = [road.material, road2.material];
  return { group: g, enter() { }, update(t) { flows.forEach(m => m.uniforms.uTime.value = t); const u = (t * 0.06) % 1; dot.position.copy(curve.getPoint(u)).add(V(0, 0.05, 0)); mons.forEach((m, i) => m.position.y = m.userData.h / 2 + 0.05 + Math.sin(t + i) * 0.03); } };
}

// =====================================================================================
// SKYLINE — every algorithm as a glass tower, grouped by family; height = witness quality
// =====================================================================================
export const SKY = [["Baseline", "Loudest signal", 81], ["Spectral", "Classical MDS", 51], ["Spectral", "Classical MDS + offsets", 48], ["Spectral", "Laplacian eigenmap", 62], ["Spectral", "Diffusion map", 64], ["Spectral", "Double-centred spectral", 61], ["Stress & graph", "Weighted MDS", 88], ["Stress & graph", "Weighted MDS + offsets", 87], ["Stress & graph", "Non-metric MDS", 87], ["Stress & graph", "Isomap", 78], ["Stress & graph", "Spring layout", 84], ["Stress & graph", "t-SNE", 84], ["Metric embedding", "Bourgain", 50], ["Metric embedding", "Min-distortion SDP", 86], ["Convex SDP", "SDP (L1)", 75], ["Convex SDP", "SDP + offsets", 87], ["MLE", "MLE + offsets", 93]];
export function skylineSet(ctx) {
  const { H, env } = ctx; const g = new THREE.Group(); lightRig(g, 0.22);
  const fl = new THREE.Mesh(new THREE.CircleGeometry(30, 96), new THREE.MeshStandardMaterial({ color: 0x03040a, roughness: 0.18, metalness: 0.75, envMap: env, envMapIntensity: 0.12 })); fl.rotation.x = -Math.PI / 2; g.add(fl);
  // order families by their best score so the skyline rises toward the winner
  const famBest = {}; SKY.forEach(r => famBest[r[0]] = Math.max(famBest[r[0]] || 0, r[2]));
  const fams = Object.keys(famBest).sort((a, b) => famBest[a] - famBest[b]);
  const list = []; fams.forEach((f, fi) => SKY.filter(r => r[0] === f).sort((a, b) => a[2] - b[2]).forEach(r => list.push({ f, fi, n: r[1], v: r[2] })));
  const R = 11, slots = list.length + (fams.length - 1) * 1.2; let u = 0; const span = 1.05;
  list.forEach((t, i) => { if (i && list[i - 1].f !== t.f) u += 1.2; t.a = (u / (slots - 1) - 0.5) * span; u += 1; });
  const hOf = v => Math.max(0.12, Math.pow((v - 40) / 55, 1.6) * 4.2);
  const label = (txt, col, w, h, fs, weight = 600) => { const tx = H.canvasTex(w, h, (c) => { c.fillStyle = col; c.font = `${weight} ${fs}px Inter, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, w / 2, h / 2); });
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthWrite: false, toneMapped: false })); sp.scale.set(w / h * 0.4, 0.4, 1); return sp; };
  const win = list.reduce((a, b) => (b.v > a.v ? b : a));
  const towers = [];
  list.forEach(t => {
    const x = Math.sin(t.a) * R, z = -Math.cos(t.a) * R + R - 2, h = hOf(t.v), isWin = t === win, W = isWin ? 0.62 : 0.46;
    const geo = new RoundedBoxGeometry(W, h, W, 3, 0.05); geo.translate(0, h / 2, 0);
    const k = (t.v - 45) / 50, c = isWin ? new THREE.Color(0x2ff3e0) : new THREE.Color().setHSL(0.74 - k * 0.12, 0.7, 0.42 + k * 0.12);
    const mat = new THREE.MeshPhysicalMaterial({ color: c, transparent: true, opacity: isWin ? 0.6 : 0.28, roughness: 0.1, metalness: 0.1, envMap: env, envMapIntensity: 0.6, emissive: c, emissiveIntensity: isWin ? 0.5 : 0.06, depthWrite: false });
    const grp = new THREE.Group(); grp.position.set(x, 0, z); grp.rotation.y = -t.a; g.add(grp);
    const m = new THREE.Mesh(geo, mat); grp.add(m);
    const e = H.edges(geo, isWin ? 0xa6fff6 : 0xa58cff, isWin ? 1.7 : 0.55, 20); grp.add(e);
    const cap = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.9, W * 0.9), new THREE.MeshBasicMaterial({ color: c.clone().multiplyScalar(isWin ? 2.4 : 1.0), toneMapped: false, transparent: true })); cap.rotation.x = -Math.PI / 2; cap.position.y = h + 0.004; grp.add(cap);
    const refl = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: isWin ? 0.12 : 0.05, depthWrite: false })); refl.scale.y = -0.6; grp.add(refl);
    const pl = label(t.v + '%', isWin ? '#2ff3e0' : '#c9d0ff', 256, 128, isWin ? 84 : 54, isWin ? 700 : 500); pl.position.set(0, h + (isWin ? 0.5 : 0.32), 0); if (isWin) pl.scale.multiplyScalar(1.4); grp.add(pl);
    t.x = x; t.z = z; t.h = h; towers.push({ ...t, h, x, z, mesh: m, edge: e, cap, lab: pl, refl, isWin, op: mat.opacity });
  });
  const famLabs = [];
  fams.forEach(f => { const ts = towers.filter(t => t.f === f), a = ts.reduce((s, t) => s + t.a, 0) / ts.length;
    const sp = label(f, f === win.f ? '#2ff3e0' : '#9f8cff', 768, 128, 50); sp.position.set(Math.sin(a) * (R - 1.3), 0.3, -Math.cos(a) * (R - 1.3) + R - 2); sp.scale.multiplyScalar(0.95); g.add(sp); famLabs.push(sp); });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.6, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 2.2, 2.0), toneMapped: false, transparent: true, side: THREE.DoubleSide, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.set(win.x, 0.01, win.z); ring.visible = false;
  const wl = new THREE.PointLight(0x2ff3e0, 5, 5); wl.position.set(win.x, win.h + 0.6, win.z + 0.8); g.add(wl);
  let focT = 0, focA = 0;
  return { group: g, anchors: { winTop: V(win.x, win.h, win.z) }, enter(p = {}) { focT = p.focus === 'win' ? 1 : 0; },
    update(t, dt = 0.016) { focA += (focT - focA) * Math.min(1, dt * 3); const k = 1 - focA * 0.85, kl = 1 - focA;
      towers.forEach(tw => { if (tw.isWin) return; tw.mesh.material.opacity = tw.op * k; tw.lab.material.opacity = kl; tw.edge.material.opacity = k; tw.cap.material.opacity = k; tw.refl.material.opacity = 0.05 * k; });
      famLabs.forEach(l => l.material.opacity = kl);
      ring.scale.setScalar(1 + ((t * 0.6) % 1) * 1.2); ring.material.opacity = 1 - ((t * 0.6) % 1); } };
}
