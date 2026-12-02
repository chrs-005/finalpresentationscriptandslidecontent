exec(open('nbr_metrics.py').read().split("CLOSE,SEE,FAR")[0])
del R["Random"]
nn1=np.sort(T,1)[:,1]; print("phones whose nearest is >1.5m:",[ (codes[i],round(nn1[i],2)) for i in range(S) if nn1[i]>1.5])
b=np.random.default_rng(0)
def sc(Dh,k,slack=None,rankx=None):
    out=[]
    for i in range(S):
        p=[j for j in np.argsort(Dh[i],kind='stable') if j!=i][:k]
        tr=np.sort(T[i][np.arange(S)!=i])
        if slack is not None: thr=tr[k-1]+slack; out.append((T[i,p]<=thr+1e-9).mean())
        else: thr=tr[rankx-1]; out.append((T[i,p]<=thr+1e-9).mean())
    return np.array(out)
cfg=[("in true top-k",dict(rankx=None)),]
tests=[]
for k in (3,5):
    tests+= [(f"k={k} pick among true {k} nearest",k,dict(rankx=k)),
             (f"k={k} pick among true {2*k} nearest",k,dict(rankx=2*k)),
             (f"k={k} pick <= true {k}th-nearest dist +0.5m",k,dict(slack=0.5)),
             (f"k={k} pick <= true {k}th-nearest dist +1m",k,dict(slack=1.0))]
mle="MLE + offsets (Gaussian)"
for name,k,kw in tests:
    v={n:sc(Dh,k,**kw) for n,Dh in R.items()}
    line=f"{name:42s} "+"  ".join(f"{n.split(' (')[0][:12]}={v[n].mean():.3f}" for n in R)
    print(line)
    for o in ("Loudest (raw RSSI)","Weighted MDS + offsets"):
        d=v[mle]-v[o]; bs=[d[b.integers(0,S,S)].mean() for _ in range(3000)]
        print(f"     vs {o[:22]:22s} {d.mean():+.3f} [{np.percentile(bs,2.5):+.3f},{np.percentile(bs,97.5):+.3f}]")
