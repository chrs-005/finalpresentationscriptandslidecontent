"""Draw the ALH class-test figures from alh_mle.npz. Usage: python alh_figures.py <alh_mle.npz> <outdir>"""
import sys, numpy as np, matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle
from matplotlib.lines import Line2D
d = np.load(sys.argv[1], allow_pickle=True); out = sys.argv[2]
X, tx, rx, pos, codes, m, hits, listen = d["X"], d["tx"], d["rx"], d["pos"], list(d["codes"]), d["m"], d["hits"], d["listen"]
plt.rcParams.update({"font.size": 11, "axes.spines.top": False, "axes.spines.right": False})
BLUE, ORANGE, GREY, GREEN, RED = "#1f5fa8", "#d9541e", "#e9ebee", "#2e8b57", "#c0392b"
ROWS = "ABCDEFG"; NS = 19

def grid(ax, alpha=1):
    for r in range(7):
        for s in range(1, NS+1):
            if r == 6 and s > 15: continue
            ax.add_patch(Rectangle((0.5*s-0.22, 0.8*r-0.3), 0.44, 0.6, fc=GREY, ec="white", lw=1, alpha=alpha, zorder=0))
    ax.set_xticks([0.5*s for s in range(1, NS+1)]); ax.set_xticklabels(range(1, NS+1), fontsize=9)
    ax.set_yticks([0.8*r for r in range(7)]); ax.set_yticklabels(list(ROWS))
    ax.tick_params(length=0); ax.set_aspect("equal")
    for sp in ax.spines.values(): sp.set_visible(False)
    ax.text(0.5*10, -0.75, "FRONT (board)", ha="center", fontsize=10, color="#555")

# 1. setup
fig, ax = plt.subplots(figsize=(11, 4.6)); grid(ax)
for i, c in enumerate(codes):
    x, y = pos[i]
    if listen[i]: ax.plot(x, y, "o", ms=11, mfc=BLUE, mec=BLUE)
    else: ax.plot(x, y, "o", ms=11, mfc="white", mec=BLUE, mew=2)
    ax.text(x, y+0.4, c, ha="center", fontsize=7.5, color="#333")
ax.legend(handles=[Line2D([], [], marker="o", ls="", ms=10, mfc=BLUE, mec=BLUE, label=f"Advertised and recorded ({int(listen.sum())} phones)"),
                   Line2D([], [], marker="o", ls="", ms=10, mfc="white", mec=BLUE, mew=2, label=f"Advertised only ({int((~listen).sum())} phones)")],
          loc="upper center", bbox_to_anchor=(0.5, 1.13), ncol=2, frameon=False)
ax.set_ylim(-1.0, 5.4); ax.set_xlim(0.1, 9.8)
fig.savefig(f"{out}/alh_setup.png", dpi=200, bbox_inches="tight"); plt.close(fig)

# 2. matrix
order = sorted(range(len(codes)), key=lambda i: (codes[i][0], int(codes[i][1:])))
M = m[np.ix_(order, order)]; lab = [codes[i] for i in order]
fig, ax = plt.subplots(figsize=(9.5, 8.4))
cm = plt.get_cmap("viridis").copy(); cm.set_bad("#f2f2f2")
im = ax.imshow(np.ma.masked_invalid(M), cmap=cm, vmin=-95, vmax=-50)
ax.set_xticks(range(len(lab))); ax.set_xticklabels(lab, rotation=90, fontsize=7)
ax.set_yticks(range(len(lab))); ax.set_yticklabels(lab, fontsize=7)
ax.set_xlabel("Sender seat (advertising phone)"); ax.set_ylabel("Listener seat (recording phone)")
for sp in ax.spines.values(): sp.set_visible(False)
cb = fig.colorbar(im, ax=ax, fraction=0.04, pad=0.02); cb.set_label("Median RSSI (dBm); brighter = louder")
fig.savefig(f"{out}/alh_rssi_matrix.png", dpi=200, bbox_inches="tight"); plt.close(fig)

# 3. relative map aligned to the room by translation, rotation, reflection and scale (for drawing and scoring only)
Xs, Ps = X-X.mean(0), pos-pos.mean(0); best = None
for refl in (1, -1):
    Xr = Xs*np.array([1, refl]); U, S, Vt = np.linalg.svd(Xr.T@Ps); R = U@Vt; sc = S.sum()/(Xr**2).sum()
    e = np.sqrt(((sc*Xr@R-Ps)**2).sum(1))
    if best is None or e.mean() < best[1].mean(): best = (sc*Xr@R+pos.mean(0), e)
Xa, err = best
fig, ax = plt.subplots(figsize=(11, 5.4)); grid(ax)
for i in range(len(codes)):
    ax.plot([pos[i, 0], Xa[i, 0]], [pos[i, 1], Xa[i, 1]], color="#999", lw=0.9, zorder=1)
ax.plot(pos[:, 0], pos[:, 1], "o", ms=8, color=BLUE, zorder=2)
ax.plot(Xa[:, 0], Xa[:, 1], "o", ms=8, mfc="white", mec=ORANGE, mew=2, zorder=3)
ax.legend(handles=[Line2D([], [], marker="o", ls="", ms=8, color=BLUE, label="True seat"),
                   Line2D([], [], marker="o", ls="", ms=8, mfc="white", mec=ORANGE, mew=2, label="Reconstructed position (MLE + offsets)")],
          loc="upper center", bbox_to_anchor=(0.5, 1.12), ncol=2, frameon=False)
lo = np.minimum(pos.min(0), Xa.min(0)); hi = np.maximum(pos.max(0), Xa.max(0))
ax.set_xlim(min(0.1, lo[0]-0.3), max(9.8, hi[0]+0.3)); ax.set_ylim(min(-1.0, lo[1]-0.3), max(5.2, hi[1]+0.3))
fig.savefig(f"{out}/alh_mle_map.png", dpi=200, bbox_inches="tight"); plt.close(fig)
print("map error median %.2f, rms %.2f m" % (np.median(err), np.sqrt((err**2).mean())))

# 4. per-seat closest-neighbour result
fig, ax = plt.subplots(figsize=(11, 4.6)); grid(ax)
for i, c in enumerate(codes):
    x, y = pos[i]; h = hits[i]
    if np.isnan(h): ax.plot(x, y, "o", ms=11, mfc="white", mec="#999", mew=1.5)
    else: ax.text(x, y, "✓" if h else "✗", ha="center", va="center", fontsize=15, weight="bold", color=GREEN if h else RED)
ax.legend(handles=[Line2D([], [], marker="$✓$", ls="", ms=12, color=GREEN, label=f"True closest neighbour among 3 picks ({int(np.nansum(hits))})"),
                   Line2D([], [], marker="$✗$", ls="", ms=12, color=RED, label=f"Missed ({int(np.sum(hits == 0))})"),
                   Line2D([], [], marker="o", ls="", ms=10, mfc="white", mec="#999", label="No real neighbour within 1 m (not scored)")],
          loc="upper center", bbox_to_anchor=(0.5, 1.15), ncol=3, frameon=False, fontsize=10)
ax.set_ylim(-1.0, 5.4); ax.set_xlim(0.1, 9.8)
fig.savefig(f"{out}/alh_closest_hits.png", dpi=200, bbox_inches="tight"); plt.close(fig)

# 5. offsets
fig, ax = plt.subplots(figsize=(6.6, 5.6))
ok = listen
ax.axhline(0, color="#bbb", lw=0.8); ax.axvline(0, color="#bbb", lw=0.8)
ax.plot(tx[ok], rx[ok], "o", color=BLUE, ms=7, label="Advertised and recorded")
ax.plot(tx[~ok], np.zeros((~ok).sum()), "o", mfc="white", mec=BLUE, mew=1.5, ms=7, label="Advertised only (no receive offset)")
for i in np.argsort(-np.abs(tx)-np.abs(rx))[:6]:
    ax.annotate(codes[i], (tx[i], rx[i] if ok[i] else 0), xytext=(5, 4), textcoords="offset points", fontsize=9)
ax.set_xlabel("Transmit offset $t_j$ (dB): how loud the phone sends")
ax.set_ylabel("Receive offset $r_i$ (dB): how well it hears")
ax.legend(frameon=False, fontsize=9, loc="lower right")
fig.savefig(f"{out}/alh_offsets.png", dpi=200, bbox_inches="tight"); plt.close(fig)
print("tx sd %.1f dB, rx sd %.1f dB (listeners)" % (tx.std(), rx[ok].std()))

# 6. witness selection example for one student
Dh = np.linalg.norm(X[:, None]-X[None], axis=2); Dt = np.linalg.norm(pos[:, None]-pos[None], axis=2)
t = codes.index(sys.argv[3] if len(sys.argv) > 3 else "C8"); k = 5
picks = [j for j in np.argsort(Dh[t]) if j != t][:k]; loud = np.nan_to_num(np.nanmean(np.stack([m[t], m[:, t]]), 0), nan=-200); loud[t] = -300
lpicks = list(np.argsort(-loud)[:k]); true5 = [j for j in np.argsort(Dt[t]) if j != t][:k]
fig, axs = plt.subplots(1, 2, figsize=(13, 4.4))
for ax, sel, title in ((axs[0], lpicks, "Loudest-signal baseline"), (axs[1], picks, "MLE + offsets")):
    grid(ax)
    for i in range(len(codes)): ax.plot(*pos[i], "o", ms=7, color="#c8ccd2", zorder=1)
    for j in true5: ax.add_patch(plt.Circle(pos[j], 0.24, fill=False, ec=GREEN, lw=2, ls="--", zorder=2))
    for j in sel: ax.plot(*pos[j], "o", ms=9, color=ORANGE, zorder=3)
    ax.plot(*pos[t], "*", ms=17, color=BLUE, zorder=4)
    good = len(set(sel) & set(true5))
    ax.set_title(f"{title}: {good} of {k} picks are among the {k} truly closest", fontsize=11)
    ax.set_ylim(-1.0, 5.2); ax.set_xlim(0.1, 9.8)
fig.legend(handles=[Line2D([], [], marker="*", ls="", ms=14, color=BLUE, label=f"Student {codes[t]}"),
                    Line2D([], [], marker="o", ls="", ms=9, color=ORANGE, label="Classmate chosen as witness"),
                    Line2D([], [], marker="o", ls="", ms=11, mfc="none", mec=GREEN, mew=2, label=f"{k} truly closest classmates")],
           loc="upper center", bbox_to_anchor=(0.5, 1.06), ncol=3, frameon=False)
fig.savefig(f"{out}/alh_witness_example.png", dpi=200, bbox_inches="tight"); plt.close(fig)
