"""The village's ground and garden art (README, The surface: Paths; Houses, the plot's garden; the walls' tops):

  tools/raw/path-worn.png, path-mid.png, path-light.png   (Google image edit with assets/grass_b.jpg as the style
      reference, 2026-12-03): top-down dirt textures, a well-trodden road, a footpath with a few grass tufts, a
      lightly worn trail with grass growing through
    -> assets/path_worn.webp, path_mid.webp, path_light.webp: 512 x 512, made seamless like the grass textures (a
       half-offset copy blended in over a soft cross)
  tools/raw/beam.png   (OpenAI image, 2026-12-03): the top face of a hand-hewn oak beam, grain left to right
    -> assets/beam.webp: 512 x 48, seamless along its length (a half-offset copy blended in at the ends)
  tools/raw/garden.png   (OpenAI image edit with tools/raw/tavern-props.png and keeper_decor.png as the style
      references, transparent background, 2026-12-03): a 3 x 2 sheet: cabbage bed, carrot and leek bed, pumpkin
      bed / well, scarecrow, bean-pole bed. The beds lie along the map's x axis (upper left to lower right).
    -> assets/garden.webp: each cut from its cell (its opaque pixels' box) and scaled so its width is (L + D) x 48
       game px (L, D: its footprint along x and y in tiles: the width of the footprint's diamond on screen) at S
       atlas px a game px, packed in two rows. Prints the [x, y, w, h] of each for FURN in index.html.

Run from the project folder: python tools/village_art.py"""
from PIL import Image
import numpy as np

RAW = 'tools/raw/'


def seamless(src, out, size=512):
    im = Image.open(RAW + src).convert('RGB').resize((size, size), Image.LANCZOS)
    a = np.asarray(im).astype(np.float32)
    b = np.roll(np.roll(a, size // 2, 0), size // 2, 1)
    t = np.abs(np.linspace(-1, 1, size))
    w = np.clip((np.maximum(t[None, :], t[:, None]) - 0.55) / 0.35, 0, 1)[..., None]   # 1 near the edges
    Image.fromarray((a * (1 - w) + b * w).astype(np.uint8)).save('assets/' + out, quality=82, method=6)


def beam(src, out, w=512, h=48):
    im = Image.open(RAW + src).convert('RGB').resize((w, h), Image.LANCZOS)
    a = np.asarray(im).astype(np.float32)
    b = np.roll(a, w // 2, 1)
    t = np.abs(np.linspace(-1, 1, w))
    k = np.clip((t - 0.6) / 0.3, 0, 1)[None, :, None]   # 1 near the ends
    Image.fromarray((a * (1 - k) + b * k).astype(np.uint8)).save('assets/' + out, quality=85, method=6)


S = 1.5   # atlas px per game px
CUT = {'gcabbage': 440}   # rows of its cell to use (the well's roof reaches up into the cabbage bed's cell)
TOP = {'gwell': 440 - 512}   # where its cut starts, from its cell's top: the well from row 440, so its roof isn't cut off (since v267)
ITEMS = [('gcabbage', 0, 0, 3, 1), ('gcarrot', 1, 0, 3, 1), ('gpumpkin', 2, 0, 3, 1),
         ('gwell', 0, 1, 2, 2), ('gscarecrow', 1, 1, 1, 1), ('gbeans', 2, 1, 3, 1)]   # key, column, row, L, D


def garden():
    src = Image.open(RAW + 'garden.png').convert('RGBA'); W, H = src.size
    parts = []
    for key, c, r, L, D in ITEMS:
        q = src.crop((c * W // 3, r * H // 2 + TOP.get(key, 0), (c + 1) * W // 3, r * H // 2 + CUT.get(key, H // 2)))
        a = np.asarray(q)[..., 3] > 24; ys, xs = np.where(a)
        q = q.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
        w = round((L + D) * 48 * S); parts.append((key, q.resize((w, round(q.height * w / q.width)), Image.LANCZOS)))
    rows = [parts[:3], parts[3:]]
    rw = [sum(p.width + 2 for _, p in row) for row in rows]; rh = [max(p.height for _, p in row) for row in rows]
    out = Image.new('RGBA', (max(rw), sum(rh) + 2)); y = 0
    for row, h in zip(rows, rh):
        x = 0
        for key, p in row:
            out.paste(p, (x, y)); print(key, [x, y, p.width, p.height]); x += p.width + 2
        y += h + 2
    out.save('assets/garden.webp', quality=86, method=6)


if __name__ == '__main__':
    for n in ('worn', 'mid', 'light'): seamless('path-%s.png' % n, 'path_%s.webp' % n)
    beam('beam.png', 'beam.webp')
    garden()
