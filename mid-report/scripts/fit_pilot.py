"""Fit RSSI = A - 10 n log10(d) to the round 1 pilot (19 Oct 2026).

Usage: python scripts/fit_pilot.py [seat_m] [row_m]   (defaults 0.5 0.5)
Geometry: broadcaster at 4R2. Two blocks of three seats, seat centers seat_m apart,
rows row_m apart, 1.5 m between the centers of the two aisle seats (L1 and R1).
CSV labels: "map xLy" = heatmap seat xRy (right block); "aisle xRy" = heatmap seat xLy (left block).
Uses the avg_rssi column (mean of the 10 s of readings per seat).
"""
import csv, math, re, sys
import numpy as np
from scipy import stats

s = float(sys.argv[1]) if len(sys.argv) > 1 else 0.5
r = float(sys.argv[2]) if len(sys.argv) > 2 else 0.5
gap = 1.5
rows = list(csv.DictReader(open("data/pilot_round1_readings.csv")))
bx, by = gap + s, 4 * r
D, P = [], []
for x in rows:
    kind, row, _, col = re.match(r"(map|aisle) (\d)([LR])(\d)", x["label"]).groups()
    row, col = int(row), int(col)
    px = gap + (col - 1) * s if kind == "map" else -(col - 1) * s
    D.append(math.hypot(px - bx, row * r - by)); P.append(float(x["avg_rssi"]))
D, P = np.array(D), np.array(P)
slope, A, *_ = stats.linregress(np.log10(D), P)
n = -slope / 10
rms = math.sqrt(np.mean((P - (A + slope * np.log10(D))) ** 2))
rho = stats.spearmanr(-D, P).correlation
print(f"seat {s} m, row {r} m: n = {n:.2f}, A = {A:.1f} dBm, RMS miss = {rms:.1f} dB, "
      f"rank correlation = {rho:.2f}, 4 dB miss = distance x{10 ** (4 / (10 * n)):.2f}")
