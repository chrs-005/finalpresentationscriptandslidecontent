import { MSFEA } from './logo.js';
import * as THREE from 'three';
import { PORTRAITS } from './portraits.js';
import { RSSI_CHART, PROJ_CHART } from './chartimg.js';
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
    else if (v === 'YOU') h += `<div class="pc you${nb}">Broadcaster</div>`;
    else { const k = Math.max(0, Math.min(1, (v + 55) / 27)); h += `<div class="pc${nb}" style="background:rgba(47,243,224,${(0.06 + k * 0.6).toFixed(2)});box-shadow:0 0 ${Math.round(k * 30)}px rgba(47,243,224,${(k * 0.5).toFixed(2)})"><b>${v}</b>${id}</div>`; } }
  return h; };
export const SLIDES = [
  {
    id: 'cover', by: 'Christophe', layout: 'left', time: '0:20', set: 'hall', live: true, fog: 0.018, p: { dim: 0, rings: 0.5, arcs: 1.6 },
    cam: a => ({ pos: V(-6.2, 5.4, 6.8), tgt: V(2.2, 1.2, -3.2), fov: 50 }),
    html: `
      <img class="msfea" data-e src="${MSFEA}" alt="American University of Beirut, Maroun Semaan Faculty of Engineering and Architecture">
      <h1 class="title" data-e>Privacy-Preserving<br>Presence Verification</h1>
      <p class="subtitle" data-e>Peer-verified attendance with Bluetooth-assisted witness selection</p>
      <div class="meta">
        <div><span data-e>TEAM</span><p><span data-morph="m1">Christophe El Chabab</span><br><span data-morph="m2">Tatiana Nohra</span><br><span data-morph="m3">Joey Saade</span></p></div>
        <div><span data-e>ADVISOR</span><p data-e>Prof. Louay Bazzi</p><span data-e>DEPARTMENT</span><p data-e>Electrical &amp; Computer Engineering</p></div>
      </div>
      <div class="eyebrow brand-ph" aria-hidden="true">EECE 501 · Final Year Project · Fall 2026</div>`,
  },
  {
    id: 'team', by: 'Christophe', layout: 'center', time: '0:30', set: 'hall', fog: 0.03, p: { dim: 1, rings: 0, arcs: 0 },
    cam: a => ({ pos: V(-2.5, 7.5, 9.5), tgt: V(1.0, 0.8, -4.0), fov: 46 }),
    html: `
      <div class="team nofx">${[['m1', 'Christophe El Chabab', 'p1', 1], ['m2', 'Tatiana Nohra', 'p2', 0], ['m3', 'Joey Saade', 'p3', 0]].map(([m, n, ph, dual]) => `
        <div class="member"><div class="portrait" data-portrait="${ph}"><img alt="" src="${PORTRAITS[ph]}"></div>
        <div class="mname" data-morph="${m}">${n}</div>
        <div class="mmaj"><span data-e>Computer Science &amp; Engineering</span><span data-e>(CSE, E4)</span>${dual ? '<span data-e>Mathematics (dual degree)</span>' : '<span aria-hidden="true" style="visibility:hidden">Mathematics (dual degree)</span>'}<em data-e>Concentration</em><span data-e>Artificial Intelligence &amp; Data Science</span></div></div>`).join('')}</div>
      <p class="note adv" data-e>Advised by <b>Prof. Louay Bazzi</b></p>`,
  },
  {
    id: 'outline', by: 'Christophe', layout: 'wide', time: '0:20', set: 'hall', fog: 0.03, p: { dim: 1, rings: 0, arcs: 0 },
    cam: a => ({ pos: V(-2.5, 7.5, 9.5), tgt: V(1.0, 0.8, -4.0), fov: 46 }),
    html: `
      <h2 data-e>Outline</h2>
      <ol class="outl"><li><b>1</b><span data-e>Motivation &amp; needs</span></li><li><b>2</b><span data-e>Specifications</span></li><li><b>3</b><span data-e>Design alternatives</span></li><li><b>4</b><span data-e>Proposed methodology</span></li><li><b>5</b><span data-e>Constraints</span></li><li><b>6</b><span data-e>Implementation &amp; testing</span></li><li><b>7</b><span data-e>Literature &amp; our position</span></li><li><b>8</b><span data-e>Next steps &amp; schedule</span></li></ol>`,
  },
  {
    id: 'rollcall', sec: '01 · Motivation & needs', by: 'Tatiana', layout: 'left', time: '0:40', set: 'hall', fog: 0.02, drift: 0.3, p: { focus: 'roll', dim: 0.82, spot: 1, rings: 0, arcs: 0 },
    cam: a => ({ pos: at(a.rollHead, 1.0, 1.1, -3.6), tgt: at(a.rollHead, 1.5, -0.3, 0), fov: 50 }),
    html: `
      <h2 data-e>How do you take attendance in a 100-seat hall?</h2>
      <p class="lead" data-e>Roll call works in school. Not here.</p>
      <div class="stats"><div><b data-e>100</b><span data-e>students</span></div><div><b data-e>× 5 s</b><span data-e>per name</span></div><div><b data-e>≈ 8 min</b><span data-e>of lecture gone</span></div></div>
      <div class="callout"><p data-e>The process needs to be <b>parallelized</b>.</p></div>`,
  },
  {
    id: 'parallel', sec: '01 · Motivation & needs', by: 'Joey', layout: 'left', time: '0:45', set: 'hall', bloom: 0.42, bloomTh: 0.4, fog: 0.02, drift: 0.12, p: { focus: 'qr', dim: 0.4, qr: 1, rings: 0, arcs: 0 },
    cam: a => ({ pos: V(-5.1, 4.3, 3.2), tgt: V(-3.9, 1.45, -7.0), fov: 51 }),
    html: `
      <h2 data-e>Sign a sheet, tap your AUB ID, or scan a QR code</h2>
      <ul class="pts">${pt('y', '<b>Parallel:</b> the whole class at once')}${pt('n', '<b>Transferable:</b> a friend signs the sheet for you')}${pt('n', '<b>Transferable:</b> you can hand your AUB ID to a friend')}${pt('n', '<b>Transferable:</b> a photo of the QR gets forwarded')}</ul>`,
  },
  {
    id: 'origin', sec: '01 · Motivation & needs', by: 'Christophe', layout: 'left', time: '1:00', set: 'hall', steps: 2, fog: 0.02, drift: 0.25, bloom: 0.25, bloomTh: 0.7, p: { focus: 'form', dim: 0.82, rings: 0, arcs: 0 },
    cam: a => ({ pos: at(a.pair, -1.1, 0.55, -2.6), tgt: at(a.pair, 1.0, 0.05, 0), fov: 40 }),
    html: `
      <h2 data-e>“Are the seats around you occupied?”</h2>
      <p class="lead" data-e>Prof. Bazzi’s EECE 331 form</p>
      <ol class="steps"><li><b>1</b><span data-e>Mark the occupied seats <em>around you</em></span></li>
      <li><b>2</b><span data-e>Each seat is checked by <em>several neighbours</em></span></li>
      <li><b>3</b><span data-e><em>Redundancy:</em> answers combine into a seat map</span></li>
</ol>
      <ul class="pts">${pt('y', '<b>Non-transferable:</b> cheating needs collusion')}</ul>
      <ul class="pts reveal">${pt('n', 'Proves <b>presence</b>, not <b>identity</b>')}</ul>`,
  },
  {
    id: 'biometrics', sec: '01 · Motivation & needs', by: 'Tatiana', layout: 'right', time: '0:40', set: 'hall', fog: 0.09, drift: 0.02, bloom: 0.4, bloomTh: 0.45, p: { focus: 'scan', dim: 0.96, rings: 0, arcs: 0 },
    cam: a => ({ pos: a.scanCam, tgt: a.scanTgt, fov: 36 }),
    html: `
      <h2 class="huge" data-e>Biometrics?</h2>
      <p class="lead" data-e>Proves who you are, but at a price.</p>
      <ul class="pts">${pt('y', '<b>Non-transferable:</b> only you have your face')}${pt('n', '<b>Invasive:</b> fingerprints, face recognition, cameras in class')}</ul>`,
  },
  {
    id: 'social', sec: '02 · Specifications', by: 'Joey', layout: 'left', time: '1:15', set: 'hall', fog: 0.02, drift: 0, bloom: 0.3, bloomTh: 0.5, p: { focus: 'social', fade: 0.6, dim: 0.85, spot: 0, rings: 0, arcs: 0 },
    cam: a => ({ pos: a.socCen.clone().add(V(1.5, 4.9, -7.4)), tgt: a.socCen.clone().add(V(3.1, -0.35, 0)), fov: 46 }),
    html: `
      <h2 data-e>Social identity: classmates recognize classmates</h2>
      <p class="lead" data-e>Specifications: the protocol must be</p>
      <ul class="pts">${pt('y', '<b>Parallel:</b> whole class at once, results <b>≤ 60 s</b>')}${pt('y', '<b>Non-transferable:</b> a phone or login alone never counts')}${pt('y', '<b>Non-invasive:</b> no biometrics, temporary IDs only')}${pt('y', '<b>Non-disruptive:</b> no standing, speaking or gestures')}${pt('y', '<b>Any seating:</b> no seat map or room layout')}</ul>
      <div class="targets"><div><b data-e>≥ 95%</b><em data-e>of present students verified</em></div><div><b data-e>≤ 1%</b><em data-e>of absent students verified</em></div></div>`,
  },
  {
    id: 'variations', sec: '03 · Design alternatives', by: 'Christophe', layout: 'wide', time: '1:15', set: 'graph', fog: 0.025, p: { blank: true },
    cam: a => ({ pos: V(0.6, 3.2, 20), tgt: V(0.6, -4.6, 0), fov: 42 }),
    html: `
      <h2 data-e>Each idea we tried broke a requirement</h2>
      <table class="vt"><tr><th data-e>Idea</th><th data-e>Parallel</th><th data-e>Non-transferable</th><th data-e>Non-invasive</th><th data-e>Non-disruptive</th><th data-e>Any seating</th><th data-e>Why it fails</th></tr>
      ${[['Computer vision with classroom cameras', 'yynyy', 'Face recognition on camera feeds is invasive'],
         ['Solve a puzzle with your neighbours', 'ynyny', 'Pieces can be texted to a friend; it distracts from class'],
         ['Live gestures or visual codes', 'ynyny', 'Disruptive, and a code can be relayed to a friend'],
         ['Name who sits near you', 'yyyyn', 'In a big class you don’t know your neighbours’ names'],
         ['Pairs confirm each other', 'ynyyy', 'Two friends cover for each other']]
        .map(([t, r, w]) => `<tr><td data-e>${t}</td>${[...r].map(c => c === 'y' ? '<td class="y">✓</td>' : '<td class="n">✗</td>').join('')}<td class="why" data-e>${w}</td></tr>`).join('')}
      <tr class="hl"><td data-e>Our solution</td><td class="y">✓</td><td class="y">✓</td><td class="y">✓</td><td class="y">✓</td><td class="y">✓</td><td class="why"></td></tr></table>`,
  },
  {
    id: 'quiz', sec: '04 · Proposed methodology', by: 'Tatiana', layout: 'left', time: '1:15', set: 'hall', fog: 0.14, drift: 0.01, bloom: 0.3, bloomTh: 0.55, p: { focus: 'quiz', dim: 0.92, rings: 0, arcs: 0 },
    cam: a => ({ pos: a.quizCam, tgt: a.quizTgt, fov: 40 }),
    html: `
      <h2 data-e>Our solution: a photo quiz</h2>
      <ol class="steps"><li><b>1</b><span data-e>During class, each student gets a short quiz on their phone</span></li>
      <li><b>2</b><span data-e>It shows a few classmates’ <em>profile pictures</em></span></li>
      <li><b>3</b><span data-e>They tap the ones they <em>can see</em> in the room</span></li>
      <li><b>4</b><span data-e>You are <em>verified</em> when enough classmates confirm you</span></li></ol>
`,
  },
  {
    id: 'far', sec: '04 · Proposed methodology', by: 'Joey', layout: 'left', time: '0:40', set: 'hall', bloom: 0.35, bloomTh: 0.5, fog: 0.012, drift: 0.04, p: { focus: 'far', dim: 0.55, spot: 1, rings: 0, arcs: 0 },
    cam: a => ({ pos: a.povCam, tgt: a.povTgt, fov: 52 }),
    html: `
      <h2 data-e>But what if they sit far away?</h2>
      <p class="lead" data-e>You can’t verify someone you can’t see.</p>
      <ul class="pts">${pt('n', 'The quiz may ask about someone <b>across the hall</b>')}${pt('n', 'Your answer is then a <b>guess</b>, not evidence')}</ul>`,
  },
  {
    id: 'near', sec: '04 · Proposed methodology', by: 'Joey', layout: 'left', time: '0:50', set: 'hall', bloom: 0.32, bloomTh: 0.6, fog: 0.02, drift: 0.3, p: { focus: 'near', dim: 0.85, spot: 1, rings: 0, arcs: 0 },
    cam: a => ({ pos: at(a.near, 0.0, 4.8, 6.8), tgt: at(a.near, 0.0, 3.3, 0.0), fov: 46 }),
    html: `
      <div class="fix"><span data-e>The fix</span><i>→</i><b data-e>Bluetooth</b></div>
      <h2 class="sub" data-e>Reconstruct who sits next to you, then only ask them.</h2>
`,
  },
  {
    id: 'flow', sec: '04 · Proposed methodology', by: 'Tatiana', layout: 'wide', time: '1:00', steps: 10, set: 'hall', fog: 0.004, drift: 0, bloom: 0.12, bloomTh: 0.85, p: { focus: 'flow', dim: 0.4, spot: 0, rings: 0, arcs: 0 },
    cam: a => ({ pos: V(0, 4.2, -3.5), tgt: V(0, 4.2, -11.1), fov: 40 }),
    html: ``,
  },
  {
    id: 'pilot', sec: '04 · Proposed methodology', by: 'Christophe', layout: 'left', time: '1:15', set: 'hall', fog: 0.02, drift: 0.05, bloom: 0.2, bloomTh: 0.7, p: { focus: 'none', dim: 0.97, spot: 0, rings: 0, arcs: 0 },
    cam: a => ({ pos: at(a.pilotYou, -3.5, 8.8, 1.0), tgt: at(a.pilotYou, -3.5, 0, -0.35), fov: 46 }),
    html: `
      <p class="lead" data-e>Pilot in a Bechtel classroom: one phone broadcasts, a laptop listens at 19 seats.</p>
      <ul class="pts">${pt('y', 'The side neighbour was by far the loudest: <b style="white-space:nowrap">−28 dBm</b>')}${pt('n', 'The seat directly behind ranked <b>15th of 19</b>')}${pt('n', 'Seats across the aisle sounded as close as seats 1 m away')}</ul>
      <p class="concl" data-e>→ One signal is a bad ruler</p>
      <div class="pgrid"><div class="pfront">FRONT</div>${pgrid()}</div>`,
  },
  {
    id: 'matrix', sec: '04 · Proposed methodology', by: 'Tatiana', layout: 'left', time: '1:00', set: 'hall', fog: 0.02, drift: 0, steps: 4, bloom: 0.35, bloomTh: 0.6, p: { focus: 'links', dim: 0.82, spot: 0.8, rings: 0, arcs: 0 },
    cam: a => ({ pos: at(a.lk, -0.4, 4.4, -5.6), tgt: at(a.lk, 1.5, 0.4, 0.6), fov: 42 }),
    html: `
      <h2 data-e>So what’s the fix? Use every connection.</h2>
      <ol class="steps"><li><b>1</b><span data-e><em>Everyone transmits and listens</em> at the same time</span></li>
      <li><b>2</b><span data-e>→ a full <em>matrix of RSSI readings</em>: who hears whom, and how loud</span></li>
      <li><b>3</b><span data-e><em>Reconstruct the class layout</em> from it, accurately enough</span></li>
      <li><b>4</b><span data-e>→ <em>proximity sets</em>: ask the right classmates about you</span></li></ol>
      `,
  },
  {
    id: 'constraints', sec: '05 · Constraints', by: 'Joey', layout: 'wide', time: '1:00', set: 'graph', fog: 0.025, p: { blank: true },
    cam: a => ({ pos: V(0.6, 3.2, 20), tgt: V(0.6, -4.6, 0), fov: 42 }),
    html: `
      <h2 data-e>What limits the design</h2>
      <div class="cons"><div><h3 data-e>Technical</h3><ul>
        <li data-e><b>Ordinary phones only:</b> no beacons, cameras or extra hardware</li>
        <li data-e><b>BLE is noisy:</b> phones differ more than distances do</li>
        <li data-e><b>The OS limits us:</b> a locked iPhone stops advertising, so the app stays open</li>
        <li data-e><b>Phones can lie:</b> signal strengths can be faked, so Bluetooth only picks who gets asked, never proof</li></ul></div>
      <div><h3 data-e>Non-technical</h3><ul>
        <li data-e><b>Honest majority:</b> most classmates must answer truthfully</li>
        <li data-e><b>No phone, no penalty:</b> a student without a working phone can’t be marked absent</li>
        <li data-e><b>Data protection law:</b> students’ photos and readings fall under Lebanese Law No. 81/2018 [12]: purpose, retention and access must be defined</li></ul></div></div>`,
  },
  {
    id: 'classtest', sec: '06 · Implementation & testing', by: 'Joey', layout: 'left', time: '1:00', set: 'hall', fog: 0.015, drift: 0, p: { dim: 0.15, rings: 0, arcs: 0 },
    cam: a => ({ pos: at(a.lk, -2.5, 5.8, -11.5), tgt: at(a.lk, 3.6, 0.6, 3.0), fov: 50 }),
    html: `
      <h2 data-e>We tested it in a real class</h2>
      <ul class="pts">${pt('a', 'ALH lecture hall, Prof. Bazzi’s class')}${pt('a', 'Phones advertise their seat code (<code>ATT_B3</code>)')}${pt('a', 'Each phone records everyone it hears for 10 s')}</ul>
      <div class="stats"><div><b data-e>35</b><span data-e>phones that listened</span></div><div><b data-e>1,165</b><span data-e>directed readings</span></div></div>`,
  },
  {
    id: 'offsets', sec: '06 · Implementation & testing', by: 'Christophe', layout: 'wide', time: '1:15', set: 'graph', fog: 0.025, p: { blank: true },
    cam: a => ({ pos: V(0.6, 3.2, 20), tgt: V(0.6, -4.6, 0), fov: 42 }),
    html: `
      <h2 data-e>Same distance, different phone, different signal</h2>
      <div class="offgrid"><figure><img src="${RSSI_CHART}" alt="Mean RSSI against true distance for all 1,165 readings, with the log-distance fit"></figure>
      <div><div class="stats"><div><b data-e>59%</b><span data-e>of the spread comes from the phones</span></div><div><b data-e>±5 dB</b><span data-e>phone-to-phone loudness</span></div><div><b data-e>≈ 2×</b><span data-e>distance error from 5 dB</span></div></div>
      <ul class="pts">${pt('n', 'A loud phone looks <b>close to everyone</b>')}${pt('a', 'Each phone has a fixed <b>transmit</b> and <b>receive offset</b>')}</ul></div></div>`,
  },
  {
    id: 'model', sec: '06 · Implementation & testing', by: 'Tatiana', layout: 'wide', time: '1:30', set: 'graph', fog: 0.025, p: { blank: true },
    cam: a => ({ pos: V(0.6, 3.2, 20), tgt: V(0.6, -4.6, 0), fov: 42 }),
    html: `
      <div class="tex"><i>M</i><sub><i>ij</i></sub><span class="op">=</span><i>A</i><span class="op">−</span>10<i>n</i>&#8239;log<sub>10</sub>&#8201;∥<i>x</i><sub><i>i</i></sub><span class="op">−</span><i>x</i><sub><i>j</i></sub>∥<span class="op">+</span><i>t</i><sub><i>j</i></sub><span class="op">+</span><i>r</i><sub><i>i</i></sub><span class="op">+</span><i>ε</i><sub><i>ij</i></sub></div>
      <div class="texlegend"><span><b class="tx"><i>M</i><sub><i>ij</i></sub></b><em data-e>signal phone i hears from phone j</em></span><span><b class="tx"><i>x</i><sub><i>i</i></sub></b><em data-e>unknown position of phone i</em></span><span><b class="tx"><i>t</i><sub><i>j</i></sub></b><em data-e>how loud phone j transmits</em></span><span><b class="tx"><i>r</i><sub><i>i</i></sub></b><em data-e>how well phone i listens</em></span><span><b class="tx"><i>ε</i><sub><i>ij</i></sub></b><em data-e>noise: bodies, posture, reflections</em></span><span><b class="tx"><i>A</i>, <i>n</i></b><em data-e>signal at 1 m, path-loss exponent</em></span></div>
      <p class="texgoal" data-e>Goal: find every position, relative only, in a unit square.</p>`,
  },
  {
    id: 'algorithms', sec: '06 · Implementation & testing', by: 'Christophe', layout: 'left', time: '1:00', set: 'skyline', fog: 0.02, bloom: 0.4, bloomTh: 0.45, p: { focus: 'win' },
    cam: a => ({ pos: at(a.winTop, -6.8, 0.8, 10.5), tgt: at(a.winTop, -4.9, -1.6, 0), fov: 44 }),
    html: `
      <h2 data-e>Best of each family, on the same data</h2>
      <div class="rank">${[['MLE', 'MLE + offsets', 93], ['Stress &amp; graph', 'Weighted MDS', 88], ['Convex SDP', 'SDP + offsets', 87], ['Metric embedding', 'Min-distortion SDP', 86], ['Baseline', 'Loudest signal', 81], ['Spectral', 'Diffusion map', 64]]
        .map(([f, n, v], i) => `<div class="${i ? '' : 'w'}"><span data-e>${f}</span><em data-e>${n}</em><b data-e>${v}%</b></div>`).join('')}</div>`,
  },
  {
    id: 'results', sec: '06 · Implementation & testing', by: 'Joey', layout: 'left', time: '1:45', set: 'skyline', fog: 0.02, bloom: 0.45, bloomTh: 0.4, p: { focus: 'win' },
    cam: a => ({ pos: at(a.winTop, -4.6, 0.2, 7.0), tgt: at(a.winTop, -3.3, -1.2, 0), fov: 42 }),
    html: `
      <div class="big" data-e>93%</div>
      <div class="tag" data-e>Witness quality</div>
      <h2 class="sub" data-e>of the 5 classmates who get your picture are among your nearest</h2>
      <div class="rule"><b data-e>Metric</b><span data-e>a pick counts if it sits <em>within 1 m</em> of your actual 5 closest classmates (≈ two seats)</span></div>`,
  },
  {
    id: 'literature', sec: '07 · Literature & our position', by: 'Joey', layout: 'wide', time: '1:15', set: 'graph', fog: 0.025, p: { blank: true },
    cam: a => ({ pos: V(0.6, 3.2, 20), tgt: V(0.6, -4.6, 0), fov: 42 }),
    html: `
      <h2 data-e>Where the work sits</h2>
      <div class="quad"><div class="qbox"></div><div class="qh"></div><div class="qv"></div>
        <div class="qp" style="left:16%;top:18%"><i></i><div><b data-e>Phone network localization</b><span data-e>Virtual Compass [9], Clark et al. [10]</span></div></div><div class="qp" style="left:8%;top:42%"><i></i><div><b data-e>Device location proofs</b><span data-e>APPLAUS [1], Khan et al. [2], LINK [3], ProLoc [4]</span></div></div><div class="qp" style="left:3%;top:76%"><i></i><div><b data-e>RSS localization</b><span data-e>unknown transmit power, needs fixed anchors [11]</span></div></div><div class="qp" style="left:54%;top:60%"><i></i><div><b data-e>Social authentication</b><span data-e>trustees vouch on request [7, 8]</span></div></div><div class="qp" style="left:60%;top:87%"><i></i><div><b data-e>In-person proof of personhood</b><span data-e>meetups: Encointer [5], pseudonym parties [6]</span></div></div><div class="qp" style="left:80%;top:72%"><i></i><div><b data-e>Biometrics</b><span data-e>cameras, face scans</span></div></div>
        <div class="qp ours" style="left:64%;top:22%"><div><b data-e>This project</b><span data-e>classmates + Bluetooth</span></div><i></i></div>
        <div class="qax qx0" data-e>Verifies the device</div><div class="qax qx1" data-e>Verifies the person</div>
        <div class="qax qy0" data-e>Needs hardware or effort</div><div class="qax qy1" data-e>Silent, ordinary phones</div>
      </div>`,
  },
  {
    id: 'next', sec: '08 · Next steps & schedule', by: 'Tatiana', layout: 'wide', time: '1:30', set: 'graph', fog: 0.025, p: { blank: true },
    cam: a => ({ pos: V(0.6, 3.2, 20), tgt: V(0.6, -4.6, 0), fov: 42 }),
    html: `
      <h2 data-e>How to get higher accuracy</h2>
      <div class="offgrid"><figure><img src="${PROJ_CHART}" alt="Witness quality against recording time: measured at 2.5, 5 and 10 s (82, 88, 93%), projected 96.8% at 30 s, 98.0% at 1 min, 98.8% at 2 min"></figure>
      <div><ul class="pts">${pt('y', 'Conducted a follow-up test with <b>6 phones</b>')}${pt('a', 'Recorded from <b>2.5 s up to 2 min</b> to see how each phone’s offset settles')}${pt('a', 'Offset variability drops from <b style="white-space:nowrap">4.5 dB</b> to <b style="white-space:nowrap">0.7 dB</b>')}${pt('a', 'Fed into the class data to <b>project accuracy</b> for longer windows')}</ul></div></div>`,
  },
  {
    id: 'quizdesign', sec: '08 · Next steps & schedule', by: 'Christophe', layout: 'wide', time: '1:15', set: 'graph', fog: 0.025, p: { blank: true },
    cam: a => ({ pos: V(0.6, 3.2, 20), tgt: V(0.6, -4.6, 0), fov: 42 }),
    html: `
      <h2 data-e>Making the quiz hard to cheat</h2>
      <div class="cards three qd">${card('<i class="qico"><svg viewBox="0 0 64 64"><rect x="18" y="8" width="34" height="42" rx="5" stroke-dasharray="4 4" opacity=".5"/><rect x="10" y="14" width="34" height="42" rx="5"/><circle cx="27" cy="30" r="7"/><path d="M15 52c2-8 7-11 12-11s10 3 12 11"/></svg></i>Decoys, announced', '')}${card('<i class="qico"><svg viewBox="0 0 64 64"><circle cx="22" cy="26" r="17" stroke-dasharray="3 4" opacity=".55"/><circle cx="15" cy="21" r="4.5"/><circle cx="29" cy="19" r="4.5"/><circle cx="22" cy="33" r="4.5"/><path d="M19.5 20.5h5M17 25l3 4.5M27 23l-3 6"/><circle cx="52" cy="50" r="4.5"/><path d="M38 38l10 9" stroke-dasharray="2 3" opacity=".6"/></svg></i>Clique detection', '')}${card('<i class="qico"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="22"/><circle cx="32" cy="32" r="13"/><circle cx="32" cy="32" r="4" fill="currentColor"/><path d="M32 4v10M32 50v10M4 32h10M50 32h10"/></svg></i>Adaptive questions', '')}</div>`,
  },
  {
    id: 'spring', sec: '08 · Next steps & schedule', by: 'Joey', layout: 'wide', time: '1:00', set: 'graph', fog: 0.025, p: { blank: true },
    cam: a => ({ pos: V(0.6, 3.2, 20), tgt: V(0.6, -4.6, 0), fov: 42 }),
    html: `
      <h2 data-e>From reconstruction to attendance</h2>
      <div class="gantt gbig">${[['Second class test: longer recordings + calibration', 0, 28], ['Adaptive Bayesian questions', 12, 33], ['Build the app: Bluetooth + photo quiz', 35, 35], ['Recognition &amp; collusion trials', 62, 26], ['Final report', 82, 18]].map(([t, l, w]) => `<div class="g-row"><span data-e>${t}</span><div class="g-track"><i style="left:${l}%;width:${w}%"></i></div></div>`).join('')}
      <div class="g-row g-axis"><span></span><div class="g-track">${['Feb', 'Mar', 'Apr', 'May'].map(m => `<em data-e>${m}</em>`).join('')}</div></div></div>`,
  },
  {
    id: 'conclusion', by: 'Joey', layout: 'left', time: '0:20', set: 'hall', fog: 0.02, drift: 0.15, bloom: 0.3, bloomTh: 0.55, p: { focus: 'end', dim: 0.45, rings: 0, arcs: 0 },
    cam: a => ({ pos: a.endP.clone().addScaledVector(a.endD, 0.33), tgt: a.endP.clone().addScaledVector(a.endRight, -0.15).add(V(0, -0.085, 0)), fov: 31 }),
    html: `
      <h1 class="title endthx" data-e>Thank you</h1>`,
  },
  {
    id: 'references', by: 'Joey', layout: 'wide', time: '0:00', set: 'graph', fog: 0.025, p: { blank: true },
    cam: a => ({ pos: V(0.6, 3.2, 20), tgt: V(0.6, -4.6, 0), fov: 42 }),
    html: `
      <h2 data-e>References</h2>
      <ol class="refs"><li><span>[1]</span><p data-e>Z. Zhu, G. Cao, “APPLAUS: a privacy-preserving location proof updating system,” <i>IEEE INFOCOM, 2011</i>.</p></li><li><span>[2]</span><p data-e>R. Khan, S. Zawoad, M. M. Haque, R. Hasan, “Who, when, and where? Location proof assertion for mobile devices,” <i>DBSec, Springer, 2014</i>.</p></li><li><span>[3]</span><p data-e>M. Talasila, R. Curtmola, C. Borcea, “LINK: location verification through immediate neighbors knowledge,” <i>MobiQuitous 2010, Springer, 2012</i>.</p></li><li><span>[4]</span><p data-e>R. D. Viti, P. Ingo, I. Sheff, P. Druschel, D. Garg, “ProLoc: robust location proofs in hindsight,” <i>arXiv:2404.04297, 2024</i>.</p></li><li><span>[5]</span><p data-e>A. Brenzikofer, “Encointer: local community cryptocurrencies with universal basic income,” <i>arXiv:1912.12141, 2019</i>.</p></li><li><span>[6]</span><p data-e>B. Ford, “Identity and personhood in digital democracy: pseudonym parties and other proofs of personhood,” <i>arXiv:2011.02412, 2020</i>.</p></li><li><span>[7]</span><p data-e>S. Schechter, S. Egelman, R. W. Reeder, “It’s not what you know, but who you know: a social approach to last-resort authentication,” <i>ACM CHI, 2009</i>.</p></li><li><span>[8]</span><p data-e>J. Polakis et al., “All your face are belong to us: breaking Facebook’s social authentication,” <i>ACSAC, 2012</i>.</p></li><li><span>[9]</span><p data-e>N. Banerjee, S. Agarwal, P. Bahl, R. Chandra, A. Wolman, M. Corner, “Virtual Compass: relative positioning to sense mobile social interactions,” <i>Pervasive, Springer, 2010</i>.</p></li><li><span>[10]</span><p data-e>C. Clark et al., “Inter-mobile-device distance estimation using network localization algorithms for digital contact logging applications,” <i>Smart Health, 2020</i>.</p></li><li><span>[11]</span><p data-e>R. M. Vaghefi, M. R. Gholami, R. M. Buehrer, E. G. Ström, “Cooperative received signal strength-based sensor localization with unknown transmit powers,” <i>IEEE Trans. Signal Processing, 2013</i>.</p></li><li><span>[12]</span><p data-e>Republic of Lebanon, “Law No. 81 of 10 October 2018 on Electronic Transactions and Personal Data,” <i>Official Gazette, 2018</i>.</p></li></ol>`,
  },
];
