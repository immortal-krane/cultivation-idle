# The living world, for the Unity writer

Written on 2026-12-24 without opening Unity. The engine side is done and tested. Nothing is approved, so it all answers empty today:
`mapWords().places` is `[]` until somebody walks into an approved place, and no day is on.

Where things are: `src/steam/living/` (`run.ts` which day it is and what is told, `drafts/` the words, `shipped.ts` what the engine
knows), `src/steam/doorPlace.ts` (the map). The owner's page is `docs/world-plan/read/livingWorld.md`.

**To let something in**, in `src/steam/spots/list.ts`: a day by its id in `APPROVED_EVENTS`, the hearsay of a land by the land in
`APPROVED_RUMOURS`. Each also waits for the place itself in `APPROVED`. Then `node scripts/ship-spots.mjs`.

## 1. Days at a place: nothing new to ask

People, things, activities and objects of a day come through the calls that are there already. `changed(land, hour)` names them in
`people`, `things`, `there` and `gone` while the day is on, and not otherwise; `beside`, `speak` and `answer` with kind `spot` and
`task` work as for everybody else. Only the layout is missing.

**What the layout needs.** Each person, thing and object of a day has a `by`: the id of somebody or something at the place to put it
beside (2 to 3 m away, facing it, off the path). Take them from `EVENTS` in `src/steam/living/drafts/events.ts`:

- `people[]`: `id`, `look`, `hours`, `by`. Without a spot in the layout the person is not there, and what they offer cannot be begun.
- `things[]`: `id`, `by`. A thing of a day is hidden on all others, as a thing with `hidden` is.
- `put[]`: `id`, `model` (a name in the kit), `by`. The same as an entry of `changed` with a `model`.
- `tasks[]`: the marks of each, laid out as for any other activity. `holding` uses words that are there already.

`scripts/spots-layout.py` does not read these yet.

## 2. Walking into a place

When the player comes within a place's `reach`, once each time they come in:

```
reach("spot", "willowmere:heronwatch")  ->  null, or a Came
```

Show `toast` if there is one, as for anything else that is reached. It says "So this is what they meant: Heronwatch." the first time,
if they had only heard of it, and "Today here: rice for the river." once on a day that is on. This call is what makes a place known, so
please send it for a silent one too. Do not send it while indoors in another place or while flying over higher than 30 m.

## 3. The map

`mapWords()` has a third list beside `lands` and `marks`:

```
places: [{
  id: "willowmere:heronwatch", land: "willowmere",
  depth: "known" | "heard" | "guessed",
  name: "Heronwatch",       // "" : use the client's own name for it
  says: "In Heronwatch ...", // what was told of it, or ""
  days: ["Race day: every seventh day. The next is in 2 days."],   // known places only
  sign: "Come back here"    // their own sign, or ""
}]
```

- `known`: the mark on its point, as now.
- `heard`: a paler mark on its point, with its name.
- `guessed`: no mark. A wide soft circle, with a radius of about 250 m, and **not centred on the place**: move the middle by up to 150 m in a direction
  taken from the id, so that it is the same every time. Print `name` as it is sent, in the circle. Never the client's own name for it.
- A place that is not in the list stays as it is today: shown if the map shows it by its own rule, and never as a question mark.
- `sign`: a small mark of the player's own beside it, one shape for all signs, and the words when it is pointed at.

**Its card.** Pointing at a place in the list and pressing opens a page like any other:

```
speak("place", id)                 the card
answer("place", id, "write")       the list of signs
answer("place", id, "sign:3")      puts that sign; "sign:0" rubs it out
answer("place", id, "home")        back to the card
```

The buttons on the page carry these ids, so nothing has to be made up. No page comes back for a place that is not on their map. No arrow and no line
leads to any of them.

## 4. Asking for hearsay: nothing new to ask

Those who hear things have one more button on their page, `hear`, "Ask what they hear on the road". The town's teahouse has it too.
A new entry is in `mapWords().places` straight after, so read it again when the map is opened.

For whoever writes the inns of ordinary buildings (`src/steam/doorRoom.ts`, not touched here), it is one line each:

```
buttons: [...own, ...hearButton(s, `inn.${townId}`, land)]
if (pressed === 'hear') { const told = hear(g, `inn.${townId}`, land); /* told.says, told.note */ }
```

both from `src/steam/living/run.ts`. The first name says who told it today, so keep one for each house.

## What is not there

- Free words on the map. The save has no field for them, and its number stays 172. There are six fixed signs instead.
- "Explored" and "finished" (`overview.md`). Both would tell the player that something is still hidden there.
- What was heard stays through a rebirth, as what was done does. The signs do not.
