import glob,os,re,pandas as pd, warnings
warnings.filterwarnings('ignore')
PAT=r'^ATT_([A-G])(\d+)$'
def load_all():
    frames=[]
    for f in sorted(glob.glob('raw/*')):
        df = pd.read_excel(f) if f.endswith('xlsx') else pd.read_csv(f)
        df.columns=[c.strip() for c in df.columns]
        df['scanner']=os.path.splitext(os.path.basename(f))[0]
        df['name']=df['name'].fillna('').astype(str).str.strip()
        df['t']=pd.to_datetime(df['timestamp_iso'],errors='coerce',utc=True)
        frames.append(df[['scanner','t','mac_or_uuid','name','rssi_dbm','manufacturer']])
    d=pd.concat(frames)
    d['rssi_dbm']=pd.to_numeric(d['rssi_dbm'],errors='coerce')
    return d
