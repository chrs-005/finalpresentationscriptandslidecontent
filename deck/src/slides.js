import * as THREE from 'three';
import { PORTRAITS } from './portraits.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const at = (a, x, y, z) => a.clone().add(V(x, y, z));

const card = (h, p) => `<div class="card"><h3 data-e>${h}</h3><p data-e>${p}</p></div>`;
const pt = (ok, html) => `<li class="${ok}"><i>${ok === 'y' ? '✓' : ok === 'n' ? '✗' : '→'}</i><span data-e>${html}</span></li>`;
const bar = (label, v, hl) => `<div class="bar${hl ? ' hl' : ''}"><span data-e>${label}</span><div><i style="width:${v}%"></i></div><b data-e>${v}%</b></div>`;

const PV = { 2: { R1: -47, R2: -46, R3: -50 }, 3: { L1: -44, R1: -43, R2: -41, R3: -41 }, 4: { L3: -52, L2: -44, L1: -44, R1: -28, R2: 'YOU', R3: -41 }, 5: { L1: -44, R1: -44, R2: -49, R3: -46 }, 6: { R1: -47, R2: -51, R3: -49 } };
const pgrid = () => { const NB = ['3R2', '4R1', '4R3', '5R2'], cols = ['L3', 'L2', 'L1', 'A', 'R1', 'R2', 'R3']; let h = '';
  for (let r = 2; r <= 6; r++) for (const c of cols) { if (c === 'A') { h += `<div class="pa">${r === 4 ? 'aisle' : ''}</div>`; continue; }
    const v = PV[r][c], id = r + c, nb = NB.includes(id) ? ' nb' : '';
    if (v === undefined) h += `<div class="pc nm">${id}</div>`;
    else if (v === 'YOU') h += `<div class="pc you${nb}">YOU<small>broadcaster</small></div>`;
    else { const k = Math.max(0, Math.min(1, (v + 55) / 27)); h += `<div class="pc${nb}" style="background:rgba(47,243,224,${(0.06 + k * 0.6).toFixed(2)});box-shadow:0 0 ${Math.round(k * 30)}px rgba(47,243,224,${(k * 0.5).toFixed(2)})"><b>${v}</b>${id}</div>`; } }
  return h; };
export const SLIDES = [
  {
    id: 'cover', layout: 'left', time: '0:20', set: 'hall', live: true, fog: 0.018, p: { dim: 0, rings: 0.5, arcs: 1.6 },
    cam: a => ({ pos: V(-6.2, 5.4, 6.8), tgt: V(2.2, 1.2, -3.2), fov: 50 }),
    html: `
      <div class="eyebrow brand-ph" aria-hidden="true">EECE 501 · Final Year Project · Fall 2026</div>
      <h1 class="title" data-e>Privacy-Preserving<br>Presence Verification</h1>
      <p class="subtitle" data-e>Peer-verified attendance with Bluetooth-assisted witness selection</p>
      <div class="meta">
        <div><span data-e>TEAM</span><p><span data-morph="m1">Christophe El Chabab</span><br><span data-morph="m2">Tatiana Nohra</span><br><span data-morph="m3">Joey Saade</span></p></div>
        <div><span data-e>ADVISOR</span><p data-e>Prof. Louay Bazzi</p><span data-e>AUB</span><p data-e>Electrical &amp; Computer Engineering</p></div>
      </div>`,
  },
  {
    id: 'team', layout: 'center', time: '0:30', set: 'hall', fog: 0.03, p: { dim: 1, rings: 0, arcs: 0 },
    cam: a => ({ pos: V(-2.5, 7.5, 9.5), tgt: V(1.0, 0.8, -4.0), fov: 46 }),
    html: `
      <div class="team nofx">${[['m1', 'Christophe El Chabab', 'p1', 1], ['m2', 'Tatiana Nohra', 'p2', 0], ['m3', 'Joey Saade', 'p3', 0]].map(([m, n, ph, dual]) => `
        <div class="member"><div class="portrait" data-portrait="${ph}"><img alt="" src="${PORTRAITS[ph]}"></div>
        <div class="mname" data-morph="${m}">${n}</div>
        <div class="mmaj"><span data-e>Computer Science &amp; Engineering</span><span data-e>(CSE, E4)</span>${dual ? '<span data-e>Mathematics (dual degree)</span>' : '<span aria-hidden="true" style="visibility:hidden">Mathematics (dual degree)</span>'}<em data-e>Concentration</em><span data-e>Artificial Intelligence &amp; Data Science</span></div></div>`).join('')}</div>
      <p class="note adv" data-e>Advised by <b>Prof. Louay Bazzi</b></p>`,
  },
  {
    id: 'rollcall', layout: 'left', time: '0:40', set: 'hall', fog: 0.02, drift: 0.3, p: { focus: 'roll', dim: 0.82, spot: 1, rings: 0, arcs: 0 },
    cam: a => ({ pos: at(a.rollHead, 1.0, 1.1, -3.6), tgt: at(a.rollHead, 1.5, -0.3, 0), fov: 50 }),
    html: `
      <h2 data-e>How do you take attendance in a 200-seat hall?</h2>
      <p class="lead" data-e>Roll call works in school. Not here.</p>
      <div class="stats"><div><b data-e>200</b><span data-e>students</span></div><div><b data-e>× 5 s</b><span data-e>per name</span></div><div><b data-e>≈ 17 min</b><span data-e>of lecture gone</span></div></div>
      <div class="callout"><p data-e>The process needs to be <b>parallelized</b>.</p></div>`,
  },
  {
    id: 'parallel', layout: 'left', time: '0:45', set: 'hall', bloom: 0.42, bloomTh: 0.4, fog: 0.02, drift: 0.4, p: { focus: 'qr', dim: 0.4, qr: 1, rings: 0, arcs: 0 },
    cam: a => ({ pos: V(-4.0, 4.1, 2.4), tgt: V(-2.5, 1.45, -7.0), fov: 51 }),
    html: `
      <h2 data-e>Sign a sheet, tap your AUB ID, or scan a QR code</h2>
      <ul class="pts">${pt('y', '<b>Parallel:</b> the whole class at once')}${pt('n', '<b>Transferable:</b> a friend signs the sheet for you')}${pt('n', '<b>Transferable:</b> you can hand your AUB ID to a friend')}${pt('n', '<b>Transferable:</b> a photo of the QR gets forwarded')}</ul>`,
  },
  {
    id: 'origin', layout: 'left', time: '1:00', set: 'hall', steps: 2, fog: 0.02, drift: 0.25, bloom: 0.25, bloomTh: 0.7, p: { focus: 'form', dim: 0.82, rings: 0, arcs: 0 },
    cam: a => ({ pos: at(a.pair, -1.1, 0.55, -2.6), tgt: at(a.pair, 1.0, 0.05, 0), fov: 40 }),
    html: `
      <h2 data-e>“Are the seats around you occupied?”</h2>
      <p class="lead" data-e>Prof. Bazzi’s EECE 331 attendance form</p>
      <ol class="steps"><li><b>1</b><span data-e>Each student marks the seats <em>around them</em> that are occupied</span></li>
      <li><b>2</b><span data-e>Every seat is checked by <em>several neighbours</em>: redundancy is key</span></li>
      <li><b>3</b><span data-e>The answers combine into a map of filled seats</span></li>
</ol>
      <ul class="pts">${pt('y', '<b>Non-transferable:</b> cheating would need a high degree of collaboration')}</ul>
      <ul class="pts reveal">${pt('n', 'It shows a seat has <b>someone</b> in it, not <b>who</b> that someone is')}</ul>`,
  },
  {
    id: 'biometrics', layout: 'right', time: '0:40', set: 'hall', fog: 0.09, drift: 0.02, bloom: 0.4, bloomTh: 0.45, p: { focus: 'scan', dim: 0.96, rings: 0, arcs: 0 },
    cam: a => ({ pos: a.scanCam, tgt: a.scanTgt, fov: 36 }),
    html: `
      <h2 class="huge" data-e>Biometrics?</h2>
      <p class="lead" data-e>Proves who you are, but at a price.</p>
      <ul class="pts">${pt('y', '<b>Non-transferable:</b> only you have your face')}${pt('n', '<b>Invasive:</b> fingerprints, face recognition, cameras in class')}</ul>`,
  },
  {
    id: 'social', layout: 'left', time: '1:15', set: 'hall', fog: 0.02, drift: 0, bloom: 0.45, bloomTh: 0.4, p: { focus: 'social', fade: 1, dim: 0.97, spot: 0, rings: 0, arcs: 0 },
    cam: a => ({ pos: a.socC.clone().addScaledVector(a.socFwd, 9.5).addScaledVector(a.socRight, -3.4).add(V(0, 0.3, 0)), tgt: a.socC.clone().addScaledVector(a.socRight, -3.4).add(V(0, -0.3, 0)), fov: 46 }),
    html: `
      <h2 data-e>Social identity: classmates recognize classmates</h2>
      <p class="lead" data-e>The protocol must be:</p>
      <ul class="pts">${pt('y', '<b>Parallel:</b> the whole class at once')}${pt('y', '<b>Non-transferable:</b> proves the person, not a phone or login')}${pt('y', '<b>Non-invasive:</b> no biometrics')}${pt('y', '<b>Non-disruptive:</b> no standing, speaking or gestures')}${pt('y', '<b>Any seating:</b> no seat map')}</ul>`,
  },
  {
    id: 'variations', layout: 'wide', time: '1:15', set: 'graph', fog: 0.025, p: { blank: true },
    cam: a => ({ pos: V(0.6, 3.2, 20), tgt: V(0.6, -4.6, 0), fov: 42 }),
    html: `
      <h2 data-e>Each idea we tried broke a rule</h2>
      <table class="vt"><tr><th data-e>Idea</th><th data-e>Parallel</th><th data-e>Non-transferable</th><th data-e>Non-invasive</th><th data-e>Non-disruptive</th><th data-e>Any seating</th><th data-e>Why it fails</th></tr>
      ${[['Raise a hand, a partner reads your number', 'yyyny', 'Interrupts the lecture'],
         ['Live gestures or visual codes', 'ynyny', 'Disruptive, and a code can be relayed to a friend'],
         ['Name who sits near you', 'yyyyn', 'In a big class you don’t know your neighbours’ names'],
         ['Mutual check: A confirms B, B confirms A', 'ynyyy', 'Two friends cover for each other']]
        .map(([t, r, w]) => `<tr><td data-e>${t}</td>${[...r].map(c => c === 'y' ? '<td class="y">✓</td>' : '<td class="n">✗</td>').join('')}<td class="why" data-e>${w}</td></tr>`).join('')}
      <tr class="hl"><td data-e>Photo quiz + Bluetooth (ours)</td><td class="y">✓</td><td class="y">✓</td><td class="y">✓</td><td class="y">✓</td><td class="y">✓</td><td class="why" data-e>Classmates vouch for you; Bluetooth picks who gets asked</td></tr></table>`,
  },
  {
    id: 'quiz', layout: 'left', time: '1:15', set: 'hall', fog: 0.14, drift: 0.01, bloom: 0.3, bloomTh: 0.55, p: { focus: 'quiz', dim: 0.92, rings: 0, arcs: 0 },
    cam: a => ({ pos: a.quizCam, tgt: a.quizTgt, fov: 40 }),
    html: `
      <h2 data-e>Our solution: a photo quiz</h2>
      <ol class="steps"><li><b>1</b><span data-e>During class, each student gets a short quiz on their phone</span></li>
      <li><b>2</b><span data-e>It shows a few classmates’ <em>profile pictures</em></span></li>
      <li><b>3</b><span data-e>They tap the ones they <em>can see</em> in the room</span></li>
      <li><b>4</b><span data-e>You are <em>verified</em> when enough classmates confirm you</span></li></ol>
      <p class="note" data-e>Verify others, not yourself: a friend can carry your phone, but can’t make others see your face.</p>`,
  },
  {
    id: 'far', layout: 'left', time: '0:40', set: 'hall', bloom: 0.35, bloomTh: 0.5, fog: 0.012, drift: 0.04, p: { focus: 'far', dim: 0.55, spot: 1, rings: 0, arcs: 0 },
    cam: a => ({ pos: a.povCam, tgt: a.povTgt, fov: 52 }),
    html: `
      <h2 data-e>But what if they sit far away?</h2>
      <p class="lead" data-e>You can’t verify someone you can’t see.</p>
      <ul class="pts">${pt('n', 'The quiz may ask about someone <b>across the hall</b>')}${pt('n', 'Your answer is then a <b>guess</b>, not evidence')}</ul>`,
  },
  {
    id: 'near', layout: 'left', time: '0:50', set: 'hall', bloom: 0.32, bloomTh: 0.6, fog: 0.02, drift: 0.3, p: { focus: 'near', dim: 0.85, spot: 1, rings: 0, arcs: 0 },
    cam: a => ({ pos: at(a.near, 2.0, 6.8, 7.2), tgt: at(a.near, -2.2, 0.0, -0.6), fov: 46 }),
    html: `
      <div class="fix"><span data-e>The fix</span><i>→</i><b data-e>Bluetooth</b></div>
      <h2 class="sub" data-e>Reconstruct who sits next to you, then only ask them.</h2>
      <p class="note" data-e>Phones hear nearby phones. Bluetooth only picks <b>who gets asked</b>: it can’t prove presence, and a missing signal can’t prove absence.</p>`,
  },
  {
    id: 'pilot', layout: 'left', time: '1:15', set: 'hall', fog: 0.02, drift: 0.05, bloom: 0.2, bloomTh: 0.7, p: { focus: 'none', dim: 0.97, spot: 0, rings: 0, arcs: 0 },
    cam: a => ({ pos: at(a.pilotYou, -3.5, 8.8, 1.0), tgt: at(a.pilotYou, -3.5, 0, -0.35), fov: 46 }),
    html: `
      <h2 data-e>But one signal is a bad ruler</h2>
      <p class="lead" data-e>Pilot: one phone broadcasts from 4R2, a laptop listens at 19 seats.</p>
      <p class="note" data-e>Brighter = stronger · dashed = the 4 real neighbours</p>
      <ul class="pts">${pt('y', 'The side neighbour was by far the loudest: <b>−28 dBm</b>')}${pt('n', 'The seat directly behind ranked <b>15th of 19</b>')}${pt('n', 'Seats across the aisle sounded as close as seats 1 m away')}</ul>
      <div class="callout"><p data-e>One link can’t tell you who is close. <b>All links together might.</b></p></div>
      <div class="pgrid"><div class="pfront">FRONT</div>${pgrid()}</div>`,
  },
  {
    id: 'matrix', layout: 'left', time: '1:00', set: 'hall', fog: 0.02, drift: 0, steps: 4, bloom: 0.35, bloomTh: 0.6, p: { focus: 'links', dim: 0.82, spot: 0.8, rings: 0, arcs: 0 },
    cam: a => ({ pos: at(a.lk, -0.4, 4.4, -5.6), tgt: at(a.lk, 1.5, 0.4, 0.6), fov: 42 }),
    html: `
      <h2 data-e>So what’s the fix? Use every link.</h2>
      <ol class="steps"><li><b>1</b><span data-e><em>Everyone transmits and listens</em> at the same time</span></li>
      <li><b>2</b><span data-e>→ a full <em>matrix of RSSI readings</em>: who hears whom, and how loud</span></li>
      <li><b>3</b><span data-e><em>Reconstruct the class layout</em> from it, accurately enough</span></li>
      <li><b>4</b><span data-e>→ <em>proximity sets</em>: ask the right classmates about you</span></li></ol>
      `,
  },
  {
    id: 'classtest', layout: 'left', time: '1:00', set: 'hall', fog: 0.015, drift: 0.2, p: { dim: 0.15, rings: 0, arcs: 0 },
    cam: a => ({ pos: V(5.5, 8.5, 9.5), tgt: V(-2.5, 0.2, -3.5), fov: 46 }),
    html: `
      <h2 data-e>We tested it in a real class</h2>
      <ul class="pts">${pt('a', 'ALH lecture hall, Prof. Bazzi’s class')}${pt('a', 'Phones advertise their seat code (<code>ATT_B3</code>)')}${pt('a', 'Each phone records everyone it hears for 10 s')}${pt('a', 'True seats used <b>only to grade</b>, never as input')}</ul>
      <div class="stats"><div><b data-e>35</b><span data-e>phones that listened</span></div><div><b data-e>1,165</b><span data-e>directed readings</span></div><div><b data-e>0</b><span data-e>anchors or room layout</span></div></div>`,
  },
  {
    id: 'offsets', layout: 'right', time: '1:15', set: 'cube', fog: 0.03, p: { mode: 'pulse' },
    cam: a => ({ pos: V(1.2, 2.3, 7.4), tgt: V(2.3, 1.3, 0), fov: 40 }),
    html: `
      <h2 data-e>Same distance, different phone, different signal</h2>
      <div class="stats"><div><b data-e>±5 dB</b><span data-e>how much phones differ in average loudness (not noise over time)</span></div><div><b data-e>≈ 2×</b><span data-e>distance error from a 5 dB offset alone</span></div><div><b data-e>59%</b><span data-e>of all variation comes from the phones themselves</span></div></div>
      <ul class="pts">${pt('n', 'A loud phone looks <b>close to everyone</b>; a deaf one looks far from everyone')}${pt('a', 'Each phone has a fixed <b>transmit</b> and <b>receive offset</b>, so the model must include them')}</ul>`,
  },
  {
    id: 'model', layout: 'left', time: '1:30', set: 'cube', fog: 0.03,
    cam: a => ({ pos: V(-3.9, 2.5, 6.4), tgt: V(-1.7, 1.25, 0), fov: 42 }),
    html: `
      <h2 data-e>So the model includes the offsets</h2>
      <div class="eq">M<sub>ij</sub> = A − 10n·log<sub>10</sub>‖x<sub>i</sub> − x<sub>j</sub>‖ + t<sub>j</sub> + r<sub>i</sub> + ε<sub>ij</sub></div>
      <div class="legend"><span data-e><b>M<sub>ij</sub></b> signal phone i hears from phone j</span><span data-e><b>x<sub>i</sub></b> unknown position of phone i</span><span data-e><b>t<sub>j</sub></b> how loud phone j transmits</span><span data-e><b>r<sub>i</sub></b> how well phone i listens</span><span data-e><b>ε<sub>ij</sub></b> noise: bodies, posture, reflections</span></div>
      <p class="note" data-e>Goal: find every x<sub>i</sub> in a unit square, relative positions only.</p>`,
  },
  {
    id: 'algorithms', layout: 'left', time: '1:00', set: 'skyline', fog: 0.02, bloom: 0.4, bloomTh: 0.45, p: { focus: 'win' },
    cam: a => ({ pos: at(a.winTop, -6.8, 0.8, 10.5), tgt: at(a.winTop, -4.9, -1.6, 0), fov: 44 }),
    html: `
      <h2 data-e>Best of each family, on the same data</h2>
      <div class="rank">${[['MLE', 'MLE + offsets', 93], ['Stress &amp; graph', 'Weighted MDS', 88], ['Convex SDP', 'SDP + offsets', 87], ['Metric embedding', 'Min-distortion SDP', 86], ['Baseline', 'Loudest signal', 81], ['Spectral', 'Diffusion map', 64]]
        .map(([f, n, v], i) => `<div class="${i ? '' : 'w'}"><span data-e>${f}</span><em data-e>${n}</em><b data-e>${v}%</b></div>`).join('')}</div>`,
  },
  {
    id: 'results', layout: 'left', time: '1:45', set: 'skyline', fog: 0.02, bloom: 0.45, bloomTh: 0.4, p: { focus: 'win' },
    cam: a => ({ pos: at(a.winTop, -4.6, 0.2, 7.0), tgt: at(a.winTop, -3.3, -1.2, 0), fov: 42 }),
    html: `
      <div class="big" data-e>93%</div>
      <div class="tag" data-e>Witness quality</div>
      <h2 class="sub" data-e>of the 5 classmates we ask about you are among your nearest</h2>
      <div class="rule"><b data-e>A pick counts</b><span data-e>if it sits at most <em>1 m farther from you</em> than your 5th-closest classmate (≈ two seats)</span></div>
      <p class="note" data-e>Strict, no tolerance: your 5 nearest found in our top 7: MLE <b>76%</b> vs 65% and 62%.</p>`,
  },
  {
    id: 'literature', layout: 'wide', time: '1:15', set: 'tiles', fog: 0.03,
    cam: a => ({ pos: V(0.0, 5.6, 7.6), tgt: V(0.0, 0.0, -0.6), fov: 42 }),
    html: `
      <h2 data-e>What exists, and what we add</h2>
      <table class="lit"><tr><th data-e>Work</th><th data-e>Verifies the person</th><th data-e>Non-disruptive</th><th data-e>Anchor-free phone map</th><th data-e>Per-phone offsets</th></tr>
      <tr><td data-e>Device location proofs: APPLAUS, LINK, ProLoc</td><td class="n">✗</td><td class="y">✓</td><td class="n">✗</td><td class="n">✗</td></tr>
      <tr><td data-e>In-person meetups: Encointer, pseudonym parties</td><td class="y">✓</td><td class="n">✗</td><td class="n">✗</td><td class="n">✗</td></tr>
      <tr><td data-e>Social authentication: trustees recognize you (Schechter)</td><td class="y">✓</td><td class="n">✗</td><td class="n">✗</td><td class="n">✗</td></tr>
      <tr><td data-e>Phone network localization: Virtual Compass, Clark et al. 2020</td><td class="n">✗</td><td class="y">✓</td><td class="y">✓</td><td class="n">✗</td></tr>
      <tr class="hl"><td data-e>This project</td><td class="y">✓</td><td class="y">✓</td><td class="y">✓</td><td class="y">✓</td></tr></table>`,
  },
  {
    id: 'next', layout: 'left', time: '1:30', set: 'cube', fog: 0.03, p: {},
    cam: a => ({ pos: V(2.6, 3.2, 6.8), tgt: V(0.4, 1.2, 0), fov: 42 }),
    html: `
      <h2 data-e>The data, not the algorithm</h2>
      <ul class="pts">${pt('n', 'Simulation at our noise level: no algorithm does much better. We are near the ceiling.')}${pt('a', '<b>Offsets don’t change over time</b>: longer recordings average the noise away')}${pt('a', '<b>30 s calibration</b> per phone removes the offsets directly')}${pt('a', 'Same data has <b>massive redundancy</b>: 1,165 readings for ~160 unknowns')}</ul>`,
  },
  {
    id: 'quizdesign', layout: 'left', time: '1:15', set: 'graph', fog: 0.025,
    cam: a => ({ pos: V(1.2, 1.6, 12.8), tgt: V(0.2, 0.4, 0), fov: 40 }),
    html: `
      <h2 data-e>Making the quiz hard to cheat</h2>
      <div class="cards one">${card('Decoys, announced', 'Some photos are of students known to be absent. Everyone knows decoys exist, so saying “yes” to everyone gets you caught.')}${card('Clique detection', 'Learn who always sits together and vouches for each other, and ask independent classmates instead of friends.')}${card('Adaptive questions', 'Each round targets the students we are least sure about, and picks reviewers with a different view (Bayesian allocation).')}</div>
      <p class="note" data-e><b>Status:</b> brainstormed this semester. Algorithm design and testing come next semester.</p>`,
  },
  {
    id: 'spring', layout: 'wide', time: '1:00', set: 'timeline', fog: 0.035,
    cam: a => ({ pos: V(0, 4.2, 8.6), tgt: V(0, -1.4, -1.2), fov: 44 }),
    html: `
      <h2 data-e>From reconstruction to attendance</h2>
      <div class="gantt gbig">${[['Second class test: longer recordings + calibration', 0, 28], ['Build the app: Bluetooth + photo quiz', 12, 40], ['Recognition &amp; collusion trials', 45, 30], ['Adaptive Bayesian questions', 55, 35], ['Final report', 82, 18]].map(([t, l, w]) => `<div class="g-row"><span data-e>${t}</span><div class="g-track"><i style="left:${l}%;width:${w}%"></i></div></div>`).join('')}
      <div class="g-row g-axis"><span></span><div class="g-track">${['Feb', 'Mar', 'Apr', 'May'].map(m => `<em data-e>${m}</em>`).join('')}</div></div></div>`,
  },
  {
    id: 'conclusion', layout: 'left', time: '0:45', set: 'hall', fog: 0.016, drift: 1.2, p: { dim: 0, rings: 0.5, arcs: 1.6 },
    cam: a => ({ pos: V(-3.5, 9.5, 12.5), tgt: V(-5.6, 1.0, -2.5), fov: 48 }),
    html: `
      <h1 class="title" data-e>Attendance you can’t hand to a friend</h1>
      <ul class="pts">${pt('y', 'Non-transferable and non-invasive: classmates, not cameras')}${pt('y', 'Phones alone pick good witnesses <b>93%</b> of the time')}${pt('a', 'Next: more data, then the full attendance system')}</ul>
      <p class="subtitle" data-e>Thank you. Questions?</p>`,
  },
];
