# Bell temple, boxes copied from frost.py: can a body (0.35 m, step 0.3, no drop over 0.45) go from the first outer stair to the lower terrace's sides?
import math
cols=[]
def flight(y,z0,z1,w,run,rise=.2):
    n=max(1,round((z1-z0)/rise)); long=run*(n-1)
    for k in range(1,n): cols.append((-w/2,y-run*k,z0-.6,w/2,y-run*(k-1)+.02,z1-(z1-z0)/n*k))
    for s in(-1,1):
        x0,x1=sorted((s*w/2,s*(w/2+.45)))
        for k in range(4):
            a,b=y-long*k/4,y-long*(k+1)/4-(.5 if k==3 else 0); cols.append((x0,b,z0-.6,x1,a,z1+.35-(z1-z0)*k/4))
flight(-16.5,0,3.6,5.0,.34); flight(-11.2,3.6,7.2,4.0,.27)
cols.append((-16.5,-16.5,-3,16.5,16.5,3.6)); cols.append((-11.2,-11.2,3.6,11.2,11.2,7.2))
for a,gap in((16.2,3.1),):
    for s in(-1,1): cols.append((min(s*gap,s*a)-.12,-a-.12,3.6,max(s*gap,s*a)+.12,-a+.12,4.6))
cols.append((-.8,-15.5,3.6,.8,-14.1,5.2))
def run(r,step=.3,S=.05):
    x0,y0=-8,-24
    N,M=int(16/S),int(13/S)
    def floor(i,j):
        x,y=x0+i*S,y0+j*S; return max([c[5] for c in cols if c[0]<=x<=c[3] and c[1]<=y<=c[4]]+[0])
    def top(i,j,z): # highest thing the round body touches that starts below its head
        x,y=x0+i*S,y0+j*S; t=0
        for c in cols:
            dx=max(c[0]-x,0,x-c[3]); dy=max(c[1]-y,0,y-c[4])
            if dx*dx+dy*dy<r*r and c[2]<z+1.8: t=max(t,c[5])
        return t
    st=(int((0-x0)/S),int((-23.5-y0)/S)); best={st:0.0}; todo=[st]
    while todo:
        i,j=todo.pop(); z=best[i,j]
        for a,b in((1,0),(-1,0),(0,1),(0,-1)):
            q=(i+a,j+b)
            if not(0<=q[0]<N and 0<=q[1]<M) or q in best: continue
            t=top(*q,z)
            if z-.45<=t<=z+step: best[q]=t; todo.append(q)
    def got(x,y,z): return any(abs(best.get((int((x-x0)/S)+a,int((y-y0)/S)+b),-9)-z)<.05 for a in(-2,-1,0,1,2) for b in(-2,-1,0,1,2))
    return dict(r=r,upper=got(0,-11.6,7.2) or got(1.4,-11.6,7.2),door=got(-6.4,-12,3.6), right=got(6.4,-12,3.6))
print(run(.35))
