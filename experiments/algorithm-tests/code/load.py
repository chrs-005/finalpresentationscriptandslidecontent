import pandas as pd, numpy as np, glob, os, re, warnings
warnings.filterwarnings("ignore")
CODE=re.compile(r"^ATT_([A-Z])(\d+)$")
def read(f):
    return pd.read_excel(f) if f.endswith("xlsx") else pd.read_csv(f)
recs={}
for f in sorted(glob.glob("raw/*")):
    if os.path.getsize(f)==0: continue
    d=read(f); d=d[d.name.astype(str).str.match(CODE)].copy()
    d["t"]=pd.to_datetime(d.timestamp_iso); d["code"]=d.name.str.replace("ATT_","")
    recs[os.path.basename(f).rsplit(".",1)[0]]=d
