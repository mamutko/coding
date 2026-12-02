"""The plot fence's art (README, The surface: Houses, The plot fence): from the AI sheet tools/raw/fence-sheet.png
(OpenAI image edit with the house's picture as the style reference, transparent background, 2026-12-02), cut into
assets/fence.webp, one row of four pictures, each scaled by S:
  post        the fence post (its foot at the bottom)
  rails       three rails, a span between two posts (elevation, unsheared)
  gate        the garden gate's leaf (one tile wide)
  field       the livestock gate's leaf, a five-bar field gate (two tiles wide)
The x of each in the atlas and its size are printed for FENCE_ART in index.html.
Run from the project folder: python tools/fences.py"""
from PIL import Image
S = 0.5
src = Image.open('tools/raw/fence-sheet.png').convert('RGBA')
boxes = {'post': (32, 312, 93, 708), 'rails': (122, 417, 611, 668), 'gate': (656, 386, 967, 706), 'field': (1017, 365, 1504, 707)}
parts = {k: src.crop(b) for k, b in boxes.items()}
parts = {k: im.resize((round(im.width * S), round(im.height * S)), Image.LANCZOS) for k, im in parts.items()}
W = sum(im.width for im in parts.values()) + 2 * len(parts); H = max(im.height for im in parts.values())
out = Image.new('RGBA', (W, H)); x = 0
for k, im in parts.items():
    out.paste(im, (x, 0)); print(k, [x, 0, im.width, im.height]); x += im.width + 2
out.save('assets/fence.webp', lossless=False, quality=90)
