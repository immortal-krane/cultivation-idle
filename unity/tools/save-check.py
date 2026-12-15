# The packaged game's save, checked in unity/Builds/World: python unity/tools/save-check.py
# Opens and closes the game 18 times (about four minutes) on throwaway saves in unity/out/savecheck; then
# `npm run crossplay` opens what it wrote with the website's code. The game's side: Scripts/Game/SaveCheck.cs.
import json,os,re,shutil,subprocess
here=os.path.dirname(os.path.abspath(__file__)); out=here+'/../out/savecheck'; exe=here+'/../Builds/World/AscendantDao.exe'
shutil.rmtree(out,ignore_errors=True)
os.makedirs(out,exist_ok=True)
def run(name,mode,acc,to=None):
    a=[exe,'-savecheck',mode,'-name',name,'-account',out+'/'+acc,'-out',out,'-logFile',out+'/'+name+'.log','-screen-width','1600','-screen-height','900','-screen-fullscreen','0']
    if to: a+=['-to',to]
    subprocess.run(a,timeout=240)
    t=open(out+'/savecheck-'+name+'.txt',encoding='utf8').read(); r=dict(l.split(' ',1) for l in t.strip().split('\n') if ' ' in l)
    log=open(out+'/'+name+'.log',encoding='utf8',errors='replace').read()
    print('--',name,'| exceptions',log.count('Exception')); print(t.strip()); return r
def row(acc): return json.load(open(out+'/'+acc+'/slot0.json',encoding='utf8'))
def put(acc,src,f):
    os.makedirs(out+'/'+acc,exist_ok=True); r=row(src); f(r); json.dump(r,open(out+'/'+acc+'/slot0.json','w',encoding='utf8')); return open(out+'/'+acc+'/slot0.json','rb').read()
def gap(a,b):
    n=lambda s:[float(x) for x in re.findall(r'-?\d+\.\d+',s)[:3]]; return max(abs(x-y) for x,y in zip(n(a),n(b)))
def same(what,a,b): g=gap(a['left'],b['opened']); print(('PASS ' if g<0.3 and b['footing']=='where they left off' else 'FAIL ')+what+': %.2f m from where they left'%g)
places=dict(cave='-884.4,1149.5,25.2',teahouse='-58,-22,41.3',peak='924,1208,240.2',bridge='723.1,1204.5,161.3',stair='1012.4,1239.3,222')
first=run('first','look','main'); 
for k,v in places.items(): l=run(k,'walk','main',v); same(k,l,run(k+'-again','look','main')); print('' if l['set down'].endswith('where they left off') else 'FAIL '+k+': was never set down there')
p=lambda r:r['data']['steam']['place']
def under(r): p(r).update(x=-884,z=-1150,y=-60,spot='springCave')
put('gone','main',under); g=run('gone','look','gone'); print('PASS' if g['footing']=='at the nearest named place' else 'FAIL','a spot that is gone')
def junk(r): p(r).update(spot='no:such',x=1e9,y=5)
put('junk','main',junk); g=run('junk','look','junk'); print('PASS' if g['footing']=='at the start' else 'FAIL','a place that never was')
def woman(r): r['data']['player']['gender']='female'
put('woman','main',woman); g=run('woman','look','woman'); print('PASS' if g['figure']=='Female' else 'FAIL','her own figure')
def newer(r): r['data']['version']+=1
b=put('newer','main',newer); g=run('newer','walk','newer','-58,-22,41.3'); print('PASS' if b==open(out+'/newer/slot0.json','rb').read() and g['state']=='UpdateRequired' and not os.path.exists(out+'/newer/slot0.json.bak') else 'FAIL','a newer save is read only, the file the same to the byte')
shutil.copytree(out+'/main',out+'/cut'); s=open(out+'/cut/slot0.json','rb').read(); open(out+'/cut/slot0.json','wb').write(s[:len(s)//2])
g=run('cut','look','cut'); print('PASS' if 'damaged' in g['told'] and os.path.exists(out+'/cut/slot0.json.damaged') else 'FAIL','a save cut short opens the one before')
