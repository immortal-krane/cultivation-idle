"""a dry run's result, for measuring"""
import json,array,math
class Land:
    def __init__(s,out,id):
        s.d=json.load(open('%s/%s.json'%(out,id),encoding='utf8')); d=s.d; s.x0,s.z0,s.fw,s.fh=d['x0'],d['z0'],d['fw'],d['fh']; s.out=out; s.id=id; s.g=s.read('ground')
    def read(s,n):
        a=array.array('f'); a.frombytes(open('%s/%s.%s'%(s.out,s.id,n),'rb').read()); return a
    def h(s,e,n,a=None):
        a=a or s.g; x,z=-e-s.x0,-n-s.z0; i,j=int(x),int(z)
        if not(0<=i<s.fw-1 and 0<=j<s.fh-1): return None
        u,w=x-i,z-j; k=j*s.fw+i
        return (a[k]*(1-u)+a[k+1]*u)*(1-w)+(a[k+s.fw]*(1-u)+a[k+s.fw+1]*u)*w
