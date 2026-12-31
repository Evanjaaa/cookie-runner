import {mkdirSync, writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
import { asset, group, defs, gradient, path, oval, box, at, use, repeat, rail, bark, wood } from './vector.mjs'
import './foliage.mjs'
import './bananas.mjs'
import './harvest.mjs'
import './woodland.mjs'
asset('shrub',path('M-64 0Q-73 -30 -44 -23C-52 -50 -21 -52 -16 -36C-13 -70 32 -66 28 -36Q58 -53 52 -23Q78 -26 65 0Z','currentColor')+path('M-51 -8Q-58 -28 -34 -16Q-32 -40 -11 -22Q2 -53 21 -23Q47 -36 43 -12L46 0H-51Z','#fff567').replace('<path','<path opacity=".22"'))
const bush=(x,y,k,c)=>'<g color="'+c+'">'+use('shrub',x,y,k)+'</g>'
asset('cloud',path('M-97 0Q-99 -16 -74 -16Q-67 -39 -38 -32C-23 -74 44 -61 40 -28Q70 -40 80 -12Q99 -13 100 0Q95 10 48 7Q11 14 -25 8Q-92 11 -97 0',gradient('mist','#fffdf5','#fff8ed','#dcf3ff'))+path('M-96 1Q-75 -8 -60 -5Q-45 -19 -24 -10Q0 -38 23 -13Q48 -21 57 -6Q86 -9 99 0Q72 12 43 7Q10 17 -34 8Q-87 12 -96 1','#dcf5ff'))
asset('sun',repeat(10,i=>at(0,0,1,box(-3,-41,6,11,3,'#fff9ae'),36*i))+oval(0,0,24,24,'#ffd365')+oval(0,0,22,22,gradient('sunlit','#fff9ac','#ffe569')))
asset('stall',
 [-53,45].map(x=>box(x,-72,8,74,3,bark,wood)).join('')+
 box(-54,-26,108,26,2,rail,wood)+box(-60,-31,120,8,4,'#fcc278',wood)+
 repeat(4,i=>use('bunch',-35+i*24,-48,.43,4))+
 repeat(7,i=>at(-70+i*20,0,1,path('M0 -66L'+(14-i*4)+' -89h16L20 -66Q10 -49 0 -66Z',i%2?'#fff7cc':'#ff9475','#c77647',1.4)))+
 box(-58,-93,116,6,3,'#ffb664','#c77647')+oval(0,-86,18,16,'#c37540')+oval(0,-87,16,14,'#fff6bf')+use('banana',3,-96,.55,8))
asset('sunbeam',path('M0 0H39L-155 281H-270ZM55 0H74L-79 265H-129ZM97 0H104L-30 249H-65Z',gradient('light','#fffac558','#fff4a239','#fffddc00')))
const SKY=box(0,0,1920,420,0,gradient('sky','#62c6ff','#b4f3ff','#fffae0'))+
 use('sun',388,71)+[[128,104,.64],[590,65,.79],[858,107,.36],[1083,57,.71],[1316,91,.44],[1617,66,.76],[1824,121,.32]].map(p=>use('cloud',...p)).join('')
const FAR=path('M0 194Q96 123 219 169T488 153T765 160T1012 139T1340 160T1617 157T1899 179T2164 194T2459 148T2880 166V336H0Z',gradient('ridge','#7bd4cb','#b1e8b7'))+
 group('',repeat(23,i=>use('palm',1090+i*76,199+Math.sin(i*2)*23,.34+i%3*.1)),.24)+
 repeat(39,i=>bush(i*76,254,1+Math.sin(i*2)*.29,'#68be9f'))+
 path('M0 210Q155 172 379 219T765 201T1090 215T1366 210T1686 216T2020 231T2370 214T2880 208V333H0Z',gradient('hill','#c9ee7e','#8ac979'))
const treeAt=(x,y,k,id='tree')=>use(id,x,y-186*Math.abs(k),k+' '+Math.abs(k))
const clearing=(x,half)=>Math.abs(x-3808)<half
const MIDDLE=
 path('M0 246Q180 203 432 238T855 229T1322 244T1790 237T2270 243T2800 240T3200 235T3850 242T4260 235T4800 227V335H0Z',gradient('field','#d6f173','#81c950'))+
 use('cottage',282,231,.77,0,.9)+use('mill',1450,235,.68,0,.75)+
 group('',repeat(33,i=>{
   const x=1370+i*104
   return clearing(x,273)?'':treeAt(x,271,(i%2?-1:1)*(.46+i%4*.077),['palm','spread','tall'][i%3])
 }),.44)+
 group('',[[63,.71],[475,-.55],[630,.5],[1280,-.65],[1550,.53],[1690,-.74],[1905,.78],[2010,-.56],[2180,.88],[2310,-.72],[2430,.55],[2710,-.72],[2860,.86],[3030,.68],[3210,-.86],[3370,.85],[3470,.7],[4130,-.72],[4240,-.93],[4370,.79],[4550,-.66],[4730,.85]].map(([x,k],i)=>treeAt(x,284,k,['tree','tall','pair','spread'][i%4])).join(''),.72)+
 repeat(66,i=>bush(72*i,291,clearing(i*72,253)?.35:.56+i%4*.13,'#79ba49'))+
 path('M0 276Q154 247 407 271T861 270T1320 273T1675 274T2100 267T2530 276T2960 270T3400 275T3840 266T4320 270T4800 270V330H0Z',gradient('front','#ccec59','#92cf37'))+
 repeat(65,i=>at(i*75,286+i*23%35,.62+i%5*.19,path('M-38 1Q-23 -6 0 -4C17 -3 58 -2 37 3Q-23 7 -38 1','#ecff847a')))+
 use('pond',963,269,'1.86 .94')+use('bridge',962,277,'1.04 .91')+
 [1752,2110,2400,2750,3070,4400].map(x=>use('fence',x,278,.68,0,.78)).join('')+
 [1880,2254,2490,3120,4430].map((x,i)=>oval(x+(i%2?0:28),292,38,6,'#819e4388')+use(i%2?'basket':'crate',x,292,.95)).join('')+
 [2100,2480,2890,3340,3540,4324].map(x=>use('sunbeam',x,0,1)).join('')+
 box(3328,0,960,320,0,'url(#veil)')
defs.veil='<linearGradient id="veil"><stop stop-color="#ffffde" stop-opacity="0"/><stop offset=".5" stop-color="#ffffde" stop-opacity=".29"/><stop offset="1" stop-color="#ffffde" stop-opacity="0"/></linearGradient>'
const grove=[
 [95,1,'tree'],[455,-.8,'palm'],[785,1.08,'tall'],[1627,-1,'tree'],[1990,.74,'palm'],[2270,-.91,'spread'],
 [2510,.85,'tree'],[2750,-1.01,'pair'],[2990,.81,'tall'],[3202,1.16,'spread'],[3480,.89,'tree'],[3900,-.94,'pair'],[4120,-1.1,'tree'],
 [4330,.81,'palm'],[4450,1.15,'tall'],[4710,-1.03,'pair'],[4900,1.08,'spread'],[5061,1.29,'tree'],
 [5883,-1.29,'tree'],[6105,-1.14,'pair'],[6280,.93,'tree'],[6420,-1,'palm'],[6620,-.9,'spread']
]
const NEAR=grove.map(([x,k,id],i)=>
 oval(x,316,110,7,'#77af33')+bush(x,326,1.3,'#578f33')+treeAt(x,323,k,id)+
 use('luau',x-39,325,1)+use('bouquet',x+42,324,.83+i%3*.09)).join('')+
 [290,920,1450,2080,2660,3780,4610,6480].map(x=>use('fence',x,322,.88)).join('')+
 [321,838,1517,1880,2350,3150,3695,4080,4505,4974,6020,6520].map(x=>use('rocks',x,321,.82)).join('')+
 [245,885,1005,1410,1560,1800,2050,2410,2645,2870,3090,3350,3590,3720,3960,4230,4580,4820,5100,5853,6190,6580].map((x,i)=>use(i%2?'bed':'bouquet',x,324,.63+i%3*.08)).join('')+
 [615,1062,1780,2570,3560,3840,4820,6300].map((x,i)=>use('flutter',x,221-i*29%60,.58,i%2?17:-24)).join('')+
 repeat(60,i=>Math.abs(i*111-5472)>344?use('sprig',i*111,322,.35+i%5*.07):'')

const edge='M-96 18'+repeat(12,()=> 'c8 0 13 -3 17 -6c5 4 11 5 18 1c10 9 24 7 30 -2q7 6 14 1q8 6 17 6')
const GROUND=box(0,0,960,100,0,gradient('soil','#99502b','#db8a4a','#c77241'))+repeat(42,i=>oval(12+i*22,37+i*19%60,3+i%4,1.8,'#b5613566'))+repeat(34,i=>at(18+i*28,42+[7,33,15,1,42,24,10,35,4,22,46,11,36,18,0,41,22][i%17],.5+i%4*.18,path('M-13 2C-12 -8 10 -11 13 0Q12 9 0 9Q-13 9 -13 2','#b56133')+path('M-11 0C-7 -9 11 -8 11 -1Q9 5 -2 5Q-13 5 -11 0','#efa563')+oval(-2,-4,6,1.5,'#ffc17a'),i%2?9:-10))+at(0,8,1,path(edge+'V-10H-96Z','#924c2a'))+at(0,4,1,path(edge+'V-6H-96Z','#77a32a','#617325',2))+path(edge+'V0H-96Z',gradient('turf','#effb61','#b5dd29','#98c32c'))+box(0,0,960,4,0,'#efff88')+repeat(20,i=>oval(15+i*47,7+i%3,3+i%3,1.8,'#dcf65b'))
function svg(content,view='0 0 960 420'){
 let body=content,seen=new Set()
 for(let last=-1;last!==seen.size;){
 last=seen.size
 for(const [,id] of body.matchAll(/(?:href="|url\()#([\w-]+)/g)){
 if(!defs[id])throw Error('Missing SVG definition '+id)
 if(!seen.has(id)){seen.add(id);body=defs[id]+body}
 }}
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+view+'" stroke-linejoin="round" stroke-linecap="round"><defs>'+body.slice(0,body.length-content.length)+'</defs>'+content+'</svg>'
}
for(const dir of ['layers','props','obstacles'])mkdirSync(dir,{recursive:true})
for(const [id,c] of Object.entries({SKY,FAR,MIDDLE,NEAR,GROUND}))writeFileSync('layers/'+id+'.svg',svg(c,'0 0 '+({SKY:1920,FAR:2880,MIDDLE:4800,NEAR:6720,GROUND:960}[id])+' '+(id==='GROUND'?100:420)))
const views={
 tall:'-180 -113 332 317',tree:'-150 -112 298 316',palm:'-99 -37 193 240',
 spread:'-181 -122 362 329',pair:'-210 -78 391 281',
 bunch:'-44 -11 84 75',basket:'-45 -70 90 77',pond:'-162 -68 324 117',
 bridge:'-129 -101 258 116',fence:'-80 -85 160 96',
 luau:'-84 -76 170 90',bouquet:'-87 -72 170 92',sprig:'-34 -40 68 47',
 flower:'-49 -51 98 112',daisy:'-49 -51 98 112',cosmos:'-49 -51 98 112',
 mill:'-82 -141 164 157',stall:'-72 -106 144 110',bed:'-108 -69 210 82',
 flutter:'-19 -14 38 28',rocks:'-58 -39 114 47',flowers:'-64 -58 130 70',
 cottage:'-102 -104 189 118',crate:'-8 -56 85 60',peel:'-7 -33 76 38',stump:'-13 -46 99 52'
}
for(const [id,v] of Object.entries(views)){
 const folder=['crate','peel','stump'].includes(id)?'obstacles':'props'
 writeFileSync(folder+'/'+id+'.svg',svg(use(id),v))
}
function scene(cam){
 return at(-cam/8,0,1,SKY)+at(-cam/4,0,1,FAR)+at(-cam/2,0,1,MIDDLE)+at(-cam*.75,0,1,NEAR)+at(0,320,1,GROUND)
}
writeFileSync('preview.svg',svg(scene(960)))
