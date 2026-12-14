"""The twinblade master's sheet (README, Weapon mastery: the twinblade master; story/story.md).

  tools/raw/master_design.png   (OpenAI gpt-image edit, tools/raw/cast_design2.png as the style reference,
      transparent background, 2026-12-11, ~$0.034): five views of the cloaked old man in one row, standing
      still: facing S, SW, W, NW, N
    -> assets/master.webp: a character sheet of ONE frame (he doesn't walk) and the usual 8 rows (S, SW, W, NW, N,
       NE, E, SE); NE, E and SE are NW, W and SW mirrored. Each view is cut by its columns of opaque pixels,
       scaled so hood-to-feet is HEIGHT px (drawn at CAST_SCALE.master), its feet on FOOT_Y and its body's middle
       (the opaque pixels of its lower half: not the blade sticking out) in the frame's middle.
       Prints the META.characters entry, and writes it into assets/meta.json and index.html's META.
  tools/raw/shed.png   (OpenAI gpt-image edit, tools/raw/house.png as the style and camera reference, transparent
      background, 2026-12-11, ~$0.043): his shed, seen corner-on like the cottage, its door in the middle of the
      south-west (lower-left) wall
    -> assets/shed.webp: cut to its opaque pixels and scaled to 2 atlas px a game px, its footprint (the stone
       footing's corners, measured: SHED_BASE) spanning SHED_N x SHED_N tiles (2 x SHED_N x 48 game px across).
       Prints SHED_ART for index.html: [the footing's south corner x, y in the atlas, game px per atlas px].

  tools/raw/healer_design.png -> assets/healer.webp: the healer's sheet, made the same way (see HEALER_HEIGHT).

Run from the project folder: python tools/add_master.py"""
import json, re
from PIL import Image
import numpy as np

SRC = 'tools/raw/master_design.png'
FW, FH, FOOT_Y = 112, 176, 164
HEIGHT = 132          # hood top to the soles, sheet px (the hero: about 128, head to soles; v271: 122, v276: a little larger again)
HOOD = 170            # the hood's top in the design (y), for the scale (the blade reaches higher)


def views(src=SRC, height=HEIGHT, hood=HOOD):   # hood: the head's top in the design (None: each view's own top)
    im = Image.open(src).convert('RGBA'); a = np.asarray(im)[..., 3] > 40
    cols = a.any(0); segs, s = [], None
    for x in range(a.shape[1] + 1):
        on = x < a.shape[1] and cols[x]
        if on and s is None: s = x
        if not on and s is not None:
            if x - s > 40: segs.append((s, x))
            s = None
    assert len(segs) == 5, segs
    out = []
    for x0, x1 in segs:
        ys = np.where(a[:, x0:x1].any(1))[0]; y0, y1 = ys.min(), ys.max() + 1
        k = height / (y1 - (y0 if hood is None else hood))
        q = im.crop((x0, y0, x1, y1)); q = q.resize((round(q.width * k), round(q.height * k)), Image.LANCZOS)
        qa = np.asarray(q)[..., 3] > 60; low = qa[qa.shape[0] // 2:]
        mid = np.where(low.any(0))[0]; cx = (mid.min() + mid.max()) / 2   # the cloak's middle
        out.append((q, cx))
    return out


SHED_BASE = (150, 923, 540, 957)   # the footing's west and east corners' x, its south corner (x, y), in tools/raw/shed.png
SHED_N = 3


def shed():
    im = Image.open('tools/raw/shed.png').convert('RGBA'); a = np.asarray(im)[..., 3] > 24; ys, xs = np.where(a)
    x0, y0 = xs.min(), ys.min(); q = im.crop((x0, y0, xs.max() + 1, ys.max() + 1))
    wl, wr, sx, sy = SHED_BASE; k = 2 * SHED_N * 48 / (wr - wl) * 2   # atlas px per picture px (2 a game px)
    q = q.resize((round(q.width * k), round(q.height * k)), Image.LANCZOS); q.save('assets/shed.webp', quality=86, method=6)
    print('SHED_ART', [round((sx - x0) * k, 1), round((sy - y0) * k, 1), 0.5], q.size)


def sheet(name, v):
    rows = [v[0], v[1], v[2], v[3], v[4], v[3], v[2], v[1]]   # S SW W NW N, then NE E SE mirrored
    sheet = Image.new('RGBA', (FW, FH * 8))
    for r, (q, cx) in enumerate(rows):
        if r >= 5: q = q.transpose(Image.FLIP_LEFT_RIGHT); cx = q.width - cx
        sheet.alpha_composite(q, (round(FW / 2 - cx), r * FH + FOOT_Y - q.height))
    sheet.save('assets/%s.webp' % name, quality=88, method=6)
    entry = {'fw': FW, 'fh': FH, 'frames': 1, 'idle': 0, 'footY': FOOT_Y, 'fpt': 5}
    meta = json.load(open('assets/meta.json')); meta['characters'][name] = entry
    json.dump(meta, open('assets/meta.json', 'w'), indent=1)
    html = open('index.html').read()
    m = re.search(r'^const META = (.*);$', html, re.M); M = json.loads(m.group(1)); M['characters'][name] = entry
    html = html[:m.start(1)] + json.dumps(M, separators=(',', ':')) + html[m.end(1):]
    open('index.html', 'w').write(html)
    print(name, entry)


# the healer (v276; README, The surface: The healer): tools/raw/healer_design.png (OpenAI gpt-image edit,
# master_design.png as the style and layout reference, transparent background, 2026-12-14, ~$0.034), the same five
# views; head to soles HEALER_HEIGHT px (each view's own top: no hood, no blade)
HEALER_HEIGHT = 128

sheet('master', views())
sheet('healer', views('tools/raw/healer_design.png', HEALER_HEIGHT, None))
shed()
