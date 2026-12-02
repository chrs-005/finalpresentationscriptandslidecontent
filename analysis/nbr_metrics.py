import sys, numpy as np, pandas as pd
sys.path.insert(0,'/tmp/fyp/FYP_algorithm_tests/code'); sys.argv=['x']
from bench import *
df=pd.read_csv('/tmp/fyp/FYP_algorithm_tests/data/pairwise_rssi_mean_dbm.csv',index_col=0)
codes=list(df.columns); idx={c:i for i,c in enumerate(codes)}; S=len(codes)
m=np.full((S,S),np.nan)
for r,row in df.iterrows(): m[idx[r]]=row[codes].values.astype(float)
np.fill_diagonal(m,np.nan)
xy=lambda c: np.array([0.5*int(c[1:]),0.8*(ord(c[0])-65)])
pos=np.array([xy(c) for c in codes]); T=pdist(pos)
print("readings",np.isfinite(m).sum(),"phones",S)
rng=np.random.default_rng(3)
D0=dist_from(m); Xw0=wmds(D0,cmds(D0))
s=sym_rssi(m); s=np.where(np.isnan(s),-120,s)
R={"Random":None,"Loudest (raw RSSI)":-s,"Weighted MDS":pdist(Xw0),
   "Weighted MDS + offsets":pdist(offsets_iter(m,Xw0))}
for nm,kd in (("MLE + offsets (Gaussian)","gauss"),("MLE + offsets (Student-t)","t")):
    X,_,_=mle_multi(m,kd,rng,starts=6); R[nm]=pdist(X)
R["Oracle (true distances)"]=T
CLOSE,SEE,FAR=1.0,2.0,3.0
def picks(Dh,i,k,rg):
    others=[j for j in range(S) if j!=i]
    if Dh is None: return list(rg.choice(others,k,replace=False))
    return [j for j in np.argsort(Dh[i],kind='stable') if j!=i][:k]
rows=[];per={}
for nm,Dh in R.items():
    for k in (3,5,9):
        reps=200 if Dh is None else 1; acc=[]
        for rep in range(reps):
            rg=np.random.default_rng(rep); P=[]
            for i in range(S):
                p=picks(Dh,i,k,rg); d=T[i,p]; c=set(np.where((T[i]<=CLOSE)&(T[i]>0))[0])
                nn=np.argsort(T[i])[1]
                P.append([(d<=CLOSE).mean(),(d<=SEE).mean(),(d>FAR).mean(),
                          len(c&set(p))/len(c) if c else np.nan, float(nn in p), np.median(d)])
            acc.append(np.array(P))
        A=np.nanmean(np.stack(acc),axis=0)
        if Dh is not None: per[(nm,k)]=A
        rows.append([nm,k]+list(np.nanmean(A,axis=0)))
out=pd.DataFrame(rows,columns=["method","k","prec<=1m","prec<=2m","far>3m","recall_close","nearest_in_k","median_m"])
pd.set_option('display.width',200); print(out.round(3).to_string(index=False))
out.to_csv('/home/claude/metrics/neighbour_metrics.csv',index=False)
# paired bootstrap: MLE gauss vs loudest, prec<=2m and far
b=np.random.default_rng(0)
for k in (3,5,9):
  for col,name in ((1,"prec<=2m"),(2,"far>3m"),(0,"prec<=1m")):
    a=per[("MLE + offsets (Gaussian)",k)][:,col]; l=per[("Loudest (raw RSSI)",k)][:,col]
    dd=a-l; bs=[dd[b.integers(0,S,S)].mean() for _ in range(4000)]
    print(f"k={k} {name}: MLE-loud {dd.mean():+.3f} [{np.percentile(bs,2.5):+.3f},{np.percentile(bs,97.5):+.3f}]")
# how many true neighbours each phone has within 1m / 2m
print("true close per phone (median,min,max):",np.median(((T<=CLOSE)&(T>0)).sum(1)),((T<=CLOSE)&(T>0)).sum(1).min(),((T<=CLOSE)&(T>0)).sum(1).max())
print("true within 2m per phone median:",np.median(((T<=SEE)&(T>0)).sum(1)))
