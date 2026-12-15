"""Generate editable CE J05 interposer study. Units mm. No production files."""
from pathlib import Path
from math import hypot
from itertools import combinations
import re, sys
root=Path(__file__).resolve().parent
names=['VBUS','D-','D+','ID','GND']
outline=[(-2.5,0),(2.5,0),(2.5,13),(7,19),(7,29),(-7,29),(-7,19),(-2.5,13)]
# Top view with calculator edge towards increasing y. Verify orientation on the donor.
def route(i):
    a=(i-2)*0.8
    b=(i-2)*2.54
    return [(a,1.5),(a,4),(a,14),(b,20),(b,26.5)]
def width(i): return [0.36,0.20,0.20,0.20,0.36][i]
def xy(p): return '%.4f %.4f'%(100+p[0],60+p[1])
def edges(poly): return list(zip(poly,poly[1:]+poly[:1]))
def pointseg(p,a,b):
    dx,dy=b[0]-a[0],b[1]-a[1]
    t=max(0,min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy)))
    return hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy)
def check():
    gaps=[]
    for i,j in combinations(range(5),2):
        for a,b in zip(route(i),route(j)):
            assert a[0]<b[0]
        for p in route(i):
            for a,b in zip(route(j),route(j)[1:]):
                gaps.append(pointseg(p,a,b)-(width(i)+width(j))/2)
        for p in route(j):
            for a,b in zip(route(i),route(i)[1:]):
                gaps.append(pointseg(p,a,b)-(width(i)+width(j))/2)
    assert min(gaps)>.1524 and min(map(width,range(5)))>.1524
    assert .8-.5>.1524 and 2.54-1.8>.1524
    assert min(2.5-1.6-.25,1.5-1.05,7-5.08-.9,29-26.5-1.5)>.381
    for i in range(5):
        for a,b in zip(route(i),route(i)[1:]):
            for k in range(101):
                p=tuple(u+(v-u)*k/100 for u,v in zip(a,b))
                assert min(pointseg(p,c,d) for c,d in edges(outline))-width(i)/2>.381
    print('Min trace gap %.3f mm; J05 gap 0.300 mm; output gap 0.740 mm'%min(gaps))
def board():
    lines=['''(kicad_pcb (version 20211014) (generator pcbnew)
(general (thickness 0.2))
(paper "A4")
(title_block (title "CE J05 flex | UNVERIFIED FIT") (rev "A0"))
(layers (0 "F.Cu" signal) (31 "B.Cu" signal)
(36 "B.SilkS" user "b.silkscreen") (37 "F.SilkS" user "f.silkscreen")
(38 "B.Mask" user) (39 "F.Mask" user) (44 "Edge.Cuts" user) (48 "B.Fab" user) (49 "F.Fab" user))
(setup (pad_to_mask_clearance 0))
(net 0 "")''']
    for i,n in enumerate(names,1):lines.append(f'(net {i} "{n}")')
    for a,b in edges(outline):
        lines.append(f'(gr_line (start {xy(a)}) (end {xy(b)}) (layer "Edge.Cuts") (width 0.05))')
    for idx,(ref,side,y) in enumerate([('J1','B',1.5),('J2','F',26.5)]):
        lines += [f'(footprint "CE:{ref}_A0" (layer "{side}.Cu") (at 100 {60+y})',
                  f'(fp_text reference "{ref}" (at 0 -3.5) (layer "{side}.Fab") hide (effects (font (size 0.7 0.7) (thickness 0.12))))',
                  f'(fp_text value "VERIFY_FIT" (at 0 3.5) (layer "{side}.Fab") hide (effects (font (size 0.7 0.7) (thickness 0.12))))']
        for i,n in enumerate(names):
            x=route(i)[-1 if idx else 0][0]
            kind='thru_hole oval' if idx else 'smd rect'
            dim='(size 1.8 3) (drill 0.85) (layers "*.Cu" "*.Mask")' if idx else '(size 0.5 2.1) (layers "B.Cu" "B.Mask")'
            lines.append(f'(pad "{i+1}" {kind} (at {x:.4f} 0) {dim} (net {i+1} "{n}"))')
        lines.append(')')
    for i,n in enumerate(names):
        pts=route(i)
        for a,b in zip(pts,pts[1:]):
            lines.append(f'(segment (start {xy(a)}) (end {xy(b)}) (width {width(i)}) (layer "B.Cu") (net {i+1}))')
        lines.append(f'(gr_text "{["V","D-","D+","ID","G"][i]}" (at {xy((pts[-1][0],23.6))}) (layer "F.SilkS") (effects (font (size 0.85 0.85) (thickness 0.15))))')
    lines+=['(gr_text "A0  FIT" (at 100 81.5) (layer "F.SilkS") (effects (font (size 1 1) (thickness 0.16))))','(gr_text "1" (at 98.4 61.5) (layer "F.SilkS") (effects (font (size 0.8 0.8) (thickness 0.15))))',')']
    s='\n'.join(lines)+'\n'
    assert s.count('(')==s.count(')') and s.count('(pad "')==10
    for i in range(5):
        segments=re.findall(r'\(segment \(start ([^)]*)\) \(end ([^)]*)\).*?\(net '+str(i+1)+r'\)\)',s)
        assert len(segments)==4 and all(segments[j][1]==segments[j+1][0] for j in range(3))
        assert segments[0][0]==xy(route(i)[0]) and segments[-1][1]==xy(route(i)[-1])
    (root/'J05-A0.kicad_pcb').write_text(s)
def art():
    pts=lambda arr:' '.join('%.3f,%.3f'%p for p in arr)
    s=f'<polygon points="{pts(outline)}" fill="#ffda8b" stroke="#805017" stroke-width=".07"/>'
    for i,name in enumerate(names):
        r=route(i);x=r[-1][0]
        s+=f'<polyline points="{pts(r)}" fill="none" stroke="#985424" stroke-width="{width(i)}" stroke-linejoin="round"/><rect x="{r[0][0]-.25}" y=".45" width=".5" height="2.1" fill="#87531b"/><rect x="{x-.9}" y="25" width="1.8" height="3" rx=".85" fill="#916022"/><circle cx="{x}" cy="26.5" r=".425" fill="white"/>'
        s+=f'<text x="{x}" y="24" text-anchor="middle" font-family="Arial" font-size=".85" font-weight="bold">{["V","D-","D+","ID","G"][i]}</text>'
    return s
def drawings():
    s=art()
    (root/'fit.svg').write_text(f'''<svg xmlns="http://www.w3.org/2000/svg" width="150mm" height="85mm" viewBox="0 0 150 85"><rect width="150" height="85" fill="white"/><g font-family="Arial" fill="#163644"><text x="6" y="10" font-size="5" font-weight="bold">TI-32 CE   /   J05 flex   •   A0 fit template</text><text x="6" y="17" font-size="3.2">Print at actual size. Check the 20 mm line before using. Do not order from this drawing.</text><g transform="translate(21 26)">{s}</g><path d="M11 64h20 M11 62v4 M31 62v4" stroke="#152d36" stroke-width=".2"/><text x="21" y="70" text-anchor="middle" font-size="3.2">20 mm</text><g font-size="3.4"><text x="43" y="29">Top view through flex. Copper faces down at J1.</text><text x="43" y="36">Fine end toward the PCB interior. Wide end outward.</text><text x="43" y="43">Verify pin 1 and the 3.20 mm outer pad span.</text><text x="43" y="50">Check the 5 mm neck, shell anchors and port opening.</text><text x="43" y="57">Wide end stays outside the original shell.</text><text x="43" y="64">Do not remove J05 for a paper fit check.</text></g></g></svg>''')
    return s
if __name__=='__main__':
    check();board();drawings()
