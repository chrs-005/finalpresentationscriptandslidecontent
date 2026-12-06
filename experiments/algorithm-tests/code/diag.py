import numpy as np, sys
exec(open('real.py').read().split("rng=np.random")[0])
pos_d=np.linalg.norm(pos[:,None]-pos[None],axis=2)
def score(Dh):
    h=[];p=[]
    for i,c in enumerate(nb):
        if not c: continue
        top=[j for j in np.argsort(Dh[i]) if j!=i][:3]
        h.append(np.argsort(pos_d[i])[1] in top); p.append(len(c&set(top))/min(3,len(c)))
    return np.mean(h),np.mean(p)
import bench
def winner(m,A0=-60,fill=-95.0,iters=6,init="cmds",seed=0):
    old=bench.dist_from
    def df(mm,A=A0,n=2.0,fill_=fill): return old(mm,A,n,fill_)
    bench.dist_from=df
    try:
        D0=df(m); rng=np.random.default_rng(seed)
        X0=cmds(D0) if init=="cmds" else rng.normal(0,3,(len(m),2))
        X=bench.offsets_iter(m,wmds(D0,X0),iters=iters)
    finally: bench.dist_from=old
    return pdist(X)
print("A0 sweep (deck: 79-86% each):")
for A0 in (-55,-60,-65,-70): print(" A0",A0,[round(x,3) for x in score(winner(m,A0))])
print("fill value:",[(f,round(score(winner(m,fill=f))[0],3)) for f in (-85,-90,-95,-100,-110)])
print("iterations:",[(k,round(score(winner(m,iters=k))[0],3)) for k in (0,1,2,6,12)])
print("random init, 10 seeds (closest-in-top3):",[round(score(winner(m,init="rand",seed=s))[0],2) for s in range(10)])
# data-scarcity: only listener rows count; how many phones have own row
print("listener rows:",np.isfinite(m).any(1).sum(),"of",len(m))
# does offset step help? compare iters=0 (plain wMDS)
# pairs: deck 1134 vs mine
print("pairs",np.isfinite(m).sum())
# reciprocity and spread
both=np.isfinite(m)&np.isfinite(m.T); iu=np.triu_indices(len(m),1)
dd=np.linalg.norm(pos[:,None]-pos[None],axis=2)
ok=np.isfinite(m)
x=np.log10(dd[ok]+1e-9); y=m[ok]; k=np.polyfit(x,y,1); print("slope dB/dec",round(k[0],1),"=>",round(k[0]*np.log10(2),1),"dB per doubling; spread",round(np.std(y-np.polyval(k,x)),1))
