"""Compares a land's newest dry run with the dry run its last build was made from (base/, kept 2026-12-21 before anything overwrote it).
  python cmp.py <land> [...]     Hold: kept, places, bridges and edges say "same". Reads only."""
import json,os,sys,collections,difflib
D=os.path.dirname(os.path.abspath(__file__)).replace('\\','/')+'/'; H=D+'../../../'; NEW=H+'batch/run-now/unity/out/'; J=lambda f:json.load(open(f,encoding='utf8'))
def by(l):
    o=collections.defaultdict(list)
    for p in l: o[p['id']].append(p['at'])
    return o
for r in sys.argv[1:]:
    a,b=J(D+'base/%s.json'%r),J(NEW+r+'.json'); print('==',r,'' if os.path.getmtime(NEW+r+'.json')>os.path.getmtime(D+'base/%s.json'%r)+1 else '(NO NEW DRY RUN YET: this is the base itself)')
    for k in('kept','places'):
        A,B=by(a[k]),by(b[k]); m=[(i,A[i],B.get(i)) for i in A if A[i]!=B.get(i)]; n=[(i,B[i]) for i in B if i not in A]; print(' ',k,len(a[k]),len(b[k]),'same' if not m and not n else 'MOVED %s NEW %s'%(m[:20],n[:20]))
    for k in('bridges','gates','spans'): print(' ',k,'same' if a[k]==b[k] else 'CHANGED')
    e,f=H+'batch/spans/%s-edges.json'%r,H+'../../AscendantDaoSteam/Assets/World/Built/%s/edges.json'%r; print('  edges against the built land:','same' if J(e)==J(f) else 'CHANGED: its neighbours would have to be built again')
    c=lambda x:collections.Counter((f['model'] or 'none')+':'+f['cat'] for f in x['feet']); A,B=c(a),c(b); print('  buildings',len(a['feet']),len(b['feet']),'same kinds' if A==B else dict(more=dict(B-A),fewer=dict(A-B)))
    for l in difflib.unified_diff(open(D+'base/%s-report.txt'%r,encoding='utf8').read().split('\n'),open(NEW+r+'-report.txt',encoding='utf8').read().split('\n'),lineterm='',n=0):
        if not l.startswith(('---','+++','@@')): print('   ',l[:240])
