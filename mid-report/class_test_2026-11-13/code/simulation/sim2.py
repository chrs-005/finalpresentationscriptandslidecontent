"""
Fake-classroom simulation, version 1.

Story: Rami is absent. c of his friends are in the room and lie for him.
Lea carries Rami's phone, so Bluetooth "sees" Rami at Lea's seat.
We count how often each vote-counting method marks Rami present.

Every assumed number is in SETTINGS so it can be replaced by
real numbers from the classroom test.
"""
import numpy as np

SETTINGS = dict(
    rows=5, cols=10,          # 50 seats
    p_show=0.85,              # chance an honest student comes
    p_tapper=0.05,            # share of students who tap "yes" to everything
    acc_near=(18, 2),         # Beta prior: honest accuracy on a near face (mean 0.90)
    false_yes=(1, 19),        # Beta prior: honest "yes" on an absent face (mean 0.05)
    far_decay=4.0,            # seats: how fast accuracy drops with distance
    bt_good=0.9,              # Bluetooth within 1 seat this often
    n_outside_decoys=20,      # photos of people from other sections
    decoy_share=(2, 6),       # Beta: share of questions that are decoys (mean 0.25)
    # --- v2: Bluetooth from the ALH test (Nov 13) ---
    bt_mode="assumed",        # "assumed" (v1 guess) | "real" (ALH noise, loudest) | "real_offsets" (offsets learned)
    seat_m=0.5, row_m=0.8,    # metres between seats / rows
    noise_db=6.0,             # spread around the distance trend, measured in ALH
    tx_sd=4.7, rx_sd=3.0,     # phone-to-phone loudness differences, measured in ALH
    offset_left_sd=1.5,       # what's left after learning offsets (guess)
    liars_together=False,     # liars sit next to each other (a friend group)
)


def run_once(rng, n_liars, r, far_share, S=SETTINGS):
    R, C = S["rows"], S["cols"]
    N = R * C
    seats = np.array([(i // C, i % C) for i in range(N)], float)

    # --- honest skill ----------------------------------------------------
    acc = rng.beta(*S["acc_near"], N)
    fy = rng.beta(*S["false_yes"], N)

    # --- who is here --------------------------------------------------
    present = rng.random(N) < S["p_show"]
    present[0] = False                      # student 0 is Rami
    idx_present = np.flatnonzero(present)
    if len(idx_present) < n_liars + 5:
        return None
    if n_liars and S["liars_together"]:
        lea = rng.choice(idx_present)
        dd = np.linalg.norm(seats[idx_present] - seats[lea], axis=1)
        liars = idx_present[np.argsort(dd)[:n_liars]]          # Lea + her closest present neighbours
    else:
        liars = rng.choice(idx_present, n_liars, replace=False) if n_liars else np.array([], int)
    is_liar = np.zeros(N, bool); is_liar[liars] = True
    is_tapper = (rng.random(N) < S["p_tapper"]) & present & ~is_liar

    # Rami "checks in" using Lea's spot (first liar). With no liars, he doesn't.
    claim = present.copy()
    rami_pos = None
    if n_liars:
        claim[0] = True
        rami_pos = seats[liars[0]]
        is_liar[0] = True                   # Rami's phone is answered by Lea
        acc[0], fy[0] = acc[liars[0]], fy[liars[0]]
    claimants = np.flatnonzero(claim)
    # absent non-claimants act as natural decoys; plus outside decoys
    n_out = S["n_outside_decoys"]
    nat_decoys = np.flatnonzero(~claim)
    n_items = N + n_out                     # item ids: 0..N-1 students, N.. outside
    decoy_items = np.concatenate([nat_decoys, np.arange(N, N + n_out)])

    # --- fake Bluetooth: estimated position of each claimant -----------
    pos_true = seats.copy()
    if rami_pos is not None:
        pos_true[0] = rami_pos
    noise = np.where(rng.random((N, 1)) < S["bt_good"],
                     rng.uniform(-0.7, 0.7, (N, 2)),
                     rng.choice([-1, 1], (N, 2)) * rng.uniform(2, 4, (N, 2)))
    pos_est = pos_true + noise
    metres = pos_true * np.array([S["row_m"], S["seat_m"]])      # (row, seat) -> metres
    tx = rng.normal(0, S["tx_sd"], N); rx = rng.normal(0, S["rx_sd"], N)
    if S["bt_mode"] == "real_offsets":
        tx_left = rng.normal(0, S["offset_left_sd"], N); rx_left = rng.normal(0, S["offset_left_sd"], N)

    # --- question assignment ---------------------------------------------
    # voters = everyone who claims presence (Rami's phone is run by a liar)
    load = np.zeros(n_items)
    Q = []   # (voter, item, answer)
    voters = claimants
    for v in rng.permutation(voters):
        nd = rng.binomial(r, rng.beta(*S["decoy_share"]))
        nd = min(nd, len(decoy_items))
        n_rest = r - nd
        n_far = int(round(n_rest * far_share))
        n_near = n_rest - n_far
        others = claimants[claimants != v]
        if S["bt_mode"] == "assumed":
            d_est = np.linalg.norm(pos_est[others] - pos_est[v], axis=1)
            w_near = np.exp(-d_est / 1.5)
        else:
            d_m = np.maximum(np.linalg.norm(metres[others] - metres[v], axis=1), 0.3)
            rssi = -60 - 20 * np.log10(d_m) + rng.normal(0, S["noise_db"], len(others))
            if S["bt_mode"] == "real":
                rssi = rssi + tx[others] + rx[v]
            else:
                rssi = rssi + tx_left[others] + rx_left[v]
            w_near = np.exp((rssi - rssi.max()) / 3.0)                # louder = more likely to be asked
        chosen = set()
        # near: weight by closeness, penalise faces already asked a lot
        w = w_near / (1 + load[others]) ** 2
        k = min(n_near, len(others))
        if k:
            chosen.update(rng.choice(others, k, replace=False, p=w / w.sum()))
        rest = np.array([o for o in others if o not in chosen])
        if n_far and len(rest):
            w2 = 1 / (1 + load[rest]) ** 2
            chosen.update(rng.choice(rest, min(n_far, len(rest)), replace=False, p=w2 / w2.sum()))
        if nd:
            wd = 1 / (1 + load[decoy_items]) ** 2
            chosen.update(rng.choice(decoy_items, nd, replace=False, p=wd / wd.sum()))
        for it in chosen:
            load[it] += 1
            Q.append((v, it, answer(rng, v, it, present, is_liar, is_tapper,
                                    acc, fy, pos_true, S)))
    Q = np.array(Q, int)
    if len(Q) == 0:
        return None

    # --- score every face (higher = more likely here) --------------------
    is_decoy = np.zeros(n_items, bool); is_decoy[decoy_items] = True
    out = {"questions": len(Q) / len(voters)}
    for name, fn in DECODERS.items():
        sc = fn(Q, n_items, N, is_decoy)
        out[name] = dict(rami=float(sc[0]), honest=sc[idx_present].copy())
    return out


def answer(rng, v, it, present, is_liar, is_tapper, acc, fy, pos, S):
    N = len(present)
    if is_tapper[v]:
        return 1
    if is_liar[v] and it == 0:          # smart liar: lie only for Rami
        return 1
    target_here = it < N and present[it]
    if not target_here:                  # absent face or decoy
        return int(rng.random() < fy[v])
    d = np.linalg.norm(pos[it] - pos[v])
    p = 0.5 + (acc[v] - 0.5) * np.exp(-max(d - 1, 0) / S["far_decay"])
    return int(rng.random() < p)


# ---------------- vote-counting methods (each returns a score) ---------
def majority(Q, n_items, N, is_decoy, keep=None):
    """Share of 'yes' votes. A face nobody was asked about scores 0."""
    yes = np.zeros(n_items); tot = np.zeros(n_items)
    m = np.ones(len(Q), bool) if keep is None else keep[Q[:, 0]]
    np.add.at(yes, Q[m, 1], Q[m, 2]); np.add.at(tot, Q[m, 1], 1)
    return np.where(tot > 0, yes / np.maximum(tot, 1), 0.0)


def filtered(Q, n_items, N, is_decoy):
    """Same, but first ignore anyone who said 'yes' to a decoy."""
    bad = np.zeros(N, bool)
    dy = is_decoy[Q[:, 1]] & (Q[:, 2] == 1)
    bad[Q[dy, 0]] = True
    return majority(Q, n_items, N, is_decoy, keep=~bad)


def dawid_skene(Q, n_items, N, is_decoy, iters=30):
    """Two scores per voter: a = P(yes | here), b = P(yes | not here).
    Decoys are fixed as 'not here'. Returns evidence (log-odds)."""
    v, it, y = Q[:, 0], Q[:, 1], Q[:, 2].astype(float)
    post = np.full(n_items, 0.9); post[is_decoy] = 0.0
    for _ in range(iters):
        w = post[it]
        a = (np.bincount(v, w * y, N) + 9) / (np.bincount(v, w, N) + 10)
        b = (np.bincount(v, (1 - w) * y, N) + 1) / (np.bincount(v, 1 - w, N) + 10)
        llr = np.where(y == 1, np.log(a[v] / b[v]), np.log((1 - a[v]) / (1 - b[v])))
        L = np.bincount(it, llr, n_items)
        post = 1 / (1 + np.exp(-(L + np.log(9))))
        post[is_decoy] = 0.0
    return L


DECODERS = {"Simple majority": majority,
            "Majority minus decoy-failers": filtered,
            "Smart counting (two scores)": dawid_skene}
