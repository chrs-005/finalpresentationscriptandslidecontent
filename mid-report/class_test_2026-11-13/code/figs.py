import numpy as np, pandas as pd, matplotlib
matplotlib.use('Agg'); import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle
from geo import xyz
ROWS='ABCDEFG'; NS={r:(15 if r=='G' else 19) for r in ROWS}
P=pd.read_csv('pairs.csv')
m=np.load('algo_maps.npy',allow_pickle=True).item(); nodes=m['nodes']; T=m['T']; ix={s:i for i,s in enumerate(nodes)}
Y,_=m['maps']['Weighted MDS + phone offsets']
def room(ax):
    for r in ROWS:
        for k in range(1,NS[r]+1):
            ax.add_patch(Rectangle((k-.45,ROWS.index(r)-.4),.9,.8,fc='#f2f3f5',ec='#d9dce1',lw=.5,zorder=0))
    ax.set_xlim(.3,19.7); ax.set_ylim(-1.3,6.6); ax.set_yticks(range(7)); ax.set_yticklabels(list(ROWS))
    ax.set_xticks(range(1,20)); ax.tick_params(labelsize=7,length=0)
    for sp in ax.spines.values(): sp.set_visible(False)
    ax.text(10,-1.05,'FRONT  (board / lectern)',ha='center',fontsize=7.5,color='#666')
cell=lambda s:(int(s[1:]),ROWS.index(s[0]))

# ---------- Figure 1: signal heatmaps for 4 example phones ----------
fig,axs=plt.subplots(2,2,figsize=(13,6.6),dpi=160)
norm=matplotlib.colors.Normalize(-90,-50); cmap=plt.get_cmap('viridis')
for ax,b in zip(axs.ravel(),['A4','C8','D17','G1']):
    room(ax); g=P[P.seat==b]
    for _,r in g.iterrows():
        x,y=cell(r.me); ax.add_patch(Rectangle((x-.45,y-.4),.9,.8,fc=cmap(norm(r['median'])),ec='white',lw=.5,zorder=1))
        ax.text(x,y,f"{r['median']:.0f}",ha='center',va='center',fontsize=5.3,color='white' if r['median']<-68 else 'black',zorder=2)
    x,y=cell(b); ax.scatter([x],[y],marker='*',s=170,color='#d4572a',ec='black',lw=.6,zorder=3)
    ax.set_title(f'Phone at {b} (star): how loud it was at each listening seat',loc='left',fontsize=9.5)
sm=plt.cm.ScalarMappable(norm=norm,cmap=cmap); cb=fig.colorbar(sm,ax=axs,shrink=.6,pad=.01); cb.set_label('Signal (dBm): yellow = loud, purple = faint',fontsize=8)
fig.suptitle('ALH, Nov 13: loudness spreads out from each phone, with patches of noise',x=.02,ha='left',fontsize=12)
fig.text(.02,.01,'Grey seats had no listening phone. Numbers = median of about 15 readings.',fontsize=7,color='#555')
plt.savefig('alh_signal_heatmaps.png',bbox_inches='tight')

# ---------- alignment helpers ----------
def sim(src,dst):
    sc,dc=src-src.mean(0),dst-dst.mean(0); U,S,Vt=np.linalg.svd(sc.T@dc); Rm=U@Vt; s=S.sum()/(sc**2).sum()
    return lambda X: s*(X-src.mean(0))@Rm+dst.mean(0)
toseat=lambda Pm: np.c_[Pm[:,0]/0.5, Pm[:,1]/0.8]        # metres -> (seat number, row index)
Zbest=toseat(sim(Y,T)(Y)); BEA=['A3','D18','G1']; a=[ix[b] for b in BEA]; Zbea=toseat(sim(Y[a],T[a])(Y))
Tc=toseat(T)

# ---------- Figure 2: rebuilt map on the real seats ----------
fig,axs=plt.subplots(2,1,figsize=(11,9),dpi=160)
for ax,Z,title in [(axs[0],Zbest,'Best case: map turned onto the room using all true seats'),(axs[1],Zbea,f'Realistic: map turned using only 3 beacons ({", ".join(BEA)})')]:
    room(ax)
    X0,X1,Y0,Y1=-2.5,21.8,-2.4,8.2
    Zc=np.c_[np.clip(Z[:,0],X0+.3,X1-.3),np.clip(Z[:,1],Y0+.3,Y1-.3)]; out=(Zc!=Z).any(1)
    err=np.linalg.norm((Z-Tc)*[0.5,0.8],axis=1); keep=np.ones(len(Z),bool)
    if 'beacons' in title: keep[a]=False
    for t,z in zip(Tc,Zc): ax.plot([t[0],z[0]],[t[1],z[1]],color='#9aa0a6',lw=.8,zorder=1)
    ax.scatter(Tc[:,0],Tc[:,1],s=30,color='#1f5fa8',zorder=2,label='True seat')
    ax.scatter(Zc[~out,0],Zc[~out,1],s=30,fc='white',ec='#d4572a',lw=1.4,zorder=3,label='Where the method put it')
    ax.scatter(Zc[out,0],Zc[out,1],marker='>',s=45,color='#d4572a',zorder=3,label='Landed off the picture')
    for i in np.where(out & (err>2.5))[0]: ax.annotate(f'{nodes[i]}: {err[i]:.1f} m off',Zc[i],fontsize=6.5,color='#d4572a',xytext=(-4,6),textcoords='offset points',ha='right')
    if 'beacons' in title: ax.scatter(Tc[a,0],Tc[a,1],marker='s',s=90,fc='none',ec='black',lw=1.4,zorder=4,label='Beacon (known seat)')
    ax.set_title(f'{title}\ntypical error {np.median(err[keep]):.1f} m',loc='left',fontsize=10)
    ax.legend(frameon=False,fontsize=7.5,loc='upper right',ncol=4); ax.set_xlim(X0,X1); ax.set_ylim(Y0,Y1+0.6)
fig.text(.02,.01,'Best method: weighted MDS + learned phone loudness, generic signal settings. Grey line = how far each phone landed from its true seat.',fontsize=7,color='#555')
plt.tight_layout(rect=(0,.02,1,1)); plt.savefig('alh_rebuilt_map.png')

# ---------- Figure 3: accuracy heatmap ----------
Dt=np.linalg.norm(T[:,None]-T[None],axis=2); np.fill_diagonal(Dt,np.inf)
De=np.linalg.norm(Y[:,None]-Y[None],axis=2); np.fill_diagonal(De,np.inf)
found=np.array([Dt[i].argmin() in De[i].argsort()[:3] for i in range(len(nodes))])
err=np.linalg.norm((Zbea-Tc)*[0.5,0.8],axis=1)
fig,ax=plt.subplots(figsize=(12,4.6),dpi=160); room(ax)
cm=plt.get_cmap('RdYlGn_r'); nm=matplotlib.colors.Normalize(0,2.5)
for i,s in enumerate(nodes):
    x,y=cell(s); isb=s in BEA
    ax.add_patch(Rectangle((x-.45,y-.4),.9,.8,fc='#ffffff' if isb else cm(nm(err[i])),ec='black' if isb else 'white',lw=1.2 if isb else .5,zorder=1))
    dark=(not isb) and (err[i]>1.9 or err[i]<0.35); tc='white' if dark else 'black'
    ax.text(x,y+.13,'B' if isb else f'{err[i]:.1f}',ha='center',va='center',fontsize=6,color=tc,zorder=2)
    ax.text(x,y-.2,'✓' if found[i] else '✗',ha='center',va='center',fontsize=7.5,fontweight='bold',color=tc if dark else ('#0b5d1e' if found[i] else '#8b0000'),zorder=2)
sm=plt.cm.ScalarMappable(norm=nm,cmap=cm); cb=fig.colorbar(sm,ax=ax,shrink=.8,pad=.01); cb.set_label('Position error (m), using 3 beacons',fontsize=8)
ax.set_title(f'How well the best method did, seat by seat: real closest neighbour found ✓ {found.mean()*100:.0f}% of phones; typical error {np.median(np.delete(err,a)):.1f} m',loc='left',fontsize=10)
fig.text(.02,.01,'Number = metres between true seat and rebuilt position (map turned with beacons at A3, D18, G1, marked B). ✓/✗ = is the real closest neighbour among the 3 phones the method picks (needs no beacons).',fontsize=7,color='#555')
plt.savefig('alh_accuracy_heatmap.png',bbox_inches='tight')
print('found',found.mean(),'median err beacons',np.median(np.delete(err,a)))
