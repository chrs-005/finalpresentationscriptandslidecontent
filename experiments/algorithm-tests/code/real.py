import numpy as np, sys
sys.argv=['x']
import bench
from bench import *
d=np.load("table.npz",allow_pickle=True)
Mr,codes,names,own=d["M"],list(d["codes"]),list(d["names"]),list(d["own"])
S=len(codes); idx={c:i for i,c in enumerate(codes)}
m=np.full((S,S),np.nan)            # m[i,j]: listener seat i hears sender seat j
for a,o in enumerate(own):
    m[idx[o]]=Mr[a]
np.fill_diagonal(m,np.nan)
def xy(c): return np.array([0.5*int(c[1:]),0.8*(ord(c[0])-65)])
pos=np.array([xy(c) for c in codes])
print("readings:",np.isfinite(m).sum(),"directed pairs; listeners",np.isfinite(m).any(1).sum())
nb=real_nbrs(pos); print("phones with >=1 real neighbour:",sum(1 for c in nb if c),"of",S)
rng=np.random.default_rng(3)
D0=dist_from(m); X0=cmds(D0); Xw0=wmds(D0,X0)
res={}
s=sym_rssi(m); s=np.where(np.isnan(s),-120,s); res["loud3"]=(-s,None)
Xw=offsets_iter(m,Xw0); res["wmds+off (ALH winner)"]=(pdist(Xw),Xw)
Xi=offsets_iter(m,Xw0,irls=True); res["wmds-IRLS+off (Patane)"]=(pdist(Xi),Xi)
for name,kind in (("MLE gauss","gauss"),("MLE student-t","t"),("MLE robust (pseudo-Huber)","huber"),("MLE blocked-link mixture","mix")):
    X,fv,th=mle_multi(m,kind,rng,starts=6); res[name]=(pdist(X),X); print(name,"A,n=",np.round(th,2))
def per_phone(Dh):
    hit,prec=[],[]
    for i,c in enumerate(nb):
        if not c: hit.append(np.nan); prec.append(np.nan); continue
        top=[j for j in np.argsort(Dh[i]) if j!=i][:3]
        dn=np.argsort(pos_d[i])[1]               # single closest true phone
        hit.append(float(dn in top)); prec.append(len(c&set(top))/min(3,len(c)))
    return np.array(hit),np.array(prec)
pos_d=np.linalg.norm(pos[:,None]-pos[None],axis=2)
out={}
for k,(Dh,X) in res.items(): out[k]=per_phone(Dh)
rb=np.random.default_rng(0)
base=out["wmds+off (ALH winner)"][0]; ok=~np.isnan(base)
print(f"\n{'method':30s} closest-in-top3   real-nbrs-in-top3   pos.err   paired diff vs winner (95% bootstrap)")
for k,(h,p) in out.items():
    ok=~np.isnan(h); hh=h[ok]; pp=p[ok]; bb=base[ok]
    bs=[ (hh-bb)[rb.integers(0,ok.sum(),ok.sum())].mean() for _ in range(4000)]
    e=rmse(res[k][1],pos) if res[k][1] is not None else float('nan')
    print(f"{k:30s} {hh.mean():.3f} ({int(hh.sum())}/{ok.sum()})     {pp.mean():.3f}        {e:5.2f}    {np.mean(hh-bb):+.3f} [{np.percentile(bs,2.5):+.3f},{np.percentile(bs,97.5):+.3f}]")
