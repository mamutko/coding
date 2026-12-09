"""Add the stairs going up (the crypt's way back to a lesser depth, v262) to assets/props.webp.

Usage:  python tools/add_stairsup.py         (run from the game folder; needs Pillow + NumPy)

  stairs_up.png   Google gemini-3.1-flash-image edit (1K, 1:1, ~$0.07) with the stairs down (the prop "stairs",
                  on magenta) as the style reference: a short flight of stone steps rising between low side walls
                  to a dark arched opening, on magenta. Saved as the prop "stairsup", STAIRS_W px wide.

The prop goes in a row of its own at the bottom of the atlas (the same place again when run again); the other props
are kept as they are. Then it rewrites assets/meta.json and the inline `const META = ...` line in index.html.
"""
import importlib.util, json, pathlib, re, sys
from PIL import Image
import numpy as np

HERE = pathlib.Path(__file__).parent
GAME = HERE.parent
STAIRS_W = 220                   # the prop's width in px (drawn at PROP_STYLE.stairsup's scale)

spec = importlib.util.spec_from_file_location("add_items", HERE / "add_items.py")
ai = importlib.util.module_from_spec(spec); spec.loader.exec_module(ai)


def main():
    rgb = np.asarray(Image.open(HERE / "raw" / "stairs_up.png").convert("RGB"))
    cell = ai.keep_main(ai.key_cell(rgb, 6), 0.3, True)
    b = ai.bbox(cell)
    im = Image.fromarray(cell[b[1]:b[3], b[0]:b[2]], "RGBA")
    im = im.resize((STAIRS_W, round(im.height * STAIRS_W / im.width)), Image.LANCZOS)

    meta = json.loads((GAME / "assets" / "meta.json").read_text())
    props = Image.open(GAME / "assets" / "props.webp").convert("RGBA")
    old = meta["props"].get("stairsup")
    top = old[1] - 2 if old else props.height          # (its own row: where it was, else below the atlas)
    atlas = Image.new("RGBA", (max(props.width, im.width), top + 2 + im.height))
    atlas.paste(props.crop((0, 0, props.width, min(top, props.height))), (0, 0))
    atlas.paste(im, (0, top + 2))
    meta["props"]["stairsup"] = [0, top + 2, im.width, im.height]
    atlas.save(GAME / "assets" / "props.webp", quality=90, method=6)

    (GAME / "assets" / "meta.json").write_text(json.dumps(meta, indent=1))
    html = (GAME / "index.html").read_text()
    html, n = re.subn(r"^const META = .*;$", lambda m: "const META = " + json.dumps(meta, separators=(",", ":")) + ";", html, count=1, flags=re.M)
    if n != 1:
        sys.exit("const META line not found in index.html")
    (GAME / "index.html").write_text(html)
    print(f"props.webp {atlas.size}; stairsup {meta['props']['stairsup']}; META updated")


if __name__ == "__main__":
    main()
