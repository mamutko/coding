"""The tavern's furniture (README, The surface: Houses, the tavern): tools/raw/tavern-props.png (OpenAI image edit with
tools/raw/keeper_decor.png as the style and camera reference, transparent background, 2026-12-02), a 2 x 2 sheet of
long pieces all lying along the map's x axis (upper left to lower right), their fronts facing +y (lower left):
  tbench    a bench, 2 tiles long          ttable    a trestle table with tankards, bread and a candle, 2 tiles
  tcounter  the bar counter with tankards, a keg and a jug, 3 tiles      thearth   the stone hearth with its fire, 2 tiles
Each is cut from its quarter of the sheet (its opaque pixels' box) and scaled so its width is (L + D) × 48 game px
(L its length, D its depth in tiles: the width of its footprint's diamond on screen) at S times the game's scale,
then packed in a row into assets/tavernprops.webp. Prints the [x, y, w, h] of each for FURN in index.html.
Run from the project folder: python tools/tavern_props.py"""
from PIL import Image
import numpy as np

S = 2   # atlas px per game px
ITEMS = [('tbench', 0, 0, 2, 0.45), ('ttable', 1, 0, 2, 0.8), ('tcounter', 0, 1, 3, 0.85), ('thearth', 1, 1, 2, 0.8)]   # key, column, row, L, D
src = Image.open('tools/raw/tavern-props.png').convert('RGBA'); W, H = src.size
parts = []
for key, c, r, L, D in ITEMS:
    q = src.crop((c * W // 2, r * H // 2, (c + 1) * W // 2, (r + 1) * H // 2))
    a = np.asarray(q)[..., 3] > 24; ys, xs = np.where(a)
    q = q.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    w = round((L + D) * 48 * S); parts.append((key, q.resize((w, round(q.height * w / q.width)), Image.LANCZOS)))
out = Image.new('RGBA', (sum(p.width for _, p in parts) + 2 * len(parts), max(p.height for _, p in parts))); x = 0
for key, p in parts:
    out.paste(p, (x, 0)); print(key, [x, 0, p.width, p.height]); x += p.width + 2
out.save('assets/tavernprops.webp', quality=88, method=6)
