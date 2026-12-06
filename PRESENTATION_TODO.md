# Final presentation: to-do before Tuesday 8 Dec

Collected by Tatiana on 6 Dec while finishing the final report (now on `main`, `final-report/FYP_Final_Report.pdf`).
The slides must match the report: the committee includes Prof. Bazzi, who grades the report.
Tick items as you do them and put your name next to the ones you take.

## 1. Logistics (confirm first)
- [ ] **Time slot.** `course/README.md` says Tue 8 Dec, 11:00–11:25, Bechtel 202 (session 4: Chehab, Elhajj, Bazzi), but the Moodle item is titled "Presentation Schedule – Tuesday Dec. 08 at 9:00/9:30 am". Open the schedule PDF on Moodle (General section) and confirm.
- [ ] **Length.** The slide budgets add up to about 23 min; the limit is 18 min (template). Cut about 5 min.
- [ ] **Who presents what.** Every member presents and is graded individually (15% of the grade: half knowledge, half delivery). Split the slides and rehearse with a timer.

## 2. Missing slides required by the template and rubric
The template (`course/templates/Presentation_Template_18min.pdf`) gives these sections time, and the rubric grades "problem, specs, constraints and research" (15%). The deck has none of them yet.
- [ ] **Specs & deliverables (1:30).** Use report Table 3.2: the requirements R1–R16, grouped. Show what the fall met: R1 witness quality 93% (target ≥90%), R2 closest neighbour 34/38 = 89% (target ≥80%), R3 no anchors or room layout, R4 10 s collection, R5 no added hardware, R6 only seat codes advertised. R7–R16 are for spring.
- [ ] **Constraints (1:30).** Use report Tables 4.1 and 4.2. They must be quantified (rubric example: "under 1 ms", not "fast"). For example: per-phone offsets explain 59% of the variance; ≤60 s collection; ≤1 min of lecture time; no hardware purchase; privacy, ethics and IRB approval.
- [ ] **Standards (0:30).** Report Table 4.3: Bluetooth Core Spec, RFC 9110 (HTTP), ISO/IEC 29100 (privacy), ISO/IEC 27001, ISO/IEC/IEEE 29148 (requirements), Law 81/2018, IEEE C95.1 (RF safety), WCAG 2.2 (accessibility).
- [ ] **Slide 19, related work.** The template has "Gap & our position (1:00)", so keep this slide rather than moving it to backup (closes that open item).

## 3. Slides to update so they match the report
- [ ] **Slide 19 (novelty wording changed).** Do NOT say we invented anchor-free mapping or per-phone offsets. Say: "Per-device calibration and anchor-free mapping each have precedents; our contribution is combining them for phone-to-phone Bluetooth, measured on a real classroom, and using the map to choose human witnesses." Add rows or Q&A notes for:
  - **Whitehouse & Culler 2002**: separate transmitter and receiver calibration terms (sensor motes). This is the precedent for our t_j + r_i.
  - **Sonoloc (MobiSys 2018)**: anchor-free phone map of a 180-seat lecture hall, but using audio chirps. Ours is silent and radio-only.
  - **Classroom BLE attendance (Puckdeevongs 2020, Bala 2026, Simas 2024)**: need installed beacons; they prove the phone, not the person; Bala gets the exact workstation only ~41% of the time even with beacons.
  - **Grade et al. 2022**: Bluetooth peer witnesses with "witness decay"; devices, not human recognition.
  - Google/Apple exposure notification: fixed per-phone-model calibration tables.
- [ ] **Slide 14 (numbers).** 13 Nov, ALH, 39 phones advertised, 35 listener files, 1,165 directed readings, 38 phones with a real neighbour within 1 m.
- [ ] **Slide 18 (result).** Use the report's numbers: 93% vs 87% (weighted MDS + offsets) vs 81% (loudest signal); 34/38 closest-in-top-3; map RMS error 1.59 m. New figures are ready in `final-report/figures/`:
  - `alh_mle_map.png`: the final reconstructed map of ALH (left block within a metre, sparse right side pulled to the centre).
  - `alh_witness_example.png`: student C8. The loudest phone is C17, 4.5 m away; the loudest rule finds 1 of the 5 true neighbours, MLE finds 3 of 5. Very easy to explain.
  - `alh_setup.png`: who sat where in the class test.
- [ ] **Slide 20 (offsets).** "Offsets don't change over time" is fine: offsets come from the phone's hardware, and the literature treats them as fixed (Google/Apple keep one calibration table per phone model; Whitehouse & Culler calibrate each device once). What varies is the error: phone position and orientation, bodies, reflections, noise. Cite this rather than our data (we have one session); the spring test confirms it for our phones. Nuance for Q&A: a fitted offset can also absorb a consistent placement effect (case, phone flat on the desk), which can change between sessions. The "~160 unknowns" open item still needs checking (78 coordinates + 78 offsets + A + n assumes a receive offset for all 39 phones, but only 35 recorded).
- [ ] **Slide 21 (cheating).** Add one line that is a strong answer to security questions: tampering with Bluetooth (relaying a friend's ID) only changes *who gets asked*; classmates still have to *see* the person. Also: we never reward students for agreeing with each other (agreement rewards make collusion profitable).
- [ ] **Slide 22 (spring plan).** Match report Appendix B and the conclusion:
  - fix the method in advance and test it once on the second class test (choosing the best of 20 methods on one session favours the winner);
  - find out whether the noise varies over time or is fixed per link, and whether phone offsets stay the same between sessions;
  - choose witnesses from the map's uncertainty, not a single best map;
  - IRB approval before the recognition and collusion trials (gate);
  - bounding false acceptance at ≤1% needs about 300 independent attack attempts with zero false accepts.
- [ ] **Slide 12 visual.** MSFEA criticised the mid-report heatmap for saying "your seat" / "YOU". The deck note still says "YOU in violet"; use "Broadcaster" as in the redrawn report figure (Fig. 5.1).

## 4. Q&A preparation (backup slides or notes)
- [ ] **"Is this novel?"** Use the combination wording above. Know Whitehouse & Culler, Sonoloc and Clark et al. 2020 by name.
- [ ] **Privacy and ethics** (the main gap MSFEA flagged in the mid-report). Report Section 3.5:
  - data kept pseudonymized until the end of the course (needed for clique detection and algorithm refinement), then deleted or anonymized with consent (R14);
  - Lebanese Law 81/2018 and ISO/IEC 29100; AUB IRB approval and written consent before the spring trials;
  - reviewers see only assigned photos (≤18 per session); no one sees others' answers.
- [ ] **"Why not Bluetooth Channel Sounding or UWB?"** More precise, but in 2026 only on a few phones (Pixel 9/10, iPhone 17 family) and mainly phone-to-accessory. Planned as a small ground-truth sub-study, not the main system.
- [ ] **"Only one session?"** Yes, and the report says so. The spring test is the independent check.
- [ ] **"What if friends cover for each other?"** Decoys known to be absent, clique detection over sessions, witnesses picked at random among nearby classmates, instructor review for anything uncertain; never auto-absent.

## 5. Other loose ends
- [ ] Minutes for the week of 2–7 Nov: Moodle minutes slot 6 has Chris's progress report instead. Was there a meeting that week? Send details to Tatiana if so.
- [ ] Missing weekly progress reports (Joey: 3 and 9 not uploaded; Tatiana: one forgotten). Ask the coordinator whether late uploads are accepted.
