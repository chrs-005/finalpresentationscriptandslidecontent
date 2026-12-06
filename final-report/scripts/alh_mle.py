"""Fit the offset-aware MLE (Gaussian) to the ALH class-test matrix and save positions and offsets.
Usage: python alh_mle.py <pairwise_rssi_mean_dbm.csv> <bench.py folder> <out.npz>"""
import sys, numpy as np, pandas as pd
sys.path.insert(0, sys.argv[2]); argv = sys.argv; sys.argv = ['x']
from bench import dist_from, cmds, wmds, make_loss, real_nbrs, pdist, LN10
from scipy.optimize import minimize
sys.argv = argv
df = pd.read_csv(argv[1], index_col=0)
codes = list(df.columns)
m = np.full((len(codes),) * 2, np.nan)
for lis, row in df.iterrows():
    m[codes.index(lis)] = row[codes].values.astype(float)
np.fill_diagonal(m, np.nan)

def fit(m, X0, kind="gauss", lam=1/16, it=400):
    n = len(m); M = ~np.isnan(m); mz = np.where(M, m, 0.0); rho, psi = make_loss(kind)
    def unpack(p): return p[:2*n].reshape(n, 2), p[2*n:3*n], p[3*n:4*n], p[4*n], p[4*n+1]
    def f(p):
        X, tx, rx, A, ne = unpack(p)
        diff = X[:, None]-X[None]; d = np.maximum(np.linalg.norm(diff, axis=2)+np.eye(n), 0.2)
        L = np.log10(d); pred = A-10*ne*L+tx[None, :]+rx[:, None]; r = (mz-pred)*M
        val = rho(r)[M].sum()+0.5*lam*(tx@tx+rx@rx); Gp = -psi(r)*M
        gd = Gp*(-10*ne/(LN10*d)); coef = gd+gd.T
        gX = (coef[:, :, None]*diff/d[:, :, None]).sum(1)
        return val, np.concatenate([gX.ravel(), Gp.sum(0)+lam*tx, Gp.sum(1)+lam*rx, [Gp.sum(), (Gp*(-10*L)).sum()]])
    p0 = np.concatenate([X0.ravel(), np.zeros(2*n), [-60.0, 2.0]])
    r = minimize(f, p0, jac=True, method="L-BFGS-B", bounds=[(None, None)]*(4*n)+[(-80, -40), (0.8, 4.0)], options={"maxiter": it})
    return unpack(r.x), r.fun

rng = np.random.default_rng(3)
D = dist_from(m); Xc = wmds(D, cmds(D)); best = None
for s in range(6):
    X0 = Xc+(0 if s == 0 else rng.normal(0, 0.8, Xc.shape))
    out, fv = fit(m, X0)
    if best is None or fv < best[1]: best = (out, fv)
(X, tx, rx, A, ne), _ = best
pos = np.array([[0.5*int(c[1:]), 0.8*(ord(c[0])-65)] for c in codes])
nb = real_nbrs(pos); Dh = pdist(X); pd_ = pdist(pos)
hits = []
for i in range(len(codes)):
    if not nb[i]: hits.append(np.nan); continue
    top = [j for j in np.argsort(Dh[i]) if j != i][:3]
    hits.append(float(np.argsort(pd_[i])[1] in top))
hits = np.array(hits)
print("A=%.1f n=%.2f  closest-in-top3: %d/%d" % (A, ne, np.nansum(hits), np.sum(~np.isnan(hits))))
listen = np.isfinite(m).any(1)
np.savez(argv[3], X=X, tx=tx, rx=rx, A=A, n=ne, pos=pos, codes=np.array(codes), m=m, hits=hits, listen=listen)
