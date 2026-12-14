// The game's dialogue (STORIES.story), written from the description in story/story.md. This file is the dialogue
// itself: the game plays exactly what is here. The format is in README.md, Dialogue; check it with
// `node tools/story/check.js`; its voice clips are made with `node tools/story/voice.js`.
var STORIES = STORIES || {};
STORIES.story = {
  chars: {
    // Garrick, the hunter at the crypt (the surface, a few steps from the crypt's door)
    garrick: { name: 'Garrick the Hunter', wander: true, nodes: {
      '@leave': [ { say: 'garrick', text: 'Mind the dark, then.', act: "Calling after them as they walk away, gruff and a little worried." } ],
      '@back': [ { say: 'garrick', text: 'Where were we, traveller?', act: "Friendly, picking the conversation back up, a little amused." } ],
    } },
    // the twinblade master, a hermit in a shed beyond the lake (SURF.npcs; his sheet: tools/add_master.py)
    master: { name: 'The Hermit', nodes: {
      '@leave': [ { say: 'master', text: 'Go, then. I was busy anyway.', act: "Dry and unbothered, a small sniff, turning back to his own thoughts." } ],
      '@back': [ { say: 'master', text: 'You again. Well?', act: "Mildly impatient, but there's a flicker of interest." } ],
    } },
    // the healer in the cottage with the garden (SURF.npcs; his sheet: tools/add_master.py)
    healer: { name: 'Aldric the Healer', nodes: {
      '@leave': [ { say: 'healer', text: 'Mind the step on your way out.', act: "Mild and friendly, calling after them, already turning back to his herbs." } ],
      '@back': [ { say: 'healer', text: 'Now, where were we?', act: "Warm, unhurried, wiping his hands on his apron." } ],
    } },
  },

  // the voices the lines are spoken in (tools/story/voice.js; README, Dialogue: Voice-over): each speaker's brief,
  // to which a line's own direction (its `act`) is added as "In this line: …"
  voices: {
    garrick: { voice: 'ash', style: "You are voice-acting Garrick, a weathered hunter in his fifties, in a dark fantasy game. Low, gravelly voice, rural northern English accent; dry humour with warmth underneath. This is a performance, not a narration: you are talking to a young traveller standing right in front of you at the mouth of a haunted crypt, at dusk. Act it like a scene in a film: real feeling, natural pauses and breaths, emphasis, changes of pace and volume." },
    healer: { voice: 'onyx', style: "You are voice-acting Aldric, a village healer in his late forties, in a dark fantasy game. Warm, low, steady voice; calm and kind, a little weary, with a quiet firmness he doesn't need to raise. This is a performance, not a narration: you are standing in your cottage among drying herbs, at dusk, talking to a young adventurer who has just come in. Real feeling, natural pauses, small breaths." },
    master: { voice: 'fable', style: "You are voice-acting the Hermit, a very small, wiry old man in a hooded cloak, a retired master of the twinblade, in a dark fantasy game. Thin, dry, slightly raspy voice; quiet, precise and economical with words, never hurried; sardonic and faintly amused, with a teacher's sternness and buried kindness. This is a performance, not a narration: you are standing at the door of your shed by a lake, at dusk, talking to a young adventurer right in front of you. Real feeling, natural pauses, small breaths." },
    hero: {
      m: { voice: 'echo', style: "You are voice-acting a young male adventurer in a dark fantasy game, talking to an old hunter at the mouth of a haunted crypt, at dusk. This is a performance, not a narration: speak to him like a scene in a film, conversational and alive, curiosity and nerves held in check, a hint of bravado." },
      f: { voice: 'shimmer', style: "You are voice-acting a young female adventurer in a dark fantasy game, talking to an old hunter at the mouth of a haunted crypt, at dusk. This is a performance, not a narration: speak to him like a scene in a film, conversational and alive, curiosity and nerves held in check, a hint of bravado." },
    },
  },

  convs: [
    // the first meeting: he calls out and walks over
    { id: 'garrick-first', who: 'garrick', hail: 5, walkUp: true, nodes: {
      start: [
        { say: 'garrick', text: "Hold there, traveller. You've the look of someone about to do something foolish.", act: "Calling out firmly from a few paces away to stop them, then wry and amused as you size them up." },
        { say: 'garrick', text: "That's the Crypt of Endless Night. Folk go down those stairs. Few come back up.", act: "Grave and low, nodding at the stairs. Slow down, and leave a heavy pause before 'Few come back up'." },
        { say: 'garrick', text: "If you're set on it, take this. Read it aloud down there, and it'll carry you back up into the light.", act: "A reluctant sigh first, as if you know you can't talk them out of it; then earnest and urgent as you press the scroll into their hand." },
        { do: "give('escape', 1); N.scroll = true" },
        { say: 'garrick', text: "Mind, it takes a few breaths to read. Don't leave it till you're bleeding out.", act: "A stern, fatherly warning, jabbing a finger; a short dark chuckle on 'bleeding out'." },
        { go: 'garrick-ask' },
      ],
    } },
    // later: on a click
    { id: 'garrick-again', who: 'garrick', when: "met('garrick')", repeat: true, nodes: {
      start: [
        { say: 'garrick', text: 'Back again, traveller? Still in one piece, I see. Good.', act: "Pleasantly surprised to see them alive, gruff warmth; a relieved, quiet 'Good.'" },
        { go: 'garrick-ask' },
      ],
    } },
    // the questions (never starts by itself: the two above jump here)
    { id: 'garrick-ask', who: 'garrick', when: 'false', repeat: true, nodes: {
      start: [
        { choose: [
          { text: "What's down there?", to: 'below', act: "Curious, peering past him at the stairs, a little nervous." },
          { text: 'Have you been inside?', to: 'inside', act: "Intrigued, leaning in, almost daring him to answer." },
          { text: 'Any advice?', to: 'advice', act: "Earnest, with a nervous half-laugh to hide the fear." },
          { text: 'Can you help me?', if: '!N.potion', to: 'help', act: "Hopeful and a bit sheepish, asking a favour." },
          { text: 'Could you spare another potion?', if: 'N.potion', to: 'more', act: "Sheepish, pushing your luck, with a little wince." },
          { text: 'Do you have another of those scrolls?', if: "N.scroll && !has('escape') && !has('return')", to: 'scroll', act: "A little embarrassed, but relieved and glad to be alive." },
          { text: 'Will you teach me the bow?', if: "seen('garrick-again') && !N.bow", to: 'bow', act: "Hopeful, a little shy, nodding at the bow on his back." },
          { text: 'Can you teach me more of the bow?', if: "N.bow && !N.bowDone", to: 'bowMore', act: "Eager, flexing the fingers of your drawing hand." },
          { text: 'Goodbye.', to: 'bye', act: "Warm and grateful, then resolute: you are going in." },
        ] },
      ],
      below: [
        { say: 'garrick', text: "Only stories. The dead don't rest easy down there. Things that walk, things that crawl.", act: "Uneasy, glancing at the stairs; dropping almost to a whisper on 'things that crawl'." },
        { say: 'garrick', text: "Worse, the deeper you go. And a dark that eats the light. That's all I know, and I'd rather not know more.", act: "Darker and slower, a shiver in the voice; the last sentence a muttered, uneasy aside." },
        { go: 'start' },
      ],
      inside: [
        { say: 'garrick', text: 'Once. As far as the first stair. That was far enough.', act: "Clipped and haunted, a memory you don't like; short pauses between the sentences." },
        { say: 'garrick', text: 'I heard something breathing down there. Something big.', act: "Hushed, close to a whisper, real fear remembered; let 'Something big' hang." },
        { go: 'start' },
      ],
      advice: [
        { say: 'garrick', text: "Keep a wall at your back. Don't take them all on at once.", act: "Brisk and practical, a veteran's hard-won instruction." },
        { say: 'garrick', text: "And not everything in the dark wants you dead. Some of it would rather trade.", act: "Sly and knowing, with a small smile in the voice, sharing a secret." },
        { go: 'start' },
      ],
      help: [
        { say: 'garrick', text: "Here. Brewed it myself, from the moss on the north stones. It'll close a wound or two.", act: "Gruff and a little proud, holding out the potion; kind under the gruffness." },
        { do: "give('health', 1); N.potion = true" },
        { go: 'start' },
      ],
      scroll: [
        { say: 'garrick', text: "Used it already? Good. It means you came back. Here's another.", act: "Surprised, then genuinely pleased and approving; handing it over warmly." },
        { do: "give('escape', 1)" },
        { say: 'garrick', text: "The keepers below sell them too, I hear, for those who can pay.", act: "Wry and a bit sardonic, offhand, a dry laugh at the keepers' prices." },
        { go: 'start' },
      ],
      more: [
        { say: 'garrick', text: "That was the only one I could spare, traveller. The rest are for my own hide.", act: "Apologetic but firm, with a gruff laugh on 'my own hide'." },
        { go: 'start' },
      ],
      // the bow: free training, up to Adept (README, Weapon mastery: training); not on the first meeting
      bow: [
        { do: 'N.bow = true' },
        { say: 'garrick', text: "Teach you to shoot? Aye. I'm no master of it, mind you. But what I know, I'll show you.", act: "Surprised to be asked, then a modest, pleased gruffness; honest about his limits." },
        { say: 'garrick', text: "And keep your coin. I'd sooner you came back up those stairs than paid me.", act: "Waving off payment, gruff kindness, a little embarrassed by it." },
        { go: 'bowMore' },
      ],
      bowMore: [
        { go: 'bowDone', if: "skill('bow') >= 3" },
        { go: 'bowLater', if: "!canTrain('bow', 3)" },
        { say: 'garrick', text: "Show me your draw. Feet apart. Breathe out, and loose at the bottom of the breath.", act: "Instructing patiently, a teacher's calm, low voice; slow and deliberate." },
        { do: "train('bow', 3)" },
        { say: 'garrick', text: "That's better. Much better.", act: "Quietly impressed, approving nod." },
        { go: 'bowAgain', if: "canTrain('bow', 3)" },
        { go: 'start' },
      ],
      bowAgain: [
        { say: 'garrick', text: "You've a feel for it already. Again. Hold it longer this time.", act: "Pleasantly surprised, pushing them on, warmer now." },
        { do: "train('bow', 3)" },
        { say: 'garrick', text: "Ha! Now you're shooting like a hunter.", act: "A short delighted laugh, genuinely proud of them." },
        { go: 'start' },
      ],
      bowLater: [
        { say: 'garrick', text: "Not yet. You've not loosed enough arrows for my words to stick. Shoot a few things down there, then come back.", act: "Kind but firm, like a patient old teacher; a dry smile on 'shoot a few things'." },
        { go: 'start' },
      ],
      bowDone: [
        { do: 'N.bowDone = true' },
        { say: 'garrick', text: "There's nothing more I can teach you. You shoot as well as I do now. Better, maybe.", act: "Proud and a little wistful, a gruff chuckle on 'Better, maybe'." },
        { say: 'garrick', text: "If you want more, you'll need a better teacher than an old hunter.", act: "Thoughtful, honest, a gentle shrug in the voice." },
        { go: 'start' },
      ],
      bye: [
        { say: 'garrick', text: "Luck go with you, then. I'd like to see you come back out.", act: "Quiet and heartfelt, a touch of worry; you mean every word." },
      ],
    } },

    // the twinblade master (README, Weapon mastery: teachers; story/story.md, The Hermit): he calls out once, from his
    // door; later he waits for a click
    { id: 'master-first', who: 'master', hail: 4, nodes: {
      start: [
        { say: 'master', text: "Mm. A visitor. Few find their way round the lake. Fewer still on purpose.", act: "Quiet, dry, not getting up; sizing them up from under the hood." },
        { say: 'master', text: "And you carry a twinblade. You hold it like a shovel.", if: "has('twinblade') || has('dervishblade') || has('moonblade')", act: "A dry, disapproving little sniff, faintly amused." },
        { say: 'master', text: "You've the look of a fighter. Not a good one. Yet.", if: "!(has('twinblade') || has('dervishblade') || has('moonblade'))", act: "Dry and blunt, then a slight softening on 'Yet'." },
        { say: 'master', text: "I teach the twinblade. Two edges, one grip, no rest. Most think it a toy. Most of them are dead.", act: "Matter-of-fact, almost proud; a dark, quiet emphasis on the last sentence." },
        { say: 'master', text: "My lessons aren't free. Come back when you have gold, and the feel of the blade in your hands.", act: "Stern and precise, a teacher setting terms." },
        { go: 'master-ask' },
      ],
    } },
    { id: 'master-again', who: 'master', when: "met('master')", repeat: true, nodes: {
      start: [
        { say: 'master', text: "Back again. Still alive. That's a start.", act: "Dry, faintly approving, as if surprised despite himself." },
        { go: 'master-ask' },
      ],
    } },
    { id: 'master-ask', who: 'master', when: 'false', repeat: true, nodes: {
      start: [
        { choose: [
          { text: 'Who are you?', to: 'who', act: "Curious and a little wary of the strange little man." },
          { text: 'Why the twinblade?', to: 'why', act: "Genuinely curious, a little sceptical." },
          { text: 'Teach me the twinblade.', if: '!N.done', to: 'teach', act: "Determined, squaring your shoulders." },
          { text: 'Goodbye.', to: 'bye', act: "Polite, a little awkward, taking your leave." },
        ] },
      ],
      who: [
        { say: 'master', text: "Someone who came here to be left alone. The lake helps with that. Usually.", act: "Dry, a pointed little pause before 'Usually'." },
        { say: 'master', text: "Call me Wren, if you must call me something.", act: "A grudging concession, softer, almost a smile." },
        { go: 'start' },
      ],
      why: [
        { say: 'master', text: "A sword guards one side. A twinblade has no back. You turn, it turns.", act: "Calm and precise, explaining something he has thought about for fifty years." },
        { say: 'master', text: "Done badly, it's a weak weapon. Done well, the blade is always coming.", act: "Frank, then quietly intense on 'always coming'." },
        { go: 'start' },
      ],
      teach: [
        { go: 'noBlade', if: "!(has('twinblade') || has('dervishblade') || has('moonblade'))" },
        { go: 'done', if: "skill('twinblade') >= 5" },
        { go: 'notYet', if: "!canTrain('twinblade', 5)" },
        { go: 'offer' },
      ],
      offer: [
        { say: 'master', if: '!N.more', text: "Very well. That lesson will cost you.", act: "Businesslike, holding out a small hand, palm up." },
        { do: 'N.more = false' },
        { say: 'master', text: "And your purse is too light for it. Come back with the coin.", if: "gold < fee('twinblade')", act: "Unimpressed, a dry little click of the tongue." },
        { go: 'start', if: "gold < fee('twinblade')" },
        { choose: [
          { text: "Pay {fee('twinblade')} gold.", to: 'lesson' },
          { text: 'Not now.', to: 'start', act: "Hesitant, keeping your purse." },
        ] },
      ],
      lesson: [
        { do: "gold -= fee('twinblade'); train('twinblade', 5)" },
        { say: 'master', text: "Stand low. Lower. Now let the blade turn you, not you the blade.", act: "Instructing, sharp and exact, a little louder; correcting their stance." },
        { say: 'master', text: "Better. You'll live a little longer now.", act: "Grudgingly approving, dry humour." },
        { go: 'again', if: "canTrain('twinblade', 5)" },
        { go: 'start' },
      ],
      again: [
        { say: 'master', text: "Hm. You've used it more than I thought. You're ready for the next lesson already.", act: "Mildly surprised, reassessing them; genuine interest creeping in." },
        { say: 'master', text: "It costs more than the last one, of course.", act: "Dry, a little smug, rubbing finger and thumb together." },
        { do: 'N.more = true' },
        { go: 'offer' },
      ],
      // no twinblade of any kind: the hero says so, and he gives the plainest one (once; after that he won't)
      noBlade: [
        { say: 'hero', text: "I don't have a twinblade.", act: "A little embarrassed, showing your empty hands." },
        { go: 'lostBlade', if: 'N.blade' },
        { say: 'master', text: "No blade, and you want lessons? Hm.", act: "Dry and incredulous, a small disbelieving huff." },
        { say: 'master', text: "Wait here.", act: "Curt, turning toward the shed's door." },
        { say: 'master', text: "Take this one. An old one of mine. It's seen worse hands than yours.", act: "Gruff, handing over a worn blade; a hidden fondness for it." },
        { do: "give('twinblade', 1); N.blade = true" },
        { say: 'master', text: "Use it down there. When it feels like part of your arm, come back.", act: "Stern instruction, slow, a teacher's last word." },
        { go: 'start' },
      ],
      lostBlade: [
        { say: 'master', text: "Then where's the one I gave you? Lost it, did you? I'm a teacher, not a smithy.", act: "Sharp and exasperated, a dry scold." },
        { go: 'start' },
      ],
      notYet: [
        { say: 'master', text: "Not yet. Your hands don't know the blade. Use it. Bleed with it. Then come back.", act: "Stern and patient, slow, each sentence a command." },
        { go: 'start' },
      ],
      done: [
        { do: 'N.done = true' },
        { say: 'master', text: "There's nothing more I can teach you. You're a master now. Try to act like one.", act: "Quiet, proud underneath the dryness; a rare, small smile in the voice." },
        { go: 'start' },
      ],
      bye: [
        { say: 'master', text: "Mind the lake on your way. It's deeper than it looks.", act: "Dry, a hint of warning and odd kindness." },
      ],
    } },

    // the healer (README, The surface: The healer; story/story.md, The healer): he heals for gold (no potions), and
    // won't while the hero holds a weapon (armed). He greets the hero coming in, once; later he waits for a click
    { id: 'healer-armed-first', who: 'healer', when: 'armed', hail: 3, priority: 1, nodes: {
      start: [
        { say: 'healer', text: "Stop there, friend.", act: "Calm but firm, raising a hand, not afraid." },
        { go: 'healer-armed' },
      ],
    } },
    { id: 'healer-armed', who: 'healer', when: 'armed', repeat: true, priority: 1, nodes: {
      start: [
        { say: 'healer', text: "You come into my house with a weapon in your hand? Not in here. Put it away, and then we'll talk.", act: "Quietly offended and immovable, steady and low; a pointed pause before 'Not in here'." },
      ],
    } },
    { id: 'healer-first', who: 'healer', when: '!armed', hail: 3, nodes: {
      start: [
        { say: 'healer', text: "Come in, come in. Mind the herbs by the door.", act: "Welcoming and warm, a little distracted, looking up from his work table." },
        { say: 'healer', text: "I'm Aldric. I patch up what the crypt leaves of people. Cuts, bites, burns. The odd curse.", act: "Matter-of-fact and gentle, with a tired, dry smile on 'The odd curse'." },
        { say: 'healer', text: "I don't brew potions, mind. My hands do the work, not bottles. And I don't work for nothing.", act: "Kindly but plain about it, a small apologetic shrug at the end." },
        { go: 'healer-ask' },
      ],
    } },
    { id: 'healer-again', who: 'healer', when: "seen('healer-first') && !armed", repeat: true, nodes: {
      start: [
        { say: 'healer', text: "Back again? Let me look at you. Hm. Sit down.", if: 'hurt', act: "Concerned but unflustered, looking them over, a small frown." },
        { say: 'healer', text: "Back again, and in one piece. That's how I like to see you.", if: '!hurt', act: "Pleased and warm, a gentle smile in the voice." },
        { go: 'healer-ask' },
      ],
    } },
    // the questions (the two above jump here; when there's no wound, no healing on offer)
    { id: 'healer-ask', who: 'healer', when: 'false', repeat: true, nodes: {
      start: [
        { choose: [
          { text: "Heal my wounds. ({healFee} gold)", if: 'hurt', to: 'heal' },
          { text: 'Will you sell me a potion?', to: 'potion', act: "Hopeful, a little cheeky." },
          { text: 'Goodbye.', to: 'bye', act: "Grateful and polite, heading for the door." },
        ] },
      ],
      heal: [
        { go: 'poor', if: 'gold < healFee' },
        { do: "gold -= healFee; heal(); sound('potion')" },
        { say: 'healer', text: "Hold still. This will sting. There. Good as new, near enough.", act: "Soothing and practised, a brief pause while he works, then satisfied." },
        { go: 'start' },
      ],
      poor: [
        { say: 'healer', text: "Your purse is lighter than your wounds, friend. Come back when it isn't.", act: "Rueful and sympathetic, but not budging; a soft sigh." },
        { go: 'start' },
      ],
      potion: [
        { say: 'healer', text: "No. I don't trust bottles. The keepers down below sell them, if you trust the keepers.", act: "Gently dismissive, a dry, knowing note on the last words." },
        { go: 'start' },
      ],
      bye: [
        { say: 'healer', text: "Go carefully. And come back whole, or at least in few pieces.", act: "Warm and a little worried, a dry joke to soften it." },
      ],
    } },
  ],
};
