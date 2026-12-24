"""fx2.py <shader file> : compiles each pass's vertex and fragment part with d3dcompiler_47, which asks for each include"""
import sys,re,os,glob,ctypes as C
PC='C:/Users/keife/Project/cultivation-idle/unity/AscendantDaoSteam/Library/PackageCache/'; CG='C:/Program Files/Unity/Hub/Editor/6000.6.7f1/Editor/Data/CGIncludes/'
PK={os.path.basename(p).split('@')[0]:p.replace('\\','/') for p in glob.glob(PC+'com.unity.render-pipelines*')}; D='C:/Users/keife/Project/cultivation-idle/unity/AscendantDaoSteam/Assets/Shaders'
def find(n,d):
    if n.startswith('Packages/'):
        q=n.split('/',2); return PK[q[1]]+'/'+q[2] if q[1] in PK else None
    for c in(d+'/'+n,D+'/'+n,CG+n):
        if os.path.exists(c): return c
def tidy(s):
    o=[]
    for l in s.replace('\r','').split('\n'):
        l=l.replace('#include_with_pragmas','#include')
        if re.match(r'\s*#\s*pragma',l): l=''
        o.append(re.sub(r'^(\s*#\s*define\s+\w+)\(\s*\)',r'\1(_e)',l))
    return '\n'.join(o)
HR=C.c_long; OPEN=C.WINFUNCTYPE(HR,C.c_void_p,C.c_int,C.c_char_p,C.c_void_p,C.POINTER(C.c_void_p),C.POINTER(C.c_uint)); CLOSE=C.WINFUNCTYPE(HR,C.c_void_p,C.c_void_p)
hold={}; miss=set()
def op(this,kind,name,parent,pp,pn):
    try:
        n=name.decode(); f=find(n,hold[parent][1] if parent in hold else D)
        if not f: miss.add(n); return -2147467259
        s=open(f,encoding='utf-8-sig',errors='replace').read(); once='#pragma once' in s; s=tidy(s)
        if once: g='ONCE_'+re.sub(r'\W','_',os.path.normpath(f))[-90:]; s='#ifndef %s\n#define %s\n%s\n#endif\n'%(g,g,s)
        b=C.create_string_buffer(s.encode()); a=C.addressof(b); hold[a]=(b,os.path.dirname(f)); pp[0]=a; pn[0]=len(b)-1; return 0
    except Exception as e: print('open',e); return -2147467259
fo,fc=OPEN(op),CLOSE(lambda t,p:0); vt=(C.c_void_p*2)(C.cast(fo,C.c_void_p).value,C.cast(fc,C.c_void_p).value); inc=(C.c_void_p*1)(C.addressof(vt))
dll=C.WinDLL('d3dcompiler_47')
class Mac(C.Structure): _fields_=[('n',C.c_char_p),('v',C.c_char_p)]
def text(b):
    if not b.value: return ''
    v=C.cast(C.cast(b,C.POINTER(C.c_void_p))[0],C.POINTER(C.c_void_p)); return C.string_at(C.WINFUNCTYPE(C.c_void_p,C.c_void_p)(v[3])(b)).decode(errors='replace')
f=sys.argv[1]; t=open(f,encoding='utf8').read(); shared=''.join(re.findall(r'HLSLINCLUDE(.*?)ENDHLSL',t,re.S)); bad=0
base=[('SHADER_API_D3D11','1'),('SHADER_TARGET','50'),('UNITY_VERSION','60000600'),('SHADER_API_DESKTOP','1'),('UNITY_COMPILER_HLSL','1')]
for i,b in enumerate(re.findall(r'HLSLPROGRAM(.*?)ENDHLSL',t,re.S)):
    for st,prof in(('Vert','vs_5_0'),('Frag','ps_5_0')):
        for extra in([],[('FOG_LINEAR','1'),('_MAIN_LIGHT_SHADOWS_CASCADE','1')]):
            m=base+[('SHADER_STAGE_'+('VERTEX' if st=='Vert' else 'FRAGMENT'),'1')]+extra; a=(Mac*(len(m)+1))(*[Mac(k.encode(),v.encode()) for k,v in m]); code,err=C.c_void_p(),C.c_void_p(); s=tidy(shared+b).encode()
            r=dll.D3DCompile(s,C.c_size_t(len(s)),b'x',a,C.byref(inc),st.encode(),prof.encode(),C.c_uint(1<<12),0,C.byref(code),C.byref(err)); e=text(err)
            print('pass',i,st,'with fog' if extra else 'plain','OK' if r>=0 else 'FAILS',[l for l in e.split('\n') if 'error' in l][:3]); bad+=r<0
if miss: print('not found',miss)
raise SystemExit(1 if bad else 0)
