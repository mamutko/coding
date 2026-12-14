// Sandbox: test scenarios for the game in index.html (see README, Sandbox). Loaded by index.html only when the
// address has ?sandbox, and inlined into the Claude artifact by the artifact-sandbox skill's build.py. It runs after the game's
// script and uses its globals; it changes nothing in the game itself. Instead of the title screen it shows a
// scenario picker; a scenario makes a strong test hero (never saved) and drops it into a prepared situation.
(() => {
  const css = document.createElement('style');
  css.textContent = `
  #sbPick { position: fixed; inset: 0; z-index: 60; display: flex; background: rgba(5,2,4,0.82);   /* the box centres with margin: auto, so a tall list scrolls from its top */
    padding: 16px max(16px, env(safe-area-inset-left, 0px)); overflow-y: auto; }
  #sbPick .box { margin: auto; max-width: 560px; width: 100%; border: 1px solid #5a4528; background: #120c0e; padding: 22px; box-shadow: 0 0 40px #000; }
  #sbPick h1 { font-family: Cinzel, serif; color: #c9a45c; font-size: 22px; letter-spacing: 2px; margin: 0 0 6px; text-wrap: balance; }
  #sbPick p { color: #b3aba0; font: 15px/1.45 'IM Fell English', Georgia, serif; margin: 0 0 14px; }
  #sbPick p.status { color: #c9a45c; font-size: 14px; }
  #sbPick p.status.err { color: #e07a6a; }
  #sbPick p.status[hidden] { display: none; }
  #sbPick button.sc { display: block; width: 100%; text-align: left; margin: 0 0 10px; padding: 12px 14px; background: #1c1316; border: 1px solid #5a4528;
    color: #e8dcc4; font: 15px/1.4 'IM Fell English', Georgia, serif; cursor: pointer; }
  #sbPick[hidden], #sbBar[hidden] { display: none !important; }
  #sbPick button.sc:disabled { opacity: 0.5; cursor: wait; }
  #sbPick button.sc:hover, #sbPick button.sc:focus-visible { border-color: #c9a45c; background: #26191c; outline: none; }
  #sbPick button.sc b { display: block; font-family: Cinzel, serif; color: #c9a45c; letter-spacing: 1px; font-size: 15px; margin-bottom: 2px; }
  #sbBar { position: fixed; z-index: 55; left: 50%; transform: translateX(-50%); top: calc(8px + env(safe-area-inset-top, 0px));
    background: rgba(12,8,10,0.85); border: 1px solid #5a4528; color: #e8dcc4; font: 13px/1.35 Georgia, serif; padding: 6px 10px;
    display: flex; gap: 10px; align-items: center; flex-wrap: wrap; justify-content: center; max-width: calc(100vw - 32px); font-variant-numeric: tabular-nums; }
  #sbBar .mood { font-family: Cinzel, serif; color: #c9a45c; letter-spacing: 1px; }
  #sbBar .choir { color: #f3dc8a; text-shadow: 0 0 6px rgba(230,200,74,0.8); }
  #sbBar .burn { color: #ff9a40; text-shadow: 0 0 6px rgba(255,120,40,0.8); }
  #sbLooks { display: flex; gap: 4px; align-items: center; }
  #sbLooks[hidden] { display: none !important; }
  #sbKeepers { display: flex; gap: 4px; align-items: center; } #sbKeepers[hidden] { display: none !important; }
  #sbLookPick { display: flex; gap: 6px; align-items: center; } #sbLookPick[hidden] { display: none !important; }
  #sbBar select { background: #1c1316; border: 1px solid #5a4528; color: #e8dcc4; font: 13px Georgia, serif; padding: 3px 6px; }
  .sbSounds { display: flex; gap: 4px; align-items: center; } .sbSounds[hidden] { display: none !important; }
  #sbBar .sbSounds button.on { border-color: #8fb6d0; color: #fff; background: #13263a; }
  #sbBar #sbKeepers button.on { border-color: #e3c060; color: #fff; background: #3a2c12; }
  #sbBar #sbLooks button.on { border-color: #e8893a; color: #fff; background: #3a1f12; }
  #sbPick h2 { font-family: Cinzel, serif; color: #8c7650; font-size: 13px; letter-spacing: 2px; margin: 16px 0 8px; }
  #sbBar button { background: #1c1316; border: 1px solid #5a4528; color: #e8dcc4; font: 12px Georgia, serif; padding: 3px 8px; cursor: pointer; }
  #sbBar button:hover { border-color: #c9a45c; }
  body.narrow #sbBar { top: auto; bottom: calc(150px + env(safe-area-inset-bottom, 0px)); font-size: 12px; }
  body.narrow #sbBar.top { top: calc(8px + env(safe-area-inset-top, 0px)); bottom: auto; z-index: 56; }   /* the character viewer: out of the hero's way */`;
  document.head.appendChild(css);
  const pick = document.createElement('div'); pick.id = 'sbPick'; pick.innerHTML = `<div class="box">
    <h1>Crypt Sandbox</h1>
    <p>The current game (v${VERSION}) with a strong test hero (never saved), dropped straight into a situation. Sound starts when you pick one. A bar at the top shows what the scenario is about.</p>
    <p id="sbStatus" class="status">Loading the game…</p>
    <h2>Surface</h2>
    <button class="sc" id="sbTrees"><b>Big trees</b>The surface with one of each of the five big trees (oak, Scots pine, silver birch, autumn maple, dead tree) standing around you on the lawn before the crypt; the forest beyond is the game's own. Each is three layers: roots and a soft moonlight shadow on the ground, the trunk sorted with you, the crown always on top and never fading. Walk around and under them: you show through the sparse crowns. <b>Layers</b> in the bar tints the three layers (roots red, trunk blue, crown green).</button>
    <button class="sc" id="sbHouse"><b>Into the house</b>A new level-1 hero on the surface, outside the garden gate of the village's cottage's fenced plot (a livestock gate on its east side). West of the house, inside the fence, the vegetable garden and the well; dirt paths lead out of the gates. Click the gate, then the door, to open them (or tick <i>Doors and gates open by themselves</i> under Options in the equipment overlay). Walk in: while you are inside the roof fades away to show the room: plank floor, plastered back walls, furniture, the hearth's glow. The front walls stay up. The bar shows whether you are inside, the roof's fade and the door's swing.</button>
    <button class="sc" id="sbTavern"><b>Into the tavern</b>A new level-1 hero on the surface, a step in front of the village tavern's door (10 × 8 tiles, 30 tiles south of the cottage). The road runs past its door. Click the door to open it and walk in: the roof fades, the sign over the door stays up with the walls, and the room inside has the bar counter, the stone hearth with its fire, tables with tankards and benches. The bar shows inside or outside, the roof's fade and the door's swing.</button>
    <button class="sc" id="sbSurface"><b>The surface</b>A new level-1 hero at depth 0, a few steps from the crypt's entrance. Garrick the Hunter calls out and walks over (voiced: turn the sound on). Walk the endless woods around it (the land is made as you go), then click the dark doorway to go down to depth 1.</button>
    <button class="sc" id="sbPond"><b>By the lake</b>A new level-1 hero on the surface, on the north shore of the lake on the big road's west side (below it on screen), west of the village. Still water under the moon: it mirrors the trees, bushes and you (the still things painted ahead, the moving ones each frame), earth banks on its far side, and now and then a fish rises. 8 scrolls of frost on key 6 to freeze it and walk on the ice.</button>
    <button class="sc" id="sbHermit"><b>The twinblade master</b>A new level-1 hero on the surface by the shed beyond the lake (south of it), a twinblade in hand, 3000 gold and twinblade mastery 75 (a Novice, ready for two lessons in a row). The Hermit, a cloaked old man at his door, calls out (voiced: turn the sound on) and teaches the twinblade for gold, up to Master.</button>
    <button class="sc" id="sbHermitBare"><b>The Hermit, empty-handed</b>As above, but with a longsword and no twinblade, and 0 twinblade mastery. Ask him to teach you: you say you have no twinblade, and he gives you one of his old ones (once).</button>
    <button class="sc" id="sbHealer"><b>The healer</b>A new level-1 hero at the cottage with the garden, at half life, a short sword in hand and 200 gold. Aldric the Healer, inside, won't talk to you while you hold a weapon: press an empty quick key (5) to put it away, then go in (he greets you) and pay to be healed. He sells no potions.</button>
    <h2>Fire bombs</h2>
    <button class="sc" id="sbFirePack"><b>Fire bombs: pack fight</b>Depth 3, 15 fire bombs equipped, four skeletons and three ghouls rushing in. Right-click to throw at a monster or a spot (up to 7 tiles). Key 1 is your longsword, 2 the bombs. Mind the flames: they burn you too.</button>
    <button class="sc" id="sbFireLast"><b>Fire bombs: the last two</b>Only two bombs equipped and three skeletons coming. After the second throw your hands are empty until you equip the longsword (key 1).</button>
    <button class="sc" id="sbFireYard"><b>Fire bombs: practice yard</b>30 bombs, a quiet room: three sleeping skeletons to burn (a burn wakes them) and two small stacks of bombs on the floor to pick up (they join your stack). Switch the fire's look in the bar to compare.</button>
    <h2>Market</h2>
    <button class="sc" id="sbMarket"><b>Keeper of the Crypt</b>Depth 6, in a keeper's furnished room, a few steps from the keeper (who walks up to you), with 3000 gold and things to sell or trade (a helm, an axe, a magic ring, potions, fire bombs). Click the keeper to open the market. Switch between the four keepers in the bar.</button>
    <h2>Dialogue</h2>
    <button class="sc" id="sbDialogue"><b>Dialogue</b>Depth 6, in Old Tobias's stall, with 1000 gold, playing the demo story (story/demo.js) instead of the game's. Tobias hails you as you come near and walks over; Vesper the Sorcerer wanders about the same room and talks only when clicked (you walk up to her); a champion skeleton asleep outside the room (9–13 tiles away) taunts you when you come within 6 tiles and see it. The game keeps running: lines move on by themselves (click the panel to hurry them), choices wait. Walk away mid-conversation to hear a reaction (a discount, a warning, a complaint); come back and it picks up where it stopped. The bar shows the story's properties; Reset story forgets everything.</button>
    <h2>Kiting</h2>
    <button class="sc" id="sbKite"><b>Kiting with a bow</b>Depth 7, a common hunting bow, in the middle of the level's big room, grown to 1.5 times its size (about 20–24 tiles a side): four cave spiders and two Pit Demons sleep around you (only a hit wakes them). Shoot one from more than 2.5 tiles away and it charges for 2 s, trailing dust. Key 1 is your longsword.</button>
    <h2>Dragon</h2>
    <button class="sc" id="sbDragon"><b>The dragon's lair</b>Depth 13, the first depth with a dragon: you stand at the north-west end of its lair (20–23 tiles a side, four pillars, braziers, the sealed guardian's chest), and on the gold hoard in the middle Nythrakar, the Crypt Wyrm, sleeps. Come within 4.5 tiles, or hit it, and it wakes with a roar: it walks after you, turns its whole long body, and bites, breathes fire (it sets you burning), sweeps its tail at you when you stand behind it, and beats its wings to throw you back. Strike any part of it; the head takes ×1.5. Slain, it spills its hoard: rare and magic items along its body, gold, potions and fire bombs. The bar's buttons make it attack at once, or start the scenario again.</button>
    <button class="sc" id="sbChest"><b>Guardian's chests</b>Depth 13, in the dragon's lair emptied of everything but six guardian's chests along its walls, all unsealed (no dragon, no guardians). Open them to see what a dragon's guardian's chest gives (a magic or rare item from 4 depths deeper, a normal chest's items, gold, and 3–5 scrolls of frost). Then play on: the rest of the level is the real game, with its monsters and the stairs down to depth 14.</button>
    <h2>Scrolls of travel</h2>
    <button class="sc" id="sbEscape"><b>Surface escape</b>Depth 5 with 2 scrolls of surface escape (key 4) and three skeletons a few steps away, waiting until hit. Press 4: you stand still and read the incantation for 4 s (its words over your head, phrase by phrase, a column of light growing), then you are carried up to the surface before the crypt's door, and the scroll becomes a scroll of return to depth 5. Let the skeletons bring you to 0 life while reading to see the read end in death.</button>
    <button class="sc" id="sbReturn"><b>Scroll of return</b>The surface, before the crypt's door, with a scroll of return to depth 9 (key 4). Press 4: 4 s of reading (a dark swirl sinking into the ground), then you are back at depth 9, newly made, and the scroll is gone.</button>
    <h2>The Rift</h2>
    <button class="sc" id="sbRift"><b>The portal and the dial</b>The surface before the Rift's portal (50 tiles north of the crypt), a level 12 hero who has reached depth 7, with two ordinary longswords, health potions and a rare ring in the pack. Drop items on the dial in front of the portal and hover the portal: its label names the realm they choose (the same ordinary items always give the same realm; the rare ring makes it a private one). Walk into the arch to go straight through: the Rift, 110 tiles across, its monsters of depth 7 spread through its rooms; walk back into the portal there (or click it) to come out (the sandbox never saves).</button>
    <h2>Crossbows</h2>
    <button class="sc" id="sbXbow"><b>Crossbows</b>Depth 18, in the middle of the level's big room, with the three best ranged weapons: the Gilded Arbalest equipped (key 5: 62–104 a bolt, a long 1.4 s reload), the Heavy Crossbow (key 4) and the War Bow (key 2) to compare. Two skeletons, two ghouls and two Pit Demons sleep around you; a hit wakes one. The bar shows each weapon's damage, reload and draw, the last shot and a tally per weapon. Key 1 is your longsword.</button>
    <h2>Weapons</h2>
    <button class="sc" id="sbArmoury"><b>The armoury</b>A hand-made level: you stand in a big hall with one ordinary (common) piece of every weapon and armor type laid out on the floor in rows, from the Short Sword to the Gilded Arbalest, flails, polearms and twinblades included, plus fire bombs and scrolls of frost, and 10 health potions in your pack. Up the corridor to the north (up on screen): five rooms of monster packs, ever stronger (depths 3, 6, 9, 12, 15; 5 to 12 monsters, champions in the last two). Down to the south: five small rooms of one or two monsters each, ever stronger (the same depths). Pick a weapon and try it on a crowd or on a single foe.</button>
    <h2>Edge walls</h2>
    <button class="sc" id="sbEdges"><b>Edge walls</b>A hand-made level to try thin walls that stand on the line between two tiles (the coming houses' walls), drawn here as stand-ins: tall half see-through panels for walls, low rails for fences and open windows, a red line on the ground. Inside a walled house (a door gap in its front, an inner wall splitting it, an open window you can see and shoot through but not climb), a fenced pen, a zigzag of walls corner to corner, and a lone wall to walk round. Click past them to watch routes go round; walk along them to slide. Two skeletons sleep in the house's back room, two wraiths beyond the zigzag (a hit wakes them: they come round by the door, and the wraiths' bolts stop at walls but fly through the window). A potion lies in the pen and one in the house. Key 2 is a hunting bow.</button>
    <h2>Characters</h2>
    <button class="sc" id="sbLooks2"><b>Character viewer</b>Walk around an empty big room as any character that has a sprite sheet: the hero, the monsters and the Keepers of the Crypt. Pick the look in the bar; click to walk, and watch every direction.</button>
    <h2>Lakes</h2>
    <button class="sc" id="sbLake"><b>The underground lake</b>Depth 8, on the shore of the huge lake room. The lake reaches out of sight; its far shores are the room's walls. Wraiths hover over the water in a loose group (only they can cross it). You carry 15 fire bombs (key 4): one that lands in the water sinks, but fire on the shore spreads its burning oil over the water. Drops fall from the ceiling now and then; watch the reflections ripple.</button>
    <button class="sc" id="sbFrost"><b>The scroll of frost</b>Depth 8, on the lake's shore with 6 scrolls of frost (key 4) and 15 fire bombs (key 5). Two skeletons, a ghoul and a champion skeleton stand within 5 tiles; the lake's wraiths hover beyond. Press 4: you read the incantation (1.6 s, over a rising cast sound: Gathering frost, the game's; the bar's Casting picker also has the two versions not picked, and a click there plays one with the incantation), then the frost blast (its wave shows the 5-tile reach) freezes the monsters near you for 6 s (champions 4 s) and the lake within 10 tiles. Walk out on the ice, throw a bomb onto it (it shatters and burns there), and get off before it cracks and melts: whoever is on it then drowns.</button>
    <h2>Music</h2>
    <button class="sc" id="sbPack"><b>Pack fight</b>Five skeletons rush you at depth 3. Four or more pursuers start the combat track. Kill them all and it switches back at once; run until they lose interest and it holds 6 s.</button>
    <button class="sc" id="sbDemon"><b>Pit Demon level</b>Depth 8 with a Pit Demon boss, next to its boss room. The 2nd, 5th and 9th play of each track is the choir version (use Next loop to skip ahead); stepping into the boss room plays the choir combat track.</button>
    <button class="sc" id="sbNormal"><b>Normal game</b>The usual title screen; its Scenarios button at the bottom left brings this list back.</button></div>`;
  const bar = document.createElement('div'); bar.id = 'sbBar'; bar.hidden = true;
  bar.innerHTML = '<span id="sbInfo">–</span><span id="sbKeepers" hidden>Keeper:' + [1, 2, 3, 4].map(n => `<button data-keeper="${n}">${KEEPERS[n].name.split(' ')[0]}</button>`).join('') + '</span><span id="sbLooks" hidden>Fire look:' + [[1, 'Blaze'], [2, 'Ember bed'], [3, 'Oil pool']].map(([n, l]) => `<button data-look="${n}">${l}</button>`).join('') + '</span>'
    + '<span id="sbLookPick" hidden>Look: <select id="sbLookSel"></select> Speed: <select id="sbSpeedSel">'
    + [0.05, 0.1, 0.15, 0.25, 0.35, 0.5, 0.75, 1, 1.5].map(v => `<option value="${v}"${v === 1 ? ' selected' : ''}>${v === 1 ? 'normal' : v + '×'}</option>`).join('') + '</select></span>'
    + '<span id="sbDrips" class="sbSounds" hidden>Drip:' + [[1, 'Plink'], [2, 'Hollow'], [3, 'Glassy'], [4, 'Echo']].map(([n, l]) => `<button data-drip="${n}">${l}</button>`).join('') + '</span>'
    + '<span id="sbSplash" class="sbSounds" hidden>Bomb splash:' + [[1, 'Plunge'], [2, 'Heavy'], [3, 'Gurgle']].map(([n, l]) => `<button data-splash="${n}">${l}</button>`).join('') + '</span>'
    + '<span id="sbCast" class="sbSounds" hidden>Casting:' + [[1, 'Gathering frost'], [2, 'Rising hum'], [3, 'Crystal riser']].map(([n, l]) => `<button data-cast="${n}">${l}</button>`).join('') + '</span>'
    + '<span id="sbDragonActs" class="sbSounds" hidden>' + [['bite', 'Bite'], ['breath', 'Breath'], ['tail', 'Tail'], ['buffet', 'Wings'], ['roar', 'Roar'], ['again', 'Again']].map(([k, l]) => `<button data-dact="${k}">${l}</button>`).join('') + '</span>'
    + '<span id="sbStory" class="sbSounds" hidden><button id="sbStoryReset" title="Forget the story: properties, who was met, conversations put aside">Reset story</button></span>'
    + '<span id="sbTreeBar" class="sbSounds" hidden><button id="sbLayers" title="Tint the big trees\' three layers: roots red, trunk blue, crown green">Layers</button></span>'
    + '<button id="sbNext" title="Start the next play of this track now">Next loop</button><button id="sbBack">Scenarios</button>';
  let mode = 'music';   // what the bar shows: 'music' or 'fire'
  // on the normal title screen (after Normal game, or a real hero's death) its Scenarios button (index.html) brings
  // the picker back through this
  window.sandboxOpen = () => { pick.hidden = false; };
  document.body.append(pick, bar);
  const mk = (base, rar, d) => { let it; for (let i = 0; i < 300; i++) { it = genItem(d, 0.3, base, rar, d + 2); if (it.rarity === rar) break; } return it; };
  function testHero(d, bombs = 0) {
    newGame(null);
    const h = G.hero; h.name = 'Tester'; h.saveId = 'sandbox'; h.lvl = 12; h.base.str += 35; h.base.dex += 25; h.base.vit += 45;
    G.depth = d; buildLevel(d); logEl.innerHTML = '';   // newGame logged depth 1's name
    h.equip.weapon = mk('longsword', 'rare', d); h.equip.chest = mk('chainmail', 'rare', d); h.equip.head = mk('ironhelm', 'magic', d);
    h.hotkeys[0] = { type: 'item', id: h.equip.weapon.id };
    const st = h.inv.find(it => it && it.pot === 'health'); if (st) st.count = 12;
    if (bombs) {   // the bombs in the weapon slot, the longsword in the pack (key 1), the bombs on key 2
      h.inv[h.inv.indexOf(null)] = h.equip.weapon; h.equip.weapon = makeBombs(bombs); h.hotkeys[1] = { type: 'bomb' };
    }
    recalc(); h.hp = h.st.maxHp; refreshUI();
  }
  // the test hero is never saved (it would show up among the real heroes, which share the browser storage);
  // its death goes back to the scenario picker instead of the title screen
  const isTest = () => G && G.hero && G.hero.saveId === 'sandbox';
  const realSave = saveHero, realDeath = showDeath;
  saveHero = () => isTest() ? false : realSave();
  showDeath = () => { if (!isTest()) return realDeath(); SURF.bigTreeAt = null; G.running = false; pick.hidden = false; bar.hidden = true; };
  const floorAt = (x, y) => G.map.t[y * G.map.w + x] === T_FLOOR && !G.objects.some(o => o.x === x && o.y === y && !o.walk);
  function start(m = 'music') {
    STORY = m === 'dialogue' ? STORIES.demo : (typeof STORIES !== 'undefined' && STORIES.story) || STORY_EMPTY; $('sbStory').hidden = m !== 'dialogue';
    $('sbTreeBar').hidden = m !== 'trees';
    mode = m; $('sbDragonActs').hidden = m !== 'dragon'; $('sbLooks').hidden = m !== 'fire'; $('sbKeepers').hidden = m !== 'market'; $('sbDrips').hidden = $('sbSplash').hidden = m !== 'lake'; $('sbCast').hidden = true; soundButtons(); $('sbLookPick').hidden = m !== 'looks'; bar.classList.toggle('top', m === 'looks' || m === 'dialogue'); $('sbNext').hidden = m !== 'music' && m !== 'surface'; lookButtons();
    audio(); pick.hidden = true; bar.hidden = false;
    G.running = true; G.camSnap = true; G.deathShown = false;
    $('screen').classList.add('hidden'); $('equip').classList.add('hidden'); $('heroCfg').classList.add('hidden'); hideTip();
  }
  // monsters placed rd[0]-rd[1] tiles from the hero on free floor; chasing, or asleep (a calm that never ends:
  // they ignore the hero until a hit or a burn wakes them)
  function place(types, rd, asleep) {
    const h = G.hero, spots = [];
    for (let y = Math.floor(h.y) - 9; y <= h.y + 9; y++) for (let x = Math.floor(h.x) - 9; x <= h.x + 9; x++) {
      const dd = Math.hypot(x + 0.5 - h.x, y + 0.5 - h.y); if (dd >= rd[0] && dd <= rd[1] && floorAt(x, y) && los(h.x, h.y, x + 0.5, y + 0.5)) spots.push([x, y]); }
    for (const t of types) { if (!spots.length) break; const [x, y] = spots.splice(Math.floor(Math.random() * spots.length), 1)[0];
      const m = makeMonster(t, x + 0.5, y + 0.5, G.depth, false, false, true); G.monsters.push(m);
      if (asleep) m.calm = { walked: -1e9, t: 1e9 }; else chase(m); }
  }
  // Sandbox only: grow a room to `factor` times its area (sides × √factor, centred, kept inside the map). Everything
  // in the new rectangle becomes floor (walls, doors and other rooms it overlaps open up; door objects there are
  // removed, other props stay), and the floor's new edge gets walls, as buildLevel makes them.
  function enlargeRoom(room, factor) {
    const m = G.map, k = Math.sqrt(factor), nw = Math.min(m.w - 6, Math.round(room.w * k)), nh = Math.min(m.h - 6, Math.round(room.h * k));
    const x0 = Math.max(3, Math.min(m.w - 3 - nw, room.cx - (nw >> 1))), y0 = Math.max(3, Math.min(m.h - 3 - nh, room.cy - (nh >> 1)));
    const inR = (x, y) => x >= x0 && x < x0 + nw && y >= y0 && y < y0 + nh;
    G.objects = G.objects.filter(o => !(o.type === 'door' && inR(o.x, o.y)));
    for (let y = y0; y < y0 + nh; y++) for (let x = x0; x < x0 + nw; x++) { const i = y * m.w + x; if (m.t[i] !== T_FLOOR) { m.t[i] = T_FLOOR; m.block[i] = 0; } }
    for (let y = y0 - 1; y <= y0 + nh; y++) for (let x = x0 - 1; x <= x0 + nw; x++) {
      const i = y * m.w + x; if (m.t[i] !== T_VOID) continue;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (m.t[(y + dy) * m.w + x + dx] === T_FLOOR) m.t[i] = T_WALL;
    }
    Object.assign(room, { x: x0, y: y0, w: nw, h: nh, cx: x0 + (nw >> 1), cy: y0 + (nh >> 1) });
  }
  const clearAround = r => { const h = G.hero; G.monsters = G.monsters.filter(m => Math.hypot(m.x - h.x, m.y - h.y) > r); };
  $('sbFirePack').onclick = () => {
    testHero(3, 15); clearAround(18); place(['skeleton', 'skeleton', 'skeleton', 'skeleton', 'ghoul', 'ghoul', 'ghoul'], [5, 8], false);
    start('fire'); log('Test: seven monsters rush you. Right-click to throw a fire bomb.', BOMB.color);
  };
  $('sbFireLast').onclick = () => {
    testHero(3, 2); clearAround(18); place(['skeleton', 'skeleton', 'skeleton'], [5, 8], false);
    start('fire'); log('Test: two fire bombs left. Key 1 is your longsword.', BOMB.color);
  };
  $('sbFireYard').onclick = () => {
    testHero(2, 30); clearAround(22); place(['skeleton', 'skeleton', 'skeleton'], [4, 6.5], true);
    const h = G.hero; for (const n of [2, 3]) { const it = makeBombs(n); dropItem(it, h.x, h.y); }
    start('fire'); log('Test: a quiet room. The skeletons sleep until burned.', BOMB.color);
  };
  // the lake scenario's sound pickers: a click picks a version (SOUND_LOOK, for this page's session) and plays it
  function soundButtons() {
    $('sbDrips').querySelectorAll('button').forEach(b => b.classList.toggle('on', +b.dataset.drip === SOUND_LOOK.drip));
    $('sbSplash').querySelectorAll('button').forEach(b => b.classList.toggle('on', +b.dataset.splash === SOUND_LOOK.splash));
    $('sbCast').querySelectorAll('button').forEach(b => b.classList.toggle('on', +b.dataset.cast === SOUND_LOOK.cast));
  }
  $('sbDrips').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; SOUND_LOOK.drip = +b.dataset.drip; soundButtons(); sfx('drip'); b.blur(); });
  $('sbCast').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; SOUND_LOOK.cast = +b.dataset.cast; soundButtons(); speak(incantClip(G.hero)); sfx('castrise', { dur: POTIONS.frost.time }); b.blur(); });
  $('sbSplash').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; SOUND_LOOK.splash = +b.dataset.splash; soundButtons(); sfx('plunge'); b.blur(); });
  function lookButtons() { $('sbLooks').querySelectorAll('button').forEach(b => b.classList.toggle('on', +b.dataset.look === LOOK.fire)); }
  $('sbLooks').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; setLook('fire', +b.dataset.look); lookButtons(); b.blur(); });
  // Big trees: the surface with one big tree of each kind around the hero's start (SURF.bigTreeAt, off again when
  // leaving the scenario)
  const bigOff = () => { SURF.bigTreeAt = null; BIGTREE_LAYERS = false; };
  $('sbTrees').onclick = () => {
    SURF.bigTreeAt = [[12, 23, 'oak'], [18, 25, 'pine'], [21, 19, 'maple'], [8, 19, 'birch'], [24, 25, 'dead']];   // world tiles; the hero starts at (15, 20)
    newGame(null); G.hero.name = 'Tester'; G.hero.saveId = 'sandbox'; refreshUI();
    start('trees'); $('sbLayers').classList.toggle('on', BIGTREE_LAYERS); log('Test: big oaks on the surface.', '#c9a45c');
  };
  $('sbLayers').onclick = e => { BIGTREE_LAYERS = !BIGTREE_LAYERS; surfaceBakeReset(); e.target.classList.toggle('on', BIGTREE_LAYERS); e.target.blur(); };   // (the tinted layers: painted again)
  const toHouse = (i, msg) => {   // a new hero outside house i's door (outside its plot's fence, if it has one)
    newGame(null); const h = G.hero; h.name = 'Tester'; h.saveId = 'sandbox'; refreshUI();
    const H0 = SURF.houses[i], { at: [hx, hy] } = H0, D = HOUSE_LOOKS[H0.look].door;
    h.x = hx + (D.t0 + D.t1) / 2 - G.surf.ox; h.y = hy + (H0.plot ? H0.plot.y1 : H0.ny + 1) + 1.5 - G.surf.oy; h.dir = 4; h.path = [];
    shiftSurface(); G.camSnap = true;
    start('house'); log(msg, '#c9a45c');
  };
  $('sbHouse').onclick = () => toHouse(0, 'Test: the house. Walk in through its door.');
  $('sbTavern').onclick = () => toHouse(1, 'Test: the tavern. Walk in through its door.');
  $('sbSurface').onclick = () => {
    newGame(null); G.hero.name = 'Tester'; G.hero.saveId = 'sandbox'; refreshUI();
    start('surface'); log('Test: the surface. The crypt is right ahead.', '#c9a45c');
  };
  $('sbPond').onclick = () => {   // on the lake's north shore (SURF.lake), facing it
    newGame(null); const h = G.hero; h.name = 'Tester'; h.saveId = 'sandbox'; refreshUI();
    const L = SURF.lake; let wy = Math.floor(L.at[1]); while (lakeWet(Math.floor(L.at[0]), wy - 1)) wy--;   // the first dry tile north of the middle
    h.x = L.at[0] - G.surf.ox; h.y = wy - 1.5 - G.surf.oy; h.dir = 0; h.path = [];
    h.inv[h.inv.indexOf(null)] = makePotion('frost', 8); h.hotkeys[5] = { type: 'use', pot: 'frost' }; refreshUI();   // 8 scrolls of frost on key 6
    shiftSurface(); G.camSnap = true;
    start('surface'); log('Test: the lake. Walk along its shore; press 6 to read a scroll of frost and walk on the ice.', '#c9a45c');
  };
  $('sbHermit').onclick = () => {   // two tiles in front of the twinblade master (SURF.npcs), at his shed (SURF.sheds)
    newGame(null); const h = G.hero; h.name = 'Tester'; h.saveId = 'sandbox';
    const n = SURF.npcs.find(q => q.char === 'master');
    h.x = n.at[0] + 0.5 - G.surf.ox; h.y = n.at[1] + 5.5 - G.surf.oy; h.dir = 4; h.path = [];
    h.equip.weapon = mk('twinblade', 'common', 4); h.hotkeys[0] = { type: 'item', id: h.equip.weapon.id };
    h.gold = 3000; h.mastery = { twinblade: { m: 75, lvl: 0 } }; recalc(); refreshUI();
    shiftSurface(); G.camSnap = true;
    start('surface'); log('Test: the twinblade master. Walk up to the Hermit at his door; ask him to teach you.', '#c9a45c');
  };
  $('sbHermitBare').onclick = () => {   // as sbHermit, without a twinblade: he gives one (story.js, master-ask noBlade)
    $('sbHermit').onclick(); const h = G.hero;
    h.equip.weapon = mk('longsword', 'common', 2); h.hotkeys[0] = { type: 'item', id: h.equip.weapon.id };
    h.mastery = {}; recalc(); refreshUI();
    log('Test: the Hermit, empty-handed. Ask him to teach you the twinblade.', '#c9a45c');
  };
  $('sbHealer').onclick = () => {   // before the cottage's door (SURF.houses[0]); the healer inside (SURF.npcs)
    newGame(null); const h = G.hero; h.name = 'Tester'; h.saveId = 'sandbox';
    const c = SURF.houses[0], D = HOUSE_LOOKS.cottage.door;
    h.x = c.at[0] + (D.t0 + D.t1) / 2 - G.surf.ox; h.y = c.at[1] + c.ny + 1.6 - G.surf.oy; h.dir = 4; h.path = [];
    h.gold = 200; recalc(); h.hp = Math.round(h.st.maxHp / 2); refreshUI();
    shiftSurface(); G.camSnap = true;
    start('surface'); log('Test: the healer. Put your weapon away (an empty quick key, e.g. 5), open the door and go in.', '#c9a45c');
  };
  $('sbEscape').onclick = () => {
    testHero(5); const h = G.hero, m = G.map;
    h.inv[h.inv.indexOf(null)] = makePotion('escape', 2); h.hotkeys[3] = { type: 'use', pot: 'escape' };
    G.monsters = G.monsters.filter(mo => Math.hypot(mo.x - h.x, mo.y - h.y) > 14);
    const spots = [];   // three skeletons 2-3.5 tiles away, standing still until hit
    for (let y = Math.floor(h.y) - 4; y <= h.y + 4; y++) for (let x = Math.floor(h.x) - 4; x <= h.x + 4; x++) {
      const dd = Math.hypot(x + 0.5 - h.x, y + 0.5 - h.y); if (dd >= 2 && dd <= 3.5 && floorAt(x, y) && !m.block[y * m.w + x]) spots.push([x, y]); }
    for (let i = 0; i < 3 && spots.length; i++) { const [x, y] = spots.splice(Math.floor(Math.random() * spots.length), 1)[0], mo = makeMonster('skeleton', x + 0.5, y + 0.5, 5, false, false, true);
      mo.calm = { walked: -1e9, t: 1e9 }; G.monsters.push(mo); }
    refreshUI(); start('escape'); log('Test: the scroll of surface escape. Press 4 to read it.', POTIONS.escape.color);
  };
  $('sbReturn').onclick = () => {
    testHero(0); const h = G.hero;
    h.inv[h.inv.indexOf(null)] = makePotion('return', 1, 9); h.hotkeys[3] = { type: 'use', pot: 'return' };
    refreshUI(); start('surface'); log('Test: the scroll of return to depth 9. Press 4 to read it.', POTIONS.return.color);
  };
  $('sbRift').onclick = () => {
    testHero(0); const h = G.hero; h.maxDepth = 7;
    for (const it of [genItem(3, 0, 'longsword', 'common', 3), genItem(3, 0, 'longsword', 'common', 3), genItem(9, 0, 'rubyring', 'rare', 9)]) h.inv[h.inv.indexOf(null)] = it;
    G.hero.surfAt = 'portal'; buildLevel(0); G.camSnap = true;
    refreshUI(); start('surface'); log('Test: the Rift\'s portal. Drop items on the dial to choose a realm; walk into the arch to enter.', '#b49ae6');
  };
  $('sbMarket').onclick = () => {
    for (let i = 0; i < 50; i++) { testHero(6); if (G.objects.some(o => o.type === 'keeper')) break; }
    const h = G.hero, k = G.objects.find(o => o.type === 'keeper');
    h.gold = 3000; h.hp = Math.round(h.st.maxHp * 0.6);
    for (const it of [genItem(4, 0, 'ironhelm', 'common', 4), genItem(5, 0, 'battleaxe', 'common', 5), genItem(6, 0, 'rubyring', 'magic', 6), makeBombs(3)])
      h.inv[h.inv.indexOf(null)] = it;
    // stand in the keeper's room about 4.5 tiles from it (or as near as there is floor), so it walks up to the hero;
    // the keeper's room cleared of anything else
    const kr = k.room; let best = null; for (let y = kr.y; y < kr.y + kr.h; y++) for (let x = kr.x; x < kr.x + kr.w; x++) {
      if (!floorAt(x, y) || G.map.block[y * G.map.w + x]) continue; const dd = Math.abs(Math.hypot(x - k.x, y - k.y) - 4.5); if (!best || dd < best[2]) best = [x, y, dd]; }
    if (best) { h.x = best[0] + 0.5; h.y = best[1] + 0.5; h.path = []; }
    G.monsters = G.monsters.filter(m => Math.hypot(m.x - h.x, m.y - h.y) > 16); refreshUI();
    start('market'); keeperButtons(); log('Test: a Keeper of the Crypt. Click it to trade.', '#e3c060');
  };
  // Dialogue: the demo story in Old Tobias's stall, Vesper the Sorcerer (a story NPC) in a corner of it, and a
  // sleeping champion skeleton 7-11 tiles from the room, in sight of a floor tile on the way
  $('sbDialogue').onclick = () => {
    STORY = STORIES.demo; loadCast('sorcerer');
    for (let i = 0; i < 50; i++) { testHero(6); if (G.objects.some(o => o.type === 'keeper')) break; }
    const h = G.hero, k = G.objects.find(o => o.type === 'keeper'), kr = k.room, m = G.map; k.look = 4; h.gold = 1000; h.story = null;
    const free = (x, y) => floorAt(x, y) && !m.block[y * m.w + x], inR = (x, y) => x >= kr.x && x < kr.x + kr.w && y >= kr.y && y < kr.y + kr.h;
    let best = null; for (let y = kr.y; y < kr.y + kr.h; y++) for (let x = kr.x; x < kr.x + kr.w; x++) {
      if (!free(x, y)) continue; const dd = Math.abs(Math.hypot(x - k.x, y - k.y) - 5); if (!best || dd < best[2]) best = [x, y, dd]; }
    if (best) { h.x = best[0] + 0.5; h.y = best[1] + 0.5; h.path = []; }
    // Vesper: the free room tile farthest from both the keeper and the hero (but not by a wall's door)
    let vb = null; for (let y = kr.y + 1; y < kr.y + kr.h - 1; y++) for (let x = kr.x + 1; x < kr.x + kr.w - 1; x++) {
      if (!free(x, y)) continue; const sc = Math.min(Math.hypot(x - k.x, y - k.y), Math.hypot(x + 0.5 - h.x, y + 0.5 - h.y) * 1.3); if (!vb || sc > vb[2]) vb = [x, y, sc]; }
    if (vb) { G.objects.push({ type: 'npc', char: 'vesper', sheet: 'sorcerer', x: vb[0], y: vb[1], fx: vb[0] + 0.5, fy: vb[1] + 0.5, dir: 0, anim: 0, moving: false, block: true, room: kr });
      m.block[vb[1] * m.w + vb[0]] = 1; }
    G.monsters = G.monsters.filter(mo => Math.hypot(mo.x - h.x, mo.y - h.y) > 22 && !mo.champ && !mo.boss);   // (other champions would taunt too)
    // the champion: on a floor tile outside the room 9-13 tiles from the hero, the shortest walk away
    let sp = null; const hx = h.x, hy = h.y;
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
      if (!free(x, y) || inR(x, y)) continue; const dd = Math.hypot(x + 0.5 - hx, y + 0.5 - hy); if (dd < 9 || dd > 13) continue;
      pathTo(h, x + 0.5, y + 0.5, false); const n = h.path.length; if (n && (!sp || n < sp[2])) sp = [x, y, n]; }
    h.path = [];
    if (sp) { const ch = makeMonster('skeleton', sp[0] + 0.5, sp[1] + 0.5, G.depth, false, true); ch.calm = { walked: -1e9, t: 1e9 }; G.monsters.push(ch); }
    refreshUI(); start('dialogue'); log('Test: the dialogue demo. Old Tobias is coming over.', '#e3c060');
  };
  $('sbStoryReset').onclick = e => { if (G && G.hero) { G.hero.story = null; DLG.c = null; DLG.cool = {}; } e.target.blur(); };
  function keeperButtons() { const k = G.objects.find(o => o.type === 'keeper'); $('sbKeepers').querySelectorAll('button').forEach(b => b.classList.toggle('on', k && +b.dataset.keeper === k.look)); }
  $('sbKeepers').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const k = G.objects.find(o => o.type === 'keeper');
    if (k) { k.look = +b.dataset.keeper; if (marketOpen()) openMarket(k); } keeperButtons(); b.blur(); });
  // a test hero at depth d in the middle of the level's big room, grown 1.5 times (regenerated until there is one),
  // with only the given monsters in it, asleep, at least 5 tiles away
  function bigRoom(d, types) {
    for (let i = 0; i < 100; i++) { testHero(d); if (G.map.rooms.some(r => r.big === 'horde')) break; }
    const h = G.hero, room = G.map.rooms.find(r => r.big === 'horde') || G.map.rooms[1];
    enlargeRoom(room, 1.5);   // the big room (16-20) to about 20-24 tiles a side
    // the hero in the middle of the big room, which holds only sleeping spiders and Pit Demons
    let best = null; for (let y = room.y; y < room.y + room.h; y++) for (let x = room.x; x < room.x + room.w; x++)
      if (floorAt(x, y)) { const dd = Math.hypot(x - room.cx, y - room.cy); if (!best || dd < best[2]) best = [x, y, dd]; }
    h.x = best[0] + 0.5; h.y = best[1] + 0.5; h.path = []; G.camSnap = true;
    const inRoom = m => m.x >= room.x - 1 && m.x < room.x + room.w + 1 && m.y >= room.y - 1 && m.y < room.y + room.h + 1;
    G.monsters = G.monsters.filter(m => !inRoom(m) && Math.hypot(m.x - h.x, m.y - h.y) > 22);
    const spots = []; for (let y = room.y; y < room.y + room.h; y++) for (let x = room.x; x < room.x + room.w; x++)
      if (floorAt(x, y) && Math.hypot(x + 0.5 - h.x, y + 0.5 - h.y) >= 5) spots.push([x, y]);
    for (const t of types) { if (!spots.length) break;
      const [x, y] = spots.splice(Math.floor(Math.random() * spots.length), 1)[0];
      const m = makeMonster(t, x + 0.5, y + 0.5, d, false, false, true); m.calm = { walked: -1e9, t: 1e9 }; G.monsters.push(m); }
  }
  $('sbKite').onclick = () => {
    bigRoom(7, ['spider', 'spider', 'spider', 'spider', 'demon', 'demon']);
    const h = G.hero, bow = genItem(7, 0, 'huntingbow', 'common', 7);
    h.inv[h.inv.indexOf(null)] = h.equip.weapon; h.equip.weapon = bow; h.hotkeys[1] = { type: 'item', id: bow.id }; recalc(); refreshUI();
    start('kite'); log('Test: the big room. Shoot a sleeper from afar and watch it charge.', '#c9a45c');
  };
  // The dragon's lair: the game's own (depth 13, the first dragon depth: see README, The dragon), the hero 2 tiles in
  // from its north-west wall
  $('sbDragon').onclick = async () => {
    $('sbDragon').disabled = true; await loadDragonArt(); $('sbDragon').disabled = false;
    testHero(DRAGON_FROM);
    const m = G.map, room = m.bossRoom, h = G.hero;
    let best = null; for (let y = room.y; y < room.y + room.h; y++) for (let x = room.x + 1; x < room.x + 5; x++)
      if (floorAt(x, y) && !m.block[y * m.w + x]) { const dd = Math.abs(y - room.cy) + Math.abs(x - room.x - 2); if (!best || dd < best[2]) best = [x, y, dd]; }
    h.x = best[0] + 0.5; h.y = best[1] + 0.5; h.path = []; G.camSnap = true;
    G.monsters = G.monsters.filter(mo => mo.parts || Math.hypot(mo.x - h.x, mo.y - h.y) > 28);
    start('dragon'); log('Test: the dragon\'s lair. Nythrakar sleeps on its hoard.', '#7fe08a');
  };
  // Guardian's chests: the dragon's lair at depth 13 emptied of everything (dragon, monsters, pillars, braziers,
  // skull piles, hoard) and given 6 unsealed guardian's chests (each with 3-5 scrolls of frost) along its north-east and
  // north-west walls; the level has no boss, so none is sealed. The rest of the level is left as built.
  $('sbChest').onclick = async () => {
    $('sbChest').disabled = true; await loadDragonArt(); $('sbChest').disabled = false;
    testHero(DRAGON_FROM);
    const m = G.map, h = G.hero, r = m.bossRoom;
    const inR = o => o.x >= r.x && o.x < r.x + r.w && o.y >= r.y && o.y < r.y + r.h;
    G.monsters = G.monsters.filter(mo => !mo.parts && !mo.bossRoom); m.boss = null; m.hoard = null;
    for (const o of G.objects) if (inR(o)) m.block[o.y * m.w + o.x] = 0;
    G.objects = G.objects.filter(o => !inR(o));
    const wallAt = (x, y) => m.t[y * m.w + x] === T_WALL, spots = [];
    for (let x = r.x + 2; x <= r.x + r.w - 3; x += 3) if (wallAt(x, r.y - 1) && floorAt(x, r.y)) spots.push([x, r.y]);
    for (let y = r.y + 3; y <= r.y + r.h - 3; y += 3) if (wallAt(r.x - 1, y) && floorAt(r.x, y)) spots.push([r.x, y]);
    for (const [x, y] of spots.slice(0, 6)) { G.objects.push({ type: 'chest', x, y, used: false, block: true, boss: true, frost: ri(3, 5) }); m.block[y * m.w + x] = 1; }
    h.x = r.x + 3.5; h.y = r.y + 3.5; h.path = []; G.camSnap = true;
    start(); log('Test: a lair of unsealed guardian\'s chests. Open them, then play on.', '#7fe08a');
  };
  $('sbDragonActs').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; b.blur();
    if (b.dataset.dact === 'again') return $('sbDragon').onclick();
    const dr = G.monsters.find(mo => mo.parts && !mo.dead); if (dr) { dr.sleep = false; dr.state = 'chase'; dgStart(dr, b.dataset.dact); } });
  // Crossbows: the War Bow, the Heavy Crossbow and the Gilded Arbalest side by side at depth 18; the bar counts
  // each weapon's shots and the damage its arrows carry (before armor), wrapped around the game's releaseArrow
  const XB = {};   // weapon name -> { n: shots, sum: damage, last, crit }
  const realRelease = releaseArrow;
  releaseArrow = h => { const n = G.proj.length; realRelease(h); const a = G.proj[n];
    if (mode === 'xbow' && a) { const w = weaponOf(h), r = XB[w.name] = XB[w.name] || { n: 0, sum: 0 };
      r.n++; r.sum += a.dmg; r.last = a.dmg; r.crit = a.crit; XB.lastName = w.name; } };
  // The armoury: a level of its own (made here, not by buildLevel). A hall (22 x 22) in the middle; a chain of five
  // pack rooms to the north (up on screen: smaller x and y) and five small rooms to the south, each joined to the
  // one before by a 2-wide corridor. Every weapon and armor type lies on the hall's floor as a common item, in rows.
  function armouryMap() {
    const W = 200, H = 200, t = new Uint8Array(W * H).fill(T_VOID), rooms = [];
    const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? T_VOID : t[y * W + x];
    const floor = (x0, y0, w, h) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) t[y * W + x] = T_FLOOR; };
    const room = (x, y, w, h, kind) => { floor(x, y, w, h); const r = { x, y, w, h, cx: x + (w >> 1), cy: y + (h >> 1), kind }; rooms.push(r); return r; };
    const corr = (a, b) => {   // an L: along x at a's centre row, then along y at b's centre column, 2 wide
      const [x0, x1] = [Math.min(a.cx, b.cx), Math.max(a.cx, b.cx)], [y0, y1] = [Math.min(a.cy, b.cy), Math.max(a.cy, b.cy)];
      floor(x0, a.cy, x1 - x0 + 2, 2); floor(b.cx, y0, 2, y1 - y0 + 2); };
    const hall = room(89, 89, 22, 22, 'hall');
    let prev = hall; const north = [], south = [];
    for (let k = 1; k <= 5; k++) { const r = room(hall.x - 20 - 18 * (k - 1) + (k % 2 ? 3 : -3), hall.y - 20 - 18 * (k - 1), 12, 12, 'pack'); corr(prev, r); north.push(r); prev = r; }
    prev = hall;
    for (let k = 1; k <= 5; k++) { const r = room(hall.x + hall.w + 10 + 15 * (k - 1) + (k % 2 ? 3 : -3), hall.y + hall.h + 10 + 15 * (k - 1), 8, 8, 'duel'); corr(prev, r); south.push(r); prev = r; }
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (t[y * W + x] === T_VOID)   // walls round the floor
      for (let dy = -1; dy <= 1 && t[y * W + x] === T_VOID; dy++) for (let dx = -1; dx <= 1; dx++) if (t[(y + dy) * W + x + dx] === T_FLOOR) { t[y * W + x] = T_WALL; break; }
    const map = { w: W, h: H, t, at, seen: new Uint8Array(W * H), block: new Uint8Array(W * H), rooms, lake: null, lakeRoom: null, bossRoom: null, claims: new Set() };
    return { map, hall, north, south };
  }
  $('sbArmoury').onclick = () => {
    testHero(9);
    const { map, hall, north, south } = armouryMap(), h = G.hero;
    G.map = map; G.lakeFx = null; G.objects = []; G.monsters = []; G.items = []; G.proj = []; G.fx = []; G.texts = []; stopFireSounds(); G.fires = [];
    map.boss = null;
    const brazier = (x, y) => { G.objects.push({ type: 'brazier', x, y, block: true }); map.block[y * map.w + x] = 1; };
    for (const r of [hall, ...north, ...south]) { brazier(r.x, r.y); brazier(r.x + r.w - 1, r.y + r.h - 1); if (r === hall) { brazier(r.x + r.w - 1, r.y); brazier(r.x, r.y + r.h - 1); } }
    // the floor: every weapon type (by kind, then depth), then every armor type, then bombs and scrolls, in rows
    const keys = Object.keys(BASES).filter(k => BASES[k].slot !== 'ring' && BASES[k].slot !== 'amulet');
    const order = ['sword', 'axe', 'flail', 'polearm', 'twinblade', 'bow', 'head', 'chest', 'hands', 'feet'], grp = k => BASES[k].kind || BASES[k].slot;
    keys.sort((a, b) => order.indexOf(grp(a)) - order.indexOf(grp(b)) || BASES[a].lvl - BASES[b].lvl);
    const rows = []; for (const k of keys) { const g = grp(k); if (!rows.length || rows[rows.length - 1].g !== g) rows.push({ g, ks: [] }); rows[rows.length - 1].ks.push(k); }
    rows.push({ g: 'use', its: [makeBombs(10), makeBombs(10), makePotion('frost', 5), makePotion('frost', 5)] });
    rows.forEach((row, j) => { const its = row.its || row.ks.map(k => genItem(BASES[k].lvl, 0, k, 'common', BASES[k].lvl));
      its.forEach((it, i) => G.items.push({ item: it, x: hall.x + 3.5 + i * 2, y: hall.y + 2.5 + j * 2, t: Math.random() * 6 })); });
    // the monsters: packs to the north, one or two to the south, at depths 3, 6, 9, 12, 15
    const types = d => Object.keys(MON).filter(k => MON[k].minD <= d);
    const put = (r, d, list, champs) => { const spots = []; for (let y = r.y + 1; y < r.y + r.h - 1; y++) for (let x = r.x + 1; x < r.x + r.w - 1; x++) if (!map.block[y * map.w + x]) spots.push([x, y]);
      list.forEach((ty, i) => { const [x, y] = spots.splice(Math.floor(Math.random() * spots.length), 1)[0];
        G.monsters.push(makeMonster(ty, x + 0.5, y + 0.5, d, false, i < champs, i >= champs)); }); };
    north.forEach((r, k) => { const d = 3 * (k + 1), ts = types(d), n = [5, 6, 8, 10, 12][k];
      put(r, d, Array.from({ length: n }, (_, i) => i < n / 2 ? 'skeleton' : ts[Math.floor(Math.random() * ts.length)]), k >= 3 ? 1 : 0); });
    south.forEach((r, k) => { const d = 3 * (k + 1), ts = types(d).filter(t => t !== 'wraith');
      put(r, d, Array.from({ length: k % 2 ? 2 : 1 }, () => ts[Math.floor(Math.random() * ts.length)]), k >= 3 ? 1 : 0); });
    // the hero in the free strip along the hall's east side (the rows end before it), facing them; 10 health potions
    h.x = hall.x + hall.w - 2.5; h.y = hall.cy + 0.5; h.dir = 6; h.path = []; h.intent = null;
    const st = h.inv.find(it => it && it.pot === 'health'); if (st) st.count = 10; else h.inv[h.inv.indexOf(null)] = makePotion('health', 10);
    recalc(); h.hp = h.st.maxHp; refreshUI(); updateMinimap(true);
    start('armoury'); log('Test: the armoury. Every weapon and armor type lies on the floor; packs to the north, single foes to the south.', '#c9a45c');
  };
  // Edge walls: a hand-made level (one big walled room) with thin walls on tile edges (setEdges), shown by the
  // game's stand-in drawing (map.edgeShow)
  $('sbEdges').onclick = () => {
    testHero(5);
    const W = 60, H = 60, t = new Uint8Array(W * H).fill(T_VOID), at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? T_VOID : t[y * W + x];
    for (let y = 6; y < 46; y++) for (let x = 6; x < 46; x++) t[y * W + x] = T_FLOOR;
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (t[y * W + x] === T_VOID)
      for (let dy = -1; dy <= 1 && t[y * W + x] === T_VOID; dy++) for (let dx = -1; dx <= 1; dx++) if (t[(y + dy) * W + x + dx] === T_FLOOR) { t[y * W + x] = T_WALL; break; }
    const hall = { x: 6, y: 6, w: 40, h: 40, cx: 26, cy: 26 };
    const map = { w: W, h: H, t, at, seen: new Uint8Array(W * H).fill(1), block: new Uint8Array(W * H), rooms: [hall], lake: null, lakeRoom: null, bossRoom: null, claims: new Set(), edgeShow: true };
    G.map = map; G.lakeFx = null; G.objects = []; G.monsters = []; G.items = []; G.proj = []; G.fx = []; G.texts = []; stopFireSounds(); G.fires = []; map.boss = null;
    const E = (x0, y0, x1, y1, v = EDGE_WALL) => setEdges(map, x0, y0, x1, y1, v);
    // the house: 8 x 7 tiles, corners (20, 14) and (28, 21); a door gap (2 wide) in its south-west wall (y = 21),
    // an open window (a fence edge) in its south-east wall (x = 28), an inner wall at x = 24 leaving a gap at its end
    E(20, 14, 28, 14); E(20, 14, 20, 21); E(28, 14, 28, 21); E(20, 21, 23, 21); E(25, 21, 28, 21);
    E(28, 16, 28, 18, EDGE_FENCE); E(24, 14, 24, 19);
    // a fenced pen, a gap in its north-east fence
    E(10, 32, 13, 32, EDGE_FENCE); E(14, 32, 17, 32, EDGE_FENCE); E(10, 38, 17, 38, EDGE_FENCE); E(10, 32, 10, 38, EDGE_FENCE); E(17, 32, 17, 38, EDGE_FENCE);
    // a zigzag of walls meeting corner to corner (no gap to squeeze through), and a lone wall
    for (let k = 0; k < 6; k++) { E(32 + k, 26 + k, 33 + k, 26 + k); E(33 + k, 26 + k, 33 + k, 27 + k); }
    E(36, 8, 36, 14);
    const h = G.hero, bow = genItem(5, 0, 'huntingbow', 'common', 5);
    h.inv[h.inv.indexOf(null)] = bow; h.hotkeys[1] = { type: 'item', id: bow.id };
    G.items.push({ item: makePotion('health', 1), x: 13.5, y: 35.5, t: 0 }, { item: makePotion('health', 1), x: 21.5, y: 15.5, t: 0 });
    const mon = (ty, x, y) => { const mo = makeMonster(ty, x, y, 5, false, false, true); mo.calm = { walked: -1e9, t: 1e9 }; G.monsters.push(mo); };
    mon('skeleton', 21.5, 16.5); mon('skeleton', 22.5, 18.5); mon('wraith', 41.5, 30.5); mon('wraith', 42.5, 34.5);
    h.x = 14.5; h.y = 22.5; h.dir = 6; h.path = []; h.intent = null;
    recalc(); h.hp = h.st.maxHp; refreshUI(); updateMinimap(true);
    start('edges'); log('Test: edge walls. Walk round them, into the house by its door, shoot through the window.', '#c9a45c');
  };
  $('sbXbow').onclick = () => {
    bigRoom(18, ['skeleton', 'skeleton', 'ghoul', 'ghoul', 'demon', 'demon']);
    const h = G.hero; h.lvl = 20; h.base.dex += 20; h.base.vit += 40;
    const mkb = b => genItem(18, 0, b, 'common', 18), wb = mkb('warbow'), xb = mkb('crossbow'), ab = mkb('arbalest');
    h.inv[h.inv.indexOf(null)] = h.equip.weapon; h.equip.weapon = ab;
    h.inv[h.inv.indexOf(null)] = wb; h.inv[h.inv.indexOf(null)] = xb;
    h.hotkeys[1] = { type: 'item', id: wb.id }; h.hotkeys[3] = { type: 'item', id: xb.id }; h.hotkeys[4] = { type: 'item', id: ab.id };
    recalc(); h.hp = h.st.maxHp; refreshUI();
    for (const k in XB) delete XB[k];
    start('xbow'); log('Test: crossbows. Keys 2, 4 and 5 switch between the War Bow, the Heavy Crossbow and the Gilded Arbalest.', '#d9b45a');
  };
  $('sbLake').onclick = () => {
    testHero(LAKE_AT); const h = G.hero, r = G.map.lakeRoom, m = G.map;
    // the hero on the dry shore where it faces the middle of the lake: the shore tile nearest the room's diagonal,
    // one tile back from the water; other monsters within 14 tiles (not the lake's wraiths) are removed
    let best = null;
    for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) {
      if (!floorAt(x, y) || !floorAt(x + 1, y + 1) || m.block[(y + 1) * m.w + x + 1] || m.at(x - 1, y - 1) !== T_WATER) continue;
      const dd = Math.abs((x - r.x) - (y - r.y)); if (!best || dd < best[2]) best = [x + 1, y + 1, dd]; }
    if (best) { h.x = best[0] + 0.5; h.y = best[1] + 0.5; h.path = []; h.dir = 5; }
    h.inv[h.inv.indexOf(null)] = makeBombs(15); h.hotkeys[3] = { type: 'bomb' }; refreshUI();   // 15 fire bombs in the pack, on key 4
    G.monsters = G.monsters.filter(mo => mo.lake || Math.hypot(mo.x - h.x, mo.y - h.y) > 14);
    start('lake'); log('Test: the underground lake. Wraiths hover over the water.', '#9fb6c8');
  };
  $('sbFrost').onclick = () => {
    $('sbLake').onclick();   // the lake scenario's shore spot, wraiths and bombs
    const h = G.hero, m = G.map;
    h.inv[h.inv.indexOf(null)] = makePotion('frost', 6); h.hotkeys[3] = { type: 'use', pot: 'frost' }; h.hotkeys[4] = { type: 'bomb' };
    const spots = [];   // four monsters on dry floor 2-3.8 tiles from the hero, standing still until hit
    for (let y = Math.floor(h.y) - 4; y <= h.y + 4; y++) for (let x = Math.floor(h.x) - 4; x <= h.x + 4; x++) {
      const dd = Math.hypot(x + 0.5 - h.x, y + 0.5 - h.y); if (dd >= 2 && dd <= 3.8 && floorAt(x, y) && !m.block[y * m.w + x]) spots.push([x, y]); }
    ['skeleton', 'skeleton', 'ghoul', 'skeleton'].forEach((t, i) => { if (!spots.length) return;
      const [x, y] = spots.splice(Math.floor(Math.random() * spots.length), 1)[0], mo = makeMonster(t, x + 0.5, y + 0.5, 8, false, i === 3, i !== 3);
      mo.calm = { walked: -1e9, t: 1e9 }; G.monsters.push(mo); });
    refreshUI(); mode = 'frost'; $('sbCast').hidden = false; $('sbDrips').hidden = $('sbSplash').hidden = true;
    log('Test: the scroll of frost. Press 4 to read it.', POTIONS.frost.color);
  };
  // Character viewer: every sheet in META.characters, named; the hero takes the picked look (G.hero.look, see
  // heroLook in the game), in an empty big room
  const lookName = k => HERO_LOOKS[k] ? 'The hero: ' + HERO_LOOKS[k].toLowerCase() : MON[k] ? MON[k].name : /^keeper\d$/.test(k) ? KEEPERS[+k.slice(6)].name : CAST_NAMES[k] || k;
  function fillLooks() {
    const keys = Object.keys(META.characters), grp = k => HERO_LOOKS[k] ? 'Hero' : MON[k] ? 'Monsters' : /^keeper\d$/.test(k) ? 'Keepers of the Crypt' : 'Villagers and nobles';
    const sel = $('sbLookSel'); sel.innerHTML = [...new Set(keys.map(grp))].map(g => `<optgroup label="${g}">` + keys.filter(k => grp(k) === g).map(k => `<option value="${k}">${lookName(k)}</option>`).join('') + '</optgroup>').join('');
    sel.value = heroLook(G.hero);
  }
  // walking speed: a multiplier on the hero's own (G.hero.speedMul); the walk frames follow the distance, so a slow
  // walk shows every frame
  $('sbSpeedSel').addEventListener('change', e => { G.hero.speedMul = +e.target.value; e.target.blur(); });
  $('sbLookSel').addEventListener('change', e => { const k = e.target.value; G.hero.look = k; loadCast(k); e.target.blur(); });   // a cast sheet loads on first pick
  $('sbLooks2').onclick = () => {
    for (let i = 0; i < 100; i++) { testHero(3); if (G.map.rooms.some(r => r.big === 'horde')) break; }
    const h = G.hero, room = G.map.rooms.find(r => r.big === 'horde') || G.map.rooms[1];
    let best = null; for (let y = room.y; y < room.y + room.h; y++) for (let x = room.x; x < room.x + room.w; x++)
      if (floorAt(x, y)) { const dd = Math.hypot(x - room.cx, y - room.cy); if (!best || dd < best[2]) best = [x, y, dd]; }
    h.x = best[0] + 0.5; h.y = best[1] + 0.5; h.path = []; G.camSnap = true; G.monsters = [];
    $('sbSpeedSel').value = '1'; start('looks'); fillLooks(); log('Test: the character viewer. Pick a look in the bar and walk around.', '#c9a45c');
  };
  $('sbPack').onclick = () => {
    testHero(3); const h = G.hero;
    // clear the start room's surroundings, then five skeletons 4-6 tiles away, already pursuing
    G.monsters = G.monsters.filter(m => Math.hypot(m.x - h.x, m.y - h.y) > 18);
    const spots = []; for (let y = Math.floor(h.y) - 7; y <= h.y + 7; y++) for (let x = Math.floor(h.x) - 7; x <= h.x + 7; x++) {
      const dd = Math.hypot(x + 0.5 - h.x, y + 0.5 - h.y); if (dd >= 3.5 && dd <= 6.5 && floorAt(x, y)) spots.push([x, y]); }
    for (let i = 0; i < 5 && spots.length; i++) { const [x, y] = spots.splice(Math.floor(Math.random() * spots.length), 1)[0];
      const m = makeMonster('skeleton', x + 0.5, y + 0.5, 3, false, false, true); G.monsters.push(m); chase(m); }
    start(); log('Test: five skeletons are on you.', '#c9a45c');
  };
  $('sbDemon').onclick = () => {
    for (let i = 0; i < 300; i++) { testHero(8); if (G.map.boss && G.map.boss.type === 'demon' && G.map.bossRoom) break; }
    const h = G.hero, br = G.map.bossRoom; let best = null;
    // the nearest floor tile 3-5 tiles outside the boss room's edge
    for (let y = br.y - 6; y < br.y + br.h + 6; y++) for (let x = br.x - 6; x < br.x + br.w + 6; x++) {
      if (x >= br.x - 2 && x < br.x + br.w + 2 && y >= br.y - 2 && y < br.y + br.h + 2) continue;
      if (x < 0 || y < 0 || x >= G.map.w || y >= G.map.h || !floorAt(x, y)) continue;
      const out = Math.max(br.x - x, x - (br.x + br.w - 1), br.y - y, y - (br.y + br.h - 1)); if (out < 3 || out > 5) continue;
      if (!best || out < best[2]) best = [x, y, out]; }
    if (best) { h.x = best[0] + 0.5; h.y = best[1] + 0.5; h.path = []; }
    G.monsters = G.monsters.filter(m => m.bossRoom || m.boss || Math.hypot(m.x - h.x, m.y - h.y) > 10);
    start(); log('Test: a Pit Demon level. Its boss room is close by.', '#7fe08a');
  };
  $('sbNormal').onclick = () => { STORY = (typeof STORIES !== 'undefined' && STORIES.story) || STORY_EMPTY; audio(); setLook('fire', 1); SOUND_LOOK.drip = SOUND_LOOK.splash = SOUND_LOOK.cast = 1; if (G && G.hero) G.hero.look = null; pick.hidden = true; bar.hidden = true; };   // the normal game: the settled look (Blaze)
  $('sbBack').onclick = () => { bigOff(); G.running = false; pick.hidden = false; bar.hidden = true; };
  $('sbNext').onclick = () => { if (MUSIC.cur) MUSIC.cur.loopAt = 0; };
  setInterval(() => {
    if (bar.hidden || !G) return;
    if (mode === 'surface') {
      const h = G.hero, sv = G.surf, c = MUSIC.cur, tune = c ? ` · music ${MUSIC_FILES[c.name]}${c.n ? ' (play ' + c.n + ')' : ''}` : ' · no music';
      $('sbInfo').innerHTML = (sv && G.map.surface ? `<span class="mood">The surface</span> · world tile ${Math.floor(h.x + sv.ox)}, ${Math.floor(h.y + sv.oy)} · super tile ${sv.cx}, ${sv.cy}` : `<span class="mood">${depthName(G.depth)}</span> · depth ${G.depth}`) + tune;
      return;
    }
    if (mode === 'trees') {
      const h = G.hero, oaks = G.objects.filter(o => o.type === 'bigtree'), kinds = {};
      for (const o of oaks) kinds[o.look] = (kinds[o.look] || 0) + 1;
      let near = null; for (const o of oaks) { const d = Math.hypot(o.x + 0.5 - h.x, o.y + 0.5 - h.y); if (!near || d < near[1]) near = [o, d]; }
      const side = near ? (h.x + h.y < near[0].x + near[0].y + 1 ? 'behind its trunk' : 'in front of its trunk') : '';
      $('sbInfo').innerHTML = `<span class="mood">Big trees</span> · ${oaks.length} trees in the window (${Object.entries(kinds).map(([k, n]) => n + ' ' + k).join(', ')})` + (near ? ` · nearest: ${near[0].look}, ${near[1].toFixed(1)} tiles, you are ${side}` : '')
        + (BIGTREE_LAYERS ? ' · layers tinted' : '') + (PERF.fps ? ` · ${PERF.fps} fps` : '');
      return;
    }
    if (mode === 'dialogue') {
      const S = heroStory(), c = DLG.c, js = o => { const t = JSON.stringify(o); return t === '{}' ? '–' : t.replace(/"/g, '').replace(/,/g, ', '); };
      const susp = Object.keys(S.susp).map(id => `${id} (${S.susp[id].conv} · ${S.susp[id].node})`);
      $('sbInfo').innerHTML = `<span class="mood">${c && !c.done ? c.name + ' · ' + c.conv.id + ' · ' + c.node + (c.phase !== 'talk' ? ' (' + c.phase + ')' : '') + ' · ' + dlgDist(c.npc).toFixed(1) + ' tiles' : 'no conversation'}</span>`
        + ` · P ${js(S.P)}` + Object.keys(S.N).filter(id => Object.keys(S.N[id]).length).map(id => ` · ${id} ${js(S.N[id])}`).join('')
        + (susp.length ? ` · put aside: ${susp.join(', ')}` : '') + ` · ${G.hero.gold} gold`;
      return;
    }
    if (mode === 'house') {
      const h = G.hero, o = G.objects.filter(o => o.type === 'house').sort((a, b) => dist(a, h) - dist(b, h))[0];
      $('sbInfo').innerHTML = o ? `<span class="mood">The ${o.look === 'tavern' ? 'tavern' : 'house'}</span> · ${inHouse(o, h.x, h.y) ? '<span class="choir">inside</span>' : 'outside'} · roof ${Math.round((o.roofA ?? 1) * 100)} %`
        + ` · door ${Math.round((o.doorA || 0) * 100)} % open` + (o.gates || []).map(g => ` · ${g.kind === 'field' ? 'livestock gate' : 'garden gate'} ${Math.round(g.a * 100)} %`).join('') + (PERF.fps ? ` · ${PERF.fps} fps` : '') : 'no house in the window';
      return;
    }
    if (mode === 'edges') {
      const h = G.hero, tx = Math.floor(h.x), ty = Math.floor(h.y), sides = [['NE', edgeNE(tx, ty)], ['NW', edgeNW(tx, ty)], ['SW', edgeNE(tx, ty + 1)], ['SE', edgeNW(tx + 1, ty)]].filter(s => s[1]);
      $('sbInfo').innerHTML = `<span class="mood">Edge walls</span> · you at ${h.x.toFixed(2)}, ${h.y.toFixed(2)} (tile ${tx}, ${ty})`
        + ` · this tile's edges: ${sides.length ? sides.map(([n, v]) => n + ' ' + (v & EDGE_SIGHT ? 'wall' : 'fence')).join(', ') : 'none'}`;
      return;
    }
    if (mode === 'market') {
      const k = G.objects.find(o => o.type === 'keeper');
      $('sbInfo').innerHTML = `<span class="mood">${k ? KEEPERS[k.look].name : 'no keeper'}</span> · ${G.hero.gold} gold · life ${Math.ceil(G.hero.hp)} / ${G.hero.st.maxHp}` + (marketOpen() ? ' · trading' : '');
      return;
    }
    if (mode === 'kite') {
      const h = G.hero, w = weaponOf(h), near = G.monsters.filter(m => !m.dead && m.state === 'chase');
      const ch = near.filter(m => m.chargeT > 0).map(m => MON[m.type].name);
      const gap = near.length ? Math.min(...near.map(m => Math.hypot(m.x - h.x, m.y - h.y))).toFixed(1) : '–';
      $('sbInfo').innerHTML = `<span class="mood">${w.name}</span>` + (w.kind === 'bow' ? ` · draw ${drawTime(w).toFixed(2)} s` : '')
        + (h.draw ? ' · <span class="choir">drawing</span>' : '') + ` · nearest pursuer ${gap} tiles`
        + (ch.length ? ` · <span class="burn">charging: ${ch.join(', ')}</span>` : '');
      return;
    }
    if (mode === 'xbow') {
      const h = G.hero, w = weaponOf(h), [dn, dx] = weaponDamageRange(h), r = XB[w.name];
      const tally = ['War Bow', 'Heavy Crossbow', 'Gilded Arbalest'].filter(n => XB[n]).map(n => `${n} ${XB[n].n} × ${Math.round(XB[n].sum / XB[n].n)} avg`);
      $('sbInfo').innerHTML = `<span class="mood">${w.name}</span>` + (w.kind === 'bow' ? ` · ${Math.round(dn)}–${Math.round(dx)} a shot · reload ${w.cd} s · draw ${drawTime(w).toFixed(2)} s · about ${Math.round((dn + dx) / 2 / w.cd)} / s` : '')
        + (h.draw ? ' · <span class="choir">drawing</span>' : '') + (r ? ` · last ${Math.round(r.last)}${r.crit ? ' <span class="burn">crit</span>' : ''}` : '')
        + (tally.length ? ' · shots: ' + tally.join(', ') : '');
      return;
    }
    if (mode === 'looks') {
      const h = G.hero, k = heroLook(h), md = META.characters[k];
      $('sbInfo').innerHTML = `<span class="mood">${lookName(k)}</span> · ${md.frames} frames × 8 directions · row ${['S', 'SW', 'W', 'NW', 'N', 'NE', 'E', 'SE'][h.dir]}`
        + ` · frame ${h.moving ? Math.floor(h.anim) % md.frames : (md.idle || 0) + ' (idle)'} · scale ${lookScale(k)}`
        + ` · ${(h.st.speed * (h.speedMul || 1)).toFixed(2)} tiles/s`;
      return;
    }
    if (mode === 'dragon') {
      const dr = G.monsters.find(mo => mo.parts), h = G.hero;
      const st = !dr ? 'gone' : dr.dead ? 'slain' : dr.sleep ? 'asleep on its hoard' : dr.frozen && dr.frozen.on ? 'frozen' : dr.act ? { roar: 'roaring', bite: 'biting', breath: 'breathing fire', tail: 'sweeping its tail', buffet: 'beating its wings' }[dr.act.type] : Math.abs(dr.v) > 0.2 ? 'walking' : 'turning';
      $('sbInfo').innerHTML = `<span class="mood">The dragon</span> · ${st}` + (dr ? ` · ${Math.max(0, Math.ceil(dr.hp))} / ${dr.maxHp}` : '') + (h.burning ? ' · <span class="burn">you are burning</span>' : '') + ` · zoom ${(G.zoom * (G.fightZ || 1)).toFixed(2)}` + (PERF.fps ? ` · ${PERF.fps} fps` : '');
      return;
    }
    if (mode === 'frost') {
      const h = G.hero, st = h.inv.find(it => it && it.pot === 'frost'), S = G.map.iceS, p = S && S.patches[S.patches.length - 1];
      const fz = G.monsters.filter(mo => !mo.dead && mo.frozen && mo.frozen.on).map(mo => `${mo.champ ? 'champion ' : ''}${mo.type} ${(mo.frozen.delay + mo.frozen.dur - mo.frozen.t).toFixed(1)} s`);
      $('sbInfo').innerHTML = `<span class="mood">Scrolls ${st ? st.count : 0}</span>` + (h.using && h.using.cast ? ' · <span class="burn">reading…</span>' : '')
        + (p ? ` · ice: ${p.phase === 'freeze' ? 'freezing' : p.phase === 'melt' ? 'melting' : (p.phase === 'warn' ? 'cracking, ' : '') + 'melts in ' + Math.max(0, p.life - p.t).toFixed(1) + ' s'}` : ' · no ice')
        + (fz.length ? ' · frozen: ' + fz.join(', ') : '') + (iceAt(h.x, h.y) ? ' · <span class="burn">you are on the ice</span>' : '') + (PERF.fps ? ` · ${PERF.fps} fps` : '');
      return;
    }
    if (mode === 'lake') {
      const h = G.hero, w = G.monsters.filter(mo => mo.lake && !mo.dead), pur = w.filter(mo => mo.state === 'chase').length;
      const near = w.length ? Math.min(...w.map(mo => Math.hypot(mo.x - h.x, mo.y - h.y))).toFixed(1) : '–';
      $('sbInfo').innerHTML = `<span class="mood">The lake</span> · wraiths ${w.length}` + (pur ? ` · <span class="burn">${pur} pursuing</span>` : '') + ` · nearest ${near} tiles`
        + ` · ripples: rings${REFRACT ? ' + refraction' : ' (refraction off: under 28 fps)'}` + (PERF.fps ? ` · ${PERF.fps} fps` : '');
      return;
    }
    if (mode === 'fire') {
      const n = bombCount(), lit = G.fires.filter(f => f.t < f.dur).length, foes = G.monsters.filter(m => !m.dead && m.burning).length;
      $('sbInfo').innerHTML = `<span class="mood">Fire bombs ${n}</span>` + (isBomb(G.hero.equip.weapon) ? '' : ` · <span class="burn">${G.hero.equip.weapon ? G.hero.equip.weapon.name : 'bare hands'}</span>`)
        + ` · fires ${lit}` + (G.hero.burning ? ` · <span class="burn">you are burning${G.hero.inFire ? ' (in the fire)' : ' (' + G.hero.burnLeft.toFixed(1) + ' s)'}</span>` : '') + (foes ? ` · ${foes} burning` : '');
      return;
    }
    const c = MUSIC.cur, n = G.monsters.filter(m => !m.dead && m.state === 'chase').length;
    const choir = c && /Choir/.test(c.name);
    $('sbInfo').innerHTML = (c ? `<span class="mood">${c.mood}</span> · <span class="${choir ? 'choir' : ''}">${choir ? 'choir' : 'instrumental'}</span>${c.n ? ' · play ' + c.n : ''}` : 'no music')
      + ` · pursuing ${n}` + (MUSIC.combatT > 0 && n === 0 ? ` · hold ${MUSIC.combatT.toFixed(1)} s` : '') + (demonLevel() ? ' · Pit Demon level' : '');
  }, 200);
  // the scenario buttons work once the game's own start-up (art loaded, first level built) is done
  const SC = ['sbArmoury', 'sbEdges', 'sbHouse', 'sbTavern', 'sbTrees', 'sbDragon', 'sbChest', 'sbLooks2', 'sbDialogue', 'sbSurface', 'sbPond', 'sbHermit', 'sbFirePack', 'sbFireLast', 'sbFireYard', 'sbMarket', 'sbKite', 'sbEscape', 'sbReturn', 'sbRift', 'sbXbow', 'sbLake', 'sbFrost', 'sbPack', 'sbDemon'];
  for (const id of SC) $(id).disabled = true;
  // until then the picker says how far loading got, or why start-up failed (the title screen's start button shows
  // the same, but the picker covers it); errors thrown later are listed there too
  const status = $('sbStatus'), errs = []; let probe = null;
  addEventListener('error', e => { errs.push(e.message || String(e.error || e)); });
  addEventListener('unhandledrejection', e => { errs.push('unhandled: ' + (e.reason && e.reason.message || e.reason)); });
  const ready = setInterval(() => {
    const sb = $('startBtn').textContent, failed = /fail/i.test(sb);
    if (G && floorPat && !failed) { clearInterval(ready); for (const id of SC) $(id).disabled = false; $('sbFirePack').focus(); }
    status.classList.toggle('err', failed || errs.length > 0);
    if (failed && probe === null) {   // ask the server directly what it answers for that file, to show why
      probe = ''; const url = (sb.match(/Failed to load (\S+)/) || [])[1];
      if (url) fetch(url, { cache: 'no-store' }).then(r => { probe = ` The server answered HTTP ${r.status}${r.statusText ? ' ' + r.statusText : ''}.`; })
        .catch(e => { probe = ` Fetching it fails too: ${e.message || e}.`; });
    }
    status.textContent = failed ? sb + ' — the scenarios stay off.' + (probe || '') : G && floorPat ? (errs.length ? 'Errors: ' + errs.slice(-3).join(' · ') : '')
      : `Loading the game: ${LOADED.n} / ${LOADED.of} images…` + (LOADED.retries ? ` (${LOADED.retries} retried)` : '') + (errs.length ? ' Errors: ' + errs.slice(-3).join(' · ') : '');
    status.hidden = !status.textContent;
    if (G && floorPat && !failed && !errs.length) status.hidden = true;
  }, 100);
  setInterval(() => { if (errs.length && G && floorPat) { status.hidden = false; status.classList.add('err'); status.textContent = 'Errors: ' + errs.slice(-3).join(' · '); } }, 1000);
})();
