import numpy as np
ROW_D, ROW_H = 0.8, 0.29
def xyz(seat, w=0.5):
    r = 'ABCDEFG'.index(seat[0]); n = int(seat[1:])
    return np.array([n*w, r*ROW_D, r*ROW_H])
def dist(a,b,w=0.5): return float(np.linalg.norm(xyz(a,w)-xyz(b,w)))
