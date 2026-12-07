// "Use every link" — step-by-step:
// 1 six real classmates in the hall: every phone hears every other phone, readings gather on the links (3D)
// 2 the readings fly out of the classroom into a LaTeX-style matrix R
// 3 R folds into the reconstructed layout   4 proximity set
import fMain from './fonts/KaTeX_Main-Regular.woff2';
import fMath from './fonts/KaTeX_Math-Italic.woff2';
import fMainB from './fonts/KaTeX_Main-Bold.woff2';

const W = 620, H = 540, CW = 72, CH = 54, MX = 120, MY = 104;
const cell = (i, j) => [MX + (j + 0.5) * CW, MY + (i + 0.5) * CH];
const minus = v => String(v).replace('-', '−');
const sub = ['₁', '₂', '₃', '₄', '₅', '₆', '₇', '₈'];

export function initLinkViz(slideId = 'matrix') {
  const LP = window.__linkPts; if (!LP) return;
  const N = LP.phones.length;
  // ---- data from the six real seats
  const d3 = (a, b) => a.distanceTo(b);
  const off = [2, -3, 0, 4, -1, -2, 1, 3];
  const R = Array.from({ length: N }, (_, i) => Array.from({ length: N }, (_, j) => i === j ? null :
    Math.round(-52 - 20 * Math.log10(Math.max(0.3, d3(LP.seats[i], LP.seats[j])) / 1.0) + off[i] + ((i * 7 + j * 3) % 5) - 2)));
  const PAIRS = []; for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) PAIRS.push([i, j]);
  // top-down map of the true seats into the box (front at the top)
  const xs = LP.seats.map(p => p.x), zs = LP.seats.map(p => p.z);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cz = (Math.min(...zs) + Math.max(...zs)) / 2;
  const sc = Math.min(480 / Math.max(0.5, Math.max(...xs) - Math.min(...xs)), 330 / Math.max(0.5, Math.max(...zs) - Math.min(...zs)));
  const T = LP.seats.map(p => [W / 2 + (p.x - cx) * sc, 245 + (p.z - cz) * sc]);
  const jit = [[15, 11], [-13, -14], [-11, 15], [-15, -11], [14, 13], [12, -15], [-10, 10], [11, -10]];
  const Q = T.map((t, i) => [t[0] + jit[i][0], t[1] + jit[i][1]]);
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const EDGE = new Set(); for (let i = 0; i < N; i++) R[i].map((v, j) => [v ?? -999, j]).sort((a, b) => b[0] - a[0]).slice(0, 2).forEach(([, j]) => EDGE.add(i < j ? `${i}-${j}` : `${j}-${i}`));
  const ctr = [T.reduce((s, p) => s + p[0], 0) / N, T.reduce((s, p) => s + p[1], 0) / N];
  const YOU = T.map((p, i) => [dist(p, ctr), i]).sort((a, b) => a[0] - b[0])[0][1];
  const NEAR = Q.map((q, j) => [dist(q, Q[YOU]), j]).filter(([, j]) => j !== YOU).sort((a, b) => a[0] - b[0]).slice(0, 3).map(([, j]) => j);

  const st = document.createElement('style');
  st.textContent = `
@font-face{font-family:KMain;src:url(${fMain}) format('woff2')}@font-face{font-family:KMath;src:url(${fMath}) format('woff2')}@font-face{font-family:KMainB;src:url(${fMainB}) format('woff2')}
.lv{position:absolute;right:4%;top:50%;width:${W}px;height:${H}px;transform-origin:100% 50%;pointer-events:none}
.lv .bg{position:absolute;inset:0;border-radius:18px;background:rgba(8,10,26,.78);border:1px solid rgba(120,140,255,.18);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);transition:opacity .7s ease;transition-delay:var(--dl,0s)}
.lv svg{position:absolute;inset:0;overflow:visible}
.lv .e{position:absolute;left:0;top:0;transform:translate(var(--x),var(--y)) translate(-50%,-50%) scale(var(--s,1));transition:transform 1.15s cubic-bezier(.65,0,.35,1),opacity .55s ease,color .8s;transition-delay:var(--dl,0s);will-change:transform}
.lv .num{font:19px KMain,serif;color:#cfd6ff;white-space:nowrap;text-shadow:0 1px 4px rgba(0,0,0,.95),0 0 10px rgba(0,0,0,.8);transition:transform 1.15s cubic-bezier(.65,0,.35,1),opacity .55s ease,color .8s,background .6s;transition-delay:var(--dl,0s)}
.lv .lab{font:25px KMath,serif;color:#fff;text-shadow:0 0 3px #000,0 0 8px #000,0 0 14px rgba(0,0,0,.9)}.lv .xy{font:22px KMain,serif;color:#dfe6ff;white-space:nowrap;text-shadow:0 0 6px #000}.lv .xy i{font-family:KMath,serif;font-style:normal}.lv .xy sub{font:15px KMain,serif;vertical-align:-3px}.lv .lab sub{font:16px KMain,serif;vertical-align:-4px}.lv .glab{font-size:30px}.lv .glab sub{font-size:19px}
.lv .ph{width:38px;height:38px;border-radius:50%;background:rgba(47,243,224,.16);border:1.5px solid rgba(47,243,224,.85);transition:transform 1.15s cubic-bezier(.65,0,.35,1),opacity .55s,background .6s,border-color .6s;transition-delay:var(--dl,0s)}
.lv .ph.you{background:rgba(139,92,255,.35);border-color:#b9a2ff}.lv .ph.near{background:rgba(47,243,224,.42)}
.lv .big{font:30px KMath,serif;color:#fff}.lv .big span{font:30px KMain,serif}
.lv .cap{font:22px KMain,serif;color:#dfe6ff;white-space:nowrap}.lv .cap i{font-family:KMath,serif;font-style:normal}.lv .cap sub{font:15px KMain,serif;vertical-align:-4px}.lv .cap sup{font:15px KMain,serif;vertical-align:8px}
.lv{transition:transform 1.1s cubic-bezier(.65,0,.35,1)}
.sysd{position:absolute;right:4%;top:50%;width:${W}px;height:${H}px;transform-origin:100% 50%;pointer-events:none}
.sysd .blk{position:absolute;left:20px;right:20px;height:64px;display:flex;align-items:center;gap:16px;padding:0 20px;border-radius:14px;background:rgba(8,10,26,.85);border:1px solid rgba(47,243,224,.35);font:600 21px Inter,sans-serif;color:#e8ecff;opacity:0;transform:translateY(8px);transition:opacity .5s ease,transform .5s ease;transition-delay:var(--dl,0s)}
.sysd .blk b{flex:none;width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(47,243,224,.15);border:1.5px solid rgba(47,243,224,.8);color:#2ff3e0;font:600 17px Inter,sans-serif}
.sysd .blk span{font-weight:400;color:#aab2d8;font-size:18px;margin-left:auto}
.sysd .blk.ok{border-color:rgba(47,243,224,.8);background:rgba(10,40,44,.85)}
.sysd .tag{position:absolute;left:178px;top:84px;display:flex;align-items:center;gap:10px;font:600 18px Inter,sans-serif;color:#e8ecff;background:rgba(8,10,26,.95);padding:4px 12px 4px 6px;border-radius:999px;border:1px solid rgba(47,243,224,.5);opacity:0;transition:opacity .5s;transition-delay:var(--dl,0s)}
.sysd .tag b{width:26px;height:26px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:1.5px solid rgba(47,243,224,.8);color:#2ff3e0;font-size:14px}
.sysd .ar{position:absolute;left:50%;width:2px;margin-left:-1px;background:linear-gradient(#2ff3e0,rgba(47,243,224,.3));opacity:0;transition:opacity .5s;transition-delay:var(--dl,0s)}
.sysd .ar::after{content:"";position:absolute;left:-5px;bottom:-2px;border:6px solid transparent;border-top:8px solid #2ff3e0}
.sysd.on .blk{opacity:1;transform:none}.sysd.on .tag,.sysd.on .ar{opacity:1}
.lv line,.lv path,.lv circle{transition:opacity .6s ease,stroke-dashoffset 1s ease;transition-delay:var(--dl,0s)}`;
  document.head.appendChild(st);

  const slide = [...document.querySelectorAll('.slide')].find(s => s.classList.contains('s-' + slideId)); if (!slide) return;
  const box = document.createElement('div'); box.className = 'lv'; slide.appendChild(box);
  const bg = document.createElement('div'); bg.className = 'bg'; box.appendChild(bg);
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', `0 0 ${W} ${H}`); box.appendChild(svg);
  const S = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); svg.appendChild(e); return e; };
  const D = (cls, html) => { const e = document.createElement('div'); e.className = 'e ' + cls; e.innerHTML = html; box.appendChild(e); return e; };
  const put = (e, x, y, o = 1, s = 1, dl = 0) => { e.style.setProperty('--x', x + 'px'); e.style.setProperty('--y', y + 'px'); e.style.setProperty('--s', s); e.style.setProperty('--dl', dl + 's'); e.style.opacity = o; };
  const sysd = document.createElement('div'); sysd.className = 'sysd'; slide.appendChild(sysd);
  const MS = 0.42, MY0 = 98, MH = H * MS;
  sysd.innerHTML = `<div class="blk" style="top:0;--dl:.55s"><b>1</b>Phones advertise &amp; scan (BLE)</div>
    <div class="ar" style="top:66px;height:26px;--dl:.75s"></div>
    <div class="tag" style="--dl:.2s"><b>2</b>Reconstruct seating → proximity sets</div>
    <div class="ar" style="top:${MY0 + MH + 4}px;height:24px;--dl:.95s"></div>
    <div class="blk" style="top:${MY0 + MH + 32}px;--dl:1.05s"><b>3</b>Photo quiz to your neighbours</div>
    <div class="ar" style="top:${MY0 + MH + 98}px;height:22px;--dl:1.3s"></div>
    <div class="blk ok" style="top:${MY0 + MH + 124}px;--dl:1.4s"><b>4</b>Enough ✓ → verified</div>`;
  let scale = 1, mini = false;
  const fit = () => { const F = window.__frame(); scale = Math.min(F.fw * 0.43 / W, F.fh * 0.8 / H);
    box.style.transform = `translateY(-50%) scale(${scale})` + (mini ? ` translate(${-(W / 2 - W * MS / 2)}px, ${MY0 + MH / 2 - H / 2}px) scale(${MS})` : '');
    sysd.style.transform = `translateY(-50%) scale(${scale})`; }; fit(); addEventListener('resize', () => { fit(); proj = null; });
  // screen point of a 3D position, in box coordinates
  let proj = null;
  const project = () => { const r = box.getBoundingClientRect(); const f = v => { const [sx, sy] = window.__proj(v); return [(sx - r.left) / scale, (sy - r.top) / scale]; };
    proj = { mids: LP.mids.map(f), heads: LP.heads.map(v => f(v.clone().add({ x: 0, y: 0.32, z: 0 }))) }; };

  // ---- elements
  const numA = PAIRS.map(([i, j]) => D('num', minus(R[i][j])));
  const numB = PAIRS.map(([i, j]) => D('num', minus(R[j][i])));
  const diag = Array.from({ length: N }, () => D('num', '·'));
  const bh = N * CH + 14, bx0 = MX - 8, bx1 = MX + N * CW + 8, by = MY - 7;
  const brk = d => S('path', { d, fill: 'none', stroke: '#e8ecff', 'stroke-width': 1.6, 'stroke-dasharray': 400, 'stroke-dashoffset': 400, opacity: 0 });
  const bL = brk(`M${bx0 + 9},${by} H${bx0} V${by + bh} H${bx0 + 9}`), bR = brk(`M${bx1 - 9},${by} H${bx1} V${by + bh} H${bx1 - 9}`);
  const eqR = D('big', 'M<span> =</span>');
  const colL = Array.from({ length: N }, (_, j) => D('lab', `p<sub>${j + 1}</sub>`));
  const capM = D('cap', '<i>M</i><sub><i>ij</i></sub> = signal of <i>p</i><sub><i>j</i></sub> heard by <i>p</i><sub><i>i</i></sub> (dBm)');
  const edges = PAIRS.map(([i, j]) => { const L = dist(Q[i], Q[j]); return EDGE.has(`${i}-${j}`) ? S('line', { x1: Q[i][0], y1: Q[i][1], x2: Q[j][0], y2: Q[j][1], stroke: '#2ff3e0', 'stroke-width': 2, 'stroke-dasharray': L, 'stroke-dashoffset': L, opacity: 0 }) : null; });
  const ghost = T.map(p => S('circle', { cx: p[0], cy: p[1], r: 19, fill: 'none', stroke: 'rgba(200,210,255,.35)', 'stroke-dasharray': '3 4', opacity: 0 }));
  const asks = NEAR.map(j => S('line', { x1: Q[YOU][0], y1: Q[YOU][1], x2: Q[j][0], y2: Q[j][1], stroke: '#b9a2ff', 'stroke-width': 2, 'stroke-dasharray': '5 6', opacity: 0 }));
  const rings = NEAR.map(j => S('circle', { cx: Q[j][0], cy: Q[j][1], r: 29, fill: 'none', stroke: 'rgba(47,243,224,.8)', 'stroke-width': 1.5, opacity: 0 }));
  const ph = Q.map(() => D('ph', ''));
  const rowL = Q.map((_, i) => D('lab', `p<sub>${i + 1}</sub>`));
  const xyL = Q.map((_, i) => D('xy', `(<i>x</i><sub>${i + 1}</sub>, <i>y</i><sub>${i + 1}</sub>)`));
  const capG = D('cap', '(<i>x</i><sub><i>i</i></sub>, <i>y</i><sub><i>i</i></sub>) ∈ [0, 1]<sup>2</sup>');
  const pl = j => `<i>p</i><sub>${j + 1}</sub>`; const capP = D('cap', `proximity set(${pl(YOU)}) = { ${[...NEAR].sort().map(pl).join(', ')} }`);

  const set = (el, o, dl = 0) => { el.style.setProperty('--dl', dl + 's'); el.setAttribute('opacity', o); };
  let cur = 0, tmr = 0, pop = false;
  function apply(step) {
    clearTimeout(tmr);
    const wantMini = step >= 5; if (wantMini !== mini) { mini = wantMini; fit(); sysd.classList.toggle('on', mini); }
    if (step >= 5) { if (cur < 4) { project(); draw(4, false); } return; }
    // step 1 waits for the camera to land in the hall, then reads the 3D positions
    if (step === 1 && cur === 0) { cur = 1; draw(0, false); tmr = setTimeout(() => { project(); draw(1, true); }, 2500); return; }
    if (!proj || step === 1) project();
    if (step === 2 && cur === 1) { pop = true; draw(1, true); cur = 2; tmr = setTimeout(() => { pop = false; draw(2, true); }, 1500); return; }
    pop = false; draw(step, step > cur);
  }
  function draw(step, fwd) {
    cur = step || cur;
    const s1 = step === 1, s2 = step === 2, g = step >= 3, p4 = step === 4;
    bg.style.setProperty('--dl', s2 && fwd ? '0.15s' : '0s'); bg.style.opacity = step >= 2 ? 1 : 0;
    for (let i = 0; i < N; i++) {
      const hd = proj ? proj.heads[i] : Q[i];
      const dimmed = p4 && i !== YOU && !NEAR.includes(i);
      put(ph[i], Q[i][0], Q[i][1], g ? (dimmed ? 0.35 : 1) : 0, 1, g && fwd ? 0.35 : 0);
      ph[i].classList.toggle('you', p4 && i === YOU); ph[i].classList.toggle('near', p4 && NEAR.includes(i));
      // the name tag floats over the real student (1), becomes the matrix row label (2), then a map label (3, 4)
      const [lx, ly] = s2 ? [MX - 34, cell(i, 0)[1]] : g ? [Q[i][0], Q[i][1] + 40] : hd;
      put(rowL[i], lx, ly, step === 0 ? 0 : dimmed ? 0.35 : 1, s2 ? 0.9 : g ? 1.2 : 1.25, fwd ? (s1 ? 0.1 * i : s2 ? 0.05 * i : 0.35) : 0);
      put(colL[i], s2 ? cell(0, i)[0] : hd[0], s2 ? MY - 30 : hd[1], s2 ? 1 : 0, 0.9, s2 && fwd ? 0.05 * i : 0);
      put(diag[i], ...cell(i, i), s2 ? 0.5 : 0, 1, s2 ? 0.9 : 0);
      put(xyL[i], Q[i][0], Q[i][1] - 38, step === 3 ? 1 : 0, 1, step === 3 && fwd ? 1.3 + 0.08 * i : 0);
    }
    PAIRS.forEach(([i, j], k) => {
      const m = proj ? proj.mids[k] : cell(i, j), isE = EDGE.has(`${i}-${j}`), qm = [(Q[i][0] + Q[j][0]) / 2, (Q[i][1] + Q[j][1]) / 2];
            if (step <= 1 || pop) { put(numA[k], m[0], m[1], pop ? 1 : 0, pop ? 0.85 : 0.3, pop ? k * 0.05 : 0); put(numB[k], m[0], m[1], 0, 0.3, 0); }
      else if (s2) { put(numA[k], ...cell(i, j), 1, 1, fwd ? 0.1 + k * 0.035 : 0); put(numB[k], ...cell(j, i), 1, 1, fwd ? 0.2 + k * 0.035 : 0); }
      else { put(numA[k], ...(isE ? qm : cell(i, j)), 0, 0.5, fwd ? 0.04 * (k % 6) : 0); put(numB[k], ...(isE ? qm : cell(j, i)), 0, 0.5, fwd ? 0.04 * (k % 6) : 0); }
      const c = s => `rgb(${Math.round(150 + 50 * s)},${Math.round(160 + 90 * s)},${Math.round(220 + 20 * s)})`;
      numA[k].style.color = s2 ? c(Math.max(0, Math.min(1, (R[i][j] + 62) / 22))) : '#dfe6ff'; numB[k].style.color = s2 ? c(Math.max(0, Math.min(1, (R[j][i] + 62) / 22))) : '#dfe6ff';
      const E = edges[k]; if (E) { set(E, g ? (p4 && !(i === YOU || j === YOU) ? 0.25 : 1) : 0, g && fwd ? 1.0 + k * 0.03 : 0); E.setAttribute('stroke-dashoffset', g ? 0 : E.getAttribute('stroke-dasharray')); }
    });
    [bL, bR].forEach(b => { set(b, s2 ? 1 : 0, s2 && fwd ? 0.6 : 0); b.setAttribute('stroke-dashoffset', s2 ? 0 : 400); });
    put(eqR, 48, MY + N * CH / 2, s2 ? 1 : 0, 1, s2 && fwd ? 0.7 : 0);
    put(capM, W / 2, H - 46, s2 ? 1 : 0, 1, s2 && fwd ? 1.2 : 0);
    ghost.forEach(c => set(c, 0)); put(capG, W / 2, H - 46, step === 3 ? 1 : 0, 1, step === 3 && fwd ? 1.6 : 0);
    asks.forEach((l, k) => set(l, p4 ? 1 : 0, p4 ? 0.3 + k * 0.15 : 0)); rings.forEach((l, k) => set(l, p4 ? 1 : 0, p4 ? 0.3 + k * 0.15 : 0));
    put(capP, W / 2, H - 46, p4 ? 1 : 0, 1, p4 ? 0.5 : 0);
  }
  draw(0, false); cur = 0;
  addEventListener('deckstep', e => { const { id, step } = e.detail; if (id === slideId) apply(step); else if (cur || mini) { clearTimeout(tmr); mini = false; fit(); sysd.classList.remove('on'); cur = 0; pop = false; proj = null; draw(0, false); cur = 0; } });
}
