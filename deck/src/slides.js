import * as THREE from 'three';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const at = (a, x, y, z) => a.clone().add(V(x, y, z));

const card = (h, p) => `<div class="card"><h3 data-e>${h}</h3><p data-e>${p}</p></div>`;
const pt = (ok, html) => `<li class="${ok}"><i>${ok === 'y' ? '✓' : ok === 'n' ? '✗' : '→'}</i><span data-e>${html}</span></li>`;
const bar = (label, v, hl) => `<div class="bar${hl ? ' hl' : ''}"><span data-e>${label}</span><div><i style="width:${v}%"></i></div><b data-e>${v}%</b></div>`;

export const SLIDES = [
  {
    id: 'cover', layout: 'left', time: '0:20', set: 'hall', fog: 0.018, p: { dim: 0, rings: 1.6, arcs: 1.6 },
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
      <div class="kicker" data-e>THE TEAM</div>
      <div class="team nofx">${[['m1', 'Christophe El Chabab', 'p1'], ['m2', 'Tatiana Nohra', 'p2'], ['m3', 'Joey Saade', 'p3']].map(([m, n, ph]) => `
        <div class="member"><div class="portrait" data-portrait="${ph}"><svg viewBox="0 0 100 100"><circle cx="50" cy="38" r="17"/><path d="M18 92c4-20 18-30 32-30s28 10 32 30z"/></svg></div>
        <div class="mname" data-morph="${m}">${n}</div></div>`).join('')}</div>
      <p class="note adv" data-e>Advised by Prof. Louay Bazzi</p>`,
  },
  {
    id: 'origin', layout: 'left', time: '1:00', set: 'hall', fog: 0.02, drift: 0.25, p: { focus: 'pair', dim: 0.85, spot: 1, pair: 1, rings: 0, arcs: 0 },
    cam: a => ({ pos: at(a.pair, -1.1, 0.55, -2.6), tgt: at(a.pair, 0.75, 0.05, 0), fov: 40 }),
    html: `
      <div class="kicker" data-e>WHERE IT STARTED</div>
      <h2 data-e>“Are the seats around you occupied?”</h2>
      <p class="lead" data-e>Prof. Bazzi’s EECE 331 attendance form</p>
      <ul class="pts">${pt('y', '<b>Redundant:</b> every seat is checked by several neighbours')}${pt('n', 'Shows a seat is <b>occupied</b>, not <b>who</b> is in it')}</ul>`,
  },
  {
    id: 'problem', layout: 'left', time: '1:15', set: 'hall', bloom: 0.42, bloomTh: 0.4, fog: 0.02, drift: 0.4, p: { focus: 'qr', dim: 0.4, qr: 1, rings: 0, arcs: 0 },
    cam: a => ({ pos: V(-4.0, 4.1, 2.4), tgt: V(-2.5, 1.45, -7.0), fov: 51 }),
    html: `
      <div class="kicker" data-e>THE REAL PROBLEM</div>
      <h2 data-e>Who is actually in the room?</h2>
      <ul class="pts">${pt('a', '<b>Person:</b> what we want to verify')}${pt('n', '<b>Account:</b> a friend can log in for you')}${pt('n', '<b>Phone:</b> a friend can carry it for you')}</ul>
      <p class="note" data-e>QR codes, logins and Bluetooth are <b>transferable</b>: they prove the account or the phone, not the person.</p>
      <div class="callout"><h3 data-e>Biometrics are non-transferable, but too invasive</h3><p data-e>Fingerprints · Face recognition · Cameras in class</p></div>`,
  },
  {
    id: 'literature', layout: 'wide', time: '1:15', set: 'tiles', fog: 0.03,
    cam: a => ({ pos: V(0.0, 5.6, 7.6), tgt: V(0.0, 0.0, -0.6), fov: 42 }),
    html: `
      <div class="kicker" data-e>RELATED WORK</div>
      <h2 data-e>What exists, and what is missing</h2>
      <table class="lit"><tr><th data-e>Work</th><th data-e>Verifies the person</th><th data-e>Non-disruptive</th><th data-e>Anchor-free phone map</th><th data-e>Per-phone offsets</th></tr>
      <tr><td data-e>Device location proofs: APPLAUS, LINK, ProLoc</td><td class="n">✗</td><td class="y">✓</td><td class="n">✗</td><td class="n">✗</td></tr>
      <tr><td data-e>In-person meetups: Encointer, pseudonym parties</td><td class="y">✓</td><td class="n">✗</td><td class="n">✗</td><td class="n">✗</td></tr>
      <tr><td data-e>Social authentication: trustees recognize you (Schechter)</td><td class="y">✓</td><td class="n">✗</td><td class="n">✗</td><td class="n">✗</td></tr>
      <tr><td data-e>Phone network localization: Virtual Compass, Clark et al. 2020</td><td class="n">✗</td><td class="y">✓</td><td class="y">✓</td><td class="n">✗</td></tr>
      <tr class="hl"><td data-e>This project</td><td class="y">✓</td><td class="y">✓</td><td class="y">✓</td><td class="y">✓</td></tr></table>`,
  },
  {
    id: 'journey', layout: 'left', time: '1:30', set: 'stack', fog: 0.03,
    cam: a => ({ pos: V(-4.8, 3.3, 6.4), tgt: V(-1.6, 2.0, 0), fov: 42 }),
    html: `
      <div class="kicker" data-e>HOW WE GOT HERE</div>
      <h2 data-e>From talking to tapping</h2>
      <ol class="steps"><li><b>1</b><span data-e><em>People verify people.</em> Talk, ask, raise a hand, show a gesture<br><small>✗ Disrupts class · strangers don’t know each other’s names</small></span></li>
      <li><b>2</b><span data-e><em>Add profile photos.</em> Each student’s own uploaded picture<br><small>✓ Recognize a face, no name needed · no face scans</small></span></li>
      <li><b>3</b><span data-e><em>Add Bluetooth.</em> Only ask classmates sitting nearby<br><small>✓ Witnesses can actually see you</small></span></li></ol>`,
  },
  {
    id: 'quiz', layout: 'left', time: '1:15', set: 'graph', fog: 0.025,
    cam: a => ({ pos: V(-0.4, 1.3, 14.2), tgt: V(-0.8, 0.4, 0), fov: 40 }),
    html: `
      <div class="kicker" data-e>THE PHOTO QUIZ</div>
      <h2 data-e>Verify others, not yourself</h2>
      <ul class="pts">${pt('a', 'You see a few nearby classmates’ <b>profile pictures</b>')}${pt('a', 'Tap: <b>I see them / I don’t</b>')}${pt('y', 'Your attendance comes from what <b>others</b> report')}</ul>
      <p class="note" data-e>A friend can carry your phone, but they can’t make others see your face.</p>`,
  },
  {
    id: 'pilot', layout: 'left', time: '1:15', set: 'hall', fog: 0.02, drift: 0.3, p: { focus: 'rogue', dim: 0.9, spot: 1, rogue: 1, rings: 1.2, arcs: 0 },
    cam: a => ({ pos: at(a.rogueDesk, 1.7, 1.4, 2.4), tgt: at(a.rogueDesk, -0.85, -0.2, -0.1), fov: 38 }),
    html: `
      <div class="kicker" data-e>BLUETOOTH CHOOSES WHO TO ASK</div>
      <h2 data-e>But one signal is a bad ruler</h2>
      <p class="lead" data-e>Pilot: one phone, 19 seats</p>
      <ul class="pts">${pt('y', 'The side neighbour was by far the loudest')}${pt('n', 'The seat directly behind ranked <b>15th of 19</b>')}${pt('n', 'Seats across the aisle sounded as close as seats 1 m away')}</ul>
      <div class="callout"><p data-e>One link can’t tell you who is close. <b>All links together might.</b></p></div>`,
  },
  {
    id: 'classtest', layout: 'left', time: '1:00', set: 'seatmap', fog: 0.03,
    cam: a => ({ pos: V(-3.8, 6.0, 6.4), tgt: V(-0.7, 1.1, -0.6), fov: 44 }),
    html: `
      <div class="kicker" data-e>THE CLASS TEST</div>
      <h2 data-e>Every phone broadcasts and listens</h2>
      <ul class="pts">${pt('a', 'Phones advertise their seat code (<code>ATT_B3</code>)')}${pt('a', 'Each phone records everyone it hears for 10 s')}${pt('a', 'True seats used <b>only to grade</b>, never as input')}</ul>
      <div class="stats"><div><b data-e>39</b><span data-e>phones</span></div><div><b data-e>1,165</b><span data-e>directed readings</span></div><div><b data-e>0</b><span data-e>anchors or room layout</span></div></div>`,
  },
  {
    id: 'model', layout: 'left', time: '1:30', set: 'cube', fog: 0.03,
    cam: a => ({ pos: V(-3.9, 2.5, 6.4), tgt: V(-1.7, 1.25, 0), fov: 42 }),
    html: `
      <div class="kicker" data-e>THE MODEL</div>
      <h2 data-e>What a reading is made of</h2>
      <div class="eq">M<sub>ij</sub> = A − 10n·log<sub>10</sub>‖x<sub>i</sub> − x<sub>j</sub>‖ + t<sub>j</sub> + r<sub>i</sub> + ε<sub>ij</sub></div>
      <div class="legend"><span data-e><b>M<sub>ij</sub></b> signal phone i hears from phone j</span><span data-e><b>x<sub>i</sub></b> unknown position of phone i</span><span data-e><b>t<sub>j</sub></b> how loud phone j transmits</span><span data-e><b>r<sub>i</sub></b> how well phone i listens</span><span data-e><b>ε<sub>ij</sub></b> noise: bodies, posture, reflections</span></div>
      <p class="note" data-e>Goal: find every x<sub>i</sub> in a unit square, relative positions only.</p>`,
  },
  {
    id: 'offsets', layout: 'right', time: '1:15', set: 'hero', fog: 0.045, p: { shield: false },
    cam: a => ({ pos: V(2.3, 0.7, 5.6), tgt: V(2.0, 0.05, 0), fov: 40 }),
    html: `
      <div class="kicker" data-e>THE HIDDEN FACTOR</div>
      <h2 data-e>Every phone is a little loud or quiet</h2>
      <div class="stats"><div><b data-e>59%</b><span data-e>of signal variation comes from the phones themselves</span></div><div><b data-e>±5 dB</b><span data-e>typical transmit offset</span></div></div>
      <ul class="pts">${pt('n', 'A loud phone looks <b>close to everyone</b>')}${pt('y', 'Each phone is heard by many and hears many, so its offset can be <b>estimated together with the map</b>')}</ul>`,
  },
  {
    id: 'algorithms', layout: 'wide', time: '1:00', set: 'podiums', fog: 0.035,
    cam: a => ({ pos: V(0, 2.5, 6.6), tgt: V(0, 1.55, 0), fov: 42 }),
    html: `
      <div class="kicker" data-e>WHAT WE TRIED</div>
      <h2 data-e>Every major family, on the same data</h2>
      <div class="chips"><span data-e>Loudest-signal baseline</span><span data-e>Spectral methods</span><span data-e>Stress &amp; graph embedding (MDS)</span><span data-e>Metric embedding</span><span data-e>Convex SDP relaxation</span><span class="hl" data-e>Maximum likelihood + offsets</span></div>`,
  },
  {
    id: 'results', layout: 'left', time: '1:45', set: 'tiles', fog: 0.03,
    cam: a => ({ pos: V(-6.2, 4.0, 6.0), tgt: V(-2.8, 0.2, 0.4), fov: 40 }),
    html: `
      <div class="kicker" data-e>RESULT · WITNESS QUALITY</div>
      <div class="big" data-e>93%</div>
      <h2 class="sub" data-e>of the witnesses we pick are nearly as close as the best available</h2>
      <div class="bars">${bar('Loudest signal', 80)}${bar('Weighted MDS + offsets', 87)}${bar('MLE + offsets', 93, 1)}</div>
      <p class="note" data-e>5 witnesses per student; a witness is good if they sit within 1 m of the student’s true 5th-closest classmate.</p>`,
  },
  {
    id: 'next', layout: 'left', time: '1:30', set: 'cube', fog: 0.03, p: {},
    cam: a => ({ pos: V(2.6, 3.2, 6.8), tgt: V(0.4, 1.2, 0), fov: 42 }),
    html: `
      <div class="kicker" data-e>WHAT LIMITS US NOW</div>
      <h2 data-e>The data, not the algorithm</h2>
      <ul class="pts">${pt('n', 'Simulation at our noise level: no algorithm does much better. We are near the ceiling.')}${pt('a', '<b>Offsets don’t change over time</b>: longer recordings average the noise away')}${pt('a', '<b>30 s calibration</b> per phone removes the offsets directly')}${pt('a', 'Same data has <b>massive redundancy</b>: 1,165 readings for ~160 unknowns')}</ul>`,
  },
  {
    id: 'spring', layout: 'left', time: '1:00', set: 'timeline', fog: 0.035,
    cam: a => ({ pos: V(-3.6, 4.0, 7.6), tgt: V(-1.6, 0.6, -1), fov: 42 }),
    html: `
      <div class="kicker" data-e>SPRING PLAN</div>
      <h2 data-e>From reconstruction to attendance</h2>
      <div class="gantt">${[['Second class test: longer recordings + calibration', 0, 28], ['Build the app: Bluetooth + photo quiz', 12, 40], ['Recognition &amp; collusion trials', 45, 30], ['Adaptive Bayesian questions', 55, 35], ['Final report', 82, 18]].map(([t, l, w]) => `<div class="g-row"><span data-e>${t}</span><div class="g-track"><i style="left:${l}%;width:${w}%"></i></div></div>`).join('')}
      <div class="g-row g-axis"><span></span><div class="g-track">${['Feb', 'Mar', 'Apr', 'May'].map(m => `<em data-e>${m}</em>`).join('')}</div></div></div>`,
  },
  {
    id: 'conclusion', layout: 'left', time: '0:45', set: 'hall', fog: 0.016, drift: 1.2, p: { dim: 0, rings: 1.6, arcs: 1.6 },
    cam: a => ({ pos: V(-3.5, 9.5, 12.5), tgt: V(-5.6, 1.0, -2.5), fov: 48 }),
    html: `
      <div class="kicker" data-e>CONCLUSION</div>
      <h1 class="title" data-e>Attendance you can’t hand to a friend</h1>
      <ul class="pts">${pt('y', 'Non-transferable and non-invasive: classmates, not cameras')}${pt('y', 'Phones alone pick good witnesses <b>93%</b> of the time')}${pt('a', 'Next: more data, then the full attendance system')}</ul>
      <p class="subtitle" data-e>Thank you. Questions?</p>`,
  },
];
