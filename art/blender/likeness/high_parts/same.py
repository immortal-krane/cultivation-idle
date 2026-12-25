import os,sys
n=bad=0
for l in open(sys.argv[1],encoding='utf8'):
    p,size,m=l.rstrip('\n').rsplit(' ',2); n+=1
    if not os.path.exists(p): bad+=1; print('GONE',p); continue
    q=os.stat(p)
    if str(q.st_size)!=size or int(q.st_mtime)!=int(float(m)): bad+=1; print('CHANGED',p)
print('accepted files compared',n,'different',bad)
