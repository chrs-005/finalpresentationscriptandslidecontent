# FYP: testing the literature algorithms (2026-11-30)

Question: do the algorithms from the literature review beat the ALH winner (weighted MDS + phone offsets)?

## Short answer
- Real ALH data (39 sender seats, 35 listener files, 1,165 directed pairs; 38 phones with a real neighbour):
  closest true phone among 3 picks: loudest-3 76%, weighted MDS + offsets 76%, weighted MDS + outlier reweighting 79%,
  maximum-likelihood fit with per-phone send/listen offsets 87-89% (Gaussian, Student-t, robust, blocked-link mixture).
- Gain is about 10-13 points but the 95% bootstrap intervals start at about 0 (38 phones). Suggestive, not proven.
- My copy of weighted MDS scores 74-79%, not the deck's 83%: it is unstable (non-convex), and my setup differs
  (39 vs 42 phones, 1,165 vs 1,134 pairs, assumed seat geometry). Share the deck's code to settle it.
- Simulation (200 fake classes): offset MLE beat weighted MDS by 6-11 points, but the simulator is easier than the real class
  (loudest-3 = 88% there vs 76% real), so do not quote simulated numbers as real accuracy.

## Assumptions to check
- Seat geometry: x = 0.5 m x seat number, y = 0.8 m x row letter (A=0); aisles not modelled. Real neighbour = under 1.0 m.
- Each listener's seat = the sender code missing from its file, resolved by geometric fit + one-to-one matching (no Microsoft Form used).
  Close calls: G1, C1, E5, A11. Listener-only phones with no sender code are dropped.
- Per-pair value = mean RSSI in 08:10-08:11 window (whole file for the 4 off-window phones).
- Not tested: SDP relaxation, belief propagation, ordinal MDS, held-out-likelihood noise checks.

## Contents
- code/: load.py, build.py (parse + seat matching), real.py (methods on real data), diag.py (weighted-MDS diagnostics),
  bench.py (simulation + all method implementations). Put the Drive CSVs in raw/ next to load.py; real.py imports bench.py.
- results/: real-data runs (33 and 35 listener files), weighted-MDS diagnostics, simulation logs.
- data/: pairwise_rssi_mean_dbm.csv (rows = listener seat, columns = sender seat), listener_file_to_seat.csv.
