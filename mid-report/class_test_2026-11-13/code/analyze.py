from load import *; from geo import *
import pandas as pd, numpy as np, json
from scipy.stats import spearmanr
d=load_all(); att=d[d['name'].str.match(PAT)&(d.rssi_dbm<0)].copy(); att['seat']=att.name.str[4:]
s=pd.read_csv('seats.csv'); s=s[~s.scanner.str.contains('empty')&(s.seat_clash!=True)]  # seat_clash: one student wrote a seat that clashed with a classmate's; excluded
pos=dict(zip(s.scanner,s.seat)); typ=dict(zip(s.scanner,s.type))
att=att[att.scanner.isin(pos)]
P=att.groupby(['scanner','seat']).rssi_dbm.agg(['median','count','std']).reset_index()
P['me']=P.scanner.map(pos); P['type']=P.scanner.map(typ)
P=P[P.me!=P.seat]
out={}
for w in (0.3,0.5):
    P['d']=[dist(a,b,w) for a,b in zip(P.me,P.seat)]
    x=-10*np.log10(P.d); n,A=np.polyfit(x,P['median'],1)  # median = A + n*(-10log d)
    res=P['median']-(A+n*x)
    rhos=[spearmanr(g['median'],g.d).correlation for _,g in P.groupby('scanner') if len(g)>5]
    # neighbour test: per scanner, loudest heard seat -> true distance
    top1=[]; top3hit=[]; nn_found=[]
    for sc,g in P.groupby('scanner'):
        g=g.sort_values('median',ascending=False)
        top1.append(g.d.iloc[0])
        close=set(g[g.d<=1.0].seat)
        if close:
            top3hit.append(len(close & set(g.seat.iloc[:3]))>0)
    out[w]=dict(n=round(n,2),A=round(A,1),resid_sd=round(res.std(),1),
        rho_median=round(np.median(rhos),2),
        top1_within_1m=round(np.mean(np.array(top1)<=1.0),2),
        top1_median_dist=round(float(np.median(top1)),2),
        closeneighbour_in_top3=round(np.mean(top3hit),2),
        pairs=len(P), scanners=P.scanner.nunique())
print(json.dumps(out,indent=1))
# within-pair spread and device offsets
print('median within-pair sd (dB):', round(P['std'].median(),1), ' median readings/pair', P['count'].median())
P['d']=[dist(a,b,0.5) for a,b in zip(P.me,P.seat)]
x=-10*np.log10(P.d); n,A=np.polyfit(x,P['median'],1); P['res']=P['median']-(A+n*x)
print('scanner type offset (dB):', P.groupby('type').res.mean().round(1).to_dict(), P.groupby('type').scanner.nunique().to_dict())
# distance bins
P['bin']=pd.cut(P.d,[0,1,2,3,4,6,10])
print(P.groupby('bin')['median'].agg(['median','count']).round(1))
P.to_csv('pairs.csv',index=False)
