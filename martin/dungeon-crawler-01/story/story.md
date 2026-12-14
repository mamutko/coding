# Crypt of Endless Night — the story

This file describes the game's story: who the characters are, what they say and why, and what follows from it. It
is free writing, at whatever level of detail suits each scene: exact lines where the words matter, a sentence
("Tobias greets the hero and grumbles about the cold") where they don't, and, where a scene's logic is intricate,
a description of it in technical terms. The dialogue the game plays is `story.js`, written from this file and kept
in step with it (see README.md, Dialogue). `demo.md` is an example of the range.

So far the story has two characters: Garrick at the crypt's door, and the Hermit beyond the lake. A character without conversations behaves as the
game has it (a click on a Keeper of the Crypt opens the market).

Characters the game already places:
- the Keepers of the Crypt: Aldric, Borin, Mirela and Tobias (one per stall, every third depth);
- any boss, any champion, or a kind of monster: skeletons, ghouls, spiders, wraiths, demons.

New characters (story NPCs) can be added; describe them, and how and where they appear.

## Garrick, the hunter at the crypt

A hunter who lives in the woods around the crypt and keeps an eye on its door. Weathered, wry, kind underneath; he
has watched too many people go down and not come back. He calls the hero "traveller" (never by name: every line is
voiced). Drawn with the cast's hunter sheet; he stands on the lawn a few steps from the crypt's door and wanders
about there.

**Voice:** a man in his fifties, low and gravelly, unhurried, a rural northern accent; dry humour, warmth under it.

### The first meeting

The first time the hero comes within about 5 tiles he calls out and walks over. He warns them that this is the
Crypt of Endless Night, that people go down and few come back. If they're set on going, he gives them a **scroll of
surface escape**: read aloud down there, it carries them back up into the light; but it takes a few breaths to
read, so they shouldn't leave it till they're bleeding out. Then the hero can ask:

- **What's down there?** He has only stories: the dead don't rest easy below; things that walk and things that
  crawl, and worse the deeper you go; and a darkness that eats the light. Nothing specific.
- **Have you been inside?** Once, only as far as the first stair; that was far enough. He heard something breathing
  down there, something big. (A hint of the dragon, never named.)
- **Any advice?** Keep a wall at your back, don't take them all on at once, and not everything in the dark wants
  you dead: some of it trades. (A hint of the Keepers of the Crypt.)
- **Can you help me?** He gives the hero **one health potion**, brewed himself. Only once: asked again, he has none
  to spare (the rest are for his own hide).
- **Do you have another of those scrolls?** (only while the hero carries no scroll of surface escape and no scroll of
  return) He is glad it was used: it means they came back. He gives another, as often as they ask, and mentions
  that the keepers below sell them too, for those who can pay.
- **Goodbye.** He wishes them luck: he'd like to see them come back out.

After each answer the hero can ask another.

### Later

On a click (he doesn't call out again): he is glad to see the hero still in one piece, and the same questions are
open.

### Teaching the bow

Garrick is a good shot, an **Adept** archer (see README, Weapon mastery), and teaches the bow **for free**: he'd
sooner the hero came back than paid him. He doesn't offer it at the first meeting; from the second on the hero can
ask **Will you teach me the bow?** The first time he says he's no master, but what he knows he'll show, and to keep
the coin. Then (and on **Can you teach me more of the bow?** after that):

- if the hero is already an Adept archer or better: there's nothing more he can teach; they shoot as well as he does,
  better maybe; for more they'll need a better teacher than an old hunter. He isn't asked again.
- if the hero's bow mastery hasn't reached the training threshold: not yet; they haven't loosed enough arrows for
  his words to stick; shoot a few things down there and come back.
- otherwise he trains them one level (a short lesson: feet apart, loose at the bottom of the breath); if they are
  then ready for the next level too, he says they've a feel for it already and trains them again (this can only
  happen at the low levels).

### Walking away

Mid-conversation, he lets the hero go with a dry remark ("Mind the dark, then."); coming back, he picks up
("Where were we?"). If the hero walked off on a "not yet" to a lesson, he doesn't repeat it: he looks again, and if
they're ready now, he teaches (the game makes the check again; README, Dialogue: How a conversation plays).

The hero's side is voiced too, in both hero voices (male and female, by the hero's look).

## The Hermit, the twinblade master

A slight, wiry old man, about as tall as the hero (slender, so he looks taller), in a long, worn, hooded grey cloak, a twinblade (a double-ended sword) strapped across
his back. He lives alone in a shed beyond the lake (south of it, out of the way: few find it) and stands at its
door; he doesn't walk about. Dry, sardonic, economical with words; a stern teacher with buried kindness. Once a
master of the twinblade; now he would rather be left alone, but he teaches, for gold. His name is Wren, which he
gives only when asked (the game calls him "the Hermit"). Like Garrick, he never says the hero's name.

**Voice:** a small old man, thin, dry and slightly raspy, quiet and precise, never hurried, faintly amused.

### The first meeting

When the hero comes within about 4 tiles he calls out from his door (he doesn't walk over): a visitor; few find
their way round the lake, fewer on purpose. If the hero carries a twinblade, it's held like a shovel; if not,
they've the look of a fighter, not a good one, yet. He teaches the twinblade: two edges, one grip, no rest; most
think it a toy, most of them are dead. His lessons aren't free: come back with gold and the feel of the blade in
their hands. Then the hero can ask (and later, on a click, after "Back again. Still alive. That's a start."):

- **Who are you?** Someone who came here to be left alone; the lake helps, usually. Call him Wren, if they must.
- **Why the twinblade?** A sword guards one side; a twinblade has no back: you turn, it turns. Done badly, it's a
  weak weapon; done well, the blade is always coming.
- **Teach me the twinblade.** (not once he has said there's nothing more)
  - the hero has no twinblade of any kind: the hero says so ("I don't have a twinblade."); no blade, and they want
    lessons? He goes in and gives them one of his old ones (a plain Twinblade): it's seen worse hands than theirs;
    use it down there, and when it feels like part of their arm, come back. Only once: asked again without one,
    where's the one he gave them? Lost it, did they? He's a teacher, not a smithy.
  - a Master already: there's nothing more he can teach; they're a master now, try to act like one (not asked again);
  - not at the training threshold: not yet; their hands don't know the blade; use it, bleed with it, come back;
  - otherwise the lesson costs (the fee for the next level, see README, Weapon mastery: Teachers); if they can't
    pay, their purse is too light, come back with the coin. Else they **pay** (the choice names the fee) or say
    **not now**. A lesson: stand low, lower, let the blade turn you, not you the blade; better, they'll live a
    little longer now. If they are then ready for the next level too (only at the low levels), he's surprised
    they've used it so much: they're ready for the next lesson already, and it costs more than the last; the same
    offer follows.
- **Goodbye.** Mind the lake on the way; it's deeper than it looks.

Walking away: "Go, then. I was busy anyway."; coming back: "You again. Well?"

## The healer

**Aldric the Healer**, a sturdy, kindly man in his late forties with a short grey-streaked beard and tied-back hair,
in a long linen robe with rolled sleeves and a stained leather apron hung with herb pouches. He lives in the cottage
with the garden and patches up what the crypt leaves of people. He heals with his hands and his herbs, not potions:
he doesn't trust bottles, and sells none. Calm, warm, a little weary; firm without raising his voice. He never says
the hero's name.

**Voice:** warm, low and steady, calm and kind, a little weary.

**A weapon in hand.** He won't serve anyone holding a weapon in his house. A hero who comes in armed the first time
is stopped ("Stop there, friend."); any time a hero holding a weapon talks to him: "You come into my house with a
weapon in your hand? Not in here. Put it away, and then we'll talk." Nothing else until it's put away.

**The first meeting** (unarmed; he greets the hero coming in): come in, mind the herbs by the door. He's Aldric; he
patches up what the crypt leaves of people: cuts, bites, burns, the odd curse. He doesn't brew potions: his hands do
the work, not bottles; and he doesn't work for nothing. **Later** (on a click): wounded, "Back again? Let me look at
you. Hm. Sit down."; whole, "Back again, and in one piece. That's how I like to see you." Then the hero can ask:

- **Heal my wounds. (N gold)** (only when wounded; N: 1 gold a point of missing life): if they can't pay, their
  purse is lighter than their wounds, come back when it isn't. Else they pay and he heals them fully: hold still,
  this will sting; there, good as new, near enough.
- **Will you sell me a potion?** No: he doesn't trust bottles. The keepers below sell them, if you trust the keepers.
- **Goodbye.** Go carefully, and come back whole, or at least in few pieces.

Walking away: "Mind the step on your way out."; coming back: "Now, where were we?"
