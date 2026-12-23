"""Conservative rectangular clearance model from Variant 2 CAD, millimetres."""
import struct
from pathlib import Path
p=[(x,y,z) for x in (-4.67,4.67) for y in (-3.55,3.55) for z in (-7.7,0)]
data=bytearray(80)+struct.pack('<I',12)
for a,b,c,d in [(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]:
    for i,j,k in [(a,b,c),(a,c,d)]:
        x,y,z=[p[j][n]-p[i][n] for n in range(3)]
        u,v,w=[p[k][n]-p[i][n] for n in range(3)]
        normal=[y*w-z*v,z*u-x*w,x*v-y*u]
        mag=sum(t*t for t in normal)**.5
        data+=struct.pack('<12fH',*[t/mag for t in normal],*p[i],*p[j],*p[k],0)
Path('assets/bulk-envelope.stl').write_bytes(data)
