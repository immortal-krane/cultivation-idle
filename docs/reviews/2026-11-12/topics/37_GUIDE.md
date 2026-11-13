# 37 — Guide

## Existing foundation
The in-game Guide reuses wiki content and generated game data. Keep that shared source and offline availability.

## Observed navigation issue
The requested 'open' section sets the selected guide category only during initialization. A later request on a mounted Guide may scroll without switching categories. Select the correct category first, then scroll and focus its heading.

## Proposed information architecture
Offer Getting Started, Help With This Page, and All Systems. Add search, a local table of contents for long pages, concise worked examples, and a return-to-origin link.

Use discovered/optional spoiler controls for later cultivation and story. Keep Guide (rules), Codex (discoveries), and Story Journal (events/choices) distinct.

Avoid duplicating formulas in prose if current game data can supply them. Audit hardcoded descriptions after moving World Events, changing root/physique rules, or extending later realms.

## Animation and acceptance
Use short panel transitions and preserve reading position. Keyboard focus must reach the requested heading. All help links lead to the advertised section, including repeated requests while the Guide remains open.
