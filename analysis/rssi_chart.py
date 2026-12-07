import numpy as np, pandas as pd, matplotlib
matplotlib.use('Agg'); import matplotlib.pyplot as plt
df=pd.read_csv('data/pairwise_rssi_mean_dbm.csv',index_col=0)
xy=lambda c: np.array([0.5*int(c[1:]),0.8*(ord(c[0])-65)])
L,S,D,R=[],[],[],[]
for li in df.index:
    for sj in df.columns:
        v=df.loc[li,sj]
        if li!=sj and not np.isnan(v):
            d=np.linalg.norm(xy(li)-xy(sj))
            if d>0: L.append(li);S.append(sj);D.append(d);R.append(v)
D=np.array(D);R=np.array(R)
x=np.log10(D); A=np.vstack([np.ones_like(x),x]).T
c,_,_,_=np.linalg.lstsq(A,R,rcond=None); res=R-A@c
print('n=',-c[1]/10,'R2=',1-res.var()/R.var(), len(R))
# offsets
ls=sorted(set(L)); ss=sorted(set(S)); li={k:i for i,k in enumerate(ls)}; si={k:i for i,k in enumerate(ss)}
X=np.zeros((len(R),2+len(ls)+len(ss))); X[:,0]=1;X[:,1]=x
for k,(a,b) in enumerate(zip(L,S)): X[k,2+li[a]]=1; X[k,2+len(ls)+si[b]]=1
cc,*_=np.linalg.lstsq(X,R,rcond=None); r2=R-X@cc
print('expl by offsets of residual var', 1-r2.var()/res.var())
t=cc[2+len(ls):]; print('tx sd',t.std())
from matplotlib import font_manager as fm
for f in fm.findSystemFonts('/usr/share/fonts/opentype/inter'): fm.fontManager.addfont(f)
plt.rcParams.update({'font.family':'Inter','font.size':26,'axes.edgecolor':'#2c3150','axes.labelcolor':'#aab2d8','xtick.color':'#aab2d8','ytick.color':'#aab2d8','axes.unicode_minus':True,'axes.labelsize':26,'xtick.labelsize':26,'ytick.labelsize':26,'axes.labelpad':14})
fig,ax=plt.subplots(figsize=(10.5,7.4),dpi=150); fig.patch.set_alpha(0); ax.set_facecolor('none')
ax.scatter(D,R,s=30,c='#2ff3e0',alpha=0.5,edgecolors='none')
dd=np.linspace(D.min(),D.max(),100); ax.plot(dd,c[0]+c[1]*np.log10(dd),color='#ffffff',lw=4,zorder=3)
ax.set_xscale('log'); ax.set_xlabel('Distance (m)'); ax.set_ylabel('Signal strength (dBm)')
ax.minorticks_off(); ax.set_xticks([0.5,1,2,4,8]); ax.set_xticklabels(['0.5','1','2','4','8'])
ax.set_yticks([-40,-60,-80,-100]); ax.set_yticklabels(['\u221240','\u221260','\u221280','\u2212100'])
ax.tick_params(length=0,pad=10)
for s_ in ['top','right','left']: ax.spines[s_].set_visible(False)
ax.grid(axis='y',alpha=0.14,color='#8890b8'); ax.grid(axis='x',visible=False)
fig.tight_layout(); fig.savefig('/tmp/chart.png',transparent=True)
