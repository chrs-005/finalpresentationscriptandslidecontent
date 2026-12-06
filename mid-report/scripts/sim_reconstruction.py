"""Seat-map reconstruction simulation (EECE 501 FYP, Bluetooth part).

Fake class on the lecture-hall seat grid. Noise numbers come from the Oct 19 pilot.
Compares: (1) rank by loudness, (2) classical MDS, (3) weighted MDS,
(4) weighted MDS + snap to the real seat grid.

Usage: python sim.py [trials] [grid]   grid = old (0.6 m seats, 0.9 m rows, fit n=1.6, A=-42)
                                        grid = real (0.5 m seats, 0.5 m rows, fit n=0.9, A=-44.7)
Definitions (printed again at the end):
  close seats of a phone = seats within 1.1 seat-step of it, i.e. the up to 8 seats
      touching it (sides, front, back, diagonals) in the same block. Across the aisle is never close.
  close neighbors found  = for each phone, take as many estimated-nearest phones as it has truly close
      phones; the share of truly close phones that appear in that list (pooled over all phones).
  exact seat / within one seat = after aligning the map and assigning each phone to one seat
      (Hungarian matching), share of phones put in their true seat / in their true seat or a touching one.
  alignment "oracle" = rotate/shift the map onto all true positions (optimistic upper bound).
  recall@3 = share of occupied, directly adjacent seats (no diagonals) among each receiver's 3 strongest
      peers, averaged over receivers; the class-test metric.
  alignment "anchors" = rotate/shift/flip using only 3 phones whose seats are known (realistic).
"""
import sys
import numpy as np
from scipy.optimize import minimize, linear_sum_assignment

GRIDS = {
    "old":  dict(sx=0.6, sy=0.9, A=-42.0, N=1.6),
    "real": dict(sx=0.5, sy=0.5, A=-44.7, N=0.9),
}
trials = int(sys.argv[1]) if len(sys.argv) > 1 else 40
G = GRIDS[sys.argv[2] if len(sys.argv) > 2 else "old"]
A, N, SX, SY = G["A"], G["N"], G["sx"], G["sy"]
rng = np.random.default_rng(7)

# 3 seats per block, 1.5 m aisle between blocks, 5 rows
xs = [0, SX, 2 * SX, 2 * SX + 1.5, 3 * SX + 1.5, 4 * SX + 1.5]
ys = [i * SY for i in range(5)]
SEATS = np.array([(x, y) for y in ys for x in xs])
CLOSE = np.hypot(SX, SY) * 1.02  # touching seats incl. diagonals


def make_rssi(pos, scale, readings=30):
    n = len(pos)
    d = np.linalg.norm(pos[:, None] - pos[None], axis=2) + np.eye(n)
    base = A - 10 * N * np.log10(d)
    shadow = rng.normal(0, 3.5 * scale, (n, n)); shadow = (shadow + shadow.T) / 2 * np.sqrt(2)
    dev = rng.normal(0, 1.5 * scale, n)
    noise = rng.normal(0, 5 * scale, (n, n)) / np.sqrt(readings)
    r = base + shadow + dev[:, None] + dev[None] + noise
    r = (r + r.T) / 2
    np.fill_diagonal(r, np.nan)
    return r


def to_dist(r):
    d = 10 ** ((A - r) / (10 * N))
    np.fill_diagonal(d, 0)
    return d


def cmds(D):
    n = len(D); J = np.eye(n) - 1 / n
    B = -0.5 * J @ (D ** 2) @ J
    w, v = np.linalg.eigh(B)
    idx = np.argsort(w)[::-1][:2]
    return v[:, idx] * np.sqrt(np.maximum(w[idx], 0))


def wmds(D, X0):
    n = len(D)
    W = 1 / np.maximum(D, 0.3) ** 2
    np.fill_diagonal(W, 0)
    iu = np.triu_indices(n, 1)

    def f(x):
        X = x.reshape(n, 2)
        diff = X[:, None] - X[None]
        dist = np.linalg.norm(diff, axis=2) + np.eye(n)
        e = (dist - D) * (1 - np.eye(n))
        s = (W * e ** 2)[iu].sum()
        g = 2 * ((W * e / dist)[:, :, None] * diff).sum(1)
        return s, g.ravel()

    res = minimize(f, X0.ravel(), jac=True, method="L-BFGS-B", options={"maxiter": 200})
    return res.x.reshape(n, 2)


def align(X, P, idx=None):
    """Rotate (+flip) and shift X onto P, fitted on rows idx (all rows if None). No rescaling."""
    if idx is None:
        idx = np.arange(len(X))
    Xs, Ps = X[idx], P[idx]
    xm, pm = Xs.mean(0), Ps.mean(0)
    U, _, Vt = np.linalg.svd((Xs - xm).T @ (Ps - pm))
    # Procrustes with reflection allowed
    R = U @ Vt
    return (X - xm) @ R + pm


def close_sets(pos):
    d = np.linalg.norm(pos[:, None] - pos[None], axis=2)
    return [set(np.where((d[i] <= CLOSE) & (d[i] > 0))[0]) for i in range(len(pos))]


def neighbor_score(est_dist, pos):
    cs = close_sets(pos); tot = hit = 0
    for i, c in enumerate(cs):
        if not c:
            continue
        order = [j for j in np.argsort(est_dist[i]) if j != i][:len(c)]
        hit += len(c & set(order)); tot += len(c)
    return hit / tot


def recall3(est_dist, pos):
    """Recall@3 (class-test metric): share of occupied, directly adjacent seats (same row next
    seat, or same column next row; no diagonals, never across the aisle) found among each
    receiver's 3 nearest estimated peers, averaged over receivers that have at least one."""
    d = np.abs(pos[:, None] - pos[None])
    adj = ((np.isclose(d[..., 0], SX) & np.isclose(d[..., 1], 0)) |
           (np.isclose(d[..., 0], 0) & np.isclose(d[..., 1], SY)))
    vals = []
    for i in range(len(pos)):
        a = set(np.where(adj[i])[0])
        if not a:
            continue
        top = [j for j in np.argsort(est_dist[i]) if j != i][:3]
        vals.append(len(a & set(top)) / len(a))
    return float(np.mean(vals))


def seat_scores(X, pos, anchors):
    Xa = align(X, pos, anchors)
    cost = np.linalg.norm(Xa[:, None] - SEATS[None], axis=2)
    r, cidx = linear_sum_assignment(cost)
    err = np.linalg.norm(SEATS[cidx] - pos[r], axis=1)
    return (err < 0.01).mean(), (err <= CLOSE).mean()


def run(count, scale, trials):
    out = {k: [] for k in ["rank", "mds", "wmds", "r3_rank", "r3_wmds", "ex_or", "near_or", "ex_an", "near_an"]}
    for _ in range(trials):
        pos = SEATS[rng.choice(len(SEATS), count, replace=False)]
        D = to_dist(make_rssi(pos, scale))
        out["rank"].append(neighbor_score(D, pos)); out["r3_rank"].append(recall3(D, pos))
        X1 = cmds(D); X2 = wmds(D, X1)
        for tag, X in (("mds", X1), ("wmds", X2)):
            Xa = align(X, pos)
            dd = np.linalg.norm(Xa[:, None] - Xa[None], axis=2)
            out[tag].append(neighbor_score(dd, pos))
            if tag == "wmds":
                out["r3_wmds"].append(recall3(dd, pos))
        e, n = seat_scores(X2, pos, None); out["ex_or"].append(e); out["near_or"].append(n)
        anchors = rng.choice(count, 3, replace=False)
        e, n = seat_scores(X2, pos, anchors); out["ex_an"].append(e); out["near_an"].append(n)
    return {k: float(np.mean(v)) for k, v in out.items()}


if __name__ == "__main__":
    print(f"grid: seats {SX} m, rows {SY} m, aisle 1.5 m | fit n={N}, A={A} dBm | {trials} trials")
    print("count noise | close neighbors found: rank  mds  wmds | recall@3: rank wmds | wMDS+snap exact/within1 (oracle) | (3 anchors)")
    for count in (30, 15):
        for scale in (0.0, 0.5, 1.0, 2.0):
            r = run(count, scale, trials)
            print(f"{count:4d} {scale:4.1f}x |   {r['rank']:.2f}  {r['mds']:.2f}  {r['wmds']:.2f} | {r['r3_rank']:.2f} {r['r3_wmds']:.2f} |"
                  f"   {r['ex_or']:.2f} / {r['near_or']:.2f}            |   {r['ex_an']:.2f} / {r['near_an']:.2f}")
