import {repeat,path,oval,box,at,use,gradient,asset,line,both,glow,across,wood,ink,honey,ivory,rail,bark,lime,leaf,fruit} from './vector.mjs'

// Flowers share the same centre and pivot so the heads can also grow in beds.
const pollen=glow('pollen','#fff775','#ffd00e','#ffa109')
const nectar=glow('nectar','#ffda62','#ff9b0d','#ef6609')
function flower(id,n,outline,light,mid,shade,centre){
 const colour=glow(id+'Silk',light,mid,shade,.45,.26,.76)
 const petal=id+'Petal'
 asset(petal,
   path('M-1 1C-13 0 -26 -15 -22 -31C-17 -54 18 -55 22 -31C25 -14 11 -1 -1 1Z',colour,outline,2.4)+
   path('M-20 -24C-15 -45 1 -48 14 -39C6 -49 -19 -47 -20 -24',light)+
   line('M-17 -34Q-13 -42 -3 -43','#ffffffa0',2.4)+
   path('M0 -4Q-9 -16 -10 -26Q-6 -18 -2 -17L0 -30L3 -16Q8 -19 11 -27Q10 -15 0 -4',shade+'7a')+
   path('M2 -4Q21 -23 19 -34C26 -22 12 -6 2 -4',shade+'bf'))
 asset(id+'Head',repeat(n,i=>use(petal,0,0,(n===6?'.88 ':'1 ')+(i%2?.98:1.03),360*i/n))+
   oval(0,3,17,14,shade)+oval(0,0,16,14,centre===pollen?'#dd8916':'#d3600b')+
   oval(0,-.6,14.5,12.6,centre)+at(-5,-6,1,oval(0,0,6,2.9,'#fffbbd'),-28)+oval(3,-9,1.5,1.4,ivory))
}
flower('flower',6,'#a38469','#fffffc','#fff9ec','#e7cdb8',pollen)
flower('daisy',5,'#d38a0a','#fff893','#ffe029','#ffb90d',nectar)
flower('cosmos',5,'#c74834','#ffbfa8','#ff806e','#e94e3e',pollen)

function leaflet(id,fill,rim,lineColor){
 asset(id,
  path('M0 0C-7 -34 13 -54 46 -46C53 -44 46 -36 44 -29C38 -10 17 -5 0 0Z',fill,rim,2)+
  path('M1 -4C13 -23 33 -38 45 -42C30 -29 36 -20 1 -4','#41650642')+
  path('M2 -4Q17 -34 43 -42Q21 -32 2 -4',lineColor)+
  path('M2 -22Q11 -52 43 -44Q15 -46 2 -22',lineColor))
}
leaflet('tips',lime,'#72930b','#fff778')
leaflet('blade',leaf,'#487411','#d8f45b')
leaflet('olive',gradient('oliveShade','#87b51d','#467f16','#2a5d15'),'#396113','#b2d539')
asset('arching',
 path('M0 0C-5 -43 28 -64 66 -40Q75 -31 62 -33C35 -35 20 -22 0 0Z',leaf,ink,2)+
 path('M2 -6Q20 -46 60 -39Q20 -40 2 -6','#41680566')+
 path('M3 -22Q13 -52 53 -44Q15 -56 3 -22','#e0f455'))
asset('grassBlade',
 path('M-5 0C-8 -31 11 -56 29 -59C16 -49 10 -18 7 0Z',lime,ink,2)+
 path('M-3 -2Q-3 -39 23 -55Q2 -35 -3 -2','#f8fb78')+
 path('M-2 0Q5 -33 19 -45Q9 -32 6 0','#719900'))
const fan=list=>list.map(([id,x,y,k,r,h=1])=>use(id,x,y,k+' '+Math.abs(k)*h,r)).join('')
asset('tuft',
 fan([['arching',-3,0,-.53,-14],['blade',3,0,.72,10],['grassBlade',-6,0,-.63,-14],['grassBlade',2,0,.57,1],['tips',1,0,.55,22]])+
 path('M-24 0Q2 -8 31 -1Q14 2 -24 0','#86b616'))
asset('sprig',at(0,0,.42,fan([
 ['arching',-6,0,-.92,-6],['arching',5,0,.92,4],['grassBlade',-3,0,-1.33,-6],
 ['grassBlade',3,0,1.5,0],['arching',-14,0,-.52,-15],['tuft',27,0,.51,0],['tuft',-24,1,-.51,0]
 ])))
for(const [name,angle] of [['flower',-6],['daisy',6],['cosmos',-9]]){
 asset(name,
  line('M0 45Q-5 24 1 0',ink,8)+line('M0 45Q-5 24 1 0','#92bc11',4)+
  fan([['blade',-2,48,-.67,-8],['blade',0,46,.69,4],['tuft',1,50,.5,1]])+
  use(name+'Head',0,-8,'.76 .68',angle))
}
asset('luau',
 path('M-64 -3C-73 -36 -25 -55 13 -52Q64 -54 66 -3Q4 4 -64 -3',gradient('baseGreen','#62911e','#244d10'))+
 fan([['olive',-39,-9,-.59,-29],['olive',34,-12,.73,21],['blade',11,-23,.76,9],
 ['olive',11,-9,.71,27],['blade',-15,-24,-.68,5],['olive',-20,-14,-.72,-13],
 ['tips',-1,-25,.78,-13],['blade',-6,-20,-.75,-28],['arching',2,-16,.66,11],
 ['olive',-5,-19,.62,64],['blade',-3,-18,-.63,-59],['tips',-1,-23,-.89,-43],
 ['tuft',-51,0,-.49,0],['tuft',52,0,.54,0]]))
asset('flowers',use('luau',0,0,.76)+use('flowerHead',-23,-19,.245,-9)+
 use('flowerHead',1,-38,.245,4)+use('flowerHead',24,-16,.22,12))
asset('bouquet',
 oval(0,-6,59,7,'#83ae10')+
 fan([['arching',-14,-3,-.84,-17],['olive',4,-8,.97,10],['grassBlade',-24,-2,-.86,-5],
 ['tips',-5,-7,.97,-19],['blade',25,-4,.75,7],['tuft',-39,0,.65,0],['tuft',43,-2,.77,0]])+
 use('flowerHead',-21,-28,.34,8)+use('cosmosHead',20,-24,.284,-11)+use('daisyHead',-2,-14,.246,2))
asset('bed',
 oval(0,-4,88,5,'#86b816')+
 fan([['arching',-33,-3,-.79,-10],['blade',-29,-3,.78,-11],['grassBlade',-34,-3,-.72,-10],
 ['arching',18,-3,.96,4],['grassBlade',20,-2,1,-4],['tuft',57,-2,.85,0],
 ['tuft',-68,-1,.74,1],['tuft',-10,-2,.75,0],['tuft',30,0,-.75,0]])+
 use('flowerHead',-43,-23,.31,3)+use('daisyHead',-7,-37,.31,-4)+use('cosmosHead',39,-26,.29,-8))
