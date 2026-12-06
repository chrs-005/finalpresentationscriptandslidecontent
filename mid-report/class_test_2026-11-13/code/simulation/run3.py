import json, numpy as np, sim2
rng=np.random.default_rng(11); K="Smart counting (two scores)"; TR=250
def collect(c,r,far,S):
    rami,hon=[],[]
    while len(rami)<TR:
        o=sim2.run_once(rng,c,r,far,S)
        if o is None: continue
        rami.append(o[K]["rami"]); hon.append(o[K]["honest"])
    return np.array(rami),np.concatenate(hon)
out={}
S=dict(sim2.SETTINGS,bt_mode="real_offsets",liars_together=True)
for far in (0.0,0.2,0.5,0.8):
    _,hon=collect(0,10,far,S); cut=np.quantile(hon,0.02)
    out[far]={c:float(np.mean(collect(c,10,far,S)[0]>=cut)) for c in (2,4,6)}
    print('far share',far,out[far],flush=True)
json.dump(out,open('results3.json','w'),indent=1)
