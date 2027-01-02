import {repeat,path,oval,box,at,use,gradient,asset,line,both,glow,across,wood,ink,honey,ivory,rail,bark,lime,leaf,fruit} from './vector.mjs'

// A single banana and its calyx, rotated about the stalk.
asset('banana',
 path('M-2 -1C-1 17 -12 22 -29 21C-36 21 -38 27 -34 32C-17 52 14 31 6 1Z',fruit,honey,1.7)+
 path('M-32 32C-6 40 6 21 5 8C10 33 -19 47 -32 32','#f49904')+
 path('M-30 24Q-9 29 0 11Q-5 30 -30 24','#fffeb2')+
 line('M-27 26Q-20 28 -16 26','#fffbd0',.8)+
 at(-34,27,1,oval(0,0,2.3,4.2,'#9b531c')+oval(-.4,-1,1.2,2.2,'#d48a34'),16))
asset('bunch',
 use('banana',3,0,1.09,-40)+use('banana',-1,0,1,-12)+use('banana',-5,0,.83,12)+
 at(0,0,1,box(-10,-5,20,8,3.6,'#b56518','#864112',1.6)+
 path('M-9 -2Q-8 -5 -1 -4L8 -3Q6 0 -5 0Q-9 0 -9 -2','#ffb632')+
 line('M-7 -3Q-4 -4 2 -3',ivory,.8),6))

// Banana blades. The rim, folded underside and midrib follow separate curves.
function frond(id,fill,outline,lit,deep,tip){
 asset(id,
  path('M-2 2C6 -69 103 -91 132 13Q134 22 127 17'+tip+'Q19 -16 3 6Q-3 10 -2 2Z',fill,outline,2.9)+
  path('M3 -8C20 -44 85 -55 126 11C89 -39 26 -39 3 -8',deep)+
  path('M3 -6C25 -47 90 -46 126 10C91 -34 35 -42 3 -6',lit)+
  path('M8 -21C34 -76 105 -56 125 -2C94 -59 43 -58 8 -21',lit)+
  line('M38 -45Q51 -51 69 -49','#fffedd9c',2)+
  path('M15 -7Q29 -20 48 -21Q41 -16 37 -9Q27 -12 15 -7M52 -21Q61 -23 66 -21Q60 -16 57 -8L48 -8Q53 -14 52 -21M77 -18Q93 -13 98 -9L94 -3Q84 -5 81 -9Z',deep+'55')+
  path('M47 -29Q56 -46 68 -46Q58 -40 54 -29M73 -26Q84 -43 95 -34Q85 -34 81 -25','#fffe8e4a'))
}
frond('sail',glow('sailLight','#ecfa4c','#add712','#76ae10'),'#638608','#ffff9b','#639406',
 'Q112 5 98 2Q93 -1 91 -12Q90 -4 91 0Q75 -1 67 -7Q62 -9 61 -17Q59 -11 60 -7Q50 -9 40 -9')
frond('fan',glow('fanLight','#d8f943','#92c318','#5b9813'),'#527d0a','#ecff73','#457f13',
 'C122 14 113 11 109 6L104 -5Q105 0 103 3Q74 -4 72 -11Q71 -5 67 -6Q58 -9 43 -9')
frond('shade',glow('shadeLight','#aace28','#64a413','#38761d'),'#416d12','#cde939','#285f12',
 'C110 3 93 3 90 -9Q90 -4 88 -2Q73 -3 62 -9Q60 -10 58 -17L56 -9Q48 -11 40 -10')
const canopy=plan=>plan.map(([id,k,r,h=1])=>use(id,0,0,k+' '+Math.abs(k)*h,r)).join('')
const crown=canopy([
 ['shade',-.83,-40],['shade',.79,45],['fan',-.81,42],['fan',.8,-39],
 ['sail',-.97,-15],['sail',1.02,7]])
const broad=canopy([
 ['shade',1.05,22],['shade',-1.09,-22],['fan',.94,-37],['fan',-.85,37],
 ['fan',-1.28,1,.86],['sail',1.28,-6,.84]])
const young=canopy([['fan',-.78,37],['sail',.87,-44],['fan',-.9,-13],['sail',.87,9]])
const trunk=
 path('M-37 182C-23 136 -24 78 -12 21Q-10 4 -18 -8Q0 -5 17 -12C7 18 14 118 32 181Q7 193 -37 182Z',bark,wood,3.1)+
 path('M-30 179Q-8 89 -11 24Q-5 16 6 14Q-10 57 -9 171Z','#ffca5e')+
 path('M-2 13Q8 15 9 37Q10 125 29 176L8 180Q-7 85 -2 13','#ad4a1845')+
 path('M-15 38Q-2 27 12 36L11 41Q-2 32 -16 46ZM-21 77Q-7 66 14 75L14 82Q0 73 -21 85ZM-27 122Q-6 108 20 120L21 128Q2 117 -28 131Z','#b76226')+
 line('M-13 39Q-5 33 3 35M-18 78Q-8 71 5 73M-23 122Q-9 115 7 118','#ffe582',2.4)+
 path('M-13 20Q-5 7 -16 -6L16 -8Q9 4 12 25Q-1 14 -13 20','#8d471f90')
const curved=
 path('M-117 181C-125 97 -85 45 -13 0L10 2C-25 34 -76 78 -51 180Q-73 192 -117 181Z',bark,wood,3.4)+
 path('M-114 159C-113 92 -65 34 -15 13Q-82 66 -93 169Z','#ffb54e')+
 path('M-101 139Q-99 72 -26 24Q-88 76 -87 146Z','#ffda74')+
 path('M-54 29Q-26 31 -24 39Q-78 103 -52 179L-78 173Q-87 114 -57 61Q-46 40 -54 29','#a3431a66')+
 path('M-61 35Q-40 25 -25 41L-28 47Q-41 31 -69 44ZM-96 82Q-68 67 -47 82L-49 90Q-74 75 -100 91ZM-115 129Q-85 115 -56 132L-55 140Q-78 124 -117 137Z','#b55e21')+
 line('M-57 35Q-44 31 -36 36M-92 81Q-78 76 -66 78M-111 128Q-93 122 -76 126','#ffe695',2.7)
const cluster=
 line('M3 4C16 -7 28 -9 27 12','#80450f',8)+line('M3 4C16 -7 28 -9 27 12','#aa9f12',4)+
 use('bunch',29,12,1.16,-12)
const base=(x,k=1)=>at(x,184,k,oval(0,0,71,5,'#8cbe13')+
 use('blade',-21,0,'-.85 .85',-18)+use('blade',21,0,.84,-15)+
 use('tuft',-50,1,'-.77 .77')+use('tuft',49,1,.78)+use('tuft',-2,3,.68)+
 use('flowerHead',-34,-9,.216,13)+use('flowerHead',37,-12,.175,2))
asset('tree',trunk+crown+cluster+base(0))
asset('tall',curved+canopy([
 ['shade',.93,43],['fan',-.95,31],['fan',.81,-48],['sail',-1.14,-12],['sail',1.04,2]
 ])+cluster+base(-88))
asset('spread',trunk+broad+at(-4,0,'-.91 .91',cluster)+base(0,1.14))
asset('palm',at(0,55,.71,
 path('M-26 183Q-5 68 -13 -8L14 -9Q5 111 26 181Z',gradient('stem','#83c624','#cfd226','#c47d29'),ink,3)+
 path('M-23 181Q-4 130 -20 94Q7 103 14 175Z',lime,'#849312',2.5)+
 line('M-2 10Q-4 74 1 102','#e5ee57',4)+young+base(0,.92)))
asset('pair',use('palm',91,10,.94)+at(-80,22,'-.88 .88',curved+crown+cluster+base(-88))+
 use('tuft',52,185,.88))
