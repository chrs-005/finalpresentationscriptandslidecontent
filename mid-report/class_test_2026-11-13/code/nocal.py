"""Neighbour finding WITHOUT ground truth: generic signal model, no alignment, no true seats used."""
import pandas as pd, numpy as np, warnings; warnings.filterwarnings('ignore')
from scipy.optimize import minimize
from geo import xyz
P=pd.read_csv('pairs.csv')
nodes=sorted(set(P.me)|set(P.seat)); ix={s:i for i,s in enumerate(nodes)}; N=len(nodes)
T=np.array([xyz(s,0.5)[:2] for s in nodes]); Dt=np.linalg.norm(T[:,None]-T[None],axis=2); np.fill_diagonal(Dt,np.inf)
R=np.full((N,N),np.nan)
for (a,b),g in P.groupby(['me','seat']): R[ix[a],ix[b]]=g['median'].iloc[0]
def sym(M): return np.where(np.isnan(M),M.T,np.where(np.isnan(M.T),M,(M+M.T)/2))
def nn3(Y): De=np.linalg.norm(Y[:,None]-Y[None],axis=2); np.fill_diagonal(De,np.inf); return np.mean([Dt[i].argmin() in De[i].argsort()[:3] for i in range(N)])
def run(A,n,offsets):
    Rc=R.copy(); X=None
    for it in range(6 if offsets else 1):
        D=10**((A-sym(Rc))/(10*n)); np.fill_diagonal(D,0)
        W=np.where(~np.isnan(D),1/np.maximum(D,0.3)**2,0); np.fill_diagonal(W,0); Dz=np.nan_to_num(D)
        f=lambda z:np.sum(W*(np.linalg.norm(z.reshape(N,2)[:,None]-z.reshape(N,2)[None],axis=2)+1e-9-Dz)**2)
        if X is None:
            best=min((minimize(f,np.random.default_rng(s).normal(0,2,2*N),method='L-BFGS-B') for s in range(8)),key=lambda o:o.fun)
        else: best=minimize(f,X.ravel(),method='L-BFGS-B')
        X=best.x.reshape(N,2)
        if offsets:
            E=np.maximum(np.linalg.norm(X[:,None]-X[None],axis=2),0.2); res=R-(A-10*n*np.log10(E))
            tx=np.nan_to_num(np.nanmean(res,0)); rx=np.nan_to_num(np.nanmean(res-tx[None],1)); Rc=R-tx[None]-rx[:,None]
    return nn3(X)
Rr=np.where(np.isnan(sym(R)),-200,sym(R)); np.fill_diagonal(Rr,-999)
print('loudest 3:', round(np.mean([Dt[i].argmin() in np.argsort(-Rr[i])[:3] for i in range(N)]),2))
for A,n in [(-65.8,1.94),(-60,2.0),(-55,2.5),(-70,1.6)]:
    print(f'A={A}, n={n}:  map {run(A,n,False):.2f}   map+offsets {run(A,n,True):.2f}')
