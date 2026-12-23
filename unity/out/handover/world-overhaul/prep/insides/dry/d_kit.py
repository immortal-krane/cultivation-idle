from dry import *
import bpy, json
src=open(COPY+'/build.py',encoding='utf8').read(); a=src.index('for o in list(bpy.data.objects)'); src=src[:a]
sys.argv=['x']; ns={'__file__':LIVE+'/steamkit/build.py','__name__':'b'}; exec(compile(src,'build','exec'),ns)
V,R=ns['VARIANTS'],ns['RECIPES']
def build(v,lod=0):
    kind,name,w,d,st,wl,roof=v; extra=roof if isinstance(roof,dict) else {}; roof=None if extra else roof
    spec=dict({'name':name,'w':w,'d':d,'storeys':st,'wealth':wl,'roof':roof},**extra); spec['seed']=sum(ord(c)*(i+1) for i,c in enumerate(spec.get('base',name)))
    q=R[kind](spec,lod); return q if isinstance(q,tuple) else (q,{})
if __name__=='__main__':
    t=time.time(); bad=0
    for v in V:
        if v[0] in ('room','cavern','leaf'): continue
        for lod in ((0,) if v[0]=='prop' else (0,1) if v[0]=='stall' else (0,1,2)):
            try: build(v,lod)
            except Exception as e: bad+=1; print('X',v[1],lod,repr(e)[:120])
    json.dump({m.name:m.diffuse_color for m in bpy.data.materials},open('mats.json','w')); print('mats',len(bpy.data.materials),'bad',bad,round(time.time()-t))
