# without the steps out of the pool the walk must find that there is no way back
import os, sys
sys.argv = ['round.py', 'cove', 'x', '0', '0']
import walk_round as r
own = r.build.__globals__['ns']['own']
own.STAIRS = own.STAIRS[:4]
b = [(tuple(c[0]), tuple(c[1])) for v in r.V if v[1] in ('pirateRock', 'pirateVillage') for c in r.build(v, 0)[1]['cols']]
print('without the steps out: no way back from', len(r.survey(b, (-4.4, -30, 0.6), None)[2]), 'places')
