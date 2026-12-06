"""What do beacons / a lectern device add? Uses the best map (weighted MDS + phone offsets, generic settings)."""
import numpy as np, itertools
from scipy.optimize import linear_sum_assignment
from geo import xyz
m=np.load('algo_maps.npy',allow_pickle=True).item(); nodes=m['nodes']; T=m['T']
Y,_=m['maps']['Weighted MDS + phone offsets']; ix={s:i for i,s in enumerate(nodes)}; N=len(nodes)
ROWS='ABCDEFG'; row=np.array([ROWS.index(s[0]) for s in nodes])
grid=[f'{r}{k}' for r in ROWS for k in range(1,(16 if r=='G' else 20))]; G=np.array([xyz(g,0.5)[:2] for g in grid])

def fit_similarity(src,dst):             # rotation(+flip)+scale+shift that maps src onto dst
    sc,dc=src-src.mean(0),dst-dst.mean(0); U,S,Vt=np.linalg.svd(sc.T@dc); Rm=U@Vt; s=S.sum()/(sc**2).sum()
    return lambda X: s*(X-src.mean(0))@Rm+dst.mean(0)

def beacons(names):
    a=[ix[n] for n in names]; f=fit_similarity(Y[a],T[a]); Z=f(Y)
    rest=[i for i in range(N) if i not in a]
    err=np.linalg.norm(Z[rest]-T[rest],axis=1)
    free=[g for g in grid if g not in names]; Gf=np.array([xyz(g,0.5)[:2] for g in free])
    r,c=linear_sum_assignment(np.linalg.norm(Z[rest][:,None]-Gf[None],axis=2)); snap=[free[j] for j in c]
    true=[nodes[i] for i in rest]
    exact=np.mean([s==t for s,t in zip(snap,true)])
    near=np.mean([abs(ROWS.index(s[0])-ROWS.index(t[0]))<=1 and abs(int(s[1:])-int(t[1:]))<=1 for s,t in zip(snap,true)])
    rowok=np.mean([abs(ROWS.index(s[0])-ROWS.index(t[0]))<=1 for s,t in zip(snap,true)])
    return np.median(err),exact,near,rowok

print('3 beacons (one layout per line): median error, exact seat, within 1 seat each way, within 1 row')
layouts=[('A3','D18','G1'),('A3','A15','G6'),('B1','C17','F5'),('A4','D16','G11')]
res=[beacons(l) for l in layouts]
for l,r in zip(layouts,res): print(l,[round(x,2) for x in r])
print('average',[round(float(np.mean([r[k] for r in res])),2) for k in range(4)])
# all possible triples, to see the spread
allr=[beacons(t) for t in itertools.combinations(nodes,3)]
print('all',len(allr),'triples: median of each metric',[round(float(np.median([r[k] for r in allr])),2) for k in range(4)])

# lectern only: front marker. Rows run along the map's long axis; the lectern says which side is the front.
c=Y-Y.mean(0); _,_,Vt=np.linalg.svd(c,full_matrices=False); along,across=Vt[0],Vt[1]
depth=c@across
for proxy in ('A9','A11','A4'):
    d=depth if depth[ix[proxy]]<np.median(depth) else -depth   # front = lectern side
    order=np.argsort(np.argsort(d)); est_row=np.floor(order/N*7).astype(int)  # split into 7 equal bands
    print('lectern proxy',proxy,'row exact',round(np.mean(est_row==row),2),'row within 1',round(np.mean(abs(est_row-row)<=1),2),
          'front half vs back half right',round(np.mean((d<np.median(d))==(row<=np.median(row))),2))
