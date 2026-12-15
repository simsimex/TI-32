"""TI-32 CE B1. Python 3. Independent KiCad layout study in millimeters."""
from pathlib import Path
from math import hypot
from itertools import combinations
from zipfile import ZipFile
root=Path(__file__).resolve().parent
sigs=['VBUS','DM','DP','ID','GND']
def nets(prefix):return [prefix+'_'+n for n in sigs[:4]]+['GND']
ce,esp,port=map(nets,['CE','DEV','EXT'])
def dist(p,a,b):
    x,y=b[0]-a[0],b[1]-a[1]
    t=min(1,max(0,((p[0]-a[0])*x+(p[1]-a[1])*y)/(x*x+y*y or 1)))
    return hypot(p[0]-a[0]-x*t,p[1]-a[1]-y*t)
def gap(a,b,c,d):
    def cross(a,b,c):return (b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
    if cross(a,b,c)*cross(a,b,d)<0 and cross(c,d,a)*cross(c,d,b)<0:return 0
    return min(dist(a,c,d),dist(b,c,d),dist(c,a,b),dist(d,a,b))
def xy(p):return '%.4f %.4f'%(100+p[0],60+p[1])
def build(cap):
    name='Bridge' if cap else 'J05'
    poly=[(-5.6,0),(5.6,0),(5.6,6),(-5.6,6)] if cap else [(-2.5,0),(2.5,0),(2.5,5),(8,11),(8,29),(-8,29),(-8,11),(-2.5,5)]
    edges=list(zip(poly,poly[1:]+poly[:1]))
    board=['''(kicad_pcb (version 20211014) (generator pcbnew)
(general (thickness 0.8)) (paper "A4")
(title_block (title "TI32 CE B1 - FIT STUDY ONLY") (rev "B1"))
(layers (0 "F.Cu" signal) (31 "B.Cu" signal) (36 "B.SilkS" user "b.silkscreen") (37 "F.SilkS" user "f.silkscreen") (38 "B.Mask" user) (39 "F.Mask" user) (44 "Edge.Cuts" user) (48 "B.Fab" user) (49 "F.Fab" user))
(setup (pad_to_mask_clearance 0))
(net 0 "")''']
    names=['LINK'+str(i) for i in range(4)] if cap else ce+esp[:4]+port[:4]
    idx={n:i+1 for i,n in enumerate(names)}
    board.extend(f'(net {i} "{n}")' for n,i in idx.items())
    for a,b in edges:board.append(f'(gr_line (start {xy(a)}) (end {xy(b)}) (layer "Edge.Cuts") (width 0.05))')
    parts=[]; pads=[]; segs=[]
    def row(ref,nn,y,x0,pitch=2.54,kind='pin'):
        side='B' if kind=='smd' else 'F'
        board.append(f'(footprint "TI32:{ref}" (layer "{side}.Cu") (at {xy((x0,y))})')
        for k,v in [('reference',ref),('value','B1_'+kind)]:
            board.append(f'(fp_text {k} "{v}" (at 0 0) (layer "{side}.Fab") hide (effects (font (size 0.6 0.6) (thickness 0.1))))')
        for i,n in enumerate(nn):
            x=x0+i*pitch; p=(x,y)
            dia=1.6 if kind=='wire' else 1.55
            drill=.85 if kind=='wire' else 1.0
            if kind=='smd':
                spec='smd rect'; dims='(size 0.5 2.1) (layers "B.Cu" "B.Mask")'
                parts.append((n,'B',(x,y-.8),(x,y+.8),.25))
            else:
                spec='thru_hole circle'; dims=f'(size {dia} {dia}) (drill {drill}) (layers "*.Cu" "*.Mask")'
                parts.append((n,'FB',p,p,dia/2))
            pads.append((n,p,kind))
            board.append(f'(pad "{i+1}" {spec} (at {i*pitch:.4f} 0) {dims} (net {idx[n]} "{n}"))')
        board.append(')')
    def route(n,side,w,pts):
        for a,b in zip(pts,pts[1:]):
            parts.append((n,side,a,b,w/2));segs.append((n,a,b))
            board.append(f'(segment (start {xy(a)}) (end {xy(b)}) (width {w}) (layer "{side}.Cu") (net {idx[n]}))')
    def label(x,y,t):
        board.append(f'(gr_text "{t}" (at {xy((x,y))}) (layer "F.SilkS") (effects (font (size 0.65 0.65) (thickness 0.11))))')
    if cap:
        for ref,y in [('P1',1.73),('P2',4.27)]:row(ref,names,y,-3.81)
        for i,n in enumerate(names):
            x=-3.81+2.54*i;route(n,'F',.36,[(x,1.73),(x,4.27)])
        label(0,3,'B1 LINK')
    else:
        row('J1',ce,1.5,-1.6,.8,'smd')
        row('J2',esp,13,-5.08,kind='wire');row('J3',port,26,-5.08,kind='wire')
        for r,nn,y in [('A',esp,17),('C',ce,19.54),('B',port,22.08)]:
            row('S1'+r,nn[:4],y,-5.08);label(5.3,y,{'A':'DEV','C':'CE','B':'EXT'}[r])
        for i,n in enumerate(ce):
            x=(i-2)*2.54;u=(i-2)*.8;w=.36 if i in [0,4] else .2
            m=x+1.27 if i<4 else x
            pts=[(u,1.5),(u,5),(m,11.5)]
            if i<4:
                pts.extend([(m,18.27),(x,19.54)])
                route(esp[i],'F',w,[(x,13),(x,17)])
                route(port[i],'F',w,[(x,22.08),(x,26)])
            else:pts.extend([(x,13),(x,26)])
            route(n,'B',w,pts)
            for y in [14.65,27.7]:label(x,y,['V','D-','D+','ID','G'][i])
        label(0,8.4,'TI32 B1')
        board.append('(zone (net 5) (net_name "GND") (layer "F.Cu") (hatch edge 0.5) (connect_pads yes (clearance 0.25)) (min_thickness 0.2) (fill yes (thermal_gap 0.3) (thermal_bridge_width 0.3)) (polygon (pts '+' '.join('(xy '+xy(p)+')' for p in poly)+')))')
    # Exact for round features. Check rectangular land corners separately below.
    clearance=min(gap(a,b,c,d)-r-s for (n,l,a,b,r),(m,k,c,d,s) in combinations(parts,2) if n!=m and set(l)&set(k))
    edge=min(gap(a,b,c,d)-r for n,l,a,b,r in parts for c,d in edges)
    assert clearance>=.2 and edge>=.38,(clearance,edge)
    for n in names:
        points=[p for net,p,k in pads if net==n]
        seen={tuple(round(v,4) for v in points[0])}
        for _ in range(len(segs)):
            for net,a,b in segs:
                a,b=[tuple(round(v,4) for v in p) for p in (a,b)]
                if net==n and (a in seen or b in seen):seen.update([a,b])
        assert all(tuple(round(v,4) for v in p) in seen for p in points)
    if not cap:
        assert .8-.5>=.29 and 1.5-1.05>=.44 and 2.5-1.6-.25>.38
    board.append(')')
    (root/(name+'-B1.kicad_pcb')).write_text('\n'.join(board)+'\n')
    print(name,len(pads),'pads',len(segs),'segments, prefill gap %.3f, edge %.3f'%(clearance,edge))
    return poly,pads,parts
main=build(False);bridge=build(True)
def drawing(file,fit):
    out=['<svg xmlns="http://www.w3.org/2000/svg" width="210mm" height="190mm" viewBox="0 0 210 190"><rect width="210" height="190" fill="#f4f7fa"/><g font-family="Arial,sans-serif" fill="#122b3b">']
    def txt(x,y,s,z=4,color='#122b3b',anchor='start'):
        out.append(f'<text x="{x}" y="{y}" font-size="{z}" fill="{color}" text-anchor="{anchor}">{s}</text>')
    def line(a,b,w,c):
        out.append(f'<line x1="{a[0]}" y1="{a[1]}" x2="{b[0]}" y2="{b[1]}" stroke="{c}" stroke-width="{w}" stroke-linecap="round"/>')
    def show(obj,x,y,scale):
        poly,pads,parts=obj
        out.append(f'<g transform="translate({x} {y}) scale({scale})">')
        out.append('<polygon fill="#124942" stroke="#122b3b" stroke-width=".08" points="'+' '.join(f'{a},{b}' for a,b in poly)+'"/>')
        for n,l,a,b,r in parts:
            if a!=b and r!=.25:line(a,b,r*2,'#88cdfb' if l=='B' else '#ffb383')
        for n,(a,b),k in pads:
            if k=='smd':out.append(f'<rect x="{a-.25}" y="{b-1.05}" width=".5" height="2.1" fill="#f6c45b"/>')
            else:out.append(f'<circle cx="{a}" cy="{b}" r="{.8 if k=="wire" else .775}" fill="#f6c45b"/><circle cx="{a}" cy="{b}" r="{.425 if k=="wire" else .5}" fill="white"/>')
        if obj is main:
            for j,n in enumerate(['V','D−','D+','ID','G']):
                for yy in [14.85,27.9]:txt((j-2)*2.54,yy,n,.87,'white','middle')
            for yy,n in [(17,'DEV'),(19.54,'CE'),(22.08,'EXT')]:txt(5.25,yy+.3,n,.85,'white','middle')
        out.append('</g>')
    txt(12,14,'TI-32 CE    /    J05 replacement     B1',6)
    txt(12,23,'FIT STUDY ONLY     •     Verify orientation and shell clearance before ordering.',3.6,'#993e23')
    if fit:
        txt(12,39,'Print at 100% on A4 or Letter. Disable page scaling. Check the 50 mm bar.')
        line((13,49),(63,49),.22,'black')
        for x in [13,63]:line((x,46),(x,52),.22,'black')
        show(main,32,65,1);show(bridge,65,65,1)
        txt(12,105,'Main 16 × 29 mm');txt(55,80,'Cap 11.2 × 6 mm')
        for i,s in enumerate(['Cut the green outline. The narrow end sits above the vacant J05 lands.',
          'Compare with the socket still installed. Check the neck length and exit angle.',
          'Allow extra space for header height, cap removal, wire bends and strain relief.',
          'The 0.8 mm board thickness excludes components and solder joints.',
          'No drilling locations are established. Keep the assembly off the battery and LCD.']):txt(12,122+i*10,s,3.65)
    else:
        show(main,49,34,4.8);show(bridge,142,92,4)
        txt(99,39,'01   Motherboard end',4.8);txt(99,47,'Five underside lands at 0.80 mm pitch.',3.7)
        txt(99,58,'02   Two banks of solder holes',4.8);txt(99,66,'Upper row to the device harness.',3.7);txt(99,73,'Lower row to the exterior receptacle.',3.7)
        txt(99,86,'03   Move the complete cap',4.8)
        txt(99,126,'DEV + CE     Internal device',4);txt(99,135,'CE + EXT     Charging and PC access',4)
        txt(99,148,'Change only with power disconnected.',3.8,'#993e23')
        txt(99,158,'Blue traces run underneath. Orange traces',3.5);txt(99,164,'run on top. Ground pour omitted.',3.5)
        txt(12,183,'Top view through board   /   Enlarged   /   Socket and power circuitry separate',3.7)
    out.append('</g></svg>')
    (root/file).write_text('\n'.join(out))
drawing('Overview.svg',False);drawing('Fit.svg',True)
with ZipFile(root/'TI32-J05-B1.zip','w',8) as z:
    for f in ['J05-B1.kicad_pcb','Bridge-B1.kicad_pcb','Overview.svg','Fit.svg','README.md','design.py']:z.write(root/f,f)
