import sys, math
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
F=sys.argv[1]; M=sys.argv[2]; OUT=sys.argv[3]
INK=sys.argv[4] if len(sys.argv)>4 else '#141414'; ACC=sys.argv[5] if len(sys.argv)>5 else '#DC4A33'
fr=TTFont(F); mo=TTFont(M)
def glyph(font,ch,tx,ty,sc=1.0,rot=0):
    gs=font.getGlyphSet(); name=font.getBestCmap()[ord(ch)]
    pen=SVGPathPen(gs)
    c,s=math.cos(rot),math.sin(rot)
    # font y-up -> svg y-down: scale y by -1
    t=(sc*c, -sc*s*-1, sc*s, -sc*c, tx, ty)
    t=(sc*c, -sc*s, -sc*s, -sc*c, tx, ty)
    gs[name].draw(TransformPen(pen,t))
    return pen.getCommands(), gs[name].width*sc
def bounds(font,ch):
    gs=font.getGlyphSet(); bp=BoundsPen(gs); gs[font.getBestCmap()[ord(ch)]].draw(bp); return bp.bounds
xh=bounds(fr,'n')[3]          # x-height of n
gap=xh*0.085                   # white gap ring thickness
base=900
x=60
paths_white=[]; ops=[]
Sb=bounds(fr,'S'); SSC=(xh*1.75)/Sb[3]
Spath,w=glyph(fr,'S',x,base,SSC); x+=w-xh*0.14
p,w=glyph(fr,'w',x,base); ops.append(('w',p)); x+=w
# o1: raised, overlapping w
R1=xh*0.52; c1=(x-R1*0.30+R1, base-xh*0.80)
ops.append(('cut',c1,R1+gap)); ops.append(('disc',c1,R1)); ops.append(('cut',c1,R1*0.24))
# o2: on baseline, overlapping o1
R2=xh*0.60; c2=(c1[0]+R1+R2-R1*0.42, base-R2)
# n after o2
nx=c2[0]+R2-28
p,wn=glyph(fr,'n',nx,base); ops.append(('w',p))
ops.append(('cut',c2,R2+gap)); ops.append(('disc',c2,R2)); ops.append(('cut',c2,R2*0.24))
right=nx+wn+40
ops.append(('cutstroke',Spath)); ops.append(('w',Spath))
# PROP arched over o2 + n
txt='PROP'; sc=0.25
ac=( nx+wn*0.50, base-xh*0.50 )      # arc centre
ar=xh*0.74                                    # radius
widths=[]
for ch in txt:
    gs=mo.getGlyphSet(); widths.append(gs[mo.getBestCmap()[ord(ch)]].width*sc)
track=26
total=sum(widths)+track*(len(txt)-1)
ang_total=total/ar
start=-math.pi/2 - ang_total/2 + 0.62
prop=[]
a=start
for ch,wd in zip(txt,widths):
    mid=a+(wd/2)/ar
    px=ac[0]+ar*math.cos(mid); py=ac[1]+ar*math.sin(mid)
    rot=mid+math.pi/2
    # glyph origin at left of baseline: offset back by half width along tangent
    ox=px-math.cos(rot)*wd/2; oy=py-math.sin(rot)*wd/2
    cr,sr=math.cos(rot),math.sin(rot)
    gs=mo.getGlyphSet(); pen=SVGPathPen(gs)
    t=(sc*cr, sc*sr, sc*sr, -sc*cr, ox, oy)
    gs[mo.getBestCmap()[ord(ch)]].draw(TransformPen(pen,t))
    prop.append(pen.getCommands())
    a+=(wd+track)/ar
top=min(c1[1]-R1, ac[1]-ar-260*sc*1.0, base-Sb[3]*SSC)-60
H=base+60-top; W=right+ (40)
mask=[]
for op in ops:
    if op[0]=='w': mask.append(f'<path d="{op[1]}" fill="#fff"/>')
    elif op[0]=='disc': mask.append(f'<circle cx="{op[1][0]:.1f}" cy="{op[1][1]:.1f}" r="{op[2]:.1f}" fill="#fff"/>')
    elif op[0]=='cutstroke': mask.append(f'<path d="{op[1]}" fill="#000" stroke="#000" stroke-width="{gap*2:.1f}" stroke-linejoin="round"/>')
    elif op[0]=='cut': mask.append(f'<circle cx="{op[1][0]:.1f}" cy="{op[1][1]:.1f}" r="{op[2]:.1f}" fill="#000"/>')
svg=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 {top:.0f} {W:.0f} {H:.0f}" role="img" aria-label="Swoon Prop">
<defs><mask id="swoon-m" maskUnits="userSpaceOnUse" x="0" y="{top:.0f}" width="{W:.0f}" height="{H:.0f}">{''.join(mask)}</mask></defs>
<rect x="0" y="{top:.0f}" width="{W:.0f}" height="{H:.0f}" fill="{INK}" mask="url(#swoon-m)"/>
<g fill="{ACC}">{''.join(f'<path d="{p}"/>' for p in prop)}</g>
</svg>'''
open(OUT,'w').write(svg); print('ok',W,H)
