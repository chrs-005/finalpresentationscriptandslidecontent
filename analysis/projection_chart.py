import numpy as np, matplotlib
matplotlib.use('Agg'); import matplotlib.pyplot as plt
from matplotlib import font_manager as fm
for f in fm.findSystemFonts('/usr/share/fonts/opentype/inter'): fm.fontManager.addfont(f)
plt.rcParams.update({'font.family':'Inter','font.size':26,'axes.edgecolor':'#2c3150','axes.labelcolor':'#aab2d8','xtick.color':'#aab2d8','ytick.color':'#aab2d8','axes.labelpad':14})
# Measured windows and projection model A(t) = 100 - 7 (10/t)^0.7
mx=[2.5,5,10]; my=[82.0,88.0,93.0]
A=lambda t: 100-7*(10/np.asarray(t))**0.7
px=np.geomspace(10,120,80); qx=[30,60,120]; qy=[96.8,98.0,98.8]
fig,ax=plt.subplots(figsize=(10.5,7.4),dpi=150); fig.patch.set_alpha(0); ax.set_facecolor('none')
ax.plot(px,A(px),ls=(0,(6,5)),color='#2ff3e0',lw=3.5)
ax.plot(mx,my,color='#ffffff',lw=4,zorder=3); ax.scatter(mx,my,s=220,color='#ffffff',zorder=4)
ax.scatter(qx,qy,s=220,facecolor='#05060c',edgecolor='#2ff3e0',lw=3,zorder=4)
for x,y in zip(mx,my): ax.annotate(f'{y:.0f}%',(x,y),textcoords='offset points',xytext=(18,-8) if x==2.5 else (-14,14) if x==5 else (0,22),ha='left' if x==2.5 else 'right' if x==5 else 'center',color='#ffffff',fontsize=26,fontweight='bold')
for x,y in zip(qx,qy): ax.annotate(f'{y:.1f}%',(x,y),textcoords='offset points',xytext=(0,-48),ha='center',color='#2ff3e0',fontsize=24,fontweight='bold')
ax.text(5.6,81.0,'measured',color='#ffffff',fontsize=24); ax.text(18,100.6,'projected',color='#2ff3e0',fontsize=24)
ax.set_xscale('log'); ax.minorticks_off()
ax.set_xticks([2.5,5,10,30,60,120]); ax.set_xticklabels(['2.5 s','5 s','10 s','30 s','1 min','2 min'])
ax.set_yticks([80,85,90,95,100]); ax.set_yticklabels(['80%','85%','90%','95%','100%']); ax.set_ylim(78,102.5)
ax.set_xlabel('Recording time per phone'); ax.set_ylabel('Witness quality')
ax.tick_params(length=0,pad=10)
for s in ['top','right','left']: ax.spines[s].set_visible(False)
ax.grid(axis='y',alpha=0.14,color='#8890b8')
fig.tight_layout(); fig.savefig('/tmp/proj.png',transparent=True)
