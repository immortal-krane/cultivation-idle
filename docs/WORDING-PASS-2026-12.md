# Wording pass, December 2026

A hand pass over the interface text, after virusek20's note on Discord (2026-12-16): repeated
information, saying what things aren't, overexplaining and underexplaining. Interface text only:
story and event prose, numbers, mechanics and names are unchanged.

The most important changes, page by page. Before → after.

## Title screen and roster

- Guest: "A cultivator to try things with, kept on this device only. It is not in your account, never
  syncs, and takes no part in the ranking, gifts or anything online. Your account's cultivators are not
  touched. Main menu brings you back to them." → "A practice cultivator, kept on this device only. It
  stays offline: no syncing, ranking or gifts. Your account's cultivators stay as they are, and Main menu
  takes you back to them."
- Roster: "These belong to your account, not to this device." → "These are kept in your account, on
  every device."
- About: "so a cultivator you began on a phone is waiting on a desktop" → "so you can carry on from any
  device".

## Character creation

- Martial path: "Unlike the manual, this life keeps it: not a breakthrough, not spirit stones. Only a
  new life chooses again." (then again on the card: "Yours for this whole life: only a new life chooses
  again.") → "It is fixed for this life; you choose again at rebirth." / card: "Your path for this
  life."
- Test again: "A test replaces your root, body and fortune together, never the fate you kept, and lets
  go of the manual you picked." → "A test rerolls your root, body and fortune, and clears the manual you
  picked. Your kept fate stays."
- Race: "This life keeps it; you choose again at every rebirth." → "You choose again at every rebirth."
- Body: "No special body this time: an ordinary one, which the Physiques page can still raise." → "An
  ordinary body. The Physiques page can still raise it."

## Cultivation and Overview

- First qi hint: "Guide Qi is yours if you want to take part: pressed as the pulse reaches a glowing
  acupoint, it adds resonance, a little more qi each lap." → "To take part, press Guide Qi as the pulse
  reaches a glowing acupoint: each hit adds resonance, a little more qi that lap."
- Pressing past the peak: "Keep circulating at the peak and the stability goes on past the goal ...
  Break through whenever you like; nothing is lost by stopping." and "You can press no further. Nothing
  is lost by waiting, and nothing more is gained." → "Keep circulating at the peak to press past the
  goal ... Break through whenever you like." and "You have pressed as far as it goes. Waiting longer
  gains nothing."
- "Never required." / "Never needed:" / "it is never needed" (three ways of saying optional) → "Optional."
- Pill fold: "Optional: the breakthrough can be tried without one. The pill only raises the chance." →
  "Optional: the pill raises the chance."
- Speed floor: "Your penalties are heavier than the game allows: the percentages stop at -90%, so you
  still cultivate at a tenth." → "Your penalties stop at -90%, so you still cultivate at a tenth of your
  speed."
- Heart demon: "Unanswered, it does not stop the breakthrough: it costs Dao Heart ..." → "Unanswered, it
  costs Dao Heart ...; the breakthrough still goes ahead."
- Overview: "3 of today's tasks are done: claim them, or they are paid as the day turns" → "3 of today's
  tasks are done: claim now, or the reward comes as the day turns".

## First-time tour and new-page popups

- Detail choice: "You can have all of them, some of them, or almost none, and you can change your mind
  at any time under Settings. Nothing is locked away either way." → "Show all of them, some of them, or
  almost none. You can change this at any time in Settings."
- Tour, goal line: "This line always says the one thing to do next ... If you are ever unsure what to
  do, look here, and press it to go there." → "This line shows the next thing to do and about how long
  it will take. Press it to go there."
- Tour, sidebar: "There is not much here yet, and that is on purpose. There are thirty-five places ...
  If you would rather read ahead, the Guide explains it all." → "There are thirty-five places in this
  game. Each appears when you have earned it ... To read ahead, open the Guide."
- Gu popup said they "die if you forget them" and, one line later, "unfed, they go dormant". They go
  dormant (engine `gu.ts`); now it says so once.
- Dao popup: "Contemplating a principle rather than practising a skill." → "Contemplating the
  principles under the world."

## Em dashes and "not X" lines found by a sweep of `src/ui`

- Auction away: "you can read it from here, and nothing more" → "You can read it from here, but bid
  only in the hall."
- Teahouse: "Cultivation, not combat — and it takes the same slot a meal does" → "Tea helps
  cultivation, and takes the same slot as a meal".
- Soul page: "It is no longer bought with spirit stones; what you trained that way is kept." → "Sense
  you once bought with spirit stones is kept."

## Rule texts with design reasons or hedges in them

- Treasures: cut "The ceiling keeps a full set of treasures strong without leaving your manuals, body,
  soul and gear behind." (a design reason, not something the player acts on).
- Dao: "Every 10% comprehended pays a tenth of a level straight away, so the climb is never a flat
  wait." → "Each 10% comprehended pays a tenth of a level straight away."
- Burn lifespan: "They are gone for good, a breakthrough does not win them back, and a life that has
  been burned burns dearer: every burn raises ... Burning again refreshes the burst rather than stacking
  it." → "They are gone for good, even after a breakthrough. Each burn raises ... Burning again
  refreshes the burst; it does not stack."
- Edited save: "The one thing it changes: this cultivator is ineligible for ... so the boards stay fair
  to everyone on them ... The mark cannot be removed." → "... but this cultivator cannot appear on the
  public Heavenly Ranking or the sects' board ... The mark is permanent."
- Gu aperture: "so holding everything is never on the table" → "so you cannot hold them all".
- Settings: "Your cultivators belong to this email, not to this device." → "Your cultivators are kept
  with this email, on every device." Reminders: "What the game foresees is cleared while you play" →
  "Reminders are cleared while you play".

## Page subtitles and the Guide

- Fellow Daoists: "Other cultivators walking the same road: real players, by the names they chose.
  Where you stand among them, and the friends who send you something now and then." → "Other players
  on the same road, by the names they chose: where you stand among them, and the friends who send you
  gifts."
- Soul: "... soul realms, sat with in stillness for free or deeply with Soul Essence, each from
  Awakened Soul on ending in a trial of the self." → "... soul realms. Sit Still for free, or Deep with
  Soul Essence. From Awakened Soul on, each realm ends in a trial of the self."
- Guide: cut "Every list here is read from the game itself."
- Guide, Dao: "A Dao is a principle you come to understand rather than a skill you practise." → "A Dao
  is a principle of heaven and earth, and you come to understand it slowly."

## Character and Techniques

- Belt hunger: "... so whatever sits lowest will go hungry. That can be the right trade: ... But it
  should be a choice." → "... so the arts lowest on it will go hungry. That can be worth it: a cheap
  opener firing often may beat a finisher that never lands."
- Burn lifespan prompts: comma splices ("only starts it over, it does not stack") → "starts it over; it
  does not stack".

## Not covered yet

- The Guide's long page entries (`src/wiki/byPage.tsx`, about 1,600 lines) had only the sweep for
  dashes and "rather than"; they need a read of their own.
- Pages read only through the sweeps (long lines, "not X", em dashes, "Every..." openers), not line by
  line: Combat, Storage Ring, skills, World, Sects, Martial Stage, Body Road, Abode, Treasures, Clan,
  Lineage, Companions and the late-game pages.
- Item, technique and beast descriptions in `src/data/` were not read.
