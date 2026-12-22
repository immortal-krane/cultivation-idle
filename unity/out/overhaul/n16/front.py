import json,math,array
P='AscendantDaoSteam/Assets/World/Regions/'
class L:
    def __init__(s,land,D):
        s.d=json.load(open(D+land+'.json',encoding='utf8')); s.plan=json.load(open(P+land+'.json',encoding='utf8')); s.A={}
        for k in('ground','water','road'):
            a=array.array('f'); a.frombytes(open(D+land+'.'+k,'rb').read()); s.A[k]=a
        s.fw,s.fh,s.x0,s.z0=(int(s.d[k]) for k in('fw','fh','x0','z0'))
    def at(s,k,e,n):
        x,z=round(-e-s.x0),round(-n-s.z0); return s.A[k][z*s.fw+x] if 0<=x<s.fw and 0<=z<s.fh else float('nan')
    def place(s,i): return next(p for p in s.d['places'] if p['id']==i)
