"""The stairs up and down (v263): pictures fitted to the tile grid, added to assets/props.webp.

Usage:  python tools/add_stairs.py          (run from the game folder; needs Pillow + NumPy)

  stairs_up.png    Google gemini-3.1-flash-image edit (1K, 1:1, ~$0.07; v262) with the old stairs down on magenta as the
                   style reference: a short flight of stone steps rising between low side walls to a dark arched
                   opening, on magenta. The prop "stairsup".
  stairs_down.png  Google gemini-3.1-flash-image edit (1K, 1:1, ~$0.07; a first try that came out as stairs up in a
                   box, ~$0.07, unused) of the old stairs down: a long rectangular hole flush with the floor, a flight
                   of steps going down inside it away from the viewer into darkness, on magenta. The prop "stairsdown".

Each stands on a FOOT = 2 x 3 tile footprint: 2 tiles across (x), 3 deep (y), entered at its front (the y + 3 side)
and climbed or descended toward its back (y). The image models' views aren't quite the game's, so each picture is
mapped onto the grid by an affine map that takes its corners on the ground to the footprint's: the front-left,
front-right and back-right ground corners. The stairs down lie flush: their outline's left, bottom, right and top
points are the corners, fitted onto the footprint's by least squares. The stairs up stand: upright must stay upright
(across, x' depends on x alone), so they keep their own depth (about 2.3 tiles: the picture's view is steeper than
the game's), their heights a little squat (about 0.7), the three corners where the lower outline's two straight runs
meet and end. It is drawn at 1 / SCALE: the picture is kept at SCALE x the game's px. meta.json's "stairsFit" keeps,
per prop, [x, y, scale, depth]: where its picture's top-left lies from the footprint's north corner (iso px at zoom
1), the scale to draw it at, and its depth in tiles (from the footprint's back).

The two go in a row of their own at the bottom of the atlas (the same place again when run again; the other props
are kept as they are). Then it rewrites assets/meta.json and the inline `const META = ...` line in index.html.
"""
import importlib.util, json, pathlib, re, sys
from PIL import Image
import numpy as np

HERE = pathlib.Path(__file__).parent
GAME = HERE.parent
FOOT = (2, 3)        # tiles across (x) and deep (y)
SCALE = 2            # the pictures' px per game px
HW, HH = 48, 24      # half a tile, iso px

spec = importlib.util.spec_from_file_location("add_items", HERE / "add_items.py")
ai = importlib.util.module_from_spec(spec); spec.loader.exec_module(ai)


def iso(x, y):
    return ((x - y) * HW, (x + y) * HH)


def ground_corners(cell, kind):
    """The picture's ground corners: [(front-left), (front-right), (back-right)] (+ back-left for the flush one)."""
    a = cell[..., 3] > 128
    W = a.shape[1]
    xs = np.nonzero(a.any(0))[0]; x0, x1 = int(xs[0]), int(xs[-1])
    low = np.array([np.nonzero(a[:, x])[0].max() if a[:, x].any() else -1 for x in range(W)], float)
    if kind == 'down':   # flush with the floor: the outline's extremes are the corners
        ys = np.nonzero(a.any(1))[0]; yt = int(ys[0])
        top_x = float(np.nonzero(a[yt])[0].mean())
        return [(x0, low[x0]), (float(np.argmax(low)), low.max()), (x1, low[x1]), (top_x, yt)]
    xb = int(np.argmax(low))   # the stairs up: the lower outline's two runs (front edge, right side), fitted
    fit = lambda a_, b_: np.polyfit(np.arange(a_, b_), low[a_:b_], 1)
    l = fit(x0 + (xb - x0) // 8, xb - (xb - x0) // 8); r = fit(xb + (x1 - xb) // 8, x1 - (x1 - xb) // 8)
    xc = (r[1] - l[1]) / (l[0] - r[0])
    return [(x0, np.polyval(l, x0)), (xc, np.polyval(l, xc)), (x1, np.polyval(r, x1))]


def fitted(name, kind):
    rgb = np.asarray(Image.open(HERE / "raw" / name).convert("RGB"))
    cell = ai.keep_main(ai.key_cell(rgb, 6), 0.3, True)
    src = ground_corners(cell, kind)
    X, Y = FOOT
    if kind == 'down':   # flat: the four corners onto the footprint's (least squares)
        D = Y
        dst = [iso(0, Y), iso(X, Y), iso(X, 0), iso(0, 0)]
        A = np.array([[sx, sy, 1] for sx, sy in src], float); Dm = np.array(dst, float) * SCALE
        M = np.linalg.lstsq(A, Dm, rcond=None)[0].T            # 2 x 3: game = M @ [sx, sy, 1]
    else:   # standing: upright stays upright (x' from x alone), so the depth D is the picture's own: X wide, D deep
        (fx, fy), (rx, ry), (bx, by) = src
        a = X * HW / (rx - fx)                                 # game px per picture px across
        D = (bx - rx) * a / HW                                 # (x' from the front-right to the back-right corner: D · HW)
        dst = [iso(0, D), iso(X, D), iso(X, 0)]
        c = dst[0][0] - a * fx
        y_ = np.linalg.solve(np.array([[fx, fy, 1], [rx, ry, 1], [bx, by, 1]], float), np.array([q[1] for q in dst], float))
        M = np.array([[a, 0, c], y_]) * SCALE
    full = np.vstack([M, [0, 0, 1]]); inv = np.linalg.inv(full)
    # where the picture's corners land: the output's box
    h, w = cell.shape[:2]
    pts = (full @ np.array([[0, 0, 1], [w, 0, 1], [0, h, 1], [w, h, 1]], float).T)[:2]
    ox, oy = np.floor(pts.min(1)); ex, ey = np.ceil(pts.max(1))
    shift = np.array([[1, 0, ox], [0, 1, oy], [0, 0, 1]])
    coef = (inv @ shift)[:2].ravel()
    out = Image.fromarray(cell, "RGBA").transform((int(ex - ox), int(ey - oy)), Image.AFFINE, tuple(coef), Image.BICUBIC)
    bb = out.getbbox(); out = out.crop(bb)
    return out, [round(float(ox + bb[0]) / SCALE, 2), round(float(oy + bb[1]) / SCALE, 2), 1 / SCALE, round(float(D), 2)]


def main():
    pieces = [("stairsup",) + fitted("stairs_up.png", "up"), ("stairsdown",) + fitted("stairs_down.png", "down")]
    meta = json.loads((GAME / "assets" / "meta.json").read_text())
    props = Image.open(GAME / "assets" / "props.webp").convert("RGBA")
    old = [meta["props"][k] for k, _, _ in pieces if k in meta["props"]]
    for k, _, _ in pieces: meta["props"].pop(k, None)
    top = min(v[1] for v in old) - 2 if old else max(v[1] + v[3] for v in meta["props"].values())   # (their row: where it was, else below)
    row_h = max(im.height for _, im, _ in pieces)
    atlas = Image.new("RGBA", (max(props.width, sum(im.width + 2 for _, im, _ in pieces)), top + 2 + row_h))
    atlas.paste(props.crop((0, 0, props.width, min(top, props.height))), (0, 0))
    x = 0
    meta["stairsFit"] = {}
    for k, im, off in pieces:
        atlas.paste(im, (x, top + 2)); meta["props"][k] = [x, top + 2, im.width, im.height]; meta["stairsFit"][k] = off
        x += im.width + 2
    atlas.save(GAME / "assets" / "props.webp", quality=90, method=6)
    (GAME / "assets" / "meta.json").write_text(json.dumps(meta, indent=1))
    html = (GAME / "index.html").read_text()
    html, n = re.subn(r"^const META = .*;$", lambda m: "const META = " + json.dumps(meta, separators=(",", ":")) + ";", html, count=1, flags=re.M)
    if n != 1:
        sys.exit("const META line not found in index.html")
    (GAME / "index.html").write_text(html)
    print(f"props.webp {atlas.size}; " + ", ".join(f"{k} {meta['props'][k]} at {meta['stairsFit'][k]}" for k, _, _ in pieces) + "; META updated")


if __name__ == "__main__":
    main()
