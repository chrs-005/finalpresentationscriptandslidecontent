"""Turn the anonymised data in ../data into the pairs.csv the analysis scripts read.

Run from this folder:  python make_pairs.py
Then:                  python algos.py   (and anchors.py, figs.py, nocal.py)
"""
import pandas as pd

P = pd.read_csv('../data/pairs_anonymised.csv')
P = P.rename(columns={'listener_seat': 'me', 'broadcaster_seat': 'seat', 'median_rssi_dbm': 'median',
                      'n_readings': 'count', 'sd_dbm': 'std', 'listener_phone_type': 'type',
                      'true_distance_m': 'd'})
P['scanner'] = P['me']          # the listener's seat code stands in for its (removed) name
P.to_csv('pairs.csv', index=False)
print(f'wrote pairs.csv: {len(P)} phone pairs')
