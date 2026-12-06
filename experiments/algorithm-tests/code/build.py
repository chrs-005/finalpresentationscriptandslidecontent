exec(open('load.py').read())
import numpy as np, pandas as pd, itertools
from scipy.optimize import linear_sum_assignment
def seat_xy(c):
    return np.array([0.5*int(c[1:]), 0.8*(ord(c[0])-65)])
codes=sorted({c for d in recs.values() for c in d.code.unique()},key=lambda c:(c[0],int(c[1:])))
S=len(codes); idx={c:i for i,c in enumerate(codes)}
P=np.array([seat_xy(c) for c in codes])
DT=np.linalg.norm(P[:,None]-P[None],axis=2)
MAIN=("2026-11-13T08:10:00Z","2026-11-13T08:11:00Z")
t0,t1=pd.Timestamp(MAIN[0]),pd.Timestamp(MAIN[1])
rows={}
for k,d in recs.items():
    dm=d[(d.t>=t0)&(d.t<=t1)]
    src=dm if dm.code.nunique()>=15 else d
    g=src.groupby("code").rssi_dbm.agg(["mean","count"])
    rows[k]=g
names=list(rows)
M=np.full((len(names),S),np.nan); C=np.zeros((len(names),S))
for a,k in enumerate(names):
    for c,r in rows[k].iterrows(): M[a,idx[c]]=r["mean"]; C[a,idx[c]]=r["count"]
# seat assignment: own seat is absent from the recording; resolve by Hungarian on geometric fit
absent=~np.isfinite(M)
cost=np.full((len(names),S),1e6)
for a in range(len(names)):
    for s in range(S):
        if not absent[a,s]: continue
        ok=np.isfinite(M[a]); ok[s]=False
        if ok.sum()<4: continue
        x=-20*np.log10(np.maximum(DT[s,ok],0.4)); y=M[a,ok]
        # fit slope free in [-30,-10]/dec? use fixed n=2 plus per-listener intercept
        res=y-x*1.0 - np.mean(y-x)
        cost[a,s]=np.mean(res**2)
r,c=linear_sum_assignment(cost)
own={names[a]:codes[s] for a,s in zip(r,c) if cost[a,s]<1e5}
second={}
for a,k in enumerate(names):
    cs=np.sort(cost[a])[:2]; second[k]=(cs[0],cs[1],int(absent[a].sum()))
if __name__=="__main__":
    print(S,"sender seats;",len(names),"listener files;",len(own),"matched")
    for k in names: print(f"{k:24s} seat={own.get(k,'?'):4s} cost={second[k][0]:6.1f} next={second[k][1]:6.1f} ncand={second[k][2]}")
    np.savez("table.npz",M=M,C=C,codes=codes,names=names,own=[own.get(k,"") for k in names])
