"""Swoon wordmark: the two o's are domes with a house cut out (window inside).
usage: python3 make_house_logo.py <Montserrat-ExtraBold.woff2> <out.svg> [ink] [accent]
(letters in ink, the two house o's in accent red)"""
import sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
F, OUT = sys.argv[1], sys.argv[2]
INK = sys.argv[3] if len(sys.argv) > 3 else '#141414'
ACC = sys.argv[4] if len(sys.argv) > 4 else '#DC4A33'
letters = []; domes = []
f = TTFont(F); gs = f.getGlyphSet(); cmap = f.getBestCmap()
def gname(c): return cmap[ord(c)]
def bounds(c):
    bp = BoundsPen(gs); gs[gname(c)].draw(bp); return bp.bounds
def glyph(c, x, base):
    pen = SVGPathPen(gs); gs[gname(c)].draw(TransformPen(pen, (1, 0, 0, -1, x, base))); return pen.getCommands(), gs[gname(c)].width
base = 1000; x = 0; white = []; black = []
xh = bounds('n')[3]
p, w = glyph('S', x, base); letters.append(f'<path d="{p}"/>'); x += w - 10
p, w = glyph('w', x, base); letters.append(f'<path d="{p}"/>'); x += w + 8
ob = bounds('o'); r = (ob[2] - ob[0]) / 2; ow = gs[gname('o')].width
R = xh * 0.64                      # dome = circle cut flat at the baseline
for k in range(2):
    cx = x + R + 10
    cy = base - xh + R
    half = (R**2 - (base - cy)**2) ** 0.5   # half width at the baseline
    domes.append(f'<path d="M{cx-half:.1f},{base} A{R:.1f},{R:.1f} 0 1 1 {cx+half:.1f},{base} Z"/>')
    rw, ww = R * 0.66, R * 0.44
    eave, peak = base - xh * 0.34, base - xh * 0.66
    black.append(f'<path d="M{cx-rw:.1f},{eave:.1f} L{cx:.1f},{peak:.1f} L{cx+rw:.1f},{eave:.1f} L{cx+ww:.1f},{eave:.1f} L{cx+ww:.1f},{base+2} L{cx-ww:.1f},{base+2} L{cx-ww:.1f},{eave:.1f} Z"/>')
    s = R * 0.30; g = s * 0.18; wx, wy = cx - s / 2, base - xh * 0.18 - s / 2
    q = (s - g) / 2
    for (dx, dy) in [(0, 0), (q + g, 0), (0, q + g), (q + g, q + g)]:
        white.append(f'<rect x="{wx+dx:.1f}" y="{wy+dy:.1f}" width="{q:.1f}" height="{q:.1f}"/>')
    x += 2 * R + 34
p, w = glyph('n', x, base); letters.append(f'<path d="{p}"/>'); x += w
top = base - bounds('S')[3] - 20; H = bounds('S')[3] + 40 + 20; W = x + 20
vb = f'-20 {top:.0f} {W+20:.0f} {H:.0f}'
box = f'x="-20" y="{top:.0f}" width="{W+20:.0f}" height="{H:.0f}"'
svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" role="img" aria-label="Swoon">
<defs><mask id="swoon-oo" maskUnits="userSpaceOnUse" {box}>
<g fill="#fff">{''.join(domes)}</g>
<g fill="#000">{''.join(black)}</g>
<g fill="#fff">{''.join(white)}</g>
</mask></defs>
<g fill="{INK}">{''.join(letters)}</g>
<rect {box} fill="{ACC}" mask="url(#swoon-oo)"/>
</svg>'''
open(OUT, 'w').write(svg); print('ok', round(W), round(H))
