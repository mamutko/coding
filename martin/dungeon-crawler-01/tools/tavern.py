"""The tavern's picture (README, The surface: Houses): tools/raw/tavern.png (OpenAI image edit with the cottage's
picture as the style and camera reference, transparent background, 2026-12-02) warped to the game's exact 2:1
isometric camera, at Q times the game's scale, into assets/tavern.webp.

The painted building isn't quite in the game's projection: its walls' ground lines slope 0.359 (front, down-left)
and 0.453 (side, down-right) instead of 0.5, and its front wall is 621 px across for 10 tiles, its side 525 px for
8. So each side is stretched horizontally about the front corner to 48 game px a tile, and each column moved and
scaled vertically (by K, the same everywhere) so its wall's ground line lands on the 2:1 line. Vertical lines stay
vertical, and every point keeps its height above its wall's ground line (times K).
Run from the project folder: python tools/tavern.py (prints the numbers for HOUSE_LOOKS.tavern in index.html)."""
from PIL import Image
import numpy as np

SRC = 'tools/raw/tavern.png'
SX, SY = 816.19, 984.52            # the front (south) corner, at the walls' base (fitted ground lines)
SL, SR = 0.35884, -0.45297         # the ground lines' slopes, left (front wall) and right (side wall)
WEST, EAST = 195, 1341             # the west and east corners' x
NX, NY = 10, 8                     # tiles along the front wall (x) and the side wall (y)
HW = 48                            # game px across per tile
Q = 1.25                           # the output's px per game px
aL, aR = HW * NX / (SX - WEST), HW * NY / (EAST - SX)   # game px per picture px across, each side
K = (aL + aR) / 2                                        # game px per picture px up

src = np.asarray(Image.open(SRC).convert('RGBA')).astype(np.float32) / 255
src[..., :3] *= src[..., 3:4]                            # premultiplied, so edges don't fringe
H, W = src.shape[:2]
yb = lambda x: SY + (SL if x < SX else SR) * (x - SX)    # the ground line under picture column x
a = lambda x: aL if x < SX else aR
# output bounds (game px, the front corner at 0, 0): every column's top and bottom mapped
cols = [x for x in range(W) if src[:, x, 3].max() > 0.02]
x0, x1 = cols[0], cols[-1] + 1
def fwd(x, y):
    X = a(x) * (x - SX); return X, -0.5 * abs(X) - K * (yb(x) - y)
pts = [fwd(x, y) for x in (x0, SX - 0.01, SX + 0.01, x1) for y in (0, H)]
top = min(p[1] for p in pts); bot = max(p[1] for p in pts)
L, R = fwd(x0, 0)[0], fwd(x1, 0)[0]
OW, OH = int(np.ceil((R - L) * Q)) + 2, int(np.ceil((bot - top) * Q)) + 2
out = np.zeros((OH, OW, 4), np.float32)
ys = np.arange(H)
for ox in range(OW):
    X = L + (ox + 0.5) / Q
    x = SX + X / (aL if X < 0 else aR) - 0.5
    if x < 0 or x > W - 1: continue
    i = int(np.floor(x)); f = x - i; j = min(i + 1, W - 1)
    col = src[:, i] * (1 - f) + src[:, j] * f            # this output column's source column
    Y = top + (np.arange(OH) + 0.5) / Q                  # game px of each output row
    y = yb(x + 0.5) - ((-0.5 * abs(X)) - Y) / K - 0.5    # its source row
    for c in range(4): out[:, ox, c] = np.interp(y, ys, col[:, c], left=0, right=0)
rgb = np.where(out[..., 3:4] > 1e-4, out[..., :3] / np.maximum(out[..., 3:4], 1e-4), 0)
im = Image.fromarray((np.concatenate([rgb, out[..., 3:4]], 2).clip(0, 1) * 255).astype(np.uint8), 'RGBA')
im.save('assets/tavern.webp', quality=86, method=6)
print(f'assets/tavern.webp {OW} x {OH}; front corner at ({-L * Q:.1f}, {-top * Q:.1f}) px; Q {Q}; K {K:.4f} (aL {aL:.4f}, aR {aR:.4f})')
