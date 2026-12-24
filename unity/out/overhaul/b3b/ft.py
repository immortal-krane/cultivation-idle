import re,glob,statistics as s
R=['f-cold','f-new1','f-new2','f-new3','f-new4','f-new5','f-old1','f-old2','f-old3','f-b1b','f-turf0']; d={}
for r in R:
    for l in open(r+'.txt.log',encoding='utf8',errors='replace'):
        m=re.match(r'(\S+): median ([\d.]+) ms, 99% under ([\d.]+), worst ([\d.]+)',l)
        if m: d.setdefault(m[1],{})[r]=tuple(map(float,m.groups()[1:]))
print('%-34s new med | old med | b1b turf0 | new p99 | old p99 | new worst | old worst'%'view'); tot=[]
for v,x in d.items():
    n=[x.get('f-new%d'%i) for i in (1,2,3)]; o=[x.get('f-old%d'%i) for i in (1,2,3)]
    if None in n or None in o: print(v,'MISSING'); continue
    f=lambda a,k:' '.join('%.1f'%q[k] for q in a); b=x.get('f-b1b',(0,0,0)); t=x.get('f-turf0',(0,0,0))
    mn,mo=[s.median(q[0] for q in a) for a in (n,o)]; tot.append((mn,mo,s.median(q[1] for q in n),s.median(q[1] for q in o),b[0],t[0]))
    print('%-34s %s | %s | %.1f %.1f | %s | %s | %s | %s'%(v[:34],f(n,0),f(o,0),b[0],t[0],f(n,1),f(o,1),f(n,2),f(o,2)))
print('mean new med %.2f old %.2f new p99 %.2f old p99 %.2f b1b %.2f turf0 %.2f'%tuple(s.mean(c) for c in zip(*tot)))
