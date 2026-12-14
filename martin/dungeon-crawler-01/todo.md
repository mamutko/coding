# Dungeon Crawler 01 — Ideas / TODO

Ideas for future work, numbered so they can be referred to by number. When an idea is implemented, describe it
in `README.md` and remove it from this list (keep the numbers of the remaining ideas unchanged).

2. **More potions:** life regeneration over a period of time, speed potion. (The iron skin potion is done.)

3. **More scrolls** (scrolls themselves are done: frost, surface escape, return; see README, Scrolls). Kinds still
   to add:
   - defensive magic — increase armor; bounce enemies off after they hit the hero;
   - conjuring — conjure a monster that fights alongside the hero;
   - offensive magic — fire blast (deals damage to monsters within a radius).

5. **Weapon enchantments** — now part of #18 (special affixes): freezing and knockback as affixes. (100 % cleave
   with knockback is the flails', v154.)

10. **Multiplayer** — the Rift is built (phases 1–6 of `multiplayer.md`; see README, The Rift). Left:
    - **Keeping the realm alive** — a player's monsters slowly come back (one every ~20 s, up to their starting
      number) in rooms no hero has been near for 60 s (`multiplayer.md`, §3).
    - **Player-to-player chat** — heroes in the same Rift can send each other short text messages (sent over
      the `ev` data channel, shown in the log with the sender's name and briefly above their hero).
    - **TURN relay** (on hold) — without it ~10–20 % of player pairs (mostly on mobile networks) can't connect.

11. **Stairs up** — going back up the stairs to earlier (shallower) levels, i.e. lower depth numbers. Open
    question: levels are currently generated fresh and never kept, so going up either regenerates the level or
    requires remembering visited levels (layout, what was looted and killed).

13. **Animated doors** — doors visibly swing open and shut (closing is done, v151) instead of switching state instantly.

15. **Limited ammo** — bows need arrows; each shot uses one. Arrows are a stackable pack item (like potions).
    - **Different kinds of arrows**, e.g. explosive and freeze arrows.
    - **Quiver slot** (preferred): a new paper-doll slot holds the arrow stack the bow shoots, so the player
      equips a bow + arrows combination by filling both slots. (Alternatives considered: an arrow quick key that
      makes a stack the active ammo — could still be added on top, as a queued action like a weapon swap; or
      always shooting the best / first arrow stack in the pack.)
    - **Special quivers** — unique items that go in the quiver slot instead of an arrow stack, e.g. a *magic
      quiver of limitless arrows* that never runs out.

16. **Item quality and wear.**
    - **Quality** — a roll on an item's base stats (weapon damage, armor), e.g. ±15 %, so
      two common items of the same type can differ. Shown in the name (*Crude*, *Fine*,
      *Superior*, …) and/or only in the numbers.
    - **Wear** — items wear out with use (weapons when hitting, armor when hit) and lose effectiveness as they do.
    - **Fixing** — some of it can be fixed: repairing wear (and perhaps improving quality) from a Keeper of the Crypt (the market, see README) or
      with a hero skill.

17. **Dragon polish** — the dragon is done (v97–v103; README, The dragon). Left: real sounds (roar, breath, wings)
    instead of the synthesised ones, an ice tint while frozen and flames on it while burning, balance, and the dragon
    in the catalog (`tools/catalog`) and the balance simulation (`tools/simulation`).

18. **Special affixes and forging** (suggested 2026-11-28; builds on #5).
    - **Special affixes** — change how a fight goes rather than adding a number. At most one per item, only on
      magic and rare items, from about depth 6, rarer than stat affixes:

      | Affix | Effect | Rolls on |
      |---|---|---|
      | *of Thunder* | knockback 0.3–0.6 tiles (flails have it built in: the item's `knock`) | melee weapons |
      | *Vampiric* | heals 3–8 % of the damage dealt (healing is scarce since regeneration went) | weapons, rings |
      | *Searing* | 15–30 % chance to set the target burning (the fire bombs' burning) | weapons |
      | *Frostbitten* | 10–25 % chance to freeze the target briefly (the scroll of frost's freeze) | weapons, amulets |
      | *Piercing* | arrows pass through 1–2 monsters | bows |
      | *Thorned* | melee attackers take 10–30 % of their blow back | body armor, helms |
      | *of the Lantern* | a larger light radius | helms, amulets |
      | *Swift* | 5–12 % faster attacks | gloves, weapons |
      | *of Fortune* | more gold and better odds of magic items | rings, amulets |

    - **Resources** — two counters on the hero, like gold (saved; shown in the equipment screen and on the
      title screen's hero card):
      - *Arcane dust* — from **salvaging** unwanted items: a little from a magic item, more from a rare, more from
        deeper items. The everyday forging currency, and a use for junk loot.
      - *Soul shards* — from **champions and bosses** (several from the dragon); needed only for special affixes,
        so the best forging is tied to the hardest fights.
    - **The forge** (costs scale with the item's depth):
      - *Imbue* — a common item becomes magic with one random affix of the depth's tier (dust).
      - *Enhance* — a magic item gains an affix and becomes rare, up to 4 (dust).
      - *Reforge* — re-roll the values of one chosen affix (dust).
      - *Engrave* — add a special affix, chosen from **three offered at random** (dust + soul shards).
    - **The smith** — the cast's unused *smithess* sprite at an anvil, on the surface near the crypt's door (a
      reason to come back up, with the scrolls of escape and return), or in the keepers' rooms.
    - **Order:** 1. special affixes as drops (start with knockback, life steal, burning, freezing, piercing; test
      in the armoury scenario); 2. salvage, arcane dust, soul shards; 3. the smith and the forge.
    - **Open questions:** which special affixes to start with; where the smith stands (surface or keepers' rooms);
      salvage only at the smith, or anywhere from the pack.

19. **Weapon mastery** (suggested 2026-11-30; **in progress**: the mastery itself since v268, see README, Weapon
    mastery; Garrick teaches the bow since v269, the Hermit (twinblade master, beyond the lake) since v270; still
    to do: teachers for the other weapons (and Expert/Master for them; a brawler for bare hands and knuckles,
    since v276), a place for the Spiked Knuckles (never dropped), the hidden Legend level for the late game) — the hero has a separate experience level for each weapon type
    (swords, axes, flails, polearms, twinblades, bows, bare hands), so they can be a *master* archer but a
    *novice* swordsman.
    - **Levels** — e.g. *Novice*, *Apprentice*, *Adept*, *Expert*, *Master*; each improves how well the hero
      fights with that type (damage, attack speed, crit chance, perhaps a type-specific bonus such as a wider
      cleave for axes or longer range for bows). Shown in the equipment screen and the hero card; saved.
    - **Earning it** — by using the weapon (hits and kills with that type give mastery experience), and by
      **training**: in the village, or with NPC *masters* met in the game (Garrick the Hunter could teach the
      bow), perhaps for gold and only up to the master's own level. A **twinblade master** in the village
      (asked 2026-12-08): twinblades are deliberately weak untrained since v261 (about 70 % of an axe's damage),
      and training with the master is what makes them good weapons.
    - **Open questions:** how much a level matters (a novice with a good weapon vs a master with a poor one);
      whether a novice suffers a penalty or just lacks the bonuses; how mastery fits with hero levels and the
      balance simulation (`tools/simulation`).

20. **A village on the surface** (suggested 2026-11-30) — build a village on the surface (today it is grassland
    with the crypt, Garrick, the Rift portal, the satchel and the village's first house, a cottage west of the
    crypt's lawn, v199; see README, The surface: Houses). The house can be walked into (v201–v202: edge walls, a
    door that opens, a roof that fades, an inside) and has a fenced plot with a garden gate and a livestock gate (v203), a vegetable garden and a well (v207). A tavern stands 30 tiles south of it (v205), and dirt paths join them, the road and the crypt (v207). Left for going inside: perhaps cutting the front walls away while
    the hero is inside (left out for now, to see how the room looks with them up). More houses (other looks, sizes), people
    living in them. A home for the cast's
    unused villagers (hunter, huntress, girl, boy, duke, princess, smithess, sorcerer) and for things other ideas
    need: the smith (#18) and weapon trainers (#19).

21. **Equipment on the hero's sprite** (suggested 2026-11-30) — the hero's sprite shows what is equipped (the
    weapon, and armor such as helm, body armor, gloves), and the weapon is animated in combat (the sword swings,
    the bow draws) instead of the swing being shown only as an effect.

23. **Item value in the pack** (suggested 2026-11-30) — show an item's value when hovering over or clicking it
    in the inventory (today the price is shown only in a keeper's market).

24. **Hero skills** (suggested 2026-11-30; builds on weapon mastery, #19) — besides weapon mastery, the hero can
    learn other skills, each with its own levels, learned by doing and by training with NPCs (as in #19):
    - **Combat skills** — special combo attacks (e.g. a sequence of blows that ends in a stronger one), and
      **targeting moving targets** (aiming ahead of a running monster with a bow, crossbow or fire bomb).
    - **Other skills**, unrelated to fighting:
      - *Reading* — needed (or better) for reading scrolls: faster reading, fewer misreads, stronger spells.
      - *Swimming* — crossing water such as the underground lake instead of drowning in it.
      - *Forging* — working at the forge (#18) oneself.
      - *Repairing* — fixing worn items (#16) oneself, without a keeper.
      - *Building* — e.g. barricades, camps or traps, or helping build the village (#20).
    - **Open questions:** which skills come first; whether some need a teacher to start at all; how skills are
      shown (a skills page next to the equipment screen?).
