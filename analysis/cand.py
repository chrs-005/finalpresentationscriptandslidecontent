exec(open('nbr_metrics.py').read().split("CLOSE,SEE,FAR")[0])
import itertools
del R["Random"]
b=np.random.default_rng(0); rows=[]
def phone_scores(Dh):
    o={}
    for k in (3,5):
        P=[[j for j in np.argsort(Dh[i],kind='stable') if j!=i][:k] for i in range(S)]
        o[f"safe@{k} (picks<=3m)"]=np.array([(T[i,p]<=3).mean() for i,p in enumerate(P)])
        o[f"all{k}<=3m"]=np.array([float((T[i,p]<=3).all()) for i,p in enumerate(P)])
        o[f"any-close@{k} (>=1 within 1m)"]=np.array([float((T[i,p]<=1).any()) for i,p in enumerate(P)])
        o[f"all{k}<=2.5m"]=np.array([float((T[i,p]<=2.5).all()) for i,p in enumerate(P)])
    # pairwise order: for phone i, pairs (j,l) with |T_ij-T_il|>1m, predicted order correct
    po=[]
    for i in range(S):
        c=t=0
        for j,l in itertools.combinations([x for x in range(S) if x!=i],2):
            if abs(T[i,j]-T[i,l])>1.0:
                t+=1; c+= (T[i,j]<T[i,l])==(Dh[i,j]<Dh[i,l])
        po.append(c/t)
    o["order acc (gap>1m)"]=np.array(po)
    return o
sc={nm:phone_scores(Dh) for nm,Dh in R.items()}
names=list(sc); mets=list(sc[names[0]])
print(f"{'metric':32s}"+"".join(f"{n[:14]:>16s}" for n in names))
for mt in mets:
    print(f"{mt:32s}"+"".join(f"{sc[n][mt].mean():16.3f}" for n in names))
mle="MLE + offsets (Gaussian)"
for mt in mets:
    for other in ("Loudest (raw RSSI)","Weighted MDS + offsets","Weighted MDS"):
        d=sc[mle][mt]-sc[other][mt]; bs=[d[b.integers(0,S,S)].mean() for _ in range(3000)]
        print(f"{mt:30s} vs {other[:22]:22s} {d.mean():+.3f} [{np.percentile(bs,2.5):+.3f},{np.percentile(bs,97.5):+.3f}]")
