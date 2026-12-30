"""python cmp.py <land ..> : kept places against the reports before this run, against the dry run, and each check before and now"""
import re,os,sys
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/../..'); B='overhaul/n16/checks-before/'
if '--from' in sys.argv: i=sys.argv.index('--from'); B='overhaul/n16/'+sys.argv[i+1].strip('/')+'/'; del sys.argv[i:i+2]  # another folder of reports to hold against
def rd(f):
    d={}
    for l in open(f,encoding='utf-8',errors='replace'):
        m=re.match(r"^  (\w+): (.*?) \((\w+)\) at (-?\d+) E, (-?\d+) N",l)
        if m: d[m[3]]=(m[2],int(m[4]),int(m[5]))
    return d
first=lambda f:open(f,encoding='utf-8',errors='replace').readline().strip()[:330] if os.path.exists(f) else 'MISSING'
for r in sys.argv[1:]:
    if not os.path.exists(B+r+'-report.txt'): print('=='+r,'NO REPORT FROM BEFORE in',B,': nothing proven'); continue
    a,b=rd(B+r+'-report.txt'),rd(r+'-report.txt')
    print('=='+r,len(a),'before',len(b),'now; moved',[(k,a[k][1:],b[k][1:]) for k in a if k in b and a[k][1:]!=b[k][1:]],'gone',[k for k in a if k not in b],'new',[k for k in b if k not in a])
    for n in 'village way place road camera'.split():
        f='%s-%s-check.txt'%(r,n); print(' ',n,'\n    was',first(B+f),'\n    now',first(f))
        if os.path.exists(f):
            for l in [l for l in open(f,encoding='utf-8',errors='replace') if re.match('(STUCK|WRONG|FAIL|STOPPED)',l)][:10]: print('      ',l.strip()[:220])
