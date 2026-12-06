import sys, pandas as pd, matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle
from matplotlib import cm, colors
d = pd.read_csv(sys.argv[1])
vals = {}
for _, r in d.iterrows():
    lab = r.label.split()[1]                      # e.g. 2L1 or 4R1
    row, side, col = lab[0], lab[1], lab[2]
    side = {"L": "R", "R": "L"}[side]             # report labelling: broadcaster block = R
    v = list(map(int, str(r.all_rssi).split()))
    vals[f"{row}{side}{col}"] = (r.avg_rssi, min(v), max(v))
norm = colors.Normalize(-55, -25); cmap = cm.Blues
fig, ax = plt.subplots(figsize=(10, 8.2))
W, H, gap = 1.0, 1.0, 0.9
neigh = {"3R2", "4R1", "4R3", "5R2"}
for ri, row in enumerate("23456"):
    y = -ri * 1.1
    for side, x0 in (("L", 0.0), ("R", 3 * 1.1 + gap)):
        cols = ["3", "2", "1"] if side == "L" else ["1", "2", "3"]
        for ci, c in enumerate(cols):
            x = x0 + ci * 1.1; seat = f"{row}{side}{c}"
            if seat == "4R2":
                ax.add_patch(Rectangle((x, y), W, H, fc="#eeeeea", ec="#cccccc"))
                ax.text(x + .5, y + .55, "Broad-\ncaster", ha="center", va="center", fontsize=13, weight="bold")
                ax.text(x + .5, y + .15, seat, ha="center", fontsize=11)
            elif seat in vals:
                a, lo, hi = vals[seat]; fc = cmap(norm(a))
                tc = "white" if a > -36 else "#111111"
                ax.add_patch(Rectangle((x, y), W, H, fc=fc, ec="white", lw=2))
                ax.text(x + .5, y + .66, f"{a:.0f}", ha="center", va="center", fontsize=19, weight="bold", color=tc)
                ax.text(x + .5, y + .38, seat, ha="center", va="center", fontsize=12, weight="bold", color=tc)
                ax.text(x + .5, y + .14, f"{lo} to {hi}", ha="center", va="center", fontsize=10.5, color=tc)
            else:
                ax.add_patch(Rectangle((x, y), W, H, fc="white", ec="#cccccc"))
                ax.text(x + .5, y + .5, f"{seat}\nnot\nmeasured", ha="center", va="center", fontsize=10.5, color="#888888")
            if seat in neigh:
                ax.add_patch(Rectangle((x + .025, y + .025), W - .05, H - .05, fill=False, ec="#d62728", lw=2.5, ls="--"))
xa = 3 * 1.1 + gap / 2 - 0.05
ax.text(xa, -2 * 1.1 + .5, "aisle\n1.5 m", ha="center", va="center", fontsize=12, color="#444444")
ax.text(xa, 1.35, "FRONT (board)", ha="center", fontsize=13)
ax.text(xa, -4 * 1.1 - .45, "BACK", ha="center", fontsize=13)
ax.text(1.6, 1.12, "Left block", ha="center", fontsize=13, weight="bold")
ax.text(3 * 1.1 + gap + 1.6, 1.12, "Right block", ha="center", fontsize=13, weight="bold")
ax.set_xlim(-0.2, 2 * 3 * 1.1 + gap + 0.1); ax.set_ylim(-4 * 1.1 - .6, 1.6); ax.set_aspect("equal"); ax.axis("off")
sm = cm.ScalarMappable(norm=norm, cmap=cmap)
cb = fig.colorbar(sm, ax=ax, orientation="horizontal", fraction=0.04, pad=0.03)
cb.set_label("Average RSSI over 10 s (dBm); weaker → stronger", fontsize=12); cb.ax.tick_params(labelsize=11)
fig.savefig(sys.argv[2], dpi=200, bbox_inches="tight")
