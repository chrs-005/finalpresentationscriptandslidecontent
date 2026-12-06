"""Sim v2: same fair rule as v1 (each method's cut-off lets only 2% of honest students be marked absent)."""
import sys, json, numpy as np
import sim2
TR = int(sys.argv[1]) if len(sys.argv) > 1 else 300
rng = np.random.default_rng(7); K = "Smart counting (two scores)"
def collect(c, r, S):
    rami, hon = [], []
    while len(rami) < TR:
        o = sim2.run_once(rng, c, r, 0.2, S)
        if o is None: continue
        rami.append(o[K]["rami"]); hon.append(o[K]["honest"])
    return np.array(rami), np.concatenate(hon)
def curve(r, S, liars=(1, 2, 3, 4, 6, 8)):
    _, hon = collect(0, r, S); cut = np.quantile(hon, 0.02)
    return {c: float(np.mean(collect(c, r, S)[0] >= cut)) for c in liars}
out = {}
for mode in ("assumed", "real", "real_offsets"):
    for tog in (False, True):
        k = f"{mode}|{'together' if tog else 'spread'}|10q"
        out[k] = curve(10, dict(sim2.SETTINGS, bt_mode=mode, liars_together=tog)); print(k, out[k], flush=True)
for r in (6, 15):
    k = f"real_offsets|together|{r}q"
    out[k] = curve(r, dict(sim2.SETTINGS, bt_mode="real_offsets", liars_together=True)); print(k, out[k], flush=True)
json.dump(out, open("results2.json", "w"), indent=1)
