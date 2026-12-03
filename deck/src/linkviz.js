// "Use every link" — a 2D, step-by-step explainer:
// 1 everyone transmits → 2 readings morph into a LaTeX-style matrix R → 3 R morphs into the reconstructed class layout → 4 proximity set
import fMain from './fonts/KaTeX_Main-Regular.woff2';
import fMath from './fonts/KaTeX_Math-Italic.woff2';

const W = 620, H = 540, N = 6;
// true seats (box coords) — an irregular, realistic seating
const P = [[120, 165], [250, 160], [455, 172], [130, 318], [330, 300], [470, 335]];
// estimated positions (what the reconstruction returns: close, not exact)
const Q = [[132, 176], [238, 150], [444, 186], [118, 306], [342, 312], [482, 322]];
const off = [2, -3, 0, 4, -1, -2]; // per-phone loudness offsets (dB)
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const R = Array.from({ length: N }, (_, i) => Array.from({ length: N }, (_, j) => i === j ? null :
  Math.round(-45 - 24 * Math.log10(dist(P[i], P[j]) / 110) + off[i] + ((i * 7 + j * 3) % 5) - 2)));
const PAIRS = []; for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) PAIRS.push([i, j]);
// graph edges: each phone to its 2 loudest neighbours
const EDGE = new Set(); for (let i = 0; i < N; i++) R[i].map((v, j) => [v ?? -999, j]).sort((a, b) => b[0] - a[0]).slice(0, 2).forEach(([, j]) => EDGE.add(i < j ? `${i}-${j}` : `${j}-${i}`));
const YOU = 4, NEAR = Q.map((q, j) => [dist(q, Q[YOU]), j]).filter(([, j]) => j !== YOU).sort((a, b) => a[0] - b[0]).slice(0, 3).map(([, j]) => j);
const HALO = dist(Q[YOU], Q[NEAR[2]]) + 28;
// matrix geometry
const CW = 62, CH = 46, MX = 150, MY = 140;
const cell = (i, j) => [MX + (j + 0.5) * CW, MY + (i + 0.5) * CH];
const minus = v => String(v).replace('-', '−');

export function initLinkViz(slideId = 'matrix') {
  const st = document.createElement('style');
  st.textContent = `
@font-face{font-family:KMain;src:url(${fMain}) format('woff2')}@font-face{font-family:KMath;src:url(${fMath}) format('woff2')}
.lv{position:absolute;right:4vw;top:50%;width:${W}px;height:${H}px;transform-origin:100% 50%;border-radius:18px;background:rgba(8,10,26,.62);border:1px solid rgba(120,140,255,.18);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);pointer-events:none}
.lv svg{position:absolute;inset:0;overflow:visible}
.lv .e{position:absolute;left:0;top:0;transform:translate(var(--x),var(--y)) translate(-50%,-50%) scale(var(--s,1));transition:transform 1.15s cubic-bezier(.65,0,.35,1),opacity .55s ease,color .8s;transition-delay:var(--dl,0s);will-change:transform}
.lv .num{font:17px KMain,serif;color:#cfd6ff;white-space:nowrap}
.lv .lab{font:22px KMath,serif;color:#e8ecff}.lv .lab sub{font:14px KMain,serif;vertical-align:-3px}
.lv .ph{width:30px;height:30px;border-radius:50%;background:rgba(47,243,224,.16);border:1.5px solid rgba(47,243,224,.85);transition:transform 1.15s cubic-bezier(.65,0,.35,1),opacity .55s,background .6s,border-color .6s;transition-delay:var(--dl,0s)}
.lv .ph.you{background:rgba(139,92,255,.35);border-color:#b9a2ff}.lv .ph.near{background:rgba(47,243,224,.42)}
.lv .big{font:30px KMath,serif;color:#fff}.lv .big span{font:30px KMain,serif}
.lv .cap{font:13px Inter,sans-serif;color:#8f98c9;letter-spacing:.02em;white-space:nowrap}
.lv line,.lv path,.lv circle,.lv rect{transition:opacity .6s ease,stroke-dashoffset 1s ease;transition-delay:var(--dl,0s)}
@keyframes lvpulse{0%{r:14px;opacity:.9}100%{r:70px;opacity:0}}
.lv .pulse{fill:none;stroke:#2ff3e0;stroke-width:1.5;opacity:0}.lv .pulse.go{animation:lvpulse 1.4s ease-out var(--dl,0s) 1 both}`;
  document.head.appendChild(st);

  const slide = [...document.querySelectorAll('.slide')].find(s => s.classList.contains('s-' + slideId)); if (!slide) return;
  const box = document.createElement('div'); box.className = 'lv'; slide.appendChild(box);
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', `0 0 ${W} ${H}`); box.appendChild(svg);
  const S = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); svg.appendChild(e); return e; };
  const D = (cls, html) => { const e = document.createElement('div'); e.className = 'e ' + cls; e.innerHTML = html; box.appendChild(e); return e; };
  const put = (e, x, y, o = 1, s = 1, dl = 0) => { e.style.setProperty('--x', x + 'px'); e.style.setProperty('--y', y + 'px'); e.style.setProperty('--s', s); e.style.setProperty('--dl', dl + 's'); e.style.opacity = o; };
  const fit = () => { const s = Math.min(innerWidth * 0.43 / W, innerHeight * 0.8 / H); box.style.transform = `translateY(-50%) scale(${s})`; }; fit(); addEventListener('resize', fit);

  // ---- background: seat rows + front
  const seats = S('g', {}); const front = S('rect', { x: 150, y: 52, width: 320, height: 4, rx: 2, fill: '#2ff3e0', opacity: 0 });
  const frontT = D('cap', 'FRONT');
  for (let r = 0; r < 3; r++) for (let c = 0; c < 9; c++) { const x = 95 + c * 54 + (c > 3 ? 18 : 0), y = 165 + r * 145 + (c % 2) * 4; if (c === 8) continue; const e = document.createElementNS(NS, 'rect'); Object.entries({ x: x - 18, y: y + 18, width: 36, height: 8, rx: 3, fill: 'rgba(150,160,220,.16)' }).forEach(([k, v]) => e.setAttribute(k, v)); seats.appendChild(e); }
  // ---- links + their readings
  const links = PAIRS.map(([i, j]) => { const L = Math.hypot(P[j][0] - P[i][0], P[j][1] - P[i][1]); return S('line', { x1: P[i][0], y1: P[i][1], x2: P[j][0], y2: P[j][1], stroke: 'rgba(47,243,224,.35)', 'stroke-width': 1.2, 'stroke-dasharray': L, 'stroke-dashoffset': L, opacity: 0 }); });
  const numA = PAIRS.map(([i, j]) => D('num', minus(R[i][j])));
  const numB = PAIRS.map(([i, j]) => D('num', minus(R[j][i])));
  const diag = Array.from({ length: N }, () => D('num', '·'));
  // ---- matrix furniture
  const bh = N * CH + 14, bx0 = MX - 8, bx1 = MX + N * CW + 8, by = MY - 7;
  const brk = d => S('path', { d, fill: 'none', stroke: '#e8ecff', 'stroke-width': 1.6, 'stroke-dasharray': 400, 'stroke-dashoffset': 400, opacity: 0 });
  const bL = brk(`M${bx0 + 9},${by} H${bx0} V${by + bh} H${bx0 + 9}`), bR = brk(`M${bx1 - 9},${by} H${bx1} V${by + bh} H${bx1 - 9}`);
  const eqR = D('big', 'R<span> =</span>');
  const colL = Array.from({ length: N }, (_, j) => D('lab', `p<sub>${j + 1}</sub>`));
  const capM = D('cap', 'row = who listens · column = who transmits · value in dBm');
  // ---- phones (become row labels, then graph nodes)
  const pulses = P.map(() => S('circle', { class: 'pulse', cx: 0, cy: 0, r: 14 }));
  const ph = P.map(() => D('ph', ''));
  const rowL = P.map((_, i) => D('lab', `p<sub>${i + 1}</sub>`));
  // ---- graph
  const edges = PAIRS.map(([i, j]) => { const k = `${i}-${j}`; const L = Math.hypot(Q[j][0] - Q[i][0], Q[j][1] - Q[i][1]); return EDGE.has(k) ? S('line', { x1: Q[i][0], y1: Q[i][1], x2: Q[j][0], y2: Q[j][1], stroke: '#2ff3e0', 'stroke-width': 2, 'stroke-dasharray': L, 'stroke-dashoffset': L, opacity: 0 }) : null; });
  const ghost = P.map(p => S('circle', { cx: p[0], cy: p[1], r: 15, fill: 'none', stroke: 'rgba(200,210,255,.35)', 'stroke-dasharray': '3 4', opacity: 0 }));
  const capG = D('cap', 'positions estimated from R alone · dashed = true seat');
  const halo = S('circle', { cx: Q[YOU][0], cy: Q[YOU][1], r: HALO, fill: 'rgba(47,243,224,.06)', stroke: 'rgba(47,243,224,.5)', 'stroke-dasharray': '6 6', opacity: 0 });
  svg.insertBefore(halo, svg.firstChild);
  const asks = NEAR.map(j => S('line', { x1: Q[YOU][0], y1: Q[YOU][1], x2: Q[j][0], y2: Q[j][1], stroke: '#b9a2ff', 'stroke-width': 2, 'stroke-dasharray': '5 6', opacity: 0 }));
  const rings = NEAR.map(j => S('circle', { cx: Q[j][0], cy: Q[j][1], r: 24, fill: 'none', stroke: 'rgba(47,243,224,.8)', 'stroke-width': 1.5, opacity: 0 }));
  const sub = ['₁', '₂', '₃', '₄', '₅', '₆']; const capP = D('cap', `the 3 closest: ask ${[...NEAR].sort().map(j => 'p' + sub[j]).join(', ')} about p${sub[YOU]}`);

  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const set = (el, o, dl = 0) => { el.style.setProperty('--dl', dl + 's'); el.setAttribute('opacity', o); };
  let cur = 0, phaseA = false, tmr = 0;
  function apply(step) {
    clearTimeout(tmr);
    if (step === 2 && cur === 1 && !phaseA) { phaseA = true; applyRaw(2, true); tmr = setTimeout(() => { phaseA = false; applyRaw(2, true); }, 1500); return; }
    phaseA = false; applyRaw(step, step > cur);
  }
  function applyRaw(step, fwdIn) {
    const fwd = fwdIn; cur = step;
    const show1 = step === 1 || phaseA, show2 = step === 2 && !phaseA, g = step >= 3, p4 = step === 4;
    // background
    set(seats, show2 || step === 0 ? 0 : step >= 3 ? 0.55 : 1); set(front, show2 || step === 0 ? 0 : 0.7); put(frontT, 310, 36, show2 || step === 0 ? 0 : 1);
    // phones
    P.forEach((p, i) => {
      const q = g ? Q[i] : p;
      put(ph[i], q[0], q[1], step === 0 || show2 ? 0 : (p4 && i !== YOU && !NEAR.includes(i)) ? 0.35 : 1, show2 ? 0.4 : 1, fwd ? (show1 ? 0.1 + i * 0.06 : g ? 0.35 : 0) : 0);
      ph[i].classList.toggle('you', p4 && i === YOU); ph[i].classList.toggle('near', p4 && NEAR.includes(i));
      // label: under the phone (1,3,4) or as matrix row label (2)
      const lx = show2 ? MX - 32 : q[0], ly = show2 ? cell(i, 0)[1] : q[1] + 30;
      put(rowL[i], lx, ly, step === 0 ? 0 : (p4 && i !== YOU && !NEAR.includes(i)) ? 0.35 : 1, show2 ? 0.9 : 0.8, fwd ? (show2 ? 0.05 * i : g ? 0.35 : 0.1 + i * 0.06) : 0);
      put(colL[i], cell(0, i)[0], MY - 30, show2 ? 1 : 0, 0.9, show2 && fwd ? 0.5 + 0.04 * i : 0);
      if (!show2) put(colL[i], show1 || g ? P[i][0] : cell(0, i)[0], show1 || g ? P[i][1] : MY - 30, 0, 0.9, 0);
      put(diag[i], ...cell(i, i), show2 ? 0.5 : 0, 1, show2 ? 0.9 : 0);
      const pu = pulses[i]; pu.setAttribute('cx', p[0]); pu.setAttribute('cy', p[1]); pu.classList.remove('go');
      if (step === 1 && fwd && !phaseA) { void pu.getBBox(); pu.style.setProperty('--dl', (0.5 + i * 0.12) + 's'); pu.classList.add('go'); }
    });
    // links + readings
    PAIRS.forEach(([i, j], k) => {
      const L = links[k], tt = 0.5 + ((k % 3) - 1) * 0.13, m = [P[i][0] + (P[j][0] - P[i][0]) * tt, P[i][1] + (P[j][1] - P[i][1]) * tt];
      const lk = show1 || phaseA; set(L, lk ? 1 : 0, show1 && fwd ? 1.1 + k * 0.04 : 0); L.setAttribute('stroke-dashoffset', lk ? 0 : L.getAttribute('stroke-dasharray'));
      const ek = `${i}-${j}`, isE = EDGE.has(ek), qm = mid(Q[i], Q[j]);
      if (show1 || step === 0 || (show2 && phaseA)) { put(numA[k], m[0], m[1], phaseA ? 1 : 0, 0.82, phaseA ? k * 0.035 : 0); put(numB[k], m[0], m[1], 0, 0.82, 0); }
      else if (show2) { put(numA[k], ...cell(i, j), 1, 1, fwd ? 0.15 + k * 0.035 : 0); put(numB[k], ...cell(j, i), 1, 1, fwd ? 0.25 + k * 0.035 : 0); }
      else { // fold readings into the graph: strong links collapse onto their edge, the rest fade away
        put(numA[k], ...(isE ? qm : cell(i, j)), 0, isE ? 0.5 : 0.6, fwd ? 0.05 * (k % 6) : 0); put(numB[k], ...(isE ? qm : cell(j, i)), 0, isE ? 0.5 : 0.6, fwd ? 0.05 * (k % 6) : 0);
      }
      const v = R[i][j], w = R[j][i], c = s => `rgb(${Math.round(150 + 50 * s)},${Math.round(160 + 90 * s)},${Math.round(220 + 20 * s)})`;
      const sA = Math.max(0, Math.min(1, (v + 62) / 22)), sB = Math.max(0, Math.min(1, (w + 62) / 22));
      numA[k].style.color = show2 ? c(sA) : '#cfd6ff'; numB[k].style.color = show2 ? c(sB) : '#cfd6ff';
      const E = edges[k]; if (E) { set(E, g ? (p4 && !(i === YOU || j === YOU) ? 0.25 : 1) : 0, g && fwd ? 1.0 + k * 0.03 : 0); E.setAttribute('stroke-dashoffset', g ? 0 : E.getAttribute('stroke-dasharray')); }
    });
    // matrix furniture
    [bL, bR].forEach(b => { set(b, show2 ? 1 : 0, show2 && fwd ? 0.6 : 0); b.setAttribute('stroke-dashoffset', show2 ? 0 : 400); });
    put(eqR, 70, MY + N * CH / 2, show2 ? 1 : 0, 1, show2 && fwd ? 0.7 : 0);
    put(capM, W / 2, H - 34, show2 ? 1 : 0, 1, show2 && fwd ? 1.2 : 0);
    ghost.forEach(c => set(c, g ? 1 : 0, g && fwd ? 1.4 : 0)); put(capG, W / 2, H - 34, step === 3 ? 1 : 0, 1, step === 3 && fwd ? 1.6 : 0);
    set(halo, 0); asks.forEach((l, k) => set(l, p4 ? 1 : 0, p4 ? 0.3 + k * 0.15 : 0)); rings.forEach((l, k) => set(l, p4 ? 1 : 0, p4 ? 0.3 + k * 0.15 : 0)); put(capP, W / 2, H - 34, p4 ? 1 : 0, 1, p4 ? 0.5 : 0);
  }
  apply(0);
  addEventListener('deckstep', e => { const { id, step } = e.detail; if (id === slideId) apply(step); else if (cur) { cur = 0; apply(0); } });
}
