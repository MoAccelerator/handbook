"""Review proxy. Circumscribed 32-gons enclose a 3 mm shaft and a 5.50 mm head.
12 mm is for the drawing only. The fitted motor determines the final length.
The STL loader rotates 180 degrees about X, so the shaft is positive Z here.
"""
from pathlib import Path
import math,struct
N=32
def ring(r,z):
    return [(r*math.cos(2*math.pi*i/N)/math.cos(math.pi/N), r*math.sin(2*math.pi*i/N)/math.cos(math.pi/N),z) for i in range(N)]
rings=[ring(2.75,-3),ring(2.75,0),ring(1.5,0),ring(1.5,12)]
tris=[]
for i in range(N):
    j=(i+1)%N
    tris.append(((0,0,-3),rings[0][j],rings[0][i]))
    tris.append(((0,0,12),rings[-1][i],rings[-1][j]))
    for low,high in zip(rings,rings[1:]):
        tris.extend([(low[i],low[j],high[j]),(low[i],high[j],high[i])])
out=bytearray(80)+struct.pack('<I',len(tris))
for a,b,c in tris:
    x,y,z=[b[n]-a[n] for n in range(3)]
    u,v,w=[c[n]-a[n] for n in range(3)]
    normal=[y*w-z*v,z*u-x*w,x*v-y*u]
    mag=sum(t*t for t in normal)**.5
    out+=struct.pack('<12fH',*[t/mag for t in normal],*a,*b,*c,0)
Path('assets/m3-envelope.stl').write_bytes(out)
