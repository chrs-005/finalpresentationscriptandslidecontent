# Final presentation: slide content and script

EECE 501 · 18 min talk + 7 min Q&A · 16 slides
Live deck: https://claude.ai/artifact/Jc3GpJ4akDYkTBBz36SZ3X

Each slide has three parts:
- **On screen**: exactly what the slide shows. Keep it short.
- **Script**: what the presenter says.
- **Visual**: the 3D scene behind the text.

Open questions are marked **⚠ TODO**.

---

## 1 · Title (0:20)

**On screen**
- Privacy-Preserving Presence Verification
- Peer-verified attendance with Bluetooth-assisted witness selection
- Christophe El Chabab · Tatiana Nohra · Joey Saade
- Advisor: Prof. Louay Bazzi · AUB ECE

**Script**
> "Good morning. We're presenting our final year project on verifying that the actual person is present in class, without being invasive."

**Visual:** the camera glides over the full lecture hall, with soft Bluetooth links between phones.

---

## 2 · The team (0:30)

**On screen**
- Three portraits (stylized) with names: Christophe El Chabab · Tatiana Nohra · Joey Saade
- Advised by Prof. Louay Bazzi

**Script**
> "We're Christophe, Tatiana and Joey, advised by Prof. Bazzi."

**Visual:** the names glide from the title slide into place under each portrait. **⚠ TODO:** send portraits.

---

## 3 · Where it started (1:00)

**On screen**
- "Are the seats around you occupied?"
- Prof. Bazzi's EECE 331 attendance form
- ✓ **Redundant:** every seat is checked by several neighbours
- ✗ Shows a seat is **occupied**, not **who** is in it

**Script**
> "Prof. Bazzi's form had a great property: redundancy. Every seat was reported by several neighbours, so the class checked itself. But it only showed that a seat was taken, not who was sitting there. That's the gap we set out to close."

**Visual:** two neighbouring students in focus, with a link between them.

---

## 4 · The real problem (1:15)

**On screen**
- Who is actually in the room?
- → **Person:** what we want to verify
- ✗ **Account:** a friend can log in for you
- ✗ **Phone:** a friend can carry it for you
- QR codes, logins and Bluetooth are **transferable**: they prove the account or the phone, not the person.
- **Biometrics are non-transferable, but too invasive:** fingerprints · face recognition · cameras in class

**Script**
> "Everything used today is transferable: you can hand it to a friend. Biometrics are non-transferable, but they mean collecting fingerprints or faces and putting cameras on students. We want evidence that is non-transferable and non-invasive."

**Visual:** the professor shows a QR code on screen, and students scan it with their phones.

---

## 5 · How we got here (1:30)

**⚠ TODO (everyone):** add any brainstormed ideas that are missing.

**On screen**
1. **People verify people.** Talk, ask, raise a hand, show a gesture
   ✗ Disrupts class · strangers don't know each other's names
2. **Add profile photos.** Each student's own uploaded picture
   ✓ Recognize a face, no name needed · no face scans
3. **Add Bluetooth.** Only ask classmates sitting nearby
   ✓ Witnesses can actually see you

**Script**
> "Our first direction had no technology at all: students verifying each other by talking, asking, or showing a gesture. We looked hard for a reliable version and couldn't find one. It interrupts the lecture, and in a large class many people don't know each other's names. Photos fixed that, since you can recognize a face without knowing a name. It stays non-invasive: it's just the profile picture each student uploads, and the system never scans or analyzes faces. Then we needed to make sure the people asked could actually see you, which is where Bluetooth came in."

**Visual:** three stacked layers: people, photos, Bluetooth.

---

## 6 · The photo quiz (1:15)

**On screen**
- Verify others, not yourself
- → You see a few nearby classmates' **profile pictures**
- → Tap: **I see them / I don't**
- ✓ Your attendance comes from what **others** report
- A friend can carry your phone, but they can't make others see your face.

**Script**
> "One key decision: you never prove your own presence. You verify others, and your attendance comes from what they report. A friend can carry your phone, but they can't make others see your face. No scans, no cameras, just a quick tap during class, so it's non-disruptive."

**Visual:** a graph of students in bubbles, with one red outlier who isn't confirmed.

> The "Unsure" button is still being discussed, so it's not on the slide.

---

## 7 · Bluetooth chooses who to ask, but one signal is a bad ruler (1:15)

**On screen**
- Pilot: one phone, 19 seats
- ✓ The side neighbour was by far the loudest
- ✗ The seat directly behind ranked **15th of 19**
- ✗ Seats across the aisle sounded as close as seats 1 m away
- One link can't tell you who is close. **All links together might.**

**Script**
> "Bluetooth only picks who gets asked; it's never the proof. But is it even good at that? In our pilot, one phone broadcast while we measured from 19 seats. The side neighbour stood out, but the person right behind ranked 15th, and the signal jumped around even when nothing moved. One link on its own is unreliable. Every phone hears every other phone, though, so maybe all the links together can rebuild the map."

**Visual:** one phone in focus, with signal rings on the desk.

---

## 8 · The class test (1:00)

**On screen**
- Every phone broadcasts and listens
- → Phones advertise their seat code (`ATT_B3`)
- → Each phone records everyone it hears for 10 s
- → True seats used **only to grade**, never as input
- **39** phones · **1,165** directed readings · **0** anchors or room layout

**Script**
> "In Prof. Bazzi's class, every student's phone advertised its seat code using LightBlue or nRF Connect and recorded everyone it heard with BLE Sniffer. That gave us 1,165 readings of who heard whom and how loudly. The true seats were used only to check our answers, never as input."

**Visual:** a floor plan with glowing phones and the RSSI matrix floating above it.

**⚠ TODO:** confirm the exact test date and the number of usable listener files (35?).

---

## 9 · The model (1:30)

**On screen**

M<sub>ij</sub> = A − 10n·log<sub>10</sub>‖x<sub>i</sub> − x<sub>j</sub>‖ + t<sub>j</sub> + r<sub>i</sub> + ε<sub>ij</sub>

- M<sub>ij</sub>: signal phone i hears from phone j
- x<sub>i</sub>: unknown position of phone i
- t<sub>j</sub>: how loud phone j transmits
- r<sub>i</sub>: how well phone i listens
- ε<sub>ij</sub>: noise from bodies, posture and reflections
- Goal: find every x<sub>i</sub> in a unit square, relative positions only.

**Script**
> "Each reading is a distance effect, plus how loud the sender is, plus how sensitive the listener is, plus noise. Only relative positions matter, so we normalize the map to a unit square."

---

## 10 · The hidden factor: phone offsets (1:15)

**On screen**
- Every phone is a little loud or quiet
- **59%** of signal variation comes from the phones themselves
- **±5 dB** typical transmit offset
- ✗ A loud phone looks **close to everyone**
- ✓ Each phone is heard by many and hears many, so its offset can be **estimated together with the map**

**Script**
> "Most of the variation isn't distance at all; it's the phones. A loud phone looks close to everyone. But because every phone is heard by many others and hears many others, we can estimate each phone's offset at the same time as the map."

---

## 11 · What we tried (1:00)

**On screen:** every major family, on the same data:
- Loudest-signal baseline
- Spectral methods
- Stress and graph embedding (MDS)
- Metric embedding
- Convex SDP relaxation
- **Maximum likelihood + offsets**

**Script**
> "We tested every major family of algorithms on the same data. What separates the families isn't the geometry they use. It's whether they model the phone offsets."

---

## 12 · Result: witness quality (1:45)

**On screen**
- **93%** of the witnesses we pick are nearly as close as the best available
- Loudest signal 80% · Weighted MDS + offsets 87% · **MLE + offsets 93%**
- 5 witnesses per student; a witness is good if they sit within 1 m of the student's true 5th-closest classmate.

**Script**
> "We don't ask whether a witness is close in absolute terms. We ask whether they're nearly as close as the best witnesses that student could have had. If you sit alone, nobody is close, so we don't punish the algorithm for that. With offsets modelled, 93% of the witnesses we pick qualify."

**Backup numbers for Q&A:**
- Closest true phone among the top 3: MLE 34/38, loudest 29/38, weighted MDS 29/38.
- MLE beats both other methods on witness quality with paired 95% bootstrap intervals that exclude zero:
  - vs loudest: +13 pts [+8, +18]
  - vs weighted MDS + offsets: +7 pts [+2, +12]
- Seat geometry assumed: 0.5 m between seats, 0.8 m between rows, no aisles modelled. **⚠ TODO:** measure the real spacing.

---

## 13 · Related work (1:15)

**⚠ TODO:** check whether the template or rubric requires a literature slide. If it doesn't, move this slide to Q&A backup.

**On screen:** a table.

| Work | Verifies the person | Non-disruptive | Anchor-free phone map | Per-phone offsets |
|---|---|---|---|---|
| Device location proofs: APPLAUS, LINK, ProLoc | ✗ | ✓ | ✗ | ✗ |
| In-person meetups: Encointer, pseudonym parties | ✓ | ✗ | ✗ | ✗ |
| Social authentication: trustees recognize you (Schechter) | ✓ | ✗ | ✗ | ✗ |
| Phone network localization: Virtual Compass, Clark et al. 2020 | ✗ | ✓ | ✓ | ✗ |
| **This project** | ✓ | ✓ | ✓ | ✓ |

**Script**
> "Device proofs verify phones, not people. Meetup and social-authentication protocols verify people, but they need deliberate interaction. The closest localization work, Clark et al. 2020, maps phones from Bluetooth without anchors, but it averages the two directions of each link and doesn't model each phone's own offsets. We didn't find any work that combines all four."

**Novelty notes for Q&A** (from our literature check):
- Clark et al. 2020 (arXiv 2007.10162) is anchorless and gives 2D coordinates per phone. It uses SDP, MDS, Isomap, LLE and a spring model. It makes the readings symmetric by averaging, has no per-device offsets, and lists device differences as future work. Its real data is 11 devices in a parking lot; the rest is simulation.
- WSN papers with "unknown transmit power" (e.g. Vaghefi et al. 2012) jointly estimate transmit power and position, but they need anchors, model no receive offset, and are simulation-only.
- Wording to use: "we did not find" rather than "we are the first".

---

## 14 · What limits us now (1:30)

**On screen**
- The data, not the algorithm
- ✗ Simulation at our noise level: no algorithm does much better. We're near the ceiling.
- → **Offsets don't change over time:** longer recordings average the noise away
- → **30 s calibration** per phone removes the offsets directly
- → **Massive redundancy:** 1,165 readings for ~160 unknowns

**Script**
> "Our diagnostics say the data limits us now, not the algorithm. The good news: the offsets are fixed properties of each phone, so recording longer or repeating the session averages the noise while the offsets stay put. A short calibration per phone could remove them entirely. And we have far more readings than unknowns."

> The ~160 unknowns are 78 coordinates + 78 offsets + A and n. **⚠ TODO:** check this framing.

---

## 15 · Spring plan (1:00)

**On screen:** a Gantt chart, Feb–May:
- Second class test: longer recordings + calibration
- Build the app: Bluetooth + photo quiz
- Recognition and collusion trials
- Adaptive Bayesian questions
- Final report

**Script**
> "In spring we'll run a longer test with calibration, build the full app, test whether students recognize each other and how hard it is to cheat, and make the questions adaptive: each round targets the students we're least sure about and picks independent reviewers."

**Adaptive idea (Q&A backup):**
- Round 1 is a random 9-face screen limited to nearby students.
- Later screens hold:
  - 4 uncertain students
  - 2 consistency checks
  - 2 random students
  - 1 decoy, when one is known to be absent
- The system chooses the reviewer as well as the face.
- Related literature: Opt-KG, "Statistical Decision Making for Optimal Budget Allocation in Crowd Labeling".

---

## 16 · Conclusion (0:45)

**On screen**
- Attendance you can't hand to a friend
- ✓ Non-transferable and non-invasive: classmates, not cameras
- ✓ Phones alone pick good witnesses **93%** of the time
- → Next: more data, then the full attendance system
- Thank you. Questions?

**Script**
> "To sum up: we verify the person, not the phone, using classmates instead of cameras. Phones alone already pick good witnesses 93% of the time, and the next step is more data and the full system. Thank you."

---

## Open items

- [ ] Slide 13: literature slide required by the template? If not, move to backup.
- [ ] Slide 5: add missing brainstorm ideas (Joey, Tatiana).
- [ ] Slide 8: exact test date and listener count.
- [ ] Slide 12: measure real seat and row spacing, then rerun the metrics.
- [ ] Slide 14: confirm the "~160 unknowns" framing.
- [ ] Decide who presents which slides.
- [ ] Unsure button: keep or drop (not shown for now).
