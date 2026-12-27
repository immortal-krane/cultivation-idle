# A land laid out and not built (FoothillsBuilder.TryLayout) beside today's build in the main checkout: which houses of today are not where they stand.
#   python unity/tools/tried-today.py <land> <file of the trial>
import sys,math,runpy,io,contextlib
L,F=sys.argv[1],sys.argv[2]; sys.argv=[sys.argv[0],L]
with contextlib.redirect_stdout(io.StringIO()): g=runpy.run_path('unity/tools/houses-today.py')
feet=[tuple(map(float,l.rstrip('\n').split('|')[2:4])) for l in open(F,encoding='utf-8') if l.count('|')==3 and not l.startswith(' ')]
a=g['a']; gone=[(n[0],p) for p,n in a.items() if min(math.dist(p,q) for q in feet)>1.5]
print('houses today',len(a),'not on their spot in the trial',len(gone))
for n,p in gone[:30]: print('  ',n,p,g['where'](p))
