# Project context: everything in one place

Background for anyone working on the final presentation, collected from:
- the midterm report
- the "what we tested" deck
- the algorithm-test code and results
- the ChatGPT project chat ("Find Two Presence Papers")
- our literature check
- the decisions we made while writing the slides

**Project:** Privacy-Preserving Presence Verification: Peer-Verified Attendance with Bluetooth-Assisted Social Identity Verification
**Course:** AUB · EECE 501 (fall) → EECE 502 (spring) · Project 10
**Team:** Christophe El Chabab, Tatiana Nohra, Joey Saade (all CSE)
**Advisor:** Prof. Louay Bazzi
**Final presentation:** 18 min talk + 7 min Q&A

---

## 1. The project in one paragraph

QR codes, logins and phones prove that an *account* or a *device* was in the room, not the *person*, because they are **transferable**: a friend can use them for you. Biometrics would prove the person, but they are invasive. Our idea is to let classmates verify classmates. Each student sees a few nearby classmates' **profile pictures** (photos they uploaded themselves) and taps whether they see that person. Your attendance comes from what others report about you. **Bluetooth** is only used to choose *who* gets asked, so witnesses are people who can actually see you. This semester's technical core is **reconstructing who sits near whom from phone-to-phone Bluetooth signals, with no anchors and no known room layout**.

## 2. Key vocabulary (as used on the slides)

- **Transferable / non-transferable evidence.** Login, phone and QR code are transferable. A classmate recognizing your face is not.
- **Non-invasive:** no biometrics, no cameras, no automatic face matching.
- **Non-disruptive:** no standing up, speaking or gestures. Just a quick tap.
- **Occupancy vs identity:** Bazzi's original form proved a seat was occupied, not who was in it.
- **Redundancy:** every person or seat is checked by several independent neighbours.
- **Witness:** a classmate asked to confirm someone.
- **Offsets:** each phone's own transmit loudness (t) and receive sensitivity (r).

---

## 3. Project progression (chronological)

Condensed from the ChatGPT chat history and the midterm report.

**Stage 0: the inspiration (EECE 331, fall 2025).** Bazzi's attendance form asked whether the seats beside, in front of, and behind you were occupied.
- What it got right: overlapping answers cross-check each other (redundancy).
- What it missed: it verified occupied seats, not identities. Answers were tied to accounts, which can be proxied.

**Stage 1: brainstorm (Sep 25, students only).**
- QR codes, forms, passwords and account check-ins were rejected because they can be forwarded.
- GPS and BLE device proofs were also rejected: they can be spoofed or relayed, and phones can be lent.
- Proposed a two-layer system: BLE proximity plus human peer verification.
- Early security ideas: instructor phone as a rotating anchor, at least 3 attesters, device binding, Play Integrity / App Attest.
- Stack idea: Flutter, FastAPI, PostgreSQL, React. Web-only was dropped because browsers can't do BLE advertising.

**Stage 2: defining the research problem (Sep 30, with Bazzi).**
- Requirements: verify the registered person, not a credential, device or seat count. It must be non-invasive (no biometrics) and non-disruptive.
- Collusion: friends can falsely confirm each other.
- Direction: use larger, recurring groups, and have people verify *others* rather than themselves.

**Stage 3: purely social / talking protocols (Oct 6).**
- For a long time we looked for a protocol with no Bluetooth and no photos, where people verify each other through human interaction:
  - Raise-hand: show a number to a randomly paired partner.
  - Live gestures and visual codes.
  - Position questions, like "who sits next to X?".
  - Voice or visual recognition. The closest literature was Schechter et al., where trustees recognize you, e.g. over video chat.
- We found no reliable version:
  - It disrupts the lecture.
  - Strangers don't know each other's names.
  - Friends can vouch for absentees.
  - One person can carry two phones.
- What we kept: human recognition.

**Stage 4: literature, and the device–person gap (early–mid Oct).**
- Location-proof systems (APPLAUS, MPSL, Khan et al., LINK, ProLoc) prove *devices* were nearby, not that the owner was holding them.
- Conclusion: device proximity and human identity evidence must be combined.

**Stage 5: Bluetooth + registered profile pictures (Oct 13).**
- Bluetooth finds nearby phones, the system shows those students' profile pictures, and peers confirm who they see.
- Why Bluetooth: a random classmate may sit too far away to see you.
- Why pictures: you can recognize a face without knowing a name, and there's no automatic face recognition.
- Adopted as the research direction.

**Stage 6: pilot (Oct 19–20).** One broadcasting phone measured from 19 seats (details in §5).
- Bazzi's direction: reconstruct the graph or seating from *all* links together, rather than trusting single signals.

**Stage 7: first reconstruction attempts (Oct 20–26).**
- Simulated MDS, weighted MDS, rank-based methods and robust quadrilaterals. Weighted MDS beat plain MDS under our assumptions.
- Some of these used grids or anchors, so they weren't the layout-free benchmark Bazzi asked for.

**Stage 8: nine-photo CAPTCHA vs quiz (Oct 27).**
- Interfaces: a CAPTCHA-style 9-face multi-select, a one-by-one quiz, follow-up questions on contradictions, and decoys.
- Bazzi required reconstruction with **arbitrary seating and no known room shape**, and asked for a class-scale Bluetooth test.
- Correction we made: a phone missing from scans doesn't mean the person is absent, so decoys need independently known absence.

**Stage 9: interaction alternatives and defenses (late Oct–early Nov).**
- Alternatives:
  - CAPTCHA multi-select
  - Yes/No quiz
  - a Not-sure option
  - pairwise comparison
  - reverse identification
  - free recall
  - mutual verification (vulnerable to reciprocal collusion)
  - live visual challenge
- Defenses:
  - direction- and orientation-aware checks
  - clique avoidance
  - decoys
  - reviewer reliability scores
  - coverage guarantees
- CAPTCHA vs quiz remained the main comparison.

**Stage 10: test preparation (Oct 30–Nov 7).**
- Dry run with LightBlue, two iPhones and a laptop. Locked phones stop advertising and identifiers are inconsistent.
- Bazzi offered his class for a test.

**Stage 11: non-adaptive face distribution (Nov 7–10).**
- Question: which faces should each reviewer get?
- Candidate strategies: uniform random, nearest-neighbour, distance-stratified, coverage-balanced, diversity-aware.
- Random answers can be detected with references and leave-one-out consensus.
- Decision: precomputed, non-adaptive sets first. Adaptivity later.

**Stage 12: full class Bluetooth test (week of Nov 9–14; ⚠ exact date to confirm).** Produced the ALH dataset. This was a Bluetooth measurement test, not an attendance-verification test.

**Stage 13: first real-data reconstruction (mid–late Nov).**
- Weighted MDS + offsets got about 83% closest-neighbour-in-top-3, vs about 74% for the loudest signal. That was an earlier setup, so **don't quote these next to the newer numbers.**
- Exact seats remained poor, but neighbourhoods looked promising.

**Stage 14: adaptive CAPTCHA idea (Nov 24–25).** Conceptual only; details in §8.

**Stage 15: semester pivot (Nov 25, with Bazzi).**
- Face distribution is postponed to next semester (deferred, not abandoned).
- Priority now: fully investigate Bluetooth reconstruction as an estimation problem. Recover relative planar coordinates in [0,1]² from noisy pairwise RSSI, with no known geometry.
- Families to study:
  - statistical estimation / MLE
  - weighted least squares
  - convex vs non-convex optimization
  - graph and metric embedding with distortion
  - spectral methods and Euclidean distance matrices
  - calibration and noise models
- Bazzi stressed that prior research definitely exists and must be studied.

**Stage 16: algorithm experiments (Nov 28–30).** Tested all families on the real data (results in §6).

**After presenting the 34/38 result, Bazzi said:**
- Higher accuracy should be achievable given how much redundancy the data has.
- Offsets don't change with time, so **longer measurements could boost accuracy a lot.**
- Check that no other paper already maps individual phones to planar coordinates from Bluetooth (done; see §7).

---

## 4. Midterm report highlights (Oct 31)

**Constraints C1–C10 (must / must not):**

| ID | Must | Must not |
|---|---|---|
| C1 | Evidence of the registered person's physical presence | Treat an account, seat, QR code or phone as sufficient |
| C2 | Target recurrent meetings | Assume familiarity at the first meeting |
| C3 | Use a large, diverse witness pool | Assume honesty, or claim large group size alone stops collusion |
| C4 | Be non-invasive | Use biometric scans, audio or video |
| C5 | Use brief, silent responses on the device | Require standing, hand-raising, speaking, approaching people or changing seats |
| C6 | Support free seating and relative reconstruction | Use a known seat grid as input |
| C7 | Infer attendance from evidence | Infer absence from a missing Bluetooth signal |
| C8 | Allow uncertainty and organizer review | Treat "not seen" as absent |
| C9 | Limit data to the session | Track continuously or expose individual answers |
| C10 | Bound participant effort and use commodity devices | Require dedicated hardware |

**Four research questions:**
1. Can peer recognition add person-level evidence beyond credentials and devices?
2. Which silent interaction style works?
3. Can noisy proximity data support witness selection and layout reconstruction without a known room shape?
4. What cohort size, diversity and collusion conditions are needed?

**Proposed session protocol:**
1. Enroll and open the session.
2. Discovery: phones advertise temporary IDs and scan.
3. Build the neighbourhood graph.
4. Randomized, coverage-aware assignment of k photos per reviewer, with no self-review.
5. Human answers: Yes / Not seen / Unsure.
6. Aggregate.

**Decision rule:** Verified(j) ⇔ (distinct usable reviewers mⱼ ≥ 3) ∧ (Yes votes Yⱼ ≥ 2) ∧ (credibility/diversity check passes). Otherwise the status is **pending** and goes to instructor review.
- Capacity check: E[genuine assignments] = n(k − ρ), where ρ is the probability that a batch contains a decoy.

**Background covered in the report:**
- Location proofs: APPLAUS, Khan, LINK, ProLoc.
- Proof of personhood: SybilGuard, Encointer, pseudonym parties, Peer Truth Serum.
- Social authentication: Schechter; Facebook photo authentication was broken by face recognition (Polakis).
- Face recognition psychology: familiar faces are recognized almost perfectly. For unfamiliar faces, matching two photos fails 15–20% of the time.
- BLE security: relay attacks, replay, address randomization.
- Relative localization:
  - Virtual Compass and MDS-MAP.
  - A bus study where swapping who held the phones moved readings about 10 dB.
  - Distance estimates ranging from 0.27× to 3.85× the true distance.
  - Typical BLE positioning errors of 1–3 m.

**Midterm progress:** 19-seat pilot, reconstruction simulation, LightBlue dry run. No attendance app yet.

---

## 5. Experiments

**Pilot, round 1 (Oct 19).**
- Setup: an iPhone broadcast from seat 4R2. A laptop listened for 10 s in each of 19 seats, over about 70 min.
- Results:
  - The side neighbour was about 13 dB louder than any other seat.
  - The seat directly behind ranked 15th of 19.
  - Seats across the aisle were as loud as seats 1 m away.
  - Readings swung about 5 dB while nothing moved.
  - The log-distance fit gave n ≈ 0.9 and A = −45 dBm, with a typical miss of 4.7 dB.
  - The phone changed its Bluetooth address 3 times during the test.

**Dry run (Oct 30).**
- One iPhone can advertise and scan at the same time.
- Locked phones stop advertising the name.
- LightBlue doesn't log RSSI values.
- One link can't separate 1 m from 2–3 m.

**Class test (ALH).**
- Setup:
  - Each phone advertised `ATT_<seat>` (e.g. `ATT_B3`) from LightBlue on iPhone or nRF Connect on Android.
  - Each phone recorded 10 s with the BLE Sniffer app and exported a CSV.
  - The CSVs were uploaded through a form.
- Data: 39 sender seats, 35 listener files, 1,165 directed readings, 38 phones with a real neighbour.
- Seat geometry assumed in analysis: 0.5 m between seats, 0.8 m between rows, aisles not modelled. ⚠ Measure the real spacing.

---

## 6. Reconstruction: model and results

**Model:** M<sub>ij</sub> = A − 10n·log<sub>10</sub>‖x<sub>i</sub> − x<sub>j</sub>‖ + t<sub>j</sub> + r<sub>i</sub> + ε<sub>ij</sub>
- t<sub>j</sub> and r<sub>i</sub> are learnable only relative to each other.
- Absolute scale can't be identified, so the output is a relative map in [0,1]².

**What the data looks like:**
- n ≈ 1.8 (−5.4 dB per doubling of distance), R² = 0.34.
- **Phone offsets explain 59% of the variance** (transmit sd 5.2 dB).
- Residuals are heavy-tailed: some links are 10–25 dB too loud.
- 18% of triangles violate the triangle inequality.

**Best closest-in-top-3 by family (38 phones):**

| Family | Best |
|---|---|
| Loudest-3 baseline | 29 |
| Spectral (MDS, Laplacian, diffusion) | 26 |
| Stress / graph embedding (WMDS, Isomap, t-SNE, …) | 29 |
| Metric embedding (min-distortion SDP, ℓq, Bourgain) | 31 |
| Convex SDP | 29 |
| **MLE with phone offsets** | **34** |

**Other findings:**
- Methods that only see a symmetric distance matrix stay near 29: offsets matter more than geometry.
- Map error: MLE 1.59 m vs WMDS 1.95 m.
- Loss comparison: Gaussian 34, Student-t 33, L1 30, ℓ∞ 26. SDP→MLE gives 33. Random starts give 31 (local minima).
- Spectral analysis:
  - Double centring cancels the offsets.
  - Exactly 2 eigenvalues sit above the noise, so the signal is planar.
  - The recovered offsets correlate 0.79 with the true ones.
- Data vs algorithm:
  - The lowest achievable distortion is 12.1, while the true seats have distortion 171.
  - Simulation caps closest-neighbour accuracy at about 85% at our noise level. Halving the noise gives about 95%.
  - Offset calibration removes a ~1 m map-error floor.
- The 95% bootstrap interval for the closest-in-top-3 improvement starts near zero, so present that result as suggestive.

**New metric: witness quality** (computed on the real data; scripts in `analysis/`)
- Definition: for each student we pick 5 witnesses. A witness is *good* if they sit within 1 m of that student's true 5th-closest classmate. Witness quality is the share of good witnesses.
- It's relative, so students sitting alone aren't penalized.

| Method | Witness quality (k = 5) |
|---|---|
| Loudest signal | 80% |
| Weighted MDS + offsets | 87% |
| **MLE + offsets** | **93%** |

- MLE vs loudest: +13 pts [+8, +18]. MLE vs WMDS + offsets: +7 pts [+2, +12]. Both are paired 95% bootstrap intervals.
- Other numbers in `analysis/`:
  - Share of witnesses within 3 m (k = 5): MLE 93%, WMDS 88–89%, loudest 81%.
  - Ordering accuracy: MLE 87.5%, WMDS 81%, loudest 75%.
  - Precision and recall at k = 3, 5, 9.

---

## 7. Novelty check (done Dec 2)

We found no paper that recovers individual phones' planar coordinates from phone-to-phone Bluetooth with **no anchors** while jointly estimating **per-phone transmit and receive offsets**. This was a quick search, not a systematic review, so say "we did not find", not "we are the first".

- **Clark et al. 2020** (arXiv 2007.10162, USC/MIT, contact logging) is the closest.
  - Similarities: anchorless, 2D coordinates per phone, using SDP, metric and non-metric MDS, spring model, Isomap and LLE.
  - Differences: it averages each link's two directions into one symmetric value, fits one path-loss model per scenario, and has **no per-device offsets** (device differences are listed as future work).
  - Data: real data is 11 devices in an empty parking lot; the rest is simulated.
- **Cooperative RSS localization with unknown transmit power** (e.g. Vaghefi, Gholami, Buehrer, Ström 2012) jointly estimates transmit power and position, but **needs anchors**, has no receive offset, and is simulation-only.
- **Virtual Compass, collaborative smartphone positioning (Sensors 2020) and similar** use multiple radios, Wi-Fi anchors or fixed beacons.
- **What we add:**
  - Directed readings kept, not averaged.
  - Joint transmit and receive offsets for every phone.
  - No anchors and no room shape.
  - A real 38-phone classroom with ground truth.
  - Evidence that offsets matter more than the choice of algorithm.

---

## 8. Spring direction: adaptive Bayesian questioning ("Adaptive Redundancy CAPTCHA")

- **Round 1:** each student gets 9 random faces, limited to nearby students, with redundant coverage.
- **Later rounds:** each 9-face screen holds 4 uncertain students, 2 already-corroborated people (to check the reviewer), 2 random students, and 1 decoy when a known-absent control exists. These counts are a hypothesis, not validated.
- **Adapt the reviewer, not only the face:** for conflicting cases, pick a witness with a different vantage point who isn't part of the same friend group.
- **Stopping rule:** stop asking about a student once there's enough credible evidence.
- **Literature:** Bayesian adaptive task allocation in crowdsourcing, e.g. Opt-KG, Chen, Lin & Zhou, "Statistical Decision Making for Optimal Budget Allocation in Crowd Labeling".
- **Status:** conceptual. Postponed to spring by agreement with Bazzi.

---

## 9. Spring plan (as on the slide)

1. Second class test: longer and repeated recordings, plus a 30 s per-phone calibration at a known distance.
2. Build the app: Bluetooth plus the photo quiz, end to end.
3. Recognition and collusion trials with real students: measure true positive rate, false acceptance rate, coverage and workload.
4. Adaptive Bayesian questions.
5. Final report.

Not yet tested:
- the full photo-verification protocol
- attendance accuracy
- real collusion attacks
- the adaptive protocol

---

## 10. Decisions made while writing the slides

- The story is: problem → ideas we tried → photo quiz → Bluetooth to choose witnesses → reconstruction → results → next steps.
- The goal is attendance verification. Reconstruction is the technical core this semester. Other uses, like locating people in offices, get one line at most.
- The "Unsure" button is **not shown** on the slides; whether to keep it is still being discussed.
- Bazzi's contributions are presented as the team's progression, not as quotes.
- Headline metric: witness quality (93%). The 34/38 number is kept for Q&A.
- Equation: the full model equation is shown on the model slide.
- Algorithm families are listed only, with no details.
- The literature slide stays only if the template or rubric requires it.
- Keep text on slides minimal. The script carries the detail.
