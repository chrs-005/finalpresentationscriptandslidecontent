# Presentation script (edited)

> Exported from the shared script doc on 8 Dec. Based on [SCRIPT_cleaned.md](SCRIPT_cleaned.md), with the team's edits. Sections marked *(added)* were written to match new slides.
>
> Speakers: **C** = Christophe, **T** = Tatiana, **J** = Joey.

---

**Slide 1 · Title**
**C** Hello! We present to you our final year project on privacy-preserving presence verification.

**Slide 2 · Team**
**C**: I'm Christophe. — **T**: I'm Tatiana. — **J**: And I'm Joey.
**C** We're all fourth-year CSE students with a concentration in AI and data science, advised by Prof. Louay Bazzi.

**Slide 3 · Outline**
**C** Here's our plan. We start with the problem and what a good solution needs. Then our specifications and constraints, and the designs we tried and dropped. Next, our method and how we tested it in a real class. We place it in the literature, and end with next semester's plan.

**Slide 4 · Roll call**
**T** So, how would you take attendance in a 200-seat hall? Roll call worked in high school, but not in college: at 5 seconds per name, 200 students take about 17 minutes of your lecture. The process can't be sequential. It needs to be parallelized.

**Slide 5 · Parallel, but transferable**
**J** The usual parallel ideas are sign an attendance sheet, or scan a QR code. But they're all transferable: when we say transferable, we mean that they can be done on the behalf of someone else: for example my friend could sign an attendance sheet on my behalf.  Many of you have already struggled with this issue...

**Slide 6 · Where the idea started**
**C** The idea started with Prof. Bazzi's 331 attendance form. You scan a QR code in class. The form asks which seats around you are taken. Every seat is checked by several neighbours. The redundancy of answers allow to build one seat map.
So in order to fake your presence, you'd need several neighbours, in exactly the right seats, to lie for you.
*(click)* But even if we overlooked that, this would prove presence, not identity. It shows a seat is taken, not who is in it.
Anyone could sit there and answer for you.

**Slide 7 · Biometrics**
**T** The obvious way to get identity is biometrics. It proves who you are, and it's non-transferable: your friend can't bring your face. But it's invasive. Fingerprints, face recognition and cameras in class are not what we're looking for.

**Slide 8 · Social identity**
**J** So, we opted for social identity: instead of computer recognition, we rely on human recognition AKA classmates recognize classmates. This does not violate our non invasive constraint.
We need a protocol that is parallel, non-transferable, non-invasive, non-disruptive (no standing, speaking or gestures), and universal. Our protocol should work with no prior knowledge of the classroom layout.

**Slide 9 · What we tried**
**C** Here are some methods we explored. Besides computer vision which we already framed as invasive, we explored live gestures , visual codes and puzzles but they are too disruptive. Naming who sits near you: in university you often don't know your neighbors. Pairs confirming each other: friends cover for each other. Our solution checks all the boxes, it is...

**Slide 10 · Our solution: a photo quiz**
**T** A photo quiz. Students upload a profile photo at the start of the semester which does not violate our privacy constraint because their face is not fed to an algorithm. During class, each student gets a short quiz on their phone showing a few classmates' profile pictures. They tap the ones they can see in the room, and a student is verified when enough classmates confirm their presence.

**Slide 11 · But what if they sit far away?**
**J** But what if the quiz asks about someone across the hall? You can't verify someone you can't see, so your answer becomes a guess, not evidence.

**Slide 12 · Thue fix: Bluetooth**
**J** The fix is using Bluetooth to localize the students and reconstruct who sits next to whom. That way, students will only be asked to identify their neighbors, whose faces they can clearly see. A good system doesn't ask people to be perfect; it asks them only what they can answer well.

**Slide 13 · How one session works**
**T** Here's one full session. At the start of the semester, every student uploads a photo. *(click)* In class, everyone opens the app. *(click)* The phones hear each other over a short Bluetooth recording. *(click)* On our server, we find who sits near whom. *(click)* Then your neighbours get your photo and are asked: do you see this person? *(click)* They answer yes, not seen, or unsure. *(click)* If at least three classmates answered and at least two said yes, you're marked present. *(click)* If not, we run another round, aimed at the students we're unsure about. *(click)* Anything still unclear goes to the instructor. Nobody is ever marked absent automatically. *(added)*

**Slide 14 · Pilot**
**C** Our first pilot test was in a Bechtel classroom: one phone broadcasts from 19 different seats, and a laptop listens. The values are all over the place. The side neighbour was the loudest at minus 28 dbm, but the seat directly behind, just as close, ranked 15th of 19. Seats across the aisle sounded as close as seats one metre away. One reading on its own can't tell you who is close, but all the readings together might.

**Slide 15 · So use every link**
**T** To overcome the noisiness of BLE, we AGAIN rely on redundancy. Students open the application in which they uploaded their profile picture and start the attendance protocol: all phones transmit and listen at the same time, which gives a full matrix of Received signal strength indicators (RSSI). Each matrix entry Mij expresses how phone j is heard by phone i. From this matrix we reconstruct the class layout by estimating the phone's normalized relative coordinates. We can thus deduct which classmates to ask about a specific student.

**Slide 16 · Constraints**
**J** A few things limit our design. On the technical side: we only use ordinary phones, no beacons, cameras or extra hardware. Bluetooth is noisy: phones differ from each other more than distances do. The operating system limits us too: a locked iPhone stops advertising, so the app has to stay open while we measure. And a phone could report fake signal strengths, which is why Bluetooth only decides who gets asked. It never counts as proof.
On the non-technical side: the system needs most classmates to answer honestly. A student without a working phone can never be marked absent because of it. And students' photos and signal readings are personal data under Lebanese Law 81 of 2018, so we define why we collect them, who sees them and how long we keep them: photos are shown only to the classmates assigned to review them, and once the course ends, the data is deleted or anonymized. Before we run any trials with real students next semester, we'll submit our protocol to AUB's Institutional Review Board, and every participant will give written consent. *(added)*

**Slide 17 · We tested it in a real class**
**J** Prof. Bazzi generously let us test it live in one of his EECE 331 classes in ALH. Everyone downloaded Bluetooth broadcasting apps, which advertised their seat code, and each phone recorded everyone it heard for 10 seconds. They then uploaded Bluetooth RSSI readings they received, and that gave us 35 phones and 1,165 directed readings to test algorithms on. When we analyzed the results, our goal was to find the algorithm that would reconstruct the proximity sets most accurately against the ground truth (seat codes).

**Slide 18 · Same distance, different phone, different signal**
**C** The first surprise: on the same distance, different phones sensed different signal strengths. In fact, 59% of the spread comes from the phones themselves. Phones differ by about ±5 dB in loudness, and 5 dB is a lot: it's roughly a factor of 2x the distance. So a loud phone looks close to everyone. Each phone has its own transmit and receive offset. The good news is that these offsets are fixed, they can be modelized and learned.

**Slide 19 · The model**
**T** The model says the measured signal M_ij is proportional to the log of the distance between phones i and j. On top of that come the phone offsets we just discussed: the transmit offset t_j of phone j and the receive offset r_i of phone i. Everything else (bodies, posture, reflections, small movements) is the noise term ε, which is variable.

**Slide 20 · Best of each family**
**C** We tested many algorithm families on the same data. We first settled on weighted MDS, then found that maximum likelihood works best when it estimates the per-phone offsets together with the positions. Most methods first convert RSSI readings into distances and then distances into positions; that first step throws the offsets away, so the map loses the accuracy due to this lossy conversion. Estimating offsets and positions jointly fixes that.

**Slide 21 · 93%**
**J** With MLE, 93% of the 5 classmates who get your picture are among your nearest. The metric we used: a pick counts if it sits within 1 meter farther from you than your 5 closest classmates. We chose this metric because it translates directly into who can see a student's face.

**Slide 22 · Where the work sits**
**J** So where does our work sit compared to the literature? On this chart, the horizontal axis asks whether a method verifies the device or the actual person. The vertical axis asks whether it needs extra hardware or effort, or runs silently on ordinary phones.
On the left are methods that verify the device. Phone network localization, like Virtual Compass and Clark et al., maps phones to each other over Bluetooth with no anchors. Device location proofs, like APPLAUS and ProLoc, prove where a phone is. Both run on ordinary phones, but they check the phone, not who is holding it: I can just hand my phone to a friend. Lower down, RSS localization with unknown transmit power also needs fixed anchors installed in the room.
On the right are methods that verify the person, but at a cost. Social authentication needs trustees to vouch for you on request, proof-of-personhood meetups make you show up somewhere, and biometrics need cameras or face scans.
Our project sits in the top right: classmates verify the person, and Bluetooth runs silently on ordinary phones. The closest work, Clark et al., doesn't model each phone's own offsets, which we saw on slide 18. We didn't find any other work in that corner.

**Slide 23 · How to get higher accuracy**
**T** Our intuition was that longer broadcast session times would improve accuracy by allowing phone offsets to stabilize. To test this without redoing a whole class test, we ran a follow-up with 6 phones and recorded from 2.5 seconds up to 2 minutes, to see how each phone's offset settles. The offset variability drops from 4.5 dB to 0.7 dB. Projecting that onto our class data, accuracy keeps rising with longer recordings: about 97% at 30 seconds and 99% at 2 minutes.

**Slide 24 · Making the quiz hard to cheat**
**C** This concludes our reconstruction step, which was our main focus this semester, but we still didn't tackle the behavioral part. We brainstormed a few ideas that will be the focus of next semester:
- **Decoys:** some photos are of students whose bluetooth signal was not detected at all -> absent. Because everyone knows decoys exist, there is an incentive to not answer yes to everything: you can get caught.
- **Clique detection:** over time we learn who sits with whom and who vouches for whom, so we ask independent classmates instead of the same friends.
- **Adaptive questions:** when we're unsure about someone, Bayesian allocation picks the next questions that give us the most information.

**Slide 25 · Next semester**
**J** Here's the plan for next semester. February: a second class test with longer recordings and calibration. Then the develop the protocol and distribution for the adaptive Bayesian questions, then building the final app, then recognition and collusion trials, and the last month for the final report.

**Slide 26 · Thank you**
Thank you! We're happy to take your questions.
