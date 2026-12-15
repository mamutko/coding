# Dungeon Crawler 01 — "Crypt of Endless Night"

An isometric, gothic dungeon crawler in a single `index.html` (vanilla JavaScript, HTML5 canvas, no build step).
A lone knight descends an endless crypt, fighting monsters that grow stronger on every level, collecting
and equipping gear, and levelling up. All art is AI-generated (see [Assets](#assets)).

## Playing locally

Double-click **`play.cmd`** (Windows): it serves this folder at `http://localhost:8137` with Python's built-in web
server (in a minimised "Crypt server" window; close it to stop) and opens the game in the browser.

Opening `index.html` straight from disk (`file://`) also runs the game, but **without music, the scroll
incantation and the monsters' voices**: those are MP3 files loaded with `fetch()`, which browsers block for local
files. The images load (through `<img>`), the asset metadata is inlined, and the other sound effects are
synthesised with Web Audio, so all of that works either way. Any other local server works too
(`python -m http.server` in this folder).

## Files

| Path | Purpose |
|---|---|
| `index.html` | The whole game: markup, CSS, and JavaScript. Asset metadata (`META`) is inlined so the page also works from `file://` (without music and voices, see [Playing locally](#playing-locally)). |
| `play.cmd` | Plays the game locally with sound: serves the folder at `http://localhost:8137` and opens the browser (see [Playing locally](#playing-locally)). |
| `assets/hero.webp`, `skeleton.webp`, `ghoul.webp`, `keeper1.webp`–`keeper4.webp` | 8-direction × 8-frame walk cycles (transparent): the hero, two monsters and the four Keepers of the Crypt. |
| `assets/hero2.webp`, `assets/mannequin.webp` | Two of the hero's other looks (see [Hero looks](#hero-looks)): 8-direction × 12-frame walk cycles, 144 × 152 frames like `hero.webp`. Built by the `sprite-animation` skill's `build_sheet.py` from `art/characters/hero-2/` and `art/characters/mannequin/`; loaded only when a hero uses them. |
| `assets/hero3.webp` | The **huntress** look (see [Hero looks](#hero-looks)): 8-direction × 12-frame walk, 144 × 152 frames, built from `art/characters/hero-3/` (fpt 8.02, idle 10); loaded only when a hero uses it. |
| `assets/hero4.webp`, `assets/hero5.webp` | The **woodsman** and **scout** looks: 8-direction × 12-frame walks, 144 × 152 frames, built from `art/characters/hero-4/` and `hero-5/` (fpt 8.02, idle 10); loaded only when a hero uses them. |
| `assets/hunter.webp`, `huntress.webp`, `girl.webp`, `boy.webp`, `duke.webp`, `princess.webp`, `smithess.webp`, `sorcerer.webp` | The cast: 8-direction × 8-frame walk cycles of villagers and nobles not yet in the game, shown only in the sandbox's character viewer (loaded on demand). See [Walk cycles](#walk-cycles-hero-skeleton-ghoul). |
| `art/characters/hero/` | A first attempt at repainting the hero with the `sprite-animation` skill's workflow: `character.json` (design, decisions, spend, board URL), `source-knight.png` (front / side / back frames cut from the current sprite, the input for the references), `reference-1..3.png` (turnaround candidates; 2 approved, copied to `reference.png`), `paint/<DIR>.png` (12-frame walk per direction, all 8 painted) and `paint/attempts/` (rejected tries). `board.html` is the generated review page (not committed). |
| `art/characters/hero-2/` | Source art of the **stocky knight** look (`assets/hero2.webp`), made with the `sprite-animation` skill; nothing here is loaded by the game. `character.json` (design, decisions, per-direction notes, spend, board URL), `reference/` (`reference.png` = the approved turnaround; `round-1/` and `round-2/` = all candidates), `guide/<DIR>.png` + `.json` (the stocky mocap guide and its sidecar: grid, ground line, stride, feet), `paint/<DIR>.png` + `<DIR>.prompt.txt` (the painted 12-frame walk per direction and its exact prompt), `paint/attempts/` (rejected tries with their prompts). `board.html` is the generated review page (not committed). |
| `art/characters/mannequin/` | `character.json` for the **mannequin** look (`assets/mannequin.webp`): `"from_guide": true`, so the build uses the skill's standard 12-frame walk guide itself as the frames. |
| `art/characters/hero-3/` | Source art of the **huntress** look (`assets/hero3.webp`), made with the `sprite-animation` skill and laid out like `hero-2/`: `character.json`, `description.txt` (the painting text), `reference/` (`reference.png` = approved candidate 1; `round-1/` = all three candidates with prompts and `designs.json`), `paint/<DIR>.png` + `<DIR>.prompt.txt` (12-frame walks over the standard walk guide), `paint/attempts/` (candidate 2's trial NW walk, rejected). |
| `art/characters/hero-4/` | Source art of the **woodsman** look (`assets/hero4.webp`), laid out like `hero-3/`: `character.json`, `description.txt`, `reference/` (`reference.png` = candidate 1; `round-1/` = all three candidates with prompts and `designs.json`, also the scout's origin), `paint/<DIR>.png` + `<DIR>.prompt.txt`. |
| `assets/hero6.webp` | The **woodsman (stick guide)** look: the woodsman repainted over the shaded stick-figure guide (the original knight's algorithmic gait) instead of the mocap mannequin; 8 directions × 12 frames, 144 × 152, fpt 6.89, idle 4; loaded only when a hero uses it. |
| `art/characters/hero-6/` | Source art of `assets/hero6.webp`: `character.json` (the woodsman's description and reference), `reference/reference.png` (copied from `hero-4/`), `paint/<DIR>.png` + `<DIR>.prompt.txt`. The guide is the skill's `guides/stick-shaded/12f`. |
| `art/characters/hero-5/` | Source art of the **scout** look (`assets/hero5.webp`): candidate 2 of `hero-4/`'s reference round, made its own character. `character.json`, `description.txt`, `reference/reference.png`, `paint/<DIR>.png` + `<DIR>.prompt.txt`. |
| `art/characters/hero/3d/` | The hero as a 3D model instead of AI-painted frames: `build_knight.py` generates a skinned knight on the `sprite-animation` skill's Quaternius UAL1 mannequin skeleton (plate fitted to the mannequin by ray casts; procedural helm, pauldrons, belt, tassets, mail skirt and cape; EU 43 feet like the guides) and writes `knight.glb` (skeleton, all 43 mocap clips, three extra `cape_*` bones; `render_guide.py`'s `Rig` loads it too) plus `knight.txt` (the same, gzip + base64, for the viewer; not committed). `index.html` is the viewer, published as an [Artifact](https://claude.ai/artifact/626EuKeoCVR5LeKRMRfbuR): orbit, clip picker, the 8 game camera angles (orthographic, 30°), an in-game-size preview and a cape that swings clear of the legs and arms. Test shots: `index.html?dir=NW&t=0.25&clip=Walk_Loop`. |
| `art/characters/dragon/` | Source art of the dragon boss (`todo.md` #17; nothing here is loaded by the game): `reference/game-style-refs.png` (the style reference: frames of the demon, spider, ghoul, hero and skeleton), `reference/concept-1..3.png` (three candidate designs painted from it; 2, the crypt dragon, was chosen), `reference/round-2/candidate-1..2.png` (it redrawn in the game camera; 2 approved, copied to `reference/reference.png`), `guide/` (painting guides from `tools/dragon/render_guides.js`), `paint/<part>.png` + `<part>.prompt.txt` (the painted parts: `body16.png`, the body standing on whole legs in 9 directions (S, SSW, SW, WSW, W, WNW, NW, NNW, N, i.e. directions 0, 2 … 16 of 32; 3 × 3 cells), and `body32.png`, the 8 halfway between them (1, 3 … 15; painted with `body16.png` as the reference, so they match it), and `body16.cut.png`, `body32.cut.png`, the same with the lower legs cut off; `limbs.png`, the four leg bones upright; `feet.png`, a clawed foot in 8 directions; `head.png` and `headopen.png`, 8 directions, mouth closed and open; `wing.png`, the right wing flat over `guide/wing.png`; `bits.png`, a bone spike and the tail club) and `paint/attempts/` (rejected or superseded tries, among them `walk/`, the earlier body walking on painted legs, 8 frames for S, SW, W, NW, N, whose legs hardly strode, `body16-1.png`, the body painted without legs: a grub, and `scales.png`, a flat scale texture for the neck and tail, which looked too clean and flat on them), `prototype-atlas.webp` (the earlier atlas with that walk, which `dragon-prototype.html` still uses), `character.json` (prompts, model, decisions, spend, status). |
| `tools/dragon/render_guides.js` | Renders the dragon's painting guides from `dragon-prototype.html`'s own placeholder body (Playwright, `file://`): the torso and the head (mouth closed and open) in the 8 game directions, 4 × 2 cells of 384 × 512 on white, so the painted parts fit the prototype; writes `art/characters/dragon/guide/<part>.png` and `guides.json` (cell size, scale, and each cell's anchor: the ground point under the part). With `body16`: the body standing still, headings π/4 + i × π/16 for i = 0, 2 … 16 (S to N; the game mirrors the other directions; `body32` renders the odd i = 1 … 15 the same way into `guide/body32.png`, `body32.full.png`, `body32.json`, the 9th cell empty), in 3 × 3 cells of 512 × 341 at ×1.3, both with whole legs (`guide/body16.full.png`, painted over: the image model paints a real dragon over legs, and a grub over a trunk without them) and with only a shoulder or haunch knob where each leg joins (`guide/body16.png`, the mask for cutting the legs off); the four leg bones upright, top joint up, ×7 (`guide/limbs.png`: front upper and lower, hind upper and lower, tapered: widths 0.8 → 0.55, 0.55 → 0.4, 0.95 → 0.58 and 0.56 → 0.4 × the shoulders' or hips' node R, 44 and 42 px long); a clawed foot (three toes, a back toe, the ankle rising 16 px) in the 8 directions, ×5.95 (`guide/feet.png`); and `guide/body16.json` (cells, scales, anchors, the bones' joints). The legs stand where the game's IK puts them at rest. |
| `tools/dragon/wing_guide.py` | Draws the guide for painting the wing flat: the prototype's spread right wing from above (bone points, grey membrane), `art/characters/dragon/guide/wing.png` and `wing.json` (the bone points in pixels). |
| `tools/dragon/build_assets.py` | Builds `assets/dragon.webp` and `assets/dragon.json` from the paintings: the legless body (`paint/body16.cut.png` and `body32.cut.png` merged into 17 directions of 32, guide scale 1.3 → 1) and the heads (2.4 → 1) each cut to one box shared by all their views, with the anchor (the ground point under the torso centre, or under the head node with the head 72 px up); the four leg bones (7 → 1), each cut to its content, with its two joints inside the piece; the feet (5.95 → 1, 8 directions, one box, anchored at the ankle's ground point); the wing (⅓, with its bone points); the spike and club from `paint/bits.png`; a flank patch of the old SW walk painting mirrored 2 × 2 into a tiling scale texture for the neck and tail (its mirror symmetry makes each node look rounded); then one shade for the body and its parts: the hide pixels (luminance under 130; the pale bone of spikes and claws, over 180, is left alone, blended between) of every body view, leg bone and foot get the per-channel mean and spread of all the body views' hide together (two passes), so the body keeps its shade as it turns and the legs match it; shelf-packed into a 2048 px wide atlas. Writes the layout into `index.html` between `// dragon-art:start` and `// dragon-art:end`. |
| `tools/dragon/cut_body.py` | Cuts the painted legs off the dragon's body: `python tools/dragon/cut_body.py body16` (or `body32`) keeps `paint/body16.png` inside the knobbed body's outline of `guide/body16.png` grown 5 px and softened 2 px, plus everything above that outline's lower edge in each column (the painted back and spikes stand higher than the guide's) and the upper half of each view whole (the painting is a little wider); writes `paint/body16.cut.png`; skips an empty cell. |
| `tools/raw/cast_design1.png`, `cast_design2.png` | The cast's front-view design sheets (4 × 1 each, on magenta). |
| `assets/spider.webp`, `wraith.webp`, `demon.webp` | 8-direction × 4-frame monster sprite sheets (transparent). |
| `assets/items.webp` | 6 × 10 atlas of 96 px item icons (`ATLAS_W` × `ATLAS_H`; rows 1–4 from `process_art.py`, rows 5–10 from `add_items.py`). |
| `assets/props.webp` | Props: row 1 has the chest, open chest, door, stairs, brazier, bones, urn and gold, and the boss-room furnishings (throne, altar, candelabrum, skull pile, banner, pillar, sarcophagus), from `process_art.py`; row 2 has the searched bones (`bonesused`) and the door leaves (`doorA`, `doorB`), from `add_props.py`; rows 3 on have the four Keepers of the Crypt (`keeper1`–`keeper4`) and their stall's furnishings (`mtable`, `mrack`, `mchest`, `mshelf`, `mcrates`, `mbarrel`, `mlantern`, `mrug`), from `add_market.py`; the last row has the satchel (`satchel`, `satchelopen`), from `add_satchel.py`.; a row of its own at the bottom has the stairs up and down as flights (`stairsup`, `stairsdown`), from `add_stairs.py` |
| `assets/floor.jpg`, `assets/wall.jpg` | 512 px seamless floor and wall textures. |
| `assets/grass_a.jpg`, `assets/grass_b.jpg` | 512 px seamless grass textures of the surface (lush dark green; patchy olive meadow). See [The surface](#the-surface-depth-0). |
| `assets/surface.webp` | The surface's sprites: four bushes, four ground details (flowers, rocks, mushrooms, a grass tuft), the crypt and the village house. Coordinates in `META.surface`. It still holds the four retired small trees (`tree1`–`tree4`: oak, fir, dead tree, birch), no longer used. |
| `assets/bigtrees.webp` | The surface's trees: five kinds (oak, Scots pine, silver birch, autumn maple, dead tree) in three variants each, each tree as three cropped layers (roots with its cast shadow, trunk, crown), one tree per row. Coordinates in `META.bigtrees`. See [The surface](#the-surface-depth-0), Trees. |
| `net.js` | The Rift's network: Supabase Realtime presence and the WebRTC handshake, the mesh of data channels, other players' heroes; loaded by `index.html` before its main script. See [The Rift](#the-rift), Playing together. |
| `account.js` | Signing in with an email code and the heroes kept on the server (Supabase Auth and the `mdc1_heroes` table); loaded by `index.html` before its main script. See [Saving](#saving): Accounts and server heroes. |
| `realm.js` | The Rift: its portal and dial on the surface, realm ids and names, going through the portal, entering and leaving; loaded by `index.html` before its main script. See [The Rift](#the-rift). |
| `assets/portal.webp` | The Rift portal's three layers: the arch, its platform and the dial. Coordinates in `META.portal`. |
| `tools/add_portal.py`, `tools/raw/portal.png`, `tools/raw/dial.png` | Cuts the portal picture into the arch and its platform, squashes the dial to the iso ground, finds the vortex, and writes `assets/portal.webp` and `META.portal`. The other candidates are in `assets/unused/portal/`. |
| `tools/add_bigtree.py`, `tools/raw/bigtree_*.png` | Cuts each big tree into its three layers, sinks its roots into the ground, adds its cast shadow, and writes `assets/bigtrees.webp` and `META.bigtrees` (into `assets/meta.json` and the inline `META`). `bigtree_*_alt.png` are the other candidates, not used. |
| `assets/tavernprops.webp`, `tools/tavern_props.py`, `tools/raw/tavern-props.png` | The tavern's furniture (see The surface, Houses): a bench, a table with tankards, the bar counter and the hearth, cut and scaled from an AI sheet (OpenAI image edit with the market props as the style reference, transparent background) to 2 atlas px a game px. |
| `assets/tavern.webp`, `tools/tavern.py`, `tools/raw/tavern.png` | The tavern (see The surface, Houses): the AI picture (OpenAI image edit, transparent background) warped by `tavern.py` to the game's exact camera at 1.25 × its scale (1179 × 1063). |
| `assets/path_worn.webp`, `path_mid.webp`, `path_light.webp`, `assets/beam.webp`, `assets/garden.webp`, `tools/village_art.py`, `tools/raw/path-*.png`, `beam.png`, `garden.png` | The village's art, made by `village_art.py` from AI images: three seamless 512 px dirt textures for the paths (a well-trodden road, a footpath with a few grass tufts, a lightly worn trail with grass growing through; Google image edits with `grass_b.jpg` as the style reference), the oak beam on the houses' wall tops (512 × 48, seamless along its length; OpenAI), and the cottage's garden: a cabbage bed, a carrot and leek bed, a pumpkin bed, a bean-pole bed, a stone well and a scarecrow (OpenAI image edit with the tavern's furniture and the market props as the style references, transparent background) at 1.5 atlas px a game px. The well's roof reaches up into the cabbage bed's cell of `garden.png`, so the cabbage bed is cut at row 440 (`CUT`) and the well cut from row 440 (`TOP`; before v267 from its own cell's top, which cut off its roof's top-left corner). See The surface, Paths and The plot fence. |
| `assets/fence.webp`, `tools/fences.py`, `tools/raw/fence-sheet.png` | The plot fence's art (see The surface, The plot fence): a post, a span of three rails, a garden gate's leaf and a livestock gate's (a five-bar field gate), unsheared elevations in one row (scaled to half), cut by `fences.py` from an AI sheet (OpenAI image edit with the house's picture as the style reference, transparent background). |
| `assets/housefloor.jpg`, `assets/housewall.jpg`, `tools/house_textures.py`, `tools/raw/house-floor.png`, `tools/raw/house-wall-inside.png` | A house's inside (see The surface, A house): the plank floor (256 × 256, tiles both ways) and one plaster panel between two timber posts for the back walls' inner faces (128 × 288, cut at the posts' middles so it tiles sideways), made by `house_textures.py` from two AI pictures (Google image edit with the house's picture as the style reference). |
| `tools/add_surface.py`, `tools/raw/grass_a.png`, `grass_b.png`, `trees.png`, `bushes.png`, `crypt.png`, `house.png` | Builds the two grass textures and `assets/surface.webp` from the raw AI images, and writes `META.surface` into `assets/meta.json` and the inline `META`. |
| `assets/unused/` | AI images and sounds made but not used by the game, kept for later: `keepers-creepy.png` (the first, rejected Keepers of the Crypt); `scrolls/frostscroll-A2`–`A6`, `B1`–`B6` (the eleven scroll of frost designs not picked, keyed, 192 px); `incantations/` (the incantation in six Google voices: Algenib, the male one in use, Charon, Enceladus, Fenrir, Gacrux, Orus; and `incantations/female/`, the female candidates: Kore, Leda, Aoede, Despina, Erinome, Pulcherrima, Sulafat, Vindemiatrix); `portal/` (the portal and dial candidates not picked, `portal-alt.webp`, `dial-alt.webp`). The five unused fire bomb designs are in `assets/items.webp` (`firebomb2`–`firebomb6`) and `tools/raw/firebombs.png`. Not loaded, and left out of the sandbox artifact. |
| `assets/dirt.jpg` | 512 px seamless dirt texture for wall tops and wall faces toward solid ground (from `add_props.py`). |
| `assets/meta.json` | Frame sizes and atlas coordinates written by the processing script (copied into `META` in `index.html`). |
| `tools/process_art.py` | Turns the raw AI images for the 4-frame monsters, items, props and textures into the files above (chroma-key, slicing, packing). Imports `walk_cycle.py`. |
| `tools/stride_check.py` | Checks an AI walk-cycle image against its pose guide, frame by frame (foot spread in the side views, which foot is lower in the front and back views), and marks frames that copy the other half of the stride. See [Walk cycles](#walk-cycles-hero-skeleton-ghoul). |
| `tools/walk_cycle.py` | Walk-cycle pipeline (hero, skeleton, ghoul): renders the 3D stick-figure pose guides and placeholders, and builds the 8-frame sheets. |
| `tools/add_items.py`, `tools/raw/items2.png`, `items3.png`, `firebombs.png`, `scrolls.png`, `scrolls2.png`, `crossbows.png`, `crowd.png` | Appends the icons of the newer item types (and a quiver), the six fire bomb designs and the scroll of frost (`frostscroll`, cell 1 of `scrolls.png`), to `assets/items.webp` from the three raw sheets, and updates `assets/meta.json` and the inline `META`. See [Assets](#assets). |
| `tools/add_market.py`, `tools/raw/keepers.png`, `keeper_decor.png` | Adds the Keepers of the Crypt and their furnishings to `assets/props.webp` (the rows after row 2) and updates `assets/meta.json` and the inline `META`. See [Keepers of the Crypt](#keepers-of-the-crypt-the-market). |
| `tools/add_satchel.py`, `tools/raw/satchels.png` | Adds the satchel (closed and opened) in a row of its own at the bottom of `assets/props.webp`, keeps all six designs in `assets/unused/satchels`, and updates `assets/meta.json` and the inline `META`. Run it again after `add_props.py` or `add_market.py`, which rebuild the rows they own. See [Assets](#assets). |
| `tools/add_props.py`, `tools/raw/bones_searched.png`, `doors.png`, `dirt_b.png` | Adds row 2 of `assets/props.webp` (searched bones, door leaves; run again, back in their places, every other prop kept: since v262) and makes `assets/dirt.jpg` seamless; updates `assets/meta.json` and the inline `META`. |
| `tools/add_master.py`, `tools/raw/master_design.png`, `tools/raw/shed.png` | The twinblade master's sheet (one standing frame, 8 directions, `assets/master.webp`) and his shed's picture (`assets/shed.webp`); see [The twinblade master](#the-twinblade-master-the-hermit). |
| `tools/add_stairs.py`, `tools/raw/stairs_up.png`, `tools/raw/stairs_down.png` | Fits the stairs up and down to a 2 × 3 tile footprint (turned to the grid: the stairs down by an affine fit of their outline's corners, the stairs up kept upright) and puts them in a row of its own at the bottom of `assets/props.webp` (`stairsup`, `stairsdown`; the same place when run again, the other props kept); writes `META.stairsFit` (each picture's offset from the footprint's north corner, its scale, its depth in tiles) to `assets/meta.json` and the inline `META`. |
| `tools/cut_sfx.py`, `tools/raw/sfx/` | Cuts the AI-voiced ghoul takes into the clips in `assets/sfx/`. |
| `assets/sfx/` | Ghoul moans and grunts, and the scrolls' incantations in the male and female heroes' voices: frost (`incantm1.mp3`, `incantf1.mp3`), surface escape (`escapem1.mp3`, `escapef1.mp3`) and return (`returnm1.mp3`, `returnf1.mp3`) (MP3). |
| `assets/music/explore-instrumental.mp3`, `combat-instrumental.mp3`, `explore.mp3`, `combat.mp3`, `surface-1.mp3`, `surface-2.mp3` | The music: exploration and combat loops, each instrumental and with a Latin choir, and two cheerful instrumental surface tracks. See [Music](#music). |
| `tools/raw/<char>_walk_<DIR>.png` | The raw AI walk-cycle images (`hero`, `skeleton`, `ghoul`, `keeper1`–`keeper4` and the cast × `S`, `SW`, `W`, `NW`, `N`) the 8-frame sheets are built from. |
| `lake-prototype.html` | A standalone prototype of underground lakes (not loaded by the game, which now has lakes: see [Lakes](#lakes)): still water set a few pixels below the floor, a mirrored reflection of the walls, props and characters, rock banks on the far shores, and ripples from drips. A panel compares the options (tile or rounded shore, ripple rings or refraction, water colour, depth, reflection strength). Published as a separate Claude artifact by the artifact-sandbox `build.py` with `--page lake-prototype.html --skip 'assets/*' --inline` (the seven images it uses). |
| `ice-prototype.html` | A standalone prototype of lake water freezing under an ice blast (not loaded by the game, which now has ice from the scroll of frost: see [Scrolls](#scrolls)). The blast comes either from a target spot on the water (a scar of white rime, frost streaks, broken pressure rings and fractures at the centre of the ice) or from the hero on the shore (heavy rime along the water's edge nearest the hero, streaks and fractures fanning out across the ice, frost on the stones around their feet). It freezes the lake in a radius; the ice lasts a set time and cracks for its last 5 s, the cracks branching out from under whoever stands on it (the hero or a monster; not the wraith, which floats), else from the scar or the edge nearest the hero. Anyone still on the ice when it melts falls through and drowns. Monsters inside the radius (not the caster) freeze too, as the front reaches them, for a shorter time than the water (8 s by default): the whole body fades to pale icy blue over 0.15 s and cold mist pours off them, and they stop mid-step (the wraith mid-air); for the last 0.75 s they shudder, then the blue fades over 0.35 s. Burning oil does not melt the ice. The chosen looks are the frost front (freezing) and thaw (melting; at most 3 ripples per melt, as refraction is costly); shard burst, flash, break up and recede stay in the panel. On the ice drops only tick, with no ripples, and fire bombs shatter and burn instead of sinking. Published as a separate Claude artifact by the artifact-sandbox `build.py` with `--page ice-prototype.html --skip 'assets/*' --inline` (the same seven images as the lake prototype): https://claude.ai/artifact/ECmt2MkwcVn97V4E9iGib5 |
| `dragon-prototype.html` | A standalone prototype of the planned dragon boss (`todo.md` #17; not loaded by the game; the dragon will appear only in the sandbox), in a 24 × 22 lair with four pillars, braziers, banners, skull piles and a gold hoard, next to the game's hero. The body is a spine of 19 nodes (head, 5 neck, shoulders, 2 torso, hips, 9 tail; about 7.8 tiles long), each a circle on the floor (collision and hit area) lifted to its own height and drawn as a shaded sphere joined to the next by a tapered band, with a dorsal spike; the head has a snout with an opening jaw and teeth, horns and glowing eyes. Every node, each of the 4 legs and each of the 4 panels of each wing is its own drawable with its own depth key (`x + y`), sorted with the walls, pillars and the hero. **Look** (option): *Painted* (the default: the crypt dragon of `art/characters/dragon/` as it first was, with the body walking on painted legs, from `art/characters/dragon/prototype-atlas.webp`, whose layout the page keeps as `DRAGON_ART`; the game's dragon has since moved to a 32-direction body on IK legs, see [The dragon](#the-dragon)) or *Shapes* (the placeholder spheres). Painted: the shoulders-to-hips nodes are replaced by one sprite of the body with its four legs, drawn at the torso's middle (its depth key) in the 8 directions (S, SW, W, NW, N painted; NE, E, SE mirrored), its 8 walk frames advancing with the distance walked plus 0.9 × the turning (rad/s), `fpt` 6.67 frames per tile (÷ size), sinking with the torso when it dies; the head is a sprite per direction (from the head's facing), mouth closed or, while the jaw is over half open, open, drawn at the head node's height; the neck and tail nodes are the same spheres and bands filled with a tiling patch of the body painting's scales (scaled with each node) under a light-to-dark shading, with a painted bone spike on top of each (not on the first neck node and the last three tail nodes), leaning toward the tail; the last tail node is the painted bone club, turned along the tail (spikes kept up); each wing panel is the painted flat wing mapped onto it triangle by triangle (an affine map per triangle, clipped to it), darkened by its tilt; a hit flashes a sprite with an added copy of itself (`lighter`). The legs in the body sprite replace the IK legs (the *Legs* switch only affects *Shapes*). **Spine** (option): *Body leads* (the torso walks with a centre and heading, turning at most 1.1 rad/s and bending into the turn; the neck reaches from the shoulders toward the hero along a curve, within ±1.3 rad of the heading; the tail is a drag chain behind the hips, each joint relaxing toward its wanted bend within ±0.55 rad, with a slow sway) or *Snake* (the head walks and every node follows its path at fixed spacing, so it can only turn by circling). **Legs:** feet planted on the floor step in a 0.32 s arc when they fall half a tile (× size) behind their place under the shoulders or hips, diagonal pairs alternating; two-bone IK, elbows back, knees forward. **Wings:** flat panels between arm and finger bones, blended between folded and spread and flapped by rotating them about the body's axis. All shadows go into one mask, drawn at 45 %. **Behaviour** (option): *Fights* (asleep on the hoard until the hero comes within 4.5 tiles, then roars, follows to about 3.9 tiles and attacks), *Follows* (follows at 6.5 tiles, no attacks) or *Stays* (only the neck and head follow the hero). **Attacks** (also on buttons): bite (rears, lunges, snaps: 55), fire breath (a 5-tile cone of flame sweeping across the hero over 1.45 s: 14 every 0.2 s inside it), tail sweep (when the hero is behind it, the tail whips toward the hero's side: 42 and a 2.2-tile knock-back), wing buffet (two flaps; each downstroke within 4.4 tiles: 12 and a knock-back of up to 3 tiles, with dust), roar (on waking; wings half spread, the camera shakes). The hero (400 life, back at the door 2.5 s after falling) walks with a tap on the floor and strikes the tapped node with a tap on the dragon (24-40, the head ×1.5, 12 % criticals ×1.75); the dragon has one pool of 1800 life (bar at the bottom), and when slain it sinks node by node from the tail tip to the head. While the dragon is awake and near, the camera zooms out to the **Camera in the fight** factor (default ×0.7). Other options: **Depth sorting** *Per part* or *One key* (the whole dragon at its middle's key, as one big sprite would sort, to show the problem), size ×0.7-1.4, walking speed, light (the game's darkness, dim or off), wings, legs, shadows, *Show the spine* (node circles, keys, foot targets) and sound (synthesised placeholders). Published as a separate Claude artifact by the artifact-sandbox `build.py` with `--page dragon-prototype.html --title "Crypt Dragon Prototype" --skip 'assets/*' --inline assets/floor.jpg assets/wall.jpg assets/dirt.jpg assets/props.webp assets/hero.webp art/characters/dragon/prototype-atlas.webp`: https://claude.ai/artifact/DTUxbqHsmxk5nTESydSZRD |
| `assets/dragon.webp`, `assets/dragon.json` | The painted dragon's atlas for the game's dragon ([The dragon](#the-dragon); loaded only for it): the body without its lower legs (17 painted directions of 32, 279 × 189), the four leg bones, the foot (8 directions, 51 × 41), the head mouth closed and open (8 directions each, 160 × 191), the flat wing, the bone spike, the tail club and the scale patch, at the game's scale; built by `tools/dragon/build_assets.py`, which also writes the layout (`dragon.json`, and inline in `index.html` as `DRAGON_ART`). |
| `sandbox.js` | Test scenarios, loaded with `?sandbox` and inlined into the Claude artifact: see [Sandbox](#sandbox). |
| `catalog.html` | Monster and item catalog (bestiary, armory, potions, affixes, rarity, and what first appears at each depth), with sprites from `assets/`. **Generated** by `tools/catalog/build.js`: see [Catalog](#catalog). |
| `tools/catalog/` | `build.js` (reads the game's data in a headless browser and writes `catalog.html`) and `template.html` (the catalog page, edit this one). |
| `tools/simulation/` | Balance simulation: `simulate.js` runs simulated heroes through the real game and reports how hero and monsters compare per depth. How to use it: [`tools/simulation/README.md`](tools/simulation/README.md); dated results with conclusions: `results-YYYY-MM-DD.md`. |
| `manifest.webmanifest`, `assets/icons/`, `tools/make_icons.py` | Web app manifest and home-screen icons (made from the hero sprite by `make_icons.py`): see [Home screen app](#home-screen-app). |
| `story/story.md` | The game's story, described in free writing (nothing written yet). See [Dialogue](#dialogue). |
| `story/story.js` | The game's dialogue (`STORIES.story`), written from `story.md`; loaded by `index.html`. |
| `story/demo.md`, `story/demo.js` | The demo story showing every dialogue feature (description and dialogue, `STORIES.demo`), played in the sandbox's Dialogue scenario. |
| `tools/story/check.js` | Checks the dialogue files: `node tools/story/check.js`. |
| `tools/story/voice.js` | Makes the dialogue's voice clips and their index, through the voice-over skill's `make_voices.py`: see [Voice-over](#voice-over). |
| `story/story.voices.js` | **Generated** by `tools/story/voice.js`: the story's voice clips (`VOICE_CLIPS`, "speaker\|text" → [file, seconds]); loaded by `index.html`. |
| `assets/voice/<story>/` | The dialogue's voice clips (`<speaker>-<hash>.mp3`, mono, 64 kbit/s), made by `tools/story/voice.js`. |
| `todo.md` | Numbered list of ideas for future work (not yet implemented). |
| `multiplayer.md` | Specification of the planned online co-op mode (the Rift, the portal and its dial, networking, ownership) and of the Scroll of Surface Escape; not implemented yet. |
| `versions.md` | What each version added, newest first, and how to get any version back from git history: see [Version](#version). |
| `backup/index.NN.html` | Old snapshots of `index.html`, numbered `01`, `02`, … in the order they were made; not used by the game and not described by this README. `index.01.html` is an early version of the game; `index.02.html` is v20, the last version before game time followed real time (see [Main loop](#main-loop)), kept to compare performance; it has a `<base href="../">` so it loads `assets/` from the game folder. |

## Sandbox

Test scenarios that drop a strong test hero straight into a situation being worked on, without playing up to
it. They live in `sandbox.js`, apart from the game; the game itself never uses them.

- **On the site:** `index.html?sandbox` (GitHub Pages:
  `https://mamutko.github.io/coding/martin/dungeon-crawler-01/?sandbox`). A small script at the end of
  `index.html`, between `<!-- sandbox:start -->` and `<!-- sandbox:end -->`, loads `sandbox.js` only when the
  address has `?sandbox`; without it nothing changes. The title screen's **Scenarios** button (bottom left) goes
  there: it reloads the page with `?sandbox`, or, when the sandbox is already loaded (`window.sandboxOpen`, set
  by `sandbox.js`), just opens the picker.
- **As a Claude artifact** (shows a change at once, without waiting for the Pages deploy):
  https://claude.ai/artifact/T9nJm2WxgZYWtneTWFVqHa (private to its owner). It is built from the current
  `index.html` and `sandbox.js` by the repo's shared script (see the `artifact-sandbox` skill, which also covers
  publishing and testing):
  `python .claude/skills/artifact-sandbox/build.py martin/dungeon-crawler-01 <out-dir> --title "Crypt Music Sandbox" --skip assets/meta.json assets/dragon.json assets/icons/icon-512.png assets/icons/apple-touch-icon.png 'assets/unused/*' --inline $(cd martin/dungeon-crawler-01 && ls assets/*.webp assets/*.jpg | grep -v -e master.webp -e shed.webp -e healer.webp -e girl.webp -e boy.webp -e duke.webp)` (those kept as files: the page stays under 16 MB)
  (from the repo's root). Since v270 the page is at its 16 MB limit (16.37
  MB), so the twinblade master's and the shed's pictures are kept as files beside it, not embedded; new pictures
  must be too.
  It removes the document wrapper (the viewer adds its own) and the manifest and touch-icon links, inlines
  `sandbox.js` in place of the loader block (the artifact's address carries no query string) and `story/story.js`
  `story/demo.js` and `story/story.voices.js` in place of their `<script src>`, embeds the 45
  images (`assets/*.webp`, `*.jpg`, the cast's, the dragon's and the trees' included) in the page as data URIs (about 13 MB, a 15 MB page of the 16 MB allowed; the claude.ai app on a phone failed
  to load them as separate files, every one and every retry), copies the other assets (sounds and music, minus
  `meta.json`, inlined as `META`, `dragon.json`, inlined as `DRAGON_ART`, and the unused icon sizes) and writes `files.json` for publishing; the
  artifact is then republished to the same URL. Nothing is copied by hand, so a rebuild always matches the
  game; **after a change to the game the artifact is rebuilt and republished**, or it keeps the older version.

`sandbox.js` runs after the game's script and uses its globals. Instead of the title screen it shows a
**scenario picker**; a scenario makes a test hero (`saveId` `'sandbox'`: level 12, +35 STR, +25 DEX, +45 VIT,
a rare long sword, rare chain mail, a magic iron helm, 12 health potions) at a chosen depth. The test hero is
**never saved** (`saveHero` is wrapped; the saves share the browser storage with real heroes), and when it dies
the picker comes back instead of the title screen (`showDeath` is wrapped). **Normal game** closes the picker
and leaves the usual title screen, whose **Scenarios** button at its bottom left brings the picker back.

The scenario buttons (all but **Normal game**) stay off until the game's own start-up is done: all images
loaded (`LOADED` counts them) and a first level built. Until then the picker says `Loading the game: n / 19
images…` (with how many loads were retried, if any); if an image fails to load or start-up throws, it shows that message instead (the same text the title
screen's start button shows, which the picker covers) and the scenarios stay off; for a failed image it also
fetches the file once and adds what the server answered (an HTTP status, or the fetch error). Errors thrown later
(`error` and `unhandledrejection` events) are listed there too, the last three.

The picker (*Crypt Sandbox*) groups the scenarios:

- **Characters:**
  - **Character viewer** (depth 3, regenerated until it has a big room): the test hero stands in the middle of the
    big room, and every monster of the level is removed. A **Look** list in the bar holds every sheet in
    `META.characters` by name, in groups: Hero, Monsters (five), Keepers of the Crypt (four) and Villagers and
    nobles (the cast: hunter, huntress, village girl and boy, duke, princess, female blacksmith, sorcerer). A cast
    sheet loads when first picked (`loadCast`; until then the hero keeps its own look);
    the hero takes the picked look (`G.hero.look`, see [Rendering](#rendering)) and walks as that character. The
    bar shows the name, the frames per direction, the row (direction) and frame being drawn (or "idle") and the
    scale, and the walking speed in tiles per second. A **Speed** list sets that speed as a fraction of the hero's own
    (`G.hero.speedMul`: 0.05×, 0.1×, 0.15×, 0.25×, 0.35×, 0.5×, 0.75×, normal, 1.5×); the walk frames advance with the
    distance walked, so a slow walk steps through every frame (at 0.05× a stride takes about 8 s). On narrow screens, where the bar normally sits low above the HUD, this scenario keeps it at the top of
    the screen (over the HUD's top row), so it never covers the character. **Normal game** puts the hero's own look back.
- **Surface:**
  - **Big trees**: the surface (as below) with one tree of each kind on the lawn around the hero's start
    (`SURF.bigTreeAt`, world tiles: oak (12, 23), pine (18, 25), maple (21, 19), birch (8, 19), dead tree (24, 25);
    the hero starts at (15, 20)); off again when the picker comes back. The forest beyond is the game's own. The bar
    shows how many trees of each kind are in the window, the nearest one's kind and distance and whether the hero is
    in front of or behind its trunk, and the frame rate. **Layers** tints the three layers (`BIGTREE_LAYERS`: roots
    red, trunk blue, crown green) to check the cut. See [The surface](#the-surface-depth-0), Trees.
  - **The surface** (depth 0): a new level-1 hero (never saved) a few steps from the crypt's entrance, where Garrick
  the Hunter calls out and walks over (the game's story, voiced; see [Dialogue](#dialogue)). The bar shows
    the world tile and super tile the hero is on, then the level's name once below, and the music track and play
    number. **Next loop** starts the next play at once (the other surface track).
  - **By the lake** (`sbPond`): a new level-1 hero on the surface, on the first dry tile north of the middle of the
    surface lake (`SURF.lake`), facing it, with 8 scrolls of frost on key 6 (`hotkeys[5]`) to freeze it. See [The surface](#the-surface-depth-0), The lake.
  - **The twinblade master** (`sbHermit`): a new level-1 hero on the surface 5 tiles south-west of the Hermit at his
    shed beyond the lake, a common twinblade in hand (key 1), 3000 gold and twinblade mastery 75 (a Novice, ready
    for two lessons in a row: Apprentice for 50 gold, then Journeyman for 150). Walking up, he calls out. See
    [Weapon mastery](#weapon-mastery), Teachers.
- **Fire bombs** (the hero's longsword goes to the pack on key 1; the bombs are equipped, on key 2):
  - **Fire bombs: pack fight** (depth 3, 15 bombs): monsters within 18 tiles are removed, and four skeletons and
    three ghouls (no champions) are placed 5–8 tiles away in sight, already pursuing.
  - **Fire bombs: the last two** (depth 3, 2 bombs, three skeletons as above): shows running out and the bare
    hands until the longsword is equipped.
  - **Fire bombs: practice yard** (depth 2, 30 bombs): monsters within 22 tiles are removed, and three skeletons
    sleep 4–6.5 tiles away. Their calm never ends, so they ignore the hero until a hit or a burn wakes them. Two
    small stacks of bombs (2 and 3) lie at the hero's feet, to pick up.
- **Market:**
  - **Keeper of the Crypt** (depth 6, regenerated until it has a keeper): the test hero stands about two tiles from
    the keeper. It has 3000 gold, 60 % life (to try healing), and in the pack a common Iron Helm and Battle Axe, a
    magic Ruby Ring and 3 fire bombs, besides the bow and 12 health potions. Monsters within 16 tiles are removed.
- **Dialogue:**
  - **Dialogue** (depth 6, regenerated until it has a keeper): plays the demo story (`STORIES.demo`, from
    `story/demo.js`) instead of the game's, with a fresh story state. The keeper is Old Tobias (`look` 4), and the
    test hero, with 1000 gold, stands in his room about 5 tiles from him, so he walks up and starts talking.
    **Vesper the Sorcerer** (a story NPC, the cast's sorcerer sheet, loaded on demand, given the keeper's `room`)
    starts on the room's free tile farthest from both and wanders about the room; she talks only when clicked. A
    **champion skeleton**, asleep (its calm never ends, so it
    doesn't move until the story or a hit wakes it), waits on the floor tile 9–13 tiles from the hero outside the
    room that is the shortest walk away; it taunts the hero within 6 tiles and in sight. Other monsters within 22
    tiles, and every other champion and boss on the level, are removed. What the demo shows:
    - Tobias: a first meeting where he hails the hero and walks over (asking about the depths sets `P.heardOfDragon`); walking away
      mid-conversation gets "Wait, wait! Ten percent off" (his `N.discount`, which the market then applies), the
      second time a complaint; coming back gets "Back, are you?" and the conversation picks up where it stopped.
      Later conversations wait for a click (`hail: 0` on them); a bribe of 100 gold raises the discount to 20 %, and a question he
      answers only once you've heard of the wyrm sets `P.dragonHatesCold`.
    - Vesper: lines that depend on whether you carry a scroll of frost; a lesson for 200 gold that gives 2 scrolls;
      a choice only after you've met Tobias, and one only after Tobias told you about the cold; walking away the
      first time gets an important warning, later a curt goodbye.
    - The champion: "Turn back"; *Then fall* makes it attack; *I carry the frost* (only with a scroll) makes it let
      you pass.
- **Dragon:**
  - **The dragon's lair** (depth 13, the first dragon depth: the game's own lair, see [Dungeon
    generation](#dungeon-generation)): waits for the dragon's art (`loadDragonArt`) before building. The hero starts on
    the lair's floor 2 tiles in from its north-west wall, as near its middle row as a free tile allows; monsters within 28
    tiles of the hero (other than the dragon) are removed. The bar shows the dragon's state (asleep, walking, turning,
    biting, breathing fire, sweeping its tail, beating its wings, roaring, frozen, slain), its life, whether the hero
    burns, the zoom and the frame rate, and has buttons that make it attack at once (**Bite**, **Breath**, **Tail**,
    **Wings**, **Roar**; it wakes) and **Again**, which builds the scenario anew.
  - **Guardian's chests** (depth 13, the first dragon depth): the game's own dragon's lair emptied: the dragon and
    every boss-room monster removed, the level's boss cleared (`map.boss = null`, so no chest is sealed) and the hoard
    gone, and every object in the room taken away (braziers, pillars, skull piles, the chest). In their place up to 6
    guardian's chests (`boss: true`, each with 3–5 scrolls of frost: a dragon lair's chest), on every 3rd tile of the
    north-east wall (from 2 tiles in) and then of the north-west wall (from 3 tiles in), where solid wall is behind
    them. The hero starts 3 tiles in from the room's north corner. Nothing else on the level is changed, so after the chests the
    level plays as the real game (its other monsters, the stairs down to depth 14). The bar shows the music, as in the
    music scenarios.
- **Kiting:**
  - **Kiting with a bow** (depth 7, regenerated until the level has a big room): the test hero holds a common
    Hunting Bow (about 3 arrows per spider and 15 per Pit Demon there; the longsword in the pack, key 1).
    - **The room** is the level's big room, grown to 1.5× its area (`enlargeRoom`, sandbox only):
      - its sides grow by √1.5 around its centre (from 16–20 to about 20–24 tiles), kept inside the map;
      - everything in the new rectangle becomes floor: walls, doors (their door objects are removed) and any
        rooms or corridors it overlaps open up, while other props stay;
      - the floor's new edge gets walls, as `buildLevel` makes them.
    - The hero stands on the floor tile nearest its middle. Its monsters, and all others within 22 tiles, are
      removed.
    - Four cave spiders and two Pit Demons (no champions) are placed in the room at least 5 tiles from the hero,
      asleep: their calm never ends, so only a hit wakes one. Until then they wander slowly.
    - Shows the draw time and the charge, with room to run.
- **The Rift:**
  - **The portal and the dial** (`sbRift`; open it in two windows, set the same dial and enter in both to meet): the test hero (level 12, `maxDepth` 7) on the surface before the portal
    (`surfAt: 'portal'`), with two common longswords and a rare ruby ring (depth 9) in the pack besides the usual kit.
- **Weapons:**
  - **The armoury** (`sbArmoury`, `armouryMap`): a level of its own, made by the sandbox (not `buildLevel`), 200 ×
    200 tiles at depth 9. A hall of 22 × 22 tiles with a brazier in each corner; on its floor, in rows by group (swords,
    axes, flails, polearms, twinblades, bows, helms, body armor, gloves, boots), one common item of every weapon and armor type,
    each rolled at its own unlock depth, and a last row of two stacks of 10 fire bombs and two of 5 scrolls of frost.
    The test hero stands in the free strip along the hall's east side with 10 health potions. North (up on screen,
    smaller x and y): a chain of five 12 × 12 **pack rooms**, each joined to the one before by a 2-wide L corridor,
    with packs at depths 3, 6, 9, 12 and 15 of 5, 6, 8, 10 and 12 monsters (half skeletons, the rest any type
    unlocked at that depth; one champion in each of the last two). South: a chain of five 8 × 8 rooms with one or two
    monsters each at the same depths (no wraiths; a champion in the last two). The rooms are far enough apart that
    nothing notices the hero in the hall. Two braziers light each room.
- **Edge walls and houses:**
  - **Into the house** (`sbHouse`): a new level-1 hero (as *The surface*) moved 1.5 tiles outside the plot fence's
    garden gate, in line with the house's doorway (`shiftSurface` brings the house into the window). Click the gate
    and the door to open them (or turn on **Doors and gates open by themselves** in the equipment overlay's
    Options). The bar shows inside or outside, the roof's fade and how far open the door and the two gates are.
  - **Into the tavern** (`sbTavern`): the same, 2.5 tiles in front of the tavern's doorway (the bar shows the nearest
    house).
  - **Edge walls** (`sbEdges`): a level made by the sandbox, 60 × 60 tiles at depth 5, one walled room of 40 × 40
    (tiles 6–45, all seen), with edge walls shown by their stand-ins (`map.edgeShow`): a **house** of 8 × 7 tiles
    (corners (20, 14) and (28, 21)) with a 2-wide door gap in its south-west wall (x 23–25), an open window (a fence
    edge) in its south-east wall (y 16–18) and an inner wall along x = 24 from its north-east wall to y = 19; a
    **fenced pen** (corners (10, 32) and (17, 38)) with a gap at x 13–14 in its north-east fence; a **zigzag** of six
    wall steps meeting corner to corner from (32, 26); and a **lone wall** along x = 36, y 8–14. Two skeletons sleep
    in the house's west room and two wraiths beyond the zigzag (a hit wakes them); a health potion lies in the pen and
    one in the house. The test hero stands at (14.5, 22.5), a common Hunting Bow on key 2. The bar shows the hero's
    position, tile and that tile's edge walls.
- **Crossbows:**
  - **Crossbows** (`sbXbow`, depth 18): the kiting scenario's big room (the same `bigRoom` set-up: grown 1.5×, the
    hero in the middle, only its sleepers) with two skeletons, two ghouls and two Pit Demons asleep. The test hero is
    level 20 with +20 DEX and +40 VIT more, holding a common Gilded Arbalest (key 5), with a common Heavy Crossbow
    (key 4) and War Bow (key 2) in the pack (all rolled at depth 18) and the longsword (key 1). The bar shows the
    weapon's damage a shot with the hero's DEX, its reload, draw time and damage per second, the last arrow's damage
    (before armor; *crit* when it was one) and how many shots each weapon has fired and their average. The tally
    comes from a wrapper around the game's `releaseArrow`, active only in this scenario.
- **Scrolls of travel:**
  - **Surface escape** (`sbEscape`): the test hero at depth 5 with 2 scrolls of surface escape on key 4; monsters
    within 14 tiles are removed and three skeletons (depth 5) stand 2–3.5 tiles away, still until hit. Reading takes
    4 s, then the hero is on the surface with a scroll of return to depth 5 (the sandbox never saves).
  - **Scroll of return** (`sbReturn`): the test hero on the surface before the crypt's door with a scroll of return
    to depth 9 on key 4.
- **Lakes:**
  - **The scroll of frost** (`sbFrost`): the underground lake scenario below, plus 6 scrolls of frost on key 4 and the
    15 fire bombs on key 5, and four monsters on dry floor 2–3.8 tiles from the hero, standing still until hit:
    two skeletons, a ghoul and a champion skeleton (depth 8). The bar shows the scrolls left, "reading…" while the
    incantation runs, the ice's phase and time to the melt, each frozen monster's time left, and whether the hero
    is on the ice.
    The bar also has a **Casting** picker for the three versions of the cast sound (Gathering frost, the game's, and
    the two not picked); a click there plays it with the hero's incantation.
  - **The underground lake** (depth 8, `LAKE_AT`, the first depth with the lake room): the hero stands on the dry
    shore where it faces the middle of the lake (the dry tile one step back from the water nearest the room's
    diagonal), facing the water, with 15 fire bombs in the pack on key 4 (the longsword stays equipped). Monsters
    within 14 tiles that aren't the lake's wraiths are removed. The bar
    shows the wraiths left, how many pursue, the nearest one's distance, whether ripple refraction is on (or off:
    under 28 fps) and the frame rate. Two pickers switch the lake sounds for the page's session: **Drip** (*Plink*,
    *Hollow*, *Glassy*, *Echo*) and **Bomb splash** (*Plunge*, *Heavy*, *Gurgle*); a click picks one and plays it.
    **Normal game** puts both back to the first.
- **Music:**
  - **Pack fight** (depth 3): monsters within 18 tiles are removed, and five skeletons (no champions) are placed
    3.5–6.5 tiles from the hero, already pursuing. Shows the combat music starting, ending at once when the last
    is killed, and holding 6 s when they lose interest.
  - **Pit Demon level** (depth 8, regenerated until the boss is a Pit Demon): the hero starts on the nearest floor
    tile 3–5 tiles outside the boss room's edge; other monsters within 10 tiles that aren't the boss room's are
    removed. Shows the choir plays and the boss-room track.

A status bar at the top (above the bottom HUD on narrow screens) shows what the scenario is about.

- **In the fire bomb scenarios** it shows:
  - the bombs carried, or what the hero holds instead (bare hands, the longsword);
  - how many fires burn;
  - "you are burning", with the seconds left (or "in the fire"), while the hero burns;
  - how many monsters are burning.

  It also has **Fire look** buttons (*Blaze*, *Ember bed*, *Oil pool*) that switch the fire's look for the next
  fires (see [Fire bombs](#fire-bombs)).
- **In the dialogue scenario** it shows the conversation in progress (who, which conversation and node, a reaction
  in progress, the hero's distance), the hero's bag `P` and every character's bag `N` that holds anything, the
  conversations put aside (and where), and the gold. **Reset story** forgets the story state (as if the hero had
  never talked to anyone). On narrow screens the bar stays at the top, clear of the dialogue panel.
- **In the market scenario** it shows the keeper's name, the hero's gold and life, and "trading" while the market is
  open. **Keeper** buttons (*Aldric*, *Borin*, *Mirela*, *Old* Tobias) switch the keeper's look and name.
- **In the kiting scenario** it shows the weapon and its draw time, "drawing" while the hero draws, the
  distance to the nearest pursuer, and which monsters are charging.
- **In the music scenarios** it shows the music: mood, instrumental or choir (gold), play number, how many
  monsters pursue, the hold countdown and whether it is a Pit Demon level. **Next loop** (music and surface scenarios)
  starts the next play of the current track at once (to reach plays 2, 5 and 9 quickly).

**Scenarios** (always in the bar) pauses the game and shows the picker again.

## Version

`VERSION` (an integer near the top of the script) is shown at the bottom right of the title screen as `v<N>`
(16 px, a little muted; double-click it, or long-press it on a touch screen, to open the
[debug overlay](#debug-overlay)).
**Increment it before every push**, so a player can tell whether the page they have open is up to date.

Every version is recorded in [`versions.md`](versions.md) (the `version-tracking` skill): a bullet list of what
it added, with small follow-up changes merged into one entry (e.g. *v38–v40*), the commit of each entry, and
the git commands to go back to any version.

## Home screen app

**Full screen in the browser:** `F5`, or the **Full screen** button at the top right of the title screen,
toggles the browser's full-screen mode (Fullscreen API, with the `webkit` prefixed calls for older Safari;
`FS` in the code). The button is shown only where the browser supports it (desktop browsers, Android, iPad) and
not when the game already runs as a full-screen app; it reads **Exit full screen** while full screen is on
(Esc also leaves it). The iPhone has no full-screen mode for web pages: there the home-screen app below is the
way to hide the browser bars.

The game can be installed as a home-screen app, which then opens **without browser bars**:

- **iPhone / iPad:** in Safari, Share → **Add to Home Screen**. The `apple-mobile-web-app-*` meta tags make the
  icon open the game full screen (iOS has no full-screen mode for web pages in the browser itself). The status
  bar stays visible in portrait (style `black`, so nothing of the game is drawn under it); iOS hides it in
  landscape.
- **Android** (Chrome and others): menu → **Add to Home screen** / **Install app**. `manifest.webmanifest`
  asks for `"display": "fullscreen"`, so no status or navigation bar either.
- The manifest names the app *Crypt of Endless Night* (short name *Crypt*), with a near-black background and theme
  colour and the icons in `assets/icons/` (192 and 512 px, also usable as maskable; `apple-touch-icon.png`,
  180 px, for iOS). They show the hero facing the viewer on a dark crimson glow, made by
  `python tools/make_icons.py` from `assets/hero.webp`.
- The screen can be turned either way (no orientation lock): the game's layout handles portrait and landscape.
- There is no service worker, so the app still loads from the web (no offline play). Saved heroes live in the
  app's own storage: on iOS a home-screen app does **not** share `localStorage` with Safari, so heroes saved in
  the browser don't appear in the app, and the other way round.

## Catalog

`catalog.html` is a stand-alone page listing every monster (with its stats at any depth, via a slider), the champion
and boss multipliers, every item type, the potions, the affixes with their ranges, the rarity rules, and a
**depth by depth** table of what first appears where, to depth 20 (`DEPTHS` in `build.js`, past the deepest item
type at 18): monsters and champions, boss and big rooms, the depth 2–3 magic chests, lakes, the dragon, keepers,
fire bombs, rarities, affix tiers and item types. It uses the game's sprites and floor texture and states the
game version it was built from.

It is generated from the game's own data, so **regenerate it whenever stats change or monsters, items, affixes or
potions are added** (and after bumping `VERSION`):

```
node tools/catalog/build.js
```

The script (Node.js + Playwright, like the simulation) opens `index.html` in headless Chromium, reads `MON`, `TIER`,
`BASES`, `AFFIX`, `POTIONS` and the depth rules, computes each monster's stats per depth with `makeMonster`, and
writes them into `tools/catalog/template.html`, saving the result as `catalog.html`. Change the page's look in the
template, never in `catalog.html`.

The same script first **stamps the game's script tags** with the version (since v181): `index.html` loads
`net.js?v=181`, `account.js?v=181` and so on (and the sandbox `sandbox.js?v=181`), so a browser never runs a new
`index.html` with an older cached script (GitHub Pages lets browsers keep files about 10 minutes; at v179–v180 a new
page with an old `account.js` left the PIN sign-in stuck on *Signing in…*). The artifact-sandbox `build.py` ignores
the `?v=` when it inlines the scripts.

## Controls

| Input | Action |
|---|---|
| Left click on floor | Walk there (A* pathfinding). Holding the button keeps walking toward the cursor. |
| Left click on chest / door / urn / bones / gold / item / stairs | Walk to it and act on it: open, break, search, pick up, descend, or climb back up. |
| Left click on a Keeper of the Crypt | Walk up to it and open the market (see [Keepers of the Crypt](#keepers-of-the-crypt-the-market)); `Esc`, ✕ or walking away closes it. If the story gives it something to say, it talks first (see [Dialogue](#dialogue)). |
| Left click on a character with something to say | Walk to its talking distance and start (or pick up) a conversation (see [Dialogue](#dialogue)). |
| Click / tap on the dialogue panel | Show the whole line at once, then move on to the next; a click on a choice picks it. |
| Double click / double tap on an item on the floor | Walk to it, pick it up and put it to use: two queued actions, the pick-up and then an equip (gear; what it replaces goes into the pack slot it took), a use (a potion or scroll: drunk or read, from its stack) or, for fire bombs, an equip of the hero's bomb stack (unless it is equipped). Gear needs a free pack slot, unless the item's equipment slot is empty (then it goes straight on). If the first click already picked the item up, the second one queues the use or equip (`takeUp`; the floor item is marked `mine` when we pick it up, so nothing happens if someone else took it). |
| Right click, or `Shift` + left click, or a tap while a finger rests on the attack button (touch) | Attack with the equipped weapon (see [Combat](#combat)). Hold to keep attacking. With fire bombs equipped: throw one at the monster or the spot (see [Fire bombs](#fire-bombs)). |
| `I`, `C` or `Tab` | Toggle the equipment overlay (`Esc` closes it). |
| `1`–`9`, `0` | Quick keys: equip the bound weapon or use the bound potion (both are queued; see [Actions](#actions)). |
| `Q`, or a click / tap on the life orb | Drink a health potion (queued like a quick key). |
| `M` | Toggle the minimap. |
| `N` | Toggle sound (effects and music). |
| `F5` (or the title screen's **Full screen** button) | Toggle full screen, where the browser supports it (see [Home screen app](#home-screen-app)). F5 no longer reloads the page. |
| `Ctrl` + `D` (touch: hold the minimap and the life orb together; title screen: double-click or long-press the version) | Toggle the debug overlay (see [Debug overlay](#debug-overlay)). |
| Mouse wheel, or pinch with two fingers (touch) | Zoom (0.6×–1.5× of the display's start zoom, `VIEW_S`: see HUD, Large displays). |

**Touchpads and touch screens.** A *modifier* turns any left click or tap into a right click, everywhere a
right click does something: attacking in the game view, dropping a pack item and clearing a quick key in the
equipment overlay. The modifier is the `Shift` key, or, on a touch screen, a finger resting on the **attack button** (its rim glows
gold while it is held). The game view and the button use pointer events (mouse, touchpad, touch and pen alike) with
`touch-action: none`, so a finger held on the screen keeps walking or attacking and dragging doesn't scroll
or zoom the page. A long press never opens iOS's "save image" / link menu: the page sets
`-webkit-touch-callout: none` (inherited everywhere), and the attack button cancels the default action of its
`touchstart` (a non-passive listener), so holding it alone for auto attack doesn't pop the menu up on iOS
(Safari, and Edge / Chrome on iOS, which use WebKit). Pointer events still arrive.

**HUD taps.** The HUD hotbar keys and the life orb act on a touch's `touchstart` (a non-passive listener; one
call per new finger on the element) instead of on `click`: iOS often fires no click for a second finger while
another one rests on the attack button, so drinking a potion during auto attack would fail. Cancelling the
`touchstart` also cancels the click that would follow (no double use), and the attack
button modifier does not apply there: a tap on a hotbar key while attacking uses the key (only `Shift` + click
or a right-click clears a HUD key).

- Each press remembers its `pointerId` (and, for a mouse, which button), so with several fingers down,
  lifting one never ends another's press: lifting the attack-button finger doesn't stop a walk or an attack already
  under way, and a press that started as a right click stays one until it is released.
- **Auto attack:** while the attack button is held with a melee weapon (and no finger is walking or attacking
  on the game view), the hero attacks the nearest monster within reach (`reach × 0.85`, as for a targeted
  attack) at once, with no tap on it, and keeps attacking (when it dies or steps out of reach, the next nearest
  in reach) until the button is released. It never walks toward a monster. With a bow it does nothing; tap a
  monster as before.
- **Pinch zoom:** touch pointers on the game view are tracked. When a second finger touches it, a pinch
  starts: the first finger's walk or attack is cancelled, and the zoom becomes the zoom at the start × the
  current finger distance ÷ the starting distance (clamped to 0.6×–1.5×). Until every finger on the game view
  is lifted, no finger there walks or attacks. A finger on the attack button is not on the game view, so it
  never starts a pinch.
- A second mouse button pressed or released while another is held arrives as a `pointermove` with
  `e.button` set (a "chorded" press), so the game treats those as presses and releases too. Holding left to
  walk and then holding right attacks, as before.

The title screen lists the controls and is also the hero picker (see [Saving](#saving)). The surface (depth 0)
is rendered behind it. The start button is enabled once all images have loaded (`loadAll`). An image that fails
to load is tried again up to 4 times (`IMG_RETRIES`), after 1, 2, 3 and 4 s, since a phone's connection can drop
a single request; if it still fails, or start-up throws, it shows *Failed to load …* or *Start-up failed: …* instead (also logged to the console). At its bottom left a
**Scenarios** button opens the test scenarios (see [Sandbox](#sandbox)); at its bottom right the version number
opens the debug overlay (see [Version](#version)).

## Saving

Progress is saved in the browser's `localStorage` under one key, `crypt-of-endless-night.save`:
`{ v: 1, last: <id of the hero played last>, heroes: { <id>: entry } }`, where an entry is
`{ id, name, depth, lvl, saved: <timestamp>, hero: { name, lvl, xp, base, equip, inv, gold, hotkeys, kills, hp, look, story } }`
(`look`: see [Hero looks](#hero-looks); missing in older saves, which means the original knight; `story`: the hero's
story state, see [Dialogue](#dialogue); missing until the story first touches it).
Items are plain data, so the hero's equipment, pack (potion stacks included) and quick keys are stored as they are.
**Older saves** kept health potions as a counter (`hero.potions`) and a `{ type: 'potion' }` quick key; on loading,
the counter becomes a health potion stack in the first free pack cell (if the pack is full, the stack is dropped
on the floor at the start of the level), with an id after the highest saved one, and the key becomes a
`{ type: 'use', pot: 'health' }` key. Items from before regeneration was removed lose their life regen bonus,
and an old *Bone Talisman* gets the current crit bonus instead (`3 × (1 + 0.1·(item level − 1))`, rounded; items from before fixed item stats carry an `ilvl`).
The iron skin effect is not saved. Every read and write
is wrapped in `try`; if storage is unavailable the game still plays, logs that progress could not be saved,
and the picker shows no saved heroes.

- **When it saves:** when a hero is created (at depth 0, the surface), automatically on arrival at each new depth
  (after the descend XP; the log says "Progress saved."), on arriving on the surface by a scroll of surface escape
  (the save's depth is then 0: the hero resumes on the surface), and on arriving at a depth by a scroll of return
  (see [Scrolls](#scrolls)). Nothing else is saved: not the level layout, and nothing gained or lost partway
  through a level.
- **`maxDepth`** (saved): the deepest depth the hero has reached (set on descending and on a scroll of return; a
  save without it takes the depth it resumes at). The Rift's monsters are of this depth (see [The Rift](#the-rift)).
- **`dial`** (saved): the items the hero left on the Rift portal's dial; **`surfAt`** (saved, `'portal'` or none):
  where on the surface a hero resumed from this save stands (before the portal when saved on entering or leaving
  the Rift, else before the crypt's door). The hero is also saved on entering the Rift (on the surface, before going) and on leaving it;
  never inside it.
- **Exit** (since v266; the Equipment overlay's header, `exitAsk`, `exitGame`): back to the title screen. On the
  surface the hero is saved first, but not where he stands: resumed, he starts before the crypt's door (as any save
  on the surface). In the crypt and in the Rift nothing is saved, so the overlay first warns that the experience and
  items gained on this level (since stepping through the portal) will be lost and where the hero will go on from
  (the start of the depth, or the surface), with **Exit anyway** and **Stay**. The title screen then says what
  happened.
- **The title screen** (since v162; laid out anew in v165) has the title, one line of story, and the **current hero**
  in a card (`titleRefresh`): its portrait (its look's sprite standing, facing south), name, level, depth (or *The
  surface*), its gold, where it is kept (*Kept on this device* / *Kept on the server*), and since v168 a small grid of
  what it wears and wields (weapon, helm, armor, gloves, boots, amulet, two rings; each icon edged in its rarity's
  colour, its name on hover; empty slots dimmed). On phones (520 px wide or less) the portrait (smaller) and the details
  stay side by side and the gear goes under them in one row of eight (a little smaller on the narrowest phones). Since v185 the card is
  not a button: no frame, no hover, a click does nothing. Below it, in one row, **Switch hero**, **New hero**, **Hero
  details** (the hero's settings; greyed out with no hero), and under them, on a line of its own (at every width
  since v188), **Enter the World** (the rows stick to the bottom edge when the screen scrolls; on phones the three
  shrink a little to share one line). At the top left **Help** and **Full screen** (since v188; they were at the top
  right), at the top right **Sign in** / **Sign out** with the PIN's two letters (or the email) to its left (v190). The current hero is the one last chosen on the side shown (see *One side at a time* below).
  With no hero at all, the card is a name field (*Create
  your hero*, `#heroName`) with **Create**.
  - **Warnings in the boxes** (`#heroCfg .warn`, since v189) are in the brighter text colour, not red (it looked
    menacing; v189–v190 also had a thin gold line at the left); only the erase confirmation (`.warn.alarm`) is red.
  - **Saved on this device only** (since v186, `localWarn`): opened signed out, the title screen first shows a box
    warning that the heroes and their progress are saved in this browser only (not on any other device or browser;
    clearing the browser's data erases them) and that the heroes listed are this device's, with **Continue on this
    device** and **Sign in** (the sign-in box). Once per tab (`crypt-of-endless-night.localwarned`, sessionStorage:
    a reload doesn't show it again, a new tab does); never when signed in, on arrival from a PIN or email sign-in
    link, or in the sandbox. When the server cannot be reached (no internet connection, or the sign-in library did
    not load; since v187) it says instead that signing in is not available right now, to reload once online, and
    offers **Continue on this device** and **Try again** (a reload). The catalog and simulation tools
    skip it.
  - **Help** explains the controls (left click, right click / Shift + click, I / Tab, 1–9 and 0, Q, M, N, the mouse
    wheel or pinch, F5), heroes (this device when signed out, the server when signed in, copying, Hero details) and the two ways to sign in
    (PIN and email link, with the PIN's warnings).
  - **Testers** (`tester()`: since v178, a hero named **Brunn The 85th von Halfstadt** (`TESTER_NAME`; any capitals,
    spaces collapsed) among this device's heroes or the signed-in server heroes; v171–v177 it was a PIN starting MI
    with a server hero Brunn) also see **Scenarios** and **Catalog** at the bottom left (Scenarios also always in the
    sandbox, `?sandbox`; Catalog opens `catalog.html` in a new tab), **Import…** in the Switch hero overlay, **Export
    hero** in the hero's settings and, signed in with a PIN, **PIN link** in the overlay; nobody else does. (Hero
    names may be up to 32 characters, `NAME_MAX`, so the name fits.)
  - **One side at a time** (since v178, `side()`): signed in, the title screen and Switch hero show only the heroes
    on the **server**; signed out, only the heroes on **this device**. The current hero is the one last chosen on that
    side (`crypt-of-endless-night.pick` for this device, `….pick.server` for the server), else that side's newest;
    while the server's heroes are loading the card says *Loading your heroes…*.
  - **Switch hero** opens an overlay (`#heroList`, `renderHeroList`) listing that side's heroes, most recently saved
    first (name, level, depth; the current one lit). A click on a hero makes it the current one and closes the
    overlay. Beside each hero **🗑** (the wastebasket, drawn in black and white) erases it after a confirmation
    (`confirmErase`: "… will be erased for good from this device / from the server. This cannot be undone." **Erase
    for good** / **Cancel**); the list stays open. Signed in, a **⧉** beside each hero (two joined squares, a
    black-and-white sign for a copy) puts a **copy on this device** (`copyHero`: a new id, the same data; the
    original stays), played when signed out; it shows ✓ when done (✗ if it failed). At its foot: **New hero**,
    signed in **Copy from this device** (the overlay then lists this device's heroes, each with **Copy**, which puts a
    copy on the server and shows *Copied ✓*; **Back** returns to the server's list), **Import…** (testers only; onto
    the side shown), **PIN link** (testers signed in with a PIN) and **Close**.
  - **New hero** asks for a name (up to 32 characters, spaces collapsed; an empty one is refused with a red
    border) and says where it is kept: on the server when signed in, on this device when signed out. Creating saves
    the new hero (level 1, on the surface, the starting kit) and makes it the current one.
  - **The hero's settings** (**Hero details**, since v185; before, a click on the card): rename it (**Rename** or
    Enter), export it (testers only), pick its
    **Look** (Knight, Stocky knight, Huntress, Woodsman, Scout, Mannequin, two per row; the lit one is current; a
    click saves it at once, see [Hero looks](#hero-looks)). (Erasing is in the Switch hero list since v168.)
  - On narrow screens the screen leaves room at the top for **Sign in**, **Help** and **Full screen**, and
    **Scenarios** goes under the buttons.
- **Accounts and server heroes** (since v162, `account.js`):
  - **Signing in:** **Sign in** at the top right asks for an email and sends a sign-in **link** (Supabase Auth,
    `signInWithOtp`, `accSendLink`; no password, an account is made on first use). Opening the link brings the player
    back to the game's page (`emailRedirectTo`: the page's address without its query), signed in; opened in another
    browser, it signs in there. (A typed code would need a custom email template, which needs a custom SMTP sender.)
    Signed in, the top right shows **Sign out** with the email to its left. The session is kept by supabase-js in the browser, so
    the player stays signed in. Without a connection (or opened from a file) there is no Sign in button and only this
    device's heroes are shown. *Setup (Supabase dashboard, not code):* the game's address must be among the allowed
    **Redirect URLs** (Authentication → URL Configuration), else the link lands on the project's Site URL instead.
    Supabase's built-in mailer sends only a few emails an hour.
  - **The sign-in box** (laid out anew in v181): the field is labelled (**PIN:** / **Email:**), and the action
    (**Sign in** / **Send link**, edged in gold) sits at the bottom right beside **Cancel**; Enter in the field does
    the same. Should signing in fail outright (say, a script out of step with the page) the button comes back and the
    box says why, instead of staying on *Signing in…*. Every call to the server is given 12 s (`accWait`), then
    counts as failed; a PIN's calls use a client of their own that keeps no session (`pinDb`), so they never wait for
    the sign-in library's lock, which other tabs share; a PIN whose heroes cannot be loaded is not signed in.
  - **Signing in with a PIN** (since v164): the sign-in box's first tab, **PIN** (the second is **Email link**). A
    PIN is two capital letters and four digits (`PIN_RE`, e.g. initials + digits, *JS4821*; typed letters become
    capitals; the example in the empty field disappears when the field is clicked). There
    is no account: a new PIN simply has no heroes on the server yet, and the same PIN brings them back on any device
    (`accUsePin`). The box warns that a PIN is not a password (anyone picking the same PIN sees and can change the same
    heroes; PINs can be guessed), that it is mainly for testing, and that the option may be retired. Signed in with a
    PIN, the title screen shows its two letters at the top right, left of **Sign out** (*JS*, since v169 without the word PIN; v184 moved them from the top left), and a server hero's card says *Kept on the
    server (PIN JS)*. The browser keeps the PIN (`crypt-of-endless-night.pin`: the PIN and the time of the last play,
    updated on entering the world, on each save and once a minute while playing) until **Sign out**, or until the
    game is opened more than **2 weeks** after the last play (`ACC_IDLE`; 48 hours before v179): then it is forgotten
    without a word and the player is signed out. Signing in by email ends a PIN sign-in, and the other way round.
  - **Staying signed in** (since v179): both ways of signing in are kept in the browser until **Sign out**, or until the
    game is opened more than **2 weeks** (`ACC_IDLE`) after the last play while signed in
    (`crypt-of-endless-night.active`, updated by `accTouch` on entering the world, on each save and once a minute while
    playing); then the sign-in ends silently (`accInit`: a PIN is forgotten; an email session is ended with
    `signOut({ scope: 'local' })`, which also revokes it on the server). An email sign-in made before v179 starts its
    2 weeks on the first load after the update.
  - **This is a public device** (since v179): a switch under the PIN and email fields of the sign-in box, off each
    time the box is opened ("Don't stay signed in: closing this tab signs you out"). Switched on, nothing of the
    sign-in outlives the tab (`accSetPublic`): a PIN is kept in `sessionStorage` instead of `localStorage` (a reload
    keeps it, a new tab or a new browser session doesn't); for email, `crypt-of-endless-night.public` notes that the
    sign-in was made on a public device and `crypt-of-endless-night.alive` (`sessionStorage`) marks the tab it belongs
    to: the tab the link was sent from, or the tab the link opens in (`ACC_ARRIVING`: its tokens in the address). A
    stored email session found on load in any other tab is ended (`signOut({ scope: 'local' })`). Sign out clears all
    of it. A **PIN link** always signs in as on a public device (since v180): the sign-in lasts only in the tab the
    link opened.
  - **PIN links** (since v166): `<the game's address>#pin=JS4821` signs in with that PIN when opened, and
    `…&hero=<id>` also makes that server hero the current one (its row id; a hero's name works too). The PIN rides
    after the `#`, so it is never sent to the web server, and it is taken out of the address bar once read
    (`pinLinkArrived`, on load and when such an address is pasted into an open tab). Such a sign-in counts as on a
    public device (since v180, see *This is a public device*): it ends when the tab is closed. Signed in with a PIN, a server hero's
    settings have **Copy link to this hero**, and for testers (see Testers) the Switch hero overlay's server tab has
    **PIN link** (the PIN alone); each copies the link to the clipboard and shows it, warning that whoever has the link can play and change
    those heroes. A link whose hero is not among the PIN's heroes signs in and says so.
  - **PIN heroes** live in their own table, **`mdc1_pin_heroes`** (`…_create_mdc1_pin_heroes.sql`), which holds a
    salted SHA-256 of the PIN, never the PIN. Nobody can read or write the table directly (no privileges, row-level
    security on with no policies); the game uses three database functions (`security definer`), `mdc1_pin_list(pin)`,
    `mdc1_pin_save(pin, id, …)` and `mdc1_pin_delete(pin, id)`, which check the PIN's form and only ever touch the rows
    of the PIN they are given, so rows cannot be listed and PINs cannot be read; saving a hero id that belongs to
    another PIN is refused.
  - **Server heroes** live in the table **`mdc1_heroes`** of the repo's shared Supabase project
    (`supabase/migrations/20261127200000_create_mdc1_heroes.sql`): `id` (uuid), `user_id` (the player, by default
    `auth.uid()`), `name` (1–32 characters, like the game's `NAME_MAX`; 20 before v183, `…_mdc1_hero_names_32.sql`,
    which raised it in `mdc1_pin_heroes` too), `lvl`, `depth`, `hero` (jsonb: the same hero data as a local save), `saved_at`.
    **Row-level security** lets each signed-in player read, add, change and delete only their own rows; signed-out
    visitors (`anon`) get nothing. In the game a server hero's id is `s:` + its row id (`isServerId`).
  - **Saving a server hero** works like a local one (`saveHero` → `putEntry` → `accPut`, an upsert), at the same
    moments, sent in the background; if it fails the log says "Progress could not be saved to the server." (on the
    title screen, since v182, a box says so: a rename or a new look that did not reach the server would otherwise be
    lost silently on the next reload) The list
    is loaded when the player signs in (`accLoad`) and kept in memory (`ACC.heroes`); signing out forgets it.
  - **Resuming** generates a *new* layout for the saved depth and restores the saved hero with the life it had
    when saved (capped at max life; saves made before life was saved start at full life). Item
    ids continue after the highest saved one, so new drops never clash with owned items.
- **Export / import** (`exportHero`, `importHero`):
  - **Export hero** in the hero's settings (testers only) saves the current hero to a text file,
    `<name>-level<L>-depth<D>.crypt-hero.json`, as last saved (on arrival at its depth). It is a download; on
    iPhone / iPad (where downloads from a home-screen app are unreliable) it goes through the share sheet
    (*Save to Files*, AirDrop, mail, …) when the browser can share files.
  - The file is JSON:
    `{ "format": "crypt-of-endless-night-hero", "formatVersion": 1, "gameVersion": <VERSION>, "exported": <ISO date>,
    "hero": { "name", "depth", "lvl", "saved", "data": { the saved hero fields } } }`. `formatVersion`
    (`HERO_FILE_VERSION`) is the version of this layout: a layout change bumps it and adds a step to
    `upgradeHeroFile`, which brings older files up to date. `gameVersion` is only for information. The hero data
    itself goes through `migrateHero` on load like any save, so items in an old format keep working.
  - **Import…** (in the Switch hero overlay) opens a file picker. The file is checked: valid JSON, the
    right `format`, a `formatVersion` this game knows (a newer one asks to update the game first), and the
    needed fields (name, depth, level, attributes, equipment, pack). An imported hero always gets a new id, so it
    never overwrites a hero (importing the same file twice gives two copies). It is selected, and a box says
    "<name> (level L, depth D) has joined your heroes." Problems are reported in the same box, and nothing is
    changed.
- **Dying:** when the hero's life drops to 0 or below, the hero is **dying**, not dead (`h.dyingT`). Further hits
  keep pushing the life below 0 (the life orb shows the negative number), and the hero can still act. If the life
  is above 0 again within 2 s (`DYING_T`: a health potion's heal, a level-up), the hero lives on ("You pull back
  from the brink."); otherwise the hero dies when the 2 s run out, with the cause of the last blow ("You have
  fallen" or "You burned to death"). Drowning through melting ice kills at once. A potion drunk while dying must
  reach its half-way point (0.3 s, see [Actions](#actions)) in time, so it saves the hero only if started within
  about the first 1.7 s. There is no floor: however far below 0 the life goes, a heal must bring it back above 0.
  While dying:
  - "You are dying! Heal yourself, quickly!" is logged (it doesn't name the time left);
  - a heartbeat (a low *lub-dub*, `sfx('heartbeat')`) sounds every 0.4 s;
  - a crimson vignette (`#dying`, over the game view and under the HUD) closes in on the screen, throbbing with
    a heartbeat that quickens as time runs out (`dyingPulse`: opacity 0.55–1 and a slight scale);
  - the hero is washed red and glows red, throbbing with the same beat;
  - a red ring on the floor round the hero's feet (`drawDyingRing`) drains clockwise from the top as the 2 s run
    out;
  - the life orb throbs with a red glow (0.4 s, CSS `orbDying`) and its numbers turn red.
- **Death:** the scene keeps running for 4 s (`DEATH_DELAY`): the hero fades and sinks like a slain monster,
  enemy projectiles vanish, and every monster drops its chase and goes back to wandering (it can't notice the
  dead hero). Then the title screen returns with the fallen hero selected and a message
  ("<name> was slain at depth N … What was gained on this level is lost; <name> rises again at the start of
  depth M."). Starting again reloads the hero as saved on arrival at that depth, so the level's gold, items,
  XP, kills and potions are lost, and the layout is new.
- The equipment overlay's title shows the hero's name.

## Rendering

### Coordinates

The world is a grid of square tiles. A position `(x, y)` is in tile units: tile `(x, y)` covers `x … x+1` and
`y … y+1`, and a character's position is the point under its feet. The map's tile arrays (`map.t`, `map.block`, …)
are stored row by row: `map.t[y * map.w + x]`.

```
                screen
          up (north, far back)
                 /\
   −x  ←       /    \       → −y
             /  tile  \
  (x, y+1) ◇  (x, y)   ◇ (x+1, y)
             \        /
   +y  ↙       \    /       ↘ +x
                 \/
            (x+1, y+1)
        down (south, nearest)
```

- **Both axes grow toward the viewer, down the screen**, the usual convention for isometric tile games (it comes
  from screen coordinates, where y grows downward). The projection is `iso(x, y) = ((x − y) · 48, (x + y) · 24)`
  (`HW` = 48, `HH` = 24):
  - **+x** goes **down and right** (screen south-east): 48 px right and 24 px down per tile;
  - **+y** goes **down and left** (screen south-west): 48 px left and 24 px down per tile.
- **`x + y` is the depth**: how far down the screen, i.e. how near the viewer. Smaller `x + y` is further back,
  larger is nearer, 24 px per tile. **`x − y`** is how far right, and plays no part in depth.
- **Compass words** in the code and in this README are always **screen directions**, never grid directions.
  *North* is up the screen: smaller `x + y`, far back. *South* is down the screen: larger `x + y`, nearest. *East*
  is right: larger `x − y`. *West* is left. So the grid's axes run diagonally: +x points south-east, +y south-west,
  −x north-west, −y north-east.
- **A tile's corners** are its **north** (top) corner `(x, y)`, **east** (right) corner `(x+1, y)`, **south**
  (bottom, *front*) corner `(x+1, y+1)` and **west** (left) corner `(x, y+1)`.
- **A room's sides** run along the grid, so on screen they are the four diagonal sides of a diamond; there is no
  "north wall" or "south wall", only corners there. For a room `r` (tiles `r.x … r.x + r.w − 1`,
  `r.y … r.y + r.h − 1`):

  | Side | Tiles | On screen |
  |---|---|---|
  | north-east | `y = r.y` | far back, upper right |
  | north-west | `x = r.x` | far back, upper left |
  | south-west | `y = r.y + r.h − 1` | front, lower left |
  | south-east | `x = r.x + r.w − 1` | front, lower right |

  Its corners: **north** `(r.x, r.y)` (top), **east** (right), **south** (bottom, nearest) and **west** (left). The
  two back sides are the ones the camera sees fully, which is why props go there (see Dungeon generation); the
  south-west and south-east walls are the full-height front walls that hide what stands right behind them.
- **The faces the viewer sees** are a tile's two lower edges: the **south-west face**, along the `y + 1` edge,
  facing +y; and the **south-east face**, along the `x + 1` edge, facing +x. That is why walls draw only those two
  faces, and why something "in front of" a block from `x0…x1` × `y0…y1` stands at `x ≥ x1 + 1` or `y ≥ y1 + 1`.
- **Draw order** follows depth: things further back are drawn first (the painter's algorithm), sorted by `x + y`.
  See **Depth sorting** below.
- **Back from the screen:** `screenToIso` undoes the camera and `isoToWorld` undoes the projection, giving the
  world point under the pointer (for clicks and hovering).

### Projection, camera and layers

- **Isometric projection.** Tiles are 96 × 48 px diamonds. A world point `(x, y)` (in tile units) maps to screen
  `((x − y)·48, (x + y)·24)`. The camera follows the hero smoothly (`1 − e^(−dt / CAM_EASE_MS)` of the way each frame, 58 ms: a quarter at 60 fps; until v233 a quarter every frame however long it was, which shook the view whenever frames came unevenly) and keeps them centred,
  with the view aimed 46 px above the feet. It snaps when the hero teleports (new level). The canvas renders at
  device-pixel ratio (max 2), lowered automatically on slow devices (see [Main loop](#main-loop)).
- **Floor.** Every visible floor and doorway tile is added to one path in iso-transformed space
  (`transform(48, 24, −48, 24)`). It is filled with the floor texture pattern, which spans 3 tiles, and faint
  seams are stroked.
- **Walls** are full-height blocks, 72 px tall (`WALLH`), front walls included, so the south-west and south-east walls of a
  room hide the floor right behind them (see Level generation for how props stay in view). Only the two faces
  facing the viewer (+y and +x) are drawn, and only where the neighbour on that side isn't a wall. A face that
  looks into a room or corridor (floor, open door or doorway in front of it, `roomSide`) shows the stone wall
  texture; a face toward solid ground (void) shows the **dirt** texture (`assets/dirt.jpg`). Faces are
  affine-mapped 128 × 75 cells of the texture, picked per tile so the pattern varies. The left face is shaded
  42 %, the right 18 % (`SHADE_Y`, `SHADE_X`). The top of every wall is dirt too, drawn in iso-transformed space
  like the floor (the pattern spans 1.5 tiles), darkened 25 %, with a faint edge line.
- **Doors** are wooden leaves with no frame, threshold or lintel, `DOOR_T` (0.09 tiles) thick: a full tile wide
  and as tall as the walls, so the knight fits through. Each door picks its look when the level is built: `doorA`
  (strap hinges and a ring) 75 % of the time, `doorB` (cross brace and barred grate) otherwise. A closed door
  stands on its doorway tile's room-side edge (`front`: the room is on the +y / +x side). An open one has swung
  90° into the corridor about the hinge on the side the camera sees (`x` for a door in a wall along x, `y` for
  one in a wall along y) and lies along that side of the doorway, leaving the whole tile open. Its top edge, and
  its free end when that faces the camera, show a hand-drawn wood strip (`doorEdge`: browns with grain lines,
  plank joints and wear, made once on a canvas). Depth keys: closed `x + y + 1.4` (front) or `+ 0.6` (back),
  open `+ 0.5`.
- **Searched bones** are drawn with their own sprite (`bonesused`): the same bones scattered flatter and wider.
- **Depth sorting.** Everything upright is drawn back to front, sorted by depth `x + y` (see
  [Coordinates](#coordinates)): walls, doors, props, monsters, the hero, projectiles, fire flames, the dragon's
  parts and the icons of items on the floor. A wall or prop on tile `(tx, ty)` uses `tx + ty + 1`, the depth of the
  tile's west–east diagonal; characters, projectiles and items use their own position (`fi.x + fi.y` for an item).
  A square prop N tiles a side (the crypt) uses its own west–east diagonal, `x + y + N`: whatever stands in front of
  either of its front faces is deeper than that, whatever stands behind it shallower (a single depth only works for a
  square footprint: on a rectangle the two front faces start at different depths). Flat things are drawn
  unsorted right after the floor: stairs, bones, gold, rugs, ground decals, and the items' floor glow.
- **Edge walls' stand-ins** (`drawEdgeWall`; only on a level with `map.edgeShow`, the sandbox's *Edge walls*: the
  houses' walls will have their own art). Each edge wall is a thin upright panel on its edge, sorted by the edge's
  middle (`tx + ty + 0.5`): a wall 70 px tall, filled 78 % opaque (lighter on north-east edges) with a light top
  line, a fence two rails 28 px up between two posts; and a red line on the ground. One depth per edge isn't exact
  for a wall of no width: a character near the end of an edge can sort on the wrong side of it (the houses sort by
  boxes instead: see The surface, A house).
- **Fog / exploration.** Tiles within ~6.8 tiles of the hero become "seen". Unseen tiles more than ~13 tiles
  away are not drawn (in each axis; since v266 at least out to the view's corners, `nearR`, so a large display doesn't
  show where the drawing stops; out there they are under the night's near-black).
- **Lighting.** An offscreen canvas at half the render scale (`LIGHT_S`: it is all soft gradients, and a quarter
  of the pixels to clear, fill and lay over the picture each frame; stretched over the screen) is filled with 93 % near-black. Elliptical radial "holes" are then cut
  into it (`destination-out`): a 7.2-tile radius around the hero, about 4.2 tiles of flickering light per
  brazier, and a small glow per wraith bolt. The result is drawn over the scene, then each brazier adds a warm
  orange glow (`lighter`; green for a green brazier); candelabra light a 2.6-tile radius and the boss room's
  rune circle, faintly (strength 0.4), a 3-tile radius. Item labels, monster health bars and floating damage numbers are drawn after the
  lighting so they stay readable.
- **Characters.** Each sheet has 8 rows, one per direction, in the order S, SW, W, NW, N, NE, E, SE. The
  facing row comes from the movement or attack direction projected to screen space and rounded to 45°
  sectors. `META.characters.<name>` gives the frame size `fw × fh`, the frame count, an optional idle frame
  (default 0), an optional `footY`, the ground point's y inside the frame (default `fh − 6`), and `fpt`, walk
  frames per tile (default 2). The sprite is drawn horizontally centred with `footY` on the entity's position,
  scaled by the monster's `scale`. Characters have a soft shadow (see Prop shadows),
  sized per type (`CHAR_SHADOW`: half-width × half-height, opacity, softness, centre offset, in px × scale):
  hero and most monsters 32 × 15 at 55 % black, 2 px below the ground point; the wide-bodied spider 66 × 30 at
  60 %, extra soft (70 % shade reached at 0.3 of the radius instead of 0.55), 28 px above it; the demon 42 × 19
  at 60 %, 14 px above it. Those two sheets stand above their ground point, so their shadows move up under the
  body. The Keepers and the story's characters use the same table (since v275); the slender Hermit
  (`master`) has a small, tight one, 22 × 9 at 70 %, 5 px above the ground point, so it sits between his feet
  instead of spreading below them (with the hero's he seemed to float).
  - **The hero's look** (`heroLook`): normally its own sheet; the sandbox's character viewer can give it any sheet
    in `META.characters` (`G.hero.look`). It is then drawn at that character's scale (`lookScale`: a monster's
    `scale`, a keeper's `KEEPER.scale`, else 1), with its shadow, hovering like a wraith if it is one, its walk
    frames advancing by that sheet's `fpt`, and the same in a lake's reflection.
  - **Walk frames advance with distance walked**, `anim += distance × fpt / scale` (the hero's scale is 1), so
    feet don't slide at any move speed and bigger monsters take longer strides.
  - **Hero, skeleton, ghoul:** 8 frames per direction = one full stride (two steps): 0 left foot forward,
    1 down, 2 passing, 3 up, 4 right foot forward, 5 down, 6 passing, 7 up. `fpt` is 5 (a stride every 1.6
    tiles; the ghoul's shorter lurching stride uses 5.5). Idle uses frame 3. `footY` is 128 in a 152 px frame
    (ghoul: 138 in 162 px, as its hunched back views stand taller), because the foot nearer the camera hangs
    below the ground point in this view.
  - **Spider, wraith, demon:** 4 frames per direction, `fpt` 2, frame 0 is idle; `footY` 128 in a 152 px frame.
    The wraith hovers and bobs. Attacks show a short
  lunge toward the facing direction. A hit flashes the sprite white (`filter: brightness`), champions get
  a red glow and bosses a green glow (`drop-shadow`). Dead monsters sink and fade over about 1 s.
- **Prop shadows** are soft-edged ellipses (a radial gradient from 50 % black to transparent) under each prop's
  base, by shape. The sprite's bottom is the prop's front-most ground point, so: **boxes** (chest, sarcophagus,
  altar, throne) centre the shadow `w/4` above it (the middle of a `w`-wide base diamond), radii 0.62w × 0.32w;
  **mounds** (skull pile, bones) 0.2w above, 0.58w × 0.28w; **tripods** (brazier) 0.2w above (between the feet),
  0.44w × 0.2w and darker (75 %); **posts** (candelabrum, banner, pillar, urn) 0.08w above, 0.46w × 0.21w. Stairs and gold have none. A prop with `flip` (a throne on the right back
  wall) is drawn mirrored.
- **Green brazier** (see Dungeon generation): drawn with `hue-rotate(80deg) saturate(1.4)`, with green embers.
- **Rune circle** in the boss room: drawn on the floor, centred on the room, radius 0.24 × the room's shorter
  side. Static (no animation): a very faint green radial glow out to 1.45 × the radius, then two thin
  concentric rings, 24 rune ticks between them (every third one longer) and three arcs inside, in a muted green
  (40 % opacity), heavily blurred (`blur(3px)` plus a 26 px green shadow blur), all additive (`lighter`).
  **Drawn once, then pasted:** `bakeRuneCircle` draws it into an offscreen canvas per boss room and screen scale
  (zoom × render scale, rounded to 0.25; `RUNE_CACHE`), and each frame `drawRuneCircle` pastes that image only
  while it is on screen. Until v83 it was drawn live every frame, on screen or not; when the browser draws
  without the GPU (Chrome can fall back to that until it is restarted), the blur and shadow cost ~800 ms a frame:
  1 fps on every level with a boss room (from depth 5), while levels without one ran normally.
- **Effects.** Melee swings draw a sweeping crescent arc in the attack direction. Arrows are drawn as shafts with
  a tip, and wraith bolts as glowing green orbs. Hits spray blood-coloured sparks (green for wraiths), urns
  burst into shards, and level-ups emit an expanding golden ring. While a potion is being used, its icon (30 px, tinted
  like its stack) rises 18 px above the hero's head and fades out over the 0.6 s; a scroll being read does the same
  over its 1.6 s (fading only at the very end, alpha `1 − k⁶`) while 14 pale blue frost motes spiral in toward the
  hero, faster and brighter as the words end; iron skin gives the hero a
  steel-blue glow (`drop-shadow`).
- **Sprite effects without canvas filters.** The effects above (hit flash, hover brightening, champion / boss /
  iron skin / guardian's chest glows, potion tints, the green brazier, grey banners) are canvas filters (`ctx.filter`), which
  WebKit lacks: Safari, and every browser on iOS (Edge and Chrome there too). `drawSprite` draws each sprite
  with its filter where `ctx.filter` exists (`CANVAS_FILTER`), and otherwise imitates each effect: a glow
  becomes a canvas shadow (`shadowBlur` = 2 × the drop-shadow's blur), brightening extra copies of the sprite
  drawn with `lighter` (alpha = the brightness above 1), and a hue tint a cached copy of the sprite recoloured
  with the `color` blend (potions in their colour, the green brazier green, the big room's banners grey). The rune circle's `blur(3px)` has
  no fallback (its 26 px shadow blur still softens it).
- **Hover.** Monsters, items and interactable objects register screen-space hit boxes every frame. Monsters
  take priority over everything else. A hovered thing is brightened, objects show a name label, and the
  cursor becomes a crosshair over monsters or a pointer over interactables.
- **Minimap** (top right, toggled with `M`). An isometric overview of explored tiles, centred on the hero,
  redrawn 4× per second. Walls are tan, doors brown, floor dark, water dark blue, the stairs gold, and the hero red.

## Lakes

Still, dark, mirror-like underground water (`T_WATER`), in the lake room on depth 8 and every 4th depth after it (see
[Dungeon generation](#dungeon-generation)), and one lake on the surface (see [The surface](#the-surface-depth-0),
The lake: the same water, drawn with a few differences listed there). The settings are `LAKE`: the water lies `drop` 8 px below the floor,
reflects at 70 % (`refl`), and a reflection fades by 45 % (`fade`) over 120 px of height (`fadeH`). Its colour is
*ink* (`WATER_LOOKS.ink`: deep `#030407`, tint `rgba(4,8,14,0.42)`); two more looks are kept for future lakes,
*teal* and *moss*. The way it is drawn was tried out first in the standalone `lake-prototype.html` (see Files).

- **The outline** (`lakeGeom`, once per level, `map.lake`): the water tiles' boundary edges, chained into loops,
  each edge marked when a wall is beyond it; then rounded by three rounds of Chaikin corner cutting (cuts at ¼ and
  ¾ of every edge), except edges along walls, which stay straight (the wall stands in the water). It is kept as
  a `Path2D` in screen (iso) coordinates and as segments, each `far` (the dry floor beyond it is farther from the
  camera: its outward normal has `nx + ny < 0`) or `near`. `inLake(x, y)` tests a world point against it.
- **Order of drawing** (in `render`, before the floor; the depth-sorted list is built first). The visible part
  (`lakeView`): water tiles and tiles next to water (a rounded shore reaches into them) that are seen or near the
  hero, as a path of their diamonds, with the range of `x + y` they cover. Everything of the water is clipped to
  the outline moved down by `drop`, and to that path.
  1. **The reflection** (`drawLake`, into its own canvas at half the resolution, which softens it on every browser,
     WebKit included): the walls, props and characters of the depth-sorted list whose reflection can reach the
     visible water (`x + y` from 10 below to 1 above its range) are drawn again as mirror images about the water
     plane: a point `h` px above the floor at screen y appears at `y + h + 2·drop`. For it `ctx` is switched to that
     canvas and `MIR` is set: `face` then mirrors a wall face (wall tops are not drawn); a sprite (`mirSprite`,
     via `mirrorProp`, `mirrorChar`) is first faded with height on a scratch canvas, toward the water's deep colour
     (on the surface the mirrored sky's, `WATER_LOOKS.night.skyRGB`) painted over it (`source-atop`), so it stays
     opaque like the walls' (until v218 it was faded by transparency, and on the surface a tree's still reflection
     showed through the hero's),
     then flipped about its ground point (a flipped prop also horizontally). Projectiles are mirrored too (`mirrorProj`): an arrow
     or a wraith bolt at its flight height of 44 px, a fire bomb at its arc's height (upside down, its rag's flame
     pointing down), each faded with height like the sprites (alpha `1 − fade · min(1, h / fadeH)`); a bolt's light
     is mirrored with the other lights. **Fire** is mirrored too: a fire's flames, smoke and sparks
     (`mirrorFirePart`, at 85 %; flames burning on the water are drawn at its level, so the same mirror line
     serves both) and the flames on a burning creature (with its mirror image). Flat props (stairs, bones, gold,
     rug) and doors have no reflection; dead monsters fade in it as they do above.
  2. **The water layer** (its own canvas, then drawn onto the scene): the deep colour; the lake bed (the floor
     texture) showing through near the shore, as three wide strokes along the outline (46, 28 and 12 px at 12, 16
     and 20 %), 5 px lower; the reflection at 70 %; the tint; a soft dark shadow (7 px) under the near shore's lip;
     at the foot of the far shores a dark contact line (3 px) and a faint light meniscus line; then the ripples.
  3. **The floor** is drawn on dry tiles and on the water tiles too (a rounded shore leaves dry corners on them),
     clipped to everything outside the outline (even-odd), with damp stone along the shore (two dark strokes, 12
     and 5 px, 22 %). The near shore's lip gets a faint light line.
  4. **Rock banks** (`drawBanks`): on the far shores the water's 8 px drop shows as a strip of rock (the wall
     texture, darkened by the direction it faces like a wall face, and 25 % for the wet), and its mirror image
     right under it. Walls standing in the water reach down to it (`face` from `-drop`, the wet part darker),
     and their reflections start there.
  5. **The lights** are mirrored too: after the usual lighting holes (see Rendering), every light is cut again,
     clipped to the visible water, at its mirror point (`lift → −(lift + 2·drop)`), 85 % as wide and 84 % as
     strong, so a light lights its own reflection. Then, additively, the braziers' and candelabra's flames leave
     long vertical streaks of glow on the water (green for a green brazier), flickering, and a burning fire a wider,
     warm one (radius `60 + 25 · r` px, stronger while it burns).
  - **No shadows** are drawn on water (a hovering wraith, a pillar in the lake).
- **Drips** (`updateLake`): on average 12 a minute (`LAKE.drips`, exponential gaps) a drop falls on a random point
  of the lake within 10 tiles of the hero that has been seen: a bright streak accelerating down from 320 px for
  0.55 s, then a splash (`splash`): a ripple, a smaller one 0.28 s later (the rebound droplet falling back, 45 %),
  6 droplets thrown up, and the `drip` sound. They are drawn after the lighting, additively, so they catch the eye
  in the dark.
- **Ripples** grow at 24 px/s (`rspeed`) and last 3.8 s (`rlife`), their strength rising over 0.08 s and then
  falling as `(1 − t / life)^1.6`. Two kinds, both on:
  - **Rings:** up to three ellipses 7.5 px apart (`lambda`), half as tall as wide (they lie on the water), each a
    light line (the look's `ring` colour) with a dark one 1.5 px below it.
  - **Refraction** (`refract`): for each ripple, the pixels of the water layer in the box around it
    (`getImageData` / `putImageData`) are displaced radially by a short wave packet (a sine of wavelength 7.5 px
    under a Gaussian envelope), so the reflections bend where it passes, and its slopes are lightened or darkened
    as if lit from the far side. Under 28 fps it is switched off for the session (see [Main loop](#main-loop)).
- **Loot over water.** A drop where a wraith dies over the lake washes ashore: `dropSpot` keeps searching, ring by
  ring up to 40 tiles, until it finds a free dry tile (the nearest ring with one, picked at random on it).
- **The minimap** shows explored water dark blue.
- **Ice.** A scroll of frost freezes the lake within 11 tiles of the hero for 23 s; while it lasts it can be walked
  on, and it cracks and thaws. See [Scrolls](#scrolls).

## Main loop

A `requestAnimationFrame` loop runs update → render → HUD every frame the frame rate cap lets through (`PAINT.div`:
every display frame, or every 2nd or 3rd; it is lowered when the surface's painting falls behind, see The surface,
Painting in the background), then paints the surface's ground and crowns in the time left; a skipped frame only
paints. The next frame is scheduled *before* the work.

- **Game time follows real time.** A frame's elapsed time (capped at 0.25 s, so a stall or a hidden tab
  doesn't jump the game) is split into update steps of at most 50 ms. A slow device therefore shows fewer
  frames, but the hero and the monsters keep their real speed. (Before, `dt` was simply capped at 50 ms, so
  under 20 fps the whole game ran in slow motion.)
- **Frame timing** (`adaptRes`, `PERF`): over 2 s windows, the average frame time, the slowest frame, and how long
  the frame's own work took (the update steps; render + HUD). Every frame counts, however slow; only a hidden
  tab and gaps over 5 s (a sleeping tab, a debugger pause) are skipped. (Before v83 frames over 0.25 s were
  skipped, so at 1-2 fps the readout froze at its last good value and the render scale never dropped.)
- **Automatic render scale** (`adaptRes`): from the 2 s average frame time. While a level is being played, the debug switch **Auto resolution** is on (the default), and the average is
  under 25 fps and more than 25 % slower than the frame rate cap allows (a cap of 20 fps is no slowness) (`SLOW_FRAME`; 20 fps is still playable, so the picture stays sharp as long as it can), the render scale (canvas pixels per CSS pixel, normally `min(2, devicePixelRatio)`) drops
  by 0.25 (`DPR_CAP`), down to 1, and the canvas is resized. It never goes back up during the session. On a
  phone with a 3× screen, 1.5 is still sharp, and each step cuts the pixels drawn a lot (2 → 1.75 is 23 %
  fewer). This matters most for the home-screen app, which has the whole screen to draw.
- **Ripple refraction off under 28 fps.** In the same check, a 2 s average under 28 fps (`SLOW_REFRACT`) while
  Auto resolution is on switches the lakes' ripple refraction off (`REFRACT`) for the session; only the cheaper
  rings are drawn then (see [Lakes](#lakes)). It comes first, before the render scale drops at 25 fps. Switching
  Auto resolution off turns refraction back on.

Update and render run inside a `try/catch`: if something goes wrong, the
canvas state is reset, the first error is logged to the console, and the game keeps running instead of
freezing.

## The surface (depth 0)

A new hero starts on **the surface**, a few steps from the crypt's entrance, on a moonlit night. It is an endless
grassland with woods, glades, bushes, the crypt building and the first house of a village; clicking the crypt's dark doorway takes the hero down to
depth 1 (`descend`). It has its own music (see [Music](#music)). One person lives there, **Garrick the Hunter**, on
the lawn by the crypt's door (a story NPC: see [Dialogue](#dialogue)); no monsters, loot or keepers. About 50 tiles
north of the crypt stands the **portal to the Rift** with its dial (see [The Rift](#the-rift)). 40 tiles west of the
portal (due west on screen: `SURF.satchel`, 28 tiles less x and 28 more y) a **satchel** lies in a small clearing,
an old adventurer's leather bag. Click it to open it, like a chest: it holds a *Short Sword*, *Iron
Knuckles* (since v276), a pair of *Leather Gloves* and two *Scrolls of Frost* (one bundle, since v220; read one by the surface lake to walk on it),
dropped beside it (no experience), and lies open for the rest of the visit (`G.surf.satchel`).
Like the surface's dropped items it isn't saved: back on the surface later, it is full again. (The only thing kept
of the surface between visits is what lies on the portal's dial, `hero.dial`, besides where the hero stands when
saved, `surfAt`.) The level name is *The Surface*, depth 0. (A hero saved at depth 1 or deeper never comes back up: going up is todo #11.)

- **Super tiles** (`SURF`): the land is made of squares of `SURF.chunk` (32) tiles, generated from their world
  position and a fixed seed (`SURF.seed`; `srand` is a seeded mulberry32 over a hash of the keys, `vnoise` a smooth
  value noise), so a place always looks the same, for every hero.
- **The window:** the game's map is the 3 × 3 super tiles around the hero (96 × 96 tiles, `buildSurfaceWindow`), so
  drawing, paths and collisions work as on any level.
  - When the hero walks into another super tile (`shiftSurface`, checked every step), the window moves by whole
    super tiles: everything's coordinates shift by the same amount (hero and path, items, projectiles, fires,
    effects, floating text and the camera, so nothing jumps on screen), and the new super tiles are generated
    (about 3 ms). Each super tile's things (`chunkThings`) are kept once made (`CHUNKS`, `chunkThingsKept`: the
    latest 25, the same objects coming back; cleared by `buildSurface`), so a move makes only the super tiles new to
    the window (making all 9 took about 15 ms, a hitch every 32 tiles walked). What the hero is walking to use (`h.intent`) is kept: an item is the same object, a thing on
    the ground is made again and found at the same world tile (a door or gate by its house's world tile).
  - World tile = window tile + `G.surf.ox`, `oy`.
  - Items on the ground keep their world position and come back when their place is in the window again.
- **What a super tile holds** (`chunkThings`), at most one thing per tile:
  - **Trees** (see Trees below) where a forest noise is high: `forest = 0.65 × noise(cells 24 tiles) + 0.35 ×
    noise(cells 9)`, the large one for the lie of the land (woods and meadows tens of tiles across, with gradual
    edges where trees thin out), the small one for ragged edges. A tile's chance is `0.55 × (forest − 0.45)`, and a
    tree grows only where the 7 × 7 tiles around it are free, which it then keeps to itself, so crowns about 4.5
    tiles wide stay apart. **Groves:** its kind is drawn with each kind's weight (`TREE_KINDS`: oak 26 %, Scots pine
    24 %, silver birch 20 %, autumn maple 15 %, dead tree 15 %) × `e^(14 · (n − 0.5))`, where `n` is that kind's own
    smooth noise (cells 22 tiles, `TREE_GROVE`; `TREE_CLUMP` 14), so one kind dominates where its noise is high
    (a pine wood, a maple grove, a stand of dead trees) and kinds mix where several are about equal (`pickTree`).
    Its variant (1–3) is picked evenly. 0.9–1.1 × size, never mirrored. A tree blocks only its own tile.
  - **Bushes** (2.5–4.5 %, four kinds, 0.8–1.2 ×) block their tile.
  - **Ground details** (about 3.5 %: flowers, rocks, mushrooms, tufts of tall grass) don't block.
  - Nothing of the above grows on the lake or within 1 tile of its water (`nearLake`); instead each dry tile next
    to the water (not on a path) has a 42 % chance of a tuft of tall grass (5 % rocks): reeds along the shore. The
    lake's own trees (`SURF.lake.trees`) are placed like the fixed big trees.
  - **The shed** (`SURF.sheds`, `type: 'shed'`): the twinblade master's, beyond the lake (south of it), a 3 × 3-tile
    building at world tile (−12, 90) (its north corner), its door (painted, not opened) in the middle of its
    south-west wall. It blocks its footprint, sorts like the crypt (by its west-east diagonal), casts a building
    shadow (`BUILD_SHADOW.shed`) and shows on the minimap; nothing grows within 3 tiles of it (4 in front of its
    door: `nearShed`). Its picture (`assets/shed.webp`, `SHED_ART`: its footing's south corner on the footprint's)
    is made by `tools/add_master.py` from `tools/raw/shed.png` (an OpenAI image edit with the cottage's picture as
    the style and camera reference, transparent background, ~$0.04). The Hermit stands in front of its door.
  - **The crypt** in super tile (0, 0): a 5 × 5-tile building (`SURF.crypt`, `cryptN`) that blocks its footprint.
    Its doorway tile (`cryptdoor`) is in the middle of its south-west wall, outside it, on the entrance steps.
    Nothing grows within 4 tiles of it, nor on the lawn 11 tiles deep in front of its door.
  - **Houses** (`SURF.houses`, `type: 'house'`): the start of a village. Each is a building `nx` × `ny` tiles (along
    x, its south-west wall, and along y) at a world tile (its north corner), in whichever super tile holds it, with a
    **look** (`HOUSE_LOOKS`: its picture and the picture's measurements). Nothing grows within 3 tiles of its region
    (its plot, or its footprint, made square: `houseSquare`; `nearHouse`; see Sorting by boxes). Its door is on the
    south-west wall, facing the same way as the crypt's. Two so far:
    - **the cottage**: a whitewashed, timber-framed cottage with a thatched roof, a stone chimney and a woodpile
      (`tools/raw/house.png`, painted with the crypt as the style and camera reference), 5 × 5 tiles at (−6, 34),
      about 20 tiles due west (on screen) of the crypt's lawn, its door on tile 2 of 5 from the west corner, in a
      fenced plot with a vegetable garden and a well (see The plot fence). **The healer** lives in it (since v276):
      *Aldric the Healer* (story NPC `healer`, sheet `healer`), standing on house tile (2, 1) by the shelves, facing
      the door. He heals the hero fully for gold, 1 gold a point of missing life (`HEALER.perLife`; the keepers
      below ask 1 + 0.15 × depth), and sells no potions. He won't serve a hero holding a weapon (any: knuckles and
      fire bombs too): "You come into my house with a weapon in your hand?" (the scope's `armed`); an empty quick
      key puts the weapon away (see Equipment overlay). He greets a hero coming in once (`hail: 3`), later he
      waits for a click (story/story.md, *The healer*);
    - **the tavern**: a long, tall single-storey timber-framed tavern with a hipped thatched roof, two dormers, a
      stone chimney and a sign with a tankard over its wide door, 10 × 8 tiles at (13, 54), its middle 30 tiles due
      south (on screen) of the cottage's, the village's road passing its door (see Paths); its doorway is 2 tiles (4 and 5 from the west corner). Its picture
      (`tools/raw/tavern.png`, an OpenAI image edit with the cottage's picture as the style and camera reference)
      wasn't quite in the game's camera: its walls' ground lines sloped 0.36 and 0.45 instead of 0.5, and its front
      was 1.17 × its side instead of 1.25 ×. `tools/tavern.py` warps it into `assets/tavern.webp`: each side is
      stretched across about the front corner to 48 game px a tile, and each column is moved and scaled up and down
      (by the same factor everywhere) so its wall's ground line lands on the 2:1 line. Vertical lines stay vertical.
      It is stored at 1.25 × the game's scale (`k` = 0.8).
  - **Going inside.** A house's **floor is raised** (`houseFloorE`: the painted doorway's sill, `door.h0` = 27.5
    picture px above the walls' base at the door's middle: the cottage's 31.7 px, the tavern's 50; see Floor elevation) over its footprint, and the
    painted doorsteps are a **ramp** on each tile outside the doorway (the look's `steps`): the floor's height to 0.12
    of the tile out (the doorstep), down to the ground at 0.62 (the step below it; the tavern's 0.15 and 0.68). A hero inside so stands above
    the front walls' base and shows more over them. A house doesn't block its footprint: it has **edge walls** (see [Movement &
    pathfinding](#movement--pathfinding)) all round it (`houseEdges`, in `buildSurfaceWindow`), so inside and out can
    be walked right up to the walls. The **door** (on the doorway's edges: tiles `door.t0` to `door.t1` − 1 of the
    south-west wall) is opened and shut **by a click** on it (its doorway's box, from either side; hovering shows
    *Door*): the hero walks to the spot half a tile from the doorway's middle on their side, inside or out (a stand-in object,
    `o.doorRef`, `type: 'hdoor'`, whose `fx`, `fy` follow where the hero is; `doorRefs`) and opens or shuts it there
    (`doorClick`, from `act0`). Doors start shut, and each door's and gate's state is kept while the hero stays on the
    surface (`G.surf.doors`, by the house's world tile: `doorState`). When the window moves and the house is made
    again, an open door or gate starts fully open (`houseEdges`, `plotEdges`), so it doesn't swing shut and open
    again as the hero walks through. The door swings 95° into the house about its
    west hinge over `HOUSE.doorT` = 0.45 s (`updateHouses`, each frame on the surface), with the door sound (latch,
    creak) as it starts to open or close. While shut (under 40 % open) the doorway's edge stops walking, sight,
    arrows, bolts and fire bombs (`EDGE_WALL`); open, nothing. With the option **Doors and gates open by
    themselves** (`OPT.autoDoors`, in the equipment overlay) the door instead opens by itself when anyone (a hero, a
    monster, a story character) is within `HOUSE.doorR` = 1.35 tiles (plus half a tile for each doorway tile beyond
    the first) of the doorway's middle and shuts when nobody is; shut, its edge then stops only sight (`EDGE_SIGHT`:
    it opens as you come), and a click on it just says so in the log. Tiles something painted stands on outside the walls are blocked (the look's
    `blocked`: the cottage's three in front of its woodpile, outside the south-east wall, tiles 1–3). Inside:
    **furniture** (the keepers' market props, the look's `furniture`, in house tiles from its north corner; the
    cottage: shelves (1, 0), a lantern (3, 0), a barrel (4, 0), a weapon rack (0, 1), a chest (0, 3), a table (3, 2),
    and a rug (2, 2), flat and not blocking; the tavern: its own furniture (below) with market barrels, a shelf, crates
    and a lantern), each blocking its tile (a long piece, all its tiles); the lantern's
    light as in the keepers' rooms. While the hero is inside the footprint the **roof fades out** over
    `HOUSE.roofT` = 0.35 s (and back in when out), showing the room. The front walls stay up, so they hide the
    floor and whoever is just behind them (cutting them away while inside is a possible next step).
  - **The tavern's furniture** (`FURN`, in `assets/tavernprops.webp`, made by `tools/tavern_props.py` from an AI
    sheet, an OpenAI image edit with the market props as the style reference): long pieces lying along x from their
    tile, L tiles long and D deep: a **bench** (2 × 0.45), a trestle **table** with tankards of ale, bread and a
    candle (2 × 0.8), the **bar counter** with tankards, a keg on a stand and a jug (3 × 0.85), and the stone
    **hearth** with a log fire and a cauldron (2 × 0.8, against the row's back edge, flickering sparks rising from
    its fire). Each sits in the middle of its row of tiles (the hearth against the back wall), blocks its L tiles,
    sorts by its real footprint (`furnBox`, in `dlBox`), and is drawn spanning its footprint's diamond, its bottom on
    the footprint's south corner (`drawFurn`), with a soft shadow under each tile. A piece marked `back` fills whole
    tiles from its row (`D` rows deep when that is over one) and blocks them all (`furnTiles`); a piece can come
    from another atlas at another scale (`img`, `s`: the garden's, see The plot fence). The tavern's layout: the bar
    counter at x 1–3, y 2 with barrels and a shelf behind it, the hearth on the back wall at x 4–5 (under the
    painted chimney, x ≈ 5.5), and three tables with a bench on each side. The tavern's front walls (204 px) hide
    the floor beyond about x 6.8 and y 4.8 (the floor's 50 px taken off), so the bar and the hearth stand in the
    back corner, where they show.
  - **The plot fence** (`plot` in `SURF.houses`, in house tiles from its north corner): a rural rail fence round a
    plot, lines x = −13 and 8, y = −2 and 9 (21 × 11 tiles, world x −19 to 2, y 32 to 43): a yard 4 tiles deep
    in front of the door, 3 tiles on the south-east side, 2 behind, and the **vegetable garden** 13 tiles wide on the
    north-west side. The garden (`plot.props`: `FURN` pieces from `assets/garden.webp`, placed and blocking like the
    furniture, sorted with the house): four rows of raised beds, 3 × 1 tiles each, two to a row with a walk between
    (x −11 and −7; rows y −1, 1, 3 and 5): **cabbages**, **carrots and leeks**, **pumpkins** and **bean poles**,
    each twice; a **scarecrow** (1 × 1) at (−9, 7) among them, and the **well** (1 × 1, a round fieldstone well with a
    shingle roof, a crank, rope and bucket, drawn at 2.1 atlas px a game px and centred on its tile, `c`: about
    1.4 tiles wide, overhanging it) at (−2, 6), beside the door's path. Its tile edges are **edge walls** of the fence kind
    (`EDGE_FENCE`: they stop walking, not sight, arrows or blows; `plotEdges`, from `houseEdges`), except its
    **gates**' (`plot.gates`: hinge, the line's direction, width, kind): a **garden gate** (1 tile, a boarded leaf
    with a Z brace, strap hinges and a latch) in the south-west line at x 2–3, in line with the door, and a
    **livestock gate** (2 tiles, a five-bar field gate) in the south-east line at y 5–7. Like the door, a gate is
    opened and shut **by a click** (its gap's box; hovering shows *Gate* or *Field Gate*; the stand-in `g.ref`, `type:
    'gate'`, half a tile from the gap's middle on the hero's side: inside the plot or out), swinging 90° into the plot about its hinge over
    `FENCE.gateT` = 0.5 s with the door's sound; shut (under 40 % open), its gap stops walking (`EDGE_FENCE`), open,
    nothing. With **Doors and gates open by themselves** a gate instead opens when anyone is within `FENCE.gateR` =
    1.1 tiles plus half its width of its middle and shuts when nobody is, and its gap never stops walking. Gates are
    open rails or boards, so sight passes them shut or open.
  - **Paths** (`SURF.paths`, see Drawing, Paths) lead from the road past the tavern to the plot's gates, the
    cottage's door and the crypt.
- **Drawing:**
  - **Ground** (`drawSurfaceGround`, `groundPiece`): grass A everywhere, and grass B over it through a smooth mask.
    The mask is a small canvas with one pixel per tile (alpha from a noise with cells 7 tiles across, over world
    tiles), stretched over the tiles with smoothing, so the patches fade into each other. Both textures span 4
    tiles. Since v265 it is painted without a layer: grass B, cut to the mask (`destination-in`), then grass A behind
    it (`destination-over`), the same picture. Before, grass B went through a shared layer canvas (`GLAYER`, now
    only the paths'), and on an iPhone just up from the crypt that layer was sometimes drawn as nothing (most likely
    the canvas couldn't get memory, which Safari doesn't report), so a piece painted on the game's thread had grass A
    only, with a straight edge to its neighbours until it was painted again. Then the paths (`drawPaths`, below). The ground never changes, so it is painted once into **cached
    pieces** (`GROUND`: 512 × 256 screen px of the world each, at a fixed place in world coordinates, painted 2 px
    larger all round so no seam shows where they meet), at the render scale (screen px per world px: the canvas
    scale × zoom, rounded up to a step of 0.25, at most 1.5), and each frame draws only the pieces in view (a few
    image draws, where it used to fill a path of every tile in view with grass A, then grass B into a full-screen
    layer, cut that to the mask and lay it over the screen: about 70 % of a frame on the surface). The pieces are
    painted in the background, in short steps (see Painting in the background below): the ring just outside the
    view ahead, so walking seldom waits for a piece, the piece nearest to where the view will be in about a second
    first (`viewAhead`: the view's smoothed speed and heading in world px per ms, times `VIEW_AHEAD_MS` = 1000; before
    v257 60 frames stood for the second, 2 s at 30 fps). A piece is drawn once its grass is painted; its paths and what
    lies flat on it follow. The pieces in view and the ring are kept, plus 12 more (the least recently drawn go
    first). A new render scale (after a zoom, once it has been still for `BAKE.settle` = 20 frames) paints the
    pieces in view again, the old one drawn, scaled, until its new one is finished.
  - **Painted ahead** (`BAKE`, `flatParts`, `worldThings`, `crownEntry`; v215): what never moves is painted once
    instead of drawn every frame (on an Intel laptop each draw cost a few tenths of a ms; the forest took about 100
    draws a frame for roots, shadows and crowns):
    - **into the ground's pieces**, after the paths and in this order: the buildings' cast shadows (crypt, houses),
      the houses' floors, their rugs, the soft shadows under their furniture and the garden's beds, well and
      scarecrow, the cast shadows of bushes and ground details (and their contact shades), the big trees' roots (with
      the trees' cast shadows), and the flat ground details (flowers, rocks, mushrooms); each group back to front. A
      piece paints them in steps of `BAKE.step` = 24 draws. The things come from
      the super tiles by world tile (`worldThings`: all within `BAKE.M` = 22 tiles, through `chunkThingsKept`, which
      keeps up to 36 super tiles), each thing's parts with their boxes in world px kept on it (`flatParts`), so a
      piece is the same wherever the 96-tile window is. Upright things stay depth-sorted each frame: trunks, bushes,
      grass tufts, furniture and garden beds (without their soft shadows), the crypt, walls, fences, characters.
    - **the crowns' layer** (`crownCache`, `drawCrowns`, after the roofs as before): tiles of `BAKE.crownT` = 512 ×
      512 device px at the screen's own scale (canvas scale × zoom), each holding the crowns that reach into it,
      back to front, drawn unscaled at whole pixels, so they meet without seams and are as sharp as before. Tiles
      with no crown are kept empty and not drawn. A tile is painted in the background (below), its crowns four at a
      time, and drawn once whole; the ring just outside the view ahead. While the zoom is changing (a pinch, the
      dragon's fight) the crowns are drawn one by one as before (`crownsDirect`), until it has been still for
      `BAKE.settle` = 20 frames; then the tiles are painted at the new scale, the old scale's tiles drawn scaled
      where a new one isn't ready yet (`crownCache.old`, until all in view are).
    - Both are painted again for a new surface (`surfaceBakeReset`, from `buildSurface`), for the sandbox's tinted
      tree layers, and after the render profiler (which may have left a layer out while one was painted).
  - **Painting in the background** (`PAINT`, `paintWant`, `paintRun`, `paintControl`, `paintClock`; v223). The
    ground's pieces and the crowns' tiles are paint jobs, each a list of short steps: a piece's preparation (what
    lies on it, its paths' segments), its grass (the mask and both grass layers, the biggest: about 3-4 ms in
    headless Chromium), its paths' mask and then one step per texture layer, what lies flat on it in groups of 24
    draws, and the lake's shore; a crown tile's preparation, then its crowns four at a time. Nothing is painted in
    the middle of drawing a frame any more (before, a missing piece in view was painted at once, and so were up to
    two crown tiles: a hitch); instead:
    - **What is wanted.** Each frame the ground and the crowns list the jobs they want (`paintWant`), in order: a
      piece in view with no grass yet, one in view not finished and the crown tiles in view, a piece in view being
      painted again at a new scale, then the ring just outside the view; within each, the nearest to where the
      view is heading.
    - **The budget.** After the frame is drawn, `paintRun` works through them until a deadline: the display's
      frame interval after the frame began (`requestAnimationFrame`'s time), less a margin for the browser's own
      work. The interval (`PAINT.disp`) is measured: the 10th percentile of the last 120 intervals between
      animation frames (so a slow frame doesn't count; when the game itself can't keep up, that is its real frame
      interval). The margin starts at 2 ms, grows by 0.5 ms (to at most 8 ms or a quarter of a frame) when a frame
      came late although the painting kept to its deadline, and shrinks slowly back to 1.5 ms. A step starts only
      if its kind's usual time fits (`PAINT.cost`: the median of the kind's last 9 steps, `PAINT.hist`, so one slow
      step — a first decode, the browser's garbage collection — doesn't make the kind look slow; until v227 it was
      an average, and one 183 ms crown step on an iPhone made crowns look too slow to ever start again, leaving
      tiles red for good). With the view waiting and nothing painted in that frame yet, one step runs anyway at the
      lowest frame rate, or once the view has waited `PAINT_STARVE_MS` (300 ms; `PAINT.viewWait`), so painting
      never stops. For 1.5 s after a jump (a new surface, a teleport: the view moved over 200 px in a frame, which also
      paints the view at once, `PAINT.urgent`, instead of showing it bare) and after a zoom settles, the painting
      gets at least 12 ms a frame (`PAINT_GRACE_MS`) and misses don't count.
    - **The GPU's part.** A step's own time is only its CPU part: the canvases are drawn by the GPU afterwards,
      and on a slow GPU (a laptop on battery, a phone) that is the larger part. When a frame's and the steps' GPU
      work don't fit the frame's time, the browser drops frames (hitches with the game's own work at 1-10 ms).
      v230-v232 measured the GPU every so often (`gpuSync`: a 1-pixel read of a canvas into a small CPU canvas
      waits until the GPU is done), but each measurement stalled a frame (on an iPhone a steady stutter twice a
      second) and the numbers were unreliable (the read itself costs 1-25 ms, differently on each browser). Since
      v233 the painting is steered by the frames instead, like TCP's congestion window: a budget of painting ms
      per rendered frame (`PAINT.budget`, at first 8), halved when a rendered frame came over 25 % late after
      painting (down to `PAINT_BUDGET_MIN`, 1 ms), and raised by `PAINT_BUDGET_UP` (0.25 ms) after each frame on
      time, up to 60 % of the frame's time (`paintBudget`, at each rendered frame). A step runs only if it fits the
      budget left too (the view's pieces still forced after `PAINT_STARVE_MS`). With the cap on Auto, 4 late frames
      within 2 s with the budget down to its least, or with hardly any painting on the game's thread (under 1 ms a
      second: the ground worker paints; since v257), lower the cap a step (at most every 2 s; `PAINT.lateT`), and it
      goes up again only with no late frame in the last 2 s. The frame rate line shows the budget and the late
      frames in the last 2 s (counted with a fixed cap too, since v234).
    - **Warmed** (since v230): a piece's or a tile's last step (`warm`, `pieceWarm`) draws it once, shrunk to 2 × 2
      px, onto a small GPU canvas, so the browser's first-use work for a new canvas happens in a budgeted step
      ahead instead of in the frame where a whole row of new pieces comes into view (a PC plugged in hitched there:
      4-5 new pieces and 5-7 new canvases in the frame before each hitch).
    - **Not ready in time: a miss.** A piece in view without its grass is drawn as plain grass A (`groundFallback`,
      lined up with the pieces' grass, not over a lake), one without its paths or flat things as far as it got; a
      crown tile not ready is left out (or the old scale's drawn, after a zoom). With the debug panel open, missed
      pieces are tinted red, missed crown tiles outlined in red. A piece finished but for its `warm` step (a first
      draw ahead of need, so the GPU has it) is no miss: in view it's drawn anyway, which warms it (`pieceWarmOnly`;
      before v258 it was tinted red although whole, and a crown tile was left out until warmed).
    - **The frame rate cap** (`PAINT.div`): the game renders on every display frame, or every 2nd or 3rd (60, 30
      or 20 fps on a 60 Hz screen; whole divisions keep the frames evenly spaced), never below 20 fps
      (`PAINT_MIN_FPS`). A display frame it skips is all painting time, until the next rendered frame is due (its
      callback can start late after a long render). Three frames with misses within a second lower the frame rate a
      step; another step only after 2 s and if the misses aren't shrinking (or at once if nothing at all was
      painted for 0.7 s). After `hold` (5 s) without a miss it goes up a step again, if the faster rate would still
      leave the painting room: a rendered frame's work (its slowest 10 %) plus the margin fits the faster rate's frame time (a
      display frame for 60 fps, two for 30 fps; before v256 always one display frame, so a game thread that took over
      16 ms a frame, e.g. drawing on the CPU, stayed at 20 fps for good), and
      the last second's painting takes at most half the time the faster rate leaves. A drop within 10 s of a raise
      doubles `hold` (up to 60 s), and 30 s steady halves it again. (In headless Chromium, where a rendered frame
      takes 13-16 ms of a 60 Hz frame, walking settles at 30 fps with a handful of late frames in 20 s, where it
      had about 125 frames late, of up to 55-77 ms.)
    - The debug panel's **Frame rate cap** can fix the cap instead (60, 30, 20 or 10 fps; see Debug overlay).
    - `paintAll()` paints everything wanted at once (for tests and screenshots).
  - **Paths** (`SURF.paths`, `drawPaths`): the village's dirt paths, each a line of world tiles (rounded off by
    three rounds of corner cutting, `pathSmooth`), `w` tiles wide, with a wear:
    - a **road** (`'worn'`, 3 tiles) from far west to far east along y ≈ 64, past the tavern's door;
    - a **cattle track** (`'mid'`, 2 tiles) forking north off it at x 6, up to the cottage's livestock gate and two
      tiles into the plot;
    - a **footpath** (`'mid'`, 1 tile) from the cottage's door straight out of its garden gate, then curving east
      into the track;
    - a **trail** (`'light'`, 1 tile) from the crypt's door south-west down to the track;
    - a **lake trail** (`'trail'`, 1.4 tiles, since v272) from the road by the tavern west round the lake's south
      shore, past the Hermit's shed and on west into the woods (to x −90);
    - a **portal trail** (`'light'`, 1.2 tiles; v272 `'trail'`, lightly worn since v273) branching off the crypt's trail by the crypt, north-west
      to the Rift's portal, ending at its dial.
    Each is painted in layers (`PATH_WEAR[wear]`: texture, width beyond the path's `w`, ragged edge, soft edge,
    holes): the widest with the grassiest texture first (`assets/path_light.webp`, trodden grass with bare
    patches), then `path_mid.webp` (a footpath's packed dirt with a few tufts), then for the road and the footpaths a
    bare middle of `path_worn.webp` (well-trodden earth), so a path fades from the grass through trodden grass into
    bare dirt toward its middle, at any width. A layer's mask comes from each spot's distance to the path's line
    (only the line's segments near the piece) plus two octaves of smooth value noise (`pathNoise`, cells of 1.3 and
    0.4 tiles) times its ragged edge, eased over its soft edge, and, where it has holes, cut by a second noise so
    tufts of grass show through; it is worked out on a grid of 4 world px (`PATH_GRID`), stretched over the piece
    (only over the part it covers), and each texture (4 tiles a repeat, like the grass) cut to it. The road's
    layers: trodden grass 1.1 tiles wider than the road, dirt 0.3 wider, bare earth 0.8 narrower; a footpath's: 0.8
    wider, 0.1 wider, 0.55 narrower; the trail's: 0.6 wider with many holes, and dirt 0.4 narrower with more; the
    `'trail'` wear's (between the two, as the plain trail hardly shows on the olive grass by the lake): trodden
    grass 0.8 wider, dirt as wide as the path with a few holes, and bare earth 0.55 narrower in patches.
    **Wagon tracks** (the road's `ruts: true`; `RUTS`, `rutMasks`, since v272): not one clear track but many faint
    ones. Over the road's middle, five lanes (`RUTS.lanes`, offsets across the road), each a pair of wheel ruts
    `RUTS.gauge` (0.95 tiles) apart; each lane's middle wanders across the road (`pathNoise` along the world times
    `RUTS.sway`) and fades in and out along it (a second, slower noise), so the tracks cross, merge and vanish like
    many carts'. Each rut is shaded as a groove only: a thin dark core (`RUT_COL.dark`, at most 42 %), set a little
    toward its shaded side, and a light rim on the wall facing the light (from the upper left, world −x;
    `RUT_COL.light`, 22 %), with grit noise, faded out toward the road's edges. Only in patches of soft mud (since v274; v273 had long soft and hard stretches): a few tiles
    across each, where a finer noise (`pathNoise` at `RUTS.soil`, 1/0.3 tiles) peaks above `RUTS.hard`, eased in over
    `RUTS.soft`; each patch is also a little darker (`RUTS.mud`, 10 % of the dark colour), and the rest of the road
    is hard, packed ground with no ruts. They are worked out on a grid twice
    as fine as the paths' mask (`RUTS.fine`) and drawn after the textures, on the game's thread (`pathSteps`) and in
    the ground worker alike.
    **Nothing grows on a path** or within 0.6 tiles of its edge (`onPath`, in `chunkThings`), and a big tree keeps 3
    tiles off it. The minimap draws them as brown lines.
  - **Trees** (`drawBigTree`): see below.
  - **Bushes and ground details** (flowers, rocks, mushrooms, grass tufts) cast soft, short shadows to the lower
    right, like the trees but hugging their objects so they sit on the ground (`drawSurfShadow`, `CAST`): each
    sprite's silhouette is sheared onto the ground (a point h px above its foot lands 0.32 h to the right and 0.15 h
    below it), drawn at a sixth of its size and scaled back up to soften it, once per sprite and mirroring
    (`castShadow`, cached), and laid tucked 4 px up under its object at 40 % (bushes) or 34 % (ground details). Each
    also has a faint round contact shade under it (bushes 22 × 9 px at 30 %, ground details at least 16 × 6 px at
    22 %, × scale). Ground details lie flat, except the grass tuft, which is
    sorted like a bush. The shadows, and the flat details, are painted into the ground (Painted ahead).
  - **The crypt** (`drawCrypt`): its picture (98 px per tile of its width, `CRYPT_FIT`) is placed with its front
    corner on the footprint's south corner. It is sorted by its west–east diagonal, `x + y + cryptN` (see
    [Rendering](#rendering), Depth sorting), so the hero is drawn in front of it anywhere along its front walls.
  - **A house** is placed like the crypt, with its look's front corner (`cx`, `cy`: the cottage's at 52.2 % of its
    picture's width, at its bottom) on the footprint's south corner, at `k` screen px per picture px (the cottage
    1.153: 110 px of picture width per tile, as the thatch overhangs the walls; the tavern 0.8; `houseFrame`), but
    drawn in pieces. `houseArt` cuts the picture once per look into canvases (the look holds the measurements, in
    picture px), for the houses in the window when the surface loads (`buildSurface`; since v226: the tavern's takes
    about 55 ms, too long for one of the painting's steps):
    - **the walls**: everything below a line `wallH` px above the front walls' base (just under the lowest eave: the
      cottage's 148, 171 game px; the tavern's 255, 204 game px), with the **doorway** cut out: the painted door's
      quad, along the south-west wall from the west corner (`door.a`, `door.b`: the cottage's 2.04 to 3.12 tiles,
      the tavern's 4.13 to 5.83), between heights `h0` and `h1` above the base (above the steps; the cottage's 27.5
      to 130.5 px; the tavern's painted door isn't parallel to the base, so it has a height for each end);
    - **the roof**: everything above that line (thatch, chimney, dormers, and the top of the walls just under the
      eaves), except a **sign** hanging above the line (the look's `sign`: the tavern's board with the tankard and its
      iron bracket), which goes with the walls, so it stays up, whole, when the roof fades: the pixels in its `keep`
      polygons (the board, the bracket's bolt) and those in its `dark` polygons that are dark and grey (the
      bracket's arm, not the thatch showing between its curls: luma under 80, spread under 40) move from the roof to
      the walls;
    - **the door leaf**: the painted door, unsheared (column by column) into a rectangle (the cottage's 45 × 103 px).
    The drawn pieces (`housePieces`, `drawHousePiece`):
    - **front wall strips**, one per tile edge of the south-west and south-east walls: the screen columns over that
      edge of the walls canvas, one upright draw (the end strips also take the corners overhanging the footprint);
      while the roof is not whole, first the same columns of the **walls' tops** (`houseLayer` 'top'), at the
      roof's fade (so they never show under the roof, and a hanging sign stays in front of them);
    - **back walls' inner faces**, one per tile edge of the north-east and north-west walls: the screen columns over
      that edge of the back walls' layer (`houseLayer` 'back'), only while the roof is not whole (under it they
      can't be seen), at the roof's fade. The layer holds one plaster-and-timber panel of `assets/housewall.jpg` per
      tile, from the raised floor up to the walls' top: its top beam and bottom sill whole (`HOUSE.panel`: 24 and
      22 px of the picture), the plaster between cut to fit (at the cottage's scale everywhere: on the tavern's taller
      walls the plaster between is longer), shaded like the dungeon's wall faces (42 % north-east, 18 % north-west),
      with the back walls' tops.
    - **Walls' tops** (`paintBeams`): an oak beam `HOUSE.cap` = 0.17 tiles wide at the walls' height along each
      wall, the front walls' inside their outer faces, the back walls' outside their inner faces, each whole from
      corner to corner: its top face painted with `assets/beam.webp` (an old hand-hewn oak beam seen from above, its
      grain along its length, 2.5 tiles a picture, `HOUSE.beamLen`), rounded off by a shade across it (lit on its
      outer edge, darker toward the inside), a fine light line along the outer edge and a dark one along each edge,
      a scarf joint (a slanted seam with two pegs) about every 3 tiles, and at the corners the beams lapped over each
      other (the later one's end a seam with a peg). Both layers (`houseLayer`) are painted once per look and render
      scale (the screen's px a world px, rounded up to a half, at most 2), in house px from its north corner; the
      tops used to be filled and stroked every frame, about 80 fills by the cottage.
    - **the door leaf** on its hinge at the doorway's west end, turned by the door's swing (`doorLeaf`), darkened up to
      35 % as it turns.
    All stop at the painted east corner (the look's `east`: the cottage's 447 px, 10 px short of the
    footprint's corner, as the painting isn't quite symmetric; the tavern's 1131), so the back wall doesn't show past it.
    - **The floor** (`drawHouseFloor`): the plank texture `assets/housefloor.jpg`, 2 tiles a repeat, anchored to the
      house, darkened 28 %, over the footprint at the floor's height, drawn with the ground after the house's cast shadow (so the shadow
      doesn't fall on it) and before the rug.
    - **The roof** (`drawRoof`) is drawn after everything else (only the tree crowns after it), at the house's roof
      fade (`o.roofA`); its canvas holds only the rows above the walls.
  - **The plot fence** (`plotPieces`, `drawFencePiece`, `FENCE_ART`: where each picture is in `assets/fence.webp`
      and the scale, 0.33 screen px per atlas px, posts 65 px high, a hero's height about 110):
      - **rails**, one span per tile edge of the lines (not the gates'): 150 atlas px of the span's picture (from a
        place fixed per edge, so the grain doesn't repeat) sheared onto the edge like the back walls' panels, the rails'
        top 48 px above the ground, darkened half as much as the walls' faces (21 % along x, 9 % along y);
      - **posts**, upright, one on every tile corner along the lines, a gate's two posts 15 % stouter;
      - **painted ahead** (`fenceChunk`, `FENCE_CHUNK` = 8): each straight line of the fence is painted in chunks of up
        to 8 tiles, each a canvas of its screen box at the screen's scale (at most 2): its spans' rails sheared as
        above, then the plain posts (between two spans) on top. A span is then one upright draw of its own screen
        columns of its chunk (the rails plus half of each end post), so its depth stays per tile edge; the plot's corner
        posts and the gates' posts stay pieces of their own. By the cottage that is 71 draws a frame instead of 126
        (a sheared draw and a post's per tile), which on an Intel laptop cost about 0.4 ms each. The chunks are kept on
        the house object and painted again when the scale changes. The house object outlives a move of the window (the
        super tiles' things are kept, `CHUNKS`, with new window coordinates), so a chunk is keyed by its line's offset
        from the house and keeps its screen box relative to the house's corner (`iso(o.x, o.y)`); before v218 they were
        in window coordinates, and after the window moved, sections of the fence went missing or were cut from the
        wrong chunk. Where a span's grain starts is picked from its world tile;
      - **gate leaves**, the gate's picture sheared from its hinge to its free end (`gateLeaf`, 0.1 tile short of the
        gap), turned by its swing and darkened up to 30 % as it turns. Darkened pictures are made once per shade
        (`fenceImg`): a canvas filter on every draw cost several times the whole frame.
    - **Sorting by boxes** (`houseGroups`, `boxSort`): one depth can't place things on both sides of a wall with no
      width. So for each house in view the drawing list's characters, items, props, story characters, arrows and fire
      within 1.5 tiles of its plot's fence are taken out and sorted together with the house's pieces by their **boxes
      on the map** (`dlBox`: a character's position ± its radius, a prop's tile, a wall piece's edge with no width,
      the door leaf's ends): `a` goes before `b` when `a` ends before `b` starts in x, or else in y (`boxCmp`; then
      nothing of `a` can hide anything of `b`); otherwise (overlapping footprints: only someone passing the doorway)
      the shallower middle first. The sort is topological over the pairs that overlap on screen (their `x − y`
      ranges, widened by 0.2–0.3 for sprites wider than their footprint), the shallower middle first among those
      free to go, a cycle broken the same way. The fence's rails and leaves are boxes like the walls' and the door
      leaf's, its posts small squares on their corners. The group is drawn as one entry at the depth of its region's
      west (or east) corner: the region is square, so whatever lies outside it in front (south-west or south-east) is
      deeper and drawn after, and whatever lies behind is shallower. Everything that isn't sorted by box (trees,
      bushes, ground details) is kept 1.5 tiles farther off by the clearing round the plot.
  - **Buildings' cast shadows** (`drawBuildingShadow`, `buildingCast`): the crypt and each house cast a shadow to
    the lower right like the trees' (light from the upper left: a point h px above the ground lands 0.55 h to the
    right and 0.26 h below its ground point, `BUILD_CAST`). The trees' shadows are painted into their roots layer;
    a building's is made from its shape, a box with a pyramid roof (in game px; `BUILD_SHADOW` for the crypt: its walls
    180 high, its roof's apex 322 and its spire's tip 422; a house's look's `shadow`: the cottage's walls 190, its
    thatch overhanging the walls by 8 % of the footprint, its apex 400; the tavern's 215, 6 % and 520; a rectangular
    footprint's apex over its middle): the convex hull of the footprint, the wall tops and the apex, each
    projected onto the ground, plus the spire as a thin sliver. It is filled on a canvas at an eighth of its size and
    scaled back up (soft, like the trees'), fades from full strength under the building to about half at the apex's
    shadow, is cached per building look and size, and is drawn at 75 % on the ground before anything upright (kept 12 tiles
    beyond the view), so the building covers the part under it and the hero walks over the rest.
- **Trees** (the big trees; the four small trees of earlier versions are retired). Five kinds, each AI-painted with
  a wide, sparse crown and a partly exposed root system, in three variants each (different individuals): **oak**
  (broad; low-forked; tall and upright), **Scots pine** (tall, red trunk; leaning and wind-swept; twin-trunked),
  **silver birch** (airy; two trunks; young and slim), **autumn maple** (red and orange; golden; half bare, deep
  red) and a **dead tree** (twisted with a hollow; a broken-topped snag; a leaning dead oak). A tree is a surface
  object of type `bigtree` (`look`: `oak`, `oak2`, `oak3`, `pine`, …, `dead3`), drawn from three layers in
  `assets/bigtrees.webp` (`META.bigtrees[look]`: `s`, the sheet's scale to game pixels, 0.89; and for each layer its
  box in the sheet and the offset of its top-left corner from the tree's ground point, the centre of its tile). Each
  layer is copied out of the sheet once into a canvas of its own (`treePart`) and drawn from that: the sheet is 7708
  px tall, more than many graphics chips take as one texture, and a draw from it can fall back to a slow path:
  - **Roots**: a floor decal, drawn with the ground (after the grass, with the flat ground details), so everything
    walks over them. Toward their tips the painted roots **sink into the ground**: their colour fades out while the
    same root shapes take over as soft shadow and highlight only (strongest across the transition, lighter where
    the colour is gone), so farther out they show as faint bumps on whatever grass is under them, fading out at the
    tips. Nothing reaches beyond the painted roots. The layer also holds the
    trunk's base (covered by the trunk layer), so no seam shows where the two meet. A soft contact shadow sits under
    the trunk, and the tree's **cast shadow** lies on the ground toward the lower right: the renderer itself has no
    light direction (its lights are round pools around the hero, braziers and lanterns, and characters' shadows are
    round ellipses under them), but all the painted art is lit from the upper left, so that is taken as the moon's
    direction. The shadow is the trunk's and crown's silhouette sheared onto the ground (a point h px above the ground
    point lands 0.55 h to the right and 0.26 h below it), blurred wide (a soft shade, not an outline) and fading
    toward its far end. Trees are never mirrored, so the shadow and the roots' shading keep that light.
  - **Trunk**: depth-sorted like any prop on its tile (`k = x + y + 1`), so the hero is behind it when north of it
    and in front of it when south of it. It reaches up to where the crown starts, higher than the hero's head when
    the hero stands right in front of it.
  - **Crown**: drawn after everything (`drawCrowns`, back to front), always whole: it never fades. It is sparse, so
    the hero (and anything under it) shows through its gaps. Roots (with the cast shadow) and crowns are painted
    ahead, into the ground and into the crowns' layer (Painted ahead); only the trunk is drawn each frame.
  - **Size:** every kind's crown is about 4.5 tiles wide (scale 0.9–1.1 in the forest, 1 for fixed ones); the pine
    is the tallest (its crown reaches about 24 rows up the screen). Fixed trees (`SURF.bigTreeAt`, the sandbox)
    clear things within 2 tiles.
  - **Culling:** its layers are drawn from farther outside the view than other things (roots and shadow 8 tiles,
    trunk 6, crown 16 below and 6 above), since they reach far across the screen.
  - The minimap shows a tree as a dark dot. The sheet loads at start-up with the other images.
- **Light:** a moonlit night: the darkness is a thin blue-black (62 % instead of 93 %), the hero's light reaches 9
  tiles (7.2 below), and a faint light glows at the crypt's door. Candlelight glows at a house's windows (a faint
  pool of light outside each of its look's `windows`: the cottage's one on each front wall, the tavern's two on its
  front and three on its side). While a house's roof is off: the hearth's flickering light by the chimney (the
  look's `hearth`: the cottage's house tile (3.6, 0.35), the tavern's (5, 0.6), at its hearth), a softer light in the middle of the room, and
  warm firelight added over the room (an orange glow, `lighter`, 16 % at most), all fading with the roof.
- **The lake** (`SURF.lake`, since v217): a pond about 20 × 15 tiles centred on world tile (−14, 80), on the big
  road's west side (the road runs along y ≈ 64; the lake lies below it on screen, south-west of the tavern), with six
  fixed big trees on its shores (birches, oaks, a pine, a maple), so it has something to mirror.
  - **Its shape** (`lakeField`): a superellipse (power 2.3) with radii `rx` 10 and `ry` 7.5 tiles, its radius
    rippled by four sine waves round the angle, so the shore has bays and points. A tile is water (`lakeWet`) where
    the field is below 0 at its middle. `surfLake` makes it once (`SLAKE`): its outline traced along 240 rays from
    the middle (bisection, so it is a smooth curve, not the tiles' staircase), turned into the same shape as an
    underground lake's (`lakeShape`: the path and the shore segments, far or near), in world pixels, with its
    bounding box in tiles and pixels.
  - **In the window** (`buildSurfaceWindow`): its tiles become `T_WATER` (so it blocks walking, as in the crypt),
    and `map.lake` is the outline moved to window pixels (`surface: true`); the lake code then works as underground
    (see [Lakes](#lakes)).
  - **Painted ahead:** the shore is painted into the ground pieces that touch the lake (`paintShore`): dark wet
    earth fading out over about 24 px around the water, the water's area cleared, earth banks (the `earth` dirt
    pattern) on the far shores and a thin lip on the near ones. The still reflection is painted once into its own
    canvas over the lake's box (`lakeReflection`, at most at screen resolution, again when the zoom changes or
    `surfaceBakeReset` clears it): a night sky, lighter toward the near shore, then the mirror images of the trees
    (trunk and crown), bushes and grass tufts whose images reach the lake, back to front, and the far banks.
  - **Each frame:** the reflection canvas is drawn into the mirror layer, then the moving things are mirrored over
    it (the hero and anyone else; the still surface things are skipped, they are in the canvas), and the water
    layer is drawn as underground: the deep colour (look `WATER_LOOKS.night`: deep `#0a131d`, a blue tint), the
    lake bed near the shore in the `mud` pattern, the reflection, the shore lines and the ripples.
  - **Fish rise:** no drips under the sky; instead about 10 times a minute (`LAKE.rises`) a ring spreads from a
    random spot of the lake near the hero, without a sound.
  - The minimap shows its tiles in dark blue (`#1b2b36`).
- **The minimap** shows the grass, trees and bushes as dots, the crypt (grey) and the houses (thatch brown) with their plots' fences (a darker brown outline).
- **The doorway** shows *Crypt Entrance — Depth 1* on hover.

## The Rift

The game's online co-op mode (`multiplayer.md`, its phases there). Built (phases 2–6): the portal and its dial on
the surface, the Rift itself, players in the same realm seeing each other, their monsters shared and fought together,
their loot and fire bombs shared, and monsters handed over when a player leaves or hides its tab. Not built: a TURN
relay for networks that cannot connect directly (on hold). The code is in `realm.js` (constants `RIFT`) and `net.js` (`NET_CFG`), plus hooks in `index.html`.

- **The portal** (`type: 'portal'`) stands on the surface about 60 tiles north of the crypt (screen north: −x −y),
  its arch on the line of tiles x + y = const, running west–east and facing south, toward the crypt. `RIFT.at` =
  (−29, −29) is the ground point in the middle of the arch's base line, a tile corner; the line runs through the
  centres of the arch's four tiles (`portalTiles`): the two outer ones are its **pillars** (blocked), the two middle
  ones its **gate**. The picture (see [Assets](#assets)) has three layers (`META.portal`, `drawPortal`):
  - the **platform** (flagstones and two steps spreading south in front of the arch), drawn flat on the ground;
  - the **arch**, depth-sorted on its base line (key x + y of the ground point), so whoever stands on the
    platform is drawn over it and whoever walks behind it is hidden by it;
  - its **vortex** comes alive in code: a slow violet pulse and five faint spiral arms turning, added (`lighter`)
    inside the opening's ellipse (`META.portal.glow`). The portal lights its surroundings (a light of 5 tiles,
    breathing) and adds a wide violet glow 180 px up. A violet mark on the minimap.
  - Clicking the opening walks the hero to just in front of the gate and asks (below). The hover label is
    "Rift Portal — The Rift of <name>" (on the surface) or "Portal — back to the surface" (in the Rift).
- **The clearing:** no trees, bushes or ground details within `RIFT.clear` (9) tiles of the arch, within
  dialR + 4 tiles of the dial, and on a lawn in front of the dial (x + y up to 18 more than the dial's, x − y within
  9 of its), since tree crowns reach far up the screen.
- **The dial** (`type: 'dial'`): a flat stone ring in front of the portal (`RIFT.dial` = (−23, −23), about 8.5 tiles from the arch, radius
  `META.portal.dialR` = 2 tiles), drawn on the ground. The items lying on it (`dialItems`: floor items within its
  radius, in the window or remembered off it) choose **the realm**:
  - **Realm key** (`realmKey`): each item written out in full except its id (`itemKey`: base, rarity, name,
    affixes with their keys sorted, count, a scroll of return's depth), the items sorted. Two ordinary items of
    the same type are identical (common items have no affixes and their base's stats), so friends share a realm
    with ordinary items; a magic or rare item makes it private.
  - **Realm id** (`realmOf`): `v<VERSION>-<hash>`, the hash 10 base-32 characters of a 53-bit cyrb53 hash of the
    key (`realmHash`). An empty dial is the **open Rift**.
  - **Realm name:** two words picked by the hash from 32 adjectives and 32 nouns (`RIFT_A`, `RIFT_B`), e.g. *Shadowed
    Maw*, shown in the portal's hover label ("Rift Portal — The Rift of <name>", with "(blades drawn)" when a sword
    lies on the dial) and the HUD.
  - **Saved:** the dial's items are the hero's (`hero.dial`, saved: [Saving](#saving)) but not in the pack. They are
    taken from the dial whenever the hero is saved on the surface and when it leaves the surface (`syncDial`:
    descending, a scroll of return, the Rift), and laid on the dial again, spread in a ring, whenever the surface
    is built (`restoreDial`).
- **Going through** (since v161 without a question): stepping into the gate (`onGate`: between the pillars, across
  within 1.6 of the middle, and on the base line or up to 1.5 past it; `riftCheck`, every frame), or clicking the
  portal, goes straight through (`riftGo`): into the Rift from the surface, out of it from inside; once, until the
  hero steps off the gate again.
- **While connecting** (`riftWait`, the moment `netJoin` takes to find the realm and its players): the surface goes
  on being drawn and running, but the hero, having stepped into the portal, is not drawn; the HUD fades out (0.45 s;
  `body.portalWait`: the orbs, quick keys, minimap, log and the rest; the equipment overlay closes) and comes back
  the same way in the Rift; all input is ignored (`RA.busy`: a transparent blocker over the page takes the pointer,
  a key handler in the capture phase the keys). Who is inside is logged on arriving ("Alda (level 12) walks this
  Rift. …"); a full realm leaves the hero on the surface with "The Rift of <name> is full. …"
- **Entering** (`enterRift`): the dial is read, the hero is saved on the surface (with `surfAt: 'portal'`, so a
  hero resumed from that save, after closing the tab inside the Rift or dying there, stands before the portal), the
  level is left as by a scroll (conversation, market and fires closed), and the Rift is built: `G.rift = { id, name,
  d }` with `d` = the hero's deepest depth reached (`maxDepth`, at least 1), and `G.depth = d`, so monsters, chests
  and gold are those of depth d. Logged: "You step through the portal into the Rift of <name>." and a reminder that
  nothing is saved inside.
- **The Rift's map** (`buildLevel` with `G.rift`): a square of `RIFT.size` (110) tiles a side holding
  `RIFT.rooms` (34) rooms (up to 4000 tries), corridors and doors as on any level, plus a strip `RIFT.band` (36)
  tiles deep beyond its north-east edge that holds only the lake room (the map is 110 × 146). Four rooms are fixed
  and placed first:
  - the **start room** (10 × 10) in the middle of the **north-west edge** (3 tiles in, give or take 3 tiles along
    it); the **portal back** stands across its own north corner (its ground point 3 tiles in from the corner), the
    tiles behind it are walled off, and nothing is placed on its platform. The hero arrives 1.6 tiles in front of it;
  - the **lake room** in the strip, by the other rooms' **east corner** (3 tiles in from the map's east edge), made as
    the crypt's (see [Lakes](#lakes): its water, shore, braziers, pillars and chest of scrolls of frost). Nothing lies
    north-west or north-east of it, so its far shores are its own walls, as in the crypt. Its corridors leave it
    southward from its south corner, never along the strip. The portal is mirrored in the water like any prop
    (`mirrorProp`: its arch) when seen across it;
  - the **boss room** (14–16 tiles a side) near the **south corner** (4–10 tiles in from its two edges), with a boss
    room's braziers, rune circle and the furnishings of depth d (see Bosses), and green banners in the rooms that
    lead to it;
  - the **big room** (23–28 tiles a side, about twice a crypt big room's area) in the **middle**, give or take 4
    tiles, with its two grey banners.
  The other rooms are placed at random. Corridors are grown out from the start room: each time the room nearest to
  one already joined is joined to it. No lone monster, keeper, dragon or stairs.
  - **The great rooms are restocked by everyone** (`riftRestock`, for the founder and for each who joins, at that
    player's depth d). The lake and the big room are **topped up to two players' worth** (`RIFT.great`, since v155),
    counting what still lives there, so they always feel like a horde but never grow past that however many join:
    wraiths over the lake (one player's worth: 8–10, as on a crypt lake) and a horde in the big room (one player's
    worth: twice a crypt big room's pack, skeletons and types of depth d − 4 or earlier, no champions; the types
    within the room limits counting those already there). The founder arrives to both full (a horde of about 32 at
    depth 1). Before v155 every joiner added a full set, about 100 in the big room after four joiners. And in the
    boss room a **boss of depth d + 1** (its type drawn from those unlocked at d + 2) on the free
    tile nearest the middle at least 3 tiles from the other bosses, with **its own guardian's chest** against the
    north-east or north-west wall. Each chest is sealed while its own boss lives (`chestSealed`: `gm`, the boss, for
    its maker; `guard`, its id, for everyone). They are all claimed rooms, so no one fills them as ordinary rooms.
  - **The quiet zone:** the `RIFT.quiet` (2) ordinary rooms nearest the portal (by walking distance) get no chests,
    gold or monsters, only one warm-up skeleton (never a champion) in the nearer one.
  - **The founder's rooms:** `RIFT.share` (⅓) of the other ordinary rooms (9 of about 28), **spread evenly** over them
    from near to far (`riftSpread`: with the rooms sorted by walking distance, the middle of each of n equal
    stretches), get chests, gold and monsters as on a normal level. The rooms between them get only braziers, urns
    and bones: they are kept for the players who join, each of whom takes ⅓ of those still free (6, 4, 3, 2, …).
- **Inside:** the HUD says "The Rift of <name>" and "Monsters of depth d". Nothing is saved (`saveHero` does
  nothing). Scrolls of surface escape and return do nothing ("The Rift does not let go so easily. Find the
  portal."). **Death** is the usual death ("You have fallen in the Rift of <name>."): the hero resumes from the save
  made on entering, before the portal, and loses what it won inside.
- **Leaving** (`leaveRift`): through the portal, at once: the surface is built with the hero before the
  portal (`buildSurface('portal')`), its dial items back on the dial, and the hero is saved.
- **Monsters' target** (`monTarget`): alone, our hero; with others in the Rift, see Playing together, Monsters.

### Playing together

Everyone in the same realm (the same realm id: the same game version and dial) is in the same Rift, up to 6 players
(`NET_CFG.max`). There is no game server: the browsers find each other through **Supabase Realtime** (the repo's
shared project, its public key; no table) and then talk directly over **WebRTC** data channels. `net.js`:

- **The client:** `supabase-js` 2.119.0 from jsdelivr, loaded the first time a hero comes to the portal (`netLib`);
  if it cannot load or connect, the Rift is played alone ("The Rift is silent").
- **The channel** `rift:<realm id>`: **presence** (each player in the realm: `{ peer, name, lvl, look, depth,
  since }`, `peer` a random id per page, `since` when it joined) and **broadcast** messages `sig` for the WebRTC
  handshake (`{ to, from, k: 'offer' | 'answer' | 'ice', d }`; everyone ignores those not addressed to it). The
  realm exists while its presence is not empty.
- **Looking in** (`netPeek`, the first step of `netJoin`): subscribes to the channel without showing itself and
  waits up to 1.5 s for the presence list (the first sync can come before the list). (Until v161 the question at the
  portal showed it: who was inside, or "The Rift lies empty", "The Rift is full", "The Rift is silent".)
- **Entering** (`netJoin`, the hero and HUD hidden meanwhile: see The Rift, While connecting): the hero shows itself in the presence, waits
  0.7 s (`raceWait`), and looks for **older** players (smaller `since`, ties by `peer`):
  - none: it **founds** the realm (builds the Rift as alone; see above). Two players walking in at the same moment
    both look; the younger one finds the older and joins it instead.
  - some: it **joins**. It offers a WebRTC connection to each older player (younger ones connect to it, so two
    offers never cross), and asks the **elder** (the oldest) for the **snapshot** once that connection is open. No
    snapshot within 10 s (`connectWait`): it leaves the channel and enters a Rift of its own ("You could not reach
    <name> in this Rift: you are alone in it.").
- **The connections:** one `RTCPeerConnection` per pair (public STUN, `stun.l.google.com`; no TURN relay yet: some
  networks cannot connect), two data channels: **`ev`** (reliable, ordered: `hello`, `snapReq`, `snap`, `bye`) and
  **`st`** (unreliable, unordered: `st` states, `ping`, `pong`). Messages are JSON.
- **The snapshot** (`riftSnapshot`, `buildRiftFromSnap`): the map's tiles and blocked tiles (run-length encoded),
  its rooms, which rooms are **claimed** (by index), its objects (doors as they are, the portal, braziers, banners,
  pillars and other decor, and the chests, urns, bones and gold with their owners), every live **monster** and every
  **floor item**, each with its owner (below), sent in pieces of 16 000 characters. The joiner arrives beside the
  portal (up to 0.6 tiles off its usual spot).
- **Hello:** when the `ev` channel opens, each side sends its hero's name, level and look; the other hero appears
  once we are in the Rift ("Alda (level 12) is in the Rift.").
- **States** (`netTick`, every 66 ms from a timer, so at least once a second in a background tab: the heartbeat):
  our hero's position, facing, whether it walks, life, max life, whether it is dying, look and level, with our clock
  (`performance.now()`). Every 2 s a `ping` / `pong` measures the round trip and the other's clock offset (smoothed).
- **Other heroes** (`G.heroes`: our hero first, then the others, `remote: true`): each frame (`netFrame`) a hero is
  placed where it was 100 ms ago on its own clock (`NET_CFG.delay`), interpolated between the two states around
  then, carried on for at most 250 ms when states are late; its walk animation follows the distance moved. Drawn
  like our hero (its look, its dying glow), with a light of its own (5.5 tiles), its name in pale violet and a small
  life bar over its head (`drawRemoteLabels`), and a dot on the minimap.
- **Leaving:** through the portal, by dying, or by starting another game, the hero says `bye` and leaves the
  channel (`netLeave`); closing the page sends `bye` too. Either way the others' log says "<name> has left the
  Rift." and its monsters are handed over (below).
- **Losing touch and reconnecting** (`netTick`, `netRedial`, `netSync`): a player silent for 3 s (`drop`: a network
  hiccup, a frozen tab, a failed connection) is only **lost**, not gone: "Lost touch with <name>… reconnecting." Its
  hero is drawn faded and left alone by monsters (`e.lost`), its monsters wait where they are, and the younger of
  the two (`netYounger`, the one who dialled at the start) dials again every 3 s (`redial`): a new WebRTC connection
  on the same peer, everything else about it kept. Each attempt has a number (`p.gen`) that its handshake messages
  carry, so a late one from an earlier attempt is ignored. Any message from it ends the loss ("In touch with <name>
  again."). Back together, each side sends the other its live monsters (`sync`): monsters of the other's that it no
  longer has died or faded meanwhile and go; any never heard of appear. It counts as gone, as if it had said `bye`,
  after 30 s lost (`lostMax`), or 10 s once it has left the realm's presence list (`gone`: closed its tab). The
  realm's channel shows our presence again whenever it reconnects (`NET.tracked`), so a break there doesn't hide us.
  (Before v141 3 s of silence counted as leaving, and the two games went on apart for good.)
- **Meeting again after a split** (v149): a network split longer than 30 s leaves each side thinking the other left,
  each running the other's monsters. While in the Rift, every 3 s each game looks at the realm's presence list for a
  player on the same map (`NET.mid`: an id the founder makes, handed on in the snapshot and shown in presence, so two
  who founded the realm at the same moment never merge) that it has no connection with; the younger dials it (each at
  most every 10 s). Once connected, both send `sync` (their live monsters and loot) and their world state. A conflict
  goes to the **bigger side** (since v153, `theyWin`): each side's weight is its player plus the players it was
  already with when it lost touch with the other (`groupSize`, `NET.droppedAt`: one met again a moment ago doesn't
  count, so merging with several players one after the other gives the same answer each time), frozen as sent so both
  games compare the same two numbers; equal sides, the player in the Rift first (`olderOf`). A monster both run stays
  with the winning side; the other silently drops it (`toCopy`: a copy now, eased from where it stood). Loot both
  claim goes to the winning side. Each door takes the winning side's state, numbered one above both sides' versions
  where they differed, so both games end up the same. A monster either side knows died
  (`NET.gone`: deaths seen here) is told back (`gone`) and removed, so nothing killed comes back. The debug overlay
  counts the monsters whose double control was resolved.

#### Monsters

Every monster in the Rift belongs to the player who brought it (`MON_NET` in `net.js`):

- **Ids:** each monster we own gets `m.nid` = `<our peer id>.<n>` (`netOwnAll`, after building the Rift or
  spawning); a copy of another player's monster has `m.owner` = that player's peer id. Monsters are listed by id
  (`NET.mons`).
- **Bringing them:** the founder's are those of its Rift (its rooms: `map.claims`). A **joiner**, once it has the
  snapshot (with every monster already there, each a copy made by `makeMonster` with its type, depth, champion or
  boss, name and life), brings its own share (`riftJoinSpawn`): `RIFT.share` (⅓) of the ordinary rooms no one has claimed
  (at least one while any is free), spread evenly (`riftSpread`) over them, from near the portal to far, filled as a crypt
  level's normal rooms (`riftPopulate`: 1 to cap monsters each, types within their room limits, champions with
  escorts). It also restocks the great rooms (`riftRestock`: wraiths, a horde and its own boss with its chest, at its
  own depth). It claims its rooms and sends `spawn` (the monsters, the rooms and its chests, gold and the boss's
  chest with its boss's id) to everyone. Its log: "Your coming woke more of its monsters: in rooms no one had
  claimed, over the lake, in the great hall, and a new guardian in the boss chamber."
- **Simulating them:** the owner runs a monster's AI as always. A copy (`remoteMonster`, from `updateMonster`) runs
  none: it is predicted from its owner's last state, carried on along its **intent** (its next path step, or the
  hero it walks straight at, stopping at its reach) at its speed for the time since that state, and eased toward
  that point (8 per second); more than 2 tiles off, it jumps. It faces the way it moves, else its owner's facing; it
  shakes in a windup; frost freezes it as it would the original.
- **States** (`netSendMons`, with each 66 ms state tick, on the unreliable channel): to each player, up to 25 of our
  monsters a tick, `[id, x, y, life, chasing, step x, step y, target hero, speed, windup, facing]`, the most urgent
  first: a monster whose intent changed (state, path step, target, windup, frozen) at once if it is within 20 tiles
  of that player's hero (`FX_NEAR`: what it can see; farther, the new intent waits for its turn like any state), the others by how long
  since that player last got it × a weight by its distance from that player's hero (1 within 14 tiles, 0.3 within
  30, 0.05 beyond), none sent again within the pace × that weight. Far monsters end up at about one state a second.
- **Pace** (`PACE`, `netPace`; per player, twice a second): how often a monster whose intent hasn't changed is sent
  again. It starts at 66 ms (every state tick). When the connection to that player struggles (more than 16 kB
  waiting to go out on a channel, the ping above twice its best + 50 ms, a late heartbeat since the last check, or
  lost) it slows ×1.5, up to 600 ms, with fewer monsters a tick (25 × 66 / pace, at least 8). After 2 s calm it
  speeds up by one re-send a second each half second, back to 66 ms (from 600 in about 8 s). Intent changes are
  always sent at once. The debug overlay shows each player's pace, a swatch from green (66 ms) to red (600 ms), and
  what last slowed it.
- **Waking** (`alert`, `netWake`): the wake rules (`WAKES`) reach other players' monsters too. When one of ours
  notices a hero or is hit, idle monsters it would wake that another player owns are woken in that player's game:
  one `wk` message per owner with their ids, and that game wakes each one still idle and not calm (`netWoken`). (Before
  v143 only the local copy was set chasing, and the owner's next state put it back to idle.)
- **Targets** (`pickTarget`): a monster we own goes for one of the heroes in the Rift: the one it is after, while it
  is within 20 tiles and no other is under 60 % as far; when choosing, the nearest it can see within 8.5 tiles, else
  the nearest. (Alone: our hero, as always.)
- **Its blows** (`hitHero`): on our hero, as always; on another player's hero, an `hh` message (the raw damage and
  the monster's level) to that player, whose browser takes it through its armor (`damageHero`), so its life,
  potions and dying stay exact on its own screen. A melee blow is sent to the others too (`ma`), so its copy lunges
  there. A monster's **bolt** is also sent to the others (`bolt`) to be seen and heard; only the owner's bolt can
  hit, any hero it reaches.
- **Seen by those near** (seen only: nothing is applied; `netFx`, on a channel of their own, `fx`: unordered, never
  sent again when lost, so a lost one is just not seen and nothing waits behind it; sent only to players whose hero
  is within 20 tiles of it, `FX_NEAR`, or of any point of a projectile's flight; the messages `FX_MSG`): our hero's sword or axe swing (`sw`: its angle, arc and weapon
  kind; the copy plays the slash, the lunge and the sound), each arrow it looses (`arw`: a `ghost` arrow that stops at
  the first monster or wall without harm, its shooter decides what it hits), a hit of ours on a monster (`hx` to
  everyone but its owner, who gets `hit`: the number, the flash, the sparks and the sound, `netSeeHit`), and the
  damage our hero takes (`hd`: the red number over it and its flash; orange for fire).
- **Our blows on another player's monster** (`damageMonster`, `burnMonster`): rolled and taken through its armor on
  our side as always, its number, sparks and sound shown at once, its life bar lowered until the owner's next state;
  a `hit` (the damage, critical, fire) goes to its owner, who applies it (`netTakeHit`: the same number, its pursuit,
  its death). Our frost on it (`netFreeze`) goes to its owner, who passes it on to the others (`frz`); ours frozen,
  to everyone.
- **Deaths and experience** (`netKillShares`, from `killMonster`): only the owner decides a death. It shares the
  monster's experience among those who hurt it in the last 30 s (`credit`: the damage each did), each by its share,
  but at least 25 % (so helping always pays), and sends `died` with the shares; each player gains its own (and
  counts the kill). Nobody else hurt it: all of it to the owner, as always. The copies die (sound, fading) when
  `died` comes. Its loot is rolled and dropped by the owner (below).

#### Loot

Floor items, gold, chests, urns and bones in the Rift belong to whoever brought them, and everyone sees them
(`LOOT_OBJ`, `NET.loot` in `net.js`):

- **What is whose:** the founder's Rift's chests, urns, bones and gold are the founder's (`netOwnAll` gives them ids
  too). A joiner brings, besides its monsters, treasure for its rooms as a crypt level's rooms have it
  (`riftFurnish`: a chest 38 % of the time, gold 20 % of the time, of its own depth), sent with its `spawn`.
  Whatever **drops** (`dropItem`, `dropGold`: from a monster's death, an opened chest, a broken urn, searched
  bones, or the hero's own pack) is its dropper's: it gets an id and is sent to everyone (`drop`: the item as it
  is, or the gold's amount, and where it lies).
- **Doing something** (`act`, which asks `netAct` first and then does the deed, `act0`): to one's own things, as
  always, and the others are told (`netActed`): a pickup (`took`), an opened chest, broken urn or searched bones
  (`used`), a door opened or closed (see Keeping the world in step: doors).
- **Another player's things:**
  - **Picking up** an item or gold sends `take` to its owner (an item only if it fits: a free pack cell or a stack
    to join; else "Your pack is full."). The owner grants the **first** request (`netTakeReq`): it is gone from the
    floor everywhere (`took` with the winner) and the winner picks it up as from its own floor (the pickup's
    experience, the double click's equip), with a new id of its own. A later request, or one for something already
    gone, is refused ("Someone was quicker."). If the winner's pack has filled meanwhile, the item drops at its feet,
    now its own. Asking again is possible after 2 s. The owner's log says who took an item.
  - **Opening** a chest, breaking an urn or searching bones sends `use` to its owner, who does it (`act0` for the
    other player: it rolls and drops the contents, as its own drops) and tells everyone (`used`), and the player
    who asked gains the experience (and reads "The chest creaks open."). The first request wins; a used one does
    nothing.
- **A player leaving** leaves its loot behind, passed to the player in the Rift longest (`netElder`, from each
  player's `since`; everyone works out the same one).

#### The lake and its ice

- A joiner's lake comes with the snapshot (each room carries its kind, `big`: the lake, boss and big rooms; its water is in the tiles): it remakes the
  outline from the water (`lakeGeom`), so reflections, drips and ripples work as in the crypt.
- **A scroll of frost** read in the Rift is sent to the others (`ice`: where it was read and the blast's random
  seed); they make the same ice from the same two (`frostPatch`: the ice's outline, texture, cracks and melt all
  come from the seed and the place), with its sound. Monsters freeze through their owners (`frz`, above).
- **The thaw:** each game drowns its own hero if it is on the ice, and only its own monsters (another player's
  monster on the ice drowns in its owner's game, which has the same ice).

#### Fire bombs

- A bomb thrown in the Rift is sent to the others (`bomb`: where from and to, its flight time and arc), who see it
  fly; theirs is seen only (`ghost`): where it lands it breaks without a fire.
- The thrower's fire is sent when its bomb breaks (`fire`: where); the others light the same fire, marked as the
  thrower's (`f.owner`).
- **Only one's own fires burn monsters** in one's game (`updateFires`: `burnTick` with our fires only): a monster
  in our fire burns as always if it is ours, and another player's monster in our fire is hurt through its owner
  (`hit` with fire), so no monster burns twice. **Any fire burns our hero**, ours or another player's, in every
  realm (since v148: a fire is a fire), so a fire bomb is the one way to hurt another hero where blades are not
  drawn (see Player against player).

#### Keeping the world in step

Everything with a state has an owner (since v151): loot (chests, urns, bones, gold, floor items) and doors, each with
an id (`netOwnAll`; a joiner gets them in the snapshot). Chests, urns and bones only get used and loot only gets taken,
so in any disagreement "used" and "taken" win; a door goes back and forth, so its newest **version** wins
(`netWorldMerge` in `net.js`). Any two connected games agree within about 10 s, whatever messages were lost (since
v150), even when the word has to come through a third player.

- **Doors** (`netDoorSay`, `netDoorReq`, `netDoorSet`): a door's owner decides its state and numbers each change (`o.v`,
  raised only by the owner, even when playing alone, for whoever joins later) and tells everyone (`door`: id, open,
  version). Clicking another player's door opens or closes it on our screen at once and asks its owner (`dq`); the
  owner does it unless it is already so or someone stands in the doorway, and tells everyone, or sends its own state
  back to the asker, which settles our guess. A state is taken when its version is higher than ours, or the same from
  the door's owner.
- **What is exchanged** (`is`, `worldState`): every door with its state and version, the objects used, every loot id
  known taken (`NET.taken`: taken here, or heard of; never brought back), and all the floor loot we know of with its
  owner, item or gold and position, whoever owns it, so a third player passes an owner's word on.
- **When:** in full on every connection and reconnection (with the monsters' `sync`), and when the fingerprints
  differ: every 10 s (`ITEM_SYNC`) each game sends each other player a hash of its doors, used objects, floor loot and
  taken loot (`ih`, `worldHash`); a different one gets the full state back with a request for theirs.
- **Merging:** a door takes a newer version's state (no sound); an object used on either side is used (an urn's tile
  frees); loot taken on either side goes; floor loot we never saw (and never knew taken) appears, with its owner.
- **A request for something already used** is answered (`used`), so the asker catches up at once instead of
  waiting.
- The debug overlay counts what has been repaired this way.

#### Player against player

A **sword** of any kind on the dial (`isSword`, `realm.pvp` in `realm.js`) draws blades in that realm: its heroes
can hurt each other. Without one, they cannot. Since the sword is part of the realm key, a realm with a sword is a
different realm from the same dial without it.

- **Warnings:** the portal's question says "A sword lies on the dial: blades are drawn in this realm. Heroes can hurt
  each other here." in red, and the log on arriving "Blades are drawn in this realm: other heroes can hurt you, and
  you them."
- **Striking:** another hero is a target like a monster (`pvpTarget`: in `G.pick` as `mon`, so hovering it
  highlights it and shows its name, level and life in the target bar): right click it (or `Shift` + click) and our
  hero walks into reach and strikes, and goes on while the button is held, or shoots it with a bow. An attack aimed
  at a spot near it works too. A swing hits other heroes in its arc and reach like monsters (`pvpTargets`, in `resolveSwing`:
  the main target full, the rest the cleave), and our arrow stops at the first other hero it reaches. Heroes away
  (hidden tab) or lost (reconnecting) can't be hurt.
- **The blow** (`netPvpHit`): rolled by the striker (its weapon, its crits) and sent to the struck hero's player as
  `ph` (raw damage, critical, the striker's level and name). That game takes it through its armor against the
  striker's level (`damageHero`), so its life stays exact there, and shows the number to all (`hd`); a critical blow
  also logs "<name> landed a critical blow on you!". The striker sees sparks and hears the hit at once.
- **Fire:** anyone's fire bomb burns our hero in every realm, blades drawn or not (a fire is a fire).
- **Death:** as any death in the Rift ("You were slain by <name> in the Rift of …"); the others see the hero leave.
  No experience or loot for the slayer beyond what the dead hero's game drops.

#### Leaving and hidden tabs

- **Handover** (`netHandover`, `netApplyHandover`): when a player leaves (`bye`, or lost too long: 30 s, or 10 s out of the presence list), its monsters stand
  still (`orphan`) while the player in the Rift longest (`netElder`, after the leaver is gone) decides for everyone
  who runs them (`netShare`). **Monsters never fade** (since v149): a monster chasing a hero still in the Rift passes
  to that hero's player, who runs it from where it stands ("A monster that was after you is yours to fight now."); the
  rest go one by one to whichever player runs the fewest live monsters then, so the load is spread evenly. The
  decision (`handover`) goes to everyone. Orphans with no decision after 4 s (the decider left too) are decided again
  by whoever is eldest then. A boss passed on keeps its chest sealed.
- **Keeping the load even** (since v153, `REBAL`, `netRebalance`): every 5 s the eldest player counts the live
  monsters each player in touch runs (not away, not lost). While the busiest runs more than the least busy by over
  max(4, 15 % of the average), up to 6 of the busiest's idle monsters (not chasing, not frozen; those farthest from
  every hero first, so the change happens out of sight) are handed to the least busy (`handover`). So after a merge,
  or with a founder who filled more rooms than a joiner, the load evens out within a minute or so. The debug overlay
  counts the monsters we handed over this way.
- **A hidden tab** (`visibilitychange`, `netHide`) gets no frames, so it cannot run its monsters: it hands them all
  over at once (`netShare` among the others: one chasing another player's hero to that player, the rest spread evenly). Its hero is
  **away**: its states say so (still sent from the timer, about once a second in a background tab), the others draw
  it faded (40 %), their monsters leave it alone (`pickTarget`) and their blows on it are ignored. Back within 60 s
  (`NET_CFG.away`), it plays on (the monsters stay where they went). Hidden longer: "The Rift let you go." and it
  leaves the Rift (`leaveRift`: before the portal, saved).

## Dungeon generation

Each depth `d` from 1 gets a freshly generated level (depth 0 is the surface, above).

- Map size `min(44 + 2d, 80)` square (16 tiles more at the lake room's depths, see below). Up to `min(9 + ⌊d/2⌋, 18)` rectangular rooms of 5–10 × 5–10 tiles (the start room 7–10, for its stairs up),
  kept at least 3 tiles apart.
- Each room is joined to the nearest earlier room by an L-shaped corridor, so the whole level is connected.
  `2 + ⌊d/4⌋` extra random corridors add loops. A corridor is 1 tile wide, or 2 wide with 65 % chance
  (`WIDE_ODDS`); a wide corridor's mouths are 2 tiles wide, so they never get a door. Within 2 tiles of a boss or
  big room the second lane is left out, so a wide corridor narrows to 1 tile at that room's mouth.
- **Boss and big rooms are entered only through doors.** After carving, every floor tile on such a room's
  surrounding ring that isn't a 1-wide mouth straight out of the room (a corridor running along the room, a
  corner, a 2-wide mouth) is filled in, as long as every room stays reachable (BFS from the start room). Where
  the tile is needed, that bit of corridor is moved one tile further out (around a corner: the 5 outer tiles
  around it) and the tile is filled if the level stays connected. Up to 3 passes; in tests of 400 levels
  (depths 1–10) every boss and big room ended up with doors on all its openings.
- Every void tile next to floor (8-neighbourhood) becomes a wall.
- **Doors.** A corridor tile in a room's surrounding ring, with void on both sides along the ring, is a door
  candidate. On a boss or big room's ring it always becomes a closed door; elsewhere with 55 % probability
  (`DOOR_ODDS`), so rooms with champions may or may not have doors.
- **Opening and closing** (since v151): a click on a closed door opens it; a click on an open one (its leaf, swung
  against the side of the doorway) closes it again (`act0`, `setDoor`: the tile goes back to `T_DOOR`, blocking
  walking and sight). Not while a hero or a monster stands in the doorway (`doorBusy`: "Something is in the way.").
  The experience for a door comes only the first time it is opened (`o.opened`).
- **Monsters and doors** (since v152, `MON_DOORS`): skeletons, Pit Demons and ghouls open a closed door in their way
  while chasing; spiders and wraiths stop at it. Planning a path, an opener treats closed doors as open (`PATH_DOORS`
  in `astar`); reaching one in its way (next to it, roughly toward its next path point or goal: `doorNear`) it stands
  at it for 0.5 s (`DOOR_FUMBLE`) and it swings open with its creak (`monsterDoor`, `openDoorBy`; no experience).
  A wandering skeleton next to a closed door opens it now and then (0.25 a second, `DOOR_WANDER`; wandering runs
  only within 30 tiles of a hero). No monster closes a door. In the Rift a monster's door is handled like its
  player's: ours is announced, another player's is asked of its owner (`netMonDoor`).
- **Stairs** (since v263 flights of stairs, `FLIGHT`, `flightObj`): the **stairs down** stand in the room farthest
  from the start room (by BFS walking distance; never the boss room, the big room or the lake room; else the next
  farthest), the **stairs up** (since v262, `stairsup`) in the start room (else the nearest room they fit in). The
  hero starts in the centre of the first room, which never has monsters or chests.
  - Each is a 2 × 3 tile footprint (`FLIGHT.w` × `FLIGHT.d`) against its room's north-east wall, as far west as it
    fits (`flightSpot`): its tiles floor, free and no doorway's, the wall behind it whole, and the row in front of it
    floor and kept free. Walk-only edge walls (`EDGE_FENCE`) close its back and both sides, so it is entered only
    from the front. Where no room has space, the stairs down fall back to the old one-tile pit in the far room's centre.
  - The floor's height follows the steps (a `stairs` mound, `FLIGHT.up` / `FLIGHT.down`): the stairs up rise from 0
    at 2.26 tiles from the back to 42 px at 0.75; the stairs down sink from 0 at 2.75 to −64 px at 0.8 (a negative
    mound wins over the floor: `elevAt` takes the lowest of those below 0). So the hero is seen climbing up, or
    going down into the hole: below the floor, whatever stands there is cut to what shows through the hole's opening,
    above its near rims (`holeClip`, `FLIGHT_RIM` 0.25 in from the footprint's edges). The stairs up are
    depth-sorted just in front of the wall behind them and whatever stands on them in front of them (`flightKey`); the
    stairs down are drawn flat.
  - The hero leaves the level only at the top or bottom: within 0.6 tiles of the stairs up's back, 0.95 of the stairs
    down's (`FLIGHT.leaveUp`, `leaveDown`; `flightUpdate`). Clicking a flight walks the hero there (`o.fx`, `o.fy`).
  - Going up (`ascend`) goes back to depth − 1, or from depth 1 out onto the surface by the crypt's door. Levels
    aren't kept, so the depth above is made anew, its monsters and loot too: the hero arrives in front of its stairs
    down, facing south, with its monsters within `ASCEND_CLEAR` (7) tiles left out (a guardian or the dragon stays).
    No experience, and the game is saved. On the minimap the footprints are pale blue (up) and gold (down). Items
    never drop onto a flight.
- **Props per room:**
  - brazier: 75 % chance, always in the start room; blocking
  - chest: 38 % chance; blocking
  - urns: 0–2; blocking
  - bones: 0–2
  - gold pile: 20 % chance, worth 3–12 × d × `LOOT`
- **Big rooms.** Right after the start room, the generator places this depth's big rooms: first the boss room
  (if the depth has one), 11–14 tiles a side (about 2.8× the area of a normal 5–10 room), then the big room (if
  it has one), 16–20 tiles a side (about twice the boss room's area). They get the first 300 placement tries; one that doesn't fit falls back to an existing
  room (see below).
- **Boss room** at depth 5 (`BOSS_ROOM_FROM`) and from depth 6 (`BOSS_FROM`) on (`bossRoomAt`); depths 1–4 have
  none, and no boss. If the big boss room doesn't fit, the room with the largest
  `area × (BFS distance from the start + 10)` other than the start, stairs and big rooms is used instead. The
  stairs never go in it. **At depth 5 it stands empty**, a premonition of what is to come: only the rune circle,
  the braziers and the furnishings, with no boss, guards, champion or guardian's chest. From depth 6 it holds:
  - the boss on the centre tile, standing on the **rune circle** (see Rendering);
  - at least 4 ordinary braziers and a **guardian's chest**, on the edge (blocking);
  - furnishings (non-interactive), each type only from its unlock depth (`DECOR_FROM`): 3 skull piles on
    inner tiles (not blocking) and 2 banners from depth 3, 2 candelabra from depth 4, 2 broken pillars from
    depth 5, a sarcophagus from depth 6, an altar from depth 7, and a throne from depth 8, all on the edge
    (blocking). The throne's sprite faces down-right (+x), so it always goes against a back wall, facing into
    the room: on the left back wall (`x = r.x`) as drawn, or on the right back wall (`y = r.y`) mirrored, never
    in a corner or next to a doorway;
  - 1–2 ordinary monsters and a 50 % chance of an extra champion (without escorts; of a type allowed to be one);
  - no chests, urns, bones or gold piles.
  **At a dragon depth** (13, 21, 29, …; see [The dragon](#the-dragon)) the boss room is **the dragon's lair**
  instead: 20–23 tiles a side (if it doesn't fit in its 300 tries the whole level is generated again), with 6 braziers
  and the guardian's chest (which also holds 3–5 scrolls of frost) on its edge, 4 pillars (blocking decor) at 28 % and 72 % of its width and height, 3 skull
  piles inside, the gold hoard (`map.hoard`, radius 3.3) in its middle instead of the rune circle, and the dragon
  asleep on it, facing a random way: no other boss, guards, champion or furnishings.
  The boss's type is drawn by weight from the types unlocked at depth `d + 1`, so it can be a type not yet
  seen at this depth (from depth 6 every type is already unlocked, so this only matters if bosses start earlier).
- **Big room** at depths 3, 5, 7, … (every second depth from 3, `bigRoomAt`). If the big one doesn't fit, the
  largest room other than the start, stairs and boss rooms is used. It has the props of a normal room plus
  **2 grey banners** (the banner sprite drawn with `grayscale(1) brightness(0.85)`; without canvas filters, tinted
  grey) on its edge, and a larger pack of easier monsters: `1.5 × (5–7 + ⌊(d − 3)/2⌋)`, rounded (9 on average at
  depth 3, 13 at depth 7), never champions, of the types unlocked at depth `d − 4` or earlier, skeletons always
  allowed and weighted ×3 (depth 3: skeletons only; depths 5 and 7: skeletons, ghouls, spiders; depth 9: also
  wraiths).
- **The lake room** at depth 8 (`LAKE_AT`: the first depth after the first boss fight at depth 6 that has no big
  room) and every 4th depth after it (`LAKE_EVERY`: 12, 16, 20, …; `lakeRoomAt`). These are all even depths, so a
  lake level never has a big room (odd depths) or a dragon (13, 21, 29, …), but it does have a boss room. See [Lakes](#lakes) for how it looks and behaves.
  - **Placement.** A huge room, 28–30 tiles a side (`LAKE_ROOM`), in the map's north corner (`x = y = 2`, the start of its tile arrays). Its
    spot is kept free from the start (the start room and the others are never placed within 3 tiles of it), and
    it is placed first, right after the start room, so it always fits. Its "centre" (`cx`, `cy`: where corridors
    lead, and what the connectivity checks use) is on its dry shore, 3 tiles in from its south corner. With
    nothing north-west or north-east of it, every corridor reaches it through its south-east or south-west wall. Like the boss and big
    rooms it is entered only through doors. It is never the stairs', boss, big, keeper or lone monster's room.
  - **The scroll chest.** On the dry shore, among the braziers and bones (a shore tile next to the water, at least
    3 tiles from the other things placed there), a chest that holds **4 scrolls of frost and nothing else**
    (`scrolls: 4`; no gold, no item, no potion). Besides a dragon's guardian's chest, it is the only place where scrolls are found. The
    lake room's other chest (50 %, a big room's chest) is unchanged.
  - **The lake.** After the walls are built, its tiles become water (`T_WATER`) except a dry shore 4 tiles wide
    (`LAKE_SHORE`) along the south-east and south-west walls. The shoreline is a quarter superellipse around the north
    corner (`((lx + 0.5) / A)^2.4 + ((ly + 0.5) / B)^2.4 < 1 + n`, with `A`, `B` the room's sides minus 4.5 and `n` a
    sum of four sine waves of random phase, ±0.29 at most), and any dry pocket not connected to the shore is
    flooded as well. The water covers 55–62 % of the room. Its far shores are the room's north-east and north-west walls,
    20 and more tiles from the nearest dry tile: out of sight (see Fog) and out of reach.
  - **On the shore:** 5 braziers, 2 bone piles and (50 %) a chest with the big room's better loot, on dry tiles
    next to the water that the camera sees, at least 5 (bones and chest: 3) tiles apart.
  - **In the water:** 4 broken pillars (decor, blocking, no shadow) 2–7 tiles from the shore with water all
    around them, at least 5 tiles apart. From the shore they are what the lake visibly reflects.
  - **A group of wraiths** (8–10, `LAKE_WRAITHS`, never champions, `lake: true`) hovering over the water: within
    6.5 tiles of a point 45 % of the way from the north corner to the shore, on tiles with water all around,
    at least 1.6 tiles apart. They wake and fight like any wraith; only wraiths can cross water (see
    [Movement & pathfinding](#movement--pathfinding)). The room has no other monsters.
- **Lone monsters** (`LONE_AT`): a foretaste of a type one depth before it starts to appear. One random normal
  room (not the start room) holds a single one of it (normal tier, never a champion) and nothing else:
  - **depth 3:** a Wraith (wraiths appear from depth 4);
  - **depth 4:** a Pit Demon (demons appear from depth 5).
- **A Keeper of the Crypt** on every third depth (3, 6, 9, …; `keeperAt`): a normal room that is neither the stairs'
  room nor the lone monster's, preferably 7 × 7 or larger, becomes the keeper's stall, with no monsters, chests,
  urns, bones or gold. See [Keepers of the Crypt](#keepers-of-the-crypt-the-market).
- **Green banners.** Every room joined to the boss room by a corridor (also at depth 5, where it stands empty)
  gets a banner (the normal banner sprite: dark green with a skull) on its edge, as close as possible to the mouth
  of that corridor: the room's last tile on the carved corridor's way toward the boss room (corridors are
  recorded with their tiles; with several corridors to the boss room, the first counts). The spot follows the
  usual edge rule (solid wall behind it, no doorway next to it), so it never blocks the corridor.
- **Green brazier.** When there is a boss room, with 50 % chance one room joined to the boss room by a corridor gets an extra brazier
  with green flames, a hint of what lies next door.
- Props are only placed on dry floor (`T_FLOOR`), never on water, except the lake's pillars.
- Blocking props are only placed on a room's edge, against solid wall, and never next to a doorway or
  corridor mouth, so they can't cut off a path.
- **Props stay in view.** The full-height south-west and south-east walls hide about the last two rows and columns
  of a room, so every prop (chests, urns, braziers, banners, bones, gold, furnishings) goes where the camera sees it:
  edge props only on the north-east side (`y = r.y`, not in its last 2 tiles) or the north-west side (`x = r.x`, not in its
  last 2 tiles); inner props on `x ≤ r.x + r.w − 3`, `y ≤ r.y + r.h − 3` (`freeInner(r, edgeOnly, true)`).
  Green banners also use only the north-east and north-west sides. Monsters may stand anywhere. Loot dropped near a
  south-west or south-east wall can land out of sight; its name label still shows when the hero is close.
- **Monsters per room** (normal rooms: not the start, boss, big or lone-demon room): an even draw from 1 to
  `cap = min(7, 3 + ⌊(d − 1)/2⌋)` (3 at depths 1–2, 4 at 3–4, 5 at 5–6, …), plus 1 with 50 % chance in a room
  of 64+ tiles. So a single monster stays possible at every depth. The type is drawn by weight from the types
  unlocked at that depth. A **champion** also brings 2–3 escorts of its own type (never champions themselves)
  on free floor tiles within 2 tiles of it.
- **New types** (`roomLimit`, `NEW_LIMIT`): counting from the depth `L` where a type first appears (its
  `minD`: ghouls 1, wraiths 3, Pit Demons 5), a room holds at most **1** of it at `L` and at most **2** at
  `L+1` to `L+3`; from `L+4` there is no limit. Escorts and boss-room guards count; a draw that would break
  the limit picks another type, and a champion's escorts stop at the limit. Skeletons and spiders are exempt.
  Other types can share the room. (The lone Pit Demon at depth 4 is outside this rule.)
- **Champions only from `L+4`** (`canChamp`, `CHAMP_AFTER`): a type can be a champion only from 4 depths after
  it first appears: skeletons, ghouls and spiders from depth 5, wraiths from 7, Pit Demons from 9. So there
  are no champions at depths 1–4. The boss room's extra champion is drawn only from such types.

## Movement & pathfinding

- **Collision.** Entities are circles (hero radius 0.28). A position is valid when all four corners of the
  circle's bounding box are on walkable tiles: floor or open door, with no blocking prop.
- **Water** (`T_WATER`, a lake) blocks everyone but wraiths, which hover (`MON` `float`, `flies(e)`). `blocked`
  lets water through while the global `FLY` is set: during each flying monster's update (`updateMonster`, so its
  A\* paths, straight walks, wandering and retreats can cross a lake) and inside `moveEnt` for the entity it moves
  (pushes and separation). Water doesn't block sight or projectiles (only walls and closed doors do), so arrows
  and wraith bolts fly over it. A hero click on water walks to the nearest reachable dry tile (partial path). Movement resolves
  the x and y axes separately, so entities slide along walls.
- **Edge walls** are thin walls on the line between two tiles (the surface's houses' walls, and the sandbox's *Edge walls*
  level; later perhaps fences and windows). Both tiles stay free to stand on, but nothing crosses
  between them. A level keeps them in `map.edge`, one byte per tile for the tile's two **back edges**: its
  **north-east** edge (along `y = ty`, upper right on screen; bits 0–1, `edgeNE(tx, ty)`) and its **north-west** edge
  (along `x = tx`, upper left; bits 2–3, `edgeNW(tx, ty)`). Every edge so belongs to exactly one tile, the one in front
  of it, whose floor is drawn before the wall and whose occupants after it. A level without edge walls (the dungeon,
  the Rift) has no `map.edge`, and every check returns at once. `setEdges(map, x0, y0, x1, y1, v)`
  puts edges of kind `v` along a grid line between two tile corners (`v = 0` clears them).
  - **Two kinds, as with tiles.** Each edge is **walk** (bit 1: nothing walks across) and/or **sight** (bit 2:
    sight, arrows, monsters' bolts, fire bombs and melee blows stop at it too). `EDGE_WALL` (a wall, closed
    shutters) is both; `EDGE_FENCE` (a fence, an open window) is walk only: seen, shot and struck across but not
    walked across, as water is for tiles. Nothing is see-through but stops shots (no glass).
  - **Steps** (`edgeStep(x, y, dx, dy, kind)`): a straight step crosses one edge; a diagonal one passes the corner
    between the two tiles and is refused if any of the four edges meeting at that corner has a wall of that kind (a
    body can't pass a wall's end at the corner, the same rule as for blocked tiles' corners). A\* skips such steps,
    and its "near" mode doesn't count a tile behind an edge wall as next to the goal.
  - **Lines** (`edgeCut(ax, ay, bx, by, kind)`): walks the tiles a straight line passes through (a grid traversal)
    and checks each edge it crosses (a line through a corner exactly, as a diagonal step). Used by `los` (sight kind),
    `lineWalkable` (walk kind: path smoothing), `moveEnt` (each axis step, walk kind, so a fast body can't jump a
    wall), arrows and bolts (stopped on this side of the wall, with their spark), fire bombs (shatter there), and
    melee: the hero's swing skips a monster or hero with a wall between, and a monster neither starts nor lands a
    blow across one (it walks round instead).
  - **Standing** (`edgeBox(x, y, r)`, part of `canStand`): a body's box `x ± r`, `y ± r` must not overlap a walk edge
    wall. The check is exact (the wall has no width), so a body keeps its radius from the wall, slides along it, and
    walks round its free end.
- **Floor elevation** (`elevAt(x, y)`): how high the floor is where something stands, in screen px at zoom 1 (a
  house's raised floor, its doorsteps). It changes only the drawing, not walking, sight or paths (edge walls keep
  bodies off the raised floor except up its steps). A level keeps one height per tile in `map.elev` (made by the
  first `setElev(map, x0, y0, x1, y1, e)`; a level without it, the dungeon and the Rift, is flat and every check
  returns 0 at once) and its **ramps** in `map.ramp` (tile index → `[axis, u0, u1, e0, e1]`, `setRamp`): the height
  is `e0` up to the share `u0` of the tile along the axis, `e1` from `u1`, and straight between, so steps or a slope
  are a smooth climb. **Mounds** (since v260; `map.mound`: tile index → the shapes reaching it, `addMound`,
  `moundAt`) are heights that don't follow whole tiles; the floor is the highest of the tile's own height and its
  mounds'. The surface window has them (`surfaceMounds`, sizes and heights in `MOUND`), the ground's picture unchanged:
  each big tree's roots (a gentle dome, 6 px × the tree's scale at the trunk, 1.8 tiles × its scale across), the
  portal's platform (a half ellipse in front of the arch's base line, 3.6 tiles across and 4.2 forward, in three
  steps of 13 px at 1, 0.88 and 0.76 of it, each edge eased) and the crypt's steps (a slope in front of its door,
  27 px at the wall down to 0 1.1 tiles out, from 1.6 to 3.4 tiles along its front). What stands on a raised floor is drawn that much higher (`drawDl`, by `dlElev`: characters
  and their shadows, swings and effects, items, props, arrows, fire), with its click box, its life bar, floating
  numbers, floor item labels and light (`isoE`, the lighting's `toDev`). A click is traced to the floor it lands
  on (`isoToFloor`: the ground point, then the raised floor there, three times over), so clicking a spot on a
  raised floor walks there.
- **A\*** runs on the 8-connected tile grid with a binary heap and octile heuristic. Diagonal steps are not
  allowed past corners. A "near" mode stops on any free tile adjacent to the goal from which the goal is one
  step away: a diagonal neighbour counts only when the diagonal isn't cut by a wall corner (otherwise a walker on
  the other side of an outside corner would count as arrived and stand still). It is used for walking up to
  blocking props, doors and monsters.
- **Already next to the goal.** When the path comes back empty (on the goal tile or next to it), the walker steps
  straight at the goal point if that line is free. Being on the next tile doesn't mean being in reach, e.g. of a
  wraith keeping its distance, or of a monster's attack. The hero's attack walk stops as soon as the target is in
  reach, and so does a monster's chase.
- **Hero clicks use partial paths.** If the goal can't be reached (for example behind a closed door), the hero
  walks to the reachable tile closest to it.
- **Smoothing.** Paths are string-pulled: waypoints are skipped while the straight line stays walkable. The
  final waypoint becomes the exact clicked point when possible.
- The hero walks at 4.2 tiles/s, plus move-speed bonuses. If the hero is stuck for 0.3 s, the path is dropped.

## Hero

- Starts with: STR 10, DEX 10, VIT 10, a *Short Sword* (equipped; v1–v276 a *Rusty Short Sword*, its icon red-stained, now clean steel), a *Short Bow* in the pack, and a
  stack of 3 health potions in the pack. Quick keys start as 1 = sword, 2 = bow, 3 = health potion.
- **Maximum life:** `40 + 4·VIT + 6·level + life bonuses`.
- **No regeneration.** Life regeneration is switched off because it rewarded stalling: `REGEN` (the share of
  max life regenerated per second) is 0, and no item has a regen bonus. The mechanics stay in the code
  (`h.st.regen = REGEN × max life + item regen`, applied every frame) but always add 0, and the stats panel
  doesn't show it. Life comes back only from potions and level-ups. Life is shown in the red orb at the bottom
  left.
- **Critical chance:** `5 % + 0.2 %·DEX + item crit`. Criticals deal ×1.75.
- **Experience:** level `L` needs `round(72 · L^1.7)` XP (72, 234, 1111 … for levels 1, 2, 5; 40 % less than the original `120 · L^1.7`). On a level-up, STR, DEX and VIT each gain +2 and
  the hero heals 20 % of max life (not fully). XP comes from:

  | Source | XP |
  |---|---|
  | Killing a monster | the monster's XP value |
  | Opening a chest | 6·d (guardian's chest: 15·d) |
  | Breaking an urn | 2·d |
  | Searching bones | d |
  | Opening a door (the first time) | d |
  | Picking up an item | 2·d |
  | Picking up a potion | 1 + d |
  | Descending stairs | 10 × the new depth |
- **Potions** (see [Potions](#potions)): the health potion restores 44 % of max life (`HEAL`); the iron skin potion hardens
  the hero's armor to armor × 3 + 60 for 20 s (`IRON`). Using one takes 0.6 s of the hero's action time, and it works half way through (see [Actions](#actions)).
- **Scrolls** (see [Scrolls](#scrolls)): the scroll of frost, read aloud for 1.6 s, then a blast of frost around the
  hero; the scroll of surface escape (4 s, up to the surface) and the scroll of return (4 s, back to its depth).
- **Death** returns to the title screen with the fallen hero selected; the hero resumes from its last save
  (see [Saving](#saving)).

### Hero looks

Each hero is drawn with one of seven walk sheets (`HERO_LOOKS`), its **look**, saved with the hero as `hero.look`:

| Look | Key | Sheet | Frames | `fpt` | Drawn at |
|---|---|---|---|---|---|
| Knight (the original) | `hero` (or none) | `assets/hero.webp` | 8 | 5 | 1 |
| Stocky knight | `hero2` | `assets/hero2.webp` | 12 | 8.54 | 0.96 |
| Huntress | `hero3` | `assets/hero3.webp` | 12 | 8.02 | 1 |
| Woodsman | `hero4` | `assets/hero4.webp` | 12 | 8.02 | 1 |
| Woodsman (stick guide) | `hero6` | `assets/hero6.webp` | 12 | 6.89 | 1 |
| Scout | `hero5` | `assets/hero5.webp` | 12 | 8.02 | 1 |
| Mannequin | `mannequin` | `assets/mannequin.webp` | 12 | 8.02 | 1 |

- **Standing still:** a hero, NPC or monster that is not moving is drawn with `stillFrame(md)`: its sheet's
  standing frame when META gives one (`stand`: the column index of an extra column after the walk), else `idle` (the
  walk frame with the feet closest). Also the title screen's hero card and the equipment portrait. No sheet has a
  standing frame now: the heroes had one in v175–v192 (the 8 directions standing painted in one image over the
  stick figure's standing pose with the sprite skill: `stick_guide.py --stand`, `guide_prompt.py --stand`,
  `add_stand.py`; the paintings are kept in `art/characters/<hero>/stand/`), but it was removed in v193 as it often
  didn't match the walk frames (capes painted longer, for one).
- **Picking it:** in the hero's settings on the title screen (a click on its card), or with **Look** in the debug overlay (the selected
  hero's on the title screen, the played hero's in the game). `setHeroLook` writes the look straight into the hero's
  save entry (nothing else is saved) and, for the hero being played, changes it at once.
- **Voice:** each look has a voice for incantations (`HERO_VOICE`): male for the Knight, Stocky knight, Woodsman,
  Scout and Mannequin, female for the Huntress (see [Sound](#sound), the scroll of frost).
- **Loading:** only `hero.webp` loads at start-up; the others load on first use (`LOOK_SRC`, `loadCast`, also on
  entering the game with a hero that has one). Until a sheet has loaded the hero is drawn as the knight.
- **Drawing:** `heroLook(h)` picks the sheet in `drawChar` and in the equipment screen's turning portrait; every sheet
  is 118 px tall at scale 1 and uses the knight's shadow. The stocky knight is drawn at 0.96 (`CAST_SCALE.hero2`):
  the stocky mocap guide is normalised to full height, so at scale 1 his short legs made his torso, head and
  shoulders bigger than the knight's; at 0.96 he is a little shorter. The walk frames advance by
  distance walked with the look's own `fpt` (frames per tile) divided by its scale, so the feet stay planted.
- **The sandbox's character viewer** sets `G.hero.look` to any sheet; its list names these six "The hero: …".
- **How the new sheets were made** (the `sprite-animation` skill, `art/characters/hero-2/`, `hero-3/`): the stocky knight
  was painted by OpenAI over a stocky mocap mannequin guide (`render_guide.py --preset stocky`, Quaternius
  Walk_Loop), all 8 directions × 12 frames. `build_sheet.py` puts every painted figure back on its guide frame (the
  model had drifted figures by up to ~8 game px, most visibly in E and SE), keeps the mocap's in-place position (the
  body's natural sway), and computes `fpt` from the mocap's own stride (1.405 tiles per loop for the stocky legs,
  1.495 for the mannequin), so the foot on the ground stays still while the hero walks. The mannequin look is the
  skill's standard (not stocky) guide built as a sheet. The huntress was painted the same way over the standard
  walk guide (same stride as the mannequin, `fpt` 8.02), after trial NW walks for two reference candidates; so were
  the woodsman and the scout (`hero-4/`, `hero-5/`: two candidates of one reference round, both kept).
  The **woodsman (stick guide)** (`hero-6/`, v173) is the woodsman painted again over a different guide: the mocap
  mannequin made the painted heroes look too slim, walk on bent knees and look down in some views, so this one
  follows the original knight's algorithmic stick-figure gait (`walk_cycle.py`, 'hero'), drawn as one shaded grey
  figure (`stick_guide.py`: no colour per limb), with a prompt that asks for a sturdy build, a straight standing
  leg and a level head (`guide_prompt.py --stick`). In v174 the side and diagonal views were painted again: the
  first try had the near leg trailing in every frame (one foot seemed to drag); the guide now draws the far leg and arm
  dark and the prompt names the leg in front figure by figure. Its stride is longer than the mocap's (1.74 tiles per loop,
  `fpt` 6.89).

## Combat

**Damage dealt by the hero:**

`weapon roll (min–max) × (1 + 0.02·STR) × (1 + damage% / 100) × (1 + mastery damage% / 100)`

(mastery: see [Weapon mastery](#weapon-mastery); it also shortens the attack's cooldown and adds critical chance.)
Bows use DEX instead of STR. One roll is made per target hit. Fire bombs deal no rolled damage: their fire burns
for a fixed amount (see [Fire bombs](#fire-bombs)).

**Armor mitigation** (both directions):

`damage × (1 − armor / (armor + 40 + 8 · attacker level))`

Every hit deals at least 1 damage.

**Melee (swords, axes, flails, polearms, twinblades, bare hands).** Right-click a monster to walk into range and strike it; holding the
button keeps attacking. Right-clicking empty ground swings at once toward the cursor. A swing hits *every*
monster within reach and inside the arc, 0.08 s into a 0.24 s animation (a flail's spin 0.32 s). Monsters right next to the hero are
hit regardless of angle. Only the **main target** takes full damage; every other monster hit takes a share by
weapon type (`KIND_CLEAVE`: 25 % for swords and bare hands, `CLEAVE`; 40 % for axes and twinblades; 35 % for
polearms; all of it for flails). The main target is the clicked monster; for a swing at the ground (or if the clicked monster isn't
in the swing), it is the hit monster closest to the aim direction (nearer one on a near-tie). Each monster
gets its own damage and crit roll, then its own armor reduction.

| Weapon type | Reach (tiles) | Half-arc |
|---|---|---|
| Sword | 1.55 | 0.9 rad |
| Axe | 1.45 | 1.25 rad (wide cleave, 40 %) |
| Flail | 1.5 | π (all around; every monster full; knocks back) |
| Polearm | 2.5 | 0.8 rad (a little narrower than a sword: its strength is the reach; the others 35 %) |
| Twinblade | 1.5 | 1.1 rad in front **and** 1.1 rad behind (`back`; the others 40 %) |
| Bare hands, knuckles | 1.25 | 0.8 rad |

**Crowd weapons** (since v154) are for when many monsters close in. A **flail** spins all the way round: every
monster within reach takes the full blow and is **knocked back** (`knock` on the item: 0.6 tiles for a Flail, 0.7
for a Morning Star; a boss half as far, the dragon not at all; `knockMonster`, `KNOCK_T` 0.15 s, during which the
monster does nothing, so a windup in progress waits and often ends out of reach). To make up for it a flail hits
weaker and slower than a sword of its depth (about 55–60 % of a sword's damage per second on one monster). A
**polearm** strikes far (2.5 tiles: the front rank and the one behind it) in an arc a little narrower than a
sword's (since v157; it was a 180° sweep at 2.3 tiles), its target taking the full blow and the others in the arc
a glancing 35 % (since v158; it was all of it, which made it the strongest weapon against any group of two or more), at about 85 % of a sword's damage per second on one. Knockback is meant to become a
possible magic affix later (the item's `knock`). In the Rift another player's monster is thrown by its owner's game
(`kn`). Their swings sound heavier (a whirl for the flail), and the swing's slash is drawn as a full circle for a
flail and wider for a polearm. A **twinblade** (since v176) has a blade at each end of the grip: its swing cuts a wide
arc in front (1.1 rad each side, wider than a sword's) and the same arc straight behind the hero (`KIND_INFO.back`,
checked in `resolveSwing`), so it suits being surrounded front and back, but misses monsters at the hero's sides. It
is a weak choice (since v261, as asked: about 70 % of an axe's damage of its depth; the Twinblade does 11 damage
per second on one monster from depth 4, where a Flail does 10 and a Bearded Axe 16; the Dervish Blade 22 at depth 9,
the Moonsteel Twinblade 28 at depth 14; twinblades already found are weakened too, `migrateHero`; v177-v260 they
hit far harder than anything else of their depth), meant to become good with weapon mastery (`todo.md` #19: a
twinblade master in the village to train with), and takes 0.28 s to swing; two slashes are drawn, the rear one sweeping
behind the hero, with a double cut of a sound. In the Rift its swing's `b` carries the rear arc to the others.
Flails, polearms and twinblades share one drop group (`ITEM_GROUP`: `crowd`), so together they drop about as often
as swords, axes or bows.

**Ranged (bows).** A right click fires an arrow at the hovered monster, or toward the cursor. The hero first
**draws the bow**, standing still, for `BOW_DRAW.base + BOW_DRAW.perCd × (cooldown − 0.6)` s (0.15 s for a Short
Bow, 0.24 s for a War Bow, 0.33 s for a Heavy Crossbow; `drawTime`). The draw is part of the shot's cooldown, so the rate of fire is
unchanged. The arrow is aimed when it is loosed (`releaseArrow`): at the target monster where it is then, or at
the clicked spot. The bow sound plays at release. A walk clicked meanwhile starts after the draw. Kiting (shoot,
run, shoot again) stays possible; each shot just costs a little ground. Arrows travel
15 tiles/s for up to 12 tiles, hit the first monster they touch, and stop at walls and closed doors.

**Attack speed.** Each weapon has a cooldown (attacks per second = 1 / cooldown). It is the action time of an
attack (see [Actions](#actions)).

### Actions

The hero has one action timeline (`h.atkCd`, the time until the hero is free) shared by attacks, weapon swaps,
item uses and the hands taking and giving things:

| Action | Action time |
|---|---|
| Attack | the weapon's cooldown |
| Equipping or unequipping a weapon (`SWAP_T`) | 0.5 s |
| Equipping or unequipping other gear (armor, rings, amulet) | none (it still waits its turn) |
| Potion use (`USE_T`) | 0.6 s; the potion works half way through, at 0.3 s (`potionEffect`) |
| Reading a scroll (`POTIONS[k].time`) | 1.6 s (the scroll of frost) |
| Taking something or giving it away (`HAND_T`) | 0.6 s (see *Taking and giving* below) |

- **The action queue.** Quick-key presses (weapon swaps and potions), `Q`, the life orb, and every equip,
  unequip and use in the equipment overlay (its buttons and double-clicks) add an action to `h.queue`
  (`{ kind: 'equip' | 'unequip', id }` or `{ kind: 'use', pot }`; taking and giving add `{ kind: 'hand', … }`, below). Whenever the hero is free (no action time left and no
  swing in progress), queued actions run in order (`runQueue()`), and always before any attack; an action that takes
  no time lets the next one run at once: while the queue holds anything, no attack starts. The queue has no length cap, isn't cleared by other
  input, and isn't shown on screen (the attack button shows only the action running); it is cleared on a new level.
- **Taking and giving** (`queueHand`, `{ kind: 'hand', out, item, n, gold }`). Whenever something comes into the
  hero's hands or leaves them, a hand action is queued: **taking** (`out: false`) for picking up an item or gold from
  the floor (in the Rift too, when another player's loot is granted), something a character gives in a conversation
  (`give`, gold added with `gold`) and what comes back in a market; **giving** (`out: true`) for dropping a pack
  item, what a conversation takes (`take`, gold paid with `gold`) and what goes over a keeper's counter. A **trade is
  two actions in a row**: buying gives the gold, then takes the item; selling gives the item (or that many from a
  stack), then takes the gold; a keeper's wish gives the wanted item, then takes the reward; healing at a keeper gives
  the gold. What changes hands does so **at once**, when the click (or the line) happens: the pack, the gold, the
  floor, the keeper's stock and, in the Rift, the shared loot (so nothing can be lost or taken twice while the action
  waits its turn); the action is the hero stashing or handing it over. When its turn comes it takes `HAND_T` (0.6 s)
  of the timeline, like any action (walking goes on meanwhile; attacks wait), and plays the pick-up sound (`pick`: a
  faint rustle; gold the coin clinks, `gold`) for taking and giving alike. Meanwhile the attack button shows what is
  handled instead of the weapon: the item (`item`), or for gold the gold pile from the props atlas (`goldIconCss`, through the CSS variable `--props`),
  with the amount under it (`#atkAmt`: "+57" taken, "−1022" given; a stack's count as "×3"). **Giving** shrinks the
  icon (and the amount) from full size to nothing over the action's last `HAND_POP` (0.4 s); **taking** grows it from
  nothing to full size over its first 0.4 s (a smoothstep), so a trade reads as the one thing leaving the hands and
  the other coming in. Then the weapon comes back.
- **Pointless uses are skipped.** When a queued action comes up and would do nothing, it is skipped and takes no
  time, and the next one runs at once: a health potion at full life ("You are already at full health."), an
  iron skin potion while iron skin is active ("Iron skin is already active."), a potion of a type no longer in
  the pack ("No health potions left."), an equip of an item no longer in the pack, or an unequip of an item no longer equipped (or with
  a full pack: "Your pack is full.").
  Pressing a potion key with no potions of that type at all logs the same message and queues nothing.
- **A scroll is read the same way** (`{ kind: 'use', pot: 'frost' }`; a scroll of return also carries its `depth`):
  the scroll is used up when the reading starts, and its spell goes off when the reading ends (`h.using.cast`, see
  [Scrolls](#scrolls)). A scroll of travel (`root`) keeps the hero standing still while it is read.
- **A potion in use shows as equipped:** for its 0.6 s its quick key lights up instead of the weapon's, the
  attack button shows the potion, and the potion's icon rises above the hero's head and fades. Then the weapon
  comes back.
- **A weapon swap fades over in the attack button** (`noteSwap`, `h.swapFx`): for the swap's `SWAP_T` (0.5 s) the
  weapon put away (in `#atkOld`, under the icon) fades out to transparent while the one taken up fades in from
  transparent (a smoothstep on the two icons' opacity, `updateHud`). It runs whenever the weapon slot changes with
  a swap: equipping a weapon (a quick key, the equipment screen, a double click on one on the floor), or
  unequipping it (fading out to bare hands; from bare hands the new weapon just fades in). Other gear takes no
  time and changes at once.
- **Walking is independent of the queue.** The hero keeps walking while items are swapped and used (only a melee
  swing stops the hero, as before).
- **Click attacks are not queued:** at most one click attack waits. A right-click on a monster while the hero is
  busy keeps it as the target with an attack pending (as before); a right-click on the ground while busy keeps
  the point as the one pending ground attack (`h.pendingAt`), fired as soon as the hero is free. A newer click
  replaces the waiting one, and a left click (walk / interact) or a pinch clears it. Holding the button keeps
  attacking whenever the hero is free.
- The equipment overlay goes through the same queue, so an equip clicked while the hero is busy happens when
  the hero is free (at most one attack's time later). The ring slot and the pack cell the old item goes to are
  decided when the action runs.

**Monsters:**

- Monsters wake when the hero is within 8.5 tiles with line of sight, or when they are hit (a hit always starts
  pursuit). A monster that wakes also wakes idle monsters within 6 tiles of it; one that is **hit** also wakes
  every monster in the same room. Which ones it can wake depends on its type and on how it woke (`WAKES`), and
  some types notice only by chance (`NOTICE_ODDS`):

  | Type | Notices the hero | Wakes on sighting | Wakes when hit | Woken by others |
  |---|---|---|---|---|
  | Skeleton | at once | skeletons | skeletons | yes |
  | Ghoul | 20 % chance per second | none | none | never |
  | Spider | at once | skeletons, spiders, demons | skeletons, spiders, demons | yes |
  | Wraith | 50 % chance per second | none | none | yes |
  | Pit Demon | 50 % chance per second | none | skeletons, spiders, wraiths, demons | yes |
- They chase directly when the way is clear for their whole body (`lineWalkable` with 1.05 × their radius) and
  otherwise follow A\* paths, re-planned every 0.5–0.9 s. A waypoint within 0.12 tiles counts as reached.
  **Detour:** a chasing monster that has stayed within 0.5 tiles of one spot for 0.6 s (`DETOUR_AFTER`, e.g.
  sliding against a corner or a prop) follows a fresh A\* path for 2 s (`DETOUR_T`) instead of walking straight
  at the hero. They push apart from each other and from the hero, and give up beyond 20 tiles.
- **Charge** (spiders and Pit Demons only, `CHARGE`). Hit by an arrow while more than 2.5 tiles from the hero, the
  monster rushes at 1.6× its speed for 2 s, at most once every 5 s (`chargeOnShot`). A puff of dust rises, a
  spider's legs skitter, and while it charges it trails dust. It closes some of the gap on a kiting hero without stopping kiting. Other monsters,
  fire bombs and melee hits never trigger it.
- **Losing interest.** A chasing monster goes back to wandering when:
  - it is **stuck** for 3 s (`STUCK_GIVEUP`): it is trying to move toward the hero (not in reach, not winding
    up, not standing to shoot) but stays within 0.5 tiles (`STUCK_MOVE`) of one spot, e.g. a pack plugging a
    corridor mouth. Plugging is intended; giving up thins the plug out. A monster that gave up this way is
    **calm**: it ignores the hero and isn't woken by other monsters for at least 6 s (`CALM_MIN`) and until it is
    unstuck (it has walked 1 tile, `UNSTUCK`, of its own random walk; pushes don't count). **A hit always starts
    pursuit**, also of a calm monster (its calm ends at once);
  - it has **not seen** the hero for 8 s (`LOST_SIGHT`). It isn't calm afterwards, so it wakes again normally.
- Idle monsters wander slowly.
- A monster not damaged for 4 s regenerates 1.5 % of its max life per second.
- **Melee monsters** wind up for 0.32 s (a visible shake). The blow lands only if the hero is still in reach.
- **Wraiths** keep 3+ tiles away. They cast a 0.45 s green bolt at 7 tiles/s with a 6.5-tile range; walls
  block it.

| Monster | Life | Damage | Armor | Speed (× 0.85) | Attack every | XP | From depth |
|---|---|---|---|---|---|---|---|
| Skeleton Warrior | 26 | 3–6 | 5 | 2.71 | 1.2 s | 16 | 1 |
| Ghoul | 20 | 2–5 | 2 | 3.3 | 0.9 s | 13 | 1 |
| Cave Spider | 15 | 2–4 | 1 | 3.9 | 0.8 s | 11 | 1 |
| Wraith (ranged) | 22 | 4–7 | 3 | 2.3 | 1.9 s | 22 | 4 (one lone wraith at depth 3) |
| Pit Demon | 75 | 8–13 | 12 | 2.24 | 1.5 s | 60 | 5 (one lone demon at depth 4) |

Spawn weights are 3 : 3 : 2 : 2 : 1 in table order. Every monster's speed is the table value × 0.85 (`MON_SPEED`):
2.3 / 2.8 / 3.3 / 2.0 / 1.9 tiles/s at depth 1, so the hero (4.2) can outrun them all. Life and damage in the table are base values: at depth 1 a
monster has 1.2× them (`MON_BASE`), e.g. a depth-1 skeleton has 31 life and hits for 3.6–7.2.

**Scaling with depth `d`** (the dungeon is endless):

| Stat | Scaling |
|---|---|
| Life | × 1.2 × 1.12^(d−1) (`MON_BASE`, `MON_SCALE`) |
| Damage | × 1.2 × 1.12^(d−1) |
| Armor | + 3·(d−1) |
| Speed | × min(1.35, 1 + 0.015·(d−1)) |
| XP | × 1.17^(d−1) |
| Monster level | = d (used by armor mitigation) |

**Monster tiers** (`TIER` in the code):

| | Normal | Champion | Boss |
|---|---|---|---|
| Occurs | always | 10 % of monsters of a type at least 4 depths past its first depth (`canChamp`; none at depths 1–4; never in the big room, as a lone monster or as escorts) | one per level from depth 6, in the boss room |
| Name | type name | prefix + type, e.g. *Dread Ghoul* | *&lt;name&gt;, &lt;type&gt; Tyrant*, e.g. *Morgrath, Ghoul Tyrant* |
| Life / damage / XP | ×1 | ×2.5 / ×2 / ×4 | ×8 / ×3 / ×12 |
| Armor | — | — | + 4·d |
| Size | ×1 | ×1.15 (radius too) | ×1.35 drawn; radius ×1.15, at most 0.48 so it fits corridors |
| Look | — | red glow, gold health bar and target name | green glow, green health bar and target name |
| Loot | see Loot sources | see Loot sources | see Loot sources |

Boss names are drawn from Morgrath, Vexhollow, Ulthane, Skarn, Belmorah, Grisvald, Nythra, Corvane, Drokkar
and Ashmire.

## Weapon mastery

Since v268 (`MASTERY`, `masteryAdd`, `masteryBonus`): the hero gets better with each kind of weapon by using it.
There are seven kinds (`MASTERY.kinds`): swords, axes, flails, polearms, twinblades, bows (crossbows included) and
bare hands; fire bombs have none. Each has a mastery value *m* and a level, saved with the hero (`h.mastery[kind] =
{ m, lvl }`; older saves start as novices). Mastery only adds: a novice has no bonus and no penalty.

- **Levels:** Novice, Apprentice, Journeyman, Adept, Expert, Master, and a seventh, *Legend*, which is in the
  tables but which nothing reaches or names yet (`MASTERY.shown` = 6: it is for the late game).
- **The cap:** each level has a cap that *m* never reaches. Gains are whole up to 60 % of it (`MASTERY.knee`) and
  then shrink in proportion to the distance left (*m* closes on the cap as `C − (C − m)·e^(−g / (0.4·C))`, the same
  as many small gains), so near the cap more fighting brings less and less.
- **Two thresholds a level:** at the *train* threshold a teacher can raise the hero one level (`masteryTrain`;
  training adds no *m*, it only moves the cap, and a teacher teaches only up to their own level); at the *auto*
  threshold the level rises by itself, which only goes up to Adept. Two trainings in a row are possible only where
  the next level's train threshold is below the current cap: Novice → Journeyman (from *m* 70) and Apprentice →
  Adept (from 220); from Journeyman on, never.
- **Teachers:** *Garrick the Hunter* (an Adept archer) teaches the **bow** for free, up to Adept, from the second
  meeting on (story/story.md, *Teaching the bow*). **The Hermit** (Wren, a slight, cloaked old man in a shed beyond the
  lake; story/story.md, *The Hermit*) is a Master of the **twinblade** and teaches it for gold, up to Master: the
  fee to train from each level to the next is `MASTERY.fee`: 50 (to Apprentice), 150, 400, 1500, 4000 (to Master).
  (A hero who clears every level has gathered about 1200 gold by depth 4, 4700 by depth 7 and 11600 by depth 10,
  before selling anything.) This is what makes the twinblade, otherwise a weaker weapon, a good one: early access
  to a Master teacher, while the other weapons stop at Adept for now. A teacher is a conversation that calls the
  scope's `canTrain(kind, teacherLevel)` / `train(kind, teacherLevel)` and, for a paid one, `fee(kind)` (see
  [The scope](#the-scope-what-conditions-and-effects-can-use)).
- **Balance:** the simulation (`tools/simulation`, since v270) earns mastery as the game does. With it (40 runs,
  `results-2026-12-11.md`) the heroes leave depth 10 as Adepts (*m* about 1300, +32 % damage) and die about half as
  often at depths 8–10 as with `--no-mastery`.

| Level | Cap | Train to next at | Rises by itself at | Damage at cap | Attack speed | Critical |
|---|---|---|---|---|---|---|
| Novice | 100 | 40 | 80 | +5 % | +1 % | +0.5 |
| Apprentice | 300 | 70 | 255 | +12 % | +3 % | +1 |
| Journeyman | 700 | 220 | 630 | +22 % | +6 % | +2 |
| Adept | 1,500 | 900 | — | +35 % | +9 % | +3 |
| Expert | 3,000 | 2,000 | — | +50 % | +14 % | +5 |
| Master | 6,000 | (4,500, to Legend: not offered) | — | +70 % | +20 % | +8 |
| *Legend* | *12,000* | — | — | *+90 %* | *+25 %* | *+10* |

- **The bonuses follow *m*, not the level:** straight lines from 0 through each level's cap and its bonus
  (`masteryBonus`), so the hero improves with every blow. Damage multiplies the hit, attack speed shortens the
  cooldown (`heroCd`: cooldown ÷ (1 + speed %)), critical adds percentage points. A Master deals about 2× a
  novice's damage per second; a twinblade (about 70 % of an axe's damage) is good once mastered, but behind any
  other mastered weapon.
- **Knuckles** (since v276, `ironknuckles`, `spikedknuckles`, kind `fist`): weapons worn on the fists, trained as
  bare hands; short-reached, and never better than a Short Sword (since v278: Iron 7 damage a second, Spiked 10;
  v276–v277 10 and 27; saved ones are weakened too, `migrateHero`). They never drop and aren't sold (`nodrop`, skipped by `genItem`): the Iron
  Knuckles are in the satchel on the surface; the Spiked Knuckles have no place yet.
- **Earning *m*** (`masteryGain`): 0.3 for a swing that lands (once a swing, however many it hits) or an arrow that
  hits, 1.5 for each kill (×2 a champion, ×5 a boss or the dragon), all × (1 + 0.25·(depth − 1)) (the Rift: the
  hero's deepest depth). With one weapon only, about 35 kills a depth: Apprentice at depth 2, Journeyman at 3,
  Adept around 7, trainable to Expert from about depth 8.
- **Shown** in the Equipment overlay under the portrait (`masteryPanel`): each kind's level and a bar to its cap,
  with a notch at the train threshold (green once reached) and, up to Adept, a gold notch where the level rises by
  itself; the equipped weapon's kind lit; hovering a row gives the numbers. A weapon's tooltip says the hero's
  mastery of its kind and what it adds. The Attributes' damage and critical show mastery's share (gold), and
  Attack speed includes it. A new level: a floating title over the hero, a log line, the level-up sound.

## Items

**Slots:** weapon, helm, armor (chest), gloves, boots, two rings and an amulet. Only one weapon can be
equipped at a time. Potions are not equipped; they are used (see [Potions](#potions)).

**Item types.** An item's stats are fixed by its type: a Longsword is 7–14 damage wherever it drops (there are
no item levels). Each slot has a ladder of types; a type can drop once the **loot depth** reaches its unlock depth
(`lvl`). The loot depth is the current depth, + 1 for 30 % of a normal chest's items, and deeper for the richer
sources (`LOOT_PLUS`, below). Every type has its own icon.

| Item | Type | Stats | Unlocks at |
|---|---|---|---|
| Short Sword | sword | 4–8, 0.55 s | 1 |
| Longsword | sword | 7–14, 0.65 s | 2 |
| Broadsword | sword | 13–22, 0.7 s | 5 |
| Blackened Greatsword | sword | 20–34, 0.85 s | 8 |
| Bastard Sword | sword | 24–40, 0.8 s | 11 |
| Knight's Greatsword | sword | 32–52, 0.85 s | 15 |
| Hand Axe | axe | 5–9, 0.7 s | 1 |
| Bearded Axe | axe | 9–17, 0.8 s | 4 |
| Battle Axe | axe | 16–27, 0.9 s | 7 |
| Executioner's Axe | axe | 24–42, 1.05 s | 9 |
| Great Axe | axe | 31–53, 1.05 s | 14 |
| Flail | flail | 7–13, 1.0 s, knock 0.6 | 3 |
| Glaive | polearm | 16–26, 0.95 s | 6 |
| Morning Star | flail | 16–28, 1.1 s, knock 0.7 | 10 |
| Halberd | polearm | 30–46, 1.0 s | 13 |
| Twinblade | twinblade | 7–12, 0.85 s | 4 |
| Dervish Blade | twinblade | 15–25, 0.9 s | 9 |
| Moonsteel Twinblade | twinblade | 19–31, 0.9 s | 14 |
| Iron Knuckles | fist | 2–5, 0.5 s | never dropped |
| Spiked Knuckles | fist | 4–7, 0.55 s | never dropped |
| Short Bow | bow | 3–6, 0.6 s | 1 |
| Hunting Bow | bow | 5–9, 0.65 s | 2 |
| Yew Longbow | bow | 8–14, 0.75 s | 5 |
| Bone Bow | bow | 13–22, 0.9 s | 8 |
| Composite Bow | bow | 16–28, 0.85 s | 11 |
| War Bow | bow | 22–38, 0.9 s | 15 |
| Heavy Crossbow | bow | 31–50, 1.2 s | 15 |
| Gilded Arbalest | bow | 56–94, 1.4 s | 18 |

(v154: axes lost about 8 % of their damage but cleave 40 % instead of 25 %; bows and crossbows lost about 10 %.
Items already found keep the numbers they dropped with.)
| Leather Cap | helm | armor 3 | 1 |
| Iron Helm | helm | armor 7 | 4 |
| Horned Great Helm | helm | armor 13 | 8 |
| Visored Helm | helm | armor 19 | 12 |
| Leather Tunic | armor | armor 6 | 1 |
| Studded Leather | armor | armor 11 | 4 |
| Chain Mail | armor | armor 18 | 7 |
| Plate Cuirass | armor | armor 28 | 11 |
| Full Plate | armor | armor 36 | 15 |
| Leather Gloves | gloves | armor 2 | 1 |
| Iron Gauntlets | gloves | armor 6 | 4 |
| Plated Gauntlets | gloves | armor 10 | 9 |
| Heavy Gauntlets | gloves | armor 13 | 14 |
| Leather Boots | boots | armor 2, +5 % move speed | 1 |
| Iron Boots | boots | armor 6 | 4 |
| Plated Greaves | boots | armor 10 | 9 |
| Heavy Greaves | boots | armor 13 | 14 |
| Silver Ring, Ruby Ring, Grave Ring | ring | none | 1 |
| Sapphire Amulet, Blood Amulet, Bone Talisman | amulet | none | 1 |

**Crossbows.** The **Heavy Crossbow** (`crossbow`, depth 15) is a side-grade to the War Bow of the same depth: bigger
hits (34–56) but a slower 1.2 s reload, so about the same damage per second (37). Armor takes a share of every hit,
not a fixed amount, so the bigger hits don't pierce armor better; the crossbow finishes a monster in fewer shots, the
bow wastes less on nearly dead ones and stands still less while kiting. The **Gilded Arbalest** (`arbalest`, depth
18) is the best ranged weapon: a long 1.4 s reload but 62–104 a bolt (about 59 per second). Both are the `bow` kind in
every way: they use DEX, fire the same arrows with the same reach, are drawn like a bow (the longer draw comes from
the slower cooldown: 0.33 s for the crossbow, 0.39 s for the arbalest) and drop from the bow group.

**Choosing a drop** (`genItem`): the rarity is rolled first (see below). Then a **group** is drawn evenly from
sword, axe, bow, helm, armor, gloves, boots, ring and amulet, and then a type of that group unlocked at the loot
depth, older types less likely (weight × 0.5 for every 4 depths since the type unlocked; e.g. at loot depth 6 a
sword is a Blackened Greatsword 38 % of the time, a Short Sword 16 %).

**Rings and amulets** have no stats of their own: they only drop as **magic or rare** items (a common roll never
picks them), and all their worth is in their affixes, whose ranges are doubled on them (`JEWEL_MULT`). With the
rarity gates below they appear from depth 4 at the earliest (amulets from depth 6, `AMULET_FROM`; rings from 4,
`RING_FROM`). Old saves keep their rings and amulets as they were.

**Rarity.**

| Rarity | Base chance | Affixes | Name |
|---|---|---|---|
| Common (white) | the rest | 0 | type name |
| Magic (blue) | (30 % + boost) × `MAGIC_ODDS` (0.25) | 1–2 | "Prefix Type Suffix", e.g. *Mighty Longsword of the Fox* |
| Rare (gold) | (7 % + half the boost) × `RARE_ODDS` (0.1) | 3–4 | random name, e.g. *Gravefang, Longsword* |

So a plain drop is 0.7 % rare and 7.5 % magic, at every depth where the rarity is allowed. Chests, champions and
bosses add a rarity boost (with a 0.35 boost: 2.45 % rare, 16.25 % magic). An item with a forced rarity (the
starting kit, the guardian's chest) skips the roll.

**Rarity gates by depth.** No magic items before depth 4 (`MAGIC_FROM`) and no rares before depth 8 (`RARE_FROM`);
a roll above what the depth allows is lowered to the best allowed rarity. The one exception (since v159): depths 2 and
3 (`TROVE_AT`) each have **one extra chest** in an ordinary room (not the start, boss, keeper, lake or big room;
`o.trove`) that holds a single magic item and nothing else: any type unlocked at that depth (no ring or amulet), its
affixes of the first tier (all the depth allows), always dropped. Opening it logs "Something in the chest shimmers
faintly: a magic item." It looks like any chest and gives a chest's experience. Not in the Rift.

**Richer sources drop deeper loot** (`LOOT_PLUS`): their items are those allowed at a deeper depth, for everything
the depth decides (item types, affix tiers, the rarity gates and the ring and amulet gates):

| Source | Loot of depth |
|---|---|
| Champions | d + 2 |
| Chests in the big room | d + 2 |
| The boss | d + 3 |
| The guardian's chest (all its items) | d + 4 |

So a champion's drops can be magic from depth 2 and rare from depth 6, and bosses (from depth 6) can drop rares
from the start. Champions themselves appear from depth 5.

**Affixes** are the bonuses of magic and rare items: **prefixes** go before the type's name, **suffixes** after it.
Each kind has 3 tiers with fixed ranges and their own names. A tier can roll once the loot depth reaches 1, 7 or 12
(`AFFIX_FROM`); among the unlocked tiers, higher ones are likelier (weights 1 : 2 : 4). A kind appears at most once
per item. On rings and amulets every range is doubled.

| Stat | Tier 1 (from 1) | Tier 2 (from 7) | Tier 3 (from 12) |
|---|---|---|---|
| +STR | Mighty / of the Bear, 1–4 | Brutal / of the Boar, 5–8 | Titanic / of the Giant, 9–12 |
| +DEX | Nimble / of the Fox, 1–4 | Deft / of the Lynx, 5–8 | Lithe / of the Falcon, 9–12 |
| +VIT | Sturdy / of the Ox, 1–4 | Stalwart / of the Bull, 5–8 | Unyielding / of the Mountain, 9–12 |
| +Life | Hale / of Life, 5–16 | Robust / of Vigor, 17–30 | Vigorous / of Endurance, 31–45 |
| +Armor (not on weapons) | Warded / of Iron, 2–8 | Fortified / of Steel, 9–15 | Impregnable / of Adamant, 16–22 |
| +Crit % | Keen / of Precision, 1–3 | Precise / of Striking, 3–5 | Deadly / of Slaying, 5–8 |
| +Damage % | Cruel / of Slaughter, 5–15 | Savage / of Carnage, 16–26 | Merciless / of Ruin, 27–38 |
| +Move speed % (boots only) | Swift / of Haste, 3–6 | Fleet / of Speed, 7–10 | Windborne / of the Wind, 11–15 |

**Loot sources:**

`LOOT` (0.8) thins all loot by 20 %: each random item drop below happens only with probability `LOOT`
(`lootItem()`), and every gold amount is multiplied by `LOOT` (`dropGold()`, at least 1). Potion drops are not
affected by `LOOT`; instead every potion chance below is the base chance × 1.2 (`POTION_ODDS`): monsters 8.1 %,
chests 27 %, urns 10.8 %. A dropped potion is then an iron skin potion 15 % of the time and a health potion 85 % (`dropPotion()`). The guardian's chest's guaranteed item is not thinned.

| Source | Drops (item chances before `LOOT`) |
|---|---|
| Monster | 13 % item, 6.75 % × 1.2 potion, 30 % gold (2–8 × d), 2 % one fire bomb (from depth 2) |
| Champion | an item of depth d+2 (boost 0.35), plus a 50 % chance of a second (boost 0.2) |
| Boss | an item of depth d+3 (boost 0.35), gold (20–40 × d), plus the normal potion / gold rolls of a monster |
| Chest | 1–3 items (boost 0.15, 30 % chance of loot depth d+1; in the big room all of depth d+2), gold (10–30 × d), 22.5 % × 1.2 potion, 15 % 1–3 fire bombs (from depth 2) |
| Guardian's chest | **always** one item of depth d+4 that is rare (30 %) or else magic, gold (30–60 × d), plus everything a normal chest drops (its items also of depth d+4); in a dragon's lair also a stack of 3–5 scrolls of frost (`frost` on the chest) |
| Urn | 35 % gold, 9 % × 1.2 potion, 8 % item, 5 % one fire bomb (from depth 2) |
| Bones | 20 % gold, 10 % item |

**Guardian's chest.** It glows green and is labelled *Guardian's Chest* on hover. While the boss lives it is
sealed: clicking it only logs "The chest is sealed while its guardian lives." When the boss dies, the log says
"<boss> is destroyed. The guardian's chest unseals."

Dropped things land on nearby free tiles. Floor items bob, glow in their rarity colour (potions in their
potion colour), and show a name label when within 7.5 tiles: in the item's colour with a black outline (no
background box). A magic or rare item's label also shows its affix tier (see below): tier 1 plain, tier 2
bold, tier 3 bold, 15 px instead of 13 and glowing in its colour. Gold is counted at the top left.

**Affix tier highlight.** A magic or rare item's highlight grows with its *affix tier* (`itemTier`): the tier
(1–3) of its best affix, worked out from the rolled values against the affix tier ranges (a ring's or amulet's
values are halved first, as they roll doubled; a value on the border of two ranges counts as the lower tier;
built-in bonuses don't count). It works for saved items too, as nothing new is stored.

| Tier | Floor glow (radius, strength) | Pack, paper doll and quick-key highlight |
|---|---|---|
| 1 | 26 px, 0.40 | faint inner glow (7 px, 40 %) |
| 2 | 33 px, 0.55 | inner glow (11 px, 65 %) |
| 3 | 40 px, 0.70, pulsing | strong inner glow (16 px, 95 %), an outer glow and a border in the rarity colour |

Blue for magic items, gold for rare ones, as before.

### Fire bombs

A **fire bomb** is a clay pot of lamp oil, stoppered with an oil-soaked rag. It is thrown, shatters where it
lands, and sets the ground on fire. The constants are `BOMB` and `FIRE` in the code. One that lands in a lake
doesn't shatter: it sinks with a big splash (a ripple 1.6× a drip's and its own sound, `plunge`) and starts no fire. But
something hard standing in the water breaks it: a bomb whose path passes within 0.45 tiles of the middle of a
blocking prop on a water tile (the lake's broken pillars) below that prop's top (its sprite height × scale, against
the bomb's height along its arc at that point) shatters there (`shatter(…, hard)`), and its fire burns on the water
around it. A fire
on the shore spreads over the water within its circle (the oil burns on the water's surface), and burns whatever
hovers there.

- **The item.** Fire bombs aren't in `BASES`, so they never drop as a random weapon. A stack of them is one item
  (`makeBombs(n)`: base `firebomb`, slot `weapon`, kind `bomb`, with a `count`), shown with its count like a
  potion stack. Bombs picked up join the hero's stack: the equipped one, else the first one in the pack
  (`bombStack()`); with none, they take a pack cell like any item (a double click equips them). Tooltip: what it
  does, the range, the fire's radius, damage and duration, throws per second, and how many the hero carries.
- **Equipping.** The stack must be equipped in the weapon slot to throw. It equips like a weapon (0.5 s, see
  [Actions](#actions)); the weapon it replaces goes into the pack. Bound to a quick key it becomes a **fire bomb
  key** (`{ type: 'bomb' }`, whatever the stack). Pressing it equips the hero's bombs from the pack, does nothing
  if they're already equipped, or logs "No fire bombs left.". The key shows the bomb icon and the number carried,
  dimmed at 0, and lights up while bombs are equipped.
- **Throwing.** With bombs equipped, a right click (and the other attack inputs) throws one at the clicked
  monster's position, or at the spot under the cursor, at most `BOMB.range` (7) tiles away. A target farther off
  is shortened to 7 tiles along the same line. Like a bow, it fires at once without walking into reach, and
  holding the button keeps throwing. One throw every `BOMB.cd` (1 s). Each throw uses one bomb.
  - **Running out.** When the last is thrown the weapon slot is empty: the hero fights bare-handed until another
    weapon is equipped (nothing is equipped automatically). The log says "That was your last fire bomb. Your
    hands are empty."
- **Flight.** Unlike an arrow, which flies on until it hits something, a bomb lands on the aimed spot:
  - It flies in an arc over monsters, taking 0.3 s + 0.065 s per tile.
  - Its height on screen is `44·(1 − u) + 4·peak·u·(1 − u)` px at `u` = time / flight time, with peak = 30 + 9 px
    per tile.
  - It tumbles, its rag burns with a small flame and trails sparks, and a small shadow follows it on the floor.
  - A wall or closed door in the way breaks it at the last open spot in front of it (the path is checked every
    0.1 tile).
- **Impact.** Terracotta shards and a burst of embers fly, and a **fire** starts centred where the bomb broke.
- **The fire.** A circle of radius `FIRE.r` (1.5 tiles) burns for `FIRE.dur` (12 s).
  - **Strength.** It flares up over the first 0.25 s (bigger flames), and its strength falls to 0 over the last
    `FIRE.fade` (1.5 s).
  - **Damage.** Anyone in it takes `FIRE.dps` (10) life per second: monsters and **the hero too**. A creature is
    in it when its centre is within the radius plus half its own radius.
    - **Burning on.** A creature that leaves the fire keeps burning for `FIRE.after` (10 s) at `FIRE.afterDps`
      (5 per second, 50 in all; `burnLeft`). Touching a fire again restarts the 10 s. Nothing stacks: in two
      fires, or in a fire while still burning, it is 10 per second.
    - **Monsters catch fire more slowly:** a monster has to stand in a fire for `FIRE.catchMon` (1.5 s) without a
      break (`fireT`) before it burns on after leaving. Until then the fire hurts it, but its burning stops when it
      steps out (a burn it already had runs on). The hero catches fire at once.
    - Damage comes in ticks of `FIRE.tick` (0.5 s), the first at once on catching fire. A tick's fraction carries
      over to the next (`burnCarry`): the afterburn's 2.5 per tick comes out as 2 and 3 alternately. The tick timer
      refills while not burning, so catching fire again and again never burns faster.
    - Armor doesn't reduce it, and it is never a critical.
    - **A burning creature shows flames:** five flickering flames up its body, full size while in a fire and
      shrinking as its burning runs out (`drawBurning`).
    - **The hero's burn badge:** while the hero burns, a flame badge sits on the life orb's top-left edge, showing
      the seconds left, or "in fire" (`#burnBadge`, in `updateHud`).
    - A burned monster shows orange damage numbers and starts pursuit like any hit (a calm monster too). A
      monster killed by fire gives its XP and loot as usual.
    - The hero gets the usual red numbers and red flash; a death by fire logs "You burned to death at depth N."
  - **Monsters don't avoid fire:** they walk through it after the hero.
  - **Scorch mark.** After the fire is out, a scorch mark stays for `FIRE.scorch` (20 s), fading.
- **Loot.** From depth 2 (`BOMB.from`): chests 15 % (1–3 bombs), urns 5 % (one), monsters 2 % (one). See
  *Loot sources* above.

**How the fire looks.** The look is **Blaze** (`LOOK.fire` 1 of `FIRE_LOOKS`). The other two, Ember bed and Oil
pool, are kept for comparison: the sandbox's fire scenarios have **Fire look** buttons that switch it (`setLook`)
for the page's session only (nothing is saved; **Normal game** puts Blaze back). A new fire takes the current look.

- **Common to all three:**
  - Flames, smoke and sparks are particles in world coordinates, spawned on walkable tiles inside the circle
    (`fireSpot`), and on a lake's water there too (the lamp oil floats and burns on it; drawn at the water's
    level, `LAKE.drop` lower), and depth-sorted with the walls, props and characters.
  - Flames are pre-drawn soft tongues (narrow tip, a pale hot core at the root) in four colours, from yellow
    through orange to dark red as they age (`flameSprites`, `FLAME_COL`), drawn additively. Smoke is a soft puff
    drawn normally, growing as it rises.
  - The fire lights its surroundings: a light hole of radius 2.2 + 1.3 × r tiles (flickering) and an additive
    orange glow.
  - Under it the floor darkens (the scorch).

| | 1 Blaze | 2 Ember bed | 3 Oil pool |
|---|---|---|---|
| Ground | scorched floor with an orange glow | the floor glows like coals: an orange-to-red disc with 70 flickering ember spots | a dark pool of oil (a wobbling 16-sided blob) with a burning orange surface and a bright rim |
| Flames | dense and tall over the whole circle: 110 / s, 24–42 px, rising 50–90 px/s, 0.45–0.85 s | short licks, 70 % at the rim: 65 / s, 14–26 px, 0.3–0.6 s | low and wide (× 1.35) with blue roots: 75 / s, 18–30 px, rising 14–30 px/s, 0.5–0.9 s |
| Smoke | grey, 10 / s | grey, 3 / s | thick black, 12 / s |
| Sparks | 4 / s | 14 / s | 3 / s |

**The bomb's look.** Design 1 of six AI-made designs, `firebomb1`: a round brown terracotta pot with a rag
stopper and twine around the neck. The other five (`firebomb2`–`firebomb6`) are in the item atlas, unused, for
stronger fire bombs later:
2. a green glazed flask in a rope net, with a wax seal;
3. a black clay sphere with iron bands and a wick;
4. a two-handled jug sealed with pitch;
5. a bone-white orb with a red flame mark;
6. a leather-strapped jar with an oil stain.

See [Assets](#assets).

### Scrolls

Spells written on scrolls, read aloud. A scroll is a use item like a potion (it is an entry of `POTIONS` with
`scroll: true`, slot `use`, and its own icon, `icon`): it stacks by kind in one pack cell, binds to a quick key, and
is used from the pack, the equipment overlay or its key (see [Actions](#actions)). Using one is **reading it**:
the scroll is used up, the hero speaks its incantation (`time` s, the weapon hand busy: no attacks; walking goes on),
it shows as the equipped item meanwhile (its quick key lit, the attack button showing it) and above the hero's head,
then its spell goes off and the weapon comes back. Keepers buy and sell it like a potion (a keeper sells one for 150 gold; value 75).

**Scrolls of travel** (`root: true`: the hero stands still while reading them; walking, attacking and other actions
wait) take the hero between the crypt and the surface. Their stacks: a scroll of return stacks only with others of
its depth (`stackOf(pot, depth)`; `makePotion('return', n, depth)` names it "Scroll of Return — Depth N").

- **The scroll of surface escape** (`POTIONS.escape`; the frost scroll's icon turned golden by a filter, `hue-rotate(195deg)
  saturate(1.6) brightness(1.15)`). Read in the crypt (on the surface it does nothing: "You are already under the open
  sky."). Reading takes **4 s** and nothing interrupts it but the hero's death. The incantation is *"Per umbras noctis
  aeternae, aperi mihi viam ad lucem, redde me superis!"* (Latin, "Through the shadows of the endless night, open for
  me the way to the light, give me back to those above!"); its three phrases rise over the hero's head one by one
  (`floatText`, every 4/3 s), the voice clip plays (`escape<voice>1.mp3`) over the cast sound's *Crystal riser*
  version (`castrise` with `k: 3`). While it is read, a column of pale gold light grows over the hero (wider and
  brighter, fading upward), a ring on the ground opens, and motes rise up the column.
  When the words end (`castScroll`): if the hero is at 0 life or below, **it dies at once** ("The last words die on
  your lips, and you with them, at depth N."; no save, the usual death). Otherwise (`surfaceEscape`) the
  conversation in progress is put aside, the market closes, the fires go out, the surface is built and the hero
  stands on the lawn before the crypt's door (as at the start). The scroll **becomes a scroll of return** to the
  depth it was read at (into the pack, onto a stack of that depth, or at the hero's feet if the pack is full). The
  log says "Light floods over you. You stand under the open sky, before the crypt's door." and "The scroll in your
  hand darkens: a scroll of return to depth N.", and the hero is saved.
- **The scroll of return** (`POTIONS.return`; the same icon turned violet, `hue-rotate(40deg) saturate(1.3)
  brightness(0.8)`). Read on the surface (in the crypt: "You are already below."). The same 4 s, standing still,
  death at the end if dying. The incantation is *"E luce in tenebras, redde me profundo, unde veni!"* ("From light
  into darkness, give me back to the deep, whence I came!"; clip `return<voice>1.mp3`, the cast sound's *Rising
  hum*, `k: 2`); a violet ring on the ground closes in while motes spiral down into it. Then (`returnTo`) the
  hero is at the scroll's depth, newly built (as on descending, but with no descend experience): "The ground
  swallows you. You return to depth N: <name>." The scroll is **used up**; the hero is saved.
- **Where they come from:** Garrick gives the hero a scroll of surface escape in their first meeting, and another
  whenever asked while the hero carries none (see [Dialogue](#dialogue)); every keeper sells them, one at a time,
  never sold out (see [Keepers of the Crypt](#keepers-of-the-crypt-the-market)). A keeper sells them for 60 gold each (both kinds; value 30).

Scrolls of frost are found in three places: the satchel on the surface holds 2 (see [The surface](#the-surface-depth-0)), the guardian's chest in a dragon's lair holds 3–5 scrolls of frost besides its loot (see [The dragon](#the-dragon)), and the chest on the lake room's shore holds 4 scrolls of frost (see
[Dungeon generation](#dungeon-generation)). Nothing else drops them.

**The scroll of frost** (`POTIONS.frost`, icon `frostscroll`: a frosted rolled parchment tied with a pale blue
ribbon and a snowflake wax seal). Reading takes 1.6 s; the incantation is *"Gelu, cuncta liga!"* (Latin, "Frost,
bind all things!": *gelu* frost, *cuncta* all things, *liga* bind), an AI voice in the hero's own voice (see
[Sound](#sound)). When the words end, a **blast of frost** goes off centred on the hero (`castFrost`; `FROST`):

- **The frost front** runs out from the hero over `0.9 + 0.07 × 11` ≈ 1.67 s, easing (`1 − (1 − u)³`): the radius
  is reached at `fd · (1 − ∛(1 − u))` (5 tiles after 0.3 s). A white flash at the hero (a light and an additive
  glow 5 tiles wide, fading in 0.5 s), the `frostcast` sound, and cold mist rising along the front over the water.
- **The blast wave shows the spell's reach** (the 5 tiles in which monsters freeze; the water freezes much
  farther, and there may be no water at all). Drawn additively after the lighting (`drawIceFx`): a glowing ring on
  the ground (three strokes: a wide soft blue glow, a narrower one, a thin white core) with a faint cold haze inside
  it, running out with the frost front and **stopping at 5 tiles**, so it reaches each monster just as it freezes;
  there it fades out over 0.5 s (gone 0.75 s after the blast). 56 ice shards (short white streaks) fly
  out with it, arcing up and landing along the same edge. The frost left on the stones around the hero
  (`floorFrostTex`: rime, 70 streaks and powder) spreads with the front up to that edge and stays until the ice
  has melted (18 s), fading during the thaw. A ragged ring of rime with crystals along it marks the edge **at 4
  tiles** (its own canvas, `ftex.ring`): it appears as the wave stops there and fades out over 0.8 s.
- **Monsters within 5 tiles** (plus their radius) freeze when the front reaches them (`freezeMonster`): the whole
  body fades to a pale icy blue over 0.15 s (a `color`-blend tint, `ICE_TINT` `#a9dcf7`, at 90 %, plus 22 % of it
  added for a frosty brightness), cold mist pours off it for 2.5 s, and it stops dead mid-step (a wraith mid-air,
  its reflection too): no moving, no attacking (a wind-up is cancelled), no sound. Hits still land. For its last
  0.75 s it shudders, then it thaws: the tint fades over 0.35 s. **How long** (`frostDur`), counted from when the
  front reaches it: 5 s (`FROST.monDur`) up to one level above the hero (a monster's level is its depth), 12 % less
  for each level beyond that (at least half); a champion 60 % of that, a guardian 40 %; then a fixed 1 s more for
  every monster (`FROST.monPlus`): 6 s, a champion 4 s, a guardian 3 s. The hero is never frozen.
- **Water within 11 tiles** freezes over for 23 s (`FROST.iceDur`; 18 s until v221, the extra 5 s all cracking). The ice is a patch (`map.iceS.patches`, at most
  3): a disc of radius 11 around where the hero stood, with a slightly wavy edge (sines of 5, 8, 13 and 29 cycles),
  clipped to the lake, at the water's level. It was worked out in `ice-prototype.html` (see Files), whose
  *frost front* freeze and *thaw* melt were picked.
  - **The look** (`iceTex`, drawn once): a pale blue tint (46 % to 30 % from the middle out), clouds of white rime
    and darker clear ice, frost ferns, strings of trapped bubbles; and the **blast scar** where the ice meets the
    shore nearest the hero (the blast came from the stones, so its centre is off the ice): heavy white rime along
    that edge, 110 frost streaks fanning out from the hero, frost powder, two broken pressure rings, 16 fractures
    running away from the hero. Each frame (`drawIce`, on its own layer over the water, clipped like the water):
    the deep water colour, the reflection at 42 % (smooth ice still mirrors), the texture; fresh ice white with
    rime that clears within about 2 s of the front passing (by how long ago it passed each radius); the running
    front as a bright rim with crystals feathering out ahead; and the rim of the ice, a thin light edge with a
    dark contact line on the water.
  - **Walking on it.** A water tile whose middle is on solid ice holds weight (`map.iceS.solid`, refreshed every
    frame; `blocked`): the hero and monsters walk and path across it. Someone on the ice stands at the water's
    level, 8 px lower (eased), with a shadow. Drops that land on the ice make no splash and no ripple: a tiny
    tick (`icetick`) and four beads skittering off. A fire bomb that lands on the ice shatters and its oil burns
    there (it sinks only in open water); fire does not melt the ice.
  - **Cracks** (the last 10 s, `FROST.warn`; 5 s until v221: they now spread at half the speed, to give the hero
    twice the time to get off the ice). They start under whoever stands on the ice (the hero or a monster that
    walks; not a wraith, which floats), else at the edge nearest the hero, with a loud crack. The network
    (`buildCracks`) is a Voronoi diagram of seeds set in rings around the start (about 0.75 tiles apart, jittered;
    only seeds near water), each cell clipped from its neighbours' half-planes; its edges are jagged polylines. The
    cracks run out along it as a branching tree (the shortest-path tree from the start, `crackTimes`: Dijkstra at
    a speed that cracks the far edge 1.8 s, `0.18 · warn`, before the melt; the spokes from the start pop at once); 30 % of the
    other edges crack 1.2–4.8 s later (`(0.6–2.4) · warn / 5`), the rest open only in the thaw. Someone stepping onto the cracking ice more
    than 1.1 tiles from every start starts new cracks under their feet (up to 12 starts). Each crack is a light
    line with a dark one beside it, thickening toward the melt, while the ice darkens (wetter) by up to 28 %.
    Clicks sound as cracks open (on 20 % of the frames that open any), now and then a deep ringing ping.
  - **The thaw** (2.4 s, `meltIce`): whoever is still on the ice **drowns**: the hero dies ("The ice gave way
    beneath you. You drowned at depth 8."), a monster dies with a splash, gives its experience and drops nothing
    (what it carried sinks); items and gold lying on the ice sink. The ice darkens, its cracks widen into channels
    of open water, up to 140 holes open and join (each a jagged circle growing from a random moment), the rim melts
    back, and the last 30 % fades it out. At most 3 ripples rise from the holes (ripple refraction is costly).
  - **Light.** The ice glows faintly (a light hole of up to 6 tiles at 22 %, at the edge nearest the hero, fading
    with the thaw).

## The dragon

A big boss made of parts (`todo.md` #17): the boss of **depth 13 and every 8th depth after it** (21, 29, 37, …;
`dragonAt`, `DRAGON_FROM`, `DRAGON_EVERY`), in a lair that takes the boss room's place (see [Dungeon
generation](#dungeon-generation)); the sandbox's [The dragon's lair](#sandbox) starts there. It is the crypt dragon painted for `dragon-prototype.html` (`art/characters/dragon/`;
the art: `assets/dragon.webp` and its layout `DRAGON_ART`, written into `index.html` by
`tools/dragon/build_assets.py`), and moves and attacks as the prototype's *Body leads* spine.

- **One monster with parts.** `makeDragon(x, y, th, d)` makes an entry for `G.monsters` (`type: 'dragon'`, `boss:
  true`, its own data `DRAGON` as `b`) that also has `parts`: 19 nodes (head, 5 neck, shoulders, 2 torso, hips, 9 tail;
  `DG_PROFILE`: radius and spacing in tiles, about 7.8 tiles from snout to tail tip). Each node is a circle on the
  floor (its collision and hit area) at a height `z`. The monster's own point (`x`, `y`) follows the middle of the
  torso, and its `r` is 0.72. **`near(m, x, y)`** gives the part nearest a point (an ordinary monster gives itself):
  the game's distance checks use it, so it is the dragon's nearest part that a sword reaches (`resolveSwing`, the
  attack walk, auto attack), an arrow strikes, a bow or a fire bomb is aimed at, and a frost blast reaches. A part
  struck flashes. A hit on the head deals ×1.5 (`DRAGON_HEAD`). A fire burns it when any part is in it (`inFire`).
- **Numbers** (`DRAGON`): life 110, armor 20, XP 900 base, scaled by depth like a boss (life ×`MON_BASE` ×
  `MON_SCALE`^(d−1) × the boss tier's 8; armor + 3 per depth + 4 × depth; XP ×1.17^(d−1); at depth 13: 4114 life,
  108 armor, 5922 XP); attacks before armor ×`MON_BASE`×`MON_SCALE`^(d−1): bite 16–24, breath 2.5–3.5 per 0.2 s, tail 11–16,
  wing buffet 5–8. Walks 1.9 tiles/s, turns at most 1.1 rad/s, stops 3.9 tiles (its middle) from the hero.
- **Asleep** until the hero comes within 4.5 tiles of any part or it is hit (any hit starts pursuit): it lies with
  its head low (24 px) and its tail curled, eyes dim. Waking, it roars (1.7 s: head up to 125 px, jaws open, wings
  half spread, the view shakes for 0.9 s: `G.shake`).
- **Moving** (`dgDrive`, `dgLayout`; as the prototype's *Body leads*): the torso turns toward the hero (2 × the angle
  off, at most 1.1 rad/s; 0.3× while attacking, not at all during a tail sweep) and walks forward at full speed × cos²
  of the angle off when farther than 3.9 + 0.4 tiles, backs off at 0.3× when much closer; the shoulders, middle and
  hips are kept clear of walls and blocking props (`dgKeepIn`), as are the head and the tail nodes. The heading `th`
  turns smoothly, but the torso lies straight along **`thd`, the heading snapped to the body sprite's 32 directions**
  (`dgSnap`, `DG_DIRS`: π/4 + `di` × π/16, `di` 0–31, 0 facing south on screen; it moves on to the nearest direction
  only when the heading is more than π/32 + 0.03 rad off, so it doesn't flicker at a boundary), so the neck and the tail join the
  painted body where the painting has them, never off its ends; when it snaps, the neck's angle `na` is turned back by
  the same amount, so the head stays where it was. The neck curves
  from the shoulders toward the hero (within ±1.3 rad of `thd`), the head turns to face it (±0.9 rad off the
  neck), and the tail is a drag chain with a slow sway. It never chases out of sight or gives up: it is a boss in its
  lair. It pushes the hero out of every part (`moveEnt`, so not into walls); other monsters don't push it.
- **Attacks** (`dgDecide`, when its cooldown of 1.1–2.4 s has run out): a **tail sweep** when the hero is behind it
  (more than 1.8 rad off its heading) within 1.8 tiles of the tail (the tail whips toward the hero's side between
  0.32 and 0.62 s; a tail node touching the hero hits once and throws it 2.2 tiles); else a **bite** when the hero is
  within 1.05 tiles of the head (rears, lunges, the jaws snap at 0.6 s: a hit within 0.75 tiles of the snout); else,
  half the time, **fire breath** when the hero is ahead (within 0.9 rad), its middle within 7.5 tiles and the head
  within 5.5 tiles with a clear line (from 0.5 to 1.95 s a 5.2-tile cone of flame, ±0.33 rad and a little wider up
  close, sweeps across the hero: a hit every 0.2 s inside it, and the hero burns on for `FIRE.after` s, as after a
  fire); else, 40 % of the time within 4.6 tiles, a **wing buffet** (two wingbeats; each downstroke within 4.4 tiles
  hits and throws the hero back 0.6 + up to 2.4 tiles, raising dust). A throw (`h.kb`) moves the hero over 0.3 s with
  `moveEnt` and cancels its walk and attack.
- **Legs** (`dgLegs`, `DG_LEG`): four, each with a foot planted on the floor (`m.legs`: front or hind, side, foot,
  step). A foot stays put until it is 0.5 tiles (`step`, × size) from its home: beside the shoulders' or hips' node
  (r × 1.05 out from the spine, 0.2 tiles ahead for the front legs, 0.06 for the hind ones) plus 0.28 × the speed
  ahead along the heading (`dgLegFrame`, from the snapped torso). Then it steps there in a 0.32 s eased arc, lifted
  16 px at the top, while the other diagonal pair isn't stepping (front left with hind right, front right with hind
  left); a foot 2.4 steps behind steps anyway, and one 0.35 steps off steps with its partner. A foot more than 6
  steps away (the game moved the dragon) is put home. So the feet never slide, whatever the speed, the turning or
  a stop. Frozen or dead, no new steps start. Each leg is two bones (44 and 42 px) from the hip (r × 0.7 out from the
  node, R × 0.25 below its centre) to the top of the foot's ankle (16 px above the foot), the joint placed by
  two-bone IK in 3D and bent back for the front legs (elbows), forward for the hind legs (knees), both a little
  outward and up.
- **Frozen** by a scroll of frost (`frozenTick`, a boss's shorter freeze) it holds still; it has no ice tint yet
  (TODO).
- **Death**: its nodes sink to the floor one after another from the tail tip to the head (0.12 s apart, 0.55 s each),
  the body darkens, the eyes go out, and the guardian's chest unseals. It stays where it fell (slain dragons are never
  removed from `G.monsters`).
- **Its hoard spills** (`dragonLoot`, `DRAGON_LOOT`), never thinned by `LOOT`: 6 items of the boss's loot depth + 1
  (depth + 4) with a boost of 0.6, the first 3 rare and each of the others rare or magic (even odds), dropped along its
  body from the head to the middle of the tail; 5 gold piles of 60–110 × depth each, on the hoard; 4 potions (as any
  monster's potion drop: 15 % iron skin); a stack of 3 fire bombs. The log says *"… is slain! Its hoard spills across
  the floor, and the guardian's chest unseals."* (The guardian's chest gives its own loot as for any boss, and in a
  lair also a stack of 3–5 scrolls of frost: *"Among the treasure lies a bundle of scrolls, cold to the touch."*)
- **Drawing** (`dragonDrawables`, entries of kind 7 in render's depth-sorted list, each with its own key `x + y`):
  the body without its lower legs as one sprite at the torso's middle (`dgBody`: 32 directions, `di`; 0–16 painted,
  17–31 the painting of 32 − `di` mirrored; it rises and falls with the breathing and sinks when it dies), each leg
  (`dgLeg`, its key halfway from its hip to its foot, so the far legs go behind the body and the near ones in front)
  as its painted foot (8 directions, the nearest to the body's, at the foot's ground point, lifted while stepping), then
  the painted upper bone from the hip to the knee and the lower bone from the knee to the ankle (`dgBone`: each
  upright piece rotated onto its two joints on screen and stretched to their distance, so it foreshortens), the head as a
  sprite per direction of its facing, mouth open while the jaw is over half open, the neck and tail nodes as spheres
  and bands filled with the scale texture (scaled with each node; the bands' turned along the spine; between two
  neck or tail nodes one more bead is drawn, `DG_RIBS` 2 per gap, halfway in place, height and size, for a ribbed
  look: drawing only, the nodes that are hit, collide and sweep stay 19; `dgBeads`). Every bead (not near the head or
  the tail tip) has a bone spike. Along the neck and along the tail each bead lies under its neighbour on the body's
  side, whatever their depth order: each node's drawable draws its beads by depth, and a bead drawn after that
  neighbour redraws the neighbour (with its spike) over itself, clipped to its own circle, so where the chain turns
  and the depth order flips no bead shows its whole rim and shaded like
  the painted leg bones (`dgSheen`, `DG_SHEEN`, `DG_SHINE`): the lit upper-left side's scales glint (white in
  `soft-light`, which lifts the light scale tops more than the dark gaps, plus a faint cool `screen` shine), and the
  far side and the rim fall into shadow (up to 60 % black), the tail
  club at the tip, and each of the 4 panels of each wing as the flat painted wing mapped onto it triangle by triangle
  (folded at rest, spread and flapped by its attacks). A hit or the hover brightens a part (the body and the legs
together); dying, the body and the legs darken (`dgSprite` darkens a piece on a small canvas of its own, so only
the piece darkens). Its shadow: every part's
  soft ellipse, a small one under each foot (and the spread wings) into one mask, drawn at 45 % (`dragonShadows`), right after the floor-level
  things; the breath's flames are drawn additively after the sorted list (`dragonFire`). Hover and click boxes: each
  node's circle at its height. Its life shows in the target panel, not as a bar over it. The art loads only when
  needed (`loadDragonArt`).
- **Arriving**: descending to a dragon depth logs *"Somewhere in the dark, something vast is breathing."* Its art
  starts loading when a level of a dragon depth or the depth before it is built.
- **The hoard**: a level's `map.hoard` (`{ x, y, r }`) is drawn on the floor (`drawHoard`, baked once): a golden
  glow and about 900 coins and 7 goblets in an ellipse of radius `r` tiles. A level with a hoard doesn't draw the
  boss room's rune circle.
- **Camera**: while it is awake, alive and within 18 tiles of the hero, the view zooms out to ×0.7 of the player's
  zoom (`G.fightZ`, eased; `zoomNow()` is the zoom drawing and clicks use), and back afterwards.
- **Sounds** (synthesised): `roar` (also when it dies), `dbite`, `dbreath`, `flap`, `dtail`. **Music**: its lair
  is a boss room, so the choir combat track plays there while it lives (`demonLevel` counts a dragon).

## Keepers of the Crypt (the market)

On every third depth (3, 6, 9, …) a **Keeper of the Crypt**, a living human merchant, keeps a stall in a quiet room of
its own. It is an NPC: it never fights and nothing attacks it. Hovering shows its name; clicking it walks the hero up
to it and opens the **market** (`openMarket`). If the story has a conversation for the keeper (ids `aldric`,
`borin`, `mirela`, `tobias`; see [Dialogue](#dialogue)), the click starts that instead (the hero walks all the way
up to it first), and the conversation can open the market (`market()`); a keeper can also start talking by itself. The
constants are `KEEPER` in the code.

- **The four keepers** (`KEEPERS`), one drawn at random for each stall (`look`):
  - **Aldric the Wanderer**, a travelling merchant in a green fur-trimmed cloak with a lantern: "Long road down here,
    friend. Let us trade."
  - **Borin the Smith**, stout, in a leather apron with a hammer and tongs: "Steel for steel. What have you got?"
  - **Mirela the Peddler**, in a blue hooded cloak with a basket of potions: "Potions, trinkets, a little luck. Come
    and look."
  - **Old Tobias**, a scholar with spectacles and a satchel of scrolls: "Ah, a customer! Rare finds for rare folk."
- **The stall** (`furnishKeeper` in `buildLevel`):
  - the keeper stands on a round red rug, on the free tile nearest the room's middle that the camera sees, and
    blocks it (until it walks, see below);
  - on the north-east and north-west sides, each only where it fits: a trestle table with wares (as near the keeper as
    possible), a weapon rack, a shelf of potions, an open chest of trinkets, crates and sacks, a barrel of swords,
    and two lanterns on posts;
  - all furnishings are decor, not interactive. The keeper (light radius 3.4 tiles) and the lanterns (2.6) light the
    room.
- **The keeper walks** (`updateKeeper`, `drawKeeper`): each keeper has an 8-direction walk cycle (`keeper1`–
  `keeper4` in `META.characters`; see [Walk cycles](#walk-cycles-hero-skeleton-ghoul)), drawn at the hero's size
  (`KEEPER.scale` 1) with a character's shadow and depth-sorted like one (by its position `fx + fy`).
  - It **always faces the hero** (`setDir`, the same 8 screen sectors as the characters), standing on its idle
    frame.
  - **It walks up to the hero once:** the first time the hero is inside its room (the room's rectangle), the
    keeper walks straight toward the hero at 1.6 tiles/s (`KEEPER.speed`; walk frames advance with distance, `fpt`
    5, Old Tobias 5.5) and stops 1.4 tiles from the hero (`KEEPER.meet`). It also stops where its next step would
    leave its room (0.35 tiles in from the edge), run into a wall or a blocking prop, or after 8 s
    (`KEEPER.walkMax`). From then on it stays where it stopped (`state` `wait` → `come` → `done`) and only turns
    to keep facing the hero; it never follows the hero and never leaves its room. The one exception: when the story
    has it hail the hero with `walkUp` (see [Dialogue](#dialogue)), it comes over again (`done` → `come`) the
    same way.
  - Its tile doesn't block while it walks; where it stops it blocks again (unless the hero stands on that tile).
    Its tile (`x`, `y`) follows its position, so the market's reach (3 tiles), its light (3.4 tiles) and the
    walk-up click all use where it is now. The keeper's look switch in the sandbox changes the walking sprite too.
  - The market's portrait still uses the standing sprite (`keeper1`–`keeper4` in `META.props`).
- **The market screen** (`#market`, styled like the equipment overlay; it scales down to fit like it). The world
  doesn't pause. It closes with `Esc`, the ✕ button, opening the equipment, or by walking more than 3 tiles from the
  keeper (`KEEPER.reach`). It shows:
  - the keeper's portrait (its sprite's upper part), name and greeting, and the hero's gold;
  - **Wishes**, **Services**, **For sale** and **Your pack** (described below);
  - a **detail pane**: a click on any item (for sale, in the pack, or a wish's offer) shows its stats, its value
    and what can be done with it.
- **Wishes** (`KEEPER.wishes`, 2 per keeper, `makeWish`): something the keeper wants, and the item it gives for it.
  - **What it wants:** a piece of gear of a kind ("any helm", "any axe", …; from depth 6 sometimes "magic or rare
    gloves" and the like), 2–3 health potions, or 2–3 fire bombs. A keeper never wants the same kind twice.
  - **What it offers:** always a magic item of depth + 3, or a rare one (25 %) where depth + 3 allows rares. It is
    rolled when the level is built, so you can see it before trading.
  - **Trading:** the **Trade** button gives the least valuable matching item in the pack (gear), or that many from
    a stack, for the offered item. It goes into the pack, or onto the floor if the pack is full. The wish is then
    done. Equipped items never count.
- **For sale** (`KEEPER.stock`, 4–6 items, `makeMarket`): gear of depth + 3 (`KEEPER.plus`) rolled like loot with a
  0.25 rarity boost, so mostly common items, with magic and rare ones if you're lucky. Buying costs the keeper's
  price (twice the item's value; less the keeper's story discount, if any: see [Dialogue](#dialogue)) and needs a free pack cell. A
  bought item's cell stays empty.
- **Scrolls of surface escape, always** (the first stock cell; `endless`): bought one at a time for 60 gold (less
  the discount), onto the pack's stack or into a free cell; the cell never empties (its tooltip says "The keeper
  has plenty."). See [Scrolls](#scrolls).
- **Your pack** shows every pack item with its sell price. Selling gives `KEEPER.sell` (25 %) of the keeper's price (half the value), for
  one at a time from a stack (or the whole stack), and clears quick keys bound to a sold item.
- **Services:** **heal** to full life for `1 + 0.15 × depth` gold per missing life point (1.45 at depth 3, 1.9 at
  depth 6).
- **Prices and values** (`keeperPrice`, `itemValue`). A keeper sells for 4 × what it pays; an item's **value** is
  the middle of that spread (since v283; before, the value was the keeper's price): half the keeper's price and
  twice what a keeper pays (a Short Sword: sold for 62, value 31, bought for 16). The keeper's price:
  - an item type unlocking at depth L costs `12 × L² + 50` (a Short Sword 62, a Broadsword 350, a War Bow 2750);
  - rings and amulets count as L = 3 + 3 × their affix tier;
  - magic items cost × 2.5 and rare ones × 5, plus 15 % per affix tier above 1;
  - potions, scrolls and fire bombs have fixed prices per piece: health 40, iron skin 60, scroll of frost 150, fire bomb 50.

  For comparison, a level holds about 250 × depth gold (100 at depth 1, 370 at 3, 1300 at 6, 2400 at 9), so a hero
  reaches the first keeper with about 500 gold.
- Nothing about the market is saved: a keeper's stock and wishes belong to its level.

## Dialogue

Characters talk to the hero through **conversations**: lines, choices that depend on what the hero has done and
carries, and effects that change the game. Each story has two files, which relate the way this README relates to
the code:

- **`story/<name>.md`, the description:** free writing, by the author, about who the characters are, what they say
  and why, and what follows from it. It can be as detailed as a scene needs: lines word for word where the words
  matter, a sentence ("Tobias greets the hero.") where they don't, and, where a scene's logic is intricate, a
  description of it in technical terms (a state machine, the values it keeps). It has no fixed form and isn't read
  by any program.
- **`story/<name>.js`, the dialogue:** what the game plays, every line, condition and effect, in the format below.
  It is written from the description with judgement: lines given word for word are kept exactly, scenes only
  summarised are written out, the state the conditions need is named. When the description changes, the dialogue
  is **updated in place** (lines already written stay as they are unless the change touches them), and a change
  asked for directly ("make Tobias ruder") goes into both files, each at its own level of detail. Lines written for
  a summarised scene are not copied back into the description. Tools that show a dialogue (a graph of its nodes,
  say) can be built on this file.

There are two stories: `story` (`story/story.md` and `story/story.js`), the game's own, which so far has one
character, **Garrick the Hunter** by the crypt's door on the surface (below), and `demo` (`story/demo.md` and
`story/demo.js`), a worked example of every feature written at mixed levels of detail, played in the sandbox's
**Dialogue** scenario (see [Sandbox](#sandbox)). The game's story is **voiced**, the hero's side too (see
[Voice-over](#voice-over)); the demo isn't.

**Garrick the Hunter** (`garrick`, the cast's hunter sheet) stands on the lawn 5 tiles east of the crypt's door
(`SURF.npcs`, world tile (20, 19)) and wanders about there. The first time the hero comes within 5 tiles he calls
out and walks over: a warning about the crypt, then questions the hero can ask in any order (what is down there,
whether he has been inside, advice: all vague hints of the undead, the dragon and the keepers), help (**one health
potion**, once: `N.potion`; asked again he has none to spare) and goodbye. In the first meeting, after the warning, he gives the hero a **scroll of surface escape**
(`give('escape', 1)`, `N.scroll`; "Read it aloud down there, and it'll carry you back up into the light. … Don't
leave it till you're bleeding out."), and later the hero can ask *"Do you have another of those scrolls?"*
whenever it carries neither a scroll of surface escape nor a scroll of return: he gives another, as often as asked,
and mentions that the keepers sell them. Later conversations wait for a click.
He calls the hero "traveller", never by name, so every line can be voiced.

### Dialogue files

- Each `story/*.js` file adds its story to `STORIES` (`var STORIES = STORIES || {}; STORIES.demo = { chars, convs }`).
  `index.html` loads `story/story.js`, `story/demo.js` and the voice index `story/story.voices.js` with
  `<script src>` before its own script and plays
  `STORIES.story` (`STORY`). Without the files (or with an empty story) nothing changes in the game. The sandbox's
  Dialogue scenario switches `STORY` to `STORIES.demo`; every other scenario and **Normal game** switch it back.
- Conditions, effects and `{…}` text are **JavaScript in strings**; when the game loads, `storyPrep` turns them into
  functions of the scope (below) and the items into the runtime's own form. JavaScript that doesn't parse is
  logged and counts as false (as empty for an effect).
- **`node tools/story/check.js`** (from the game folder) checks every dialogue file and changes nothing: each item
  is one of the forms below, keys are known, speakers and `who` are known characters, jump targets exist, every
  node is jumped to, and the JavaScript parses. Each mistake is listed with its file and place (conversation, node,
  item number). **Run it after every change to a dialogue file.**

### The format

```js
var STORIES = STORIES || {};
STORIES.demo = {
  chars: {                                    // characters, by id: settings and their own reactions
    tobias: { name: 'Old Tobias', hail: 4, walkUp: true, nodes: {
      '@leave': [ { say: 'tobias', text: 'Walking off in the middle of a sentence. Charming.' } ],
      '@back':  [ { say: 'tobias', text: 'Back, are you? Good. Where was I…' } ],
    } },
  },
  convs: [                                    // conversations, in order (the order breaks priority ties)
    { id: 'tobias-again', who: 'tobias', when: "met('tobias')", repeat: true, hail: 0, nodes: {
      start: [
        { say: 'tobias', text: 'Back for more, {name}?' },
        { say: 'tobias', if: 'N.discount', text: 'My offer stands: ten percent off everything.' },
        { choose: [
          { text: 'Show me your wares.', do: 'market()' },
          { text: 'Surely an old friend gets a better price? (100 gold)', if: 'gold >= 100 && !N.discount', to: 'bribe' },
          { text: 'Nothing. Goodbye.', to: 'end' },
        ] },
      ],
      bribe: [
        { do: 'gold -= 100; N.discount = 0.2' },
        { say: 'tobias', text: "For an old friend? Twenty percent. Don't tell the others." },
      ],
    } },
  ],
};
```

A **node** is a named list of items; a conversation starts at `start`, and `@leave` and `@back` are the reactions
to walking away and coming back (a conversation's own, else its character's). The **items**:

| Item | Meaning |
|---|---|
| `{ say: who, text }` | A line. `who` is a character's id or `'hero'`. An optional `act` is the line's acting direction for its voice clip (see [Voice-over](#voice-over)); the game doesn't use it. |
| `{ choose: [ { text, if, do, to, act }, … ] }` | A set of choices (`act`: the hero's acting direction for the choice's clip). `do` runs when it is picked, `to` jumps; without a `to` the conversation goes on after the choices. A line right before a set of choices shows with them. |
| `{ do: code }` | An effect: JavaScript run when the conversation reaches it. |
| `{ go: target }` | A jump: a node of this conversation, another conversation's id (it continues there), or `'end'`. |

Any item (and any choice) can have a **condition**, `if: expression`: it is skipped (a choice isn't offered) when the
expression is false. **Text** can hold `{expression}`: `{name}` is the hero's name, `{depth}` the depth, `{N.price}`
anything else (`\\{` in the string is a plain brace).

**Character settings** (`chars.<id>`): the character's defaults. `hail` and `walkUp` are usually set per
conversation too, so that, say, a first meeting is hailed and later ones wait for a click.
- `name:` the name shown (default: the character's game name: a keeper's name, a monster's own name such as
  *Blighted Skeleton Warrior*, else the id);
- `sprite:` the sheet its portrait is cut from (default: the sheet it is drawn with);
- `hail:` a distance N: it **hails** the hero, starting a conversation itself, when the hero comes within N tiles
  and in its sight. 0 (the default): it waits for a click;
- `walkUp: true`: when it hails, it **walks up** to the hero (to 1.4 tiles, `DLG_T.meet`) while it talks, once:
  where it first arrives it stays, so it never follows a hero who walks away (story NPCs and keepers; a monster
  stays where it is);
- `wander: true`: a story NPC **walks about** when it isn't talking: walks of up to 5 s at 0.7 tiles/s to a spot
  within 3 tiles of where it was placed (inside its room, if it has one), with pauses of 2–6 s between them
  (`DLG_T.wander`). Without it, it stands where it is;
- `leave:` how far the hero can move off before it counts as walking away (1.2 tiles; see below);
- `nodes:` its own `@leave` and `@back` (the only nodes a character has).

Besides these, each kind of character has its own ways, which aren't settings: a keeper always faces the hero and
walks up to the hero once, the first time the hero is in its room (see
[Keepers of the Crypt](#keepers-of-the-crypt-the-market)); a monster follows its own monster behaviour (asleep,
pursuing, …).

**Conversation settings:**
- `id:` its name (required): for jumps, `seen()` and the sandbox's info bar;
- `who:` the character it belongs to (required);
- `when:` an expression: it can only start while this holds;
- `priority:` a number (default 0): of the conversations that can start, the highest priority plays, then the first
  in the list;
- `repeat: true`: it can play again (without it a conversation plays once);
- `hail:`, `walkUp:` like the character's, for this conversation only (they override the character's);
- `nodes:` `start`, any named nodes, and optionally its own `@leave` and `@back`.

**Voices** (`voices`, optional): the voice each speaker's lines are spoken in, `{ voice, style, speed }` (an
OpenAI speech voice, a delivery style, a speed), the hero's as `hero: { m: {…}, f: {…} }`, one per hero voice. See
[Voice-over](#voice-over).

**Who is who.** A game entity answers to the first of its story ids that the story uses:
- the Keepers of the Crypt: `aldric`, `borin`, `mirela`, `tobias`;
- story NPCs (objects of type `npc`: Garrick on the surface, placed from `SURF.npcs` with the crypt's super tile;
  Vesper in the sandbox): their own `char` id. They are drawn, shadowed
  and depth-sorted like a keeper (`drawKeeper`, with their own sheet `sheet` at its scale), block their tile, and
  show their name on hover;
- monsters: their own `storyId` if one is set, then `boss` (any boss) or `champion` (any champion), then the type
  (`skeleton`, `ghoul`, `spider`, `wraith`, `demon`).

A character needs an entry in `chars` only for settings or its own reactions (the checker knows the game's ids).

### The scope: what conditions and effects can use

The expressions are JavaScript, run with these names in reach (`storyScope`):

| Name | What it is |
|---|---|
| `P` | The **hero's property bag**: any values the story sets (`P.heardOfDragon = true`) and reads. |
| `N` | This character's bag, kept with the hero (`N.discount`, `N.warned`): what it remembers about the hero. |
| `name`, `npcName`, `depth`, `lvl`, `life` | The hero's name, the character's name, the depth, the hero's level, its life as a fraction (0–1). |
| `gold` | The hero's gold; it can be set (`gold -= 100`, never below 0). Setting it queues the hands giving (or taking) the difference, shown in the attack button (see [Actions](#actions)). |
| `has(item, n = 1)`, `count(item)` | Whether the hero carries an item, how many. `item`: a potion or scroll (`health`, `ironskin`, `frost`), `firebomb`, or a gear base (`shortsword`, `ironhelm`, …; equipped ones count). |
| `give(item, n = 1)`, `take(item, n = 1)` | Give items (into the pack, onto the floor if it is full; logged) or take them (`take` returns how many it took). Each queues the hands taking (or giving) it, with the pick-up sound, shown in the attack button (see [Actions](#actions)). |
| `met(id)`, `seen(convId)` | How many conversations the hero has had with a character (default: this one), how often a conversation played. A conversation counts once it ends or is put aside. |
| `heal()`, `xp(n)`, `log(text, color)`, `sound(name)` | Full life, experience, a log line, a sound effect. |
| `market()` | End the conversation and open this keeper's market. |
| `attack()` | This character, a monster, attacks (wakes and pursues the hero). |
| `skill(kind)`, `canTrain(kind, tl)`, `train(kind, tl)`, `fee(kind)` | Weapon mastery (see [Weapon mastery](#weapon-mastery)): the hero's level with a kind of weapon (`bow`, `sword`, … 0 = Novice); whether a teacher of level `tl` can train it one level now; train it (false if not); a paid teacher's fee for its next level (`MASTERY.fee`). |
| `armed`, `hurt`, `healFee` | The healer (since v276): the hero holds a weapon (any, knuckles and fire bombs included); the hero's life isn't full; his fee for the missing life (`HEALER.perLife` a point, at least 1). |
| `end()` | End the conversation. |
| `hero`, `npc`, `G` | The hero, the character's game entity, the whole game state: anything else, at your own risk. |

An expression that throws logs "Story error in <conversation>: …" (and the console has the details); a condition
that throws counts as false.

**Consequences in the game so far:** gold, items, life and experience (above); a monster's `attack()`; and a
keeper's **discount**: its `N.discount` (0–0.9) lowers its prices (`buyPrice`), and the market shows "· 10 % off"
next to the gold. More hooks are added as the story needs them.

### How a conversation plays

- **One at a time** (`DLG.c`). **The game keeps running**: monsters move, fires burn, the hero walks.
- **Starting:** a character **hails** the hero with its first conversation that can start and hails (by `when`,
  `repeat` and priority, leaving out those with `hail` 0) when the hero comes within that conversation's `hail`
  distance and in its line of sight (`updateDialogue` looks at the keepers, story NPCs and the monsters within 14
  tiles); with `walkUp` it walks over as it talks. A **click** on a character walks the hero all the way up to it
  (the next tile), then picks up a conversation put aside with it, or starts any conversation it has. A click on a keeper with nothing to say opens the market, as before. After a
  conversation ends (or is put aside) its character waits 6 s before starting one of its own again (`DLG_T.cool`).
- **Lines** appear letter by letter (55 a second, `DLG_T.cps`) and stay `1.6 s + 0.045 s × letters` (at most 7 s)
  after that, then the conversation goes on by itself. A click on the panel shows the whole line at once; a second
  click moves on. A line followed by choices shows them together, once the line is fully shown; the choices wait
  for a click (numbers 1–9 are the quick keys, so choices are clicked or tapped). The chosen text goes into the
  history as the hero's line.
- **Facing:** while a conversation plays, the hero turns to face the character whenever it stands (not walking,
  attacking or thrown back), and the character turns to face the hero whenever it isn't walking (`dlgFace`). A
  story NPC stops wandering while it talks.
- **Walking away** is measured from the closest the hero has been to the character during the conversation
  (`c.near`; the character walking up counts too): up to half of `leave` farther the conversation goes on
  normally, then the panel dims, and more than `leave` (1.2 tiles) farther the character **reacts**: its `@leave` node plays (the
  conversation's own, else the character's). It can complain, call out a fact it didn't get to tell, offer a
  discount, or change the bags. When the reaction ends, the conversation is **put aside** where it stopped:
  `hero.story.susp[id] = { conv, node, i, hist }`, the line or choices that were showing and the history so far. A
  reaction that jumps (`→ node`) goes on talking instead; it then stops quietly if the hero goes `leave × 1.6`
  beyond the closest point. `→ end` in a reaction ends the conversation for good. Without a `@leave` node the conversation
  is put aside quietly.
- **Coming back:** the next time the conversation is picked up (the character hails the hero again, or the hero
  clicks it), its `@back` node plays first ("Back, are you? Where was I…"), then the line or choices
  that were showing come again and it goes on. The history is kept. Except **an answer a check chose** (since
  v276): put aside in a reply that a conditional jump (`→ node if …`) led to, and before the next choice, it comes
  back at that check (the first of the conditional jumps in a row there; `c.check`, `dlgSuspend`), so the check is
  made again: Garrick's "not yet" to a bow lesson isn't repeated after the hero has gone and fought, he teaches.
  Nothing before the check (a lesson's fee) is done twice.
- **The end:** when a conversation runs out of lines (or jumps to `end`, or `end()` / `market()`), the panel fades
  out quickly (0.15 s, `DLG_T.fade`; so does a conversation put aside). The hero's death, the character's (a slain monster) or its disappearance end it at once. Going down
  the stairs puts it aside quietly.

### Voice-over

A line is spoken aloud when the story has a clip for it: characters' lines, and the hero's lines and **choices**
(the hero's side) in the hero's voice. Lines with `{…}` in them change with the game and aren't voiced, which is
also why voiced characters never use the hero's name.

- **Making the clips:** `node tools/story/voice.js` collects every line of a speaker with a voice (`voices` in the
  dialogue file) and hands them to the repo's **voice-over skill** (`.claude/skills/voice-over/`, its
  `tools/make_voices.py`, which has the general workflow and learnings). Without options it lists the clips that
  are missing, with the cost. `node tools/story/voice.js --go --tts <openai_media.py>` makes them with OpenAI's
  speech model (`gpt-4o-mini-tts`, about $0.015 a minute, roughly $0.001 a line, through
  the ai-media-generation skill's script, which holds its own key), each hero line once per hero voice (`m`, `f`),
  cuts the silence around the voice (`ffmpeg silenceremove`: 0.05 s before, 0.15 s after; a clip that comes back
  nearly silent is made again, up to 3 times), saves it mono at 64 kbit/s as
  `assets/voice/<story>/<speaker>-<hash>.mp3`, removes clips no line uses any more, and writes the index
  `story/<story>.voices.js` (`VOICE_CLIPS["speaker|text"] = [file, seconds]`; the hero's speaker is `hero:m` or
  `hero:f`). The hash covers the voice, style, speed and text, so **after changing a line or a voice, run it
  again**: the new line gets its clip and the old one goes. `--verify --stt <google_media.py>` also transcribes
  the new clips and flags any whose words differ; `--index-only` only rewrites the index.
- **Playing:** a line with a clip plays it on the voices bus (the **Voices** slider, with the incantations' reverb)
  0.25 s after it appears (`voicePlay`; `VOICE_T`), and stays up at least until 0.6 s after the clip ends;
  choices under it appear once it is spoken. A **voiced choice** is first said by the hero, shown as the current
  line while it plays, then the conversation goes on. The hero's voice is its look's (`HERO_VOICE`: `m` or `f`).
  One clip plays at a time: the next line, a click that moves on, walking away (before the reaction) and putting
  the conversation aside stop it with a 0.12 s fade. The clips of a character and the hero load when a
  conversation with it starts (`voicePreload`; decoded once, `VOICE_BUF`); one still loading 0.8 s after its line
  appears is skipped.
- **The voices** (`STORIES.story.voices`): Garrick is `ash`, the hero `echo` (male) or `shimmer` (female), each with
  a brief that asks for a performance, not a narration ("You are voice-acting Garrick, a weathered hunter in his
  fifties … rural northern English accent … you are talking to a young traveller standing right in front of you … Act
  it like a scene in a film: real feeling, natural pauses and breaths, emphasis, changes of pace and volume"; the hero:
  "a young male / female adventurer … talking to an old hunter at the mouth of a haunted crypt … curiosity and nerves
  held in check, a hint of bravado"). **Every line has its own direction**, `act` on the line or choice (e.g. "Hushed,
  close to a whisper, real fear remembered; let 'Something big' hang"), which `voice.js` adds to the speaker's brief
  as "In this line: …". The first takes (2026-11-24, one plain style per speaker) sounded flat, like narration; the
  acted ones replaced them in v194 after a side-by-side listen. Garrick's 32 clips (18 his, 7 hero lines × 2 voices)
  cost about $0.035 (2026-11-30); all were checked by transcribing them.

### The panel

`#dlg`, above the quick bar (on narrow screens just above the bottom HUD), is light on purpose: a thin gold border
on a half-transparent dark background, 520 px wide at most, so the game stays in view. It holds:
- the **portrait** of whoever speaks (56 px): the head and shoulders cut from the first idle frame of its sheet
  facing south (the top 55 % of the figure's drawn pixels, found once per sheet, `dlgPortrait`); the hero's own when
  the hero speaks;
- the **history**: the earlier lines, small and dim, with the speaker's name (two lines show, fading at the top;
  it scrolls back to the start of the conversation);
- the **speaker's name** (gold, or pale blue for the hero) and the **current line**, appearing as it is spoken
  (the rest of the line already takes its space, so the panel doesn't jump);
- the **choices**, numbered, highlighted under the pointer.

### Saving

The hero carries its story (`hero.story`, one of the saved fields: see [Saving](#saving)): `{ P, N: { id: bag },
seen: { convId: n }, met: { id: n }, susp: { id: … } }`. Like everything else it is saved on arrival at each new
depth, so a reload goes back to the story as it was then. Exported heroes carry it.

## Equipment overlay

Opened with `I` / `C` / `Tab` or the **Equipment** button (the grid square at the end of the quick-key bar), closed with the same keys, `Esc`, the button,
or the **✕** in its header (for touch screens). Its header also has **Exit**, back to the title screen (see Saving). It is a partly transparent dark panel
(`rgba(16, 11, 14, 0.78)`); **the game keeps running underneath** and can still be played around it.
If it doesn't fit the screen it is scaled down to fit (see HUD, Phones).

- **Paper doll:** eight slots around an animated portrait of the hero walking (12 frames/s) and slowly
  turning through all eight directions, drawn 128 px tall with the frame's aspect ratio kept.
- **Inventory:** 6 × 5 grid (30 items). Potion stacks sit in it like any item, with their count.
- **Clicking items** (an equipped item, a pack item, or a quick key in the overlay), with any pointer:
  - **a click or tap opens the action box:** the item's tooltip, without the mouse hints, placed centred on the
    element, below it if it fits, otherwise above it, with buttons: **Equip** (pack item) or **Use** (pack
    potion), **Drop** (pack item), **Unequip** (equipped item), **Equip** / **Use** and **Clear key** (bound
    quick key), always **Close**, and for weapons and potions a **Quick key: 1–0** row to bind it. For a pack item
    the comparison (see *Comparing* below) comes last, below the buttons. A button acts
    and closes the box; a click or tap anywhere outside it also closes it. While the box is open, hovering other
    items doesn't show their tooltips.
  - **a mouse double-click acts without the box:** queues equipping a pack item (or using a potion), unequipping
    an equipped item, or using a quick key (see [Actions](#actions)); the box's **Equip** / **Use** /
    **Unequip** buttons queue the same way. The first click of the double-click
    opens the action box, and the second closes it. (On touch screens a tap always opens the box.)
  - Equipping swaps the previously equipped item into the same cell. Rings fill an empty ring slot first,
    otherwise they replace ring 1. Unequipping needs a free pack cell.
  - Right-click (or `Shift` + click) a pack item to drop it on the floor (this also clears its quick key), or a
    quick key to clear it; these act at once, without the box.
  - These are captured on the overlay before the elements' own click handlers. The last pointer type is tracked
    on every `pointerdown`; hover handlers ignore touch input (emulated mouse events would otherwise show, move
    or hide the tooltip). The HUD hotbar is not part of the overlay and still acts on a click or tap (see *HUD taps* under Controls).
- **Tooltips** (on mouse hover): name in rarity colour, type, damage and attacks per second or
  armor, and every bonus. For pack items the comparison follows (see *Comparing* below), then the hint line. A potion's tooltip shows its name in its colour, "Potion ·
  instant use", its effect and the stack count. A hint line lists the mouse actions.
- **Item value** (since v282, `valueLine`; in the tooltip and the action box of pack and equipped items, not on
  the HUD's quick keys): "Value *N* gold · a keeper sells for *P*, pays *M*": the item's value (`itemValue`, the
  middle of the keepers' spread since v283), what a keeper sells it for (`keeperPrice`, twice the value) and what a
  keeper buys it for (`sellPrice`, half the value). For a potion, scroll or fire bomb stack it is per piece, with
  the stack's total ("Value 20 gold each (200 for 10) · a keeper sells for 40, pays 10 each").
- **Comparing** (`compareHtml`, in a pack item's tooltip and action box; not for potions, scrolls or fire bombs):
  - **What it is compared with** (`compareTarget`): a weapon with the **last equipped weapon of its class**,
    melee (swords, axes) or ranged (bows, crossbows): the equipped weapon if it is of that class ("Equipped:"),
    otherwise the last one of that class the hero equipped, if still owned and not the item itself ("Last melee
    weapon:" / "Last ranged weapon:"); with neither, the equipped weapon of the other class. The last weapon of
    each class is kept by `recalc` in `h.lastWeapon` (`{ melee, ranged }`, item ids; saved with the hero). Other
    gear is compared with the item it would replace (for a ring, the ring slot equipping would fill); when it would
    fill an empty slot the box says "Fills an empty slot.".
  - **How:** the other item's name in plain text (no rarity colour), then **every difference** as a table, the
    label on the left and the change on the right as + (green) or − (red), unchanged values left out (or "No
    differences."). No computed values (such as damage per second): only the items' own numbers. For weapons:
    **Type** when it changes ("Bow (ranged) → Sword (melee)"), **Damage** (one sign when both ends of the range
    move the same way, "+6–8", else each its own, "+2 / −3") and **Attacks per second** as a change in percent
    (old reload ÷ new reload − 1, rounded: "−7 %"); then **Armor** (the base armor and armor affixes together);
    then each bonus, whether from affixes or built in (the Leather Boots' speed), in the order Strength, Dexterity,
    Vitality, Life, Life regen / s, Critical chance, Damage bonus (the "% Damage" affix), Move speed, the percent
    ones with a "%" after the number.
  A hover tooltip (here and on the HUD's quick keys) follows only the real mouse (`pointermove` with
  `pointerType` mouse, not the mouse events browsers make up from touches), closes as soon as the mouse is no
  longer over the element that opened it (`tipHover`), and closes on any touch. So on a device with both a mouse
  and a touch screen, a tooltip opened by the mouse can't get stuck when the game switches to touch.
- **Sound:** under the attributes, a **Music**, an **Effects** and a **Voices** slider (0–100 % in steps of 5,
  default 60 %, 100 % and 75 %), with the value beside each. See [Music](#music) and [Sound](#sound).
- **Attributes:** level, XP, STR / DEX / VIT, life (live), armor, damage range, attack speed, crit,
  move speed, kills, gold. Most show where they come from (`statRows`, `breakdown`): `total (parts)`, e.g.
  `Armor 80 (50+10+20)`. The total is white; the parts are **character** (grey), **regular items** (darker
  grey: base armor, a weapon's own damage, built-in bonuses such as the Leather Boots' +5 % speed), **magic**
  (blue: affixes) and **temporary** (gold: iron skin). Only non-zero parts are listed, and the brackets only
  when there are two or more. A row with a temporary part has a gold glow on its label and total. The sources
  (`h.src`, filled in by `recalc`) are split as follows:
  - **Strength / Dexterity / Vitality:** the hero's own (start + 2 per level) + affixes.
  - **Life:** character 40 + 6 per level + 4 per own Vitality; magic: Life affixes and 4 per Vitality from
    affixes.
  - **Armor:** item base armor + Armor affixes + what iron skin adds.
  - **Damage** (a range; the formula multiplies, so it is split in order): the weapon's own damage (regular; with
    bare hands, the character's), what the hero's own STR (DEX for bows) adds at 2 % per point (character),
    and the rest, from affix STR / DEX and Damage % (magic).
  - **Critical:** character 5 % + 0.2 % per own Dexterity; magic: Critical affixes and 0.2 % per Dexterity
    from affixes.
  - **Move speed:** 100 % + built-in boot speed (regular) + Speed affixes (magic).
  - Level, experience, attack speed (the weapon's alone), kills and gold have no breakdown.
- **Quick keys:** hover a weapon (in the pack or the weapon slot) or a potion stack, then press `1`–`9` / `0`
  to bind it to that key (or use the action box's key row). A weapon, or a potion type, can only be on one key,
  and key tags show on bound items. A weapon key is `{ type: 'item', id }`; a potion key is
  `{ type: 'use', pot }`, bound to the potion type rather than the stack.
- Outside the overlay (or while hovering nothing in it), a quick key queues equipping its weapon from the pack,
  or queues a use of its potion (see [Actions](#actions)). An **empty** quick key (since v276) queues putting the
  equipped weapon away into the pack (an unequip, bare hands after it), e.g. before walking into the village; with
  the pack full it says so in the log and does nothing. The bottom hotbar shows the bound icons and the
  stack count on potion keys (dimmed at 0), highlights the equipped weapon (or the potion being used), and can
  also be clicked.

## Debug overlay

`Ctrl` + `D` opens and closes a small **Debug** panel at the top right, under the minimap (it works with the
game paused or running, and on the title screen; the browser's bookmark shortcut is suppressed). On touch screens,
holding one finger on the minimap and one on the life orb together for 0.8 s opens or closes it too
(`DBG_HOLD_MS`, `dbgHeld`; the phone vibrates briefly where supported). On the title screen, a double click on the
version number (bottom right), or a long press of 0.8 s on a touch screen, does the same. All of these call
`toggleDebug`. The panel is a fixed element of its own outside the HUD, above the title screen (z-index 42, the
title screen is 40), so it can be used there. While the minimap is held, touching the orb drinks no potion; on touch
screens the minimap takes touches for this (so touching it doesn't walk there). Its heading shows the game version
(`v<N>`, as on the title screen). Its switches are remembered in
`localStorage` (`dc01-debug`, wrapped in `try`):

- **Multiplayer** (in the Rift with others, under the music; `netDbgText` in `net.js`, 4 times a second) — a row for
  us and one for each other player: its name, its state (ok, connecting, or lost for N s), the ping (smoothed round
  trip), how many live monsters and objects (chests, urns, bones, gold and floor items not yet taken) it runs, and
  its messages and kilobytes a second in and out (over the last second; on our row, the totals), its messages in and
  out since joining, failed sends (its connection not open), late heartbeats (more than 464 ms between two of
  its states), losses, recoveries, redials and when it was last heard. While the panel is open, each monster or object
  a message just came about (a state, a hit, a death, a spawn, a drop, a take, an opening) gets a **green dot** for
  0.2 s, over it in the scene (`netDot`, `drawNetDots`) and on the minimap (`drawNetDotsMini`; the minimap is redrawn
  every 50 ms instead of 250 ms while dots show), so you can see what is being updated and how often, near or far.
  Each monster our game runs has a **blue dot** over it and on the minimap the whole time the panel is open. Both
  colours are half see-through, so a green dot on one of ours shows over its blue.
- **Music** (always shown, under the frame rate) — the current mood, file and play number, e.g.
  `music: explore · explore (play 2) · demon level` (see [Music](#music)).
- **Frame rate cap** (`dbgCap`, `DEBUG.cap`, remembered with the switches; since v224) — *Auto* (the default: the
  surface's painting sets the cap, see The surface, Painting in the background) or a fixed 60, 30, 20 or 10 fps, for
  testing: the game renders every N-th display frame, N the display's rate ÷ the cap, rounded (`paintCapDiv`; on a
  60 Hz screen 1, 2, 3 or 6), and the automatic raising and lowering is off. The frame rate line then says
  `cap 30 (fixed) of 60 fps`.
- **Frame rate** (always shown under the switches) — over the last 2 s: the average frames per second, the
  slowest frame, the average time per frame of the update steps and of render + HUD (main-thread time), and the
  current render scale, e.g. `58 fps · worst 21 ms · update 0.4 · render 3.2 ms · scale 2`, plus
  `· refraction off` once the lakes' ripple refraction has been switched off (see [Main loop](#main-loop)), then the
  surface's painting (see The surface, Painting in the background): the frame rate cap and the display's rate, the
  painting's ms a second, the margin, and how many of the rendered frames had misses, e.g. `cap 60 of 60 fps ·
  paint 35 ms/s, margin 1.5 ms · missed 0 of 118 frames`. While the panel is open, missed ground pieces are tinted
  red and missed crown tiles outlined in red.
  Reading it when the game is slow: a large **render** time means drawing itself is slow (e.g. the browser fell
  back to drawing the canvas without the GPU); low update and render times at a low fps mean the time goes
  outside the game's code (the browser's compositing or GPU, or another tab).
- **Surface pieces** (`dbgPieces`, `DEBUG.pieces`, remembered; since v226) — an experiment for the hitches Safari on
  an iPhone shows when new ground pieces or crown tiles first reach the screen (about 110 ms each time, all of it
  outside the game's code, in the frame graph's *other*): how a finished piece is drawn (`pieceSrc`,
  `pieceCanvas`, `pieceFree`). *Canvas* (as before) draws the canvas it was painted on; *Bitmap* makes an
  `ImageBitmap` of it once it is finished (`createImageBitmap`, which the browser does in the background, started
  while the piece is still in the ring outside the view) and draws that; *Reused canvases* gives a new piece the
  canvas of a dropped one of the same size (up to 12 kept a size, `PIECE_POOL`) instead of making a new canvas;
  *Bitmap + reused* both. Changing it repaints the surface and clears the hitch list; the frame log names it.
- **Frame graph** (`dbgGraph`, `FGRAPH`; since v225) — under the frame rate line, a bar for each of the last 150
  rendered frames, as tall as the time to the next rendered frame: the update steps (blue), render + HUD (green),
  the surface's painting after it and in the skipped frames (orange), and the rest (grey: the browser's own drawing
  and compositing, the GPU, other tabs, or simply waiting for the cap). A yellow line marks the cap's period, a thin
  one 1.5 times it. A frame longer than that is a **hitch**: its rest is red, and it goes to the list under the
  graph (the newest 6 shown, 40 kept), e.g. `5.4s 67 ms (cap 33): update 0 render 9 paint 56 [flat 51] other 2 ·
  at 19,21` — the paint step that took longest (when over 2 ms), how many ground pieces or crown tiles were shown
  for the first time (a white mark on top of the bar), how many canvases were made and how many images or canvases
  were drawn onto the screen for the first time (since v227: wrappers on `document.createElement` and `drawImage`,
  `PAINT.made`, `PAINT.firstDraw`), and the hero's world tile.
  Since v228 the rest (*other*) is broken down: `other 40 (idle 35, busy 5, late 2) · 3 vsyncs, 1 dropped` —
  **idle**, the main thread's idle time in the interval (`requestIdleCallback`, chained while the panel is open,
  adding each idle period's length; Safari has no `requestIdleCallback`, so there it is left out), **busy**, the
  rest of *other* (the browser's own work on the main thread: style, layout, painting the page, handing the canvas
  to the GPU, garbage collection, or waiting on the GPU), **late**, how long after their vsync's time the
  interval's animation frame callbacks started, added up (measured on its own, not a part of *other*), and the
  display frames (vsyncs) the interval spanned with how many of them the browser never called the game for
  (*dropped*: usually the GPU was not done with the frame before). In the graph the rest is split into busy (light
  grey) and idle (dark grey), and a purple mark at the foot shows dropped vsyncs.
- **Camera on whole pixels** (`dbgCamPx`, `DEBUG.camPx`, remembered, on at first; since v243) — `render` puts the
  camera's offset on whole device px (`baseT`), so every layer moves by the same whole px: the crowns' layer is
  drawn at whole px (`drawCrowns`), and with the camera between px the ground and the trunks moved under the
  crowns by up to half a px, differently each frame (a fine jitter, seen once Glide made the scrolling smooth).
  `G.camDrawX`/`camDrawY` keep the camera as drawn; the slides and corrections measure from it (`camAhead`).
- **Glide** (`dbgGlide`, `DEBUG.slide`, remembered, on at first; since v231, in this form since v242, the only
  form since v245) — the browser's compositor (which puts the canvas on the screen without waiting for the page's
  script or its drawing) slides each picture on with the camera at every screen refresh until the next picture
  comes: the view scrolls at the screen's rate however few pictures the game draws (30 or 10 fps), and a late
  picture no longer stands still. The canvas is `GLIDE.ov` (48) CSS px larger than the window on each side (`OV`;
  `W` and `H` are the canvas's size, the window's plus the overscan, `resize` places it at −OV, and `screenToIso`
  adds OV to a pointer's window coordinates), so a slide shows picture, not an edge. After each rendered frame
  `glideFrame` cancels the last slide and starts a new one, a Web Animations `transform` on the canvas with a
  keyframe every refresh (`PAINT.disp`) for up to `GLIDE.maxMs` (300 ms), its `startTime` set to the picture's
  game time (`G.camT`): at whatever refresh the compositor shows the picture, at its time t, it is moved by where
  the camera is at t less where it was drawn (`G.camDrawX`/`camDrawY`). Where the camera will be is worked out
  ahead (`camAhead`): the hero walks his path at his speed and stops at its end, and the camera eases after him
  exactly as `render` does (`camEase`, `CAM_EASE_MS`; exact at any frame time since v244, else each new picture
  landed off the slide at a low frame rate), so near a stop the slide slows and stops where the real frames stop.
  Only the picture slides: the hero and monsters drawn in it move with it and change at the game's rate.
  Never in WebKit (`WEBKIT`, `glideOn()`; since v249): Safari, and every browser on the iPhone and iPad (they all
  use WebKit). There the picture showed a ghost copy at 30 fps (the slid refreshes and the redrawn ones a little
  apart) and jumped back now and then at 10 fps; drawing from a fixed anchor with one slide kept running (v246) did
  not help, and moving the canvas from the script at every refresh (v247–v248's *Glide runs in*) cured it but was
  dropped as not worth the code. The checkbox is greyed out there and the frame log says *glide off (WebKit)*.
  `camAhead` lands exactly on each refresh's time since v246 (it used to round up to its 4 ms step, so each slide
  ran a little ahead: at 30 fps 4.5 and 3.0 px steps in turn instead of 3.75). The start is pinned to the game time itself (a later start, tried as *Glide lead*
  before v245, froze each picture until its slide began, since the slide fills backwards). The panel's title has a
  **GLIDE** mark (since v236), lit by an opacity animation with the slide's own timing, so the compositor lights it
  while a slide moves the picture. Found best on a PC on battery with Software rendering, at 30 and 10 fps. Before
  v245 the panel also had *Draw one frame ahead* (v236), *Correct late pictures* (v238–v240) and other slide
  timings (v231, v241): stepping stones, removed.
- **Walk 2× fast** (`dbgFast`, `DEBUG.fast`, remembered, off at first; since v258) — the hero walks twice as fast
  (`walkMul`, which also takes the sandbox character viewer's `speedMul`), to walk into ground not painted yet.
- **Paint the ground in a worker** (`dbgWorker`, `DEBUG.worker`, remembered, on at first; since v251,
  whole pieces and the crowns' tiles since v253) — a Web Worker paints the ground's pieces and the crowns' tiles on
  `OffscreenCanvas`es, off the game's own thread, and sends each back as an `ImageBitmap`, drawn as the piece
  (`e.bmp`); all that is left on the game's thread is a piece's preparation and its `warm` step (`GWORK`, `gworkOn`).
  - A piece's grass and paths are painted by the worker's own code (`wkGround`, the same as the grass step and
    `pathSteps`). Its in-between canvases (the grass B mask and layer, the paths' masks and layer) are drawn onto
    each other as `ImageBitmap`s (`wkDraw`, since v264): Safari on an iPhone drew an `OffscreenCanvas` given straight
    to `drawImage` as nothing, without an error, so the worker's pieces had no grass B and a straight edge showed
    where they met pieces painted on the game's thread. When the worker starts it runs that compositing once on a
    tiny picture and reads it back (`wkSelfTest`); where it comes out wrong there is no worker (`gworkFail`: the
    ground is painted on the game's thread), and where only drawing a canvas straight fails the debug panel's
    worker line says so (*canvases drawn as bitmaps*).
  - What lies flat on a piece (roots, ground shadows, flowers, rocks, house floors and rugs), its lake shore and the
    crowns are drawn by the game's own drawing functions as before, but onto a recorder (`REC`, `gworkRecord`): a
    stand-in for a 2D context that keeps the drawing commands (transforms as whole matrices), answers what the drawing
    reads back (the transform, the state, the canvas's size), and makes gradients and patterns on a real context. The
    worker plays them back (`wkPlay`).
  - What the commands need goes along: the pictures they draw from (sprite sheets, cached canvases) once each as
    `ImageBitmap`s (`gworkImg`), gradients and patterns by their recipes (`RECIPE`, kept by wrapping the context's
    `create…Gradient`, `createPattern`, `addColorStop` and the pattern's `setTransform` at the top of the script),
    paths by their recorded steps (`Path2D` is replaced there by a subclass that keeps them, `_ops`).
  - The worker's source is `wkGround`, `wkDraw`, `wkSelfTest`, `wkPlay` and the noise functions they use, put together in a Blob URL so the
    game stays one file. At most 2 jobs are with it at once (`GWORK.max`), the rest wait in `GWORK.q`, a dropped
    piece skipped. Since v257 the queue is taken nearest first: a piece the view already shows unfinished (`e.need`,
    set when it's drawn as a miss) before the others, then by the distance of its middle (`e.mx`, `e.my`) from where
    the view will be in a second (`viewAhead`, above), y counted twice as the iso view is half as high. A piece
    waiting for the worker has no steps but `e.wait` (`pieceBusy`: not finished).
  - A jump (`PAINT.urgent`), a drawing the recorder can't keep (reading pixels back), a browser without
    `OffscreenCanvas` or a failing worker paints on the game's thread as before (`e.redo`).
  - Measured in headless Chromium walking along a path: the game's thread painted 41–46 ms a second without the
    worker, 3–16 with it; its longest step went from 5–6 to under 0.5 ms (once 6 ms: a tree's crown cut out of the
    atlas the first time); the worker takes about 10 ms a piece or tile. The pictures match: crown tiles exactly,
    ground pieces within a level or two of filtering. Where the graphics card's share of a new piece goes (the
    bitmap's first draw) is to be seen on the devices.
  - **Worker draws on** (`dbgWorkerCpu`, `DEBUG.workerCpu`, remembered; since v255): *Auto (browser)* leaves the
    worker's canvases to the browser (the GPU, normally, with hardware acceleration on), *CPU* asks for the CPU
    (`willReadFrequently`, sent with each job as `d.cpu`), as **Software rendering** does on the game's thread, which
    doesn't reach the worker. A picture made on one side and drawn on the other crosses between the GPU and memory
    once (a CPU piece is uploaded at its first draw on a GPU screen). Changing it paints the ground again.
  - The frame log's first line says how many pieces and tiles the worker painted and its time. A lamp by the switch
    (`dbgWorkerLamp`, `gworkLamp`; since v252) is green (ON) while the worker paints and red (OFF) when it doesn't:
    switched off, not started yet, or failed (its tooltip says which).
- **Art as bitmaps** (`dbgArtBmp`, `DEBUG.artBmp`, remembered; since v239) — an experiment: on a PC on battery with
  the GPU on, Profile rendering by a house gave the house walls 176 ms of a 200 ms frame and the roof (a single
  draw) 27 ms, as if those canvases went to the GPU anew each frame. With this on, the pictures painted once and
  drawn every frame (a house's walls, roof, door and wall tops, the fences' chunks: marked by `artMark`) are drawn
  onto the screen from an `ImageBitmap` of each (`ARTBMP`, made in the background the first time it is drawn; the
  canvas till then), swapped in by the `drawImage` wrapper. Profile rendering's first line says *art as bitmaps*
  (and *software rendering*).
- **Software rendering** (`dbgSoft`, `DEBUG.soft`, remembered; since v235) — draws every canvas on the CPU
  instead of the GPU, to compare: ticking it saves the setting and reloads the page, since a canvas chooses when
  its context is made. Read into `SOFT` before the first canvas, it wraps `HTMLCanvasElement.prototype.getContext`
  so every 2D context asks for `willReadFrequently`, which Chromium (Chrome, Edge) draws on the CPU; other
  browsers (Safari) may ignore it. The frame log's first line says *software rendering*.
- **GPU wait** (`dbgGpu`, `DEBUG.gpuWait`, remembered; since v228) — for measuring only: every rendered frame then
  waits for the GPU to finish drawing it (a 1-pixel read of the screen into a small canvas, `FGRAPH.gpuWait`) and
  the wait shows as **gpu** in the frame log (cyan in the graph): about how much drawing the GPU still had to do.
  Frames get slower with it on, since the CPU and the GPU no longer overlap.
  In Chromium (Chrome, Edge) a hitch also gets the browser's long animation frames in it (since v229;
  `PerformanceObserver` `long-animation-frame`, main-thread frames over 50 ms, `FGRAPH.loaf`): `long frame: tasks
  2, frame callbacks 3, style+layout+paint 40 (scripts 4)` — the tasks before the frame's rendering (timers,
  events, garbage collection), the animation frame callbacks (the game's frame), then style, layout and paint (a
  canvas drawn without the GPU is drawn here), and the time spent in scripts overall. **Copy frame log** copies the
  version, the browser, the frame rate line, every kept hitch and the last 60 frames, to paste into a chat. **Clear frame log** (since v250) forgets the hitches and the
  frames so far (`FGRAPH.hitch`, `FGRAPH.a`, the count `FGRAPH.nHitch`). The hitch list's first line starts with how
  many hitches there were since the log was cleared (or a setting changed).
  The overlay's title (since v254) shows the frame rate (`dbgFpsOn`, the last 2 s; the line below it no longer starts
  with it), the GLIDE mark and a yellow **HITCH** lamp (`dbgHitchOn`, `FGRAPH.flash`) that flashes for half a second
  whenever a frame comes late (each hitch the log keeps), to match the hitches with glitches on the screen; all three
  stay in the minimized overlay. A frame's log line also lists what was done the first time since the last rendered
  frame (`PAINT.notes`): a tree's layer cut out of the atlas (`treePart`, *crown of birch cut out 0.6 ms*) and a
  picture sent to the ground worker (`gworkImg`, *picture 490x544 to the worker 0.5 ms*: the time to start its copy).
  **➖ Minimize** (`dbgMin`, `DEBUG.mini`, remembered; since v250), at the title's right: the overlay shrinks to the
  version and the GLIDE mark, the frame rate line, the last hitch with the count and the two frame log buttons
  (`#debug.mini`); **➕** shows it all again.
  Counted in `frame` (`FGRAPH.start` before a rendered frame, `FGRAPH.end` after its painting), `paintRun`
  (`PAINT.fa`, `PAINT.ftop`) and where a piece or a tile is first drawn (`PAINT.fresh`).
- **Look** — the hero's look (see [Hero looks](#hero-looks)): on the title screen the selected hero's, in the game the
  played hero's. Saved with that hero, not in `dc01-debug`.
- **Pursuit indicator** — a red dot (5 px, black outline) above every monster that is pursuing the hero
  (`state === 'chase'`).
- **Auto resolution** (on by default) — the automatic render scale of [Main loop](#main-loop). Switching it off
  puts the scale back to `min(2, devicePixelRatio)` at once and keeps it there, and turns ripple refraction back
  on (the frame-time fix, real game speed at a low frame rate, stays on either way).
- **Night shade and the hero's light** (`DEBUG.shade`: *Default*, the default since v259: off on the surface, on
  below; *On*; *Off*. A switch saved before v259 is reset to Default) — off, the lighting pass's darkness layer is
  not drawn (on the surface the moonlit night, below the dark), and with it the pools of light cut into it: the
  hero's glow, the windows', the crypt door's, fires', braziers'. The added warm and coloured glows (the hearth's
  through a lifted roof, portals, braziers, fires) still show. For looking at the art in full light.
- **Draw test** (button; `DTEST`) — what one draw of each kind costs on this machine, from the frame times: for 2 s
  each, 150 faint extra draws a frame (after the picture) of a picture file (the fence atlas), a prepared canvas (a
  copy of it), the same as an ImageBitmap, that canvas sheared like a fence rail, and a round gradient made and
  filled (as `softShadow`), between frames with none; shown as microseconds a draw (and in the console). (v212
  also drew every prepared canvas from an ImageBitmap copy, behind a debug switch; on the Intel Arc laptop it made
  no difference to the frame rate, so v213 took it out again.)
- **Profile rendering** (button; `RPROF`) — measures where the frame time goes on this machine, where the graphics
  card does most of the drawing (its work is not in the script's own timings, only in the time between frames).
  Stand still where it is slow and press it: for about 40 s each layer of the picture (`RPROF.LAYERS`: ground with
  what is painted into it, lighting, house walls, roofs, fences, garden and furniture, the shadows still drawn each
  frame (characters', bushes', props'), trees (trunks and the crowns' layer), bushes, tufts and the crypt,
  characters, HUD) is left out in turn for 1.6 s (its drawing functions swapped for nothing; the ground for a
  plain fill, the lighting by a flag in `render`), with the full picture before and after every layer. A layer's
  cost is how much cheaper the frames were without it than the full-picture frames around it (the mean frame
  after 0.4 s of settling, the slowest tenth left out). Since v230 a frame's cost is its render's own time plus a
  wait for the GPU to finish it (`gpuSync`), not the time between frames, which came in whole screen refreshes (and
  at a fixed cap from the debug panel was the cap's period whatever was left out); the cap is off meanwhile, and
  the resolution stays put. The result, in the overlay and in the console: the time to draw a frame (with the
  script's and the GPU's parts), a pie and a table of the layers' costs and the rest (clearing, sorting,
  putting the canvas on screen), the canvas size and scale, and the graphics card's name from WebGL (a software
  renderer there, e.g. SwiftShader or Microsoft Basic Render Driver, means the browser is drawing without the
  GPU). Leaving a layer out does not save
  exactly what it costs within a full frame, so the parts need not add up.

## HUD

- **Large displays** (since v266; `displayGrow`, `HUD_S`, `VIEW_S`): the display's size is the shorter of its
  height and its width's 16:9 height (CSS px); above `DISPLAY_REF` (720) the HUD and the view grow by
  (size / 720)^`DISPLAY_EXP` (0.6), less than the display does: a Full HD browser window about 1.19× (full screen
  1.27×), 1440p about 1.42×, a 4K screen at 100 % about 1.9×; phones and tablets stay at 1. `HUD_S` (`--hs`)
  scales the HUD: the depth and gold (top left), the minimap (top right), the orb and the attack button with their
  labels (bottom corners), the log (above the attack button), the target bar, the dialogue panel, the quick-key
  bar (`fitUI`) and the Equipment and market overlays, each from its own corner; the phones' narrow layout never.
  `VIEW_S` is the zoom's start (`zoomNow`), so the mouse wheel's and pinch's 0.6×–1.5× are of it too: a large
  display shows a little more around the hero, not all it could, and can't be zoomed out as far as before.
- **Dialogue panel** (`#dlg`): above the quick bar while a conversation plays; see [Dialogue](#dialogue).
- **Hero life bar** (`drawHeroBar`, `HERO_BAR`): a bar over the hero's head, shown for 2 s after each hit
  (`hurtAt`, set in `damageHero`) and then fading out over 0.8 s, whatever the hero's life (low life included).
  It is styled apart from the monsters' flat 50 × 4 px bars: 50 × 6 px, rounded, with a thin gold frame
  and a glossy crimson gradient fill (one piece, no segments). From 30 % life down to 0 a soft red glow grows
  around it (a canvas shadow, so it works in Safari too): the halo gets wider (blur 8 → 38 px), stronger (up to
  five passes) and pulses faster. The halo is cast by the bar's own outline, which the bar then covers, so only
  the blur shows: no hard red edge, and the frame stays gold.

- **The attack button shows the action in progress** (`noteBusy`, `drawAtkFx`). Whenever the hero's action time
  (`h.atkCd`) goes up, a new action is noted (`h.busy`: its kind, length and start): a melee swing, a bow shot, a
  fire bomb throw, a weapon swap, a potion or a scroll. While it runs (a swing or shot: until the next attack is
  possible, its whole cooldown), two small canvases in the button draw it:
  - **Above the icon, the rim arc:** a glowing arc running clockwise round the button's rim from the top, as long
    as the time gone, with a bright head; when the action ends the full ring flashes and fades over 0.3 s. Its
    colour says what it is: steel white (melee), bowstring amber (bow), ember orange (throw), pale stone (swap),
    the potion's own colour, frost blue (scroll), gold (taking or giving, `hand`).
  - **Behind the icon, an animation of the action:** a melee swing, a crescent slash sweeping 150° across the
    button in 0.3 s (centred on the swing's direction on screen, fading in from its tail, gone 0.15 s later) over a
    steely glow; a bow, a ring tightening inward while the bow is drawn, then snapping outward on release; a potion,
    its colour welling up from the bottom with bubbles, then draining; a scroll, frost motes spiralling in and a
    faint rune circle brightening as the words go on, flashing as the spell goes off; a throw, a swap or taking /
    giving, a soft pulse. The canvases use the screen's pixel ratio (up to 2), not the game's adjustable render resolution.
- **Top left:** level name (e.g. *The Forsaken Crypt*, *The Ossuary*, … eight names that cycle with a Roman
  numeral after depth 8), the depth number, and gold.
- **Top centre:** name, level and health bar of the hovered or targeted monster (gold name for champions,
  green for bosses).
- **Top right:** minimap.
- **Bottom left:** the **attack globe** (always shown), and above it a message log (6 lines, each fading after
  6 s). The globe is a dark steel disc with a gold rim and an "ATTACK" label, showing the equipped weapon (or
  the potion being used, or what the hands are taking or giving, with its amount: see [Actions](#actions)). The icon is as big as the globe's inside (`#atk` `clientWidth`), so only the round
  edge crops it, not the icon's square. On touch screens holding it is the attack modifier (see Controls); a
  mouse press on it does nothing.
- **Touch mode** (`body.touch`): every `pointerdown` records its pointer type; a **touch** press turns touch
  mode on and a **mouse** press turns it off (pen leaves it as it is), so a touch-screen laptop switches as
  you switch between finger and touchpad (it changes how hover tooltips and the action box behave).
- **Bottom right:** the **life orb**. A click or tap on it drinks
  a health potion (the same as `Q`, queued; "No health potions left." when there are none).
- **Burn badge:** while the hero burns, a small flame badge on the life orb's top-left edge shows the seconds of
  burning left, or "in fire" (see [Fire bombs](#fire-bombs)).
- **Bottom centre:** quick-key hotbar and XP bar, between the two globes (see *Fitting* below). The last
  square of the hotbar, set 4 px apart from the keys, is the **Equipment** button (`#menuBtn`, title
  "Equipment (I)"): a 3 × 3 grid of rounded squares drawn in muted gold (`#8c7650`), turning gold on hover. It
  opens and closes the equipment overlay and acts on a touch at once, like the keys (see *HUD taps*). It
  stays when only keys 1–5 are shown.
- Taking damage flashes a red vignette whose strength depends on how big the hit was.
- Descending fades in from black.
- **Phones** (narrow portrait screens: width under 700 px and taller than wide; `fitUI()` on load, on resize
  and when the overlay opens sets `body.narrow`):
  - the attack globe and the life orb move to the **top left** at 76 px (no labels), the orb right of the
    globe (96 px from the left); the level name, depth and gold go below them (94 px from the top) in smaller
    type, and the target bar moves down to 160 px;
  - the minimap shrinks to 120 × 71 px (top right);
  - the message log spans the width above the hotbar
    (112 px from the bottom);
  - the hotbar shows only quick keys **1–5**, bigger (64 px, 58 px icons); keys 6–0 can still be bound and
    used from the equipment overlay or the keyboard;
  - the equipment overlay switches to a 504 px wide layout: paper doll and attributes side by side, the
    inventory below them, quick keys in 2 rows of 5, and no key hint in the header.
- **Fitting** (`fitUI`, on every resize and when the HUD switches between touch and mouse): the hotbar (with
  the XP bar) stays centred when it fits between the attack globe and the life orb (and their labels), 8 px
  from each. Otherwise it is centred in the gap between them and scaled
  down (never up) to fit it. If even that would be under 70 % size, it shows only quick keys 1–5
  (`body.fewkeys`, as in the narrow layout) so the keys stay big enough to tap. The open equipment overlay is
  scaled to fit the width and height minus 12 px (never scaled up; centred).
- **Short landscape screens** (height ≤ 500 px, e.g. a phone turned sideways): the attack globe and the life
  orb shrink to 88 px (labels 10 px), leaving room for the hotbar.

## Music

Six AI-made tracks in `assets/music/` (Google `lyria-3.5`, $0.08 each). The four dungeon tracks are gothic, all
in D minor so they blend when crossfaded:

| Mood | Instrumental (normal) | Choir version (Pit Demon levels) |
|---|---|---|
| Exploration | `explore-instrumental.mp3` (1:24): slow; organ drone, distant low strings, chime bells, a lonely cello, no drums | `explore.mp3` (1:40): the same bed with a hushed Gregorian-style choir: *Descendimus in tenebras, / nox aeterna, lux perdita, / requiem in silentio, / custodes mortuorum vigilant.* |
| Combat | `combat-instrumental.mp3` (1:06): 130 bpm; taiko and war drums, staccato low strings, brass stabs, organ, low horns | `combat.mp3` (1:04): the same with a full choir: *Dies irae, sanguis et ferrum, / mors venit, pugna, pugna! / Gladius in tenebris, / non timebimus mortem.* |

The two **surface** tracks are in the same spirit but cheerful, in D major, with no voices (checked with a
transcription, which came back empty; $0.01):

| Track | Sound |
|---|---|
| `surface-1.mp3` (1:35) | gentle and hopeful: a soft church organ pad, harp and lute arpeggios, pizzicato and warm strings, a wooden flute's folk tune, chime bells, airy reverb |
| `surface-2.mp3` (1:35) | medieval folk at ~90 bpm: lute and harp, a recorder tune, warm cello, soft organ underneath, glockenspiel, a gentle hand drum |

`updateMusic(dt)` runs every frame (from `frame`, outside the game steps) and picks a **mood** (`musicMood`):

- **none** on the title screen and once the hero has died: the music fades out over 1.5 s;
- **boss** while the hero stands in the boss room (`roomAt` of the hero's tile is `G.map.bossRoom`) of a level
  whose boss is a **Pit Demon** and that boss is alive: the choir combat track (`combat.mp3`);
- **combat** from the moment 4 or more living monsters are pursuing the hero (`state === 'chase'`,
  `COMBAT_MIN`) for as long as at least one still pursues; fewer than 4 pursuers never start it. When the last
  pursuers stop because they **lost interest**, it goes on for 6 s more (`COMBAT_HOLD`), so a fight doesn't flick
  between the moods (a pursuer in that time keeps it going); when they stop because they were **killed** (every
  monster that pursued in the previous frame is dead, `MUSIC.chasers`), it ends at once, with the usual 2 s
  crossfade;
- **surface** on the surface (`G.map.surface`): the two surface tracks take turns, `surface-1` on odd plays and
  `surface-2` on even ones (if `surface-2` isn't decoded yet, `surface-1` plays). There are no monsters there,
  so no combat;
- **exploration** otherwise.

**Plays and the choir.** Every start of a track is a *play*, counted per mood and per level (`MUSIC.plays`;
loop repeats count, the boss mood doesn't). The instrumental version plays, except on a **Pit Demon boss level**
(`demonLevel`: `G.map.boss.type === 'demon'`, dead or alive), where the 2nd, 5th and 9th play of each mood
(`CHOIR_PLAYS`) is the choir version. Levels without a Pit Demon boss never use the choir tracks.

**Looping and switching.** When a track is decoded (`musicLoad`), the end of its sound is found: the last 50 ms
block whose level is above ~ -50 dB (RMS 0.003), since the files end in a few seconds' fade-out and silence.
3 s before that point (`MUSIC_XF`) the next play of the same mood starts (0.4 s fade-in) while the old one fades
out over 3 s, so the file's own fade-out overlaps the next start. A change of mood crossfades over 2 s
(`MUSIC_SWITCH`), and so does a **new level** (`G.map` changed): it resets the play counts and restarts the
music with play 1 of the level. The first track of a game fades in over 1.5 s. A track that isn't decoded yet
is tried again the next frame (a choir play falls back to the instrumental one, and still counts).

**Mixing and memory.** Each play is a buffer source with its own gain into a music bus (`MUSIC.bus`), which goes
straight to the output (not through the effects' compressor or reverb). The bus gain is
`0.5 × (v / 100)²` of the **Music** slider, or 0 while sound is off (`N`). A decoded track takes ~35 MB per
100 s, so only the two instrumental tracks are loaded when audio starts, and the choir tracks are loaded on
entering a Pit Demon level and dropped again on a level without one. Likewise the two surface tracks are loaded
only on the surface and dropped on going down.

## Sound

Sounds are synthesised with WebAudio (foley-style), except the ghoul's voice, which is a set of short AI-voiced
clips. Audio starts on the first click (browser autoplay rules); `N` toggles it (music too).

- **Volume.** The **Effects** slider in the equipment overlay sets the master gain: `0.9 × (v / 100)²` (squared so
  the slider feels even to the ear); at 0 no effect is made at all. Releasing the slider plays a coin clink at
  the new level. The **Voices** slider sets the gain of the voices bus (`VOICE`, `(v / 100)²`, default 75 %, a bit
  below the effects): the hero's spoken incantations (`speak`), with their own send to the same reverb, apart from
  the effects (so either can be off alone); releasing it speaks the hero's incantation at the new level. The
  volumes are shared by all heroes, in `localStorage` `dc01-volume` (`VOL`, default
  `{ music: 60, fx: 100, voice: 75 }`, wrapped in `try`).
- **Options** (under the sliders, `OPT`, shared by all heroes in `localStorage` `dc01-options`, default
  `{ autoDoors: false }`): **Doors and gates open by themselves** (see The surface, Going inside).

- **Mixing.** Every sound goes to a master gain through a compressor (so stacked sounds don't clip), with a send
  to a short dungeon reverb (a 1.3 s impulse of decaying, darkening noise, 22 % wet). Sounds with a position
  (monsters, their hits, wraith bolts) get quieter with distance from the hero and are silent beyond 14 tiles
  (`SFX_RANGE`). Rattles, moans, grunts and pick-ups are throttled so they don't pile up.
- **Building blocks** (`sfx`): band-passed noise with a frequency sweep (whooshes), sine drops with low noise
  (thuds), very short high-Q noise bursts (bone and wood knocks), and a hinge
  creak (a jittered, accelerating train of tiny impulses through two narrow resonances).
- **Weapons.** A sword swing is a rising-and-falling whoosh with a thin edge hiss; an axe swing is a lower,
  heavier whoosh. A bow shot is the release, not a musical note: the string slapping to rest (a dull ~140 Hz thwap, a wooden knock and a 0.09 s damped low thrum) and then the arrow's quick falling *fwip*.
- **Hits** depend on the target: bone (skeleton: a thud and knocks), flesh (ghoul, demon) and hide (spider):
  thuds; spirit (wraith): a hollow swish. A broken urn is a crack and scattered shards; the hero being hit is
  a dull thud.
- **Monsters** (`monsterVoice`): a skeleton rattles its bones when it starts chasing, when it attacks, every
  1–3 s while chasing (softer), and falls apart in a clatter when killed. A ghoul moans when it starts chasing
  and every 5–11 s while chasing, grunts when hit, and gives a long, lower moan when killed. Other monsters
  use a generic death sound.
- **World.** A door: the latch, a long hinge creak and the door settling. A chest: the hasp, a shorter, higher
  creak and the lid falling back; a sealed guardian's chest rattles. Picking things up is a faint rustle; gold
  a few faint coin clinks (the same for dropping, giving and receiving things, played as the hands' action runs: see [Actions](#actions)). Potions are gulps, stairs footsteps going down, plus tones for level-ups.
- **Lakes.** Two sounds, each in several versions still being chosen (`SOUND_LOOK`: `drip` 1–4, `splash` 1–3,
  default 1; the sandbox's lake scenario switches them for the page's session). Like other positioned sounds they
  fade with distance and are silent beyond 14 tiles; the reverb is the cave's echo.
  - **Drip** (`drip`, a drop falling into a lake):
    1. *Plink*: a tiny high-passed noise tick (the splash, 0.03 s), the bubble's rising sine plink (900–1500 Hz up
       to 1.9× in 0.14 s, peak 0.3) with a soft octave above, and 0.28 s later the rebound droplet's smaller,
       higher plink (1500–2300 Hz, peak 0.13), matching the second ripple.
    2. *Hollow*: a lower, rounder bubble (480–720 Hz up to 1.6× in 0.26 s, peak 0.34) with a faint fifth, a soft
       low-passed tick, and a lower rebound (800–1100 Hz).
    3. *Glassy*: very high and short (2600–3600 Hz up to 1.35× in 0.05 s, peak 0.2), a faint second tick 0.21 s later.
    4. *Echo*: the plink (peak 0.28), then two discrete, duller cave echoes (triangle waves) 0.19 and 0.39 s later at
       40 % and 18 %.
  - **Bomb splash** (`plunge`, a fire bomb sinking into a lake; much louder and lower than a drip):
    1. *Plunge*: a deep thump (110 → 42 Hz), a dark low-passed rush of water (1800 → 350 Hz, 0.45 s) with a little
       brightness, then five big bubbles (220–380 Hz) from 0.3 s.
    2. *Heavy*: a bright spray sweeping down (4200 → 700 Hz, 0.5 s), a hissing tail of falling droplets (high-passed,
       0.7 s, with seven tiny high plinks), and a low thud.
    3. *Gurgle*: a smaller splash and thump, then a long gurgle: twelve bubbles getting lower and quieter over about
       a second, as it sinks.

  AI sound generation was tried for these: Google's music model (Lyria) returned music (a drone and a beat) rather
  than sound effects, so it isn't used.
- **Fire bombs.**
  - A throw is a soft rising whoosh.
  - The impact is clay breaking (a thud and shards, like an urn), then the oil catching: a deep rushing whoomp.
  - A burning fire crackles: tiny dry pops every 0.06–0.22 s at its position.
  - It also roars: a looping low-passed noise per fire (`updateFireSound`), with its gain following the fire's
    strength and its distance from the hero. It is silent when sound is off or the game isn't running, and stops
    when the fire goes out or the level changes.
- **The scroll of frost.**
  - *Reading* (`incant`): the incantation, "Gelu, cuncta liga!", spoken in the hero's voice: each hero look has a
    voice (`HERO_VOICE`: `m` for the Knight, Stocky knight, Woodsman, Scout and the Mannequin; `f` for the Huntress),
    and the clip is `assets/sfx/incant<voice>1.mp3` (`CLIPS.incantm`, `incantf`; `incantClip(h, clip)`, where `clip` is the
    scroll's `clip`, `incant` for frost), played on the voices
    bus (the Voices slider). A voice without a clip uses the male one.
    - **Male (decided 2026-11-20)**: `incantm1.mp3`, 1.55 s. Google `gemini-3.8-flash-tts`, voice Algenib, text
      "Gelu, cuncta liga!", style prompt: "A sorcerer snapping out a three-word Latin spell, classical Latin
      pronunciation (GEH-loo, KOONK-tah, LEE-gah), fast and clipped, low and forceful, like a command, the whole
      phrase in about one and a half seconds". Trimmed of silence (30 ms kept before, 80 ms after, 10 ms fades),
      peak-normalised to 89 %, 96 kbit/s MP3. Kept over three later rounds of deeper, intoned takes (2.2–3.7 s, or
      sped up to fit). The same record is in each male hero's `art/characters/<hero>/character.json`
      (`incantation`). The other five voices of that first round are in `assets/unused/incantations`.
    - **Female (decided 2026-11-20)**: `incantf1.mp3`, 1.41 s. The same engine, text, style prompt and trimming in
      the voice Leda, picked from eight female voices (Kore, Leda, Aoede, Despina, Erinome, Pulcherrima, Sulafat,
      Vindemiatrix; the others are in `assets/unused/incantations/female`). Recorded in `art/characters/hero-3/character.json`.
  - *Casting* (`castrise`, an effect): under the reading, a sound that builds over its `time` (1.6 s) to the blast:
    its loudness follows a curve (`(t / time)^c`), held to the end and cut 0.12 s after it, as the blast goes off.
    Three versions (`SOUND_LOOK.cast`); **Gathering frost (1) was picked** (2026-11-20) and is the game's; the other
    two stay for the sandbox's frost scenario, which switches them for the page's session:
    1. *Gathering frost*: a cold wind (band-passed noise, Q 2.5) sweeping up from 350 to 4500 Hz and swelling, a high
       hiss above it, and ice pings (2.2–5.2 kHz, rising) coming faster and louder toward the end.
    2. *Rising hum*: a low drone (two detuned sawtooths at 110 Hz, a triangle fifth, a sine octave below) rising a
       fourth, through a low-pass opening from 260 to 2600 Hz, with a tremolo speeding up from 4 to 16 Hz.
    3. *Crystal riser*: glassy sine notes (each with a soft octave) climbing a minor pentatonic scale from C5, faster
       and louder, over a soft whoosh band-passed up from 800 to 6000 Hz.
  - *The blast* (`frostcast`): a cold whump (140 → 40 Hz), a short noise burst, a high-passed hiss of frost
    sweeping down over 1.8 s as the front runs out, six high pings of ice setting and two crystalline clicks.
  - *A monster freezing* (`encase`): a short crackling hiss sweeping down, a low creak, a click.
  - *Cracks* (`icecrack`): a sharp band-passed click; 8 % of them (and every loud one: the first, and someone
    stepping on) add a deep ringing ping (900–1400 → 160–240 Hz) and a low rumble.
  - *A drop on the ice* (`icetick`): a tiny high sine tick and a hiss, no splash.
  - *Drowning*: the bomb splash (`plunge`) and a short run of rising bubbles (`bubbles`).
- **The scrolls of travel** (see [Scrolls](#scrolls)): their incantations in the same two voices, 2026-11-25. Google
  `gemini-3.8-flash-tts`, Algenib (male, `escapem1.mp3`, `returnm1.mp3`) and Leda (female, `escapef1.mp3`,
  `returnf1.mp3`), style prompt "A sorcerer reciting a Latin spell quickly and urgently, classical Latin
  pronunciation, low and forceful, no pauses between phrases, the whole sentence in under four seconds" (a first,
  slower prompt gave 7–11 s takes). Trimmed of silence (30 ms kept before, 80 ms after, 10 ms fades); the escape
  takes (about 5.1 s) sped up ×1.3 with `atempo` to about 3.9 s, the return takes left at about 3.5–3.6 s, so
  each ends within the 4 s reading; peak-normalised to −1 dB, 96 kbit/s MP3. Checked by transcription. Under them
  plays the cast sound (below) over the 4 s: *Crystal riser* for the escape, *Rising hum* for the return (the
  scroll's `cast`, passed as `k`).
- **Ghoul clips** (`assets/sfx/moan1–5.mp3`, `grunt1–2.mp3`): Google `gemini-3.8-flash-lite-tts` (fractions of
  a cent) with wordless text and a style prompt, e.g. "Uuuuurrrrhhhhhh... hhhuuuurrrrgh." in the voice Algenib,
  styled "a rotting undead ghoul: a long, low, wet guttural moan, raspy and breathy, no words, slow" (raw takes in
  `tools/raw/sfx`). `tools/cut_sfx.py` splits each take at its quiet gaps into clips, fades and normalises them
  and saves 64 kbit/s MP3s. The game plays a random clip at 0.82–1× speed (0.7× for the death moan).

## Assets

The art was generated through the `ai-media-generation` skill in Martin's notes repo: monsters, items, props
and textures with OpenAI `gpt-image-2` (medium quality, about $0.70), and the hero walk cycle with Google
`gemini-3.1-flash-image` (see [Walk cycles](#walk-cycles-hero-skeleton-ghoul)). Total spend so far is about
$3.93 ($0.39 for the surface, $0.22 for the keepers and their stall, $0.08 for the fire bomb designs, $0.07 for the door leaves, $0.07 for the arch-door sheet, about $0.01 for the ghoul voice, $0.26 for the dirt texture, the searched bones and a first door attempt, $0.14 for the newer item icons, $0.07 for the boss-room furnishings, and before that about $0.70 for the original sheets, $0.83 for the hero walk cycle and $0.88 for the skeleton and ghoul
walk cycles, plus small tests; since then $1.58 for the four keepers' walk cycles and about $3.45 for the cast's, OpenAI, see Walk cycles).

- **Background.** `gpt-image-2` can't make transparent backgrounds (and a Gemini test returned an opaque JPEG
  too). Every sprite is therefore generated on flat magenta `#FF00FF` and keyed out by `tools/process_art.py`.
- **Prompt template for characters** (1024 × 1536), with `<subject>` replaced per character:

  > Game sprite sheet, gothic dark fantasy style, isometric 3/4 top-down view. A single `<subject>`, small,
  > full body, walking animation. Strict grid layout: 8 rows and 4 columns, equal-size cells, character
  > centered in each cell, same size and same design in every cell, no text, no labels, no grid lines, no
  > shadows on the ground. Each ROW is one facing direction, top to bottom: facing down toward viewer (south),
  > down-left (southwest), left (west), up-left (northwest), away from viewer (north), up-right (northeast),
  > right (east), down-right (southeast). Each COLUMN is a successive walk-cycle frame. Painterly gothic
  > game-art, muted desaturated colors, strong rim light. Background: perfectly flat solid pure magenta
  > #FF00FF everywhere, no gradient.

- **Subjects:** (there was also a hero knight sheet, "in dark steel plate armor with a tattered crimson cape";
  it, and the skeleton and ghoul sheets, now serve only as design references for their walk cycles)
  - undead skeleton warrior with a rusty sword and a broken round shield, glowing blue eye sockets
  - hunched pale grey ghoul with long claws and torn rags, feral
  - giant black cave spider with eight hairy legs and red eyes, legs moving in a scuttling cycle
  - floating hooded wraith in tattered black robes with ghostly green glow and skeletal hands
  - horned red-black demon brute with bat wings folded and a cleaver, muscular
- **Item icons** (1536 × 1024): a 6 × 4 grid listing the 24 icons in the order of the `META.items` keys
  (weapons, bows, helms, armor, gloves, boots, rings, amulets, potion), on magenta. These are the first 4 rows of
  `items.webp` (6 × 7 cells of 96 px).
- **The scroll of frost** (row 9 of `items.webp`, `frostscroll`): two 3 × 2 sheets of frost scroll designs on
  magenta, Google `gemini-3.1-flash-image` (1K, 3:2, ~$0.07 each): `tools/raw/scrolls.png` from a prompt ("painted
  dark-fantasy RPG inventory icon style … every icon is a magic spell scroll of Frost / Ice Blast, each a different
  design: 1) a rolled parchment scroll tied with a pale blue ribbon and a blue wax seal stamped with a snowflake,
  frost on its edges; …"), and `tools/raw/scrolls2.png`, an `edit` with item icons from the atlas as the style
  reference. The picked design is cell 1 of `scrolls.png` (A1); the other eleven are keyed in
  `assets/unused/scrolls`. (OpenAI had no credits left at the time.)
- **Fire bombs** (row 8 of `items.webp`, `firebomb1`–`firebomb6`; `tools/raw/firebombs.png`, OpenAI `gpt-image-2`
  medium 1536 × 1024, ~$0.08): a 3 × 2 sheet on magenta of six designs of a hand-thrown fire bomb, "a small
  ceramic container filled with lamp oil, meant to shatter on impact … All unlit: no fire, no flames, no glow".
  Each design is described in [Fire bombs](#fire-bombs). Added by `add_items.py` like the newer icons.
- **Newer item icons** (rows 5–7 of `items.webp`, 18 icons; built by `tools/add_items.py`, ~$0.14):
  - `tools/raw/items2.png`: Google `gemini-3.1-flash-image` `edit` (1K, 3:2) with the old atlas on magenta as a
    style reference, asking for a 6 × 3 sheet of broadsword, bastard sword, knight's greatsword, bearded axe, great
    axe, hunting bow, composite bow, war bow, iron helm, visored helm, studded leather, chain mail, full plate,
    plated gauntlets, heavy gauntlets, greaves, heavy sabatons and a quiver, "in exactly the same art style …
    no glow, no magical effects". It kept the reference's 6 × 4 layout, copied several old icons and painted the
    top rows on dark purple, so `add_items.py` takes only 13 cells (the swords, axes, hunting bow, both helms,
    studded leather, both gauntlets, chain mail and the quiver) and keys each cell against its own border colour
    (flood fill from the border, enclosed background too, plus the magenta key and despill).
  - `tools/raw/items3.png`: OpenAI `gpt-image-2` (medium, 1536 × 1024), a 3 × 2 sheet on magenta for the rest:
    war bow, composite bow, full plate, iron greaves, heavy sabatons (and a belt pouch, unused).
  - `tools/raw/crossbows.png`: Google `gemini-3.1-flash-image` `edit` (1K, 3:2, ~$0.07) with six bow and weapon
    icons from the atlas on magenta as the style reference, a 3 × 2 sheet on magenta of six crossbow designs
    ("painted fantasy game inventory icons in exactly the same art style … no glow, no magic effects"). Cell 0 (dark
    oak stock, blackened steel prod, a crank) is the Heavy Crossbow (`crossbow`, row 9), cell 2 (brass fittings, a
    carved stock) the Gilded Arbalest (`arbalest`); the other four are unused.
    (OpenAI's safety system refused the same request.)
  - **The satchel** (`tools/add_satchel.py`, `tools/raw/satchels.png`, ~$0.07): Google `gemini-3.1-flash-image`
    `edit` (1K, 3:2) with the chest, the opened chest, an urn and the bone pile on magenta as the style reference: a
    3 × 2 sheet of three leather satchel designs, closed (top row) and the same opened and empty (bottom row). Design
    1 (brown leather, a brass buckle, a coiled shoulder strap) is the props `satchel` and `satchelopen` (120 px high
    closed), in a row of their own at the bottom of `props.webp` (the script leaves the other props alone). All six
    are kept keyed out in `assets/unused/satchels` for later.
  - `tools/raw/crowd.png`: Google `gemini-3.1-flash-image` `edit` (1K, 3:2, ~$0.07) with six weapon icons from the
    atlas on magenta as the style reference: three flails and three polearms. Cell 0 (a light flail, wooden
    handle) is the Flail (`flail`), cell 1 (a spiked ball) the Morning Star (`morningstar`), cell 3 the Glaive
    (`glaive`), cell 5 (blackened steel and brass) the Halberd (`halberd`); rows 9–10 of `items.webp`.
  - `tools/raw/twinblades.png`: Google `gemini-3.1-flash-image` `edit` (1K, 3:2, ~$0.07; a first try at ~$0.07
    painted mostly forked blades and only its plain steel one was kept, as a second reference) with six weapon
    icons from the atlas on magenta as the style reference: six double-bladed swords. Cell 4 (curved blades, a red
    cloth grip) is the Twinblade (`twinblade`), cell 1 (brass guards) the Dervish Blade (`dervishblade`), cell 2
    (blackened steel, a moonstone in the grip) the Moonsteel Twinblade (`moonblade`); row 10 of `items.webp`.
  - `tools/raw/knuckles.png` (v276): Google `gemini-3.1-flash-image` `edit` (~$0.07) with six weapon and glove icons
    from the atlas on magenta as the style reference: six knuckle dusters. Cell 1 (iron wrapped in leather straps)
    is the Iron Knuckles (`ironknuckles`), cell 3 (blackened steel with spikes) the Spiked Knuckles
    (`spikedknuckles`); row 10 of `items.webp`. Since v281 both are drawn at 50 % of their cell (`SCALE` in
    `tools/add_items.py`), so they look smaller than a sword.
  - `tools/raw/shortswords.png` (v277): Google `gemini-3.1-flash-image` `edit` (~$0.07) with six sword and weapon
    icons from the atlas on magenta as the style reference: six clean short swords. Cell 0 replaces the original
    Short Sword icon in its own cell (`REPLACE` in `tools/add_items.py`): the first one was rusty and red-stained
    and looked bloody, too creepy for the hero's first weapon. Since v280 it is drawn at 60 % of the cell (v279: 75 %)
    (the `scale` in `REPLACE`), so it looks shorter than the Longsword (every other icon fills its cell).
  - The **quiver** icon (`quiver`) isn't used yet; it is meant for limited ammo (todo #15).
- **Stairs up** (built by `tools/add_stairs.py`, ~$0.07): `tools/raw/stairs_up.png`, Google
  `gemini-3.1-flash-image` `edit` (1K, 1:1) with the stairs down (on magenta) as the style reference: "a NEW
  dungeon prop: a STAIRCASE GOING UP. A short flight of about six worn stone steps ... between two low stone side
  walls ..., ending at the top in a dark arched opening ..., on a flat solid pure magenta (#FF00FF) background".
- **Stairs down** as a flight (v263, `tools/raw/stairs_down.png`, ~$0.14 with one rejected try): Google
  `gemini-3.1-flash-image` `edit` (1K) with the old one-tile pit (`stairs`) as the only reference: the same open
  pit with steps going down, larger, on magenta; `tools/add_stairs.py` fits it to the 2 × 3 footprint.
- **Dirt and searched bones** (built by `tools/add_props.py`, ~$0.14 for the two used images, ~$0.26 with the
  rejected dirt and the replaced arch-door sheet):
  - `tools/raw/dirt_b.png`: Google `gemini-3.1-flash-image` `edit` (1K, 1:1) with `wall.jpg` and `floor.jpg` as
    style references: "a NEW seamless tileable square texture of dark cave earth: rough packed brown soil with
    embedded stones and pebbles, a few thin roots, crumbly clumps … even flat lighting". It wasn't quite
    seamless, so the script blends it with a half-offset copy of itself. (The other candidate, finer soil from
    OpenAI `gpt-image-2`, was rejected.)
  - `tools/raw/bones_searched.png`: Google `gemini-3.1-flash-image` `edit` (1K, 4:3) of the original bone pile on
    magenta: "the same bones after someone has searched through them … scattered and spread out flat over a
    wider area, a lower and sparser pile". Keyed with `add_items.py`'s `key_cell`, keeping every loose bone,
    scaled to 200 px wide.
  - `tools/raw/doors.png` (~$0.07): Google `gemini-3.1-flash-image` `edit` (1K, 3:2) of a door leaf cut from an
    earlier arch-and-leaf sheet (itself an edit of the original door): "TWO new door leaves … a plain RECTANGLE with
    a flat top (no arch, no stone frame, no threshold, no wall), proportioned 3 wide by 4 tall, thick vertical oak
    planks with iron straps and studs. LEFT: two horizontal iron strap hinges and a ring handle. RIGHT: … an
    iron-banded cross brace and a small barred viewing grate". Each is cropped inside its edge to a fully opaque
    192 × 256 rectangle.
- **Props** (1536 × 1024): a 4 × 2 grid (closed chest, open chest with glowing gold, arched gothic door in a
  stone frame, descending stairway seen from above, lit brazier, skull-and-bone pile, cracked funeral urn,
  gold coin pile), on magenta.
- **The Rift portal** (`tools/add_portal.py`, 2026-11-25, ~$0.14): OpenAI `gpt-image-2.6-flare` `edit`, medium, transparent
  background, with `tools/raw/crypt.png` as the style reference, two candidates each:
  - `tools/raw/portal.png` (1024 × 1536): "a large ancient portal into another world: a tall arch of massive
    rune-carved standing stones, broken and mossy, with two thick pillars and a heavy lintel … faces the viewer
    squarely … the opening filled with a swirling vortex of violet and pale blue magical light … at the back edge of
    a low semicircular platform of worn flagstones and two shallow steps that spread toward the viewer". Candidate 1
    picked (it faces the viewer squarely, as a west–east arch must); candidate 2 (turned a little) is
    `assets/unused/portal/portal-alt.webp`.
  - `tools/raw/dial.png` (1536 × 1024): "a round stone dial set into the earth … a ring of large worn flagstones
    carved with glowing faint violet runes and twelve notches like a clock face, and an inner circle of smooth dark
    polished stone where offerings are laid … completely flat". Candidate 1 picked (nearest the 2:1 iso ellipse);
    candidate 2 is `assets/unused/portal/dial-alt.webp`.
  - The cut (`add_portal.py`): the portal at row 1030 (the vortex's bottom, where the pillars stand on the
    platform): above it the arch, below it the platform; anchor (511, 1030); scaled so the arch's outer width (790
    raw px) is 4.2 tiles (403 px); sheet at 0.6 of the raw size. The vortex's box comes from its colour (saturated
    blue-violet pixels). The dial is squashed to a 2:1 ellipse (plus 4 % of rim) 2 tiles in radius (271 px wide).
- **The surface** (`tools/add_surface.py`, ~$0.39 with a rejected grass):
  - `tools/raw/grass_a.png`: Google `gemini-3.1-flash-image` `edit` (1K, 1:1) with `floor.jpg` as a style
    reference: "lush dark green grass seen from above, short dense blades with small clumps, a few tiny clover leaves".
    A second grass made the same way copied the floor's flagstones and was dropped.
  - `tools/raw/grass_b.png`: OpenAI `gpt-image-2` (medium, 1024²), no reference: "patchy olive and yellow-green
    meadow grass with short tufts and a few small bare brown earth spots". Both are made seamless as `dirt.jpg` is
    (a half-offset copy blended in over a soft cross).
  - `tools/raw/trees.png` (OpenAI, 1536 × 1024): a 4 × 1 sheet of an oak, a fir, a dead tree and a birch on magenta,
    "each crown clearly above a visible bare trunk section". Cut by columns (the crowns reach past their cells).
  - `tools/raw/bushes.png` (OpenAI, 1536 × 1024): 4 × 2, four bushes and four ground details.
  - `tools/raw/crypt.png` (OpenAI, 1024²): "an old weathered stone CRYPT / mausoleum … on its LEFT visible wall … a
    large arched ENTRANCE … steps leading DOWN into complete darkness".
- **The trees** (`tools/raw/bigtree_*.png`, OpenAI `gpt-image-2.6-flare` medium, 1024 × 1536, transparent
  background; 2 candidates each for the first of each kind, 10 images ~$0.68, then one image for each of the two
  further variants, 10 images ~$0.68): the oak first, then the pine, birch, maple and dead tree with
  the same brief: "… painted in a detailed painterly gothic style (muted colours, dramatic soft light from the upper
  left) … isometric three-quarter top-down camera, about 30 degrees above the ground … CROWN: wide and expansive,
  but SPARSE and OPEN: foliage in separate loose clusters with many clear gaps … TRUNK: appropriately proportioned
  … with a clear bare section of trunk below the lowest branches. ROOTS: … a partly exposed root system spreading
  out over the ground … foreshortened … as a flat ellipse … All roots dwindle and fade smoothly into full
  transparency … no grass, no soil patch, no cast shadow", plus one line per kind (the pine's "tall straight
  reddish-orange flaky trunk and an open, irregular, flat-topped crown"; the birch's "white bark … airy crown of
  small light-green leaves in loose drooping clusters"; the maple's "wide rounded but open crown of separate clusters
  of red, orange and amber autumn leaves"; the dead tree's "only bare, twisted, gnarled grey-brown branches …
  broken-off limbs … a hollow knot; no leaves anywhere"). Of each pair the sparser crown was kept (the others are
  `bigtree_*_alt.png`). Their roots came out opaque, so `tools/add_bigtree.py` sinks them into the ground: over an
  ellipse around the ground point (about where the painted roots end), the roots' colour fades out (from 22 % to
  60 % of the way out), while the same root shapes, blurred and embossed (light from the upper left), come in as a
  shadow (up to 40 %) and highlight (up to 13 %) layer: in full from a third of the way through the fade (where the
  roots are still half coloured, half transparent), easing off to 45 % of that where the colour is gone, and fading
  out at the tips (70 % to 100 %). The cast shadow is made there too: the silhouette sheared, blurred 26 raw px, at
  up to 60 %. The first tree of each kind has its cut lines (ground point, crown cut, trunk band, root ellipse) set
  by hand in the tool (`TREES`); the variants' are fitted from the picture (`auto_fit`: the trunk's width, the
  ground point where the trunk flares out below it, the band following the trunk's edges, the ellipse fitted to the
  roots' spread), except where the fit is fooled: oak2's ground point (its trunk forks low) and birch2's (two
  trunks, its band set by hand to hold both). The variants' prompts vary the kind's line: oak2 "a short massive
  trunk that forks low into two great twisting limbs", oak3 "a straight upright trunk and a high, rounded crown",
  pine2 "slightly leaning, gently curved … a lopsided, wind-swept crown", pine3 "splits into two trunks halfway up",
  birch2 "Two slender white trunks … grow from one base", birch3 "a young silver birch … slim … slightly curving",
  maple2 "golden-yellow and orange leaf clusters", maple3 "Half its leaves have already fallen … deep red", dead2 "a
  broken-topped snag … snapped off high up", dead3 "A leaning, gnarled dead oak … a split in the trunk". The sheet
  keeps the trees at 1.12 × the game's size (`SCALE` 0.5 of the raw pictures), WebP quality 74, about 2.4 MB.
- **Keepers of the Crypt** (`tools/raw/keepers.png`, OpenAI `gpt-image-2` medium 1536 × 1024, ~$0.08): a 4 × 1
  sheet on magenta of four "ordinary living HUMAN merchant[s] who [have] set up shop deep in a dungeon … Friendly,
  weathered and human, not creepy, not undead, faces clearly visible", standing, facing down-left. A first sheet of
  hooded, skeletal and monk-like keepers (~$0.08) was rejected as too creepy.
- **The keeper's stall** (`tools/raw/keeper_decor.png`, Google `gemini-3.1-flash-image` `edit`, 1K, 3:2, ~$0.07,
  with the props on magenta as a style reference): a 4 × 2 sheet "in exactly the same art style, camera angle …" of a
  trestle table with wares, a weapon rack, an open chest of trinkets, a shelf of potions, crates and sacks, a barrel of
  swords, a lantern on a post and a round red rug. `tools/add_market.py` keys both sheets (`add_items.py`'s
  `key_cell`), scales each figure (keepers 220–230 px tall), and packs them into new rows of `props.webp`. The rug
  spreads past its grid cell into the lantern's, so it is cut from its own columns (x 848–1264, in the gap
  between the two) instead of its cell.
- **Boss-room furnishings** (`decor.png`, Google `gemini-3.1-flash-image` `edit`, 1K, aspect 3:2, ~$0.07):
  the props sheet as a style reference, asking for a new sheet "in exactly the same art style, camera angle,
  lighting, painterly detail and scale": a 4 × 2 grid of a black stone and bone throne with a spiked back, a
  blood-stained altar with a skull and black candles, a wrought-iron candelabrum with lit candles, a heap of
  skulls, a tattered dark green banner with a skull on an iron pole, a broken gothic pillar with rubble, a
  closed stone sarcophagus, and a green summoning circle. The circle isn't used (its six-pointed star read
  like a religious symbol); the game draws its own.
- **Textures** (1024²): "seamless tileable … dark gothic dungeon floor of worn irregular grey flagstones" and
  "… dungeon wall of large rough grey stone blocks with mortar, moss and grime".

**`tools/process_art.py`** (`python process_art.py <raw_dir> <out_dir>`, needs Pillow + NumPy):

- **Soft chroma key:** alpha comes from the "magentaness" `min(r, b) − g`. Edge pixels are un-mixed from the
  key colour, and remaining magenta spill is removed.
- **Fragment cleanup (icons, props):** stray islands from neighbouring cells are dropped. Islands that are
  small, or that touch the cell border, are removed.
- **Monster sheets (spider, wraith, demon):** the AI let figures cross the 4 × 8 grid lines (heads sliced into
  the cell above, legs into the cell below), so frames are *not* cut by the grid. Each figure is a whole
  connected component of the keyed sheet (`components()` from `walk_cycle.py`, specks under 2 % dropped),
  assigned to the cell that holds its centroid; a component wider or taller than 1.4 cells (two touching
  figures) is split along the grid lines. Only the base rows S, SW, W, NW, N are used, and SE, E, NE are their
  horizontal mirrors, because several of the AI's right-facing rows faced the wrong way (for example the
  skeleton's E row faced down-right). One scale per monster makes the 90th-percentile figure height 124 px.
  Each frame goes into a 152 px tall frame with the head-and-shoulders (top 45 %) alpha centroid centred and
  the lowest pixel at `footY + 4` (`footY` = 128); the frame width is the narrowest that fits every frame.
  Saved as WebP.
- **Icons and props:** icons are fitted into 96 px cells; props are scaled to 45 % and packed into a strip.
  If `decor.png` exists, its first 7 cells are found as whole components (`figures()`, so rubble and flames stay
  with their prop), scaled to the same pixel scale (45 % × 1536 / 1264) and appended to the strip.
- **Textures** are resized to 512 px JPEGs.
- **`meta.json`** gets the frame sizes and atlas coordinates. When assets are regenerated, copy its contents
  into the `META` constant in `index.html`.
- `process_art.py` keeps every existing `meta.json` character entry with 8 frames (built by `walk_cycle.py`)
  and skips those characters, so it never overwrites a walk-cycle sheet.

### Walk cycles (hero, skeleton, ghoul)

A single AI image can't be trusted to invent a walk cycle: asked for a whole 8 × 4 direction grid, the model
draws one pose 32 times. So these characters are generated **one direction per image, painted over a pose
guide**. `tools/walk_cycle.py` takes the character as its first argument, and `CHARS` holds each one's gait
and frame settings. The hero is described first; the [skeleton and ghoul](#skeleton-and-ghoul) differences
follow.

- **Pose model.** `tools/walk_cycle.py` has a small 3D stick figure (1.75 m: hips at 0.95 m, 0.46 m thigh and
  shin, 0.17 m foot, arms 0.30 + 0.28 m). Over 8 phases the hip swings ±24° (cosine), the knee bends up to
  52° during swing, and the arms swing ±20° opposite to the same-side leg, with the elbow bending from 18° (arm
  back) to 32° (arm forward) and a fist blob at each hand. The upper body isn't rigid: the pelvis turns ±6° with
  the forward leg, the shoulders counter-rotate ±8°, the upper body shifts 3.5 cm sideways over the stance leg
  (the hips half as much), it leans 4° forward, and the head follows the shoulder motion at 60 %. The figure
  is lowered so its lowest point touches the ground, which gives the natural body bob. It is rotated to the ground facing angle
  (k × 45°) and projected with a 30° camera elevation (the 2:1 dimetric view), and parts are drawn far to near.
  Left limbs are blue and right limbs orange; a red dot marks the face.
- **Placeholders.** A base direction without an AI image falls back to these stick figures, rendered at game
  scale (~118 px tall, ground point at `footY`), so it still animates correctly in the game.
- **Guide** (`python walk_cycle.py guide <CHAR> <DIR> <out.png> --magenta --mannequin`): the 8 poses for one direction
  in a 4 × 2 grid (1200 × 880) on magenta, as a grey mannequin with thicker limbs (dark grey = left, light
  grey = right). Coloured limbs once leaked into the armour, so these sheets used the grey guide.
  `--limbs` instead of `--mannequin` draws one colour per limb (blue left leg, orange right leg, teal left arm,
  yellow right arm, grey torso). In a test on 2026-11-16 (a ranger, NW, `gpt-image-2.6-flare` and
  `gemini-nano-banana-2.1`), with the prompt saying the colours are only a guide and must not appear, nothing
  leaked and the legs followed the guide at least as well as with the grey one. See the `sprite-animation` skill.
  The test's scripts became the skill's tools (`.claude/skills/sprite-animation/tools/`).
- **Generation** (`google_media.py edit`, `gemini-3.1-flash-image`, 1K, aspect 4:3, ~$0.07 per direction). The
  inputs are the guide (as the image being edited), a clean crop of the knight from the original sheet in the
  same view (the original NW row actually faced NE, so that crop is mirrored), and a frame of the finished SW
  knight as the close-up design reference. The prompt names the view (S: front view walking toward the
  bottom; W: strict side profile facing left; NW: three-quarter back view walking to the top-left, face not
  visible; N: back view) and spells out the design (rounded dome great helm with a visor slit, nearly black
  steel with a reddish-brown sheen, red-brown straps, chainmail skirt, dark-red cape draped over both
  shoulders); without the explicit design, the S view drifted to a flat-topped helm and light grey plate. The prompt asks to paint over every mannequin with the knight, keeping each one's exact
  position, size and pose (dark grey = left, light grey = right), to copy only the *design* of the reference
  and not its pose, and to keep the flat magenta background. It also spells out the arms (frame 1 right arm
  forward and left arm back, frame 5 the reverse, frames 3 and 7 arms close to the body, fists at clearly
  different positions) and the torso (shoulders twist against the hips, slight forward lean and shift over the
  supporting leg); without that the model kept the reference's hanging arms and a stiff torso. Giving the
  knight as the main image and the guide only as a reference produced eight nearly identical poses.
- **Cleanup.** The model can leave flat grey mannequin pieces behind (found as large flat, unsaturated
  regions, values 150–240). A second edit pass on the result removes them ("remove the leftover flat grey
  shapes … change nothing else"). Where that also removed a limb, the missing part is copied from the
  neighbouring frame with the same pose (SW frame 2 got its forward right arm from frame 1, aligned on the
  helmet, filling only empty background pixels). `tools/raw/hero_walk_SW.png` is the cleaned result.
- **Build** (`python walk_cycle.py build <CHAR> tools/raw assets`):
  - Each figure is found as a whole connected component of the chroma-keyed image. Components are labelled on
    a 3× downsampled mask, and specks under 2 % of the largest are dropped. Each component is assigned to the
    4 × 2 cell that holds its centroid, so a grid line never cuts a figure (the original sheet had heads sliced
    off into the cell above).
  - One scale per direction: the median ratio of the pose model's bounding-box height to the AI figure's height.
  - Each frame is placed in an `fw × fh` frame (hero 144 × 152). Horizontally, the head-and-shoulders (top 45 %) alpha centroid is
    centred. Vertically, the figure's lowest pixel goes where the pose model's lowest foot is for that frame.
  - Base directions are S, SW, W, NW and N. SE, E and NE are horizontal mirrors of SW, W and NW. Mirroring
    swaps the legs, which in a walk cycle is just a half-stride phase shift.
  - Writes `assets/<char>.webp` and its entry in `assets/meta.json` (hero:
    `{"fw":144,"fh":152,"frames":8,"idle":3,"footY":128,"fpt":5}`), which must be copied into `META` in
    `index.html`.
- **Status:** all five base directions (and so all eight) of the hero use AI art. Every raw image was checked
  for leftover flat-grey guide pieces (none ≥ 150 px remain).

#### Keepers of the Crypt

The four keepers (Aldric, Borin, Mirela, Old Tobias) walk with the same pipeline, `CHARS` `keeper1`–`keeper4`:

| | keeper1 Aldric | keeper2 Borin | keeper3 Mirela | keeper4 Old Tobias |
|---|---|---|---|---|
| frame `fw × fh`, `footY` | 160 × 152, 128 | 168 × 152, 128 | 168 × 160, 136 | 160 × 152, 128 |
| forward lean, knee bend | 3, 0 | 2, 0 | 2, 0 | 10, 8 (stooped) |
| hip swing | 20 | 20 | 17 (long dress) | 15 (short steps) |
| arm swing (left, right) | 8, 16 | 16, 16 | 16, 3 | 10, 3 |
| arm forward offset | 10, 0 | 0, 0 | 0, 12 | 4, 6 |
| base elbow bend | 55, 18 (the pouch) | 20, 20 | 18, 85 (the basket) | 25, 40 (hand on the satchel) |
| `fpt` | 5 | 5 | 5 | 5.5 |

- **Generation:** Google's prepaid credit had run out, so these were made with **OpenAI** `gpt-image-2` `edit`
  (medium, 1536 × 1024, ~$0.075 per direction), with the same three inputs as the monsters: the mannequin guide
  (first, "keep its 4 × 2 layout and its magenta background"), the keeper cut from `tools/raw/keepers.png` (its
  front view, as the design reference) and, for every direction after SW, the first frame of the finished SW sheet.
  It followed the guides as well as Gemini did. The prompt (built per keeper and view) has the same parts as
  the monsters': paint over every mannequin keeping each pose, dark grey = left / light grey = right, the view
  sentence, an explicit design paragraph and what each hand holds, the per-frame legs and arms, "long clothes
  (cloak, coat, dress, apron) swing with the legs", no grey left, flat magenta.
  - Aldric: grey-streaked dark hair and short beard, green scarf, long dark-green hooded cloak with a thick fur
    collar, brown leather jerkin, belt pouches; a coin pouch in the left hand, a small lit lantern on the left hip.
  - Borin: short, stout, bald, a bushy black moustache, cream shirt with rolled sleeves, heavy leather apron; hammer
    and tongs on the left hip, big fists.
  - Mirela: dark curly hair under a deep-blue hooded cloak with gold trim (hood up), long blue dress; a wicker
    basket of potion bottles on the bent right forearm.
  - Old Tobias: stooped, wild white hair, white beard, round spectacles, long brown leather coat, dark scarf; a big
    satchel of scrolls at the right hip on a strap across the chest, the right hand on it.
- **Fixes:** Mirela's NW view first showed her basket in some frames and not in others (it would flicker); it was
  made again with "the basket … must look the SAME in all 8 frames: from this back-left view it is mostly hidden
  behind her body, with only its rim and a few bottle tops peeking out". Her side view reached above the default
  frame, so her frame is 160 tall (ground point 136). Old Tobias's satchel shows on his left side in the back
  views (the model's choice); it stays the same within each direction.
- **Raw images used:** `tools/raw/keeper<N>_walk_<DIR>.png`. In the mirrored rows (SE, E, NE) what a keeper holds
  changes hands.
- **Known flaw (keepers and the cast, except the hunter):** in the side and three-quarter views (SW, W, NW, and
  so SE, E, NE) frames 4–7 were painted like 0–3, so the same leg always leads and the walk glides instead of
  striding; the front and back views alternate only roughly. The hunter has been redone (see The cast); the
  others still have it.
- **Cost:** 21 images, about $1.58.

#### The twinblade master (the Hermit)

A slight, cloaked old man with a twinblade across his back, the story NPC `master` (sheet `master`, drawn at scale 1),
standing still at his shed's door (README, The surface: The shed; `SURF.npcs`). He doesn't walk, so his sheet
(`assets/master.webp`, `META.characters.master`: 112 × 176, `footY` 164; 152 and 140 before v276, too short for
his blade over the hood at his new size) has **one frame** in each of the 8 rows.
`tools/add_master.py` makes it from `tools/raw/master_design.png`, five standing views in one row (S, SW, W, NW,
N; an OpenAI image edit with `cast_design2.png` as the style reference, transparent background, ~$0.03), each cut
by its columns of opaque pixels, scaled so hood to soles is 132 px (since v276; the hero is 128 head to soles, but
broad in armor; v270 drew him at 0.8 of 112, a miniature, v271 at 122), its feet on `footY` and its cloak's middle in
the frame's middle; NE, E and SE are NW, W and SW mirrored. The script also writes the sheet's entry into
`assets/meta.json` and `META`, and makes the shed's picture.

#### The healer

Aldric the Healer (see The surface: Houses), a sturdy, bearded man in a linen robe and a stained leather apron with
herb pouches. His sheet (`assets/healer.webp`, 112 × 176, `footY` 164, one frame a row) is made by the same script
the same way from `tools/raw/healer_design.png` (five standing views; an OpenAI image edit with
`master_design.png` as the style and layout reference, transparent background, ~$0.03), head to soles 128 px
(`HEALER_HEIGHT`, each view's own top). His shadow: `CHAR_SHADOW.healer`.

#### The cast (villagers and nobles)

Eight more walking characters, so far only for the sandbox's character viewer: a **hunter**, a **huntress**, a
**village girl** and a **village boy**, a **duke**, a modest **princess**, a **female blacksmith** (`smithess`) and a
**sorcerer**. Their sheets are not loaded at start-up (`CAST_SRC`, `loadCast`); `CAST_NAMES` names them and
`CAST_SCALE` draws the children smaller (girl 0.7, boy 0.74) and the huntress and princess a little smaller (0.97,
0.95).

- **Designs:** two 4 × 1 front-view sheets on magenta (`tools/raw/cast_design1.png`, `cast_design2.png`), OpenAI
  `gpt-image-2` `edit` with `tools/raw/keepers.png` as the style reference ("EXACTLY the same art style, lighting,
  rendering, camera angle, scale and framing"), ~$0.075 each; each figure was cut out by the columns of
  non-magenta pixels.
- **Walk cycles:** as for the keepers (OpenAI `edit`, the guide, the design crop, the first SW frame), with these
  `CHARS` and what each holds:

| | frame `fw × fh`, `footY` | lean, hip swing | arm swing (left, right) | holds |
|---|---|---|---|---|
| hunter | 176 × 152, 128 | 4, 23 | 6, 18 | a longbow upright in the left hand, a quiver on the back |
| huntress | 176 × 152, 128 | 3, 22 | 6, 18 | the same |
| girl | 144 × 152, 128 | 2, 24 | 18, 10 | wildflowers in the right hand (child proportions) |
| boy | 144 × 152, 128 | 3, 26 | 20, 12 | a wooden toy sword in the right hand (child proportions) |
| duke | 176 × 152, 128 | 0, 19 | 4, 14 | the left hand on his rapier's hilt (elbow 60) |
| princess | 160 × 152, 128 | 1, 16 | 10, 10 | nothing (a long dress, short steps) |
| smithess | 168 × 152, 128 | 3, 21 | 16, 10 | a smith's hammer hanging from the right hand |
| sorcerer | 176 × 176, 152 | 5, 16 | 12, 4 | a staff taller than him in the right hand (elbow 70); a taller frame for it; `fpt` 5.5 |

- **Fixes:** one request failed and was sent again; the female blacksmith's S and N views first lost the hammer and
  were made again with "in ALL 8 frames her RIGHT hand … grips the wooden handle of a heavy iron smith's hammer …
  clearly visible in every frame".
- **Cost:** 2 design sheets and 43 walk images, about $3.45 (OpenAI).
- **The hunter, redone** (Google `gemini-3.1-flash-image` `edit`, 1K, 4:3, about $0.90 for 13 images), because his
  OpenAI sheet had the stride flaw above. The inputs were the guide, `ref_hunter` (the design crop) and the first
  OpenAI SW frame; the prompt (built per view) names the legs **near** and **far** in the side views and spells out
  every frame, with "5: the FAR leg far forward … the NEAR leg far BACK … the OPPOSITE of frame 1, NOT a copy of
  it" and "frames 5–8 must look clearly different from frames 1–4: the legs have swapped places".
  - **W** and **NW** came out right at once (W: in a profile the halves share a silhouette, so it was checked by
    which boot overlaps the other; NW: `stride_check.py`). W kept flat grey guide hands in two frames, removed with
    a second edit ("repaint every flat light grey hand as … a dark brown leather glove … change nothing else").
  - **SW** took five tries. The first was right by `stride_check` except frame 0, and a patch (frame 1 in its
    place) still looked odd in the game: the lower-left boot led in almost every frame, frames 0 and 1 stalled, and
    the head jumped. A try given a W frame as the look reference mixed profile figures in; two given the front-view
    frame came out facing the viewer. The one used gave a three-quarter frame of the first try as the look
    reference, described the legs by picture cues ("1: the NEAR (left) leg steps forward: its boot is planted
    directly BELOW the other boot in the image … 5: the FAR (right) leg steps forward: its boot is planted far to
    the lower LEFT … the boots are WIDE apart left-right, the widest stance of all 8 frames … NOT a copy") and added
    "BODY ANGLE: a three-quarter view exactly like the third reference image: his chest, hips and face are turned
    about 45 degrees to the LEFT … NOT facing the viewer straight on, and NOT in full profile". Its frame 6 is
    painted a little taller, so the head rises about 9 px more on that step.
  - **S** (front view): two tries kept both feet at nearly the same height, with the same foot slightly lower in
    almost every frame, despite describing the feet by image side ("the foot on the RIGHT side of the image … is
    clearly LOWER"). The S row was put together from the two tries' frames by `stride_check`'s *low* measure: the
    four frames whose right-side foot is lower for frames 0–2 and 7, the four whose left-side foot is lower for
    3–6 (all from the second try but frame 7, from the first; the second try's frame 0, which lost the bow, unused).
  - **N** (back view): the second try (the feet described by image side) alternates; the first did not.
  - `tools/stride_check.py` passes all five rows; the old OpenAI SW, W and NW fail it.
  - The look is Gemini's: a little cleaner and more saturated than the other OpenAI-made characters.

#### Skeleton and ghoul

Same pipeline, with these `CHARS` settings (angles in degrees; arm values are left, right):

| | hero | skeleton | ghoul |
|---|---|---|---|
| frame `fw × fh`, `footY` | 144 × 152, 128 | 176 × 152, 128 | 160 × 162, 138 |
| forward lean (rotation of the upper body about the hip axis) | 4 | 4 | 25 |
| constant knee bend (half taken up at the hip, feet kept flat) | 0 | 0 | 24 |
| hip swing amplitude | 24 | 22 | 19 |
| arm swing amplitude | 20, 20 | 5, 12 | 14, 14 |
| constant forward offset of the upper arm | 0, 0 | 12, 4 | 8, 8 |
| base elbow bend (+14 when the arm is fully forward) | 18, 18 | 75, 28 | 14, 14 |
| `fpt` (frames per tile) | 5 | 5 | 5.5 |

The skeleton's left forearm is held bent in front (the shield) and barely swings, and the sword arm has a
short swing. The ghoul is hunched with bent knees, a shorter stride, and arms dangling in front.

- **Generation:** the same edit call with three inputs: the mannequin guide, a crop of the monster from its
  original sheet in the same view (cut with the component method above), and, for every direction after SW, a
  frame of the finished SW sheet as the close-up design reference. The prompt follows the hero's (paint over
  every mannequin, keep each pose, dark grey = left and light grey = right, the same per-frame leg
  description, copy only the design), with a per-monster design and motion text:
  - skeleton: aged brownish-bronze bones, glowing pale-blue eye sockets, rusted bronze shoulder and chest
    pieces, tattered loincloth; a rusty sword in the right hand (light grey arm) and a round wooden shield
    with an iron rim on the bent left forearm (dark grey arm), which barely moves.
  - ghoul: emaciated, pale grey-brown skin over ribs and sinews, long matted white-grey hair, gaping mouth,
    long black claws, ragged loincloth, bare feet; strongly hunched, knees always bent, arms dangling loosely
    in front.
  - views: S "front view, walks straight toward the viewer"; SW "three-quarter view, walks toward the viewer
    and to the left"; W "strict side profile, walks to the left, we see only its left side"; NW "three-quarter
    back view, walks away and to the left, face hidden"; N "back view, face not visible".
- **Fixes:** S (both monsters) left flat grey mannequin legs behind several figures; the cleanup pass removed
  them, repainting each as the monster's leg. Skeleton W twice came out with a second shield at its back; a
  cleanup pass removed it (the second row lost its shoulder armour). Ghoul N stays upright from behind even
  when the hunch is spelled out; it is used as is, and the ghoul's taller frame keeps it from being clipped.
- **Raw images used:** `tools/raw/skeleton_walk_<DIR>.png` and `tools/raw/ghoul_walk_<DIR>.png`. In the
  mirrored rows (SE, E, NE) the skeleton holds its sword in the left hand.
