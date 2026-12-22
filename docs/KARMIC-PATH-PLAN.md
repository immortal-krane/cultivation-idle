# The karmic path and the demonic path

**Status, 2026-12-22:** built and live, except part 5 (Blood Pearls), which waits for the next release.

Asked by Adorian and flawzz (2026-12-03). Roadmap stage 65 holds karma. Written 2026-12-04; built the same day (worktree suggestions-and-fixes-306646, uncommitted, save 158).

Karma today is one number per life, −100 to +100. It sets your alignment (±30), heaven's favour (+50 and
+90 make bolts 10% weaker each) and its disfavour (dark karma makes storms and heart demons worse).
Nothing of it outlives a life, and nothing uses the blood of what you kill.

## 1. Rings of Karma (业轮), kept in every life

Two rings forged in the soul, each with nine turns:

- **The Golden Ring of Merit (功德金轮)**: grows from every point of karma gained.
- **The Crimson Ring of Sin (罪业血轮)**: grows from every point of karma lost.

Turn *n* needs 30·n² points in all: 30, 120, 270, 480, 750, 1,080, 1,470, 1,920, 2,430. The first turn
comes in a life; the ninth takes many. The rings live in the legacy and never shrink.

**Only the ring of the road you walk burns.** Righteous (karma 30 or more): the golden ring at full
strength, the crimson one cold. Demonic (−30 or less): the reverse. Neutral: both at half. Your path
stays a choice every life, and the rings make it mean more the longer you keep to it.

| Each turn lit | Golden Ring of Merit | Crimson Ring of Sin |
| --- | --- | --- |
| Against heaven | bolts 1.5% weaker (heaven favours you) | heaven's disfavour 4% weaker (you have learned to stand in its hatred) |
| Heart | heart demon resist +2 | attack +2% |
| Way | fortune +1 | cultivation speed +1.5% |

Nine turns lit: bolts 13.5% weaker, heart demon resist +18, fortune +9; or disfavour 36% weaker,
attack +18%, cultivation +13.5%. A first life sees one or two turns: a taste, not a power spike.

## 2. Blood Refining (血炼), the demonic practice

Open while you are Demonic. A switch on the Combat page and the Character page's Karma tab:
**Refine the blood of what you slay.**

- Each kill gives qi worth 15 seconds of your meditation, halved for each realm the beast stands
  below yours (no farming rabbits). Fighting, you cultivate.
- Each costs karma −0.3 ("Refined a Black Wolf's blood") and adds 10 turbulence. Turbulence settles as
  it always does; past 100 your qi runs wild (Qi Deviation, as today). Steady meditation and a strong
  Dao Heart are how a blood cultivator keeps it.
- **Restrained** or **Unbound**: restrained lets the blood be while turbulence stands at 85 or more, so
  your qi never runs wild of it; unbound refines every kill and risks Qi Deviation.
- Qi is paced: never more than the seconds since the last refined kill, so fighting cultivates at most
  as fast as sitting would (fast idle kills cannot multiply it). Karma is written to the log in whole
  points, not a line a kill. It stops by itself if your karma climbs out of the demonic road.

*Changed while building (owner: "change anything you find that needs changed"):* "Burn blood essence"
was dropped. "Burn for qi" already gives twice the cultivation for an hour for the same years, so a
weaker demonic burn would never be taken. No achievements were added: new ones would push honest
players toward the ranking's achievement ceiling.

The cost is the road itself: karma keeps falling, so storms grow (disfavour), the heart demon grows
hungrier, and a righteous sect or friend sees the karma you carry. The crimson ring is what makes it bearable.

## 3. Where it lives

A **Karma** tab on the Character page: karma and what heaven makes of it, the two rings with their
turns and what is lit, and Blood Refining when open. Karma and its log also stay on the You tab, where
quick search sends you. No new page,
so nothing new opens in the sidebar. The Combat page shows the switch while you are Demonic.

## 4. Saves and checks

Save 158 (unreleased): `legacy.karmaRings { merit, sin }`, `player.bloodRefining`. Tests: the rings
fill from karma either way and survive a rebirth; only the walked road's ring burns; blood refining
gives qi by realm, costs karma and turbulence, and is shut to a cultivator who is not Demonic.

## 5. Blood Pearls (血珠): a reason to be evil

**Built 2026-12-22, with the next release.** A player asked for one, and the owner said yes.

What was missing: a good name makes every storm lighter (bolts 10% weaker at +50 and at +90), while a
dark one makes them heavier and pays in Blood Refining, which is never faster than sitting. The demonic
road cost more and gave nothing of its own.

- **Earned by the road.** Blood refined also sets into a pearl: 60 full measures each, about fifteen
  minutes of fighting things of your own realm. Weaker blood sets slower, by the same halving as its qi.
- **Three at most**, so they are for spending and never a hoard. They end with the life.
- **Spent by hand, one of two ways:** +15% attack for 5 minutes (one at a time), or 30 minutes off your
  longest injury, which is what the heavier storms leave behind.
- **Only while Demonic.** Climb out of it and the pearls wait, cold.

Why it is small: a Burning Blood Pill gives +20% attack and speed besides, for toxicity. Swallowed the
moment each one sets, pearls keep the attack up a third of the time and leave nothing for wounds. No
achievement comes with them (the ranking's ceiling, as above).
