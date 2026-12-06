"""Simulation benchmark: algorithms from the literature review vs the ALH 'winner' (weighted MDS + offsets).
SIMULATION ONLY. Noise matched to the ALH deck: about -6 dB per doubling of distance (n=2), A=-60 dBm at 1 m,
about 6 dB spread, per-phone send/listen offsets, 42 phones, 34 listeners, ~1,100 directed pairs."""
import sys, time
import numpy as np
from scipy.optimize import minimize

LN10 = np.log(10)
SX, SY = 0.6, 0.9                      # seat spacing (guess, as in the pilot)
xs = [0, SX, 2*SX, 2*SX+1.5, 3*SX+1.5, 4*SX+1.5, 4*SX+3.0, 5*SX+3.0, 6*SX+3.0]
ys = [i*SY for i in range(6)]
SEATS = np.array([(x, y) for y in ys for x in xs])
NPH, NLIS = 42, 34
A_T, N_T = -60.0, 2.0


def make(rng, scen):
    pos = SEATS[rng.choice(len(SEATS), NPH, replace=False)]
    n = NPH
    d = np.linalg.norm(pos[:, None]-pos[None], axis=2) + np.eye(n)
    base = A_T - 10*N_T*np.log10(d)
    tx, rx = rng.normal(0, 3, n), rng.normal(0, 3, n)
    sym = rng.normal(0, 1, (n, n)); sym = (sym+sym.T)/np.sqrt(2)
    asy = rng.normal(0, 1, (n, n))
    if scen == "matched":
        sh = 4.0*sym + 2.0*asy
    else:   # misspecified: distance-dependent spread, heavy tails, blocked links
        sd = 2.5 + 0.6*d
        t = rng.standard_t(3, (n, n))/np.sqrt(3)          # heavy tails
        sh = sd*(0.8*sym + 0.35*asy) + 1.5*t
        blocked = rng.random((n, n)) < 0.10
        sh = sh - 12.0*blocked
    m = base + tx[None, :] + rx[:, None] + sh + rng.normal(0, 1.3, (n, n))
    np.fill_diagonal(m, np.nan)
    lis = rng.choice(n, NLIS, replace=False)
    mask = np.zeros((n, n), bool); mask[lis, :] = True
    m[~mask] = np.nan
    m[m < -92] = np.nan                                  # not heard
    np.fill_diagonal(m, np.nan)
    return pos, m, lis


def sym_rssi(m):
    s = np.nanmean(np.stack([m, m.T]), axis=0)
    return s


def dist_from(m, A=-60.0, n=2.0, fill=-95.0):
    s = sym_rssi(m); s = np.where(np.isnan(s), fill, s)
    D = 10**((A-s)/(10*n)); np.fill_diagonal(D, 0); return D


def cmds(D, k=2):
    n = len(D); J = np.eye(n)-1/n
    w, v = np.linalg.eigh(-0.5*J@(D**2)@J)
    i = np.argsort(w)[::-1][:k]
    return v[:, i]*np.sqrt(np.maximum(w[i], 0))


def wmds(D, X0, W=None, it=150):
    n = len(D)
    if W is None:
        W = 1/np.maximum(D, 0.3)**2
    W = W.copy(); np.fill_diagonal(W, 0); iu = np.triu_indices(n, 1)

    def f(x):
        X = x.reshape(n, 2); diff = X[:, None]-X[None]
        dist = np.linalg.norm(diff, axis=2)+np.eye(n)
        e = (dist-D)*(1-np.eye(n))
        g = 2*((W*e/dist)[:, :, None]*diff).sum(1)
        return (W*e**2)[iu].sum(), g.ravel()
    return minimize(f, X0.ravel(), jac=True, method="L-BFGS-B", options={"maxiter": it}).x.reshape(n, 2)


def pdist(X): return np.linalg.norm(X[:, None]-X[None], axis=2)


def offsets_iter(m, X0, iters=6, irls=False):
    """Deck method: map from guessed distances, learn per-phone listen/send offsets, redo."""
    mm = m.copy(); X = X0
    for _ in range(iters):
        d = pdist(X)+np.eye(len(X))
        pred = -60-10*2*np.log10(np.maximum(d, 0.3))
        res = mm-pred
        rxo = np.nanmean(res, axis=1); rxo = np.where(np.isnan(rxo), 0, rxo)
        txo = np.nanmean(res-rxo[:, None], axis=0); txo = np.where(np.isnan(txo), 0, txo)
        mm = m-rxo[:, None]-txo[None, :]
        D = dist_from(mm)
        W = None
        if irls:
            W0 = 1/np.maximum(D, 0.3)**2
            for _o in range(3):
                e = np.abs(pdist(X)-D)
                W = W0/np.maximum(e, 0.5)
                X = wmds(D, X, W, it=60)
            continue
        X = wmds(D, X)
    return X


# ---------------- generic MLE with per-phone offsets and a choice of noise density -------------
def make_loss(kind, sig=6.0):
    if kind == "gauss":
        rho = lambda r: r**2/(2*sig**2); psi = lambda r: r/sig**2
    elif kind == "t":
        nu = 4.0
        rho = lambda r: (nu+1)/2*np.log1p(r**2/(nu*sig**2)); psi = lambda r: (nu+1)*r/(nu*sig**2+r**2)
    elif kind == "huber":
        dl = 4.0
        rho = lambda r: (dl**2/sig**2)*(np.sqrt(1+(r/dl)**2)-1)
        psi = lambda r: (dl/sig**2)*r/np.sqrt(dl**2+r**2)*(1) if False else (r/sig**2)/np.sqrt(1+(r/dl)**2)
    elif kind == "mix":                     # normal link or blocked link (-12 dB), pi=0.1
        s1, s2, pi, sh = 5.0, 8.0, 0.10, -12.0
        def comps(r):
            a = np.log(1-pi)-np.log(s1)-r**2/(2*s1**2)
            b = np.log(pi)-np.log(s2)-(r-sh)**2/(2*s2**2)
            return a, b
        def rho(r):
            a, b = comps(r); return -np.logaddexp(a, b)
        def psi(r):
            a, b = comps(r); w = 1/(1+np.exp(a-b))     # posterior of blocked
            return (1-w)*r/s1**2 + w*(r-sh)/s2**2
    return rho, psi


def mle_fit(m, X0, kind, lam=1/16, it=250):
    n = len(m); M = ~np.isnan(m); mz = np.where(M, m, 0.0)
    rho, psi = make_loss(kind)

    def unpack(p):
        return p[:2*n].reshape(n, 2), p[2*n:3*n], p[3*n:4*n], p[4*n], p[4*n+1]

    def f(p):
        X, tx, rx, A, ne = unpack(p)
        diff = X[:, None]-X[None]; d = np.linalg.norm(diff, axis=2)+np.eye(n)
        d = np.maximum(d, 0.2)
        L = np.log10(d)
        pred = A-10*ne*L+tx[None, :]+rx[:, None]
        r = (mz-pred)*M
        val = rho(r)[M].sum()+0.5*lam*(tx@tx+rx@rx)
        Gp = -psi(r)*M
        gd = Gp*(-10*ne/(LN10*d))
        coef = gd+gd.T
        gX = (coef[:, :, None]*diff/d[:, :, None]).sum(1)
        gtx = Gp.sum(0)+lam*tx; grx = Gp.sum(1)+lam*rx
        gA = Gp.sum(); gn = (Gp*(-10*L)).sum()
        return val, np.concatenate([gX.ravel(), gtx, grx, [gA, gn]])
    p0 = np.concatenate([X0.ravel(), np.zeros(2*n), [-60.0, 2.0]])
    bnds = [(None, None)]*(4*n)+[(-80, -40), (0.8, 4.0)]
    res = minimize(f, p0, jac=True, method="L-BFGS-B", bounds=bnds, options={"maxiter": it})
    X, tx, rx, A, ne = unpack(res.x)
    return X, res.fun, (A, ne)


def mle_multi(m, kind, rng, starts=3):
    D = dist_from(m); Xc = wmds(D, cmds(D))
    best = None
    for s in range(starts):
        X0 = Xc+(0 if s == 0 else rng.normal(0, 0.8, Xc.shape))
        X, fv, th = mle_fit(m, X0, kind, it=400)
        if best is None or fv < best[1]:
            best = (X, fv, th)
    return best


# ---------------- scoring ----------------
def real_nbrs(pos):
    d = pdist(pos)
    return [set(np.where((d[i] <= 1.0) & (d[i] > 0))[0]) for i in range(len(pos))]


def score_D(Dh, pos, nb):
    hit, prec, cnt = [], [], 0
    for i, c in enumerate(nb):
        if not c: continue
        order = [j for j in np.argsort(Dh[i]) if j != i][:3]
        k = len(c & set(order))
        hit.append(k > 0); prec.append(k/min(3, len(c)))
    return np.mean(hit), np.mean(prec)


def rmse(X, pos):
    Xs, Ps = X-X.mean(0), pos-pos.mean(0)
    best = np.inf
    for refl in (1, -1):
        Xr = Xs*np.array([1, refl])
        U, _, Vt = np.linalg.svd(Xr.T@Ps); R = U@Vt
        best = min(best, np.sqrt(((Xr@R-Ps)**2).sum(1).mean()))
    return best


METHODS = ["loud3", "wmds+off (ALH winner)", "wmds-IRLS+off (Patane)", "MLE gauss", "MLE student-t", "MLE robust (pseudo-Huber)", "MLE blocked-link mixture"]


def run(scen, trials, seed):
    rng = np.random.default_rng(seed)
    out = {k: [[], [], []] for k in METHODS}
    for t in range(trials):
        pos, m, lis = make(rng, scen); nb = real_nbrs(pos)
        D0 = dist_from(m); X0 = cmds(D0)
        res = {}
        s = sym_rssi(m); s = np.where(np.isnan(s), -120, s)
        res["loud3"] = (-s, None)
        Xw = offsets_iter(m, wmds(D0, X0)); res["wmds+off (ALH winner)"] = (pdist(Xw), Xw)
        Xi = offsets_iter(m, wmds(D0, X0), irls=True); res["wmds-IRLS+off (Patane)"] = (pdist(Xi), Xi)
        for name, kind in (("MLE gauss", "gauss"), ("MLE student-t", "t"), ("MLE robust (pseudo-Huber)", "huber"), ("MLE blocked-link mixture", "mix")):
            X, _, _ = mle_multi(m, kind, rng); res[name] = (pdist(X), X)
        for k, (Dh, X) in res.items():
            h, p = score_D(Dh, pos, nb)
            out[k][0].append(h); out[k][1].append(p); out[k][2].append(np.nan if X is None else rmse(X, pos))
        if t % 10 == 9: print(scen, t+1, "done", flush=True)
    return out


if __name__ == "__main__":
    trials = int(sys.argv[1]) if len(sys.argv) > 1 else 30
    import json
    allres = {}
    for scen in ("matched", "misspecified"):
        t0 = time.time(); o = run(scen, trials, 11)
        allres[scen] = {k: [float(np.mean(v[0])), float(np.mean(v[1])), float(np.nanmean(v[2])) if not np.all(np.isnan(v[2])) else None,
                            float(np.std(v[0])/np.sqrt(trials)), float(np.std(v[1])/np.sqrt(trials))] for k, v in o.items()}
        # paired difference vs ALH winner (hit@3)
        base = np.array(o["wmds+off (ALH winner)"][0])
        allres[scen+"_paired"] = {k: [float(np.mean(np.array(v[0])-base)), float(np.std(np.array(v[0])-base)/np.sqrt(trials))] for k, v in o.items()}
        print(scen, "time", round(time.time()-t0), "s", flush=True)
    json.dump(allres, open("/home/claude/bench_results.json", "w"), indent=1)
    for scen in ("matched", "misspecified"):
        print("\n==", scen, f"({trials} fake classes of {NPH} phones)")
        print(f"{'method':32s} hit@3  prec@3  pos.err(m)  | hit@3 diff vs winner (+-se)")
        for k, v in allres[scen].items():
            d = allres[scen+"_paired"][k]
            print(f"{k:32s} {v[0]:.3f}  {v[1]:.3f}   {('%.2f' % v[2]) if v[2] is not None else '  - '}      | {d[0]:+.3f} ({d[1]:.3f})")
