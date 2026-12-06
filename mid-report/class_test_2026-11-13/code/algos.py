"""Compare ways to find 'who sits near whom' from phone-to-phone signals only.
No room layout, no seat positions, no tuning on this room: generic signal model (A=-60 dBm at 1 m, n=2).
True seats are used ONLY to score the answers at the end."""
import itertools, warnings, json
import numpy as np, pandas as pd
from scipy.optimize import minimize
from scipy.sparse.csgraph import shortest_path
from sklearn.manifold import MDS, SpectralEmbedding
from geo import xyz
warnings.filterwarnings('ignore')
A, n = -60.0, 2.0                       # generic, not fitted on this room
P = pd.read_csv('pairs.csv')
nodes = sorted(set(P.me) | set(P.seat)); ix = {s: i for i, s in enumerate(nodes)}; N = len(nodes)
T = np.array([xyz(s, 0.5)[:2] for s in nodes])
Dt = np.linalg.norm(T[:, None] - T[None], axis=2); np.fill_diagonal(Dt, np.inf)
R = np.full((N, N), np.nan)                              # R[listener, broadcaster] = median dBm
for (a, b), g in P.groupby(['me', 'seat']): R[ix[a], ix[b]] = g['median'].iloc[0]
sym = lambda M: np.where(np.isnan(M), M.T, np.where(np.isnan(M.T), M, (M + M.T) / 2))
to_dist = lambda S: 10 ** ((A - S) / (10 * n))


# ---------- scoring (rotation/flip free) ----------
def score_from_neighbours(nb):          # nb[i] = list of 3 picked neighbours of i
    hit = np.mean([Dt[i].argmin() in nb[i] for i in range(N) if len(nb[i])])
    prec = np.mean([np.mean(Dt[i, nb[i]] <= 1.0) for i in range(N) if len(nb[i])])
    cover = np.mean([len(nb[i]) > 0 for i in range(N)])
    return dict(nearest_found=round(hit, 2), picks_truly_close=round(prec, 2), phones_covered=round(cover, 2))

def nb_from_map(Y, placed=None):
    placed = np.ones(N, bool) if placed is None else placed
    De = np.linalg.norm(Y[:, None] - Y[None], axis=2); np.fill_diagonal(De, np.inf)
    De[:, ~placed] = np.inf
    return [list(De[i].argsort()[:3]) if placed[i] else [] for i in range(N)]

def map_error(Y, placed=None):
    placed = np.ones(N, bool) if placed is None else placed
    Tp, Yp = T[placed], Y[placed]
    Tc, Yc = Tp - Tp.mean(0), Yp - Yp.mean(0)
    U, S, Vt = np.linalg.svd(Yc.T @ Tc); s = S.sum() / (Yc ** 2).sum()
    return round(float(np.median(np.linalg.norm(s * Yc @ (U @ Vt) - Tc, axis=1))), 2)


results, maps = [], {}
def add(name, idea, nb, Y=None, placed=None):
    r = dict(method=name, idea=idea, **score_from_neighbours(nb))
    r['map_error_m'] = map_error(Y, placed) if Y is not None else None
    results.append(r)
    if Y is not None: maps[name] = (Y, placed)

S = sym(R)
# 1) loudest 3 (no map)
L = np.where(np.isnan(S), -200, S); np.fill_diagonal(L, -999)
add('Loudest 3', 'Ask the 3 phones you hear loudest.', [list(np.argsort(-L[i])[:3]) for i in range(N)])

# 2) fingerprints: two phones are close if they hear the room the same way (and are heard the same way)
def pcorr(u, v):
    m = ~np.isnan(u) & ~np.isnan(v)
    return np.corrcoef(u[m], v[m])[0, 1] if m.sum() >= 8 else np.nan
C = np.full((N, N), -np.inf)
for i in range(N):
    for j in range(N):
        if i == j: continue
        mask = np.ones(N, bool); mask[[i, j]] = False
        cs = [c for c in (pcorr(R[i, mask], R[j, mask]), pcorr(R[mask, i], R[mask, j])) if not np.isnan(c)]
        if cs: C[i, j] = np.mean(cs)
add('Fingerprints', 'Neighbours hear the room alike.', [list(np.argsort(-C[i])[:3]) for i in range(N)])

# 3) loudness + fingerprint vote
z = lambda M: (M - np.nanmean(M[np.isfinite(M)])) / np.nanstd(M[np.isfinite(M)])
Lz = np.where(np.isfinite(L) & (L > -150), z(np.where(L > -150, L, np.nan)), -5); Cz = np.where(np.isfinite(C), z(np.where(np.isfinite(C), C, np.nan)), -5)
V = Lz + Cz; np.fill_diagonal(V, -np.inf)
add('Loudness + fingerprints', 'Add both scores; pick the top 3.', [list(np.argsort(-V[i])[:3]) for i in range(N)])

# distances from the generic model
D = to_dist(S); np.fill_diagonal(D, 0); known = ~np.isnan(D)
Dfill = shortest_path(np.where(known, D, 0), directed=False); Dfill[np.isinf(Dfill)] = np.nanmax(D)

# 4) hop-count map: only "heard loudly or not"
Hadj = (np.where(known, S, -200) > np.nanpercentile(S, 70)).astype(float); np.fill_diagonal(Hadj, 0)
H = shortest_path(Hadj, unweighted=True, directed=False); H[np.isinf(H)] = H[np.isfinite(H)].max() + 1
J = np.eye(N) - 1 / N; B = -0.5 * J @ (H ** 2) @ J; w, v = np.linalg.eigh(B); Y = v[:, -2:] * np.sqrt(np.maximum(w[-2:], 0))
add('Hop-count map', 'Map from who hears whom loudly (yes/no only).', nb_from_map(Y), Y)

# 5) classical MDS
B = -0.5 * J @ (Dfill ** 2) @ J; w, v = np.linalg.eigh(B); Ycl = v[:, -2:] * np.sqrt(np.maximum(w[-2:], 0))
add('Classical MDS', 'Turn loudness into distances; draw the map that fits them.', nb_from_map(Ycl), Ycl)

# 6) rank-only MDS
Y = MDS(2, metric=False, dissimilarity='precomputed', random_state=0, n_init=8, normalized_stress='auto').fit_transform(Dfill)
add('Rank-only MDS', 'Keep only the order of loudness, not the values.', nb_from_map(Y), Y)

# 7) spectral map
Wsp = np.where(known, np.exp(-(D / 1.5) ** 2), 0); np.fill_diagonal(Wsp, 0)
Y = SpectralEmbedding(2, affinity='precomputed', random_state=0).fit_transform(Wsp)
add('Spectral map', 'Strongly linked phones are pulled together.', nb_from_map(Y), Y)

# 8) weighted MDS, 9) + phone offsets
def wmds(Dm, X0):
    Wt = np.where(~np.isnan(Dm), 1 / np.maximum(Dm, 0.3) ** 2, 0); np.fill_diagonal(Wt, 0); Dz = np.nan_to_num(Dm)
    f = lambda q: np.sum(Wt * (np.linalg.norm(q.reshape(N, 2)[:, None] - q.reshape(N, 2)[None], axis=2) + 1e-9 - Dz) ** 2)
    if X0 is None:
        return min((minimize(f, np.random.default_rng(s).normal(0, 2, 2 * N), method='L-BFGS-B') for s in range(8)), key=lambda o: o.fun).x.reshape(N, 2)
    return minimize(f, X0.ravel(), method='L-BFGS-B').x.reshape(N, 2)
Dm = D.copy(); Dm[~known] = np.nan; np.fill_diagonal(Dm, 0)
Yw = wmds(Dm, None)
add('Weighted MDS', 'Like MDS, but trust close (loud) links more.', nb_from_map(Yw), Yw)
X = Yw.copy(); Rc = R.copy()
for it in range(6):
    E = np.maximum(np.linalg.norm(X[:, None] - X[None], axis=2), 0.2); res = R - (A - 10 * n * np.log10(E))
    tx = np.nan_to_num(np.nanmean(res, 0)); rx = np.nan_to_num(np.nanmean(res - tx[None], 1)); Rc = R - tx[None] - rx[:, None]
    Dm = to_dist(sym(Rc)); np.fill_diagonal(Dm, 0); X = wmds(Dm, X)
add('Weighted MDS + phone offsets', 'Also learn how loud each phone is, and remove it.', nb_from_map(X), X)
Yoff = X

# 10) robust quadrilaterals (Moore et al., 2004): place a phone only from 4-phone shapes that can't flip
def robust_tri(a, b, c, dmin):
    s = sorted([a, b, c]); sa, sb, sc = s
    if sa + sb <= sc: return False
    cosang = (sb ** 2 + sc ** 2 - sa ** 2) / (2 * sb * sc)          # smallest angle is opposite smallest side
    sin2 = 1 - np.clip(cosang, -1, 1) ** 2
    return sa * sin2 > dmin
def rq(Dmat, dmin):
    K = ~np.isnan(Dmat); np.fill_diagonal(K, False)
    d = lambda i, j: Dmat[i, j]
    def quad_ok(q):
        return all(K[a, b] for a, b in itertools.combinations(q, 2)) and \
               all(robust_tri(d(a, b), d(a, c), d(b, c), dmin) for a, b, c in itertools.combinations(q, 3))
    best = None                                                      # seed: the most robust quad
    for q in itertools.combinations(range(N), 4):
        if quad_ok(q):
            m = min(min(sorted([d(a, b), d(a, c), d(b, c)])[0] for a, b, c in itertools.combinations(q, 3)), 99)
            if best is None or m > best[0]: best = (m, q)
    if best is None: return np.zeros((N, 2)), np.zeros(N, bool)
    q = best[1]; Y = np.zeros((N, 2)); placed = np.zeros(N, bool)
    a, b, c, e = q; Y[a] = [0, 0]; Y[b] = [d(a, b), 0]
    xc = (d(a, c) ** 2 - d(b, c) ** 2 + d(a, b) ** 2) / (2 * d(a, b)); Y[c] = [xc, np.sqrt(max(d(a, c) ** 2 - xc ** 2, 0))]
    placed[[a, b, c]] = True
    def trilat(u, refs):
        R0 = Y[list(refs)]; dd = np.array([d(u, r) for r in refs])
        f = lambda p: np.sum((np.linalg.norm(R0 - p, axis=1) - dd) ** 2)
        return min((minimize(f, R0.mean(0) + g, method='L-BFGS-B') for g in np.random.default_rng(0).normal(0, 1, (4, 2))), key=lambda o: o.fun).x
    Y[e] = trilat(e, [a, b, c]); placed[e] = True
    grew = True
    while grew:
        grew = False
        for u in np.where(~placed)[0]:
            P_ = [p for p in np.where(placed)[0] if K[u, p]]
            for t in itertools.combinations(P_, 3):
                if quad_ok(t + (u,)):
                    Y[u] = trilat(u, t); placed[u] = True; grew = True; break
    return Y, placed
Dr = D.copy(); Dr[~known] = np.nan
for dmin in (0.6, 1.0, 1.5):
    Y, pl = rq(Dr, dmin)
    add(f'Robust quadrilaterals (strictness {dmin})', 'Place a phone only when 4 phones form a solid shape; else "unsure".', nb_from_map(Y, pl), Y, pl)

df = pd.DataFrame(results)
print(df.drop(columns='idea').to_string(index=False))
df.to_csv('algo_results.csv', index=False)
np.save('algo_maps.npy', {'nodes': nodes, 'T': T, 'maps': {k: (v[0], v[1]) for k, v in maps.items()}}, allow_pickle=True)
