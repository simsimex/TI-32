"""Run with Python 3. Dimensions in mm. Solid bounding boxes, not actual component CAD."""
from pathlib import Path
import struct, itertools, collections
root=Path(__file__).resolve().parent
def gauge(name, x,y,z):
    pts=list(itertools.product([0,x],[0,y],[0,z]))
    faces=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
    data=bytearray(b'CE A1 clearance gauge / mm'.ljust(80,b' '))+struct.pack('<I',12)
    edges=collections.Counter()
    for a,b,c,d in faces:
        for i,j,k in [(a,b,c),(a,c,d)]:
            p,q,r=pts[i],pts[j],pts[k]
            u=[v-w for v,w in zip(q,p)];v=[l-w for l,w in zip(r,p)]
            n=[u[t-2]*v[t-1]-u[t-1]*v[t-2] for t in range(3)]
            assert sum((p[t]-[x,y,z][t]/2)*n[t] for t in range(3))>0
            norm=sum(t*t for t in n)**.5
            data+=struct.pack('<12fH',*[t/norm for t in n],*p,*q,*r,0)
            edges.update([(i,j),(j,k),(k,i)])
    assert all(edges[j,i]==1 and edges[i,j]==1 for i,j in edges) and len(data)==684
    (root/name).write_bytes(data)
gauge('XIAO-only.stl',21,17.8,5)
gauge('Sense-stock.stl',21,17.8,15)
