# The packaged game's save, checked in unity/Builds/World: python unity/tools/save-check.py
# Opens and closes the game about 25 times (about ten minutes) on throwaway saves in unity/out/savecheck; then
# `npm run crossplay` opens what it wrote with the website's code. The game's side: Scripts/Game/SaveCheck.cs.
import json,os,re,shutil,subprocess
here=os.path.dirname(os.path.abspath(__file__)); out=here+'/../out/savecheck'; exe=here+'/../Builds/World/AscendantDao.exe'
shutil.rmtree(out,ignore_errors=True)
os.makedirs(out,exist_ok=True)
def run(name,mode,acc,to=None,more=()):
    a=[exe,*more,'-savecheck',mode,'-name',name,'-account',out+'/'+acc,'-out',out,'-logFile',out+'/'+name+'.log','-screen-width','1600','-screen-height','900','-screen-fullscreen','0']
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
# The engine in the packaged game against the website's, then a cultivator from nothing.
for who,cmd in (('packaged',[exe,'-enginecheck',here+'/../..','-out',out+'/engine.txt','-logFile',out+'/engine.log','-batchmode']),): subprocess.run(cmd,timeout=240)
web=subprocess.run(['node',here+'/engine-check.mjs'],capture_output=True,text=True,encoding='utf8').stdout.split(); packed=open(out+'/engine.txt',encoding='utf8').read().split()
print('PASS' if web and web==packed and 'FAIL' not in web else 'FAIL','the packaged engine answers as the website does:',' '.join(packed))
n=run('new','new','new'); print('PASS' if n['figure']=='Female' and 'then' in n and ' 0 Spirit Grass' not in n['then'] and 'Saved' in n['says'] and not os.path.exists(out+'/new/birth-slot0.json') else 'FAIL','a new cultivator chooses, cultivates, gathers and is saved')
n=run('new-again','look','new'); print('PASS' if n['engine']=='Ready' and 'Wei Lan' in n['life'] and 'Spirit Grass,' in n['life'] else 'FAIL','and opens again')
def hours(h):
    def f(r): r['data']['lastUpdate']-=h*3600000; r['data'].pop('csum')
    return f
put('away','new',hours(8)); n=run('away','look','away'); print('PASS' if n['showing']=='away' and n['away'].startswith('8 h') else 'FAIL','eight hours away are counted and told')
put('long','new',hours(60)); n=run('long','look','long'); print('PASS' if n['away'].startswith('2 days 12 h') else 'FAIL','sixty hours away (a day of it counts)')
def older(r): o=json.load(open(here+'/../../shared/fixtures/older-save-158.json',encoding='utf8')); r['data']=o['data']
put('older','new',older); n=run('older','look','older'); d=row('older')['data']; print('PASS' if n['engine']=='Ready' and d['version']==json.load(open(here+'/../../shared/content/ids.json'))['saveVersion'] and not d.get('edited') else 'FAIL','an older save is brought up to date, and is not marked as edited')
first=run('first','look','main',more=['-testcultivator']); print('PASS' if not row('main')['data'].get('edited') else 'FAIL','the engine did not take its own save for an edited one')
run('frames','frames','main')

for k,v in places.items(): l=run(k,'walk','main',v); same(k,l,run(k+'-again','look','main')); print('' if l['set'].endswith('where they left off') else 'FAIL '+k+': was never set down there')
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
# The fly key, with no window (Unity's own drawing complaints in that log are only that).
subprocess.run([exe,'-batchmode','-nographics','-testcultivator','-savecheck','fly','-account',out+'/fly','-out',out,'-logFile',out+'/fly.log'],timeout=240,stdout=subprocess.DEVNULL)
f=dict(l.split(' ',1) for l in open(out+'/savecheck-fly.txt',encoding='utf8').read().strip().split('\n')); print('-- fly',f)
print('PASS' if f['flew']=='True' and float(f['high'])>100 and abs(float(f['hovers']))<0.1 and f['menu'].startswith('True, moved 0.00') and float(f['far'])>300 and f['stands'].startswith('True') and float(f['beast'])<4 and float(f['saved'])<0.3 and f['rides']=='True' else 'FAIL','the fly key: up, over the town, down again, the beast beside them, the place saved')
# A breakthrough by key presses, with no window: the shared vector's mortal at the peak.
peak=json.loads(next(v for v in json.load(open(here+'/../../shared/vectors/engine.json',encoding='utf8')) if v['name']=='breakthrough')['save'])
def mortal(r): peak['lastUpdate']=int(__import__('time').time()*1000); peak.pop('sum',None); r['data']=peak
put('peak','new',mortal)
subprocess.run([exe,'-batchmode','-nographics','-savecheck','through','-account',out+'/peak','-out',out,'-logFile',out+'/through.log'],timeout=240,stdout=subprocess.DEVNULL)
t=dict(l.split(' ',1) for l in open(out+'/savecheck-through.txt',encoding='utf8').read().strip().split('\n')); print('-- through',t)
print('PASS' if t['menu']=='cultivation' and t['page']=='breakthrough' and t['then']=='nothing' and (t['came'],t['saved'])in(('through','realm 1'),('failed','realm 0')) else 'FAIL','a breakthrough: the menu, its page, the try, what came of it, and saved')
# A Dao by key presses, with no window: the same cultivator at Foundation's peak, whose next realm asks for one.
def founded(r): mortal(r); peak['player'].update(realm=2); peak['circulation'].update(phase='stabilize',stability=100)
put('dao','new',founded)
subprocess.run([exe,'-batchmode','-nographics','-savecheck','dao','-account',out+'/dao','-out',out,'-logFile',out+'/dao.log'],timeout=300,stdout=subprocess.DEVNULL)
t=dict(l.split(' ',1) for l in open(out+'/savecheck-dao.txt',encoding='utf8').read().strip().split('\n')); print('-- dao',t)
print('PASS' if t['asks']=='breakthrough' and t['one']=='dao:fire' and t['doing'].startswith('Contemplating the Dao of Fire') and t['then'].startswith('Cultivating') and t['back']=='dao:fire' and t['closed']=='nothing' and (t['came'],t['saved'])in(('through','level 1'),('failed','level 0')) else 'FAIL','a Dao: asked for, chosen, contemplated until full, tried, and saved')
