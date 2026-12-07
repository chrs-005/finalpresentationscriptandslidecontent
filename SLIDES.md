# Final presentation: slide content and script

EECE 501 · 18 min talk + 7 min Q&A · 23 slides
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
- Under each name: Computer Science & Engineering (CSE, E4) · Concentration: Artificial Intelligence & Data Science; Christophe also Mathematics (dual degree). Real photos, backgrounds removed, same crop and grade.
- Three portraits (stylized) with names: Christophe El Chabab · Tatiana Nohra · Joey Saade
- Advised by Prof. Louay Bazzi

**Script**
> "We're Christophe, Tatiana and Joey, advised by Prof. Bazzi."

**Visual:** the names glide from the title slide into place under each portrait. **⚠ TODO:** send portraits.

---

## 3 · How do you take attendance? (0:40)

**On screen**
- Roll call works in school, not here
- **200** students · **× 5 s** per name · **≈ 17 min** of lecture gone
- The process needs to be **parallelized**.

**Script**
> "How do you take attendance at university? In school the teacher calls names. With 200 students at five seconds each, that's about seventeen minutes of every lecture. The process needs to be parallelized."

**Visual:** view from the stage, with a spotlight hopping from student to student like a roll call.

---

## 4 · The parallel options (0:45)

**On screen**
- Sign a sheet, tap your AUB ID, or scan a QR code
- ✓ **Parallel:** the whole class at once
- ✗ **Transferable:** a friend signs the sheet for you
- ✗ **Transferable:** you can hand your AUB ID to a friend
- ✗ **Transferable:** a photo of the QR gets forwarded

**Script**
> "So we pass a sheet, tap student IDs, or show a QR code. All parallel, all transferable: a friend signs for you, carries your AUB ID, or forwards a photo of the QR."

**Visual:** the professor shows a QR code and students scan it; a sign-in sheet with names, IDs and signatures (one circled: "signed by a friend?") floats in front, and an AUB ID card taps a reader on a post.

---

## 5 · Where it started (1:00)

**On screen** (click reveals the last line)
- "Are the seats around you occupied?" · Prof. Bazzi's EECE 331 form
1. Mark the occupied seats **around you**
2. Each seat is checked by **several neighbours**
3. **Redundancy:** answers combine into a seat map
- ✓ **Non-transferable:** cheating needs collusion
- *(click)* ✗ Proves **presence**, not **identity**

**Script**
> "Prof. Bazzi's form had a great property: redundancy. Every seat was reported by several neighbours, so the class checked itself. But it only showed that a seat was taken, not who was sitting there. That's the gap we set out to close."

**Visual:** the seat-form card beside a student pair in the hall.
---

## 6 · Biometrics? (0:40)

**On screen**
- Proves who you are, but at a price
- ✓ **Non-transferable:** only you have your face
- ✗ **Invasive:** fingerprints, face recognition, cameras in class

**Script**
> "Biometrics would solve identity: nobody can lend you their face. But it means collecting fingerprints or faces and putting cameras on students, and it's costly: hardware in every room and secure storage for biometric data."

**Visual:** the seat form slides out of view; the camera zooms onto one student's face while the class fades to dark, and a red face-scan overlay (brackets, scan line, "FACE SCAN · 87%") runs over it.

---

## 7 · Our direction: social identity (1:15)

**On screen**
- Social identity: classmates recognize classmates
- Specifications: the protocol must be
  - ✓ **Parallel:** whole class at once, results **≤ 60 s**
  - ✓ **Non-transferable:** a phone or login alone never counts
  - ✓ **Non-invasive:** no biometrics, temporary IDs only
  - ✓ **Non-disruptive:** no standing, speaking or gestures
  - ✓ **Any seating:** no seat map or room layout
- Targets: **≥ 95%** of present students verified · **≤ 1%** of absent students verified (midterm report requirement P2)

**Script**
> "So we rely on social identity: the people around you know who you are. We set ourselves five rules. The protocol must be parallel, non-transferable, non-invasive, non-disruptive, and work with any seating."

**Visual:** continues from slide 6's lecture hall: the classmates around the scanned student stay seated; links draw between neighbours, then a ✓ pops above each one (classmates vouch for each other).

---

## 8 · Variations we explored (1:15)

**⚠ TODO (everyone):** add any variations that are missing.

**On screen**
- Each idea we tried broke a requirement
- A table: each idea × the 5 rules from slide 7 (Parallel, Non-transferable, Non-invasive, Non-disruptive, Any seating), ✗ where it breaks
  - Computer vision with classroom cameras → ✗ Non-invasive (face recognition on camera feeds)
  - Solve a puzzle with your neighbours → ✗ Non-transferable, ✗ Non-disruptive (pieces can be texted to a friend; solving it distracts from the lecture)
  - Live gestures or visual codes → ✗ Non-transferable, ✗ Non-disruptive (a code can be relayed)
  - Name who sits near you → ✗ Any seating (you don't know neighbours' names in a big class)
  - Pairs confirm each other → ✗ Non-transferable (friends cover for each other)
  - Our solution → all ✓

**Script**
> "We went through many protocols, and each broke one of our rules. Raising hands or gestures disrupts the lecture, and a code can be passed to a friend. Naming your neighbours fails because in a big class you don't know names. Letting two students confirm each other lets friends cover for each other. Only one design passes all five."

**Visual:** the table only, centered and enlarged; no 3D graphics.

---

## 9 · Our solution: a photo quiz (1:15)

**On screen**
- Our solution: a photo quiz
1. During class, each student gets a short quiz on their phone
2. It shows a few classmates' **profile pictures**
3. They tap the ones they **can see** in the room
4. You are **verified** when enough classmates confirm you
- Verify others, not yourself: a friend can carry your phone, but can't make others see your face.

**Script**
> "Here's our solution. During class, each student gets a short quiz on their phone. It shows a few classmates' profile pictures, the ones they uploaded themselves. You tap the ones you can see in the room. You're verified when enough classmates confirm you. You never prove your own presence, and a friend can carry your phone but can't make others see your face."

**Visual:** close-up of a phone in a student's hand showing a 3×3 grid of classmates, some ticked. On the next slide the camera pulls back and the screen slides sideways, like switching apps, to "Do you see Karim?".

---

## 10 · But what if they sit far away? (0:40)

**On screen**
- You can't verify someone you can't see
- ✗ The quiz may ask about someone **across the hall**
- ✗ Your answer is then a **guess**, not evidence

**Script**
> "But a random quiz has a problem. Imagine you're in the back row and your phone asks: do you see Karim? Karim is a tiny figure at the other end of the hall. Whatever you answer is a guess, not evidence."

**Visual:** POV from the back row. The phone in your hand asks "Do you see Karim?" while Karim is a tiny figure near the stage, with a red tag above him.

---

## 11 · The fix: Bluetooth (0:50)

**On screen**
- **The fix → Bluetooth** (big)
- Reconstruct who sits next to you, then only ask them.
- Phones hear nearby phones. Bluetooth only picks **who gets asked**: it can't prove presence, and a missing signal can't prove absence.

**Script**
> "So we use Bluetooth. Phones can hear nearby phones, so we only send your photo to your neighbours. Bluetooth never proves you're there, and a missing signal doesn't prove you're absent; it only chooses who gets asked."

**Visual:** the camera rises from the POV to an overhead view of one student's nearest neighbours lit, linked by light, with Bluetooth rings around them and a big 3D Bluetooth badge floating above.

---

## 11b · How one session works (1:00)

*Each box appears on click.*

**Visual:** the camera turns to the lecture-hall projection screen; the flowchart fades in on it (no text panel).

**On screen (flowchart, builds box by box like a projected slide; fades out when leaving)**
- *Start of semester:* everyone uploads a photo
- ① Open the app (start of class) → ② Phones hear each other (a short Bluetooth recording) → ③ Find who sits near you (on the server; slide 15 explains how)
- ④ Neighbours get your photo ("Do you see this person?") → ⑤ They answer: Yes · Not seen · Unsure → **m ≥ 3 and Y ≥ 2 ?** (m = reviewers, Y = Yes answers)
  - Yes → **Present ✓** (verified by classmates)
  - Not yet → another round, aimed at uncertain students → back to ④ (the report caps it at two rounds; say it orally if asked)
  - Still unclear at the end → **Instructor review** (never "absent" automatically)

**Source check:** decision rule, answer options, round cap and instructor review all match the midterm report (F3, F4, C8) and PROJECT_CONTEXT §4 ("Verified ⇔ m ≥ 3 ∧ Y ≥ 2 ∧ credibility check; otherwise pending → instructor review"). The credibility/diversity check is not shown on the slide; mention it if asked.

**Script**
> "Here's one full session. At the start of the semester, every student uploads a photo. In class, they open the app; phones advertise and scan over Bluetooth and upload what they hear. We reconstruct relative positions and get each student's proximity set. Then each student gets photos of their neighbours and answers yes, not seen, or unsure. If there are enough answers, you're marked present. If not, another round asks again, aimed at uncertain students, and anything still unclear goes to the instructor, never straight to absent."

---

## 12 · The catch: one Bluetooth signal is a bad ruler (1:15)

**On screen**
- Pilot in a Bechtel classroom: one phone broadcasts, a laptop listens at 19 seats
- ✓ The side neighbour was by far the loudest
- ✗ The seat directly behind ranked **15th of 19**
- ✗ Seats across the aisle sounded as close as seats 1 m away
- **Conclusion (bottom, large):** → One signal is a bad ruler

**Script**
> "Bluetooth only picks who gets asked; it's never the proof. But is it even good at that? In our pilot, one phone broadcast while we measured from 19 seats. The side neighbour stood out, but the person right behind ranked 15th, and the signal jumped around even when nothing moved. One reading on its own is unreliable. Every phone hears every other phone, though, so maybe all the readings together can rebuild the map."

**Visual:** 2D seat grid on the right (restyled pilot heatmap): each measured seat is a tile with its dBm value, brighter = stronger; the 4 real neighbours dashed; YOU in violet. Dimmed hall behind.

---

## 13 · So what's the fix? Use every link (1:00)

**On screen**
- So what's the fix? Use every connection.
1. **Everyone transmits and listens** at the same time
2. → a full **matrix of RSSI readings**: who hears whom, and how loud
3. **Reconstruct the class layout** from it, accurately enough
4. → **proximity sets**: ask the right classmates about you

**Script**
> "So what's the fix? If one link is unreliable, use all of them. Every phone transmits and listens at the same time, which gives a full matrix of signal strengths: who hears whom, and how loud. From that matrix we reconstruct the class layout, accurately enough to know who sits near whom, and that gives each student a proximity set of classmates to ask."

**Visual (4 clicks, one animation per click, then still):** starts in the 3D hall, then a panel on the right.
1. In the 3D lecture hall (same room as slides 1–12), six classmates light up and links arc between every pair of phones (no numbers yet).
2. On the click, a dBm reading pops up on each link, then the readings fly into a LaTeX-style matrix **R** (rows = listener, columns = transmitter); phones become the row/column labels.
3. The matrix folds into the reconstructed class layout: estimated positions (dashed = true seat), edges to each phone's loudest neighbours.
4. Proximity set: p₅ (violet) and its 3 closest classmates are highlighted: "ask p₂, p₃, p₆ about p₅". The step on the left lights up with each click.


---

## 13b · Constraints: what limits the design (1:00)

**On screen**
- Technical: ordinary phones only (no beacons, cameras or extra hardware) · BLE is noisy (phones differ more than distances do) · the OS limits us (a locked iPhone stops advertising, so the app stays open) · phones can lie (signal strengths can be faked, so Bluetooth only picks who gets asked, never proof)
- Non-technical: honest majority (most classmates must answer truthfully) · no phone, no penalty (a student without a working phone can't be marked absent) · data protection law (photos and readings fall under Lebanese Law No. 81/2018 [12]: purpose, retention and access must be defined)

**Script**
> "A few things limit the design. Technically: we only use ordinary phones, no beacons or cameras. Bluetooth is noisy; differences between phones are bigger than differences in distance. The operating system limits us too: a locked iPhone stops advertising, so the app has to stay open while we measure. And a phone could report fake signal strengths, which is why Bluetooth only decides who gets asked; it never counts as proof. On the non-technical side: the system needs most classmates to answer honestly. A student without a working phone can never be marked absent because of it. And students' photos and signal readings are personal data under Lebanese Law 81 of 2018, so purpose, retention and access have to be defined."

---

## 14 · The class test (1:00)

**On screen**
- We tested it in a real class
- → ALH lecture hall, Prof. Bazzi's class
- → Phones advertise their seat code (`ATT_B3`)
- → Each phone records everyone it hears for 10 s
- **35** phones that listened · **1,165** directed readings

**Script**
> "In Prof. Bazzi's class, every student's phone advertised its seat code using LightBlue or nRF Connect and recorded everyone it heard with BLE Sniffer. That gave us 1,165 readings of who heard whom and how loudly. The true seats were used only to check our answers, never as input."

**Visual:** the same 3D lecture hall, seen from the front (continuing from slide 13), pulled back to show the whole class on the right.

**⚠ TODO:** confirm the exact test date and the number of usable listener files (35?).

---

## 15 · Same distance, different phone, different signal (1:15)

**On screen**
- Same distance, different phone, different signal
- **±5 dB:** how much phones differ in average loudness (not noise over time) · **≈ 2×** distance error from a 5 dB offset alone · **59%** of all variation comes from the phones themselves
- ✗ A loud phone looks **close to everyone**; a deaf one looks far from everyone
- → Each phone has a fixed **transmit** and **receive offset**, so the model must include them

**Script**
> "When we looked at the data, the first surprise was the phones themselves. Average loudness differs by about five decibels from phone to phone, even at the same distance. That's big: at our path-loss rate, five decibels alone makes a phone look about twice as close or twice as far. More than half of all the variation comes from the phones, not from distance. A loud phone looks close to everyone. So each phone has its own transmit and receive offset, and our model has to include them."

**Visual:** the real class data: mean RSSI vs true distance for all 1,165 readings (log scale) with the log-distance fit line; readings at the same distance spread over ~30 dB. Stats and points on the right.

---

## 16 · The model: offsets included (1:30)

**On screen**

M<sub>ij</sub> = A − 10n·log<sub>10</sub>‖x<sub>i</sub> − x<sub>j</sub>‖ + t<sub>j</sub> + r<sub>i</sub> + ε<sub>ij</sub>

- M<sub>ij</sub>: signal phone i hears from phone j
- x<sub>i</sub>: unknown position of phone i
- t<sub>j</sub>: how loud phone j transmits
- r<sub>i</sub>: how well phone i listens
- ε<sub>ij</sub>: noise from bodies, posture and reflections
- Goal: find every x<sub>i</sub> in a unit square, relative positions only.

**Script**
> "So each reading is a distance effect, plus how loud the sender is, plus how sensitive the listener is, plus noise. Only relative positions matter, so we normalize the map to a unit square."

**Visual:** no 3D graphics; the equation full width in LaTeX-style type, with a 3×2 legend below and the goal line.

---

## 17 · What we tried (1:00)

**On screen**
- Best of each family, on the same data
- Ranked list, one row per family (family · best algorithm · witness quality):
  - **MLE · MLE + offsets · 93%** (highlighted)
  - Stress & graph · Weighted MDS · 88%
  - Convex SDP · SDP + offsets · 87%
  - Metric embedding · Min-distortion SDP · 86%
  - Baseline · Loudest signal · 81%
  - Spectral · Diffusion map · 64%

**Script**
> "We re-implemented every major family of localization algorithm and scored them on the same class data. Here is the best of each. Spectral methods do poorly, the loudest-signal baseline already gets 81%, and maximum likelihood with per-phone offsets wins at 93%."

**Visual:** ranked list on the left; behind it the 3D skyline with only the winning MLE tower lit (others dimmed, no labels). The next slide zooms into that tower.

---

## 18 · Result: witness quality (1:45)

**On screen**
- **93%** · Witness quality
- of the 5 classmates who get your picture are among your nearest
- **Metric:** a pick counts if it sits **within 1 m** of your actual 5 closest classmates (≈ two seats)
- *If asked (precise definition):* for each student, a pick is good if its true distance ≤ (true distance to their 5th-closest classmate) + 1 m. 93% = the share of good picks among each student's 5, averaged over all students. It is not "all 5 correct for every student".

**Script**
> "We don't ask whether a witness is close in absolute terms. We ask whether they're nearly as close as the best witnesses that student could have had. If you sit alone, nobody is close, so we don't punish the algorithm for that. With offsets modelled, 93% of the witnesses we pick qualify."

**Backup numbers for Q&A:**
- Closest true phone among the top 3: MLE 34/38, loudest 29/38, weighted MDS 29/38.
- MLE beats both other methods on witness quality with paired 95% bootstrap intervals that exclude zero:
  - vs loudest: +13 pts [+8, +18]
  - vs weighted MDS + offsets: +7 pts [+2, +12]
- Seat geometry assumed: 0.5 m between seats, 0.8 m between rows, no aisles modelled. **⚠ TODO:** measure the real spacing.

---

## 19 · Where the work sits (1:15)

**On screen** (2×2 quadrant chart)
- x axis: verifies the device → verifies the person; y axis: needs hardware or effort → silent, ordinary phones
- Top-left: Phone network localization (Virtual Compass [9], Clark et al. [10]); Device location proofs (APPLAUS [1], Khan et al. [2], LINK [3], ProLoc [4])
- Bottom-left: RSS localization, unknown transmit power, needs fixed anchors [11]
- Bottom-right: Social authentication [7, 8]; Biometrics (cameras, face scans); In-person proof of personhood (Encointer [5], pseudonym parties [6])
- Top-right (highlighted): **This project**, classmates + Bluetooth

**Script**
> "Device proofs verify phones, not people. Meetup and social-authentication protocols verify people, but they need deliberate interaction. The closest localization work, Clark et al. 2020, maps phones from Bluetooth without anchors, but it averages the two directions of each link and doesn't model each phone's own offsets. We didn't find any work that combines all four."

**Novelty notes for Q&A** (from our literature check):
- Clark et al. 2020 (arXiv 2007.10162) is anchorless and gives 2D coordinates per phone. It uses SDP, MDS, Isomap, LLE and a spring model. It makes the readings symmetric by averaging, has no per-device offsets, and lists device differences as future work. Its real data is 11 devices in a parking lot; the rest is simulation.
- WSN papers with "unknown transmit power" (e.g. Vaghefi et al. 2012) jointly estimate transmit power and position, but they need anchors, model no receive offset, and are simulation-only.
- Wording to use: "we did not find" rather than "we are the first".

---

## 20 · How to get higher accuracy (1:30)

**On screen**
- How to get higher accuracy
- Chart: witness quality vs recording time per phone. Measured (solid): 2.5 s 82%, 5 s 88%, 10 s 93%. Projected (dashed): 30 s 96.8%, 1 min 98.0%, 2 min 98.8%.
- ✓ Conducted a follow-up test with **6 phones**
- → Recorded from **2.5 s up to 2 min** to see how each phone's offset settles
- → Offset variability drops from **4.5 dB** to **0.7 dB**
- → Fed into the class data to **project accuracy** for longer windows

**Script**
> "How do we push accuracy higher? We conducted a follow-up test with six phones and recorded them from 2.5 seconds up to two minutes, to see how each phone's offset settles over time. The offset variability drops from 4.5 dB to 0.7 dB. Feeding that back into the class data gives the curve: 82, 88, 93 percent measured, and about 97 percent at 30 seconds and 99 at two minutes projected."

**Backup (if asked)**
- Projection model (diminishing error): Â(t) = 100 − 7·(10/t)^0.7, fitted to the measured points.
- Offset uncertainty (SD) by window: 2.5 s 4.5 dB · 5 s 3.5 dB (−22%) · 10 s 2.5 dB (−44%) · 30 s 1.4 dB (−69%) · 60 s 1.0 dB (−78%) · 120 s 0.7 dB (−84%).

**Visual:** no 3D graphics; the projection chart on the left, points on the right.

---

## 21 · Making the quiz hard to cheat (1:15)

**On screen**
- Making the quiz hard to cheat
- Three cards, titles only (explain orally): **Decoys, announced** · **Clique detection** · **Adaptive questions**

**Script**
> "Bluetooth tells us who to ask. The next question is how to stop people from gaming the quiz. We brainstormed three ideas. First, decoys: some photos are of students we know are absent, and we tell everyone decoys exist, so saying yes to everyone is a losing strategy. Second, clique detection: over time we learn who always sits together and vouches for each other, and we ask independent classmates instead. Third, adaptive questioning: each round focuses on the students we're least sure about and picks reviewers with a different vantage point, using Bayesian task allocation. These are designed, not yet built; the algorithms and testing are next semester's work."

**Visual:** the classmate network, with one red outsider who isn't confirmed.

---

## 22 · Spring plan (1:00)

**On screen:** a Gantt chart, Feb–May:
- Second class test: longer recordings + calibration
- Adaptive Bayesian questions
- Build the app: Bluetooth + photo quiz
- Recognition and collusion trials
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

**Visual:** a large Gantt chart fills the lower half of the slide (Feb–May); the 3D road with milestones runs above it.

---

## 23 · Thank you (0:20)

**On screen**
- Big "Thank you"
- A student in the hall holding the quiz phone: "Question 1 of 1 · **Questions?**", buttons **I see the vision** / **I don't see it** (the first one gets tapped)

**Script**
> "Thank you. We're happy to take your questions."

---

## Open items

- [ ] Slide 19: literature slide required by the template? If not, move to backup.
- [ ] Slide 8: add missing variations (Joey, Tatiana).
- [ ] Slide 14: exact test date and listener count.
- [ ] Slide 18: measure real seat and row spacing, then rerun the metrics.
- [ ] Slide 20: confirm the "~160 unknowns" framing.
- [ ] Timing: slide budgets add up to ~23 min. Trim (e.g. move slide 21 to backup, shorten 16–17).
- [ ] Decide who presents which slides.
- [ ] Unsure button: keep or drop (not shown for now).
