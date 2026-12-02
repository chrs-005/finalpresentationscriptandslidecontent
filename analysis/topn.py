exec(open('nbr_metrics.py').read().split("CLOSE,SEE,FAR")[0])
del R["Random"]; del R["Oracle (true distances)"]; del R["Weighted MDS"]; del R["MLE + offsets (Student-t)"]
names={"Loudest (raw RSSI)":"Loudest","Weighted MDS + offsets":"WMDS+off","MLE + offsets (Gaussian)":"MLE"}
others=lambda i,D:[j for j in np.argsort(D[i],kind='stable') if j!=i]
def topn_in_topk(D,n,k,tol=0.0):
    out=[]
    for i in range(S):
        tr=np.sort(T[i][np.arange(S)!=i]); dn=tr[n-1]
        true=set(j for j in range(S) if j!=i and T[i,j]<=dn+tol+1e-9)   # true top-n (ties / tolerance included)
        need=min(n,len(true)) if tol==0 else n
        pk=set(others(i,D)[:k])
        out.append(min(1.0,len(true&pk)/need))
    return np.array(out)
b=np.random.default_rng(0)
for tol,lab in ((0.0,'strict (ties counted)'),(1.0,'1 m tolerance: anyone within 1 m of your n-th nearest counts')):
    print('\n== '+lab+' ==')
    print('n  k   '+'  '.join(f'{v:>9s}' for v in names.values()))
    for n in (1,3,5):
        for k in sorted({n,n+2,2*n,9} if n<9 else {n}):
            if k<n: continue
            vals={nm:topn_in_topk(R[nm],n,k,tol) for nm in names}
            line=f'{n}  {k:<3d} '+'  '.join(f'{vals[nm].mean()*100:8.1f}%' for nm in names)
            d=vals["MLE + offsets (Gaussian)"]-vals["Loudest (raw RSSI)"]; d2=vals["MLE + offsets (Gaussian)"]-vals["Weighted MDS + offsets"]
            bs=lambda d:(np.percentile([d[b.integers(0,S,S)].mean() for _ in range(2000)],[2.5,97.5])*100)
            l1,h1=bs(d); l2,h2=bs(d2)
            print(line+f'   MLE-loud {d.mean()*100:+.1f} [{l1:+.1f},{h1:+.1f}]  MLE-WMDS {d2.mean()*100:+.1f} [{l2:+.1f},{h2:+.1f}]')
