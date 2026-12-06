"""Rebuild the seating map from phone-to-phone signals and score it against true seats."""
from load import *; from geo import *
import pandas as pd, numpy as np
from scipy.optimize import minimize, linear_sum_assignment
from scipy.sparse.csgraph import shortest_path
from scipy.spatial import procrustes
from sklearn.manifold import MDS
W=0.5
P=pd.read_csv('pairs.csv')                       # scanner seat 'me' -> heard seat, median rssi
nodes=sorted(set(P.me)|set(P.seat), key=lambda s:('ABCDEFG'.index(s[0]),int(s[1:])))
ix={s:i for i,s in enumerate(nodes)}; N=len(nodes)
T=np.array([xyz(s,W)[:2] for s in nodes])         # true floor positions (x along row, y front->back)
Dtrue=np.linalg.norm(T[:,None]-T[None],axis=2)
# signal matrix, both directions averaged
R=np.full((N,N),np.nan)
for (a,b),g in P.groupby(['me','seat']): R[ix[a],ix[b]]=g['median'].iloc[0]
Rs=np.where(np.isnan(R),R.T,np.where(np.isnan(R.T),R,(R+R.T)/2))
# calibration: same global fit as the analysis (A,n)
x=-10*np.log10(P.d); n,A=np.polyfit(x,P['median'],1)
D=10**((A-Rs)/(10*n)); np.fill_diagonal(D,0)
known=~np.isnan(D); Dfill=shortest_path(np.where(known,D,0),directed=False)
Dfill[np.isinf(Dfill)]=np.nanmax(D)

def score(name,X):
    _,_,disp=procrustes(T,X)                       # align with rotation/scale/flip (uses truth: best case)
    # explicit alignment to get metres
    Tc=T-T.mean(0); Xc=X-X.mean(0); U,S,Vt=np.linalg.svd(Xc.T@Tc); Rm=U@Vt; s=S.sum()/(Xc**2).sum()
    Y=s*Xc@Rm+T.mean(0); err=np.linalg.norm(Y-T,axis=1)
    # neighbour test: true nearest neighbour among reconstructed 3 nearest
    De=np.linalg.norm(Y[:,None]-Y[None],axis=2); np.fill_diagonal(De,np.inf); Dt=Dtrue.copy(); np.fill_diagonal(Dt,np.inf)
    nn=np.mean([Dt[i].argmin() in De[i].argsort()[:3] for i in range(N)])
    # snap to the full seat grid (A1..G19, G1..G15), one person per seat
    grid=[f'{r}{k}' for r in 'ABCDEFG' for k in range(1,(16 if r=='G' else 20))]
    G=np.array([xyz(g,W)[:2] for g in grid]); C=np.linalg.norm(Y[:,None]-G[None],axis=2)
    ri,ci=linear_sum_assignment(C); snapped=[grid[c] for c in ci]
    exact=np.mean([snapped[i]==nodes[i] for i in range(N)])
    within1=np.mean([np.linalg.norm(G[ci[i]]-T[i])<=W*1.01+0.0 or (snapped[i][0]==nodes[i][0] and abs(int(snapped[i][1:])-int(nodes[i][1:]))<=1) or (abs('ABCDEFG'.index(snapped[i][0])-'ABCDEFG'.index(nodes[i][0]))<=1 and snapped[i][1:]==nodes[i][1:]) for i in range(N)])
    return dict(method=name, median_error_m=round(float(np.median(err)),2), nearest_in_top3=round(nn,2), exact_seat=round(exact,2), within_one_seat=round(within1,2)), Y

res=[]; maps={}
# 0) baseline: loudness only (no map) -> neighbour test only
Dt=Dtrue.copy(); np.fill_diagonal(Dt,np.inf); Rr=np.where(np.isnan(Rs),-200,Rs); np.fill_diagonal(Rr,-999)
res.append(dict(method='Loudest 3 (no map)', median_error_m='-', nearest_in_top3=round(np.mean([Dt[i].argmin() in np.argsort(-Rr[i])[:3] for i in range(N)]),2), exact_seat='-', within_one_seat='-'))
# 1) classical MDS
J=np.eye(N)-1/N; B=-0.5*J@(Dfill**2)@J; w,v=np.linalg.eigh(B); X1=v[:,-2:]*np.sqrt(np.maximum(w[-2:],0))
r,Y=score('Classical MDS',X1); res.append(r); maps[r['method']]=Y
# 2) weighted MDS: trust strong (close) links more, ignore missing
Wt=np.where(known,1/np.maximum(D,0.3)**2,0); np.fill_diagonal(Wt,0)
def stress(z):
    X=z.reshape(N,2); E=np.linalg.norm(X[:,None]-X[None],axis=2)+1e-9
    return np.sum(Wt*(E-np.nan_to_num(D))**2)
best=None
for seed in range(8):
    z0=(X1+np.random.default_rng(seed).normal(0,0.5,X1.shape)).ravel()
    o=minimize(stress,z0,method='L-BFGS-B')
    if best is None or o.fun<best.fun: best=o
r,Y=score('Weighted MDS',best.x.reshape(N,2)); res.append(r); maps[r['method']]=Y
# 3) rank-only (non-metric) MDS: uses only the order of loudness, no calibration
nm=MDS(n_components=2,metric=False,dissimilarity='precomputed',random_state=0,n_init=8,normalized_stress='auto')
X3=nm.fit_transform(Dfill); r,Y=score('Rank-only MDS',X3); res.append(r); maps[r['method']]=Y
print(pd.DataFrame(res).to_string(index=False)); print('nodes',N,'measured links',int(known.sum()/2),'of',N*(N-1)//2)
np.save('maps.npy',{'nodes':nodes,'T':T,'maps':maps},allow_pickle=True)

# 4) weighted MDS + per-phone offset correction (each phone is a bit louder/quieter as sender and as listener)
Rraw=R.copy(); Xc=best.x.reshape(N,2)
for it in range(6):
    E=np.linalg.norm(Xc[:,None]-Xc[None],axis=2); E[E<0.2]=0.2
    pred=A-10*n*np.log10(E); res_=Rraw-pred
    tx=np.nan_to_num(np.nanmean(res_,axis=0)); rx=np.nan_to_num(np.nanmean(res_-tx[None],axis=1))
    Rc=Rraw-tx[None]-rx[:,None]
    Rcs=np.where(np.isnan(Rc),Rc.T,np.where(np.isnan(Rc.T),Rc,(Rc+Rc.T)/2))
    D=10**((A-Rcs)/(10*n)); np.fill_diagonal(D,0)
    Wt=np.where(~np.isnan(D),1/np.maximum(D,0.3)**2,0); np.fill_diagonal(Wt,0)
    o=minimize(stress,Xc.ravel(),method='L-BFGS-B'); Xc=o.x.reshape(N,2)
r,Y=score('Weighted MDS + phone offsets',Xc); maps[r['method']]=Y
print(r)
np.save('maps.npy',{'nodes':nodes,'T':T,'maps':maps},allow_pickle=True)
