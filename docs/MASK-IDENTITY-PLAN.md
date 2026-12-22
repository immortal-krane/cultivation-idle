# The mask as its own identity

**Status, checked 2026-12-22:** built and live.

Asked by JOLicorice (2026-12-03): "currently the mask feature just changes the fame profile. but what
if it had its own identity?" Owner chose it 2026-12-04. Built the same day (worktree
suggestions-and-fixes-306646, uncommitted, save 158).

Today a mask (Character page, Your Name, from Foundation Establishment) only keeps fame and infamy
apart: deeds done in it go to its name, and each has a 4% chance of being seen through, which lays half
its infamy at your door.

## 1. Two faces, two sets of relations

The cast knows each face apart. Your affinity with every cultivator you know, and every rival's
feeling for you, are kept twice: once for your own face, once for the mask's.

- Putting the mask on sets your own relations aside and takes up the mask's; taking it off swaps back.
  Gifts, time together, deeds, duels and natures all move whichever face is worn, by the same rules.
- A new mask is a stranger to everyone: affinity 0, rivals neither warm nor cold.
- **Your Dao companion is never fooled.** Their affinity and bond are shared by both faces.
- **A mask cannot swear a Dao companion vow.**
- **Seen through:** every relation falls to the lower of the two faces, and the mask is gone, as today.
  A friend your mask made who disliked your own face now dislikes you; an enemy of your face who
  liked the mask keeps the grudge.

## 2. What the mask cannot take with it

While the mask is on, you are somebody nobody knows:

| Set aside | How |
| --- | --- |
| Your abode | Its rooms, furniture and formations give nothing, and you cultivate in the thin qi of an open hillside (a Mountain Hollow's density, no cave heaven). |
| Your sect | Its rank bonus and hall give nothing; the Sect page is shut. |
| A sect you founded | Its bonuses give nothing; the My Sect page is shut. Disciples go on working. |
| Your Dao companion in a fight | They do not strike beside you or join an assault. Dual cultivation and the bond's gifts still hold: they know where you sleep. |
| Those travelling with you (the story's companions) | Their gifts are set aside. Keepsakes stay. |
| The Martial Stage | Shut: a mask cannot enter a tournament or a duel there under your name. |

What the mask gives for it: a clean slate with the whole cast (a rival who hates your face can become
the mask's friend, and the mask's own close friends give their friendship bonuses), and its deeds,
infamy above all, kept off your name.

## 3. Where it lives

The Your Name panel says what the mask sets aside, and the shut pages say why and offer to take it off.
No new page.

## 4. Also changed while building

- A request from a friend is asked of one face. While the other is worn it waits, as it does in
  seclusion, and can be answered only in the face it was asked of. Your Dao companion's reach both.
- A save that already wore a mask sets your own relations aside in it on loading; taking the mask off
  brings them back.

## 5. Saves and checks

Save 158 (unreleased): `renown.mask.relations { affinity, rivals }` holds the face not worn.
`src/engine/maskIdentity.test.ts` (7 pass): putting the mask on and off swaps relations and keeps the
partner's; a masked vow is refused; seen through takes the lower of each; the abode's rooms and qi give
nothing while masked; the partner does not strike and the sect and Martial Stage refuse; a request waits
for its own face; an older masked save sets your own face aside. The renown, companion requests,
abode, natures and engine tests that touch these pass. Seen in the browser: Sect, My Sect and Martial
Stage shut while masked and open on "Take the mask off"; the Abode note shows.
