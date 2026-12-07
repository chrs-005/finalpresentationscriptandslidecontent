# Presentation script — lightly cleaned (v1)

> Based on [SCRIPT_original.md](SCRIPT_original.md). Same content and voice. Changes: slide markers, fixed slips and names, numbers made to match the slides, plus one or two sentences for slides the draft skipped (10, 11, 16), marked *(added)*. Edit freely.
>
> Speakers: **C** = Christophe, **T** = Tatiana, **J** = Joey. Split the rest as you like.

---

**Slide 1 · Title**
Hello! We present to you our final year project on privacy-preserving presence verification.

**Slide 2 · Team**
C: I'm Christophe Chabab. — T: I'm Tatiana. — J: And I'm Joey.
We're all fourth-year CSE students with a concentration in AI and data science, advised by Prof. Louay Bazzi.

**Slide 3 · Roll call**
So, how would you take attendance in a 200-seat hall? Roll call worked in high school, but not in college: at 5 seconds per name, 200 students take about 17 minutes of your lecture. The process can't be sequential. It needs to be parallelized.

**Slide 4 · Parallel, but transferable**
The usual parallel ideas: sign an attendance sheet, tap your AUB ID at the door, or scan a QR code. They're all parallel, but they're all transferable: you can sign the sheet for a friend, tap his ID for him, or send him the QR code.

**Slide 5 · Where the idea started**
The idea started with Prof. Bazzi's EECE 331 attendance form. You scan a QR code in class, and the form asks which seats around you are occupied. Every seat gets checked by several neighbours, so with enough redundancy the answers combine into one seat map.
It's non-transferable: to fake your presence, you'd need several neighbours, sitting in exactly the right spots, to collude. That's too much.
*(click)* But it proves presence, not identity: it shows a seat is taken, not who is in it.

**Slide 6 · Biometrics**
The obvious way to get identity is biometrics. It proves who you are, and it's non-transferable: your friend can't bring your face. But it's invasive. Fingerprints, face recognition and cameras in class are not what we're looking for.

**Slide 7 · Social identity**
So we use social identity: from the first day you step into a place, the people around you get to know you. Classmates recognize classmates.
We need a protocol that is parallel, non-transferable, non-invasive, non-disruptive (no standing, speaking or gestures), and works with any seating.

**Slide 8 · What we tried**
A student raises a hand and a partner reads their number: too disruptive. Visual codes or live gestures: disruptive, and a code can be passed to a friend. Naming who sits near you: in university you often don't know your neighbours, so it fails "any seating". Pairs confirming each other: friends cover for each other.

**Slide 9 · Our solution: a photo quiz**
Our solution: a photo quiz. During class, each student gets a short quiz on their phone showing a few classmates' profile pictures. Students upload their photo willingly at the start; they want their attendance, so privacy isn't a big concern. They tap the ones they can see in the room, and you're verified once enough classmates confirm you, above a set threshold.

**Slide 10 · But what if they sit far away?**
But what if the quiz asks about someone across the hall? You can't verify someone you can't see, so your answer becomes a guess, not evidence. *(added)*

**Slide 11 · The fix: Bluetooth**
The fix is Bluetooth: reconstruct who sits next to you, then only ask them. Bluetooth only decides who gets asked; it never proves presence on its own. *(added)*

**Slide 12 · But one signal is a bad ruler**
Our first pilot was in a Bechtel classroom: one phone broadcasts, and a laptop listens from 19 seats. The values are all over the place. The side neighbour was the loudest at −28 dBm, but the seat directly behind, just as close, ranked 15th of 19. Seats across the aisle sounded as close as seats one metre away. One reading on its own can't tell you who is close, but all the readings together might.

**Slide 13 · So use every link**
So we use every connection. Everyone transmits and listens at the same time, which gives a full matrix of RSSI readings: who hears whom, and how loud. From it we reconstruct the class layout accurately enough, and from those relative positions we get each student's proximity set: the classmates to ask about them.

**Slide 14 · We tested it in a real class**
Prof. Bazzi let us test it live in one of his EECE 331 classes in ALH. Everyone downloaded our app, which advertised their seat code, and each phone recorded everyone it heard for 10 seconds. They then uploaded what they received, and that gave us 35 phones and 1,165 directed readings to test algorithms on.

**Slide 15 · Same distance, different phone, different signal**
The first surprise: 59% of the spread comes from the phones themselves. Phones differ by about ±5 dB in loudness, and 5 dB is a lot: it's roughly a factor of two in distance. So a loud phone looks close to everyone. Each phone has its own transmit and receive offset. The good news is that these offsets are fixed, so we can put them in the model.

**Slide 16 · The model**
The model says the measured signal M_ij falls with the log of the distance between phones i and j. On top of that come the transmit offset t_j and the receive offset r_i, the fixed per-phone quirks we just saw. Everything else (bodies, posture, reflections, small movements) is the noise term ε. *(lightly reworded)*

**Slide 17 · Best of each family**
We tested many algorithm families on the same data. We first settled on weighted MDS, then found that maximum likelihood works best when it estimates the per-phone offsets together with the positions. Most methods first convert RSSI readings into distances and then distances into positions; that first step throws the offsets away, so the map suffers. Estimating offsets and positions jointly fixes that.

**Slide 18 · 93%**
That gives 93%: of the 5 classmates who get your picture, 93% are among your nearest. Our metric: a pick counts if it sits at most 1 metre farther from you than your 5 closest classmates, about two seats.

**Slide 19 · What exists, and what we add**
Compared to the literature, our project ticks all four boxes, which no other work does. In particular, none of them model per-phone offsets: they mostly work with beacons, anchors or fixed stations rather than a room full of ordinary phones.

**Slide 20 · How to get higher accuracy**
To get higher accuracy, we hypothesized that longer recordings would help. To test this without redoing a whole class test, we ran a follow-up with 6 phones and recorded from 2.5 seconds up to 2 minutes, to see how each phone's offset settles. The offset variability drops from 4.5 dB to 0.7 dB. Projecting that onto our class data, accuracy keeps rising with longer recordings: about 97% at 30 seconds and 99% at 2 minutes.

**Slide 21 · Making the quiz hard to cheat**
For the quiz itself, a few ideas that will be the focus of next semester:
- **Decoys, announced:** some photos are of students known to be absent. Because everyone knows decoys exist, answering "yes" to everyone gets you caught.
- **Clique detection:** over time we learn who sits with whom and who vouches for whom, so we ask independent classmates instead of the same friends.
- **Adaptive questions:** when we're unsure about someone, Bayesian allocation picks the next questions that give us the most information.

**Slide 22 · Next semester**
Here's the plan for next semester. February: a second class test with longer recordings and calibration. Then the adaptive Bayesian questions, then building the final app, then recognition and collusion trials, and the last month for the final report.

**Slide 23 · Thank you**
Thank you! We're happy to take your questions.
