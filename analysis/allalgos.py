import warnings; warnings.filterwarnings("ignore")
exec(open('nbr_metrics.py').read().split("rng=np.random.default_rng(3)")[0])
import networkx as nx, cvxpy as cp
from sklearn.manifold import MDS, Isomap, TSNE, SpectralEmbedding
rng=np.random.default_rng(3)
def wq(Dh,k=5,slack=1.0):
    out=[]
    for i in range(S):
        p=[j for j in np.argsort(Dh[i],kind='stable') if j!=i][:k]; tr=np.sort(T[i][np.arange(S)!=i]); out.append((T[i,p]<=tr[k-1]+slack+1e-9).mean())
    return np.array(out)
def hit3(Dh):
    return np.mean([np.argsort(T[i])[1] in [j for j in np.argsort(Dh[i],kind='stable') if j!=i][:3] for i in range(S)])
D0=dist_from(m); Xc=cmds(D0); Xw=wmds(D0,Xc)
def corrected(m,X):
    d=pdist(X)+np.eye(len(X)); pred=-60-20*np.log10(np.maximum(d,0.3)); res=m-pred
    rxo=np.nan_to_num(np.nanmean(res,1)); txo=np.nan_to_num(np.nanmean(res-rxo[:,None],0)); return m-rxo[:,None]-txo[None,:]
Xwo=offsets_iter(m,Xw); mc=corrected(m,Xwo); Dc=dist_from(mc)
s=sym_rssi(m); s=np.where(np.isnan(s),-120,s)
def sdp(D,l1=True):
    n=len(D); G=cp.Variable((n,n),PSD=True); E=[]
    W=1/np.maximum(D,0.3)**2
    idx=[(i,j) for i in range(n) for j in range(i+1,n)]
    expr=cp.hstack([G[i,i]+G[j,j]-2*G[i,j]-D[i,j]**2 for i,j in idx]); w=np.array([W[i,j] for i,j in idx])
    obj=cp.sum(cp.multiply(w,cp.abs(expr))) if l1 else cp.sum(cp.multiply(w,cp.square(expr)))
    cp.Problem(cp.Minimize(obj+1e-3*cp.trace(G)),[cp.sum(G,axis=0)==0]).solve(solver='SCS',max_iters=4000)
    v,U=np.linalg.eigh(G.value); return U[:,-2:]*np.sqrt(np.maximum(v[-2:],0))
def lap(D,sig=None):
    sig=sig or np.median(D); A=np.exp(-(D/sig)**2); np.fill_diagonal(A,0); return SpectralEmbedding(2,affinity='precomputed').fit_transform(A)
def diffusion(D,t=2):
    sig=np.median(D); K=np.exp(-(D/sig)**2); P=K/K.sum(1,keepdims=True); v,U=np.linalg.eig(P); o=np.argsort(-v.real); return (U.real[:,o[1:3]]*(v.real[o[1:3]]**t))
def dcspec(s):
    n=len(s); J=np.eye(n)-1/n; B=J@s@J; v,U=np.linalg.eigh(B); return U[:,-2:]*np.sqrt(np.maximum(v[-2:],0))
def bourgain(D,seed=0):
    r=np.random.default_rng(seed); n=len(D); cols=[]
    for j in range(int(np.log2(n))+1):
        for _ in range(int(np.log2(n))+1):
            Sset=r.choice(n,min(n,2**j),replace=False); cols.append(D[:,Sset].min(1))
    E=np.array(cols).T; E=E-E.mean(0); U,sv,_=np.linalg.svd(E,full_matrices=False); return U[:,:2]*sv[:2]
def spring(D,seed=0):
    G=nx.Graph(); n=len(D)
    for i in range(n):
        for j in np.argsort(D[i])[1:9]: G.add_edge(i,int(j),weight=1/max(D[i,j],0.3))
    pos=nx.spring_layout(G,weight='weight',seed=seed,iterations=300); return np.array([pos[i] for i in range(n)])
R={}
R[('Baseline','Loudest signal')]=-s
R[('Spectral','Classical MDS')]=pdist(Xc)
R[('Spectral','Classical MDS + offsets')]=pdist(cmds(Dc))
R[('Spectral','Laplacian eigenmap')]=pdist(lap(D0))
R[('Spectral','Diffusion map')]=pdist(diffusion(D0))
R[('Spectral','Double-centred spectral')]=pdist(dcspec(s))
R[('Stress & graph','Weighted MDS')]=pdist(Xw)
R[('Stress & graph','Weighted MDS + offsets')]=pdist(Xwo)
R[('Stress & graph','Non-metric MDS')]=pdist(MDS(2,metric=False,dissimilarity='precomputed',random_state=0,n_init=4).fit_transform(D0))
R[('Stress & graph','Isomap')]=pdist(Isomap(n_neighbors=8,n_components=2,metric='precomputed').fit_transform(D0))
R[('Stress & graph','Spring layout')]=pdist(spring(D0))
R[('Stress & graph','t-SNE')]=pdist(TSNE(2,perplexity=6,metric='precomputed',init='random',random_state=0).fit_transform(D0))
R[('Metric embedding','Bourgain')]=pdist(bourgain(D0))
R[('Metric embedding','Min-distortion SDP')]=pdist(sdp(D0,l1=False))
R[('Convex SDP','SDP (L1)')]=pdist(sdp(D0,l1=True))
R[('Convex SDP','SDP + offsets')]=pdist(sdp(Dc,l1=True))
for nm,kd in (('MLE + offsets','gauss'),('Student-t + offsets','t'),('Robust (Huber) + offsets','huber'),('Blocked-link mixture','mix')):
    X,_,_=mle_multi(m,kd,rng,starts=6); R[('MLE',nm)]=pdist(X)
rows=[]
for (f,n),Dh in R.items(): rows.append((f,n,round(wq(Dh).mean()*100),round(hit3(Dh)*38)))
import json; json.dump(rows,open('allalgos.json','w'),indent=0)
for r in rows: print(f'{r[0]:18s} {r[1]:28s} WQ {r[2]:3d}%  hit3 {r[3]}/38')
