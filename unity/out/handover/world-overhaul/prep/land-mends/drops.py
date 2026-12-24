"""drops.py <out before> <out after> <land> [metres, 2]: every metre of ground that became a sheer drop, and how many stopped being one"""
import sys; sys.path.insert(0,sys.path[0]); from land import Land
A,B=Land(sys.argv[1],sys.argv[3]),Land(sys.argv[2],sys.argv[3]); lim=float(sys.argv[4]) if len(sys.argv)>4 else 2
a,b,w,h=A.g,B.g,B.fw,B.fh; new=[]; old=0
ch=[i for i in range(len(a)) if abs(a[i]-b[i])>.01]; seen=set()
for i in ch:
    for j,k in((i,i+1),(i,i+w),(i-1,i),(i-w,i)):
        if j<0 or k>=w*h or (j,k) in seen: continue
        seen.add((j,k)); p,q=abs(a[j]-a[k]),abs(b[j]-b[k])
        if q>lim and q>p+.05: new.append((q,p,j))
        elif p>lim and q<=lim: old+=1
new.sort(reverse=True); fresh=[n for n in new if n[1]<=lim]
print('%s: %d cells changed; %d metres became steeper than %.1f m, %d already were and got worse, %d stopped being'%(sys.argv[3],len(ch),len(fresh),lim,len(new)-len(fresh),old))
done=[]
for q,p,j in new:
    e,n=-(B.x0+j%w),-(B.z0+j//w)
    if any(abs(e-x)+abs(n-y)<12 for x,y in done): continue
    done.append((e,n)); print('  %.1f m (was %.1f) at %d E, %d N: %.1f -> %.1f'%(q,p,e,n,a[j],b[j]))
    if len(done)>13: break
