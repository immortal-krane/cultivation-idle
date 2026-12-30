// Writes e3-one-picture-main.txt and e3-one-picture-second.txt: one plain picture for each open row that waits for nothing else.
//   cd .claude/worktrees/world-save ; node <main>/unity/out/handover/world-overhaul/prep/views/e3-one-picture.mjs <built.tsv from built-index.mjs>
// Each line below names what is looked at. The camera's side is searched: the asked side first, then others, until no hill and no
// house, wall or tent of the built tiles stands between. Trees are not in that list, so a tree may still hide a thing.
// The height is given with floor=, so it is exact: up is what is meant (no 4.8 m less, as in plan-front).
import fs from 'node:fs';import {dirname,join} from 'node:path';import {fileURLToPath} from 'node:url';
const here=dirname(fileURLToPath(import.meta.url)),root=join(here,'../../../../../..').replace(/\\/g,'/');
const {height}=await import('file:///'+root+'/.claude/worktrees/world-save/docs/world-plan/improve/tools/ground.mjs');
const kit={};for(const f of [root+'/.claude/worktrees/world-save/art/models/steam/kit/kit.json']){const w=x=>{if(x&&typeof x=='object'){if(x.name&&x.w)kit[x.name]=x;for(const k in x)w(x[k])}};w(JSON.parse(fs.readFileSync(f,'utf8')));}
const things={};for(const l of fs.readFileSync(process.argv[2],'utf8').split('\n')){const p=l.split('\t');if(p.length<7||+p[6]>2)continue;const k=kit[p[1]];if(!k)continue;const r=Math.max(k.w,k.d)/2,h=k.sockets?.roofTop??(k.triangles?.LOD0>900?3:1.2);if(r<0.9||h<1.5)continue;(things[p[0]]??=[]).push({n:p[1],e:+p[2],s:+p[3],y:+p[4],r:r*0.85,h});}
// A land that is being built at this moment has no tiles: then main's older copy answers.
const g=(l,e,n)=>{let y=NaN;try{y=height('ours',l,e,n)}catch{}if(!Number.isFinite(y))try{y=height('main',l,e,n)}catch{}return y};const V=[];
/** rows, name, land, where, and: front (compass of its front), far, up, aim (height looked at over its foot), y (its foot, for water and decks), w (level of the water), hour, more */
const T=(rows,name,land,at,o={})=>V.push({rows,name,land,at,far:10,up:2,aim:1.2,front:180,hour:11,more:'',...o});
/** a wide one from above: from `at`, looking to `to`, up metres over the ground there */
const A=(rows,name,land,at,to,up,o={})=>V.push({rows,name,land,from:at,at:to,up,aim:0,hour:11,more:'',...o});
/** on the way: eye height at `at`, looking to `to` */
const W=(rows,name,land,at,to,o={})=>A(rows,name,land,at,to,2,{aim:1.7,...o});

// ---- the main PC's lands
let L='fallenBattlefield';
A('L2636','trench',L,[2260,-3098],[2260,-3150],3);W('L2636','trench-in',L,[2260,-3125],[2260,-3165],{up:1.7,aim:0.8});
W('L2655 L2627','furrow',L,[1989,-3669],[1832,-3800],{up:4});T('L2653','knee',L,[1832.1,-3880.5],{front:215,far:26,up:2,aim:8});T('L2653','knee-far',L,[1832.1,-3880.5],{front:60,far:140,up:3,aim:8});
A('L2646','crater-a',L,[2348,-2978],[2348,-3016],9);A('L2646','crater-b',L,[2420,-3560],[2420,-3524],9);A('L2646 L2625','craters-air',L,[2000,-3180],[2060,-3380],70);A('L2625','field-air',L,[2620,-3020],[2000,-3700],140);
A('L2635 L2640','front-east',L,[3480,-3262],[3524,-3283],4);W('L2635 L2640','front-west',L,[1342,-3724],[1314,-3772]);A('L2635','front-east-air',L,[3470,-3210],[3524,-3283],22);
T('L2638','camp-burnt-w',L,[1277,-4284],{far:14,up:2.4});T('L2638','camp-burnt-e',L,[3582,-3676],{far:14,up:2.4});T('L2641','stakes',L,[2284,-3160],{front:270,far:11});
T('L2639','tent-sick',L,[2140,-4057],{far:12,up:2});W('L2647','woods-a',L,[2690,-3280],[2660,-3300]);W('L2647','woods-b',L,[1668,-4482],[1640,-4500]);A('L2661','flowers',L,[2460,-4174],[2460,-4190],3.5);
T('L2637','siegeBow',L,[2334.4,-3920.2],{front:280,far:11});T('L2642','command-tent',L,[1851.9,-3968.9],{front:255,far:12});T('L2643','memorial',L,[1310,-2771],{front:59,far:22,up:3});
T('L2645','weapons',L,[2060,-3130],{front:150,far:11});T('L2645','weapons-near',L,[2052,-3140],{front:220,far:4,up:1.7,aim:0.3});T('L5592','brazier-night',L,[3570,-3278],{front:270,far:9,aim:1,hour:21});
T('L2667','pavilionTorn',L,[2078,-3122],{front:246,far:10});T('L2651','banner-blue',L,[3571,-3266],{front:270,far:8,aim:2});T('L2651','banner-red',L,[1308,-3745],{front:90,far:8,aim:2});
L='soulValley';
T('L2299','armoury-store',L,[-1044,2491],{front:235,far:13});T('L2299','rusted-blade',L,[-1050.9,2490.9],{front:235,far:4,aim:0.8});T('L2286 L2282','armoury-far',L,[-1068.7,2476.2],{front:345,far:45,up:2.5,aim:3});
W('L2302','bamboo',L,[-2540,2205],[-2550,2254]);T('L2282','circle',L,[-2788,2185],{front:139,far:24,up:2.4});T('L2282','circle-lantern',L,[-2768.2,2177.4],{front:120,far:4,up:1.6,aim:0.2});T('L2282','yamen',L,[-3150,2150],{front:235,far:22,up:2.2,aim:3});
T('L2284 L2286','pool',L,[-2984,1784],{front:27,far:22,up:2.4,aim:0});T('L2286','pool-far',L,[-2984,1784],{front:27,far:60,up:2.4,aim:1});T('L2303','paper-stele',L,[-2511.2,2255.5],{front:318,far:5,up:1.7,aim:0.8});T('L2303','paper-lastword',L,[-1110.3,1959],{front:247,far:5,up:1.7,aim:0.3});
T('L2303','paper-halt',L,[-1358.2,1181.2],{front:335,far:5,up:1.7,aim:0.8});T('L2275','nineStar',L,[-2710,2316],{front:180,far:26,up:2.4,aim:4});A('L2275','nineStar-air',L,[-2720,2262],[-2712,2310],20);
T('L2320 L2286','lastword-near',L,[-1106.7,1962.3],{front:247,far:6,up:1.8,aim:1.6});T('L2286','lastword-far',L,[-1106.7,1962.3],{front:247,far:40,up:2.4,aim:2});W('L2296','funeral-road',L,[-1366,1160],[-1330,1190]);T('L2335','judge-seat',L,[-3161,2151],{front:235,far:9});
A('L5448','foam-ring',L,[-2546,330],[-2546,268],34);
L='azureFoothills';
A('L1495','falls-w',L,[582.4,684],[582,707],2.5,{aim:6});A('L1495 L1553','falls-e',L,[708,597],[720,672],2.5,{aim:8});A('L1553','high-ledge',L,[709,618],[709,664],4,{aim:9});T('L1516','earthgod',L,[-74.5,-72],{front:180,far:16,up:2,aim:4});
T('L1508','guild-house',L,[-248,187],{front:180,far:17,up:2,aim:4});W('L1512','poor-lane',L,[-196,-95.5],[-222,-92]);T('L1511','court',L,[68,155],{front:0,far:7,up:1.8,aim:0.6});T('L1511','court-dusk',L,[68,155],{front:0,far:7,up:1.8,aim:0.6,hour:18.6});
T('L1513','sword-yard',L,[-198,25],{front:180,far:24,up:2,aim:8});T('L1513','cauldron-yard',L,[-198,165],{front:180,far:24,up:2,aim:4});T('L1328 L1356','wood-floor',L,[-662.1,-411],{front:0,far:4,up:1.8,aim:0.1});T('L1328','wood-floor-b',L,[740,584.6],{front:0,far:5,up:1.8,aim:0.1});W('L2376','wood-trees',L,[-650,-403],[-668,-415],{aim:3});
T('L1440','sign-near',L,[-193.9,-92.7],{front:180,far:5,up:1.8,aim:2});W('L1440','signs-street',L,[-176,-96],[-205,-94]);T('L1224 L3224','fire-a',L,[688.2,1082.5],{front:208,far:5,up:1.8,aim:0.7,y:159.2,hour:18.6,more:' burst=6 every=0.3'});
T('L1625','rural-temple',L,[-153.2,-838.3],{front:295,far:9});
L='emberWastes';
T('L1873','slag-channel',L,[5100.8,-895.6],{front:20,far:9,up:2.4,aim:0.3});T('L1873','slag-channel-night',L,[5100.8,-895.6],{front:20,far:9,up:2.4,aim:0.3,hour:21});T('L1873','slag-channel-city',L,[6207.9,-747.8],{front:330,far:9,up:2.4,aim:0.3});T('L1874','slag-heaps',L,[5051.5,-878],{front:90,far:20,up:2.4});
A('L1884','trades-air',L,[6075,-640],[6075,-560],35);W('L1884','trades-street',L,[6075,-612],[6075,-560]);A('L1302','road-air',L,[5000,-950],[5120,-880],40);A('L1849','hundred-pills',L,[6333,-1700],[6333,-1620],16);T('L1849','hundred-pills-foot',L,[6333,-1614],{front:180,far:24,up:2,aim:4});T('L1881','ground-cracks',L,[7020,-1693],{front:311,far:30,up:2.2,aim:0});
L='redDust';
A('L1778 L5394','city-air',L,[2320,-1480],[2320,-1180],110);T('L1794','toll-fort',L,[2959.9,-1479.4],{front:129,far:22,up:2.2,aim:4});T('L1784','caravanserai',L,[3131.2,-1721.2],{front:60,far:22,up:2.2,aim:3});A('L1784 L1793','caravanserai-air',L,[3165,-1702],[3131,-1721],13);
T('L1793','wagon',L,[2335.4,-1169.7],{front:56,far:6});T('L1809','coins',L,[1986,-1400.5],{front:315,far:3.2,up:2.3,aim:0});A('L5388','river-no-lotus',L,[1890,600],[1857,640],14);
L='venomJungle';
T('L2364 L2356','garden',L,[6792,-5652],{front:330,far:32,up:2.4,aim:6});A('L2356','garden-air',L,[6760,-5595],[6792,-5652],16);T('L2364','nest',L,[4760,-6232],{front:300,far:26,up:2.4,aim:4});A('L2364','pools',L,[3740,-5590],[3730,-5632],9);A('L2383','pools-night',L,[3745,-5606],[3735,-5628],2.4,{hour:22});
T('L2364','hollow',L,[7154,-5058],{front:260,far:22,up:2.2,aim:5});T('L2357','beast-pen',L,[4625.3,-5197.6],{front:200,far:12,up:2.4});T('L2357','beast-hall',L,[4632,-5157],{front:170,far:20,up:2.2,aim:3});W('L2408','gate-lane',L,[3563,-4927],[3575,-4953],{up:2,aim:3});W('L2408','lane-north',L,[3562,-4680],[3563,-4760]);
T('L2381','fall-coast',L,[5220,-6549],{front:180,far:20,up:3,aim:3});T('L2381','fall-creek',L,[5500,-5690],{front:270,far:20,up:3,aim:3});T('L2389','orchids-a',L,[4167.2,-5507.8],{front:180,far:2.4,up:1.5,aim:0.2});T('L2389','orchids-b',L,[4653.6,-5840],{front:180,far:2.4,up:1.5,aim:0.2});T('L1353','vines',L,[4800,-5305],{front:270,far:8,up:2,aim:1.5});
L='kunlun';
T('L2045','lesser-hall-b',L,[8074.7,1040.4],{front:270,far:20,up:2.2,aim:3});T('L2056','crag-cut',L,[7900.3,854.6],{front:216,far:14,up:2.2,aim:3});
L='leviathanCoast';
T('L2211','rib-shrine',L,[10735,830],{front:0,far:9,up:2,y:2.2});W('L2211','rib-lane',L,[10685,900],[10731,850]);T('L2240','jaw-cave',L,[10727,796],{front:170,far:16,up:2,aim:1.5});T('L2217','fish-racks',L,[10403.2,1493.7],{front:148,far:7});
T('L5598','duZhanhun',L,[9870.3,-1],{at0:[9870.3,282.9],front:54,far:4.5,up:1.8,aim:1.4});T('L2250','third-hull',L,[10826,948],{front:20,far:16,up:2.5,y:0,w:0});
// ---- the second PC's lands
L='willowmere';
W('L1613 L1333','rice-hill',L,[-1905,-305],[-1854,-305],{up:3,aim:3});A('L1613 L1333','rice-hill-air',L,[-1925,-330],[-1854,-305],24);A('L1614','ditch-air',L,[-1420,-1475],[-1390,-1545],12);T('L1615 F046.2','sluice-gate',L,[-1284.9,-1619.5],{front:113,far:5,up:1.8,aim:0.8});W('L1614 L1599','ditch-west',L,[-1978,-510],[-1950,-580]);
T('L1642','mother-roots',L,[-2194,-984],{front:157,far:9,up:1.7,aim:0.6});T('L1601','rice-mother',L,[-828,-1642],{front:330,far:22,up:2.4,aim:4});T('L1601','rain-stele',L,[-1501,-1966],{front:258,far:40,up:2.4,aim:4});T('L1623','lake-boats',L,[-1508.6,-857],{front:180,far:9,up:2.2,y:3.5,w:3.4,aim:0.4});
T('L1618','rice-rack',L,[-1568.5,-897.5],{front:330,far:7});W('L1599','road-dykes',L,[-1180,-1660],[-1100,-1700]);T('L1625','rural-temple-w',L,[-439,-1109],{front:129,far:10});A('L5442','bridge-water',L,[-795,-1480],[-820.8,-1507.5],6,{aim:1});A('L1471','village-farming',L,[-1060,-1860],[-1060,-1785],22);
L='blackwindMarsh';
T('L1700','planks',L,[-2400.7,-3749.7],{front:30,far:8,up:2,y:0.9,w:0.1,aim:0});T('L1702','eel-trap',L,[-1490.5,-3862],{front:0,far:3.5,up:1.7,aim:0.2});W('L1696','reed-beds',L,[-1562,-3752],[-1562,-3775],{w:0.1,aim:1.5});A('L1698','black-pools',L,[-1545,-3440],[-1500,-3380],3,{w:0.1});
T('L1705','moss-shrine',L,[-2290,-3640],{front:0,far:9,y:0.1,w:0.1,aim:1.5});T('L1720','reed-shrine',L,[-1562,-3786],{front:90,far:7,y:0.1,w:0.1,aim:1.5});T('L1720','reed-shrine-night',L,[-1562,-3786],{front:90,far:7,y:0.1,w:0.1,aim:1.5,hour:21});A('L1471','village-river',L,[-1436,-3480],[-1450,-3395],22,{w:0.1});A('L1471','village-mining',L,[-190,-3010],[-190,-2940],22);
T('L1328','litter',L,[-1531.6,-2510.4],{front:90,far:4,up:1.8,aim:0.1});
L='mirageSands';
A('L2122 L2123','dunes-a',L,[5740,-2790],[5740,-2690],6);A('L2122 L2123','dunes-b',L,[7470,-3400],[7560,-3400],6);A('L2122 L2123','dunes-low-sun',L,[4400,-3470],[4400,-3370],10,{hour:17.5});A('L2141','oasis-edge',L,[4914,-2180],[4914,-2140],12);A('L3908','desert-trees',L,[4870,-2170],[4914,-2131],3,{aim:4});
L='thousandIsles';
T('L2472','cliff-pagoda',L,[9309,-1682],{front:348,far:26,up:2.4,aim:8});W('L2472','cliff-pagoda-stair',L,[9296,-1621],[9306,-1665],{aim:8});T('L2471','sea-fort',L,[9397,-2157],{front:90,far:32,up:2.4,aim:5});A('L2471','sea-fort-air',L,[9440,-2205],[9397,-2157],26,{w:0});A('L2454 L2470','cove',L,[8440,-2790],[8405,-2735],14,{w:0});W('L2454 L2470','cove-foot',L,[8421,-2752],[8402,-2733],{aim:3,w:0});
W('L2456','wet-edge',L,[8528,-2606],[8500,-2640],{w:0,aim:0});
L='ghostlightFens';
W('L2540 L2552','causeway-reeds',L,[-2950,-5445],[-3006,-5446],{w:0.1,up:2.4});T('L2560','drowned-house',L,[-1645.2,-4880.7],{front:200,far:16,y:0,w:0.1,up:2.4,aim:2});T('L2560','drowned-house-b',L,[-2380,-5460],{front:120,far:16,y:0,w:0.1,up:2.4,aim:2});T('L2557','candle-racks',L,[-185,-5326],{front:0,far:7,aim:0.9});
T('L2561','red-cloth',L,[-916.8,-6213.9],{front:270,far:5,aim:0.8});W('L2561 L2598.1','bride-causeway',L,[-895,-6215],[-905,-6290],{aim:3});T('L2598.1','seaward-gate',L,[-905,-6296],{front:0,far:16,up:2.2,aim:3});T('L2556','paper-yard',L,[-1340,-4700],{front:180,far:13,up:2.2});T('L2562','white-shrine',L,[-905,-6459],{front:0,far:9,up:2,y:3.2,aim:1.4});
L='frostpeak';
A('L1335','wild-snow',L,[3500,2400],[3560,2450],4,{aim:2});W('L1335','wild-snow-b',L,[4120,2840],[4100,2800],{aim:0.5});T('L5615','stand-bell',L,[4215,2640],{front:322,far:9,aim:1.6});
L='cloudpiercer';
T('L2734','cliff-temple',L,[8502,3099],{front:200,far:34,up:2,y:148,aim:4,w:120});T('L2756','dead-monastery',L,[7385,3125],{front:180,far:20,up:2.2,aim:3});W('L2713 L1274','summit-hall',L,[8560,3266],[8558,3314],{aim:4});T('L2732','monastery',L,[9684,3119],{front:310,far:24,up:2.4,aim:4});T('L2733','hermitage',L,[7633.2,2589.5],{front:228,far:13,aim:2});T('L2735','cloud-pavilion',L,[7724.3,3044.6],{front:218,far:12,aim:2});
T('L2744.1 L2742','stair-bench-110',L,[8470,3045],{front:180,far:12,up:2.2});A('L2744.3 L2742','stair-air',L,[8400,3060],[8530,3160],110);A('L2744.2','stair-roof-152',L,[8505,3060],[8534.6,3096.2],14,{aim:4});T('L2715 L2758','pillar-pagoda-a',L,[7589.5,2132.6],{front:46,far:15,up:2.2,aim:3});T('L2758','pillar-pavilion',L,[7594.7,3150.8],{front:330,far:9});T('L2758','pillar-pagoda-b',L,[9630.5,2546.8],{front:291,far:15,up:2.2,aim:3});T('L2758','pillar-pavilion-b',L,[9712.1,2847.6],{front:214,far:9});T('L2714','needle-feet',L,[8470,3100],{front:200,far:45,up:2.4,aim:4});A('L1471','village-mountain',L,[11000,2632],[11065,2634],34,{aim:4});
L='southernWilds';
W('L2796 L2819 L1282','stone-ring',L,[9560,-5938],[9670,-5938],{aim:2});A('L2819','stone-ring-air',L,[9630,-5938],[9676,-5938],14);W('L2796','red-cord',L,[9108,-5233],[9146,-5247]);W('L2796 L1282','idol',L,[8059,-5563],[8099,-5564],{aim:4});T('L2812','hollow-tree',L,[9496.6,-4646.8],{front:62,far:14,aim:3});
T('L2814','trunk-bridge',L,[9286,-4719],{front:0,far:13,up:3,y:42,w:33});T('L2814','trunk-bridge-b',L,[8584,-5007],{front:0,far:13,up:3,y:94});T('L2802.1','stockade-mended',L,[9120,-4893],{front:79,far:10});T('L2802.1','stockade-leaning',L,[9060,-5000],{front:161,far:10});T('L2839','flower-seat',L,[9326,-5432],{front:180,far:10});
T('L2820','cord-altar-a',L,[9100.7,-5496.3],{front:102,far:5,aim:0.6});T('L2820','cord-altar-b',L,[8385.5,-4689.4],{front:356,far:5,aim:0.6});T('L1361 L2811','root-ring',L,[9150,-4559.2],{front:0,far:8,aim:0.6});T('L1361 L2811','root-ring-b',L,[7988.8,-4759.7],{front:0,far:9,aim:0.8});T('L2818','fall-elder',L,[9493,-4771],{front:270,far:18,up:3,aim:4});T('L2818','fall-river',L,[8938,-4405],{front:0,far:18,up:3,aim:2});
T('L1356','mushrooms',L,[8083.1,-4571.8],{front:180,far:2.6,up:1.5,aim:0.1});A('L2824','cape-cliffs',L,[10475,-5228],[10520,-5120],3,{aim:0});A('L2824','cape-air',L,[10560,-5180],[10490,-5060],40,{w:0});
// ---- aiming
const rad=Math.PI/180,bad=[],out=new Map();let n=0;
const clear=(land,c,cy,t,ty,own)=>{const d=Math.hypot(t[0]-c[0],t[1]-c[1]);if(!Number.isFinite(cy))return'no ground';
  for(let s=0.5;s<d-1;s+=0.5){const k=s/d,e=c[0]+(t[0]-c[0])*k,m=c[1]+(t[1]-c[1])*k,y=cy+(ty-cy)*k;const h=g(land,e,m);if(h>y+0.15&&d-s>4)return'hill';}
  for(const q of things[land]??[]){const dt=Math.hypot(q.e-t[0],q.s-t[1]);if(dt<=own||dt<q.r)continue;const vx=t[0]-c[0],vz=t[1]-c[1];let k=((q.e-c[0])*vx+(q.s-c[1])*vz)/(d*d);k=Math.max(0,Math.min(1-Math.min(1,2/d),k));const pd=Math.hypot(c[0]+vx*k-q.e,c[1]+vz*k-q.s);if(pd<q.r+(k===0?0.7:0)){const y=cy+(ty-cy)*k;if(y>q.y-1&&y<q.y+q.h+0.3)return q.n;}}
  return''};
const SECOND=['willowmere','blackwindMarsh','mirageSands','thousandIsles','ghostlightFens','frostpeak','cloudpiercer','southernWilds'];
for(const v of V){const at=v.at0??v.at,lvl=(e,m)=>Math.max(g(v.land,e,m),v.w??-1e9);const foot=v.y??lvl(at[0],at[1]),ty=foot+v.aim;let best=null;
  const tries=v.from?Array.from({length:12},(_,i)=>[v.from,i*2]):[0,20,-20,40,-40,65,-65,90,-90,120,-120,150,-150,180].flatMap(a=>[1,0.75].map(f=>[[at[0]+Math.sin((v.front+a)*rad)*v.far*f,at[1]+Math.cos((v.front+a)*rad)*v.far*f],a]));
  for(const [c,a] of tries){const fl=v.floor??lvl(c[0],c[1]),up=v.up+(v.from?a:0),cy=fl+up,why=clear(v.land,c,cy,at,ty,v.from?3:1.2);const low=!v.from&&Math.abs(fl-foot)>Math.max(4,v.far*0.45)&&v.y==null?'far above or below':'';if(!best)best={c,fl,cy,up,why:why||low,a};if(!why&&!low){best={c,fl,cy,up,why:'',a};break;}}
  const {c,fl,cy,up}=best,d=Math.hypot(at[0]-c[0],at[1]-c[1]),yaw=(Math.atan2(at[0]-c[0],at[1]-c[1])/rad+360)%360,pitch=Math.atan2(cy-ty,d)/rad;
  if(v.from&&!best.why&&best.a)console.log(`raised by ${best.a} m: ${v.land} ${v.name}`);if(best.why)bad.push(`${v.land} ${v.name}: ${best.why}`);if(!Number.isFinite(fl)){bad.push('LEFT OUT '+v.name);continue;}
  const f=SECOND.includes(v.land)?'second':'main';const M=out.get(f)??out.set(f,new Map()).get(f);(M.get(v.land)??M.set(v.land,[]).get(v.land)).push({rows:v.rows.split(' '),l:`${v.land}-e3-${v.name} eye ${c[0].toFixed(1)} ${c[1].toFixed(1)} ${up} ${Math.round(yaw)} ${Math.round(pitch)} 0 hour=${v.hour} floor=${fl.toFixed(1)}${v.more}`});n++;}
for(const [f,M] of out){const o=[`# E3-ONE-PICTURE, ${f} PC: made by e3-one-picture.mjs, do not edit. -savecheck views -views <this file>. About 8 seconds a view.`,'# The lands with the most rows for their time stand first: whoever has to stop early stops at the end of a land.'];let t=0;const all=new Set();
  const L=[...M].map(([l,vs])=>({l,vs,r:new Set(vs.flatMap(v=>v.rows))})).sort((a,b)=>b.r.size/(b.vs.length+3)-a.r.size/(a.vs.length+3));
  for(const {l,vs,r} of L){o.push(`# == ${l}: ${r.size} rows, ${vs.length} views, about ${Math.max(1,Math.round((vs.length*8+20)/60))} min`);for(const v of vs){v.rows.forEach(i=>all.add(i));o.push('# '+v.rows.join(' '),v.l);}t+=vs.length;}
  fs.writeFileSync(join(here,`e3-one-picture-${f}.txt`),o.join('\n')+'\n');console.log(f,t,'views',all.size,'rows',Math.round((t*8+L.length*20)/60),'min');}
console.log(n,'views',new Set(V.flatMap(v=>v.rows.split(' '))).size,'rows');console.log('NOT CLEAR:\n'+bad.join('\n'));fs.writeFileSync(join(dirname(process.argv[2]),'viewrows.txt'),[...new Set(V.flatMap(v=>v.rows.split(' ')))].join(' '));
