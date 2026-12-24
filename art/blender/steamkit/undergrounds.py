"""The undergrounds of the new places in the sixteen lands (docs/world-plan/night/UNDERGROUND.md), a set with its own colour sheet:
`--set undergrounds`. Each land's are in cave_<land>.py; underparts.py has what they share. They are carved, lit and exported as the
mines are (caverns.py, caves.py): `cavern_<place>` lies behind the way in at that place.
"""
import importlib
import os

import caves  # noqa: F401  its `mat` makes the kits' materials by their names
import caverns
import country as C
import kits
import underparts

LANDS = ('willowmere', 'mirageSands', 'blackwindMarsh', 'redDust', 'thousandIsles', 'cloudpiercer', 'southernWilds', 'venomJungle', 'ghostlightFens', 'frostpeak', 'leviathanCoast')
OLDER = ('kunlun', 'fallenBattlefield')  # these two have a mine already; what is new in their files is MORE
PLANS, PROPS = {}, []
for land in LANDS + OLDER:
    if not os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)), f'cave_{land}.py')):
        continue
    own = importlib.import_module('cave_' + land)
    PLANS.update(getattr(own, 'MORE' if land in OLDER else 'PLANS', {}))
    PROPS += getattr(own, 'PROPS', [])
    kits.PROPS.update(getattr(own, 'MAKES', {}))
caverns.PLANS.update({k: v[0] for k, v in PLANS.items()})
CAVERNS = [(v[1], 10.0, 10.0, {'cavern': k, 'rough': v[2]}) for k, v in PLANS.items()]
BUILDINGS = []
ROCK = underparts.ROCK
C.YARD_COLS.update({row[0]: row[4] for row in PROPS})
